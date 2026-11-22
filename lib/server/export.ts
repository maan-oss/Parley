import { all, one } from "./pg";
import { userRow } from "./accounts";
import { phoneOf } from "./at-rest";
import { readDoc } from "./docs";
import { archivedAll } from "./archive";
import { chatRow, isMember } from "./engine";
import { statusesFor } from "./statuses";
import { meetExport } from "./meet";
import { englishName } from "../meet";
import { isViewOnceMedia } from "./view-once";
import { blobKey, readBlob } from "./blobs";
import { parseLang, t } from "../i18n";
import { noticeText } from "../notices";
import { stickerGlyph } from "../stickers";
import type { ZipEntry } from "./zip";
import type { Community, Id, Message, Meta, State } from "../types";

// "Download my data": one ZIP with parley-data.json (profile, settings, chats with every message, calls,
// the statuses you posted) and a media folder with the files you can see: everything you uploaded, and the
// photos, videos, voice notes and documents in your chats. Only the signed-in person's own copy is read.

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/heic": "heic",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/webm": "weba",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/aac": "aac",
  "application/pdf": "pdf",
  "text/plain": "txt",
  "application/zip": "zip",
  "application/msword": "doc",
};

function extension(mime: string): string {
  if (EXT[mime]) return EXT[mime];
  if (mime.includes("wordprocessingml")) return "docx";
  if (mime.includes("spreadsheetml")) return "xlsx";
  if (mime.includes("presentationml")) return "pptx";
  return "bin";
}

const mediaId = (src: string | undefined) => (src ? /^\/media\/([A-Za-z0-9_-]{8,64})$/.exec(src)?.[1] ?? null : null);
const iso = (ms: number | null | undefined) => (typeof ms === "number" && ms > 0 ? new Date(ms).toISOString() : null);

// An encrypted group's name is sealed (lib/e2e/group.ts), so the export says so rather than give a name the server can't read.
const shownName = (c: { nameCipher?: string; name: string }) => (c.nameCipher !== undefined ? "(encrypted)" : c.name);
const groupLabel = (c: { nameCipher?: string; name: string } | undefined, chatId: string) => (c ? shownName(c) : chatId);

// Runs an async step over each item in turn, keeping the order (the export's lists must stay in their order).
async function many<T, R>(items: readonly T[], step: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (const item of items) out.push(await step(item));
  return out;
}

// Every media id this person can see: their own uploads, files in their chats, their groups' photos.
async function visibleMedia(userId: Id, doc: State, ownPhoto: string | null): Promise<Set<string>> {
  const ids = new Set<string>();
  const own = await all<{ id: string }>("SELECT id FROM media WHERE owner_id = ? ORDER BY created_at", [userId]);
  for (const r of own) ids.add(r.id);
  if (ownPhoto) ids.add(ownPhoto);
  // A file in a chat with advanced chat privacy is left out with its messages, unless a chat without it has it too.
  const open = new Set<string>();
  const restricted = new Set<string>();
  const add = async (set: Set<string>, src: string | undefined) => {
    const id = mediaId(src);
    if (id && !(await isViewOnceMedia(id))) set.add(id);
  };
  for (const [chatId, list] of Object.entries(doc.messages)) {
    const hidden = doc.chats.find((c) => c.id === chatId)?.advancedPrivacy === true;
    for (const m of list) {
      if (m.deleted) continue;
      // Someone else's view once photo or video stays out: it was for viewing once, in the chat.
      if (m.meta.viewOnce && m.senderId !== userId) continue;
      const into = hidden ? restricted : open;
      await add(into, m.meta.src);
      await add(into, m.meta.poster);
      for (const it of m.meta.items ?? []) await add(into, it.src);
    }
  }
  for (const s of await statusesFor(userId)) {
    if (s.userId !== userId || s.kind === "text") continue;
    await add(open, s.body);
    await add(open, s.meta?.poster);
  }
  for (const c of doc.chats) {
    const row = c.kind !== "direct" ? await chatRow(c.id) : undefined;
    if (row && (row.photo || row.banner) && (await isMember(c.id, userId))) {
      if (row.photo) open.add(row.photo);
      if (row.banner) open.add(row.banner);
    }
  }
  for (const id of open) ids.add(id);
  for (const id of restricted) if (!open.has(id) && id !== ownPhoto) ids.delete(id);
  return ids;
}

interface BuiltExport {
  filename: string;
  entries: ZipEntry[];
}

// A community's name as the export can give it: a sealed one (lib/e2e/group.ts) is known only to its members' browsers.
function communityName(c: Community | undefined): string | undefined {
  if (!c) return undefined;
  return c.nameCipher !== undefined ? "(encrypted)" : c.name;
}

// The copy with every message put away (lib/server/archive.ts) back in its chat, so an export holds the whole history. A message
// in both is the table's.
function withPutAway(doc: State | null, away: Map<string, Message[]>): State | null {
  if (!doc || away.size === 0) return doc;
  const messages = { ...doc.messages };
  for (const [chatId, old] of away) {
    const here = messages[chatId] ?? [];
    const ids = new Set(here.map((m) => m.id));
    messages[chatId] = [...old.filter((m) => !ids.has(m.id)), ...here].sort((a, b) => a.createdAt - b.createdAt);
  }
  return { ...doc, messages };
}

export async function buildExport(userId: Id): Promise<BuiltExport | null> {
  const doc = withPutAway(await readDoc(userId), await archivedAll(userId));
  const row = await userRow(userId);
  if (!doc || !row) return null;
  const now = new Date();
  // Field names are data and stay in English. The few words meant for reading (a system line, a deleted
  // account's name, why media was left out) are in the language the person uses Parley in.
  const lang = parseLang(doc.settings.language);

  // Which files go in, and their paths. The archive is ZIP64 when it needs to be (lib/server/zip.ts), so every file the
  // person can see goes in, however large the archive gets.
  const files = new Map<string, { path: string; mime: string; size: number; created: number }>();
  for (const id of await visibleMedia(userId, doc, row.photo)) {
    const m = await one<{ mime: string; size: number; created_at: number }>("SELECT mime, size, created_at FROM media WHERE id = ?", [id]);
    if (!m) continue;
    // A file sent end to end is kept here as ciphertext, which this export can't open, so it is left out. Its message
    // says it is encrypted.
    if (m.mime === "application/octet-stream") continue;
    files.set(id, { path: `media/${id}.${extension(m.mime)}`, mime: m.mime, size: m.size, created: m.created_at });
  }
  const file = (src: string | undefined) => {
    const id = mediaId(src);
    return id ? files.get(id)?.path ?? null : null;
  };

  const personOf = async (id: Id) => {
    const u = doc.users[id];
    if (u) return { id, name: u.name, handle: u.handle };
    const r = await userRow(id);
    return r ? { id, name: r.name, handle: r.handle } : { id, name: t(lang, "settings.deleteAccount.name"), handle: null };
  };
  const handles = async (ids: Id[]) => many(ids, async (id) => (await personOf(id)).handle ?? id);
  // A place Parley named itself is in the person's language; one the sender picked or typed stays as it is.
  const placeName = (p: string | undefined) => (p === "Live location" ? t(lang, "thread.preview.live") : p === "My current location" ? t(lang, "thread.location.current") : (p ?? null));

  const meta = async (m: Meta) => {
    const out: Record<string, unknown> = {};
    if (m.src) out.file = file(m.src);
    if (m.poster) out.posterFile = file(m.poster);
    if (m.items) out.photos = m.items.map((it) => ({ file: file(it.src), width: it.w, height: it.h }));
    if (m.w && m.h) Object.assign(out, { width: m.w, height: m.h });
    if (m.caption) out.caption = m.caption;
    if (m.name) out.fileName = m.name;
    if (m.size) out.bytes = m.size;
    if (m.pages) out.pages = m.pages;
    if (m.duration) out.seconds = m.duration;
    if (m.place || m.lat !== undefined) Object.assign(out, { place: placeName(m.place), latitude: m.lat ?? null, longitude: m.lng ?? null });
    if (m.contactId) out.contact = await personOf(m.contactId);
    if (m.question) out.question = m.question;
    if (m.options) out.options = await many(m.options, async (o) => ({ text: o.text, votes: await handles(o.votes) }));
    if (m.multi !== undefined) out.multipleChoice = m.multi;
    if (m.sticker) out.sticker = stickerGlyph(m.sticker);
    else if (m.glyph) out.sticker = m.glyph;
    return out;
  };

  const message = async (m: Message) => {
    // An end-to-end encrypted message's words are only on the devices that were sent them, so the server has none to export.
    const encrypted = m.cipher !== undefined;
    // An encrypted poll's question and options, and who chose what, are the same: only on the devices, never on the server.
    const attachment = m.deleted || (encrypted && m.kind === "poll") ? {} : await meta(m.meta);
    return {
      id: m.id,
      kind: m.kind,
      sentAt: iso(m.createdAt),
      sender: await personOf(m.senderId),
      // A system line ("Ada added Ben") in the person's language, with its key and values as data.
      text: m.deleted || encrypted ? null : m.kind === "system" ? noticeText(lang, m.meta.notice, m.body, false) : m.body,
      ...(encrypted ? { encrypted: true } : {}),
      ...(m.kind === "system" && m.meta.notice ? { notice: m.meta.notice } : {}),
      ...(Object.keys(attachment).length ? { attachment } : {}),
      edited: m.edited,
      deletedForEveryone: m.deleted,
      forwarded: m.forwarded,
      replyTo: m.replyToId,
      starred: m.starred,
      pinnedAt: iso(m.pinnedAt),
      reactions: Object.fromEntries(await many(Object.entries(m.reactions), async ([emoji, ids]) => [emoji, await handles(ids)] as const)),
      ...(m.senderId === userId ? { delivery: m.ticks, deliveredAt: iso(m.ticksAt?.delivered), readAt: iso(m.ticksAt?.read) } : {}),
    };
  };

  const { profile: meetProfile, requests } = await meetExport(userId);
  const meetData = {
    languages: meetProfile.languages.map((code) => ({ language: englishName(code), code })),
    interests: meetProfile.interests,
    area: meetProfile.area ? { neighbourhood: meetProfile.area.label, point: { lat: meetProfile.area.lat, lng: meetProfile.area.lng }, withinKm: meetProfile.area.range } : null,
    whoCanFindYou: meetProfile.visibility,
    requests: await many(requests, async (r) => {
      const sent = r.from_id === userId;
      return {
        direction: sent ? "sent" : "received",
        with: await personOf(sent ? r.to_id : r.from_id),
        note: r.note || null,
        status: r.status,
        sentAt: iso(r.created_at),
        answeredAt: r.status === "pending" ? null : iso(r.updated_at),
      };
    }),
  };

  const statusList = (await statusesFor(userId)).filter((s) => s.userId === userId);

  const data = {
    format: "Parley data export, version 1",
    exportedAt: now.toISOString(),
    profile: {
      id: row.id,
      name: row.name,
      username: row.handle,
      phone: phoneOf(row),
      // A sealed about line (lib/e2e/profile.ts) is kept only sealed, so the export can't read it.
      about: row.about_cipher ? "(encrypted)" : row.about,
      photoFile: row.photo ? files.get(row.photo)?.path ?? null : null,
      createdAt: iso(row.created_at),
      usernameChangedAt: iso(row.handle_changed_at),
    },
    settings: doc.settings,
    chats: await many(doc.chats, async (c) => ({
      id: c.id,
      kind: c.kind,
      name: shownName(c),
      description: c.descriptionCipher ? "(encrypted)" : c.description,
      members: await many(c.memberIds, personOf),
      admins: await handles(c.admins),
      community: c.communityId ? communityName(doc.communities.find((x) => x.id === c.communityId)) ?? c.communityId : null,
      youLeft: c.exited,
      pinned: c.pinned,
      archived: c.archived,
      locked: c.locked,
      muted: c.mutedUntil === "always" ? "always" : iso(c.mutedUntil || null),
      disappearingMessages: c.disappearing,
      ...(c.kind === "group" && c.permissions ? { permissions: c.permissions } : {}),
      // A chat with advanced chat privacy keeps its messages out of the export, as its Export chat is hidden.
      ...(c.advancedPrivacy ? { advancedPrivacy: true, messagesLeftOut: true, messages: [] } : { messages: await many(doc.messages[c.id] ?? [], message) }),
    })),
    broadcastLists: await many(doc.broadcasts, async (b) => ({
      id: b.id,
      name: b.nameCipher ? "(encrypted)" : b.name,
      recipients: await many(b.recipients, personOf),
      createdAt: iso(b.createdAt),
      messages: await many(doc.messages[b.id] ?? [], message),
    })),
    calls: await many(doc.calls, async (call) => ({
      with: call.chatId ? { group: groupLabel(doc.chats.find((c) => c.id === call.chatId), call.chatId) } : await personOf(call.userId),
      // A call link's entry names who made the link. The link itself isn't kept anywhere, so it isn't here.
      ...(call.link ? { callLink: { expiresAt: iso(call.link.expiresAt), revokedAt: call.link.endedAt ? iso(call.link.endedAt) : null } } : {}),
      media: call.media,
      direction: call.direction === "in" ? "incoming" : "outgoing",
      result: call.result,
      at: iso(call.at),
      seconds: call.duration,
    })),
    // A sealed note is kept only sealed (lib/e2e/flow.ts), so the export can't read it.
    scheduledCalls: await many(doc.scheduled, async (s) => ({ with: await personOf(s.userId), media: s.media, at: iso(s.at), note: s.noteCipher ? "(encrypted)" : s.note })),
    // Meet people: what the person chose, and the requests they sent or got.
    meet: meetData,
    statuses: await many(statusList, async (s) => {
      // An encrypted update's words, look and picture are only on the devices it was shared with, so the export has none of them.
      const encrypted = s.cipher !== undefined;
      return {
        kind: s.kind,
        text: encrypted ? null : s.kind === "text" ? s.body : (s.meta?.caption ?? null),
        file: encrypted || s.kind === "text" ? null : file(s.body),
        background: encrypted ? null : s.bg,
        ...(encrypted ? { encrypted: true } : {}),
        postedAt: iso(s.createdAt),
        viewedBy: await many(s.viewers ?? [], async (v) => ({ ...(await personOf(v.id)), at: iso(v.at) })),
        reactions: await many(s.reactions ?? [], async (r) => ({ ...(await personOf(r.id)), emoji: r.emoji, at: iso(r.at) })),
      };
    }),
    communities: doc.communities.map((c) => ({ id: c.id, name: communityName(c), description: c.descriptionCipher ? "(encrypted)" : c.description, joined: c.joined })),
    blocked: await many(doc.blocked, personOf),
    // People are listed as people; a group in the favourites as the group (lib/favorites.ts).
    favourites: await many(doc.favorites, async (id) => {
      const chat = doc.chats.find((c) => c.id === id);
      if (!chat) return personOf(id);
      return chat.kind === "direct" ? { chat: id, name: chat.name } : { group: id, name: groupLabel(chat, id) };
    }),
    media: [...files.values()].map((f) => ({ file: f.path, type: f.mime, bytes: f.size, uploadedAt: iso(f.created) })),
  };

  const json = new TextEncoder().encode(JSON.stringify(data, null, 2));
  const entries: ZipEntry[] = [
    { name: "parley-data.json", data: () => json, modified: now },
    ...[...files.entries()].map(([id, f]) => ({
      name: f.path,
      modified: new Date(f.created),
      // A file deleted since the list was made goes in empty rather than breaking the download.
      data: async () => (await readBlob(blobKey(id))) ?? new Uint8Array(0),
    })),
  ];
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return { filename: `parley-${row.handle}-${day}.zip`, entries };
}

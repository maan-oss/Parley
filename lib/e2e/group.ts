// Encrypted groups, the browser side (WP-C). A group's name and description are sealed under one key for the group, K_G, which
// the server never holds. K_G reaches each member inside an envelope to that member's devices (chat_members.key_envelope, with
// meta.key = K_G), and each browser keeps the key it has in its own store, under the id "group:<chatId>". A group made before this
// (a legacy group) has no key and keeps its plain name and description.
//
// Invite links: each link has its own key, K_I, which goes after # in the link (/join/<token>#K_I) and never reaches the server.
// The server keeps K_G sealed under K_I (so the joiner can read the name before joining) and K_I sealed under K_G (so any member can
// show the link again). A joiner whose browser has K_I and reads the sealed K_G gets the group's key at once.
import { grantGroupKey, groupDevices, inviteLink, ownDevices } from "@/app/actions";
import { failure, type Failure } from "@/lib/i18n/errors";
import { t, type Lang } from "@/lib/i18n";
import type { Chat, Community, Id } from "../types";
import { ENVELOPE_VERSION, type Payload } from "./envelope";
import { E2EError, openEnvelope, plainFor, rememberPlain, sealKeyFor } from "./client";
import { newKey, openWith, sealWith } from "./secret";
import { openPhotoRef, sealPhotoRef } from "./photo-ref";

const cacheId = (chatId: string) => `group:${chatId}`;

// Whether a chat is an encrypted group. A legacy group, and every one-to-one chat, has no sealed name.
export function isEncryptedGroup(chat: Pick<Chat, "nameCipher">): boolean {
  return chat.nameCipher !== undefined;
}

// The key of a group as this browser has it, from its copy only.
export async function keptGroupKey(chatId: string): Promise<string | null> {
  const kept = await plainFor(cacheId(chatId));
  return typeof kept?.meta.key === "string" ? kept.meta.key : null;
}

// The group's key: the copy kept here, or the envelope the chat carries for this person, which is opened here and kept. Null when
// there is none (nobody with the key has sent it to this person yet, or the sender's device can no longer be checked).
export async function groupKeyOf(chat: Pick<Chat, "id" | "keyEnvelope" | "keyFrom">): Promise<string | null> {
  const kept = await keptGroupKey(chat.id);
  if (kept) return kept;
  if (!chat.keyEnvelope || !chat.keyFrom) return null;
  const payload = await openEnvelope(cacheId(chat.id), chat.keyFrom, chat.keyEnvelope);
  return typeof payload?.meta.key === "string" ? payload.meta.key : null;
}

// Keeps a group's key in this browser: a group this person has just made or joined, or one a member has sent.
export function rememberGroupKey(chatId: string, key: string): Promise<void> {
  return rememberPlain(cacheId(chatId), { v: ENVELOPE_VERSION, body: "", meta: { key } });
}

// Opens a sealed name or description with a group's key. Null when it doesn't open.
async function openGroupText(key: string, cipher: string): Promise<string | null> {
  const value = await openWith<unknown>(key, cipher);
  return typeof value === "string" ? value : null;
}

// A chat as this browser shows it. An encrypted group gets its name and description from its sealed copies, opened with its key,
// and its photo from its sealed reference (lib/e2e/photo-ref.ts). Without the key the name is the placeholder "Group" (the same
// word the screens use for a group in general) and the photo its initials; a legacy chat is returned as it is.
export async function openChatText<C extends Chat>(chat: C, lang: Lang): Promise<C> {
  if (!isEncryptedGroup(chat)) return chat;
  const key = await groupKeyOf(chat);
  const name = key && chat.nameCipher ? await openGroupText(key, chat.nameCipher) : null;
  const description = key && chat.descriptionCipher ? await openGroupText(key, chat.descriptionCipher) : null;
  const opened = { ...chat, name: name ?? t(lang, "chats.palette.group"), description: description ?? "" };
  const withPhoto = chat.photoCipher === undefined ? opened : { ...opened, photo: (key && chat.photoCipher ? await openGroupPhoto(key, chat.id, chat.photoCipher) : null) ?? "" };
  if (chat.bannerCipher === undefined) return withPhoto;
  return { ...withPhoto, banner: (key && chat.bannerCipher ? await openGroupBanner(key, chat.id, chat.bannerCipher) : null) ?? "" };
}

// A group's photo: its reference opened with the group's key, and the file's key kept for the service worker. Null when it doesn't open.
export function openGroupPhoto(key: string, chatId: string, cipher: string): Promise<string | null> {
  return openPhotoRef(key, `group:${chatId}`, cipher);
}

// A group's banner, the same way: its own label, so a banner and a photo of one group never share a reference.
export function openGroupBanner(key: string, chatId: string, cipher: string): Promise<string | null> {
  return openPhotoRef(key, `group-banner:${chatId}`, cipher);
}

// The sealed reference to a new banner of an encrypted group, uploaded encrypted by this browser. Null when this browser doesn't
// hold the group's key or the file's.
export async function sealGroupBanner(chat: Pick<Chat, "id" | "keyEnvelope" | "keyFrom">, src: string): Promise<string | null> {
  const key = await groupKeyOf(chat);
  return key ? sealPhotoRef(key, `group-banner:${chat.id}`, src) : null;
}

// The sealed reference to a new photo of an encrypted group, uploaded encrypted by this browser. Null when this browser doesn't
// hold the group's key or the file's.
export async function sealGroupPhoto(chat: Pick<Chat, "id" | "keyEnvelope" | "keyFrom">, src: string): Promise<string | null> {
  const key = await groupKeyOf(chat);
  return key ? sealPhotoRef(key, `group:${chat.id}`, src) : null;
}

// A group's name or description change: the plain fields, or the sealed copies (nameCipher, descriptionCipher) of an encrypted group.
export interface GroupInfoPatch {
  name?: string;
  description?: string;
  nameCipher?: string;
  descriptionCipher?: string;
}

// A change as this browser shows it: each sealed copy opened with the group's key. A name this browser can't read is the placeholder,
// as in openChatText; a description it can't read is empty.
export async function openGroupInfo(key: string | null, patch: GroupInfoPatch, lang: Lang): Promise<GroupInfoPatch> {
  const out: GroupInfoPatch = { ...patch };
  if (patch.nameCipher !== undefined) {
    out.name = (key ? await openGroupText(key, patch.nameCipher) : null) ?? t(lang, "chats.palette.group");
  }
  if (patch.descriptionCipher !== undefined) {
    out.description = (key && patch.descriptionCipher ? await openGroupText(key, patch.descriptionCipher) : null) ?? "";
  }
  return out;
}

// A payload that carries a group's key. The key is the only thing in it.
function keyPayload(key: string): Payload {
  return { v: ENVELOPE_VERSION, body: "", meta: { key } };
}

// Seals a group's key for the devices of some people, as the group's rules allow (lib/server/e2e.ts, groupDevicesOf). `chatId` is
// null for a group not made yet. Throws when the server refuses, so the caller can say why.
async function keyEnvelopeFor(chatId: string | null, key: string, userIds: Id[]): Promise<string> {
  const res = await groupDevices(chatId, userIds);
  if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
  return sealKeyFor(keyPayload(key), res.devices, chatId);
}

// The group's key sealed to this person's own other devices, sent when joining, so their other browsers can read the names too.
export async function ownKeyEnvelope(key: string): Promise<string> {
  const res = await ownDevices();
  if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
  return sealKeyFor(keyPayload(key), res.devices);
}

// Sends the group's key to the members who have none yet (a person who joined from a community, or whose envelope was never
// sent). Only a member whose browser holds the key does this, and the server keeps the first envelope it gets for each person.
export async function grantKeysTo(chat: Chat, viewer: Id, only?: Id): Promise<void> {
  if (!isEncryptedGroup(chat)) return;
  const targets = (only ? [only] : (chat.keyless ?? [])).filter((id) => id !== viewer);
  if (targets.length === 0) return;
  const key = await groupKeyOf(chat);
  if (!key) return;
  for (const userId of targets) {
    const res = await groupDevices(chat.id, [userId]);
    if (!res.ok || res.devices.length === 0) continue;
    const envelope = await sealKeyFor(keyPayload(key), res.devices, chat.id);
    await grantGroupKey(chat.id, userId, envelope);
  }
}

// Sends the key to the members a copy of the chats lists as keyless, in each encrypted group this browser holds the key of.
export function grantKeylessKeys(chats: Chat[], viewer: Id): void {
  for (const chat of chats) {
    if (chat.keyless?.length) void grantKeysTo(chat, viewer).catch(() => undefined);
  }
}

// The invite link's key, from the link's fragment. Null when the address has none (a legacy link, or one typed by hand).
export function linkKeyOf(hash: string): string | null {
  const text = hash.replace(/^#/, "");
  return /^[A-Za-z0-9_-]{43}$/.test(text) ? text : null;
}

function fragmentOf(linkKey: string): string {
  return linkKey.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// The invite link of a group, as the browser shows it: /join/<token>, and for an encrypted group also #<link key>. A new link (or a
// reset one) gets a new link key; an existing one shows the key the members' sealed copy holds.
export async function inviteLinkOf(chat: Chat, reset: boolean): Promise<{ ok: true; token: string; url: string } | Failure> {
  try {
    return await linkOf(chat, reset);
  } catch (err) {
    if (err instanceof E2EError) return failure("e2e.badKeys");
    throw err;
  }
}

async function linkOf(chat: Chat, reset: boolean): Promise<{ ok: true; token: string; url: string } | Failure> {
  const origin = window.location.origin;
  if (!isEncryptedGroup(chat)) {
    const res = await inviteLink(chat.id, reset);
    if (!res.ok) return res;
    return { ok: true, token: res.token, url: `${origin}/join/${res.token}` };
  }
  const key = await groupKeyOf(chat);
  if (!key) return failure("e2e.badKeys");
  const linkKey = newKey();
  const res = await inviteLink(chat.id, reset, { keyCipher: await sealWith(linkKey, key), linkCipher: await sealWith(key, linkKey) });
  if (!res.ok) return res;
  const shown = res.linkCipher ? await openWith<string>(key, res.linkCipher) : null;
  if (typeof shown !== "string") return failure("e2e.badKeys");
  return { ok: true, token: res.token, url: `${origin}/join/${res.token}#${fragmentOf(shown)}` };
}

// The text of the message that carries a group's invite link: the link alone for an encrypted group (its name is not in the message),
// or the name and link for a legacy group.
export function inviteText(chat: Chat, url: string, lang: Lang): string {
  return isEncryptedGroup(chat) ? t(lang, "groups.invite.linkMessage", { url }) : t(lang, "groups.invite.message", { name: chat.name, url });
}

// Waits until each of the given chats is known here (a sync brings them in, and the screen renders them after), up to a few seconds.
// Returns those that are. A message is only sent to a chat this screen knows, so it is sealed (lib/e2e/flow.ts).
async function chatsKnown(known: (chatId: string) => boolean, ids: string[], timeoutMs = 5000): Promise<string[]> {
  const started = Date.now();
  while (!ids.every(known) && Date.now() - started < timeoutMs) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return ids.filter(known);
}

// Sends a group's invite link, as a message of this person's own, to each one-to-one chat the server named (inviteTargets). `api` is the
// screen's send and sync, and whether a chat is known to the screen yet. Returns how many were sent, or why the link failed.
export async function sendInviteLink(
  chat: Chat,
  chatIds: string[],
  lang: Lang,
  api: { send: (chatId: string, body: string) => unknown; sync: () => Promise<void>; known: (chatId: string) => boolean },
): Promise<{ ok: true; sent: number } | Failure> {
  const link = await inviteLinkOf(chat, false);
  if (!link.ok) return link;
  await api.sync();
  const ready = await chatsKnown(api.known, chatIds);
  for (const chatId of ready) api.send(chatId, inviteText(chat, link.url, lang));
  return { ok: true, sent: ready.length };
}

// The group key sealed to some people's devices, for them to read the group's name (lib/e2e/group.ts). Undefined when this browser
// doesn't hold the key, or nobody's devices can be reached: they are then added with no key, and a member sends it later.
export async function keyEnvelopeForPeople(chat: Chat, userIds: Id[]): Promise<string | undefined> {
  if (!isEncryptedGroup(chat) || userIds.length === 0) return undefined;
  const key = await groupKeyOf(chat).catch(() => null);
  if (!key) return undefined;
  return keyEnvelopeFor(chat.id, key, userIds).catch(() => undefined);
}

// A new encrypted group: its name and description sealed under a new key, and the key sealed to its members' devices, which are the
// people in `memberIds` (the maker included). The group is not kept under its key here until it is made (rememberGroupKey).
export async function sealNewGroup(name: string, description: string, memberIds: Id[]): Promise<{ key: string; nameCipher: string; descriptionCipher: string; keyEnvelope: string }> {
  const key = newKey();
  const nameCipher = await sealWith(key, name);
  const descriptionCipher = description.trim() ? await sealWith(key, description.trim()) : "";
  const keyEnvelope = await keyEnvelopeFor(null, key, memberIds);
  return { key, nameCipher, descriptionCipher, keyEnvelope };
}

// An invite preview's name, description and photo, opened with the link's key from the fragment. Null where it can't be read.
export async function openInvitePreview(
  linkKey: string | null,
  preview: { chatId?: string; keyCipher?: string; nameCipher?: string; descriptionCipher?: string; photoCipher?: string },
): Promise<{ key: string; name: string; description: string; photo: string } | null> {
  if (!linkKey || !preview.keyCipher) return null;
  const key = await openWith<string>(linkKey, preview.keyCipher);
  if (typeof key !== "string") return null;
  const name = preview.nameCipher ? await openGroupText(key, preview.nameCipher) : null;
  const description = preview.descriptionCipher ? await openGroupText(key, preview.descriptionCipher) : null;
  if (name === null) return null;
  const photo = preview.photoCipher && preview.chatId ? await openGroupPhoto(key, preview.chatId, preview.photoCipher) : null;
  return { key, name, description: description ?? "", photo: photo ?? "" };
}

// ----- Communities -----

// A community made from now on is sealed: its name and description under a key of its own, K_C, which is its announcement
// channel's group key (the channel's sealed name is the same text). Members get K_C the way a group's members get K_G, through
// their membership of the channel. A community listed in Discover keeps a plain name, so anyone can find it.

// The id of a new community's announcement channel, made here so the browser can keep the community's key under it before
// the server has answered.
export function newAnnouncementId(): string {
  return `ann_${crypto.randomUUID()}`;
}

// A new community's sealed name and description, under a new key, and the key sealed to this person's other devices.
export async function sealNewCommunity(name: string, description: string): Promise<{ key: string; nameCipher: string; descriptionCipher: string; keyEnvelope: string }> {
  const key = newKey();
  const nameCipher = await sealWith(key, name);
  const descriptionCipher = description.trim() ? await sealWith(key, description.trim()) : "";
  return { key, nameCipher, descriptionCipher, keyEnvelope: await ownKeyEnvelope(key) };
}

// A sealed community's new name and description, sealed under its key (its announcement channel's group key), for an admin's
// edit (components/parley/communities.tsx). Null when this browser doesn't hold the key.
export async function sealCommunityEdit(channel: Pick<Chat, "id" | "keyEnvelope" | "keyFrom"> | undefined, announcementChatId: string, name: string, description: string): Promise<{ nameCipher: string; descriptionCipher: string } | null> {
  const key = channel ? await groupKeyOf(channel) : await keptGroupKey(announcementChatId);
  if (!key) return null;
  return { nameCipher: await sealWith(key, name.trim()), descriptionCipher: description.trim() ? await sealWith(key, description.trim()) : "" };
}

// A community as this browser shows it: a sealed one's name and description opened with its announcement channel's key, or the
// placeholder name without it. `channel` is the announcement channel as this browser has it, when it has it.
export async function openCommunity(c: Community, channel: Chat | undefined, lang: Lang): Promise<Community> {
  if (c.nameCipher === undefined) return c;
  const key = channel ? await groupKeyOf(channel) : await keptGroupKey(c.announcementChatId);
  const name = key && c.nameCipher ? await openGroupText(key, c.nameCipher) : null;
  const description = key && c.descriptionCipher ? await openGroupText(key, c.descriptionCipher) : null;
  return { ...c, name: name ?? t(lang, "groups.community.sealedName"), description: description ?? "" };
}

// Whether a community shows the placeholder name: sealed, and this browser hasn't opened it yet.
export function communityWaiting(c: Community, lang: Lang): boolean {
  return c.nameCipher !== undefined && c.name === t(lang, "groups.community.sealedName");
}

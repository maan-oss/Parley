import { randomBytes, randomUUID } from "node:crypto";
import { isMode, modeQuiets } from "../presence";
import { isEffect } from "../effects";
import { isTextScale } from "../text-scale";
import { reservedName } from "../reserved-names";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import { isLang, languageInfo, parseLang, type Lang } from "../i18n/languages";
import { t } from "../i18n";
import { afterCommit, all, detached, inTx, one, run, tx } from "./pg";
import { emit, isOnline } from "./bus";
import { saveMeet } from "./meet-profile";
import { applyOps, applyOpsAt, applyOpsWhen, readDoc, thawMessages, type RevSpan, docPrivacy } from "./docs";
import { archivedMessage, messageIdsOf } from "./archive";
import { userFor, userRow, usersFor } from "./accounts";
import { addToContacts, audienceOf, contactListOf, groupGate, mayAddToGroups, mayMessage, messageGate, setRemoved } from "./contacts";
import { heldIn, meetAllowed, supervisionOf } from "./family-rules";
import { familyRefuses } from "../family";
import {
  STATUS_SETTING_KEYS,
  deleteStatus,
  postStatus,
  reactToStatus,
  scopeMembersChanged,
  statusAudienceChanged,
  statusPairBefore,
  statusPairChanged,
  statusSettingsProblem,
  viewStatus,
  voteOnStatus,
} from "./statuses";
import { statusRule } from "./status-audience";
import { alertHasSomewhere, pushToUser } from "./push";
import { clearScreen, screenColumns, screenFor, screenKindOf, startsScreened } from "./screening";
import { noteOutreach, outreachAnswered, outreachBlocked, outreachReported } from "./outreach";
import { checkEnvelope, copyOrNull, envelopeFor, ownersOf } from "./e2e";
import { clearMeta, encryptsKind, isGroupCipher, type Envelope, type GroupEnvelope } from "../e2e/envelope";
import { checkGroupMessage, dropGroupMessage, groupCipherOf, hydrateOps, keepGroupMessage, memberDevices, slimOps } from "./sender-keys";
import { hasOpened, isViewOnceMedia, recordOpen, registerViewOnce, viewOnceByMessage } from "./view-once";
import { mediaUnusable, removeMedia } from "./uploads";
import { LIVE_DURATIONS, mentionsUser } from "../message-meta";
import { strictBeforeOk } from "../strict-mode";
import { EDIT_WINDOW_MS, MAX_PINS, PIN_DURATIONS, UNSEND_WINDOW_MS, UNDO_WINDOW_MS, isPinned, pinSpanOk } from "../message-policy";
import { LOCAL_OPS, type Op } from "../ops";
import { FOLDER_ID, FOLDER_NAME_MAX, MAX_FOLDERS, MAX_FOLDER_CHATS, cleanListLook, cleanRules } from "../folders";
import { MAX_LABELS, cleanLabel, cleanQuickReplies, type ChatLabel } from "../business";
import {
  BROADCAST_ID,
  BROADCAST_KINDS,
  BROADCAST_MAX,
  BROADCAST_NAME_MAX,
  GROUP_DESCRIPTION_MAX,
  GROUP_NAME_MAX,
  GROUP_WHO,
  MEMBER_TAG_SEALED_MAX,
  permissionNotice,
  type GroupAction,
} from "../groups";
import { notice, noticeText, type NoticeKey, type NoticeVars } from "../notices";
import { messagePreview } from "../preview";
import { isMuted } from "../mute";
import { VIBRATE_CHOICES, alertFeel } from "../chat-sound";
import { MAX_SIGNAL_CHARS, type ServerEvent, type TypingKind } from "../protocol";
import { storeShare } from "./member-share";
import { profileKeysChanged } from "./profile-keys";
import { AUTO_DOWNLOAD_CHOICES, AUTO_MEDIA_KINDS } from "../auto-download";
import { darkHoursOk, isThemeMode } from "../theme";
import { cleanFocusTimes, focusQuiets, reactionPicksOk, zoneOk } from "../focus";
import { QUICK_SWIPES } from "../types";
import type { AutoDownload, BroadcastCopy, BroadcastList, Chat, ChatFolder, Community, Disappearing, GroupPermissions, GroupWho, Message, MessageKind, Reminder, ScheduledCall, Settings, SettingsPatch, State, Ticks, ToneName, User, Visibility } from "../types";
import { messageStyleOk } from "../message-style";
import { isMessageSize } from "../text-scale";
import { bubbleCornersOk, isBubbleChoice } from "../bubbles";
import { SLOW_STEPS, slowStep, slowWaitMs } from "../slow-mode";
import { findWallpaper, isPhotoWallpaper } from "../look";
import { isAppIcon, isAppTheme, isChatStyle, isPlusWallpaper, isPremiumAppIcon, isPremiumAppTheme, isPremiumChatStyle, isPremiumMessageStyle, pinnedChatLimit } from "../billing-rules";
import { isPremiumRingtone, isRingtoneChoice } from "../ringtones";
import { plusFor } from "./billing";
import { MOTION_MAX_BYTES, MOTION_MIME, photoFileId, photoPath } from "@/lib/photo-path";
import { mark } from "./timing";
import { takeTurn } from "./security";
import { CONTACTS_CIPHER_MAX } from "../contact-cards";

// Family supervision's requests, holds and alerts (lib/server/family.ts). That module writes with this one's `send`, so it
// is loaded when first needed rather than imported, and the two don't import each other.
const familyHooks = () => import("./family");

// ----- Chat and membership lookups (the authoritative copy lives in Postgres) -----

interface ChatRow {
  id: string;
  kind: "direct" | "group" | "announcement";
  name: string;
  description: string;
  hue: number;
  photo: string | null;
  community_id: string | null;
  created_by: string | null;
  created_at: number;
  // A group's rules: 'all' or 'admins' (lib/groups.ts).
  perm_edit: string;
  // Advanced chat privacy: 1 when export, forwarding and saving media are off in this chat (commitChatPrivacy).
  advanced_privacy: number;
  // Group setting: 1 when people who join with the invite link wait for an admin to approve them.
  join_approval: number;
  // Group setting: seconds between one member's messages (0 is off; lib/slow-mode.ts).
  slow_seconds: number;
  perm_send: string;
  perm_add: string;
  // Who may set member tags ('all' or 'admins'). Rows from before tags read as 'all'.
  perm_tags?: string | null;
  perm_viral?: string | null;
  // An encrypted group's name and description, sealed under the group's key (lib/e2e/group.ts). Null for a legacy group. The plain
  // name and description of an encrypted group are left empty.
  name_cipher: string | null;
  description_cipher: string | null;
  // An encrypted group's photo: its reference and its file's key, sealed under the group's key. Null for a plain photo (one set
  // before the group's photos were sealed, which stays until it is changed) or none.
  photo_cipher?: string | null;
  // A group's banner picture (a media id, or null for none), its sealed reference for an encrypted group, and its colour's hue.
  banner?: string | null;
  banner_cipher?: string | null;
  banner_hue?: number | null;
}

// A sealed name or description as the browser sends it: "nonce.ciphertext" in base64url, of a size no longer than a name or
// description could seal to.
const SEALED_TEXT = /^[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}$/;
const SEALED_TEXT_MAX = 4_096;
export function sealedTextOk(value: unknown): value is string {
  return typeof value === "string" && value.length <= SEALED_TEXT_MAX && SEALED_TEXT.test(value);
}

export function chatRow(id: string): Promise<ChatRow | undefined> {
  return one<ChatRow>("SELECT * FROM chats WHERE id = ?", [id]);
}

async function memberRows(chatId: string): Promise<{ user_id: string; role: string }[]> {
  // Longest-standing first. People who joined together keep the order they were added in.
  // Ties on joined_at fall back to the primary key (user_id): Postgres has no rowid to keep insertion order.
  return all<{ user_id: string; role: string }>("SELECT user_id, role FROM chat_members WHERE chat_id = ? ORDER BY joined_at, seq", [chatId]);
}

export async function memberIds(chatId: string): Promise<string[]> {
  return (await memberRows(chatId)).map((r) => r.user_id);
}

async function roleOf(chatId: string, userId: string): Promise<string | null> {
  const row = await one<{ role: string }>("SELECT role FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
  return row?.role ?? null;
}

export async function isMember(chatId: string, userId: string): Promise<boolean> {
  return (await roleOf(chatId, userId)) !== null;
}

export async function isBlocked(by: string, who: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", [by, who])) !== undefined;
}

// Whether a one-to-one chat has a block either way between its two people (groups never do).
async function blockedInChat(chatId: string, actor: string): Promise<boolean> {
  const row = await chatRow(chatId);
  if (!row || row.kind !== "direct") return false;
  const other = (await memberIds(chatId)).find((x) => x !== actor);
  return !!other && ((await isBlocked(other, actor)) || (await isBlocked(actor, other)));
}

function directId(a: string, b: string): string {
  return `d_${[a, b].sort().join("_")}`;
}

// A person's chat with themselves ("Message yourself"): a direct chat of one. Their other devices see it too.
export function selfChatId(userId: string): string {
  return directId(userId, userId);
}

// Whether a chat may carry an envelope with no other recipients: the chat of one person (their own), or a chat where
// the sender is now the only member (everyone else left). Nobody else can read such a message, so it may be empty.
export async function chatAllowsEmpty(chatId: string, userId: string): Promise<boolean> {
  return chatId === selfChatId(userId) || (await memberIds(chatId)).every((id) => id === userId);
}

// Everyone who shares at least one chat with this person. In a community's announcements only its admins and each member
// count, not the members among themselves: they don't see each other there (chatOps), and a member of a community of
// thousands coming online shouldn't be told to every one of them.
export async function contactsOf(userId: string): Promise<string[]> {
  const rows = await all<{ id: string }>(
    `SELECT DISTINCT b.user_id AS id FROM chat_members a
       JOIN chat_members b ON a.chat_id = b.chat_id
       JOIN chats c ON c.id = a.chat_id
       WHERE a.user_id = ? AND b.user_id != ? AND (c.kind != 'announcement' OR a.role = 'admin' OR b.role = 'admin')`,
    [userId, userId],
  );
  return rows.map((r) => r.id);
}

async function hasChat(viewer: string, chatId: string): Promise<boolean> {
  const doc = await readDoc(viewer);
  return !!doc && doc.chats.some((c) => c.id === chatId);
}

// A person's first name, for the lines a chat shows. "" when they're gone; the line then says "Someone" in
// the reader's language (lib/notices.ts).
async function nameOf(userId: string): Promise<string> {
  return (await userRow(userId))?.name.split(" ")[0] ?? "";
}

// The language a person reads Parley in, for the few words the server writes for them alone.
async function langOf(userId: string): Promise<Lang> {
  return parseLang((await settingsOf(userId))?.language);
}

// ----- Building what each person should see -----

export async function adminsOf(chatId: string): Promise<string[]> {
  return (await all<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ? AND role = 'admin' ORDER BY joined_at, seq", [chatId])).map((r) => r.user_id);
}

// The group's moderators, on the chat only when it has some.
async function modsOf(chatId: string): Promise<{ mods?: string[] }> {
  const mods = (await all<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ? AND role = 'mod' ORDER BY joined_at, seq", [chatId])).map((r) => r.user_id);
  return mods.length ? { mods } : {};
}

// Whether this person looks after the group: an admin or a moderator.
async function moderates(chatId: string, userId: string): Promise<boolean> {
  const role = await roleOf(chatId, userId);
  return role === "admin" || role === "mod";
}

const who = (v: string | null | undefined): GroupWho => (v === "admins" ? "admins" : "all");

// A group's rules as saved. Rows from before the rules existed read as the defaults.
export function permissionsOf(row: Pick<ChatRow, "perm_edit" | "perm_send" | "perm_add" | "perm_tags" | "perm_viral">): GroupPermissions {
  return { editInfo: row.perm_edit === "all" ? "all" : "admins", send: who(row.perm_send), addMembers: who(row.perm_add), tags: who(row.perm_tags), viral: who(row.perm_viral) };
}

// Whether this person may do this in a chat by its rules: admins always may, other members of a group
// when the rule says everyone. Announcement channels are for admins.
// A draft is kept only as its envelope, sealed to this person's own devices (lib/e2e/client.ts). Plain text from a browser
// that predates that is dropped rather than stored. A draftCipher must be an envelope from this person's devices, or "" for
// no draft. Returns the patch to apply, or null when the draft is malformed.
type ChatPatch = Extract<Op, { type: "chat" }>["patch"];
const CHAT_PATCH_KEYS = new Set<string>(["pinned", "archived", "mutedUntil", "draftCipher", "wallpaper", "bubble", "disappearing", "unread", "autoTranslate", "serverTranslate", "tone", "vibrate", "ringtone", "mediaDownload", "pinOrder"]);
async function checkedDraft(userId: string, patch: ChatPatch): Promise<ChatPatch | null> {
  const kept: ChatPatch = { ...patch };
  delete kept.draft;
  if (kept.draftCipher === undefined || kept.draftCipher === "") return kept;
  return (await checkEnvelope(userId, kept.draftCipher, undefined, true)).ok ? kept : null;
}

async function allowedIn(row: ChatRow, actor: string, action: GroupAction): Promise<boolean> {
  const role = await roleOf(row.id, actor);
  if (role === null || row.kind === "direct") return false;
  if (role === "admin") return true;
  return row.kind === "group" && permissionsOf(row)[action] === "all";
}

// A group's photo as a /media/ path, for the people in it. "" when there is none, and for a sealed photo, which goes as its
// sealed reference instead (photoFields).
export async function chatPhotoFor(viewer: string, row: Pick<ChatRow, "id" | "photo" | "photo_cipher">): Promise<string> {
  return row.photo && !row.photo_cipher && (await isMember(row.id, viewer)) ? `/media/${row.photo}` : "";
}

// A sealed group photo's field for a member: its sealed reference. A plain photo, or none, has no field.
function photoFields(row: Pick<ChatRow, "photo_cipher">): Pick<Chat, "photoCipher"> {
  return row.photo_cipher ? { photoCipher: row.photo_cipher } : {};
}

// Whether a group is encrypted: its name and description are sealed under its key (lib/e2e/group.ts), and it has no plain ones.
export function isSealedGroup(row: Pick<ChatRow, "name_cipher">): boolean {
  return typeof row.name_cipher === "string";
}

// A group's name as one person reads it. An encrypted group's name is not known to the server, so it reads as "Group" in their language.
export async function labelFor(viewer: string, row: Pick<ChatRow, "name" | "name_cipher">): Promise<string> {
  return isSealedGroup(row) ? t(await langOf(viewer), "chats.palette.group") : row.name;
}

// An encrypted group's sealed fields, and what this person holds of its key: their own copy of the key envelope, and the members who
// have no copy yet (keyless), to whom a member with the key can send it.
export async function groupKeyFields(row: ChatRow, viewer: string): Promise<Pick<Chat, "nameCipher" | "descriptionCipher" | "keyEnvelope" | "keyFrom" | "keyless">> {
  const rows = await all<{ user_id: string; key_envelope: string | null; key_from: string | null }>(
    "SELECT user_id, key_envelope, key_from FROM chat_members WHERE chat_id = ? ORDER BY joined_at, seq",
    [row.id],
  );
  const mine = rows.find((r) => r.user_id === viewer);
  return {
    nameCipher: row.name_cipher ?? "",
    descriptionCipher: row.description_cipher ?? "",
    keyEnvelope: mine?.key_envelope ?? undefined,
    keyFrom: mine?.key_from ?? undefined,
    keyless: rows.filter((r) => r.key_envelope === null).map((r) => r.user_id),
  };
}

// An encrypted group's member tags, sealed as the members' browsers sent them (lib/groups.ts, mayTag). The server never reads them.
async function tagsOf(chatId: string): Promise<Record<string, string>> {
  const rows = await all<{ user_id: string; tag: string }>("SELECT user_id, tag FROM chat_members WHERE chat_id = ? AND tag IS NOT NULL", [chatId]);
  return Object.fromEntries(rows.map((r) => [r.user_id, r.tag]));
}

// What a fresh copy shows of each group and channel in a person's list, as projection.ts sets it over the saved chat: the photo
// for members only, and for members the name, description, admins, rules and (encrypted groups) the key fields. Five queries
// in all, whatever the number of groups. A chat that no longer exists maps to null (it shows with no photo).
export type GroupFields = Partial<Pick<Chat, "photo" | "photoCipher" | "banner" | "bannerCipher" | "bannerHue" | "name" | "description" | "admins" | "mods" | "permissions" | "nameCipher" | "descriptionCipher" | "keyEnvelope" | "keyFrom" | "keyless" | "tagCiphers">>;

// A group's banner for the people in it: the picture as a /media/ path (a plain banner), or its sealed reference (an encrypted
// group's, which their browsers open), and the colour. Everything is "" or missing for someone who is not in the group.
function bannerFields(row: Pick<ChatRow, "banner" | "banner_cipher" | "banner_hue">, isIn: boolean): Pick<GroupFields, "banner" | "bannerCipher" | "bannerHue"> {
  if (!isIn) return { banner: "" };
  return {
    banner: row.banner && !row.banner_cipher ? `/media/${row.banner}` : "",
    bannerCipher: row.banner_cipher || undefined,
    bannerHue: row.banner_hue ?? undefined,
  };
}
export async function groupFieldsFor(viewer: string, chatIds: string[]): Promise<Map<string, GroupFields | null>> {
  const out = new Map<string, GroupFields | null>();
  if (chatIds.length === 0) return out;
  const [rows, mine] = await Promise.all([
    all<ChatRow>("SELECT * FROM chats WHERE id = ANY(?::text[])", [chatIds]),
    all<{ chat_id: string }>("SELECT chat_id FROM chat_members WHERE user_id = ? AND chat_id = ANY(?::text[])", [viewer, chatIds]),
  ]);
  const member = new Set(mine.map((r) => r.chat_id));
  const inIds = rows.filter((r) => member.has(r.id)).map((r) => r.id);
  const sealedIds = rows.filter((r) => member.has(r.id) && isSealedGroup(r)).map((r) => r.id);
  const [admins, keys] = await Promise.all([
    inIds.length ? all<{ chat_id: string; user_id: string; role: string }>("SELECT chat_id, user_id, role FROM chat_members WHERE chat_id = ANY(?::text[]) AND role IN ('admin', 'mod') ORDER BY joined_at, seq", [inIds]) : [],
    sealedIds.length
      ? all<{ chat_id: string; user_id: string; key_envelope: string | null; key_from: string | null; tag: string | null }>(
          "SELECT chat_id, user_id, key_envelope, key_from, tag FROM chat_members WHERE chat_id = ANY(?::text[]) ORDER BY joined_at, seq",
          [sealedIds],
        )
      : [],
  ]);
  const group = <T extends { chat_id: string }>(list: T[]) => {
    const by = new Map<string, T[]>();
    for (const r of list) by.set(r.chat_id, [...(by.get(r.chat_id) ?? []), r]);
    return by;
  };
  const adminsBy = group(admins);
  const keysBy = group(keys);
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const id of chatIds) {
    const row = byId.get(id);
    if (!row) {
      out.set(id, null);
      continue;
    }
    const isIn = member.has(id);
    // A sealed photo goes to members as its sealed reference only (photoFields), which their browsers open.
    const photo = row.photo && isIn && !row.photo_cipher ? `/media/${row.photo}` : "";
    if (!isIn) {
      out.set(id, { photo, ...bannerFields(row, false) });
      continue;
    }
    const fields: GroupFields = {
      photo,
      ...photoFields(row),
      ...bannerFields(row, true),
      name: row.name,
      description: row.description,
      admins: (adminsBy.get(id) ?? []).filter((r) => r.role === "admin").map((r) => r.user_id),
      mods: (adminsBy.get(id) ?? []).filter((r) => r.role === "mod").map((r) => r.user_id),
      ...(row.kind === "group" ? { permissions: permissionsOf(row) } : {}),
    };
    if (isSealedGroup(row)) {
      const memberKeys = keysBy.get(id) ?? [];
      const own = memberKeys.find((r) => r.user_id === viewer);
      Object.assign(fields, {
        nameCipher: row.name_cipher ?? "",
        descriptionCipher: row.description_cipher ?? "",
        keyEnvelope: own?.key_envelope ?? undefined,
        keyFrom: own?.key_from ?? undefined,
        keyless: memberKeys.filter((r) => r.key_envelope === null).map((r) => r.user_id),
        tagCiphers: Object.fromEntries(memberKeys.filter((r) => r.tag !== null).map((r) => [r.user_id, r.tag as string])),
      });
    }
    out.set(id, fields);
  }
  return out;
}

async function chatView(viewer: string, row: ChatRow, members: string[], lastAt: number): Promise<Chat> {
  let name = row.name;
  let hue = row.hue;
  let photo = await chatPhotoFor(viewer, row);
  if (row.kind === "direct" && row.id === selfChatId(viewer)) {
    // Message yourself is named for what it is, with the viewer's own photo and colour.
    const me = await userFor(viewer, viewer);
    name = t(await langOf(viewer), "chats.messageYourself");
    hue = me?.hue ?? row.hue;
    photo = me?.photo ?? "";
  } else if (row.kind === "direct") {
    const other = members.find((m) => m !== viewer);
    const u = other ? await userFor(viewer, other) : null;
    name = u?.name ?? t(await langOf(viewer), "settings.deleteAccount.name");
    hue = u?.hue ?? row.hue;
    photo = u?.photo ?? "";
  }
  return {
    id: row.id,
    kind: row.kind,
    name,
    hue,
    photo,
    description: row.description,
    memberIds: members,
    admins: await adminsOf(row.id),
    ...(row.kind === "group" ? await modsOf(row.id) : {}),
    ...(row.kind === "group" && row.created_by && members.includes(row.created_by) ? { createdBy: row.created_by } : {}),
    communityId: row.community_id,
    pinned: false,
    archived: false,
    mutedUntil: 0,
    locked: false,
    advancedPrivacy: row.advanced_privacy === 1,
    joinApproval: row.join_approval === 1,
    slowSeconds: slowStep(row.slow_seconds),
    unread: 0,
    draft: "",
    lastAt,
    wallpaper: "default",
    // A chat new to this person starts with their default timer. One they already have keeps its own (see ops.ts).
    disappearing: (await settingsOf(viewer))?.defaultDisappearing ?? "off",
    exited: false,
    ...(row.kind === "group" ? { permissions: permissionsOf(row) } : {}),
    ...(isSealedGroup(row) ? { ...(await groupKeyFields(row, viewer)), tagCiphers: await tagsOf(row.id) } : {}),
    ...(row.kind !== "direct" && (await isMember(row.id, viewer)) ? photoFields(row) : {}),
    // A message request, or a group on its safety card, until this person decides (lib/server/screening.ts).
    screen: row.kind === "announcement" ? undefined : await screenFor(row.id, viewer),
  };
}

async function usersOp(viewer: string, ids: string[]): Promise<Op[]> {
  const users = await usersFor(viewer, ids);
  return users.length ? [{ type: "upsertUsers", users }] : [];
}

// Ops that bring a viewer up to date on one chat: the people in it, and the chat itself.
// A community's announcements are the exception: someone who isn't one of its admins gets the admins and themselves, and how
// many are in it. As in WhatsApp, the members of an announcement group don't see each other, and a channel of thousands doesn't
// send each of them thousands of profiles.
export async function chatOps(viewer: string, chatId: string, messages: Message[] = []): Promise<Op[]> {
  const row = await chatRow(chatId);
  if (!row) return [];
  const members = await memberIds(chatId);
  if (row.kind === "announcement") {
    const admins = await adminsOf(chatId);
    const shown = admins.includes(viewer) ? members : members.filter((m) => m === viewer || admins.includes(m));
    return [...(await usersOp(viewer, shown)), { type: "newChat", chat: { ...(await chatView(viewer, row, shown, Date.now())), memberCount: members.length }, messages }];
  }
  return [...(await usersOp(viewer, members)), { type: "newChat", chat: await chatView(viewer, row, members, Date.now()), messages }];
}

// A system line: a key in the notices namespace and its values, which each reader's screen puts into their
// own language (lib/notices.ts). The body keeps the English, for copies that can't read the notice.
export type Line = { key: NoticeKey; vars?: NoticeVars };

function lineFields(line: Line): Pick<Message, "body" | "meta"> {
  const n = notice(line.key, line.vars);
  return { body: noticeText("en", n, "", false), meta: { notice: n } };
}

// The same line (same id), worded for one reader.
export function withLine(base: Message, line: Line): Message {
  return { ...base, ...lineFields(line) };
}

// A system line into one person's copy of a chat, bringing the chat to them first if their copy doesn't have it (they
// removed it from their list, say).
export async function insertLine(viewer: string, chatId: string, message: Message, bumpUnread: boolean): Promise<void> {
  await send(viewer, [...((await hasChat(viewer, chatId)) ? [] : await chatOps(viewer, chatId)), { type: "insert", message, bumpUnread }]);
}

// One system line, worded for each person: "You changed…" for whoever did it, "Ada changed…" for everyone
// else. Every copy has the same id, so the line shows once however it arrives.
function lineFor(base: Message, actor: string, viewer: string, line: (you: boolean) => Line): Message {
  return withLine(base, line(viewer === actor));
}

export function systemMessage(chatId: string, senderId: string, line: Line): Message {
  return {
    id: randomUUID(),
    chatId,
    senderId,
    kind: "system",
    ...lineFields(line),
    replyToId: null,
    forwarded: false,
    createdAt: Date.now(),
    ticks: "read",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  };
}

// Writes ops into one person's saved copy and pushes them to their open tabs.
// Returns how many tabs received them. A group message's sealed copy is kept once (lib/server/sender-keys.ts): the saved copy
// holds its stub, and what goes to the tabs carries the copy itself.
// When the save changed the person's messages, the event carries the copy's rev before and after it, so a tab that has seen
// everything up to the first keeps its delta-sync cursor current (lib/sync.ts advance). The tab that made the change gets
// the numbers alone, since it has applied the change already.
export async function send(viewer: string, ops: Op[], exceptClientId?: string): Promise<number> {
  if (ops.length === 0) return 0;
  return announce(viewer, ops, await applyOpsAt(viewer, slimOps(ops)), exceptClientId);
}

// Tells the person's open tabs about ops already saved in their copy (send, and deliverToMembers).
async function announce(viewer: string, ops: Op[], span: RevSpan | null, exceptClientId?: string): Promise<number> {
  const rev = span && span[1] > span[0] ? span : undefined;
  const event: ServerEvent = rev ? { type: "ops", ops: await hydrateOps(ops), rev } : { type: "ops", ops: await hydrateOps(ops) };
  return emit(viewer, event, exceptClientId, rev && exceptClientId ? { type: "rev", rev } : undefined);
}

async function setTicks(owner: string, messageIds: string[], ticks: Ticks) {
  if (messageIds.length) await send(owner, [{ type: "ticks", messageIds, ticks, at: Date.now() }]);
}

export async function settingsOf(userId: string): Promise<Settings | null> {
  return (await readDoc(userId))?.settings ?? null;
}

// ----- Messages -----

const KINDS: MessageKind[] = ["text", "image", "document", "voice", "contact", "poll", "location", "sticker", "album", "video", "event", "pin", "product"];
const RSVP_CHOICES = ["yes", "maybe", "no"];
const MAX_ALBUM = 100;

function cleanMeta(meta: Message["meta"]): Message["meta"] {
  const out: Message["meta"] = { ...meta };
  // A status quote is sealed in a reply's payload (lib/e2e/flow.ts). One sent in the clear is dropped, so no quote is kept unsealed.
  delete out.status;
  delete out.statusMention;
  // So are link previews, who has opened a view once message, and a live location's timing.
  delete out.preview;
  delete out.openedBy;
  delete out.askedBy;
  delete out.resent;
  delete out.live;
  delete out.copies;
  // Where a live share is going, and the arrival note it leaves, travel sealed in the payload only. A copy sent in the clear
  // (by a share started before encryption) is dropped, so the server never keeps a destination it could read.
  delete out.dest;
  delete out.arrived;
  // Who is going to an event is recorded by rsvp, never taken from the message. Votes are recorded by vote the same way.
  delete out.rsvps;
  delete out.answers;
  delete out.votes;
  // An event's suggested reminder travels sealed in its payload.
  delete out.remind;
  // And a system line's notice: only the server writes those.
  delete out.notice;
  // How many times a message was forwarded travels sealed in its payload (lib/forwarding.ts); the server keeps none in the clear.
  delete out.forwards;
  if (out.viewOnce !== true) delete out.viewOnce;
  // Sent without sound: a plain true, or nothing.
  if (out.silent !== true) delete out.silent;
  // A message effect is one of the known names, or none (lib/effects.ts).
  if (out.effect !== undefined && !isEffect(out.effect)) delete out.effect;
  // A video message's mark is a plain true (and only a clip keeps it: see commitInsert).
  if (out.videoNote !== true) delete out.videoNote;
  if (out.keep !== true) delete out.keep;
  if (out.mentionAll !== true) delete out.mentionAll;
  // A role mention: the message reaches people only through a member tag (lib/message-meta.ts findMentions).
  if (out.mentionRole !== true) delete out.mentionRole;
  if (out.mentions !== undefined && (!Array.isArray(out.mentions) || out.mentions.some((id) => typeof id !== "string"))) delete out.mentions;
  // A reply to one photo of an album names it by its place in the album.
  if (out.replyItem !== undefined && !(Number.isInteger(out.replyItem) && out.replyItem >= 0 && out.replyItem < MAX_ALBUM)) delete out.replyItem;
  if (out.src !== undefined && !out.src.startsWith("/media/")) delete out.src;
  if (out.poster !== undefined && !out.poster.startsWith("/media/")) delete out.poster;
  if (out.items !== undefined) {
    out.items = out.items
      .filter((i) => typeof i.src === "string" && i.src.startsWith("/media/"))
      .slice(0, MAX_ALBUM)
      .map((i) => ({ src: i.src, w: Math.max(1, Math.round(i.w)), h: Math.max(1, Math.round(i.h)) }));
  }
  return out;
}

// A shared contact card needs the shared person's profile on the reader's side too.
async function contactOps(viewer: string, message: Message): Promise<Op[]> {
  const id = message.kind === "contact" ? message.meta.contactId : undefined;
  return id ? usersOp(viewer, [id]) : [];
}

// A message as one person keeps it. An encrypted message keeps only that person's entries (lib/server/e2e.ts). A group message
// sealed once is the same for everyone.
async function copyFor(message: Message, userId: string): Promise<Message> {
  if (!message.cipher || isGroupCipher(message.cipher)) return message;
  const envelope = JSON.parse(message.cipher) as Parameters<typeof envelopeFor>[0];
  return { ...message, cipher: envelopeFor(envelope, await ownersOf(Object.keys(envelope.c)), userId) };
}

// The members of a chat that what happens in it may reach: all of them, but a supervised teen whose membership waits for their
// parent's yes, or who the parent said no for (lib/server/family.ts). Edits, reactions, pins, live locations and typing go
// to these only, so nothing of a held chat reaches the teen's devices.
async function reachable(chatId: string): Promise<string[]> {
  const [members, held] = await Promise.all([memberIds(chatId), heldIn(chatId)]);
  return held.size ? members.filter((id) => !held.has(id)) : members;
}

// How many members' copies of one message are written at the same time.
const FAN_OUT = Math.max(1, Math.min(8, Number(process.env.PARLEY_DB_POOL ?? 10) - 2));

// Runs `work` on every item, at most `limit` at a time, and waits for all of them. One that fails doesn't stop the others;
// the first failure is thrown once all have finished.
async function eachAtOnce<T>(items: T[], limit: number, work: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  let failed: unknown = null;
  const lane = async () => {
    while (next < items.length) {
      const item = items[next++];
      try {
        await work(item);
      } catch (e) {
        failed ??= e;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
  if (failed) throw failed;
}

// For a group's board (lib/server/boards.ts): someone's place in a group (null when they aren't in it), whether its rules let
// them do something, and a line in the chat everyone in it sees ("Ada added to the board"), the one who did it reading it as
// theirs.
export function memberRole(chatId: string, userId: string): Promise<string | null> {
  return roleOf(chatId, userId);
}
export function nameOfUser(userId: string): Promise<string> {
  return nameOf(userId);
}
export async function mayDoInGroup(chatId: string, userId: string, action: GroupAction): Promise<boolean> {
  const row = await chatRow(chatId);
  return !!row && allowedIn(row, userId, action);
}
export async function postGroupLine(chatId: string, actor: string, line: (you: boolean) => Line): Promise<void> {
  const base = systemMessage(chatId, actor, line(false));
  await eachAtOnce(await memberIds(chatId), FAN_OUT, async (m) => {
    await send(m, [{ type: "insert", message: lineFor(base, actor, m, line), bumpUnread: false }]);
  });
}

async function deliverMessage(actor: string, chatId: string, message: Message, clientId: string, known?: Map<string, "held" | "declined">) {
  const members = await memberIds(chatId);
  const held = known ?? (await heldIn(chatId));
  const sent: Message = { ...message, senderId: actor, ticks: "sent" };

  // The sender's own copy: already on screen, so skip the tab that sent it.
  const senderOps = [
    ...((await hasChat(actor, chatId)) ? [] : await chatOps(actor, chatId)),
    ...(await contactOps(actor, sent)),
    { type: "insert" as const, message: await copyFor(sent, actor), bumpUnread: false },
  ];
  await send(actor, senderOps, clientId);
  mark("sender-saved", message.id);

  // The sender's copy is kept, so the message is the server's now: the send is answered here, and the sender's screen shows
  // Sent at once, however many people the chat has. Everyone else's copy follows straight after, in the background, in the
  // order the chat's messages came (inOrder), so a quick second message never overtakes the first.
  const has = new Set<string>();
  inOrder(chatId, () => deliverToMembers(actor, chatId, message, sent, members, held, has), message.id);
}

// Each chat's deliveries, one after another: the promise of the newest, so the next one waits for it. Kept on globalThis, as
// the live calls are, so every Next.js runtime on this server shares the one line per chat.
const deliveries: Map<string, Promise<void>> = ((globalThis as { __parleyDeliveries?: Map<string, Promise<void>> }).__parleyDeliveries ??= new Map());

// The same, by message: an edit, reaction, vote or delete of a message waits only for that message's delivery, not the chat's.
const delivering: Map<string, Promise<void>> = ((globalThis as { __parleyDelivering?: Map<string, Promise<void>> }).__parleyDelivering ??= new Map());

// The sender has been told Sent, so a delivery that fails (the database busy, or restarting) is tried again until it goes through: at
// once, then further apart, for about ten minutes. `work` skips whoever already has it.
const DELIVER_AGAIN_MS = [100, 400, 1500, 5000, 15_000, 30_000, 60_000, 120_000, 180_000, 180_000];
async function untilDone(chatId: string, work: () => Promise<void>): Promise<void> {
  for (let n = 0; ; n += 1) {
    try {
      return await work();
    } catch (e) {
      const wait = DELIVER_AGAIN_MS[n];
      console.error(`delivery to a chat's members failed${wait ? ", trying again" : " for good"}`, chatId, e);
      if (!wait) return;
      await new Promise((done) => setTimeout(done, wait + Math.random() * 100));
    }
  }
}

function inOrder(chatId: string, work: () => Promise<void>, messageId?: string) {
  // Started once what it delivers is committed, and never as part of that transaction.
  if (inTx()) return afterCommit(() => inOrder(chatId, work, messageId));
  const before = deliveries.get(chatId) ?? Promise.resolve();
  const done = before.then(() => detached(() => untilDone(chatId, work)));
  deliveries.set(chatId, done);
  if (messageId) delivering.set(messageId, done);
  void done.then(() => {
    if (deliveries.get(chatId) === done) deliveries.delete(chatId);
    if (messageId && delivering.get(messageId) === done) delivering.delete(messageId);
  });
}

// Waits for the deliveries a chat has under way (tests, and a server shutting down cleanly).
export async function deliveriesSettled(chatId?: string): Promise<void> {
  await Promise.all(chatId ? [deliveries.get(chatId)] : [...deliveries.values()]);
}

async function deliverToMembers(actor: string, chatId: string, message: Message, sent: Message, members: string[], held: Map<string, "held" | "declined">, has: Set<string>) {
  // A pin message (lib/pins.ts) changes what is pinned: it is not a new message to read, so it is neither counted unread nor alerted.
  const quiet = message.kind === "pin";
  let reached = false;
  // (`has`: who has it already, from a try that failed for somebody else.)
  const others = members.filter((m) => m !== actor && !has.has(m));
  mark("members", message.id);
  // What the alerts need to know about everyone, asked once for the whole chat rather than once for each member: who has an
  // alert to send to at all (a browser or phone set up for alerts), whose chat is on a safety card or is a request, and who
  // has blocked the sender or been blocked by them.
  const [pushable, screened, blocked, apps, browsers, asked] = quiet ? NO_ALERT_FACTS : await alertFacts(chatId, actor, others);
  mark("facts", message.id);
  // A message into a request the sender started: they have written to someone who doesn't have them as a contact, which is
  // noted once with what that person does about it (lib/server/outreach.ts). Opening a chat without writing isn't.
  for (const m of asked) await noteOutreach(actor, m);
  // Each member's copy is written to their own store, so several go at once: a big group's message reaches its last member in
  // about the time a small group's does, not one member after another. FAN_OUT stays under the database pool (lib/server/pg.ts).
  await eachAtOnce(others, FAN_OUT, async (m) => {
    // A supervised teen's chat waiting for their parent's yes: their copy is kept aside until the parent decides, and nothing
    // goes to their devices. One the parent said no to keeps nothing.
    const hold = held.get(m);
    if (hold) {
      if (hold === "held" && !quiet) await (await familyHooks()).holdMessage(m, chatId, await copyFor(sent, m));
      has.add(m);
      return;
    }
    const ops: Op[] = [...(await contactOps(m, sent)), { type: "insert", message: await copyFor(sent, m), bumpUnread: !quiet }];
    // Straight into the copy when it has the chat (nearly always); otherwise the chat comes first, as it did before.
    const saved = await applyOpsWhen(m, (s) => s.chats.some((c) => c.id === chatId), slimOps(ops));
    if (saved === null) return;
    if (saved !== "skipped") has.add(m);
    let tabs = 0;
    mark(`saved ${m.slice(0, 4)}`, message.id);
    const online = saved !== "skipped" && (await isOnline(m));
    if (saved === "skipped") {
      tabs = await send(m, [...(await chatOps(m, chatId)), ...ops]);
      has.add(m);
      // Someone with no tab open anywhere has nothing to hear it: they read it from their copy when they next open Parley.
    } else if (online) tabs = await announce(m, ops, saved.rev);
    mark(`tabs ${m.slice(0, 4)} ${tabs}`, message.id);
    // A tab on another machine got it too (announce counts this machine's), so being online anywhere counts as delivered.
    const here = tabs > 0 || online || (saved === "skipped" && (await isOnline(m)));
    if (here) reached = true;
    // The alert goes to each of their devices that can't show it itself (lib/server/push.ts, pushNow): a phone's app always,
    // a browser unless Parley is open in it. It is only left unworded when it would go nowhere: no app, and every browser
    // set up for alerts is showing Parley. A tab still connected but away (the app in the background) never counts as showing.
    if (!quiet && pushable.has(m) && !screened.has(m) && !blocked.has(m) && (!here || (await alertHasSomewhere(m, apps.has(m), browsers.get(m) ?? [])))) await alertWhileClosed(m, chatId, sent);
  });
  mark("delivered", message.id);
  // "Delivered" means at least one other person's open tab received it.
  if (reached) await setTicks(actor, [message.id], "delivered");
}

// For deliverToMembers: of these people, who has somewhere for an alert to go, whose copy of the chat is a request or on its
// safety card, and who is blocked either way with the sender. alertWhileClosed asks the same of each one again before alerting.
type AlertFacts = [pushable: Set<string>, screened: Set<string>, blocked: Set<string>, apps: Set<string>, browsers: Map<string, string[]>, asked: Set<string>];
const NO_ALERT_FACTS: AlertFacts = [new Set(), new Set(), new Set(), new Set(), new Map(), new Set()];

// Also: who has a phone app (it is always sent the alert), the sessions of each person's browsers set up for alerts, and whose
// copy is a request this sender started.
async function alertFacts(chatId: string, sender: string, people: string[]): Promise<AlertFacts> {
  if (people.length === 0) return NO_ALERT_FACTS;
  const [web, native, screens, blocks] = await Promise.all([
    all<{ user_id: string; session_id: string }>("SELECT DISTINCT user_id, session_id FROM push_subscriptions WHERE user_id = ANY(?::text[])", [people]),
    all<{ user_id: string }>("SELECT DISTINCT user_id FROM native_push WHERE user_id = ANY(?::text[])", [people]),
    all<{ user_id: string; screen: string; screen_by: string | null }>("SELECT user_id, screen, screen_by FROM chat_members WHERE chat_id = ? AND screen IN ('request', 'group')", [chatId]),
    all<{ user_id: string; blocked_id: string }>("SELECT user_id, blocked_id FROM blocks WHERE (user_id = ? AND blocked_id = ANY(?::text[])) OR (blocked_id = ? AND user_id = ANY(?::text[]))", [
      sender,
      people,
      sender,
      people,
    ]),
  ]);
  const browsers = new Map<string, string[]>();
  for (const r of web) browsers.set(r.user_id, [...(browsers.get(r.user_id) ?? []), r.session_id]);
  return [
    new Set([...web, ...native].map((r) => r.user_id)),
    new Set(screens.map((r) => r.user_id)),
    new Set(blocks.map((r) => (r.user_id === sender ? r.blocked_id : r.user_id))),
    new Set(native.map((r) => r.user_id)),
    browsers,
    new Set(screens.filter((r) => r.screen === "request" && r.screen_by === sender).map((r) => r.user_id)),
  ];
}

// Whether a message replies to one of `userId`'s own messages in the chat.
function repliesTo(list: Message[] | undefined, message: Message, userId: string): boolean {
  if (!message.replyToId || !list) return false;
  return list.find((m) => m.id === message.replyToId)?.senderId === userId;
}

// The buzz of a role or @everyone alert, when the chat has none of its own: three long pulses, so it isn't mistaken for a name.
const ROLE_VIBRATE = [180, 90, 180, 90, 180];

// Someone with no open tab gets a Web Push alert, if their own settings allow it for this chat.
// Runs after the message is applied to their copy, so the chat and sender are already in it.
// Being mentioned by name gets through a muted group, as it does on the open-tab alerts.
async function alertWhileClosed(recipient: string, chatId: string, message: Message) {
  if ((await isBlocked(recipient, message.senderId)) || (await isBlocked(message.senderId, recipient))) return;
  // A message request, or a group on its safety card, stays silent until the person decides, mentions included. Read from
  // their own membership, so nothing the sender's browser does can make it ring (lib/server/screening.ts).
  if (await screenKindOf(chatId, recipient)) return;
  const doc = await readDoc(recipient);
  const chat = doc?.chats.find((c) => c.id === chatId);
  if (!doc || !chat || chat.screen) return;
  const mention = mentionsUser(message, recipient);
  // Being named, or reached through a role you hold, gets through a muted group. @everyone does not.
  if (isMuted(chat) && mention !== "direct" && mention !== "role") return;
  // Someone muted from their profile: quiet, unless they name you.
  if (doc.settings.quietPeople?.includes(message.senderId) && mention !== "direct") return;
  // Focus or Do Not Disturb.
  if (modeQuiets(doc.settings, doc.favorites, message.senderId, mention === "direct")) return;
  // A focus time (Parley Plus): only its folder's chats alert while it runs.
  if (focusQuiets(doc.settings, doc.folders, chat, Date.now()) && (await plusFor(recipient))) return;
  // Groups set to mentions and replies only: anything else waits quietly in the list.
  if (chat.kind !== "direct" && doc.settings.groupsMentionsOnly && !mention && !repliesTo(doc.messages[chatId], message, recipient)) return;
  const enabled = chat.kind === "direct" ? doc.settings.notifications.messages : doc.settings.notifications.groups;
  if (!enabled) return;
  // A note that someone mentioned them in a status update alerts only when Status is on (Settings → Notifications).
  if (message.meta.statusMention && !doc.settings.notifications.status) return;
  // In the language the person reads Parley in, as the open-tab alerts are.
  const lang = parseLang(doc.settings.language);
  // A locked chat's alert names neither the chat nor the sender, and shows no text.
  if (chat.locked) {
    void pushToUser(recipient, { title: "Parley", body: t(lang, "chats.alert.locked"), tag: "locked-chats", url: "/chats" });
    return;
  }
  // An encrypted group's name is not known to the server, so its alerts say "Group" (in the reader's language).
  const label = chat.nameCipher !== undefined ? t(lang, "chats.palette.group") : chat.name;
  const sender = doc.users[message.senderId]?.name.split(" ")[0] ?? label;
  // The words of a sealed text are not the server's to show: its alert says "New message", and a phone's app puts the
  // words in once it has opened the message itself (lib/alert-view.ts). What kind of message it is (a photo, a voice
  // message) is said when previews are on.
  const sealedText = message.kind === "text" && !message.body.trim();
  const text = doc.settings.notifications.previews && !sealedText ? messagePreview(message, lang) : t(lang, "chats.alert.newMessage");
  // The chat's own sound and vibration: quiet when it is set to Silent (lib/chat-sound.ts).
  // A message sent without sound (meta.silent) still alerts, quietly.
  const feel = message.meta.silent === true ? { silent: true } : alertFeel(chat, doc.folders);
  if (mention) {
    const me = doc.me.name;
    // A role or everyone alert is told apart from a name: its own title, and a longer buzz unless the chat has its own.
    const title =
      mention === "role"
        ? t(lang, "chats.alert.mentionedRole", { name: sender, chat: label })
        : mention === "everyone"
          ? t(lang, "chats.alert.mentionedEveryone", { name: sender, chat: label })
          : t(lang, "chats.alert.mentioned", { name: sender, chat: label });
    const buzz = mention === "direct" || feel.silent ? feel : Object.keys(feel).length ? feel : { vibrate: ROLE_VIBRATE };
    void pushToUser(recipient, {
      title,
      body: doc.settings.notifications.previews ? text : mention === "direct" ? `@${me}` : mention === "everyone" ? "@everyone" : text,
      tag: `chat-${chatId}`,
      url: `/chats/${chatId}`,
      ...buzz,
    });
    return;
  }
  void pushToUser(recipient, {
    title: chat.kind === "direct" ? sender : label,
    body: chat.kind === "direct" ? text : t(lang, "chats.alert.fromSender", { name: sender, text }),
    tag: `chat-${chatId}`,
    url: `/chats/${chatId}`,
    ...feel,
  });
}

// Someone reacting to my message alerts me only when Reactions is on (it is off by default). The alert names the reactor
// and shows the emoji (a reaction to an encrypted message is sealed, so its alert just says they reacted), and never the words
// of the message. A muted or locked chat stays quiet or says nothing about it.
async function alertReaction(recipient: string, reactor: string, chatId: string, emoji: string | null) {
  if (recipient === reactor || (await isBlocked(recipient, reactor)) || (await isBlocked(reactor, recipient))) return;
  if (await screenKindOf(chatId, recipient)) return;
  const doc = await readDoc(recipient);
  const chat = doc?.chats.find((c) => c.id === chatId);
  if (!doc || !chat || !doc.settings.notifications.reactions) return;
  if (chat.kind === "group" && !doc.settings.notifications.groups) return;
  if (isMuted(chat) || modeQuiets(doc.settings, doc.favorites, reactor, false)) return;
  const lang = parseLang(doc.settings.language);
  if (chat.locked) {
    void pushToUser(recipient, { title: "Parley", body: t(lang, "chats.alert.locked"), tag: "locked-chats", url: "/chats" });
    return;
  }
  const who = doc.users[reactor]?.name.split(" ")[0] ?? "Parley";
  void pushToUser(recipient, { title: who, body: emoji ? emoji.slice(0, 16) : t(lang, "chats.alert.reacted"), tag: `react-${chatId}`, url: `/chats/${chatId}` });
}

// Being asked for a view once message again: an answer is wanted, so it is alerted like a message (never saying what it was).
async function alertAsked(recipient: string, asker: string, chatId: string) {
  if (await screenKindOf(chatId, recipient)) return;
  const doc = await readDoc(recipient);
  const chat = doc?.chats.find((c) => c.id === chatId);
  if (!doc || !chat || isMuted(chat) || modeQuiets(doc.settings, doc.favorites, asker, false)) return;
  if (chat.kind === "group" ? !doc.settings.notifications.groups : !doc.settings.notifications.messages) return;
  const lang = parseLang(doc.settings.language);
  if (chat.locked) return void pushToUser(recipient, { title: "Parley", body: t(lang, "chats.alert.locked"), tag: "locked-chats", url: "/chats" });
  void pushToUser(recipient, { title: doc.users[asker]?.name.split(" ")[0] ?? "Parley", body: t(lang, "chats.alert.onceAsked"), tag: `once-${chatId}`, url: `/chats/${chatId}` });
}

function findMessage(state: State, messageId: string): { chatId: string; message: Message } | null {
  for (const [chatId, list] of Object.entries(state.messages)) {
    const message = list.find((m) => m.id === messageId);
    if (message) return { chatId, message };
  }
  return null;
}

// A refusal carries a code when the browser has words for it in the errors namespace (lib/i18n/errors.ts).
export type Result = { ok: true } | Failure;

// Why this person can't send to this chat right now, by its rules and by blocks; null when they can. A scheduled
// message is checked here when it is booked, and again when it goes, the same as a send.
export async function sendRefusal(actor: string, chatId: string): Promise<ErrorCode | null> {
  const row = await chatRow(chatId);
  if (!row) return "chats.gone";
  if (!(await isMember(row.id, actor))) return "chats.notMember";
  if (row.kind === "announcement" && (await roleOf(row.id, actor)) !== "admin") return "groups.announcementAdminsOnly";
  if (row.kind === "group" && !(await allowedIn(row, actor, "send"))) return "groups.sendAdminsOnly";
  if (await blockedInChat(row.id, actor)) return "chats.blocked";
  // Slow mode, checked early so the browser hears of the wait at once. The send itself claims the place (claimSlowSlot).
  const seconds = row.kind === "group" ? slowStep(row.slow_seconds) : 0;
  if (seconds > 0 && !(await moderates(row.id, actor))) {
    const last = await one<{ at: number }>("SELECT at FROM slow_sends WHERE chat_id = ? AND user_id = ?", [row.id, actor]);
    if (slowWaitMs(last?.at, seconds, Date.now()) > 0) return "groups.slowMode";
  }
  return null;
}

// Claims a member's place in a group for a message sent now, or says the wait isn't over. Every group send is recorded,
// slow mode on or off, so the wait always counts from a member's last message, as the browser shows it. One statement,
// so two sends at once can't both get past it. Admins, and groups without a wait, always claim.
async function claimSlowSlot(actor: string, row: ChatRow): Promise<boolean> {
  if (row.kind !== "group") return true;
  const seconds = slowStep(row.slow_seconds);
  const waitMs = seconds > 0 && !(await moderates(row.id, actor)) ? seconds * 1000 : 0;
  const now = Date.now();
  const { changes } = await run(
    "INSERT INTO slow_sends (chat_id, user_id, at) VALUES (?, ?, ?) ON CONFLICT (chat_id, user_id) DO UPDATE SET at = EXCLUDED.at WHERE slow_sends.at <= ?",
    [row.id, actor, now, now - waitMs],
  );
  return changes === 1;
}

// Sends a message from the actor to a chat they belong to.
// A message id is chosen by the browser that sends it: 8 to 64 letters, digits, dashes or underscores.
const MESSAGE_ID = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_META_CHARS = 32_000;

// The time a message carries: the browser's, unless it is far off (an outbox sent much later is still kept, but a
// clock set wrong or a message dated to the future can't reorder a chat or outlive its disappearing timer).
function sentAt(at: unknown): number {
  const now = Date.now();
  return typeof at === "number" && Number.isFinite(at) ? Math.min(Math.max(at, now - 7 * 24 * 3_600_000), now + 60_000) : now;
}

async function commitInsert(actor: string, op: Extract<Op, { type: "insert" }>, clientId: string): Promise<Result> {
  const m = op.message;
  if (!KINDS.includes(m.kind)) return failure("message.kindUnsupported");
  if (typeof m.body !== "string" || m.body.length > 4000) return failure("message.tooLong");
  if (typeof m.id !== "string" || !MESSAGE_ID.test(m.id) || typeof m.chatId !== "string") return failure("sync.failed");
  mark("commit", m.id);
  // Sent again (a retry after a dropped connection): the first copy stands, and nothing is sent twice.
  const own = await readDoc(actor);
  if (own && findMessage(own, m.id)) return { ok: true };
  const refused = await sendRefusal(actor, m.chatId);
  if (refused) return failure(refused);
  const row = (await chatRow(m.chatId)) as ChatRow;
  // A chat held for a supervised teen's parent isn't on the teen's screens: nothing is sent into it from their side.
  const held = await heldIn(row.id);
  if (held.has(actor)) return failure("chats.notMember");
  // What only the server sets: a new message starts unstarred, unreacted, unedited, undeleted and unpinned, whatever the
  // browser sent. Its time is checked (see sentAt).
  const message: Message = {
    ...m,
    meta: cleanMeta(m.meta ?? {}),
    senderId: actor,
    createdAt: sentAt(m.createdAt),
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
    pinnedAt: undefined,
    ticksAt: undefined,
  };
  if (message.kind !== "video") delete message.meta.videoNote;
  if (message.kind !== "text") delete message.meta.keep;
  if (JSON.stringify(message.meta).length > MAX_META_CHARS) return failure("message.tooLong");
  // An encrypted message: the text and its details are in the envelope, and only the media pointers are in the clear.
  // A group message may be sealed once with the sender's group session (lib/server/sender-keys.ts), or per device as before.
  let group: GroupEnvelope | null = null;
  if (m.cipher !== undefined && isGroupCipher(m.cipher)) {
    if (!encryptsKind(message.kind, message.meta) || row.kind === "direct") return failure("e2e.badEnvelope");
    const checked = await checkGroupMessage(actor, row.id, m.cipher);
    if (!checked.ok) return checked;
    group = checked.envelope;
    message.cipher = groupCipherOf(group);
    message.body = "";
    message.meta = clearMeta(message.meta);
  } else if (m.cipher !== undefined) {
    if (!encryptsKind(message.kind, message.meta)) return failure("e2e.badEnvelope");
    const checked = await checkEnvelope(actor, m.cipher, undefined, await chatAllowsEmpty(row.id, actor));
    if (!checked.ok) return failure(checked.code);
    // A one-to-one message is sealed for the devices its sender's browser knew of (lib/e2e/client.ts, sealForDirect). Every
    // device the two people have now must be in it, or it is refused and sealed again with the list asked afresh: a new
    // device never misses a message.
    if (row.kind === "direct") {
      const sealed = checked.envelope.c;
      const missing = (await memberDevices(row.id)).some((d) => d.deviceId !== checked.envelope.sd && !(d.deviceId in sealed));
      if (missing) return failure("e2e.directDevices");
    }
    message.cipher = JSON.stringify(checked.envelope);
    message.body = "";
    message.meta = clearMeta(message.meta);
  } else if (encryptsKind(message.kind, message.meta)) {
    // Text, photos, files, places and the other encrypted kinds only arrive sealed: the server never keeps their words in the
    // clear. That includes a live location: every app seals the share and each position after it with the share's own key, so
    // a share started in the clear (as the first ones were) is refused now. Only its timing (meta.live) is the server's.
    return failure("e2e.badEnvelope");
  }
  if (message.kind === "album" && (message.meta.items?.length ?? 0) < 2) return failure("media.albumTooSmall");
  if (message.kind === "image" && !message.meta.src) return failure("media.photoNotUploaded");
  if (message.kind === "video" && !message.meta.src) return failure("media.videoNotUploaded");
  if (message.kind === "event") {
    const event = checkEvent(row, message);
    if (event) return failure(event);
  }
  // A view once file is never sent again in another message, forwarded or not.
  for (const src of [message.meta.src, message.meta.poster, ...(message.meta.items ?? []).map((i) => i.src)]) {
    const id = mediaIdOf(src);
    if (id && (await isViewOnceMedia(id))) return failure("media.viewOnceShared");
    // A file in parts must be finished before a message can use it (lib/server/uploads.ts).
    if (id) {
      const unusable = await mediaUnusable(id, message.meta.viewOnce === true);
      if (unusable) return unusable;
    }
  }
  const viewOnce = await checkViewOnce(actor, message);
  if (viewOnce) return failure(viewOnce);
  const live = checkLocation(message, m.meta?.live);
  if (live) return failure(live);
  const mentions = await checkMentions(actor, row, message);
  if (mentions) return failure(mentions);
  // Slow mode: the last check, so a send refused for another reason doesn't use up the member's wait.
  if (!(await claimSlowSlot(actor, row))) return failure("groups.slowMode");
  if (message.meta.viewOnce && message.kind !== "text" && !(await registerViewOnce(mediaIdOf(message.meta.src)!, message.id, row.id, actor))) return failure("media.viewOnceAlreadySent");
  // The one sealed copy of a group message, kept before it goes to anyone.
  if (group && !(await keepGroupMessage(message, group))) return failure("sync.failed");
  // Replying to a message request accepts it, and writing in a group on its safety card is choosing to stay.
  if (await screenKindOf(row.id, actor)) await endScreen(actor, row.id);
  mark("checked", m.id);
  await deliverMessage(actor, row.id, message, clientId, held);
  mark("returned", m.id);
  return { ok: true };
}

// An event is a card in a group or a one-to-one chat: a name, a start time that is not long past (nor more than two years
// away), and an optional place. Its answers come later, one at a time (commitShared), so none are kept here. An encrypted
// event carries all of that sealed in its message, where the server can't read or check it: the browser keeps to the same
// limits. A plain event (from before events were sealed) is checked here.
const EVENT_LOOKAHEAD_MS = 2 * 365 * 24 * 3_600_000;
const EVENT_GRACE_MS = 6 * 3_600_000;
function checkEvent(row: ChatRow, message: Message): ErrorCode | null {
  if (row.kind !== "group" && row.kind !== "direct") return "message.eventChatsOnly";
  if (message.cipher !== undefined) return null;
  if (row.kind !== "group") return "message.eventChatsOnly";
  const meta = message.meta;
  const title = typeof meta.title === "string" ? meta.title.trim() : "";
  if (!title || title.length > 120) return "message.eventTitle";
  const starts = Number(meta.startsAt);
  const now = Date.now();
  if (!Number.isFinite(starts) || starts < now - EVENT_GRACE_MS || starts > now + EVENT_LOOKAHEAD_MS) return "message.eventTime";
  const place = typeof meta.place === "string" ? meta.place.trim() : "";
  if (place.length > 120) return "message.eventPlace";
  meta.title = title;
  meta.startsAt = Math.round(starts);
  if (place) meta.place = place;
  else delete meta.place;
  message.body = "";
  return null;
}

const mediaIdOf = (src: string | undefined) => (src ? (/^\/media\/([A-Za-z0-9_-]{8,64})$/.exec(src)?.[1] ?? null) : null);

// View once: one photo or video of the sender's own, sent fresh. It carries no caption and no still frame,
// so nothing of it shows before it is opened.
async function checkViewOnce(actor: string, message: Message): Promise<ErrorCode | null> {
  if (!message.meta.viewOnce) return null;
  if (message.forwarded) return "media.viewOnceForward";
  // Words can go view once too: shown once to each person, then gone from their copy (lib/ops.ts, viewOnceOpened).
  if (message.kind === "text") {
    delete message.meta.preview;
    return null;
  }
  if (message.kind !== "image" && message.kind !== "video" && message.kind !== "voice") return "media.viewOnceOnlyMedia";
  const id = mediaIdOf(message.meta.src);
  const owner = id ? await one<{ owner_id: string }>("SELECT owner_id FROM media WHERE id = ?", [id]) : undefined;
  if (!id || owner?.owner_id !== actor) return "media.photoNotUploaded";
  delete message.meta.caption;
  delete message.meta.poster;
  delete message.meta.items;
  message.body = "";
  return null;
}

// A pin is a place. A live location also runs until a set time: 15 minutes, an hour or 8 hours from now.
// The browser asks for an end time; the server picks the nearest allowed length and starts it now.
function checkLocation(message: Message, requested: Message["meta"]["live"] | undefined): ErrorCode | null {
  if (message.kind !== "location") return null;
  // An encrypted location keeps its coordinates inside the envelope, which the server can't read, so there is nothing here to check.
  if (message.cipher === undefined) {
    const { lat, lng } = message.meta;
    if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return "location.invalid";
    }
  }
  if (requested === undefined) return null;
  if (message.forwarded) return "location.liveForward";
  const now = Date.now();
  const until = Number(requested?.until);
  const length = LIVE_DURATIONS.find((d) => Number.isFinite(until) && Math.abs(until - message.createdAt - d.ms) < 2 * 60_000);
  if (!length) return "location.liveLength";
  message.meta.live = { until: now + length.ms, at: now };
  message.meta.place = "Live location";
  return null;
}

// Mentions are for groups. Only people in the group count; anyone else is dropped. Only admins can mention everyone.
async function checkMentions(actor: string, row: ChatRow, message: Message): Promise<ErrorCode | null> {
  const meta = message.meta;
  if (!meta.mentions && !meta.mentionAll) return null;
  if (row.kind !== "group" || message.kind !== "text") {
    delete meta.mentions;
    delete meta.mentionAll;
    delete meta.mentionRole;
    return null;
  }
  if (meta.mentionAll && (await roleOf(row.id, actor)) !== "admin") return "groups.mentionAllAdminsOnly";
  const members = new Set(await memberIds(row.id));
  const ids = Array.from(new Set(meta.mentions ?? [])).filter((id) => id !== actor && members.has(id)).slice(0, 64);
  if (ids.length) meta.mentions = ids;
  else {
    delete meta.mentions;
    delete meta.mentionRole;
  }
  return null;
}

// The longest sealed vote the server keeps: a voter's whole selection, a few dozen characters in practice.
const MAX_VOTE_CHARS = 2_000;
const SEALED_VALUE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

// React, edit, vote and delete-for-everyone change one message in every copy of its chat.
async function commitShared(actor: string, op: Op, clientId: string): Promise<Result> {
  const messageId = "messageId" in op ? op.messageId : null;
  if (!messageId) return failure("message.nothingToChange");
  const own = await readDoc(actor);
  if (!own) return failure("session.missingData");
  const found = findMessage(own, messageId);
  if (!found) return failure("message.gone");
  if (!(await isMember(found.chatId, actor))) return failure("chats.notMember");
  if ((op.type === "react" || op.type === "vote" || op.type === "rsvp") && (await blockedInChat(found.chatId, actor))) return failure("chats.blocked");
  if (op.type === "react") {
    // A reaction to an encrypted message comes only sealed, as the person's whole pick ("" taken back), and the emoji with it is
    // empty: the server keeps the sealed pick without reading it. A message from before reactions were sealed takes them as before.
    if (op.cipher !== undefined) {
      if (found.message.cipher === undefined || op.emoji !== "" || op.set !== true) return failure("e2e.badEnvelope");
      if (typeof op.cipher !== "string" || op.cipher.length > MAX_VOTE_CHARS || (op.cipher !== "" && !SEALED_VALUE.test(op.cipher))) return failure("e2e.badEnvelope");
    } else if (typeof op.emoji !== "string" || op.emoji.length > 32 || (op.set !== undefined && op.set !== true)) {
      return failure("message.nothingToChange");
    }
  }
  if (op.type === "edit" && found.message.senderId !== actor) return failure("message.editOwnOnly");
  // The windows are kept here too, not only in the browser: a sender can edit for EDIT_WINDOW_MS and unsend for
  // UNSEND_WINDOW_MS. An admin can delete anyone's message for everyone at any time.
  const age = Date.now() - found.message.createdAt;
  // An event is moved whenever its day changes, so its maker can change it for as long as it is there.
  if (op.type === "edit" && age > EDIT_WINDOW_MS && found.message.kind !== "event") return failure("message.editWindowClosed");
  if (op.type === "delete" && op.undo && (op.undo !== true || !op.forEveryone || found.message.senderId !== actor || age > UNDO_WINDOW_MS)) return failure("message.unsendWindowClosed");
  if (op.type === "delete" && op.forEveryone) {
    if (found.message.senderId !== actor) {
      // A moderator too, but not on what an admin wrote.
      if (!(await moderates(found.chatId, actor))) return failure("message.deleteForEveryone");
      if ((await roleOf(found.chatId, actor)) === "mod" && (await roleOf(found.chatId, found.message.senderId)) === "admin") return failure("message.deleteForEveryone");
    } else if (age > UNSEND_WINDOW_MS) {
      return failure("message.unsendWindowClosed");
    }
  }
  if (op.type === "edit" && (op.body.length > 4000 || found.message.deleted || found.message.kind === "system" || (found.message.kind === "event" && op.cipher === undefined))) return failure("message.cantEdit");
  if (op.type === "vote" && found.message.kind !== "poll") return failure("message.notPoll");
  if (op.type === "vote") {
    // An encrypted poll takes a vote only as its sealed selection, and a plain poll only as an option. The selection is not
    // read here: the server neither counts it nor checks the option it names.
    const sealed = "cipher" in op;
    if (sealed !== (found.message.cipher !== undefined)) return failure("e2e.badEnvelope");
    if ("cipher" in op && (typeof op.cipher !== "string" || op.cipher.length === 0 || op.cipher.length > MAX_VOTE_CHARS)) return failure("e2e.badEnvelope");
  }
  if (op.type === "rsvp") {
    if (found.message.deleted) return failure("message.gone");
    if (found.message.kind !== "event") return failure("message.notEvent");
    // An encrypted event takes an answer only as the person's sealed answer, which is kept without being read; a plain event
    // only as one of the choices.
    const sealed = "cipher" in op;
    if (sealed !== (found.message.cipher !== undefined)) return failure("e2e.badEnvelope");
    if ("cipher" in op) {
      if (typeof op.cipher !== "string" || op.cipher.length === 0 || op.cipher.length > MAX_VOTE_CHARS || !SEALED_VALUE.test(op.cipher)) return failure("e2e.badEnvelope");
    } else if (op.choice !== null && !RSVP_CHOICES.includes(op.choice)) return failure("message.rsvpChoice");
  }

  // An encrypted message's words change only as a sealed edit.
  if (op.type === "edit" && op.cipher === undefined && encryptsKind(found.message.kind, found.message.meta)) return failure("e2e.badEnvelope");
  if (op.type === "edit" && op.cipher !== undefined && isGroupCipher(op.cipher)) {
    // An edit of a group message, sealed once like the message: it replaces the sealed copy.
    const chat = await chatRow(found.chatId);
    if (!encryptsKind(found.message.kind, found.message.meta) || !chat || chat.kind === "direct") return failure("e2e.badEnvelope");
    const checked = await checkGroupMessage(actor, found.chatId, op.cipher);
    if (!checked.ok) return checked;
    if (!(await keepGroupMessage({ ...found.message, chatId: found.chatId }, checked.envelope, true))) return failure("sync.failed");
    const copy: Op = { type: "edit", messageId: op.messageId, body: "", cipher: groupCipherOf(checked.envelope) };
    // A change to a message waits for that message's own delivery, if it is still under way in a big chat (inOrder).
    await delivering.get(found.message.id);
    await eachAtOnce(await reachable(found.chatId), FAN_OUT, async (m) => {
      await send(m, [copy], m === actor ? clientId : undefined);
    });
    return { ok: true };
  }
  if (op.type === "edit" && op.cipher !== undefined) {
    if (!encryptsKind(found.message.kind, found.message.meta)) return failure("e2e.badEnvelope");
    const checked = await checkEnvelope(actor, op.cipher, undefined, await chatAllowsEmpty(found.chatId, actor));
    if (!checked.ok) return failure(checked.code);
    // A group message edited by a browser that seals per device: its old sealed copy goes, since every copy now holds the edit.
    if (isGroupCipher(found.message.cipher)) await dropGroupMessage(op.messageId, found.chatId);
    // A change to a message waits for that message's own delivery, if it is still under way in a big chat (inOrder).
    await delivering.get(found.message.id);
    await eachAtOnce(await reachable(found.chatId), FAN_OUT, async (m) => {
      const copy: Op = { ...op, body: "", cipher: envelopeFor(checked.envelope, checked.owners, m) };
      await send(m, [copy], m === actor ? clientId : undefined);
    });
    return { ok: true };
  }

  // A sealed vote is stamped with when the server took it, so a poll that closes counts only the selections made in time.
  const shared: Op =
    op.type === "vote" && "cipher" in op
      ? { type: "vote", messageId: op.messageId, cipher: op.cipher, userId: actor, at: Date.now() }
      : op.type === "react" || op.type === "vote" || op.type === "rsvp"
        ? { ...op, userId: actor }
        : op;
  // A change to a message waits for that message's own delivery, if it is still under way in a big chat (inOrder).
  await delivering.get(found.message.id);
  await eachAtOnce(await reachable(found.chatId), FAN_OUT, async (m) => {
    await send(m, [shared], m === actor ? clientId : undefined);
  });
  // A group message deleted for everyone takes its one sealed copy with it, and a copy held for a supervised teen's parent
  // goes too, so the teen never gets what was taken back.
  if (op.type === "delete" && op.forEveryone) {
    await dropGroupMessage(messageId, found.chatId);
    await run("DELETE FROM family_held WHERE chat_id = ? AND id = ?", [found.chatId, messageId]);
  }
  // A new reaction (not taking one back) can alert the sender of the message, if their Reactions alerts are on.
  if (op.type === "react") {
    // A sealed pick that isn't a taking back alerts without the emoji, which the server never sees.
    const fresh = op.cipher !== undefined ? op.cipher !== "" : op.emoji !== "" && !(found.message.reactions?.[op.emoji] ?? []).includes(actor);
    if (fresh) void alertReaction(found.message.senderId, actor, found.chatId, op.cipher !== undefined ? null : op.emoji);
  }
  return { ok: true };
}

// ----- Live location -----

// The sharing device sends a new position about every 15 seconds, and the sender can stop early.
// Only the sender's own live share changes; a share that has ended stays ended.
const LIVE_MIN_GAP_MS = 5_000;
// The longest sealed position the server keeps (a few dozen characters in practice).
const MAX_POSITION_CHARS = 2_000;

async function commitLive(actor: string, op: Extract<Op, { type: "liveLocation" | "liveStop" }>, clientId: string): Promise<Result> {
  const own = await readDoc(actor);
  const found = own ? findMessage(own, op.messageId) : null;
  if (!found || found.message.kind !== "location" || !found.message.meta.live) return failure("location.notLive");
  if (found.message.senderId !== actor) return failure("location.notYours");
  if (!(await isMember(found.chatId, actor))) return failure("chats.notMember");
  if (op.type === "liveLocation" && (await blockedInChat(found.chatId, actor))) return failure("chats.blocked");
  const live = found.message.meta.live;
  const now = Date.now();
  // Ended already, or too soon after the last position: nothing to do.
  if (live.ended || now >= live.until) return { ok: true };
  let shared: Op;
  if (op.type === "liveStop") {
    shared = { type: "liveStop", messageId: op.messageId, at: now };
  } else if ("cipher" in op) {
    // An encrypted share: its position is sealed with the share's key, so the server keeps the sealed text and can't check the place.
    if (found.message.cipher === undefined) return failure("e2e.badEnvelope");
    if (typeof op.cipher !== "string" || op.cipher.length === 0 || op.cipher.length > MAX_POSITION_CHARS) return failure("e2e.badEnvelope");
    if (now - live.at < LIVE_MIN_GAP_MS) return { ok: true };
    shared = { type: "liveLocation", messageId: op.messageId, cipher: op.cipher, at: now };
  } else {
    // A share started in the clear, before encryption: its position is checked and kept as it always was.
    if (found.message.cipher !== undefined) return failure("e2e.badEnvelope");
    const { lat, lng } = op;
    if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return failure("location.invalid");
    }
    if (now - live.at < LIVE_MIN_GAP_MS) return { ok: true };
    shared = { type: "liveLocation", messageId: op.messageId, lat, lng, at: now };
  }
  // A change to a message waits for that message's own delivery, if it is still under way in a big chat (inOrder).
  await delivering.get(found.message.id);
  await eachAtOnce(await reachable(found.chatId), FAN_OUT, async (m) => {
    await send(m, [shared], m === actor ? clientId : undefined);
  });
  return { ok: true };
}

// ----- View once -----

// Opens a view once photo or video, once. Records the open (so the media route serves the file this one
// time), and tells the opener's other devices and the sender. A second open is refused, on any device.
export async function openViewOnce(actor: string, messageId: string): Promise<Result & { src?: string; kind?: "image" | "video" | "voice" | "text" }> {
  try {
    return await tx(async (): Promise<Result & { src?: string; kind?: "image" | "video" | "voice" | "text" }> => {
      const own = await readDoc(actor);
      const found = own ? findMessage(own, messageId) : null;
      if (!found || found.message.deleted || !found.message.meta.viewOnce) return failure("media.viewOnceGone");
      const m = found.message;
      if (m.senderId === actor) return failure("media.viewOnceOwn");
      if (!(await isMember(found.chatId, actor))) return failure("chats.notMember");
      if (m.kind !== "text") {
        const row = await viewOnceByMessage(messageId);
        if (!row || row.chat_id !== found.chatId || `/media/${row.media_id}` !== m.meta.src) return failure("media.viewOnceGone");
      }
      if (await hasOpened(messageId, actor)) return failure("media.viewOnceOpened");
      const at = Date.now();
      await recordOpen(messageId, actor, at);
      const op: Op = { type: "viewOnceOpened", messageId, userId: actor, at };
      await send(actor, [op]);
      if (await isMember(found.chatId, m.senderId)) await send(m.senderId, [op]);
      if (m.kind === "text") return { ok: true as const, src: "", kind: "text" as const };
      return { ok: true as const, src: m.meta.src!, kind: m.kind === "video" || m.kind === "voice" ? m.kind : ("image" as const) };
    });
  } catch (err) {
    console.error("view once", err);
    return failure("media.viewOnceFailed");
  }
}

// Someone who has opened a view once message asks its sender to send it again. Told to their own devices and to the sender, once
// for each message: asking twice changes nothing.
export async function askViewOnce(actor: string, messageId: string): Promise<Result> {
  return await tx(async (): Promise<Result> => {
    const own = await readDoc(actor);
    const found = own ? findMessage(own, messageId) : null;
    if (!found || found.message.deleted || !found.message.meta.viewOnce || found.message.meta.resent) return failure("media.viewOnceGone");
    const m = found.message;
    if (m.senderId === actor) return failure("media.viewOnceOwn");
    if (!(await isMember(found.chatId, actor)) || !(await isMember(found.chatId, m.senderId))) return failure("chats.notMember");
    if (await blockedInChat(found.chatId, actor)) return failure("chats.blocked");
    if (!(await hasOpened(messageId, actor))) return failure("media.viewOnceFailed");
    if (m.meta.askedBy?.includes(actor)) return { ok: true };
    const op: Op = { type: "viewOnceAsked", messageId, userId: actor, at: Date.now() };
    await send(actor, [op]);
    await send(m.senderId, [op]);
    void alertAsked(m.senderId, actor, found.chatId);
    return { ok: true };
  });
}

// The sender has sent it again, as a message of its own: this one can't be asked for any more, in anyone's copy.
export async function resentViewOnce(actor: string, messageId: string): Promise<Result> {
  return await tx(async (): Promise<Result> => {
    const own = await readDoc(actor);
    const found = own ? findMessage(own, messageId) : null;
    if (!found || !found.message.meta.viewOnce || found.message.senderId !== actor) return failure("media.viewOnceGone");
    if (found.message.meta.resent) return { ok: true };
    if (!found.message.meta.askedBy?.length) return failure("media.viewOnceFailed");
    const op: Op = { type: "viewOnceResent", messageId, at: Date.now() };
    const members = own?.chats.find((c) => c.id === found.chatId)?.memberIds ?? [];
    for (const id of new Set([actor, ...members])) if (await isMember(found.chatId, id)) await send(id, [op]);
    return { ok: true };
  });
}

// Read receipts: the other person's messages turn blue for them, if they allow it.
async function markRead(actor: string, chatId: string, clientId: string) {
  await send(actor, [{ type: "read", chatId }], clientId);
  const row = await chatRow(chatId);
  if (!row || row.kind !== "direct") return;
  // Someone who wrote to you without being your contact doesn't learn you've read it until you accept (endScreen).
  if (await screenKindOf(chatId, actor)) return;
  const me = await readDoc(actor);
  if (!me || !me.settings.readReceipts) return;
  const other = (await memberIds(chatId)).find((x) => x !== actor);
  if (!other) return;
  const ids = (me.messages[chatId] ?? []).filter((m) => m.senderId === other && !m.deleted).map((m) => m.id);
  await setTicks(other, ids, "read");
}

// Marks messages as delivered to a person who has just come online, so senders see the second tick.
export function markDeliveredFor(userId: string): Promise<void> {
  return tx(async () => {
    const doc = await readDoc(userId);
    if (!doc) return;
    const bySender = new Map<string, string[]>();
    for (const [chatId, list] of Object.entries(doc.messages)) {
      if (!doc.chats.some((c) => c.id === chatId && c.kind !== "announcement")) continue;
      for (const m of list) {
        if (m.senderId === userId || m.ticks !== "sent") continue;
        bySender.set(m.senderId, [...(bySender.get(m.senderId) ?? []), m.id]);
      }
    }
    for (const [sender, ids] of bySender) {
      const copy = await readDoc(sender);
      if (!copy) continue;
      const pending = ids.filter((id) => Object.values(copy.messages).some((list) => list.some((m) => m.id === id && m.ticks === "sent")));
      await setTicks(sender, pending, "delivered");
    }
  });
}

// Tells a person's contacts when they come online or go offline (their own last-seen rules still apply).
// Only contacts with Parley open hear it now: anyone else reads it when they next open the app. Someone in big groups has
// thousands of contacts, almost all of them away at any moment.
export async function broadcastPresence(userId: string) {
  const contacts = await contactsOf(userId);
  const here = await Promise.all(contacts.map(async (c) => ((await isOnline(c)) ? c : null)));
  for (const contact of here) {
    if (!contact) continue;
    const u = await userFor(contact, userId);
    if (!u) continue;
    emit(contact, {
      type: "ops",
      ops: [{ type: "presence", users: [{ id: userId, online: u.online, lastSeen: u.lastSeen, ...(u.mode ? { mode: u.mode } : {}) }] }],
    });
  }
}

// ----- Profile and group photos -----

const VISIBILITY: Visibility[] = ["everyone", "contacts", "nobody"];
const DISAPPEARING: Disappearing[] = ["off", "24h", "7d", "90d"];
const TONES: ToneName[] = ["glass", "pop", "chime", "drop", "silent"];
const LIST_FILTERS: Settings["listFilter"][] = ["all", "unread", "unanswered", "favorites", "groups", "personal"];
const AUTO_DOWNLOAD: readonly AutoDownload[] = AUTO_DOWNLOAD_CHOICES;
const AUTO_KINDS: readonly string[] = AUTO_MEDIA_KINDS;
const CLEANUPS: readonly string[] = ["off", "30d", "90d", "1y"];
const CHAT_MEDIA: readonly string[] = ["default", "always", "never"];

// The chat settings that take a fixed set of values. A patch with anything else is refused.
function settingsProblem(patch: SettingsPatch): ErrorCode | null {
  if (patch.tone !== undefined && !TONES.includes(patch.tone)) return "settings.toneUnavailable";
  if (patch.ringtone !== undefined && !isRingtoneChoice(patch.ringtone)) return "settings.unavailable";
  // Plus's colours and browser icon: only the known ids. The page reads them from a closed list, never from the value itself.
  if (patch.plusTheme !== undefined && !isAppTheme(patch.plusTheme)) return "settings.unavailable";
  if (patch.appIcon !== undefined && !isAppIcon(patch.appIcon)) return "settings.unavailable";
  if (patch.chatStyle !== undefined && !isChatStyle(patch.chatStyle)) return "settings.unavailable";
  if (patch.listFilter !== undefined && !LIST_FILTERS.includes(patch.listFilter)) return "settings.unavailable";
  if (patch.defaultDisappearing !== undefined && !DISAPPEARING.includes(patch.defaultDisappearing)) return "settings.timerUnavailable";
  if (patch.callLogKeep !== undefined && !DISAPPEARING.includes(patch.callLogKeep)) return "settings.timerUnavailable";
  if (patch.mediaAutoDownload !== undefined) {
    // A patch may name one kind or all four. Each kind it names must get one of the choices; any other key is refused.
    const choices = patch.mediaAutoDownload as Record<string, unknown> | null;
    const ok = !!choices && typeof choices === "object" && Object.entries(choices).every(([k, v]) => AUTO_KINDS.includes(k) && AUTO_DOWNLOAD.includes(v as AutoDownload));
    if (!ok) return "settings.downloadUnavailable";
  }
  // The roaming list: each kind at most once, and nothing else.
  if (patch.mediaRoaming !== undefined) {
    const kinds = patch.mediaRoaming as unknown;
    const ok = Array.isArray(kinds) && kinds.length <= AUTO_KINDS.length && new Set(kinds).size === kinds.length && kinds.every((k) => typeof k === "string" && AUTO_KINDS.includes(k));
    if (!ok) return "settings.downloadUnavailable";
  }
  if (patch.mediaCleanup !== undefined && !CLEANUPS.includes(patch.mediaCleanup)) return "settings.unavailable";
  if (patch.mediaQuality !== undefined && patch.mediaQuality !== "standard" && patch.mediaQuality !== "hd") return "settings.unavailable";
  for (const k of ["keepArchived", "showUpdates", "statusArchive", "linkPreviews", "voiceTranscripts", "lockedChatsInList", "silenceUnknownCalls", "fullQualityPhotos", "lessDataCalls", "protectCallIp", "allowCameraEffects", "securityAlerts", "darkBlack", "mediaStrangersTap", "verifiedHold", "haptics", "scamShield", "sendGuard", "findByNumber", "pictureList", "undoSend"] as const) {
    if (patch[k] !== undefined && typeof patch[k] !== "boolean") return "settings.unavailable";
  }
  if (patch.callScreening !== undefined && !["never", "ask", "silence"].includes(patch.callScreening)) return "settings.unavailable";
  if (patch.theme !== undefined && !isThemeMode(patch.theme)) return "settings.unavailable";
  if (patch.darkHours !== undefined && !darkHoursOk(patch.darkHours)) return "settings.unavailable";
  if (patch.strictMode !== undefined && typeof patch.strictMode !== "boolean") return "settings.unavailable";
  if (patch.strictBefore !== undefined && !strictBeforeOk(patch.strictBefore)) return "settings.unavailable";
  if (patch.hiddenFrom !== undefined && (!Array.isArray(patch.hiddenFrom) || patch.hiddenFrom.length > 1000 || patch.hiddenFrom.some((id) => typeof id !== "string" || id.length > 80))) return "settings.unavailable";
  if (patch.photoViews !== undefined && typeof patch.photoViews !== "boolean") return "settings.unavailable";
  if (patch.powerSavingAt !== undefined && !(Number.isInteger(patch.powerSavingAt) && patch.powerSavingAt >= 5 && patch.powerSavingAt <= 60)) return "settings.unavailable";
  if (patch.powerKeep !== undefined && (!Array.isArray(patch.powerKeep) || patch.powerKeep.length > 3 || patch.powerKeep.some((k) => k !== "motion" && k !== "glass" && k !== "loops"))) return "settings.unavailable";
  if (patch.quickSwipe !== undefined && !(QUICK_SWIPES as readonly string[]).includes(patch.quickSwipe)) return "settings.unavailable";
  if (patch.powerSaving !== undefined && !["off", "on", "auto"].includes(patch.powerSaving)) return "settings.unavailable";
  if (patch.groupsAdd !== undefined && !VISIBILITY.includes(patch.groupsAdd)) return "settings.privacyUnavailable";
  if (patch.messagesFrom !== undefined && !VISIBILITY.includes(patch.messagesFrom)) return "settings.privacyUnavailable";
  if (patch.bubbleDefault !== undefined && !isBubbleChoice(patch.bubbleDefault)) return "settings.unavailable";
  if (patch.bubbleCorners !== undefined && !bubbleCornersOk(patch.bubbleCorners)) return "settings.unavailable";
  if (patch.messageSize !== undefined && !isMessageSize(patch.messageSize)) return "settings.unavailable";
  if (patch.textScale !== undefined && !isTextScale(patch.textScale)) return "settings.unavailable";
  if (patch.messageStyle !== undefined && !messageStyleOk(patch.messageStyle)) return "settings.unavailable";
  if (patch.mode !== undefined && patch.mode !== "" && !isMode(patch.mode)) return "settings.unavailable";
  // Focus times, the person's own six reactions and folder tags (lib/focus.ts): kept as they were checked.
  if (patch.focusTimes !== undefined) {
    const times = cleanFocusTimes(patch.focusTimes);
    if (!times) return "settings.unavailable";
    patch.focusTimes = times;
  }
  if (patch.focusZone !== undefined && !zoneOk(patch.focusZone)) return "settings.unavailable";
  if (patch.focusPaused !== undefined && !(Number.isFinite(patch.focusPaused) && patch.focusPaused >= 0 && patch.focusPaused < Date.now() + 2 * 86_400_000)) return "settings.unavailable";
  if (patch.reactionPicks !== undefined && !reactionPicksOk(patch.reactionPicks)) return "settings.unavailable";
  if (patch.folderTags !== undefined && typeof patch.folderTags !== "boolean") return "settings.unavailable";
  if (patch.groupsMentionsOnly !== undefined && typeof patch.groupsMentionsOnly !== "boolean") return "settings.unavailable";
  if (patch.quietPeople !== undefined && (!Array.isArray(patch.quietPeople) || patch.quietPeople.length > 500 || patch.quietPeople.some((x) => typeof x !== "string" || x.length > 64))) return "settings.unavailable";
  // The chat-theme photos: at most a few hundred, each a photo wallpaper id.
  if (patch.wallpaperPhotos !== undefined && (!Array.isArray(patch.wallpaperPhotos) || patch.wallpaperPhotos.length > 500 || !patch.wallpaperPhotos.every((id) => isPhotoWallpaper(id)))) {
    return "settings.unavailable";
  }
  // A business's quick replies (lib/business.ts): the whole list each time, each with its own shortcut and some words. The
  // list is kept as it was checked, so the stored copy is the cleaned one.
  if (patch.quickReplies !== undefined) {
    const replies = cleanQuickReplies(patch.quickReplies);
    if (!replies) return "business.quickRepliesInvalid";
    patch.quickReplies = replies;
  }
  // Sealed quick replies (lib/e2e/own.ts): the server keeps the sealed copy only, and drops any it held in the clear. "" is none.
  if (patch.quickRepliesCipher !== undefined) {
    if (patch.quickRepliesCipher !== "" && !sealedTextOk(patch.quickRepliesCipher)) return "business.quickRepliesInvalid";
    patch.quickReplies = [];
  }
  // Contact cards (lib/contact-cards.ts) are kept sealed only: never in the clear, and the sealed set within its size. "" is none.
  delete patch.contactCards;
  if (patch.contactsCipher !== undefined) {
    const c = patch.contactsCipher;
    if (c !== "" && (typeof c !== "string" || c.length > CONTACTS_CIPHER_MAX || !SEALED_TEXT.test(c))) return "settings.unavailable";
  }
  return null;
}
// The browser crops a photo to a square JPEG of at most 512 pixels, which comes to well under this.
const PHOTO_MAX_BYTES = 512 * 1024;

// The media id behind a photo the actor uploaded for their profile or a group. "" removes the photo. A sealed photo (a sealed
// profile's, or an encrypted group's) is an encrypted file: the server can't see that it is a JPEG, only that it is no bigger
// than one would be with its nonce and tag.
// `moving`: a profile's picture may be a short video, which is kept as a moving photo (photo_motion). A sealed one can't be
// told apart from a still by the server, so it takes the larger limit; its browsers say what it is in the sealed reference.
async function photoMedia(actor: string, src: string, sealed = false, moving = false): Promise<{ id: string | null; motion?: boolean; big?: boolean } | { error: ErrorCode }> {
  if (src === "") return { id: null };
  const id = photoFileId(src) ?? undefined;
  const row = id
    ? await one<{ owner_id: string; mime: string; size: number }>("SELECT owner_id, mime, size FROM media WHERE id = ?", [id])
    : undefined;
  if (!id || !row || row.owner_id !== actor) return { error: "media.photoNotUploaded" };
  const video = !sealed && moving && (MOTION_MIME as readonly string[]).includes(row.mime);
  const kindOk = sealed ? row.mime === "application/octet-stream" : row.mime === "image/jpeg" || video;
  if (!kindOk) return { error: "media.photoUnusable" };
  const limit = moving && (sealed || video) ? MOTION_MAX_BYTES : PHOTO_MAX_BYTES;
  if (row.size > limit + (sealed ? 28 : 0)) return { error: "media.photoOverLimit" };
  return { id, motion: video, big: sealed && row.size > PHOTO_MAX_BYTES + 28 };
}

// A sealed photo's change from a browser: the file it names and its sealed reference, or neither ("" for both) to remove it.
function sealedPhotoChange(src: string, cipher: unknown): boolean {
  if (cipher === "") return src === "";
  return src !== "" && sealedTextOk(cipher);
}

// A replaced or removed photo or banner is deleted, unless a profile or group still shows it.
async function dropPhotoMedia(id: string | null) {
  if (!id) return;
  const used = await one("SELECT 1 FROM users WHERE photo = ? OR banner = ? UNION ALL SELECT 1 FROM chats WHERE photo = ? OR banner = ? LIMIT 1", [id, id, id, id]);
  if (!used) await removeMedia(id);
}

// A group's photo is set or removed by its admins, or by anyone in it when its rules allow everyone to edit
// its info. Everyone in the group gets it, with a line saying who changed it.
async function commitChatPhoto(actor: string, op: Extract<Op, { type: "chatPhoto" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind === "direct") return failure("groups.photoGroupsOnly");
  if (!(await isMember(row.id, actor))) return failure("groups.notMember");
  if (!(await allowedIn(row, actor, "editInfo"))) return failure("groups.photoAdminsOnly");
  // An encrypted group's new photo is an encrypted file, its reference sealed under the group's key (lib/e2e/group.ts). A plain
  // photo it had before stays until it is changed; a new one must come sealed.
  const sealed = isSealedGroup(row);
  if (sealed && (op.cipher === undefined || !sealedPhotoChange(op.src, op.cipher))) return failure("e2e.badKeys");
  if (!sealed && op.cipher !== undefined) return failure("e2e.badKeys");
  const media = await photoMedia(actor, op.src, sealed);
  if ("error" in media) return failure(media.error);
  if (media.id === row.photo) return { ok: true };
  const cipher = sealed && media.id ? (op.cipher as string) : null;
  await run("UPDATE chats SET photo = ?, photo_cipher = ? WHERE id = ?", [media.id, cipher, row.id]);
  const key = row.kind === "announcement" ? (media.id ? "channelPhotoChanged" : "channelPhotoRemoved") : media.id ? "photoChanged" : "photoRemoved";
  const actorName = await nameOf(actor);
  const line = (you: boolean): Line => (you ? { key: `${key}You` } : { key, vars: { who: actorName } });
  const base = systemMessage(row.id, actor, line(false));
  // A sealed photo goes as its sealed reference only: each member's browser opens it into the path and the file's key.
  const src = media.id && !sealed ? `/media/${media.id}` : "";
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [{ type: "chatPhoto", chatId: row.id, src, message: lineFor(base, actor, m, line), ...(sealed ? { cipher: cipher ?? "" } : {}) }]);
  });
  await dropPhotoMedia(row.photo);
  return { ok: true };
}

// A group's banner picture: the same rules as its photo, and an encrypted group's goes as an encrypted file sealed under its key.
// Changing it doesn't post a line in the chat: the banner is the group's look, not news.
async function commitChatBanner(actor: string, op: Extract<Op, { type: "chatBanner" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind === "direct") return failure("groups.photoGroupsOnly");
  if (!(await isMember(row.id, actor))) return failure("groups.notMember");
  if (!(await allowedIn(row, actor, "editInfo"))) return failure("groups.photoAdminsOnly");
  const sealed = isSealedGroup(row);
  if (sealed && (op.cipher === undefined || !sealedPhotoChange(op.src, op.cipher))) return failure("e2e.badKeys");
  if (!sealed && op.cipher !== undefined) return failure("e2e.badKeys");
  const media = await photoMedia(actor, op.src, sealed);
  if ("error" in media) return failure(media.error);
  if (media.id === row.banner) return { ok: true };
  const cipher = sealed && media.id ? (op.cipher as string) : null;
  await run("UPDATE chats SET banner = ?, banner_cipher = ? WHERE id = ?", [media.id, cipher, row.id]);
  const src = media.id && !sealed ? `/media/${media.id}` : "";
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [{ type: "chatBanner", chatId: row.id, src, ...(sealed ? { cipher: cipher ?? "" } : {}) }]);
  });
  await dropPhotoMedia(row.banner ?? null);
  return { ok: true };
}

// A group's banner colour. Null goes back to the automatic colour. The same people may change it as the banner.
async function commitChatTone(actor: string, op: Extract<Op, { type: "chatTone" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind === "direct") return failure("groups.photoGroupsOnly");
  if (!(await isMember(row.id, actor))) return failure("groups.notMember");
  if (!(await allowedIn(row, actor, "editInfo"))) return failure("groups.photoAdminsOnly");
  if (op.hue !== null && !(Number.isInteger(op.hue) && op.hue >= 0 && op.hue < 360)) return failure("settings.unavailable");
  await run("UPDATE chats SET banner_hue = ? WHERE id = ?", [op.hue, row.id]);
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [{ type: "chatTone", chatId: row.id, hue: op.hue }]);
  });
  return { ok: true };
}

// The name or description of a group, changed by its admins or, when its rules allow, by anyone in it.
async function commitGroupInfo(actor: string, op: Extract<Op, { type: "groupInfo" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind !== "group") return failure("groups.infoGroupsOnly");
  if (!(await isMember(row.id, actor))) return failure("groups.notMember");
  if (!(await allowedIn(row, actor, "editInfo"))) return failure("groups.editInfoAdminsOnly");
  const patch = op.patch ?? {};
  const sealed = isSealedGroup(row);
  const who = await nameOf(actor);
  const changes: { patch: { name?: string; description?: string; nameCipher?: string; descriptionCipher?: string }; line: (you: boolean) => Line }[] = [];
  if (sealed) {
    // An encrypted group takes its name and description only as sealed copies, and their notices say nothing of the words.
    if (patch.name !== undefined || patch.description !== undefined) return failure("e2e.badKeys");
    if (patch.nameCipher !== undefined) {
      if (!sealedTextOk(patch.nameCipher)) return failure("e2e.badEnvelope");
      await run("UPDATE chats SET name_cipher = ? WHERE id = ?", [patch.nameCipher, row.id]);
      changes.push({ patch: { nameCipher: patch.nameCipher }, line: (you): Line => (you ? { key: "renamedSecretYou" } : { key: "renamedSecret", vars: { who } }) });
    }
    if (patch.descriptionCipher !== undefined) {
      if (patch.descriptionCipher !== "" && !sealedTextOk(patch.descriptionCipher)) return failure("e2e.badEnvelope");
      const cleared = patch.descriptionCipher === "";
      await run("UPDATE chats SET description_cipher = ? WHERE id = ?", [patch.descriptionCipher, row.id]);
      const key = cleared ? "descriptionDeleted" : "descriptionChanged";
      changes.push({ patch: { descriptionCipher: patch.descriptionCipher }, line: (you): Line => (you ? { key: `${key}You` } : { key, vars: { who } }) });
    }
  } else {
    if (patch.nameCipher !== undefined || patch.descriptionCipher !== undefined) return failure("e2e.badKeys");
    const name = typeof patch.name === "string" ? patch.name.replace(/\s+/g, " ").trim().slice(0, GROUP_NAME_MAX) : undefined;
    const description = typeof patch.description === "string" ? patch.description.trim().slice(0, GROUP_DESCRIPTION_MAX) : undefined;
    if (name === "") return failure("groups.nameMissing");
    if (name !== undefined && name !== row.name && reservedName(name)) return failure("auth.nameReserved");
    if (name !== undefined && name !== row.name) {
      await run("UPDATE chats SET name = ? WHERE id = ?", [name, row.id]);
      changes.push({ patch: { name }, line: (you): Line => (you ? { key: "renamedYou", vars: { name } } : { key: "renamed", vars: { who, name } }) });
    }
    if (description !== undefined && description !== row.description) {
      await run("UPDATE chats SET description = ? WHERE id = ?", [description, row.id]);
      const key = description ? "descriptionChanged" : "descriptionDeleted";
      changes.push({ patch: { description }, line: (you): Line => (you ? { key: `${key}You` } : { key, vars: { who } }) });
    }
  }
  if (changes.length === 0) return { ok: true };
  const lines = changes.map((c) => systemMessage(row.id, actor, c.line(false)));
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, changes.map((c, i) => ({ type: "groupInfo" as const, chatId: row.id, patch: c.patch, message: lineFor(lines[i], actor, m, c.line) })));
  });
  return { ok: true };
}

// A group's rules: who may edit its info, send messages and add people. Only admins change them.
async function commitPermissions(actor: string, op: Extract<Op, { type: "groupPermissions" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind !== "group") return failure("groups.settingsGroupsOnly");
  if ((await roleOf(row.id, actor)) !== "admin") return failure("groups.settingsAdminsOnly");
  const current = permissionsOf(row);
  const columns: Record<GroupAction, string> = { editInfo: "perm_edit", send: "perm_send", addMembers: "perm_add", tags: "perm_tags", viral: "perm_viral" };
  // Member tags are for encrypted groups only, where they are sealed under the group's key.
  if (op.patch?.tags !== undefined && !isSealedGroup(row)) return failure("groups.tagsUnavailable");
  const changes: { action: GroupAction; value: GroupWho }[] = [];
  for (const action of Object.keys(columns) as GroupAction[]) {
    const value = op.patch?.[action];
    if (value === undefined) continue;
    if (!GROUP_WHO.includes(value)) return failure("settings.unavailable");
    if (value !== current[action]) changes.push({ action, value });
  }
  if (changes.length === 0) return { ok: true };
  for (const c of changes) await run(`UPDATE chats SET ${columns[c.action]} = ? WHERE id = ?`, [c.value, row.id]);
  // "Only admins add people" also stops the link a member may already have shared: it is reset, and an admin makes a new one.
  if (changes.some((c) => c.action === "addMembers" && c.value === "admins")) await run("DELETE FROM invites WHERE chat_id = ?", [row.id]);
  const who = await nameOf(actor);
  const line = (c: (typeof changes)[number]) => (you: boolean): Line => ({ key: permissionNotice(c.action, c.value, you), ...(you ? {} : { vars: { who } }) });
  const lines = changes.map((c) => systemMessage(row.id, actor, line(c)(false)));
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(
      m,
      changes.map((c, i) => ({
        type: "groupPermissions" as const,
        chatId: row.id,
        patch: { [c.action]: c.value },
        message: lineFor(lines[i], actor, m, line(c)),
      })),
    );
  });

  return { ok: true };
}

// Two switches everyone in a chat shares. Advanced chat privacy: export, forwarding and saving media are off in the chat; the
// app holds the rules and hides those actions. Join approval: people who join with the invite link wait for an admin.
// In a group only admins can change either; in a one-to-one chat either person can change advanced chat privacy.
async function commitChatSwitch(actor: string, op: Extract<Op, { type: "chatPrivacy" | "joinApproval" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || !(await isMember(row.id, actor))) return failure("chats.notMember");
  if (op.type === "joinApproval" && row.kind !== "group") return failure("groups.settingsGroupsOnly");
  if (row.kind !== "direct" && (await roleOf(row.id, actor)) !== "admin") return failure("groups.settingsAdminsOnly");
  if (typeof op.value !== "boolean") return failure("settings.unavailable");
  const column = op.type === "joinApproval" ? "join_approval" : "advanced_privacy";
  if ((row[column] === 1) === op.value) return { ok: true };
  await run(`UPDATE chats SET ${column} = ? WHERE id = ?`, [op.value ? 1 : 0, row.id]);
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [op.type === "joinApproval" ? { type: "joinApproval", chatId: row.id, value: op.value } : { type: "chatPrivacy", chatId: row.id, value: op.value }]);
  });
  return { ok: true };
}

// Slow mode: the admins of a group set how long each member waits between their messages (0 is off). Only a step in
// SLOW_STEPS is kept, and everyone in the group hears of the change at once, as with the other group settings.
async function commitSlowMode(actor: string, op: Extract<Op, { type: "slowMode" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || !(await isMember(row.id, actor))) return failure("chats.notMember");
  if (row.kind !== "group") return failure("groups.settingsGroupsOnly");
  if ((await roleOf(row.id, actor)) !== "admin") return failure("groups.settingsAdminsOnly");
  if (!(SLOW_STEPS as readonly number[]).includes(op.seconds)) return failure("settings.unavailable");
  if (slowStep(row.slow_seconds) === op.seconds) return { ok: true };
  await run("UPDATE chats SET slow_seconds = ? WHERE id = ?", [op.seconds, row.id]);
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [{ type: "slowMode", chatId: row.id, seconds: op.seconds }]);
  });
  return { ok: true };
}

// Admins make someone else an admin, or dismiss one. A group always keeps at least one admin.
// Only the person it happens to gets a line about it, as in WhatsApp.
async function commitAdmin(actor: string, op: Extract<Op, { type: "admin" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind !== "group") return failure("groups.adminsGroupsOnly");
  if ((await roleOf(row.id, actor)) !== "admin") return failure("groups.adminsAdminsOnly");
  const role = await roleOf(row.id, op.userId);
  if (role === null) return failure("groups.personNotMember");
  const value = op.value === true;
  const next = !value ? "member" : op.mod === true ? "mod" : "admin";
  if (next === role) return { ok: true };
  // The person who made the group can't be dismissed by another admin, so a group can't be taken from them (they can step
  // down themselves).
  if (next !== "admin" && role === "admin" && op.userId === row.created_by && actor !== row.created_by) return failure("groups.adminsAdminsOnly");
  if (role === "admin" && next !== "admin" && (await adminsOf(row.id)).length <= 1) return failure("groups.lastAdmin");
  await run("UPDATE chat_members SET role = ? WHERE chat_id = ? AND user_id = ?", [next, row.id, op.userId]);
  const who = await nameOf(actor);
  // The line is about admins; a moderator sees their tag in the members instead.
  const line = next === "mod" || role === "mod" && next === "member" ? null : systemMessage(row.id, actor, op.userId === actor ? { key: "noLongerAdmin" } : { key: value ? "madeYouAdmin" : "dismissedYouAdmin", vars: { who } });
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [{ type: "admin", chatId: row.id, userId: op.userId, value, ...(next === "mod" ? { mod: true } : {}), message: m === op.userId ? line : null }]);
  });
  return { ok: true };
}

// An admin removes someone from a group. They get the group as someone who has left it.
async function commitRemoveMember(actor: string, op: Extract<Op, { type: "removeMember" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind !== "group") return failure("groups.removeGroupsOnly");
  if (!(await moderates(row.id, actor))) return failure("groups.removeAdminsOnly");
  // A moderator removes members, not admins or other moderators.
  if ((await roleOf(row.id, actor)) === "mod" && (await moderates(row.id, op.userId))) return failure("groups.removeAdminsOnly");
  if (op.userId === actor) return failure("groups.removeSelf");
  // Nor removed by one: the maker of a group stays in it unless they leave.
  if (op.userId === row.created_by) return failure("groups.removeAdminsOnly");
  if (!(await isMember(row.id, op.userId))) return { ok: true };
  await run("DELETE FROM chat_members WHERE chat_id = ? AND user_id = ?", [row.id, op.userId]);
  await scopeMembersChanged("group", row.id, [], [op.userId]);
  const remaining = await memberIds(row.id);
  const who = await nameOf(actor);
  const them = await nameOf(op.userId);
  const line = (you: boolean): Line => (you ? { key: "removedYou", vars: { them } } : { key: "removed", vars: { who, them } });
  const base = systemMessage(row.id, actor, line(false));
  await send(op.userId, [{ type: "exit", chatId: row.id, userId: op.userId, message: withLine(base, { key: "removedYouBy", vars: { who } }) }, ...(await usersOp(op.userId, remaining))]);
  await eachAtOnce(remaining, FAN_OUT, async (m) => {
    await send(m, [...(await usersOp(m, [op.userId])), { type: "removeMember", chatId: row.id, userId: op.userId, message: lineFor(base, actor, m, line) }]);
  });
  // Someone removed may no longer share a chat with the people left, so each side's sealed profile may need a new key.
  for (const m of [op.userId, ...remaining]) profileKeysChanged(m);
  await (await familyHooks()).membersChanged(row.id, [], [{ id: op.userId, how: "removed" }]);
  return { ok: true };
}

// ----- Broadcast lists -----

// The people who can go on a broadcast list: the owner's contacts (lib/server/contacts.ts), leaving out
// anyone blocked either way.
export async function broadcastCandidates(owner: string): Promise<User[]> {
  const out: User[] = [];
  for (const id of await contactListOf(owner)) {
    if ((await isBlocked(owner, id)) || (await isBlocked(id, owner))) continue;
    const u = await userFor(owner, id);
    if (u) out.push(u);
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

async function ownList(actor: string, id: string): Promise<BroadcastList | undefined> {
  return (await readDoc(actor))?.broadcasts.find((b) => b.id === id);
}

// Makes or changes a broadcast list. Recipients must be the owner's contacts: up to 256 of them.
async function commitBroadcastList(actor: string, op: Extract<Op, { type: "broadcastList" }>): Promise<Result> {
  const input = op.list;
  if (!input || typeof input.id !== "string" || !BROADCAST_ID.test(input.id)) return failure("broadcast.cantSave");
  // A sealed name (lib/e2e/own.ts) is kept sealed, with "" in its place.
  const nameCipher = sealedTextOk(input.nameCipher) ? input.nameCipher : undefined;
  const name = nameCipher ? "" : typeof input.name === "string" ? input.name.replace(/\s+/g, " ").trim().slice(0, BROADCAST_NAME_MAX) : "";
  if (!name && !nameCipher) return failure("broadcast.nameMissing");
  const recipients = Array.isArray(input.recipients) ? Array.from(new Set(input.recipients.filter((id): id is string => typeof id === "string" && id !== actor))) : [];
  if (recipients.length === 0) return failure("broadcast.pickSomeone");
  if (recipients.length > BROADCAST_MAX) return failure("broadcast.tooMany", { count: BROADCAST_MAX });
  const existing = await ownList(actor, input.id);
  const contacts = new Set(await contactListOf(actor));
  // People already on the list may stay on it; anyone new must be a contact who hasn't blocked you.
  let ok = true;
  for (const id of recipients) {
    if (existing?.recipients.includes(id)) continue;
    if (!contacts.has(id) || (await isBlocked(id, actor)) || (await isBlocked(actor, id))) {
      ok = false;
      break;
    }
  }
  if (!ok) return failure("broadcast.contactsOnly");
  const now = Date.now();
  const list: BroadcastList = { id: input.id, name, ...(nameCipher ? { nameCipher } : {}), recipients, createdAt: existing?.createdAt ?? now, lastAt: existing?.lastAt ?? now };
  await send(actor, [...(await usersOp(actor, recipients)), { type: "broadcastList", list }]);
  return { ok: true };
}

// Sends one message to a broadcast list: a new message in each recipient's one-to-one chat with the owner
// (started if there isn't one), so nobody sees who else got it. The list's own thread keeps a copy that
// knows where each one went. Text, photos and voice messages only.
const COPY_ID = /^[A-Za-z0-9-]{8,64}$/;

async function commitBroadcastMessage(actor: string, op: Extract<Op, { type: "broadcastMessage" }>): Promise<Result> {
  const list = await ownList(actor, op.listId);
  if (!list) return failure("broadcast.gone");
  const m = op.message;
  if (!m || !BROADCAST_KINDS.includes(m.kind)) return failure("broadcast.kinds");
  if (typeof m.body !== "string" || m.body.length > 4000) return failure("message.tooLong");
  if (m.meta?.viewOnce) return failure("broadcast.viewOnce");
  const meta = cleanMeta(m.meta ?? {});
  delete meta.mentions;
  delete meta.mentionAll;
  delete meta.status;
  // An encrypted broadcast: one envelope for every recipient's devices. Each copy keeps its own entries.
  let cipher: string | null = null;
  let envelopeOf: Awaited<ReturnType<typeof checkEnvelope>> | null = null;
  if (m.cipher !== undefined) {
    if (!encryptsKind(m.kind, meta)) return failure("e2e.badEnvelope");
    envelopeOf = await checkEnvelope(actor, m.cipher);
    if (!envelopeOf.ok) return failure(envelopeOf.code);
    cipher = JSON.stringify(envelopeOf.envelope);
  }
  if (cipher === null && encryptsKind(m.kind, meta)) return failure("e2e.badEnvelope");
  if (cipher === null && m.kind === "text" && !m.body.trim()) return failure("message.empty");
  if (m.kind === "image" && !meta.src) return failure("media.photoNotUploaded");
  if (m.kind === "voice" && !meta.src) return failure("media.voiceNotUploaded");
  if (m.kind === "album" && (meta.items?.length ?? 0) < 2) return failure("media.albumTooSmall");
  for (const src of [meta.src, ...(meta.items ?? []).map((i) => i.src)]) {
    const id = mediaIdOf(src);
    if (id && (await isViewOnceMedia(id))) return failure("media.viewOnceShared");
    if (id) {
      const unusable = await mediaUnusable(id, meta.viewOnce === true);
      if (unusable) return unusable;
    }
  }
  const createdAt = Number.isFinite(m.createdAt) ? m.createdAt : Date.now();
  const copies: BroadcastCopy[] = [];
  for (const userId of list.recipients) {
    if (!(await userRow(userId)) || (await isBlocked(userId, actor)) || (await isBlocked(actor, userId))) continue;
    // A recipient whose "Messages" privacy keeps them to their contacts gets no copy from a stranger.
    if (!(await mayMessage(userId, actor))) continue;
    const chatId = await ensureDirectChat(actor, userId);
    const copy: Message = {
      id: op.copyIds?.[userId] && COPY_ID.test(op.copyIds[userId]) ? op.copyIds[userId] : randomUUID(),
      chatId,
      senderId: actor,
      kind: m.kind,
      body: cipher === null ? m.body : "",
      ...(cipher === null ? {} : { cipher }),
      meta: cipher === null ? { ...meta } : clearMeta(meta),
      replyToId: null,
      forwarded: false,
      createdAt,
      ticks: "sent",
      starred: false,
      deleted: false,
      edited: false,
      reactions: {},
    };
    // Every tab of the owner gets the one-to-one copy, the one that sent it too.
    await deliverMessage(actor, chatId, copy, "");
    copies.push({ userId, chatId, messageId: copy.id });
  }
  if (copies.length === 0) return failure("broadcast.noneReachable");
  const sent: Message = {
    id: m.id,
    chatId: list.id,
    senderId: actor,
    kind: m.kind,
    body: cipher === null ? m.body : "",
    ...(cipher === null ? {} : { cipher }),
    meta: cipher === null ? { ...meta, copies } : { ...clearMeta(meta), copies },
    replyToId: null,
    forwarded: false,
    createdAt,
    ticks: "sent",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  };
  await send(actor, [{ type: "broadcastMessage", listId: list.id, message: await copyFor(sent, actor) }]);
  return { ok: true };
}

// ----- Usernames -----

// Any username in use: older ones may have dots and underscores.
export const HANDLE = /^[a-z0-9_.]{3,24}$/;
// A username chosen now (signing up, or changing it): letters and numbers only, so it reads the same said aloud.
export const NEW_HANDLE = /^[a-z0-9]{3,24}$/;
const HANDLE_COOLDOWN = 14 * 24 * 3_600_000;

// When this person may next change their username. Null when they may now.
export function nextHandleChange(row: { handle_changed_at: number | null }, now = Date.now()): number | null {
  const next = row.handle_changed_at ? row.handle_changed_at + HANDLE_COOLDOWN : 0;
  return next > now ? next : null;
}

// A new username, with the sign-up rules, once every 14 days. The old one is free for anyone at once.
// Everyone who has this person on screen gets the new handle live.
export async function changeHandle(actor: string, raw: string): Promise<Result & { handle?: string; nextChangeAt?: number }> {
  const row = await userRow(actor);
  if (!row) return failure("session.signInAgain");
  const handle = raw.trim().replace(/^@/, "").toLowerCase();
  if (handle === row.handle) return failure("settings.usernameSame");
  if (!NEW_HANDLE.test(handle)) return failure("settings.usernameInvalid");
  const wait = nextHandleChange(row);
  if (wait) {
    // The date in the language the person reads Parley in.
    const locale = languageInfo(parseLang((await readDoc(actor))?.settings.language)).locale;
    return failure("settings.usernameWait", { date: new Date(wait).toLocaleDateString(locale, { day: "numeric", month: "long" }) });
  }
  const now = Date.now();
  try {
    const taken = await tx(async () => {
      const other = await one("SELECT id FROM users WHERE handle = ? AND id != ?", [handle, actor]);
      if (other) return true;
      await run("UPDATE users SET handle = ?, handle_changed_at = ? WHERE id = ?", [handle, now, actor]);
      return false;
    });
    if (taken) return failure("settings.usernameTaken", { handle: `@${handle}` });
  } catch {
    // Two people asking for the same name at once: the unique index lets one through.
    return failure("settings.usernameTaken", { handle: `@${handle}` });
  }
  await send(actor, await usersOp(actor, [actor]));
  for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
  return { ok: true, handle, nextChangeAt: now + HANDLE_COOLDOWN };
}

// Saves a change to a person's settings (already checked) and makes it take effect at once. Used for the person's own changes,
// and for the settings a parent's family rules set on a supervised teen (lib/server/family.ts).
export async function applySettings(actor: string, patch: SettingsPatch, clientId?: string): Promise<void> {
  const privacy = (["lastSeen", "hiddenFrom", "photoVisibility", "aboutVisibility"] as const).filter((k) => k in patch);
  const statusChange = STATUS_SETTING_KEYS.some((k) => k in patch);
  const statusBefore = statusChange ? await statusRule(actor) : null;
  await send(actor, [{ type: "settings", patch }], clientId);
  if ("mode" in patch) await broadcastPresence(actor);
  // A status privacy change applies to updates already shared: people it now leaves out lose them at once,
  // and people it now lets in get them.
  if (statusBefore) await statusAudienceChanged(actor, statusBefore);
  // A privacy change takes effect at once: everyone who has this person on screen gets their view again. A sealed profile's key
  // may now have to reach more people, or be replaced so that someone left out can't read what comes next (profile-keys.ts).
  if (privacy.length) {
    for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
    profileKeysChanged(actor);
  }
  // Hiding your own last seen also hides other people's from you, so your own view is refreshed too.
  if ("lastSeen" in patch || "hiddenFrom" in patch) {
    const known = Object.keys((await readDoc(actor))?.users ?? {}).filter((id) => id !== actor);
    await send(actor, await usersOp(actor, known));
  }
}

// ----- Generic commit: the single entry point for changes made in the browser -----

export async function commitOp(actor: string, op: Op, clientId: string): Promise<Result> {
  try {
    // An old message put away (lib/server/archive.ts) comes back into the actor's copy first, so the checks below find it.
    await thawMessages(actor, messageIdsOf([op]));
    return await tx(() => dispatch(actor, op, clientId));
  } catch (err) {
    console.error("commit failed", op.type, err);
    return failure("sync.failed");
  }
}

async function dispatch(actor: string, op: Op, clientId: string): Promise<Result> {
  switch (op.type) {
    case "insert":
      return commitInsert(actor, op, clientId);

    case "react":
    case "edit":
    case "vote":
    case "rsvp":
      return commitShared(actor, op, clientId);

    case "delete":
      if (op.forEveryone) return commitShared(actor, op, clientId);
      await send(actor, [op], clientId);
      return { ok: true };

    case "read":
      await markRead(actor, op.chatId, clientId);
      return { ok: true };

    case "liveLocation":
    case "liveStop":
      return commitLive(actor, op, clientId);

    case "block": {
      if (op.userId === actor || !(await userRow(op.userId))) return failure("contacts.cantBlock");
      const statusesBefore = await statusPairBefore(actor, op.userId);
      if (op.value) await run("INSERT INTO blocks (user_id, blocked_id) VALUES (?, ?) ON CONFLICT (user_id, blocked_id) DO NOTHING", [actor, op.userId]);
      else await run("DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?", [actor, op.userId]);
      // Counts toward what a request from them says, if they were the one who started a chat with this person.
      await outreachBlocked(op.userId, actor, !!op.value);
      await send(actor, [op], clientId);
      // Blocking works both ways for status updates: each side's leave the other's screen, and come back on unblock.
      await statusPairChanged(actor, op.userId, statusesBefore);
      // Someone blocked stops seeing the photo, about and last seen; unblocking gives them back. A sealed profile's key is
      // replaced, so they can't open anything the blocker changes after (lib/server/profile-keys.ts).
      if ((await readDoc(op.userId))?.users[actor]) await send(op.userId, await usersOp(op.userId, [actor]));
      profileKeysChanged(actor);
      return { ok: true };
    }

    case "removeContact": {
      if (op.userId === actor || typeof op.value !== "boolean" || !(await userRow(op.userId))) return failure("contacts.notOnParley");
      // As a block does, it can change which updates each sees and what they see of the other's profile.
      const statusesBefore = await statusPairBefore(actor, op.userId);
      await setRemoved(actor, op.userId, op.value);
      await send(actor, [{ type: "removeContact", userId: op.userId, value: op.value }], clientId);
      await statusPairChanged(actor, op.userId, statusesBefore);
      if ((await readDoc(op.userId))?.users[actor]) await send(op.userId, await usersOp(op.userId, [actor]));
      profileKeysChanged(actor);
      return { ok: true };
    }

    case "report": {
      const reported = await chatRow(op.chatId);
      if (!reported) return failure("chats.gone");
      await run("INSERT INTO reports (id, chat_id, reporter_id, at) VALUES (?, ?, ?, ?)", [randomUUID(), op.chatId, actor, op.at]);
      if (reported.kind === "direct") {
        const other = (await memberIds(op.chatId)).find((id) => id !== actor);
        if (other) await outreachReported(other, actor);
      }
      await send(actor, [op], clientId);
      return { ok: true };
    }

    case "profile": {
      const name = op.name.trim().slice(0, 40);
      if (!name) return failure("settings.nameEmpty");
      if (reservedName(name)) return failure("auth.nameReserved");
      // A sealed profile (lib/server/profile-keys.ts) takes its about line only sealed; the name stays plain, for search.
      if ((await userRow(actor))?.profile_epoch != null) {
        const aboutCipher = op.aboutCipher;
        if (typeof aboutCipher !== "string" || (aboutCipher !== "" && !sealedTextOk(aboutCipher))) return failure("profile.locked");
        await run("UPDATE users SET name = ?, about = '', about_cipher = ? WHERE id = ?", [name, aboutCipher || null, actor]);
        await send(actor, [{ type: "profile", name, about: "", aboutCipher }], clientId);
        for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
        return { ok: true };
      }
      if (op.aboutCipher !== undefined) return failure("profile.keyChanged");
      const about = op.about.trim().slice(0, 140);
      await run("UPDATE users SET name = ?, about = ? WHERE id = ?", [name, about, actor]);
      await send(actor, [{ type: "profile", name, about }], clientId);
      for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
      return { ok: true };
    }

    case "photo":
    case "banner": {
      // The banner is a wide picture above the photo. It uses the same upload and the same privacy rule as the photo. A sealed
      // profile's photo is an encrypted file, and its reference goes sealed under the profile key: the owner's tabs open it.
      const row = await userRow(actor);
      const sealed = row?.profile_epoch != null;
      const media = await photoMedia(actor, op.src, sealed, op.type === "photo");
      if ("error" in media) return failure(media.error);
      // A moving photo (a short looping clip) is a Plus thing. A sealed one can't be told from a still by its type, only by
      // being bigger than any still photo is. Someone whose Plus has ended keeps the one they have.
      if (op.type === "photo" && (media.motion || media.big) && !(await plusFor(actor))) return failure("plus.required");
      if (sealed && !sealedPhotoChange(op.src, op.cipher)) return failure("profile.locked");
      if (!sealed && op.cipher !== undefined) return failure("profile.keyChanged");
      const before = (op.type === "photo" ? row?.photo : row?.banner) ?? null;
      const cipher = sealed && media.id ? (op.cipher as string) : null;
      const motion = !!media.motion;
      if (op.type === "photo") await run("UPDATE users SET photo = ?, photo_cipher = ?, photo_motion = ? WHERE id = ?", [media.id, cipher, motion, actor]);
      else await run("UPDATE users SET banner = ?, banner_cipher = ? WHERE id = ?", [media.id, cipher, actor]);
      const src = media.id && !sealed ? photoPath(media.id, motion) : "";
      await send(actor, [sealed ? { type: op.type, src, cipher: cipher ?? "" } : { type: op.type, src }], clientId);
      // Each person gets the photo only if the owner's privacy choice lets them see it.
      for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
      if (before !== media.id) await dropPhotoMedia(before);
      return { ok: true };
    }

    case "chatPhoto":
      return commitChatPhoto(actor, op);

    case "chatBanner":
      return commitChatBanner(actor, op);

    case "chatTone":
      return commitChatTone(actor, op);

    case "groupInfo":
      return commitGroupInfo(actor, op);

    case "groupPermissions":
      return commitPermissions(actor, op);

    case "chatPrivacy":
    case "joinApproval":
      return commitChatSwitch(actor, op);

    case "slowMode":
      return commitSlowMode(actor, op);

    case "admin":
      return commitAdmin(actor, op);

    case "removeMember":
      return commitRemoveMember(actor, op);

    case "broadcastList":
      return commitBroadcastList(actor, op);

    case "removeBroadcast":
      if (typeof op.id !== "string" || !(await ownList(actor, op.id))) return { ok: true };
      await send(actor, [op], clientId);
      return { ok: true };

    case "broadcastMessage":
      return commitBroadcastMessage(actor, op);

    // Status updates: who may see each one is decided in lib/server/statuses.ts.
    case "addStatus":
      return postStatus(actor, op.status, clientId);

    case "removeStatus":
      return deleteStatus(actor, op.id, clientId);

    case "statusReact":
      return reactToStatus(actor, op.statusId, op.emoji, clientId);

    case "statusVote":
      return voteOnStatus(actor, op.statusId, op.cipher ?? "", op.self ?? "", clientId);

    case "schedule": {
      const call = withEnd(op.call);
      const partner = call.userId;
      if (partner === actor || !(await userRow(partner))) return failure("calls.pickPerson");
      if ((await isBlocked(partner, actor)) || (await isBlocked(actor, partner))) return failure("calls.blocked");
      if (!Number.isFinite(call.at)) return failure("calls.pickTime");
      if (call.media !== "voice" && call.media !== "video") return failure("calls.pickMedia");
      const notes = await callNotes(actor, partner, call);
      if ("error" in notes) return notes;
      if (!(await chatRow(directId(actor, partner)))) {
        if (!(await mayMessage(partner, actor))) return failure("contacts.messagesRefused", { name: (await userRow(partner))?.name ?? "" });
        await ensureDirectChat(actor, partner);
      }
      await send(actor, [{ type: "schedule", call: { ...call, ...notes.mine } }]);
      // A supervised teen whose chat with this person waits for their parent's yes gets nothing of it (lib/server/family.ts).
      if (!(await heldIn(directId(actor, partner))).has(partner)) await send(partner, [{ type: "schedule", call: { ...call, userId: actor, ...notes.theirs } }]);
      return { ok: true };
    }

    case "reschedule": {
      const mine = (await readDoc(actor))?.scheduled.find((s) => s.id === op.call.id);
      if (!mine) return failure("calls.scheduledGone");
      const partner = mine.userId;
      if (!Number.isFinite(op.call.at)) return failure("calls.pickTime");
      const call = withEnd(op.call);
      const notes = await callNotes(actor, partner, call);
      if ("error" in notes) return notes;
      await send(actor, [{ type: "reschedule", call: { ...call, userId: partner, ...notes.mine } }]);
      await send(partner, [{ type: "reschedule", call: { ...call, userId: actor, ...notes.theirs } }]);
      return { ok: true };
    }

    case "unschedule": {
      const mine = (await readDoc(actor))?.scheduled.find((s) => s.id === op.id);
      if (mine) await send(mine.userId, [{ type: "unschedule", id: op.id }]);
      await send(actor, [op]);
      return { ok: true };
    }

    case "members":
      return commitMembers(actor, op);

    case "exit":
      return leaveChat(actor, op.chatId, op.quiet === true);

    case "pin": {
      // Pins are shared: everyone in the chat gets the same change. A pin lasts a day, a week or a month (the
      // server sets its start and end) or until someone unpins it, and a chat keeps at most MAX_PINS at once.
      const doc = await readDoc(actor);
      const found = doc ? findMessage(doc, op.messageId) : null;
      if (!found || !(await isMember(found.chatId, actor))) return failure("message.notInYourChats");
      let shared: Op;
      if (op.value) {
        // A pin lasts one of the set times, or (with no end) until someone unpins it.
        if (op.until !== undefined && (typeof op.until !== "number" || !pinSpanOk(op.until - op.at))) return failure("message.pinUnavailable");
        const now = Date.now();
        const duration = op.until === undefined ? null : (Object.values(PIN_DURATIONS).find((d) => Math.abs(op.until! - op.at - d) < 2 * 60_000) ?? 0);
        const active = (doc!.messages[found.chatId] ?? []).filter((m) => m.id !== op.messageId && isPinned(m, now)).length;
        if (active >= MAX_PINS && !isPinned(found.message, now)) return failure("message.pinLimit", { count: MAX_PINS });
        shared = duration === null ? { type: "pin", messageId: op.messageId, value: true, at: now } : { type: "pin", messageId: op.messageId, value: true, at: now, until: now + duration };
      } else {
        shared = { type: "pin", messageId: op.messageId, value: false, at: op.at };
      }
      // A change to a message waits for that message's own delivery, if it is still under way in a big chat (inOrder).
      await delivering.get(found.message.id);
      await eachAtOnce(await reachable(found.chatId), FAN_OUT, async (m) => {
        await send(m, [shared]);
      });
      return { ok: true };
    }

    case "viewStatus":
      // Tells the owner who looked, once per person.
      return viewStatus(actor, op.id, clientId);

    case "muteUpdates":
      if (typeof op.userId !== "string" || op.userId === actor || typeof op.value !== "boolean") return failure("status.cantMute");
      await send(actor, [op], clientId);
      return { ok: true };

    case "settings": {
      if ("language" in op.patch && !isLang(op.patch.language)) return failure("settings.languageUnavailable");
      const privacy = (["lastSeen", "photoVisibility", "aboutVisibility"] as const).filter((k) => k in op.patch);
      if (privacy.some((k) => !VISIBILITY.includes(op.patch[k] as Visibility))) return failure("settings.privacyUnavailable");
      // An app from before whole looks went still sends one; it is dropped.
      delete (op.patch as { plusLook?: unknown }).plusLook;
      const bad = settingsProblem(op.patch) ?? statusSettingsProblem(op.patch) ?? ((isPlusWallpaper(op.patch.wallpaperDefault) || isPremiumAppTheme(op.patch.plusTheme) || isPremiumAppIcon(op.patch.appIcon) || isPremiumChatStyle(op.patch.chatStyle) || isPremiumMessageStyle(op.patch.messageStyle) || isPremiumRingtone(op.patch.ringtone) || !!op.patch.focusTimes?.length || op.patch.reactionPicks !== undefined || op.patch.folderTags === true) && !(await plusFor(actor)) ? "plus.required" : null);
      if (bad) return failure(bad);
      // A supervised teen's locked settings stay as their parent's rules hold them (lib/family.ts). Only the parent changes
      // them, from their own Family screen (lib/server/family.ts setRules).
      const sup = await supervisionOf(actor);
      if (sup && familyRefuses(sup.rules, op.patch)) return failure("settings.setByParent");
      await applySettings(actor, op.patch, clientId);
      return { ok: true };
    }

    case "meet": {
      // Meet people is off for a supervised teen unless their parent turned it on.
      if (!(await meetAllowed(actor))) return failure("family.meetOff");
      const saved = await saveMeet(actor, op.patch);
      if (!saved.ok) return saved;
      await send(actor, [{ type: "meet", patch: saved.profile }], clientId);
      return { ok: true };
    }

    case "chat": {
      // Locking and unlocking a chat need the PIN, so they go through lib/server/chat-lock.ts instead.
      if ("locked" in op.patch) return failure("chats.lockFromInfo");
      const m = op.patch.mutedUntil;
      if (m !== undefined && m !== "always" && !(typeof m === "number" && Number.isFinite(m) && m >= 0)) return failure("chats.muteUnavailable");
      if (op.patch.disappearing !== undefined && !DISAPPEARING.includes(op.patch.disappearing)) return failure("settings.timerUnavailable");
      // A chat's own tone (or silent) and vibration.
      if (op.patch.tone !== undefined && op.patch.tone !== "silent" && op.patch.tone !== "default" && !TONES.includes(op.patch.tone)) return failure("settings.toneUnavailable");
      if (op.patch.vibrate !== undefined && !VIBRATE_CHOICES.includes(op.patch.vibrate)) return failure("settings.unavailable");
      // A chat's own ringtone: the app's ("default") or one of the rings (lib/ringtones.ts).
      if (op.patch.ringtone !== undefined && op.patch.ringtone !== "default" && !isRingtoneChoice(op.patch.ringtone)) return failure("settings.unavailable");
      // What loads by itself in this chat: the Settings lists, always, or never.
      if (op.patch.mediaDownload !== undefined && !CHAT_MEDIA.includes(op.patch.mediaDownload)) return failure("settings.unavailable");
      const patch = await checkedDraft(actor, op.patch);
      if (!patch) return failure("e2e.badEnvelope");
      // Only this person's own settings for the chat. Whether it is a request or on its safety card is the server's to
      // say (lib/server/screening.ts), and the chat's members, name and keys come from the chat itself.
      for (const key of Object.keys(patch)) if (!CHAT_PATCH_KEYS.has(key)) delete (patch as Record<string, unknown>)[key];
      // A Plus look or ring needs Plus. Checked here, where the change is saved, not only in the app.
      if ((isPlusWallpaper(patch.wallpaper) || isPremiumRingtone(patch.ringtone)) && !(await plusFor(actor))) return failure("plus.required");
      // Pinning past the limit (three, or twenty with Plus, as WhatsApp has it) is refused. Chats already pinned stay pinned.
      if (patch.pinned === true) {
        const doc = await readDoc(actor);
        const already = doc?.chats.find((c) => c.id === op.chatId)?.pinned === true;
        const pinned = doc?.chats.filter((c) => c.pinned && !c.exited && c.id !== op.chatId).length ?? 0;
        if (!already) {
          const limit = pinnedChatLimit(await plusFor(actor));
          if (pinned >= limit) return failure("chats.pinLimit", { count: limit });
        }
      }
      // A bubble style is one of the presets (lib/bubbles.ts), or "default" for the one in Settings.
      if (patch.bubble !== undefined && patch.bubble !== "default" && !isBubbleChoice(patch.bubble)) delete patch.bubble;
      if (patch.pinOrder !== undefined && (!Array.isArray(patch.pinOrder) || patch.pinOrder.length > 60 || patch.pinOrder.some((x) => typeof x !== "string" || x.length > 100))) delete patch.pinOrder;
      // The answer about translating on Parley's server is a plain yes or no.
      if (patch.serverTranslate !== undefined && typeof patch.serverTranslate !== "boolean") delete patch.serverTranslate;
      await send(actor, [{ ...op, patch }], clientId);
      return { ok: true };
    }

    case "folders": {
      const folders = await checkedFolders(actor, op.folders);
      if (typeof folders === "string") return failure(folders);
      await send(actor, [{ ...op, folders }], clientId);
      return { ok: true };
    }

    case "labels": {
      const labels = await checkedLabels(actor, op.labels);
      if (typeof labels === "string") return failure(labels, { max: MAX_LABELS });
      await send(actor, [{ type: "labels", labels }], clientId);
      return { ok: true };
    }

    case "remindCall": {
      // On a call in this person's log, with someone they know of, for a time between now and a month from now.
      const r = op.reminder;
      const doc = await readDoc(actor);
      const now = Date.now();
      if (!doc || typeof r?.id !== "string" || r.id.length > 64 || typeof r.callId !== "string") return failure("calls.reminderUnavailable");
      const call = doc.calls.find((c) => c.id === r.callId);
      if (!call || call.userId !== r.userId || !doc.users[r.userId]) return failure("calls.reminderUnavailable");
      if (r.media !== "voice" && r.media !== "video") return failure("calls.reminderUnavailable");
      if (!Number.isFinite(r.at) || r.at < now - 60_000 || r.at > now + 31 * 86_400_000) return failure("calls.reminderTime");
      if (doc.callbacks.filter((c) => c.at > now && c.callId !== r.callId).length >= 50) return failure("calls.reminderUnavailable");
      await send(actor, [{ type: "remindCall", reminder: { id: r.id, callId: r.callId, userId: r.userId, media: r.media, at: Math.round(r.at) } }], clientId);
      return { ok: true };
    }

    case "unremindCall":
      if (typeof op.id !== "string") return { ok: true };
      await send(actor, [op], clientId);
      return { ok: true };

    case "memberTag":
      return commitMemberTag(actor, op, clientId);

    case "favorites": {
      const ids = await checkedFavorites(actor, op.ids);
      if (!ids) return failure("chats.favoritesUnavailable");
      await send(actor, [{ type: "favorites", ids }], clientId);
      return { ok: true };
    }

    case "remind": {
      // Kept with the person's own copy. The server knows when it is due and nothing else: what it is about is sealed.
      const r = op.reminder;
      const now = Date.now();
      if (typeof r?.id !== "string" || !REMINDER_ID.test(r.id)) return failure("chats.reminderUnavailable");
      if (!Number.isFinite(r.at) || r.at < now - 60_000 || r.at > now + 2 * 366 * 86_400_000) return failure("chats.reminderTime");
      if (typeof r.cipher !== "string" || r.cipher.length > REMINDER_SEALED_MAX || !SEALED_VALUE.test(r.cipher)) return failure("e2e.badEnvelope");
      const doc = await readDoc(actor);
      if (!doc) return failure("session.missingData");
      if ((doc.reminders ?? []).filter((x) => x.at > now && x.id !== r.id).length >= MAX_REMINDERS) return failure("chats.remindersFull", { max: MAX_REMINDERS });
      const reminder: Reminder = { id: r.id, at: Math.round(r.at), cipher: r.cipher };
      await send(actor, [{ type: "remind", reminder }], clientId);
      return { ok: true };
    }

    case "unremind":
      if (typeof op.id !== "string") return { ok: true };
      await send(actor, [op], clientId);
      return { ok: true };

    case "favorite":
    case "shortcut":
    case "removeCall":
    case "clearCalls":
    case "star":
    case "clear":
    case "remove":
    case "onboarded":
      await send(actor, [op], clientId);
      return { ok: true };

    default:
      if (LOCAL_OPS.has(op.type)) return { ok: true };
      return failure("sync.notAllowed");
  }
}

// A scheduled call's end, kept only when it is a time after its start and within a day of it; anything else goes.
function withEnd(call: ScheduledCall): ScheduledCall {
  const { until, ...rest } = call;
  return typeof until === "number" && Number.isFinite(until) && until > call.at && until - call.at <= 86_400_000 ? { ...rest, until } : rest;
}

// A scheduled call's note as each of the two people keeps it. A sealed note (noteCipher, lib/e2e/flow.ts) is an envelope from
// one of the actor's devices: each person keeps only the entries for their own devices, and the plain note is "". A plain note
// (from a browser older than sealed notes) is kept as it was, cut to 120 characters.
type CallNote = Pick<ScheduledCall, "note" | "noteCipher" | "noteFrom">;
async function callNotes(actor: string, partner: string, call: Partial<ScheduledCall>): Promise<{ mine: CallNote; theirs: CallNote } | Failure> {
  if (call.noteCipher === undefined || call.noteCipher === "") {
    const note = typeof call.note === "string" ? call.note.slice(0, 120) : "";
    return { mine: { note, noteCipher: undefined, noteFrom: undefined }, theirs: { note, noteCipher: undefined, noteFrom: undefined } };
  }
  const checked = await checkEnvelope(actor, call.noteCipher, MAX_SIGNAL_CHARS, true);
  if (!checked.ok) return failure(checked.code);
  const copy = (who: string): CallNote => ({ note: "", noteCipher: envelopeFor(checked.envelope, checked.owners, who), noteFrom: actor });
  return { mine: copy(actor), theirs: copy(partner) };
}

// Reminders about messages and events (the Reminder type): an id the browser picks, a time, and the sealed rest.
const REMINDER_ID = /^[A-Za-z0-9_-]{8,64}$/;
const REMINDER_SEALED_MAX = 4_000;
const MAX_REMINDERS = 200;

// Favourites, checked: at most MAX_FAVORITES, each someone this person knows of (a person) or a group they are in.
const MAX_FAVORITES = 100;
async function checkedFavorites(actor: string, ids: unknown): Promise<string[] | null> {
  if (!Array.isArray(ids) || ids.length > MAX_FAVORITES) return null;
  const doc = await readDoc(actor);
  if (!doc) return null;
  const kept: string[] = [];
  for (const id of new Set(ids)) {
    if (typeof id !== "string" || id.length > 100) return null;
    if (doc.users[id] ? id !== actor : await isMember(id, actor)) kept.push(id);
  }
  return kept;
}

// A member's tag in an encrypted group: sealed under the group's key by the browser, or "" to clear it. Each member sets their
// own while the group lets everyone; admins set or clear anyone's. Everyone in the group gets the change; the tag is never read.
async function commitMemberTag(actor: string, op: Extract<Op, { type: "memberTag" }>, clientId: string): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row || row.kind !== "group" || !isSealedGroup(row)) return failure("groups.tagsUnavailable");
  const role = await roleOf(row.id, actor);
  if (role === null) return failure("chats.notMember");
  if (typeof op.userId !== "string" || !(await isMember(row.id, op.userId))) return failure("groups.tagNotMember");
  if (role !== "admin" && (op.userId !== actor || permissionsOf(row).tags !== "all")) return failure("groups.tagAdminsOnly");
  const cipher = typeof op.cipher === "string" ? op.cipher : null;
  if (cipher === null || (cipher !== "" && (cipher.length > MEMBER_TAG_SEALED_MAX || !SEALED_VALUE.test(cipher)))) return failure("e2e.badEnvelope");
  await run("UPDATE chat_members SET tag = ? WHERE chat_id = ? AND user_id = ?", [cipher || null, row.id, op.userId]);
  const shared: Op = { type: "memberTag", chatId: row.id, userId: op.userId, cipher };
  await eachAtOnce(await memberIds(row.id), FAN_OUT, async (m) => {
    await send(m, [shared], m === actor ? clientId : undefined);
  });
  return { ok: true };
}

// The folders a person sends back, checked: at most MAX_FOLDERS, each with a name and an id, and only chats they are in.
// Returns the error to show, or the list as it is kept.
async function checkedFolders(actor: string, folders: ChatFolder[]): Promise<ChatFolder[] | ErrorCode> {
  if (!Array.isArray(folders)) return "folders.nameUnavailable";
  if (folders.length > MAX_FOLDERS) return "folders.tooMany";
  const ids = new Set<string>();
  const kept: ChatFolder[] = [];
  // Read only when a list carries a look: the lists as they were, and whether the account has Plus.
  let before: ChatFolder[] | undefined;
  let plus: boolean | undefined;
  for (const f of folders) {
    // A sealed name (lib/e2e/own.ts) is kept sealed, with "" in its place; a plain one is still taken from an older browser.
    const nameCipher = sealedTextOk(f?.nameCipher) ? f.nameCipher : undefined;
    const name = nameCipher ? "" : typeof f?.name === "string" ? f.name.trim() : "";
    if (typeof f?.id !== "string" || !FOLDER_ID.test(f.id) || ids.has(f.id)) return "folders.nameUnavailable";
    if (!nameCipher && (!name || name.length > FOLDER_NAME_MAX)) return "folders.nameUnavailable";
    if (!Array.isArray(f.chatIds) || f.chatIds.length > MAX_FOLDER_CHATS) return "folders.nameUnavailable";
    ids.add(f.id);
    const chatIds: string[] = [];
    for (const c of new Set(f.chatIds)) if (typeof c === "string" && (await isMember(c, actor))) chatIds.push(c);
    const rules = cleanRules(f.rules);
    const folder: ChatFolder = nameCipher ? { id: f.id, name, nameCipher, chatIds } : { id: f.id, name, chatIds };
    // The list's own theme, alert tone and ringtone (Parley Plus): only known ids, and anything new needs Plus. What a list
    // already had stays, so a lapsed account keeps it.
    const look = cleanListLook(f, { wallpaper: listWallpaperOk, tone: (id) => TONES.includes(id as ToneName), ringtone: (id) => isRingtoneChoice(id) });
    if (Object.keys(look).length) {
      before ??= (await readDoc(actor))?.folders ?? [];
      const had = before.find((x) => x.id === f.id);
      const changed = (["wallpaper", "tone", "ringtone"] as const).some((k) => look[k] !== undefined && look[k] !== had?.[k]);
      if (changed) plus ??= await plusFor(actor);
      if (changed && !plus) return "plus.required";
    }
    const withRules = rules ? { ...folder, rules } : folder;
    kept.push({ ...withRules, ...look });
  }
  return kept;
}

// A list's theme: one of the chat themes the app has (lib/look.ts), or a photo theme of the person's own.
function listWallpaperOk(id: string): boolean {
  return !!findWallpaper(id) || isPhotoWallpaper(id);
}

// A business's chat labels (lib/business.ts), checked as folders are: at most MAX_LABELS, each with an id of its own, a name and
// one of the label colours, and only chats the person is in. Returns the error to show, or the list as it is kept.
async function checkedLabels(actor: string, labels: unknown): Promise<ChatLabel[] | ErrorCode> {
  if (!Array.isArray(labels)) return "business.labelUnavailable";
  if (labels.length > MAX_LABELS) return "business.labelsTooMany";
  const ids = new Set<string>();
  const kept: ChatLabel[] = [];
  const chats = new Map<string, boolean>();
  for (const raw of labels) {
    const label = cleanLabel(raw);
    if (!label || ids.has(label.id)) return "business.labelUnavailable";
    ids.add(label.id);
    const chatIds: string[] = [];
    for (const c of label.chatIds) {
      if (!chats.has(c)) chats.set(c, await isMember(c, actor));
      if (chats.get(c)) chatIds.push(c);
    }
    kept.push({ ...label, chatIds });
  }
  return kept;
}

// Everyone who may have this person on screen gets their card again, the person included: after a change to their business
// profile or catalogue (app/business-actions.ts), which every card carries (User.business).
export async function profileChanged(actor: string): Promise<void> {
  await send(actor, await usersOp(actor, [actor]));
  for (const c of await audienceOf(actor)) await send(c, await usersOp(c, [actor]));
}

// ----- Creating chats, groups and communities -----

// Whether `viewer` can call `other` right now, and their card as `viewer` sees it. A search result is callable before it is a
// contact: placing the call makes them one (startCall), so nothing contacts-only is shown here. Nothing is written.
export async function callableUser(viewer: string, other: string): Promise<{ ok: true; user: User } | Failure> {
  if (viewer === other || !(await userRow(other))) return failure("calls.notOnParley");
  if ((await isBlocked(viewer, other)) || (await isBlocked(other, viewer))) return failure("calls.blocked");
  const user = await userFor(viewer, other);
  return user ? { ok: true, user } : failure("calls.notOnParley");
}

// Makes `other` one of `viewer`'s contacts. A call does this both ways when it is placed (lib/server/calls.ts).
// The status pair check before and after the contact is one write.
export async function makeContact(viewer: string, other: string, via: "call" | null = null): Promise<Result> {
  return tx(async (): Promise<Result> => {
    if (viewer === other || !(await userRow(other))) return failure("contacts.notOnParley");
    if ((await isBlocked(viewer, other)) || (await isBlocked(other, viewer))) return failure("contacts.unreachable");
    const statusesBefore = await statusPairBefore(viewer, other);
    await addToContacts(viewer, other, via);
    await statusPairChanged(viewer, other, statusesBefore);
    // Someone deleted from the contacts and added again this way (a call, a QR code) is back on the list on every device.
    if ((await readDoc(viewer))?.removedContacts?.includes(other)) await send(viewer, [{ type: "removeContact", userId: other, value: false }]);
    await send(viewer, await usersOp(viewer, [other]));
    // They are now this person's contact, so their view of this person may show more (photo, about, last seen).
    if ((await readDoc(other))?.users[viewer]) await send(other, await usersOp(other, [viewer]));
    return { ok: true };
  });
}

// The one-to-one chat between two people, made if it isn't there yet, by `a`. Checked and made as one write, so two callers
// can't both make it. When `a` isn't `b`'s contact the chat is a message request for `b` (lib/server/screening.ts), unless `b`
// invited it: `consent` is set for a chat opened with b's own QR code or after b accepted a Meet people request.
export async function ensureDirectChat(a: string, b: string, consent = false): Promise<string> {
  return tx(async (): Promise<string> => {
    const id = directId(a, b);
    if (await chatRow(id)) return id;
    const now = Date.now();
    if (a === b) {
      await run("INSERT INTO chats (id, kind, name, description, hue, community_id, created_by, created_at) VALUES (?, 'direct', '', '', 0, NULL, ?, ?)", [id, a, now]);
      await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?) ON CONFLICT (chat_id, user_id) DO NOTHING", [id, a, now]);
      await send(a, await chatOps(a, id));
      return id;
    }
    const request = !consent && (await startsScreened(b, a));
    // A supervised teen whose parent approves new people: the chat waits for the parent, and `b` isn't sent it until then
    // (lib/server/family.ts). The person who started it sees an ordinary chat, as with anyone who hasn't read it yet.
    const hold = request && (await messageGate(b, a)) === "hold";
    const statusesBefore = await statusPairBefore(a, b);
    await run("INSERT INTO chats (id, kind, name, description, hue, community_id, created_by, created_at) VALUES (?, 'direct', '', '', 0, NULL, ?, ?)", [id, a, now]);
    await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?) ON CONFLICT (chat_id, user_id) DO NOTHING", [id, a, now]);
    await run(
      "INSERT INTO chat_members (chat_id, user_id, role, joined_at, screen, screen_by, screen_at) VALUES (?, ?, 'member', ?, ?, ?, ?) ON CONFLICT (chat_id, user_id) DO NOTHING",
      [id, b, now, ...(hold ? ["held", a, now] : screenColumns(request ? "request" : null, a, now))],
    );
    await send(a, await chatOps(a, id));
    if (!hold) await send(b, await chatOps(b, id));
    // A new one-to-one chat makes them each other's contacts, so their status updates show at once. A request makes `b` a
    // contact of `a` only, until `b` accepts.
    await statusPairChanged(a, b, statusesBefore);
    // A supervised teen's parent hears of a message request, or is asked about a held one.
    if (hold) await (await familyHooks()).heldChat(b, a, id);
    else if (request) await (await familyHooks()).requestArrived(b);
    return id;
  });
}

export async function createDirect(actor: string, partner: string): Promise<Result & { chatId?: string }> {
  // A chat with someone else needs them to exist and not be blocked either way; a chat with yourself skips those checks.
  if (partner !== actor) {
    const them = await userRow(partner);
    if (!them) return failure("contacts.notOnParley");
    if (await isBlocked(actor, partner)) return failure("contacts.youBlocked");
    if (await isBlocked(partner, actor)) return failure("contacts.unreachable");
    // Someone who takes new chats only from contacts, or from nobody, isn't opened one by a stranger. A supervised teen's
    // parent may want to say yes first: then the chat is made and waits for them (ensureDirectChat), and the person starting
    // it is told nothing different from any chat that hasn't been read yet.
    const hold = (await messageGate(partner, actor)) === "hold";
    if (!hold && !(await mayMessage(partner, actor))) return failure("contacts.messagesRefused", { name: them.name });
  }
  // ensureDirectChat makes the chat in one write, so two callers can't both make it.
  const chatId = await ensureDirectChat(actor, partner);
  // A supervised teen opening a chat with someone whose chat with them was waiting for the parent: talking to them is the
  // teen's own choice, so it opens, with what that person wrote (lib/server/family.ts).
  if (partner !== actor && (await heldIn(chatId)).has(actor)) await tx(async () => (await familyHooks()).releaseHeld(actor, chatId));
  // Opening a chat with someone yourself, from New chat, says yes to a request they had sent you.
  if (partner !== actor && (await screenKindOf(chatId, actor)) === "request") await tx(() => endScreen(actor, chatId));
  return { ok: true, chatId };
}

// Ends a message request or a group's safety card for this person: they accepted, replied or chose Stay. The chat's people
// become their contacts from now on (lib/server/contacts.ts), so each side gets the other's view again: status updates,
// profile details shown to contacts, and for a request the read receipts that waited.
export async function endScreen(actor: string, chatId: string): Promise<boolean> {
  const kind = await screenKindOf(chatId, actor);
  if (!kind) return false;
  const others = (await memberIds(chatId)).filter((id) => id !== actor);
  if (kind === "request") {
    const other = others[0];
    const statusesBefore = other ? await statusPairBefore(actor, other) : null;
    await clearScreen(chatId, actor);
    await send(actor, [{ type: "screen", chatId, screen: null, met: "request" }]);
    if (!other) return true;
    await outreachAnswered(other, actor);
    if (statusesBefore) await statusPairChanged(actor, other, statusesBefore);
    if ((await readDoc(other))?.users[actor]) await send(other, await usersOp(other, [actor]));
    await releaseReadTicks(actor, chatId, other);
    return true;
  }
  await clearScreen(chatId, actor);
  await send(actor, [{ type: "screen", chatId, screen: null }]);
  for (const m of others) if ((await readDoc(m))?.users[actor]) await send(m, await usersOp(m, [actor]));
  // Choosing Stay is when the group's status updates start reaching them: the posters' browsers are asked for their keys.
  await scopeMembersChanged("group", chatId, [actor], []);
  return true;
}

// The blue ticks held back while a chat was a request: for what this person has already read there (everything but the
// unread messages at the end), when their read receipts are on.
async function releaseReadTicks(actor: string, chatId: string, other: string) {
  const me = await readDoc(actor);
  if (!me || !me.settings.readReceipts) return;
  const unread = me.chats.find((c) => c.id === chatId)?.unread ?? 0;
  const theirs = (me.messages[chatId] ?? []).filter((m) => m.senderId === other && !m.deleted);
  await setTicks(other, theirs.slice(0, Math.max(0, theirs.length - unread)).map((m) => m.id), "read");
}

// Answering someone's call says yes to the message request they had sent you, as replying does.
export async function acceptRequestFrom(actor: string, other: string): Promise<void> {
  const chatId = directId(actor, other);
  if ((await screenKindOf(chatId, actor)) === "request") await tx(() => endScreen(actor, chatId));
}

// Accept on a message request, or Stay on a group's safety card. Leaving the group from its card is an ordinary exit.
export async function decideScreen(actor: string, chatId: string, kind: "request" | "group"): Promise<Result> {
  return tx(async (): Promise<Result> => {
    if (!(await chatRow(chatId))) return failure("chats.gone");
    if (!(await isMember(chatId, actor))) return failure("chats.notMember");
    const now = await screenKindOf(chatId, actor);
    // Already decided (on another device, or by replying): nothing more to do.
    if (now === null) {
      await send(actor, [{ type: "screen", chatId, screen: null }]);
      return { ok: true };
    }
    if (now !== kind) return failure("sync.notAllowed");
    await endScreen(actor, chatId);
    return { ok: true };
  });
}

// People someone tried to put in a group whose "Groups" privacy choice doesn't allow it, with their names.
export type Refused = { id: string; name: string }[];

// Splits the people someone wants in a group into those who may be added and those whose privacy refuses it. `held` are
// supervised teens whose parent says yes or no to each group first (lib/server/family.ts): they are among the refused too, so
// the person adding them is told only what they would be told of anyone their privacy keeps out.
const STRANGER_ADDS_PER_DAY = 200;
async function screenAdds(actor: string, ids: string[]): Promise<{ allowed: string[]; refused: Refused; held: string[] }> {
  const allowed: string[] = [];
  const refused: Refused = [];
  const held: string[] = [];
  for (const id of ids) {
    // Adding people who don't know you (the group opens on its safety card for them) has a daily limit, so groups can't be
    // used to reach strangers in bulk; past it they are left out as anyone refused is.
    if ((await mayAddToGroups(id, actor)) && (!(await startsScreened(id, actor)) || takeTurn(`group-stranger:${actor}`, STRANGER_ADDS_PER_DAY, 86_400_000))) {
      allowed.push(id);
      continue;
    }
    refused.push({ id, name: (await userRow(id))?.name ?? "" });
    if ((await groupGate(id, actor)) === "hold") held.push(id);
  }
  return { allowed, refused, held };
}

// The group key a browser sent with a change (lib/e2e/group.ts), checked: the envelope and who owns each of its devices. Null when none.
type SealedKeys = { envelope: Envelope; owners: Map<string, string> };

// What a member keeps of a group's key: their copy of the envelope, and who sealed it. Neither when the key hasn't reached them.
function keyColumns(keys: SealedKeys | null, userId: string, sealedBy: string): [string | null, string | null] {
  const copy = keys ? copyOrNull(keys.envelope, keys.owners, userId) : null;
  return [copy, copy ? sealedBy : null];
}

// Checks the envelope that carries a group's key: it must come from one of the actor's devices, and holds entries for devices
// of the people it is for (lib/server/e2e.ts). Ok with no keys when none was sent.
// `allowEmpty`: an envelope with no entries for anyone but the sender is accepted (the person then has no copy of the key yet, and a member sends it later).
async function keysFrom(actor: string, raw: string | undefined, allowEmpty = true): Promise<{ ok: true; keys: SealedKeys | null } | Failure> {
  if (raw === undefined) return { ok: true, keys: null };
  const checked = await checkEnvelope(actor, raw, undefined, allowEmpty);
  if (!checked.ok) return failure(checked.code);
  return { ok: true, keys: { envelope: checked.envelope, owners: checked.owners } };
}

export async function createGroup(
  actor: string,
  input: {
    name: string;
    description: string;
    memberIds: string[];
    communityId: string | null;
    hue: number;
    // An encrypted group (lib/e2e/group.ts): its sealed name and description, and the envelope that carries its key.
    nameCipher?: string;
    descriptionCipher?: string;
    keyEnvelope?: string;
  },
): Promise<Result & { chatId?: string; refused?: Refused }> {
  const sealed = input.nameCipher !== undefined;
  const descriptionCipher = input.descriptionCipher ?? "";
  if (sealed && (!sealedTextOk(input.nameCipher) || (descriptionCipher !== "" && !sealedTextOk(descriptionCipher)))) return failure("e2e.badEnvelope");
  const name = sealed ? "" : input.name.replace(/\s+/g, " ").trim().slice(0, GROUP_NAME_MAX);
  if (!sealed && !name) return failure("groups.nameMissing");
  if (!sealed && reservedName(name)) return failure("auth.nameReserved");
  const wanted: string[] = [];
  for (const id of Array.from(new Set(input.memberIds))) {
    if (id !== actor && (await userRow(id)) && !(await isBlocked(id, actor)) && !(await isBlocked(actor, id))) wanted.push(id);
  }
  // Someone whose "Groups" privacy doesn't allow this person isn't added. The rest are.
  const { allowed: others, refused, held } = await screenAdds(actor, wanted);
  // A group of one is allowed: one moved here from another app (the group-move kit, imports.tsx) starts with its mover, and the
  // others join by its link. The New group screen asks for people before it gets here.
  if (others.length === 0 && refused.length) {
    // The names are listed the way the person's language lists them ("Ben and Cy", "Ben y Cy").
    const names = new Intl.ListFormat(languageInfo(await langOf(actor)).locale, { type: "conjunction" }).format(refused.map((r) => r.name));
    return failure("groups.allRefused", { count: refused.length, names });
  }
  if (input.communityId) {
    const community = await communityRow(input.communityId);
    if (!community || !(await isMember(community.announcement_chat_id, actor))) return failure("community.joinFirst");
  }
  const checked = await keysFrom(actor, input.keyEnvelope, true);
  if (!checked.ok) return checked;
  if (sealed && !checked.keys) return failure("e2e.badKeys");
  const keys = sealed ? checked.keys : null;
  // Someone the maker isn't a contact of opens the group on its safety card (lib/server/screening.ts).
  const screened = new Set<string>();
  for (const m of others) if (await startsScreened(m, actor)) screened.add(m);
  return tx(async () => {
    const id = `g_${randomUUID()}`;
    const now = Date.now();
    await run("INSERT INTO chats (id, kind, name, description, hue, community_id, created_by, created_at, name_cipher, description_cipher) VALUES (?, 'group', ?, ?, ?, ?, ?, ?, ?, ?)", [
      id,
      name,
      sealed ? "" : input.description.trim().slice(0, GROUP_DESCRIPTION_MAX),
      input.hue,
      input.communityId,
      actor,
      now,
      sealed ? input.nameCipher! : null,
      sealed ? descriptionCipher : null,
    ]);
    const [adminKey, adminFrom] = keyColumns(keys, actor, actor);
    await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at, key_envelope, key_from) VALUES (?, ?, 'admin', ?, ?, ?)", [id, actor, now, adminKey, adminFrom]);
    for (const m of others) {
      const [key, from] = keyColumns(keys, m, actor);
      await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at, key_envelope, key_from, screen, screen_by, screen_at) VALUES (?, ?, 'member', ?, ?, ?, ?, ?, ?)", [
        id,
        m,
        now + 1,
        key,
        from,
        ...screenColumns(screened.has(m) ? "group" : null, actor, now),
      ]);
    }
    const members = await memberIds(id);
    const who = await nameOf(actor);
    // An encrypted group's lines don't name it: its name is known only to its members.
    const line = (you: boolean): Line =>
      sealed ? (you ? { key: "createdSecretYou" } : { key: "createdSecret", vars: { who } }) : you ? { key: "createdYou", vars: { name } } : { key: "created", vars: { who, name } };
    const created = systemMessage(id, actor, line(false));
    for (const v of members) {
      await send(v, [...(await chatOps(v, id)), { type: "insert", message: lineFor(created, actor, v, line), bumpUnread: v !== actor }]);
    }
    const family = await familyHooks();
    // Supervised teens in it: their parents hear of the group's size. Teens whose parent says yes first: their parent is asked.
    await family.membersChanged(id, members);
    for (const teen of held) await family.groupAsk(teen, actor, id, keys ? keyColumns(keys, teen, actor)[0] : null);
    return { ok: true as const, chatId: id, refused };
  });
}

// Adds people to a group, or lets someone join an open group inside a community they belong to.
async function commitMembers(actor: string, op: Extract<Op, { type: "members" }>): Promise<Result> {
  const row = await chatRow(op.chatId);
  if (!row) return failure("chats.gone");
  if (row.kind === "direct") return failure("groups.addToDirect");
  const selfJoin = op.memberIds.length === 1 && op.memberIds[0] === actor && row.community_id !== null;
  if (selfJoin) {
    const community = await communityRow(row.community_id!);
    if (!community || !(await isMember(community.announcement_chat_id, actor))) return failure("community.joinFirst");
    const joining = (await roleOf(row.id, actor)) === null;
    if (joining) await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)", [row.id, actor, Date.now()]);
    if (joining) await (await familyHooks()).membersChanged(row.id, [actor]);
    if (joining && row.kind === "group") await scopeMembersChanged("group", row.id, [actor], []);
    const members = await memberIds(row.id);
    await send(actor, await chatOps(actor, row.id, []));
    await eachAtOnce(
      members.filter((m) => m !== actor),
      FAN_OUT,
      async (m) => {
        await send(m, [...(await usersOp(m, [actor])), { type: "memberDelta", chatId: row.id, add: [actor], remove: [], message: null }]);
      },
    );
    // Someone who joins a community's group by themselves has no key yet, unless they joined with one (lib/server/engine.ts).
    if (isSealedGroup(row)) askForKeys(row.id, [actor], members);
    return { ok: true };
  }
  const out = await addPeople(actor, row, op.memberIds, null);
  return out.ok ? { ok: true } : out;
}

// Tells the members of an encrypted group that these people have no copy of its key yet. A member whose browser holds the key sends
// it to them (lib/e2e/group.ts). Live only: nothing is kept for it.
function askForKeys(chatId: string, userIds: string[], members: string[]) {
  for (const userId of userIds) {
    for (const m of members) if (m !== userId) emit(m, { type: "ops", ops: [{ type: "keyNeeded", chatId, userId }] });
  }
}

// Adds people to a group, from its info screen. Who may add is set by the group's rules. Anyone whose
// "Groups" privacy doesn't allow it is left out and named in the result; everyone else is added.
// `keyEnvelope` carries an encrypted group's key to the people added (lib/e2e/group.ts). Without it they are added with no key yet.
export async function addMembers(actor: string, chatId: string, ids: string[], keyEnvelope?: string): Promise<Result & { added?: string[]; refused?: Refused }> {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) return failure("groups.pickToAdd");
  return tx(async (): Promise<Result & { added?: string[]; refused?: Refused }> => {
    const row = await chatRow(chatId);
    if (!row) return failure("chats.gone");
    if (row.kind === "direct") return failure("groups.addToDirect");
    const checked = await keysFrom(actor, keyEnvelope);
    if (!checked.ok) return checked;
    return addPeople(actor, row, ids.slice(0, BROADCAST_MAX), checked.keys);
  });
}

// "Share recent messages" when adding people to a group (as WhatsApp's recent history sharing). The browser of whoever added them
// seals the chosen messages under a key of the share's own and that key to the new members' devices (lib/e2e/member-share.ts);
// the server checks what it can and relays the share, never reading it. Each new member's copy gets the shared messages' rows
// (their times, senders and kinds, as every member's copy has them, with no text: that is in the share), and everyone in the
// group sees a line saying who shared recent messages with whom.
export const SHARE_MAX_MESSAGES = 500;
const SHARE_MAX_AGE_MS = 90 * 86_400_000;
const SHARE_JOIN_WINDOW_MS = 30 * 60_000;
const SHARE_MAX_CHARS = 8_000_000;
export async function shareRecentHistory(
  actor: string,
  input: { chatId: string; to: string[]; ids: string[]; key: string; batch: string },
): Promise<Result & { shared?: number }> {
  const { chatId, to, ids, key, batch } = input ?? ({} as typeof input);
  if (typeof chatId !== "string" || !Array.isArray(to) || !Array.isArray(ids) || typeof batch !== "string") return failure("groups.shareUnavailable");
  if (ids.length === 0 || ids.length > SHARE_MAX_MESSAGES || to.length === 0 || to.length > BROADCAST_MAX) return failure("groups.shareUnavailable");
  if (batch.length > SHARE_MAX_CHARS || !SEALED_VALUE.test(batch)) return failure("e2e.badEnvelope");
  return tx(async (): Promise<Result & { shared?: number }> => {
    const row = await chatRow(chatId);
    if (!row || row.kind !== "group") return failure("groups.shareUnavailable");
    if (!(await isMember(row.id, actor))) return failure("chats.notMember");
    if (!(await allowedIn(row, actor, "addMembers"))) return failure("groups.addAdminsOnly");
    const checked = await checkEnvelope(actor, key, MAX_SIGNAL_CHARS);
    if (!checked.ok) return failure(checked.code);
    // Only people who have just joined, and not the person sharing.
    const now = Date.now();
    const targets: string[] = [];
    for (const id of new Set(to)) {
      if (typeof id !== "string" || id === actor) continue;
      const joined = await one<{ joined_at: number }>("SELECT joined_at FROM chat_members WHERE chat_id = ? AND user_id = ?", [row.id, id]);
      if (joined && Number(joined.joined_at) >= now - SHARE_JOIN_WINDOW_MS) targets.push(id);
    }
    if (targets.length === 0) return failure("groups.shareTooLate");
    // Messages of this chat in the sharer's own copy, still there and not system lines or view once media, from the last 90 days.
    const own = await readDoc(actor);
    const list = own?.messages[row.id] ?? [];
    const byId = new Map(list.map((m) => [m.id, m] as const));
    const shared: Message[] = [];
    // Anything else named is left out (a message that has since gone, say).
    for (const id of new Set(ids)) {
      // One older than the table keeps is read from the person's put-away messages (lib/server/archive.ts).
      const m = typeof id !== "string" ? undefined : (byId.get(id) ?? (await archivedMessage(actor, id, row.id)) ?? undefined);
      if (!m || m.deleted || m.kind === "system" || m.meta.viewOnce || m.createdAt < now - SHARE_MAX_AGE_MS) continue;
      shared.push(m);
    }
    if (shared.length === 0) return failure("groups.shareUnavailable");
    shared.sort((a, b) => a.createdAt - b.createdAt);
    const keys: { to: string; key: string; devices: string[] }[] = [];
    for (const target of targets) {
      const copy = copyOrNull(checked.envelope, checked.owners, target);
      if (!copy) continue;
      keys.push({ to: target, key: copy, devices: Object.keys((JSON.parse(copy) as Envelope).c) });
    }
    if (keys.length === 0) return failure("e2e.noDevices");
    const shareId = randomUUID();
    await storeShare({ id: shareId, chatId: row.id, from: actor, batch, ids: shared.map((m) => m.id), keys, at: now });
    const who = await nameOf(actor);
    const names: string[] = [];
    for (const k of keys) names.push(await nameOf(k.to));
    const line = systemMessage(row.id, actor, { key: "historyShared", vars: { who, names } });
    const reached = keys.map((k) => k.to);
    for (const m of await memberIds(row.id)) {
      if (reached.includes(m)) {
        // The rows of what was shared, as this person's copy keeps them: the sealed text is not in them, and comes in the share.
        const rows: Message[] = [];
        for (const s of shared) rows.push({ ...(await copyFor(s, m)), starred: false, ticks: "read", ticksAt: undefined, pinnedAt: undefined, pinnedUntil: undefined });
        const doc = await readDoc(m);
        const more = doc?.chats.find((c) => c.id === row.id)?.historyMore ?? false;
        // Kept in their copy without being pushed: their open tabs take the share first (its text), then read the copy again,
        // so the messages show with their words rather than as waiting for a moment.
        await applyOps(m, [{ type: "older", chatId: row.id, messages: rows, more }]);
        await send(m, [{ type: "insert", message: withLine(line, { key: "historySharedWithYou", vars: { who } }), bumpUnread: false }]);
        emit(m, { type: "groupShare" });
      } else {
        await send(m, [{ type: "insert", message: m === actor ? withLine(line, { key: "historySharedYou", vars: { names } }) : line, bumpUnread: false }]);
      }
    }
    return { ok: true, shared: reached.length };
  });
}

async function addPeople(actor: string, row: ChatRow, ids: string[], keys: SealedKeys | null): Promise<Result & { added?: string[]; refused?: Refused }> {
  if (!(await isMember(row.id, actor))) return failure("chats.notMember");
  if (!(await allowedIn(row, actor, "addMembers"))) return failure("groups.addAdminsOnly");
  const wanted: string[] = [];
  for (const id of Array.from(new Set(ids))) {
    if (id !== actor && (await userRow(id)) && !(await isMember(row.id, id)) && !(await isBlocked(id, actor)) && !(await isBlocked(actor, id))) wanted.push(id);
  }
  const { allowed: adds, refused, held } = await screenAdds(actor, wanted);
  const sealed = isSealedGroup(row);
  // A supervised teen whose parent says yes first: the parent is asked, with the group's key for the teen kept for then.
  for (const teen of held) await (await familyHooks()).groupAsk(teen, actor, row.id, sealed ? keyColumns(keys, teen, actor)[0] : null);
  if (adds.length === 0) return { ok: true, added: [], refused };
  await insertAdds(actor, row, adds, (id) => (sealed ? keyColumns(keys, id, actor) : [null, null]));
  return { ok: true, added: adds, refused };
}

// A supervised teen added to a group once their parent said yes (lib/server/family.ts decideAsk), as `adder` would have
// added them then. False when that can't happen any more: the group is gone, the adder has left it, or a block came between.
export async function addApproved(adder: string, chatId: string, teen: string, keyEnvelope: string | null): Promise<boolean> {
  const row = await chatRow(chatId);
  if (!row || row.kind === "direct") return false;
  if (await isMember(row.id, teen)) return true;
  if (!(await isMember(row.id, adder)) || !(await userRow(teen)) || (await isBlocked(teen, adder)) || (await isBlocked(adder, teen))) return false;
  const sealed = isSealedGroup(row);
  await insertAdds(adder, row, [teen], () => (sealed && keyEnvelope ? [keyEnvelope, adder] : [null, null]));
  return true;
}

// Puts people in a group and tells everyone in it. `keyFor` gives each one's copy of an encrypted group's key, and who sealed it.
async function insertAdds(actor: string, row: ChatRow, adds: string[], keyFor: (id: string) => [string | null, string | null]) {
  const now = Date.now();
  const sealed = isSealedGroup(row);
  const keyless: string[] = [];
  for (const id of adds) {
    const [key, from] = keyFor(id);
    if (sealed && key === null) keyless.push(id);
    // Added by someone who isn't their contact: the group opens on its safety card for them (lib/server/screening.ts).
    const screen = (await startsScreened(id, actor)) ? "group" : null;
    await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at, key_envelope, key_from, screen, screen_by, screen_at) VALUES (?, ?, 'member', ?, ?, ?, ?, ?, ?)", [
      row.id,
      id,
      now,
      key,
      from,
      ...screenColumns(screen, actor, now),
    ]);
  }
  if (row.kind === "group") await scopeMembersChanged("group", row.id, adds, []);
  const members = await memberIds(row.id);
  if (keyless.length) askForKeys(row.id, keyless, members);
  // "You added Ben and Cy" for whoever added them, "Ada added you" for each of them, "Ada added Ben and Cy" for the rest.
  const who = await nameOf(actor);
  const names: string[] = [];
  for (const id of adds) names.push(await nameOf(id));
  const sys = systemMessage(row.id, actor, { key: "added", vars: { who, names } });
  // Added to a community's announcement channel is added to the community: it shows in their Communities.
  const community = row.kind === "announcement" && row.community_id ? await communityRow(row.community_id) : undefined;
  // Several members' copies at once, as a message goes (deliverMessage): a group of a thousand hears of it about as soon as a small one.
  await eachAtOnce(members, FAN_OUT, async (m) => {
    if (adds.includes(m)) {
      // The channel comes first, so its key (which opens a sealed community's name) is there when the community is.
      const joined: Op[] = community ? [{ type: "upsertCommunity", community: await communityFor(m, community) }] : [];
      await send(m, [...(await chatOps(m, row.id, [])), ...joined, { type: "insert", message: withLine(sys, { key: "addedYouTo", vars: { who } }), bumpUnread: true }]);
    } else {
      const line = m === actor ? withLine(sys, { key: "addedYou", vars: { names } }) : sys;
      await send(m, [...(await usersOp(m, adds)), { type: "memberDelta", chatId: row.id, add: adds, remove: [], message: line }]);
    }
  });
  // Supervised teens added, or in a group that grew past a size their parent hears of (lib/server/family.ts).
  await (await familyHooks()).membersChanged(row.id, adds);
}

// ----- Invite links -----

// The group's current invite link. Anyone in the group can read it; resetting it stops the old one working.
// Read and write are one write, so two resets can't leave two tokens. An encrypted group's link keeps its key outside the server
// (lib/e2e/group.ts): `keys` is the group's key sealed under the link's own key, and that key sealed under the group's key. The
// server keeps both and never the link's key itself.
export async function inviteLinkFor(
  actor: string,
  chatId: string,
  reset: boolean,
  keys?: { keyCipher: string; linkCipher: string },
): Promise<Result & { token?: string; linkCipher?: string }> {
  return tx(async (): Promise<Result & { token?: string; linkCipher?: string }> => {
    const row = await chatRow(chatId);
    if (!row || row.kind !== "group") return failure("invite.groupsOnly");
    if (!(await isMember(chatId, actor))) return failure("groups.notMember");
    // The link adds people, so it follows the group's "Add members" rule.
    if (!(await allowedIn(row, actor, "addMembers"))) return failure("invite.adminsOnly");
    const sealed = isSealedGroup(row);
    if (sealed && (!keys || !sealedTextOk(keys.keyCipher) || !sealedTextOk(keys.linkCipher))) return failure("e2e.badKeys");
    const existing = await one<{ token: string; link_cipher: string | null }>("SELECT token, link_cipher FROM invites WHERE chat_id = ?", [chatId]);
    // A link made before the group was encrypted has no key kept outside the server, so it is replaced.
    const usable = !!existing && (!sealed || existing.link_cipher !== null);
    if (existing && usable && !reset) return { ok: true, token: existing.token, linkCipher: existing.link_cipher ?? undefined };
    // Twelve letters: short enough to read out, and far past guessing.
    const token = randomBytes(9).toString("base64url");
    const keyCipher = sealed && keys ? keys.keyCipher : null;
    const linkCipher = sealed && keys ? keys.linkCipher : null;
    await run(
      "INSERT INTO invites (chat_id, token, created_at, key_cipher, link_cipher) VALUES (?, ?, ?, ?, ?) ON CONFLICT(chat_id) DO UPDATE SET token = excluded.token, created_at = excluded.created_at, key_cipher = excluded.key_cipher, link_cipher = excluded.link_cipher",
      [chatId, token, Date.now(), keyCipher, linkCipher],
    );
    return { ok: true, token, linkCipher: linkCipher ?? undefined };
  });
}

// The people a group's invite link can be sent to, who couldn't be added for their privacy: those who may be messaged, who aren't in the
// group, and the one-to-one chat each is sent it in. The browser sends the message, since the link carries its key after #, which the
// server must not see (lib/e2e/group.ts). Follows the group's "Add members" rule.
export async function inviteTargets(actor: string, chatId: string, ids: string[]): Promise<Result & { targets?: { userId: string; chatId: string }[] }> {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) return failure("invite.pickSomeone");
  return tx(async (): Promise<Result & { targets?: { userId: string; chatId: string }[] }> => {
    const row = await chatRow(chatId);
    if (!row || row.kind !== "group") return failure("invite.groupsOnly");
    if (!(await isMember(chatId, actor))) return failure("groups.notMember");
    if (!(await allowedIn(row, actor, "addMembers"))) return failure("invite.adminsOnly");
    // Each invite opens a chat with someone, so sending invites out has a limit, as any messaging of strangers does.
    if (!takeTurn(`invite-send:${actor}`, 10, 3_600_000)) return failure("channels.tooMany");
    const targets: { userId: string; chatId: string }[] = [];
    for (const id of Array.from(new Set(ids)).slice(0, 64)) {
      if (id === actor || !(await userRow(id)) || (await isMember(chatId, id)) || (await isBlocked(id, actor)) || (await isBlocked(actor, id))) continue;
      if (!(await mayMessage(id, actor))) continue;
      targets.push({ userId: id, chatId: await ensureDirectChat(actor, id) });
    }
    if (targets.length === 0) return failure("invite.noneReachable");
    return { ok: true as const, targets };
  });
}

export interface InvitePreview {
  chatId: string;
  name: string;
  description: string;
  hue: number;
  // The group photo, shown to signed-in people holding the link.
  photo: string;
  memberCount: number;
  alreadyIn: boolean;
  // The group approves new members: joining sends a request instead of joining.
  approval: boolean;
  // This person has already asked to join, and is waiting.
  requested: boolean;
  // An encrypted group: its name and description are sealed, and the key in the link's fragment opens them (lib/e2e/group.ts). The
  // name and description above are then empty. Absent for a legacy group.
  keyCipher?: string;
  nameCipher?: string;
  descriptionCipher?: string;
  // A sealed group photo's reference, for signed-in people holding the link.
  photoCipher?: string;
}

// What a person sees before joining. Null when the link is wrong or has been reset.
export async function invitePreview(viewer: string | null, token: string): Promise<InvitePreview | null> {
  const link = await one<{ chat_id: string; key_cipher: string | null }>("SELECT chat_id, key_cipher FROM invites WHERE token = ?", [token]);
  const row = link ? await chatRow(link.chat_id) : undefined;
  if (!row || row.kind !== "group") return null;
  const members = await memberIds(row.id);
  const requested = !!viewer && !!(await one("SELECT 1 FROM join_requests WHERE chat_id = ? AND user_id = ?", [row.id, viewer]));
  const sealed = isSealedGroup(row);
  return {
    chatId: row.id,
    name: sealed ? "" : row.name,
    description: sealed ? "" : row.description,
    hue: row.hue,
    // A sealed photo goes as its sealed reference, which the link's key opens as it opens the name (lib/e2e/group.ts).
    photo: viewer && row.photo && !row.photo_cipher ? `/media/${row.photo}` : "",
    memberCount: members.length,
    alreadyIn: !!viewer && members.includes(viewer),
    approval: row.join_approval === 1,
    requested,
    ...(sealed ? { keyCipher: link?.key_cipher ?? undefined, nameCipher: row.name_cipher ?? undefined, descriptionCipher: row.description_cipher ?? "" } : {}),
    ...(viewer && row.photo_cipher ? { photoCipher: row.photo_cipher } : {}),
  };
}

// `keyEnvelope` is the joiner's own copy of the group's key, sealed to their devices by the browser that opened the link.
export async function joinByInvite(actor: string, token: string, keyEnvelope?: string): Promise<Result & { chatId?: string; pending?: boolean }> {
  // Read, then admitted or asked, as one write: two joins can't both take the same seat.
  return tx(async (): Promise<Result & { chatId?: string; pending?: boolean }> => {
    const preview = await invitePreview(actor, token);
    if (!preview) return failure("invite.invalid");
    if (preview.alreadyIn) return { ok: true, chatId: preview.chatId };
    const chatId = preview.chatId;
    for (const m of await memberIds(chatId)) if (await isBlocked(m, actor)) return failure("invite.blocked");
    // A group that approves new members keeps this person out until an admin lets them in.
    if (preview.approval) {
      // Asking to join, again and again after being turned away, has a limit, so admins aren't flooded.
      if (!preview.requested && !takeTurn(`join-ask:${actor}`, 20, 3_600_000)) return failure("channels.tooMany");
      await run("INSERT INTO join_requests (chat_id, user_id, requested_at) VALUES (?, ?, ?) ON CONFLICT (chat_id, user_id) DO NOTHING", [chatId, actor, Date.now()]);
      return { ok: true, chatId, pending: true };
    }
    const checked = await keysFrom(actor, keyEnvelope);
    if (!checked.ok) return checked;
    await admit(chatId, actor, checked.keys, actor);
    return { ok: true, chatId };
  });
}

// Puts someone in a group, and tells everyone in it. Used when they join with the link, or an admin lets them in. `keys` is the
// group's key for the person, sealed by `sealedBy` (the joiner, or the admin who lets them in). Without it, the person has no key yet.
async function admit(chatId: string, joiner: string, keys: SealedKeys | null, sealedBy: string) {
  await run("DELETE FROM join_requests WHERE chat_id = ? AND user_id = ?", [chatId, joiner]);
  const row = await chatRow(chatId);
  const sealed = !!row && isSealedGroup(row);
  const [key, from] = sealed ? keyColumns(keys, joiner, sealedBy) : [null, null];
  await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at, key_envelope, key_from) VALUES (?, ?, 'member', ?, ?, ?)", [chatId, joiner, Date.now(), key, from]);
  const everyone = await memberIds(chatId);
  if (sealed && key === null) askForKeys(chatId, [joiner], everyone);
  const sys = systemMessage(chatId, joiner, { key: "joinedByLink", vars: { who: await nameOf(joiner) } });
  await eachAtOnce(everyone, FAN_OUT, async (m) => {
    if (m === joiner) {
      await send(joiner, [...(await chatOps(joiner, chatId, [])), { type: "insert", message: withLine(sys, { key: "joinedByLinkYou" }), bumpUnread: false }]);
    } else {
      await send(m, [...(await usersOp(m, [joiner])), { type: "memberDelta", chatId, add: [joiner], remove: [], message: sys }]);
    }
  });
  if (row?.kind === "group") await scopeMembersChanged("group", chatId, [joiner], []);
  await (await familyHooks()).membersChanged(chatId, [joiner]);
}

// The people waiting to join a group that approves new members. Admins only.
export async function joinRequestsFor(actor: string, chatId: string): Promise<Result & { requests?: { user: User; at: number }[] }> {
  const row = await chatRow(chatId);
  if (!row || row.kind !== "group") return failure("groups.settingsGroupsOnly");
  if (!(await moderates(chatId, actor))) return failure("groups.settingsAdminsOnly");
  const rows = await all<{ user_id: string; requested_at: number }>("SELECT user_id, requested_at FROM join_requests WHERE chat_id = ? ORDER BY requested_at", [chatId]);
  const requests: { user: User; at: number }[] = [];
  for (const r of rows) {
    const user = await userFor(actor, r.user_id);
    if (user) requests.push({ user, at: r.requested_at });
  }
  return { ok: true, requests };
}

// An admin lets a waiting person in, or turns them away (the request is removed, and they can ask again). `keyEnvelope` is the group's
// key sealed to the person's devices by the admin's browser, when it holds the key (lib/e2e/group.ts).
export async function decideJoin(actor: string, chatId: string, userId: string, approve: boolean, keyEnvelope?: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await chatRow(chatId);
    if (!row || row.kind !== "group") return failure("groups.settingsGroupsOnly");
    if (!(await moderates(chatId, actor))) return failure("groups.settingsAdminsOnly");
    const waiting = await one("SELECT 1 FROM join_requests WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
    if (!waiting) return failure("groups.requestGone");
    if (!approve) {
      await run("DELETE FROM join_requests WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
      return { ok: true };
    }
    for (const m of await memberIds(chatId)) if (await isBlocked(m, userId)) return failure("invite.blocked");
    const checked = await keysFrom(actor, keyEnvelope);
    if (!checked.ok) return checked;
    await admit(chatId, userId, checked.keys, actor);
    return { ok: true };
  });
}

// A member who holds an encrypted group's key sends it to a member who has none yet (lib/e2e/group.ts). The first copy a person
// gets is the one they keep. The member's chat is sent again, so their browser can open the group's name.
export async function grantGroupKey(actor: string, chatId: string, userId: string, keyEnvelope: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await chatRow(chatId);
    if (!row || !isSealedGroup(row)) return failure("e2e.badKeys");
    if (!(await isMember(chatId, actor)) || !(await isMember(chatId, userId))) return failure("chats.notMember");
    const checked = await keysFrom(actor, keyEnvelope);
    if (!checked.ok) return checked;
    if (!checked.keys) return failure("e2e.badKeys");
    const [key, from] = keyColumns(checked.keys, userId, actor);
    if (key === null) return failure("e2e.noDevices");
    const member = await one<{ key_envelope: string | null }>("SELECT key_envelope FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
    if (member && member.key_envelope === null) {
      await run("UPDATE chat_members SET key_envelope = ?, key_from = ? WHERE chat_id = ? AND user_id = ?", [key, from, chatId, userId]);
      await send(userId, await chatOps(userId, chatId));
    }
    return { ok: true };
  });
}

async function historyFor(chatId: string, excludeUser: string): Promise<Message[]> {
  for (const m of await memberIds(chatId)) {
    if (m === excludeUser) continue;
    const doc = await readDoc(m);
    // Encrypted messages are only readable by the people they were sent to, so a new member isn't given them.
    if (doc?.messages[chatId]) return doc.messages[chatId].filter((x) => !x.cipher).slice(-50);
  }
  return [];
}

// `quiet`: left without a line in the chat for everyone; only the group's admins are told.
export async function leaveChat(actor: string, chatId: string, quiet = false): Promise<Result> {
  const row = await chatRow(chatId);
  if (!row) return failure("chats.gone");
  if (row.kind === "direct") return failure("groups.leaveDirect");
  if (!(await isMember(chatId, actor))) return { ok: true };
  await run("DELETE FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, actor]);
  if (row.kind === "group") await scopeMembersChanged("group", chatId, [], [actor]);
  const remaining = await memberIds(chatId);
  // The last admin leaving hands the group to whoever has been in it longest, as WhatsApp does.
  // Someone still on the group's safety card (who hasn't said yes to it) isn't handed it while anyone else could be.
  const settled = row.kind === "group" ? await one<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ? AND screen IS NULL ORDER BY joined_at, seq LIMIT 1", [chatId]) : undefined;
  const heir = row.kind === "group" && remaining.length > 0 && (await adminsOf(chatId)).length === 0 ? (settled?.user_id ?? remaining[0]) : null;
  if (heir) await run("UPDATE chat_members SET role = 'admin' WHERE chat_id = ? AND user_id = ?", [chatId, heir]);
  const sys = systemMessage(chatId, actor, { key: "left", vars: { who: await nameOf(actor) } });
  const crowned = heir ? systemMessage(chatId, heir, { key: "nowAdmin" }) : null;
  // Leaving can end being someone's contact, so both sides get their view of each other again.
  await send(actor, [{ type: "exit", chatId, userId: actor, message: withLine(sys, { key: "leftYou" }) }, ...(await usersOp(actor, remaining))]);
  const told = quiet ? new Set(await adminsOf(chatId)) : null;
  await eachAtOnce(remaining, FAN_OUT, async (m) => {
    const ops: Op[] = [...(await usersOp(m, [actor])), { type: "memberDelta", chatId, add: [], remove: [actor], message: told && !told.has(m) ? null : sys }];
    if (heir) ops.push({ type: "admin", chatId, userId: heir, value: true, message: m === heir ? crowned : null });
    await send(m, ops);
  });
  // As with a removal: each side's sealed profile may need a new key now (lib/server/profile-keys.ts).
  for (const m of [actor, ...remaining]) profileKeysChanged(m);
  await (await familyHooks()).membersChanged(chatId, [], [{ id: actor, how: "left" }]);
  return { ok: true };
}

// ----- Communities -----

interface CommunityRow {
  id: string;
  name: string;
  description: string;
  hue: number;
  announcement_chat_id: string;
  created_by: string;
  created_at: number;
  // A sealed community's name and description (lib/e2e/group.ts). Null for one listed in Discover.
  name_cipher?: string | null;
  description_cipher?: string | null;
}

function communityRow(id: string): Promise<CommunityRow | undefined> {
  return one<CommunityRow>("SELECT * FROM communities WHERE id = ?", [id]);
}

async function communityFor(viewer: string, row: CommunityRow): Promise<Community> {
  const role = await roleOf(row.announcement_chat_id, viewer);
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    hue: row.hue,
    announcementChatId: row.announcement_chat_id,
    joined: role !== null,
    ...(role === "admin" ? { admin: true } : {}),
    ...(row.name_cipher ? { nameCipher: row.name_cipher, descriptionCipher: row.description_cipher ?? "" } : {}),
  };
}

// The most groups one community holds. WhatsApp's hold 100.
export const COMMUNITY_GROUPS_MAX = 250;
const COMMUNITY_NAME_MAX = 60;
const COMMUNITY_DESCRIPTION_MAX = 300;

// Whether this person is an admin of the community: one of its announcements' admins.
async function communityAdmin(row: CommunityRow, actor: string): Promise<boolean> {
  return (await roleOf(row.announcement_chat_id, actor)) === "admin";
}

// The community's name and description, changed by one of its admins. Everyone in it gets the new card, and its announcements
// take the new name (they carry the community's name). A sealed community's come sealed under its key, as when it was made
// (lib/e2e/group.ts sealNewCommunity): the server keeps them without reading them.
export async function editCommunity(
  actor: string,
  communityId: string,
  patch: { name?: unknown; description?: unknown; nameCipher?: unknown; descriptionCipher?: unknown },
): Promise<Result> {
  const row = typeof communityId === "string" ? await communityRow(communityId) : undefined;
  if (!row) return failure("community.gone");
  if (!(await communityAdmin(row, actor))) return failure("community.adminsOnly");
  if (row.name_cipher) {
    const nameCipher = typeof patch?.nameCipher === "string" ? patch.nameCipher : row.name_cipher;
    const descriptionCipher = typeof patch?.descriptionCipher === "string" ? patch.descriptionCipher : (row.description_cipher ?? "");
    if (!sealedTextOk(nameCipher) || (descriptionCipher !== "" && !sealedTextOk(descriptionCipher))) return failure("e2e.badEnvelope");
    if (nameCipher === row.name_cipher && descriptionCipher === (row.description_cipher ?? "")) return { ok: true };
    await tx(async () => {
      await run("UPDATE communities SET name_cipher = ?, description_cipher = ? WHERE id = ?", [nameCipher, descriptionCipher, row.id]);
      await run("UPDATE chats SET name_cipher = ? WHERE id = ?", [nameCipher, row.announcement_chat_id]);
    });
    const sealedNext: CommunityRow = { ...row, name_cipher: nameCipher, description_cipher: descriptionCipher };
    const renamedSealed = nameCipher !== row.name_cipher;
    await eachAtOnce(await memberIds(row.announcement_chat_id), FAN_OUT, async (m) => {
      const ops: Op[] = [{ type: "upsertCommunity", community: await communityFor(m, sealedNext) }];
      if (renamedSealed) ops.push({ type: "groupInfo", chatId: row.announcement_chat_id, patch: { nameCipher }, message: null });
      await send(m, ops);
    });
    return { ok: true };
  }
  const name = typeof patch?.name === "string" ? patch.name.replace(/\s+/g, " ").trim().slice(0, COMMUNITY_NAME_MAX) : row.name;
  const description = typeof patch?.description === "string" ? patch.description.trim().slice(0, COMMUNITY_DESCRIPTION_MAX) : row.description;
  if (!name) return failure("community.nameMissing");
  if (name !== row.name && reservedName(name)) return failure("auth.nameReserved");
  if (name === row.name && description === row.description) return { ok: true };
  await tx(async () => {
    await run("UPDATE communities SET name = ?, description = ? WHERE id = ?", [name, description, row.id]);
    await run("UPDATE chats SET name = ? WHERE id = ?", [name, row.announcement_chat_id]);
  });
  const next: CommunityRow = { ...row, name, description };
  const renamed = name !== row.name;
  await eachAtOnce(await memberIds(row.announcement_chat_id), FAN_OUT, async (m) => {
    const ops: Op[] = [{ type: "upsertCommunity", community: await communityFor(m, next) }];
    if (renamed) ops.push({ type: "groupInfo", chatId: row.announcement_chat_id, patch: { name }, message: null });
    await send(m, ops);
  });
  return { ok: true };
}

// One of the community's admins adds a group they are an admin of, as WhatsApp's community admins do. The group's members see
// a line saying so and the community it is now part of; they join the community themselves, from there.
export async function addGroupToCommunity(actor: string, communityId: string, chatId: string): Promise<Result> {
  const row = typeof communityId === "string" ? await communityRow(communityId) : undefined;
  if (!row) return failure("community.gone");
  if (!(await communityAdmin(row, actor))) return failure("community.adminsOnly");
  return tx(async (): Promise<Result> => {
    const chat = typeof chatId === "string" ? await chatRow(chatId) : undefined;
    if (!chat || chat.kind !== "group") return failure("community.groupGone");
    if ((await roleOf(chat.id, actor)) !== "admin") return failure("community.groupAdminOnly");
    if (chat.community_id === row.id) return { ok: true };
    if (chat.community_id) return failure("community.inAnother");
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM chats WHERE community_id = ? AND kind = 'group'", [row.id]);
    if ((count?.n ?? 0) >= COMMUNITY_GROUPS_MAX) return failure("community.groupsFull", { max: COMMUNITY_GROUPS_MAX });
    await run("UPDATE chats SET community_id = ? WHERE id = ?", [row.id, chat.id]);
    await tellCommunityChange(actor, chat.id, row, true);
    return { ok: true };
  });
}

// One of the community's admins takes a group out of it (as does an admin of the group). The group goes on as it was, on its own.
export async function removeGroupFromCommunity(actor: string, communityId: string, chatId: string): Promise<Result> {
  const row = typeof communityId === "string" ? await communityRow(communityId) : undefined;
  if (!row) return failure("community.gone");
  return tx(async (): Promise<Result> => {
    const chat = typeof chatId === "string" ? await chatRow(chatId) : undefined;
    if (!chat || chat.kind !== "group" || chat.community_id !== row.id) return { ok: true };
    if (!(await communityAdmin(row, actor)) && (await roleOf(chat.id, actor)) !== "admin") return failure("community.adminsOnly");
    await run("UPDATE chats SET community_id = NULL WHERE id = ?", [chat.id]);
    await tellCommunityChange(actor, chat.id, row, false);
    return { ok: true };
  });
}

// The group's members hear that it joined or left the community, with a line in the group.
async function tellCommunityChange(actor: string, chatId: string, row: CommunityRow, added: boolean) {
  const who = await nameOf(actor);
  const name = row.name;
  // A private community's name is sealed, and the server can't put it in the line, so the line says it's a private one.
  if (row.name_cipher) {
    const sealedLine = (you: boolean): Line =>
      added ? (you ? { key: "communityAddedPrivateYou", vars: {} } : { key: "communityAddedPrivate", vars: { who } }) : you ? { key: "communityRemovedPrivateYou", vars: {} } : { key: "communityRemovedPrivate", vars: { who } };
    return tellCommunityLines(actor, chatId, row, added, sealedLine);
  }
  const line = (you: boolean): Line =>
    added ? (you ? { key: "communityAddedYou", vars: { name } } : { key: "communityAdded", vars: { who, name } }) : you ? { key: "communityRemovedYou", vars: { name } } : { key: "communityRemoved", vars: { who, name } };
  return tellCommunityLines(actor, chatId, row, added, line);
}

async function tellCommunityLines(actor: string, chatId: string, row: CommunityRow, added: boolean, line: (you: boolean) => Line) {
  const base = systemMessage(chatId, actor, line(false));
  await eachAtOnce(await memberIds(chatId), FAN_OUT, async (m) => {
    const ops: Op[] = [{ type: "chatCommunity", chatId, communityId: added ? row.id : null, message: lineFor(base, actor, m, line) }];
    // The community's card, so the group can name it, for members who aren't in it yet.
    if (added && !(await isMember(row.announcement_chat_id, m))) ops.unshift({ type: "upsertCommunity", community: await communityFor(m, row) });
    await send(m, ops);
  });
}

// The groups a community admin can add: groups they are an admin of that aren't in a community yet. Encrypted groups' names
// aren't known here, so the browser shows those from its own copy.
export async function addableGroups(actor: string, communityId: string): Promise<string[]> {
  const row = typeof communityId === "string" ? await communityRow(communityId) : undefined;
  if (!row || !(await communityAdmin(row, actor))) return [];
  const rows = await all<{ id: string }>(
    "SELECT c.id FROM chats c JOIN chat_members m ON m.chat_id = c.id WHERE m.user_id = ? AND m.role = 'admin' AND c.kind = 'group' AND c.community_id IS NULL ORDER BY c.created_at DESC LIMIT 500",
    [actor],
  );
  return rows.map((r) => r.id);
}

// What a community's page needs from the server, in a few queries however big it is: how many are in it, and its groups with
// how many are in each and whether this person is.
export async function communityInfo(viewer: string, communityId: string): Promise<{ ok: true; members: number; groups: CommunityGroup[] } | Failure> {
  const row = typeof communityId === "string" ? await communityRow(communityId) : undefined;
  if (!row) return failure("community.gone");
  const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM chat_members WHERE chat_id = ?", [row.announcement_chat_id]);
  return { ok: true, members: count?.n ?? 0, groups: await communityGroups(viewer, communityId) };
}

// A new community's announcement channel id, as the browser made it (lib/e2e/group.ts newAnnouncementId).
const ANNOUNCEMENT_ID = /^ann_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// A community is made private and sealed (`sealed`: its name and description sealed under its key, the key sealed to the maker's
// other devices, and the id of its announcement channel, which the browser keeps the key under), or listed in Discover with a
// plain name, so anyone can find it.
export async function createCommunity(
  actor: string,
  input: { name: string; description: string; hue: number; sealed?: { nameCipher: string; descriptionCipher: string; keyEnvelope: string; announcementId: string } },
): Promise<Result & { communityId?: string; announcementChatId?: string }> {
  const sealed = input.sealed;
  if (sealed && (!sealedTextOk(sealed.nameCipher) || (sealed.descriptionCipher !== "" && !sealedTextOk(sealed.descriptionCipher)) || !ANNOUNCEMENT_ID.test(sealed.announcementId))) {
    return failure("e2e.badEnvelope");
  }
  const name = sealed ? "" : input.name.trim().slice(0, 60);
  if (!sealed && !name) return failure("community.nameMissing");
  if (!sealed && reservedName(name)) return failure("auth.nameReserved");
  const checked = sealed ? await keysFrom(actor, sealed.keyEnvelope, true) : ({ ok: true, keys: null } as const);
  if (!checked.ok) return checked;
  return tx(async (): Promise<Result & { communityId?: string; announcementChatId?: string }> => {
    const id = `cm_${randomUUID()}`;
    const annId = sealed ? sealed.announcementId : `ann_${randomUUID()}`;
    if (sealed && (await chatRow(annId))) return failure("e2e.badEnvelope");
    const now = Date.now();
    await run("INSERT INTO communities (id, name, description, hue, announcement_chat_id, created_by, created_at, name_cipher, description_cipher) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [
      id,
      name,
      sealed ? "" : input.description.trim().slice(0, 300),
      input.hue,
      annId,
      actor,
      now,
      sealed ? sealed.nameCipher : null,
      sealed ? sealed.descriptionCipher : null,
    ]);
    // The announcements channel carries the community's name; screens label it "Announcements" in each
    // reader's language (thread.channelSubtitle, groups.community.announcements). A sealed community's channel carries the same
    // sealed name, under the same key, which is the channel's group key.
    await run("INSERT INTO chats (id, kind, name, description, hue, community_id, created_by, created_at, name_cipher, description_cipher) VALUES (?, 'announcement', ?, ?, ?, ?, ?, ?, ?, ?)", [
      annId,
      name,
      "",
      input.hue,
      id,
      actor,
      now,
      sealed ? sealed.nameCipher : null,
      sealed ? "" : null,
    ]);
    const [key, from] = keyColumns(checked.keys, actor, actor);
    await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at, key_envelope, key_from) VALUES (?, ?, 'admin', ?, ?, ?)", [annId, actor, now, key, from]);
    // The channel first, so its key is at hand when the community's sealed name is opened.
    await send(actor, [...(await chatOps(actor, annId)), { type: "upsertCommunity", community: await communityFor(actor, (await communityRow(id))!) }]);
    return { ok: true as const, communityId: id, announcementChatId: annId };
  });
}

export async function setCommunityMembership(actor: string, communityId: string, value: boolean): Promise<Result> {
  const row = await communityRow(communityId);
  // A community whose announcements are gone can't be joined: there is nothing to belong to.
  if (!row || (value && !(await one("SELECT id FROM chats WHERE id = ?", [row.announcement_chat_id])))) return failure("community.gone");
  // A sealed community is private: nobody outside it can read its name, so people come in by being added (from its announcement
  // channel's info, as a group's members are), not by joining it themselves.
  if (value && row.name_cipher && !(await isMember(row.announcement_chat_id, actor))) return failure("community.private");
  return tx(async (): Promise<Result> => {
    const ann = row.announcement_chat_id;
    // Only the announcements' admins keep the full list of who is in them (chatOps), so only their copies change when someone
    // joins or leaves. The members' copies stay as they are, which keeps a join to a community of thousands one write for the
    // joiner and one for each admin, not one for every member.
    if (value) {
      if (!(await isMember(ann, actor))) await run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)", [ann, actor, Date.now()]);
      await send(actor, [...(await chatOps(actor, ann, await historyFor(ann, actor))), { type: "upsertCommunity", community: await communityFor(actor, row) }]);
      // Only the community's admins see who is in its announcements: the others get the channel, not its member list.
      await eachAtOnce((await adminsOf(ann)).filter((m) => m !== actor), FAN_OUT, async (m) => {
        await send(m, [...(await usersOp(m, [actor])), { type: "memberDelta", chatId: ann, add: [actor], remove: [], message: null }]);
      });
      return { ok: true };
    }
    // Leaving a community leaves its announcements and any groups inside it.
    const groups = await all<{ id: string }>("SELECT c.id FROM chats c JOIN chat_members m ON m.chat_id = c.id WHERE c.community_id = ? AND c.kind = 'group' AND m.user_id = ?", [communityId, actor]);
    for (const g of groups) await leaveChat(actor, g.id);
    await run("DELETE FROM chat_members WHERE chat_id = ? AND user_id = ?", [ann, actor]);
    await eachAtOnce(await adminsOf(ann), FAN_OUT, async (m) => {
      await send(m, [{ type: "memberDelta", chatId: ann, add: [], remove: [actor], message: null }]);
    });
    await send(actor, [{ type: "remove", chatId: ann }, { type: "removeCommunity", id: communityId }]);
    return { ok: true };
  });
}

// The Discover list: communities that still have their announcements (one without them has nothing to join), the biggest
// first, then the newest. One query for the counts, however many there are.
export async function listCommunities(viewer: string): Promise<(Community & { members: number })[]> {
  // A sealed community isn't listed: its name is known only to its members. Recommended first: the communities that the
  // people who share a community with the viewer are in, the most of them first; then the biggest. Only counts are read.
  const rows = await all<CommunityRow & { members: number; role: string | null; fans: number }>(
    `WITH mine AS (SELECT m.chat_id FROM chat_members m WHERE m.user_id = ? AND m.chat_id IN (SELECT announcement_chat_id FROM communities)),
          peers AS (SELECT DISTINCT m.user_id FROM chat_members m WHERE m.chat_id IN (SELECT chat_id FROM mine) AND m.user_id <> ?)
     SELECT c.*, (SELECT COUNT(*) FROM chat_members m WHERE m.chat_id = c.announcement_chat_id) AS members,
            (SELECT m.role FROM chat_members m WHERE m.chat_id = c.announcement_chat_id AND m.user_id = ?) AS role,
            (SELECT COUNT(*) FROM chat_members m WHERE m.chat_id = c.announcement_chat_id AND m.user_id IN (SELECT user_id FROM peers)) AS fans
       FROM communities c WHERE c.name_cipher IS NULL AND EXISTS (SELECT 1 FROM chats a WHERE a.id = c.announcement_chat_id)
       ORDER BY fans DESC, members DESC, c.created_at DESC LIMIT 500`,
    [viewer, viewer, viewer],
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    hue: row.hue,
    announcementChatId: row.announcement_chat_id,
    joined: row.role !== null,
    ...(row.role === "admin" ? { admin: true } : {}),
    members: row.members,
  }));
}

export interface CommunityGroup {
  id: string;
  name: string;
  members: number;
  joined: boolean;
  hue: number;
  encrypted: boolean;
}

export async function communityGroups(viewer: string, communityId: string): Promise<CommunityGroup[]> {
  // COLLATE "C" keeps SQLite's byte order for names. An encrypted group's name is not known here: it has no name in this list,
  // and those groups come after the others, in the order they were made. The counts come with the rows, in one query.
  const rows = await all<{ id: string; name: string; hue: number; name_cipher: string | null; members: number; joined: number }>(
    `SELECT c.id, c.name, c.hue, c.name_cipher,
            (SELECT COUNT(*) FROM chat_members m WHERE m.chat_id = c.id) AS members,
            (SELECT COUNT(*) FROM chat_members m WHERE m.chat_id = c.id AND m.user_id = ?) AS joined
       FROM chats c WHERE c.community_id = ? AND c.kind = 'group' ORDER BY (c.name_cipher IS NOT NULL), c.name COLLATE "C", c.created_at`,
    [viewer, communityId],
  );
  return rows.map((r) => {
    const encrypted = r.name_cipher !== null;
    return { id: r.id, name: encrypted ? "" : r.name, hue: r.hue, encrypted, members: r.members, joined: r.joined > 0 };
  });
}

// ----- Typing and presence -----

// Who is typing or recording a voice message, per chat. Kept in memory: each entry ends itself when the browser
// stops refreshing it (it refreshes every few seconds while it lasts), so a closed tab or a dropped connection
// never leaves "typing…" or "recording audio…" showing on the other side.
const TYPING_TTL = 6000;
type TypingEntry = { kind: TypingKind; timer: ReturnType<typeof setTimeout> };
const typingGlobals = globalThis as typeof globalThis & { __parleyTyping?: Map<string, TypingEntry> };
const typingState: Map<string, TypingEntry> = (typingGlobals.__parleyTyping ??= new Map());

async function emitTyping(actor: string, chatId: string, on: boolean, kind: TypingKind) {
  const hidden = on ? (await docPrivacy(actor)).hidden : undefined;
  for (const m of await reachable(chatId)) {
    if (m !== actor && !hidden?.has(m)) emit(m, { type: "typing", chatId, userId: actor, on, kind } satisfies ServerEvent);
  }
}

// `kind` is what the person is doing now, or null once they've stopped (sent, cleared the box, ended or
// cancelled a recording). Switching from typing to recording tells the others straight away.
// The newest hint taken from each person in each chat, by the number its tab gave it (`seq`, rising), so one that arrives
// after a newer one is dropped: a "stopped" sent just before typing again can reach the server second, and would otherwise
// take the dots away while they type. Kept a minute.
const typingSeqs = ((globalThis as typeof globalThis & { __parleyTypingSeqs?: Map<string, { seq: number; at: number }> }).__parleyTypingSeqs ??= new Map());

function staleTyping(key: string, seq: number | undefined): boolean {
  if (seq === undefined) return false;
  const now = Date.now();
  const last = typingSeqs.get(key);
  if (last && now - last.at < 60_000 && seq <= last.seq) return true;
  typingSeqs.set(key, { seq, at: now });
  if (typingSeqs.size > 20_000) for (const [k, v] of typingSeqs) if (now - v.at > 60_000) typingSeqs.delete(k);
  return false;
}

export async function setTyping(actor: string, chatId: string, kind: TypingKind | null, seq?: number): Promise<Result> {
  if (!(await isMember(chatId, actor))) return failure("chats.notMember");
  if (await blockedInChat(chatId, actor)) return { ok: true };
  // Nothing of you shows in a message request or a group on its safety card until you accept or stay, typing included.
  if (kind !== null && (await screenKindOf(chatId, actor))) return { ok: true };
  // Read before the in-memory state is touched, so nothing waits between the check and the change.
  const enabled = kind === null ? true : ((await settingsOf(actor))?.typingIndicator ?? true);
  const key = `${chatId}:${actor}`;
  // Checked here, after the reads above and with nothing awaited before the change below, so two hints can't pass each other.
  if (staleTyping(key, seq)) return { ok: true };
  const current = typingState.get(key);
  if (current) clearTimeout(current.timer);
  if (kind === null) {
    typingState.delete(key);
    if (current) await emitTyping(actor, chatId, false, current.kind);
    return { ok: true };
  }
  if (!enabled) {
    typingState.delete(key);
    return { ok: true };
  }
  const timer = setTimeout(() => {
    if (typingState.get(key)?.timer !== timer) return;
    typingState.delete(key);
    void emitTyping(actor, chatId, false, kind);
  }, TYPING_TTL);
  typingState.set(key, { kind, timer });
  await emitTyping(actor, chatId, true, kind);
  return { ok: true };
}

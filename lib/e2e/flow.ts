// Where encryption meets the operations: what the browser encrypts before it sends an operation, and what it opens
// when one arrives. The rest of the app keeps working with plain text; only the wire format changes.
import { reservedName } from "../reserved-names";
import type { Op } from "../ops";
import type { Chat, Community, LinkPreview, Message, Meta, ScheduledCall, Settings, State, Status, StatusMeta, User } from "../types";
import { eventDetails, withDetails } from "../event-details";
import { firstLink } from "../message-meta";
import { trustedPictures } from "../picture-trust";
import { linkPreviewFor } from "@/app/actions";
import { ENVELOPE_VERSION, encryptsKind, clearMeta, isGroupCipher, type Payload, type PayloadMedia } from "./envelope";
import { openGroupMessage, sealForGroup } from "./sender-keys";
import { openOwnVote, openPollVote } from "./status-poll";
import { grantKeylessStatus } from "./status-grant";
import { mediaKey, mediaRecordOf, payloadMediaOf, rememberMediaKey } from "./media";
import { newKey, openWith, sealWith } from "./secret";
import { newReactionKey, openReaction, reactionKeyOf, sealReaction, withReactions } from "./reactions";
import { E2EError, forgetPlain, keepDraft, keptDraft, openDraft, openEnvelope, plainFor, rememberPlain, sealDraft, sealFor, sealForAudience, sealForDirect, thisDeviceId, whenKept } from "./client";
import { noteOpened } from "./opened";
import { OwnSealError, openBroadcast, openBroadcasts, openFolders, openLabels, openSettings, sealBroadcast, sealFolders, sealLabels, sealQuickReplies, sealContacts } from "./own";
import { cleanCards } from "../contact-cards";
import { groupKeyOf, isEncryptedGroup, keptGroupKey, openChatText, openCommunity, openGroupBanner, openGroupInfo, openGroupPhoto, sealGroupBanner, sealGroupPhoto, type GroupInfoPatch } from "./group";
import { openMyAbout, openMyPhoto, openUser, openUserMap, openUsers, sealMyAbout, sealMyPhoto } from "./profile";
import type { Lang } from "../i18n/languages";
import { ctime } from "../client-timing";

const MEDIA = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// Meta that the server writes itself, so it isn't part of what the sender encrypts. A poll's votes are recorded by the server
// (lib/ops.ts), each voter's sealed selection in its own copy, and so are the answers to
// an event (sealed, or plain on an event from before events were sealed). A reply's status
// quote is not one of these: the browser builds it and it travels sealed in the reply.
export const SERVER_META = ["copies", "preview", "openedBy", "askedBy", "resent", "live", "notice", "votes", "rsvps", "answers", "reacts", "voteAt"] as const;

// The most a status update's words may run to, as it is typed.
const STATUS_TEXT_MAX = 700;
// The most a scheduled call's note may run to.
const CALL_NOTE_MAX = 120;

// Where this browser keeps a scheduled call's note, opened: one place for each sealing of it, so a note changed when the call
// is moved is opened afresh, and one opened before is never opened twice (an Olm message is used up as it is read).
function noteIdOf(callId: string, cipher: string): string {
  return `callnote:${callId}:${cipher.slice(-24)}`;
}

// A scheduled call as this browser shows it: a sealed note opened, or "" when this browser can't read it.
export async function openCallNote(call: ScheduledCall): Promise<ScheduledCall> {
  if (!call.noteCipher) return call;
  const payload = await openEnvelope(noteIdOf(call.id, call.noteCipher), call.noteFrom ?? call.userId, call.noteCipher).catch(() => null);
  return { ...call, note: payload ? payload.body.slice(0, CALL_NOTE_MAX) : "" };
}

function payloadMeta(meta: Meta): Record<string, unknown> {
  const out: Record<string, unknown> = { ...meta };
  for (const key of SERVER_META) delete out[key];
  return out;
}

// The keys of the files some /media/ paths point to, so the people they are sent to can open them.
async function mediaKeysOf(srcs: unknown[], once: boolean): Promise<NonNullable<Payload["media"]>> {
  const ids = new Set<string>();
  for (const src of srcs) {
    const id = typeof src === "string" ? MEDIA.exec(src)?.[1] : undefined;
    if (id) ids.add(id);
  }
  const out: NonNullable<Payload["media"]> = {};
  for (const id of ids) {
    const key = await mediaKey(id);
    if (key) out[id] = payloadMediaOf(key, once);
  }
  return out;
}

// The keys of the files a message points to, so the people it is sent to can open them.
function mediaKeysFor(meta: Meta): Promise<Payload["media"]> {
  const srcs = [meta.src, meta.poster, meta.motionClip, ...((meta.items as { src?: string }[] | undefined) ?? []).map((i) => i.src), ...(meta.clips ?? []).map((c) => c.src)];
  return mediaKeysOf(srcs, !!meta.viewOnce);
}

// The card for the first link in a text message, so the people it is sent to see it too. The server fetches the page for
// the link alone. A card that takes longer than a few seconds is left out, so the message isn't held up by it.
// The card is asked for as soon as a link is typed or pasted (warmLinkCard), so it is usually ready by the time Send is pressed.
const PREVIEW_WAIT_MS = 5000;
const cards = new Map<string, { at: number; card: Promise<LinkPreview | null> }>();

function cardFor(url: string): Promise<LinkPreview | null> {
  const kept = cards.get(url);
  if (kept && Date.now() - kept.at < 10 * 60_000) return kept.card;
  const card = linkPreviewFor(url).catch(() => null);
  cards.set(url, { at: Date.now(), card });
  // A link that had no card can be asked again next time.
  void card.then((c) => {
    if (!c) cards.delete(url);
  });
  if (cards.size > 50) cards.delete(cards.keys().next().value as string);
  return card;
}

// An invite link carries its key after # (lib/e2e/group.ts), and so does a plan's (lib/plans.ts). The server must not be sent
// such an address, so no card is made for it (a plan's card is drawn here, from the plan itself: plan-card.tsx).
const cardLink = (body: string) => {
  const url = firstLink(body);
  return url && !/\/(?:join|plan)\/[^#\s]+#/.test(url) ? url : null;
};

// Starts on the card for the first link in words being written, so the message doesn't wait for it when it's sent.
export function warmLinkCard(body: string): void {
  const url = cardLink(body);
  if (url) void cardFor(url);
}

async function previewCard(kind: string, body: string): Promise<LinkPreview | null> {
  if (kind !== "text") return null;
  const url = cardLink(body);
  if (!url) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), PREVIEW_WAIT_MS);
  });
  try {
    return await Promise.race([cardFor(url), late]);
  } finally {
    clearTimeout(timer);
  }
}

// The card for the first link in a status update's words, fetched the same way as a message's (and given up on after a few
// seconds), for the composer to show and the update to carry.
export function statusLinkCard(body: string): Promise<LinkPreview | null> {
  return previewCard("text", body);
}

async function payloadFor(body: string, meta: Meta, preview: LinkPreview | null = null): Promise<Payload> {
  const kept = payloadMeta(meta);
  if (preview) kept.preview = preview;
  return { v: 1, body, meta: kept, media: await mediaKeysFor(meta) };
}

// What the server reads of a message's meta: its clear parts (clearMeta), and a live share's timing, which the server starts and
// ends the share by. The share's position and key are not in it.
function wireMetaOf(meta: Meta): Partial<Meta> {
  const clear = clearMeta(meta);
  return meta.live ? { ...clear, live: meta.live } : clear;
}

interface SealFailure {
  ok: false;
  code: string;
}

// What a sealed operation kept on this device, to be taken back if the server refuses it (undoSealed). The text is kept
// before the send, because the server's echo of an accepted message can reach this tab before the send has returned.
const undoIfRefused = new WeakMap<Op, () => Promise<void>>();
function sealedWith(wire: Op, undo: () => Promise<void>): Op {
  undoIfRefused.set(wire, undo);
  return wire;
}

// Takes back what a sealed operation kept here, once the server has refused it: a refused message leaves no text behind,
// and a refused edit keeps the text the message had.
export async function undoSealed(wire: Op): Promise<void> {
  const undo = undoIfRefused.get(wire);
  undoIfRefused.delete(wire);
  if (undo) await undo();
}

// How sealOp seals. `refresh`: the server refused the last try because the group's session had to reach more devices or be
// replaced, so it asks again first (lib/e2e/sender-keys.ts). `pairwise`: seal for each device even in a group (a scheduled
// message, which goes later, when the group's session may have changed).
export interface SealOptions {
  refresh?: boolean;
  pairwise?: boolean;
}

// The server refuses a group message with one of these when its session must reach more devices or be replaced. The browser
// seals it again with `refresh` and sends it again.
export const RESEAL_CODES: ReadonlySet<string> = new Set(["e2e.groupDevices", "e2e.groupRotate", "e2e.directDevices"]);
// A group listing someone this device doesn't show: the chats are read again before it is sealed once more (provider.tsx).
export const HIDDEN_MEMBER = "e2e.groupHidden";

// Whether a chat's messages are sealed once with this device's group session, rather than for each device.
// The group's members as this device shows them, when that is the whole group (sealForGroup gives its key to no one else).
// A community's announcements show someone who isn't one of its admins only the admins and themselves: there, undefined.
function shownMembers(chat: Chat): readonly string[] | undefined {
  return chat.memberCount !== undefined && chat.memberCount > chat.memberIds.length ? undefined : chat.memberIds;
}

function sealsOnce(chat: Chat, state: State, options: SealOptions): boolean {
  return state.senderKeys === true && !options.pairwise && chat.kind !== "direct";
}

// Turns an operation the browser made into the one the server should get. Messages and edits of text are encrypted;
// anything else goes as it is. Returns a failure when a message can't be encrypted, such as when nobody it is for
// has a device yet.
export async function sealOp(op: Op, state: State, options: SealOptions = {}): Promise<Op | SealFailure> {
  try {
    if (op.type === "insert" && encryptsKind(op.message.kind, op.message.meta)) {
      const chat = state.chats.find((c) => c.id === op.message.chatId);
      if (!chat) return op;
      // A poll's votes are sealed with its key, which the poll is made with (lib/e2e/poll.ts). A poll without one would have
      // votes this browser can't read back, so it isn't sent.
      if ((op.message.kind === "poll" || op.message.kind === "event") && typeof op.message.meta.key !== "string") return { ok: false, code: "e2e.badEnvelope" };
      const id = op.message.id;
      // Every encrypted message carries its reaction key inside it (lib/e2e/reactions.ts). One sent from a screen has it already
      // (the provider adds it as the message is made); any other gets one here.
      const meta = typeof op.message.meta.rk === "string" ? op.message.meta : { ...op.message.meta, rk: newReactionKey() };
      const payload = await payloadFor(op.message.body, meta, await previewCard(op.message.kind, op.message.body));
      ctime("seal.payload");
      // Hold messages on a new safety number (Settings → Account → Security): a message to a verified contact whose number has
      // changed since waits until it is checked again or sent anyway (lib/e2e/key-notices.ts).
      const guard = chat.kind === "direct" && state.settings.verifiedHold === true ? chat.memberIds.find((m) => m !== state.me.id) : undefined;
      const cipher = sealsOnce(chat, state, options)
        ? await sealForGroup(chat.id, id, payload, options.refresh, shownMembers(chat))
        : chat.kind === "direct"
          ? await sealForDirect(payload, chat.memberIds, chatAloneFor(chat, state), options.refresh, guard)
          : await sealFor(payload, chat.memberIds, chatAloneFor(chat, state));
      ctime("seal.cipher");
      await rememberPlain(id, payload);
      // Sending carries the chat's draft away with the message: the words kept here for that draft are let go too, so an older
      // copy of the draft read back after a reload (one sent before the server cleared it) doesn't bring it back.
      const draftBefore = await keptDraft(op.message.chatId);
      await keepDraft(op.message.chatId, undefined);
      return sealedWith({ ...op, message: { ...op.message, body: "", meta: wireMetaOf(op.message.meta), cipher } }, async () => {
        await forgetPlain(id);
        await keepDraft(op.message.chatId, draftBefore);
      });
    }
    if (op.type === "liveLocation" && "lat" in op) {
      // A position of an encrypted live share is sealed with the share's key, which the message carries. A share started in the
      // clear (before encryption) keeps sending its position as it did.
      const message = findMessage(state, op.messageId);
      const key = message?.meta.key;
      if (typeof key === "string") return { type: "liveLocation", messageId: op.messageId, at: op.at, cipher: await sealWith(key, { lat: op.lat, lng: op.lng }) };
      if (message?.cipher !== undefined) return { ok: false, code: "e2e.badEnvelope" };
      return op;
    }
    if (op.type === "broadcastMessage" && encryptsKind(op.message.kind, op.message.meta)) {
      const list = state.broadcasts.find((b) => b.id === op.listId);
      if (!list) return op;
      const meta = typeof op.message.meta.rk === "string" ? op.message.meta : { ...op.message.meta, rk: newReactionKey() };
      const payload = await payloadFor(op.message.body, meta, await previewCard(op.message.kind, op.message.body));
      const people = [state.me.id, ...list.recipients];
      const cipher = await sealFor(payload, people);
      const id = op.message.id;
      await rememberPlain(id, payload);
      // Each recipient's copy gets an id the sender knows, so its own browser can read the copy back.
      const copyIds: Record<string, string> = {};
      for (const recipient of list.recipients) {
        copyIds[recipient] = crypto.randomUUID();
        await rememberPlain(copyIds[recipient], payload);
      }
      const forgetAll = async () => {
        await forgetPlain(id);
        for (const copy of Object.values(copyIds)) await forgetPlain(copy);
      };
      return sealedWith({ ...op, copyIds, message: { ...op.message, body: "", meta: clearMeta(op.message.meta), cipher } }, forgetAll);
    }
    if (op.type === "react") {
      // A reaction to an encrypted message goes only sealed with the message's reaction key; the emoji never leaves in the clear.
      // A message from before messages carried that key keeps taking reactions as it did.
      const message = findMessage(state, op.messageId);
      const key = await reactionKeyOf(message);
      if (!key || !op.set) return op;
      return { type: "react", messageId: op.messageId, userId: op.userId, emoji: "", set: true, cipher: await sealReaction(key, op.emoji) };
    }
    if (op.type === "edit") {
      const message = findMessage(state, op.messageId);
      if (!message || !encryptsKind(message.kind, message.meta)) return op;
      const chat = state.chats.find((c) => c.id === message.chatId);
      if (!chat) return op;
      // The edit carries the message's reaction key on, so its reactions still open once the edit has replaced its contents.
      const rk = await reactionKeyOf(message);
      // A poll's question is changed in what it carries too, for an app that reads it from there.
      const meta = op.event && message.kind === "event" ? withDetails(message.meta, op.event) : message.kind === "poll" && op.body ? { ...message.meta, question: op.body } : message.meta;
      const payload = await payloadFor(op.body, rk ? { ...meta, rk } : meta);
      const cipher = sealsOnce(chat, state, options)
        ? await sealForGroup(chat.id, op.messageId, payload, options.refresh, shownMembers(chat))
        : await sealFor(payload, chat.memberIds, chatAloneFor(chat, state));
      const before = await plainFor(op.messageId);
      await rememberPlain(op.messageId, payload);
      return sealedWith({ type: "edit", messageId: op.messageId, body: "", cipher }, () => (before ? rememberPlain(op.messageId, before) : forgetPlain(op.messageId)));
    }
    if (op.type === "addStatus" && op.status.cipher === undefined) return await sealStatus(op.status, state.me.id);
    // A vote on a status poll goes as its two sealed copies only (lib/e2e/status-poll.ts): the pick shown on this screen stays here.
    if (op.type === "statusVote") {
      if (!op.cipher || !op.self) return { ok: false, code: "e2e.badEnvelope" };
      return { type: "statusVote", statusId: op.statusId, userId: op.userId, at: op.at, cipher: op.cipher, self: op.self };
    }
    if (op.type === "groupInfo" && (op.patch.name !== undefined || op.patch.description !== undefined)) {
      // An encrypted group's name and description are sealed with the group's key (lib/e2e/group.ts). A legacy group keeps its plain text.
      const chat = state.chats.find((c) => c.id === op.chatId);
      // A name kept for Parley is turned away here, as the server can't read a sealed one (lib/reserved-names.ts).
      if (op.patch.name !== undefined && op.patch.name !== chat?.name && reservedName(op.patch.name)) return { ok: false, code: "auth.nameReserved" };
      if (!chat || !isEncryptedGroup(chat)) return op;
      const key = await groupKeyOf(chat);
      if (!key) return { ok: false, code: "e2e.badKeys" };
      const { name, description, ...rest } = op.patch;
      const patch: GroupInfoPatch = { ...rest };
      if (name !== undefined) patch.nameCipher = await sealWith(key, name);
      if (description !== undefined) patch.descriptionCipher = description ? await sealWith(key, description) : "";
      return { ...op, patch };
    }
    if (op.type === "schedule" || op.type === "reschedule") {
      // A scheduled call's note is sealed to the two people's devices, as a message to them is; the server keeps each person's
      // envelope and "" for the note. No note goes as none.
      const note = op.call.note.trim().slice(0, CALL_NOTE_MAX);
      const call = { ...op.call, note: "", noteCipher: undefined, noteFrom: undefined };
      if (!note) return { ...op, call };
      const payload: Payload = { v: ENVELOPE_VERSION, body: note, meta: {} };
      const noteCipher = await sealFor(payload, [op.call.userId, state.me.id]);
      await rememberPlain(noteIdOf(op.call.id, noteCipher), payload);
      return { ...op, call: { ...call, noteCipher, noteFrom: state.me.id } };
    }
    if (op.type === "chatPhoto") {
      // An encrypted group's photo goes as an encrypted file and its reference sealed under the group's key (lib/e2e/group.ts).
      // A legacy group's photo stays plain.
      const chat = state.chats.find((c) => c.id === op.chatId);
      if (!chat || !isEncryptedGroup(chat)) return op;
      if (!op.src) return { ...op, cipher: "" };
      const cipher = await sealGroupPhoto(chat, op.src);
      if (!cipher) return { ok: false, code: "e2e.badKeys" };
      return { ...op, cipher };
    }
    // A group's banner is sealed the same way as its photo, under the same key with its own label.
    if (op.type === "chatBanner") {
      const chat = state.chats.find((c) => c.id === op.chatId);
      if (!chat || !isEncryptedGroup(chat)) return op;
      if (!op.src) return { ...op, cipher: "" };
      const cipher = await sealGroupBanner(chat, op.src);
      if (!cipher) return { ok: false, code: "e2e.badKeys" };
      return { ...op, cipher };
    }
    // A sealed profile's about line and photos go sealed under the profile key (lib/e2e/profile.ts); the name stays plain.
    if (op.type === "profile" && state.me.sealed) {
      const aboutCipher = await sealMyAbout(state.me, op.about);
      if (aboutCipher === null) return { ok: false, code: "profile.locked" };
      return { type: "profile", name: op.name, about: "", aboutCipher };
    }
    if ((op.type === "photo" || op.type === "banner") && state.me.sealed) {
      const sealed = await sealMyPhoto(state.me, op.type, op.src);
      if (sealed === null) return { ok: false, code: "profile.locked" };
      return { type: op.type, src: sealed.src, cipher: sealed.cipher };
    }
    // Folder, label and broadcast list names and quick replies go sealed for this person's own devices (lib/e2e/own.ts).
    if (op.type === "folders") return { ...op, folders: await sealFolders(op.folders) };
    if (op.type === "labels") return { ...op, labels: await sealLabels(op.labels) };
    if (op.type === "broadcastList") return { ...op, list: await sealBroadcast(op.list) };
    if (op.type === "settings" && (op.patch.quickReplies !== undefined || op.patch.contactCards !== undefined)) {
      // Quick replies and contact cards leave only sealed for the person's own devices (lib/e2e/own.ts).
      const { quickReplies, contactCards, ...rest } = op.patch;
      const patch: typeof rest = { ...rest };
      if (quickReplies !== undefined) patch.quickRepliesCipher = await sealQuickReplies(quickReplies ?? []);
      if (contactCards !== undefined) patch.contactsCipher = await sealContacts(cleanCards(contactCards ?? {}));
      return { ...op, patch };
    }
    if (op.type === "chat" && op.patch.draft !== undefined) {
      // A draft leaves the browser only as its envelope, sealed to this person's devices. The words stay here.
      const { draft, ...rest } = op.patch;
      const before = await keptDraft(op.chatId);
      let cipher = "";
      if (draft) cipher = await sealDraft(op.chatId, draft, state.me.id);
      else await keepDraft(op.chatId, undefined);
      return sealedWith({ ...op, patch: { ...rest, draftCipher: cipher } }, () => keepDraft(op.chatId, before));
    }
    return op;
  } catch (err) {
    if (err instanceof E2EError) return { ok: false, code: err.code };
    if (err instanceof OwnSealError) return { ok: false, code: "own.locked" };
    // Anything else is a fault in this browser (no Web Crypto at an insecure address, say): said in the console, so it can be told.
    console.warn("[parley] a message couldn't be sealed:", err);
    return { ok: false, code: "e2e.badEnvelope" };
  }
}

// The content of a status update as it is sealed: its words and look, its caption and the picture's or clip's paths, and the
// keys of those files (lib/e2e/media.ts), by media id.
interface StatusContent {
  body: string;
  bg: string;
  meta: StatusMeta;
  media: Record<string, PayloadMedia>;
}

// The part of an update's meta that is its look and words, which goes inside the sealed content. The file paths are not in it:
// they are in the update's body and meta.poster, and go in the clear to the server (see sealStatus). Neither is a poll's private
// key (meta.pollKey), which only the poster's own devices are sent.
function contentMetaOf(meta: StatusMeta | undefined): StatusMeta {
  const { caption, w, h, thumb, font, duration, poster, wave, collage, mentions, reshare, sticker, preview, music, decor, words, ink } = meta ?? {};
  const out: StatusMeta = { caption, w, h, thumb, font, duration, poster };
  if (wave) out.wave = wave;
  if (collage) out.collage = collage;
  if (mentions?.length) out.mentions = mentions;
  if (reshare) out.reshare = reshare;
  if (sticker) out.sticker = sticker;
  if (preview) out.preview = preview;
  if (music) out.music = music;
  if (decor?.length) out.decor = decor;
  if (words) out.words = words;
  if (ink) out.ink = ink;
  return out;
}

// Seals a status update. Its content is one ciphertext under the update's own key, which is made here. That key goes to each person
// who may see the update, in an envelope to their devices (lib/server/statuses.ts keeps each person's copy). The server keeps the
// update's kind, times and file paths, so it can see the files and who may have them. It never reads the words or the key.
// A poll sticker's private key (lib/e2e/status-poll.ts) goes along only in the envelope entries for the poster's own devices.
// A text update's link card (meta.preview) was fetched by the composer for the link alone (statusLinkCard), as a message's is.
async function sealStatus(s: Status, ownerId: string): Promise<Op | SealFailure> {
  if (s.body.length > STATUS_TEXT_MAX) return { ok: false, code: "status.tooLong" };
  const key = newKey();
  const content: StatusContent = {
    body: s.body,
    bg: s.bg,
    meta: contentMetaOf(s.meta),
    media: await mediaKeysOf([s.kind === "text" ? undefined : s.body, s.meta?.poster, s.meta?.music?.src], false),
  };
  const sealed = await sealWith(key, content);
  const payload: Payload = { v: ENVELOPE_VERSION, body: "", meta: { key } };
  const pollKey = s.meta?.sticker?.kind === "poll" ? s.meta.pollKey : undefined;
  const own: Payload | undefined = pollKey ? { v: ENVELOPE_VERSION, body: "", meta: { key, pollKey } } : undefined;
  // A close friends update's key goes only to the devices of the people on that list; a group's or channel's only to the devices
  // of its members or followers (lib/server/status-audience.ts).
  const close = s.audience === "close";
  const scoped = s.audience === "group" || s.audience === "channel" ? s.scope : undefined;
  const circle = close ? "close" : scoped ? `${s.audience}:${scoped}` : "rule";
  const envelope = await sealForAudience(payload, own ? { payload: own, userId: ownerId } : undefined, circle);
  // This browser keeps the key for its own copy, so its own update opens here without its envelope.
  await rememberPlain(s.id, own ?? payload);
  const wire: Status = {
    id: s.id,
    userId: s.userId,
    kind: s.kind,
    body: "",
    bg: "",
    createdAt: s.createdAt,
    viewed: true,
    cipher: sealed,
    envelope,
    ...(close ? { audience: "close" as const } : {}),
    ...(scoped ? { audience: s.audience, scope: scoped } : {}),
    ...statusWireMeta(s),
  };
  return sealedWith({ type: "addStatus", status: wire }, () => forgetPlain(s.id));
}

// What the server is told of a sealed update's files, as /media/ paths and nothing else: the photo, clip or voice, a clip's still
// frame, and the music's file, so it can let each go when the update goes.
function statusWireMeta(s: Status): { meta?: StatusMeta } {
  const meta: StatusMeta = {};
  if (s.kind !== "text") meta.src = s.body;
  if (s.kind !== "text" && s.meta?.poster) meta.poster = s.meta.poster;
  if (typeof s.meta?.music?.src === "string") meta.musicSrc = s.meta.music.src;
  return Object.keys(meta).length ? { meta } : {};
}

// Whether a chat is the sender's own alone (message yourself): nobody else is in it.
function chatAloneFor(chat: Chat, state: State): boolean {
  return chat.memberIds.every((id) => id === state.me.id);
}

export function findMessage(state: State, messageId: string): Message | undefined {
  for (const list of Object.values(state.messages)) {
    const found = list.find((m) => m.id === messageId);
    if (found) return found;
  }
  return undefined;
}

// A message as this browser shows it: its text and details filled in from the envelope, or marked as not readable here.
export async function openMessage(m: Message): Promise<Message> {
  if (!m.cipher) return m.meta ? { ...m, meta: trustedPictures(m.meta) } : m;
  const { cipher, ...rest } = m;
  // A message deleted for everyone shows no text, even where an older copy still holds its envelope.
  if (m.deleted) return rest;
  // A group message sealed once is opened with the sender's group session (lib/e2e/sender-keys.ts); any other with Olm.
  const group = isGroupCipher(cipher);
  const payload = group ? await openGroupMessage(m.id, m.chatId, m.senderId, cipher) : await openEnvelope(m.id, m.senderId, cipher);
  if (!payload) return { ...rest, body: "", meta: { ...rest.meta, undecryptable: true } };
  // Once its text is kept here, the server can let go of this device's entry (lib/e2e/opened.ts).
  if (!group) void whenKept(m.id).then((kept) => kept && noteOpened(m.id, cipher, thisDeviceId));
  const meta: Meta = trustedPictures({ ...(payload.meta as Meta), ...rest.meta, undecryptable: undefined });
  return withReactions({ ...rest, body: payload.body, meta });
}

// A message as openMessage gives it, for one that may have been edited since this browser last read it (a delta sync,
// lib/sync-client.ts): its envelope is opened afresh first, since the text kept here is the one from before the edit. An
// envelope this browser has opened already can't be opened twice, so then the kept text stands (it is the newest one).
export async function openEdited(m: Message): Promise<Message> {
  if (!m.cipher || m.deleted || !m.edited) return openMessage(m);
  const { cipher, ...rest } = m;
  const group = isGroupCipher(cipher);
  const payload = group ? await openGroupMessage(m.id, m.chatId, m.senderId, cipher, true) : await openEnvelope(m.id, m.senderId, cipher, true);
  if (!payload) return openMessage(m);
  if (!group) void whenKept(m.id).then((kept) => kept && noteOpened(m.id, cipher, thisDeviceId));
  return withReactions({ ...rest, body: payload.body, meta: trustedPictures({ ...(payload.meta as Meta), ...rest.meta, undecryptable: undefined }) });
}

// A message this browser couldn't open, opened from text kept here since (earlier messages shared by another device, or
// Ask again), or null when there is none yet.
export async function openFromKept(m: Message): Promise<Message | null> {
  const payload = await plainFor(m.id);
  if (!payload) return null;
  const { undecryptable: _, ...clear } = m.meta;
  void _;
  return withReactions({ ...m, body: payload.body, meta: trustedPictures({ ...(payload.meta as Meta), ...clear }) });
}

// An update as this browser shows it. An encrypted update is opened with the key its envelope carries, and its words, look and
// file keys become this browser's. The file keys go to the store the service worker reads (lib/e2e/media.ts), so its picture or
// clip opens. An update this browser can't open stays, marked undecryptable, until it has a key. An update sent in the clear is
// returned as it is. A poll sticker's votes are opened too: all of them on the poster's copy (with the poll's private key, which
// only the poster's devices have), and on anyone else's, their own pick.
export async function openStatus(s: Status): Promise<Status> {
  const { cipher, envelope, votes, myVote, ...rest } = s;
  if (cipher === undefined) return s.meta ? { ...s, meta: trustedPictures(s.meta) } : s;
  const payload = await openEnvelope(s.id, s.userId, envelope ?? "");
  const key = payload?.meta.key;
  const content = typeof key === "string" ? await openWith<StatusContent>(key, cipher) : null;
  if (!content || typeof content.body !== "string") return { ...rest, body: "", bg: "", meta: { undecryptable: true } };
  for (const [id, m] of Object.entries(content.media ?? {})) {
    try {
      const record = mediaRecordOf(m);
      if (record) await rememberMediaKey(id, record);
    } catch {
      // A file key that doesn't read is left out; the rest of the update still opens.
    }
  }
  const meta = trustedPictures(content.meta ?? {});
  const out: Status = { ...rest, body: content.body, bg: content.bg, meta };
  const sticker = meta.sticker;
  if (sticker?.kind === "poll" && Array.isArray(sticker.options)) {
    const options = sticker.options.length;
    const pollKey = payload?.meta.pollKey;
    if (votes?.length && typeof pollKey === "string") {
      const tally: NonNullable<Status["tally"]> = [];
      for (const v of votes) {
        const choice = await openPollVote(pollKey, s.id, v.id, v.cipher, options);
        if (choice !== null) tally.push({ id: v.id, choice, at: v.at });
      }
      out.tally = tally;
    }
    if (myVote && typeof key === "string") {
      const choice = await openOwnVote(key, myVote, options);
      if (choice !== null) out.myChoice = choice;
    }
  }
  return out;
}

// A vote on a poll sticker, as it arrives: the poster's devices open the choice with the poll's private key, and the voter's
// other devices open their own copy with the update's key. A vote this browser can't open is passed on without a choice, and
// changes nothing.
async function openStatusVote(op: Extract<Op, { type: "statusVote" }>, status: Status | undefined): Promise<Op> {
  const { cipher, self, ...rest } = op;
  const sticker = status?.meta?.sticker;
  if (sticker?.kind !== "poll" || !Array.isArray(sticker.options)) return rest;
  const kept = await plainFor(op.statusId);
  const options = sticker.options.length;
  let choice: number | null = null;
  if (cipher && typeof kept?.meta.pollKey === "string") choice = await openPollVote(kept.meta.pollKey, op.statusId, op.userId, cipher, options);
  else if (self && typeof kept?.meta.key === "string") choice = await openOwnVote(kept.meta.key, self, options);
  return choice === null ? rest : { ...rest, choice };
}

// What opening the operations needs from the screen: a message by its id (who sent it, and in which chat), the chat with an id
// (from this browser's copy), the person whose devices sealed the drafts, and the language a placeholder name is shown in.
export interface OpsContext {
  messageOf: (messageId: string) => Message | undefined;
  chatOf: (chatId: string) => Chat | undefined;
  // A status update by its id, as this browser has it (for a poll sticker's votes).
  statusOf?: (statusId: string) => Status | undefined;
  // This person as this browser has them, for a change of their own sealed profile (lib/e2e/profile.ts).
  me?: () => User;
  userId: string;
  lang: Lang;
}

// Opens the messages in what the server sent, the text of an edit, a draft, and an encrypted group's name and description.
// Operations without encrypted parts pass through.
export async function openOps(ops: Op[], ctx: OpsContext): Promise<Op[]> {
  const out: Op[] = [];
  // Updates opened in this batch, so a vote that comes along with its update finds it.
  const fresh = new Map<string, Status>();
  // Chats that come in this batch, so a sealed community that comes after its announcement channel finds the channel's key.
  const arrived = new Map<string, Chat>();
  for (const op of ops) {
    if (op.type === "newChat") arrived.set(op.chat.id, op.chat);
    if (op.type === "upsertUsers" && op.users.some((u) => u.sealed)) {
      // Sealed profiles opened with each person's key (lib/e2e/profile.ts).
      out.push({ ...op, users: await openUsers(op.users, ctx.userId) });
    } else if ((op.type === "photo" || op.type === "banner") && op.cipher !== undefined) {
      const me = ctx.me?.();
      out.push({ ...op, src: (me ? await openMyPhoto(me, op.type, op.cipher) : null) ?? "" });
    } else if (op.type === "profile" && op.aboutCipher !== undefined) {
      const me = ctx.me?.();
      out.push({ ...op, about: (me ? await openMyAbout(me, op.aboutCipher) : null) ?? "" });
    } else if (op.type === "chatPhoto" && op.cipher) {
      // An encrypted group's new photo: its reference opened with the group's key (lib/e2e/group.ts).
      const chat = ctx.chatOf(op.chatId) ?? arrived.get(op.chatId);
      const key = chat ? await groupKeyOf(chat) : await keptGroupKey(op.chatId);
      out.push({ ...op, src: (key ? await openGroupPhoto(key, op.chatId, op.cipher) : null) ?? "" });
    } else if (op.type === "chatBanner" && op.cipher) {
      // An encrypted group's new banner, opened with the group's key the same way.
      const chat = ctx.chatOf(op.chatId) ?? arrived.get(op.chatId);
      const key = chat ? await groupKeyOf(chat) : await keptGroupKey(op.chatId);
      out.push({ ...op, src: (key ? await openGroupBanner(key, op.chatId, op.cipher) : null) ?? "" });
    } else if ((op.type === "schedule" || op.type === "reschedule") && op.call.noteCipher) {
      out.push({ ...op, call: await openCallNote(op.call) });
    } else if (op.type === "upsertCommunity" && op.community.nameCipher !== undefined) {
      const channel = arrived.get(op.community.announcementChatId) ?? ctx.chatOf(op.community.announcementChatId);
      out.push({ ...op, community: await openCommunity(op.community, channel, ctx.lang) });
    } else if (op.type === "folders" && op.folders.some((f) => f.nameCipher)) {
      out.push({ ...op, folders: await openFolders(op.folders) });
    } else if (op.type === "labels" && op.labels.some((l) => l.nameCipher)) {
      out.push({ ...op, labels: await openLabels(op.labels) });
    } else if (op.type === "broadcastList" && op.list.nameCipher) {
      out.push({ ...op, list: await openBroadcast(op.list) });
    } else if (op.type === "settings" && (op.patch.quickRepliesCipher !== undefined || op.patch.contactsCipher !== undefined)) {
      const opened = await openSettings({ quickRepliesCipher: op.patch.quickRepliesCipher, contactsCipher: op.patch.contactsCipher } as Settings);
      const patch = { ...op.patch };
      if (op.patch.quickRepliesCipher !== undefined) patch.quickReplies = opened.quickReplies ?? [];
      if (op.patch.contactsCipher !== undefined) patch.contactCards = opened.contactCards ?? {};
      out.push({ ...op, patch });
    } else if (op.type === "chat" && op.patch.draftCipher !== undefined) {
      // The sealed draft stays beside the opened one, so the chat compares equal to the server's at the next sync (lib/sync.ts).
      out.push({ ...op, patch: { ...op.patch, draft: await openDraft(op.chatId, op.patch.draftCipher, ctx.userId) } });
    } else if (op.type === "insert" && op.message.cipher) {
      out.push({ ...op, message: await openMessage(op.message) });
    } else if (op.type === "broadcastMessage" && op.message.cipher) {
      out.push({ ...op, message: await openMessage(op.message) });
    } else if (op.type === "addStatus" && op.status.cipher !== undefined) {
      // Someone added since this update was posted has no key for it yet: this browser sends one (lib/e2e/status-grant.ts).
      if (op.status.keyless?.length) void grantKeylessStatus(op.status, ctx.userId).catch(() => undefined);
      const status = await openStatus(op.status);
      fresh.set(status.id, status);
      out.push({ ...op, status });
    } else if (op.type === "removeStatus") {
      // One of this person's own updates deleted on another device (or another tab): it leaves the archive on this device too
      // (lib/status-archive.ts). An update that expires is never sent as a removal, so it stays there.
      if (ctx.statusOf?.(op.id)?.userId === ctx.userId) void import("../status-archive").then((archive) => archive.removeArchived(ctx.userId, op.id)).catch(() => undefined);
      out.push(op);
    } else if (op.type === "statusVote" && (op.cipher !== undefined || op.self !== undefined)) {
      out.push(await openStatusVote(op, fresh.get(op.statusId) ?? ctx.statusOf?.(op.statusId)));
    } else if (op.type === "newChat" && (op.chat.nameCipher !== undefined || op.messages.some((m) => m.cipher))) {
      const chat = await openChatText(op.chat, ctx.lang);
      out.push({ ...op, chat, messages: await Promise.all(op.messages.map(openMessage)) });
    } else if (op.type === "groupInfo" && (op.patch.nameCipher !== undefined || op.patch.descriptionCipher !== undefined)) {
      const chat = ctx.chatOf(op.chatId);
      const key = chat ? await groupKeyOf(chat) : await keptGroupKey(op.chatId);
      out.push({ ...op, patch: await openGroupInfo(key, op.patch, ctx.lang) });
    } else if (op.type === "edit" && op.cipher) {
      const message = ctx.messageOf(op.messageId);
      const payload = !message
        ? null
        : isGroupCipher(op.cipher)
          ? await openGroupMessage(op.messageId, message.chatId, message.senderId, op.cipher, true)
          : await openEnvelope(op.messageId, message.senderId, op.cipher, true);
      // An edit this browser can't read is left out, so the message keeps the text it had.
      if (payload) out.push({ type: "edit", messageId: op.messageId, body: payload.body, ...(message?.kind === "event" ? { event: eventDetails(payload.meta as Meta) } : {}) });
      if (payload && !isGroupCipher(op.cipher)) noteOpened(op.messageId, op.cipher, thisDeviceId);
    } else if (op.type === "react" && op.cipher !== undefined) {
      // A sealed reaction, opened with the message's reaction key into the person's pick. One that doesn't open still replaces
      // their last pick (with none), and its sealed copy is kept for when the key turns up.
      const key = await reactionKeyOf(ctx.messageOf(op.messageId));
      const emoji = key ? await openReaction(key, op.cipher) : "";
      out.push({ ...op, emoji, set: true });
    } else if (op.type === "delete" && op.forEveryone) {
      // Accepted by the server: the text kept here for this message is no longer needed.
      await forgetPlain(op.messageId);
      out.push(op);
    } else {
      out.push(op);
    }
  }
  return out;
}

// The saved copy the server sent on a fresh load, with every encrypted message and draft opened.
export async function openState(state: State): Promise<State> {
  const messages: State["messages"] = {};
  for (const [chatId, list] of Object.entries(state.messages)) {
    messages[chatId] = await Promise.all(list.map(openMessage));
  }
  // Sealed profiles first (lib/e2e/profile.ts), so each one-to-one chat shows its person's photo as opened here.
  const users = await openUserMap(state.users, state.me.id);
  const me = state.me.sealed ? { ...(await openUser(state.me, state.me.id)), isMe: true } : state.me;
  const chats: Chat[] = [];
  for (const chat of state.chats) {
    // The sealed draft stays beside the opened one, so the chat compares equal to the server's at the next sync (lib/sync.ts).
    const opened = withPartnerPhoto(await openChatText(chat, state.settings.language), users, state.me.id);
    chats.push({ ...opened, draft: await openDraft(chat.id, chat.draftCipher ?? "", state.me.id) });
  }
  const statuses: Status[] = [];
  for (const s of state.statuses) statuses.push(await openStatus(s));
  // A sealed community's name opens with its announcement channel's key (lib/e2e/group.ts).
  const communities: Community[] = [];
  for (const c of state.communities) communities.push(await openCommunity(c, state.chats.find((x) => x.id === c.announcementChatId), state.settings.language));
  const scheduled: ScheduledCall[] = [];
  for (const call of state.scheduled) scheduled.push(await openCallNote(call));
  // The person's own sealed names and quick replies (lib/e2e/own.ts).
  const folders = await openFolders(state.folders);
  const labels = state.labels ? await openLabels(state.labels) : state.labels;
  const broadcasts = await openBroadcasts(state.broadcasts ?? []);
  const settings = await openSettings(state.settings);
  return { ...state, me, users, chats, messages, statuses, communities, scheduled, folders, labels, broadcasts, settings };
}

// A one-to-one chat with someone whose profile is sealed shows their photo as this browser opened it.
function withPartnerPhoto(chat: Chat, users: Record<string, User>, me: string): Chat {
  if (chat.kind !== "direct") return chat;
  const partner = users[chat.memberIds.find((id) => id !== me) ?? ""];
  return partner?.sealed ? { ...chat, photo: partner.photo } : chat;
}

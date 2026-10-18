// Where encryption meets the operations: what the browser encrypts before it sends an operation, and what it opens
// when one arrives. The rest of the app keeps working with plain text; only the wire format changes.
import type { Op } from "../ops";
import type { Chat, LinkPreview, Message, Meta, State } from "../types";
import { firstLink } from "../message-meta";
import { linkPreviewFor } from "@/app/actions";
import { encryptsKind, clearMeta, type Payload } from "./envelope";
import { mediaKey, payloadMediaOf } from "./media";
import { E2EError, forgetPlain, keepDraft, keptDraft, openDraft, openEnvelope, plainFor, rememberPlain, sealDraft, sealFor } from "./client";

const MEDIA = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// Meta that the server writes itself, so it isn't part of what the sender encrypts.
export const SERVER_META = ["copies", "preview", "openedBy", "live", "notice", "status"] as const;

function payloadMeta(meta: Meta): Record<string, unknown> {
  const out: Record<string, unknown> = { ...meta };
  for (const key of SERVER_META) delete out[key];
  return out;
}

// The keys of the files a message points to, so the people it is sent to can open them.
async function mediaKeysFor(meta: Meta): Promise<Payload["media"]> {
  const ids = new Set<string>();
  const srcs = [meta.src, meta.poster, ...((meta.items as { src?: string }[] | undefined) ?? []).map((i) => i.src)];
  for (const src of srcs) {
    const id = typeof src === "string" ? MEDIA.exec(src)?.[1] : undefined;
    if (id) ids.add(id);
  }
  const out: NonNullable<Payload["media"]> = {};
  for (const id of ids) {
    const key = await mediaKey(id);
    if (key) out[id] = payloadMediaOf(key, !!meta.viewOnce);
  }
  return out;
}

// The card for the first link in a text message, so the people it is sent to see it too. The server fetches the page for
// the link alone. A card that takes longer than a few seconds is left out, so the message isn't held up by it.
const PREVIEW_WAIT_MS = 4000;
async function previewCard(kind: string, body: string): Promise<LinkPreview | null> {
  if (kind !== "text") return null;
  const url = firstLink(body);
  if (!url) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), PREVIEW_WAIT_MS);
  });
  try {
    return await Promise.race([linkPreviewFor(url).catch(() => null), late]);
  } finally {
    clearTimeout(timer);
  }
}

async function payloadFor(body: string, meta: Meta, preview: LinkPreview | null = null): Promise<Payload> {
  const kept = payloadMeta(meta);
  if (preview) kept.preview = preview;
  return { v: 1, body, meta: kept, media: await mediaKeysFor(meta) };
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

// Turns an operation the browser made into the one the server should get. Messages and edits of text are encrypted;
// anything else goes as it is. Returns a failure when a message can't be encrypted, such as when nobody it is for
// has a device yet.
export async function sealOp(op: Op, state: State): Promise<Op | SealFailure> {
  try {
    if (op.type === "insert" && encryptsKind(op.message.kind, op.message.meta)) {
      const chat = state.chats.find((c) => c.id === op.message.chatId);
      if (!chat) return op;
      const id = op.message.id;
      const payload = await payloadFor(op.message.body, op.message.meta, await previewCard(op.message.kind, op.message.body));
      const cipher = await sealFor(payload, chat.memberIds, chatAloneFor(chat, state));
      await rememberPlain(id, payload);
      // Sending carries the chat's draft away with the message: the words kept here for that draft are let go too, so an older
      // copy of the draft read back after a reload (one sent before the server cleared it) doesn't bring it back.
      const draftBefore = await keptDraft(op.message.chatId);
      await keepDraft(op.message.chatId, undefined);
      return sealedWith({ ...op, message: { ...op.message, body: "", meta: clearMeta(op.message.meta), cipher } }, async () => {
        await forgetPlain(id);
        await keepDraft(op.message.chatId, draftBefore);
      });
    }
    if (op.type === "broadcastMessage" && encryptsKind(op.message.kind, op.message.meta)) {
      const list = state.broadcasts.find((b) => b.id === op.listId);
      if (!list) return op;
      const payload = await payloadFor(op.message.body, op.message.meta, await previewCard(op.message.kind, op.message.body));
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
    if (op.type === "edit") {
      const message = findMessage(state, op.messageId);
      if (!message || !encryptsKind(message.kind, message.meta)) return op;
      const chat = state.chats.find((c) => c.id === message.chatId);
      if (!chat) return op;
      const payload = await payloadFor(op.body, message.meta);
      const cipher = await sealFor(payload, chat.memberIds, chatAloneFor(chat, state));
      const before = await plainFor(op.messageId);
      await rememberPlain(op.messageId, payload);
      return sealedWith({ ...op, body: "", cipher }, () => (before ? rememberPlain(op.messageId, before) : forgetPlain(op.messageId)));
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
    return { ok: false, code: "e2e.badEnvelope" };
  }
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
  if (!m.cipher) return m;
  const { cipher, ...rest } = m;
  // A message deleted for everyone shows no text, even where an older copy still holds its envelope.
  if (m.deleted) return rest;
  const payload = await openEnvelope(m.id, m.senderId, cipher);
  if (!payload) return { ...rest, body: "", meta: { ...rest.meta, undecryptable: true } };
  const meta: Meta = { ...(payload.meta as Meta), ...rest.meta, undecryptable: undefined };
  return { ...rest, body: payload.body, meta };
}

// Opens the messages in what the server sent, the text of an edit, and a draft. Operations without encrypted parts pass
// through. `userId` is the person whose devices sealed the drafts.
export async function openOps(ops: Op[], senderOf: (messageId: string) => string | undefined, userId: string): Promise<Op[]> {
  const out: Op[] = [];
  for (const op of ops) {
    if (op.type === "chat" && op.patch.draftCipher !== undefined) {
      const { draftCipher, ...rest } = op.patch;
      out.push({ ...op, patch: { ...rest, draft: await openDraft(op.chatId, draftCipher, userId) } });
    } else if (op.type === "insert" && op.message.cipher) {
      out.push({ ...op, message: await openMessage(op.message) });
    } else if (op.type === "broadcastMessage" && op.message.cipher) {
      out.push({ ...op, message: await openMessage(op.message) });
    } else if (op.type === "newChat" && op.messages.some((m) => m.cipher)) {
      out.push({ ...op, messages: await Promise.all(op.messages.map(openMessage)) });
    } else if (op.type === "edit" && op.cipher) {
      const sender = senderOf(op.messageId);
      const payload = sender ? await openEnvelope(op.messageId, sender, op.cipher, true) : null;
      // An edit this browser can't read is left out, so the message keeps the text it had.
      if (payload) out.push({ type: "edit", messageId: op.messageId, body: payload.body });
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
  const chats: Chat[] = [];
  for (const { draftCipher, ...chat } of state.chats) {
    chats.push({ ...chat, draft: await openDraft(chat.id, draftCipher ?? "", state.me.id) });
  }
  return { ...state, chats, messages };
}

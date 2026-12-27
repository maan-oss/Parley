// What only the person's own devices read: the names of their chat folders, a business's labels and broadcast lists, and a
// business's quick replies. They are sealed under the account's vault key (lib/import/vault.ts, the key reminders use), so the
// server keeps "" in their place and a sealed copy beside it (nameCipher, quickRepliesCipher), and each device opens them.
//
// The same words sealed twice give two different ciphertexts, so each opened or sealed value is remembered against its
// ciphertext: sealing words this device already holds sealed gives the same ciphertext back, and a list that didn't change
// compares equal to the server's (lib/sync-hash.ts).
import { mediaKey, mediaRecordOf, payloadMediaOf, rememberMediaKey } from "./media";
import { openWith, sealWith } from "./secret";
import { photoFileId } from "../photo-path";
import type { BroadcastList, ChatFolder, Settings } from "../types";
import type { ChatLabel } from "../labels";
import type { QuickReply } from "../business";
import { cleanCards, type ContactCards } from "../contact-cards";

const accountKey = async (create: boolean): Promise<string | null> => (await import("../import/vault")).accountKey(create).catch(() => null);

// Ciphertext to words, and words to ciphertext, as this device has seen them.
const opened = new Map<string, unknown>();
const sealedOf = new Map<string, string>();

export class OwnSealError extends Error {}

async function seal(value: unknown): Promise<string> {
  const plain = JSON.stringify(value);
  const known = sealedOf.get(plain);
  if (known) return known;
  const key = await accountKey(true);
  // No vault key on this device yet (the vault was made on another device that hasn't sent it): nothing goes in the clear.
  if (!key) throw new OwnSealError("own.locked");
  const cipher = await sealWith(key, value);
  opened.set(cipher, value);
  sealedOf.set(plain, cipher);
  return cipher;
}

async function open<T>(cipher: string): Promise<T | null> {
  if (opened.has(cipher)) return opened.get(cipher) as T;
  const key = await accountKey(false);
  if (!key) return null;
  const value = await openWith<T>(key, cipher);
  if (value !== null) {
    opened.set(cipher, value);
    sealedOf.set(JSON.stringify(value), cipher);
  }
  return value;
}

// ----- Names (folders, labels, broadcast lists) -----

type Named = { name: string; nameCipher?: string };

async function sealName<T extends Named>(item: T): Promise<T> {
  const name = item.name.trim();
  return { ...item, name: "", nameCipher: await seal(name) };
}

// Opened from its sealed copy; one this device can't open yet keeps "" (the screens show the item without a name).
async function openName<T extends Named>(item: T): Promise<T> {
  if (!item.nameCipher) return item;
  const name = await open<string>(item.nameCipher);
  return { ...item, name: typeof name === "string" ? name : "" };
}

export const sealFolders = (list: ChatFolder[]) => Promise.all(list.map(sealName));
export const sealLabels = (list: ChatLabel[]) => Promise.all(list.map(sealName));
export const sealBroadcast = (list: BroadcastList) => sealName(list);
export const openFolders = (list: ChatFolder[]) => Promise.all(list.map(openName));
export const openLabels = (list: ChatLabel[]) => Promise.all(list.map(openName));
export const openBroadcasts = (list: BroadcastList[]) => Promise.all(list.map(openName));
export const openBroadcast = (list: BroadcastList) => openName(list);

// ----- Quick replies -----

export async function sealQuickReplies(list: QuickReply[]): Promise<string> {
  return list.length ? seal(list) : "";
}

// ----- Contact cards (lib/contact-cards.ts) -----

export async function sealContacts(cards: ContactCards): Promise<string> {
  const out: ContactCards = {};
  for (const [id, card] of Object.entries(cards)) {
    // A photo chosen here: its file's key goes with it, for the person's other devices.
    const file = card.photo && !card.k ? photoFileId(card.photo) : null;
    const record = file ? await mediaKey(file) : undefined;
    const media = record && payloadMediaOf(record, false);
    out[id] = media ? { ...card, k: media.k, t: media.t } : card;
  }
  return Object.keys(out).length ? seal(out) : "";
}

export async function openSettings(settings: Settings): Promise<Settings> {
  if (!settings.quickRepliesCipher && !settings.contactsCipher) return settings;
  let out = settings;
  if (settings.quickRepliesCipher) {
    const list = await open<QuickReply[]>(settings.quickRepliesCipher);
    out = { ...out, quickReplies: Array.isArray(list) ? list : [] };
  }
  if (settings.contactsCipher) {
    const cards = await open<ContactCards>(settings.contactsCipher);
    const clean = cleanCards(cards);
    // The keys of the photos chosen for people go where files are opened from.
    for (const c of Object.values(clean)) {
      const file = c.k && c.t ? photoFileId(c.photo) : null;
      if (!file || (await mediaKey(file))) continue;
      const record = mediaRecordOf({ k: c.k!, t: c.t! });
      if (record) await rememberMediaKey(file, record);
    }
    out = { ...out, contactCards: clean };
  }
  return out;
}

// Whether a copy still holds any of these in the clear (from before they were sealed): it is sealed once, on load.
export function plainOwn(state: { folders: ChatFolder[]; labels?: ChatLabel[]; broadcasts: BroadcastList[]; settings: Settings }): {
  folders: boolean;
  labels: boolean;
  broadcasts: BroadcastList[];
  quick: boolean;
} {
  return {
    folders: state.folders.some((f) => !f.nameCipher && f.name !== ""),
    labels: (state.labels ?? []).some((l) => !l.nameCipher && l.name !== ""),
    broadcasts: state.broadcasts.filter((b) => !b.nameCipher && b.name !== ""),
    quick: !state.settings.quickRepliesCipher && (state.settings.quickReplies ?? []).length > 0,
  };
}

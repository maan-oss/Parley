// A voice or round video message recorded and not sent yet, kept on this device until it is sent or thrown away, so leaving the chat, a call
// or a closed tab loses none of it. It lies in the encryption store beside the texts still on their way; sign-out clears it
// with the rest.
import { deleteItem, getItem, setItem } from "@/lib/e2e/store";
import type { Id } from "@/lib/types";

export interface KeptTake {
  blob: Blob;
  // What was still being recorded after it when this was last written: the tab closed on it.
  tail?: Blob;
  duration: number;
  levels: number[];
  transcript?: string;
}

export interface KeptNote {
  // Pieces of it, in order; the last may have been cut short by a closed tab.
  blobs: Blob[];
  seconds: number;
  poster: Blob | null;
}

const NOTE = "note:";
export const keepNote = (chatId: Id, note: KeptNote) => setItem("kv", NOTE + chatId, note).catch(() => undefined);
export const dropNote = (chatId: Id) => deleteItem("kv", NOTE + chatId).catch(() => undefined);
export const keptNote = (chatId: Id) => getItem<KeptNote>("kv", NOTE + chatId).then((n) => (n?.blobs?.length ? n : null), () => null);

const KEY = "take:";
export const keepTake = (chatId: Id, take: KeptTake) => setItem("kv", KEY + chatId, take).catch(() => undefined);
export const dropTake = (chatId: Id) => deleteItem("kv", KEY + chatId).catch(() => undefined);
export const keptTake = (chatId: Id) => getItem<KeptTake>("kv", KEY + chatId).then((t) => (t?.blob instanceof Blob && t.blob.size + (t.tail?.size ?? 0) > 0 ? t : null), () => null);

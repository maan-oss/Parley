// The work behind lib/file-supply.ts, loaded the first time a file is gone or wanted: asking the chat for a file whose bytes
// have left the server, and sending back one this device keeps whole when someone in the chat wants it. The parts go back
// exactly as they are kept here, still sealed, a part at a time (app/media/[id]/back/[n]); the server checks each against the
// hash it kept, so nothing else could be put in their place.
import { askForFile, wantedFiles } from "@/app/actions";
import { fileBackHere } from "./file-supply";
import { deviceFile, mediaOwners, readDevice, readKeptPart, retryBack } from "./media-cache";
import { mediaKey } from "./e2e/media";

const asked = new Set<string>();
const sending = new Map<string, Promise<boolean>>();

// Asks the chat the file is from for it. Its chat is the one this device noted when it showed the file (lib/media-cache.ts).
export async function askChat(id: string): Promise<void> {
  if (asked.has(id)) return;
  asked.add(id);
  const chatId = (await mediaOwners())[id]?.c;
  if (!chatId) return;
  try {
    const res = await askForFile(id, chatId);
    if (res.ok && res.back) {
      fileBackHere(id);
      retryBack(id);
    }
  } catch {
    // Offline: asked again the next time the page finds it gone.
    asked.delete(id);
  }
}

// Whether every part of the file is kept on this device, by its key's part count.
async function keptWhole(id: string): Promise<number | null> {
  const key = await mediaKey(id).catch(() => undefined);
  if (!key || key.format !== 2 || !key.parts || key.once || key.waiting) return null;
  const here = deviceFile(id) ?? (await readDevice()).get(id);
  if (!here) return null;
  for (let i = 0; i < key.parts; i++) if (!here.parts.has(String(i))) return null;
  return key.parts;
}

// Sends a kept file back to the server. True when the server has it whole now (from this device or another).
export function sendBack(id: string): Promise<boolean> {
  let running = sending.get(id);
  if (running) return running;
  running = (async () => {
    const parts = await keptWhole(id);
    if (parts === null) return false;
    for (let i = 0; i < parts; i++) {
      const bytes = await readKeptPart(id, i);
      if (!bytes) return false;
      const res = await fetch(`/media/${encodeURIComponent(id)}/back/${i}`, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: bytes,
        credentials: "same-origin",
      }).catch(() => null);
      if (!res) return false;
      const out = (await res.json().catch(() => null)) as { ok?: boolean; whole?: boolean } | null;
      if (!out?.ok) return false;
      if (out.whole && i < parts - 1) return true;
    }
    return true;
  })().finally(() => sending.delete(id));
  sending.set(id, running);
  return running;
}

// A "file" event from the server (lib/protocol.ts): someone wants a file (this device sends it back if it has it), or it is
// whole again (the pages waiting for it open it).
export async function onFileEvent(e: { id: string; back: boolean }): Promise<void> {
  if (e.back) {
    fileBackHere(e.id);
    retryBack(e.id);
    return;
  }
  await sendBack(e.id);
}

// When Parley opens: the files people in this person's chats are waiting for, sent back from here if this device has them.
export async function answerWanted(): Promise<void> {
  let list: { id: string; chatId: string }[] = [];
  try {
    list = await wantedFiles();
  } catch {
    return;
  }
  for (const w of list) await sendBack(w.id).catch(() => false);
}

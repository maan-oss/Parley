// Telling the server which messages this browser has opened, so it can take this device's entry out of the envelope it keeps
// (lib/server/envelopes.ts, stripOpened). An envelope opens once: what it said is kept here (lib/e2e/client.ts, rememberPlain),
// and the entry on the server can never be read again, by anyone. So it goes as soon as the text is safe on this device.
//
// Ids wait a moment and go together, a few hundred at a time. Only an envelope that still has an entry for this device is
// named. A call that fails is tried again with the next ones; if it never goes through, the server's 30-day sweep clears the
// entry anyway, so nothing depends on it.
import { envelopesOpened } from "@/app/actions";
import { parseEnvelope } from "./envelope";

const WAIT_MS = 8000;
const MAX = 400;

const waiting = new Set<string>();
const sent = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let device: Promise<string | null> | null = null;
let deviceAt = 0;

// Called once a message's text is kept here. `cipher` is the envelope as the server sent it; `deviceOf` gives this browser's
// device id (lib/e2e/client.ts, thisDeviceId), asked again each minute.
export function noteOpened(messageId: string, cipher: string, deviceOf: () => Promise<string | null>): void {
  if (sent.has(messageId) || waiting.has(messageId)) return;
  // Asked again now and then: another account signed in on this browser has a device of its own.
  if (!device || Date.now() - deviceAt > 60_000) {
    device = deviceOf().catch(() => null);
    deviceAt = Date.now();
  }
  void device.then((id) => {
    if (!id || !parseEnvelope(cipher)?.c[id]) return;
    waiting.add(messageId);
    if (waiting.size >= MAX) void flush();
    else timer ??= setTimeout(() => void flush(), WAIT_MS);
  });
}

async function flush(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = null;
  const ids = [...waiting].slice(0, MAX);
  if (ids.length === 0) return;
  for (const id of ids) waiting.delete(id);
  try {
    const out = await envelopesOpened(ids);
    if (!out.ok) throw new Error("refused");
    for (const id of ids) sent.add(id);
  } catch {
    // Offline or signed out: tried again in a while, or sooner with the next note.
    for (const id of ids) waiting.add(id);
    timer ??= setTimeout(() => void flush(), 30_000);
    return;
  }
  if (waiting.size) timer ??= setTimeout(() => void flush(), WAIT_MS);
}

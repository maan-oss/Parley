// Every change the page commits, sent straight to the server (app/api/commit) rather than as the commit action: actions go
// one at a time, so a message would wait behind a sync or a typing note, and Next builds a page response around each answer.
// The changes still go in order, one after another (the provider's queue); they just don't queue behind anything else.
// Not reached at all (an older server, mid-deploy), the change goes as the action instead. With no connection, the error is the
// browser's own (a TypeError), which the provider waits out and sends again, as it did for the action.
import { commit } from "@/app/actions";
import type { Op } from "@/lib/ops";

export async function fastCommit(op: Op, clientId: string): ReturnType<typeof commit> {
  const send = () => fetch("/api/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, clientId }), cache: "no-store", credentials: "same-origin" });
  let res = await send();
  // Too many changes at once (lib/server/limits.ts): this one waits its turn rather than failing, for a minute at most.
  for (let i = 0; res.status === 429 && i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    res = await send();
  }
  if (res.status === 404 || res.status === 405) return commit(op, clientId);
  // The server failed on it, as an action's error would: the message waits with a Retry.
  if (!res.ok) throw new Error(`commit ${res.status}`);
  try {
    return (await res.json()) as Awaited<ReturnType<typeof commit>>;
  } catch {
    // The answer was cut off on the way: as with no connection, it goes again (the server takes a message once, by its id).
    throw new TypeError("commit answer cut off");
  }
}

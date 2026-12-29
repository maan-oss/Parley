import { randomUUID } from "node:crypto";
import { addConnection, forgetConnection, isOnline, isAttentiveHere, keptPosition, missedSince, remoteSeen, removeConnection, sessionOnline, type Connection } from "@/lib/server/bus";
import { currentSession, sessionAliveCached, touchLastSeen } from "@/lib/server/accounts";
import { broadcastPresence, markDeliveredFor } from "@/lib/server/engine";
import { releaseWhenOnline } from "@/lib/server/scheduled";
import { connectionBack, connectionLost, liveGroupEventsFor } from "@/lib/server/calls";
import { openRequestsFor, requesterLeft, reopenEarlier } from "@/lib/server/history";
import { openResendsFor } from "@/lib/server/resend";
import type { ServerEvent } from "@/lib/protocol";

// A tab that has not checked in (see ../alive) for this long is let go. A dropped network usually leaves the connection
// looking open for many minutes, so this is what notices it.
const STALE_MS = Number(process.env.PARLEY_STREAM_STALE_MS) || 120_000;
// A stream with nothing to say still says something this often. HTTP/3 drops a connection after 30 seconds without a packet
// (the "no recent network activity" Caddy logged for the app's streams), and phone networks forget an idle connection sooner;
// 25 seconds, less the time each check takes, cut it too fine.
const HEARTBEAT_MS = 15_000;

const encoder = new TextEncoder();
// One event goes to every tab of a person, so it is encoded once rather than once per tab.
const frames = new WeakMap<ServerEvent, Uint8Array>();
function frame(event: ServerEvent): Uint8Array {
  let bytes = frames.get(event);
  if (!bytes) {
    bytes = encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
    frames.set(event, bytes);
  }
  return bytes;
}

// One long-lived stream per browser tab. The server pushes changes, calls and typing over it. The stream belongs to
// the session it was opened with: when that session is signed out, the stream ends (revokeDevice closes it at once,
// and each heartbeat checks it as well).
// `as` is the account the tab belongs to. With more than one account on a browser (lib/server/wallet.ts), another tab may have
// switched the active one since this tab loaded: its stream is refused (409) rather than opened as the other account, and the
// tab loads again into the account that is active now.
export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return new Response("Sign in first.", { status: 401 });
  const userId = session.userId;
  const sessionId = session.sessionId;
  const url = new URL(request.url);
  const as = url.searchParams.get("as");
  if (as && as !== userId) return new Response(null, { status: 409, headers: { "Cache-Control": "no-store" } });
  // A phone's app connecting again while it is out of sight: it isn't its person coming online (Connection.away).
  const away = url.searchParams.get("away") === "1";
  const clientId = (url.searchParams.get("client") ?? "").slice(0, 64) || randomUUID();
  const connId = randomUUID();
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let closed = false;
  let controllerRef: ReadableStreamDefaultController<Uint8Array> | undefined;
  let conn: Connection | undefined;

  const close = () => {
    if (closed) return;
    closed = true;
    if (heartbeat) clearInterval(heartbeat);
    removeConnection(connId);
    // Decided once the tab is gone from every machine's view. The database work that follows runs in the background.
    void (async () => {
      await forgetConnection({ id: connId, userId, sessionId });
      const requesterGone = !(await sessionOnline(sessionId));
      const lastTab = !(await isOnline(userId));
      // The device that asked for earlier messages can't take them once it stops listening.
      if (requesterGone) await requesterLeft(userId, sessionId);
      if (lastTab) {
        // Put away before it closed: their contacts saw them go then (../alive), and that is when they were last seen.
        if (!conn?.away) {
          await touchLastSeen(userId);
          await broadcastPresence(userId);
        }
        await connectionLost(userId);
      }
    })().catch((err: unknown) => console.error("events: closing a tab failed", err));
    try {
      controllerRef?.close();
    } catch {
      // Already closed by the other side.
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controllerRef = controller;
      const push = (event: ServerEvent, id?: string) => {
        // A tab that has closed takes nothing more.
        if (closed) return;
        // A kept call event carries its number as the event's id (lib/server/bus.ts, missedSince), in the same block as its data.
        if (id) controller.enqueue(encoder.encode(`id: ${id}\n`));
        controller.enqueue(frame(event));
      };
      const wasOnline = isAttentiveHere(userId);
      const opened: Connection = { id: connId, userId, clientId, sessionId, send: push, end: close, seen: Date.now(), away };
      conn = opened;
      addConnection(opened);
      // A dropped stream is opened again after a second, not the browser's usual three, so a short drop (a phone's network
      // changing, an idle connection closed on the way) is over before "Connecting…" would show.
      controller.enqueue(encoder.encode("retry: 1000\n\n"));
      // A call's events this tab missed while its stream was down (a phone's connection dropping for a moment): the last one it
      // had comes as `after` (a stream the page opened again) or as Last-Event-ID (one the browser opened again by itself).
      for (const { event, id } of missedSince(userId, clientId, url.searchParams.get("after") ?? request.headers.get("last-event-id"))) push(event, id);
      // Then the hello, carrying where the kept call events are up to as its id, so the next time the stream drops the tab can
      // say where it was even if no call event has reached it yet.
      push({ type: "hello", at: Date.now() }, keptPosition(userId));
      // What comes next is read from the database, so it runs in the background while the stream is already open.
      // If that fails, the tab is closed, so the browser reconnects and asks again.
      void (async () => {
        // Calls already going on in the person's groups, so the join button is right from the start.
        for (const event of await liveGroupEventsFor(userId)) push({ type: "group", event });
        // Earlier-messages requests still waiting for an answer, so a device that was not listening can still answer them.
        // A device that was away while asking for earlier messages asks again, now that it is listening.
        await reopenEarlier(userId, sessionId);
        for (const event of await openRequestsFor(userId, sessionId)) push({ type: "history", event });
        for (const event of await openResendsFor(userId, sessionId)) push({ type: "resend", event });
        if (!wasOnline && !away) {
          await broadcastPresence(userId);
          // Messages booked "send when online" to this person go now (lib/server/scheduled.ts).
          await releaseWhenOnline(userId);
        }
        await connectionBack(userId);
        await markDeliveredFor(userId);
        // A tab that closed while this was being read has nothing to keep alive.
        if (closed) return;
        heartbeat = setInterval(() => {
          if (closed) return;
          // The latest check-in may have reached another machine, so the time is the newer of the two.
          void (async () => {
            const seen = Math.max(opened.seen, await remoteSeen(userId, connId));
            if (Date.now() - seen > STALE_MS) return close();
            const alive = await sessionAliveCached(sessionId);
            if (closed) return;
            if (!alive) return close();
            controller.enqueue(encoder.encode(": keep-alive\n\n"));
          })().catch((err: unknown) => console.error("events: heartbeat check failed", err));
        }, HEARTBEAT_MS);
      })().catch((err: unknown) => {
        console.error("events: opening the stream failed", err);
        close();
      });
    },
    cancel() {
      close();
    },
  });

  request.signal.addEventListener("abort", close);
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

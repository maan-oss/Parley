"use client";

// Repeating scheduled messages, on the device (lib/repeat.ts). The server can't seal a message, so this device seals each
// time of a series on its own, a few ahead, and seals more when Parley opens here (keepSeries). Loaded only when someone
// books one, and once Parley has been open a while, so it adds nothing to opening the app.

import { extendRepeating, listRepeating, scheduleRepeating } from "@/app/actions";
import { plainFor } from "@/lib/e2e/client";
import { sealOp, undoSealed } from "@/lib/e2e/flow";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import type { Op } from "@/lib/ops";
import { nextAfter, occurrence, SERIES_AHEAD, type Repeat } from "@/lib/repeat";
import type { Id, Message, Meta, State } from "@/lib/types";

type Sealed = { op: Op; sendAt: number };

function draft(state: State, chatId: Id, body: string, meta: Meta, at: number, uid: () => string): Message {
  return {
    id: uid(),
    chatId,
    senderId: state.me.id,
    kind: "text",
    body,
    meta,
    replyToId: null,
    forwarded: false,
    createdAt: at,
    ticks: "sending",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  };
}

// Seals the same words once for each time. Sealed for each device even in a group, as a scheduled message is: it goes later,
// when the group's session may have been replaced. Anything sealed is let go again if one of them can't be.
async function sealTimes(state: State, chatId: Id, body: string, meta: Meta, times: number[], uid: () => string): Promise<Sealed[] | Failure> {
  const out: Sealed[] = [];
  for (const at of times) {
    const wire = await sealOp({ type: "insert", message: draft(state, chatId, body, meta, at, uid), bumpUnread: false }, state, { pairwise: true });
    if ("ok" in wire) {
      for (const s of out) await undoSealed(s.op);
      return failure(wire.code as ErrorCode);
    }
    out.push({ op: wire, sendAt: at });
  }
  return out;
}

// Books a repeating message: its first few times, from `first`.
export async function bookSeries(state: State, chatId: Id, input: { body?: string; meta?: Meta }, first: number, repeat: Repeat, uid: () => string): Promise<{ ok: true; id?: string } | Failure> {
  const times = Array.from({ length: SERIES_AHEAD[repeat] }, (_, n) => occurrence(first, repeat, n));
  const sealed = await sealTimes(state, chatId, input.body ?? "", input.meta ?? {}, times, uid);
  if (!Array.isArray(sealed)) return sealed;
  const res = await scheduleRepeating(sealed, repeat, first);
  if (!res.ok) for (const s of sealed) await undoSealed(s.op);
  else {
    // This device keeps it sealed ahead from now on (repeat-keeper.tsx).
    try {
      localStorage.setItem(`parley.series.${state.me.id}`, "1");
    } catch {
      // Private browsing: it is kept up while the chat is opened (ScheduledBar).
    }
  }
  return res.ok ? { ok: true, id: res.series } : res;
}

// Seals more times of this person's repeating messages, where fewer than the rule keeps are waiting. Only a device that has
// the words (the one that booked it) can; any other skips it. Times that passed while no device kept it are skipped, not
// sent late.
let running = false;
export async function keepSeries(getState: () => State, uid: () => string): Promise<void> {
  if (running) return;
  running = true;
  try {
    const res = await listRepeating();
    if (!res.ok) return;
    for (const s of res.series) {
      const room = SERIES_AHEAD[s.repeat] - s.pending;
      if (room <= 0) continue;
      const words = await plainFor(s.lastMessageId).catch(() => undefined);
      if (!words?.body) continue;
      const state = getState();
      if (!state.chats.some((c) => c.id === s.chatId && !c.exited)) continue;
      // From the latest time sealed, or from a minute on when that has passed.
      const times: number[] = [];
      let after = Math.max(s.lastAt, Date.now() + 60_000);
      while (times.length < room) {
        const next = nextAfter(s.anchorAt, s.repeat, after).at;
        times.push(next);
        after = next;
      }
      const sealed = await sealTimes(state, s.chatId, words.body, (words.meta ?? {}) as Meta, times, uid);
      if (!Array.isArray(sealed)) continue;
      const out = await extendRepeating(s.id, sealed).catch(() => null);
      if (!out?.ok) for (const x of sealed) await undoSealed(x.op);
    }
  } catch {
    // Tried again the next time.
  } finally {
    running = false;
  }
}

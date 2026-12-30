"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { openAnswer, openGift, openGiftReply, openPhotoMeta, openPlan, photoTime, type PlanAnswer, type PlanBody } from "@/lib/plans";
import type { GiftKept } from "@/lib/plan-gifts";
import { myResponder, readPlanWire, type PlanWire } from "./plan-api";

// A plan kept up to date while it's on screen: read once, then asked again every few seconds while the page is in front (an
// unchanged plan answers 304, a few bytes), and at once when the page comes back to the front. Each sealed answer is opened
// once and remembered, so a new answer costs one opening, not all of them again.

export interface PlanPerson {
  who: string;
  answer: PlanAnswer;
  at: number;
  // Waiting for the plan's maker to let them in.
  waiting?: true;
}

export type PlanLive =
  | { status: "loading" }
  | { status: "gone" }
  | { status: "badKey" }
  | { status: "error" }
  | { status: "ready"; wire: PlanWire; plan: PlanBody; people: PlanPerson[]; gifts: GiftKept[]; me: string };

// This person's own answer is shown at once and stays shown while it goes (`submit`): a reading of the plan that was asked
// for before it reached the server (the regular one, already on its way) doesn't put the old answer back for a moment, and
// taps in quick succession go one after another, the last one winning, so the server never ends on an older one. Before,
// switching from Going to Can't go could flick back to Going and over again.
const sameAnswer = (a: PlanAnswer | null | undefined, b: PlanAnswer | null | undefined) =>
  !!a &&
  !!b &&
  a.name === b.name &&
  a.choice === b.choice &&
  a.can.join() === b.can.join() &&
  a.bring.join() === b.bring.join() &&
  (a.plus ?? 0) === (b.plus ?? 0) &&
  replyText(a.replies) === replyText(b.replies) &&
  JSON.stringify(a.paid ?? []) === JSON.stringify(b.paid ?? []) &&
  JSON.stringify(a.settled ?? []) === JSON.stringify(b.settled ?? []) &&
  (a.payTo ?? "") === (b.payTo ?? "");
const replyText = (replies?: string[]) => (replies ?? []).map((r) => r.trim()).join("\n").replace(/\n+$/, "");

// Every plan read on this page, as last read: a plan opened from its card in a chat (or opened again) is shown at once, as it
// was, and brought up to date behind (the server answers "unchanged" in a few bytes when it is). Kept for the page's life, in
// memory only; the last few dozen.
type Known = { live: Extract<PlanLive, { status: "ready" }>; tag: string | null; sealed: string; opened: Map<string, PlanAnswer | null> };
const known = new Map<string, Known>();
const KNOWN_MAX = 40;
function remember(at: string, k: Known) {
  known.delete(at);
  known.set(at, k);
  if (known.size > KNOWN_MAX) known.delete(known.keys().next().value!);
}

// Gifts as opened: each envelope and its reply once.
const given = new Map<string, Omit<GiftKept, "id" | "who" | "at"> | null>();
async function giftsOf(key: string, wire: PlanWire): Promise<GiftKept[]> {
  const out: GiftKept[] = [];
  for (const g of wire.gifts) {
    const at = `${g.sealed}|${g.reply ?? ""}`;
    let gift = given.get(at);
    if (gift === undefined) {
      const opened = await openGift(key, g.sealed);
      given.set(at, (gift = opened && { ...opened, reply: g.reply ? await openGiftReply(key, g.reply) : {} }));
    }
    if (gift) out.push({ ...gift, id: g.id, who: g.who, at: g.at });
  }
  return out;
}

// When photos were taken, opened once each.
const times = new Map<string, number>();

// Whether a first answer from this person will wait to be let in.
const waits = (wire: PlanWire, who: string) => (wire.approve && who !== wire.creator.id ? { waiting: true as const } : {});

export function usePlan(
  id: string,
  key: string | null | undefined,
  every = 4000,
): PlanLive & { refresh: () => void; submit: (who: string, answer: PlanAnswer, send: (answer: PlanAnswer) => Promise<boolean>) => Promise<boolean> } {
  const at = `${id}#${key ?? ""}`;
  const [seen] = useState(() => (key ? known.get(at) : undefined));
  const [live, setLive] = useState<PlanLive>(() => seen?.live ?? { status: "loading" });
  const tag = useRef<string | null>(seen?.tag ?? null);
  const opened = useRef(seen?.opened ?? new Map<string, PlanAnswer | null>());
  const planOf = useRef<{ sealed: string; plan: PlanBody } | null>(seen ? { sealed: seen.sealed, plan: seen.live.plan } : null);
  const busy = useRef(false);
  const again = useRef(false);
  // The answer shown ahead of the server, until the server has it; `sending` while one is on its way, `queued` the one to
  // send after it.
  const pending = useRef<{ who: string; answer: PlanAnswer; done?: number } | null>(null);
  const sending = useRef(false);
  const queued = useRef<PlanAnswer | null>(null);

  const load = useCallback(async () => {
    if (!key) return;
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    try {
      const got = await readPlanWire(id, tag.current);
      if (got === "same") return;
      if (got === "gone") return setLive({ status: "gone" });
      if (got === "error") return setLive((l) => (l.status === "loading" ? { status: "error" } : l));
      const { wire } = got;
      // Each photo stands at when it was taken, where its sealed note says so.
      for (const p of wire.photos) {
        if (!p.meta) continue;
        let taken = times.get(p.meta);
        if (taken === undefined) times.set(p.meta, (taken = (await openPhotoMeta(key, p.meta)).taken ?? 0));
        p.at = photoTime(p.at, taken || undefined);
      }
      let plan = planOf.current?.sealed === wire.body ? planOf.current.plan : null;
      if (!plan) {
        plan = await openPlan(key, wire.body);
        if (!plan) return setLive({ status: "badKey" });
        planOf.current = { sealed: wire.body, plan };
        opened.current.clear();
      }
      const people: PlanPerson[] = [];
      for (const a of wire.answers) {
        let answer = opened.current.get(a.sealed);
        if (answer === undefined) {
          answer = await openAnswer(key, a.sealed, plan);
          opened.current.set(a.sealed, answer);
        }
        if (answer) people.push({ who: a.who, answer, at: a.at, ...(a.waiting ? { waiting: true } : {}) });
      }
      tag.current = got.tag;
      const ahead = pending.current;
      if (ahead) {
        const theirs = people.find((p) => p.who === ahead.who);
        // Landed, or never going to (the server kept something else, which then stands after a few seconds).
        if (!sending.current && (sameAnswer(theirs?.answer, ahead.answer) || (ahead.done !== undefined && Date.now() - ahead.done > 6000))) pending.current = null;
        else {
          const at = theirs?.at ?? Date.now();
          people.splice(0, people.length, ...[...people.filter((p) => p.who !== ahead.who), { who: ahead.who, answer: ahead.answer, at, ...(theirs ? (theirs.waiting ? { waiting: true as const } : {}) : waits(wire, ahead.who)) }].sort((a, b) => a.at - b.at));
          // Read again once it has landed: this reading can't say so.
          if (!sending.current) tag.current = null;
        }
      }
      if (!!plan.approve !== !!wire.approve) plan = { ...plan, approve: wire.approve };
      const ready = { status: "ready" as const, wire, plan, people, gifts: await giftsOf(key, wire), me: await myResponder(wire) };
      // Remembered as the server has it (not with an answer still on its way shown ahead of it).
      if (!ahead || !pending.current) remember(`${id}#${key}`, { live: ready, tag: tag.current, sealed: wire.body, opened: opened.current });
      setLive(ready);
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        void load();
      }
    }
  }, [id, key]);

  useEffect(() => {
    // Undefined: the page hasn't read the link yet.
    if (key === undefined) return;
    if (!key) {
      setLive({ status: "badKey" });
      return;
    }
    void load();
    const tick = () => {
      if (document.visibilityState === "visible") void load();
    };
    const timer = window.setInterval(tick, every);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [key, load, every]);

  const refresh = useCallback(() => {
    tag.current = null;
    void load();
  }, [load]);

  // This person's own answer: shown at once, then sent (after any still on its way), then read back from the server. A send
  // that fails lets the server's word stand again.
  const submit = useCallback(
    async (who: string, answer: PlanAnswer, send: (answer: PlanAnswer) => Promise<boolean>) => {
      pending.current = { who, answer };
      setLive((l) => {
        if (l.status !== "ready") return l;
        const others = l.people.filter((p) => p.who !== who);
        const mine = l.people.find((p) => p.who === who);
        return { ...l, people: [...others, { who, answer, at: mine?.at ?? Date.now(), ...(mine ? (mine.waiting ? { waiting: true as const } : {}) : waits(l.wire, who)) }].sort((a, b) => a.at - b.at) };
      });
      if (sending.current) {
        queued.current = answer;
        return true;
      }
      sending.current = true;
      let ok = true;
      let next: PlanAnswer | null = answer;
      while (next) {
        ok = await send(next).catch(() => false);
        next = queued.current;
        queued.current = null;
      }
      sending.current = false;
      if (!ok) pending.current = null;
      else if (pending.current) pending.current.done = Date.now();
      refresh();
      return ok;
    },
    [refresh],
  );

  return { ...live, refresh, submit };
}

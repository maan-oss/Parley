"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { openAnswer, openPlan, type PlanAnswer, type PlanBody } from "@/lib/plans";
import { myResponder, readPlanWire, type PlanWire } from "./plan-api";

// A plan kept up to date while it's on screen: read once, then asked again every few seconds while the page is in front (an
// unchanged plan answers 304, a few bytes), and at once when the page comes back to the front. Each sealed answer is opened
// once and remembered, so a new answer costs one opening, not all of them again.

export interface PlanPerson {
  who: string;
  answer: PlanAnswer;
  at: number;
}

export type PlanLive =
  | { status: "loading" }
  | { status: "gone" }
  | { status: "badKey" }
  | { status: "error" }
  | { status: "ready"; wire: PlanWire; plan: PlanBody; people: PlanPerson[]; me: string };

export function usePlan(id: string, key: string | null | undefined, every = 4000): PlanLive & { refresh: () => void; adopt: (who: string, answer: PlanAnswer | null) => void } {
  const [live, setLive] = useState<PlanLive>({ status: "loading" });
  const tag = useRef<string | null>(null);
  const opened = useRef(new Map<string, PlanAnswer | null>());
  const planOf = useRef<{ sealed: string; plan: PlanBody } | null>(null);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (!key || busy.current) return;
    busy.current = true;
    try {
      const got = await readPlanWire(id, tag.current);
      if (got === "same") return;
      if (got === "gone") return setLive({ status: "gone" });
      if (got === "error") return setLive((l) => (l.status === "loading" ? { status: "error" } : l));
      const { wire } = got;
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
        if (answer) people.push({ who: a.who, answer, at: a.at });
      }
      tag.current = got.tag;
      setLive({ status: "ready", wire, plan, people, me: await myResponder(wire) });
    } finally {
      busy.current = false;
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

  // This person's own answer, shown at once while it goes to the server (and read again from there after).
  const adopt = useCallback((who: string, answer: PlanAnswer | null) => {
    setLive((l) => {
      if (l.status !== "ready") return l;
      const others = l.people.filter((p) => p.who !== who);
      const mine = l.people.find((p) => p.who === who);
      return { ...l, people: answer ? [...others, { who, answer, at: mine?.at ?? Date.now() }].sort((a, b) => a.at - b.at) : others };
    });
  }, []);

  const refresh = useCallback(() => {
    tag.current = null;
    void load();
  }, [load]);

  return { ...live, refresh, adopt };
}

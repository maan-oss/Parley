"use client";

// Watches a chat for new messages sent with an effect (lib/effects.ts) and plays each once as it lands; the drawing itself
// (message-effects.tsx) is fetched only when one plays, so it weighs nothing on a chat's first load.

import { useEffect } from "react";
import { EFFECT_FRESH_MS, isEffect, type EffectName } from "@/lib/effects";
import type { Message } from "@/lib/types";
import { useReduceMotion } from "./ui";

const PLAYED_KEY = "parley.effectsPlayed";
const played = new Set<string>();
let loaded = false;
function loadPlayed() {
  if (loaded) return;
  loaded = true;
  try {
    for (const id of JSON.parse(localStorage.getItem(PLAYED_KEY) ?? "[]") as string[]) played.add(id);
  } catch {}
}
function markPlayed(id: string) {
  played.add(id);
  try {
    localStorage.setItem(PLAYED_KEY, JSON.stringify([...played].slice(-300)));
  } catch {}
}

// Watches a chat's messages: each one with an effect that is new and hasn't played on this device plays once, as it
// lands (a sent one after its flight from the box, a little later).
export function useMessageEffects(messages: Message[], meId: string) {
  const reduce = useReduceMotion();
  useEffect(() => {
    loadPlayed();
    const now = Date.now();
    // A message still on its way has a stand-in id until the server takes it, so it plays once it has its own.
    const due = messages.filter((m) => isEffect(m.meta.effect) && !m.deleted && m.ticks !== "sending" && !played.has(m.id) && now - m.createdAt < EFFECT_FRESH_MS);
    if (!due.length) return;
    const timers: number[] = [];
    for (const m of due.slice(-2)) {
      markPlayed(m.id);
      const mine = m.senderId === meId;
      timers.push(window.setTimeout(() => void import("./message-effects").then((fx) => fx.playMessageEffect(m.id, m.meta.effect as EffectName, reduce)), mine ? 160 : 120));
    }
    for (const m of due.slice(0, -2)) markPlayed(m.id);
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [messages, meId, reduce]);
}


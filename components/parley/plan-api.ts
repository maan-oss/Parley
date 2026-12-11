"use client";

// The browser's side of a plan: making one, changing it, calling it off, reading it, and answering it
// (app/api/plans, lib/server/plans.ts). Everything sent is sealed with the plan's key first (lib/plans.ts).
import { guestResponderOf, guestToken, planKeepUntil, sealAnswer, sealPlan, type PlanAnswer, type PlanBody } from "@/lib/plans";

export interface PlanWire {
  id: string;
  version: number;
  body: string;
  cancelled: boolean;
  creator: { id: string; name: string; hue: number };
  answers: { who: string; sealed: string; at: number }[];
  me: { id: string; name: string } | null;
}

type Out<T> = { ok: true; value: T } | { ok: false; code: string };

async function call<T>(url: string, init: RequestInit): Promise<Out<T>> {
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init.headers }, credentials: "same-origin" });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, code: data.error ?? "network" };
    return { ok: true, value: data };
  } catch {
    return { ok: false, code: "network" };
  }
}

export async function makePlan(key: string, plan: PlanBody): Promise<Out<{ id: string }>> {
  return call("/api/plans", { method: "POST", body: JSON.stringify({ body: await sealPlan(key, plan), expiresAt: planKeepUntil(plan) }) });
}

export async function changePlan(id: string, key: string, plan: PlanBody): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}`, { method: "PUT", body: JSON.stringify({ body: await sealPlan(key, plan), expiresAt: planKeepUntil(plan) }) });
}

export function callOffPlan(id: string): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}`, { method: "DELETE" });
}

// The plan as it is now, or "same" when it hasn't changed since `tag`. "gone" when there is no such plan (or no longer).
export async function readPlanWire(id: string, tag: string | null): Promise<{ wire: PlanWire; tag: string | null } | "same" | "gone" | "error"> {
  try {
    const res = await fetch(`/api/plans/${id}`, { headers: tag ? { "If-None-Match": tag } : {}, credentials: "same-origin", cache: "no-cache" });
    if (res.status === 304) return "same";
    if (res.status === 404) return "gone";
    if (!res.ok) return "error";
    return { wire: (await res.json()) as PlanWire, tag: res.headers.get("ETag") };
  } catch {
    return "error";
  }
}

// This person's answer (null takes it back). Someone signed in answers as their account, anyone else with this browser's token.
export async function sendAnswer(id: string, key: string, answer: PlanAnswer | null, signedIn: boolean): Promise<Out<{ version: number; you: string }>> {
  const sealed = answer ? await sealAnswer(key, answer) : null;
  return call(`/api/plans/${id}/answer`, { method: "POST", body: JSON.stringify({ sealed, ...(signedIn ? {} : { guest: guestToken() }) }) });
}

// Who this browser is among a plan's answers.
export async function myResponder(wire: PlanWire): Promise<string> {
  return wire.me ? wire.me.id : guestResponderOf(guestToken());
}

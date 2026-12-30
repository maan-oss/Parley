"use client";

// The browser's side of a plan: making one, changing it, calling it off, reading it, and answering it
// (app/api/plans, lib/server/plans.ts). Everything sent is sealed with the plan's key first (lib/plans.ts).
import { guestResponderOf, guestToken, openBytes, planKeepUntil, planLookOf, sealAnswer, sealBytes, sealGift, sealGiftReply, sealNote, sealPhotoMeta, sealPlan, type PlanAnswer, type PlanBody } from "@/lib/plans";
import type { Gift, GiftReply } from "@/lib/plan-gifts";

export interface PlanWire {
  id: string;
  version: number;
  body: string;
  cancelled: boolean;
  creator: { id: string; name: string; hue: number };
  answers: { who: string; sealed: string; at: number; waiting?: true }[];
  approve?: true;
  photos: { id: string; who: string; at: number; meta?: string }[];
  gifts: { id: string; who: string; at: number; sealed: string; reply?: string }[];
  me: { id: string; name: string } | null;
}

// What to tell the browsers watching a plan as it changes (lib/server/plans.ts, notePlan): its title and a line.
export type PlanNote = { title: string; body: string };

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
  return call("/api/plans", { method: "POST", body: JSON.stringify({ body: await sealPlan(key, plan), expiresAt: planKeepUntil(plan), look: planLookOf(plan), approve: !!plan.approve }) });
}

export async function changePlan(id: string, key: string, plan: PlanBody, note?: PlanNote): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}`, { method: "PUT", body: JSON.stringify({ body: await sealPlan(key, plan), expiresAt: planKeepUntil(plan), look: planLookOf(plan), approve: !!plan.approve, ...(note ? { note: await sealNote(key, note) } : {}) }) });
}

export async function callOffPlan(id: string, key?: string, note?: PlanNote): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}`, { method: "DELETE", body: JSON.stringify(key && note ? { note: await sealNote(key, note) } : {}) });
}

// This browser asks to hear about the plan (its push subscription), or stops.
export function watchPlan(id: string, sub: PushSubscriptionJSON, lang: string, signedIn: boolean): Promise<Out<{ ok: true }>> {
  return call(`/api/plans/${id}/watch`, {
    method: "POST",
    body: JSON.stringify({ endpoint: sub.endpoint, p256dh: sub.keys?.p256dh, auth: sub.keys?.auth, lang, ...(signedIn ? {} : { guest: guestToken() }) }),
  });
}

export function unwatchPlan(id: string, endpoint: string): Promise<Out<{ ok: true }>> {
  return call(`/api/plans/${id}/watch`, { method: "DELETE", body: JSON.stringify({ endpoint }) });
}

// The pictures that go up with a plan (plan-form.tsx PlanShots): each is sent as one of its photos, and the plan as returned
// names them (its background, its host's face, its links' cards). Null when the background couldn't be sent: the rest are
// extras, and a plan goes on without one that failed.
export async function placeShots(
  id: string,
  key: string,
  plan: PlanBody,
  shots: { background?: { thumb: Uint8Array<ArrayBuffer>; full: Uint8Array<ArrayBuffer> }; host?: { thumb: Uint8Array<ArrayBuffer>; full: Uint8Array<ArrayBuffer> }; links?: Record<string, { thumb: Uint8Array<ArrayBuffer>; full: Uint8Array<ArrayBuffer> }>; map?: { thumb: Uint8Array<ArrayBuffer>; full: Uint8Array<ArrayBuffer> }; song?: { bytes: Uint8Array<ArrayBuffer>; name: string }; card?: Uint8Array<ArrayBuffer> },
): Promise<PlanBody | null> {
  let next = plan;
  if (shots.background) {
    const up = await addPhoto(id, key, shots.background.thumb, shots.background.full, true);
    if (!up.ok) return null;
    next = { ...next, photo: up.value.id };
  }
  if (shots.host) {
    // A face is small everywhere it is shown: the small copy goes up as both.
    const up = await addPhoto(id, key, shots.host.thumb, shots.host.thumb, true);
    if (up.ok) next = { ...next, hostPhoto: up.value.id };
  }
  for (const [url, shot] of Object.entries(shots.links ?? {})) {
    const up = await addPhoto(id, key, shot.thumb, shot.full, true);
    if (up.ok) next = { ...next, links: (next.links ?? []).map((l) => (l.url === url ? { ...l, preview: { ...l.preview, photo: up.value.id } } : l)) };
  }
  if (shots.map && next.where) {
    const up = await addPhoto(id, key, shots.map.thumb, shots.map.full, true);
    if (up.ok) next = { ...next, where: { ...next.where, map: up.value.id } };
  }
  if (shots.song) {
    // A song has no small copy: its place holds a few empty bytes. One that couldn't go up leaves the invite its own tune.
    const up = await addPhoto(id, key, new Uint8Array(32), shots.song.bytes, true);
    next = up.ok ? { ...next, tune: "own", song: { id: up.value.id, name: shots.song.name } } : { ...next, tune: undefined, song: undefined };
  }
  if (shots.card) {
    // Its link's picture: not sealed, as it is there for whoever is sent the link.
    const up = await call<{ at: number }>(`/api/plans/${id}/card`, { method: "PUT", body: shots.card, headers: { "Content-Type": "image/jpeg" } });
    if (up.ok) next = { ...next, card: { ...next.card, pic: up.value.at } };
  }
  return next;
}

// A photo added: its small copy and the photo, each sealed with the plan's key, as one upload; with the middling copy between them and
// when it was taken, for one of the day's photos.
export async function addPhoto(id: string, key: string, thumb: Uint8Array<ArrayBuffer>, photo: Uint8Array<ArrayBuffer>, signedIn: boolean, more: { middle?: Uint8Array<ArrayBuffer>; taken?: number } = {}): Promise<Out<{ id: string }>> {
  const small = await sealBytes(key, thumb);
  const mid = more.middle ? await sealBytes(key, more.middle) : new Uint8Array(0);
  const full = await sealBytes(key, photo);
  const body = new Uint8Array(small.byteLength + mid.byteLength + full.byteLength);
  body.set(small, 0);
  body.set(mid, small.byteLength);
  body.set(full, small.byteLength + mid.byteLength);
  return call(`/api/plans/${id}/photos`, {
    method: "POST",
    body,
    headers: { "Content-Type": "application/octet-stream", "X-Thumb-Bytes": String(small.byteLength), ...(mid.byteLength ? { "X-Middle-Bytes": String(mid.byteLength) } : {}), ...(more.taken ? { "X-Photo-Meta": await sealPhotoMeta(key, more.taken) } : {}), ...(signedIn ? {} : { "X-Plan-Guest": guestToken() }) },
  });
}

export function removePhoto(id: string, photoId: string, signedIn: boolean): Promise<Out<{ ok: true }>> {
  return call(`/api/plans/${id}/photos/${photoId}`, { method: "DELETE", body: JSON.stringify(signedIn ? {} : { guest: guestToken() }) });
}

// A photo opened (`small`: the grid's copy), as an image the page can show; null when it can't be read or opened. Each is
// fetched and opened once per page.
const photos = new Map<string, Promise<string | null>>();
export function photoUrl(id: string, key: string, photoId: string, small: boolean): Promise<string | null> {
  const at = `${photoId}:${small ? "s" : "f"}`;
  let hit = photos.get(at);
  if (!hit) {
    hit = (async () => {
      try {
        const res = await fetch(`/api/plans/${id}/photos/${photoId}${small ? "?small" : ""}`, { credentials: "same-origin" });
        if (!res.ok) return null;
        const plain = await openBytes(key, new Uint8Array(await res.arrayBuffer()));
        return plain ? URL.createObjectURL(new Blob([plain.slice()], { type: "image/jpeg" })) : null;
      } catch {
        return null;
      }
    })();
    void hit.then((url) => {
      if (!url) photos.delete(at);
    });
    photos.set(at, hit);
  }
  return hit;
}
// A photo's bytes, opened, in the size faces are looked for in; null when it can't be had.
export async function photoForFaces(id: string, key: string, photoId: string): Promise<Uint8Array<ArrayBuffer> | null> {
  const res = await fetch(`/api/plans/${id}/photos/${photoId}?middle`, { credentials: "same-origin" });
  const plain = res.ok ? await openBytes(key, new Uint8Array(await res.arrayBuffer())) : null;
  return plain ? (plain as Uint8Array<ArrayBuffer>) : null;
}
// A photo this page just added, shown from what it has while the upload is on its way.
export function keepPhotoUrl(photoId: string, small: boolean, url: string) {
  photos.set(`${photoId}:${small ? "s" : "f"}`, Promise.resolve(url));
  kept.set(`${photoId}:${small ? "s" : "f"}`, url);
}
// A photo this page made itself (keepPhotoUrl), there at once, so its tile needn't wait a frame for it.
const kept = new Map<string, string>();
export function keptPhotoUrl(photoId: string, small: boolean): string | null {
  return kept.get(`${photoId}:${small ? "s" : "f"}`) ?? null;
}

// The song its maker put on a plan, opened: its bytes, for the page to play.
export async function planSong(id: string, key: string, photoId: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(`/api/plans/${id}/photos/${photoId}`, { credentials: "same-origin" });
    const plain = res.ok ? await openBytes(key, new Uint8Array(await res.arrayBuffer())) : null;
    return plain ? plain.slice().buffer : null;
  } catch {
    return null;
  }
}

// The plan as it is now, or "same" when it hasn't changed since `tag`. "gone" when there is no such plan (or no longer).
export async function readPlanWire(id: string, tag: string | null): Promise<{ wire: PlanWire; tag: string | null } | "same" | "gone" | "error"> {
  try {
    // Who this browser answers as without an account: its own answer comes back while it waits to be let in.
    const res = await fetch(`/api/plans/${id}?as=${await guestResponderOf(guestToken())}`, { headers: tag ? { "If-None-Match": tag } : {}, credentials: "same-origin", cache: "no-cache" });
    if (res.status === 304) return "same";
    if (res.status === 404) return "gone";
    if (!res.ok) return "error";
    const wire = (await res.json()) as PlanWire;
    // A plan kept from before photos came has none.
    return { wire: { ...wire, photos: wire.photos ?? [], gifts: wire.gifts ?? [] }, tag: res.headers.get("ETag") };
  } catch {
    return "error";
  }
}

// An envelope sent (lib/plan-gifts.ts), with a line for the plan's maker's alert; what its maker did with it; and taking it out.
export async function giveGift(id: string, key: string, gift: Gift, signedIn: boolean, note?: PlanNote): Promise<Out<{ id: string }>> {
  return call(`/api/plans/${id}/gifts`, { method: "POST", body: JSON.stringify({ sealed: await sealGift(key, gift), ...(note ? { note: await sealNote(key, note) } : {}), ...(signedIn ? {} : { guest: guestToken() }) }) });
}
export async function replyGift(id: string, key: string, gift: string, reply: GiftReply): Promise<Out<{ ok: true }>> {
  return call(`/api/plans/${id}/gifts`, { method: "PATCH", body: JSON.stringify({ gift, reply: await sealGiftReply(key, reply) }) });
}
export function removeGift(id: string, gift: string, signedIn: boolean): Promise<Out<{ ok: true }>> {
  return call(`/api/plans/${id}/gifts`, { method: "DELETE", body: JSON.stringify({ gift, ...(signedIn ? {} : { guest: guestToken() }) }) });
}

// Its maker lets in someone who was waiting.
export function letIn(id: string, who: string): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}/answer`, { method: "PATCH", body: JSON.stringify({ who }) });
}

// Its maker takes someone's answer off the plan.
export function dropAnswer(id: string, who: string): Promise<Out<{ version: number }>> {
  return call(`/api/plans/${id}/answer`, { method: "DELETE", body: JSON.stringify({ who }) });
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

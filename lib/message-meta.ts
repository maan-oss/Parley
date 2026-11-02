import type { Id, Message, Meta, User } from "./types";

// Rules about message extras that the browser and the server both need: live location timing,
// the web link a preview is built for, and the names a mention shows as.

const MIN_MS = 60_000;

// A video message (a round "video note") rather than a clip from the gallery. Both are kind "video" and go through the
// same upload and sealing; only how they show differs.
export function isVideoNote(m: Pick<Message, "kind" | "meta">): boolean {
  return m.kind === "video" && m.meta.videoNote === true;
}

// How long a live location can be shared for.
export const LIVE_DURATIONS = [
  { ms: 15 * MIN_MS, label: "15 minutes" },
  { ms: 60 * MIN_MS, label: "1 hour" },
  { ms: 8 * 60 * MIN_MS, label: "8 hours" },
] as const;

// How often a sharing device sends a new position, at most.
export const LIVE_EVERY_MS = 15_000;

// "Until I arrive": a share with a destination stops by itself once the sharer is this close to it. It still runs no
// longer than the longest length, so a share whose destination is never reached ends like any other.
export const ARRIVE_WITHIN_M = 150;
export const UNTIL_ARRIVAL_MS = LIVE_DURATIONS[LIVE_DURATIONS.length - 1].ms;
// A position this rough (Wi-Fi on a computer can be off by a kilometre) can't say someone has arrived, so it isn't counted.
export const ARRIVE_ACCURACY_M = 250;

// The distance between two points along the Earth's surface, in metres (haversine, on a sphere of the Earth's mean radius).
// Close enough for "1.2 km to go" and for the arrival check, which are straight-line distances anyway.
export function metersBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Whether a point is a real place on the Earth.
export function isPoint(p: unknown): p is { lat: number; lng: number } {
  const v = p as { lat?: unknown; lng?: unknown } | null;
  return !!v && typeof v.lat === "number" && typeof v.lng === "number" && Number.isFinite(v.lat) && Number.isFinite(v.lng) && Math.abs(v.lat) <= 90 && Math.abs(v.lng) <= 180;
}

// "live" while it runs, "ended" once it ran out or was stopped, null for a plain pin.
export function liveState(meta: Meta, now: number): "live" | "ended" | null {
  const live = meta.live;
  if (!live) return null;
  return live.ended || now >= live.until ? "ended" : "live";
}

const LINK = /https?:\/\/[^\s<>"]+/i;

// The first http or https link in a message, without the punctuation that often follows one in a
// sentence ("see https://example.com."). Null when there is none.
export function firstLink(body: string): string | null {
  const match = LINK.exec(body);
  if (!match) return null;
  let url = match[0];
  // Trailing punctuation, and a closing bracket that doesn't close one inside the link.
  for (;;) {
    const last = url.at(-1) ?? "";
    if (".,;:!?'".includes(last)) url = url.slice(0, -1);
    else if (last === ")" && (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)) url = url.slice(0, -1);
    else if (last === "]" && !url.includes("[")) url = url.slice(0, -1);
    else break;
  }
  if (url.length > 2048) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export const EVERYONE = "everyone";

// The words each mention in a message shows as: "@Ben Pin" for a person, "@everyone" for everyone.
// Longest first, so "@Ben Pinto" isn't read as "@Ben Pin" followed by "to".
export function mentionLabels(m: Pick<Message, "meta">, users: Record<Id, User | undefined>): { label: string; id: Id }[] {
  const out: { label: string; id: Id }[] = [];
  for (const id of m.meta.mentions ?? []) {
    const name = users[id]?.name;
    if (name) out.push({ label: `@${name}`, id });
  }
  if (m.meta.mentionAll) out.push({ label: `@${EVERYONE}`, id: EVERYONE });
  return out.sort((a, b) => b.label.length - a.label.length);
}

// Whether a message names this person, directly or with @everyone.
export function mentionsUser(m: Pick<Message, "meta" | "senderId" | "kind">, userId: Id): "direct" | "everyone" | null {
  if (m.senderId === userId || m.kind !== "text") return null;
  if (m.meta.mentions?.includes(userId)) return "direct";
  if (m.meta.mentionAll) return "everyone";
  return null;
}

// The people a composer's text mentions: every "@Name" of someone in the group, and "@everyone" when allowed.
// `tags` (a group's member tags, by tag, with who has each): a mention of a tag, "@Treasurer", mentions everyone with it.
export function findMentions(text: string, members: User[], allowEveryone: boolean, tags?: ReadonlyMap<string, { tag: string; ids: Id[] }>): { mentions: Id[]; mentionAll: boolean } {
  const mentions: Id[] = [];
  const lower = text.toLowerCase();
  for (const { tag, ids } of [...(tags?.values() ?? [])].sort((a, b) => b.tag.length - a.tag.length)) {
    const label = `@${tag}`.toLowerCase();
    let at = lower.indexOf(label);
    while (at !== -1) {
      const before = at === 0 ? " " : lower[at - 1];
      const after = lower[at + label.length] ?? " ";
      if (/\s|[(“"']/.test(before) && !/[\p{L}\p{N}_]/u.test(after)) {
        mentions.push(...ids);
        break;
      }
      at = lower.indexOf(label, at + 1);
    }
  }
  for (const u of [...members].sort((a, b) => b.name.length - a.name.length)) {
    const label = `@${u.name}`.toLowerCase();
    let at = lower.indexOf(label);
    while (at !== -1) {
      // A mention starts the text or follows a space, and ends at a word boundary.
      const before = at === 0 ? " " : lower[at - 1];
      const after = lower[at + label.length] ?? " ";
      if (/\s|[(“"']/.test(before) && !/[\p{L}\p{N}_]/u.test(after)) {
        mentions.push(u.id);
        break;
      }
      at = lower.indexOf(label, at + 1);
    }
  }
  const mentionAll = allowEveryone && /(^|\s)@everyone(?![\p{L}\p{N}_])/iu.test(text);
  return { mentions: Array.from(new Set(mentions)), mentionAll };
}

// Pinned messages. A pin travels as a message of its own (kind "pin"), sealed to the chat like any other, carrying which message
// it pins or unpins and for how long (meta.pin). So the server relays and keeps an envelope it can't open, and never learns which
// message is pinned, as with WhatsApp's pins. Every browser in the chat works the pins out the same way from those messages, in
// the order the server stamped them: the latest change to a message wins, and only the newest MAX_PINS stay.
//
// Pins made before this were set by the server on the message itself (pinnedAt, pinnedUntil). Those still count, under the same
// rules, until someone changes them with a sealed pin.
import { MAX_PINS, PIN_DURATIONS } from "./message-policy";
import type { Id, Message, PinChange } from "./types";

export interface PinnedState {
  // When it was pinned and when the pin ends by itself (missing: until someone unpins it).
  at: number;
  until?: number;
  // Who pinned it ("" for a pin from before sealed pins).
  by: Id;
}

export function isPinMessage(m: Pick<Message, "kind">): boolean {
  return m.kind === "pin";
}

// The messages a person sees in a list of a chat's messages: everything but the pin messages themselves.
export function withoutPins<M extends Pick<Message, "kind">>(messages: readonly M[]): M[] {
  return messages.some(isPinMessage) ? messages.filter((m) => !isPinMessage(m)) : (messages as M[]);
}

// The latest message that shows in the chat (for the chat list's preview and the like).
export function lastShown<M extends Pick<Message, "kind">>(messages: readonly M[] | undefined): M | undefined {
  if (!messages) return undefined;
  for (let i = messages.length - 1; i >= 0; i--) if (!isPinMessage(messages[i])) return messages[i];
  return undefined;
}

function spanMs(change: PinChange): number | undefined {
  return change.span && change.span !== "always" ? PIN_DURATIONS[change.span] : undefined;
}

// Every message pinned now in a chat, newest pin first, at most MAX_PINS.
export function pinnedNow(messages: readonly Message[], now: number): Map<Id, PinnedState> {
  const all = new Map<Id, PinnedState>();
  for (const m of messages) {
    if (m.pinnedAt && !m.deleted) all.set(m.id, { at: m.pinnedAt, until: m.pinnedUntil, by: "" });
  }
  // Pin messages in the order the server took them.
  const changes = messages.filter((m) => isPinMessage(m) && !m.deleted && m.meta.pin).sort((a, b) => a.createdAt - b.createdAt);
  for (const m of changes) {
    const change = m.meta.pin!;
    if (change.value) {
      const span = spanMs(change);
      all.set(change.target, { at: m.createdAt, until: span === undefined ? undefined : m.createdAt + span, by: m.senderId });
    } else {
      all.delete(change.target);
    }
  }
  const alive = new Set(messages.filter((m) => !m.deleted && !isPinMessage(m)).map((m) => m.id));
  const live = [...all.entries()].filter(([id, p]) => alive.has(id) && (p.until === undefined || p.until > now)).sort((a, b) => b[1].at - a[1].at);
  return new Map(live.slice(0, MAX_PINS));
}

// The meta of a pin message.
export function pinChange(target: Id, value: boolean, span?: PinChange["span"]): { pin: PinChange } {
  return { pin: value ? { target, value, span: span ?? "always" } : { target, value } };
}

// A pin message's change as it arrives from someone's browser: kept only when it has the right shape.
export function cleanPinChange(raw: unknown): PinChange | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.target !== "string" || p.target.length > 64 || typeof p.value !== "boolean") return null;
  if (!p.value) return { target: p.target, value: false };
  const span = p.span === undefined ? "always" : p.span;
  if (span !== "always" && span !== "day" && span !== "week" && span !== "month") return null;
  return { target: p.target, value: true, span };
}

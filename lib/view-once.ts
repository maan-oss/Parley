import type { Message } from "./types";

// A view once message leaves the chat altogether once it has been opened: your copy as soon as you have seen it, the sender's
// once everyone it went to has. `others` is how many people that is.
export function viewOnceGone(m: Message, meId: string, others: number): boolean {
  if (!m.meta.viewOnce || m.deleted) return false;
  const by = m.meta.openedBy;
  if (!by?.length) return false;
  return m.senderId === meId ? by.length >= Math.max(1, others) : by.includes(meId);
}

// The ones on screen as they are opened stay until they are closed and have folded away (messages.tsx, ViewOnceBubble), so
// the person never loses what they are looking at.
const held = new Set<string>();
const hearing = new Set<() => void>();
let version = 0;
export function holdViewOnce(id: string): void {
  held.add(id);
}
export function letGoViewOnce(id: string): void {
  if (!held.delete(id)) return;
  version++;
  hearing.forEach((f) => f());
}
export const viewOnceHeld = (id: string) => held.has(id);
export function onViewOnce(f: () => void): () => void {
  hearing.add(f);
  return () => void hearing.delete(f);
}
export const viewOnceVersion = () => version;

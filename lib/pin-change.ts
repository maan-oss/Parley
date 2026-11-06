// A pin message's change as it arrives from someone's browser: kept only when it has the right shape. Imports are types only,
// so the unit checks (e2e/picture-trust.mjs) run this as it is.
import type { PinChange } from "./types";

export function cleanPinChange(raw: unknown): PinChange | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.target !== "string" || p.target.length > 64 || typeof p.value !== "boolean") return null;
  if (!p.value) return { target: p.target, value: false };
  const span = p.span === undefined ? "always" : p.span;
  if (span !== "always" && span !== "day" && span !== "week" && span !== "month") return null;
  return { target: p.target, value: true, span };
}

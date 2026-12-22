import type { Id, PresenceMode, Settings } from "./types";

export const isMode = (v: unknown): v is PresenceMode => v === "focus" || v === "dnd";

// Whether a message from this person stays quiet because of the status the reader has on (Settings.mode). Do Not Disturb keeps
// everything quiet; Focus lets through the people they marked as favourites, and anyone who names them.
export function modeQuiets(settings: Settings, favorites: readonly Id[] | undefined, from: Id, named: boolean): boolean {
  if (settings.mode === "dnd") return true;
  if (settings.mode === "focus") return !named && !favorites?.includes(from);
  return false;
}

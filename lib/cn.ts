import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Merging is worked out once per distinct set of classes and remembered. Parley draws far more distinct sets than the
// default memory of 500 holds (each screen, row and button state is one), so going back to a screen merged them all
// over again: a bigger memory keeps every screen's.
const merge = extendTailwindMerge({ cacheSize: 6000 });

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}

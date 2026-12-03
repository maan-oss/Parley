// Numbers the app's style rules need that only script knows: how tall the keyboard is and what it leaves of the window
// (--kb, --vvh, --vvt), how tall the message box and the emoji panel are and where the panel stands, how far the toasts
// are lifted.
//
// They were set on <html>. A custom property there is handed down to every element, so each change made the browser work
// out the whole page's style again before it could draw the next frame: tens of milliseconds on a phone, at the very start
// of the keyboard's rise, at each line the message box grew by, as a chat opened. Now each is given straight to the few
// parts that use it, through one rule of its own (lib/keyboard-viewport.ts builds it, in <head>), and isn't handed down
// (registered, inherits: false), so only those parts are styled again.
//
// A part that reads one of these with var() must match PAGE_VARS_SELECTOR; mark it data-page-vars if nothing else does.

export const PAGE_VARS = ["--kb", "--vvh", "--vvt", "--composer-h", "--ekb", "--ekb-x", "--ekb-w", "--toast-lift", "--list-reserve"];

export const PAGE_VARS_SELECTOR =
  "[data-shell-ready],[data-composer-root],[data-emoji-dock],.fixed.inset-0,.h-dvh,.h-screen,.min-h-dvh,[role=dialog].glass-strong,[data-page-vars]";

type Vars = { __pageVar?: (name: string, value: string | null) => void; __pageVars?: Record<string, string> };

export function setPageVar(name: string, value: string | null) {
  const w = window as unknown as Vars;
  if (w.__pageVar) w.__pageVar(name, value);
  else if (value === null) document.documentElement.style.removeProperty(name);
  else document.documentElement.style.setProperty(name, value);
}

export function pageVar(name: string): string {
  const w = window as unknown as Vars;
  return w.__pageVars ? (w.__pageVars[name] ?? "") : document.documentElement.style.getPropertyValue(name);
}

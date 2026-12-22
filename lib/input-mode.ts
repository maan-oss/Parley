// Which kind of input the person used last: a pointer (a mouse, a finger, a pen) or the keyboard. A focus ring is for the
// keyboard. After a press it is hidden: a sheet or a menu that hands focus back to the row that opened it would otherwise
// leave a dark ring on that row, which reads as a stuck outline. globals.css hides the ring while html[data-input="pointer"].
// Only the keys that move from one thing to the next bring it back: Escape and Enter close and choose, and with them counted,
// typing a name in a sheet and closing it left a ring on the row behind.

const KEYS = new Set(["Tab", "Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export function trackInputMode(): () => void {
  const set = (mode: "pointer" | "keyboard") => {
    document.documentElement.dataset.input = mode;
  };
  const onPointer = () => set("pointer");
  const onKey = (e: KeyboardEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey && KEYS.has(e.key) && (e.key === "Tab" || !(e.target as HTMLElement | null)?.closest?.("input, textarea, [contenteditable]"))) set("keyboard");
  };
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("keydown", onKey, true);
  return () => {
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("keydown", onKey, true);
  };
}

// Which kind of input the person used last: a pointer (a mouse, a finger, a pen) or the keyboard. A focus ring is for the
// keyboard. After a press it is hidden: a sheet or a menu that hands focus back to the row that opened it would otherwise
// leave a dark ring on that row, which reads as a stuck outline. globals.css hides the ring while html[data-input="pointer"].
// The keyboard brings it back on its next key.

const KEYS = new Set(["Tab", "Enter", " ", "Escape", "Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export function trackInputMode(): () => void {
  const set = (mode: "pointer" | "keyboard") => {
    document.documentElement.dataset.input = mode;
  };
  const onPointer = () => set("pointer");
  const onKey = (e: KeyboardEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey && KEYS.has(e.key)) set("keyboard");
  };
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("keydown", onKey, true);
  return () => {
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("keydown", onKey, true);
  };
}

"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { Check } from "lucide-react";
import { saveOpened } from "@/lib/save-media";
import { DownloadRing } from "./media-preview";
import { popSpring } from "./motion";
import { useReduceMotion } from "./ui";

// Saving a file from the viewer or a chat. The page reads the file itself (saveOpened), so the button can show it coming
// down: a ring that fills (it turns while the size isn't known), then a tick that pops up for a moment once the file is on
// the device. If the page can't read it, the browser saves the link itself, as it did before.
export type SaveState = { phase: "idle" } | { phase: "saving"; progress: number } | { phase: "done" };

export function useSaveFile(): readonly [SaveState, (href: string, name?: string) => Promise<void>] {
  const [state, setState] = useState<SaveState>({ phase: "idle" });
  const busy = useRef(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const save = useCallback(async (href: string, name = "") => {
    if (busy.current) return;
    busy.current = true;
    window.clearTimeout(timer.current);
    setState({ phase: "saving", progress: 0 });
    const ok = await saveOpened(href, name, (fraction) => {
      const progress = fraction ?? 0;
      // Only a change of a percent or more redraws the ring: a large file reports many small steps.
      setState((s) => (s.phase === "saving" && Math.abs(s.progress - progress) < 0.01 ? s : { phase: "saving", progress }));
    });
    busy.current = false;
    if (!ok) {
      setState({ phase: "idle" });
      const a = document.createElement("a");
      a.href = href;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      return;
    }
    setState({ phase: "done" });
    timer.current = window.setTimeout(() => setState({ phase: "idle" }), 1600);
  }, []);
  return [state, save] as const;
}

// The icon of a save button: `icon` at rest, the ring while the file comes down, the tick once it is saved.
export function SaveGlyph({ state, icon, iconSize = 20, size = 40, className }: { state: SaveState; icon: ReactNode; iconSize?: number; size?: number; className?: string }) {
  const reduce = useReduceMotion();
  if (state.phase === "saving") return <DownloadRing value={state.progress} size={size} className={className} />;
  return (
    <motion.span
      key={state.phase}
      initial={reduce || state.phase === "idle" ? false : { opacity: 0, transform: "scale(0.4)" }}
      animate={{ opacity: 1, transform: "scale(1)" }}
      transition={reduce ? { duration: 0 } : popSpring}
      className="inline-flex"
    >
      {state.phase === "done" ? <Check size={iconSize} strokeWidth={2.2} /> : icon}
    </motion.span>
  );
}

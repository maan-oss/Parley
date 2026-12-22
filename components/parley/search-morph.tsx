"use client";

import { useEffect, useLayoutEffect, useRef, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { animate, usePresence } from "motion/react";
import { Ellipsis, Search, X } from "lucide-react";
import { useReduceMotion } from "./ui";
import { cn } from "@/lib/cn";

// A search that is a round key until it is wanted. Pressed, the key stretches across the bar into the field, its glass staying
// one piece, while the mark in the key beside it blurs into a cross; closed, the field draws back into the key, a touch past
// its size, and settles. Used where search is a key in a bar: Settings, and a chat's and a channel's top bar.
//
// `was`: the mark on the key that becomes the cross. `solo`: the search had no key of its own on screen (it was in the ⋯ menu),
// so the key it grows from comes into being beside that one. `onStep` follows it, 0 to 1, for what else moves with it.
const KEY = 44;
const GAP = 8;

export function SearchMorph({
  onClose,
  closeLabel,
  was = <Ellipsis size={20} strokeWidth={1.9} />,
  solo = false,
  still = false,
  glass,
  onStep,
  inputRef,
  children,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & {
  onClose: () => void;
  closeLabel: string;
  was?: ReactNode;
  solo?: boolean;
  still?: boolean;
  glass: string;
  onStep?: (p: number) => void;
  inputRef?: Ref<HTMLInputElement>;
  children?: ReactNode;
}) {
  const reduce = useReduceMotion();
  const [present, gone] = usePresence();
  const row = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLLabelElement>(null);
  const at = useRef(0);
  const clock = useRef<{ stop: () => void } | null>(null);
  const step = useRef(onStep);
  useEffect(() => {
    step.current = onStep;
  });
  const paint = (p: number) => {
    at.current = p;
    const f = field.current;
    const r = row.current;
    if (!f || !r) return;
    const full = r.clientWidth - KEY - GAP;
    // It may pass its size a little either way, never so far that the key loses its round.
    f.style.width = `${Math.max(KEY - 7, KEY + (full - KEY) * p).toFixed(2)}px`;
    const k = Math.min(1, Math.max(0, p));
    r.style.setProperty("--m", k.toFixed(3));
    // The words come into focus over the second half, the cross as the old mark goes.
    r.style.setProperty("--words", Math.min(1, Math.max(0, (k - 0.35) / 0.5)).toFixed(3));
    if (solo) f.style.opacity = String(Math.min(1, k * 7));
    step.current?.(k);
  };
  useLayoutEffect(() => {
    if (still || reduce) paint(1);
    else {
      paint(0);
      clock.current = animate(0, 1, { type: "spring", visualDuration: 0.34, bounce: 0.2, onUpdate: paint });
    }
    const ro = new ResizeObserver(() => paint(at.current));
    ro.observe(row.current!);
    return () => {
      clock.current?.stop();
      ro.disconnect();
    };
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    if (reduce) return void gone?.();
    clock.current = animate(at.current, 0, { type: "spring", visualDuration: 0.26, bounce: 0.24, onUpdate: paint, onComplete: () => gone?.() });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  return (
    <div ref={row} data-search-morph className="search-morph relative flex h-11 min-w-0 flex-1 items-center justify-end" style={{ gap: GAP }}>
      <label ref={field} data-search-field className={cn(glass, "flex h-11 shrink-0 items-center overflow-hidden rounded-full ps-[12.5px]")} style={{ width: KEY }}>
        <Search size={19} strokeWidth={1.9} className="shrink-0" aria-hidden />
        <span className="search-morph-words flex h-full min-w-0 flex-1 items-center ps-2 pe-1">
          <input ref={inputRef} autoComplete="off" enterKeyHint="search" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" {...input} />
          {children}
        </span>
      </label>
      <button type="button" aria-label={closeLabel} onClick={onClose} className={cn(glass, "relative grid size-11 shrink-0 place-items-center rounded-full text-foreground")}>
        <span aria-hidden className="search-morph-was absolute grid place-items-center">
          {was}
        </span>
        <X size={20} strokeWidth={2.1} className="search-morph-x" aria-hidden />
      </button>
    </div>
  );
}

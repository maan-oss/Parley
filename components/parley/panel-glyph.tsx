import { useLayoutEffect, useRef } from "react";

// The panel glyph for a side bar's button: a rounded panel, its divider, and a chevron in the main part. Drawn as filled shapes,
// so the divider meets the frame with no gaps. `open` is the state the button shows: open, the divider stands at its full height
// and the chevron points in (left, the way the panel folds); closed, the divider shortens and slides toward the edge and the
// chevron points out. A change of state plays the same motion as Kimi's toggle: the divider takes 0.2 s, and the chevron fades in
// small, grows and slides in over about half a second. The first render is never animated.
export function PanelGlyph({ size = 24, open = true, chevron = "always", className }: { size?: number; open?: boolean; chevron?: "always" | "hover"; className?: string }) {
  const bar = useRef<SVGRectElement>(null);
  const tick = useRef<SVGGElement>(null);
  const shown = useRef(open);

  useLayoutEffect(() => {
    if (shown.current === open) return;
    const was = shown.current;
    shown.current = open;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const turn = (o: boolean) => (o ? "rotate(180deg)" : "rotate(0deg)");
    const bars = (o: boolean) => (o ? "none" : "translate(-1.6px, 0) scaleY(0.5)");
    // The divider: 0.2 s, linear, as Kimi's divider.
    bar.current?.animate([{ transform: bars(was) }, { transform: bars(open) }], { duration: 200, easing: "linear" });
    // The chevron: the old one fades out, then the new one appears small and faint, grows to full size and slides in from the
    // right. The offsets are times over the whole 623 ms (90 ms out, then Kimi's 533 ms in).
    const total = 623;
    const at = (ms: number) => ms / total;
    tick.current?.animate(
      [
        { transform: `${turn(was)} scale(1)`, opacity: 1, offset: 0 },
        { transform: `${turn(was)} scale(0.6)`, opacity: 0, offset: at(90) },
        { transform: `translate(2.6px, 0) ${turn(open)} scale(0.6)`, opacity: 0, offset: at(90) },
        { transform: `translate(2.6px, 0) ${turn(open)} scale(0.6)`, opacity: 1, offset: at(134) },
        { transform: `translate(1.66px, 0) ${turn(open)} scale(1)`, opacity: 1, offset: at(312) },
        { transform: `translate(0px, 0) ${turn(open)} scale(1)`, opacity: 1, offset: 1 },
      ],
      { duration: total, easing: "linear" },
    );
  }, [open]);

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M7 4H17A4 4 0 0 1 21 8V16A4 4 0 0 1 17 20H7A4 4 0 0 1 3 16V8A4 4 0 0 1 7 4ZM7 5.6A2.4 2.4 0 0 0 4.6 8V16A2.4 2.4 0 0 0 7 18.4H17A2.4 2.4 0 0 0 19.4 16V8A2.4 2.4 0 0 0 17 5.6H7Z" />
      <rect
        ref={bar}
        x="9.2"
        y="4"
        width="1.6"
        height="16"
        fill="currentColor"
        style={{ transform: open ? "none" : "translate(-1.6px, 0) scaleY(0.5)", transformBox: "fill-box", transformOrigin: "center" }}
      />
      <g transform="translate(13.6 12)">
        <g
          ref={tick}
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transformOrigin: "0 0" }}
          className={chevron === "hover" ? "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" : undefined}
        >
          <path d="M -1.2 -2.6 L 1.2 0 L -1.2 2.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

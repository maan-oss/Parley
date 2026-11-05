// The panel glyph for a side bar's button: a rounded panel with a divider on the side the bar sits, and a chevron in the main part.
// Drawn as filled shapes, so the divider meets the frame with no gaps. The chevron sits 2.4 units clear of the divider, so it never
// touches the line. `side` is the edge the bar is on, and the glyph mirrors with it. `chevron` "hover" shows the chevron only while
// the button is hovered or keyboard-focused, and always on a touch screen, which has no hover: the button carries the `group`
// class for the first, and the `pointer-coarse` variant does the second.
// `open` is the state the button shows. The chevron points the way the bar folds on a click: open, toward the edge it folds to
// (left on a start-side bar, right on an end-side bar); closed, the other way. A change of state moves the line and the chevron
// together, so the chevron pushes the line along and the gap stays. Reduced motion turns this off.
// Right-to-left, the caller mirrors the whole glyph in CSS.

// How far the line and the chevron travel together, in the glyph's own units (the frame is 24 across).
const PUSH = 3;
// The line and the chevron move on the pane's own 400 ms and curve (ChatsFrame's divider, browser-pane.tsx), so the glyph moves
// with the bar it stands for.
const MOVE = "transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
// The arrow turns over on a curve that is slow at its start and end, so it turns while the line is travelling rather than in
// the first instant; on the fast curve above it would snap to a bar and back.
const FLIP = "transition-transform duration-[400ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";

export function PanelGlyph({
  size = 24,
  open = true,
  side = "start",
  chevron = "always",
  className,
}: {
  size?: number;
  open?: boolean;
  side?: "start" | "end";
  chevron?: "always" | "hover";
  className?: string;
}) {
  const start = side === "start";
  // The divider stands on the bar's own edge. The chevron sits in the main part, beside it: the main part runs from the
  // divider's far side to the frame's inner edge, and the chevron is centred in it.
  const divider = start ? 9.2 : 13.2;
  const chevronX = start ? 15.3 : 8.7;
  // Closed, the bar has slid toward its own edge, and the line and the chevron go with it.
  const shift = open ? 0 : start ? -PUSH : PUSH;
  // The chevron points toward the edge the bar folds to: open, left on a start-side bar and right on an end-side bar; closed,
  // the other way.
  const flip = start === open ? -1 : 1;

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M7 4H17A4 4 0 0 1 21 8V16A4 4 0 0 1 17 20H7A4 4 0 0 1 3 16V8A4 4 0 0 1 7 4ZM7 5.6A2.4 2.4 0 0 0 4.6 8V16A2.4 2.4 0 0 0 7 18.4H17A2.4 2.4 0 0 0 19.4 16V8A2.4 2.4 0 0 0 17 5.6H7Z"
      />
      <g className={MOVE} style={{ transform: `translate(${shift}px, 0)` }}>
        <rect x={divider} y="4" width="1.6" height="16" fill="currentColor" />
        <g
          className={
            chevron === "hover"
              ? "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none"
              : undefined
          }
        >
          <g transform={`translate(${chevronX} 12)`}>
            <g className={FLIP} style={{ transform: `scaleX(${flip})`, transformOrigin: "0 0" }}>
              <path d="M -1.2 -2.6 L 1.2 0 L -1.2 2.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

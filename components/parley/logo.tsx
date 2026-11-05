import { MARK } from "./mark";

// The Parley mark (see mark.ts): black, through the --logo token. Kept apart from ui.tsx so the marketing pages can draw
// it without loading the app's state, encryption and sync code that ui.tsx's other parts pull in.
export function Logo({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} width={size} height={Math.round((size * MARK.height) / MARK.width)} aria-hidden className={className}>
      <path d={MARK.d} fill="var(--logo)" fillRule="evenodd" />
    </svg>
  );
}

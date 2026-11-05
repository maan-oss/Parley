// The panel glyph for a side bar's button: a rounded panel with its divider. It is drawn as filled shapes, not strokes, so the
// divider meets the panel's frame without overlapping lines (strokes that met there left white gaps). An arrow can show always
// (`arrow`), or only while the button is hovered or focused (`arrowOnHover`, read from a `group` on the button).
export function PanelGlyph({ size = 24, arrow = null, arrowOnHover = false, className }: { size?: number; arrow?: "left" | "right" | null; arrowOnHover?: boolean; className?: string }) {
  const chevron = arrow === "left" ? "M16.4 10.1 14.5 12 16.4 13.9" : arrow === "right" ? "M13.6 10.1 15.5 12 13.6 13.9" : null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M7 4H17A4 4 0 0 1 21 8V16A4 4 0 0 1 17 20H7A4 4 0 0 1 3 16V8A4 4 0 0 1 7 4ZM7 5.6A2.4 2.4 0 0 0 4.6 8V16A2.4 2.4 0 0 0 7 18.4H17A2.4 2.4 0 0 0 19.4 16V8A2.4 2.4 0 0 0 17 5.6H7Z" />
      <rect x="9.2" y="4" width="1.6" height="16" fill="currentColor" />
      {chevron && (
        <g className={arrowOnHover ? "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" : undefined}>
          <path d={chevron} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

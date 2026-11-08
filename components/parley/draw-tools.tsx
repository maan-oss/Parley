// The six drawing tools of the photo editor. Each is a cut-out of a drawn object, standing on the shelf with its tip down.
// The parts that take the chosen ink (the pen body, the marker and highlighter barrels) are tinted through a mask: the ink sits
// in the colour and the shading stays. The tool in hand lifts, tilts and glows in the ink; the rest of the shelf is greyed back.

export type DrawArtKind = "pen" | "marker" | "highlighter" | "ruler" | "eraser" | "lasso";

const BASE = "/draw-tools";

const TINT: Partial<Record<DrawArtKind, string>> = {
  pen: `${BASE}/pen-tint.png`,
  marker: `${BASE}/marker-tint.png`,
  highlighter: `${BASE}/highlighter-tint.png`,
};

export function DrawToolArt({ kind, ink, on }: { kind: DrawArtKind; ink: string; on: boolean }) {
  const tint = TINT[kind];
  return (
    <span
      aria-hidden
      className="relative flex w-fit transition-[filter,opacity,transform] duration-200 ease-out motion-reduce:transition-none"
      style={{
        filter: on
          ? `drop-shadow(0 0 7px ${ink}) drop-shadow(0 6px 5px rgb(0 0 0 / 0.5))`
          : "saturate(0.45) brightness(0.88) drop-shadow(0 2px 2px rgb(0 0 0 / 0.45))",
        opacity: on ? 1 : 0.9,
        transform: on ? "rotate(-9deg)" : "none",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed set of local cut-outs, sized by the dock */}
      <img src={`${BASE}/${kind}.png`} alt="" draggable={false} className="block h-[72px] w-auto select-none md:h-[92px]" />
      {tint && (
        <span
          className="absolute inset-0 mix-blend-color"
          style={{
            background: ink,
            maskImage: `url(${tint})`,
            WebkitMaskImage: `url(${tint})`,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      )}
    </span>
  );
}

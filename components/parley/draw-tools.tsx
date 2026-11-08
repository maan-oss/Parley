// The six drawing tools of the photo editor: cut-outs of the tools, standing with their tips up. They sit in a light capsule and
// the capsule's bottom edge crops them. The parts that take the chosen ink (the pen cone, the marker nib, the highlighter cap)
// are tinted through a mask and multiplied with the ink, so the shading stays. The tool in hand lifts and glows; the rest are greyed back.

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
      <img src={`${BASE}/${kind}.png`} alt="" draggable={false} className="block h-[100px] w-auto select-none md:h-[120px]" />
      {tint && (
        <span
          className="absolute inset-0 mix-blend-multiply"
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

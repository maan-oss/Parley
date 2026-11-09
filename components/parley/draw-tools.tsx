// The six drawing tools of the photo editor: cut-outs of the tools, standing with their tips up. They sit in a light capsule and
// the capsule's bottom edge crops them. The parts that take the chosen ink are painted in it through a mask, as Markup does:
// the very tip and the band of the pen and the marker, the cap and band of the highlighter. The tool in hand lifts straight up.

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
        filter: on ? "drop-shadow(0 7px 6px rgb(0 0 0 / 0.35))" : "drop-shadow(0 2px 2px rgb(0 0 0 / 0.25))",
        opacity: 1,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed set of local cut-outs, sized by the dock */}
      <img src={`${BASE}/${kind}.png`} alt="" draggable={false} className="block h-[104px] w-auto select-none md:h-[124px]" />
      {tint && (
        <span
          className="absolute inset-0"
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

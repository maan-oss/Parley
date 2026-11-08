import { useId, type CSSProperties, type ReactNode } from "react";

// The six drawing tools of the photo editor, drawn as the objects they are. Each stands on one shared sheet, 44 by 72, on the shelf
// line at the bottom. The writing tools point their tips down to the shelf. Solid parts take one shared gloss, so the set reads as
// one light; the eraser turns a side face into the light. The ink colour fills the parts that carry it. The tool in hand lifts,
// tilts and glows in the ink; the rest of the shelf is greyed back.

export type DrawArtKind = "pen" | "marker" | "highlighter" | "ruler" | "eraser" | "lasso";

export function DrawToolArt({ kind, ink, on }: { kind: DrawArtKind; ink: string; on: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gid = (name: string) => `dt${uid}-${name}`;
  const ref = (name: string) => `url(#${gid(name)})`;

  // A solid part: its colour first, then the gloss laid over the same outline.
  const part = (key: string, base: string, outline: (fill: string) => ReactNode) => (
    <g key={key}>
      {outline(base)}
      {outline(ref("gloss"))}
    </g>
  );

  const style: CSSProperties = {
    filter: on
      ? `drop-shadow(0 0 7px ${ink}) drop-shadow(0 6px 5px rgb(0 0 0 / 0.5))`
      : "saturate(0.3) brightness(0.72) drop-shadow(0 2px 2px rgb(0 0 0 / 0.45))",
    opacity: on ? 1 : 0.8,
    transform: on ? "rotate(-9deg)" : "none",
  };

  return (
    <svg
      viewBox="0 0 44 72"
      aria-hidden
      style={style}
      className="block h-[72px] w-[44px] overflow-visible transition-[filter,opacity,transform] duration-200 ease-out motion-reduce:transition-none md:h-[92px] md:w-[56px]"
    >
      <defs>
        <linearGradient id={gid("gloss")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.22" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.82" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={gid("graphite")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6d737d" />
          <stop offset="0.4" stopColor="#353a42" />
          <stop offset="0.85" stopColor="#1a1d22" />
          <stop offset="1" stopColor="#0f1114" />
        </linearGradient>
        <linearGradient id={gid("silver")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fdfdfe" />
          <stop offset="0.35" stopColor="#c9ced6" />
          <stop offset="0.75" stopColor="#7d8390" />
          <stop offset="1" stopColor="#3d424b" />
        </linearGradient>
        <linearGradient id={gid("paper")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fffdf4" />
          <stop offset="0.6" stopColor="#f3ecd6" />
          <stop offset="1" stopColor="#d9cda6" />
        </linearGradient>
        <linearGradient id={gid("pink")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffd6da" />
          <stop offset="0.5" stopColor="#f08a94" />
          <stop offset="1" stopColor="#c9515d" />
        </linearGradient>
        <linearGradient id={gid("sleeve")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6f97ef" />
          <stop offset="0.5" stopColor="#3e6fd8" />
          <stop offset="1" stopColor="#1f3f8c" />
        </linearGradient>
        <radialGradient id={gid("glow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={ink} stopOpacity="0.55" />
          <stop offset="0.55" stopColor={ink} stopOpacity="0.2" />
          <stop offset="1" stopColor={ink} stopOpacity="0" />
        </radialGradient>
      </defs>

      {on && <ellipse cx="22" cy="36" rx="22" ry="35" fill={ref("glow")} />}

      {kind !== "lasso" && <ellipse cx="22" cy="70.4" rx={on ? 9.5 : 11.5} ry="1.4" fill="#000000" opacity={on ? 0.2 : 0.42} />}

      {kind === "pen" && (
        <>
          {part("cap", ink, (f) => <path d="M15 25 V11.5 Q15 4.5 22 4.5 Q29 4.5 29 11.5 V25 Z" fill={f} />)}
          {part("cap-ring", ref("silver"), (f) => <rect x="14.4" y="24" width="15.2" height="2.4" rx="1" fill={f} />)}
          {part("barrel", ref("graphite"), (f) => <rect x="15.4" y="26.4" width="13.2" height="19.6" rx="1.4" fill={f} />)}
          {part("clip", ref("silver"), (f) => <rect x="27.6" y="9" width="1.8" height="16" rx="0.9" fill={f} />)}
          {part("grip-ring", ref("silver"), (f) => <rect x="15" y="45.6" width="14" height="2" rx="1" fill={f} />)}
          {part("section", ref("graphite"), (f) => <path d="M15.8 47.6 H28.2 L24.6 58.6 H19.4 Z" fill={f} />)}
          {part("collet", ref("silver"), (f) => <rect x="19" y="58.6" width="6" height="2.2" fill={f} />)}
          {part("nib", ref("silver"), (f) => <path d="M19.8 60.8 H24.2 L22 67.6 Z" fill={f} />)}
        </>
      )}

      {kind === "marker" && (
        <>
          {part("cap", ref("graphite"), (f) => <rect x="12.6" y="3" width="18.8" height="25" rx="4.6" fill={f} />)}
          {part("band", ink, (f) => <rect x="12.6" y="25.4" width="18.8" height="4.4" fill={f} />)}
          {part("barrel", ink, (f) => <rect x="12.6" y="29.8" width="18.8" height="34.2" rx="2.4" fill={f} />)}
          {part("nib", ink, (f) => <path d="M15.8 64 H28.2 L25.4 71 H18.6 Z" fill={f} />)}
        </>
      )}

      {kind === "highlighter" && (
        <>
          {part("cap", ref("graphite"), (f) => <rect x="9.6" y="3" width="24.8" height="17" rx="4.6" fill={f} />)}
          {part("band", ink, (f) => <rect x="9.6" y="18.6" width="24.8" height="4.6" fill={f} />)}
          {part("barrel", ink, (f) => <rect x="9.6" y="23.2" width="24.8" height="35.8" rx="2.6" fill={f} />)}
          {part("chisel", ink, (f) => <path d="M9.6 58 H34.4 L24.6 71 H17.4 Z" fill={f} />)}
        </>
      )}

      {kind === "ruler" && (
        <>
          {part("body", ref("paper"), (f) => <rect x="10.6" y="3.6" width="22.8" height="66" rx="2.4" fill={f} />)}
          {part("edge", ink, (f) => <rect x="31.2" y="3.6" width="2.2" height="66" rx="1" fill={f} />)}
          {Array.from({ length: 17 }, (_, i) => {
            const y = 8 + i * 3.8;
            const len = i % 4 === 0 ? 7 : 4;
            return <line key={i} x1="10.6" x2={10.6 + len} y1={y} y2={y} stroke="#3a3f48" strokeWidth="0.8" />;
          })}
        </>
      )}

      {kind === "eraser" && (
        <>
          {/* The block: top and side faces give it depth; the front is pink, wrapped in a blue sleeve at its foot. */}
          <polygon points="8,20 14,15 36,15 30,20" fill="#ffe2e6" />
          <polygon points="30,20 36,15 36,53 30,58" fill="#b5485a" />
          {part("front", ref("pink"), (f) => <rect x="8" y="20" width="22" height="38" rx="2" fill={f} />)}
          {part("sleeve", ref("sleeve"), (f) => <rect x="8" y="41" width="22" height="17" rx="2" fill={f} />)}
          <polygon points="30,41 36,36 36,53 30,58" fill="#1f3f8c" />
        </>
      )}

      {kind === "lasso" && (
        <>
          <path
            d="M22 8.5 C31.6 8.5 36.5 14.5 36.5 22.5 C36.5 31 30.2 36 22 36 C13.8 36 7.5 31 7.5 22.5 C7.5 14.5 12.4 8.5 22 8.5 Z"
            fill={ink}
            fillOpacity="0.16"
            stroke={ink}
            strokeWidth="2.2"
            strokeDasharray="2.6 2.2"
            strokeLinecap="round"
          />
          <path
            d="M22 36 C25 41.5 17.5 46 19.5 52 C21 56.5 25.5 57 26 61"
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {part("knot", ink, (f) => <circle cx="26.2" cy="62.6" r="2.4" fill={f} />)}
        </>
      )}
    </svg>
  );
}

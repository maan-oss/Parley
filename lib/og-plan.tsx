import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { OG_SIZE } from "./og-card";
import { LOGO_DATA_URL } from "./og-logo";
import { PLAN_ART, PLAN_COVER_COLOURS, PLAN_PHOTO_FIRST } from "./plan-rules";
import type { PlanLook } from "./plans";

// A plan's own link picture (app/plan/[id]/opengraph-image.tsx): the background its maker chose, full bleed, with who
// invited you, and the plan's name and time when its maker chose to show them (lib/plans.ts PlanLook). Never its own photo,
// its place or who is coming: those are sealed, and the server can't see them.
//
// Drawn once for each look and kept (a few hundred, newest kept): WhatsApp waits for the picture before it shows a link at
// all, so a picture drawn at each request made a link sent at once go bare. A plan's look is drawn as the plan is made or
// changed (lib/server/plans.ts), and a request that comes before it is ready waits a moment, then gets the card every plan
// shares (lib/og-cards.ts) rather than nothing.

const FONT_FILES = [
  { name: "Inter", file: "inter-latin-500-normal.woff", weight: 500 },
  { name: "Inter", file: "inter-latin-700-normal.woff", weight: 700 },
  { name: "Noto Sans Devanagari", file: "noto-sans-devanagari-devanagari-600-normal.woff", weight: 700 },
  { name: "Noto Sans Gujarati", file: "noto-sans-gujarati-gujarati-600-normal.woff", weight: 700 },
] as const;
let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: "normal" }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(FONT_FILES.map(async (f) => ({ name: f.name, data: await readFile(join(process.cwd(), "assets/og", f.file)), weight: f.weight, style: "normal" as const }))));

// A stock background as a JPEG the size of the card, kept once read.
const covers = new Map<number, Promise<string | null>>();
function coverJpeg(n: number): Promise<string | null> {
  let got = covers.get(n);
  if (!got) {
    got = readFile(join(process.cwd(), "public/plan-covers", `${n}.webp`))
      .then((buf) => sharp(buf).resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover", position: "attention" }).jpeg({ quality: 82 }).toBuffer())
      .then((b) => `data:image/jpeg;base64,${b.toString("base64")}`)
      .catch(() => null);
    covers.set(n, got);
  }
  return got;
}

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(Math.max(0, Math.min(255, c * k)));
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};

// The day and time in words, in the plan's own zone (English: the app fetching the picture says nothing of the reader).
function whenWords(at: number, tz?: string): string {
  try {
    const day = new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: tz }).format(at);
    const time = new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(at).replace(/\s?([ap])\.?m\.?/i, " $1m");
    return `${day} · ${time}`;
  } catch {
    return "";
  }
}

const initialOf = (name: string) => {
  const ch = [...name.trim()][0] ?? "";
  return /[\p{Script=Latin}\p{Script=Devanagari}\p{Script=Gujarati}\d]/u.test(ch) ? ch.toUpperCase() : "";
};

export async function drawPlanCard(look: PlanLook, host: string, hue: number, words: { invited: string; line: string; button: string }): Promise<Buffer> {
  const cover = look.cover;
  const photo = cover !== undefined && cover >= PLAN_PHOTO_FIRST ? await coverJpeg(cover) : null;
  const colours = cover !== undefined && cover >= PLAN_ART && cover < PLAN_PHOTO_FIRST ? PLAN_COVER_COLOURS[cover - PLAN_ART] : null;
  const ground = photo
    ? undefined
    : colours
      ? `linear-gradient(160deg, ${colours[0]} 0%, ${colours[1]} 52%, ${colours[2]} 100%)`
      : look.tint
        ? `linear-gradient(160deg, ${shade(look.tint, 1.7)} 0%, ${shade(look.tint, 1.05)} 55%, ${shade(look.tint, 0.55)} 100%)`
        : "linear-gradient(160deg, #f2385a 0%, #b12c9c 52%, #4338ca 100%)";
  const title = look.title ?? words.invited;
  const when = look.when ? whenWords(look.when, look.tz) : "";
  const under = look.title ? [words.invited, when].filter(Boolean).join("  ·  ") : words.line;
  const big = title.length > 34 ? 60 : 72;
  const res = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", ...(ground ? { backgroundImage: ground } : {}), backgroundColor: "#2a2a30", fontFamily: "Inter, Noto Sans Devanagari, Noto Sans Gujarati", color: "#fff" }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser
          <img src={photo} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height, objectFit: "cover" }} />
        )}
        {/* Dark at the foot, where the words are, as the plan's own page melts its picture into its colour. */}
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.30) 58%, rgba(0,0,0,0.72) 100%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: "100%", height: "100%", padding: "0 80px 70px", gap: 18, position: "relative" }}>
          <span style={{ fontSize: big, fontWeight: 700, letterSpacing: -2, lineHeight: 1.04, maxWidth: 1000, textShadow: "0 2px 24px rgba(0,0,0,0.35)" }}>{title}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", width: 54, height: 54, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundImage: `linear-gradient(135deg, hsl(${hue}, 70%, 62%), hsl(${hue + 40}, 65%, 42%))`, boxShadow: "0 0 0 3px rgba(255,255,255,0.9)" }}>
              <span style={{ fontSize: 24, fontWeight: 700 }}>{initialOf(host)}</span>
            </div>
            <span style={{ fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.88)", maxWidth: 780 }}>{under}</span>
          </div>
        </div>
        {/* Whose link it is, small at the top: Parley's mark on frosted white, and the way in. */}
        <div style={{ display: "flex", position: "absolute", top: 56, left: 80, alignItems: "center", gap: 12, padding: "10px 20px 10px 14px", borderRadius: 999, background: "rgba(255,255,255,0.9)", color: "#1f1d1a" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
          <img src={LOGO_DATA_URL} width={26} height={30} alt="" />
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>{words.button}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
  return sharp(Buffer.from(await res.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

// ----- Kept, by plan and look -----

const kept = new Map<string, Promise<Buffer | null>>();
const KEEP = 400;
export const lookKey = (id: string, look: PlanLook, host: string) => `${id}|${host}|${JSON.stringify(look)}`;

export function planCardFor(id: string, look: PlanLook, host: string, hue: number, words: { invited: string; line: string; button: string }): Promise<Buffer | null> {
  const key = lookKey(id, look, host);
  let got = kept.get(key);
  if (!got) {
    // One kept per plan: the one for its last look replaces any before it.
    for (const k of kept.keys()) if (k.startsWith(`${id}|`)) kept.delete(k);
    if (kept.size >= KEEP) kept.delete(kept.keys().next().value as string);
    got = drawPlanCard(look, host, hue, words).catch((e: unknown) => {
      console.error("plan card", id, e instanceof Error ? e.message : e);
      return null;
    });
    kept.set(key, got);
    void got.then((b) => b === null && kept.delete(key));
  }
  return got;
}

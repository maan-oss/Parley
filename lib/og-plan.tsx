import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { OG_SIZE } from "./og-card";
import { LOGO_DATA_URL } from "./og-logo";
import { PLAN_ART, PLAN_COVER_COLOURS, PLAN_PHOTO_FIRST } from "./plan-rules";
import type { PlanLook } from "./plans";
import { inviteStyle, recolour, rgbOf, type Effect } from "./invite-scenes";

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
    return `${day} at ${time}`;
  } catch {
    return "";
  }
}

const initialOf = (name: string) => {
  const ch = [...name.trim()][0] ?? "";
  return /[\p{Script=Latin}\p{Script=Devanagari}\p{Script=Gujarati}\d]/u.test(ch) ? ch.toUpperCase() : "";
};

type CardWords = { invited: string; youre: string; line: string; button: string };

// Parley's mark in white, for the top of the card over the picture.
const LOGO_WHITE = `data:image/svg+xml;base64,${Buffer.from(Buffer.from(LOGO_DATA_URL.split(",")[1], "base64").toString().replace('fill="#000"', 'fill="#fff"')).toString("base64")}`;
// Lucide's calendar, in white, before the day and time.
const CALENDAR = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>').toString("base64")}`;

const CALENDAR_INK = `data:image/svg+xml;base64,${Buffer.from(Buffer.from(CALENDAR.split(",")[1], "base64").toString().replace('stroke="#fff"', 'stroke="#33241a"')).toString("base64")}`;

// What moves over an invite, caught at one moment (scripts/invite-cards.mjs draws them from lib/invite-scenes.ts): laid over the card's picture,
// in the colour its maker chose where that is the colour of the whole of it.
const DYED = new Set<Effect>(["petals", "hearts", "confetti", "balloons"]);
const overlays = new Map<string, Promise<string | null>>();
function overlay(fx: Effect, style: number, shade?: string): Promise<string | null> {
  if (fx === "none") return Promise.resolve(null);
  const to = shade && DYED.has(fx) ? shade : "";
  const at = `${fx}|${style}|${to}`;
  let got = overlays.get(at);
  if (!got) {
    got = readFile(join(process.cwd(), "assets/og/fx", `${fx}.webp`))
      .then(async (file) => {
        const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        if (to) recolour(new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), rgbOf(to));
        // It thins to almost nothing where the words are, so they are read at the size a chat shows a card.
        if (style < 2)
          for (let y = 0; y < info.height; y++)
            for (let x = 0; x < info.width; x++) {
              const [u, v] = [x / info.width, y / info.height];
              const far = style === 1 ? Math.hypot((u - 0.5) / 0.46, (v - 0.52) / 0.44) : Math.max((0.5 - v) / 0.12 + 1, (u - 0.74) / 0.12 + 1);
              const mark = style === 0 && u < 0.24 && v < 0.2;
              const k = mark ? 0.07 : Math.max(0.07, Math.min(1, (far - 0.86) / 0.26));
              if (k < 1) data[(y * info.width + x) * 4 + 3] *= k;
            }
        return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 3 }).toBuffer();
      })
      .then((b) => `data:image/png;base64,${b.toString("base64")}`)
      .catch(() => null);
    if (overlays.size > 24) overlays.clear();
    overlays.set(at, got);
  }
  return got;
}

// A picture made the card's size and turned the right way up, with nothing else of its file; null when it isn't one.
export async function framed(file: Buffer): Promise<Buffer | null> {
  try {
    return await sharp(file, { limitInputPixels: 50_000_000 }).rotate().resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover" }).jpeg({ quality: 86 }).toBuffer();
  } catch {
    return null;
  }
}

// The faces a plan's name can be set in (plan-parts.tsx PLAN_FONT_CLASS), each read when a card first wants it.
const TITLE_FONTS: Record<number, { files: string[]; weight: 400 | 700; italic?: boolean; size: number; track: number; lead?: number; upper?: boolean }> = {
  1: { files: ["invite-11-latin"], weight: 400, size: 1, track: -0.01 },
  2: { files: [], weight: 700, size: 0.94, track: -0.03, upper: true },
  4: { files: ["invite-4-latin"], weight: 400, size: 1.26, track: 0, lead: 1.08 },
  5: { files: ["invite-5-latin"], weight: 700, size: 0.86, track: 0.01 },
  6: { files: ["invite-6-latin"], weight: 700, italic: true, size: 1, track: -0.01 },
  7: { files: ["invite-7-latin", "invite-7-devanagari"], weight: 400, size: 1.02, track: -0.005 },
  8: { files: ["invite-8-latin", "invite-8-devanagari"], weight: 400, size: 1, track: 0 },
  9: { files: ["invite-9-latin", "invite-9-gujarati"], weight: 700, size: 1, track: -0.02 },
  10: { files: ["invite-10-latin"], weight: 400, size: 1, track: -0.005 },
  11: { files: ["invite-11-latin"], weight: 400, size: 1, track: 0.005 },
};
const faces = new Map<string, Promise<Buffer>>();
const face = (file: string) => {
  let got = faces.get(file);
  if (!got) faces.set(file, (got = readFile(join(process.cwd(), "assets/og", `${file}.woff`))));
  return got;
};
const PLAIN = "Inter, Noto Sans Devanagari, Noto Sans Gujarati";

// The inks (globals.css .invite-gold and the rest). On paper they are deeper, to be read there.
const INKS: Record<number, { air: string; paper: string }> = {
  1: { air: "linear-gradient(180deg, #fff3cf 8%, #f0cd7b 46%, #cf9a40 100%)", paper: "linear-gradient(180deg, #b8862f 0%, #8a5f17 100%)" },
  2: { air: "linear-gradient(180deg, #ffe9ee 10%, #ffb3c4 55%, #ff8ba6 100%)", paper: "linear-gradient(180deg, #c2456a 0%, #962747 100%)" },
  3: { air: "linear-gradient(180deg, #fbeed3 0%, #fbeed3 100%)", paper: "linear-gradient(180deg, #6b4a2c 0%, #4a3019 100%)" },
};

// Hindi and Gujarati letters join and stack, which Satori doesn't do (it drew अर्जुन with its marks apart): words with any of them are set by
// Pango instead (sharp's text), as a picture with nothing behind it, in the same faces. `ink`: a colour, or one of INKS' gradients from top to foot.
const JOINED = /[\u0900-\u097f\u0a80-\u0aff\ua8e0-\ua8ff]/;
interface Set { src: string; w: number; h: number }
async function set(text: string, o: { size: number; width: number; middle: boolean; ink: string; font?: number }): Promise<Set | null> {
  const gujarati = /[\u0a80-\u0aff]/.test(text);
  const [file, family] =
    o.font === 9 ? ["invite-9", "Baloo Bhai 2"] : o.font === 7 && !gujarati ? ["invite-7", "Rozha One"] : o.font === 8 && !gujarati ? ["invite-8", "Yatra One"] : gujarati ? ["noto-gujarati", "Card Gujarati"] : ["noto-devanagari", "Card Devanagari"];
  try {
    const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // Twice the size and brought down, so its edges are as fine as Satori's.
    const { data, info } = await sharp({ text: { text: `<span foreground="#ffffff">${safe}</span>`, font: `${family} ${Math.round(o.size * 2)}`, fontfile: join(process.cwd(), "assets/og", `${file}.ttf`), width: o.width * 2, align: o.middle ? "centre" : "left", rgba: true, dpi: 72, wrap: "word" } })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const stops = [...o.ink.matchAll(/#([0-9a-f]{6})(?: (\d+)%)?/gi)].map((m, i, all) => ({ at: m[2] ? Number(m[2]) / 100 : all.length > 1 ? i / (all.length - 1) : 0, c: rgbOf(`#${m[1]}`) }));
    for (let y = 0; y < info.height; y++) {
      const k = y / Math.max(1, info.height - 1);
      const next = Math.max(1, stops.findIndex((s) => s.at >= k));
      const [a, b] = stops.length < 2 ? [stops[0], stops[0]] : [stops[next - 1], stops[next] ?? stops[next - 1]];
      const p = b.at > a.at ? Math.max(0, Math.min(1, (k - a.at) / (b.at - a.at))) : 0;
      for (let x = 0; x < info.width; x++) for (let c = 0; c < 3; c++) data[(y * info.width + x) * 4 + c] = Math.round(a.c[c] + (b.c[c] - a.c[c]) * p);
    }
    const png = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
    return { src: `data:image/png;base64,${png.toString("base64")}`, w: Math.round(info.width / 2), h: Math.round(info.height / 2) };
  } catch {
    return null;
  }
}

// The card, 1200 by 630: the plan's background full bleed (or a picture of its maker's own), with what falls over it. Three ways to be laid
// out: the words at the foot on one left edge, 72 in; everything in the middle, as an invitation is; or on a card of paper of its own.
export async function drawPlanCard(look: PlanLook, host: string, hue: number, words: CardWords, picture?: Buffer | null): Promise<Buffer> {
  const cover = look.cover;
  const photo = picture ? `data:image/jpeg;base64,${picture.toString("base64")}` : cover !== undefined && cover >= PLAN_PHOTO_FIRST ? await coverJpeg(cover) : null;
  const colours = !photo && cover !== undefined && cover >= PLAN_ART && cover < PLAN_PHOTO_FIRST ? PLAN_COVER_COLOURS[cover - PLAN_ART] : null;
  const ground = photo
    ? undefined
    : colours
      ? `linear-gradient(160deg, ${colours[0]} 0%, ${colours[1]} 52%, ${colours[2]} 100%)`
      : look.tint
        ? `linear-gradient(160deg, ${shade(look.tint, 1.7)} 0%, ${shade(look.tint, 1.05)} 55%, ${shade(look.tint, 0.55)} 100%)`
        : "linear-gradient(160deg, #f2385a 0%, #b12c9c 52%, #4338ca 100%)";
  const style = look.style ?? 0;
  const worn = inviteStyle({ cover: cover ?? 0, fx: look.fx }, cover === undefined);
  const over = worn ? await overlay(worn.fx, style, look.shade) : null;
  const paper = style === 2;
  const title = look.title ?? words.youre;
  const when = look.title && look.when ? whenWords(look.when, look.tz) : "";
  // What its maker wrote for it; with nothing written and no time shown, a line saying what the link opens.
  const line = look.line ?? (when ? "" : words.line);
  const titled = TITLE_FONTS[look.font ?? 0];
  const files = titled && look.font !== 9 ? await Promise.all(titled.files.filter((f) => f.endsWith("latin")).map(async (f, i) => ({ name: `Title${i}`, data: await face(f), weight: titled.weight, style: "normal" as const }))) : [];
  const wide = [...title].length;
  const big = Math.round((wide > 60 ? 46 : wide > 40 ? 56 : wide > 24 ? 68 : style === 0 ? 80 : 86) * (titled?.size ?? 1) * (paper ? 0.86 : 1));
  const ink = INKS[look.ink ?? 0];
  const dark = "#33241a";
  const initial = initialOf(host);
  const plain = paper ? dark : "#ffffff";
  const middle = style !== 0;
  // The words that are set as pictures: the name, who invited you, and its maker's own line.
  const [nameSet, whoSet, lineSet] = await Promise.all([
    JOINED.test(title) || look.font === 9 ? set(title, { size: big * 0.94, width: middle ? (paper ? 660 : 960) : 1040, middle, ink: ink ? (paper ? ink.paper : ink.air) : plain, font: look.font }) : null,
    JOINED.test(words.invited) ? set(words.invited, { size: paper ? 25 : 29, width: 900, middle, ink: plain }) : null,
    JOINED.test(line) ? set(line, { size: paper ? 23 : 27, width: paper ? 620 : 900, middle, ink: plain }) : null,
  ]);
  // eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser
  const shown = (s: Set, top = 0, faint = 1) => <img src={s.src} width={s.w} height={s.h} alt="" style={{ marginTop: top, opacity: faint }} />;
  const invited = (size: number, color: string) => (whoSet ? shown(whoSet) : <span style={{ fontSize: size, fontWeight: 500, color }}>{words.invited}</span>);
  const said = (top: number, size: number, color: string, wide: number) => (!line ? null : lineSet ? shown(lineSet, top, 0.88) : <span style={{ marginTop: top, fontSize: size, fontWeight: 500, color, maxWidth: wide }}>{line}</span>);
  const named = nameSet ? (
    <div style={{ display: "flex", paddingBottom: 6 }}>{shown(nameSet)}</div>
  ) : (
    <span
      style={{
        fontSize: big,
        fontFamily: `${files.map((f) => `${f.name}, `).join("")}${PLAIN}`,
        fontWeight: titled?.weight ?? 700,
        letterSpacing: big * (titled?.track ?? -0.032),
        lineHeight: titled?.lead ?? 1.05,
        textAlign: style === 0 ? "left" : "center",
        maxWidth: style === 0 ? 1040 : paper ? 660 : 960,
        // (Satori cuts a gradient's letters at the line's own box: room for the ones that hang below it.)
        paddingBottom: big * 0.12,
        ...(titled?.upper ? { textTransform: "uppercase" as const } : {}),
        ...(ink ? { backgroundImage: paper ? ink.paper : ink.air, backgroundClip: "text", color: "transparent" } : { color: paper ? dark : "#fff" }),
      }}
    >
      {title}
    </span>
  );
  const who = (size: number) => (
    <div style={{ display: "flex", width: size, height: size, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundImage: `linear-gradient(135deg, hsl(${hue}, 72%, 64%), hsl(${hue + 36}, 66%, 44%))`, border: `3px solid ${paper ? "#fff" : "rgba(255,255,255,0.92)"}`, color: "#fff" }}>
      <span style={{ fontSize: size * 0.43, fontWeight: 700, marginTop: -1 }}>{initial}</span>
    </div>
  );
  const mark = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
      <img src={LOGO_WHITE} width={32} height={36} alt="" />
      <span style={{ marginLeft: 14, fontSize: 30, fontWeight: 700, letterSpacing: -0.6 }}>Parley</span>
    </>
  );
  const time = when && (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
      <img src={paper ? CALENDAR_INK : CALENDAR} width={paper ? 25 : 30} height={paper ? 25 : 30} alt="" />
      <span style={{ fontSize: paper ? 26 : 30, fontWeight: 500, color: paper ? dark : "rgba(255,255,255,0.94)" }}>{when}</span>
    </div>
  );
  const res = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", ...(ground ? { backgroundImage: ground } : {}), backgroundColor: "#2a2a30", fontFamily: PLAIN, color: "#fff" }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser
          <img src={photo} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height, objectFit: "cover" }} />
        )}
        {style === 1 && <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundImage: "radial-gradient(ellipse 62% 74% at 50% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.44) 52%, rgba(0,0,0,0.14) 100%)" }} />}
        {style === 0 && <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.42) 66%, rgba(0,0,0,0.78) 100%)" }} />}
        {over && (
          // eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser
          <img src={over} alt="" width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: "absolute", top: 0, left: 0, width: OG_SIZE.width, height: OG_SIZE.height }} />
        )}
        {style === 0 && (
          <>
            <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(180deg, rgba(0,0,0,0) 46%, rgba(0,0,0,0.46) 100%)" }} />
            <div style={{ display: "flex", position: "absolute", top: 60, left: 72, alignItems: "center" }}>{mark}</div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", width: "100%", height: "100%", padding: "0 72px 60px", position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                {who(56)}
                {invited(30, "rgba(255,255,255,0.94)")}
              </div>
              {named}
              {time && <div style={{ display: "flex", marginTop: 12 }}>{time}</div>}
              {said(12, 28, "rgba(255,255,255,0.86)", 940)}
            </div>
          </>
        )}
        {style === 1 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: "30px 90px", position: "relative", textAlign: "center" }}>
            {who(76)}
            <div style={{ display: "flex", marginTop: 18, marginBottom: 16 }}>{invited(30, "rgba(255,255,255,0.94)")}</div>
            {named}
            {time && <div style={{ display: "flex", marginTop: 16 }}>{time}</div>}
            {said(14, 28, "rgba(255,255,255,0.88)", 860)}
          </div>
        )}
        {paper && (
          <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <div style={{ display: "flex", width: 820, height: 506, padding: 16, borderRadius: 10, backgroundImage: "linear-gradient(180deg, #fffaf0 0%, #f5ead6 100%)", boxShadow: "0 26px 70px rgba(0,0,0,0.5)" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: "16px 48px", borderRadius: 4, border: "2px solid #c79f58", color: dark, textAlign: "center" }}>
                {who(62)}
                <div style={{ display: "flex", marginTop: 14, marginBottom: 14 }}>{invited(26, dark)}</div>
                {named}
                {time && <div style={{ display: "flex", marginTop: 12 }}>{time}</div>}
                {said(12, 24, "rgba(51,36,26,0.78)", 620)}
              </div>
            </div>
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: [...(await loadFonts()), ...files] },
  );
  return sharp(Buffer.from(await res.arrayBuffer())).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

// ----- Kept, by plan and look -----

const kept = new Map<string, Promise<Buffer | null>>();
const KEEP = 400;
export const lookKey = (id: string, look: PlanLook, host: string) => `${id}|${host}|${JSON.stringify(look)}`;

export function planCardFor(id: string, look: PlanLook, host: string, hue: number, words: CardWords): Promise<Buffer | null> {
  const key = lookKey(id, look, host);
  let got = kept.get(key);
  if (!got) {
    // One kept per plan: the one for its last look replaces any before it.
    for (const k of kept.keys()) if (k.startsWith(`${id}|`)) kept.delete(k);
    if (kept.size >= KEEP) kept.delete(kept.keys().next().value as string);
    // (Loaded here, not above: lib/server/plans.ts loads this file in its turn.)
    const picture = look.pic ? import("./server/plans").then((m) => m.planCardPicture(id)) : Promise.resolve(null);
    got = picture.then((own) => drawPlanCard(look, host, hue, words, own)).catch((e: unknown) => {
      console.error("plan card", id, e instanceof Error ? e.message : e);
      return null;
    });
    kept.set(key, got);
    void got.then((b) => b === null && kept.delete(key));
  }
  return got;
}

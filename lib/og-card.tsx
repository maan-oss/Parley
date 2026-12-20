import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_DATA_URL } from "./og-logo";

// The picture a Parley link shows when it's pasted into another app (WhatsApp, Instagram, Telegram, Messages, X): Open
// Graph's image, 1200 by 630. Parley's paper and ink, lit by the person's own colour, with a small chat drawn beside them so
// the card reads as "a conversation" before a word is read. The words on it are in English: the app that fetches the
// picture says nothing of the language of the person sharing it. Names in Devanagari and Gujarati are drawn in Noto; other
// scripts fall back to a glyph for the initials.
//
// Satori draws it (next/og): flexbox only, every box with more than one child says `display: flex`, gradients and shadows
// but no blur.
export const OG_SIZE = { width: 1200, height: 630 };
const PAPER = "#f5f1e8";
const INK = "#1f1d1a";
const MUTED = "#6f6961";
const HOST = "parleymessenger.com";

// Inter for Latin, Noto for the two Indian scripts Parley's people write in most. Read once per server.
const FONT_FILES = [
  { name: "Inter", file: "inter-latin-400-normal.woff", weight: 400 },
  { name: "Inter", file: "inter-latin-500-normal.woff", weight: 500 },
  { name: "Inter", file: "inter-latin-700-normal.woff", weight: 700 },
  { name: "Noto Sans Devanagari", file: "noto-sans-devanagari-devanagari-600-normal.woff", weight: 700 },
  { name: "Noto Sans Gujarati", file: "noto-sans-gujarati-gujarati-600-normal.woff", weight: 700 },
] as const;
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 700; style: "normal" }[]> | null = null;
function loadFonts() {
  fonts ??= Promise.all(FONT_FILES.map(async (f) => ({ name: f.name, data: await readFile(join(process.cwd(), "assets/og", f.file)), weight: f.weight, style: "normal" as const })));
  return fonts;
}
const FAMILY = "Inter, Noto Sans Devanagari, Noto Sans Gujarati";

async function draw(node: React.ReactElement) {
  return new ImageResponse(node, { ...OG_SIZE, fonts: await loadFonts() });
}

const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${((h % 360) + 360) % 360}, ${s}%, ${l}%, ${a})`;
// A person's colour, as their avatar draws it (lib/hues.ts).
const disc = (hue: number) => `linear-gradient(135deg, ${hsl(hue, 70, 62)}, ${hsl(hue + 40, 65, 42)})`;

// Initials the fonts can draw: Latin, Devanagari or Gujarati (a whole letter with its marks); null for any other script.
function initials(name: string): string | null {
  if (!/^[\p{Script=Latin}\p{Script=Devanagari}\p{Script=Gujarati}\d\s'’.\-]+$/u.test(name)) return null;
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const first = (w: string) => seg.segment(w)[Symbol.iterator]().next().value?.segment ?? "";
  const latin = /^[\p{Script=Latin}\d]/u.test(words[0]);
  // Latin takes two letters (first and last name); the Indian scripts one, which reads better on its own.
  return latin ? (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : "")).toUpperCase() : first(words[0]);
}

// ----- Pieces -----

// A colour as rgba, for gradients (Satori reads hsla's alpha unreliably).
function rgba(h: number, sPct: number, lPct: number, a: number) {
  const hh = (((h % 360) + 360) % 360) / 360;
  const sat = sPct / 100;
  const l = lPct / 100;
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
  const p = 2 * l - q;
  const ch = (t: number) => {
    const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    const v = x < 1 / 6 ? p + (q - p) * 6 * x : x < 1 / 2 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p;
    return Math.round(v * 255);
  };
  return `rgba(${ch(hh + 1 / 3)}, ${ch(hh)}, ${ch(hh - 1 / 3)}, ${a})`;
}

// The paper, lit by two soft pools of a colour: one high on the right, one low on the left.
function Paper({ hue, children }: { hue: number; children: React.ReactNode }) {
  const glow = `radial-gradient(circle at 92% 6%, ${rgba(hue, 80, 66, 0.55)} 0%, ${rgba(hue, 80, 66, 0)} 46%), radial-gradient(circle at 4% 100%, ${rgba(hue + 40, 70, 52, 0.3)} 0%, ${rgba(hue + 40, 70, 52, 0)} 42%)`;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: PAPER, backgroundImage: glow, fontFamily: FAMILY, color: INK, overflow: "hidden" }}>
      {children}
    </div>
  );
}

function Brand() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
      <img src={LOGO_DATA_URL} width={38} height={43} alt="" />
      <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.8 }}>Parley</span>
    </div>
  );
}

// A round face: the colour, the initials (or a glyph), a white ring and a gloss from the top left.
function Face({ hue, text, size, glyph = "person", ring = 8 }: { hue: number; text: string | null; size: number; glyph?: "person" | "group"; ring?: number }) {
  const inner = size - ring * 2;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        background: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `0 ${size / 6}px ${size / 3}px -${size / 8}px ${hsl(hue, 40, 25, 0.45)}`,
      }}
    >
      <div style={{ width: inner, height: inner, borderRadius: 999, backgroundImage: disc(hue), display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: inner, height: inner, borderRadius: 999, backgroundImage: "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 55%)" }} />
        {text ? (
          <span style={{ fontSize: inner * 0.4, fontWeight: 700, color: "#fff", letterSpacing: -inner * 0.012 }}>{text}</span>
        ) : (
          <Glyph size={inner * (glyph === "person" ? 0.54 : 0.6)} group={glyph === "group"} />
        )}
      </div>
    </div>
  );
}

// A person (or two, for a group) in white, drawn as boxes rather than an SVG: Satori cut the top off an SVG's head on a card
// drawn at a tilt (ChatCard, planCard), so some faces in a row had half a head. On a 24-unit grid, as lucide draws it: a round
// head, and shoulders as the top half of an ellipse.
function Glyph({ size, group }: { size: number; group: boolean }) {
  const u = size / 24;
  const head = (cx: number, cy: number, r: number, a: number) => (
    <div style={{ position: "absolute", left: (cx - r) * u, top: (cy - r) * u, width: 2 * r * u, height: 2 * r * u, borderRadius: 999, background: `rgba(255,255,255,${a})` }} />
  );
  const shoulders = (cx: number, base: number, rx: number, ry: number, a: number) => (
    <div style={{ position: "absolute", left: (cx - rx) * u, top: (base - ry) * u, width: 2 * rx * u, height: ry * u, overflow: "hidden", display: "flex" }}>
      <div style={{ width: 2 * rx * u, height: 2 * ry * u, borderRadius: "50%", background: `rgba(255,255,255,${a})` }} />
    </div>
  );
  return (
    <div style={{ position: "relative", width: size, height: size, display: "flex" }}>
      {group ? (
        <>
          {shoulders(18.4, 20.5, 4.4, 5.6, 0.8)}
          {head(17.2, 9.2, 2.9, 0.8)}
          {shoulders(8.6, 20.5, 7, 6.1, 0.95)}
          {head(8.6, 8.2, 3.6, 0.95)}
        </>
      ) : (
        <>
          {shoulders(12, 21.5, 8.6, 7.3, 0.95)}
          {head(12, 7.6, 4.4, 0.95)}
        </>
      )}
    </div>
  );
}

// The app's own primary button: ink, a white label, an arrow.
function Pill({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, alignSelf: "flex-start", height: 60, padding: "0 26px 0 30px", borderRadius: 999, backgroundImage: "linear-gradient(180deg, #34302b 0%, #161412 100%)", boxShadow: "0 18px 30px -16px rgba(22,20,18,0.7)" }}>
      <span style={{ fontSize: 25, fontWeight: 700, color: "#fff", letterSpacing: -0.3 }}>{label}</span>
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </div>
  );
}

// A line of words in a bubble, drawn as a soft bar.
const Bar = ({ w, tone }: { w: number; tone: string }) => <div style={{ width: w, height: 14, borderRadius: 999, background: tone }} />;

// Their bubble: words as soft bars (in a group the first bar takes the writer's colour, and their face sits beside it).
function In({ hue, group, bars }: { hue: number; group: boolean; bars: number[] }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
      {group && <div style={{ width: 30, height: 30, borderRadius: 999, backgroundImage: disc(hue) }} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "18px 20px", borderRadius: 24, borderBottomLeftRadius: 8, background: "#fff", boxShadow: "0 6px 14px -10px rgba(31,29,26,0.35)" }}>
        {bars.map((w, i) => (
          <Bar key={i} w={w} tone={i === 0 && group ? hsl(hue, 60, 50, 0.55) : "rgba(31,29,26,0.13)"} />
        ))}
      </div>
    </div>
  );
}

// A small chat, tilted a little: who it's with at the top, a few bubbles (words as bars, someone typing), the message box.
// `others` are the colours of the people writing (one for a chat, several for a group).
function ChatCard({ hue, name, initialsText, others, group = false }: { hue: number; name: string | null; initialsText: string | null; others: number[]; group?: boolean }) {
  const theirs = (k: number) => others[k % others.length];
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top: 74,
        width: 420,
        height: 500,
        display: "flex",
        flexDirection: "column",
        borderRadius: 40,
        background: "rgba(255,255,255,0.55)",
        border: "1.5px solid rgba(255,255,255,0.9)",
        boxShadow: "0 40px 80px -40px rgba(31,29,26,0.55)",
        transform: "rotate(3deg)",
        overflow: "hidden",
      }}
    >
      {/* Who it's with. */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "22px 24px", borderBottom: "1px solid rgba(31,29,26,0.07)", background: "rgba(255,255,255,0.6)" }}>
        <Face hue={hue} text={initialsText} size={52} ring={0} glyph={group ? "group" : "person"} />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {name ? <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4, maxWidth: 280 }}>{name.length > 18 ? `${name.slice(0, 17)}…` : name}</span> : <Bar w={150} tone="rgba(31,29,26,0.55)" />}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, background: "#34c759" }} />
            <Bar w={70} tone="rgba(31,29,26,0.16)" />
          </div>
        </div>
      </div>
      {/* The talk. */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, padding: "22px 22px 0" }}>
        <In hue={theirs(0)} group={group} bars={[190, 130]} />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, padding: "18px 20px", borderRadius: 24, borderBottomRightRadius: 8, backgroundImage: "linear-gradient(180deg, #34302b 0%, #1b1916 100%)" }}>
            <Bar w={170} tone="rgba(255,255,255,0.55)" />
            <Bar w={96} tone="rgba(255,255,255,0.35)" />
          </div>
        </div>
        {group && <In hue={theirs(1)} group bars={[150]} />}
        {/* Someone typing. */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
          {group && <div style={{ width: 30, height: 30, borderRadius: 999, backgroundImage: disc(theirs(2)) }} />}
          <div style={{ display: "flex", gap: 8, padding: "18px 20px", borderRadius: 24, borderBottomLeftRadius: 8, background: "#fff", boxShadow: "0 6px 14px -10px rgba(31,29,26,0.35)" }}>
            {[0.75, 0.5, 0.3].map((a, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: 999, background: `rgba(31,29,26,${a})` }} />
            ))}
          </div>
        </div>
      </div>
      {/* The message box. */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "0 18px 20px", padding: "0 8px 0 22px", height: 60, borderRadius: 999, background: "#fff", boxShadow: "0 6px 16px -10px rgba(31,29,26,0.35)" }}>
        <div style={{ flex: 1, display: "flex" }}>
          <Bar w={150} tone="rgba(31,29,26,0.1)" />
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 999, backgroundImage: disc(hue), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// The left half: the brand, then what the card is about, then the button and a line under it.
function Story({ children, button, line }: { children: React.ReactNode; button: string; line: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 660, height: "100%", padding: "52px 0 48px 76px" }}>
      <Brand />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
        {children}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 6 }}>
          <Pill label={button} />
          <span style={{ fontSize: 22, fontWeight: 500, color: MUTED, maxWidth: 470, lineHeight: 1.35 }}>{line}</span>
        </div>
      </div>
      <span style={{ fontSize: 21, fontWeight: 500, color: MUTED }}>{HOST}</span>
    </div>
  );
}

// ----- Cards -----

// Someone's link (/add/<token>): their colour, their initials and name, Message, and that no phone number is needed.
export async function personCard(name: string, hue: number, words: { button: string; line: string }) {
  const short = initials(name);
  return draw(
    <Paper hue={hue}>
      <Story button={words.button} line={words.line}>
        <Face hue={hue} text={short} size={116} ring={6} />
        <span style={{ fontSize: name.length > 24 ? 46 : name.length > 15 ? 54 : 64, fontWeight: 700, letterSpacing: -1.8, lineHeight: 1.06, maxWidth: 560 }}>{name}</span>
      </Story>
      <ChatCard hue={hue} name={name} initialsText={short} others={[hue]} />
    </Paper>,
  );
}

// A group's invite link (/join/<token>): the group's name is sealed with a key the server never sees, so the card says only
// that it's an invitation, with a few faces of colour.
export async function groupCard(words: { title: string; button: string; line: string }) {
  const hues = [152, 28, 262];
  return draw(
    <Paper hue={168}>
      <Story button={words.button} line={words.line}>
        <div style={{ display: "flex" }}>
          {hues.map((h, i) => (
            <div key={h} style={{ display: "flex", marginLeft: i ? -28 : 0 }}>
              <Face hue={h} text={null} size={108} ring={6} glyph="person" />
            </div>
          ))}
        </div>
        <span style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1.8, lineHeight: 1.06, maxWidth: 520 }}>{words.title}</span>
      </Story>
      <ChatCard hue={168} name={null} initialsText={null} others={hues} group />
    </Paper>,
  );
}

// Parley's own address: the mark, the name, the welcome screen's line, and a chat beside them.
export async function siteCard(tagline: string) {
  const hue = 32;
  return draw(
    <Paper hue={hue}>
      <div style={{ display: "flex", flexDirection: "column", width: 640, height: "100%", padding: "0 0 0 84px", justifyContent: "center", gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
        <img src={LOGO_DATA_URL} width={110} height={125} alt="" />
        <span style={{ fontSize: 104, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Parley</span>
        <span style={{ fontSize: 34, fontWeight: 500, color: MUTED, maxWidth: 520, lineHeight: 1.3 }}>{tagline}</span>
        <span style={{ marginTop: 18, fontSize: 24, fontWeight: 500, color: MUTED }}>{HOST}</span>
      </div>
      <ChatCard hue={hue} name={null} initialsText={null} others={[hue]} />
    </Paper>,
  );
}

// A plan's link (/plan/<id>): what it is sealed in the link, so the card can't say which plan; it shows what one looks like.
// The invitation and Open plan on the left; on the right a plan as it opens, its cover lit at dusk, who is going, and the
// three answers, Going picked.
export async function planCard(words: { title: string; button: string; line: string; going: string; maybe: string; cantGo: string; count: string }) {
  const hues = [212, 158, 276, 345];
  // The plan's first cover itself (dusk over hills, scripts/plan-covers.mjs), with the shade the app lays over its foot.
  const art = `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "assets/og/plan-cover.jpg"))).toString("base64")}`;
  const cover = `linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.38) 100%)`;
  return draw(
    <Paper hue={330}>
      <Story button={words.button} line={words.line}>
        {/* A calendar page with a spark: Parley's sign for a plan (glyphs.tsx, PlanGlyph). */}
        <div style={{ display: "flex", width: 104, height: 104, borderRadius: 30, alignItems: "center", justifyContent: "center", backgroundImage: "linear-gradient(160deg, #6d2c5a, #2a1736)", boxShadow: "0 22px 40px -20px rgba(42,23,54,0.8)" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" />
            <path d="M3.5 9.8h17M8.5 3.2v3.4M15.5 3.2v3.4" />
            <path d="M12 12.6l.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9z" fill="#fff" />
          </svg>
        </div>
        <span style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1.8, lineHeight: 1.06, maxWidth: 440 }}>{words.title}</span>
      </Story>
      <div
        style={{
          position: "absolute",
          right: 74,
          top: 96,
          width: 410,
          height: 438,
          display: "flex",
          flexDirection: "column",
          borderRadius: 40,
          background: "rgba(255,255,255,0.62)",
          border: "1.5px solid rgba(255,255,255,0.9)",
          boxShadow: "0 40px 80px -40px rgba(31,29,26,0.55)",
          transform: "rotate(3deg)",
          overflow: "hidden",
        }}
      >
        {/* The cover: when, and the plan's name (bars: the name is the plan's own). */}
        <div style={{ display: "flex", position: "relative", flexDirection: "column", justifyContent: "flex-end", gap: 12, height: 230, padding: "0 28px 26px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} alt="" width={410} height={230} style={{ position: "absolute", top: 0, left: 0, width: 410, height: 230, objectFit: "cover" }} />
          <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: 410, height: 230, backgroundImage: cover }} />
          <Bar w={150} tone="rgba(255,255,255,0.7)" />
          <div style={{ display: "flex", width: 290, height: 26, borderRadius: 999, background: "rgba(255,255,255,0.95)" }} />
          <div style={{ display: "flex", width: 190, height: 26, borderRadius: 999, background: "rgba(255,255,255,0.95)" }} />
        </div>
        {/* Who's going. */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "24px 28px 0" }}>
          <div style={{ display: "flex" }}>
            {hues.map((h, i) => (
              <div key={h} style={{ display: "flex", marginLeft: i ? -16 : 0 }}>
                <Face hue={h} text={null} size={52} ring={4} glyph="person" />
              </div>
            ))}
          </div>
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>{words.count}</span>
        </div>
        {/* The three answers, Going picked. */}
        <div style={{ display: "flex", gap: 10, padding: "26px 24px 0" }}>
          {[words.going, words.maybe, words.cantGo].map((label, i) => (
            <div
              key={label}
              style={{
                flex: 1,
                height: 62,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 20,
                fontSize: 21,
                fontWeight: 700,
                ...(i === 0
                  ? { color: "#fff", backgroundImage: "linear-gradient(180deg, #34302b 0%, #161412 100%)", boxShadow: "0 14px 24px -14px rgba(22,20,18,0.7)" }
                  : { color: INK, backgroundColor: "rgba(255,255,255,0.9)", boxShadow: "0 6px 14px -10px rgba(31,29,26,0.35)" }),
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </Paper>,
  );
}

// A group board's link (/board/<id>): what's on it is sealed in the link, so the card shows what a board looks like: the
// invitation and Open board on the left; on the right a board as it opens, its cover lit at dusk, and a wall of notes in
// their colours, a list half ticked, a date.
export async function boardCard(words: { title: string; button: string; line: string }) {
  const cover = `radial-gradient(90% 70% at 12% 0%, #6fe0cfcc 0%, rgba(111,224,207,0) 62%), radial-gradient(70% 80% at 100% 30%, #2c94a6b3 0%, rgba(44,148,166,0) 60%), linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.28) 100%), linear-gradient(160deg, #135a66, #0b2731)`;
  const paper = (bg: string, children: React.ReactNode, h: number) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, height: h, padding: "16px 16px", borderRadius: 20, background: bg, border: "1px solid rgba(31,29,26,0.07)", boxShadow: "0 10px 20px -16px rgba(31,29,26,0.5)" }}>{children}</div>
  );
  const tick = (on: boolean, w: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ display: "flex", width: 18, height: 18, borderRadius: 999, ...(on ? { backgroundImage: "linear-gradient(180deg, #34302b 0%, #161412 100%)" } : { border: "2px solid rgba(31,29,26,0.3)" }) }} />
      <Bar w={w} tone={on ? "rgba(31,29,26,0.18)" : "rgba(31,29,26,0.38)"} />
    </div>
  );
  return draw(
    <Paper hue={186}>
      <Story button={words.button} line={words.line}>
        {/* A note pinned on a board: Parley's sign for a board. */}
        <div style={{ display: "flex", width: 104, height: 104, borderRadius: 30, alignItems: "center", justifyContent: "center", backgroundImage: "linear-gradient(160deg, #135a66, #0b2731)", boxShadow: "0 22px 40px -20px rgba(11,39,49,0.8)" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" />
            <path d="M15 3v4a2 2 0 0 0 2 2h4" />
          </svg>
        </div>
        <span style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1.8, lineHeight: 1.06, maxWidth: 460 }}>{words.title}</span>
      </Story>
      <div
        style={{
          position: "absolute",
          right: 74,
          top: 80,
          width: 420,
          height: 470,
          display: "flex",
          flexDirection: "column",
          borderRadius: 40,
          background: "rgba(255,255,255,0.62)",
          border: "1.5px solid rgba(255,255,255,0.9)",
          boxShadow: "0 40px 80px -40px rgba(31,29,26,0.55)",
          transform: "rotate(3deg)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 150, padding: "0 26px 22px", backgroundImage: cover }}>
          <Face hue={186} text={null} size={58} ring={4} glyph="group" />
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 6 }}>
            <div style={{ display: "flex", width: 190, height: 22, borderRadius: 999, background: "rgba(255,255,255,0.95)" }} />
            <Bar w={130} tone="rgba(255,255,255,0.7)" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 14, padding: "18px 18px 0" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
            {paper("#f3e4b4", [<Bar key="a" w={130} tone="rgba(31,29,26,0.55)" />, <Bar key="b" w={100} tone="rgba(31,29,26,0.55)" />, <Bar key="c" w={70} tone="rgba(31,29,26,0.2)" />], 128)}
            {paper("#d5e2ec", [<Bar key="a" w={60} tone="rgba(31,29,26,0.22)" />, <Bar key="b" w={140} tone="rgba(31,29,26,0.5)" />], 120)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
            {paper("#dce6cc", [<Bar key="t" w={110} tone="rgba(31,29,26,0.55)" />, tick(true, 90), tick(true, 70), tick(false, 100)], 158)}
            {paper("#f1d8d0", [
              <div key="d" style={{ display: "flex", flexDirection: "column", width: 46, height: 52, borderRadius: 12, overflow: "hidden", background: "#fff" }}>
                <div style={{ display: "flex", height: 16, background: "#e5484d" }} />
              </div>,
            ], 90)}
          </div>
        </div>
      </div>
    </Paper>,
  );
}

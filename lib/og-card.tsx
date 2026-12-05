import { ImageResponse } from "next/og";
import { LOGO_DATA_URL } from "./og-logo";

// The picture a Parley link shows when it's pasted into another app (WhatsApp, Instagram, Telegram, Messages, X): Open
// Graph's image, 1200 by 630. Drawn on the app's own paper with its own ink, so it reads as Parley before a word is read.
// Only the bundled Latin face is there (Geist), so names in other scripts show the person glyph in place of initials, and
// the words on it are in English: the app that fetches the picture says nothing of the language of the person sharing it.
export const OG_SIZE = { width: 1200, height: 630 };
const PAPER = "#f5f1e8";
const INK = "#1f1d1a";
const MUTED = "#77716a";
const HOST = "parleymessenger.com";

// A person's colour, as their avatar draws it (lib/hues.ts).
const gradient = (hue: number) => `linear-gradient(135deg, hsl(${hue} 70% 62%), hsl(${(hue + 40) % 360} 65% 42%))`;

// Initials for a name the face can draw (Latin letters and digits); null for any other script.
function initials(name: string): string | null {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length || !/^[\p{Script=Latin}\d\s'’.\-]+$/u.test(name)) return null;
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)).toUpperCase();
}

function Brand() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
      <img src={LOGO_DATA_URL} width={44} height={50} alt="" />
      <span style={{ fontSize: 40, color: INK, letterSpacing: -0.8 }}>Parley</span>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, padding: "56px 72px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Brand />
        <span style={{ fontSize: 28, color: MUTED }}>{HOST}</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
}

// A person (or a group's) round mark: initials, or a glyph, on a colour.
function Disc({ hue, text, glyph }: { hue: number; text: string | null; glyph: "person" | "group" }) {
  return (
    <div
      style={{
        width: 220,
        height: 220,
        borderRadius: 999,
        backgroundImage: gradient(hue),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 30px 60px -24px rgba(31,29,26,0.45)",
      }}
    >
      {text ? (
        <span style={{ fontSize: 92, color: "#fff", letterSpacing: -2 }}>{text}</span>
      ) : glyph === "person" ? (
        <svg width="112" height="112" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20.5c1.6-3.6 4.6-5.5 8-5.5s6.4 1.9 8 5.5" />
        </svg>
      ) : (
        <svg width="124" height="124" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="9" cy="8.5" r="3.5" />
          <path d="M2.5 20c1.3-3.2 3.7-4.8 6.5-4.8s5.2 1.6 6.5 4.8" />
          <circle cx="17" cy="9.5" r="2.8" />
          <path d="M16.5 14.6c2.3.1 4 1.5 5 4" />
        </svg>
      )}
    </div>
  );
}

// Someone's link (/add/<token>): their colour, their initials, their name.
export function personCard(name: string, hue: number) {
  return new ImageResponse(
    (
      <Frame>
        <Disc hue={hue} text={initials(name)} glyph="person" />
        <span style={{ marginTop: 34, fontSize: 68, color: INK, letterSpacing: -1.5, maxWidth: 1000, textAlign: "center", lineHeight: 1.1 }}>{name}</span>
      </Frame>
    ),
    OG_SIZE,
  );
}

// A group's invite link (/join/<token>): the group's name is sealed with a key the server never sees, so the picture says
// only that it's an invitation.
export function groupCard(line: string) {
  return new ImageResponse(
    (
      <Frame>
        <Disc hue={152} text={null} glyph="group" />
        <span style={{ marginTop: 34, fontSize: 62, color: INK, letterSpacing: -1.4, textAlign: "center" }}>{line}</span>
      </Frame>
    ),
    OG_SIZE,
  );
}

// Parley's own address: the mark, the name and the line from the welcome screen.
export function siteCard(tagline: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: PAPER }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn by Satori, not the browser */}
        <img src={LOGO_DATA_URL} width={150} height={170} alt="" />
        <span style={{ marginTop: 36, fontSize: 104, color: INK, letterSpacing: -3 }}>Parley</span>
        <span style={{ marginTop: 14, fontSize: 38, color: MUTED, maxWidth: 900, textAlign: "center" }}>{tagline}</span>
        <span style={{ position: "absolute", bottom: 48, fontSize: 28, color: MUTED }}>{HOST}</span>
      </div>
    ),
    OG_SIZE,
  );
}

"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, Copy, Download, Ellipsis, Flashlight, FlashlightOff, Image as ImageIcon, MessageCircle, QrCode, RotateCw, ScanQrCode, Share2, X } from "lucide-react";
import { contactCard, myContactLink, openContactLink } from "@/app/actions";
import type { ContactLinkCard } from "@/lib/server/contact-links";
import { useAppRouter } from "./app-nav";
import { copyToClipboard } from "@/lib/clipboard";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { qrMaskUrl, qrShape } from "@/lib/qr-shape";
import { MOTIFS } from "@/lib/look";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import type { Key } from "@/lib/i18n";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { cn } from "@/lib/cn";
import { ActionMenu, Avatar, Button, ConfirmSheet, useLayer, useReduceMotion, type MenuItem } from "./ui";
import { decodeQrImage } from "./link-with-code";
import { blockedBy, ensureDevice } from "./permission-store";

// Settings → QR code: your own code on a screen of its own, and the camera to read someone else's. Its behaviour follows
// Telegram's QR screen (studied, not copied: Parley's own code, numbers taken from how it behaves).
//
// Opening: the bar's QR button grows into the screen. Its sides and top lead and its bottom follows, its capsule turning into
// the screen's corners, on a spring with a little overshoot; the backdrop paints into it over its first half and the card,
// photo and panel come in over its second. Closing runs it back into the button. Opened from anywhere else (New chat), the
// screen fades up with the panel rising from the bottom.
//
// My code: the code of your contact link (/add/<token>; the rules are in lib/server/contact-links.ts) on a white card over a
// coloured backdrop, your photo resting on the card's top edge and your username under the code. The code and the username
// are cut out of the backdrop itself, darkened, so they carry its colours; a mark sits in the code's middle. Underneath, a
// panel picks the backdrop (seven, each with a light and a dark version, remembered on this device) and shares the whole
// card as a picture. Scan code is a button there.
//
// Scan code: the camera fills the screen, darkened round a square frame whose four corners draw in as it opens. When a code
// is seen, the frame springs onto it and the rest goes darker; then their card comes up from the bottom (Message), or what
// was wrong. A photo button reads a code from a picture, and a flashlight button shows where the camera has one.
//
// New chat opens straight on Scan code.

type Problem = Pick<Failure, "error" | "code" | "vars">;
export type QrTab = "mine" | "scan";

// The address a scanned code opens, when it is one of Parley's own links on this server: a contact link, a group's
// invite link (with its key after #), a call link, a parent's family code (Settings → Family, components/parley/family.tsx),
// or the older Share contact link. Anything else is not Parley's.
export function parleyPath(text: string): string | null {
  let url: URL;
  try {
    url = new URL(text.trim());
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const path = url.pathname;
  if (/^\/add\/[A-Za-z0-9_-]{20,64}$/.test(path)) return path;
  if (/^\/join\/[A-Za-z0-9_-]+$/.test(path)) return `${path}${url.hash}`;
  if (/^\/call-link\/[A-Za-z0-9_-]+$/.test(path)) return path;
  const join = url.searchParams.get("join");
  if (path === "/settings/family" && join && /^\d{6}$/.test(join)) return `/settings/family?join=${join}`;
  const q = url.searchParams.get("q");
  if (path === "/new/chat" && q) return `/new/chat?q=${encodeURIComponent(q.slice(0, 64))}`;
  return null;
}

// ----- The backdrops -----

// Four colours each, laid as soft overlapping glows (MESH), light and dark. The light ones are deep enough that, darkened
// for the code, they read as clearly as ink on the white card. The Plus scenes' drawn motifs (lib/look.ts) lie over five of
// them, faintly.
type QrTheme = { id: string; name: Key | ""; day: [string, string, string, string]; night: [string, string, string, string]; motif?: keyof typeof MOTIFS };
const QR_THEMES: QrTheme[] = [
  { id: "parley", name: "", day: ["#3d3027", "#c08a4e", "#1b1714", "#80533a"], night: ["#1e1814", "#5a3d22", "#0e0c0a", "#3a2618"] },
  { id: "lagoon", name: "settings.plus.wallpaper.lagoon", day: ["#1f9d8f", "#3ab0cc", "#1d5f9e", "#4fb79a"], night: ["#0d3d3a", "#12445a", "#0b2547", "#164a3c"], motif: "lagoon" },
  { id: "dawn", name: "settings.plus.wallpaper.dawn", day: ["#ec8448", "#dc5278", "#e7a447", "#b24779"], night: ["#6b2e1f", "#5c1f3a", "#6e4a1c", "#3d1a33"], motif: "dawn" },
  { id: "moss", name: "settings.plus.wallpaper.moss", day: ["#5a8a48", "#86a852", "#2f6450", "#988f4c"], night: ["#1f3319", "#33421c", "#10261e", "#3b381c"], motif: "moss" },
  { id: "nocturne", name: "settings.plus.wallpaper.nocturne", day: ["#5040a8", "#8458c9", "#263a86", "#a463bd"], night: ["#1d1640", "#2f1f4d", "#0f1736", "#3a1f45"], motif: "nocturne" },
  { id: "ember", name: "settings.plus.wallpaper.ember", day: ["#dc5436", "#b0302d", "#e88738", "#7a2a3b"], night: ["#5a1f16", "#4a1414", "#5e3414", "#2e0f17"], motif: "ember" },
  { id: "blossom", name: "settings.plus.wallpaper.blossom", day: ["#d9709a", "#b94f86", "#e58fab", "#8f4c90"], night: ["#4d1f2f", "#45193a", "#5a2b38", "#321838"], motif: "blossom" },
];
const MESH =
  "radial-gradient(115% 80% at 0% 0%, var(--qr-a) 0%, transparent 62%), radial-gradient(105% 75% at 100% 12%, var(--qr-b) 0%, transparent 60%), radial-gradient(120% 85% at 100% 100%, var(--qr-c) 0%, transparent 62%), radial-gradient(115% 85% at 0% 92%, var(--qr-d) 0%, transparent 64%), linear-gradient(160deg, var(--qr-a), var(--qr-c))";
// The same glows for a picture (Share), in canvas terms: [x, y, width %, height %, colour, how far it reaches].
const GLOWS: [number, number, number, number, number, number][] = [
  [0, 0.92, 1.15, 0.85, 3, 0.64],
  [1, 1, 1.2, 0.85, 2, 0.62],
  [1, 0.12, 1.05, 0.75, 1, 0.6],
  [0, 0, 1.15, 0.8, 0, 0.62],
];
const DIM_DAY = 0.32;
const DIM_NIGHT = 0.5;
const THEME_KEY = "parley.qrTheme";
const NIGHT_KEY = "parley.qrNight";
const vars = (c: QrTheme["day"], night: boolean) => ({ "--qr-a": c[0], "--qr-b": c[1], "--qr-c": c[2], "--qr-d": c[3], "--qr-dim": `rgb(0 0 0 / ${night ? DIM_NIGHT : DIM_DAY})` }) as CSSProperties;
function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

// ----- The screen -----

export function QrCodeSheet({ open, onClose, tab = "mine", from }: { open: boolean; onClose: () => void; tab?: QrTab; from?: () => HTMLElement | null }) {
  const { t } = useI18n();
  return (
    <AnimatePresence>
      {open && (
        <QrOverlay key="qr" onClose={onClose} from={from} label={t("settings.qr.title")}>
          <QrScreen first={tab} onClose={onClose} />
        </QrOverlay>
      )}
    </AnimatePresence>
  );
}

// The opening and closing springs, and the phases of the one clock (0 the screen under, 1 this one, past both on the
// spring's overshoot) at which each part arrives.
const OPEN = { visualDuration: 0.44, bounce: 0.28 };
const CLOSE = { visualDuration: 0.4, bounce: 0.22 };
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
// The first half faster (0.7 by the middle), still climbing at 1, so the overshoot carries the motion on.
const lead = (x: number) => x + 0.8 * x * (1 - x);

function QrOverlay({ onClose, from, label, children }: { onClose: () => void; from?: () => HTMLElement | null; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const glyph = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const [present, safeToRemove] = usePresence();
  useLayer(true, onClose, ref);
  const origin = useRef<{ el: HTMLElement; r: DOMRect; glass: string } | null>(null);
  const clock = useRef<{ stop: () => void } | null>(null);
  const at = useRef(0);

  // One frame of the clock: where the growing card is, and how far each layer has come in.
  const paint = (t: number, opening: boolean) => {
    at.current = t;
    const el = ref.current;
    if (!el) return;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const o = origin.current;
    const fill = Math.max(t, 0);
    const fillC = Math.min(fill, 1);
    if (o) {
      const r = o.r;
      const edge = lead(fill);
      const rise = 140 * Math.min(t, 0);
      const minX = mix(r.left, 0, edge);
      const maxX = mix(r.right, W, edge);
      const minY = mix(r.top, 0, edge) + rise;
      const maxY = mix(r.bottom, H, fill) + rise;
      const capsule = Math.max(0, Math.min(maxX - minX, maxY - minY) / 2);
      const round = Math.min(capsule, mix(44, 0, fillC));
      el.style.clipPath = `inset(${minY.toFixed(1)}px ${(W - maxX).toFixed(1)}px ${(H - maxY).toFixed(1)}px ${minX.toFixed(1)}px round ${round.toFixed(1)}px)`;
      // The button's own glyph, fading as the card leaves it, riding the card's corner.
      if (glyph.current) {
        glyph.current.style.opacity = String(1 - smooth(ramp(fill, 0, 0.3)));
        glyph.current.style.transform = `translate3d(${(minX - r.left).toFixed(1)}px, ${(minY - r.top).toFixed(1)}px, 0)`;
      }
    } else {
      el.style.clipPath = "";
    }
    // The backdrop paints into the card; the card, photo and panel come after.
    const bg = o ? (opening ? smooth(ramp(t, 0.06, 0.45)) : 1 - smooth(ramp(1 - t, 0.35, 0.85))) : opening ? smooth(ramp(t, 0, 0.5)) : 1 - smooth(ramp(1 - t, 0.2, 0.7));
    const content = opening ? smooth(ramp(t, o ? 0.45 : 0.2, o ? 0.9 : 0.8)) : 1 - smooth(ramp(1 - t, 0, 0.25));
    el.style.setProperty("--qr-bg", bg.toFixed(3));
    el.style.setProperty("--qr-in", content.toFixed(3));
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const btn = from?.() ?? null;
    const r = btn?.getBoundingClientRect();
    if (btn && r && r.width > 8 && r.bottom > 0 && r.top < window.innerHeight && !reduce) {
      const cs = getComputedStyle(btn);
      origin.current = { el: btn, r, glass: cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : "var(--background)" };
      el.style.backgroundColor = origin.current.glass;
      btn.style.visibility = "hidden";
      const g = glyph.current;
      if (g) Object.assign(g.style, { display: "grid", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    }
    paint(reduce ? 1 : 0, true);
    if (reduce) return;
    clock.current = animate(0, 1, { type: "spring", ...(origin.current ? OPEN : { visualDuration: 0.4, bounce: 0.12 }), onUpdate: (v) => paint(v, true) });
    return () => clock.current?.stop();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The button comes back whatever happens to this screen.
  useEffect(
    () => () => {
      if (origin.current) origin.current.el.style.visibility = "";
    },
    [],
  );
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    const o = origin.current;
    // Back into the button where it still is on screen, else simply away.
    if (o) {
      const r = o.el.getBoundingClientRect();
      if (r.width > 8 && r.bottom > 0 && r.top < window.innerHeight) o.r = r;
      else origin.current = null;
    }
    const done = () => {
      if (origin.current) origin.current.el.style.visibility = "";
      safeToRemove?.();
    };
    if (reduce) return done();
    clock.current = animate(at.current, 0, {
      type: "spring",
      ...(origin.current ? CLOSE : { visualDuration: 0.3, bounce: 0 }),
      onUpdate: (v) => paint(v, false),
      onComplete: done,
    });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  if (typeof document === "undefined") return null;
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal
      aria-label={label}
      tabIndex={-1}
      onClick={stop}
      onPointerDown={stop}
      onKeyDown={stop}
      onContextMenu={stop}
      className={cn("fixed inset-0 z-50 overflow-hidden outline-none", !present && "pointer-events-none")}
      style={{ "--qr-bg": 0, "--qr-in": 0 } as CSSProperties}
    >
      {children}
      <div ref={glyph} aria-hidden className="pointer-events-none absolute hidden place-items-center text-foreground">
        <QrCode size={20} strokeWidth={1.8} />
      </div>
    </div>,
    document.body,
  );
}

// The two views. The one it opened on is underneath; the other is pushed over it from the side, as a phone pushes its next
// screen (the one under it drifting back a little), and goes back the way it came.
const PUSH = { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const };
const POP = { duration: 0.32, ease: [0.32, 0.72, 0, 1] as const };
function QrScreen({ first, onClose }: { first: QrTab; onClose: () => void }) {
  const [view, setView] = useState<QrTab>(first);
  const [themeId, setThemeId] = useState(() => readStored(THEME_KEY) ?? "parley");
  const [night, setNight] = useState(() => {
    const kept = readStored(NIGHT_KEY);
    return kept ? kept === "1" : typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  });
  const theme = QR_THEMES.find((x) => x.id === themeId) ?? QR_THEMES[0];
  const reduce = useReduceMotion();
  const { dir } = useI18n();
  const side = dir === "rtl" ? -1 : 1;
  const pushed = (k: QrTab) => k !== first;
  const motionFor = (k: QrTab) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.16 } }
      : pushed(k)
        ? { initial: { x: `${side * 100}%` }, animate: { x: "0%", transition: PUSH }, exit: { x: `${side * 100}%`, transition: POP } }
        : { initial: { x: `${side * -30}%`, filter: "brightness(0.8)" }, animate: { x: "0%", filter: "brightness(1)", transition: POP }, exit: { x: `${side * -30}%`, filter: "brightness(0.8)", transition: PUSH } };
  return (
    <div className="qr-scene absolute inset-0 overflow-hidden" style={vars(night ? theme.night : theme.day, night)}>
      <AnimatePresence initial={false}>
        {view === "mine" ? (
          <motion.div key="mine" className={cn("absolute inset-0", pushed("mine") && "z-10 shadow-[-12px_0_40px_-8px_rgb(0_0_0/0.35)]")} {...motionFor("mine")}>
            <MyCode
              theme={theme}
              night={night}
              onTheme={(id) => {
                setThemeId(id);
                store(THEME_KEY, id);
              }}
              onNight={() => {
                setNight(!night);
                store(NIGHT_KEY, night ? "0" : "1");
              }}
              onScan={() => setView("scan")}
              onClose={onClose}
            />
          </motion.div>
        ) : (
          <motion.div key="scan" className={cn("absolute inset-0", pushed("scan") && "z-10 shadow-[-12px_0_40px_-8px_rgb(0_0_0/0.35)]")} {...motionFor("scan")}>
            <ScanCode back={first === "mine"} onMine={() => setView("mine")} onClose={onClose} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ----- My code -----

// Where everything sits, from the screen's size and the room the panel leaves: the card centred in the space above the panel
// with the photo resting 70% above its top edge (scaled down together on a short screen), the code in the card's upper square
// with the same margin on its sides and top, the username in the band under it.
type Lay = { avatar: number; cardX: number; cardY: number; cardW: number; cardH: number; img: number; imgX: number; imgY: number; font: number; radius: number };
function layout(w: number, h: number, top: number, bottom: number, textLength: number): Lay {
  let avatar = 100;
  let inset = 45;
  let img = 220;
  let font = textLength > 18 ? 16 : textLength > 12 ? 22 : 24;
  if (w <= 320) {
    avatar = 70;
    inset = 55;
    img = 160;
    font = textLength > 12 ? 18 : 20;
  } else if (w <= 375) {
    font = textLength > 18 ? 15 : textLength > 12 ? 21 : 23;
  }
  let cardW = Math.min(300, w - inset * 2);
  img = Math.min(img, cardW - 60);
  const margin = 16;
  const room = h - bottom - top - margin * 2;
  let block = Math.floor(cardW * 1.1) + Math.floor(avatar * 0.7);
  let k = 1;
  if (block > room) {
    k = Math.max(0.5, room / block);
    cardW = Math.floor(cardW * k);
    avatar = Math.floor(avatar * k);
    img = Math.floor(img * k);
    font = Math.floor(font * k);
    block = Math.floor(cardW * 1.1) + Math.floor(avatar * 0.7);
  }
  const cardH = Math.floor(cardW * 1.1);
  const cardX = Math.floor((w - cardW) / 2);
  const cardY = Math.floor(top + margin + Math.max(0, (room - block) / 2) + avatar * 0.7);
  const imgX = Math.floor((cardW - img) / 2);
  return { avatar, cardX, cardY, cardW, cardH, img, imgX, imgY: imgX, font, radius: Math.round(42 * k) };
}

// The last token this tab saw for each account, so the code shows at once when the screen opens again; it is checked with
// the server each time. Settings fetches it while it sits idle (warmMyCode), so the code is there as the screen opens.
const known = new Map<string, string>();
let warming: Promise<unknown> | null = null;
export function warmMyCode(id: string): Promise<unknown> {
  if (known.has(id)) return Promise.resolve();
  warming ??= answered(() => myContactLink(false))
    .then((res) => {
      if (res.ok) known.set(id, res.token);
    })
    .finally(() => (warming = null));
  return warming;
}

function MyCode({ theme, night, onTheme, onNight, onScan, onClose }: { theme: QrTheme; night: boolean; onTheme: (id: string) => void; onNight: () => void; onScan: () => void; onClose: () => void }) {
  const { state, toast } = useApp();
  const { t, dir, errorText } = useI18n();
  const me = state.me;
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; top: number; bottom: number } | null>(null);
  const [textH, setTextH] = useState(0);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [token, setToken] = useState<string | null>(() => known.get(me.id) ?? null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [native] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");
  useEffect(() => {
    let live = true;
    void answered(() => myContactLink(false)).then((res) => {
      if (!live) return;
      if (!res.ok) return setProblem(res);
      known.set(me.id, res.token);
      setToken(res.token);
    });
    return () => {
      live = false;
    };
  }, [me.id]);
  // The screen's size and the bars' (offset sizes, which the screen's opening scale doesn't change).
  useLayoutEffect(() => {
    const measure = () => {
      const el = root.current;
      if (!el) return;
      setBox({ w: el.offsetWidth, h: el.offsetHeight, top: bar.current?.offsetHeight ?? 56, bottom: panel.current ? el.offsetHeight - panel.current.offsetTop : 300 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    if (panel.current) ro.observe(panel.current);
    return () => ro.disconnect();
  }, []);
  const url = token ? `${window.location.origin}/add/${token}` : null;
  const shape = useMemo(() => (url ? qrShape(url, { hole: true, disc: true }) : null), [url]);
  const mask = useMemo(() => (shape ? qrMaskUrl(shape) : ""), [shape]);
  const handle = `@${me.handle}`.toUpperCase();
  const lay = box ? layout(box.w, box.h, box.top, box.bottom, handle.length) : null;
  useLayoutEffect(() => {
    if (text.current) setTextH(text.current.offsetHeight);
  }, [lay?.font, lay?.cardW, handle]);

  const copy = () => {
    if (url) void copyToClipboard(url).then((ok) => toast(ok ? t("settings.qr.copied") : t("common.copyFailed")));
  };
  const shareLink = () => {
    if (url) void navigator.share({ title: me.name, text: t("settings.qr.shareText", { name: me.name }), url }).catch(() => {});
  };
  const reset = async () => {
    setBusy(true);
    const res = await answered(() => myContactLink(true));
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    known.set(me.id, res.token);
    setToken(res.token);
    toast(t("settings.qr.resetDone"));
  };
  // The card as a picture, as it is on the screen (backdrop, card, photo, code, username): shared as a file where the device
  // can, else saved.
  const canShareFiles = useMemo(() => {
    try {
      return typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([""], "x.png", { type: "image/png" })] });
    } catch {
      return false;
    }
  }, []);
  const shareImage = async () => {
    if (!url || !shape || !lay || !root.current) return;
    setBusy(true);
    try {
      const blob = await drawCard({
        shape,
        colours: night ? theme.night : theme.day,
        dim: night ? DIM_NIGHT : DIM_DAY,
        handle,
        name: me.name,
        hue: me.hue,
        photo: root.current.querySelector<HTMLImageElement>("[data-qr-avatar] img"),
        font: text.current ? getComputedStyle(text.current).fontFamily : "sans-serif",
      });
      const file = new File([blob], `parley-${me.handle}.png`, { type: "image/png" });
      if (canShareFiles) {
        await navigator.share({ files: [file], title: me.name, text: t("settings.qr.shareText", { name: me.name }) }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast(t("settings.qr.imageSaved"));
      }
    } finally {
      setBusy(false);
    }
  };
  const items: MenuItem[] = [
    { key: "copy", label: t("settings.qr.copyLink"), icon: Copy, onSelect: copy },
    ...(native ? [{ key: "share", label: t("common.share"), icon: Share2, onSelect: shareLink }] : []),
    { key: "reset", label: t("settings.qr.reset"), icon: RotateCw, danger: true, divider: true, onSelect: () => setConfirm(true) },
  ];
  const fill = (x: number, y: number): CSSProperties => (box ? { backgroundImage: `linear-gradient(var(--qr-dim), var(--qr-dim)), ${MESH}`, backgroundSize: `${box.w}px ${box.h}px`, backgroundPosition: `${-x}px ${-y}px`, backgroundRepeat: "no-repeat" } : {});
  const textW = lay ? lay.cardW - Math.floor(lay.imgX * 1.2) : 0;
  const textX = lay ? Math.floor((lay.cardW - textW) / 2) : 0;
  const textY = lay ? lay.imgY + lay.img + Math.floor((lay.cardH - lay.imgY - lay.img - textH) / 2) - 5 : 0;
  const glass = "bg-black/[0.16] text-white backdrop-blur-xl backdrop-saturate-150 hover:bg-black/[0.24]";

  // The panel can be pulled down to close the screen, as a sheet is: past 110 points, or flicked, it goes.
  const drag = useRef<{ y: number; t: number; id: number; on: boolean } | null>(null);
  const setDrag = (px: number) => panel.current?.style.setProperty("--qr-drag", `${px.toFixed(1)}px`);
  const panelDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, [role=radio], [data-qr-tiles]")) return;
    drag.current = { y: e.clientY, t: performance.now(), id: e.pointerId, on: false };
  };
  const panelMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) < 6) return;
      d.on = true;
      panel.current?.setPointerCapture?.(e.pointerId);
    }
    setDrag(dy > 0 ? dy : -Math.sqrt(-dy) * 2);
  };
  const panelUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const dy = e.clientY - d.y;
    const speed = dy / Math.max(1, performance.now() - d.t);
    if (dy > 110 || speed > 0.6) return onClose();
    animate(dy > 0 ? dy : 0, 0, { type: "spring", visualDuration: 0.35, bounce: 0.2, onUpdate: setDrag });
  };
  // Telegram's sheet takes the light or dark of the colours too, not only the backdrop.
  const ink = night ? "#ffffff" : "#1f1d1a";
  const sheet = night ? "#1c1b1a" : "#ffffff";

  return (
    <div ref={root} className="absolute inset-0 select-none">
      {/* The backdrop, painting into the growing card as the screen opens; its motif fades from one to the next. */}
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: MESH, opacity: "var(--qr-bg, 1)" }}>
        <AnimatePresence initial={false}>
          {theme.motif && (
            <motion.div
              key={theme.motif}
              className="pointer-events-none absolute inset-0"
              style={{ background: MOTIFS[theme.motif], mixBlendMode: "soft-light" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: night ? 0.55 : 0.75 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: "linear" }}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="absolute inset-0" style={{ opacity: "var(--qr-in, 1)", transform: "translate3d(0, calc((1 - var(--qr-in, 1)) * 18px), 0)" }}>
        <div ref={bar} className="absolute inset-x-0 top-0 flex h-[calc(env(safe-area-inset-top)+56px)] items-end justify-end px-4 pb-1.5">
          <button
            type="button"
            aria-label={t("common.more")}
            aria-haspopup="menu"
            disabled={!url || busy}
            className={cn("grid size-11 place-items-center rounded-full transition active:scale-[0.92] disabled:opacity-50", glass)}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
          >
            <Ellipsis size={21} strokeWidth={1.9} />
          </button>
        </div>

        {lay && (
          <>
            <div
              data-my-qr
              className="absolute bg-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]"
              style={{ left: lay.cardX, top: lay.cardY, width: lay.cardW, height: lay.cardH, borderRadius: lay.radius }}
            >
              <div className="absolute" style={{ left: lay.imgX, top: lay.imgY, width: lay.img, height: lay.img }}>
                {/* A new code (after Reset) crossfades with the old one. */}
                <AnimatePresence initial={false}>
                  {shape ? (
                    <motion.div key={token} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                      <div
                        role="img"
                        aria-label={t("settings.qr.codeLabel", { name: me.name })}
                        className="absolute inset-0"
                        style={{ ...fill(lay.cardX + lay.imgX, lay.cardY + lay.imgY), WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}
                      />
                      {/* The mark in the middle of the code: Parley's, white on the disc, landing with a little turn. */}
                      <motion.img
                        src="/logo-white.svg"
                        alt=""
                        aria-hidden
                        draggable={false}
                        className="absolute top-1/2 left-1/2"
                        style={{ width: ((shape.hole - 1.2) / shape.size) * lay.img * 0.5, x: "-50%", y: "-54%" }}
                        initial={{ scale: 0.3, rotate: -35, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        transition={{ type: "spring", visualDuration: 0.5, bounce: 0.45, delay: 0.12 }}
                      />
                    </motion.div>
                  ) : problem ? (
                    <motion.p key="problem" role="alert" className="absolute inset-0 grid place-items-center px-2 text-center text-[13.5px] leading-relaxed text-[#c4352b]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {errorText(problem)}
                    </motion.p>
                  ) : (
                    <motion.div key="wait" className="absolute inset-0 overflow-hidden rounded-[22px] bg-black/[0.05]" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                      <div className="qr-shimmer absolute inset-0" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <p
                ref={text}
                dir="ltr"
                className="qr-handle absolute line-clamp-2 text-center leading-[1.15] font-extrabold break-all text-transparent"
                style={{ left: textX, top: textY, width: textW, fontSize: lay.font, ...fill(lay.cardX + textX, lay.cardY + textY), WebkitBackgroundClip: "text", backgroundClip: "text" }}
              >
                {handle}
              </p>
            </div>
            <div data-qr-avatar className="absolute" style={{ left: Math.floor((box!.w - lay.avatar) / 2), top: lay.cardY - Math.floor(lay.avatar * 0.7) }}>
              <Avatar name={me.name} hue={me.hue} photo={me.photo} size={lay.avatar} />
            </div>
          </>
        )}
      </div>

      {/* The panel, floating a little in from the edges: close, the colours' light or dark, the colours, Share and Scan. It
          rises in as the screen opens, can be pulled down to close it, and takes the colours' light or dark itself. */}
      <div
        ref={panel}
        className="absolute inset-x-[6px] bottom-[6px] flex justify-center md:bottom-4"
        style={{ transform: "translate3d(0, calc((1 - var(--qr-in, 1)) * (100% + 24px) + var(--qr-drag, 0px)), 0)" }}
        onPointerDown={panelDown}
        onPointerMove={panelMove}
        onPointerUp={panelUp}
        onPointerCancel={panelUp}
      >
        <div
          className="w-full max-w-[440px] rounded-t-[38px] rounded-b-[44px] pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-10px_40px_-20px_rgb(0_0_0/0.35)] transition-[background-color,color] duration-300 ease-linear md:rounded-[38px] md:pb-5"
          style={{ backgroundColor: sheet, color: ink }}
        >
          <div className="relative h-[66px] touch-none">
            <button
              type="button"
              aria-label={t("common.close")}
              onClick={onClose}
              className="absolute top-4 left-4 grid size-11 place-items-center rounded-full transition active:scale-[0.92]"
              style={{ backgroundColor: night ? "rgb(255 255 255 / 0.1)" : "rgb(0 0 0 / 0.055)" }}
            >
              <X size={21} strokeWidth={2} />
            </button>
            <h2 className="absolute inset-x-[76px] top-[36px] -translate-y-1/2 truncate text-center text-[17px] font-semibold">{t("settings.qr.title")}</h2>
            <button
              type="button"
              aria-label={night ? t("settings.qr.light") : t("settings.qr.dark")}
              onClick={onNight}
              className="absolute top-4 right-4 grid size-11 place-items-center rounded-full transition active:scale-[0.92]"
              style={{ backgroundColor: night ? "rgb(255 255 255 / 0.1)" : "rgb(0 0 0 / 0.055)" }}
            >
              <DayNight night={night} />
            </button>
          </div>
          <Tiles theme={theme} night={night} ink={ink} sheet={sheet} onPick={onTheme} label={t("settings.qr.colours")} />
          <div className="mt-[14px] flex flex-col gap-2 px-5">
            <button
              type="button"
              disabled={!url || busy}
              onClick={() => void shareImage()}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold transition-[transform,background-color,color,opacity] duration-300 active:scale-[0.98] disabled:opacity-60"
              style={{ backgroundColor: ink, color: sheet }}
            >
              {canShareFiles ? <Share2 size={19} aria-hidden /> : <Download size={19} aria-hidden />} {canShareFiles ? t("settings.qr.shareImage") : t("settings.qr.saveImage")}
            </button>
            <button
              type="button"
              onClick={onScan}
              className="flex h-[52px] w-full items-center justify-center gap-1.5 rounded-full text-[17px] font-semibold transition-[transform,background-color] duration-300 active:scale-[0.98]"
              style={{ backgroundColor: night ? "rgb(255 255 255 / 0.1)" : "rgb(31 29 26 / 0.07)" }}
            >
              <ScanQrCode size={19} aria-hidden /> {t("settings.qr.scan")}
            </button>
          </div>
        </div>
      </div>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      <ConfirmSheet
        state={confirm ? { title: t("settings.qr.resetTitle"), body: t("settings.qr.resetBody"), label: t("settings.qr.resetAction"), danger: true, run: () => void reset() } : null}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
}

// The day-and-night button: a moon by day (to go dark), a sun by night. The moon's bite slides off as it shrinks to the sun's
// core and the rays turn out round it; back again the other way.
function DayNight({ night }: { night: boolean }) {
  const id = useId();
  const spring = { type: "spring", visualDuration: 0.45, bounce: 0.25 } as const;
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden>
      <mask id={id}>
        <rect width="24" height="24" fill="white" />
        <motion.circle r="6.4" fill="black" initial={false} animate={night ? { cx: 26, cy: -2 } : { cx: 16.8, cy: 7.2 }} transition={spring} />
      </mask>
      <motion.circle cx="12" cy="12" fill="currentColor" mask={`url(#${id})`} initial={false} animate={{ r: night ? 4.4 : 7.6 }} transition={spring} />
      <motion.g
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        style={{ originX: "12px", originY: "12px" }}
        initial={false}
        animate={night ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.4, rotate: -90 }}
        transition={spring}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180;
          return <line key={a} x1={12 + Math.cos(rad) * 7.2} y1={12 + Math.sin(rad) * 7.2} x2={12 + Math.cos(rad) * 9.4} y2={12 + Math.sin(rad) * 9.4} />;
        })}
      </motion.g>
    </svg>
  );
}

// The colours, in a row that scrolls sideways: each a small picture of its backdrop with a white card on it. The chosen one is
// ringed (a gap of the panel's colour, then a line), its card gives a little bounce, and the row glides it into the middle.
function Tiles({ theme, night, ink, sheet, onPick, label }: { theme: QrTheme; night: boolean; ink: string; sheet: string; onPick: (id: string) => void; label: string }) {
  const { t } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = row.current;
    const tile = el?.querySelector<HTMLElement>(`[data-qr-tile="${theme.id}"]`);
    if (!el || !tile) return;
    const left = tile.offsetLeft - (el.clientWidth - tile.offsetWidth) / 2;
    el.scrollTo({ left, behavior: first.current ? "instant" : "smooth" });
    first.current = false;
  }, [theme.id]);
  return (
    <div ref={row} data-qr-tiles role="radiogroup" aria-label={label} className="no-scrollbar flex h-[120px] touch-pan-x items-center gap-2 overflow-x-auto px-4">
      {QR_THEMES.map((x) => {
        const on = x.id === theme.id;
        const c = night ? x.night : x.day;
        return (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={x.name ? t(x.name) : "Parley"}
            data-qr-tile={x.id}
            onClick={() => onPick(x.id)}
            className="relative grid h-[108px] w-[82px] shrink-0 place-items-center rounded-[14px] outline-none transition-[box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{
              ...vars(c, night),
              backgroundImage: MESH,
              boxShadow: on ? `0 0 0 3px ${sheet}, 0 0 0 5px ${ink}` : `inset 0 0 0 1px rgb(255 255 255 / 0.12)`,
            }}
          >
            {x.motif && <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px] opacity-70 mix-blend-soft-light" style={{ background: MOTIFS[x.motif] }} />}
            <motion.span
              className="relative grid size-[40px] place-items-center rounded-[11px] bg-white shadow-[0_8px_14px_-8px_rgb(0_0_0/0.55)]"
              initial={false}
              animate={on ? { scale: [1, 1.38, 1], rotate: [0, -6, 0] } : { scale: 1, rotate: 0 }}
              transition={on ? { duration: 0.7, times: [0, 0.38, 1], ease: [0.32, 0.72, 0, 1] } : { duration: 0.2 }}
            >
              {TILE_QR && (
                <svg viewBox={`0 0 ${TILE_QR.size} ${TILE_QR.size}`} className="size-[29px]" aria-hidden>
                  <path d={TILE_QR.path} fill={c[2]} />
                </svg>
              )}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

// A small QR code for the tiles, the same for every one: only its colours change.
const TILE_QR = qrShape("parley", { hole: false });

// The card drawn as a picture, 1080 by 1440: the backdrop, the white card, the code and username filled with the darkened
// backdrop, the mark, and the photo (or the initials on their colour) resting on the card.
async function drawCard(o: { shape: NonNullable<ReturnType<typeof qrShape>>; colours: QrTheme["day"]; dim: number; handle: string; name: string; hue: number; photo: HTMLImageElement | null; font: string }): Promise<Blob> {
  const W = 1080;
  const H = 1440;
  const bg = document.createElement("canvas");
  bg.width = W;
  bg.height = H;
  const b = bg.getContext("2d")!;
  // The base: the first colour to the third along a line at 160 degrees, then the glows over it.
  const a = (160 * Math.PI) / 180;
  const len = Math.abs(W * Math.sin(a)) + Math.abs(H * Math.cos(a));
  const dx = (Math.sin(a) * len) / 2;
  const dy = (-Math.cos(a) * len) / 2;
  const lin = b.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy);
  lin.addColorStop(0, o.colours[0]);
  lin.addColorStop(1, o.colours[2]);
  b.fillStyle = lin;
  b.fillRect(0, 0, W, H);
  for (const [x, y, rw, rh, c, reach] of GLOWS) {
    const rx = rw * W;
    const ry = rh * H;
    b.save();
    b.translate(x * W, y * H);
    b.scale(1, ry / rx);
    const g = b.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, o.colours[c]);
    g.addColorStop(reach, `${o.colours[c]}00`);
    b.fillStyle = g;
    b.fillRect(-x * W, (-y * H * rx) / ry, W, (H * rx) / ry);
    b.restore();
  }
  const ink = document.createElement("canvas");
  ink.width = W;
  ink.height = H;
  const i = ink.getContext("2d")!;
  i.drawImage(bg, 0, 0);
  i.fillStyle = `rgb(0 0 0 / ${o.dim})`;
  i.fillRect(0, 0, W, H);

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  x.drawImage(bg, 0, 0);
  const cardW = 760;
  const cardH = Math.round(cardW * 1.1);
  const avatar = 250;
  const cardX = (W - cardW) / 2;
  const cardY = Math.round((H - cardH - avatar * 0.7) / 2 + avatar * 0.7);
  x.save();
  x.shadowColor = "rgb(0 0 0 / 0.3)";
  x.shadowBlur = 80;
  x.shadowOffsetY = 40;
  x.fillStyle = "#fff";
  x.beginPath();
  x.roundRect(cardX, cardY, cardW, cardH, 106);
  x.fill();
  x.restore();
  const img = 556;
  const imgX = cardX + (cardW - img) / 2;
  const imgY = cardY + (cardW - img) / 2;
  const k = img / o.shape.size;
  const inked = x.createPattern(ink, "no-repeat")!;
  x.save();
  x.setTransform(k, 0, 0, k, imgX, imgY);
  x.fillStyle = inked;
  inked.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, -imgX / k, -imgY / k]));
  x.fill(new Path2D(o.shape.path));
  x.restore();
  inked.setTransform(new DOMMatrix());
  // The mark.
  const logo = new Image();
  logo.src = "/logo-white.svg";
  await logo.decode().catch(() => {});
  if (logo.naturalWidth) {
    const lw = ((o.shape.hole - 1.2) / o.shape.size) * img * 0.5;
    const lh = (lw * logo.naturalHeight) / logo.naturalWidth;
    x.drawImage(logo, W / 2 - lw / 2, imgY + img / 2 - lh * 0.54, lw, lh);
  }
  // The username, as large as fits.
  let size = 62;
  x.textAlign = "center";
  x.textBaseline = "middle";
  do {
    x.font = `800 ${size}px ${o.font}`;
    size -= 2;
  } while (x.measureText(o.handle).width > cardW - 120 && size > 28);
  x.fillStyle = inked;
  x.fillText(o.handle, W / 2, imgY + img + (cardY + cardH - imgY - img) / 2 - 10);
  // The photo, or the initials on their colour.
  const ax = W / 2 - avatar / 2;
  const ay = cardY - avatar * 0.7;
  x.save();
  x.beginPath();
  x.arc(W / 2, ay + avatar / 2, avatar / 2, 0, Math.PI * 2);
  x.clip();
  if (o.photo?.complete && o.photo.naturalWidth) {
    const s = Math.max(avatar / o.photo.naturalWidth, avatar / o.photo.naturalHeight);
    const pw = o.photo.naturalWidth * s;
    const ph = o.photo.naturalHeight * s;
    x.drawImage(o.photo, ax + (avatar - pw) / 2, ay + (avatar - ph) / 2, pw, ph);
  } else {
    const m = /hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\), hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)/.exec(hueGradient(o.hue));
    const g = x.createLinearGradient(ax, ay, ax + avatar, ay + avatar);
    g.addColorStop(0, m ? `hsl(${m[1]} ${m[2]}% ${m[3]}%)` : "#888");
    g.addColorStop(1, m ? `hsl(${m[4]} ${m[5]}% ${m[6]}%)` : "#555");
    x.fillStyle = g;
    x.fillRect(ax, ay, avatar, avatar);
    x.fillStyle = "#fff";
    x.font = `600 ${Math.round(avatar * 0.36)}px ${o.font}`;
    x.fillText(initials(o.name), W / 2, ay + avatar / 2 + 2);
  }
  x.restore();
  return new Promise((done, fail) => c.toBlob((blob) => (blob ? done(blob) : fail(new Error("no picture"))), "image/png"));
}

// ----- Scan code -----

type Rect = { x: number; y: number; w: number; h: number };
type Seen = { text: string; at: { x: number; y: number }[] | null };

// The frame's resting place: a square a little above the middle, 66 points in from the sides on a phone.
function frameFor(w: number, h: number): Rect {
  const side = Math.round(Math.max(190, Math.min(300, Math.min(w, h * 0.62) - 132)));
  return { x: Math.round((w - side) / 2), y: Math.round((h - side) / 2 - Math.min(40, h * 0.05)), w: side, h: side };
}
const CORNER = 6;
const ARM = 24;
// Round the frame the picture is darkened by half; once a code is caught, by four fifths.
const REST_DARK = 0.5;
const FOCUS_DARK = 0.8;

function ScanCode({ back, onMine, onClose }: { back: boolean; onMine: () => void; onClose: () => void }) {
  const { t, errorText } = useI18n();
  const { sync } = useApp();
  const router = useAppRouter();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const dim = useRef<SVGPathElement>(null);
  const arms = useRef<(SVGPathElement | null)[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  // starting → live (the camera's picture) → seen (the frame on a code) → result (their card, or what was wrong); off when
  // there is no camera to use.
  const [phase, setPhase] = useState<"starting" | "live" | "seen" | "result" | "off">("starting");
  const [hit, setHit] = useState<{ token: string; card: ContactLinkCard } | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [opening, setOpening] = useState(false);
  const [reading, setReading] = useState(false);
  const [torch, setTorch] = useState<null | boolean>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const paused = useRef(false);
  // What's drawn: the frame (and how much of its sides the corners still show, 1 all of them, 0 just the corners) and how dark
  // round it. Written straight to the SVG on each step of a move, not through React.
  const now = useRef({ rect: { x: 0, y: 0, w: 0, h: 0 } as Rect, reveal: 1, dark: REST_DARK });
  const moves = useRef<{ stop: () => void }[]>([]);

  const draw = () => {
    const s = size;
    if (!s) return;
    const { rect: r, reveal, dark } = now.current;
    const c = Math.min(CORNER, r.w / 2, r.h / 2);
    const hole = `M${r.x + c} ${r.y}H${r.x + r.w - c}A${c} ${c} 0 0 1 ${r.x + r.w} ${r.y + c}V${r.y + r.h - c}A${c} ${c} 0 0 1 ${r.x + r.w - c} ${r.y + r.h}H${r.x + c}A${c} ${c} 0 0 1 ${r.x} ${r.y + r.h - c}V${r.y + c}A${c} ${c} 0 0 1 ${r.x + c} ${r.y}Z`;
    dim.current?.setAttribute("d", `M0 0H${s.w}V${s.h}H0Z${hole}`);
    dim.current?.setAttribute("fill-opacity", dark.toFixed(3));
    // Each corner: from the middle of one side, round the corner, to the middle of the next; only the stretch round the
    // corner shows, ARM points each way, as `reveal` falls from the whole line.
    const hw = r.w / 2;
    const hh = r.h / 2;
    const arc = (Math.PI / 2) * c;
    const paths = [
      `M${r.x} ${r.y + hh}V${r.y + c}A${c} ${c} 0 0 1 ${r.x + c} ${r.y}H${r.x + hw}`,
      `M${r.x + hw} ${r.y}H${r.x + r.w - c}A${c} ${c} 0 0 1 ${r.x + r.w} ${r.y + c}V${r.y + hh}`,
      `M${r.x + r.w} ${r.y + hh}V${r.y + r.h - c}A${c} ${c} 0 0 1 ${r.x + r.w - c} ${r.y + r.h}H${r.x + hw}`,
      `M${r.x + hw} ${r.y + r.h}H${r.x + c}A${c} ${c} 0 0 1 ${r.x} ${r.y + r.h - c}V${r.y + hh}`,
    ];
    paths.forEach((d, i) => {
      const el = arms.current[i];
      if (!el) return;
      const first = i % 2 === 0 ? hh - c : hw - c;
      const second = i % 2 === 0 ? hw - c : hh - c;
      const total = first + arc + second;
      const mid = first + arc / 2;
      const half = Math.min(ARM, first, second) + arc / 2;
      const from = (mid - half) * (1 - reveal);
      const to = total - (total - (mid + half)) * (1 - reveal);
      el.setAttribute("d", d);
      el.setAttribute("stroke-dasharray", `${Math.max(0, to - from).toFixed(2)} ${(total * 2).toFixed(2)}`);
      el.setAttribute("stroke-dashoffset", (-from).toFixed(2));
    });
  };
  const drawRef = useRef(draw);
  drawRef.current = draw;

  // A spring from where things are now to `to`.
  const move = (to: Partial<{ rect: Rect; reveal: number; dark: number }>, spring: { visualDuration: number; bounce: number; delay?: number }) => {
    const from = { ...now.current, rect: { ...now.current.rect } };
    const ctl = animate(0, 1, {
      type: "spring",
      visualDuration: reduce ? 0.001 : spring.visualDuration,
      bounce: spring.bounce,
      delay: reduce ? 0 : spring.delay,
      onUpdate: (p) => {
        const l = (a: number, b: number) => a + (b - a) * p;
        if (to.rect) now.current.rect = { x: l(from.rect.x, to.rect.x), y: l(from.rect.y, to.rect.y), w: l(from.rect.w, to.rect.w), h: l(from.rect.h, to.rect.h) };
        if (to.reveal !== undefined) now.current.reveal = l(from.reveal, to.reveal);
        if (to.dark !== undefined) now.current.dark = l(from.dark, to.dark);
        drawRef.current();
      },
    });
    moves.current.push(ctl);
    return ctl;
  };

  useLayoutEffect(() => {
    const measure = () => root.current && setSize({ w: root.current.offsetWidth, h: root.current.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, []);
  const frame = size ? frameFor(size.w, size.h) : null;
  // Opening: the frame grows from four tenths of its size as its corners draw in from whole sides.
  const opened = useRef(false);
  useLayoutEffect(() => {
    if (!frame) return;
    if (!opened.current) {
      opened.current = true;
      const k = 0.4;
      now.current = { rect: { x: frame.x + (frame.w * (1 - k)) / 2, y: frame.y + (frame.h * (1 - k)) / 2, w: frame.w * k, h: frame.h * k }, reveal: 1, dark: REST_DARK };
      draw();
      move({ rect: frame }, { visualDuration: 0.8, bounce: 0, delay: 0.1 });
      move({ reveal: 0 }, { visualDuration: 0.85, bounce: 0.1, delay: 0.15 });
      return;
    }
    if (phase === "live" || phase === "starting" || phase === "off") {
      now.current.rect = frame;
      draw();
    }
    // The frame follows the screen's size; the rest of what it does is in found() and again().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame?.x, frame?.y, frame?.w]);
  useEffect(() => () => moves.current.forEach((m) => m.stop()), []);

  // A code read: from the camera the frame springs onto it first and the rest darkens, then it's acted on.
  const found = (seen: Seen, fromCamera: boolean) => {
    paused.current = true;
    if (fromCamera && size && video.current && seen.at?.length) {
      const v = video.current;
      const k = Math.max(size.w / v.videoWidth, size.h / v.videoHeight);
      const ox = (size.w - v.videoWidth * k) / 2;
      const oy = (size.h - v.videoHeight * k) / 2;
      const xs = seen.at.map((p) => p.x * k + ox);
      const ys = seen.at.map((p) => p.y * k + oy);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const side = Math.max(120, Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.18);
      move({ rect: { x: cx - side / 2, y: cy - side / 2, w: side, h: side }, dark: FOCUS_DARK }, { visualDuration: 0.4, bounce: 0.15 });
    } else {
      move({ dark: FOCUS_DARK }, { visualDuration: 0.3, bounce: 0 });
    }
    setPhase("seen");
    window.setTimeout(() => act(seen.text), fromCamera && !reduce ? 520 : 0);
  };
  const act = (text: string) => {
    const path = parleyPath(text);
    if (!path) {
      setProblem(failure("qr.notParley"));
      setPhase("result");
      return;
    }
    const contact = /^\/add\/([A-Za-z0-9_-]{20,64})$/.exec(path);
    if (contact) {
      setReading(true);
      void answered(() => contactCard(contact[1])).then((res) => {
        setReading(false);
        if (!res.ok) setProblem(res);
        else setHit({ token: contact[1], card: res.card });
        setPhase("result");
      });
      return;
    }
    onClose();
    router.push(path);
  };
  const again = () => {
    setHit(null);
    setProblem(null);
    setPhase(track.current ? "live" : "off");
    if (frame) move({ rect: frame, dark: REST_DARK }, { visualDuration: 0.4, bounce: 0.1 });
    paused.current = false;
  };
  // Message: the chat with them, made if it isn't there yet, and on this device before it opens.
  const message = async () => {
    if (!hit) return;
    setOpening(true);
    setProblem(null);
    const res = await answered(() => openContactLink(hit.token));
    if (!res.ok) {
      setOpening(false);
      return setProblem(res);
    }
    await sync().catch(() => {});
    onClose();
    router.push(`/chats/${res.chatId}`);
  };
  const fromPhoto = async (picked: File | undefined) => {
    if (!picked) return;
    setProblem(null);
    setHit(null);
    setReading(true);
    let text: string | null = null;
    try {
      text = await decodeQrImage(picked);
    } catch {
      setReading(false);
      setProblem(failure("qr.photoUnreadable"));
      return setPhase("result");
    }
    setReading(false);
    if (!text) {
      setProblem(failure("qr.noCode"));
      return setPhase("result");
    }
    found({ text, at: null }, false);
  };

  // The camera, and reading it: the browser's own reader where it has one (with the code's corners), else jsQR on frames.
  const foundRef = useRef(found);
  foundRef.current = found;
  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((x) => x.stop());
      track.current = null;
    };
    void (async () => {
      if (!(await ensureDevice("camera"))) {
        if (!stopped) setPhase("off");
        return;
      }
      if (stopped) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (err) {
        if (!stopped) {
          setPhase("off");
          if (!blockedBy(err, "camera")) setProblem(failure("qr.cameraUnavailable"));
        }
        return;
      }
      if (stopped) return stop();
      const el = video.current;
      if (!el) return stop();
      el.srcObject = stream;
      await el.play().catch(() => {});
      const tr = stream.getVideoTracks()[0] ?? null;
      track.current = tr;
      const caps = (tr?.getCapabilities?.() ?? {}) as { torch?: boolean };
      if (caps.torch) setTorch(false);
      setPhase((p) => (p === "starting" ? "live" : p));
      type Detector = { detect: (s: CanvasImageSource) => Promise<{ rawValue: string; cornerPoints?: { x: number; y: number }[] }[]> };
      const BD = (window as unknown as { BarcodeDetector?: { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
      let detector: Detector | null = null;
      try {
        if (BD && ((await BD.getSupportedFormats?.()) ?? []).includes("qr_code")) detector = new BD({ formats: ["qr_code"] });
      } catch {}
      const jsQR = detector ? null : (await import("jsqr")).default;
      const scan = async () => {
        if (stopped) return;
        let seen: Seen | null = null;
        if (!paused.current && el.videoWidth > 0) {
          if (detector) {
            const r = (await detector.detect(el).catch(() => []))[0];
            if (r?.rawValue) seen = { text: r.rawValue, at: r.cornerPoints ?? null };
          } else if (jsQR) {
            const w = el.videoWidth;
            const h = el.videoHeight;
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(el, 0, 0, w, h);
              const r = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" });
              if (r?.data) seen = { text: r.data, at: [r.location.topLeftCorner, r.location.topRightCorner, r.location.bottomRightCorner, r.location.bottomLeftCorner] };
            }
          }
        }
        if (stopped) return;
        if (seen && !paused.current) foundRef.current(seen, true);
        timer = window.setTimeout(() => void scan(), 200);
      };
      void scan();
    })();
    return stop;
  }, []);
  const flip = async () => {
    const tr = track.current;
    if (!tr || torch === null) return;
    const next = !torch;
    await tr.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] }).then(
      () => setTorch(next),
      () => {},
    );
  };

  const who = hit?.card.user;
  const first = who?.name.split(" ")[0] ?? "";
  const why =
    hit?.card.state === "self"
      ? t("chats.contactLink.self")
      : hit?.card.state === "youBlocked"
        ? t("errors.contacts.youBlocked")
        : hit?.card.state === "unreachable"
          ? t("errors.contacts.unreachable")
          : hit?.card.state === "refused"
            ? t("errors.contacts.messagesRefused", { name: first })
            : null;
  const controls = phase === "live" || phase === "starting" || phase === "off";
  const glass = "bg-white/[0.14] text-white backdrop-blur-xl backdrop-saturate-150 hover:bg-white/[0.2]";

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-black text-white" style={{ opacity: "var(--qr-bg, 1)" }}>
      <video ref={video} playsInline muted aria-label={t("calls.device.cameraView")} className="absolute inset-0 size-full object-cover" />
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        <path ref={dim} fill="#000" fillRule="evenodd" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            ref={(el) => {
              arms.current[i] = el;
            }}
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>

      {/* The bar: back to My code (or close), and My code from New chat. */}
      <div className="absolute inset-x-0 top-0 flex h-[calc(env(safe-area-inset-top)+56px)] items-end justify-between px-3 pb-1.5">
        <button type="button" aria-label={back ? t("common.back") : t("common.close")} onClick={back ? onMine : onClose} className={cn("grid size-11 place-items-center rounded-full transition active:scale-[0.92]", glass)}>
          {back ? <ChevronLeft size={24} strokeWidth={2} className="rtl:-scale-x-100" /> : <X size={21} strokeWidth={2} />}
        </button>
        {!back && (
          <button type="button" onClick={onMine} className={cn("flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition active:scale-[0.96]", glass)}>
            <QrCode size={18} strokeWidth={1.9} aria-hidden /> {t("settings.qr.mine")}
          </button>
        )}
      </div>

      {frame && (
        <motion.div className="pointer-events-none absolute inset-x-0 px-8 text-center" style={{ bottom: size!.h - frame.y + 34 }} animate={{ opacity: controls ? 1 : 0 }} transition={{ duration: 0.2 }}>
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.01em]">{t("settings.qr.scanTitle")}</h2>
          <p className="mx-auto mt-2 max-w-[300px] text-[15px] leading-snug text-white/80" role="status">
            {phase === "starting" ? t("calls.device.startingCamera") : t("settings.qr.pointCamera")}
          </p>
        </motion.div>
      )}
      {frame && phase === "off" && problem && (
        <p role="alert" className="absolute grid place-items-center px-6 text-center text-[15px] leading-relaxed text-white/90" style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
          {errorText(problem)}
        </p>
      )}
      {frame && (
        <motion.div className="absolute inset-x-0 flex justify-center gap-6" style={{ top: Math.min(frame.y + frame.h + 56, size!.h - 72 - 28) }} animate={{ opacity: controls ? 1 : 0, y: controls ? 0 : 12 }} transition={{ duration: 0.22 }}>
          <button type="button" aria-label={t("settings.qr.fromPhoto")} disabled={reading || !controls} onClick={() => file.current?.click()} className={cn("grid size-[72px] place-items-center rounded-full transition active:scale-[0.92]", glass)}>
            <ImageIcon size={28} strokeWidth={1.7} />
          </button>
          {torch !== null && (
            <button type="button" aria-label={torch ? t("settings.qr.torchOff") : t("settings.qr.torchOn")} aria-pressed={torch} disabled={!controls} onClick={() => void flip()} className={cn("grid size-[72px] place-items-center rounded-full transition active:scale-[0.92]", torch ? "bg-white text-black" : glass)}>
              {torch ? <FlashlightOff size={28} strokeWidth={1.7} /> : <Flashlight size={28} strokeWidth={1.7} />}
            </button>
          )}
        </motion.div>
      )}
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        data-qr-photo
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          void fromPhoto(picked);
        }}
      />

      {/* What was read: their card, or what was wrong, rising from the bottom. */}
      <AnimatePresence>
        {phase === "result" && (
          <motion.div
            key="result"
            className="absolute inset-x-0 bottom-0 flex justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))] text-foreground"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            exit={{ y: "105%" }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.12 }}
          >
            {hit && who ? (
              <div data-scanned-card className="glass-strong flex w-full max-w-[420px] flex-col items-center rounded-[32px] px-6 pt-7 pb-4 text-center">
                <Avatar name={who.name} hue={who.hue} photo={who.photo} size={84} />
                <p className="mt-4 max-w-full text-[22px] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]" dir="auto">
                  {who.name}
                </p>
                <p className="mt-1 text-[14px] text-muted-foreground">
                  <bdi dir="ltr">@{who.handle}</bdi>
                </p>
                {who.about && (
                  <p className="mt-3 max-w-full text-[14.5px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]" dir="auto">
                    {who.about}
                  </p>
                )}
                {why && <p className="mt-3.5 text-[14px] leading-relaxed text-muted-foreground">{why}</p>}
                {problem && (
                  <p role="alert" className="mt-3 text-[14px] leading-relaxed text-(--danger)">
                    {errorText(problem)}
                  </p>
                )}
                {hit.card.state === "open" && (
                  <Button className="mt-6 h-[50px] w-full text-[16px]" disabled={opening} onClick={() => void message()}>
                    <MessageCircle size={18} aria-hidden /> {opening ? t("chats.contactLink.opening") : t("chats.contactLink.message")}
                  </Button>
                )}
                <Button variant="ghost" className="mt-1.5 h-[46px] w-full" disabled={opening} onClick={again}>
                  {t("settings.qr.scanAgain")}
                </Button>
              </div>
            ) : (
              <div className="glass-strong flex w-full max-w-[420px] flex-col items-center rounded-[32px] px-6 pt-6 pb-4 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-foreground/[0.07]">
                  <ScanQrCode size={26} strokeWidth={1.6} aria-hidden />
                </span>
                <p role="alert" className="mt-4 text-[16px] leading-relaxed font-medium">
                  {problem ? errorText(problem) : null}
                </p>
                <Button variant="glass" className="mt-5 h-[48px] w-full" onClick={again}>
                  {t("settings.qr.scanAgain")}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {reading && <div aria-hidden className="pointer-events-none absolute inset-0 animate-pulse bg-white/[0.04]" />}
    </div>
  );
}

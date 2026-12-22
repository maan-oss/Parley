"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AtSign, Ellipsis, LogOut, QrCode, Search, UserPlus, Users } from "lucide-react";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, useIsDesktop, useReduceMotion, type MenuItem } from "./ui";
import { copyToClipboard } from "@/lib/clipboard";
import { openAccounts, useOtherAccounts } from "./accounts-store";

// The top of Settings, as Telegram's: you, large and centred (your photo, your name, your number and username), under
// floating glass keys rather than a bar: your QR code on the start side, Search and ⋯ on the end.
//
// Scrolled up, the photo is pulled up into the camera at the top of the screen: it moves straight for it as its circle
// shrinks as (1 − p)^0.85 over the first 135 points, darkening as it nears, and a dark neck reaches down from the camera to
// meet it, so it reads as drawn in rather than shrinking away; scrolled back, it comes out the same way. The name rides up
// with the page until it reaches the top, shrinking over its last 36 points into the title, and a glass pill forms round
// it; the page under it softens into the top edge. Pulled down past the top, the photo follows the finger part of the way
// and grows a little.
//
// Everything moves by transform and opacity only, written on each scroll frame; the list under it scrolls as it always did.
const SUCK_END = 135;
const MORPH = 36;
const NAME = 28;
const TITLE = 17;
const STATUS = 15;
const SUB = 12;
const HOLE = 9; // the camera's dot, drawn as the photo is pulled into it
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// The neck between two circles (the photo and the camera), as a soft bridge: the shape two drops make as they pull apart.
// A circle at (x1, y1) of radius r1 and one at (x2, y2) of radius r2; empty once they are too far apart.
function neck(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number, reach: number): string {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (r1 <= 0.5 || r2 <= 0.5 || d > r1 + r2 + reach || d <= Math.abs(r1 - r2)) return "";
  const v = 0.5;
  const handle = 2.4;
  let u1 = 0;
  let u2 = 0;
  if (d < r1 + r2) {
    u1 = Math.acos(Math.min(1, Math.max(-1, (r1 * r1 + d * d - r2 * r2) / (2 * r1 * d))));
    u2 = Math.acos(Math.min(1, Math.max(-1, (r2 * r2 + d * d - r1 * r1) / (2 * r2 * d))));
  }
  const between = Math.atan2(y2 - y1, x2 - x1);
  const spread = Math.acos(Math.min(1, Math.max(-1, (r1 - r2) / d)));
  const a1 = between + u1 + (spread - u1) * v;
  const a2 = between - u1 - (spread - u1) * v;
  const a3 = between + Math.PI - u2 - (Math.PI - u2 - spread) * v;
  const a4 = between - Math.PI + u2 + (Math.PI - u2 - spread) * v;
  const at = (x: number, y: number, a: number, r: number): [number, number] => [x + r * Math.cos(a), y + r * Math.sin(a)];
  const p1 = at(x1, y1, a1, r1);
  const p2 = at(x1, y1, a2, r1);
  const p3 = at(x2, y2, a3, r2);
  const p4 = at(x2, y2, a4, r2);
  const total = r1 + r2;
  const pull = Math.min(v * handle, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / total) * Math.min(1, (d * 2) / total);
  const h1 = at(p1[0], p1[1], a1 - Math.PI / 2, r1 * pull);
  const h2 = at(p2[0], p2[1], a2 + Math.PI / 2, r1 * pull);
  const h3 = at(p3[0], p3[1], a3 + Math.PI / 2, r2 * pull);
  const h4 = at(p4[0], p4[1], a4 - Math.PI / 2, r2 * pull);
  const f = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return `M${f(p1)}C${f(h1)} ${f(h3)} ${f(p3)}A${r2.toFixed(1)} ${r2.toFixed(1)} 0 ${d > r1 ? 1 : 0} 0 ${f(p4)}C${f(h4)} ${f(h2)} ${f(p2)}Z`;
}

export function SettingsHero({ onQr, qrRef, onSearch, onSignOut }: { onQr: () => void; qrRef: RefObject<HTMLButtonElement | null>; onSearch: (from: DOMRect) => void; onSignOut: () => void }) {
  const { state, toast } = useApp();
  const { t, dir } = useI18n();
  const me = state.me;
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  // ⋯: your username to copy, your other accounts (or a first one to add), and signing out, as Telegram's keeps them.
  const { count: accounts } = useOtherAccounts(me.id);
  const items: MenuItem[] = [
    {
      key: "copy",
      label: t("settings.home.copyUsername"),
      icon: AtSign,
      onSelect: () => void copyToClipboard(`@${me.handle}`).then((ok) => toast(ok ? t("settings.home.usernameCopied") : t("common.copyFailed"))),
    },
    ...(!me.guest ? [{ key: "add", label: accounts > 1 ? t("settings.accounts.switch") : t("settings.accounts.add"), icon: accounts > 1 ? Users : UserPlus, onSelect: openAccounts }] : []),
    { key: "out", label: t("settings.home.signOut"), icon: LogOut, danger: true, divider: true, onSelect: onSignOut },
  ];
  const glass = "glass relative grid place-items-center text-foreground transition-transform duration-base active:scale-[0.92]";
  return (
    <>
      <ProfileHero
        settings
        name={me.name}
        line={[me.phone, `@${me.handle}`].filter(Boolean).join("  \u2022  ")}
        avatar={(size) => <Avatar name={me.name} hue={me.hue} photo={me.photo} size={size} />}
        start={
          <button ref={qrRef} type="button" aria-label={t("settings.qr.open")} onClick={onQr} className={`${glass} pointer-events-auto size-11 rounded-full hover:bg-foreground/[0.06]`}>
            <QrCode size={20} strokeWidth={1.8} />
          </button>
        }
        end={
          <div className="glass pointer-events-auto relative flex h-11 items-center rounded-full px-0.5">
            <button
              type="button"
              aria-label={t("common.search")}
              data-settings-search-open
              onClick={(e) => onSearch(e.currentTarget.parentElement!.getBoundingClientRect())}
              className="grid size-10 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.9]"
            >
              <Search size={19} strokeWidth={1.9} />
            </button>
            <button
              type="button"
              aria-label={t("common.more")}
              aria-haspopup="menu"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 8 });
              }}
              className="grid size-10 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.9]"
            >
              <Ellipsis size={20} strokeWidth={1.9} />
            </button>
          </div>
        }
      />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
    </>
  );
}

// The top of a profile page, Telegram's way (Settings, a channel's page): the photo, name and a line under it, large and
// centred under floating glass keys (`start` and `end`), drawn up into the top as the page scrolls (see above).
export function ProfileHero({ name: who, line: lineText, avatar, start, end, settings = false }: { name: string; line: string; avatar: (size: number) => ReactNode; start: ReactNode; end: ReactNode; settings?: boolean }) {
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pocket = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const draw = useRef<SVGSVGElement>(null);
  const bridge = useRef<SVGPathElement>(null);
  const hole = useRef<SVGCircleElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const size = desktop ? 88 : 100;

  useLayoutEffect(() => {
    const head = root.current;
    const page = head?.closest<HTMLElement>("[data-scroll-page]");
    const b = bar.current;
    const av = photo.current;
    const nm = name.current;
    const st = status.current;
    if (!head || !page || !b || !av || !nm || !st) return;
    // The page is a positioned box (settings.tsx), so the offsets add up to it.
    const topIn = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== page; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    let rest = { barH: 0, safe: 0, w: 0, avatarY: 0, nameY: 0, statusY: 0, nameW: 0, statusW: 0 };
    const measure = () => {
      const nameText = nm.firstElementChild as HTMLElement | null;
      const statusText = st.firstElementChild as HTMLElement | null;
      rest = {
        barH: b.offsetHeight,
        safe: Math.max(0, b.offsetHeight - 52),
        w: page.clientWidth,
        avatarY: topIn(av) + av.offsetHeight / 2,
        nameY: topIn(nm) + nm.offsetHeight / 2,
        statusY: topIn(st) + st.offsetHeight / 2,
        nameW: Math.min(nm.clientWidth, nameText?.offsetWidth ?? nm.clientWidth),
        statusW: Math.min(st.clientWidth, statusText?.offsetWidth ?? st.clientWidth),
      };
    };
    let raf = 0;
    const apply = () => {
      raf = 0;
      const s = page.scrollTop;
      const { barH, safe, w, avatarY, nameY, statusY, nameW, statusW } = rest;
      const row = barH - 26; // the keys' row, 52 high under the safe area
      const restR = size / 2;
      // The camera: in the safe area where there is one (the app edge to edge on a phone with a cutout). With none (a
      // browser's own bar above the page, a computer) there is no dark hole to draw into: the photo shrinks, blurs and
      // fades up into the top edge instead.
      const hx = w / 2;
      const camera = safe > 6;
      const hy = camera ? safe / 2 : -4;
      // The photo, pulled into the camera.
      let cy = avatarY - s;
      let r = restR;
      let p = 0;
      if (s >= 0) {
        p = reduce ? 0 : ramp(s, 0, SUCK_END);
        cy = mix(avatarY, hy, p);
        r = restR * Math.pow(1 - p, 0.85);
        const k = r / restR;
        av.style.transform = `translate3d(0, ${(cy - (avatarY - s)).toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
        av.style.opacity = reduce ? String(1 - ramp(s, 20, 110)) : String(1 - smooth(ramp(p, 0.93, 1)));
        av.style.filter = p > 0.2 ? `blur(${(smooth(ramp(p, 0.2, 0.7)) * 3).toFixed(2)}px)` : "";
        if (shade.current) shade.current.style.opacity = camera ? smooth(ramp(p, 0.35, 0.95)).toFixed(3) : "0";
      } else {
        // Pulled past the top, it opens out towards the page's full width: as wide as the room over the name allows, its top
        // running up under the edge, so a long pull shows the picture large.
        const stretch = -s;
        const open = smooth(ramp(stretch, 0, 110));
        const full = Math.min(w, (nameY + stretch - 26) * 1.08);
        const d = mix(size, Math.max(size, full), open);
        const at = mix(avatarY + 0.6 * stretch, nameY + stretch - 26 - d / 2, open);
        av.style.transform = `translate3d(0, ${(at - (avatarY + stretch)).toFixed(2)}px, 0) scale(${(d / size).toFixed(4)})`;
        av.style.opacity = "1";
        av.style.filter = "";
        if (shade.current) shade.current.style.opacity = "0";
      }
      // The camera's dot and the neck between it and the photo, dark, seen only while the photo is being drawn in.
      const seen = reduce || !camera ? 0 : smooth(ramp(s, 0.5, 8)) * (1 - smooth(ramp(p, 0.96, 1)));
      if (draw.current) draw.current.style.opacity = seen.toFixed(3);
      if (hole.current) {
        hole.current.setAttribute("cx", hx.toFixed(1));
        hole.current.setAttribute("cy", hy.toFixed(1));
        hole.current.setAttribute("r", (HOLE * smooth(ramp(p, 0, 0.3))).toFixed(2));
      }
      if (bridge.current) bridge.current.setAttribute("d", p > 0 ? neck(w / 2, cy, r, hx, hy, HOLE, 70) : "");
      // The name rides up with the page until it reaches the title's line, shrinking over its last 36 points.
      const lockName = row - 7;
      const lockStatus = row + 10;
      const collapse = nameY - lockName;
      const tf = s <= 0 ? 0 : smooth(ramp(s, collapse - MORPH, collapse));
      const nameScreen = Math.max(nameY - s, lockName);
      const nameScale = mix(1, TITLE / NAME, tf);
      nm.style.transform = `translate3d(0, ${(nameScreen - (nameY - s)).toFixed(2)}px, 0) scale(${nameScale.toFixed(4)})`;
      const statusScreen = nameScreen + mix(statusY - nameY, lockStatus - lockName, tf);
      const statusScale = mix(1, SUB / STATUS, tf);
      st.style.transform = `translate3d(0, ${(statusScreen - (statusY - s)).toFixed(2)}px, 0) scale(${statusScale.toFixed(4)})`;
      // Docked, a glass pill forms round the title (its width the wider of the two lines, plus its padding) and the page
      // under it softens into the top edge.
      if (pill.current) {
        const pw = Math.min(w - 2 * 112, Math.max(nameW * (TITLE / NAME), statusW * (SUB / STATUS)) + 34);
        const shown = smooth(ramp(tf, 0.55, 1));
        pill.current.style.width = `${Math.max(90, pw).toFixed(1)}px`;
        pill.current.style.opacity = shown.toFixed(3);
        pill.current.style.transform = `translate3d(-50%, 0, 0) scale(${mix(0.86, 1, shown).toFixed(4)})`;
      }
      if (pocket.current) pocket.current.style.opacity = ramp(s, collapse - 24, collapse + 12).toFixed(3);
      head.toggleAttribute("data-docked", tf >= 1);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    measure();
    apply();
    const ro = new ResizeObserver(() => {
      measure();
      apply();
    });
    ro.observe(head);
    ro.observe(page);
    page.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      page.removeEventListener("scroll", onScroll);
    };
  }, [reduce, size, who, lineText]);

  return (
    <>
      {/* The keys: floating glass, sticky at the top of the page (a sibling of the rest, so they stay for the whole list). The
          page softens under them once the name has docked, and a glass pill forms round the docked title. */}
      <div ref={bar} className="pointer-events-none sticky top-0 z-20 -mb-px flex h-[calc(env(safe-area-inset-top)+52px)] w-full shrink-0 items-end justify-between px-3 pb-1.5 md:px-4">
        <div
          ref={pocket}
          aria-hidden
          className="absolute inset-x-0 top-0 h-[calc(100%+22px)] opacity-0 backdrop-blur-md [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          style={{ background: "linear-gradient(to bottom, var(--background) 30%, color-mix(in oklab, var(--background) 55%, transparent) 70%, transparent)" }}
        />
        <div ref={pill} aria-hidden className="glass absolute bottom-1.5 left-1/2 h-11 rounded-full opacity-0" style={{ transform: "translate3d(-50%, 0, 0)" }} />
        <svg ref={draw} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[260px] w-full overflow-visible opacity-0">
          <path ref={bridge} fill="#000" />
          <circle ref={hole} fill="#000" r="0" />
        </svg>
        {start}
        {end}
      </div>
      <div ref={root} data-settings-hero={settings || undefined} data-profile-hero className="relative flex flex-col items-center pb-6 text-center">
        <div ref={photo} className="relative z-30 mt-1 will-change-transform" style={{ width: size, height: size }}>
          {avatar(size)}
          <div ref={shade} aria-hidden className="absolute inset-0 rounded-full bg-black opacity-0" />
        </div>
        <h1 ref={name} className="pointer-events-none relative z-30 mt-3.5 max-w-[86%] truncate px-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] will-change-transform" dir="auto">
          <bdi>{who}</bdi>
        </h1>
        <p ref={status} className="pointer-events-none relative z-30 mt-1 max-w-[86%] truncate text-[15px] leading-tight text-muted-foreground will-change-transform">
          <bdi dir="auto">{lineText}</bdi>
        </p>
      </div>
    </>
  );
}

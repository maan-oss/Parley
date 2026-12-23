"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AtSign, Ellipsis, LogOut, QrCode, Search, UserPlus, Users } from "lucide-react";
import { ModePicker } from "./mode-picker";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, useIsDesktop, useReduceMotion, type MenuItem } from "./ui";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { copyToClipboard } from "@/lib/clipboard";
import { openAccounts, useOtherAccounts } from "./accounts-store";

// The top of Settings, as Telegram's: you, large and centred (your photo, your name, your number and username), under
// floating glass keys rather than a bar: your QR code on the start side, Search and ⋯ on the end.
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
  return (
    <>
      <ProfileHero
        settings
        name={me.name}
        line={<bdi dir="auto">{[me.phone, `@${me.handle}`].filter(Boolean).join("  \u2022  ")}</bdi>}
        cover={me.photo || undefined}
        backdrop={me.banner ? <HeroBanner src={me.banner} /> : undefined}
        avatar={(size) => (
          <>
            <Avatar name={me.name} hue={me.hue} photo={me.photo} size={size} />
            {!me.guest && <ModePicker size={size} />}
          </>
        )}
        start={
          <button ref={qrRef} data-morph-key type="button" aria-label={t("settings.qr.open")} onClick={onQr} className={HERO_KEY}>
            <QrCode size={20} strokeWidth={1.8} />
          </button>
        }
        end={
          <div data-morph-key className="glass pointer-events-auto relative flex h-11 items-center rounded-full px-0.5">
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

// A profile's floating key, and how what is behind the top fades into the page.
export const HERO_KEY = "glass pointer-events-auto relative grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base hover:bg-foreground/[0.06] active:scale-[0.92]";
export const HERO_FADE = "[mask-image:linear-gradient(to_bottom,#000_40%,transparent)]";

// A banner as a profile's backdrop.
export function HeroBanner({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" draggable={false} className={cn("size-full object-cover", HERO_FADE)} />;
}

// The top of a profile page (Settings, a contact, a group, a channel): the photo, name and a line under it, large and centred
// under floating glass keys (`start` and `end`).
//
// Scrolled up, the photo goes up with the page and shrinks into the camera, and the name fades out as a small one, on its own
// with nothing behind it, comes up between the keys. The big name and the photo only ever move as the page moves them, so
// nothing trembles against the finger. Pulled down, a real photo (`cover`) opens: the circle grows into a picture as wide as
// the screen, running up behind the keys and melting into the page at its foot, and stays open until the page is scrolled.
// `backdrop`: a banner, behind the keys and the photo's top half, fading into the page.
type HeroProps = {
  name: string;
  line: ReactNode;
  avatar: (size: number) => ReactNode;
  cover?: string;
  backdrop?: ReactNode;
  start: ReactNode;
  end: ReactNode;
  settings?: boolean;
  children?: ReactNode;
  nameMark?: string;
  photoMark?: string;
  after?: ReactNode;
};
export function ProfileHero({ name: who, line: lineText, avatar, cover, backdrop, start, end, settings = false, children, nameMark, photoMark, after }: HeroProps) {
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pocket = useRef<HTMLDivElement>(null);
  const draw = useRef<SVGSVGElement>(null);
  const bridge = useRef<SVGPathElement>(null);
  const hole = useRef<SVGCircleElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const size = desktop ? 88 : 104;
  const banded = !!backdrop;

  useLayoutEffect(() => {
    const head = root.current;
    const page = head?.closest<HTMLElement>("[data-scroll-page]");
    const b = bar.current;
    const av = photo.current;
    const nm = name.current;
    if (!head || !page || !b || !av || !nm) return;
    const topIn = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== page; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    // How far the photo has been opened, 0 to 1, and the room that takes under it.
    let open = 0;
    let want = 0;
    let speed = 0;
    let running = 0;
    let last = 0;
    let rest = { barH: 0, safe: 0, w: 0, avatarY: 0, nameY: 0, room: 0 };
    const measure = () => {
      const pad = rest.room * open;
      const w = page.clientWidth;
      const avatarY = topIn(av) + av.offsetHeight / 2;
      const nameY = topIn(nm) - pad;
      rest = { barH: b.offsetHeight, safe: Math.max(0, b.offsetHeight - 52), w, avatarY, nameY, room: Math.max(0, Math.min(w, 520) - 18 - nameY) };
    };
    let raf = 0;
    const apply = () => {
      raf = 0;
      const s = page.scrollTop;
      const { barH, safe, w, avatarY, nameY, room } = rest;
      const restR = size / 2;
      // The camera: in the safe area where there is one (the app edge to edge on a phone with a cutout). With none there is no
      // dark hole to draw into: the photo shrinks, blurs and fades up into the top edge instead.
      const hx = w / 2;
      const camera = safe > 6;
      const hy = camera ? safe / 2 : 2;
      const far = Math.max(60, avatarY - hy);
      const p = reduce || s <= 0 ? 0 : ramp(s, 0, far);
      const r = restR * Math.pow(1 - p, 0.8);
      av.style.transform = p ? `scale(${(r / restR).toFixed(4)})` : "";
      av.style.opacity = open > 0.004 ? "0" : reduce ? String(1 - ramp(s, 20, 110)) : String(1 - smooth(ramp(p, 0.9, 1)));
      av.style.filter = p > 0.3 ? `blur(${(smooth(ramp(p, 0.3, 0.85)) * 3).toFixed(2)}px)` : "";
      av.style.pointerEvents = p > 0.4 ? "none" : "";
      if (shade.current) shade.current.style.opacity = camera ? smooth(ramp(p, 0.35, 0.95)).toFixed(3) : "0";
      const seen = reduce || !camera ? 0 : smooth(ramp(s, 0.5, 8)) * (1 - smooth(ramp(p, 0.96, 1)));
      if (draw.current) draw.current.style.opacity = seen.toFixed(3);
      if (hole.current) {
        hole.current.setAttribute("cx", hx.toFixed(1));
        hole.current.setAttribute("cy", hy.toFixed(1));
        hole.current.setAttribute("r", (HOLE * smooth(ramp(p, 0, 0.3))).toFixed(2));
      }
      if (bridge.current) bridge.current.setAttribute("d", p > 0 ? neck(hx, avatarY - s, r, hx, hy, HOLE, 70) : "");
      // The two names trade places as the big one goes under the keys.
      const gone = nameY + room * open - (barH - 34);
      const trade = smooth(ramp(s, gone - 22, gone + 4));
      nm.style.opacity = (1 - trade).toFixed(3);
      if (under.current) under.current.style.opacity = (1 - ramp(s, gone - 16, gone + 18)).toFixed(3);
      if (small.current) {
        small.current.style.opacity = smooth(ramp(trade, 0.4, 1)).toFixed(3);
        small.current.style.transform = `translate3d(0, ${((1 - trade) * 7).toFixed(1)}px, 0)`;
      }
      if (pocket.current) pocket.current.style.opacity = ramp(s, gone - 40, gone).toFixed(3);
      if (banner.current) {
        banner.current.style.opacity = (1 - ramp(s, 40, 170)).toFixed(3);
        banner.current.style.transform = s < 0 ? `scale(${(1 - s / 300).toFixed(4)})` : "";
      }
      head.toggleAttribute("data-docked", trade >= 1);
      // The photo opened out.
      const pic = picture.current;
      if (pic) {
        const top = mix(avatarY - restR, 0, open) - barH + 1;
        const width = mix(size, w, open);
        const height = mix(size, nameY + room + 34, open);
        pic.style.visibility = open > 0.004 ? "visible" : "hidden";
        pic.style.top = `${top.toFixed(1)}px`;
        pic.style.left = `${((w - width) / 2).toFixed(1)}px`;
        pic.style.width = `${width.toFixed(1)}px`;
        pic.style.height = `${height.toFixed(1)}px`;
        pic.style.borderRadius = `${mix(restR, 0, smooth(ramp(open, 0.25, 1))).toFixed(1)}px`;
        const cut = mix(100, 70, smooth(ramp(open, 0.35, 1)));
        const mask = open > 0.3 ? `linear-gradient(to bottom, #000 ${cut.toFixed(1)}%, transparent)` : "none";
        pic.style.setProperty("-webkit-mask-image", mask);
        pic.style.maskImage = mask;
        nm.style.marginTop = open > 0.004 ? `${(14 + room * open).toFixed(1)}px` : "";
      }
    };
    const onScroll = () => {
      // An open photo closes as the page is scrolled away from it.
      if (want === 1 && page.scrollTop > 6 && !drag) settle(0);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    // A spring, stepped by hand, so a finger can take over at any point of it.
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const k = 260;
      const c = 2 * Math.sqrt(k) * 0.86;
      speed += (k * (want - open) - c * speed) * dt;
      open += speed * dt;
      if (Math.abs(want - open) < 0.002 && Math.abs(speed) < 0.02) {
        open = want;
        speed = 0;
        running = 0;
      } else running = requestAnimationFrame(tick);
      apply();
    };
    const settle = (to: number) => {
      want = to;
      if (reduce) {
        open = to;
        return apply();
      }
      if (!running) {
        last = performance.now();
        running = requestAnimationFrame(tick);
      }
    };
    let drag: { y: number; from: number; on: boolean } | null = null;
    const down = (e: TouchEvent) => {
      if (!picture.current || page.scrollTop > 0 || e.touches.length !== 1) return;
      drag = { y: e.touches[0].clientY, from: open, on: false };
    };
    const move = (e: TouchEvent) => {
      if (!drag) return;
      const dy = e.touches[0].clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) < 5) return;
        // Only a pull that has somewhere to go: down when closed, up when open. Anything else is the page's own scroll.
        if ((dy > 0 && drag.from >= 1) || (dy < 0 && drag.from <= 0) || page.scrollTop > 0) {
          drag = null;
          return;
        }
        drag.on = true;
        cancelAnimationFrame(running);
        running = 0;
      }
      if (e.cancelable) e.preventDefault();
      const was = open;
      open = Math.min(1.06, Math.max(0, drag.from + (dy * 0.62) / Math.max(120, rest.room)));
      speed = 0;
      if (was < 0.42 && open >= 0.42 && drag.from < 0.5) {
        // Far enough: it opens the rest of the way by itself.
        haptic("light");
        drag = null;
        return settle(1);
      }
      apply();
    };
    const up = () => {
      const d = drag;
      drag = null;
      if (!d?.on) return;
      const to = d.from > 0.5 ? (open > 0.82 ? 1 : 0) : 0;
      if (to !== Math.round(d.from)) haptic("light");
      settle(to);
    };
    measure();
    apply();
    const ro = new ResizeObserver(() => {
      if (!running && !drag) measure();
      apply();
    });
    ro.observe(page);
    ro.observe(b);
    page.addEventListener("scroll", onScroll, { passive: true });
    page.addEventListener("touchstart", down, { passive: true });
    page.addEventListener("touchmove", move, { passive: false });
    page.addEventListener("touchend", up, { passive: true });
    page.addEventListener("touchcancel", up, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(running);
      ro.disconnect();
      page.removeEventListener("scroll", onScroll);
      page.removeEventListener("touchstart", down);
      page.removeEventListener("touchmove", move);
      page.removeEventListener("touchend", up);
      page.removeEventListener("touchcancel", up);
      nm.style.marginTop = "";
    };
  }, [reduce, size, cover, banded]);

  return (
    <>
      {/* The keys: floating glass, sticky at the top of the page (a sibling of the rest, so they stay for the whole list). The
          page softens under them once the name has gone up, and the small name stands between them. */}
      <div ref={bar} className="pointer-events-none sticky top-0 z-40 -mb-px flex h-[calc(env(safe-area-inset-top)+58px)] w-full shrink-0 items-end justify-between px-4 pb-1.5 md:px-4">
        <div
          ref={pocket}
          aria-hidden
          className="absolute inset-x-0 top-0 h-[calc(100%+22px)] opacity-0 backdrop-blur-md [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          style={{ background: "linear-gradient(to bottom, var(--background) 30%, color-mix(in oklab, var(--background) 55%, transparent) 70%, transparent)" }}
        />
        <svg ref={draw} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[260px] w-full overflow-visible opacity-0">
          <path ref={bridge} fill="#000" />
          <circle ref={hole} fill="#000" r="0" />
        </svg>
        {start}
        <span ref={small} aria-hidden dir="auto" className="absolute inset-x-[112px] bottom-1.5 flex h-11 items-center justify-center text-[17px] font-semibold tracking-[-0.012em] opacity-0">
          <bdi className="truncate">{who}</bdi>
        </span>
        {end}
      </div>
      <div ref={root} data-settings-hero={settings || undefined} data-profile-hero className="relative flex flex-col items-center pb-6 text-center">
        {backdrop && (
          <div ref={banner} data-hero-backdrop className="absolute inset-x-0 z-0 h-[calc(env(safe-area-inset-top)+172px)] origin-top" style={{ top: "calc(-1 * (env(safe-area-inset-top) + 57px))" }}>
            {backdrop}
          </div>
        )}
        {cover && <div ref={picture} aria-hidden data-hero-picture className="pointer-events-none invisible absolute z-10 bg-cover bg-center" style={{ backgroundImage: `url("${cover}")` }} />}
        <div ref={photo} data-hero-photo data-info-avatar={photoMark} data-photo-above={photoMark ? "" : undefined} className={cn("relative z-30 mt-1 rounded-full will-change-transform", banded && "mt-5 ring-4 ring-background")} style={{ width: size, height: size }}>
          {avatar(size)}
          <div ref={shade} aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-black opacity-0" />
        </div>
        <h1 ref={name} data-info-name={nameMark} className="relative z-30 mt-3.5 flex max-w-[88%] min-w-0 items-center justify-center gap-1.5 px-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em]" dir="auto">
          {/* A spacer as wide as the edit key keeps the name in the middle. */}
          {after && <span aria-hidden className="size-8 shrink-0" />}
          <bdi data-hero-name className="inline-block min-w-0 truncate">{who}</bdi>
          {after}
        </h1>
        <div ref={under} data-hero-rest className="relative z-30 mt-1 max-w-[88%] text-[15px] leading-tight text-muted-foreground">{lineText}</div>
        {children}
      </div>
    </>
  );
}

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
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// The camera the photo is drawn into: a phone's island, notch or hole where the page runs up behind one, else the screen's own
// top edge, which a drop grows out of. Its middle, and half its width and height.
type Hole = { x: number; y: number; w: number; h: number; real: boolean };
function holeFor(width: number, safe: number): Hole {
  const x = width / 2;
  if (safe >= 50) return { x, y: safe / 2, w: 62, h: 18, real: true };
  if (safe >= 42) return { x, y: 0, w: 78, h: 30, real: true };
  if (safe > 6) return { x, y: safe / 2, w: 7, h: 7, real: true };
  return { x, y: -3, w: 10, h: 10, real: false };
}

// The outline of the photo's circle and the camera run together as liquid is: a smooth union of the two. Both stand on one upright
// line, so the outline is read off row by row, half a width each way; two pieces while they are apart, one once they have met.
// Points relative to (ox, oy).
function liquid(px: number, py: number, r: number, corner: number, o: Hole, join: number, ox: number, oy: number): string {
  const hr = Math.min(o.w, o.h);
  const dist = (x: number, y: number) => {
    const ax = Math.abs(x) - r + corner;
    const ay = Math.abs(y - py) - r + corner;
    const a = Math.min(Math.max(ax, ay), 0) + Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) - corner;
    const qx = Math.abs(x) - o.w + hr;
    const qy = Math.abs(y - o.y) - o.h + hr;
    const b = Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - hr;
    const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - a)) / join));
    return b + (a - b) * h - join * h * (1 - h);
  };
  const cross = (f: (v: number) => number, inside: number, outside: number) => {
    for (let k = 0; k < 11; k++) {
      const m = (inside + outside) / 2;
      if (f(m) < 0) inside = m;
      else outside = m;
    }
    return inside;
  };
  // The stretches of the upright line that are inside.
  const top = Math.min(o.y - o.h, py - r) - 12;
  const foot = Math.max(o.y + o.h, py + r) + 12;
  const runs: [number, number][] = [];
  let from: number | null = null;
  for (let y = top; y <= foot; y += 1.5) {
    const on = dist(0, y) < 0;
    if (on && from === null) from = cross((v) => dist(0, v), y, y - 1.5);
    if (!on && from !== null) {
      runs.push([from, cross((v) => dist(0, v), y - 1.5, y)]);
      from = null;
    }
  }
  const wide = r + o.w + join;
  const n = 44;
  let d = "";
  for (const [a, b] of runs) {
    // Closer together towards both ends, where the outline turns.
    const rows = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * (1 - Math.cos((Math.PI * i) / n))) / 2);
    const half = rows.map((y, i) => (i === 0 || i === n ? 0 : cross((v) => dist(v, y), 0, wide)));
    d += `M${rows.map((y, i) => `${(px + half[i] - ox).toFixed(1)} ${(y - oy).toFixed(1)}`).join("L")}`;
    for (let i = n - 1; i > 0; i--) d += `L${(px - half[i] - ox).toFixed(1)} ${(rows[i] - oy).toFixed(1)}`;
    d += "Z";
  }
  return d ? `path("${d}")` : "circle(0px)";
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
        avatar={(size) => <Avatar name={me.name} hue={me.hue} photo={me.photo} size={size} />}
        badge={(size, swell) => (me.guest ? null : <ModePicker size={size} onOpen={swell} />)}
        start={
          <button ref={qrRef} data-morph-key type="button" aria-label={t("settings.qr.open")} onClick={onQr} className={HERO_KEY}>
            <QrCode size={21} strokeWidth={2} />
          </button>
        }
        end={
          <div data-morph-key className="crisp-face pointer-events-auto relative flex h-11 items-center rounded-full">
            <button
              type="button"
              aria-label={t("common.search")}
              data-settings-search-open
              onClick={(e) => onSearch(e.currentTarget.parentElement!.getBoundingClientRect())}
              className="grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.9]"
            >
              <Search size={21} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label={t("common.more")}
              aria-haspopup="menu"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 8 });
              }}
              className="grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.9]"
            >
              <Ellipsis size={23} strokeWidth={2} />
            </button>
          </div>
        }
      />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
    </>
  );
}

// A profile's floating key, and how what is behind the top fades into the page.
export const HERO_KEY = "crisp-face pointer-events-auto relative grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.92]";
export const HERO_FADE = "[mask-image:linear-gradient(to_bottom,#000_40%,transparent)]";

// The top of a profile page (Settings, a contact, a group, a channel): the photo, name and a line under it, large and centred
// under floating glass keys (`start` and `end`).
//
// Scrolled up, the photo is drawn into the camera as a drop is: it blurs, darkens from the camera's side, a neck of ink joins the
// two, and it is gone. The name goes up with the page, grows small as it nears the keys and stays between them in a small glass
// pill: one piece of text all the way. Pulled down, a real photo (`cover`) opens: the circle grows into a picture as wide as
// the screen, running up behind the keys and melting into the page at its foot, and stays open until the page is scrolled.
// `backdrop`: a banner, behind the keys and the photo's top half, fading into the page.
type HeroProps = {
  name: string;
  line: ReactNode;
  avatar: (size: number) => ReactNode;
  // What sits on the photo's edge and isn't part of the picture (the status dot); it hears how to swell the photo a little.
  badge?: (size: number, swell: (open: boolean) => void) => ReactNode;
  cover?: string;
  // The picture's corners as a part of its size: 0.5 a round one, less for a squarer one (it rounds into a drop as it melts).
  corner?: number;
  backdrop?: ReactNode;
  start: ReactNode;
  end: ReactNode;
  settings?: boolean;
  children?: ReactNode;
  nameMark?: string;
  photoMark?: string;
  after?: ReactNode;
};
export function ProfileHero({ name: who, line: lineText, avatar, badge, cover, corner = 0.5, backdrop, start, end, settings = false, children, nameMark, photoMark, after }: HeroProps) {
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const drop = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLSpanElement>(null);
  const soft = useRef<HTMLSpanElement>(null);
  const [swollen, setSwollen] = useState(false);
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
    let rest = { barH: 0, safe: 0, w: 0, avatarY: 0, nameY: 0, room: 0, nameH: 0, nameW: 0 };
    const measure = () => {
      const pad = rest.room * open;
      const w = page.clientWidth;
      const avatarY = topIn(av) + av.offsetHeight / 2;
      const nameY = topIn(nm) - pad;
      rest = { barH: b.offsetHeight, safe: Math.max(0, b.offsetHeight - 52), w, avatarY, nameY, room: Math.max(0, Math.min(w, 520) - 18 - nameY), nameH: nm.offsetHeight, nameW: small.current?.offsetWidth ?? 0 };
    };
    let raf = 0;
    const apply = () => {
      raf = 0;
      const s = page.scrollTop;
      const { barH, safe, w, avatarY, nameY, room, nameH, nameW } = rest;
      const restR = size / 2;
      const hole = holeFor(w, safe);
      // It follows the page until the camera has hold of it, then is taken in a little quicker than the page moves.
      const far = Math.max(60, (avatarY - hole.y) * 0.94);
      const p = reduce || s <= 0 ? 0 : ramp(s, 0, far);
      const took = smooth(ramp(p, 0.55, 1));
      const y = mix(avatarY - s, hole.y, took);
      const r = mix(restR, Math.min(hole.w, hole.h) * 0.5, Math.pow(ramp(p, 0.12, 1), 1.35));
      const d = drop.current;
      const f = face.current;
      if (d && f) {
        // The drop's own box stays where the page has it: everything in it is placed from that box's corner.
        const cx = restR;
        const cy = restR + y - (avatarY - s);
        const held = smooth(ramp(p, 0.25, 0.7));
        const swell = hole.real ? 1 + 0.12 * smooth(ramp(p, 0.45, 0.8)) * (1 - smooth(ramp(p, 0.86, 1))) : 0.01 + smooth(ramp(p, 0.2, 0.6)) * (1 - smooth(ramp(p, 0.88, 1)));
        const ink = ramp(p, 0.3, 0.94);
        d.style.opacity = open > 0.004 || p >= 1 ? "0" : reduce ? String(1 - ramp(s, 20, 110)) : "1";
        d.style.clipPath = p > 0 ? liquid(w / 2, y, r, r * mix(corner * 2, 1, smooth(ramp(p, 0, 0.45))), { ...hole, w: hole.w * swell, h: hole.h * swell }, Math.max(1, held * 34 * (1 - 0.75 * smooth(ramp(p, 0.82, 1)))), w / 2 - restR, avatarY - s - restR) : "";
        d.style.setProperty("--ink", p > 0 ? "1" : "0");
        const soft = smooth(ramp(p, 0.28, 0.8)) * 9;
        // A little bigger as it blurs, so its softened rim lies outside the drop's edge.
        f.style.transform = p > 0 ? `translate3d(0, ${(cy - restR).toFixed(1)}px, 0) scale(${((r / restR) * (1 + soft * 0.014)).toFixed(4)})` : "";
        f.style.filter = soft > 0.2 ? `blur(${soft.toFixed(1)}px)` : "";
        if (shade.current) {
          const top = hole.y + hole.h * swell - (avatarY - s - restR) + restR * 3;
          const near = Math.min(1, ink * 2.2);
          const all = smooth(ramp(ink, 0.45, 0.95));
          shade.current.style.background = p > 0 ? `radial-gradient(ellipse ${hole.w + 74}px 62px at ${(cx + restR * 3).toFixed(1)}px ${top.toFixed(1)}px, rgb(0 0 0 / ${near.toFixed(3)}) 25%, rgb(0 0 0 / ${all.toFixed(3)}) 100%)` : "none";
        }
      }
      const on = open > 0.004 ? 0 : 1 - ramp(s, 0, 24);
      // The ring round it over a banner is the resting photo's, never the drop's.
      if (rim.current) rim.current.style.opacity = on.toFixed(3);
      if (mark.current) {
        mark.current.style.opacity = on.toFixed(3);
        mark.current.style.visibility = on < 0.05 ? "hidden" : "";
      }
      av.style.pointerEvents = p > 0.4 ? "none" : "";
      // The name: where the page has it until it reaches its place between the keys, growing small over the last of the way.
      const dock = barH - 28;
      const mid = nameY + room * open + nameH / 2 - s;
      const at = Math.max(mid, dock);
      const near = smooth(1 - ramp(at - dock, 0, 64));
      const least = Math.min(17 / 28, (w - 216 - 32) / Math.max(1, nameW));
      const moving = s > 0.5 && !reduce;
      const docked = ramp(dock - mid, -8, 12);
      nm.style.opacity = moving ? "0" : reduce ? (1 - docked).toFixed(3) : "1";
      if (small.current) {
        const k = mix(1, least, reduce ? 1 : near);
        small.current.style.opacity = moving ? "1" : reduce ? docked.toFixed(3) : "0";
        small.current.style.transform = `translate3d(-50%, ${((reduce ? dock : at) - barH / 2).toFixed(1)}px, 0) translateY(-50%) scale(${k.toFixed(4)})`;
      }
      if (pill.current) {
        pill.current.style.width = `${(nameW * least + 36).toFixed(1)}px`;
        pill.current.style.opacity = docked.toFixed(3);
        pill.current.style.transform = `translate3d(-50%, 0, 0) scale(${mix(0.86, 1, docked).toFixed(3)})`;
      }
      if (soft.current) soft.current.style.opacity = docked.toFixed(3);
      if (under.current) under.current.style.opacity = (1 - ramp(dock + 34 - mid, 0, 34)).toFixed(3);
      if (banner.current) {
        banner.current.style.opacity = (1 - ramp(s, 40, 170)).toFixed(3);
        banner.current.style.transform = s < 0 ? `scale(${(1 - s / 300).toFixed(4)})` : "";
      }
      head.toggleAttribute("data-docked", docked >= 1);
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
  }, [reduce, size, cover, corner, banded]);

  return (
    <>
      {/* The keys: floating glass, sticky at the top of the page (a sibling of the rest, so they stay for the whole list). The
          page softens under them once the name has gone up, and the small name stands between them. */}
      <div ref={bar} className="pointer-events-none sticky top-0 z-40 -mb-px flex h-[calc(env(safe-area-inset-top)+58px)] w-full shrink-0 items-end justify-between px-4 pb-1.5 md:px-4">
        {/* What passes under the keys goes soft, thinning out to nothing below them: no colour of its own, so no band. */}
        <span ref={soft} aria-hidden className="absolute inset-x-0 top-0 -bottom-4 -z-10 opacity-0 [-webkit-backdrop-filter:blur(12px)] [backdrop-filter:blur(12px)] [-webkit-mask-image:linear-gradient(to_bottom,#000_55%,transparent)] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
        {start}
        <span ref={pill} aria-hidden data-hero-pill className="crisp-face absolute bottom-1.5 left-1/2 h-11 rounded-full opacity-0" />
        <span ref={small} aria-hidden dir="auto" className="absolute top-1/2 left-1/2 !my-0 max-w-[88%] truncate px-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] whitespace-nowrap opacity-0 will-change-transform">
          <bdi>{who}</bdi>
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
        <div ref={photo} data-hero-photo data-info-avatar={photoMark} data-photo-above={photoMark ? "" : undefined} className={cn("relative z-30 mt-[18px] transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]")} style={{ width: size, height: size, borderRadius: size * corner, scale: swollen ? "1.07" : undefined }}>
          {banded && <span ref={rim} aria-hidden className="absolute inset-0 ring-4 ring-background" style={{ borderRadius: size * corner }} />}
          {/* The drop: the photo over ink, cut to the liquid's outline; the shade falls from the camera's side. */}
          <div ref={drop} className="absolute inset-0 will-change-[clip-path]">
            <div aria-hidden className="absolute inset-[-150%] bg-black" style={{ opacity: "var(--ink, 0)" }} />
            <div ref={face} className="absolute inset-0 will-change-transform">{avatar(size)}</div>
            <div ref={shade} aria-hidden className="pointer-events-none absolute" style={{ inset: -size * 1.5 }} />
          </div>
          <div ref={mark} className="absolute inset-0 z-10 pointer-events-none [&>*]:pointer-events-auto">{badge?.(size, setSwollen)}</div>
        </div>
        <h1 ref={name} data-info-name={nameMark} className="relative z-30 mt-3.5 flex max-w-[88%] min-w-0 items-center justify-center gap-1.5 px-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em]" dir="auto">
          {/* A spacer as wide as the edit key keeps the name in the middle. */}
          {after && <span aria-hidden className="size-8 shrink-0" />}
          <bdi data-hero-name className="inline-block min-w-0 truncate">{who}</bdi>
          {after}
        </h1>
        <div ref={under} data-hero-rest data-hero-line className="relative z-30 mt-1 max-w-[88%] text-[15px] leading-tight text-muted-foreground">{lineText}</div>
        {children}
      </div>
    </>
  );
}

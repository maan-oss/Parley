"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, useIsDesktop, useReduceMotion } from "./ui";

// The top of Settings: you, large and centred (your photo, your name, your number and username), under a bar with your QR
// code on the start side and Edit on the end. As the list scrolls up, the photo is drawn up and away into the top of the
// screen, shrinking as it goes, and your name rides up with the page until it reaches the bar, shrinking over its last
// stretch into the bar's title with the username under it; then the bar takes its glass. Pulled down past the top, the photo
// follows the finger part of the way and grows a little.
//
// Everything moves by transform only, written on each scroll frame; nothing in the page's flow changes, so the list under it
// scrolls as it always did.
const SUCK_END = 135; // the scroll by which the photo has gone
const MORPH = 36; // the last stretch over which the name shrinks into the title
const NAME = 28;
const TITLE = 17;
const STATUS = 15;
const SUB = 12;
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function SettingsHero({ onQr, qrRef }: { onQr: () => void; qrRef: RefObject<HTMLButtonElement | null> }) {
  const { state } = useApp();
  const { t } = useI18n();
  const me = state.me;
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const size = desktop ? 88 : 100;
  const line = [me.phone, `@${me.handle}`].filter(Boolean);

  useLayoutEffect(() => {
    const head = root.current;
    const page = head?.closest<HTMLElement>("[data-scroll-page]");
    const b = bar.current;
    const av = photo.current;
    const nm = name.current;
    const st = status.current;
    if (!head || !page || !b || !av || !nm || !st) return;
    // Where each sits at rest, in the page's own terms (offsets: the page's scroll and any opening move don't change them).
    let rest = { barH: 0, avatarY: 0, nameY: 0, statusY: 0 };
    // The page is a positioned box (settings.tsx), so the offsets add up to it.
    const topIn = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== page; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    const measure = () => {
      rest = {
        barH: b.offsetHeight,
        avatarY: topIn(av) + av.offsetHeight / 2,
        nameY: topIn(nm) + nm.offsetHeight / 2,
        statusY: topIn(st) + st.offsetHeight / 2,
      };
    };
    let raf = 0;
    const apply = () => {
      raf = 0;
      const s = page.scrollTop;
      const { barH, avatarY, nameY, statusY } = rest;
      const row = barH - 26; // the bar's row, 52 high under the safe area
      // The photo: from the first point of scroll it travels to just above the bar's middle as its circle shrinks as
      // (1 − p)^0.85, blurring and fading over the last part.
      if (s >= 0) {
        const p = reduce ? 0 : ramp(s, 0, SUCK_END);
        const target = row - 30;
        const dy = s - p * (avatarY - target);
        const k = Math.pow(1 - p, 0.85);
        av.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
        av.style.opacity = String(reduce ? 1 - ramp(s, 20, 110) : 1 - smooth(ramp(p, 0.55, 1)));
        av.style.filter = p > 0.3 ? `blur(${(ramp(p, 0.3, 1) * 6).toFixed(2)}px)` : "";
      } else {
        // Pulled past the top: it follows at six tenths and grows by a three-hundredth for each point.
        const stretch = -s;
        av.style.transform = `translate3d(0, ${(-0.4 * stretch).toFixed(2)}px, 0) scale(${(1 + stretch / 300).toFixed(4)})`;
        av.style.opacity = "1";
        av.style.filter = "";
      }
      // The name rides up with the page until it reaches the bar's title line, shrinking over its last 36 points.
      const lockName = row - 7;
      const lockStatus = row + 10;
      const collapse = nameY - lockName;
      const tf = s <= 0 ? 0 : smooth(ramp(s, collapse - MORPH, collapse));
      const nameScreen = Math.max(nameY - s, lockName);
      const nameScale = mix(1, TITLE / NAME, tf);
      nm.style.transform = `translate3d(0, ${(nameScreen - (nameY - s)).toFixed(2)}px, 0) scale(${nameScale.toFixed(4)})`;
      // The line under it keeps its gap to the name, the gap closing to the title's as both shrink.
      const statusScreen = nameScreen + mix(statusY - nameY, lockStatus - lockName, tf);
      st.style.transform = `translate3d(0, ${(statusScreen - (statusY - s)).toFixed(2)}px, 0) scale(${mix(1, SUB / STATUS, tf).toFixed(4)})`;
      // Once docked, the bar takes its glass over the next 20 points.
      if (glass.current) glass.current.style.opacity = String(ramp(s, collapse - 4, collapse + 16));
      // Docked, the name and its line sit in the bar's middle: the bar's keys stay clear of them.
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
    page.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      page.removeEventListener("scroll", onScroll);
    };
  }, [reduce, size, me.name, me.phone, me.handle]);

  return (
    <>
      {/* The bar: sticky at the top of the page (a sibling of the rest, so it stays for the whole list), its glass showing only
          once the name has docked in it. The name and photo are drawn over it. */}
      <div ref={bar} className="sticky top-0 z-20 -mb-px flex h-[calc(env(safe-area-inset-top)+52px)] w-full shrink-0 items-end justify-between px-3 pb-1.5 md:px-4">
        <div ref={glass} aria-hidden className="absolute inset-0 border-b border-foreground/[0.07] bg-background/75 opacity-0 backdrop-blur-xl backdrop-saturate-150" />
        <button
          ref={qrRef}
          type="button"
          aria-label={t("settings.qr.open")}
          onClick={onQr}
          className="glass relative grid size-11 place-items-center rounded-full text-foreground transition-transform duration-base active:scale-[0.92] hover:bg-foreground/[0.06]"
        >
          <QrCode size={20} strokeWidth={1.8} />
        </button>
        <Link
          href="/settings/account"
          scroll={false}
          className="glass relative flex h-11 items-center rounded-full px-[18px] text-[16px] font-medium text-foreground transition-transform duration-base active:scale-[0.95] hover:bg-foreground/[0.06]"
        >
          {t("settings.home.edit")}
        </Link>
      </div>
      <div ref={root} data-settings-hero className="relative flex flex-col items-center pb-6 text-center">
        <div ref={photo} className="relative z-30 mt-1 will-change-transform" style={{ width: size, height: size }}>
          <Avatar name={me.name} hue={me.hue} photo={me.photo} size={size} />
        </div>
        <h1 ref={name} className="pointer-events-none relative z-30 mt-3.5 max-w-[86%] truncate px-2 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] will-change-transform" dir="auto">
          <bdi>{me.name}</bdi>
        </h1>
        <p ref={status} className="pointer-events-none relative z-30 mt-1 max-w-[86%] truncate text-[15px] leading-tight text-muted-foreground will-change-transform">
          <bdi dir="ltr">{line.join("  \u2022  ")}</bdi>
        </p>
      </div>
    </>
  );
}

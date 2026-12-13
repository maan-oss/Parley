"use client";

import Link from "next/link";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { cameBack, releaseLeaving, useAppRouter, useInPlaceLinks } from "./app-nav";
import { AnimatePresence, MotionConfig, useMotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { memo, useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, type CSSProperties } from "react";
import { Bug, ChevronRight, MessageCircle, Search, Settings } from "lucide-react";
import { PhoneGlyph as Phone } from "./call-glyphs";
import { InsecureBar } from "./insecure-bar";
import { ChannelsGlyph, ChannelsGlyphSolid, CommunitiesGlyph, CommunitiesGlyphSolid, ConnectGlyph, ConnectGlyphSolid, NAV_ICON, UpdatesGlyph, UpdatesGlyphSolid, type Glyph } from "./nav-glyphs";
import { cn } from "@/lib/cn";
import { useApp, useCallView, useGroupView, useShownLink, useOutbox, useRequests, useCalmMotion } from "./provider";
import { checkWaitingNow, markOpened, serverAheadAtOpen, updateCostsNothing, useReopened, useUpdateReady } from "@/lib/sw-client";
import { dropEarlyUpdate, finishUpdate, startUpdate, updateMissedLately } from "./updating";
import { warmTabArt } from "./empty-art";
import { warmPicture } from "./wallpaper-ready";
import { CallMini, GroupCallMini } from "./call-gates";
import { CREATE_CHANNEL_EVENT } from "./channel-context";
import { useLockUp } from "./app-lock-gate";
import { usePhase } from "./bump-store";
import { usePermissionAsk } from "./permission-store";
import { PermissionSheet } from "./permission-sheet";
import { lazyPart, useLatch, whenIdle } from "./lazy";
import { Unfold, Avatar, DUR, EASE_CSS, Spinner, Toasts, spring, useIsDesktop, useIsSplit, usePrefersReducedMotion, useReduceMotion, PopBadge, FitText, FRESH_EVENT, useRootMark, useFirstDrop, morphTitle, useHoverGlide, Skeleton, afterGone } from "./ui";
import { FeedbackSheet } from "./chat-controls";
import { Tooltip } from "./tooltip";
import { isQuiet } from "@/lib/requests";
import { springCss, springFrom } from "./spring-css";
import { setListHidden, useListWidth } from "./list-layout";
import type { Chat, Id, State } from "@/lib/types";
// The list of what is waiting is wanted when there is no network to fetch its code over, so it comes with the app (a couple
// of KB): fetched ahead at a quiet moment instead, a tap on the bar did nothing whenever that moment had come offline, or
// before the app's worker was there to keep the file.
import { WaitingSheet, type WaitingMessage } from "./waiting-sheet";
import type { Key, Translate } from "@/lib/i18n";
import { SECTION_TITLES } from "./settings-sections";
import { useI18n } from "./i18n";
import { SPLIT_QUERY, matchesAtWidth } from "@/lib/viewport";
import { useServerHint } from "./viewport";
import { useSelectBarUp } from "./select-bars";
import { pushedOnPhone } from "./screen-push";
import { AccountGlyph, OthersDot, useAccountsPress, useOtherAccounts } from "./accounts-store";
import { LinkBrowserHost } from "./link-browser-host";
import { revealTab, screenArea, screensDrawn } from "./tab-reveal";

// Bump to share's sheet loads the first time a bump starts.
const BumpSheet = lazyPart(() => import("./bump").then((m) => m.BumpSheet));
// The Accounts sheet, adding an account and the switch's veil (accounts.tsx) load once the app has drawn.
const AccountsHost = lazyPart(() => import("./accounts").then((m) => m.AccountsHost));

const CreateChannel = lazyPart(() => import("./channel-create").then((m) => m.CreateChannel));
const loadPalette = () => import("./palette");
const Palette = lazyPart(() => loadPalette().then((m) => m.Palette));
function Bump() {
  return useLatch(usePhase().kind !== "off") ? <BumpSheet /> : null;
}
// The sheet that asks for the microphone or the camera (permission-store.ts) is part of the app itself, not a piece fetched
// when first asked: a piece that couldn't arrive (a tab left open across an update) left a call waiting on a sheet that
// never showed.
function PermissionAsk() {
  return useLatch(usePermissionAsk() !== null) ? <PermissionSheet /> : null;
}

interface RootTab {
  href: string;
  label: Key;
  icon: Glyph;
  // Where a filled outline would turn into a blob, a hand-cut solid form takes its place.
  solid?: (props: { size: number }) => ReactNode;
}

const ROOT_TABS: RootTab[] = [
  { href: "/chats", label: "chats.nav.chats", icon: MessageCircle },
  { href: "/updates", label: "chats.nav.updates", icon: UpdatesGlyph, solid: UpdatesGlyphSolid },
  { href: "/people", label: "chats.nav.people", icon: ConnectGlyph, solid: ConnectGlyphSolid },
  { href: "/channels", label: "channels.navLabel", icon: ChannelsGlyph, solid: ChannelsGlyphSolid },
  { href: "/calls", label: "chats.nav.calls", icon: Phone },
  { href: "/settings", label: "chats.nav.settings", icon: Settings, solid: SolidGear },
];

// On a computer Communities has a place on the rail too, after Channels, so it opens as a place of its own beside the chats rather
// than a step in from them. A phone reaches it from the chat list.
const RAIL_ONLY: RootTab = { href: "/communities", label: "groups.community.title", icon: CommunitiesGlyph, solid: CommunitiesGlyphSolid };

// Statuses have a tab only while the setting that shows them is on; without it the rail and the phone bar are the other five.
function railTabs(showUpdates: boolean) {
  return ROOT_TABS.filter((tab) => tab.href !== "/updates" || showUpdates);
}

// A closed tab shows its outline. The open one shows the same glyph filled in, in the ink colour, with nothing behind it.
// Both are drawn, one over the other: opening a tab fills its icon in (the solid one swells into place as the outline
// fades), and leaving it lets the fill go the same way back.
function TabIcon({ tab, active, size = NAV_ICON }: { tab: RootTab; active: boolean; size?: number }) {
  const solid = tab.solid ? <tab.solid size={size} /> : <tab.icon size={size} strokeWidth={2} fill="currentColor" />;
  return (
    <span aria-hidden className="grid place-items-center">
      <span className={cn("col-start-1 row-start-1 grid transition-[opacity,scale] duration-150 ease-out", active ? "scale-95 opacity-0" : "scale-100 opacity-100")}>
        <tab.icon size={size} strokeWidth={1.7} />
      </span>
      <span data-tab-on={active || undefined} className={cn("col-start-1 row-start-1 grid transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]", active ? "scale-100 opacity-100" : "scale-90 opacity-0")}>
        {solid}
      </span>
    </span>
  );
}

// The gear, solid, with its centre cut out so it still reads as a gear and not a disc.
function SolidGear({ size }: { size: number }) {
  const mask = `gear-cut-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" aria-hidden="true">
      <mask id={mask}>
        <rect width="24" height="24" fill="#fff" stroke="none" />
        <circle cx="12" cy="12" r="3" fill="#000" stroke="none" />
      </mask>
      <path mask={`url(#${mask})`} d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
    </svg>
  );
}

const ROOT_PATHS = new Set(ROOT_TABS.map((t) => t.href));

// The name a tab's badge is read out with: unread messages for Chats, requests waiting for People.
function badgeName(t: Translate, href: string, label: string, count: number) {
  return href === "/people" ? t("meet.badge", { label, count }) : t("chats.nav.unread", { label, count });
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function AppShell({ children }: { children: ReactNode }) {
  // The page loaded for an update lets the update screen go once it is drawn, whichever screen it opened on (a call's
  // screen and setup have no tab bar or Update runner of their own).
  useEffect(() => finishUpdate(), []);
  // The update screen put up as Parley opened (updating-cover.tsx) goes again if the update wasn't taken by then.
  useEffect(() => {
    let alive = true;
    // Once the lookups as Parley opens are over (lib/sw-client.ts, checkWaitingNow), and a beat for the update to start.
    // When the server said, as Parley opened, that it is on a newer build (updating-cover.tsx), the new build is still being
    // fetched and kept (public/sw-core.js, install): the screen stays for that, up to half a minute, then lets the app be used.
    void checkWaitingNow().then(() =>
      window.setTimeout(
        () => {
          if (!alive) return;
          if (serverAheadAtOpen()) window.setTimeout(() => alive && dropEarlyUpdate(), 28_000);
          else dropEarlyUpdate();
        },
        2600,
      ),
    );
    return () => {
      alive = false;
    };
  }, []);
  // The tabs' empty-screen pictures, ready before they're needed (empty-art.tsx).
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => warmTabArt(), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(warmTabArt, 1200);
    return () => window.clearTimeout(id);
  }, []);
  // Your own banner and photo are fetched and made ready once the app has settled, so your profile opens whole, the banner
  // with the rest rather than a moment after.
  const { me } = useApp().state;
  useEffect(() => {
    const urls = [me.banner, me.photo].filter((u): u is string => !!u);
    if (!urls.length) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const run = () => urls.forEach((u) => void warmPicture(u));
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(run, 1500);
    return () => window.clearTimeout(id);
  }, [me.banner, me.photo]);
  // While a chat list's select bar is up on a phone, the tab bar steps aside for it (chat-select.tsx).
  const selectUp = useSelectBarUp();
  const { dir } = useI18n();
  const pathname = usePathname();
  const onRoot = ROOT_PATHS.has(pathname);
  // Why the bar goes or comes, so it moves the right way: a screen pushed over a tab (a chat, a settings page) carries it off
  // sideways with the screen beneath, under the one coming in, as an iPhone's does, and brings it back the same way; the
  // select bar taking its place sends it down and back up.
  const [barWay, setBarWay] = useState<BarWay>("side");
  const [selectWas, setSelectWas] = useState(selectUp);
  const [rootWas, setRootWas] = useState(onRoot);
  if (selectWas !== selectUp) {
    setSelectWas(selectUp);
    setBarWay("down");
  } else if (rootWas !== onRoot) {
    setRootWas(onRoot);
    setBarWay("side");
  }
  const barMove = { way: barWay, rtl: dir === "rtl" };

  const router = useAppRouter();
  const { state, confirmed, setListView } = useApp();
  const desktop = useIsDesktop();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  // The palette's code comes once the app has settled, and is drawn from its first opening on.
  const paletteSeen = useLatch(paletteOpen);
  useEffect(() => whenIdle(loadPalette, 3000), []);
  // The tabs' screens are ready before their first tap: their code is in and set up once Parley has settled, one at a time
  // and never during a touch or a move (lazy.tsx), so the first visit to a tab answers as quickly as the second.
  useEffect(() => {
    const stops = [() => import("./updates"), () => import("./calls"), () => import("./people"), () => import("./settings")].map((load, i) => whenIdle(load, 1800 + i * 350));
    return () => stops.forEach((stop) => stop());
  }, []);
  // A new account goes through the first-run setup before anything else. Calls still get through. Drawn from this device's
  // copy, the app waits for the server's word first: the copy may predate the setup being finished or skipped.
  const fullScreen = pathname.startsWith("/call/") || pathname.startsWith("/group-call/") || pathname.startsWith("/call-room/") || pathname === "/setup";
  const needsSetup = state.onboarding === "pending" && confirmed && !fullScreen;
  const mainRef = useRef<HTMLElement>(null);
  const paneWidth = useListWidth();
  usePageTransition(pathname, mainRef);
  // The screen a tab tap showed ahead of the router handed back to it once it has drawn the same (tab-reveal.ts).
  useLayoutEffect(() => screensDrawn(pathname), [pathname]);
  // Links inside the chats area move in place; without a network, a tab opens from this device (app-nav.ts).
  useInPlaceLinks();
  useFreshAfterAway(router);

  useEffect(() => {
    if (needsSetup) router.replace(pathname === "/chats" ? "/setup" : `/setup?next=${encodeURIComponent(pathname)}`);
  }, [needsSetup, pathname, router]);

  // App-wide shortcuts, listed in the Keyboard shortcuts sheet. Keys are matched by position (e.code),
  // so Alt and Option combinations work on every keyboard layout. Ctrl+Shift+N isn't used: browsers
  // keep it for a private window.
  useEffect(() => {
    if (fullScreen) return;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (!e.altKey && !e.shiftKey && e.code === "KeyK") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.altKey && !e.shiftKey && e.code === "KeyN") {
        e.preventDefault();
        setPaletteOpen(false);
        router.push("/new/chat");
      } else if (e.shiftKey && !e.altKey && e.code === "KeyA") {
        e.preventDefault();
        setPaletteOpen(false);
        setListView("archived");
        setListHidden(false);
        // On a computer the list sits beside the open chat, so the chat can stay open.
        if (!desktop || !pathname.startsWith("/chats")) router.push("/chats");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullScreen, desktop, pathname, router, setListView]);

  // Every animation in the app follows the device's reduced-motion setting, Parley's own Reduce motion switch and
  // Power saving: movement and scaling stop, fades stay. Stickers then show their still, and video messages don't loop.
  const calm = useCalmMotion();
  const reducedMotion = calm ? "always" : "user";

  // While the first-run setup is being opened, a quiet spinner rather than an empty page.
  if (needsSetup) {
    return (
      <div className="app-canvas h-dvh w-full">
        <Skeleton kind="page" />
      </div>
    );
  }

  if (fullScreen) {
    return (
      <MotionConfig reducedMotion={reducedMotion}>
        <DocumentTitle pathname={pathname} />
        <div data-shell-ready className="app-canvas flex h-dvh w-full flex-col overflow-hidden">
          {children}
          {/* The call bars are kept loaded under a call screen, unseen, so leaving the screen finds the bar's code ready and it
              is in place with the next page: loaded only then, it came up a few hundred milliseconds after the page. */}
          <div hidden>
            <CallMini />
            <GroupCallMini />
          </div>
          <Toasts />
        </div>
      </MotionConfig>
    );
  }

  const showTabs = ROOT_PATHS.has(pathname);

  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <DocumentTitle pathname={pathname} />
      {/* data-shell-ready: the app has drawn, so an account switch's veil may lift (switch-veil.tsx). */}
      <div data-shell-ready className="app-canvas flex h-dvh w-full flex-col overflow-hidden">
        <ConnectionBar pathname={pathname} />
        <InsecureBar />
        <UpdateRunner />
        <div className="flex min-h-0 w-full flex-1 overflow-hidden">
          <Rail pathname={pathname} onSearch={openPalette} />
          {/* Every area's list on a computer (chats, calls, channels, communities, settings) is the chat list's width, so the
              list's edge and its title stay in one place from tab to tab. */}
          <main ref={mainRef} data-screens className="relative flex min-h-0 min-w-0 flex-1 flex-col" style={{ "--pane-w": `${paneWidth}px` } as CSSProperties}>
            <CallMini />
            <GroupCallMini />
            {children}
          </main>
        </div>
        {/* The bar is simply there when Parley opens (it rises in only when coming back from a chat or a selection). */}
        <AnimatePresence initial={false} custom={barMove}>{showTabs && !selectUp && <TabBar key="tabs" pathname={pathname} move={barMove} />}</AnimatePresence>
        {paletteSeen && <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />}
        <LinkBrowserHost />
        <CreateChannelHost />
        <Toasts />
        <Bump />
        <PermissionAsk />
        <CallAnnouncer pathname={pathname} />
        {!state.me.guest && <AccountsHost />}
      </div>
    </MotionConfig>
  );
}

// Back on a phone after a minute or more away, Parley opens fresh, as a phone's app does: on Chats, with whatever was left
// open put away (FRESH_EVENT: a sheet, a menu, a held message, an update being watched). A quick look at another app comes
// back to just where it was. Not on a computer, where a window is left and come back to all day; not during a call; not when
// a photo was being taken or picked (the camera puts Parley away); and not when something else moved it meanwhile (an alert
// tapped opens its chat).
const AWAY_FRESH_MS = 60_000;
function useFreshAfterAway(router: { replace: (href: string) => void }) {
  useEffect(() => {
    let hiddenAt: number | null = null;
    let hiddenPath = "";
    let picking = 0;
    const onPick = (e: Event) => {
      if (e.target instanceof HTMLInputElement && e.target.type === "file") picking = Date.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        hiddenPath = window.location.pathname;
        return;
      }
      const away = hiddenAt === null ? 0 : Date.now() - hiddenAt;
      hiddenAt = null;
      if (away < AWAY_FRESH_MS || Date.now() - picking < 10 * 60_000) return;
      if (window.matchMedia(SPLIT_QUERY).matches || !window.matchMedia("(pointer: coarse)").matches) return;
      window.setTimeout(() => {
        const path = window.location.pathname;
        if (path !== hiddenPath || /^\/(call|group-call|call-room|setup)(\/|$)/.test(path)) return;
        window.dispatchEvent(new Event(FRESH_EVENT));
        if (path !== "/chats") router.replace("/chats");
      }, 350);
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("click", onPick, true);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onPick, true);
    };
  }, [router]);
}

export type ScreenMove = "forward" | "back" | "fade" | "swap" | "tab-forward" | "tab-back";

// One screen taking over from another, on the app's curve (motion.ts). Forward slides the new screen in from the
// end of the line while it fades up; back brings the earlier one in from the start, a shorter way; a tab change
// rises a few pixels as it fades; swapping one chat for another beside the list is a quick fade. Under reduced
// motion nothing moves: the screen only fades in. Started before paint, so the first frame drawn is the start.
export function screenEnter(el: HTMLElement | null, move: ScreenMove, rtl: boolean, reduce: boolean) {
  if (!el || reduce) return;
  // A screen opened from another slides in on the smooth spring (no bounce), the screen before it a shorter way back, solid
  // all but the first moment, so its words never seem to arrive after it. A tab, or an area on a computer's rail, is there at
  // once, whole, as a tab is on an iPhone: nothing on it fades or rises in.
  // Between tabs the new one is simply there, in place and still, as on an iPhone: its title, search and buttons stand where
  // the last tab's did. Only the first time a tab opens in a visit does its list come down into place under them
  // (ScrollPage's `drop`, and the rows of Chats and Calls).
  if (move === "tab-forward" || move === "tab-back") {
    el.getAnimations().forEach((a) => a.cancel());
    return;
  }
  if (move === "fade") {
    el.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 150, easing: EASE_CSS });
    return;
  }
  if (move === "forward" || move === "back") {
    // A short way, quickly, and done: a spring's long tail left the screen creeping the last few pixels for half a second.
    const s = rtl ? -1 : 1;
    el.getAnimations().forEach((a) => a.cancel());
    const dx = move === "forward" ? s * 28 : s * -20;
    el.animate([{ transform: `translate3d(${dx}px,0,0)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    el.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 140, easing: EASE_CSS });
  }
}

// The pane beside a list on a computer (a chat, a channel, a community, a settings section) changing: it is there at once,
// whole and solid, with only a short glide from the list's side to say where it came from. A fade here made the pane's words
// seem to come up after it, one part at a time.
export type PaneChange = "open" | "swap" | "back" | "close";
export function paneEnter(el: HTMLElement | null, change: PaneChange, rtl: boolean, reduce: boolean) {
  if (!el || reduce || change === "close") return;
  const s = rtl ? -1 : 1;
  const slide = springCss(0.26, 0);
  const dx = s * (change === "open" ? 14 : change === "back" ? -8 : 8);
  el.animate([{ transform: `translate3d(${dx}px,0,0)` }, { transform: "none" }], { duration: slide.duration, easing: slide.easing });
}

// Create channel from outside the Channels tab (Updates' Channels and its … menu): the same sheet, opened over the page
// (channel-context.tsx). Its code comes only when it is first asked for.
function CreateChannelHost() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    const show = () => {
      setAsked(true);
      setOpen(true);
    };
    window.addEventListener(CREATE_CHANNEL_EVENT, show);
    return () => window.removeEventListener(CREATE_CHANNEL_EVENT, show);
  }, []);
  return asked ? <CreateChannel open={open} onClose={() => setOpen(false)} /> : null;
}

// A tab opened from the tab bar (or the rail) is there in place, as a tab is; the same screen opened from inside another (Channels
// from the chat list's shortcut) slides in as any screen opened from another does, so it is seen to come from where it was
// tapped. The bar notes what it opened, and when.
let barMove: { href: string; at: number } | null = null;
function noteBarMove(href: string) {
  barMove = { href, at: performance.now() };
}
// A tab's screen can take a while to come from the server the first time on a slow line; the tap still counts for that long.
function cameFromBar(href: string): boolean {
  return !!barMove && barMove.href === href && performance.now() - barMove.at < 6000;
}
// The phone's tab bar. Between two of its tabs the new one is always simply there: whether it slid in used to depend on the
// order the tabs had been visited in (a tab seen before came back as a step back, from the side), so the same tap slid one
// time and not the next.
const PHONE_BAR = new Set(["/chats", "/updates", "/people", "/calls", "/settings"]);

// A move that brings its own motion (a call folding away into its bar, call-screen.tsx) asks the next change of screen to come
// in still, so the two don't fight. It lapses on its own if no move follows.
let quietMove = 0;
export function holdNextMove() {
  quietMove = performance.now() + 2000;
}

// The screens visited in this tab, newest last, as the moves between them read them. A call screen closing goes back to the
// one it was opened from (screenBefore), or to Calls when there was none.
let trail: string[] = [];
export function screenBefore(): string | null {
  return trail.length > 1 ? trail[trail.length - 2] : null;
}

// Moving between screens, the way a phone does it: a screen opened from another slides in from the end of the
// line, going back slides the earlier one in from the start, and switching tabs is a quick fade. On a wide
// window the panes beside each other stay put: only a change of area fades here, and the chat pane beside the
// list moves on its own (ChatsFrame). A history of the screens visited tells forward from back.
function usePageTransition(pathname: string, mainRef: RefObject<HTMLElement | null>) {
  const { dir } = useI18n();
  const split = useIsSplit();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const visited = useRef<string[]>([]);
  useLayoutEffect(() => {
    const stack = visited.current;
    const prev = stack[stack.length - 1];
    if (prev === pathname) return;
    // The new screen is up: the one left on the way back takes taps again (app-nav.ts holdLeaving).
    releaseLeaving();
    const at = stack.lastIndexOf(pathname);
    if (at >= 0) stack.length = at + 1;
    else stack.push(pathname);
    if (stack.length > 40) stack.splice(0, stack.length - 40);
    trail = stack.slice();
    if (prev === undefined) return;
    if (quietMove > performance.now()) {
      quietMove = 0;
      return;
    }
    // The side panels of the chats area (a new chat, starred messages, imported chats) open beside the chat on a computer, so
    // they count as the chats area there (ChatsFrame).
    const area = (p: string) => {
      const a = p.split("/")[1] ?? "";
      return split && (a === "new" || a === "starred" || a === "imports") ? "chats" : a;
    };
    const depth = (p: string) => p.split("/").filter(Boolean).length;
    const tabs = ROOT_PATHS.has(prev) && ROOT_PATHS.has(pathname);
    if (split) {
      // The list stays beside the chat (and the settings list beside a section), so only a change of area fades. A page of
      // one column (Updates, Connect) has no list beside it, so a page opened from it (the archive) slides in as on a phone,
      // and going back slides the first one back in.
      // An area opened from the rail is simply there, as a tab is (it may already have been shown at the click: tab-reveal.ts).
      if (area(prev) !== area(pathname) && !cameFromBar(pathname)) screenEnter(mainRef.current, "fade", dir === "rtl", reduce);
      else if ((area(pathname) === "updates" || area(pathname) === "people") && depth(pathname) !== depth(prev)) screenEnter(mainRef.current, depth(pathname) > depth(prev) ? "forward" : "back", dir === "rtl", reduce);
      return;
    }
    // On a phone the chats area and Settings push their own screens (screen-push.tsx): a chat over the list, its info over
    // the chat, a section over the settings list.
    if (pushedOnPhone(prev, pathname)) return;
    // A new chat, group or broadcast list is a sheet over the chats (chats-frame.tsx), which carries its own coming and going.
    const inChats = (p: string) => /^\/(?:chats|new)(?:\/|$)/.test(p);
    if ((prev.startsWith("/new/") || pathname.startsWith("/new/")) && inChats(prev) && inChats(pathname)) return;
    // A tab tapped in the bar is simply there, whatever was open before it (Channels or a community opened from Chats, a
    // settings section): it was shown at the tap (tab-reveal.ts), and sliding it in after left it standing off to one side.
    if (cameFromBar(pathname) || (PHONE_BAR.has(prev) && PHONE_BAR.has(pathname))) {
      screenEnter(mainRef.current, "tab-forward", dir === "rtl", reduce);
      return;
    }
    // Tabs slide towards the one opened, as they sit in the bar: a later tab comes in from the end of the line.
    const order = (p: string) => ROOT_TABS.findIndex((tab) => tab.href === p);
    // Going back (Chats from Communities or from Channels opened from its shortcut, Updates from its archive) brings the
    // earlier screen in from the start the same short way every time, so a screen that slid in also slides back out of view.
    const direction: ScreenMove = tabs && cameFromBar(pathname) ? (order(pathname) > order(prev) ? "tab-forward" : "tab-back") : at >= 0 || (!tabs && depth(pathname) < depth(prev)) ? "back" : "forward";
    screenEnter(mainRef.current, direction, dir === "rtl", reduce);
  }, [pathname, split, reduce, dir, mainRef]);
}

// A pane that joins the screen beside the others (a chat's info beside the conversation on the widest windows)
// slides in from the end as it fades up. Narrower, the info takes the conversation's place, and the chat pane's own
// move (ChatsFrame) carries it. Under reduced motion it only fades.
export function PanelIn({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const trio = useWide("(min-width: 78.75rem)");
  const { dir } = useI18n();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  // Only when it first opens.
  const slideIn = useEffectEvent(() => {
    if (!trio) return;
    const el = ref.current;
    if (!el) return;
    const s = dir === "rtl" ? -1 : 1;
    if (reduce) {
      el.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: DUR.base * 1000, easing: EASE_CSS });
      return;
    }
    el.animate([{ transform: `translate3d(${s * 40}px,0,0)`, opacity: 0.7 }, { transform: "none", opacity: 1 }], { duration: 240, easing: EASE_CSS });
  });
  useLayoutEffect(() => {
    slideIn();
  }, []);
  return (
    <div ref={ref} className={cn("flex min-h-0 flex-col", className)}>
      {children}
    </div>
  );
}

// The slim bar across the top while Parley can't reach the server, as in WhatsApp: "Connecting…", or
// "Waiting for network" when the device itself is offline. It shows after a moment (a blip doesn't flash it)
// and goes as soon as the connection is back. Messages sent meanwhile wait with their clock and go by themselves; the bar
// says how many, and a tap on it lists them (waiting-sheet.tsx).
function ConnectionBar({ pathname }: { pathname: string }) {
  const { t } = useI18n();
  const { shown, back } = useShownLink();
  // A chat open on a phone says it in its own header instead (thread.tsx), where the line under the name changes in place:
  // a bar across the top pushed the whole chat down and pulled it back up each time the connection came and went.
  const split = useIsSplit();
  const inChat = !split && /^\/chats\/[^/]+/.test(pathname);
  const bar = inChat ? null : shown;
  const [listOpen, setListOpen] = useState(false);
  const listMounted = useLatch(listOpen);
  const waiting = useWaitingToSend(bar !== null || listOpen);
  return (
    <div role="status" aria-live="polite" className="shrink-0">
      {back && !shown && <span className="sr-only">{t("chats.connection.back")}</span>}
      {/* Into a chat and back out, the bar goes and comes with the screen, at once; it folds open and shut only as the
          connection itself changes. */}
      {!inChat && (
      <AnimatePresence initial={false}>
        {bar && (
          <Unfold
            key="connection"
            data-connection={bar}
            className="overflow-hidden"
          >
            <button
              type="button"
              data-waiting-count={waiting.length}
              disabled={waiting.length === 0}
              onClick={() => setListOpen(true)}
              aria-haspopup="dialog"
              className="focus-inset flex min-h-[calc(env(safe-area-inset-top)+38px)] w-full items-center justify-center gap-2 border-b border-(--glass-line) bg-[color-mix(in_oklab,var(--card)_92%,transparent)] px-4 pt-[calc(env(safe-area-inset-top)+6px)] pb-1.5 text-[12.5px] font-medium text-muted-foreground backdrop-blur-xl transition-colors enabled:hover:text-foreground enabled:active:bg-foreground/[0.1] disabled:cursor-default md:min-h-8 md:pt-1.5"
            >
              <Spinner size={13} className="shrink-0" />
              <span>{bar === "offline" ? t("chats.connection.waiting") : t("chats.connection.connecting")}</span>
              <AnimatePresence initial={false}>
                {waiting.length > 0 && (
                  <motion.span
                    key="count"
                    data-waiting-label
                    initial={{ opacity: 0, transform: "scale(0.85)" }}
                    animate={{ opacity: 1, transform: "scale(1)" }}
                    exit={{ opacity: 0, transform: "scale(0.85)" }}
                    transition={spring}
                    className="flex items-center gap-0.5 rounded-full bg-foreground/[0.07] py-0.5 ps-2 pe-1 text-foreground/80 tabular-nums"
                  >
                    {t("chats.connection.queued", { count: waiting.length })}
                    <ChevronRight size={13} strokeWidth={2.2} aria-hidden className="rtl:-scale-x-100" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </Unfold>
        )}
      </AnimatePresence>
      )}
      {listMounted && <WaitingSheet open={listOpen} onClose={() => setListOpen(false)} list={waiting} />}
    </div>
  );
}

// Every message of mine still waiting to go: texts with their clock in the chats, and messages with files in the outbox,
// oldest first, whichever way they wait: sealed and kept on this device, a large send kept to carry on from the server's
// parts, or stopped on the way up when the network went. A message that didn't go (it shows its reason in the chat) isn't
// waiting, nor is one paused, which goes only on Resume. Only counted while the connection bar is up (`active`), so a chat
// full of messages isn't walked for nothing.
function useWaitingToSend(active: boolean): WaitingMessage[] {
  const { state } = useApp();
  const outbox = useOutbox();
  const me = state.me.id;
  const { chats, messages } = state;
  return useMemo(() => {
    if (!active) return [];
    const byId = new Map<Id, Chat>(chats.map((c) => [c.id, c]));
    const out: WaitingMessage[] = [];
    const seen = new Set<Id>();
    for (const chat of chats) {
      const list = messages[chat.id];
      if (!list) continue;
      for (const m of list) {
        if (m.senderId !== me || m.ticks !== "sending" || m.deleted) continue;
        seen.add(m.id);
        out.push({ message: m, chat });
      }
    }
    for (const o of Object.values(outbox)) {
      const chat = byId.get(o.message.chatId);
      if (o.error || o.paused || !chat || seen.has(o.message.id)) continue;
      out.push({ message: o.message, chat });
    }
    return out.sort((a, b) => a.message.createdAt - b.message.createdAt);
  }, [active, chats, messages, outbox, me]);
}

// A new build of Parley is kept on the device and ready (lib/sw-client.ts). Parley takes it by itself, never asking, at a
// moment that costs nothing: the moment it opens, before anything is started (before its lock screen too: the lock comes
// back once it has loaded again); or as soon as it goes out of sight (another app, the home screen), so the person comes back
// to the new one. Never with a message on its way out or a call on. The update screen covers the change (updating.ts), and an
// unlock carries over.
function UpdateRunner() {
  const ready = useUpdateReady();
  const { state } = useApp();
  const outbox = useOutbox();
  const call = useCallView();
  const group = useGroupView();
  const { t } = useI18n();
  // Only what is going out right now holds an update back. A send that failed, is paused or waits for the network is kept on
  // the device and carries on after the reload; a message still marked as sending from long ago is stuck, not on its way.
  // Either, counted, held every update back for as long as it stayed, and the screen came and went on every open.
  const busy = Object.values(outbox).some((o) => !o.error && !o.paused && !o.waiting) || call.phase !== "idle" || group.phase !== "idle";
  const sending = Object.values(state.messages).some((list) => list.some((m) => m.ticks === "sending" && Date.now() - m.createdAt < 60_000));
  const reopened = useReopened();
  const lockUp = useLockUp();
  const go = useEffectEvent((awayAt: number | null) => {
    if (!ready || busy || sending || updateMissedLately()) return;
    startUpdate({ title: t("chats.update.updating"), sub: t("chats.update.wait") }, awayAt, lockUp);
  });
  // Unlocked: as good as just opened.
  const wasLocked = useRef(lockUp);
  useEffect(() => {
    if (wasLocked.current && !lockUp) markOpened();
    wasLocked.current = lockUp;
  }, [lockUp]);
  useEffect(() => {
    if (updateCostsNothing()) go(null);
  }, [ready, busy, sending, lockUp, reopened]);

  useEffect(() => {
    const away = () => document.visibilityState === "hidden" && go(Date.now());
    document.addEventListener("visibilitychange", away);
    return () => document.removeEventListener("visibilitychange", away);
  }, []);
  return null;
}

// A call going on while its screen isn't open (the bar at the top or the corner): its changes are said aloud
// for screen readers (ringing, connected, ended). The call screens say their own.
function CallAnnouncer({ pathname }: { pathname: string }) {
  const call = useCallView();
  const group = useGroupView();
  const { t } = useI18n();
  const onCallScreen = pathname.startsWith("/call/") || pathname.startsWith("/group-call/") || pathname.startsWith("/call-room/");
  const phase = call.phase === "outgoing" && call.callId ? "ringing" : call.phase;
  const text = onCallScreen
    ? ""
    : phase === "ringing"
      ? t("calls.status.ringing")
      : phase === "connecting"
        ? t("calls.status.connecting")
        : phase === "active" || group.phase === "live"
          ? t("calls.status.connected")
          : phase === "ended" || group.phase === "ended"
            ? t("calls.status.ended")
            : "";
  return (
    <p className="sr-only" role="status" aria-live="polite">
      {text}
    </p>
  );
}

// The tab's title: the screen it shows, and the unread count in front, as WhatsApp does it: "(3) Parley" on
// the chat list, "(3) Ben Okafor · Parley" in a chat. The count leaves out muted, archived and locked chats,
// like the badge on Chats.
function DocumentTitle({ pathname }: { pathname: string }) {
  const { state } = useApp();
  const { t } = useI18n();
  const unread = unreadBadge(state.chats);
  const page = screenTitle(pathname, state, t);
  // "Set up Parley" already names the app.
  const base = !page ? "Parley" : page.includes("Parley") ? page : t("common.title.page", { page });
  const title = unread > 0 ? t("common.title.unread", { count: unread > 99 ? t("chats.nav.badgeMax", { count: 99 }) : unread, title: base }) : base;
  useEffect(() => {
    // Next.js writes the route's own <title> ("Parley") when a screen changes, sometimes after this has run,
    // so the tab's title is put back whenever anything rewrites it.
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    // The count goes on Parley's icon too: lib/plus-icon.ts reads it from here. (Its own name: a chat row's count is
    // data-unread, and the page's root carrying the same name was found first by anything looking for a row's count.)
    document.documentElement.dataset.unreadTotal = String(unread);
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
    // The title carries the count (over 99 it reads "99+" on the icon too), so it changes whenever the count shown does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);
  return null;
}

function screenTitle(pathname: string, state: State, t: Translate): string | null {
  const [area, id] = pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
  const chatName = (chatId: string) => state.chats.find((c) => c.id === chatId)?.name ?? state.broadcasts.find((b) => b.id === chatId)?.name ?? null;
  switch (area) {
    case "chats":
      return id ? chatName(id) : null;
    case "people":
      return t("meet.people.title");
    case "updates":
      return id === "archive" ? t("status.archive.title") : t("chats.nav.updates");
    case "communities":
      return id ? (state.communities.find((c) => c.id === id)?.name ?? t("groups.community.heading")) : t("groups.community.title");
    case "calls":
      return t("chats.nav.calls");
    case "settings":
      return id && Object.hasOwn(SECTION_TITLES, id) ? t(SECTION_TITLES[id]) : t("settings.title");
    case "starred":
      return t("chats.starred");
    case "imports":
      return t("settings.import.title");
    case "new":
      return id === "group" ? t("chats.menu.newGroup") : id === "broadcast" ? t("chats.menu.newBroadcast") : t("chats.newChat");
    case "setup":
      return t("setup.label");
    case "call":
      return id ? (state.users[id]?.name ?? t("chats.nav.calls")) : t("chats.nav.calls");
    case "group-call":
      return id ? (chatName(id) ?? t("chats.nav.calls")) : t("chats.nav.calls");
    case "call-room":
      return t("chats.nav.calls");
    default:
      return null;
  }
}

// Every item the rail shows, by key. The chats list's "..." menu reads this on a computer and leaves these out, so a
// computer never shows the same item in both places. Keep it in step with the rail below. A tablet's rail has no Report a
// bug or search (TOUCH_RAIL_ITEMS), so its menu keeps Report a bug.
export const SIDEBAR_ITEMS: readonly string[] = ["profile", "chats", "people", "calls", "feedback", "search"];
export const TOUCH_RAIL_ITEMS: readonly string[] = ["profile", "chats", "people", "calls"];

// The rail beside every screen on a computer. At the top, you (your photo and first name, to your profile) and the
// tabs; at the foot, Report a bug and search. Every item is the same size, an icon
// over its name, so the column reads as one. It scrolls on a window too short for all of it, so nothing is cut off.
// On a tablet it is the phone's tab bar stood on its side: a floating column of glass clear of the screen's edges, as an
// iPad's own sidebar floats, with only you and the tabs on it.
const RAIL_ITEM =
  "group relative flex h-[54px] w-[68px] shrink-0 flex-col items-center justify-center gap-[5px] rounded-[18px] text-muted-foreground transition-[color,background-color,transform] duration-base hover:text-foreground active:scale-[0.92] touch:hover:bg-foreground/[0.06]";
// A name always sits inside its item, with a little room each side, so the hover and the picked item's pill hold it whole: a
// long one ("Communities") is set a touch smaller to fit (FitText) rather than running out past the pill.
const RAIL_LABEL = "relative max-w-[60px] shrink-0 text-[10.5px] leading-[1.25] font-medium tracking-[-0.01em]";

const PILL = springCss(0.3, 0.1);
const TAB_POP = springCss(0.32, 0.3);
const LENS = springCss(0.32, 0);
// Under a finger the lens grows out past the bar into a drop of clear glass, as iOS 26's tab bar does: wider, taller than the
// bar itself, magnifying the tab under it, and it stretches as it is pulled along. Let go, it shrinks back into the bar on a
// spring with a little bounce and is the plain pill behind the open tab again.
const LENS_SWELL = springCss(0.3, 0);
// Let go, everything about it lands on this one spring together, as an iPhone settles a thing let go: the shrink, the stretch
// easing off, the glass clearing back to the pill, the slide to its tab and what is seen through it, all from the same moment
// on the same curve, so it reads as one drop settling into place rather than parts arriving one after another. No overshoot,
// so it never runs past an end tab, and a slide let go mid-swipe carries on at the finger's speed into it (springFrom)
// instead of stopping dead and setting off again.
const SETTLE_DUR = 0.42;
const SETTLE_BOUNCE = 0;
const LENS_SETTLE = springCss(SETTLE_DUR, SETTLE_BOUNCE);
const SWOLLEN = "1.2 1.36";
// A tapped lens: lifted for this long at least, and sinking back this long after its glide set off (about two thirds of the
// way there on LENS), so it lands as it settles.
const TAP_LIFT_MIN = 150;
const TAP_SINK_AFTER = 190;
// How far the lift (LENS_SWELL: no bounce, so critically damped) has got `t` seconds after it set off, 0 to 1.
const LIFT_RATE = (2 * Math.PI) / (0.3 * 1.2);
function liftAt(t: number) {
  if (t <= 0) return 0;
  const x = LIFT_RATE * t;
  return Math.min(1, 1 - (1 + x) * Math.exp(-x));
}
// A scale as its two sizes ("1.2 1.36", or "1" for both).
function parseScale(v: string): [number, number] {
  const [x, y] = v.trim().split(/\s+/).map(Number);
  const a = Number.isFinite(x) ? x : 1;
  return [a, Number.isFinite(y) ? y : a];
}
// How long the router waits after a tab shown at the tap, for a quicker tap after it (TabBarView, openTab).
const PUSH_AFTER = 110;
// What is under the held lens is seen 1.14 times larger, the same both ways: the copy inside the swollen glass is scaled back by
// this much.
const UNSWELL = `${1.14 / 1.2} ${1.14 / 1.36}`;

// The rail and the phone bar read the little they show from the app's state here, and draw only when that changes: a
// message in a chat that doesn't move the badge leaves them be.
function Rail({ pathname, onSearch }: { pathname: string; onSearch: () => void }) {
  const { state } = useApp();
  const split = useIsSplit();
  // On a computer each area is left as it was, as WhatsApp's own app does: a chat open in Chats is still open coming back from
  // Calls, a channel still open in Channels. Its rail item goes back to just that, so the screen kept on the page is shown at the
  // click (tab-reveal.ts) rather than drawn again by the router without it. On a phone a tab opens at its list, as tabs do there.
  const [left, setLeft] = useState<Record<string, string>>({});
  const area = screenArea(pathname);
  if (area && left[area] !== pathname) setLeft({ ...left, [area]: pathname });
  const chatLeft = /^\/chats\/([^/]+)(?:\/info)?\/?$/.exec(left.chats ?? "");
  const chatThere = !!chatLeft && state.chats.some((c) => c.id === decodeURIComponent(chatLeft[1]));
  const chats = split && chatThere ? left.chats : undefined;
  const channels = split && left.channels?.startsWith("/channels/") ? left.channels : undefined;
  const communities = split && left.communities?.startsWith("/communities/") ? left.communities : undefined;
  const places = useMemo(() => ({ "/chats": chats, "/channels": channels, "/communities": communities }), [chats, channels, communities]);
  return <RailView pathname={pathname} onSearch={onSearch} me={state.me} unread={unreadBadge(state.chats)} showUpdates={state.settings.showUpdates} places={places} />;
}

const RailView = memo(function RailView({
  pathname,
  onSearch,
  me,
  unread,
  showUpdates,
  places,
}: {
  pathname: string;
  onSearch: () => void;
  me: State["me"];
  unread: number;
  showUpdates: boolean;
  places: Partial<Record<string, string | undefined>>;
}) {
  const requests = useRequests();
  const { t, format } = useI18n();
  const [feedback, setFeedback] = useState(false);
  // As on the phone's bar: the item clicked lights at once, before its screen has loaded (TabBarView).
  const [tapped, setTapped] = useState<string | null>(null);
  const [tappedFrom, setTappedFrom] = useState(pathname);
  if (tappedFrom !== pathname) {
    setTappedFrom(pathname);
    if (tapped && isActive(pathname, tapped)) setTapped(null);
  }
  useEffect(() => {
    if (!tapped) return;
    const id = window.setTimeout(() => setTapped(null), 2500);
    return () => window.clearTimeout(id);
  }, [tapped]);
  const here = tapped ?? pathname;
  const meActive = isActive(here, "/settings/account");
  // The pill behind the open item is one shape that slides from item to item (a CSS transition on the snappy spring, run by
  // the compositor), so it moves at full smoothness while the screen it opens is still being drawn. It lands without a
  // slide the first time, and follows the items without one if the rail's layout shifts.
  // (Under the pointer, one soft pill for the whole rail glides from item to item: useHoverGlide.)
  const railRef = useHoverGlide<HTMLElement>();
  const pillRef = useRef<HTMLSpanElement>(null);
  const railStill = usePrefersReducedMotion();
  // Your profile is one of the rail's places too: the same pill sits behind your photo while it is open.
  const activeTab = meActive ? "/settings/account" : (railTabs(showUpdates).find((tab) => tab.href !== "/settings" && isActive(here, tab.href))?.href ?? (isActive(here, RAIL_ONLY.href) ? RAIL_ONLY.href : ""));
  useLayoutEffect(() => {
    const nav = railRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;
    let first = pill.dataset.placed !== "1";
    const place = (glide: boolean) => {
      const item = nav.querySelector<HTMLElement>('[data-rail-tab="on"]');
      if (!item) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.transition = glide && !railStill ? `transform ${PILL.duration}ms ${PILL.easing}, opacity 120ms ease-out` : "none";
      pill.style.width = `${item.offsetWidth}px`;
      pill.style.height = `${item.offsetHeight}px`;
      pill.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
      pill.style.opacity = "1";
      pill.dataset.placed = "1";
    };
    // Placed from a ResizeObserver, whose first call comes once the page has been laid out and before it is painted: reading
    // the tab's place then costs nothing, where reading it here would lay the whole page out early, on every tab change.
    const ro = new ResizeObserver(() => {
      place(!first);
      first = false;
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, [activeTab, railStill, railRef]);
  // The opened tab's icon gives the same small pop as on the phone's bar as the pill arrives; not as the rail first shows.
  const poppedTab = useRef(activeTab);
  useEffect(() => {
    if (poppedTab.current === activeTab) return;
    poppedTab.current = activeTab;
    if (railStill || !activeTab) return;
    railRef.current?.querySelector<HTMLElement>('[data-rail-tab="on"] [data-tab-icon]')?.animate([{ scale: "0.8" }, { scale: "1" }], { duration: TAB_POP.duration, easing: TAB_POP.easing });
  }, [activeTab, railStill, railRef]);
  // The rail has no Settings item: your photo at its top is the way in, to your profile and the settings beside it.
  const tabs = railTabs(showUpdates).flatMap((tab) => (tab.href === "/settings" ? [] : tab.href === "/channels" ? [tab, RAIL_ONLY] : [tab]));
  // Pressing and holding (or right-clicking) your photo opens the Accounts sheet (accounts-store.tsx).
  const press = useAccountsPress();

  return (
    <nav ref={railRef} data-hover-glide="rail" aria-label={t("chats.nav.label")} className="no-scrollbar relative hidden w-[76px] shrink-0 flex-col items-center gap-1 overflow-y-auto overscroll-contain border-e border-foreground/[0.08] bg-sidebar/80 py-3 backdrop-blur-xl md:flex touch:my-2.5 touch:ms-2.5 touch:rounded-[28px] touch:border-e-0 touch:glass-strong touch:py-2 touch:shadow-[0_14px_36px_-18px_rgb(0_0_0/0.45)]">
      <span ref={pillRef} aria-hidden className="pointer-events-none absolute top-0 left-0 rounded-[18px] bg-foreground/[0.08] opacity-0" />
      <Tooltip text={me.name} side="end">
      <Link scroll={false} href="/settings/account" data-rail-profile data-glide-row={meActive ? "off" : ""} data-rail-tab={meActive ? "on" : ""} aria-label={t("chats.nav.profile")} aria-current={meActive ? "page" : undefined} className={cn(RAIL_ITEM, "[-webkit-touch-callout:none]")} {...press}>
        <span className="relative rounded-full">
          <Avatar name={me.name} hue={me.hue} photo={me.photo} size={28} />
          <OthersDot meId={me.id} className="-top-0.5 -end-0.5 ring-2 ring-sidebar" />
        </span>
        <FitText className={cn(RAIL_LABEL, meActive && "text-foreground")} dir="auto">
          {me.name.split(" ")[0]}
        </FitText>
      </Link>
      </Tooltip>
      <span aria-hidden className="my-1 h-px w-8 shrink-0 bg-foreground/10" />
      {tabs.map((tab) => {
        const active = isActive(here, tab.href);
        const badge = tab.href === "/chats" ? unread : tab.href === "/people" ? requests : 0;
        const label = t(tab.label);
        // Where the area was left (Rail), or its list.
        const href = places[tab.href] ?? tab.href;
        return (
          <Tooltip key={tab.href} text={label} side="end">
          <Link scroll={false}
            href={href}
            prefetch
            data-glide-row={active ? "off" : ""}
            data-rail-tab={active ? "on" : ""}
            aria-label={badge > 0 ? badgeName(t, tab.href, label, badge) : label}
            aria-current={isActive(pathname, tab.href) ? "page" : undefined}
            className={RAIL_ITEM}
            onClick={(e) => {
              if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !isActive(here, tab.href)) {
                setTapped(tab.href);
                noteBarMove(href);
                revealTab(href);
              }
            }}
          >
            <span data-tab-icon className={cn("relative grid place-items-center", active && "text-foreground")}>
              <TabIcon tab={tab} active={active} />
              <PopBadge show={badge > 0} value={badge} quiet className="absolute! -top-1.5 -end-2.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-(--badge) px-1 text-[10px] leading-none font-bold text-(--badge-text) tabular-nums ring-2 ring-sidebar">
                {badge > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(badge)}
              </PopBadge>
            </span>
            <FitText className={cn(RAIL_LABEL, active && "text-foreground")}>{label}</FitText>
          </Link>
          </Tooltip>
        );
      })}
      {/* Report a bug and the search palette are a computer's: on a tablet the first is in the Chats list's menu, as on a phone,
          and the list's own search field is the way to search. */}
      <div className="mt-auto flex shrink-0 flex-col items-center gap-1 pt-3 touch:hidden">
        <Tooltip text={t("chats.feedback.title")} side="end">
          <button type="button" data-glide-row="" onClick={() => setFeedback(true)} aria-label={t("chats.feedback.title")} className={RAIL_ITEM}>
            <Bug size={NAV_ICON} strokeWidth={1.7} aria-hidden />
            <span aria-hidden className="contents"><FitText className={RAIL_LABEL}>{t("chats.nav.feedback")}</FitText></span>
          </button>
        </Tooltip>
        <Tooltip text={t("chats.nav.search")} side="end">
          <button type="button" data-glide-row="" onClick={onSearch} aria-label={t("chats.nav.search")} className={RAIL_ITEM}>
            <Search size={NAV_ICON} strokeWidth={1.7} aria-hidden />
            <span aria-hidden className="contents"><FitText className={RAIL_LABEL}>{t("common.search")}</FitText></span>
          </button>
        </Tooltip>
      </div>
      <FeedbackSheet open={feedback} onClose={() => setFeedback(false)} />
    </nav>
  );
});

// The phone bar's lens: the pill behind the open tab. It slides to a tab when you tap it, and you can drag it along the
// bar. It follows your finger (stretching a little past either end), lifts while held, then settles on the nearest tab and
// that tab opens. A press that does not move sideways is a plain tap.
const BAR_PAD = 6; // the glass bar's own padding (p-1.5)
// The bar's last measured cell and direction, so a bar coming back (from a chat, on a phone) is drawn right at once.
let lastCell = 0;
let lastSign = 1;
const BAR_DRAG = 8; // how far a finger moves sideways before it is a drag rather than a tap

// The bar's way off and back (AppShell): with a pushed screen, sideways with the screen beneath, by as much and on the same
// curve (screen-push.tsx: 28% of the width, 340 ms in and 290 ms back; gone a beat before the push ends, so it is never left
// standing over the new screen once that drops back into the page); with the select bar, down out of sight.
type BarWay = "side" | "down";
type BarMove = { way: BarWay; rtl: boolean };
const PUSH_EASE = [0.32, 0.72, 0, 1] as const;
const BAR_MOVES = {
  out: ({ way, rtl }: BarMove) =>
    way === "side" ? { transform: `translateX(${rtl ? 28 : -28}%)`, transition: { duration: 0.32, ease: PUSH_EASE } } : { transform: "translateY(115%)", transition: spring },
  in: ({ way }: BarMove) =>
    way === "side"
      ? { transform: "translateX(0%)", transitionEnd: { transform: "none" }, transition: { duration: 0.29, ease: PUSH_EASE } }
      : { transform: "translateY(0%)", transitionEnd: { transform: "none" }, transition: spring },
};

function TabBar({ pathname, move }: { pathname: string; move: BarMove }) {
  const { state } = useApp();
  return <TabBarView pathname={pathname} move={move} unread={unreadBadge(state.chats)} showUpdates={state.settings.showUpdates} me={state.me} />;
}

const TabBarView = memo(function TabBarView({ pathname, move, unread, showUpdates, me }: { pathname: string; move: BarMove; unread: number; showUpdates: boolean; me: State["me"] }) {
  useRootMark("data-has-tab-bar");
  const requests = useRequests();
  const { t, format } = useI18n();
  const router = useAppRouter();
  // A tab whose screen was shown at the tap (tab-reveal.ts) is handed to the router a moment later, and only the last of taps
  // in quick succession is: each drawing of a screen by the router is a long task on a phone, and taps between them waited
  // behind it. One that couldn't be shown at once goes to the router straight away.
  const pushTimer = useRef(0);
  const openTab = (href: string) => {
    window.clearTimeout(pushTimer.current);
    if (revealTab(href)) pushTimer.current = window.setTimeout(() => router.push(href), PUSH_AFTER);
    else router.push(href);
  };
  useEffect(() => () => window.clearTimeout(pushTimer.current), []);
  // Touch and hold Settings to switch accounts (accounts-store.tsx). With more than one account here, the tab shows whose this is.
  const press = useAccountsPress();
  const several = useOtherAccounts(me.id).count > 1;
  // Channels live in the Chats list on a phone (beside Communities), so the phone bar keeps five tabs.
  const tabs = railTabs(showUpdates).filter((tab) => tab.href !== "/channels");
  const reduce = useReduceMotion();
  const calm = useCalmMotion();
  const still = reduce || calm;
  // The tab just tapped is the open one at once: the lens and the icon move on the tap, not when the next screen has loaded,
  // so the bar never seems to wait. Once the address has caught up (or the move came to nothing) the address leads again.
  // Taps in quick succession: the address catching up with an earlier tap doesn't take the bar back to that tab while a later
  // one is still on its way; only the tab tapped last arriving (or the wait running out) hands the bar back to the address.
  const [tapped, setTapped] = useState<string | null>(null);
  const [tappedFrom, setTappedFrom] = useState(pathname);
  if (tappedFrom !== pathname) {
    setTappedFrom(pathname);
    if (tapped && isActive(pathname, tapped)) setTapped(null);
  }
  useEffect(() => {
    if (!tapped) return;
    const id = window.setTimeout(() => setTapped(null), 2500);
    return () => window.clearTimeout(id);
  }, [tapped]);
  const here = tapped ?? pathname;
  // What the bar shows as open, for the handlers: a tap on the tab that shows as open goes back to its top, a tap on any other
  // opens it, even while the router is still on its way to (or back from) it.
  const hereRef = useRef(here);
  useLayoutEffect(() => {
    hereRef.current = here;
  }, [here]);
  // A page with no tab of its own on a phone (Channels, opened from Updates' Discover or from the Chats list) keeps the tab
  // it was opened from lit; arriving there first, it's Updates, where Discover lives.
  const found = tabs.findIndex((tab) => isActive(here, tab.href));
  // Communities are reached from the Chats list on a phone, so arriving there first lights Chats.
  const [lastTab, setLastTab] = useState(() => (found >= 0 ? found : Math.max(0, tabs.findIndex((tab) => tab.href === (here.startsWith("/communities") ? "/chats" : "/updates")))));
  if (found >= 0 && found !== lastTab) setLastTab(found);
  const index = found >= 0 ? found : Math.min(lastTab, tabs.length - 1);

  const bar = useRef<HTMLDivElement>(null);
  // The lens is kept in pixels from the bar's start. `cell` is one tab's width; `sign` is -1 when the page runs right to left.
  const [cell, setCell] = useState(lastCell);
  const sign = useRef(lastSign);
  const lens = useMotionValue(0);
  const placed = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; at: number; on: boolean; tab: number; t: number; touch: boolean } | null>(null);
  // A tap opened its tab on the finger's lift (settle): the click after it is not opened again.
  const tapped$ = useRef(false);
  // There is one lens, ever. A finger on another tab takes the lens there (from wherever it is, mid-glide or not), rather than a
  // second pill growing under it; a finger that lets go without opening that tab sends it back. The open tab, in a ref for the
  // timers that check after a press.
  const openAt = useRef(index);
  useLayoutEffect(() => {
    openAt.current = index;
  }, [index]);
  const backTimer = useRef(0);
  const tabAt = (x: number) => {
    const box = bar.current?.getBoundingClientRect();
    if (!box || !cell) return index;
    const from = sign.current > 0 ? x - box.left - BAR_PAD : box.right - BAR_PAD - x;
    return Math.min(tabs.length - 1, Math.max(0, Math.floor(from / cell)));
  };
  const dragged = useRef(false);
  // Where the lens is resting during a drag, and the tab the drag last opened.
  const follow = useRef<{ over: number; timer: number; href: string | null }>({ over: -1, timer: 0, href: null });
  const lensEl = useRef<HTMLSpanElement>(null);
  // The lens's ink: the tabs again in full colour, seen only through a window the lens's size and place, over the bar's own
  // tabs. Wherever the lens covers a tab's icon or name, even an edge of it, that part reads dark, as through glass; the
  // window moves with the lens and what's in it moves the other way, so the dark copy stays exactly over the tabs.
  const inkEl = useRef<HTMLSpanElement>(null);
  const inkInner = useRef<HTMLSpanElement>(null);
  // Inside the lens and its ink: the layer that swells, the layer that stretches with the finger's speed, and the glass.
  const lensSwell = useRef<HTMLSpanElement>(null);
  const lensJelly = useRef<HTMLSpanElement>(null);
  const inkSwell = useRef<HTMLSpanElement>(null);
  const inkJelly = useRef<HTMLSpanElement>(null);
  const glassSwell = useRef<HTMLSpanElement>(null);
  const inkCounter = useRef<HTMLSpanElement>(null);
  const glassEl = useRef<HTMLSpanElement>(null);
  const placeLens = (v: number) => {
    if (lensEl.current) lensEl.current.style.transform = `translateX(${v}px)`;
    if (inkEl.current) inkEl.current.style.transform = `translateX(${v}px)`;
    if (inkInner.current) inkInner.current.style.transform = `translateX(${-v}px)`;
    // The drop swells evenly from its middle wherever it is, the end tabs too: over the first or the last tab it reaches out to
    // the bar's own edge on that side just as it does on the other, rather than growing inwards and leaving a gap at the end.
    for (const el of [lensSwell.current, glassSwell.current, inkSwell.current]) if (el) el.style.transformOrigin = "50% 50%";
  };
  const onLens = useEffectEvent(placeLens);
  useEffect(() => lens.on("change", (v) => onLens(v)), [lens]);

  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    // Measured where the page has just been laid out anyway (a ResizeObserver's first call, after layout and before the
    // paint), and applied before that paint. Measured straight away here, it made the browser lay out the whole screen the
    // bar was coming back to an extra time, in the middle of drawing it.
    const measure = () => {
      sign.current = lastSign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
      const next = (el.clientWidth - 2 * BAR_PAD) / tabs.length;
      lastCell = next;
      flushSync(() => setCell(next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tabs.length]);

  // The lens's glides run on the compositor (element.animate on the snappy spring), not in script, so a tap's glide is smooth
  // even while the tab it opens is drawing. Each starts from where the lens is on screen, so a glide cut short by another
  // tap, or by a finger, carries on from there.
  const lensRun = useRef<Animation[] | null>(null);
  // When the last glide set off, and the sinking back of a tapped lens waiting for it to arrive (settle, below).
  const glideAt = useRef(0);
  const sinkTimer = useRef(0);
  const stopLens = () => {
    for (const a of lensRun.current ?? []) a.cancel();
    lensRun.current = null;
  };
  const lensNow = () => {
    const el = lensEl.current;
    if (!el) return lens.get();
    const t = getComputedStyle(el).transform;
    return t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
  };
  const glideLens = (to: number, spring: { duration: number; easing: string } = LENS, velocity = 0) => {
    // Already on its way there (a second tap on the same tab while it glides): it carries on as it is, rather than starting
    // the glide over from where it has got to, which made it crawl the rest of the way.
    if (Math.abs(lens.get() - to) < 0.5 && lensRun.current?.some((a) => a.playState === "running")) return;
    const el = lensEl.current;
    const from = lensNow();
    stopLens();
    lens.set(to);
    if (!el || Math.abs(from - to) < 0.5) return;
    // Let go while moving: the settle starts at the finger's speed (pixels a second, as a share of the way left to go).
    // Held under the spring's own rate, so even a hard flick lands without running past its tab (a spring with no bounce
    // overshoots only when it starts faster than that).
    const run = velocity ? springFrom(SETTLE_DUR, SETTLE_BOUNCE, Math.min(velocity / (to - from), (2 * Math.PI) / (SETTLE_DUR * 1.2) - 0.5)) : spring;
    const timing = { duration: run.duration, easing: run.easing };
    glideAt.current = performance.now();
    const along = [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }];
    lensRun.current = [el.animate(along, timing)];
    if (inkEl.current) lensRun.current.push(inkEl.current.animate(along, timing));
    if (inkInner.current) lensRun.current.push(inkInner.current.animate([{ transform: `translateX(${-from}px)` }, { transform: `translateX(${-to}px)` }], timing));
  };
  // The opened tab's icon doesn't pop as the lens arrives: on a phone the lens gliding to it is the whole of the change.
  // The lens goes to the open tab. Its first placement is a jump, so nothing slides in on load; calm motion jumps too.
  useEffect(() => {
    window.clearTimeout(backTimer.current);
    if (!cell || gesture.current?.on) return;
    const to = sign.current * index * cell;
    if (!placed.current || still) {
      placed.current = true;
      lens.set(to);
    } else {
      glideLens(to);
    }
    // glideLens reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, cell, still, lens]);

  // The lens's swell, on its own layer (its glide is on the outer one), started from wherever it is now; the ink swells with it,
  // so what is under the glass is seen magnified, and the glass itself shows over the bar while it is held.
  const swellRun = useRef<Animation[]>([]);
  // The lift under way: when it set off, and each layer's size then (a tap's sink works out where the lift will have got to).
  const lift = useRef<{ at: number; from: string[] }>({ at: 0, from: [] });
  // `after`: a tap's lens sinks back this many milliseconds from now. The lift still to come and the sink after it are one
  // animation per layer, with its own first frame, set off now: the phone runs it by itself, on time and smooth however busy the
  // page is drawing the tapped screen. (A sink stacked on the running lift, starting from wherever that had got to, could only
  // be run by the page, frame by frame, and stuttered and snapped back to the pill while the new screen drew.)
  const swell = (on: boolean, after = 0) => {
    if (still) return;
    if (on) placeLens(lens.get());
    const timing = on ? LENS_SWELL : LENS_SETTLE;
    const layers = [
      [lensSwell.current, SWOLLEN],
      [glassSwell.current, SWOLLEN],
      [inkSwell.current, UNSWELL],
    ] as const;
    // Where each layer is now, read before the running swell is stopped: stopped first, a layer read as its resting size,
    // and letting go snapped the drop straight back to the pill instead of settling into it.
    const scales = layers.map(([el]) => (el ? getComputedStyle(el).scale : "none"));
    const glass = glassEl.current;
    const glassFrom = glass ? getComputedStyle(glass).opacity : "0";
    for (const a of swellRun.current) a.cancel();
    swellRun.current = [];
    const sinkFade = { duration: Math.round(LENS_SETTLE.duration * 0.55), easing: "cubic-bezier(0.3, 0, 0.2, 1)" };
    if (!on && after >= 8) {
      const now = performance.now();
      const total = after + LENS_SETTLE.duration;
      const a = after / total;
      // The lift's own spring (critically damped, as LENS_SWELL is), from now until the sink begins, as a curve of its own.
      const t0 = (now - lift.current.at) / 1000;
      const t1 = t0 + after / 1000;
      const k = liftAt(t1);
      const k0 = liftAt(t0);
      const steps = Math.max(2, Math.round(after / 16));
      const rise = k - k0 < 1e-4 ? "linear" : `linear(${Array.from({ length: steps + 1 }, (_, i) => Number(((liftAt(t0 + ((t1 - t0) * i) / steps) - k0) / (k - k0)).toFixed(4))).join(", ")})`;
      layers.forEach(([el, to], i) => {
        if (!el) return;
        const from = parseScale(lift.current.from[i] ?? "1");
        const end = parseScale(to);
        const peak = from.map((f, j) => f + (end[j] - f) * k);
        const at = scales[i] === "none" ? "1" : scales[i];
        swellRun.current.push(
          el.animate(
            [
              { scale: at, easing: rise },
              { scale: `${peak[0]} ${peak[1]}`, offset: a, easing: LENS_SETTLE.easing },
              { scale: "1" },
            ],
            { duration: total, fill: "forwards" },
          ),
        );
      });
      if (glass) {
        const shown = Math.min(1, Math.max(Number(glassFrom) || 0, (now + after - lift.current.at) / 140));
        swellRun.current.push(
          glass.animate(
            [
              { opacity: glassFrom, easing: "ease-out" },
              { opacity: shown, offset: a, easing: sinkFade.easing },
              { opacity: 0, offset: (after + sinkFade.duration) / total },
              { opacity: 0 },
            ],
            { duration: total, fill: "forwards" },
          ),
        );
      }
      return;
    }
    if (on) lift.current = { at: performance.now(), from: scales.map((v) => (v === "none" ? "1" : v)) };
    layers.forEach(([el, to], i) => {
      if (!el) return;
      const now = scales[i];
      swellRun.current.push(el.animate([{ scale: now === "none" ? "1" : now }, { scale: on ? to : "1" }], { duration: timing.duration, easing: timing.easing, fill: "forwards" }));
    });
    if (glass) {
      const from = glassFrom;
      // Going, the glass clears as the drop shrinks, from the same moment and on the same curve, gone by the time it is the
      // pill's size, so the pill under it is what lands, with no moment where both or neither show.
      swellRun.current.push(glass.animate([{ opacity: from }, { opacity: on ? 1 : 0 }], on ? { duration: 140, easing: "ease-out", fill: "forwards" } : { ...sinkFade, fill: "forwards" }));
    }
  };
  // Pulled along, the glass stretches in the way it is going, more the faster it goes and when pulled past either end, and
  // eases back as it slows. Set straight on the two stretch layers each frame of the drag.
  const jelly = useRef({ v: 0, x: 0, t: 0, over: 0, frame: 0 });
  const stretch = (sx: number) => {
    const sy = 1 - (sx - 1) * 0.42;
    for (const el of [lensJelly.current, inkJelly.current]) {
      if (!el) continue;
      el.style.transition = "none";
      el.style.scale = `${sx} ${sy}`;
    }
    // What is seen through the glass isn't stretched with it.
    const c = inkCounter.current;
    if (c) {
      c.style.transition = "none";
      c.style.scale = `${1 / sx} ${1 / sy}`;
    }
  };
  const jellyLoop = (frameAt: number) => {
    const j = jelly.current;
    // With no new move for a moment, the speed dies away.
    if (frameAt - j.t > 34) j.v *= 0.82;
    // Moving, it stretches the way it goes; resting against an end, it is its own shape.
    stretch(j.over > 0 ? 1 : 1 + Math.min(0.14, Math.abs(j.v) * 0.04));
    j.frame = requestAnimationFrame(jellyLoop);
  };
  const jellyEnd = () => {
    cancelAnimationFrame(jelly.current.frame);
    jelly.current.frame = 0;
    for (const el of [lensJelly.current, inkJelly.current, inkCounter.current]) {
      if (!el) continue;
      el.style.transition = `scale ${LENS_SETTLE.duration}ms ${LENS_SETTLE.easing}`;
      el.style.scale = "1";
    }
  };
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    // A tab about to open has its picture ready by the time it does, if the app hadn't fetched it yet.
    warmTabArt();
    dragged.current = false;
    window.clearTimeout(backTimer.current);
    window.clearTimeout(sinkTimer.current);
    swell(true);
    // The lens goes to the tab under the finger, carrying on from where it is (a second tap mid-glide doesn't stop it).
    const at = tabAt(e.clientX);
    const to = sign.current * at * cell;
    if (still) lens.set(to);
    else glideLens(to);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: to, on: false, tab: at, t: e.timeStamp, touch: e.pointerType !== "mouse" };
    tapped$.current = false;
    // The finger's lift is heard on the window, not the bar: a hold on Settings opens the accounts over the bar, and the lift
    // then lands on that, which left the lens swollen where the finger had been.
    const id = e.pointerId;
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
      settle(id, ev.type === "pointercancel");
    };
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || !cell) return;
    const dx = e.clientX - g.x;
    if (!g.on) {
      // Only a sideways move takes the lens; a tap, or a scroll up the page, is left to the browser.
      if (Math.abs(dx) < BAR_DRAG || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.on = true;
      follow.current.over = g.tab;
      follow.current.href = null;
      // From here the finger moves the lens itself (and a hold on Settings for the accounts is off).
      stopLens();
      press.onPointerCancel();
      e.currentTarget.setPointerCapture(e.pointerId);
      jelly.current = { v: 0, x: e.clientX, t: performance.now(), over: 0, frame: 0 };
      if (!still) jelly.current.frame = requestAnimationFrame(jellyLoop);
    }
    const j = jelly.current;
    const now = performance.now();
    const inst = (e.clientX - j.x) / Math.max(1, now - j.t);
    j.v = j.v * 0.55 + inst * 0.45;
    j.x = e.clientX;
    j.t = now;
    const last = (tabs.length - 1) * cell;
    const lo = sign.current > 0 ? 0 : -last;
    const hi = sign.current > 0 ? last : 0;
    // It goes no further than the end tabs, and stays its whole size there: pulled past one, it simply rests on that tab.
    const v = Math.min(hi, Math.max(lo, g.at + dx));
    j.over = 0;
    lens.set(v);
    // The screen stays as it is while the finger moves the lens along: the tab it is let go over opens then (settle), as an
    // iPhone's tab bar does, rather than each tab passed over opening on the way.
  };

  // The lens back on the open tab, when a press didn't open the one it went to.
  const lensHome = () => {
    const to = sign.current * openAt.current * cell;
    if (Math.abs(lens.get() - to) < 0.5) return;
    if (still) lens.set(to);
    else glideLens(to);
  };
  const settle = (pointerId: number, cancelled: boolean) => {
    const g = gesture.current;
    if (!g || g.id !== pointerId) return;
    gesture.current = null;
    // A tap's lens stays lifted into its drop of glass while it travels, and sinks back into the pill as it arrives, as iOS 26's
    // tab bar does: lifting a moment at least (a quick tap's lift barely shows otherwise), then sinking from the last third of
    // its glide, so the sinking and the landing are one movement. A drag's lens sinks as the finger lets go.
    const tap = !g.on && !cancelled;
    // A tap on another tab: the lens sets off for it now, in this frame, before anything of the screen it opens is touched
    // (below, a frame later). Its glide and sink are then the phone's own drawing to run, already going when the screen's
    // work starts, rather than set off in the same frame as that work and held up by it.
    const tapTo = tap && g.touch ? tabs[g.tab] : undefined;
    const goesSomewhere = !!tapTo && hereRef.current !== tapTo.href && !(tapTo.href === "/settings" && performance.now() - g.t >= 400);
    if (goesSomewhere && !still) glideLens(sign.current * g.tab * cell);
    if (tap && !still) {
      const lifted = performance.now() - g.t;
      const arriving = lensRun.current?.some((a) => a.playState === "running") ? glideAt.current + TAP_SINK_AFTER - performance.now() : 0;
      window.clearTimeout(sinkTimer.current);
      const after = Math.max(TAP_LIFT_MIN - lifted, arriving, 0);
      swell(false, after);
    } else swell(false);
    if (jelly.current.frame || g.on) jellyEnd();
    if (!g.on) {
      // A finger's tap opens its tab here, on the lift, rather than waiting for the browser's click: a finger that rolled a
      // little onto the next tab made a click on neither, and the tap did nothing. A hold on Settings (the accounts) opens
      // nothing; nor does a press the browser took back.
      const tab = tabs[g.tab];
      const held = tab?.href === "/settings" && performance.now() - g.t >= 400;
      if (!cancelled && g.touch && tab && !held) {
        tapped$.current = true;
        window.setTimeout(() => (tapped$.current = false), 600);
        if (hereRef.current === tab.href) backToTop(still);
        else {
          setTapped(tab.href);
          noteBarMove(tab.href);
          // The screen after the frame the lens set off in (above) has been drawn: that frame is the lens's alone, and from it
          // on the phone runs the lens by itself while the screen draws.
          if (still) openTab(tab.href);
          else requestAnimationFrame(() => window.setTimeout(() => openTab(tab.href), 0));
        }
        return;
      }
      // Anything else leaves the open tab where it was, and the lens goes back to it.
      if (cancelled) lensHome();
      else backTimer.current = window.setTimeout(lensHome, 450);
      return;
    }
    dragged.current = true;
    // The tab open now: the one the drag last opened as it went (above), or the one it started on.
    window.clearTimeout(follow.current.timer);
    const openHref = follow.current.href ?? hereRef.current;
    follow.current.over = -1;
    follow.current.href = null;
    const open = Math.max(0, tabs.findIndex((tab) => tab.href === openHref));
    // Where it lands: the tab it is over, or, flicked, the next one the way it was going (as a page flicked on an iPhone goes
    // on to the next rather than back), and it carries the finger's speed into the landing.
    const speed = cancelled ? 0 : jelly.current.v * 1000;
    const projected = lens.get() + (Math.abs(speed) > 450 ? speed * 0.12 : 0);
    const at = cancelled ? open : Math.min(tabs.length - 1, Math.max(0, Math.round((sign.current * projected) / cell)));
    const to = sign.current * at * cell;
    if (still) lens.set(to);
    else glideLens(to, LENS_SETTLE, speed);
    if (!cancelled && tabs[at].href !== openHref) {
      setTapped(tabs[at].href);
      noteBarMove(tabs[at].href);
      openTab(tabs[at].href);
    }
  };

  // A drag ends in a click on whatever is under the finger; that click is not a tap on a tab, so it is dropped.
  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!dragged.current && !tapped$.current) return;
    dragged.current = false;
    tapped$.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <motion.nav
      data-tab-bar
      aria-label={t("chats.nav.label")}
      // It slides in and out whole, never faded: a glass bar part-way faded is see-through (it was, for a moment, coming back
      // from a settings page such as Accounts). Pushed off by a screen, it goes with the screen beneath, under the new one
      // (PUSHED stands above it); it used to drop down over the chat coming in.
      custom={move}
      variants={BAR_MOVES}
      initial="out"
      animate="in"
      exit="out"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] md:hidden"
    >
      <div
        ref={bar}
        className="glass-strong relative grid w-full max-w-[400px] touch-none select-none rounded-[28px] p-1.5 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onClickCapture={onClickCapture}
      >
        {/* Moved by hand from the lens value (below), not by the motion engine: the engine loads after the first screen, and
            a lens placed before it arrived stayed under the first tab on a cold start. The lift is a plain CSS scale. */}
        <span
          ref={lensEl}
          aria-hidden
          data-tab-lens
          className="pointer-events-none absolute start-1.5 top-1.5 bottom-1.5"
          style={{
            transform: `translateX(${lens.get()}px)`,
            width: cell,
            opacity: cell ? 1 : 0,
          }}
        >
          <span ref={lensSwell} className="absolute inset-0">
            <span ref={lensJelly} className="absolute inset-0 rounded-full bg-foreground/[0.09] shadow-[inset_0_1px_0_var(--lens-pill-rim)]" />
          </span>
        </span>
        {tabs.map((tab) => {
          // Drawn plain: the open look (dark, filled) is the lens's ink, seen only where the lens is (below), so a lens between
          // two tabs darkens just the part of each it covers.
          const badge = tab.href === "/chats" ? unread : tab.href === "/people" ? requests : 0;
          const settings = tab.href === "/settings";
          return (
            <Link scroll={false}
              key={tab.href}
              href={tab.href}
              // Every tab is fetched ahead and kept (next.config.ts, staleTimes), so a tap shows it at once.
              prefetch
              aria-current={isActive(pathname, tab.href) ? "page" : undefined}
              aria-label={badge > 0 ? badgeName(t, tab.href, t(tab.label), badge) : undefined}
              draggable={false}
              {...(settings ? press : {})}
              onClick={(e) => {
                // Tapping the tab you're already on takes its list back to the top, as a phone's tab bar does.
                if (hereRef.current !== tab.href) {
                  if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey) {
                    setTapped(tab.href);
                    noteBarMove(tab.href);
                    revealTab(tab.href);
                  }
                  return;
                }
                e.preventDefault();
                backToTop(still);
              }}
              className="relative flex h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px] text-muted-foreground transition-colors duration-fast [-webkit-touch-callout:none]"
            >
              <span className="relative grid place-items-center">
                {settings && several ? <AccountGlyph me={me} active={false} /> : <TabIcon tab={tab} active={false} />}
                <PopBadge show={badge > 0} value={badge} quiet className="absolute! -top-1.5 -end-2.5 grid min-w-[17px] place-items-center rounded-full bg-(--badge) px-1 text-[10px] leading-[17px] font-bold text-(--badge-text) tabular-nums ring-2 ring-background">
                  {badge > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(badge)}
                </PopBadge>
              </span>
              <FitText className="relative text-[11px] leading-[1.25] font-medium">{t(tab.label)}</FitText>
            </Link>
          );
        })}
        <span
          ref={inkEl}
          aria-hidden
          data-tab-ink
          className="pointer-events-none absolute start-1.5 top-1.5 bottom-1.5 z-[1]"
          style={{ transform: `translateX(${lens.get()}px)`, width: cell, opacity: cell ? 1 : 0 }}
        >
          {/* The glass, seen only while the lens is held: it swells and stretches with the lens and covers the bar's own tabs
              under it, so what shows through it is the copy below, magnified evenly (never stretched) as through a lens. */}
          <span ref={glassSwell} className="absolute inset-0">
          <span ref={inkJelly} className="absolute inset-0">
          <span ref={glassEl} className="absolute inset-0 rounded-full opacity-0 [background:var(--lens-glass)] shadow-[var(--lens-shadow)]" />
          <span className="absolute inset-0 overflow-hidden rounded-full">
          {/* The copy inside is scaled back by as much as the glass grows and stretches, less the magnification: it fills the whole
              drop and is seen evenly larger. */}
          <span ref={inkSwell} className="absolute inset-0">
          <span ref={inkCounter} className="absolute inset-0">
          <span ref={inkInner} className="absolute inset-y-0 start-0 grid" style={{ transform: `translateX(${-lens.get()}px)`, width: cell * tabs.length, gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            {tabs.map((tab, i) => {
              const badge = tab.href === "/chats" ? unread : tab.href === "/people" ? requests : 0;
              const settings = tab.href === "/settings";
              return (
                <span key={tab.href} className="relative flex h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 text-foreground">
                  <span data-tab-icon={i} className="relative grid place-items-center">
                    {settings && several ? <AccountGlyph me={me} active copy /> : <TabIcon tab={tab} active />}
                    {badge > 0 && (
                      <span className="absolute -top-1.5 -end-2.5 grid min-w-[17px] place-items-center rounded-full bg-(--badge) px-1 text-[10px] leading-[17px] font-bold text-(--badge-text) tabular-nums ring-2 ring-background">
                        {badge > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(badge)}
                      </span>
                    )}
                  </span>
                  <FitText className="relative text-[11px] leading-[1.25] font-medium">{t(tab.label)}</FitText>
                </span>
              );
            })}
          </span>
          </span>
          </span>
          </span>
          </span>
          </span>
        </span>
      </div>
    </motion.nav>
  );
});

// The scrolled list on screen (a page body or the chat list: both carry the header edge, edge-top) back to its top.
function backToTop(still: boolean) {
  const list = [...document.querySelectorAll<HTMLElement>(".edge-top")].find((el) => el.scrollTop > 0 && el.getClientRects().length > 0);
  list?.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
}

// The Chats badge counts unread messages, leaving out muted, archived and locked chats, message requests and groups still on
// their safety card (lib/requests.ts): those show a quiet count on their own row instead.
export function unreadBadge(chats: Pick<Chat, "unread" | "archived" | "locked" | "mutedUntil" | "screen">[]) {
  return chats.reduce((n, c) => n + (c.archived || c.locked || isQuiet(c) ? 0 : c.unread), 0);
}


// Whether the window matches a media query, live. False on the server.
export function useWide(query: string) {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => matchesAtWidth(query, width),
  );
}

// A screen's scrolling body under its header. A hairline shows under the header once it scrolls (edge-top, globals.css);
// a page whose header scrolls with it has no edge.
// A step-in page's header floats over the page on a phone, as an iPhone's does since iOS 26: there is no bar, what scrolls up
// under it fades out towards the top of the screen, and once the page has scrolled the back arrow and the title each take
// a glass capsule of their own, so they still read over the rows passing beneath (globals.css, data-float). Back at the top
// they settle back into the page. A page with a sticky heading of its own keeps its header in a bar above it.
// Room at the foot: on a phone, a page under the tab bar scrolls its last row clear of the bar; a page with no tab bar (a
// settings section) only clears the screen's edge, rather than leaving a screen of empty space below its last row.
// `drop`: a tab's page, named: the first time it opens in a visit, what is under its title and search comes down into place
// from just above (as WhatsApp's lists do), the title and search standing still; opened again later, it is simply there.
export function ScrollPage({ children, className, edge = true, drop }: { children: ReactNode; className?: string; edge?: boolean; drop?: string }) {
  const firstShow = useFirstDrop(drop ? `page-${drop}` : "");
  const ref = useRef<HTMLDivElement>(null);
  // The page this box was opened for.
  const page = useRef(usePathname()).current;
  // Come back to (from a page it opened: the Plus page's App colour, a settings row's own page), the page is where it was left,
  // not at its top: put back over the first frames, as what is under it fills in, until the finger takes over. The place is
  // noted as the page is left, from its last scroll, so nothing the next page does to the box is taken for it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let top = el.scrollTop;
    let tries = 0;
    // Looked at in the next frame, before it is drawn: the router draws a page come back to before the step back is known.
    let raf = requestAnimationFrame(function put() {
      const want = cameBack() ? scrollKept.get(page) : 0;
      if (!want) return;
      el.scrollTop = top = want;
      if (Math.abs(el.scrollTop - want) > 2 && tries++ < 45) raf = requestAnimationFrame(put);
    });
    const stop = () => cancelAnimationFrame(raf);
    const note = () => (top = el.scrollTop);
    el.addEventListener("scroll", note, { passive: true });
    el.addEventListener("touchstart", stop, { passive: true });
    el.addEventListener("wheel", stop, { passive: true });
    return () => {
      stop();
      scrollKept.set(page, top);
      el.removeEventListener("scroll", note);
      el.removeEventListener("touchstart", stop);
      el.removeEventListener("wheel", stop);
    };
  }, [page]);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    // The header over the page, past anything not drawn at this size (a computer's own title row, on a phone: Communities).
    const drawn = (n: Element) => getComputedStyle(n).display !== "none";
    let head = el?.previousElementSibling ?? null;
    while (head && !head.classList.contains("sub-header") && !drawn(head)) head = head.previousElementSibling;
    let first = box?.firstElementChild ?? null;
    while (first && first !== head && !drawn(first)) first = first.nextElementSibling;
    if (!el || !box || !(head instanceof HTMLElement) || !head.classList.contains("sub-header") || first !== head || el.querySelector(".sticky")) return;
    box.setAttribute("data-float", "");
    const size = () => box.style.setProperty("--float-h", `${head.offsetHeight}px`);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(head);
    // The page's name big beside the back arrow at the top, morphing to the small one in the middle once scrolled
    // (useTitleMorph); the back arrow and the small name each take their glass at the same moment.
    const stop = titleMorph(head, el, (on) => box.toggleAttribute("data-scrolled", on));
    return () => {
      ro.disconnect();
      stop();
      // Hidden with its screen, the page keeps its floating header as it was (ui.tsx afterGone).
      afterGone(el, () => {
        box.removeAttribute("data-float");
        box.removeAttribute("data-scrolled");
        box.style.removeProperty("--float-h");
      });
    };
  }, []);
  return (
    <div ref={ref} data-scroll-page data-own-foot={/\bpb-/.test(className ?? "") || undefined} className={cn(edge && "edge-top", "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-28 md:pb-12", !!drop && firstShow && "list-drop", className)}>
      {children}
    </div>
  );
}

const scrollKept = new Map<string, number>();

// A step-in screen's header on a phone, as one row: at the top of its list, the name big and plain right beside the back
// arrow; scrolled down, the big name travels to the middle of the row as it shrinks into the small one (morphTitle), and back
// at the top it travels back. The row keeps its height, so nothing under it moves. The big name is a copy of the header's own
// title, hidden from screen readers so it is never read twice. On a computer the header is left as it is.
// `head` is the sub-header, `list` what scrolls under it; returns the way to stop.
export function titleMorph(head: HTMLElement, list: HTMLElement, onChange?: (on: boolean) => void) {
  const title = head.querySelector("h1");
  if (!title) return () => {};
  const phone = matchMedia("(width < 48rem)");
  let big: HTMLSpanElement | null = null;
  // A line under the title (the archive's "On this device only", the chat starred messages come from): at the top of the
  // list it sits under the big name, a copy as the big name is; scrolled, the header's own goes back under the small one.
  const block = Array.from(head.children).find((c) => c.contains(title));
  const line = block && block !== title ? Array.from(block.querySelectorAll<HTMLElement>("p")).find((p) => !title.contains(p)) ?? null : null;
  // A header shown again after its screen was hidden still has its big name, as it was left: taken up as it is.
  big = head.querySelector<HTMLSpanElement>(":scope > .big-title");
  let sub: HTMLSpanElement | null = head.querySelector<HTMLSpanElement>(":scope > .big-sub");
  const kept = !!big;
  let was = !!big && title.hasAttribute("data-morph-on");
  const read = () => {
    if (big) big.textContent = title.textContent?.trim() ?? "";
    if (sub && line) sub.replaceChildren(...Array.from(line.childNodes, (n) => n.cloneNode(true)));
  };
  const mo = new MutationObserver(read);
  mo.observe(title, { subtree: true, childList: true, characterData: true });
  if (line) mo.observe(line, { subtree: true, childList: true, characterData: true });
  // The big name runs on to whatever sits at the row's end (a button or two), measured, so a page with nothing there gives
  // it the whole row rather than cutting it short ("Starred me…").
  const fit = () => {
    if (!big) return;
    const box = head.getBoundingClientRect();
    const rtl = getComputedStyle(head).direction === "rtl";
    let end = 16;
    for (const el of head.querySelectorAll<HTMLElement>("button, a, [role=button], [data-head-end]")) {
      if (title.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === "hidden") continue;
      // Only what sits past the middle, at the row's end: the back arrow is at its start.
      const fromEnd = rtl ? r.right - box.left : box.right - r.left;
      if (fromEnd < box.width / 2) end = Math.max(end, fromEnd + 10);
    }
    big.style.insetInlineEnd = `${Math.round(end)}px`;
    if (sub) sub.style.insetInlineEnd = big.style.insetInlineEnd;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(head);
  const set = () => {
    if (phone.matches && !big) {
      big = document.createElement("span");
      big.className = "big-title";
      big.setAttribute("aria-hidden", "true");
      big.setAttribute("data-morph", "big");
      head.appendChild(big);
      if (line) {
        sub = document.createElement("span");
        sub.className = "big-sub";
        sub.setAttribute("aria-hidden", "true");
        sub.setAttribute("data-morph", "big");
        head.appendChild(sub);
        line.setAttribute("data-morph", "small");
        head.setAttribute("data-big-sub", "");
      }
      read();
      fit();
      title.setAttribute("data-morph", "small");
      head.setAttribute("data-big-title", "");
      was = false;
      look(false);
    } else if (!phone.matches && big) {
      big.remove();
      big = null;
      dropSub();
      title.removeAttribute("data-morph");
      title.removeAttribute("data-morph-on");
      head.removeAttribute("data-big-title");
      if (was) onChange?.(false);
      was = false;
    }
  };
  const dropSub = () => {
    sub?.remove();
    sub = null;
    line?.removeAttribute("data-morph");
    line?.removeAttribute("data-morph-on");
    head.removeAttribute("data-big-sub");
  };
  const look = (animate = true) => {
    if (!big) return;
    const now = was ? list.scrollTop > 8 : list.scrollTop > 24;
    if (now === was && animate) return;
    was = now;
    morphTitle(big, title, now, animate);
    // The line simply changes places with the name, fading (globals.css, .big-sub).
    sub?.toggleAttribute("data-morph-off", now);
    line?.toggleAttribute("data-morph-on", now);
    onChange?.(now);
  };
  const onScroll = () => look();
  set();
  if (kept && big) {
    read();
    fit();
  }
  list.addEventListener("scroll", onScroll, { passive: true });
  phone.addEventListener("change", set);
  return () => {
    mo.disconnect();
    ro.disconnect();
    list.removeEventListener("scroll", onScroll);
    phone.removeEventListener("change", set);
    afterGone(head, () => {
      big?.remove();
      dropSub();
      title.removeAttribute("data-morph");
      title.removeAttribute("data-morph-on");
      head.removeAttribute("data-big-title");
    });
  };
}

// What a page's title in a floating header does when tapped: takes the page back to its top, as tapping an iPhone's bar does.
export function scrollPageTop(from: Element) {
  const page = from.closest(".sub-header")?.parentElement?.querySelector(":scope > [data-scroll-page]");
  const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  page?.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}


export function Column({ children, screen }: { children: ReactNode; screen?: string }) {
  return (
    <div data-screen={screen} className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col">
      {children}
    </div>
  );
}

// A page that lays itself out across a computer's window (grids of cards rather than one phone-wide column): a phone's column
// below `split`, and up to a wide desk above it, in the middle of the window, so a page that is one column (Connect, with
// nothing in it yet) doesn't hug the window's start edge and leave the rest of it empty.
export function Wide({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col split:max-w-[992px]">{children}</div>;
}

// Where a page sits, on a computer: the place it was opened from, as a link, before its own title ("Updates › Archive"). A phone
// has the back arrow instead (the caller hides it from `split` up), so this shows only from `split` up.
export function Crumb({ href, label }: { href: string; label: string }) {
  return (
    <span className="hidden min-w-0 shrink items-center gap-1.5 split:flex">
      <Link scroll={false} href={href} className="focus-light min-w-0 truncate rounded-lg px-1 text-[26px] leading-[1.2] font-bold tracking-[-0.02em] text-muted-foreground transition-colors hover:text-foreground">
        {label}
      </Link>
      <ChevronRight size={22} strokeWidth={2.2} aria-hidden className="shrink-0 text-muted-foreground/60 rtl:-scale-x-100" />
    </span>
  );
}

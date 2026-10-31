"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppRouter, useInPlaceLinks } from "./app-nav";
import { AnimatePresence, MotionConfig, useMotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Bug, MessageCircle, Phone, Search, SearchX, Settings, UserRound } from "lucide-react";
import { ChannelsGlyph, ChannelsGlyphSolid, NAV_ICON, UpdatesGlyph, UpdatesGlyphSolid, type Glyph } from "./nav-glyphs";
import { cn } from "@/lib/cn";
import { useApp, type Link as LinkState, useCallView, useGroupView, useLink, useOutbox, useRequests, useCalmMotion } from "./provider";
import { applyUpdate, updateCostsNothing, useUpdateReady } from "@/lib/sw-client";
import { CallMini, GroupCallMini } from "./call-gates";
import dynamic from "next/dynamic";
import { usePhase } from "./bump-store";
import { useLatch } from "./lazy";
import { Avatar, Button, DUR, EASE_CSS, Empty, fade, fadeFast, Kbd, Loading, Spinner, Ticks, Toasts, spring, useIsDesktop, useIsSplit, useLayer, useModKey, usePrefersReducedMotion, useReduceMotion } from "./ui";
import { FeedbackSheet } from "./chat-controls";
import { Tooltip } from "./tooltip";
import { isQuiet, isRequest } from "@/lib/requests";
import { isVideoNote } from "@/lib/message-meta";
import { lensSpring, liftSpring, popSpring } from "./motion";
import { springTo } from "./motion-lazy";
import { setListHidden } from "./list-layout";
import type { Chat, State } from "@/lib/types";
import { Highlight, ResultsHeading, messageText, searchMessages, snippet } from "./search-results";
import type { Key, Translate } from "@/lib/i18n";
import { SECTION_TITLES } from "./settings-sections";
import { useI18n } from "./i18n";
import { matchesAtWidth } from "@/lib/viewport";
import { useServerHint } from "./viewport";
import { useSelectBarUp } from "./chat-select";

// Bump to share's sheet loads the first time a bump starts.
const BumpSheet = dynamic(() => import("./bump").then((m) => m.BumpSheet), { ssr: false });
function Bump() {
  return useLatch(usePhase().kind !== "off") ? <BumpSheet /> : null;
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
  { href: "/people", label: "chats.nav.people", icon: UserRound },
  { href: "/channels", label: "channels.navLabel", icon: ChannelsGlyph, solid: ChannelsGlyphSolid },
  { href: "/calls", label: "chats.nav.calls", icon: Phone },
  { href: "/settings", label: "chats.nav.settings", icon: Settings, solid: SolidGear },
];

// Statuses have a tab only while the setting that shows them is on; without it the rail and the phone bar are the other five.
function railTabs(showUpdates: boolean) {
  return ROOT_TABS.filter((tab) => tab.href !== "/updates" || showUpdates);
}

// A closed tab shows its outline. The open one shows the same glyph filled in, in the ink colour, with nothing behind it.
function TabIcon({ tab, active, size = NAV_ICON }: { tab: RootTab; active: boolean; size?: number }) {
  if (!active) return <tab.icon size={size} strokeWidth={1.7} />;
  if (tab.solid) return <tab.solid size={size} />;
  return <tab.icon size={size} strokeWidth={2} fill="currentColor" />;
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
  // While a chat list's select bar is up on a phone, the tab bar steps aside for it (chat-select.tsx).
  const selectUp = useSelectBarUp();
  const pathname = usePathname();
  const router = useAppRouter();
  const { state, confirmed, setListView } = useApp();
  const desktop = useIsDesktop();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  // A new account goes through the first-run setup before anything else. Calls still get through. Drawn from this device's
  // copy, the app waits for the server's word first: the copy may predate the setup being finished or skipped.
  const fullScreen = pathname.startsWith("/call/") || pathname.startsWith("/group-call/") || pathname.startsWith("/call-room/") || pathname === "/setup";
  const needsSetup = state.onboarding === "pending" && confirmed && !fullScreen;
  const mainRef = useRef<HTMLElement>(null);
  usePageTransition(pathname, mainRef);
  // Links inside the chats area move in place; without a network, a tab opens from this device (app-nav.ts).
  useInPlaceLinks();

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
      <div className="app-canvas grid h-dvh w-full place-items-center">
        <Loading />
      </div>
    );
  }

  if (fullScreen) {
    return (
      <MotionConfig reducedMotion={reducedMotion}>
        <DocumentTitle pathname={pathname} />
        <div className="app-canvas flex h-dvh w-full flex-col overflow-hidden">
          {children}
          <Toasts />
        </div>
      </MotionConfig>
    );
  }

  const showTabs = ROOT_PATHS.has(pathname);

  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <DocumentTitle pathname={pathname} />
      <div className="app-canvas flex h-dvh w-full flex-col overflow-hidden">
        <ConnectionBar />
        <UpdateBar />
        <div className="flex min-h-0 w-full flex-1 overflow-hidden">
          <Rail pathname={pathname} onSearch={openPalette} />
          <main ref={mainRef} className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <CallMini />
            <GroupCallMini />
            {children}
          </main>
        </div>
        <AnimatePresence>{showTabs && !selectUp && <TabBar key="tabs" pathname={pathname} />}</AnimatePresence>
        <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        <Toasts />
        <Bump />
        <CallAnnouncer pathname={pathname} />
      </div>
    </MotionConfig>
  );
}

export type ScreenMove = "forward" | "back" | "fade" | "swap" | "tab-forward" | "tab-back";

// One screen taking over from another, on the app's curve (motion.ts). Forward slides the new screen in from the
// end of the line while it fades up; back brings the earlier one in from the start, a shorter way; a tab change
// rises a few pixels as it fades; swapping one chat for another beside the list is a quick fade. Under reduced
// motion nothing moves: the screen only fades in. Started before paint, so the first frame drawn is the start.
export function screenEnter(el: HTMLElement | null, move: ScreenMove, rtl: boolean, reduce: boolean) {
  if (!el) return;
  const s = rtl ? -1 : 1;
  if (reduce) {
    el.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: DUR.base * 1000, easing: EASE_CSS });
    return;
  }
  const frames: Keyframe[] =
    move === "forward"
      ? [{ transform: `translate3d(${s * 72}px,0,0)`, opacity: 0.15 }, { transform: "none", opacity: 1 }]
      : move === "back"
        ? [{ transform: `translate3d(${s * -44}px,0,0)`, opacity: 0.3 }, { transform: "none", opacity: 1 }]
        : move === "swap"
          ? [{ opacity: 0.4 }, { opacity: 1 }]
          : move === "tab-forward"
            ? [{ transform: `translate3d(${s * 56}px,0,0)`, opacity: 0.3 }, { transform: "none", opacity: 1 }]
            : move === "tab-back"
              ? [{ transform: `translate3d(${s * -56}px,0,0)`, opacity: 0.3 }, { transform: "none", opacity: 1 }]
              : [{ transform: "translate3d(0,8px,0)", opacity: 0.2 }, { transform: "none", opacity: 1 }];
  const ms = move === "forward" ? 380 : move === "back" ? 340 : move === "swap" ? DUR.base * 1000 : move.startsWith("tab") ? 320 : 260;
  el.animate(frames, { duration: ms, easing: EASE_CSS });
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
    const at = stack.lastIndexOf(pathname);
    if (at >= 0) stack.length = at + 1;
    else stack.push(pathname);
    if (stack.length > 40) stack.splice(0, stack.length - 40);
    if (prev === undefined) return;
    const area = (p: string) => p.split("/")[1] ?? "";
    const depth = (p: string) => p.split("/").filter(Boolean).length;
    const tabs = ROOT_PATHS.has(prev) && ROOT_PATHS.has(pathname);
    if (split) {
      // The list stays beside the chat (and the settings list beside a section), so only a change of area fades.
      if (area(prev) !== area(pathname)) screenEnter(mainRef.current, "fade", dir === "rtl", reduce);
      return;
    }
    // Tabs slide towards the one opened, as they sit in the bar: a later tab comes in from the end of the line.
    const order = (p: string) => ROOT_TABS.findIndex((tab) => tab.href === p);
    const direction: ScreenMove = tabs ? (order(pathname) > order(prev) ? "tab-forward" : "tab-back") : at >= 0 || depth(pathname) < depth(prev) ? "back" : "forward";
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
  useLayoutEffect(() => {
    if (!trio) return;
    const el = ref.current;
    if (!el) return;
    const s = dir === "rtl" ? -1 : 1;
    if (reduce) {
      el.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: DUR.base * 1000, easing: EASE_CSS });
      return;
    }
    el.animate([{ transform: `translate3d(${s * 40}px,0,0)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, easing: EASE_CSS });
    // Only when it first opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className={cn("flex min-h-0 flex-col", className)}>
      {children}
    </div>
  );
}

// The slim bar across the top while Parley can't reach the server, as in WhatsApp: "Connecting…", or
// "Waiting for network" when the device itself is offline. It shows after a moment (a blip doesn't flash it)
// and goes as soon as the connection is back. Messages sent meanwhile wait with their clock and go by themselves.
function ConnectionBar() {
  const link = useLink();
  const { t } = useI18n();
  const [shown, setShown] = useState<LinkState | null>(null);
  // For a moment after the bar goes, screen readers hear that the connection is back.
  const [back, setBack] = useState(false);
  const wasShown = useRef(false);
  useEffect(() => {
    wasShown.current = wasShown.current || shown !== null;
  }, [shown]);
  useEffect(() => {
    if (link === "online") {
      const id = window.setTimeout(() => {
        setShown(null);
        if (wasShown.current) {
          wasShown.current = false;
          setBack(true);
        }
      }, 0);
      const off = window.setTimeout(() => setBack(false), 4000);
      return () => {
        window.clearTimeout(id);
        window.clearTimeout(off);
      };
    }
    // Offline is certain at once; a dropped stream gets a second to come back before it's mentioned.
    const id = window.setTimeout(() => setShown(link), link === "offline" ? 150 : 1200);
    return () => window.clearTimeout(id);
  }, [link]);
  return (
    <div role="status" aria-live="polite" className="shrink-0">
      {back && !shown && <span className="sr-only">{t("chats.connection.back")}</span>}
      <AnimatePresence initial={false}>
        {shown && (
          <motion.div
            key="connection"
            data-connection={shown}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-center gap-2 border-b border-(--glass-line) bg-[color-mix(in_oklab,var(--card)_92%,transparent)] px-4 pt-[calc(env(safe-area-inset-top)+6px)] pb-1.5 text-[12.5px] font-medium text-muted-foreground backdrop-blur-xl md:pt-1.5">
              <Spinner size={13} className="shrink-0" />
              <span>{shown === "offline" ? t("chats.connection.waiting") : t("chats.connection.connecting")}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// A new build of Parley is kept on the device and ready (lib/sw-client.ts). It takes over by itself the next time Parley
// opens; this bar offers it now. Right after Parley opens, with nothing on its way out and no call, the restart costs
// nothing, so it happens at once instead, before the person has started on anything.
function UpdateBar() {
  const ready = useUpdateReady();
  const { state } = useApp();
  const outbox = useOutbox();
  const call = useCallView();
  const group = useGroupView();
  const { t } = useI18n();
  const [later, setLater] = useState(false);
  const busy = Object.keys(outbox).length > 0 || call.phase !== "idle" || group.phase !== "idle";
  useEffect(() => {
    if (!ready || busy || !updateCostsNothing()) return;
    if (Object.values(state.messages).some((list) => list.some((m) => m.ticks === "sending"))) return;
    applyUpdate();
  }, [ready, busy, state.messages]);
  return (
    <AnimatePresence initial={false}>
      {ready && !later && (
        <motion.div key="update" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="shrink-0 overflow-hidden">
          <div role="status" className="flex items-center justify-center gap-3 border-b border-(--glass-line) bg-[color-mix(in_oklab,var(--card)_92%,transparent)] px-4 pt-[calc(env(safe-area-inset-top)+5px)] pb-1 text-[12.5px] font-medium text-muted-foreground backdrop-blur-xl md:pt-1">
            <span className="min-w-0 truncate">{t("chats.update.ready")}</span>
            <button type="button" onClick={applyUpdate} className="focus-inset shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-semibold text-foreground transition-colors hover:bg-foreground/[0.07] active:scale-[0.97]">
              {t("chats.update.restart")}
            </button>
            <button type="button" onClick={() => setLater(true)} className="focus-inset shrink-0 rounded-full px-2.5 py-1 text-[12.5px] transition-colors hover:bg-foreground/[0.07] active:scale-[0.97]">
              {t("chats.update.later")}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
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
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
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
      return t("chats.nav.updates");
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
// computer never shows the same item in both places. Keep it in step with the rail below.
export const SIDEBAR_ITEMS: readonly string[] = ["profile", "chats", "people", "calls", "settings", "feedback", "search"];

// The rail beside every screen on a computer. At the top, you (your photo and first name, to your profile) and the
// tabs; at the foot, Report a bug and search. Every item is the same size, an icon
// over its name, so the column reads as one. It scrolls on a window too short for all of it, so nothing is cut off.
const RAIL_ITEM =
  "group relative flex h-[54px] w-[64px] shrink-0 flex-col items-center justify-center gap-[5px] rounded-[18px] text-muted-foreground transition-[color,background-color,transform] duration-base hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.95]";
const RAIL_LABEL = "relative max-w-full truncate px-1 text-[10.5px] leading-[1.15] font-medium";

// The rail and the phone bar read the little they show from the app's state here, and draw only when that changes: a
// message in a chat that doesn't move the badge leaves them be.
function Rail({ pathname, onSearch }: { pathname: string; onSearch: () => void }) {
  const { state } = useApp();
  return <RailView pathname={pathname} onSearch={onSearch} me={state.me} unread={unreadBadge(state.chats)} showUpdates={state.settings.showUpdates} />;
}

const RailView = memo(function RailView({
  pathname,
  onSearch,
  me,
  unread,
  showUpdates,
}: {
  pathname: string;
  onSearch: () => void;
  me: State["me"];
  unread: number;
  showUpdates: boolean;
}) {
  const requests = useRequests();
  const { t, format } = useI18n();
  const [feedback, setFeedback] = useState(false);
  const meActive = isActive(pathname, "/settings/account");
  const tabs = railTabs(showUpdates);

  return (
    <nav aria-label={t("chats.nav.label")} className="no-scrollbar hidden w-[76px] shrink-0 flex-col items-center gap-1 overflow-y-auto overscroll-contain border-e border-foreground/[0.08] bg-sidebar/80 py-3 backdrop-blur-xl md:flex">
      <Tooltip text={me.name} side="end">
      <Link href="/settings/account" data-rail-profile aria-label={t("chats.nav.profile")} aria-current={meActive ? "page" : undefined} className={RAIL_ITEM}>
        <span className={cn("relative rounded-full transition-[box-shadow] duration-base", meActive && "shadow-[0_0_0_2px_var(--sidebar),0_0_0_3.5px_var(--foreground)]")}>
          <Avatar name={me.name} hue={me.hue} photo={me.photo} size={28} />
        </span>
        <span className={cn(RAIL_LABEL, meActive && "text-foreground")} dir="auto">
          {me.name.split(" ")[0]}
        </span>
      </Link>
      </Tooltip>
      <span aria-hidden className="my-1 h-px w-8 shrink-0 bg-foreground/10" />
      {tabs.map((tab) => {
        const active = isActive(pathname, tab.href);
        const badge = tab.href === "/chats" ? unread : tab.href === "/people" ? requests : 0;
        const label = t(tab.label);
        return (
          <Tooltip key={tab.href} text={label} side="end">
          <Link href={tab.href} aria-label={badge > 0 ? badgeName(t, tab.href, label, badge) : label} aria-current={active ? "page" : undefined} className={RAIL_ITEM}>
            {active && <motion.span layoutId="rail-pill" aria-hidden className="absolute inset-0 rounded-[18px] bg-foreground/[0.08]" transition={lensSpring} />}
            <motion.span key={active ? "on" : "off"} initial={active ? { scale: 0.72 } : false} animate={{ scale: 1 }} transition={popSpring} className={cn("relative grid place-items-center", active && "text-foreground")}>
              <TabIcon tab={tab} active={active} />
              {badge > 0 && (
                <span aria-hidden className="absolute -top-1.5 -end-2.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-(--badge) px-1 text-[10px] leading-none font-bold text-(--badge-text) tabular-nums ring-2 ring-sidebar">
                  {badge > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(badge)}
                </span>
              )}
            </motion.span>
            <span className={cn(RAIL_LABEL, active && "text-foreground")}>{label}</span>
          </Link>
          </Tooltip>
        );
      })}
      <div className="mt-auto flex shrink-0 flex-col items-center gap-1 pt-3">
        <Tooltip text={t("chats.feedback.title")} side="end">
          <button type="button" onClick={() => setFeedback(true)} aria-label={t("chats.feedback.title")} className={RAIL_ITEM}>
            <Bug size={NAV_ICON} strokeWidth={1.7} aria-hidden />
            <span className={RAIL_LABEL} aria-hidden>{t("chats.nav.feedback")}</span>
          </button>
        </Tooltip>
        <Tooltip text={t("chats.nav.search")} side="end">
          <button type="button" onClick={onSearch} aria-label={t("chats.nav.search")} className={RAIL_ITEM}>
            <Search size={NAV_ICON} strokeWidth={1.7} aria-hidden />
            <span className={RAIL_LABEL} aria-hidden>{t("common.search")}</span>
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
const BAR_DRAG = 8; // how far a finger moves sideways before it is a drag rather than a tap

function TabBar({ pathname }: { pathname: string }) {
  const { state } = useApp();
  return <TabBarView pathname={pathname} unread={unreadBadge(state.chats)} showUpdates={state.settings.showUpdates} />;
}

const TabBarView = memo(function TabBarView({ pathname, unread, showUpdates }: { pathname: string; unread: number; showUpdates: boolean }) {
  const requests = useRequests();
  const { t, format } = useI18n();
  const router = useAppRouter();
  // Channels live in the Chats list on a phone (beside Communities), so the phone bar keeps five tabs.
  const tabs = railTabs(showUpdates).filter((tab) => tab.href !== "/channels");
  const reduce = useReduceMotion();
  const calm = useCalmMotion();
  const still = reduce || calm;
  const index = Math.max(0, tabs.findIndex((tab) => isActive(pathname, tab.href)));

  const bar = useRef<HTMLDivElement>(null);
  // The lens is kept in pixels from the bar's start. `cell` is one tab's width; `sign` is -1 when the page runs right to left.
  const [cell, setCell] = useState(0);
  const sign = useRef(1);
  const lens = useMotionValue(0);
  const placed = useRef(false);
  const [lifted, setLifted] = useState(false);
  const gesture = useRef<{ id: number; x: number; y: number; at: number; on: boolean } | null>(null);
  const dragged = useRef(false);

  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const measure = () => {
      sign.current = getComputedStyle(el).direction === "rtl" ? -1 : 1;
      setCell((el.clientWidth - 2 * BAR_PAD) / tabs.length);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tabs.length]);

  // The lens goes to the open tab. Its first placement is a jump, so nothing slides in on load; calm motion jumps too.
  useEffect(() => {
    if (!cell || gesture.current?.on) return;
    const to = sign.current * index * cell;
    if (!placed.current || still) {
      placed.current = true;
      lens.set(to);
    } else {
      springTo(lens, to, lensSpring);
    }
  }, [index, cell, still, lens]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    dragged.current = false;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: lens.get(), on: false };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || !cell) return;
    const dx = e.clientX - g.x;
    if (!g.on) {
      // Only a sideways move takes the lens; a tap, or a scroll up the page, is left to the browser.
      if (Math.abs(dx) < BAR_DRAG || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.on = true;
      setLifted(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const last = (tabs.length - 1) * cell;
    const lo = sign.current > 0 ? 0 : -last;
    const hi = sign.current > 0 ? last : 0;
    let v = g.at + dx;
    if (v < lo) v = lo + (v - lo) * 0.3;
    else if (v > hi) v = hi + (v - hi) * 0.3;
    lens.set(v);
  };

  const settle = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.id !== e.pointerId || !g.on) return;
    dragged.current = true;
    setLifted(false);
    const at = cancelled ? index : Math.min(tabs.length - 1, Math.max(0, Math.round((sign.current * lens.get()) / cell)));
    const to = sign.current * at * cell;
    if (still) lens.set(to);
    else springTo(lens, to, lensSpring);
    if (!cancelled && at !== index) router.push(tabs[at].href);
  };

  // A drag ends in a click on whatever is under the finger; that click is not a tap on a tab, so it is dropped.
  const onClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <motion.nav
      aria-label={t("chats.nav.label")}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={spring}
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] md:hidden"
    >
      <div
        ref={bar}
        className="glass-strong relative grid w-full max-w-[400px] touch-pan-y select-none rounded-[28px] p-1.5 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.5)]"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => settle(e, false)}
        onPointerCancel={(e) => settle(e, true)}
        onClickCapture={onClickCapture}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute start-1.5 top-1.5 bottom-1.5 rounded-[20px] bg-foreground/[0.09] shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
          style={{ x: lens, width: cell, opacity: cell ? 1 : 0 }}
          animate={{ scale: lifted ? 1.06 : 1 }}
          transition={liftSpring}
        />
        {tabs.map((tab) => {
          const active = isActive(pathname, tab.href);
          const badge = tab.href === "/chats" ? unread : tab.href === "/people" ? requests : 0;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              aria-label={badge > 0 ? badgeName(t, tab.href, t(tab.label), badge) : undefined}
              draggable={false}
              className="relative flex h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px] text-muted-foreground transition-[color,transform] duration-fast active:scale-[0.94]"
            >
              <motion.span key={active ? "on" : "off"} initial={active ? { scale: 0.72 } : false} animate={{ scale: 1 }} transition={popSpring} className={cn("relative grid place-items-center", active && "text-foreground")}>
                <TabIcon tab={tab} active={active} />
                {badge > 0 && (
                  <span aria-hidden className="absolute -top-1.5 -end-2.5 grid min-w-[17px] place-items-center rounded-full bg-(--badge) px-1 text-[10px] leading-[17px] font-bold text-(--badge-text) tabular-nums ring-2 ring-background">
                    {badge > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(badge)}
                  </span>
                )}
              </motion.span>
              <span className={cn("relative max-w-full truncate text-[11px] font-medium", active && "text-foreground")}>{t(tab.label)}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
});

// The Chats badge counts unread messages, leaving out muted, archived and locked chats, message requests and groups still on
// their safety card (lib/requests.ts): those show a quiet count on their own row instead.
function unreadBadge(chats: Pick<Chat, "unread" | "archived" | "locked" | "mutedUntil" | "screen">[]) {
  return chats.reduce((n, c) => n + (c.archived || c.locked || isQuiet(c) ? 0 : c.unread), 0);
}

interface PaletteHit {
  key: string;
  chat: Chat;
  message?: State["messages"][string][number];
}

function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, lockedOpen } = useApp();
  const { t, format } = useI18n();
  const router = useAppRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();
  const mod = useModKey();
  // On the stack of layers: Escape closes it (and only it), and Tab stays inside it.
  useLayer(open, onClose, panelRef);

  const [wasOpen, setWasOpen] = useState(open);
  // Open, or still fading out: the list is worked out only then.
  const [shown, setShown] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setIndex(0);
      setShown(true);
    }
  }

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const q = query.trim();
  const groups = useMemo(() => {
    // Closed, it has nothing to list (and so nothing to work out on every change in the app).
    if (!shown) return [];
    // Locked chats only turn up here once they've been opened with the PIN.
    // Message requests stay in their own list, out of search (lib/requests.ts).
    const chats = state.chats.filter((c) => (!c.locked || lockedOpen) && !isRequest(c)).sort((a, b) => b.lastAt - a.lastAt);
    if (!q) {
      // With no search, the latest chats, each with its last message.
      const recent = chats.filter((c) => !c.archived && !c.locked).slice(0, 6);
      return recent.length ? [{ id: "recent", title: t("chats.palette.recent"), hits: recent.map((c): PaletteHit => ({ key: c.id, chat: c })) }] : [];
    }
    const lower = q.toLowerCase();
    return [
      { id: "chats", title: t("chats.title"), hits: chats.filter((c) => c.name.toLowerCase().includes(lower)).map((c): PaletteHit => ({ key: `c-${c.id}`, chat: c })) },
      { id: "messages", title: t("chats.search.messages"), hits: searchMessages(state, chats, q, 20).map((h): PaletteHit => ({ key: `m-${h.message.id}`, chat: h.chat, message: h.message })) },
    ].filter((g) => g.hits.length > 0);
  }, [shown, q, state, lockedOpen, t]);
  const hits = groups.flatMap((g) => g.hits);

  // The chosen row stays in view as the arrow keys move through a long list.
  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index, open]);

  // The last thing said in a chat, as one line.
  const lastLine = (chatId: string) => {
    const last = [...(state.messages[chatId] ?? [])].reverse().find((m) => !m.deleted && m.kind !== "system");
    if (!last) return t("chats.palette.noMessages");
    const label: Record<string, string> = {
      text: last.body,
      image: t("thread.preview.photo"),
      album: t("thread.preview.photo"),
      video: isVideoNote(last) ? t("thread.preview.videoNote") : t("thread.preview.video"),
      document: t("thread.preview.document"),
      voice: t("thread.preview.voice"),
      contact: t("thread.preview.contact"),
      poll: t("thread.preview.poll"),
      event: t("thread.preview.event"),
      location: t("thread.preview.location"),
      sticker: t("thread.preview.sticker"),
    };
    const text = label[last.kind] ?? t("thread.preview.message");
    return last.senderId === state.me.id ? t("chats.palette.fromYou", { text }) : text;
  };

  const go = (hit: PaletteHit) => {
    onClose();
    // A message opens its chat at that message, lit up for a moment.
    router.push(hit.message ? `/chats/${hit.chat.id}#m-${hit.message.id}` : `/chats/${hit.chat.id}`);
  };

  let n = -1;
  const noChats = !q && !state.chats.some((c) => !c.locked);

  return (
    <AnimatePresence onExitComplete={() => setShown(false)}>
      {open && (
        <div className="fixed inset-0 z-[55] flex items-start justify-center px-3 pt-[max(12px,env(safe-area-inset-top))] md:pt-[12vh]">
          <motion.div className="absolute inset-0 bg-black/30 backdrop-blur-[3px] dark:bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={onClose} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("common.search")}
            tabIndex={-1}
            initial={desktop ? { opacity: 0, y: -8, scale: 0.98 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: fadeFast }}
            transition={spring}
            className="glass-strong relative flex max-h-[70dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-[26px] outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, hits.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter" && hits[index]) { e.preventDefault(); go(hits[index]); }
            }}
          >
            <div className="flex items-center gap-3 border-b border-foreground/[0.08] px-5 py-3.5">
              <Search size={18} className="shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                placeholder={t("chats.palette.placeholder")}
                className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
                aria-label={t("chats.palette.placeholder")}
                role="combobox"
                aria-expanded={hits.length > 0}
                aria-controls="palette-results"
                aria-activedescendant={hits[index] ? `palette-${index}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <Kbd>{t("chats.keys.esc")}</Kbd>
            </div>
            <div ref={listRef} id="palette-results" role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              {noChats && (
                <Empty
                  icon={MessageCircle}
                  art="chats"
                  title={t("chats.empty.title")}
                  text={t("chats.empty.text")}
                  action={
                    <Button
                      onClick={() => {
                        onClose();
                        router.push("/new/chat");
                      }}
                    >
                      {t("chats.empty.action")}
                    </Button>
                  }
                />
              )}
              {q && hits.length === 0 && (
                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                  <SearchX size={26} strokeWidth={1.6} className="text-muted-foreground/70" />
                  <p className="text-[14px] text-muted-foreground">{t("chats.palette.noMatch", { query })}</p>
                </div>
              )}
              {groups.map((g) => (
                <div key={g.id} role="group" aria-labelledby={`palette-group-${g.id}`}>
                  <ResultsHeading id={`palette-group-${g.id}`} className="px-3 pt-2 pb-1 text-[11.5px]">
                    {g.title}
                  </ResultsHeading>
                  {g.hits.map((hit) => {
                    n += 1;
                    const i = n;
                    const m = hit.message;
                    const mine = m?.senderId === state.me.id;
                    const sender = m && !mine && hit.chat.kind !== "direct" ? state.users[m.senderId]?.name.split(" ")[0] : null;
                    return (
                      <div
                        key={hit.key}
                        id={`palette-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={i === index}
                        onMouseMove={() => i !== index && setIndex(i)}
                        onClick={() => go(hit)}
                        className={cn("flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-fast", i === index && "bg-foreground/[0.07]")}
                      >
                        <Avatar name={hit.chat.name} hue={hit.chat.hue} photo={hit.chat.photo} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-medium">
                            <Highlight text={hit.chat.name} query={m ? "" : q} />
                          </span>
                          <span dir="auto" className="flex min-w-0 items-center gap-1 text-[12.5px] text-muted-foreground">
                            {m ? (
                              <>
                                {mine && <Ticks ticks={m.ticks} className="size-3.5 shrink-0" />}
                                <span className="truncate">
                                  {sender && <span className="text-foreground/70">{sender}: </span>}
                                  <Highlight text={snippet(messageText(m), q)} query={q} />
                                </span>
                              </>
                            ) : (
                              <span className="truncate">{lastLine(hit.chat.id)}</span>
                            )}
                          </span>
                        </span>
                        <span suppressHydrationWarning className="shrink-0 self-start pt-0.5 text-[12px] text-muted-foreground">
                          {format.listTime(m ? m.createdAt : hit.chat.lastAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="hidden items-center gap-4 border-t border-foreground/[0.08] px-5 py-2.5 text-[12px] text-muted-foreground md:flex">
              <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> {t("chats.palette.move")}</span>
              <span className="flex items-center gap-1.5"><Kbd>{t("chats.keys.enter")}</Kbd> {t("chats.palette.open")}</span>
              <span className="ms-auto flex items-center gap-1.5"><bdi dir="ltr" className="flex items-center gap-1"><Kbd>{mod}</Kbd><Kbd>K</Kbd></bdi> {t("chats.palette.toggle")}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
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

export function ScrollPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-scroll-page className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain pb-28 md:pb-12", className)}>
      {children}
    </div>
  );
}


export function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col">{children}</div>;
}

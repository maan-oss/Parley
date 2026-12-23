"use client";

import { usePathname } from "next/navigation";
import * as motion from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { PanelGlyph } from "./panel-glyph";

import dynamic from "next/dynamic";
import { cn } from "@/lib/cn";
import { setPageVar } from "@/lib/page-vars";
import { isBroadcastId } from "@/lib/groups";
import { isAssistantId } from "@/lib/assistant/ask";
import { setPageTheme } from "@/lib/theme";
import { usePagePane } from "./page-pane";
import { ChatList } from "./chat-list";
import { Sheet, useIsSplit, useLayer, usePrefersReducedMotion } from "./ui";
import { useTooltip } from "./tooltip";
import { Column, PanelIn, paneEnter, useWide } from "./shell";
import { useApp, useCalmMotion } from "./provider";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import { lazyPart, whenIdle } from "./lazy";
import { goBack, leaveArea, moveInChats, newSheetCloser } from "./app-nav";
import { LIST_MAX, LIST_MIN, LIST_WIDTH, clampListWidth, setListHidden, setListWidth, useListHidden, useListWidth } from "./list-layout";
import { useI18n } from "./i18n";
import { PaneRest } from "./pane-rest";

// The pull tab's pocket, in a 60 by 120 box whose divider sits at x 5.5. From the divider it dips out to x 56 between y 28 and
// 92, with rounded corners where it turns. PULL_FILL is that pocket, closed back past the divider over the list's own border, so
// the tab takes the list's white. The pocket has no outline of its own.
const PULL_FILL = "M5.5 20 Q5.5 28 13.5 28 H46 Q56 28 56 38 V82 Q56 92 46 92 H13.5 Q5.5 92 5.5 100 H4 V20 Z";

// The list never takes more than this share of the room beside the rail, so the open chat keeps space.
const LIST_SHARE = 0.46;
const RAIL = 76;
// The room the list's pull tab takes past its divider. The bottom right notices stop this far past the list's edge.
const PULL_ROOM = 56;
// The divider's track is 12px wide (w-3). Half of it is pulled back so the line sits on the list's edge.
const TRACK_HALF = 6;

// The window's width as of its last resize. Read live on every draw of the frame, it made the browser lay the page out there
// and then (a window's width waits on its layout), which going back to the list paid for in the middle of its move.
let viewportWidth = typeof window === "undefined" ? 1280 : window.innerWidth;
function useViewportWidth() {
  return useSyncExternalStore(
    (cb) => {
      const resized = () => {
        viewportWidth = window.innerWidth;
        cb();
      };
      window.addEventListener("resize", resized);
      // Any resize while nothing was listening.
      viewportWidth = window.innerWidth;
      return () => window.removeEventListener("resize", resized);
    },
    () => viewportWidth,
    () => 1280,
  );
}

// Phones and narrow windows (below `split`) show one pane at a time: the list, or the open chat as a second
// screen. Wider windows show the list beside the open chat. The divider between them is a line that can be dragged
// (or moved with the arrow keys) to make the list wider or narrower, and it carries one round button, low down on
// the line, that folds the list away. Folded, the button sits on the rail's edge and points back out. Going from
// one layout to the other slides like any screen change (AppShell). A link opened in a chat comes up in the Parley
// browser (link-browser.tsx): beside the chat, the chat slides left over the list and takes the left half while the
// page slides in on the right; on a phone the page covers the chat.
// Back inside the chats area: a step back through the tab's history, or, opened straight from a link, a move in place to the parent.
const chatsRouter = { back: () => window.history.back(), replace: (href: string) => void moveInChats(href, true) };

// The screens a computer opens in the list's place, beside the chat that stays open (as WhatsApp's side panels do): a new chat,
// group or broadcast list, starred messages and imported chats. One imported chat opens beside its list, where a chat would.
// A phone shows each as a screen of its own.
const DRAWER_PATH = /^\/(?:new\/[^/]+|starred|imports)(?:\/|$)/;
// On a phone a new chat, group or broadcast list is a tall sheet over the chats, as WhatsApp's New chat is, and going from one
// to the next (New chat to New group) moves inside the sheet.
const NEW_PATH = /^\/new\/[^/]+\/?$/;
const IMPORT_PATH = /^\/imports\/([^/]+)/;
// The imported chats' list, at /imports and with one of them open beside it (/imports/<id>): one list, kept on the page
// across both, so opening a chat doesn't draw the list again (a flash of its loading spinner and an empty pane).
const IMPORTS_AREA = /^\/imports(?:\/|$)/;
const ImportsList = dynamic(() => import("./imports").then((m) => m.ImportsScreen));
const ImportedChat = dynamic(() => import("./imports").then((m) => m.ImportedChatFromAddress));
// Beside the imported chats with none open: where to drop an export, and how to get one.
const ImportGuide = dynamic(() => import("./imports").then((m) => m.ImportGuidePane));
// The Parley browser for a link (link-browser.tsx), fetched when a link first opens in it (its bookkeeping, usePagePane, is in
// page-pane.ts).
const LinkBrowser = lazyPart(() => import("./link-browser").then((m) => m.LinkBrowser));

// The addresses this frame draws (the chats, and the pages that open beside the list).
const CHATS_AREA = /^\/(?:chats|new|starred|imports)(?:\/|$)/;
// New chat, New group and New broadcast list, drawn here from the address (as a chat is), not from a page the server sends:
// moving to one is a change of address in place (app-nav.ts), so the sheet is up at the tap. Its code is fetched while the
// phone is idle, so it is there by the time it is asked for.
const NewChatScreen = dynamic(() => import("./new-chat").then((m) => m.NewChatScreen));
const NEW_MODE = /^\/new\/(chat|group|contact|broadcast)\/?$/;

export function ChatsFrame({ children }: { children: ReactNode }) {
  // Kept as it last was while another tab is open: the frame stays mounted (hidden) under every other tab, and following every
  // address there redrew the whole chat list on each move in Settings or Updates, which a phone felt as a stutter.
  const address = usePathname();
  const [kept, setKept] = useState(address);
  const here = CHATS_AREA.test(address);
  if (here && kept !== address) setKept(address);
  const pathname = here ? address : kept;
  const newMode = NEW_MODE.exec(pathname)?.[1] as "chat" | "group" | "contact" | "broadcast" | undefined;
  const page = useMemo(
    () =>
      newMode ? (
        <Column>
          <NewChatScreen mode={newMode} />
        </Column>
      ) : (
        children
      ),
    [newMode, children],
  );
  useEffect(() => whenIdle(() => import("./new-chat")), []);
  const selectedId = /^\/chats\/([^/]+)/.exec(pathname)?.[1];
  const open = !!selectedId;
  const split = useIsSplit();
  const drawer = DRAWER_PATH.test(pathname);
  const importOpen = IMPORT_PATH.test(pathname);
  const { state } = useApp();
  const hidden = useListHidden();
  const saved = useListWidth();
  const viewport = useViewportWidth();
  const { t, dir } = useI18n();
  const [dragging, setDragging] = useState(false);
  const trio = useWide("(min-width: 78.75rem)");
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const shownPath = useRef(pathname);
  // On a phone an open chat is pushed over the list (screen-push.tsx): the list stays on the page beneath it, and the chat just
  // closed stays on top while it slides off.
  const [lastChat, setLastChat] = useState(selectedId);
  if (selectedId && selectedId !== lastChat) setLastChat(selectedId);
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const push = usePush({ under: listRef, over: paneRef, shade: shadeRef }, { top: open, enabled: !split, rtl: dir === "rtl", still: reduce, onBack: () => goBack(chatsRouter, "/chats") });
  // The browser pane for a link (browser-pane.tsx). Opening a different chat or screen closes it.
  const pane = usePagePane();
  // A page that is sliding away no longer holds the chat's half of the screen: the chat is already moving back.
  const showingPage = !!pane.page && !pane.page.closing;
  const frameRef = useRef<HTMLDivElement>(null);
  const { gone: dropPage } = pane;
  useEffect(() => {
    dropPage();
  }, [pathname, dropPage]);
  // Whether a side panel has finished sliding in (a page opened on one has nothing to slide). Closing one starts over.
  const [panelSettled, setPanelSettled] = useState(drawer);
  const [panelWas, setPanelWas] = useState(drawer);
  if (panelWas !== drawer) {
    setPanelWas(drawer);
    setPanelSettled(false);
  }
  const listUnder = !(split && drawer && panelSettled);
  // The sheet keeps the page it last showed while it slides away.
  const onNew = !split && NEW_PATH.test(pathname);
  // Put away first, then the address changes once it is down (app-nav.ts newSheetCloser).
  const [leavingNew, setLeavingNew] = useState(false);
  if (!onNew && leavingNew) setLeavingNew(false);
  const newSheet = onNew && !leavingNew;
  const closeNew = useCallback(() => {
    setLeavingNew(true);
    window.setTimeout(() => leaveArea(NEW_PATH, chatsRouter, "/chats"), 340);
  }, []);
  useEffect(() => {
    if (!onNew) return;
    newSheetCloser.current = () => (closeNew(), true);
    return () => {
      newSheetCloser.current = null;
    };
  }, [onNew, closeNew]);
  // The phone's back on a page opened inside the sheet (New contact over New chat) goes to the page before it, as the page's own
  // arrow does. The sheet took it as its own and closed whole, back to the chats. (A moment later: the browser still counts the
  // back it was just refused, and one asked for at once went two steps.)
  useLayer(newSheet && SHEET_DEPTH(pathname) > 0, () => void window.setTimeout(() => goBack(chatsRouter, "/chats"), 60));
  const [sheetPage, setSheetPage] = useState<{ path: string; page: ReactNode } | null>(null);
  if (onNew && !leavingNew && (sheetPage?.path !== pathname || sheetPage.page !== page)) setSheetPage({ path: pathname, page });
  // Beside a side panel the chat that was open stays open, while it is still there.
  const keptChat = split && drawer && !importOpen && lastChat && state.chats.some((c) => c.id === decodeURIComponent(lastChat)) ? lastChat : undefined;
  const paneChat = selectedId ?? (push.both ? lastChat : keptChat);
  const onInfo = !!selectedId && /^\/chats\/[^/]+\/info\/?$/.test(pathname);

  // Beside the list, the chat pane moves on its own while the list stays put: another chat swaps in with a quick fade. A
  // chat's info comes in by itself (ChatPane). Phones move the whole screen instead (AppShell).
  useLayoutEffect(() => {
    const prev = shownPath.current;
    shownPath.current = pathname;
    if (prev === pathname || !split) return;
    const chatOf = (p: string) => /^\/chats\/([^/]+)/.exec(p)?.[1];
    const from = chatOf(prev);
    const to = chatOf(pathname);
    // Closing a side panel leaves the chat beside it as it was.
    if (!to || DRAWER_PATH.test(prev)) return;
    // The chat's info comes and goes by itself beside the list (ChatPane: a third pane, or over the conversation), so the
    // pane stays where it is.
    if (from === to) return;
    // Another chat, or the first one opened: the pane moves as every pane beside a list does (paneEnter).
    paneEnter(paneRef.current, from ? "swap" : "open", dir === "rtl", reduce);
  }, [pathname, split, trio, reduce, dir]);
  // With no chat open the list is always out, so there is no tab to fold it with, and a folded list shows in full again.
  const collapsed = split && hidden && open;
  // Beside a page the chat slides over the list, which stays where it is under the chat, so the list is out of reach
  // and out of the screen reader's view then. Folding the list is the only thing that changes its width.
  const listGone = collapsed || (split && showingPage);
  // The pull tab's button says what it does on hover or focus, beside it (tooltip.tsx).
  const hideTip = useTooltip(collapsed ? t("chats.showList") : t("chats.hideList"), "end");
  const width = Math.min(saved, Math.max(LIST_MIN, Math.round((viewport - RAIL) * LIST_SHARE)));
  // Where the divider sits, measured from the frame's start edge. Folded, that edge is the rail's edge. The divider
  // moves with the list on the same spring, so the line and its button travel together.
  const edge = collapsed ? 0 : width;
  const dividerX = dir === "rtl" ? TRACK_HALF - edge : edge - TRACK_HALF;
  // The list, its divider and the chat move with CSS on one curve (the page's slide uses the same one, browser-pane.tsx), so
  // their edges meet at every frame. Beside the list the chat sits between the list and the window's end. With a page open it
  // covers the list and takes the half of the screen on the list's side of the page: the left half in English, the right half
  // in Arabic, where the list is on the right. Everything is set as variables here and the split-only classes use them, so
  // nothing waits on a measurement and the first frame is already in place.
  const rtl = dir === "rtl";
  const pageOpen = split && showingPage;
  const chatLeft = rtl ? (pageOpen ? "50%" : "0px") : pageOpen ? "0px" : `${edge}px`;
  const chatRight = rtl ? (pageOpen ? "0px" : `${edge}px`) : pageOpen ? "50%" : "0px";
  const paneDur = dragging || reduce ? "0ms" : "300ms";

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    const s = dir === "rtl" ? -1 : 1;
    setDragging(true);
    const body = document.body.style;
    body.cursor = "col-resize";
    body.userSelect = "none";
    const move = (ev: PointerEvent) => setListWidth(startW + (ev.clientX - startX) * s, false);
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setListWidth(startW + (ev.clientX - startX) * s, true);
      setDragging(false);
      body.cursor = "";
      body.userSelect = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onHandleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = dir === "rtl" ? -1 : 1;
    const step = e.shiftKey ? 48 : 16;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = width + step * s;
    else if (e.key === "ArrowLeft") next = width - step * s;
    else if (e.key === "Home") next = LIST_MIN;
    else if (e.key === "End") next = LIST_MAX;
    else if (e.key === "Enter") next = LIST_WIDTH;
    if (next === null) return;
    e.preventDefault();
    setListWidth(clampListWidth(next));
  };

  // The bottom right notices (the toasts, the desktop alerts line) stop short of the list's pull tab, so the tab can always be
  // pressed. The page's root holds how far the list reaches, with the tab's room, and the notices cap their width to it. It is
  // set only while the divider shows: a page open beside the list covers the divider, so nothing is held back then.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!split || pageOpen || !frame) return;
    const box = frame.getBoundingClientRect();
    // Measured from the side the notices do not sit on: the list's side of the window.
    const reach = rtl ? window.innerWidth - (box.right - edge) : box.left + edge;
    setPageVar("--list-reserve", `${Math.round(reach + PULL_ROOM)}px`);
    return () => {
      setPageVar("--list-reserve", null);
    };
  }, [split, pageOpen, edge, rtl, viewport]);

  if (drawer && !split && !onNew) return <div data-screen="chats" className="relative flex min-h-0 min-w-0 flex-1 flex-col">{page}</div>;

  return (
    <div
      ref={frameRef}
      data-screen="chats"
      className="relative flex min-h-0 min-w-0 flex-1"
      style={
        {
          "--list-w": `${width}px`,
          "--list-box": `${edge}px`,
          "--divider-x": `${dividerX}px`,
          "--chat-left": chatLeft,
          "--chat-right": chatRight,
          "--pane-dur": paneDur,
        } as CSSProperties
      }
    >
      <div
        className={cn(
          // Beside the chat pane the list is plain white (the surface colour), so it reads as its own panel rather than more cream.
          // Its width is the variable the frame sets (folding the list takes it to nothing), and it moves on the shared curve.
          // Its own layers stay inside it (the "Desktop alerts" bar sits above the list's floor), so the chat covering the list hides them.
          "min-h-0 min-w-0 shrink-0 overflow-hidden max-split:!w-full split:w-(--list-box) split:isolate split:bg-surface split:transition-[width] split:duration-(--pane-dur) split:ease-[cubic-bezier(0.22,1,0.36,1)]",
          // The list's edge is on its end side: right in English, left in Arabic. (e2e/chat-list.mjs finds this
          // column by its md:border-r class, so the physical class stays, right-to-left swaps it, and a window
          // too narrow for two panes drops it.)
          "md:border-r md:border-foreground/[0.07] rtl:md:border-r-0 rtl:md:border-l max-split:!border-0",
          open && !push.both && "max-split:hidden",
        )}
        aria-hidden={listGone || undefined}
        inert={listGone || undefined}
      >
        <div ref={listRef} className="relative flex h-full min-h-0 w-full flex-col split:w-(--list-w)">
          {/* Under a side panel the list is out of reach and out of the screen reader's view. Once the panel has slid in, the list
              isn't drawn at all, so nothing of it is found twice; it is back the moment the panel starts to close. */}
          {listUnder && (
            <div className="flex min-h-0 flex-1 flex-col" inert={(split && drawer) || undefined} aria-hidden={(split && drawer) || undefined}>
              <ChatList selectedId={selectedId ?? keptChat} className="min-h-0 flex-1" />
            </div>
          )}
          {/* A side panel slides in over the list from its start edge, and back out when it closes. */}
          <AnimatePresence initial={false}>
            {split && drawer && (
              <motion.div
                key="drawer"
                data-side-panel
                initial={reduce ? { opacity: 0 } : { x: dir === "rtl" ? 28 : -28, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { x: dir === "rtl" ? 28 : -28, opacity: 0 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={() => setPanelSettled(true)}
                className="absolute inset-0 z-20 flex min-h-0 flex-col bg-surface"
              >
                {IMPORTS_AREA.test(pathname) ? <ImportsList /> : page}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
      {split && !showingPage && (
        <div className="absolute inset-y-0 start-0 z-30 w-3 translate-x-(--divider-x) transition-transform duration-(--pane-dur) ease-[cubic-bezier(0.22,1,0.36,1)]">
          {!collapsed && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label={t("chats.resizeList")}
              aria-valuemin={LIST_MIN}
              aria-valuemax={LIST_MAX}
              aria-valuenow={width}
              tabIndex={0}
              onPointerDown={startDrag}
              onDoubleClick={() => setListWidth(LIST_WIDTH)}
              onKeyDown={onHandleKey}
              title={t("chats.resizeList")}
              className="group absolute inset-0 cursor-col-resize touch-none outline-none"
            >
              <span
                className={cn(
                  "absolute inset-y-0 start-1/2 w-[2px] -translate-x-1/2 rounded-full transition-colors duration-150 rtl:translate-x-1/2",
                  dragging ? "bg-foreground/35" : "focus-inset bg-transparent group-hover:bg-foreground/20 group-focus-visible:bg-foreground/40",
                )}
              />
            </div>
          )}
          {/* The pull tab: the divider dips out to the right around a pocket, and the panel toggle sits inside it. The
              pocket is the list's white, so it reads as part of the list, and it rides just above the message bar. Folded, the toggle points the other way: out, to bring the list back. The tab is drawn in its own
              box, mirrored for right-to-left, so the pocket always opens into the chat. It is there only with a chat
              open: it comes in on a slide and a fade when one opens, and goes the same way when none is open. */}
          <div
            data-page-vars
            className={cn(
              // It sits just above the message box and rises with it as the box grows (a long message, a reply above it), so
              // the two never meet.
              "pointer-events-none absolute start-[2px] bottom-[calc(var(--composer-h,64px)+10px)] h-[90px] w-[45px] rtl:-scale-x-100 transition-[opacity,translate,bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
            )}
            style={{ transformOrigin: "4px 50%" }}
          >
            <svg aria-hidden width="45" height="90" viewBox="0 0 60 120" className="absolute inset-0 overflow-visible">
              <path d={PULL_FILL} className="fill-surface" />
            </svg>
            <button
              type="button"
              onClick={() => setListHidden(!collapsed)}
              aria-label={collapsed ? t("chats.showList") : t("chats.hideList")}
              aria-expanded={!collapsed}
              inert={!open}
              {...hideTip.props}
              className={cn(
                "group focus-inset absolute left-[5px] top-[27px] grid size-9 place-items-center rounded-[10px] text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-[0.92]",
                open ? "pointer-events-auto" : "pointer-events-none",
              )}
            >
              {/* The list sits on the start edge. Open, the chevron points left to fold the list away; folded, it points right to bring
                  it back. It shows on hover, and the line and chevron move together when the list folds. */}
              <PanelGlyph size={30} open={!collapsed} side="start" chevron="hover" />
            </button>
            {hideTip.node}
          </div>
        </div>
      )}
      <div
        ref={paneRef}
        className={cn(
          // A phone's chat is the row's flex item. Beside the list (the split-only classes) it is pinned between the list and the
          // window's end, or the page's edge, by the frame's variables, on the same curve as the list and the page. Over the list it
          // needs its own background (the page's cream), or the list's rows would show through the chat.
          "relative flex-1 split:absolute split:inset-y-0 split:left-(--chat-left) split:right-(--chat-right) split:transition-[left,right] split:duration-(--pane-dur) split:ease-[cubic-bezier(0.22,1,0.36,1)] split:bg-background",
          "flex min-h-0 min-w-0 flex-col",
          open || push.both ? "flex" : "hidden split:flex",
          push.both && PUSHED,
        )}
      >
        {paneChat ? (
          <ChatPane chatId={decodeURIComponent(paneChat)} info={onInfo} split={split} still={reduce} covered={showingPage} />
        ) : drawer && !importOpen ? (
          IMPORTS_AREA.test(pathname) ? <ImportGuide /> : <DesktopEmpty />
        ) : importOpen ? (
          <ImportedChat />
        ) : (
          children
        )}
        {/* With the info open, its own edge pulls it back to the chat (ChatPane). */}
        {!onInfo && <PullEdge push={push} />}
      </div>
      {pane.page && <LinkBrowser key={pane.page.key} url={pane.page.url} closing={pane.page.closing} mode={split ? "split" : "cover"} onClose={pane.close} onGone={pane.gone} />}
      {!split && (
        <Sheet
          open={newSheet}
          onClose={closeNew}
          title={t("chats.newChat")}
          bare
          className="h-[calc(100dvh-max(10px,env(safe-area-inset-top))-8px)] max-h-[calc(100dvh-max(10px,env(safe-area-inset-top))-8px)] [--sheet-top:calc(max(10px,env(safe-area-inset-top))+8px)] !bg-background bg-none! before:hidden!"
          bodyClassName="relative flex flex-col overflow-hidden"
        >
          {sheetPage && <SheetPages path={sheetPage.path}>{sheetPage.page}</SheetPages>}
        </Sheet>
      )}
    </div>
  );
}

// The pages inside the new chat sheet, one pushed over another as on an iPhone: the next comes in from the end over the one
// before, which draws back a little and dims; going back, the reverse.
const SHEET_DEPTH = (path: string) => (/^\/new\/chat\/?$/.test(path) ? 0 : 1);
const PUSH_EASE = [0.32, 0.72, 0, 1] as const;
function SheetPages({ path, children }: { path: string; children: ReactNode }) {
  const { dir } = useI18n();
  const depth = SHEET_DEPTH(path);
  const [was, setWas] = useState({ path, depth, forward: true });
  if (was.path !== path) setWas({ path, depth, forward: depth >= was.depth });
  const forward = was.path !== path ? depth >= was.depth : was.forward;
  const s = dir === "rtl" ? -1 : 1;
  // As whole transforms (not x), which the browser runs on its compositor: the page coming in is drawn for the first time
  // as it starts to move, and with the slide in the page's own work it stalled at its start on a phone, then jumped.
  const variants = {
    in: (f: boolean) => ({ transform: `translateX(${f ? 100 * s : -28 * s}%)`, opacity: f ? 1 : 0.7 }),
    shown: { transform: "translateX(0%)", opacity: 1, transition: { duration: 0.42, ease: PUSH_EASE }, transitionEnd: { transform: "none" } },
    out: (f: boolean) => ({ transform: `translateX(${f ? -28 * s : 100 * s}%)`, opacity: f ? 0.7 : 1, transition: { duration: 0.42, ease: PUSH_EASE } }),
  };
  return (
    <AnimatePresence initial={false} custom={forward}>
      <motion.div
        key={path}
        custom={forward}
        variants={variants}
        initial="in"
        animate="shown"
        exit="out"
        // In the sheet the header has no status bar to keep clear of (its room is the sheet's own top), and the big name beside the
        // back arrow moves up with it: left at the status bar's height, it sat under the search field (globals.css, .big-title).
        className={cn("absolute inset-0 flex min-h-0 flex-col bg-background [&_.sub-header]:min-h-[52px] [&_.sub-header]:pt-1 [&_.sub-header_h1]:text-[24px] [&_.sub-header_h1]:font-bold [&_.sub-header_h1]:tracking-[-0.02em] [&_.sub-header>.big-title]:!top-1 [&_.sub-header>.big-sub]:!top-11 [&_.sub-header[data-big-sub]]:!min-h-[70px]", forward ? "z-[1]" : "z-0")}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// The open chat, or its info, drawn from the address alone. The chat pages themselves draw nothing (app/(app)/chats/[id]), so a
// chat opens in place, without a page from the server, and from this device's copy when there is no network
// (components/parley/app-nav.ts). Their code loads the first time a chat opens (the list fetches it once it has settled).
const ThreadScreen = dynamic(() => import("./thread").then((m) => m.ThreadScreen));
const BroadcastThread = dynamic(() => import("./broadcast").then((m) => m.BroadcastThread));
const AssistantThread = dynamic(() => import("./assistant-chat").then((m) => m.AssistantThread));
// The import stays inside dynamic() itself, so the server draws the info and the page hydrates it at once (next/dynamic
// only sees an import written there); the prefetch below asks for the same chunk.
const InfoScreen = dynamic(() => import("./info").then((m) => m.InfoScreen));
const loadInfo = () => import("./info");
const BroadcastInfo = dynamic(() => import("./broadcast").then((m) => m.BroadcastInfo));

// `covered`: a browser page is open beside (or over) the chat, so the chat's info is left closed until it is shut.
function ChatPane({ chatId, info, split, still, covered }: { chatId: string; info: boolean; split: boolean; still: boolean; covered: boolean }) {
  const { dir } = useI18n();
  // A broadcast list opens its own thread: what was sent to it, and a composer that sends to everyone on it.
  const list = isBroadcastId(chatId);
  // Parley AI opens its own chat with the model on this device, which has no info page.
  const ai = isAssistantId(chatId);
  // On a phone the chat's info is pushed over the conversation, as the chat is over the list (ChatsFrame).
  const threadRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const push = usePush({ under: threadRef, over: infoRef, shade: shadeRef }, { top: info && !ai, enabled: !split && !ai, rtl: dir === "rtl", still, onBack: () => goBack(chatsRouter, `/chats/${chatId}`) });
  const showInfo = !ai && (info || push.both) && !covered;
  // Beside the chat, the info closes as it opened: it narrows away to the end side as the conversation widens into its room.
  const trio = useWide("(min-width: 78.75rem)");
  // The info's code comes once the chat has settled, so it slides in drawn rather than filling in after.
  useEffect(() => whenIdle(loadInfo, 1500), []);
  // On a phone the browser's own bar (the address bar, or an installed app's title bar) takes the chat header's colour (white,
  // or the raised grey at night) while the conversation is the screen, so the two read as one; with the info open, or the
  // chat closed, it has the page's colour again. The head script paints a held bar, and again if the theme changes.
  useEffect(() => {
    if (split || info) return;
    const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
    metas.forEach((m) => {
      m.setAttribute("data-restore", m.content);
      m.setAttribute("data-held", "chat");
    });
    setPageTheme();
    return () =>
      metas.forEach((m) => {
        m.setAttribute("content", m.getAttribute("data-restore") ?? m.content);
        m.removeAttribute("data-held");
        m.removeAttribute("data-restore");
      });
  }, [split, info]);
  // The conversation keeps its place in the tree with its info open or not, so going to the info and back leaves it
  // as it was. Beside the list, moving from one chat to another fades the new one in, so it reads as a change rather
  // than a jump (only opacity moves, so the thread's own layout and its fixed sheets are left alone). On a phone the
  // push carries it instead.
  // A chat's info: on a wide window (the `trio` breakpoint) a third pane beside the conversation. Between that and a
  // phone (a tablet, a narrower window) it comes in from the end side over the conversation, which stays in view under it,
  // dimmed; a tap there closes it. On a phone it takes the conversation's place (the push above).
  const over = split && !trio;
  const close = () => goBack(chatsRouter, `/chats/${chatId}`);
  const side = dir === "rtl" ? "-100%" : "100%";
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
      <motion.div
        key={chatId}
        ref={threadRef}
        // Marked only where the info is pushed over the chat (a phone), so a tap's early fade (screen-push.tsx) never dims a
        // chat that stays in view beside its info.
        data-push-under={split ? undefined : ""}
        initial={split ? { opacity: 0.55 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className={cn("min-h-0 min-w-0 flex-1 flex-col", info && !push.both && !covered && !split ? "hidden" : "flex")}
      >
        {ai ? <AssistantThread key={chatId} className="flex-1" /> : list ? <BroadcastThread key={chatId} listId={chatId} className="flex-1" /> : <ThreadScreen key={chatId} chatId={chatId} className="flex-1" covered={covered} />}
      </motion.div>
      {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
      <AnimatePresence initial={false}>
        {over && showInfo && (
          <motion.div
            key="info-dim"
            aria-hidden
            onClick={close}
            className="absolute inset-0 z-20 bg-black/[0.16]"
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.24 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {showInfo && (
          <motion.div
            key={over ? "info-over" : "info"}
            ref={infoRef}
            data-push-over={split ? undefined : ""}
            className={cn(
              over
                ? "absolute inset-y-0 end-0 z-30 flex w-[min(400px,100%)] flex-col overflow-hidden border-s border-foreground/[0.07] bg-background shadow-[0_0_60px_-12px_rgb(0_0_0/0.35)]"
                : "relative flex min-h-0 w-full flex-1 flex-col trio:w-[400px] trio:flex-none trio:overflow-hidden trio:border-s trio:border-foreground/[0.07]",
              push.both && PUSHED,
            )}
            // As a third pane it opens as it closes: it widens from nothing while the conversation narrows to make room, so
            // the messages ease over rather than jumping across in one frame. Over the conversation, it slides in from the
            // end side and back out.
            initial={over ? (still ? false : { x: side }) : trio && !still ? { width: 0 } : false}
            animate={
              over
                ? { x: 0, transition: still ? { duration: 0 } : { type: "spring", visualDuration: 0.34, bounce: 0 } }
                : trio
                  ? { width: 400, transition: still ? { duration: 0 } : { duration: 0.3, ease: [0.32, 0.72, 0, 1] } }
                  : { width: "100%", opacity: 1, transition: { duration: 0 } }
            }
            exit={
              over
                ? { x: side, transition: still ? { duration: 0 } : { duration: 0.26, ease: [0.32, 0.72, 0, 1] } }
                : trio && !still
                  ? { width: 0, opacity: 0, transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] } }
                  : // On a phone the push has already taken it off (slid away, or faded where the info was built in place). It goes
                    // unseen: at full opacity for its last frame, a faded info flashed back over the chat.
                    { opacity: 0, transition: { duration: 0 } }
            }
          >
            <PanelIn className="min-h-0 flex-1 trio:w-[400px] trio:shrink-0">{list ? <BroadcastInfo listId={chatId} className="min-h-0 flex-1" /> : <InfoScreen chatId={chatId} className="min-h-0 flex-1" />}</PanelIn>
            <PullEdge push={push} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// The space beside the list with no chat open: the rest every tab shares (pane-rest.tsx), where the first run's mark lands.
export function DesktopEmpty() {
  return <PaneRest handoff />;
}

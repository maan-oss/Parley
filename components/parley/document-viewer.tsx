"use client";

// A document from a chat, opened in Parley rather than handed to the browser, on a cream page the way Quick Look shows
// one. Every kind opens the same way: the message itself grows into the page. The window it opens through starts as the
// bubble (its place, size and roundness), with a copy of the bubble over it that fades as the page takes its place, and
// closing runs exactly back into the bubble at the same speed. What's shown depends on the file:
//   - a PDF: its pages as white sheets, each drawn only as it comes near the screen, sharp at the phone's pixel density;
//     pinch or double-tap to zoom with the point under the fingers held still, and a page count while scrolling. Its
//     words can be found (every match marked on the pages, stepped through one by one), selected and copied (all of
//     them at once with Copy text; a scan from Parley's scanner has its words read on the phone that made it), and a grid
//     of its pages jumps to any one;
//   - words (a .txt, a .csv, code, JSON): the text on a sheet, a table for a spreadsheet's rows;
//   - a picture sent as a file: the picture;
//   - anything else (a Word file, a zip): its card, large, with Open in another app and Save.
// The file is read through the app's media path, so it is opened on this device and never leaves it. pdf.js and its
// worker load the first time a PDF is opened, so nothing about it is in the app's first load.

import { AnimatePresence, type TargetAndTransition, type Variants } from "motion/react";
import * as motion from "motion/react-m";
import { memo, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronUp, Copy, Download, ExternalLink, FileText, LayoutGrid, Minus, Plus, Search, Share, Sparkles, X } from "lucide-react";
import type { PDFDocumentProxy, PDFPageProxy, TextLayer } from "pdfjs-dist";
import type { TextContent, TextItem } from "pdfjs-dist/types/src/display/api";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { findInPdfs, hasWords, wordsOfPdf, type PdfBox, type PdfPageWords } from "@/lib/pdf-ask";
import { useI18n } from "./i18n";
import { Marks, asAnswer } from "./pdf-answer";
import { Send } from "./glyphs";
import { pdfjs, pdfjsLoaded } from "./pdfjs";
import { BackChevron, IconButton, Sheet, Spinner, popSpring, spring, useIsDesktop, useLayer, useMounted, useReduceMotion, Skeleton } from "./ui";
import { motionReduced } from "./spring-css";

type Size = { w: number; h: number };
type DocShow = "pdf" | "text" | "table" | "image" | "card";

const TEXT = new Set(["TXT", "MD", "LOG", "JSON", "XML", "YML", "YAML", "INI", "CONF", "JS", "TS", "TSX", "JSX", "PY", "JAVA", "KT", "SWIFT", "C", "H", "CPP", "CS", "GO", "RS", "RB", "PHP", "CSS", "HTML", "HTM", "SH", "SQL", "SRT", "VTT"]);
const TABLE = new Set(["CSV", "TSV"]);
const IMAGE = new Set(["PNG", "JPG", "JPEG", "GIF", "WEBP", "AVIF", "BMP"]);
export function docShowOf(ext: string): DocShow {
  if (ext === "PDF") return "pdf";
  if (TABLE.has(ext)) return "table";
  if (TEXT.has(ext)) return "text";
  if (IMAGE.has(ext)) return "image";
  return "card";
}
// How much of a text file is read: enough for any note or log anyone reads on a phone.
const TEXT_MAX = 1024 * 1024;
const ROWS_MAX = 1000;

// Fetches pdf.js and its worker ahead, so a PDF kept on this device opens later without a network (the service worker keeps
// both once fetched). Called by a document's card once its file is on the device (messages.tsx).
export async function warmPdf(): Promise<void> {
  const m = await pdfjs();
  await fetch(m.GlobalWorkerOptions.workerSrc, { credentials: "same-origin" }).then((r) => r.arrayBuffer()).catch(() => undefined);
}

const GAP = 12;
const PAD = 12;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

// ----- Growing out of the bubble and back -----

// The page keeps its shape the whole way, scaled evenly to the bubble's width, while a window the bubble's shape (and
// roundness) opens out to the whole screen. One spring both ways, so opening and closing take the same time; opening
// lands with the faintest give. When the bubble isn't on screen the page rises into view instead, and drops away.
type Origin = () => HTMLElement | null;
const CLIP_FULL = "inset(0px 0px 0px 0px round 0px)";
const MOVE = { type: "spring", visualDuration: 0.44 } as const;
const OPEN = { default: { ...MOVE, bounce: 0.06 }, clipPath: { ...MOVE, bounce: 0 } } as const;
const CLOSE = { default: { ...MOVE, bounce: 0 } } as const;
type Place = { rect: DOMRect; k: number; round: number };
function placeOf(origin?: Origin): Place | null {
  const el = origin?.();
  const rect = el?.getBoundingClientRect();
  if (!el || !rect || !rect.width || rect.bottom < 0 || rect.top > window.innerHeight) return null;
  const round = parseFloat(getComputedStyle(el).getPropertyValue("--bubble-radius")) || 16;
  return { rect, k: rect.width / window.innerWidth, round };
}
// The move is one transform and one clip, each a whole CSS value, so the browser runs it (the compositor, not this page's
// script): the document loading and drawing its first pages at the same moment no longer holds the frames up.
function atBubble(origin?: Origin): TargetAndTransition {
  const at = placeOf(origin);
  if (!at) {
    return { opacity: 0, transform: `translate(${window.innerWidth * 0.015}px, 36px) scale(0.97)`, clipPath: CLIP_FULL, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as const } };
  }
  const { rect, k, round } = at;
  return { opacity: 1, transform: `translate(${rect.left}px, ${rect.top}px) scale(${k})`, clipPath: `inset(0px 0px ${Math.max(0, window.innerHeight - rect.height / k)}px 0px round ${round / k}px)`, transition: CLOSE };
}
const grow: Variants = {
  away: (origin?: Origin) => atBubble(origin),
  here: { opacity: 1, transform: "translate(0px, 0px) scale(1)", clipPath: CLIP_FULL, transition: OPEN, transitionEnd: { transform: "none", clipPath: "none" } },
};
// The copy of the bubble over the page: there as it starts to grow, gone by the time it's half open, and back as it
// lands in the bubble again, so the message seems to become the page and the page to become the message.
const ghost: Variants = {
  away: { opacity: 1, transition: { duration: 0.16, delay: 0.2, ease: "easeIn" } },
  here: { opacity: 0, transition: { duration: 0.2, delay: 0.05, ease: "easeOut" } },
};

// The header's two faces on a phone (the title, or the find field in its place) trade places the way the chat's header
// trades for its selection bar: the new one drops in as the old one lifts away.
const headerSwap = { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: spring } as const;

export function DocumentViewer({ open, ...props }: ViewerProps & { open: boolean }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<AnimatePresence custom={props.origin}>{open && <Viewer key={props.src} {...props} />}</AnimatePresence>, document.body);
}

type ViewerProps = {
  src: string;
  name: string;
  // The file's extension, in capitals ("PDF"), its kind's colour, and the line under its name (size and type).
  ext: string;
  color?: string;
  details: string;
  // The file's size in bytes, when the message says it.
  size?: number;
  onClose: () => void;
  origin?: Origin;
  // A place in a PDF to open at, its words marked (an answer from the Parley AI chat).
  at?: Spot;
};
// A place in a PDF: its page (from 1), and the sentence and the answer in it, as boxes in ten-thousandths of the page.
type Spot = { page: number; text: string; answer: string; line: PdfBox[]; mark: PdfBox[]; sure?: boolean };

// A PDF, a text or a picture is read whole to be shown here. One larger than this shows its card instead (Save and Open in
// another app), so a file of gigabytes is never read into memory to be shown.
const PREVIEW_MAX_BYTES = 256 * 1024 * 1024;

// What a search found, as the PDF reports it to the header: which match is shown (from 0), how many there are, whether
// pages are still being read, and whether there were more than are counted.
type Found = { at: number; total: number; busy: boolean; more: boolean };
// What the header asks of the PDF: the next match, or the one before.
type PdfApi = { step: (by: 1 | -1) => void };

// The viewer is drawn over the chat but sits inside the message in the page's tree, so its presses would still reach the
// bubble's own: a press and hold (to select words) would open the message's menu, a right click its desktop menu.
const keepInside = (e: { stopPropagation: () => void }) => e.stopPropagation();

function Viewer({ src, name, ext, color, details, size, onClose, origin, at }: ViewerProps) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const show = size !== undefined && size > PREVIEW_MAX_BYTES ? "card" : docShowOf(ext);
  const [file, setFile] = useState<Blob | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState<{ n: number; count: number } | null>(null);
  const reduce = useReduceMotion();
  // A PDF's words, once read (PdfBody), and whether the last Copy text worked, said for a moment (1.6 s) as ActionButton does.
  const [text, setText] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean | null>(null);
  useEffect(() => {
    if (copied === null) return;
    const id = window.setTimeout(() => setCopied(null), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);
  const copyText = () => {
    if (text) void copyToClipboard(text).then(setCopied);
  };
  // Find in document, for a PDF: whether the field is open, its words, and what the pages gave back.
  const [finding, setFinding] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [pagesOpen, setPagesOpen] = useState(false);
  const pdf = useRef<PdfApi | null>(null);
  // The place shown: the one it was opened at, then each answer to what is asked of it (AskBar).
  const [spot, setSpot] = useState<Spot | null>(at ?? null);
  const [asking, setAsking] = useState(false);
  const headRef = useRef<HTMLElement>(null);
  const findRef = useRef<HTMLInputElement>(null);
  // The PDF has been read and its pages counted: from here it can be searched and its pages shown.
  const pdfReady = show === "pdf" && !failed && !!page;

  // The file, opened by the service worker on this device. A file Parley can't show isn't read at all (it may be large).
  useEffect(() => {
    if (show === "card") return;
    let live = true;
    void (async () => {
      try {
        const res = await fetch(src, { credentials: "same-origin" });
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (live) setFile(blob);
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [src, show]);

  // A copy of the bubble, made as the viewer opens, for the move in and out (see ghost).
  const ghostRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = ghostRef.current;
    const el = origin?.();
    const at = placeOf(origin);
    if (!host || !el || !at) return;
    const copy = el.cloneNode(true) as HTMLElement;
    for (const node of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
      for (const a of [...node.attributes]) if (a.name === "id" || (a.name.startsWith("data-") && a.name !== "data-chat-bubble")) node.removeAttribute(a.name);
    }
    copy.style.transform = "none";
    copy.style.margin = "0";
    copy.style.width = `${at.rect.width}px`;
    copy.style.maxWidth = "none";
    // The chat's bubble colours and shape live on its stage, which the viewer sits outside of.
    // Set one by one, so what motion has set on it (its opacity) stays.
    const stage = el.closest<HTMLElement>("[data-chat-bubble]");
    if (stage) for (const prop of [...stage.style]) host.style.setProperty(prop, stage.style.getPropertyValue(prop));
    host.style.width = `${at.rect.width}px`;
    host.style.height = `${at.rect.height}px`;
    host.style.transform = `scale(${1 / at.k})`;
    host.style.transformOrigin = "0 0";
    // Straight in the chat's colours: a stage eases between bubble colours when they change, which here would start
    // from the default colour.
    host.style.transition = "none";
    host.setAttribute("data-chat-bubble", stage?.getAttribute("data-chat-bubble") ?? "");
    host.replaceChildren(copy);
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openFind = useCallback(() => {
    setFinding(true);
    // Asked for again while open (Ctrl+F): back to the field, its words selected to type over.
    findRef.current?.focus();
    findRef.current?.select();
  }, []);
  const closeFind = useCallback(() => {
    setFinding(false);
    setQuery("");
  }, []);
  // While the field is open, Escape closes it rather than the document, and the keyboard's place goes back to the search
  // button rather than to the top of the page. (A tap that closes it leaves focus alone, so a phone shows no ring.)
  const escapeFind = useCallback(() => {
    const typing = !!findRef.current && document.activeElement === findRef.current;
    closeFind();
    if (typing) requestAnimationFrame(() => headRef.current?.querySelector<HTMLElement>("[data-find-open]")?.focus({ preventScroll: true }));
  }, [closeFind]);
  useLayer(finding, escapeFind);
  const step = useCallback((by: 1 | -1) => pdf.current?.step(by), []);
  // Kept the same from one draw to the next, so the pages sheet's thumbnails aren't all drawn again with the header.
  const openPages = useCallback(() => setPagesOpen(true), []);
  const closePages = useCallback(() => setPagesOpen(false), []);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (!pdfReady || !(e.metaKey || e.ctrlKey) || e.altKey) return;
      // The browser's own find can't see a PDF's words (they're drawn), so Ctrl+F (⌘F) opens Parley's. Ctrl+G and
      // Shift+Ctrl+G step through the matches, as in a browser.
      if (e.code === "KeyF" && !e.shiftKey) {
        e.preventDefault();
        openFind();
      } else if (e.code === "KeyG" && finding) {
        e.preventDefault();
        step(e.shiftKey ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pdfReady, finding, openFind, step]);

  const share = async () => {
    if (!file) return;
    const f = new File([file], name, { type: file.type || undefined });
    try {
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: name });
      else await navigator.share({ title: name });
    } catch {
      /* closed */
    }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const sub = show === "pdf" ? (page ? t("thread.pdf.pageOf", { n: page.n, count: page.count }) : "") : details;

  const field = (inline: boolean) => <FindField value={query} onChange={setQuery} found={found} onStep={step} inputRef={findRef} inline={inline} />;
  const searchable = show === "pdf" && !failed;

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={show === "pdf" ? t("thread.pdf.label", { name }) : t("thread.doc.viewerLabel", { name })}
      className="fixed inset-0 z-[80] flex flex-col bg-background"
      custom={origin}
      variants={grow}
      initial="away"
      animate="here"
      exit="away"
      style={{ transformOrigin: "0 0" }}
      onPointerDown={keepInside}
      onContextMenu={keepInside}
      onClick={keepInside}
    >
      <header ref={headRef} className="glass-strong relative z-10 border-x-0! border-t-0! px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
        <AnimatePresence initial={false} mode="popLayout">
          {finding && !desktop ? (
            // On a phone the field takes the title's place, with a way back at the start and the steps at the end, as
            // WhatsApp's own search in a chat on Android.
            <motion.div key="find" {...headerSwap} className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
              <IconButton label={t("thread.pdf.find.close")} icon={BackChevron} mirror tone="ghost" iconSize={21} onClick={closeFind} />
              {field(false)}
              <div className="flex items-center gap-1">
                <IconButton label={t("thread.pdf.find.previous")} icon={ChevronUp} tone="ghost" iconSize={21} disabled={!found?.total} onClick={() => step(-1)} />
                <IconButton label={t("thread.pdf.find.next")} icon={ChevronDown} tone="ghost" iconSize={21} disabled={!found?.total} onClick={() => step(1)} />
              </div>
            </motion.div>
          ) : (
            <motion.div key="view" {...headerSwap} className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
              <button type="button" onClick={onClose} aria-label={t("common.close")} className="bar-button hit-area relative grid size-11 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 active:scale-[0.92]">
                <X size={21} strokeWidth={1.8} />
              </button>
              <div className="flex min-w-0 justify-center">
                {pdfReady ? (
                  // The name and the page count are also the way to the pages: a tap shows them all.
                  <button
                    type="button"
                    onClick={openPages}
                    aria-haspopup="dialog"
                    className="hit-area relative flex max-w-full min-w-0 flex-col items-center rounded-[12px] px-2 py-0.5 transition-[background-color,transform] duration-150 hover:bg-foreground/[0.065] active:scale-[0.96] active:bg-foreground/[0.1]"
                  >
                    <span dir="auto" className="max-w-full truncate text-[15px] leading-tight font-semibold">{name}</span>
                    <span className="flex h-4 max-w-full items-center gap-0.5 text-[12px] leading-4 text-muted-foreground tabular-nums">
                      <span className="truncate">{sub}</span>
                      <ChevronDown size={12} strokeWidth={2.2} aria-hidden className="shrink-0" />
                    </span>
                  </button>
                ) : (
                  <div className="min-w-0 text-center">
                    <p dir="auto" className="truncate text-[15px] leading-tight font-semibold">{name}</p>
                    <p className="h-4 truncate text-[12px] leading-4 text-muted-foreground tabular-nums">{sub}</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1">
                {/* On a computer the field opens in the header beside the buttons, and the title stays. */}
                <AnimatePresence initial={false}>
                  {finding && desktop && (
                    <motion.div key="field" initial={{ width: 0, opacity: 0 }} animate={{ width: 316, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring} className="flex shrink-0 justify-end overflow-hidden">
                      {field(true)}
                    </motion.div>
                  )}
                </AnimatePresence>
                {searchable && (
                  <IconButton
                    data-find-open
                    label={t("thread.pdf.find.open")}
                    icon={Search}
                    tone="ghost"
                    iconSize={19}
                    disabled={!pdfReady}
                    aria-pressed={desktop ? finding : undefined}
                    className={finding ? "bg-foreground/[0.07]" : undefined}
                    onClick={() => (finding ? closeFind() : openFind())}
                  />
                )}
                {searchable && desktop && <IconButton label={t("thread.pdf.pages.show")} icon={LayoutGrid} tone="ghost" iconSize={19} disabled={!pdfReady} aria-haspopup="dialog" onClick={openPages} />}
                {canShare && show !== "card" && (
                  <button type="button" onClick={() => void share()} disabled={!file} aria-label={t("thread.pdf.share")} className="bar-button hit-area relative grid size-11 place-items-center rounded-full text-foreground transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] disabled:opacity-40">
                    <Share size={19} strokeWidth={1.8} />
                  </button>
                )}
                <a href={src} download={name} aria-label={t("thread.doc.download")} className="bar-button hit-area relative grid size-11 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 active:scale-[0.92]">
                  <Download size={19} strokeWidth={1.8} />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {failed ? (
        <Trouble src={src} name={name} text={show === "pdf" ? t("thread.pdf.cantOpen") : t("thread.doc.cantRead")} />
      ) : show === "pdf" ? (
        <PdfBody file={file} onPage={setPage} onFail={fail} onText={setText} api={pdf} finding={finding} query={finding ? query : ""} onFound={setFound} spot={finding ? null : spot} pagesOpen={pagesOpen} onPages={openPages} onPagesClose={closePages} />
      ) : show === "text" || show === "table" ? (
        <TextBody file={file} table={show === "table" ? (ext === "TSV" ? "\t" : ",") : null} json={ext === "JSON"} />
      ) : show === "image" ? (
        <ImageBody file={file} name={name} />
      ) : (
        <CardBody src={src} name={name} ext={ext} color={color} details={details} />
      )}

      {/* Copy text, once a PDF's words are read: in the foot's start corner, clear of the page count in the middle and of
          the zoom buttons at the end. Its icon pops to a tick and its words change for a moment when it has copied. */}
      <AnimatePresence>
        {show === "pdf" && text && !failed && !finding && !asking && (
          <motion.button
            key="copy-text"
            type="button"
            onClick={copyText}
            data-copy-text
            className="glass-strong absolute start-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] z-10 inline-flex h-10 items-center gap-2 rounded-full ps-3.5 pe-4 text-[13.5px] font-semibold transition-transform active:scale-[0.96]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={spring}
          >
            <motion.span
              key={copied ? "done" : "idle"}
              aria-hidden
              initial={reduce ? false : { opacity: 0, transform: "scale(0.4)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              transition={reduce ? { duration: 0 } : popSpring}
              className="inline-flex"
            >
              {copied ? <Check size={16} strokeWidth={2.4} /> : <Copy size={16} strokeWidth={1.9} />}
            </motion.span>
            <span>{copied ? t("thread.pdf.textCopied") : copied === false ? t("thread.pdf.copyFailed") : t("thread.pdf.copyText")}</span>
          </motion.button>
        )}
      </AnimatePresence>
      {pdfReady && file && !finding && <AskBar file={file} open={asking} onOpen={setAsking} onSpot={setSpot} />}
      <span role="status" className="sr-only">
        {copied === true ? t("thread.pdf.textCopied") : copied === false ? t("thread.pdf.copyFailed") : ""}
      </span>

      <motion.div ref={ghostRef} variants={ghost} aria-hidden className="pointer-events-none absolute top-0 left-0 z-30" />
    </motion.div>
  );
}

// Ask this PDF: a pill at the foot that opens into a field; the answer stands over it in large letters while the pages move to
// where it says so, a highlighter drawn over the words (PdfBody's spot). It is read and found on this device (lib/pdf-ask.ts).
function AskBar({ file, open, onOpen, onSpot }: { file: Blob; open: boolean; onOpen: (on: boolean) => void; onSpot: (s: Spot | null) => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<Spot[] | null>(null);
  const [k, setK] = useState(0);
  const [picture, setPicture] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const words = useRef<Promise<PdfPageWords[]> | null>(null);
  const close = useCallback(() => {
    onOpen(false);
    setSaid(null);
    setQ("");
    onSpot(null);
  }, [onOpen, onSpot]);
  useLayer(open, close);
  const start = () => {
    onOpen(true);
    words.current ??= file.arrayBuffer().then(wordsOfPdf);
    words.current.then((w) => setPicture(!hasWords(w))).catch(() => (words.current = null));
  };
  const ask = async () => {
    const asked = q.trim();
    if (!asked || busy || picture) return;
    setBusy(true);
    try {
      words.current ??= file.arrayBuffer().then(wordsOfPdf);
      const hits = await findInPdfs(asked, [{ name: "", pages: await words.current }]);
      const spots = hits.map((h) => ({ ...h, page: h.page + 1 }));
      setSaid(spots);
      setK(0);
      onSpot(spots[0] ?? null);
      input.current?.blur();
    } catch {
      words.current = null;
      setSaid([]);
    } finally {
      setBusy(false);
    }
  };
  const go = (by: 1 | -1) => {
    const next = said?.[k + by];
    if (!next) return;
    setK(k + by);
    onSpot(next);
  };
  const now = said?.[k];
  const line = picture ? t("thread.pdf.askPicture") : said && !now ? t("thread.pdf.askNone") : null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-end gap-2 px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] md:pe-[76px]">
      <AnimatePresence mode="popLayout">
        {open && (now || line) && (
          <motion.div
            key={line ?? `${k}.${now?.text}`}
            data-ask-said
            aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.14 } }}
            transition={spring}
            className="glass-strong pointer-events-auto flex w-full max-w-[460px] items-center gap-2 rounded-[24px] py-3 ps-4.5 pe-2.5"
          >
            {line || !now ? (
              <p className="py-0.5 text-[15.5px] font-medium">{line}</p>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p dir="auto" className={cn("[overflow-wrap:anywhere]", now.answer ? "text-[23px] leading-[1.2] font-semibold tracking-[-0.025em]" : "line-clamp-3 text-[15.5px] leading-[1.36] font-medium")}>
                    {asAnswer(now.answer) || (now.sure ? now.text : t("thread.ai.pdfClosest"))}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground tabular-nums">{t("thread.pdf.pages.page", { n: format.number(now.page) })}</p>
                </div>
                {said.length > 1 && (
                  <div className="flex shrink-0">
                    <IconButton label={t("thread.pdf.find.previous")} icon={ChevronUp} tone="ghost" iconSize={20} disabled={k === 0} onClick={() => go(-1)} />
                    <IconButton label={t("thread.pdf.find.next")} icon={ChevronDown} tone="ghost" iconSize={20} disabled={k === said.length - 1} onClick={() => go(1)} />
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.form
        layout={!reduce}
        transition={spring}
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
        style={{ borderRadius: 26 }}
        className={cn("glass-strong pointer-events-auto flex items-center overflow-hidden", open ? "h-[52px] w-full max-w-[460px] ps-1.5 pe-1.5" : "h-11")}
      >
        {open ? (
          <>
            <IconButton label={t("common.close")} icon={X} tone="ghost" size="sm" iconSize={18} onClick={close} />
            <input
              ref={input}
              autoFocus
              data-focus-free
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("thread.pdf.ask")}
              aria-label={t("thread.pdf.ask")}
              enterKeyHint="search"
              autoComplete="off"
              dir="auto"
              className="min-w-0 flex-1 bg-transparent px-2 text-[16px] outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" disabled={!q.trim() || busy || picture} aria-label={t("thread.composer.send")} className={cn("grid size-10 shrink-0 place-items-center rounded-full transition-transform duration-150 active:scale-90", q.trim() ? "metal" : "bg-foreground/[0.07] text-muted-foreground")}>
              {busy ? <Spinner size={16} /> : <Send size={17} strokeWidth={2} className="rtl:-scale-x-100" />}
            </button>
          </>
        ) : (
          <button type="button" data-ask-open onClick={start} className="flex h-full items-center gap-2 ps-4 pe-4.5 text-[14.5px] font-semibold transition-transform duration-150 active:scale-[0.97]">
            <Sparkles size={17} strokeWidth={2} aria-hidden />
            {t("thread.pdf.ask")}
          </button>
        )}
      </motion.form>
    </div>
  );
}

// The find field: the words to look for, and how many were found. On a computer (`inline`) the steps to the previous and
// next match sit inside it; on a phone they're header buttons beside it, at a finger's size. Enter is the next match,
// Shift+Enter the one before. A search that finds nothing turns the field's edge to the error colour, as a browser's does.
function FindField({ value, onChange, found, onStep, inputRef, inline }: { value: string; onChange: (v: string) => void; found: Found | null; onStep: (by: 1 | -1) => void; inputRef: RefObject<HTMLInputElement | null>; inline: boolean }) {
  const { t } = useI18n();
  const asked = !!value.trim();
  const none = asked && !!found && !found.busy && found.total === 0;
  return (
    <div
      data-invalid={none ? "true" : undefined}
      // A press on the field's edge or its glass puts the caret in it, as a label would.
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button, input")) return;
        e.preventDefault();
        inputRef.current?.focus();
      }}
      data-search-field
      className={cn("search-field flex h-10 min-w-0 items-center gap-2 rounded-full ps-3.5", inline ? "w-[316px] shrink-0 pe-1" : "pe-3")}
    >
      <Search size={16} aria-hidden className="shrink-0 text-muted-foreground" />
      <input
        ref={inputRef}
        autoFocus
        data-focus-free
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          onStep(e.shiftKey ? -1 : 1);
        }}
        placeholder={t("thread.pdf.find.placeholder")}
        aria-label={t("thread.pdf.find.label")}
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
      />
      {asked && <FindCount found={found} />}
      {inline && (
        <span className="flex shrink-0 items-center">
          <IconButton label={t("thread.pdf.find.previous")} icon={ChevronUp} tone="ghost" size="sm" iconSize={18} disabled={!found?.total} onClick={() => onStep(-1)} />
          <IconButton label={t("thread.pdf.find.next")} icon={ChevronDown} tone="ghost" size="sm" iconSize={18} disabled={!found?.total} onClick={() => onStep(1)} />
        </span>
      )}
    </div>
  );
}

// "3 of 12" (or "No matches"). It is read out once the count is final, not at every page counted on the way; while
// pages are still being read it sits a shade lighter.
function FindCount({ found }: { found: Found | null }) {
  const { t } = useI18n();
  if (!found || (found.busy && !found.total)) {
    return (
      <span className="shrink-0 text-muted-foreground">
        <Spinner size={13} />
        <span className="sr-only">{t("thread.pdf.find.searching")}</span>
      </span>
    );
  }
  return (
    <span data-find-count aria-live={found.busy ? "off" : "polite"} className={cn("shrink-0 text-[12px] whitespace-nowrap text-muted-foreground tabular-nums transition-opacity duration-150", found.busy && "opacity-60")}>
      {found.total ? t(found.more ? "thread.pdf.find.countMore" : "thread.pdf.find.count", { n: Math.max(1, found.at + 1), count: found.total }) : t("thread.pdf.find.none")}
    </span>
  );
}

// ----- What's shown -----

function Trouble({ src, name, text }: { src: string; name: string; text: string }) {
  const { t, dir } = useI18n();
  return (
    <div className="grid min-h-0 flex-1 place-items-center p-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <p dir={dir} className="text-[15px] text-muted-foreground">{text}</p>
        <a href={src} download={name} className="metal inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold">
          <Download size={16} /> {t("thread.doc.download")}
        </a>
      </div>
    </div>
  );
}

// Words: read as text (the start of a very long file), a table for comma- or tab-separated rows, JSON laid out.
function TextBody({ file, table, json }: { file: Blob | null; table: string | null; json: boolean }) {
  const { t, dir } = useI18n();
  const [text, setText] = useState<string | null>(null);
  const cut = !!file && file.size > TEXT_MAX;
  useEffect(() => {
    if (!file) return;
    let live = true;
    void file
      .slice(0, TEXT_MAX)
      .text()
      .then((s) => {
        if (!live) return;
        if (json && !cut) {
          try {
            return setText(JSON.stringify(JSON.parse(s), null, 2));
          } catch {
            /* as it is */
          }
        }
        setText(s);
      });
    return () => {
      live = false;
    };
  }, [file, json, cut]);
  const rows = useMemo(() => (text !== null && table ? parseRows(text, table).slice(0, ROWS_MAX) : null), [text, table]);
  if (text === null) return <Skeleton kind="lines" className="flex-1" />;
  return (
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3">
      <Paper>
        {cut && <p dir={dir} className="mb-3 text-[12.5px] text-muted-foreground">{t("thread.doc.cutShort")}</p>}
        {rows ? (
          <div className="overflow-x-auto">
            <table className="border-collapse text-[13px] leading-snug">
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className={i === 0 ? "font-semibold" : undefined}>
                    {row.map((cell, j) => (
                      <td key={j} dir="auto" className="border border-black/[0.08] px-2 py-1 align-top whitespace-pre-wrap text-[#1f1d1a]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <pre dir="auto" className="font-mono text-[12.5px] leading-[1.55] break-words whitespace-pre-wrap text-[#1f1d1a] select-text">{text}</pre>
        )}
      </Paper>
    </div>
  );
}

// Rows of comma- (or tab-) separated values, with quoted cells that hold the separator or a new line.
function parseRows(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      if (rows.length > ROWS_MAX) return rows;
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

// A white sheet of paper for words.
function Paper({ children }: { children: ReactNode }) {
  return <div className="mx-auto min-h-[60vh] w-full max-w-[860px] rounded-[6px] bg-white px-5 py-6 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.06)]">{children}</div>;
}

function ImageBody({ file, name }: { file: Blob | null; name: string }) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  if (!url) return <Skeleton kind="block" className="min-h-0 flex-1 p-3" />;
  return (
    <div className="grid min-h-0 flex-1 place-items-center overflow-auto p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={name} className="max-h-full max-w-full rounded-[6px] object-contain shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)]" />
    </div>
  );
}

// A file Parley can't show: its card, large, and the ways to open or keep it.
function CardBody({ src, name, ext, color, details }: { src: string; name: string; ext: string; color?: string; details: string }) {
  const { t, dir } = useI18n();
  return (
    <div className="grid min-h-0 flex-1 place-items-center overflow-auto p-6">
      <div className="flex max-w-[340px] flex-col items-center text-center">
        <span
          className={cn("relative grid h-[118px] w-[96px] place-items-center rounded-[20px] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.5)]", !color && "metal")}
          style={color ? { background: color, color: "#fff" } : undefined}
        >
          <FileText size={40} strokeWidth={1.5} className={ext ? "-mt-5" : undefined} />
          {ext && <span className="absolute inset-x-0 bottom-[16px] text-center text-[15px] leading-none font-bold tracking-[0.04em]">{ext}</span>}
        </span>
        <p dir="auto" className="mt-5 text-[18px] leading-snug font-semibold [overflow-wrap:anywhere]">{name}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{details}</p>
        <p dir={dir} className="mt-4 text-[14px] leading-snug text-muted-foreground">{t("thread.doc.noPreview")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <a href={src} target="_blank" rel="noreferrer" className="metal inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96]">
            <ExternalLink size={17} strokeWidth={1.9} /> {t("thread.doc.openElsewhere")}
          </a>
          <a href={src} download={name} className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96]">
            <Download size={17} strokeWidth={1.9} /> {t("thread.doc.download")}
          </a>
        </div>
      </div>
    </div>
  );
}

// ----- A PDF's words -----

// Finding ignores case and accents: the page's words and the search are both folded the same way. Each letter is taken
// apart into its base and its marks (NFKD, which also spells out ligatures like "ﬁ" and full-width letters) and lower
// cased, and the accents are dropped: Latin, Greek and Cyrillic diacritics, Arabic vowel marks, Hebrew points. The
// vowel signs of Indian scripts are letters in their own right and stay. Any run of spaces or line breaks is one space,
// so a phrase is found across the end of a line, and invisible marks (soft hyphens, zero-width spaces) are dropped.
const DROP = /[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f\u0591-\u05c7\u064b-\u065f\u0670\u00ad\u200b\u2060\ufeff]/;
const SPACE = /\s/;
// Curly quotes and long dashes are found by the plain ones a keyboard types (and a phone's smart quotes by the plain).
const PLAIN: Record<string, string> = { "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'", "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"', "‐": "-", "‑": "-", "‒": "-", "–": "-", "—": "-", "―": "-", "−": "-" };
// For each folded letter, `from` holds where it came from in the words as written, to mark a match on the page.
function fold(s: string, keepMap = false): { text: string; from: number[] } {
  let text = "";
  const from: number[] = [];
  let space = true;
  for (let i = 0; i < s.length; ) {
    const cp = s.codePointAt(i)!;
    const len = cp > 0xffff ? 2 : 1;
    if (cp < 128) {
      if (cp === 32 || (cp >= 9 && cp <= 13)) {
        if (!space) {
          text += " ";
          if (keepMap) from.push(i);
          space = true;
        }
      } else {
        text += cp >= 65 && cp <= 90 ? String.fromCharCode(cp + 32) : s[i];
        if (keepMap) from.push(i);
        space = false;
      }
    } else {
      const ch = s.slice(i, i + len);
      if (DROP.test(ch)) {
        // An invisible mark (a soft hyphen, a zero-width space) or a lone accent: nothing to find.
      } else if (PLAIN[ch]) {
        text += PLAIN[ch];
        if (keepMap) from.push(i);
        space = false;
      } else if (SPACE.test(ch)) {
        if (!space) {
          text += " ";
          if (keepMap) from.push(i);
          space = true;
        }
      } else {
        for (const c of ch.normalize("NFKD").toLowerCase()) {
          if (DROP.test(c)) continue;
          text += c;
          if (keepMap) for (let k = 0; k < c.length; k++) from.push(i);
          space = false;
        }
      }
    }
    i += len;
  }
  return { text, from };
}

const isText = (item: TextContent["items"][number]): item is TextItem => "str" in item;

// A page's words as pdf.js reads them (runs of text, each with its place), joined into one line of text with a space at
// each line's end, and folded for finding.
function joinItems(items: TextContent["items"]): { raw: string; starts: number[] } {
  let raw = "";
  const starts: number[] = [];
  for (const item of items) {
    starts.push(raw.length);
    if (!isText(item)) continue;
    raw += item.str;
    if (item.hasEOL) raw += "\n";
  }
  return { raw, starts };
}

// One page's words in full, for drawing them and marking matches: kept only for pages near the screen.
type PageText = {
  proxy: PDFPageProxy;
  content: TextContent;
  raw: string;
  starts: number[];
  folded: string;
  from: number[];
  // The page's turn from PDF points to its shown place at 1x (pdf.js's viewport transform), and its size there.
  vt: number[];
  w: number;
  h: number;
};

// How many pages' words are held in full at once; finding keeps only the folded text, a few bytes a letter, for every page.
const KEEP_PAGES = 16;

// A PDF's words, read from pdf.js's worker as they're needed. The folded text of every page is kept once read, so a
// second search (or the next letter typed) doesn't read the document again.
class Words {
  private readonly pages = new Map<number, Promise<PageText>>();
  private readonly texts = new Map<number, Promise<string>>();
  private readonly doc: PDFDocumentProxy;
  constructor(doc: PDFDocumentProxy) {
    this.doc = doc;
  }
  // Pages count from 0 here. The pages asked for least recently are let go of first.
  page(i: number): Promise<PageText> {
    const held = this.pages.get(i);
    if (held) {
      this.pages.delete(i);
      this.pages.set(i, held);
      return held;
    }
    const next = (async () => {
      const proxy = await this.doc.getPage(i + 1);
      const content = await proxy.getTextContent();
      const { raw, starts } = joinItems(content.items);
      const { text, from } = fold(raw, true);
      const vp = proxy.getViewport({ scale: 1 });
      return { proxy, content, raw, starts, folded: text, from, vt: vp.transform, w: vp.width, h: vp.height };
    })();
    this.pages.set(i, next);
    // A page that couldn't be read is tried again next time.
    void next.catch(() => this.pages.delete(i));
    while (this.pages.size > KEEP_PAGES) this.pages.delete(this.pages.keys().next().value!);
    if (!this.texts.has(i)) this.texts.set(i, next.then((p) => p.folded, () => ""));
    return next;
  }
  // A page's folded text alone: what finding reads. A page that can't be read has no words.
  folded(i: number): Promise<string> {
    let text = this.texts.get(i);
    if (!text) {
      text = this.doc
        .getPage(i + 1)
        .then((p) => p.getTextContent())
        .then((c) => fold(joinItems(c.items).raw).text, () => "");
      this.texts.set(i, text);
    }
    return text;
  }
}

// A match: where it starts and ends in its page's folded text.
type Hit = { s: number; e: number };
// Which match is shown: its page (from 0) and its place among that page's matches.
type Cursor = { page: number; k: number };
const NONE: Hit[] = [];
// A search for one letter in a long document could find hundreds of thousands; past this many it stops counting.
const HITS_MAX = 5000;

function findIn(text: string, needle: string, room: number): Hit[] {
  const out: Hit[] = [];
  for (let at = text.indexOf(needle); at !== -1 && out.length < room; at = text.indexOf(needle, at + needle.length)) out.push({ s: at, e: at + needle.length });
  return out;
}

// The next match after (or before) the one shown, on to the next page that has any, round from the end to the start.
function stepFrom(all: Hit[][], c: Cursor, by: 1 | -1): Cursor {
  const k = c.k + by;
  if (k >= 0 && k < all[c.page].length) return { page: c.page, k };
  const n = all.length;
  for (let i = 1; i <= n; i++) {
    const p = (((c.page + by * i) % n) + n) % n;
    const count = all[p].length;
    if (count) return { page: p, k: by > 0 ? 0 : count - 1 };
  }
  return c;
}

// A share of the page: left, top, width and height, each from 0 to 1, so a mark keeps its place at any zoom.
type Box = { x: number; y: number; w: number; h: number };

// How far along a run of text a letter starts, measured in the run's own font family, the way pdf.js stretches the run's
// see-through words to fit, so a mark lines up with what a selection covers.
let ruler: CanvasRenderingContext2D | null = null;
function along(str: string, at: number, family: string): number {
  if (at <= 0) return 0;
  if (at >= str.length) return 1;
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return at / str.length;
  ruler.font = `40px ${family || "sans-serif"}`;
  const whole = ruler.measureText(str).width;
  return whole > 0 ? ruler.measureText(str.slice(0, at)).width / whole : at / str.length;
}

// The box around letters a to b of one run, from its place on the page (the run's matrix: along the line, and up).
function runBox(pt: PageText, item: TextItem, a: number, b: number): Box {
  const [ta, tb, tc, td, te, tf] = item.transform as number[];
  const style = pt.content.styles[item.fontName];
  let f0 = along(item.str, a, style?.fontFamily);
  let f1 = along(item.str, b, style?.fontFamily);
  if (item.dir === "rtl") [f0, f1] = [1 - f1, 1 - f0];
  const sx = Math.hypot(ta, tb) || 1;
  const fh = Math.hypot(tc, td) || item.height || 1;
  const [ux, uy, vx, vy] = [ta / sx, tb / sx, tc / fh, td / fh];
  const up = style && style.ascent > 0 && style.ascent < 2 ? style.ascent : 0.8;
  const down = style && style.descent < 0 && style.descent > -1 ? style.descent : -0.2;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const f of [f0, f1]) {
    const bx = te + ux * item.width * f;
    const by = tf + uy * item.width * f;
    for (const v of [up, down]) {
      const x = bx + vx * fh * v;
      const y = by + vy * fh * v;
      xs.push(pt.vt[0] * x + pt.vt[2] * y + pt.vt[4]);
      ys.push(pt.vt[1] * x + pt.vt[3] * y + pt.vt[5]);
    }
  }
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: x0 / pt.w, y: y0 / pt.h, w: (x1 - x0) / pt.w, h: (y1 - y0) / pt.h };
}

// The boxes a match covers on its page: one for each run it falls in, joined where runs sit side by side on one line.
function hitBoxes(pt: PageText, hit: Hit): Box[] {
  const rs = pt.from[hit.s];
  const last = pt.from[hit.e - 1];
  if (rs === undefined || last === undefined) return [];
  const code = pt.raw.charCodeAt(last);
  const re = last + (code >= 0xd800 && code <= 0xdbff ? 2 : 1);
  const out: Box[] = [];
  const items = pt.content.items;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!isText(item)) continue;
    const st = pt.starts[i];
    const en = st + item.str.length;
    if (en <= rs) continue;
    if (st >= re) break;
    const a = Math.max(rs, st) - st;
    const b = Math.min(re, en) - st;
    if (b <= a) continue;
    const box = runBox(pt, item, a, b);
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.y - box.y) < prev.h * 0.35 && Math.abs(prev.h - box.h) < prev.h * 0.35 && box.x <= prev.x + prev.w + 0.01 && box.x + box.w >= prev.x) {
      const x = Math.min(prev.x, box.x);
      const y = Math.min(prev.y, box.y);
      out[out.length - 1] = { x, y, w: Math.max(prev.x + prev.w, box.x + box.w) - x, h: Math.max(prev.y + prev.h, box.y + box.h) - y };
    } else out.push(box);
  }
  return out;
}

// A mark a little larger than the letters, so it reads as a highlighter's stroke rather than a box cut to the glyphs.
const boxStyle = (b: Box): CSSProperties => ({ left: `calc(${b.x * 100}% - 1.5px)`, top: `calc(${b.y * 100}% - 1px)`, width: `calc(${b.w * 100}% + 3px)`, height: `calc(${b.h * 100}% + 2px)` });

// A moment for the screen between pages of a long search, so typing and scrolling stay smooth while it runs.
const breathe = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

// ----- A PDF -----

function PdfBody({
  file,
  onPage,
  onFail,
  onText,
  api,
  finding,
  query,
  onFound,
  spot,
  pagesOpen,
  onPages,
  onPagesClose,
}: {
  file: Blob | null;
  onPage: (p: { n: number; count: number }) => void;
  onFail: () => void;
  onText: (text: string) => void;
  api: RefObject<PdfApi | null>;
  finding: boolean;
  query: string;
  onFound: (found: Found | null) => void;
  spot: Spot | null;
  pagesOpen: boolean;
  onPages: () => void;
  onPagesClose: () => void;
}) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [counting, setCounting] = useState(false);
  // The page in the middle of the screen, for a search to start from without waiting on a render.
  const pageRef = useRef(1);
  const words = useMemo(() => (doc ? new Words(doc) : null), [doc]);

  // pdf.js reads the file. Each page's shape is read up front (cheap), so the column has its full height before anything
  // is drawn and the scroll never jumps.
  useEffect(() => {
    if (!file) return;
    let live = true;
    let task: { destroy: () => Promise<void> } | null = null;
    void (async () => {
      try {
        const m = await pdfjs();
        const loading = m.getDocument({ data: new Uint8Array(await file.arrayBuffer()), enableXfa: false });
        task = loading;
        const loaded = await loading.promise;
        const shapes: Size[] = [];
        for (let i = 1; i <= loaded.numPages; i++) {
          const v = (await loaded.getPage(i)).getViewport({ scale: 1 });
          shapes.push({ w: v.width, h: v.height });
        }
        if (!live) return;
        setSizes(shapes);
        setDoc(loaded);
        onPage({ n: 1, count: shapes.length });
      } catch {
        if (live) onFail();
      }
    })();
    return () => {
      live = false;
      void task?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  // The PDF's words, read once the first pages are drawn, so Copy text has them at hand when tapped: some phones only let
  // the clipboard be written within the tap itself, with no reading in between.
  useEffect(() => {
    if (!doc) return;
    let live = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        const pages: string[] = [];
        for (let i = 1; i <= doc.numPages; i++) {
          if (!live) return;
          pages.push(pageText((await (await doc.getPage(i)).getTextContent()).items));
        }
        const text = pages.filter(Boolean).join("\n\n");
        if (live && text) onText(text);
      })().catch(() => {
        // Closed while reading, or a page pdf.js can't read: no Copy text.
      });
    }, 400);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  // pdf.js measures words with hidden canvases it adds to the page; they go when the viewer does.
  useEffect(
    () => () => {
      void pdfjsLoaded()?.then((m) => m.TextLayer.cleanup());
    },
    [],
  );

  // The column's width: the screen's, less the margins, up to a comfortable reading width on a computer.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.min(el.clientWidth - PAD * 2, 860));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  // Zooms about a point on screen (the fingers' middle, the tap, or the middle of the view), keeping that point still.
  // `glide`: a double tap or a key, which jumps: the pages are laid out at the new size at once, then drawn from the old
  // size to it about the same point (a transform, on the compositor). A pinch has shown the new size under the fingers
  // already; its own transform is held until the new size is laid out, in the same frame, so nothing flashes back between.
  const pending = useRef<{ x: number; y: number; ratio: number; glide: boolean } | null>(null);
  const pendingAt = useRef({ px: 0, py: 0 });
  const zoomTo = useCallback((next: number, at?: { x: number; y: number }, glide = true) => {
    const el = scrollRef.current;
    if (!el) return;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    if (Math.abs(z - zoomRef.current) < 0.001) {
      const content = contentRef.current;
      if (content) content.style.transform = "";
      return;
    }
    const r = el.getBoundingClientRect();
    const px = (at?.x ?? r.left + r.width / 2) - r.left;
    const py = (at?.y ?? r.top + r.height / 2) - r.top;
    pending.current = { x: el.scrollLeft + px, y: el.scrollTop + py, ratio: z / zoomRef.current, glide };
    pendingAt.current = { px, py };
    setZoom(z);
  }, []);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const p = pending.current;
    if (!el || !p) return;
    pending.current = null;
    el.scrollLeft = p.x * p.ratio - pendingAt.current.px;
    el.scrollTop = p.y * p.ratio - pendingAt.current.py;
    const content = contentRef.current;
    if (!content) return;
    content.style.transform = "";
    if (!p.glide || motionReduced()) return;
    content.style.transformOrigin = `${el.scrollLeft + pendingAt.current.px}px ${el.scrollTop + pendingAt.current.py}px`;
    content.animate([{ transform: `scale(${1 / p.ratio})` }, { transform: "scale(1)" }], { duration: 300, easing: "cubic-bezier(0.2, 0, 0, 1)" });
  }, [zoom]);

  // + and − zoom on a computer, except while typing (a search for "-" mustn't zoom out).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || (e.target as HTMLElement | null)?.closest?.("input, textarea, [contenteditable='true']")) return;
      if (e.key === "+" || e.key === "=") zoomTo(zoomRef.current * 1.25);
      if (e.key === "-") zoomTo(zoomRef.current / 1.25);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomTo]);

  // Selecting words with a drag: while the press lasts, the end marker under each page's words covers the whole page
  // (globals.css, .pdf-text.selecting), and it goes back when the press ends anywhere.
  useEffect(() => {
    const done = () => {
      for (const el of document.querySelectorAll(".pdf-text.selecting")) el.classList.remove("selecting");
    };
    window.addEventListener("pointerup", done);
    window.addEventListener("pointercancel", done);
    return () => {
      window.removeEventListener("pointerup", done);
      window.removeEventListener("pointercancel", done);
    };
  }, []);

  // Pinch: two fingers scale the column live (a transform, so nothing redraws mid-gesture); on release the zoom is set
  // and the pages are drawn again at the new size. A double tap goes to 2.5x at the tap, or back to fit. Only quick,
  // still touches count as taps, so lifting the finger after a press and hold (to select words) isn't half a double tap.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d0: number; mid: { x: number; y: number }; scale: number } | null>(null);
  const lastTap = useRef<{ x: number; y: number; at: number } | null>(null);
  const press = useRef<{ x: number; y: number; at: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).closest(".pdf-text")?.classList.add("selecting");
    if (e.pointerType !== "touch") return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    press.current = pointers.current.size === 1 ? { x: e.clientX, y: e.clientY, at: performance.now() } : null;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d0: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, scale: 1 };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = pinch.current;
    const content = contentRef.current;
    const el = scrollRef.current;
    if (!p || pointers.current.size < 2 || !content || !el) return;
    const [a, b] = [...pointers.current.values()];
    const z = zoomRef.current;
    p.scale = Math.min(MAX_ZOOM / z, Math.max(MIN_ZOOM / z, Math.hypot(a.x - b.x, a.y - b.y) / p.d0));
    const r = el.getBoundingClientRect();
    content.style.transformOrigin = `${el.scrollLeft + p.mid.x - r.left}px ${el.scrollTop + p.mid.y - r.top}px`;
    content.style.transform = `scale(${p.scale})`;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    const p = pinch.current;
    if (p && pointers.current.size < 2) {
      pinch.current = null;
      const content = contentRef.current;
      if (Math.abs(p.scale - 1) > 0.02) zoomTo(zoomRef.current * p.scale, p.mid, false);
      else if (content) content.style.transform = "";
      lastTap.current = null;
      press.current = null;
      return;
    }
    if (pointers.current.size === 0 && e.pointerType === "touch") {
      const now = performance.now();
      const down = press.current;
      press.current = null;
      if (!down || now - down.at > 300 || Math.hypot(down.x - e.clientX, down.y - e.clientY) > 12) {
        lastTap.current = null;
        return;
      }
      const prev = lastTap.current;
      if (prev && now - prev.at < 300 && Math.hypot(prev.x - e.clientX, prev.y - e.clientY) < 30) {
        zoomTo(zoomRef.current > 1.05 ? 1 : 2.5, { x: e.clientX, y: e.clientY });
        lastTap.current = null;
      } else {
        lastTap.current = { x: e.clientX, y: e.clientY, at: now };
      }
    }
  };

  // The page count shows while scrolling and fades a moment after it stops.
  const countTimer = useRef(0);
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || !sizes.length) return;
    const middle = el.scrollTop + el.clientHeight / 2;
    let y = PAD;
    let n = 1;
    for (let i = 0; i < sizes.length; i++) {
      const h = pageHeight(sizes[i], width * zoom);
      if (middle < y + h + GAP / 2) {
        n = i + 1;
        break;
      }
      y += h + GAP;
      n = i + 1;
    }
    pageRef.current = n;
    setPage(n);
    onPage({ n, count: sizes.length });
    setCounting(true);
    window.clearTimeout(countTimer.current);
    countTimer.current = window.setTimeout(() => setCounting(false), 1200);
  };

  // ----- Find in document -----

  // Matches by page (pages not yet read have none), the one shown, whether pages are still being read, and whether the
  // count stopped at its limit.
  const [hits, setHits] = useState<Hit[][] | null>(null);
  const [cur, setCur] = useState<Cursor | null>(null);
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const hitsRef = useRef(hits);
  useEffect(() => {
    hitsRef.current = hits;
  }, [hits]);

  // The words whose search ran to the end, so the same words again (a space typed after them) don't search again.
  const settled = useRef("");

  // The search runs a moment after typing stops, page by page from the one being read, round to the start: the first
  // match is the next one on from where the reader is, shown as soon as it's found, while the rest are counted. Pages
  // are read a few ahead of the one being searched, and between pages the screen gets its turn, so a long document
  // never holds up typing or scrolling. A change of words drops the search under way: only the newest one shows.
  useEffect(() => {
    if (!doc || !words) return;
    const needle = fold(query).text.trim();
    let live = true;
    const run = async () => {
      if (needle && needle === settled.current) return;
      settled.current = "";
      if (!needle) {
        setHits(null);
        setCur(null);
        setBusy(false);
        setMore(false);
        return;
      }
      const n = doc.numPages;
      const all = new Array<Hit[]>(n).fill(NONE);
      const start = Math.min(n - 1, Math.max(0, pageRef.current - 1));
      setHits(all.slice());
      setCur(null);
      setBusy(true);
      setMore(false);
      let total = 0;
      let first = true;
      let shown = performance.now();
      let slice = shown;
      for (let i = 0; i < n; i++) {
        const p = (start + i) % n;
        for (let ahead = 1; ahead <= 3 && i + ahead < n; ahead++) void words.folded((start + i + ahead) % n);
        const text = await words.folded(p);
        if (!live) return;
        const list = findIn(text, needle, HITS_MAX - total);
        if (list.length) {
          all[p] = list;
          total += list.length;
          if (first) {
            first = false;
            setCur({ page: p, k: 0 });
            setHits(all.slice());
            shown = performance.now();
          }
        }
        if (total >= HITS_MAX) {
          setMore(true);
          break;
        }
        const now = performance.now();
        if (now - shown > 120) {
          setHits(all.slice());
          shown = now;
        }
        if (now - slice > 10) {
          await breathe();
          if (!live) return;
          slice = performance.now();
        }
      }
      setHits(all.slice());
      setBusy(false);
      settled.current = needle;
    };
    const timer = window.setTimeout(() => void run(), needle ? 140 : 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [query, doc, words]);

  // While the field is open, the pages' words are read in the background, so the first letters typed find at once.
  useEffect(() => {
    if (!finding || !doc || !words) return;
    let live = true;
    const start = pageRef.current - 1;
    void (async () => {
      for (let i = 0; i < doc.numPages && live; i++) {
        await words.folded((start + i) % doc.numPages);
        if (i % 4 === 3) await breathe();
      }
    })();
    return () => {
      live = false;
    };
  }, [finding, doc, words]);

  // Which match of how many: told to the header.
  const tally = useMemo(() => {
    if (!hits) return null;
    let total = 0;
    let at = -1;
    for (let p = 0; p < hits.length; p++) {
      if (cur && p === cur.page) at = total + cur.k;
      total += hits[p].length;
    }
    return { at, total };
  }, [hits, cur]);
  useEffect(() => {
    onFound(tally ? { ...tally, busy, more } : null);
  }, [tally, busy, more, onFound]);

  useImperativeHandle(
    api,
    () => ({
      step: (by: 1 | -1) => {
        const all = hitsRef.current;
        if (all) setCur((c) => (c ? stepFrom(all, c, by) : c));
      },
    }),
    [],
  );

  // The match shown is brought into view: left where it is if it's already well on screen (and above the keyboard),
  // otherwise placed a little above the middle. A near one glides there; a far one is jumped to, so the pages between
  // aren't all drawn on the way.
  useEffect(() => {
    if (!cur || !words) return;
    let live = true;
    void words.page(cur.page).then((pt) => {
      const el = scrollRef.current;
      const hit = hitsRef.current?.[cur.page]?.[cur.k];
      const holder = el?.querySelector<HTMLElement>(`[data-pdf-page="${cur.page + 1}"]`);
      if (!live || !el || !hit || !holder) return;
      const boxes = hitBoxes(pt, hit);
      const hr = holder.getBoundingClientRect();
      const sr = el.getBoundingClientRect();
      // Without a place for the words (a page pdf.js couldn't lay out), the page's top.
      const top = boxes.length ? Math.min(...boxes.map((b) => b.y)) : 0;
      const bottom = boxes.length ? Math.max(...boxes.map((b) => b.y + b.h)) : 0.05;
      const left = boxes.length ? Math.min(...boxes.map((b) => b.x)) : 0;
      const right = boxes.length ? Math.max(...boxes.map((b) => b.x + b.w)) : 1;
      const y0 = hr.top - sr.top + el.scrollTop + top * hr.height;
      const y1 = hr.top - sr.top + el.scrollTop + bottom * hr.height;
      const x0 = hr.left - sr.left + el.scrollLeft + left * hr.width;
      const x1 = hr.left - sr.left + el.scrollLeft + right * hr.width;
      const vv = window.visualViewport;
      const seen = Math.max(80, Math.min(el.clientHeight, (vv ? vv.offsetTop + vv.height : window.innerHeight) - sr.top));
      const margin = Math.min(64, seen * 0.15);
      let toTop = el.scrollTop;
      if (y0 < el.scrollTop + margin || y1 > el.scrollTop + seen - margin) toTop = Math.max(0, (y0 + y1) / 2 - seen * 0.4);
      let toLeft = el.scrollLeft;
      if (x0 < el.scrollLeft + 16 || x1 > el.scrollLeft + el.clientWidth - 16) toLeft = Math.max(0, (x0 + x1) / 2 - el.clientWidth / 2);
      if (toTop === el.scrollTop && toLeft === el.scrollLeft) return;
      const far = Math.abs(toTop - el.scrollTop) > el.clientHeight * 1.5;
      el.scrollTo({ top: toTop, left: toLeft, behavior: far || reduce ? "auto" : "smooth" });
    }, () => {});
    return () => {
      live = false;
    };
    // The matches are read from hitsRef: only a new match shown moves the page, not more matches counted.
  }, [cur, words, reduce]);

  // A place to show (an answer): the view moves to it, near enough to read, a little above the middle. One nearby is travelled to;
  // one far off is gone to at once, so the pages between aren't drawn on the way.
  const going = useRef<{ spot: Spot; was: DOMRect | null } | null>(null);
  const arrive = useCallback(() => {
    const g = going.current;
    const el = scrollRef.current;
    const content = contentRef.current;
    const holder = g && el?.querySelector<HTMLElement>(`[data-pdf-page="${g.spot.page}"]`);
    if (!g || !el || !holder || !content) return;
    going.current = null;
    const boxes = g.spot.mark.length ? g.spot.mark : g.spot.line;
    const mid = (a: number, b: number) => (Math.min(...boxes.map((x) => x[a])) + Math.max(...boxes.map((x) => x[a] + x[b]))) / 20000;
    const hr = holder.getBoundingClientRect();
    const sr = el.getBoundingClientRect();
    el.scrollTo({ left: hr.left - sr.left + el.scrollLeft + mid(0, 2) * hr.width - el.clientWidth / 2, top: hr.top - sr.top + el.scrollTop + mid(1, 3) * hr.height - el.clientHeight * 0.4, behavior: "auto" });
    const now = holder.getBoundingClientRect();
    if (!g.was || reduce || Math.abs(g.was.top - now.top) > el.clientHeight * 2) return;
    const k = g.was.width / now.width;
    const c = content.getBoundingClientRect();
    content.style.transformOrigin = "0 0";
    const dx = g.was.left - (c.left + (now.left - c.left) * k);
    const dy = g.was.top - (c.top + (now.top - c.top) * k);
    content.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: "translate(0px, 0px) scale(1)" }], { duration: 560, easing: "cubic-bezier(0.4, 0, 0.1, 1)" });
  }, [reduce]);
  useLayoutEffect(() => arrive(), [zoom, arrive]);
  useEffect(() => {
    if (!spot || !doc || !width) return;
    const s = sizes[spot.page - 1];
    const el = scrollRef.current;
    if (!s || !el) return;
    const boxes = spot.mark.length ? spot.mark : spot.line;
    const letter = Math.min(...boxes.map((b) => b[3])) / 10000;
    const long = (Math.max(...boxes.map((b) => b[0] + b[2])) - Math.min(...boxes.map((b) => b[0]))) / 10000;
    const wide = Math.min(Math.max(14.5 / (letter * (s.h / s.w)), width), (el.clientWidth * 0.9) / Math.max(long, 0.01));
    const z = Math.min(2, Math.max(1, wide / width));
    going.current = { spot, was: el.querySelector(`[data-pdf-page="${spot.page}"]`)?.getBoundingClientRect() ?? null };
    if (Math.abs(z - zoomRef.current) < 0.001) arrive();
    else setZoom(z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot, doc, width > 0]);

  // A page picked in the pages sheet: its top at the top of the screen, at once.
  const goTo = useCallback((n: number) => {
    const el = scrollRef.current;
    const holder = el?.querySelector<HTMLElement>(`[data-pdf-page="${n}"]`);
    if (!el || !holder) return;
    el.scrollTo({ top: Math.max(0, holder.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - PAD), behavior: "auto" });
  }, []);
  const pick = useCallback(
    (n: number) => {
      onPagesClose();
      goTo(n);
    },
    [onPagesClose, goTo],
  );

  const columnWidth = width * zoom;
  const total = sizes.length;
  return (
    <>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        dir="ltr"
        className="relative min-h-0 flex-1 touch-pan-x touch-pan-y overflow-auto overscroll-contain"
      >
        {!doc || !words || !width ? (
          <Skeleton kind="lines" count={14} />
        ) : (
          <div ref={contentRef} style={{ width: Math.max(columnWidth + PAD * 2, 0), margin: zoom === 1 ? "0 auto" : undefined, padding: PAD } as CSSProperties} className="will-change-transform">
            <div className="flex flex-col items-center" style={{ gap: GAP }}>
              {sizes.map((s, i) => (
                <PdfPage key={i} doc={doc} words={words} index={i + 1} size={s} width={columnWidth} scroller={scrollRef} hits={hits?.[i] ?? NONE} current={cur?.page === i ? cur.k : -1} spot={spot?.page === i + 1 ? spot : null} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zoom on a computer, where there are no fingers to pinch with. */}
      <div className="pointer-events-none absolute end-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] hidden flex-col gap-2 md:flex">
        <button type="button" onClick={() => zoomTo(zoom * 1.25)} aria-label={t("thread.pdf.zoomIn")} disabled={zoom >= MAX_ZOOM} className="bar-button pointer-events-auto grid size-11 place-items-center rounded-full transition-[transform,opacity] active:scale-[0.92] disabled:opacity-40">
          <Plus size={18} />
        </button>
        <button type="button" onClick={() => zoomTo(zoom / 1.25)} aria-label={t("thread.pdf.zoomOut")} disabled={zoom <= MIN_ZOOM} className="bar-button pointer-events-auto grid size-11 place-items-center rounded-full transition-[transform,opacity] active:scale-[0.92] disabled:opacity-40">
          <Minus size={18} />
        </button>
      </div>

      {/* The page count while scrolling. A tap on it while it shows opens the pages (the header's title does the same). */}
      <AnimatePresence>
        {counting && total > 1 && (
          <motion.div
            key="count"
            aria-hidden
            onClick={onPages}
            className="glass-strong absolute start-1/2 bottom-[calc(env(safe-area-inset-bottom)+76px)] -translate-x-1/2 cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold tabular-nums select-none rtl:translate-x-1/2"
            initial={{ opacity: 0, transform: "translateY(8px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: "translateY(6px)" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {t("thread.pdf.pageOf", { n: page, count: total })}
          </motion.div>
        )}
      </AnimatePresence>

      {doc && (
        <Sheet open={pagesOpen} onClose={onPagesClose} title={t("thread.doc.pages", { count: total })} layer="z-[90]">
          <PagesGrid doc={doc} sizes={sizes} current={page} hits={hits} onPick={pick} />
        </Sheet>
      )}
    </>
  );
}

function pageHeight(s: Size, width: number) {
  return (s.h / s.w) * width;
}

// A page's words as plain text: its lines one under another, each in reading order. pdf.js gives a right-to-left line's
// pieces in the order they stand on the page, left first, so a line mostly in a right-to-left script is turned around.
function pageText(items: Awaited<ReturnType<PDFPageProxy["getTextContent"]>>["items"]): string {
  const lines: string[] = [];
  let line: { str: string; rtl: boolean }[] = [];
  const end = () => {
    const weight = (rtl: boolean) => line.reduce((n, p) => n + (p.rtl === rtl ? p.str.trim().length : 0), 0);
    const ordered = weight(true) > weight(false) ? [...line].reverse() : line;
    lines.push(ordered.map((p) => p.str).join("").trim());
    line = [];
  };
  for (const item of items) {
    if (!("str" in item)) continue;
    line.push({ str: item.str, rtl: item.dir === "rtl" });
    if (item.hasEOL) end();
  }
  if (line.length) end();
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

// One page: a white sheet the shape of the page, drawn when it comes within a screen or so of view, at the screen's own
// pixel density times the zoom, and let go of again when it is far away, so a long document doesn't hold every page.
// The first pages fade up as they're drawn, over the shimmer's place. While near, its words lie over the drawing to be
// selected, and the matches of a search are marked on it, the one shown brighter, with a little pop as it's reached.
const PdfPage = memo(function PdfPage({
  doc,
  words,
  index,
  size,
  width,
  scroller,
  hits,
  current,
  spot,
}: {
  doc: PDFDocumentProxy;
  words: Words;
  index: number;
  size: Size;
  width: number;
  scroller: RefObject<HTMLDivElement | null>;
  hits: Hit[];
  current: number;
  spot: Spot | null;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<TextLayer | null>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(0);
  const [text, setText] = useState<PageText | null>(null);
  const height = pageHeight(size, width);

  useEffect(() => {
    const el = holder.current;
    const root = scroller.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root, rootMargin: "120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [scroller]);

  // Drawn at the width it is shown at, a little after the zoom settles, so a pinch doesn't redraw on every step.
  const target = useMemo(() => Math.round(width), [width]);
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas) {
      if (canvas && !near) {
        canvas.width = 0;
        canvas.height = 0;
        setDrawn(0);
      }
      return;
    }
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    let live = true;
    const draw = async () => {
      try {
        const p = await doc.getPage(index);
        if (!live) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const viewport = p.getViewport({ scale: (target / size.w) * dpr });
        const off = document.createElement("canvas");
        off.width = Math.floor(viewport.width);
        off.height = Math.floor(viewport.height);
        task = p.render({ canvas: off, viewport });
        await task.promise;
        if (!live) return;
        canvas.width = off.width;
        canvas.height = off.height;
        canvas.getContext("2d")?.drawImage(off, 0, 0);
        setDrawn(target);
      } catch (err) {
        // Cancelled (a newer draw took over) or unreadable: the sheet stays blank.
        if ((err as { name?: string })?.name !== "RenderingCancelledException") console.warn("[pdf] page", index, err);
      }
    };
    const timer = window.setTimeout(() => void draw(), drawn ? 140 : 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
      task?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, target, doc, index]);

  // The page's words, read once its drawing is up (pixels first, as the document opens) and let go of with it.
  const painted = drawn > 0;
  useEffect(() => {
    if (!near || !painted) return;
    let live = true;
    void words.page(index - 1).then(
      (p) => {
        if (live) setText(p);
      },
      () => {},
    );
    return () => {
      live = false;
      setText(null);
    };
  }, [near, painted, words, index]);

  // pdf.js lays the words out over the drawing (see-through, each run stretched to its width on the page). They're sized
  // from the page's --total-scale-factor, so a zoom moves them with the page without laying them out again.
  useEffect(() => {
    const box = textRef.current;
    if (!text || !box) return;
    let live = true;
    let layer: TextLayer | null = null;
    void pdfjs().then(async (m) => {
      if (!live) return;
      const viewport = text.proxy.getViewport({ scale: targetRef.current / size.w });
      layer = new m.TextLayer({ textContentSource: text.content, container: box, viewport });
      layerRef.current = layer;
      // pdf.js sizes the layer with CSS round(), which older phone web views don't have.
      const { pageWidth, pageHeight: tall } = viewport.rawDims as { pageWidth: number; pageHeight: number };
      box.style.width = `calc(var(--total-scale-factor) * ${pageWidth}px)`;
      box.style.height = `calc(var(--total-scale-factor) * ${tall}px)`;
      try {
        await layer.render();
      } catch {
        return;
      }
      if (!live) return;
      const end = document.createElement("div");
      end.className = "endOfContent";
      box.append(end);
    });
    return () => {
      live = false;
      layer?.cancel();
      layerRef.current = null;
      box.replaceChildren();
    };
  }, [text, size.w]);
  // At a new zoom, the runs' stretch is measured again at the new size, for letters that line up exactly.
  useEffect(() => {
    if (text) layerRef.current?.update({ viewport: text.proxy.getViewport({ scale: target / size.w }) });
  }, [target, text, size.w]);

  const boxes = useMemo(() => (text && hits.length ? hits.map((h) => hitBoxes(text, h)) : null), [text, hits]);

  return (
    <div
      ref={holder}
      data-pdf-page={index}
      className="relative shrink-0 overflow-hidden rounded-[6px] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.06)]"
      style={{ width, height, "--total-scale-factor": width / size.w } as CSSProperties}
    >
      {/* Not selectable itself, so a selection across pages tints only the words, not the whole picture. */}
      <canvas ref={canvasRef} aria-hidden className={cn("block size-full transition-opacity duration-300 select-none", drawn ? "opacity-100" : "opacity-0")} />
      {/* A highlighter's yellow, multiplied into the page so the print stays black through it. */}
      {boxes && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {boxes.map((list, k) => (k === current ? null : list.map((b, j) => <span key={`${k}.${j}`} data-find-hit className="absolute rounded-[2px] bg-[rgb(255_208_0/0.36)] mix-blend-multiply" style={boxStyle(b)} />)))}
          {current >= 0 &&
            boxes[current]?.map((b, j) => (
              <motion.span
                key={`${current}.${j}`}
                data-find-hit="current"
                className="absolute rounded-[3px] bg-[rgb(255_184_0/0.85)] mix-blend-multiply shadow-[0_0_0_1px_rgb(214_134_0/0.7),0_2px_6px_-1px_rgb(0_0_0/0.3)]"
                style={boxStyle(b)}
                initial={{ opacity: 0, scale: 1.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={popSpring}
              />
            ))}
        </div>
      )}
      {spot && (
        <div aria-hidden className="pointer-events-none absolute inset-0" key={`${spot.page}.${spot.text}`}>
          <Marks line={spot.line} mark={spot.mark} answer={spot.answer} text={spot.text} from={0.5} still={motionReduced()} />
        </div>
      )}
      <div ref={textRef} data-pdf-text className="pdf-text" />
    </div>
  );
});

// ----- The pages sheet -----

// How wide a page's thumbnail is drawn, in CSS pixels (at up to twice the screen's density): about the grid's column.
const THUMB_W = 116;

// Every page, small, in a grid, the page being read ringed and numbered in ink, and pages with matches for the search
// carrying their count. A tap goes to that page. It opens on the page being read.
function PagesGrid({ doc, sizes, current, hits, onPick }: { doc: PDFDocumentProxy; sizes: Size[]; current: number; hits: Hit[][] | null; onPick: (n: number) => void }) {
  const grid = useRef<HTMLDivElement>(null);
  // Once, as it opens.
  useLayoutEffect(() => {
    // The sheet's own scrolling body is the grid's parent.
    const body = grid.current?.parentElement;
    const at = grid.current?.querySelector<HTMLElement>("[aria-current='page']");
    if (!body || !at) return;
    body.scrollTop = at.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - (body.clientHeight - at.offsetHeight) / 2;
  }, []);

  // One watcher for the whole grid, rather than one for each of a long document's pages. The pages sign up as they're
  // drawn, which is before the grid's own effect makes the watcher, so it takes on those already waiting.
  const watcher = useRef<{ io: IntersectionObserver | null; on: Map<Element, (seen: boolean) => void> }>({ io: null, on: new Map() });
  useEffect(() => {
    const w = watcher.current;
    w.io = new IntersectionObserver((entries) => {
      for (const e of entries) w.on.get(e.target)?.(e.isIntersecting);
    });
    for (const el of w.on.keys()) w.io.observe(el);
    return () => {
      w.io?.disconnect();
      w.io = null;
    };
  }, []);
  const watch = useCallback<Watch>((el, on) => {
    const w = watcher.current;
    w.on.set(el, on);
    w.io?.observe(el);
    return () => {
      w.on.delete(el);
      w.io?.unobserve(el);
    };
  }, []);

  return (
    <div ref={grid} className="grid grid-cols-3 items-start gap-x-2 gap-y-3 px-3 pt-1 pb-5 min-[460px]:grid-cols-4 md:px-4">
      {sizes.map((s, i) => (
        <Thumb key={i} doc={doc} n={i + 1} size={s} current={i + 1 === current} hits={hits?.[i]?.length ?? 0} onPick={onPick} watch={watch} />
      ))}
    </div>
  );
}

// Signs an element up to be told when it comes into view and leaves it; the returned function signs it off.
type Watch = (el: Element, on: (seen: boolean) => void) => () => void;

// One page in the grid. It is drawn only while it is in the sheet's view (a quick fling past draws nothing), and let go
// of a moment after it leaves, so a scroll back a little doesn't draw it again but a thousand-page document never holds
// a thousand pictures.
const Thumb = memo(function Thumb({ doc, n, size, current, hits, onPick, watch }: { doc: PDFDocumentProxy; n: number; size: Size; current: boolean; hits: number; onPick: (n: number) => void; watch: Watch }) {
  const { t, format } = useI18n();
  const face = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const held = useRef(false);
  const [seen, setSeen] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = face.current;
    return el ? watch(el, setSeen) : undefined;
  }, [watch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!seen) {
      if (!held.current) return;
      const away = window.setTimeout(() => {
        canvas.width = 0;
        canvas.height = 0;
        held.current = false;
        setDrawn(false);
      }, 1500);
      return () => window.clearTimeout(away);
    }
    // Still held from a moment ago.
    if (held.current) return;
    let live = true;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    const timer = window.setTimeout(
      () =>
        void (async () => {
          try {
            const p = await doc.getPage(n);
            if (!live) return;
            const viewport = p.getViewport({ scale: (THUMB_W * Math.min(window.devicePixelRatio || 1, 2)) / size.w });
            const off = document.createElement("canvas");
            off.width = Math.floor(viewport.width);
            off.height = Math.floor(viewport.height);
            task = p.render({ canvas: off, viewport });
            await task.promise;
            if (!live) return;
            canvas.width = off.width;
            canvas.height = off.height;
            canvas.getContext("2d")?.drawImage(off, 0, 0);
            held.current = true;
            setDrawn(true);
          } catch {
            /* cancelled, or unreadable: the page stays white */
          }
        })(),
      60,
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
      task?.cancel();
    };
  }, [seen, doc, n, size.w]);

  return (
    <button
      type="button"
      onClick={() => onPick(n)}
      aria-current={current ? "page" : undefined}
      aria-label={hits ? t("thread.pdf.pages.hits", { n, count: hits }) : t("thread.pdf.pages.page", { n })}
      className="flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] p-1.5 transition-[background-color,transform] duration-150 hover:bg-foreground/[0.065] active:scale-[0.96] active:bg-foreground/[0.1]"
    >
      <span
        ref={face}
        className={cn(
          "relative block w-full overflow-hidden rounded-[4px] bg-white transition-shadow duration-150",
          current ? "shadow-[0_0_0_2px_var(--foreground),0_8px_20px_-12px_rgb(0_0_0/0.5)]" : "shadow-[0_8px_20px_-14px_rgb(0_0_0/0.5),0_0_0_0.5px_rgb(0_0_0/0.1)]",
        )}
        style={{ aspectRatio: `${size.w} / ${size.h}` }}
      >
        <canvas ref={canvasRef} aria-hidden data-drawn={drawn || undefined} className={cn("block size-full transition-opacity duration-300", drawn ? "opacity-100" : "opacity-0")} />
        {hits > 0 && (
          <span aria-hidden className="absolute end-1 top-1 min-w-[18px] rounded-full bg-[#ffc400] px-1.5 text-center text-[10.5px] leading-[18px] font-semibold text-[#1f1d1a] tabular-nums shadow-[0_1px_3px_rgb(0_0_0/0.25)]">
            {format.number(hits)}
          </span>
        )}
      </span>
      <span aria-hidden className={cn("rounded-full px-1.5 text-[12px] leading-[18px] tabular-nums", current ? "bg-(--badge) font-semibold text-(--badge-text)" : "text-muted-foreground")}>
        {format.number(n)}
      </span>
    </button>
  );
});

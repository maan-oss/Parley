"use client";

// A document from a chat, opened in Parley rather than handed to the browser, on a cream page the way Quick Look shows
// one. Every kind opens the same way: the message itself grows into the page. The window it opens through starts as the
// bubble (its place, size and roundness), with a copy of the bubble over it that fades as the page takes its place, and
// closing runs exactly back into the bubble at the same speed. What's shown depends on the file:
//   - a PDF: its pages as white sheets, each drawn only as it comes near the screen, sharp at the phone's pixel density;
//     pinch or double-tap to zoom with the point under the fingers held still, and a page count while scrolling; a PDF
//     with words in it (a scan from Parley's scanner has its words read on the phone that made it) has Copy text;
//   - words (a .txt, a .csv, code, JSON): the text on a sheet, a table for a spreadsheet's rows;
//   - a picture sent as a file: the picture;
//   - anything else (a Word file, a zip): its card, large, with Open in another app and Save.
// The file is read through the app's media path, so it is opened on this device and never leaves it. pdf.js and its
// worker load the first time a PDF is opened, so nothing about it is in the app's first load.

import { AnimatePresence, type TargetAndTransition, type Variants } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, ExternalLink, FileText, Minus, Plus, Share, X } from "lucide-react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { popSpring, spring, useMounted, useReduceMotion } from "./ui";

type Size = { w: number; h: number };
export type DocShow = "pdf" | "text" | "table" | "image" | "card";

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

// pdf.js, loaded once, with its worker started from the same build.
let lib: Promise<typeof import("pdfjs-dist")> | null = null;
// The legacy build: the modern one leans on JavaScript that phones' web views don't have yet (Map.getOrInsertComputed).
function pdfjs() {
  lib ??= (import("pdfjs-dist/legacy/build/pdf.mjs") as Promise<typeof import("pdfjs-dist")>).then((m) => {
    // Served by app/pdf-worker.mjs/route.ts; the version in the address keeps the cached copy right.
    m.GlobalWorkerOptions.workerSrc = `/pdf-worker.mjs?v=${m.version}`;
    return m;
  });
  return lib;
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
function atBubble(origin?: Origin): TargetAndTransition {
  const at = placeOf(origin);
  if (!at) {
    return { opacity: 0, x: window.innerWidth * 0.015, y: 36, scale: 0.97, clipPath: CLIP_FULL, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as const } };
  }
  const { rect, k, round } = at;
  return { opacity: 1, x: rect.left, y: rect.top, scale: k, clipPath: `inset(0px 0px ${Math.max(0, window.innerHeight - rect.height / k)}px 0px round ${round / k}px)`, transition: CLOSE };
}
const grow: Variants = {
  away: (origin?: Origin) => atBubble(origin),
  here: { opacity: 1, x: 0, y: 0, scale: 1, clipPath: CLIP_FULL, transition: OPEN },
};
// The copy of the bubble over the page: there as it starts to grow, gone by the time it's half open, and back as it
// lands in the bubble again, so the message seems to become the page and the page to become the message.
const ghost: Variants = {
  away: { opacity: 1, transition: { duration: 0.16, delay: 0.2, ease: "easeIn" } },
  here: { opacity: 0, transition: { duration: 0.2, delay: 0.05, ease: "easeOut" } },
};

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
  onClose: () => void;
  origin?: Origin;
};

function Viewer({ src, name, ext, color, details, onClose, origin }: ViewerProps) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const show = docShowOf(ext);
  const [file, setFile] = useState<Blob | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState<{ n: number; count: number } | null>(null);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
    >
      <header className="glass-strong relative z-10 grid grid-cols-[auto_1fr_auto] items-center gap-2 border-x-0! border-t-0! px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-90">
          <X size={21} strokeWidth={1.8} />
        </button>
        <div className="min-w-0 text-center">
          <p dir="auto" className="truncate text-[15px] leading-tight font-semibold">{name}</p>
          <p className="h-4 truncate text-[12px] leading-4 text-muted-foreground tabular-nums">{sub}</p>
        </div>
        <div className="flex items-center gap-1">
          {canShare && show !== "card" && (
            <button type="button" onClick={() => void share()} disabled={!file} aria-label={t("thread.pdf.share")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform,opacity] duration-150 hover:bg-foreground/[0.07] active:scale-90 disabled:opacity-40">
              <Share size={19} strokeWidth={1.8} />
            </button>
          )}
          <a href={src} download={name} aria-label={t("thread.doc.download")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-90">
            <Download size={19} strokeWidth={1.8} />
          </a>
        </div>
      </header>

      {failed ? (
        <Trouble src={src} name={name} text={show === "pdf" ? t("thread.pdf.cantOpen") : t("thread.doc.cantRead")} />
      ) : show === "pdf" ? (
        <PdfBody file={file} onPage={setPage} onFail={() => setFailed(true)} onText={setText} />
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
        {show === "pdf" && text && !failed && (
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
              initial={reduce ? false : { opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduce ? { duration: 0 } : popSpring}
              className="inline-flex"
            >
              {copied ? <Check size={16} strokeWidth={2.4} /> : <Copy size={16} strokeWidth={1.9} />}
            </motion.span>
            <span>{copied ? t("thread.pdf.textCopied") : copied === false ? t("thread.pdf.copyFailed") : t("thread.pdf.copyText")}</span>
          </motion.button>
        )}
      </AnimatePresence>
      <span role="status" className="sr-only">
        {copied === true ? t("thread.pdf.textCopied") : copied === false ? t("thread.pdf.copyFailed") : ""}
      </span>

      <motion.div ref={ghostRef} variants={ghost} aria-hidden className="pointer-events-none absolute top-0 left-0 z-30" />
    </motion.div>
  );
}

// ----- What's shown -----

// A sheet while the file is being read: lines of grey that shimmer, the shape of a page of writing.
function Loading() {
  const lines = [92, 78, 85, 60, 0, 88, 70, 82, 54, 0, 90, 66];
  return (
    <div className="min-h-0 flex-1 overflow-hidden p-3">
      <div aria-hidden className="mx-auto flex aspect-[1/1.414] w-full max-w-[860px] flex-col gap-3 rounded-[6px] bg-white px-[9%] pt-[11%] shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.06)]">
        <span className="doc-shimmer mb-3 h-4 w-[46%] rounded-full" />
        {lines.map((w, i) => (w ? <span key={i} className="doc-shimmer h-2.5 rounded-full" style={{ width: `${w}%`, animationDelay: `${i * 40}ms` }} /> : <span key={i} className="h-2" />))}
      </div>
    </div>
  );
}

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
  if (text === null) return <Loading />;
  return (
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3">
      <Sheet>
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
      </Sheet>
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

function Sheet({ children }: { children: ReactNode }) {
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
  if (!url) return <Loading />;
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
          <a href={src} target="_blank" rel="noreferrer" className="metal inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-95">
            <ExternalLink size={17} strokeWidth={1.9} /> {t("thread.doc.openElsewhere")}
          </a>
          <a href={src} download={name} className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-95">
            <Download size={17} strokeWidth={1.9} /> {t("thread.doc.download")}
          </a>
        </div>
      </div>
    </div>
  );
}

// ----- A PDF -----

function PdfBody({ file, onPage, onFail, onText }: { file: Blob | null; onPage: (p: { n: number; count: number }) => void; onFail: () => void; onText: (text: string) => void }) {
  const { t } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [counting, setCounting] = useState(false);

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
  const pending = useRef<{ x: number; y: number; ratio: number } | null>(null);
  const pendingAt = useRef({ px: 0, py: 0 });
  const zoomTo = useCallback((next: number, at?: { x: number; y: number }) => {
    const el = scrollRef.current;
    if (!el) return;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    const r = el.getBoundingClientRect();
    const px = (at?.x ?? r.left + r.width / 2) - r.left;
    const py = (at?.y ?? r.top + r.height / 2) - r.top;
    pending.current = { x: el.scrollLeft + px, y: el.scrollTop + py, ratio: z / zoomRef.current };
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
  }, [zoom]);

  // + and − zoom on a computer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "+" || e.key === "=") && !e.metaKey && !e.ctrlKey) zoomTo(zoomRef.current * 1.25);
      if (e.key === "-" && !e.metaKey && !e.ctrlKey) zoomTo(zoomRef.current / 1.25);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomTo]);

  // Pinch: two fingers scale the column live (a transform, so nothing redraws mid-gesture); on release the zoom is set
  // and the pages are drawn again at the new size. A double tap goes to 2.5x at the tap, or back to fit.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d0: number; mid: { x: number; y: number }; scale: number } | null>(null);
  const lastTap = useRef<{ x: number; y: number; at: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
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
      if (content) content.style.transform = "";
      if (Math.abs(p.scale - 1) > 0.02) zoomTo(zoomRef.current * p.scale, p.mid);
      lastTap.current = null;
      return;
    }
    if (pointers.current.size === 0 && e.pointerType === "touch") {
      const now = performance.now();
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
    setPage(n);
    onPage({ n, count: sizes.length });
    setCounting(true);
    window.clearTimeout(countTimer.current);
    countTimer.current = window.setTimeout(() => setCounting(false), 1200);
  };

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
        {!doc || !width ? (
          <Loading />
        ) : (
          <div ref={contentRef} style={{ width: Math.max(columnWidth + PAD * 2, 0), margin: zoom === 1 ? "0 auto" : undefined, padding: PAD } as CSSProperties} className="will-change-transform">
            <div className="flex flex-col items-center" style={{ gap: GAP }}>
              {sizes.map((s, i) => (
                <PdfPage key={i} doc={doc} index={i + 1} size={s} width={columnWidth} scroller={scrollRef} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zoom on a computer, where there are no fingers to pinch with. */}
      <div className="pointer-events-none absolute end-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] hidden flex-col gap-2 md:flex">
        <button type="button" onClick={() => zoomTo(zoom * 1.25)} aria-label={t("thread.pdf.zoomIn")} disabled={zoom >= MAX_ZOOM} className="glass-strong pointer-events-auto grid size-10 place-items-center rounded-full transition-[transform,opacity] active:scale-90 disabled:opacity-40">
          <Plus size={18} />
        </button>
        <button type="button" onClick={() => zoomTo(zoom / 1.25)} aria-label={t("thread.pdf.zoomOut")} disabled={zoom <= MIN_ZOOM} className="glass-strong pointer-events-auto grid size-10 place-items-center rounded-full transition-[transform,opacity] active:scale-90 disabled:opacity-40">
          <Minus size={18} />
        </button>
      </div>

      <AnimatePresence>
        {counting && total > 1 && (
          <motion.div
            key="count"
            aria-hidden
            className="glass-strong pointer-events-none absolute start-1/2 bottom-[calc(env(safe-area-inset-bottom)+18px)] -translate-x-1/2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold tabular-nums rtl:translate-x-1/2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {page} / {total}
          </motion.div>
        )}
      </AnimatePresence>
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
// The first pages fade up as they're drawn, over the shimmer's place.
function PdfPage({ doc, index, size, width, scroller }: { doc: PDFDocumentProxy; index: number; size: Size; width: number; scroller: React.RefObject<HTMLDivElement | null> }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(0);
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

  return (
    <div ref={holder} className="relative shrink-0 overflow-hidden rounded-[6px] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.06)]" style={{ width, height }}>
      <canvas ref={canvasRef} aria-hidden className={cn("block size-full transition-opacity duration-300", drawn ? "opacity-100" : "opacity-0")} />
    </div>
  );
}

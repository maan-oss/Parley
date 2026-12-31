"use client";

// An answer from one's PDFs, in the Parley AI chat: the page that says it. While the PDFs are looked through, their real first
// pages go past like a deck being riffled. Then the right page comes out of the pile, whole, and the view moves in on the words;
// a highlighter is drawn over the sentence and, stronger, over the answer in it. Under it the answer, large, and which page of
// which PDF it is. A tap opens the PDF there, growing out of the picture; a swipe (or the arrows) goes to the next place found.
// An answer from before stands as it ended.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PdfBox, PdfHit } from "@/lib/pdf-ask";
import { useI18n } from "./i18n";
import { drawPage } from "./pdfjs";
import { spring } from "./motion";
import { useReduceMotion } from "./ui";

const DocumentViewer = lazy(() => import("./document-viewer").then((m) => ({ default: m.DocumentViewer })));

const SHEET = 128;
const RIFFLE_MS = 150;
const EASE = [0.3, 0, 0.1, 1] as const;

// ----- The deck -----

// The pages in the pile, the top one flicked away to the side again and again until the answer is found.
export function Deck({ faces, still }: { faces: string[]; still: boolean }) {
  const [n, setN] = useState(0);
  const count = faces.length;
  useEffect(() => {
    if (still || count === 0) return;
    const id = window.setInterval(() => setN((x) => x + 1), RIFFLE_MS);
    return () => window.clearInterval(id);
  }, [still, count]);
  if (!count) return null;
  return (
    <div aria-hidden className="absolute inset-0 grid place-items-center">
      <AnimatePresence initial={false}>
        {[3, 2, 1, 0].map((k) => {
          const i = n + k;
          return (
            <motion.span
              key={i}
              data-pdf-sheet
              className="absolute overflow-hidden rounded-[5px] bg-white shadow-[0_14px_30px_-16px_rgb(0_0_0/0.55),0_0_0_0.5px_rgb(0_0_0/0.1)]"
              style={{ width: SHEET, zIndex: 100000 - i, transformOrigin: "50% 100%" }}
              initial={{ opacity: 0, rotate: 0, x: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, rotate: ((i * 37) % 9) - 4, x: ((i * 23) % 7) - 3, y: k * -5, scale: 1 - k * 0.025 }}
              exit={still ? { opacity: 0 } : { opacity: 0, x: -170, y: -26, rotate: -24, transition: { duration: 0.34, ease: [0.3, 0, 0.7, 1], opacity: { duration: 0.14, delay: 0.2 } } }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* A picture kept on this device, of the PDF's own first page. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={faces[i % count]} alt="" draggable={false} className="block w-full" />
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ----- The page -----

const around = (boxes: PdfBox[]) => {
  const x0 = Math.min(...boxes.map((b) => b[0]));
  const y0 = Math.min(...boxes.map((b) => b[1]));
  return { x: x0, y: y0, w: Math.max(...boxes.map((b) => b[0] + b[2])) - x0, h: Math.max(...boxes.map((b) => b[1] + b[3])) - y0 };
};
// Where the page stands once the view has moved in: wide enough for the words to be read, with the answer in the middle of it.
function closeUp(hit: PdfHit, W: number, H: number) {
  const tall = hit.shape.h / hit.shape.w;
  const m = around(hit.mark.length ? hit.mark : hit.line);
  const letter = Math.min(...(hit.mark.length ? hit.mark : hit.line).map((b) => b[3])) / 10000;
  const width = Math.min(Math.max(18 / (letter * tall), W), (W * 0.88 * 10000) / Math.max(m.w, 1), W * 2.5);
  const w = Math.max(width, W * 0.92);
  const h = w * tall;
  const edge = 14;
  const hold = (v: number, size: number, room: number) => (size + edge * 2 <= room ? (room - size) / 2 : Math.min(edge, Math.max(room - size - edge, v)));
  return { w, h, x: hold(W / 2 - ((m.x + m.w / 2) / 10000) * w, w, W), y: hold(H * 0.47 - ((m.y + m.h / 2) / 10000) * h, h, H) };
}
const RTL = /[\u0590-\u08ff\ufb1d-\ufefc]/;

// A stroke of the pen: not quite square, a touch past the letters, drawn from where the words begin.
export function Stroke({ box, strong, delay, time, still, rtl }: { box: PdfBox; strong?: boolean; delay: number; time: number; still: boolean; rtl: boolean }) {
  const [x, y, w, h] = box;
  const pad = h * 0.12;
  return (
    <motion.span
      aria-hidden
      data-pdf-mark={strong ? "answer" : "line"}
      className={cn("absolute mix-blend-multiply", strong ? "bg-[rgb(255_203_20/0.78)]" : "bg-[rgb(255_231_110/0.5)]")}
      style={{ left: `${(x - 40) / 100}%`, top: `${(y - pad) / 100}%`, width: `${(w + 80) / 100}%`, height: `${(h + pad * 1.6) / 100}%`, borderRadius: "3px 7px 4px 8px / 8px 4px 9px 4px", rotate: "-0.25deg" }}
      initial={still ? false : { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ delay, duration: time, ease: [0.4, 0.1, 0.3, 1] }}
    />
  );
}
// The sentence, line by line at the pace of a hand, then the answer in it.
export function Marks({ line, mark, answer, text, from, still }: { line: PdfBox[]; mark: PdfBox[]; answer: string; text: string; from: number; still: boolean }) {
  const rtl = RTL.test(text);
  const strokes = line.reduce<{ b: PdfBox; delay: number; time: number }[]>((all, b) => {
    const last = all.at(-1);
    return [...all, { b, delay: last ? last.delay + last.time * 0.82 : from, time: 0.14 + (b[2] / 10000) * 0.34 }];
  }, []);
  const end = strokes.at(-1);
  const at = end ? end.delay + end.time * 0.82 : from;
  return (
    <>
      {strokes.map(({ b, delay, time }, i) => (
        <Stroke key={i} box={b} delay={delay} time={time} still={still} rtl={rtl} />
      ))}
      {answer && mark.map((b, i) => <Stroke key={`a${i}`} box={b} strong delay={at + 0.08 + i * 0.2} time={0.26} still={still} rtl={rtl} />)}
    </>
  );
}

// Where the page is cut and is white there: words fade into white, a coloured band is only cut.
type Fades = { left: boolean; right: boolean; top: boolean; bottom: boolean; x: { left: number; right: number } };
function fades(canvas: HTMLCanvasElement, p: ReturnType<typeof closeUp>, W: number, H: number): Fades {
  const g = canvas.getContext("2d");
  const x0 = Math.max(0, -p.x);
  const x1 = Math.min(p.w, W - p.x) - 1;
  const y0 = Math.max(0, -p.y);
  const y1 = Math.min(p.h, H - p.y) - 1;
  const white = (cut: boolean, ax: number, ay: number, bx: number, by: number) => {
    if (!cut || !g) return false;
    const k = canvas.width / p.w;
    const w = Math.max(1, Math.round((bx - ax) * k));
    const h = Math.max(1, Math.round((by - ay) * k));
    const { data } = g.getImageData(Math.min(canvas.width - 1, Math.round(ax * k)), Math.min(canvas.height - 1, Math.round(ay * k)), w, h);
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (Math.min(data[i], data[i + 1], data[i + 2]) > 238) n++;
    return n / (data.length / 4) >= 0.8;
  };
  return {
    left: white(p.x < 0, x0, y0, x0, y1),
    right: white(p.x + p.w > W, x1, y0, x1, y1),
    top: white(p.y < 0, x0, y0, x1, y0),
    bottom: white(p.y + p.h > H, x0, y1, x1, y1),
    x: { left: Math.max(0, p.x), right: Math.max(0, W - p.x - p.w) },
  };
}

function PageShot({ hit, W, H, moving, onDrawn }: { hit: PdfHit; W: number; H: number; moving: boolean; onDrawn: (ok: boolean) => void }) {
  const place = useMemo(() => closeUp(hit, W, H), [hit, W, H]);
  const host = useRef<HTMLDivElement>(null);
  const [there, setThere] = useState<Fades | null>(null);
  const wide = Math.round(place.w);
  useEffect(() => {
    let live = true;
    void drawPage(hit.src, hit.page, wide).then(
      (canvas) => {
        if (!live || !host.current) return;
        canvas.className = "block size-full";
        host.current.replaceChildren(canvas);
        setThere(fades(canvas, place, W, H));
        onDrawn(true);
      },
      () => live && onDrawn(false),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hit.src, hit.page, wide]);
  // Out of the pile at the sheets' size, then the whole page, a moment to see it, and in on the words.
  const at = (k: number) => `translate(${(W - place.w * k) / 2}px, ${(H - place.h * k) / 2}px) scale(${k})`;
  const end = `translate(${place.x}px, ${place.y}px) scale(1)`;
  const whole = Math.min((H - 26) / place.h, (W - 26) / place.w);
  return (
    <span className="absolute inset-0 block">
    <motion.div
      className="absolute top-0 left-0 overflow-hidden rounded-[6px] bg-white shadow-[0_18px_44px_-20px_rgb(0_0_0/0.6),0_0_0_0.5px_rgb(0_0_0/0.08)] will-change-transform"
      style={{ width: place.w, height: place.h, transformOrigin: "0 0", visibility: there ? "visible" : "hidden" }}
      initial={false}
      animate={!there ? { transform: moving ? at(SHEET / place.w) : end } : moving ? { transform: [at(SHEET / place.w), at(whole), at(whole), end] } : { transform: end }}
      transition={there && moving ? { duration: 1.3, times: [0, 0.3, 0.44, 1], ease: [[0.2, 0.9, 0.3, 1], "linear", [0.5, 0, 0.1, 1]] } : { duration: 0 }}
    >
      <div ref={host} className="absolute inset-0" />
      {there && <Marks line={hit.line} mark={hit.mark} answer={hit.answer} text={hit.text} from={moving ? 1.12 : 0} still={!moving} />}
    </motion.div>
      {/* Where the words run on past the frame they fade into the white of the page, once the view has come in on them. */}
      {there && (
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 block" initial={moving ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: moving ? 1 : 0 }}>
          {there.left && <span className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white via-white/70 to-transparent" />}
          {there.right && <span className="absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/70 to-transparent" />}
          {there.top && <span style={there.x} className="absolute top-0 h-8 bg-gradient-to-b from-white to-transparent" />}
          {there.bottom && <span style={there.x} className="absolute bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />}
        </motion.span>
      )}
    </span>
  );
}

// ----- The answer -----

// The words of an answer begin as a sentence would, wherever they stood in theirs.
export const asAnswer = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

// The least time the deck goes past for, so it is seen even when the answer is there at once.
const LEAST_MS = 900;

export function PdfAnswer({ hits, faces: going, live }: { hits: PdfHit[] | null; faces: string[]; live: boolean }) {
  const { t, format } = useI18n();
  const still = useReduceMotion();
  const stage = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState<{ W: number; H: number } | null>(null);
  const [at, setAt] = useState(0);
  // Whether this answer is being found now, rather than one from before: only then does the view travel.
  const [fresh] = useState(live);
  const [waited, setWaited] = useState(!live);
  const [drawn, setDrawn] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [opened, setOpened] = useState(false);
  // The first page travels out of the deck; the ones after it slide in and are only marked.
  const [stepped, setStepped] = useState(0);
  const hit = hits?.[at];
  // The pile stays until the page has come out of it, after the looking itself is done.
  const [faces, setFaces] = useState(going);
  if (going.length > faces.length) setFaces(going);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setSize((s) => (s && s.W === el.clientWidth && s.H === el.clientHeight ? s : { W: el.clientWidth, H: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (waited) return;
    const id = window.setTimeout(() => setWaited(true), still ? 0 : LEAST_MS);
    return () => window.clearTimeout(id);
  }, [waited, still]);
  const shown = !!hit && drawn;

  const step = (by: 1 | -1) => {
    if (!hits || !hits[at + by]) return;
    setStepped(by);
    setAt(at + by);
  };
  const press = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  return (
    <div className="w-[min(440px,100%)]">
      <button
        ref={stage}
        type="button"
        disabled={!hit}
        data-pdf-stage={shown ? "found" : "looking"}
        aria-label={hit ? `${hit.name}, ${t("thread.pdf.pages.page", { n: hit.page })}. ${hit.text}` : t("thread.ai.pdfLooking")}
        onPointerDown={(e) => {
          press.current = { x: e.clientX, y: e.clientY };
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const p = press.current;
          press.current = null;
          if (!p || Math.abs(e.clientX - p.x) < 36 || Math.abs(e.clientY - p.y) > 40) return;
          swiped.current = true;
          step((e.clientX < p.x) !== (document.documentElement.dir === "rtl") ? 1 : -1);
        }}
        onClick={() => {
          if (swiped.current) return;
          setOpened(true);
          setViewing(true);
        }}
        className="relative block h-[300px] w-full touch-pan-y overflow-hidden rounded-[24px] bg-foreground/[0.055] text-start transition-transform duration-150 select-none active:scale-[0.99] disabled:active:scale-100 [@media(max-height:640px)]:h-[230px]"
      >
        <AnimatePresence>
          {!(shown && waited) && fresh && (
            <motion.span key="deck" className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.22, delay: 0.12 } }}>
              <Deck faces={faces} still={still} />
            </motion.span>
          )}
        </AnimatePresence>
        {hit && size && waited && (
          <AnimatePresence custom={stepped}>
            <motion.span
              key={at}
              className="absolute inset-0 block"
              custom={stepped}
              variants={{ in: (by: number) => ({ x: `${by * 104}%` }), here: { x: "0%" }, out: (by: number) => ({ x: `${by * -104}%` }) }}
              initial={stepped ? "in" : false}
              animate="here"
              exit="out"
              transition={still ? { duration: 0 } : { duration: 0.42, ease: EASE }}
              dir="ltr"
            >
              <PageShot hit={hit} W={size.W} H={size.H} moving={fresh && !still && stepped === 0} onDrawn={() => setDrawn(true)} />
            </motion.span>
          </AnimatePresence>
        )}
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[24px] shadow-[inset_0_0_0_1px_rgb(127_127_127/0.16)]" />
      </button>

      <AnimatePresence initial={!live}>
        {hit && shown && (
          <motion.div
            key="words"
            initial={fresh && !still ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: fresh && stepped === 0 && !still ? 1.45 : 0 }}
            className="flex items-end gap-2 px-1.5 pt-3"
          >
            <div className="min-w-0 flex-1" aria-live="polite">
              <p
                dir="auto"
                data-pdf-answer
                className={cn("text-foreground [overflow-wrap:anywhere]", hit.answer ? (hit.answer.length > 26 ? "text-[21px] leading-[1.22] font-semibold tracking-[-0.02em]" : "text-[28px] leading-[1.15] font-semibold tracking-[-0.03em]") : "line-clamp-4 text-[16.5px] leading-[1.38] font-medium tracking-[-0.01em]")}
              >
                {asAnswer(hit.answer) || (hit.sure ? hit.text : t("thread.ai.pdfClosest"))}
              </p>
              <p className="mt-1 flex min-w-0 items-center gap-2 text-[13.5px] text-muted-foreground">
                <span dir="auto" className="truncate">
                  {hit.name}
                </span>
                <span aria-hidden className="size-[3px] shrink-0 rounded-full bg-current opacity-60" />
                <span className="shrink-0 tabular-nums">{t("thread.pdf.pages.page", { n: format.number(hit.page) })}</span>
              </p>
            </div>
            {hits.length > 1 && (
              <div className="flex shrink-0 items-center gap-1 rtl:flex-row-reverse">
                {([-1, 1] as const).map((by) => (
                  <button
                    key={by}
                    type="button"
                    disabled={!hits[at + by]}
                    onClick={() => step(by)}
                    aria-label={t(by < 0 ? "thread.pdf.find.previous" : "thread.pdf.find.next")}
                    className="hit-area relative grid size-9 place-items-center rounded-full bg-foreground/[0.065] transition-[transform,opacity] duration-150 active:scale-90 disabled:opacity-35"
                  >
                    {by < 0 ? <ChevronLeft size={18} strokeWidth={2} /> : <ChevronRight size={18} strokeWidth={2} />}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {hit && opened && (
        <Suspense fallback={null}>
          <DocumentViewer open={viewing} src={hit.src} name={`${hit.name}.pdf`} ext="PDF" details="" size={hit.size} at={hit} onClose={() => setViewing(false)} origin={() => stage.current} />
        </Suspense>
      )}
    </div>
  );
}

// The empty chat's invitation: a hand of one's own newest PDFs.
export function PdfFan({ faces }: { faces: string[] }) {
  const hand = faces.slice(0, 3);
  const mid = (hand.length - 1) / 2;
  return (
    <span aria-hidden className="relative block h-[118px] w-[190px]">
      {hand.map((f, i) => (
        <motion.span
          key={i}
          className="absolute start-1/2 top-2 -ms-[38px] block w-[76px] overflow-hidden rounded-[4px] bg-white shadow-[0_12px_24px_-14px_rgb(0_0_0/0.55),0_0_0_0.5px_rgb(0_0_0/0.1)]"
          style={{ transformOrigin: "50% 130%" }}
          initial={{ rotate: 0, opacity: 0, y: 16 }}
          animate={{ rotate: (i - mid) * 17, opacity: 1, y: 0 }}
          transition={{ ...spring, visualDuration: 0.5, bounce: 0.2, delay: 0.3 + i * 0.06 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f} alt="" draggable={false} className="block w-full" />
        </motion.span>
      ))}
    </span>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Ban, Images, Pipette, Trash2, Upload } from "lucide-react";
import { PauseMark, PlayMark } from "./play-marks";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { EFFECTS, OPENINGS, OPENS, TUNES, WAX_AT, inviteStyle, tuneOf, type Effect, type InviteStyle, type Opening } from "@/lib/invite-scenes";
import { PLAN_CARD_LINE, PLAN_FONTS, PLAN_HELLO_CHARS, PLAN_INKS, planLookOf, type PlanBody } from "@/lib/plans";
import { PLAN_SCENE_FIRST } from "@/lib/plan-rules";
import { useI18n } from "./i18n";
import { Button, Segmented, Sheet, Spinner, Switch, useReduceMotion } from "./ui";
import { InviteCountdown, InviteScene, InviteSeal, InviteWords, MusicBars, artFile, useInviteMusic, waxOf, type Tosses } from "./invite-scene";
import { inkClass, planFontClass, titleSize } from "./plan-parts";

// The design of an invite, all of it in one place: a small copy of the invite itself at the top, alive, and under it what can be changed,
// a kind at a time. Everything is seen (or heard) the moment it is chosen; Done keeps it with the plan being made.

export interface OwnSong {
  name: string;
  // Cut on this device and waiting to go up with the plan; a plan's own that is there already has its id instead.
  bytes?: Uint8Array<ArrayBuffer>;
  id?: string;
}
export interface InviteDesign extends Pick<PlanBody, "fx" | "open" | "shade" | "much" | "hello" | "wax" | "ink" | "count" | "tune"> {
  font: number;
  song?: OwnSong;
  // Its link's picture in other apps.
  names: boolean;
  style?: number;
  line?: string;
  pic?: number;
  picture?: { bytes: Uint8Array<ArrayBuffer>; url: string };
}
// What of it goes in the plan (its song and its link's picture are named once they are up: plan-api.ts placeShots).
export function designBody(d: InviteDesign): Partial<PlanBody> {
  const card = { ...(d.style ? { style: d.style } : {}), ...(d.line?.trim() ? { line: d.line.trim() } : {}), ...(d.pic && !d.picture ? { pic: d.pic } : {}) };
  return {
    ...(d.font ? { font: d.font } : {}),
    ...(d.fx ? { fx: d.fx } : {}),
    ...(d.open ? { open: d.open } : {}),
    ...(d.shade ? { shade: d.shade } : {}),
    ...(d.much === 0 || d.much === 2 ? { much: d.much } : {}),
    ...(d.hello?.trim() ? { hello: d.hello.trim() } : {}),
    ...(d.wax?.trim() ? { wax: d.wax.trim() } : {}),
    ...(d.ink ? { ink: d.ink } : {}),
    ...(d.count === false ? { count: false } : {}),
    ...(d.tune && (d.tune !== "own" || d.song?.id) ? { tune: d.tune } : {}),
    ...(d.tune === "own" && d.song?.id ? { song: { id: d.song.id, name: d.song.name } } : {}),
    ...(d.names ? { preview: true } : {}),
    ...(Object.keys(card).length ? { card } : {}),
  };
}
export const designOf = (plan?: PlanBody, fresh = false): InviteDesign => ({
  font: plan?.font ?? 0,
  fx: plan?.fx,
  open: plan?.open,
  shade: plan?.shade,
  much: plan?.much,
  hello: plan?.hello,
  wax: plan?.wax,
  ink: plan?.ink,
  count: plan?.count,
  // (Another plan's own song and link picture stay with that plan.)
  tune: fresh && plan?.tune === "own" ? undefined : plan?.tune,
  song: fresh ? undefined : plan?.song,
  names: !!plan?.preview,
  style: plan?.card?.style,
  line: plan?.card?.line,
  pic: fresh ? undefined : plan?.card?.pic,
});

type Tab = "background" | "effects" | "opening" | "music" | "text" | "link";
const SHADES = ["#d81e3a", "#f0457c", "#f58f2a", "#f3c644", "#2f9e5b", "#1f9aa8", "#2f6fe0", "#7a48d6", "#a2623a", "#f4efe6", "#23232a"];

export interface StudioPlan {
  // The plan as it would be made now, for the words on it and its link's picture; its id when it is there already.
  body: PlanBody;
  id?: string;
  when: string;
  host: { name: string; hue: number; photo?: string | null };
  photo?: string | null;
  // Its own song's bytes, when that is up already.
  readSong?: () => Promise<ArrayBuffer | null>;
}

const SLIDE = { from: (way: number) => ({ opacity: 0, x: 90 * way }), here: { opacity: 1, x: 0 }, to: (way: number) => ({ opacity: 0, x: -90 * way, transition: { duration: 0.16 } }) };
const FADE = { from: { opacity: 0 }, here: { opacity: 1 }, to: { opacity: 0, transition: { duration: 0.1 } } };

export function InviteStudio({ open, onClose, plan, design, onDesign, backgrounds }: { open: boolean; onClose: () => void; plan: StudioPlan; design: InviteDesign; onDesign: (change: Partial<InviteDesign>) => void; backgrounds: () => ReactNode }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [tab, setTab] = useState<Tab>("background");
  const { body, photo } = plan;
  const look = useMemo(() => inviteStyle({ cover: body.cover, fx: design.fx, open: design.open, shade: design.shade, much: design.much }, !!photo), [body.cover, design.fx, design.open, design.shade, design.much, photo]);
  // Closed, opening or open: a run of its own for each time it is played (0: open already).
  const [run, setRun] = useState<{ n: number; at: number | null }>({ n: 0, at: 0 });
  const [full, setFull] = useState(false);
  const tune = tuneOf({ cover: body.cover, photo: photo ? "own" : undefined, tune: design.tune, song: design.song ? { id: design.song.id ?? `new-${design.song.name}-${design.song.bytes?.length}` } : undefined });
  const music = useInviteMusic(open ? tune : null, async () => (design.song?.bytes ? design.song.bytes.slice().buffer : (plan.readSong?.() ?? null)));
  const { stop } = music;
  useEffect(() => {
    if (!open) stop(0.2);
  }, [open, stop]);

  const tabs: { key: Tab; label: string }[] = [
    { key: "background", label: t("chats.plan.background") },
    { key: "effects", label: t("calls.effects.title") },
    { key: "opening", label: t("chats.plan.opening") },
    { key: "music", label: t("status.music.title") },
    { key: "text", label: t("status.compose.mode.text") },
    { key: "link", label: t("chats.plan.linkPreview") },
  ];
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Which side the next kind comes in from.
  const [way, setWay] = useState(1);
  const go = (to: Tab) => {
    setWay(tabs.findIndex((x) => x.key === to) >= tabs.findIndex((x) => x.key === tab) ? 1 : -1);
    setTab(to);
    panel.current?.scrollTo(0, 0);
    // (The row alone: scrollIntoView moved the sheet it is in as well.)
    const [row, key] = [bar.current, bar.current?.querySelector<HTMLElement>(`[data-studio-tab="${to}"]`)];
    if (row && key) row.scrollBy({ left: key.getBoundingClientRect().left + key.offsetWidth / 2 - row.getBoundingClientRect().left - row.clientWidth / 2, behavior: "smooth" });
  };
  const stage = <Stage key={run.n} plan={plan} look={look} design={design} at={run.at} onOpened={() => setRun((r) => ({ ...r, at: performance.now() }))} still={reduce} by={1100} />;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("chats.plan.design")}
      layer="z-[60]"
      className="h-[calc(100dvh-max(20px,env(safe-area-inset-top)))] md:h-[min(860px,92vh)] md:max-w-[980px]!"
      bodyClassName="flex! flex-col overflow-hidden!"
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <div className="flex shrink-0 items-center justify-center pt-0.5 pb-3 md:w-[440px] md:pe-14 md:pb-6" data-invite-studio={tab}>
        {tab === "link" ? (
          <LinkPicture plan={plan} design={design} />
        ) : (
          <div className="relative">
            <Phone>{full ? null : stage}</Phone>
            <div className="absolute start-[calc(100%+12px)] bottom-1 flex flex-col gap-2.5">
              {tune && (
                <button type="button" onClick={() => (music.on ? music.stop() : music.play())} aria-label={t("status.music.title")} aria-pressed={music.on} className="plan-glass grid size-11 place-items-center rounded-full transition-transform active:scale-90">
                  <MusicBars on={music.on} />
                </button>
              )}
              <button type="button" onClick={() => { haptic("selection"); setRun((r) => ({ n: r.n + 1, at: look && look.open !== "none" ? null : performance.now() })); setFull(true); }} aria-label={t("media.viewer.play")} className="plan-glass grid size-11 place-items-center rounded-full transition-transform active:scale-90" data-studio-play>
                <PlayMark size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div ref={bar} role="tablist" aria-label={t("chats.plan.design")} className="flex shrink-0 gap-0.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:px-1 md:pe-6">
          {tabs.map((x) => (
            <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} data-studio-tab={x.key} onClick={() => go(x.key)} className={cn("relative h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-[scale,color] duration-200 active:scale-95", tab === x.key && "text-(--metal-text)")}>
              {/* One pill for the chosen one, which slides to the next. */}
              {tab === x.key && <motion.span layoutId={reduce ? undefined : "studio-tab"} aria-hidden className="metal absolute inset-0 rounded-full" transition={{ type: "spring", visualDuration: 0.32, bounce: 0.14 }} />}
              <span className="relative">{x.label}</span>
            </button>
          ))}
        </div>
        <div ref={panel} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1.5 pb-6 md:ps-1 md:pe-6" role="tabpanel" data-studio-panel>
          <AnimatePresence mode="popLayout" initial={false} custom={way}>
            <motion.div key={tab} custom={way} variants={reduce ? FADE : SLIDE} initial="from" animate="here" exit="to" transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }} className="flex flex-col gap-5">
              {tab === "background" && backgrounds()}
              {tab === "effects" && <Effects cover={body.cover} photo={photo} design={design} look={look} still={reduce} onDesign={onDesign} />}
              {tab === "opening" && (
                <Openings
                  cover={body.cover}
                  photo={photo}
                  plan={plan}
                  design={design}
                  look={look}
                  onDesign={(change) => {
                    onDesign(change);
                    if (!("open" in change)) return;
                    // It is shown closed for a moment, then opens.
                    setRun((r) => ({ n: r.n + 1, at: change.open === "none" ? 0 : null }));
                  }}
                />
              )}
              {tab === "music" && <MusicChoice design={design} tune={tune} playing={music.on} onDesign={onDesign} play={music.play} stop={music.stop} />}
              {tab === "text" && <Words design={design} title={body.title} onDesign={onDesign} />}
              {tab === "link" && <LinkChoice design={design} onDesign={onDesign} />}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="sheet-bar shrink-0 md:me-5">
          <Button className="w-full" onClick={onClose} data-studio-done>{t("common.done")}</Button>
        </div>
      </div>
      </div>
      {/* The invite at its own size, as someone opening its link meets it. */}
      {full && (
        <FullStage onClose={() => { setFull(false); music.stop(); setRun((r) => ({ n: r.n + 1, at: 0 })); }}>
          <Stage key={`full${run.n}`} plan={plan} look={look} design={design} at={run.at} onOpened={() => { setRun((r) => ({ ...r, at: performance.now() })); music.play(); }} still={reduce} />
        </FullStage>
      )}
    </Sheet>
  );
}

// A phone's screen, drawn at a phone's own size and made small, so the small one is the real one.
const W = 390;
const H = 720;
function Phone({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.45);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setK(el.clientHeight / H);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative h-[clamp(230px,40dvh,400px)] overflow-hidden rounded-[26px] shadow-[0_0_0_1px_rgb(255_255_255/0.16),0_18px_40px_rgb(0_0_0/0.34)] md:h-[min(680px,72vh)] md:rounded-[36px]" style={{ aspectRatio: `${W} / ${H}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${k})` }}>{children}</div>
    </div>
  );
}

function FullStage({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { t } = useI18n();
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [onClose]);
  return createPortal(
    <motion.div role="dialog" aria-modal aria-label={t("chats.plan.opening")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="invite-sheet fixed inset-0 z-[90] overflow-hidden bg-black [transform:translateZ(0)]" data-studio-full>
      {children}
      <button type="button" onClick={onClose} aria-label={t("common.close")} className="plan-glass absolute end-4 top-[max(16px,env(safe-area-inset-top))] z-[60] grid size-11 place-items-center rounded-full text-white transition-transform active:scale-90" data-studio-full-close>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </motion.div>,
    document.body,
  );
}

// The head of the invite's page with what is chosen on it.
function Stage({ plan, look, design, at, onOpened, still, by }: { plan: StudioPlan; look: InviteStyle | null; design: InviteDesign; at: number | null; onOpened: () => void; still: boolean; by?: number }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const tosses = useRef<Tosses>([]);
  const { body } = plan;
  const plain: InviteStyle = { scene: null, fx: "none", open: "none", much: 1 };
  const [shown, setShown] = useState(at === 0);
  const [sealed] = useState(at === null);
  useEffect(() => {
    if (at === null || shown) return;
    const id = window.setTimeout(() => setShown(true), at && look ? OPENS[look.open] * 620 : 0);
    return () => window.clearTimeout(id);
  }, [at, look, shown]);
  const start = body.times[body.fixed ?? 0]?.start;
  const [born] = useState(() => Date.now());
  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden text-white"
      onClick={(e) => {
        const r = box.current?.getBoundingClientRect();
        if (!r || !box.current || at === null || still) return;
        const k = box.current.clientWidth / r.width;
        tosses.current.push({ x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, now: performance.now() });
      }}
    >
      <InviteScene look={look ?? plain} cover={body.cover} photo={plan.photo} openedAt={at} still={still} tosses={tosses} />
      <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[74%] bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,color-mix(in_oklab,var(--plan-sheet,#222)_46%,black)_16%,transparent)_16%,color-mix(in_oklab,color-mix(in_oklab,var(--plan-sheet,#222)_46%,black)_44%,transparent)_34%,color-mix(in_oklab,color-mix(in_oklab,var(--plan-sheet,#222)_46%,black)_70%,transparent)_52%,color-mix(in_oklab,color-mix(in_oklab,var(--plan-sheet,#222)_46%,black)_86%,transparent))] transition-opacity duration-700", !shown && "opacity-0")} />
      {shown && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex flex-col items-center gap-[5px] px-6 pb-12 text-center [text-shadow:0_1px_14px_rgb(0_0_0/0.35)]">
          <span className={cn("block max-w-full pb-[5px] leading-[1.08] font-bold text-balance break-words", titleSize(body.title), planFontClass(design.font), !at && inkClass(design.ink))} dir="auto">
            {at ? <InviteWords text={body.title || t("chats.plan.name")} go ink={inkClass(design.ink)} /> : body.title || t("chats.plan.name")}
          </span>
          {plan.when && <span className="text-[16px] leading-snug opacity-95">{plan.when}</span>}
          {body.place && <span className="line-clamp-2 text-[16px] leading-snug opacity-95" dir="auto">{body.place}</span>}
          {look && design.count !== false && start && start > born && <InviteCountdown to={start} className="mt-3" />}
        </div>
      )}
      {/* (There from when it is sealed until it has finished opening, which it knows itself.) */}
      {look && sealed && <InviteSeal look={look} name={plan.host.name.trim().split(/\s+/)[0]} hue={plan.host.hue} photo={plan.host.photo} hello={design.hello?.trim()} wax={waxOf(design.wax, plan.host.name)} font={design.font} after={by} onOpen={onOpened} />}
    </div>
  );
}

// ----- What moves -----

const tile = "relative aspect-[3/4] w-full overflow-hidden rounded-[18px] transition-[scale,box-shadow] duration-200 active:scale-[0.96]";
const ring = (on: boolean) => on && "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]";

function Effects({ cover, photo, design, look, still, onDesign }: { cover: number; photo?: string | null; design: InviteDesign; look: InviteStyle | null; still: boolean; onDesign: (c: Partial<InviteDesign>) => void }) {
  const { t, format } = useI18n();
  const now: Effect = look?.fx ?? "none";
  const much = design.much ?? 1;
  return (
    <>
      <div className="flex items-center gap-3">
        <Shades value={design.shade} onPick={(shade) => onDesign({ shade })} />
      </div>
      {now !== "none" && (
        <Segmented id="invite-much" label={t("calls.effects.title")} value={String(much)} onChange={(v) => onDesign({ much: Number(v) === 1 ? undefined : Number(v) })} options={[0, 1, 2].map((n) => ({ value: String(n), label: format.number(n + 1), lead: <Dots n={[2, 4, 7][n]} /> }))} className="[&_[role=tab]>span]:text-[0px]" />
      )}
      <div role="radiogroup" aria-label={t("calls.effects.title")} className="grid grid-cols-3 gap-2.5 md:grid-cols-4">
        <NoneTile on={now === "none"} onPick={() => onDesign({ fx: "none" })} />
        {EFFECTS.filter((fx) => fx !== "none").map((fx, i) => (
          <button key={fx} type="button" role="radio" aria-checked={now === fx} aria-label={`${t("calls.effects.title")} ${format.number(i + 1)}`} data-invite-effect={fx} onClick={() => { haptic("selection"); onDesign({ fx }); }} className={cn(tile, ring(now === fx))}>
            <InviteScene look={{ scene: null, fx, open: "none", much: 1, ...(design.shade ? { shade: design.shade } : {}) }} cover={cover} photo={photo} openedAt={0} still={still} small />
          </button>
        ))}
      </div>
    </>
  );
}
function Dots({ n }: { n: number }) {
  return (
    <span aria-hidden className="grid h-5 w-9 grid-cols-4 place-items-center gap-y-[3px]">
      {Array.from({ length: 8 }, (_, i) => <i key={i} className={cn("size-[4.5px] rounded-full bg-current transition-opacity", [0, 5, 2, 7, 1, 6, 3, 4].indexOf(i) < n ? "opacity-95" : "opacity-20")} />)}
    </span>
  );
}
function NoneTile({ on, onPick }: { on: boolean; onPick: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" role="radio" aria-checked={on} onClick={() => { haptic("selection"); onPick(); }} data-invite-none className={cn(tile, "glass-tile flex flex-col items-center justify-center gap-2 text-[14px] font-medium", ring(on))}>
      <Ban size={22} strokeWidth={1.7} aria-hidden className="opacity-70" />
      {t("calls.effects.none")}
    </button>
  );
}
// The colour of what moves and of the envelope: as each comes, one of a row, or any.
function Shades({ value, onPick }: { value?: string; onPick: (hex: string | undefined) => void }) {
  const { t, format } = useI18n();
  const own = value && !SHADES.includes(value);
  const dot = "size-9 shrink-0 rounded-full transition-[scale,box-shadow] active:scale-90";
  return (
    <div role="radiogroup" aria-label={t("media.editor.colour")} className="-mx-4 flex gap-3 overflow-x-auto px-5 py-1.5 [scrollbar-width:none]">
      <button type="button" role="radio" aria-checked={!value} aria-label={t("calls.effects.none")} onClick={() => onPick(undefined)} className={cn(dot, "glass-tile grid place-items-center", ring(!value))}>
        <Ban size={17} strokeWidth={1.8} aria-hidden className="opacity-75" />
      </button>
      {SHADES.map((c, i) => (
        <button key={c} type="button" role="radio" aria-checked={value === c} aria-label={`${t("media.editor.colour")} ${format.number(i + 1)}`} data-invite-shade={c} onClick={() => { haptic("selection"); onPick(c); }} className={cn(dot, "ring-1 ring-white/15 ring-inset", ring(value === c))} style={{ backgroundColor: c }} />
      ))}
      <label className={cn(dot, "relative grid place-items-center overflow-hidden", !own && "glass-tile", ring(!!own))} style={own ? { backgroundColor: value } : undefined}>
        <Pipette size={16} strokeWidth={1.9} aria-hidden />
        <input type="color" value={value ?? "#d81e3a"} onChange={(e) => onPick(e.target.value)} aria-label={t("media.editor.colour")} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

// ----- How it opens -----

function Openings({ cover, photo, plan, design, look, onDesign }: { cover: number; photo?: string | null; plan: StudioPlan; design: InviteDesign; look: InviteStyle | null; onDesign: (c: Partial<InviteDesign>) => void }) {
  const { t, format } = useI18n();
  const now: Opening = look?.open ?? "none";
  const field = "field h-[50px] w-full px-5 text-[16px] outline-none placeholder:text-muted-foreground";
  const first = plan.host.name.trim().split(/\s+/)[0];
  return (
    <>
      <div role="radiogroup" aria-label={t("chats.plan.opening")} className="grid grid-cols-3 gap-2.5 md:grid-cols-4">
        {OPENINGS.filter((o) => o !== "none").map((o, i) => (
          <button key={o} type="button" role="radio" aria-checked={now === o} aria-label={`${t("chats.plan.opening")} ${format.number(i + 1)}`} data-invite-opening={o} onClick={() => { haptic("selection"); onDesign({ open: o }); }} className={cn(tile, ring(now === o))}>
            <InviteScene look={{ scene: null, fx: "none", open: o, much: 1, ...(design.shade ? { shade: design.shade } : {}) }} cover={cover} photo={photo} openedAt={null} small />
            {o === "doors" && (["l", "r"] as const).map((side) => <span key={side} aria-hidden className={cn("absolute inset-y-0 w-1/2 bg-[length:100%_100%]", side === "l" ? "left-0" : "right-0")} style={{ backgroundImage: `url(${artFile(`door-${side}`)})` }} />)}
            {o === "envelope" && (
              <span aria-hidden className="absolute left-1/2 grid size-[38%] -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ top: `${WAX_AT * 100}%`, aspectRatio: 1, height: "auto" } as CSSProperties}>
                <span className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${artFile("wax")})` }} />
                <span className="relative font-[family-name:invite-5,serif] text-[12px] font-bold text-[#5b101c]">{waxOf(design.wax, plan.host.name)}</span>
              </span>
            )}
          </button>
        ))}
        <NoneTile on={now === "none"} onPick={() => onDesign({ open: "none" })} />
      </div>
      {now !== "none" && (
        <div className="flex flex-col gap-2.5">
          <input value={design.hello ?? ""} onChange={(e) => onDesign({ hello: e.target.value })} maxLength={PLAN_HELLO_CHARS} placeholder={t("chats.plan.invited", { name: first })} aria-label={t("chats.plan.invited", { name: first })} dir="auto" enterKeyHint="done" className={field} data-invite-hello />
          {now === "envelope" && (
            <div className="field flex h-[50px] items-center gap-3 px-5">
              <span className="flex-1 text-[16px]">{t("chats.plan.initials")}</span>
              <input value={design.wax ?? ""} onChange={(e) => onDesign({ wax: e.target.value.replace(/\s/g, "") })} maxLength={4} placeholder={waxOf(undefined, plan.host.name)} aria-label={t("chats.plan.initials")} autoCapitalize="characters" enterKeyHint="done" className="h-full w-20 bg-transparent text-end text-[17px] font-semibold outline-none placeholder:text-muted-foreground" data-invite-wax />
            </div>
          )}
          {now === "envelope" && <Shades value={design.shade} onPick={(shade) => onDesign({ shade })} />}
        </div>
      )}
    </>
  );
}

// ----- What plays -----

function MusicChoice({ design, tune, playing, onDesign, play, stop }: { design: InviteDesign; tune: string | null; playing: boolean; onDesign: (c: Partial<InviteDesign>) => void; play: () => void; stop: () => void }) {
  const { t, format } = useI18n();
  const file = useRef<HTMLInputElement>(null);
  const [cutting, setCutting] = useState<File | null>(null);
  // One chosen plays at once (the tune changes with the plan, so it starts a moment after).
  const want = useRef<string | null>(null);
  useEffect(() => {
    if (tune && want.current && tune.startsWith(want.current)) {
      want.current = null;
      // (A moment on: what it is to play is passed down with this same change.)
      window.setTimeout(play, 30);
    }
  }, [tune, play]);
  const pick = (name: string) => {
    haptic("selection");
    if (tune === name) return playing ? stop() : play();
    want.current = name;
    onDesign({ tune: name });
  };
  const own = tune?.startsWith("own") ?? false;
  return (
    <>
      <input ref={file} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { stop(); setCutting(f); } e.target.value = ""; }} data-invite-song-file />
      {cutting ? (
        <SongCutter
          key={`${cutting.name}${cutting.size}`}
          file={cutting}
          onCancel={() => setCutting(null)}
          onCut={(song) => {
            setCutting(null);
            want.current = "own";
            onDesign({ tune: "own", song });
          }}
        />
      ) : (
        <div className={cn("glass-tile flex items-center gap-3.5 rounded-[20px] py-2.5 ps-3 pe-3 transition-shadow", ring(own))}>
          <button type="button" onClick={() => (design.song ? pick(tune && own ? tune : "own") : file.current?.click())} className="flex min-w-0 flex-1 items-center gap-3.5 text-start" data-invite-own-song>
            <span className="grid size-12 shrink-0 place-items-center rounded-[13px] bg-foreground/12">{own ? <MusicBars on={playing} /> : <Upload size={20} strokeWidth={1.9} aria-hidden />}</span>
            <span className="min-w-0 truncate text-[16px] font-semibold" dir="auto">{design.song?.name ?? t("status.music.choose")}</span>
          </button>
          {design.song && <Button variant="glass" className="shrink-0" onClick={() => file.current?.click()}>{t("status.music.another")}</Button>}
        </div>
      )}
      <div role="radiogroup" aria-label={t("status.music.title")} className="grid grid-cols-4 gap-2.5">
        {TUNES.map((name, i) => (
          <button key={name} type="button" role="radio" aria-checked={tune === name} aria-label={`${t("status.music.title")} ${format.number(i + 1)}`} data-invite-tune={name} onClick={() => pick(name)} className={cn("relative aspect-square overflow-hidden rounded-[18px] transition-[scale,box-shadow] active:scale-95", ring(tune === name))}>
            <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(/plan-covers/t${PLAN_SCENE_FIRST + i}.webp?v=3)` }} />
            <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">{tune === name ? <MusicBars on={playing} /> : <PlayMark size={20} />}</span>
          </button>
        ))}
        <button type="button" role="radio" aria-checked={!tune} onClick={() => { stop(); onDesign({ tune: "none" }); }} data-invite-tune="none" className={cn("glass-tile flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[18px] text-[13px] font-medium", ring(!tune))}>
          <Ban size={20} strokeWidth={1.7} aria-hidden className="opacity-70" />
          {t("calls.effects.none")}
        </button>
      </div>
    </>
  );
}

// A song of its maker's own: how long a stretch (a quarter of a minute, half, or one), and which, moved along the song's shape. It plays from
// the moment it is there. Cut on this device: only the stretch goes up, sealed with the plan.
const LENGTHS = [15, 30, 60];
const PICK_MAX = 80 * 1024 * 1024;
const SONG_MAX = 3_900_000;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const nameOf = (f: string) => f.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").trim().slice(0, 80);
function SongCutter({ file, onCut, onCancel }: { file: File; onCut: (song: OwnSong) => void; onCancel: () => void }) {
  const { t, locale } = useI18n();
  const [shape, setShape] = useState<{ peaks: number[]; duration: number } | null>(null);
  const [title, setTitle] = useState(nameOf(file.name));
  const [long, setLong] = useState(30);
  const [start, setStart] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(file.size > PICK_MAX ? t("status.music.tooBig") : null);
  const audio = useRef<HTMLAudioElement>(null);
  const [url] = useState(() => URL.createObjectURL(file));
  useEffect(() => {
    let live = true;
    if (file.size > PICK_MAX) return;
    void import("@/lib/media/music").then(async (m) => {
      try {
        const s = await m.songShape(file, 72);
        if (!live) return;
        setShape(s);
        setStart(Math.max(0, Math.min(s.duration - 30, s.duration / 3)));
        setPlaying(true);
      } catch {
        if (live) setProblem(t("status.music.unreadable"));
      }
      const tags = await m.songTags(file).catch(() => null);
      if (live && tags?.title) setTitle(tags.title.slice(0, 80));
    });
    return () => {
      live = false;
    };
  }, [file, t]);
  const total = shape?.duration ?? 1;
  const span = Math.min(long, total);
  useEffect(() => {
    const a = audio.current;
    if (!a || !shape) return;
    if (!playing) return a.pause();
    a.currentTime = start;
    void a.play().catch(() => setPlaying(false));
    let raf = 0;
    const tick = () => {
      setAt(a.currentTime);
      if (a.currentTime >= start + span || a.ended) { a.currentTime = start; void a.play().catch(() => {}); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, shape, start, span]);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const place = (s: number) => setStart(Math.max(0, Math.min(total - span, s)));
  const move = (e: ReactPointerEvent) => {
    if (drag.current && strip.current) place(drag.current.start + ((e.clientX - drag.current.x) / strip.current.clientWidth) * total);
  };
  const cut = async () => {
    setBusy(true);
    setPlaying(false);
    const { cutPlain, cutSong } = await import("@/lib/media/music");
    const made = await cutSong(file, start, span);
    const blob = made?.mime === "audio/mp4" ? made.blob : await cutPlain(file, start, span, SONG_MAX);
    if (!blob || blob.size > SONG_MAX) {
      setBusy(false);
      return setProblem(t("status.music.unreadable"));
    }
    onCut({ name: title, bytes: new Uint8Array(await blob.arrayBuffer()) });
  };
  const seconds = (n: number) => new Intl.NumberFormat(locale, { style: "unit", unit: "second", unitDisplay: "narrow" }).format(n);
  return (
    <div className="glass-tile flex flex-col gap-3.5 rounded-[22px] p-3.5" data-invite-cutter>
      <audio ref={audio} src={url} preload="auto" />
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 ps-1">
          <span className="block truncate text-[16px] font-semibold" dir="auto">{title}</span>
          <span className="block text-[13px] text-muted-foreground tabular-nums">{shape ? `${mmss(start)} – ${mmss(start + span)}` : problem ? "" : "…"}</span>
        </span>
        <button type="button" disabled={!shape} onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("status.music.stop") : t("status.music.listen")} className="metal grid size-11 shrink-0 place-items-center rounded-full transition-[scale,opacity] active:scale-95 disabled:opacity-40">
          {!shape && !problem ? <Spinner size={17} /> : playing ? <PauseMark size={18} /> : <PlayMark size={18} />}
        </button>
      </div>
      <div
        ref={strip}
        className="relative h-[70px] touch-none overflow-hidden rounded-[16px] bg-black/18 select-none"
        onPointerDown={(e) => { if (!shape) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, start }; haptic("selection"); }}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        role="slider"
        tabIndex={0}
        aria-label={t("status.music.part")}
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(start)}
        aria-valuetext={`${mmss(start)} – ${mmss(start + span)}`}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); place(start + d); } }}
        data-invite-strip
      >
        <div aria-hidden className="flex size-full items-center gap-[2px] px-1.5">
          {(shape?.peaks ?? Array.from({ length: 72 }, () => 0.1)).map((v, i, all) => {
            const p = (i + 0.5) / all.length;
            return <span key={i} className={cn("min-w-0 flex-1 rounded-full transition-[height,background-color] duration-300", p >= start / total && p <= (start + span) / total ? "bg-foreground" : "bg-foreground/22")} style={{ height: `${Math.round(6 + v * 46)}px` }} />;
          })}
        </div>
        {shape && (
          <span aria-hidden className="pointer-events-none absolute inset-y-1 rounded-[12px] ring-2 ring-foreground ring-inset" style={{ left: `${(start / total) * 100}%`, width: `${(span / total) * 100}%` }}>
            {playing && <span className="absolute inset-y-1 w-[2px] rounded-full bg-foreground" style={{ left: `${Math.max(0, Math.min(1, (at - start) / span)) * 100}%` }} />}
          </span>
        )}
      </div>
      {shape && total > 16 && <Segmented id="invite-long" label={t("status.music.part")} value={String(long)} onChange={(v) => { setLong(Number(v)); setStart((s) => Math.max(0, Math.min(total - Math.min(Number(v), total), s))); }} options={LENGTHS.filter((n) => n === 15 || n < total + 15).map((n) => ({ value: String(n), label: seconds(n) }))} />}
      {problem && <p role="alert" className="px-1 text-[13.5px] text-(--danger)">{problem}</p>}
      <div className="flex gap-2.5">
        <Button variant="glass" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button className="min-w-0 flex-1" disabled={!shape || busy} onClick={() => void cut()} data-invite-cut>{busy ? <Spinner size={16} /> : t("status.music.add")}</Button>
      </div>
    </div>
  );
}

// ----- Its words -----

function Words({ design, title, onDesign }: { design: InviteDesign; title: string; onDesign: (c: Partial<InviteDesign>) => void }) {
  const { t, format } = useI18n();
  const shown = title.trim() || t("chats.plan.name");
  return (
    <>
      <div role="radiogroup" aria-label={t("media.editor.colour")} className="grid grid-cols-4 gap-2.5">
        {Array.from({ length: PLAN_INKS }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={(design.ink ?? 0) === i} aria-label={`${t("media.editor.colour")} ${format.number(i + 1)}`} data-invite-ink={i} onClick={() => { haptic("selection"); onDesign({ ink: i || undefined }); }} className={cn("grid h-14 place-items-center rounded-[16px] bg-[#2b2930] transition-[scale,box-shadow] active:scale-95", ring((design.ink ?? 0) === i))}>
            <span className={cn("text-[24px] leading-none font-bold", planFontClass(design.font), inkClass(i))}>Aa</span>
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label={t("chats.plan.titleStyle")} className="grid grid-cols-2 gap-2.5">
        {Array.from({ length: PLAN_FONTS }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={design.font === i} aria-label={`${t("chats.plan.titleStyle")} ${format.number(i + 1)}`} data-invite-font={i} onClick={() => { haptic("selection"); onDesign({ font: i }); }} className={cn("glass-tile grid h-[68px] min-w-0 place-items-center overflow-hidden rounded-[18px] px-3 transition-[scale,box-shadow] active:scale-95", ring(design.font === i))}>
            <span className={cn("block w-full truncate py-1 text-center text-[21px] leading-[1.3]!", planFontClass(i))} dir="auto">{shown}</span>
          </button>
        ))}
      </div>
      <div className="glass-tile flex min-h-[54px] items-center gap-3 rounded-[18px] px-4">
        <span className="min-w-0 flex-1 text-[16px]">{t("chats.plan.countdown")}</span>
        <Switch checked={design.count !== false} onChange={(on) => onDesign({ count: on ? undefined : false })} label={t("chats.plan.countdown")} />
      </div>
    </>
  );
}

// ----- Its link in other apps -----

// The very picture the link will have, drawn by the server as it draws the real one, in a message as a chat shows it.
function LinkPicture({ plan, design }: { plan: StudioPlan; design: InviteDesign }) {
  const { t } = useI18n();
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const look = JSON.stringify(planLookOf({ ...plan.body, ...designBody(design) }));
  const picture = design.picture?.bytes;
  useEffect(() => {
    const stop = new AbortController();
    setBusy(true);
    const id = window.setTimeout(async () => {
      try {
        let own: string | undefined;
        if (picture) {
          let bin = "";
          for (let i = 0; i < picture.length; i += 8192) bin += String.fromCharCode(...picture.subarray(i, i + 8192));
          own = btoa(bin);
        }
        const res = await fetch("/api/plans/card", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ look: JSON.parse(look), ...(own ? { picture: own } : {}), ...(plan.id ? { plan: plan.id } : {}) }), signal: stop.signal });
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (stop.signal.aborted) return;
        setUrl((was) => { if (was) URL.revokeObjectURL(was); return URL.createObjectURL(blob); });
        setBusy(false);
      } catch {
        if (!stop.signal.aborted) setBusy(false);
      }
    }, 260);
    return () => {
      window.clearTimeout(id);
      stop.abort();
    };
  }, [look, picture, plan.id]);
  const first = plan.host.name.trim().split(/\s+/)[0];
  const title = design.names && plan.body.title ? plan.body.title : t("chats.plan.invited", { name: first });
  return (
    <div className="w-[min(100%,400px)] px-4 md:px-5" data-link-picture={busy ? "busy" : url ? "ready" : "none"}>
      <div className="overflow-hidden rounded-[20px] bg-foreground/[0.11] shadow-[0_14px_34px_rgb(0_0_0/0.28)]">
        <div className="relative aspect-[1200/630] bg-foreground/[0.07]">
          {url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", busy && "opacity-70")} />
          )}
          {busy && <span className="absolute inset-0 grid place-items-center"><Spinner size={22} /></span>}
        </div>
        <div className="flex flex-col gap-0.5 px-3.5 pt-2.5 pb-3">
          <span className="truncate text-[15.5px] font-semibold" dir="auto">{title}</span>
          <span className="line-clamp-2 text-[13.5px] leading-[18px] opacity-75" dir="auto">{design.line?.trim() || (design.names && plan.body.title ? t("chats.plan.invited", { name: first }) : t("chats.plan.ogText"))}</span>
          <span className="text-[13px] opacity-55">{typeof window === "undefined" ? "" : window.location.host}</span>
        </div>
      </div>
    </div>
  );
}

function LinkChoice({ design, onDesign }: { design: InviteDesign; onDesign: (c: Partial<InviteDesign>) => void }) {
  const { t, format } = useI18n();
  const file = useRef<HTMLInputElement>(null);
  const choose = async (f: File | undefined) => {
    if (!f) return;
    try {
      const img = await createImageBitmap(f, { imageOrientation: "from-image" });
      const c = document.createElement("canvas");
      c.width = 1200;
      c.height = 630;
      const k = Math.max(1200 / img.width, 630 / img.height);
      const g = c.getContext("2d");
      if (!g) return;
      g.drawImage(img, (1200 - img.width * k) / 2, (630 - img.height * k) / 2, img.width * k, img.height * k);
      img.close();
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.86));
      if (blob) onDesign({ picture: { bytes: new Uint8Array(await blob.arrayBuffer()), url: URL.createObjectURL(blob) } });
    } catch {
      // Not a picture this browser can read: nothing changes.
    }
  };
  const has = !!design.picture || !!design.pic;
  const style = design.style ?? 0;
  return (
    <>
      <div role="radiogroup" aria-label={t("chats.plan.linkPreview")} className="grid grid-cols-3 gap-2.5">
        {[0, 1, 2].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={style === i} aria-label={`${t("chats.plan.linkPreview")} ${format.number(i + 1)}`} data-link-style={i} onClick={() => { haptic("selection"); onDesign({ style: i || undefined }); }} className={cn("glass-tile relative flex aspect-[1.7] overflow-hidden rounded-[16px] p-2.5 transition-[scale,box-shadow] active:scale-95", i === 0 ? "items-end" : "items-center justify-center", ring(style === i))}>
            <span aria-hidden className={cn("flex flex-col gap-[5px]", i === 0 ? "w-3/4 items-start" : "items-center", i === 2 ? "h-full w-[70%] justify-center rounded-[5px] bg-[#fbf2e2] text-[#33241a]" : i === 1 && "w-3/4")}>
              <i className="block h-[4px] w-[34%] rounded-full bg-current opacity-55" />
              <i className="block h-[8px] w-[78%] rounded-full bg-current" />
              <i className="block h-[4px] w-[50%] rounded-full bg-current opacity-55" />
            </span>
          </button>
        ))}
      </div>
      <div className="glass-tile flex min-h-[54px] items-center gap-3 rounded-[18px] px-4">
        <span className="min-w-0 flex-1 text-[16px]">{t("chats.plan.showName")}</span>
        <Switch checked={design.names} onChange={(names) => onDesign({ names })} label={t("chats.plan.showName")} />
      </div>
      <input value={design.line ?? ""} onChange={(e) => onDesign({ line: e.target.value })} maxLength={PLAN_CARD_LINE} placeholder={t("chats.plan.ogText")} aria-label={t("chats.plan.linkPreview")} dir="auto" enterKeyHint="done" className="field h-[50px] w-full px-5 text-[16px] outline-none placeholder:text-muted-foreground" data-link-line />
      <div className="flex gap-2.5">
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} data-link-file />
        <Button variant="glass" className="min-w-0 flex-1" onClick={() => file.current?.click()}><Images size={18} strokeWidth={1.9} aria-hidden />{t("media.attach.photos")}</Button>
        {has && <Button variant="glass" aria-label={t("media.photo.remove")} onClick={() => onDesign({ picture: undefined, pic: undefined })} data-link-clear><Trash2 size={18} strokeWidth={1.9} aria-hidden /></Button>}
      </div>
      <p className="px-1 text-[13.5px] leading-[18px] text-muted-foreground">{t("chats.plan.cardPublic")}</p>
    </>
  );
}

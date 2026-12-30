"use client";

// "Photos of me" in a plan's album. The selfie: the camera in a circle, one press. The look: every photo of the album goes by
// under a line of light, the selfie in the middle with a ring that fills as they are read, and each photo one is in flies into it.
// Then the album they make takes its place at the top of the page by person (plan-album.tsx). What it wasn't sure of is asked,
// a face at a time. All of it on this device (lib/face/match.ts).

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { closeCamera, openCamera } from "@/lib/face/engine";
import { closeMatch, facesIn, keepMyAlbum, keepMyFace, lookThrough, openMatch, type MyAlbum } from "@/lib/face/match";
import { FaceGlyph } from "./face-glyph";
import { useI18n } from "./i18n";
import { ensureDevice } from "./permission-store";
import { photoForFaces, photoUrl } from "./plan-api";
import { RollingText } from "./plan-expense";
import { Button, IconButton, Spinner, useLayer, useReduceMotion } from "./ui";

type Photo = { id: string; who: string; at: number };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function MeFlow({ planId, planKey, photos, onClose, onDone }: { planId: string; planKey: string; photos: Photo[]; onClose: () => void; onDone: (album: MyAlbum) => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [me, setMe] = useState<{ code: Float32Array; face: string } | null>(null);
  // The engine is fetched while the selfie is being taken, and let go with the page.
  useEffect(() => {
    void openMatch().catch(() => undefined);
    return () => closeMatch();
  }, []);
  useLayer(true, onClose);
  return (
    <motion.div className="absolute inset-0 z-10 flex flex-col overflow-hidden rounded-t-[34px] bg-background dark:bg-card" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0 }} data-album-me={me ? "look" : "selfie"}>
      <AnimatePresence mode="popLayout" initial={false}>
        {me ? (
          <motion.div key="look" className="absolute inset-0" exit={{ opacity: 0 }}>
            <Look planId={planId} planKey={planKey} photos={photos} me={me} onAgain={() => setMe(null)} onDone={onDone} />
          </motion.div>
        ) : (
          <motion.div key="selfie" className="absolute inset-0 flex flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
            <Selfie onFace={(code, face) => { keepMyFace(code); setMe({ code, face }); }} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute start-3.5 top-3.5 z-20">
        <IconButton label={t("common.close")} icon={X} onClick={onClose} data-album-me-close />
      </div>
    </motion.div>
  );
}

// ---------- The selfie ----------

function Selfie({ onFace }: { onFace: (code: Float32Array, face: string) => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const pick = useRef<HTMLInputElement>(null);
  const [cam, setCam] = useState<"asking" | "on" | "off">("asking");
  // The picture just taken, held in the circle while it is read.
  const [still, setStill] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        if (!(await ensureDevice("camera"))) throw new Error("refused");
        const s = await openCamera(video.current!);
        if (!live) return closeCamera(s);
        stream.current = s;
        setCam("on");
      } catch {
        if (live) setCam("off");
      }
    })();
    return () => {
      live = false;
      closeCamera(stream.current);
    };
  }, []);
  const read = async (from: HTMLCanvasElement | ImageBitmap, mirror: boolean) => {
    // The circle's own square of it, to hold there and to carry into the look.
    const side = Math.min(from.width, from.height);
    const c = document.createElement("canvas");
    c.width = c.height = 420;
    const g = c.getContext("2d")!;
    if (mirror) {
      g.translate(420, 0);
      g.scale(-1, 1);
    }
    g.drawImage(from, (from.width - side) / 2, (from.height - side) / 2, side, side, 0, 0, 420, 420);
    const shown = c.toDataURL("image/jpeg", 0.86);
    setNote(null);
    setStill(shown);
    try {
      const [face] = await facesIn(from);
      if (!face || face.box[2] * from.width < 60) {
        haptic("warning");
        setNote(t("chats.plan.meNoFace"));
        setShake((n) => n + 1);
        setStill(null);
        return;
      }
      haptic("success");
      onFace(face.code, shown);
    } catch {
      setNote(t("chats.plan.failed"));
      setStill(null);
    }
  };
  const shoot = () => {
    const v = video.current;
    if (!v?.videoWidth || still) return;
    haptic("rigid");
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    void read(c, true);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center px-6 pt-[72px] pb-[calc(env(safe-area-inset-bottom)+22px)] text-center">
      <motion.h2 className="max-w-[300px] text-[26px] leading-[1.14] font-bold tracking-[-0.025em] text-balance" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.5, bounce: 0.1, delay: 0.06 }}>
        {t("chats.plan.meSelfie")}
      </motion.h2>
      <motion.p className="mt-2 max-w-[300px] text-[15px] leading-[1.38] text-muted-foreground text-balance" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.5, bounce: 0.1, delay: 0.12 }}>
        {t("chats.plan.mePrivate")}
      </motion.p>
      <div className="grid min-h-0 flex-1 place-items-center py-5">
        <motion.div key={shake} className="relative aspect-square h-[min(100%,300px)] max-w-full" initial={shake || reduce ? false : { scale: 0.7, opacity: 0 }} animate={shake && !reduce ? { x: [0, -12, 11, -8, 6, -3, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }} transition={shake ? { duration: 0.46 } : { type: "spring", visualDuration: 0.55, bounce: 0.22, delay: 0.1 }}>
          <span className="absolute inset-0 overflow-hidden rounded-full bg-foreground/[0.07]" data-album-me-circle>
            <video ref={video} muted playsInline className={cn("size-full -scale-x-100 object-cover transition-opacity duration-500", cam === "on" ? "opacity-100" : "opacity-0")} />
            {cam !== "on" && !still && <span className="absolute inset-0 grid place-items-center text-foreground/35"><FaceGlyph state="idle" size={104} /></span>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {still && <img src={still} alt="" className="absolute inset-0 size-full object-cover" />}
            {still && <span aria-hidden className="me-sheen absolute inset-0" />}
          </span>
          <span aria-hidden className={cn("absolute -inset-[9px] rounded-full border-[3px] transition-colors duration-300", still ? "me-ring border-transparent" : "border-foreground/12")} />
        </motion.div>
      </div>
      <p role="status" className={cn("min-h-[22px] pb-4 text-[15px] font-medium transition-opacity", note ? "opacity-100" : "opacity-0")} data-album-me-note>
        {note}
      </p>
      <div className="grid w-full max-w-[320px] grid-cols-3 items-center">
        <span className="justify-self-start">
          <IconButton label={t("chats.plan.photos")} icon={ImagePlus} onClick={() => pick.current?.click()} disabled={!!still} />
        </span>
        <button type="button" onClick={shoot} disabled={cam !== "on" || !!still} aria-label={t("chats.plan.meSelfie")} className="grid size-[76px] place-items-center justify-self-center rounded-full border-[4px] border-foreground transition-[scale,opacity] duration-150 active:scale-[0.93] disabled:opacity-35" data-album-me-shoot>
          <span className="grid size-[58px] place-items-center rounded-full bg-foreground text-background">{still && <Spinner />}</span>
        </button>
      </div>
      <input
        ref={pick}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            const b = await createImageBitmap(f);
            await read(b, false);
            b.close();
          } catch {
            setNote(t("chats.plan.photoFailed"));
          }
        }}
        data-album-me-input
      />
    </div>
  );
}

// ---------- The look ----------

const COLS = 4;

function Look({ planId, planKey, photos, me, onAgain, onDone }: { planId: string; planKey: string; photos: Photo[]; me: { code: Float32Array; face: string }; onAgain: () => void; onDone: (album: MyAlbum) => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const [state, setState] = useState<Record<string, "no" | "yes">>({});
  const [done, setDone] = useState(0);
  const [hits, setHits] = useState(0);
  const [end, setEnd] = useState<"looking" | "found" | "none" | "failed">("looking");
  const [small, setSmall] = useState<Record<string, string>>({});
  const wall = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  // Scattered, so the looking runs over everyone's photos and not one person's after another's.
  const order = useMemo(() => [...photos].sort((a, b) => (a.id < b.id ? -1 : 1)), [photos]);
  const total = order.length;
  const row = Math.min(Math.floor(done / COLS), Math.floor((total - 1) / COLS));
  // Only the rows about to be looked at, and a few either side.
  const from = Math.max(0, row - 4) * COLS;
  const shown = order.slice(from, (row + 7) * COLS);
  const shownIds = shown.map((p) => p.id).join();
  useEffect(() => {
    let live = true;
    for (const id of shownIds.split(",")) if (id) void photoUrl(planId, planKey, id, true).then((u) => live && u && setSmall((m) => (m[id] ? m : { ...m, [id]: u })));
    return () => {
      live = false;
    };
  }, [planId, planKey, shownIds]);

  // A photo one is in, going into the selfie.
  const fly = useCallback(
    (id: string) => {
      const from = wall.current?.querySelector<HTMLElement>(`[data-look="${id}"] img`);
      const to = heart.current;
      const over = box.current;
      if (reduce || !from || !to || !over) return;
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const o = over.getBoundingClientRect();
      if (a.bottom < o.top || a.top > o.bottom) return;
      const c = from.cloneNode() as HTMLElement;
      c.className = "pointer-events-none absolute z-[3] rounded-[14px] object-cover shadow-[0_14px_34px_rgb(0_0_0/0.34)]";
      Object.assign(c.style, { left: `${a.left - o.left}px`, top: `${a.top - o.top}px`, width: `${a.width}px`, height: `${a.height}px` });
      over.append(c);
      const x = b.left + b.width / 2 - a.left - a.width / 2;
      const y = b.top + b.height / 2 - a.top - a.height / 2;
      const way = x > 0 ? -1 : 1;
      c.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `translate(${x * 0.16 + way * 18}px, ${y * 0.1 - 22}px) scale(1.24) rotate(${way * 6}deg)`, opacity: 1, offset: 0.34, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
          { transform: `translate(${x}px, ${y}px) scale(0.42) rotate(0deg)`, opacity: 0.9, offset: 0.94 },
          { transform: `translate(${x}px, ${y}px) scale(0.3)`, opacity: 0 },
        ],
        { duration: 820, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
      ).onfinish = () => {
        c.remove();
        to.animate([{ scale: "1" }, { scale: "1.07" }, { scale: "1" }], { duration: 300, easing: "ease-out" });
      };
    },
    [reduce],
  );

  useEffect(() => {
    let live = true;
    const began = performance.now();
    // Told one after another, never in a burst: a small album would be over before it was seen.
    const told: { id: string; hit: boolean }[] = [];
    const gap = Math.max(16, Math.min(150, 2600 / Math.max(1, total)));
    let last = 0;
    let frame = 0;
    const tell = (now: number) => {
      if (!live) return;
      frame = requestAnimationFrame(tell);
      if (!told.length || now - last < gap) return;
      last = now;
      const { id, hit } = told.shift()!;
      setState((m) => ({ ...m, [id]: hit ? "yes" : "no" }));
      setDone((n) => n + 1);
      if (hit) {
        haptic("light");
        setHits((n) => n + 1);
        fly(id);
      }
    };
    frame = requestAnimationFrame(tell);
    void (async () => {
      try {
        const album = await lookThrough(order.map((p) => p.id), me.code, null, (id) => photoForFaces(planId, planKey, id), (id, hit) => told.push({ id, hit }), () => !live);
        while (live && told.length) await wait(40);
        if (!live) return;
        keepMyAlbum(planId, album);
        await wait(Math.max(700, 2000 - (performance.now() - began)));
        if (!live) return;
        setHits(album.mine.length);
        if (!album.mine.length && !album.maybe.length) {
          setEnd("none");
          haptic("warning");
          return;
        }
        setEnd("found");
        haptic("success");
        await wait(reduce ? 400 : 1050);
        if (live) onDone(album);
      } catch {
        if (live) setEnd("failed");
      }
    })();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
    // Once for each selfie (and each try again).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const share = end === "found" ? 1 : total ? done / total : 0;
  const R = 86;
  const over = end !== "looking";
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden [container-type:inline-size]">
      {/* The wall: it climbs as it is read, each photo lit as the light passes it, the ones with me in keeping their colour. */}
      <motion.div className="absolute inset-0" animate={{ opacity: over ? 0.25 : 1, filter: over ? "blur(6px)" : "blur(0px)" }} transition={{ duration: 0.6 }}>
        <div ref={wall} className="absolute inset-x-2 top-1/2 grid grid-cols-4 gap-1.5 transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)]" style={{ transform: `translateY(calc(${-(row - from / COLS)} * (25cqw + 0px) - 12cqw))` }} data-album-look-wall>
          {shown.map((p) => (
            <div key={p.id} className={cn("relative aspect-square overflow-hidden rounded-[14px] bg-foreground/[0.06] transition-[opacity,filter,scale] duration-500", state[p.id] === "yes" ? "opacity-100" : state[p.id] === "no" ? "scale-[0.96] opacity-[0.22] grayscale" : "opacity-60 grayscale-[0.7]")} data-look={p.id} data-look-state={state[p.id] ?? "wait"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {small[p.id] && <img src={small[p.id]} alt="" draggable={false} className="size-full object-cover" />}
              {state[p.id] === "yes" && <span aria-hidden className="absolute inset-0 rounded-[14px] shadow-[inset_0_0_0_2.5px_white]" />}
              {state[p.id] && <span aria-hidden className="me-blink absolute inset-0 bg-white" />}
            </div>
          ))}
        </div>
        {!reduce && !over && <span aria-hidden className="me-beam absolute inset-x-0 h-[34%]" />}
      </motion.div>
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(closest-side_at_50%_46%,var(--me-ground)_38%,color-mix(in_oklab,var(--me-ground)_78%,transparent)_58%,transparent_118%),linear-gradient(180deg,var(--me-ground),transparent_24%,transparent_70%,var(--me-ground)_92%)] [--me-ground:var(--background)] dark:[--me-ground:var(--card)]" />
      <div className="absolute inset-0 flex flex-col items-center justify-center pb-[8%] text-center">
        <motion.div ref={heart} className="relative size-[196px]" initial={reduce ? false : { scale: 1.45 }} animate={{ scale: end === "found" ? 1.08 : 1 }} transition={{ type: "spring", visualDuration: 0.6, bounce: 0.24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={me.face} alt="" className={cn("absolute inset-[18px] size-[160px] rounded-full object-cover transition-[filter] duration-500", end === "none" && "grayscale")} />
          {!over && !reduce && <span aria-hidden className="me-sheen absolute inset-[18px] overflow-hidden rounded-full" />}
          <svg viewBox="0 0 196 196" className="absolute inset-0 -rotate-90" fill="none" strokeLinecap="round" aria-hidden>
            <circle cx="98" cy="98" r={R} stroke="currentColor" strokeOpacity="0.13" strokeWidth="6" />
            <circle cx="98" cy="98" r={R} stroke="currentColor" strokeWidth="6" pathLength={1} strokeDasharray={`${Math.max(0.001, share)} 1`} className="transition-[stroke-dasharray] duration-500 ease-out" />
          </svg>
          <AnimatePresence>
            {(hits > 0 || end === "found") && (
              <motion.span key="n" className="metal absolute end-1 bottom-2 grid h-11 min-w-11 place-items-center rounded-full px-3 text-[17px] font-bold tabular-nums" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0.42 }} data-album-look-hits>
                {end === "found" && !hits ? <Check size={20} strokeWidth={2.8} aria-hidden /> : <RollingText text={format.number(hits)} />}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={end} className="mt-6 px-8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }} role="status">
            <p className="text-[22px] font-bold tracking-[-0.02em] text-balance">{t(end === "looking" ? "chats.plan.meLooking" : end === "found" ? "chats.plan.me" : end === "none" ? "chats.plan.meNone" : "chats.plan.failed")}</p>
            {end === "looking" && (
              <p className="mt-1 text-[15px] font-medium text-muted-foreground tabular-nums">
                {format.number(done)} / {format.number(total)}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {(end === "none" || end === "failed") && (
          <motion.div key="again" className="absolute inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+22px)] z-[4]" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Button
              className="w-full"
              onClick={() => {
                if (end === "none") return onAgain();
                setState({});
                setDone(0);
                setHits(0);
                setEnd("looking");
                setRun((n) => n + 1);
              }}
              data-album-look-again
            >
              {t(end === "none" ? "media.scan.retake" : "settings.bump.again")}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Is this you? ----------

// The faces it wasn't sure of, likeliest first: each big, in a circle, over the photo it is from. The answer teaches the album.
export function MeAsk({ planId, planKey, list, onAnswer, onClose }: { planId: string; planKey: string; list: MyAlbum["maybe"]; onAnswer: (id: string, yes: boolean) => void; onClose: () => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  useLayer(true, onClose);
  const [asked] = useState(list);
  const [i, setI] = useState(0);
  const [way, setWay] = useState(1);
  const [urls, setUrls] = useState<Record<string, { url: string; w: number; h: number }>>({});
  const cur = asked[i];
  useEffect(() => {
    let live = true;
    for (const m of asked.slice(i, i + 3))
      void photoUrl(planId, planKey, m.id, false).then(async (u) => {
        if (!u) return;
        const img = new Image();
        img.src = u;
        await img.decode().catch(() => undefined);
        if (live) setUrls((all) => (all[m.id] ? all : { ...all, [m.id]: { url: u, w: img.naturalWidth || 1, h: img.naturalHeight || 1 } }));
      });
    return () => {
      live = false;
    };
  }, [asked, i, planId, planKey]);
  const say = (yes: boolean) => {
    if (!cur) return;
    haptic(yes ? "success" : "light");
    setWay(yes ? 1 : -1);
    onAnswer(cur.id, yes);
    if (i + 1 >= asked.length) window.setTimeout(onClose, 260);
    setI(i + 1);
  };
  const pic = cur ? urls[cur.id] : undefined;
  // The face with some room round it, filling the circle.
  const D = 250;
  const k = pic && cur ? D / Math.max(cur.box[2] * pic.w * 1.9, cur.box[3] * pic.h * 1.6, 1) : 1;
  return (
    <motion.div role="dialog" aria-label={t("chats.plan.meAsk")} className="absolute inset-0 z-20 flex flex-col items-center overflow-hidden rounded-t-[34px] bg-background px-6 pt-[72px] pb-[calc(env(safe-area-inset-bottom)+22px)] dark:bg-card" initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.06 }} data-album-ask>
      <div className="absolute start-3.5 top-3.5">
        <IconButton label={t("common.close")} icon={X} onClick={onClose} />
      </div>
      <h2 className="text-[26px] font-bold tracking-[-0.025em]">{t("chats.plan.meAsk")}</h2>
      <p className="mt-1 text-[15px] font-medium text-muted-foreground tabular-nums">
        {format.number(Math.min(i + 1, asked.length))} / {format.number(asked.length)}
      </p>
      <div className="grid min-h-0 w-full flex-1 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {cur && (
            <motion.div key={cur.id} className="relative overflow-hidden rounded-full bg-foreground/[0.07] shadow-[0_24px_60px_rgb(0_0_0/0.22)]" style={{ width: D, height: D }} initial={reduce ? { opacity: 0 } : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1, x: 0, rotate: 0 }} exit={reduce ? { opacity: 0 } : { x: way * 320, rotate: way * 16, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.18 }}>
              {pic && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pic.url} alt="" draggable={false} className="absolute max-w-none" style={{ width: pic.w * k, height: pic.h * k, left: D / 2 - (cur.box[0] + cur.box[2] / 2) * pic.w * k, top: D / 2 - (cur.box[1] + cur.box[3] / 2) * pic.h * k }} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="grid w-full max-w-[340px] grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={() => say(false)} data-album-ask-no>
          {t("chats.plan.meNo")}
        </Button>
        <Button onClick={() => say(true)} data-album-ask-yes>
          {t("chats.plan.meYes")}
        </Button>
      </div>
    </motion.div>
  );
}

"use client";

// The camera for an update, after Telegram's story camera: the picture fills the screen, a tap on the round key takes a photo
// and a hold films (slid up, it zooms; slid to the lock, it films with nobody holding). Two taps on the picture turn the camera
// round, a pinch zooms. At the top the flash and the two-camera and collage keys, at the foot the gallery, the shutter and the turn.
//
// Everything is drawn onto one tall canvas and what is taken is that canvas, so a photo or a film is exactly what was on the
// screen: turned round part way through, zoomed, with the second camera's small picture where it was dragged to, or a collage
// filled a part at a time. A phone that can't run both cameras at once takes the big picture, turns, and then takes the small one.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Columns2, Grid2x2, Images, Lock, PictureInPicture2, Rows2, SwitchCamera, Type, X, Zap, ZapOff, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";
import { ensureDevice } from "./permission-store";
import { useLayer, useMounted, useReduceMotion } from "./ui";

const W = 1080;
const H = 1920;
const FILM_W = 720;
const FILM_H = 1280;
const LONGEST = 60;
type Facing = "user" | "environment";
type Box = { x: number; y: number; w: number; h: number };
// The collages, each part as a share of the picture.
const GRIDS: Record<string, Box[]> = {
  rows: [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }],
  columns: [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }],
  three: [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }],
  four: [{ x: 0, y: 0, w: 0.5, h: 0.5 }, { x: 0.5, y: 0, w: 0.5, h: 0.5 }, { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }],
};
type Grid = keyof typeof GRIDS | null;

const filmType = () => ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
const openCamera = (facing: Facing) => navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } });
const stop = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());

async function play(video: HTMLVideoElement, stream: MediaStream) {
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play().catch(() => {});
}
// A camera's picture into a box of the canvas, filling it, turned over for the front camera as a mirror is.
function cover(ctx: CanvasRenderingContext2D, src: HTMLVideoElement | HTMLCanvasElement, b: Box, mirror: boolean, zoom = 1) {
  const sw = src instanceof HTMLVideoElement ? src.videoWidth : src.width;
  const sh = src instanceof HTMLVideoElement ? src.videoHeight : src.height;
  if (!sw || !sh) return;
  const k = Math.max(b.w / sw, b.h / sh) * zoom;
  const cw = b.w / k;
  const ch = b.h / k;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  if (mirror) {
    ctx.translate(b.x * 2 + b.w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, b.x, b.y, b.w, b.h);
  ctx.restore();
}

export function StoryCamera({ open, onClose, onPhoto, onVideo, onGallery, onText }: { open: boolean; onClose: () => void; onPhoto: (file: File) => void; onVideo: (file: File) => void; onGallery: () => void; onText: () => void }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="camera" role="dialog" data-story-camera className="fixed inset-0 z-[70] bg-black text-white" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", visualDuration: 0.34, bounce: 0 }}>
          <Camera onClose={onClose} onPhoto={onPhoto} onVideo={onVideo} onGallery={onGallery} onText={onText} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Camera({ onClose, onPhoto, onVideo, onGallery, onText }: { onClose: () => void; onPhoto: (file: File) => void; onVideo: (file: File) => void; onGallery: () => void; onText: () => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  useLayer(true, onClose);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<"asking" | "on" | "refused">("asking");
  const [facing, setFacing] = useState<Facing>("environment");
  const [flash, setFlash] = useState(false);
  const [dual, setDual] = useState(false);
  const [grid, setGrid] = useState<Grid>(null);
  const [filled, setFilled] = useState(0);
  const [filming, setFilming] = useState<{ since: number; locked: boolean } | null>(null);
  const [secs, setSecs] = useState(0);
  const [blink, setBlink] = useState(0);
  const [turning, setTurning] = useState(false);
  const [second, setSecond] = useState(false);
  // Everything the drawing reads, outside React so a frame never waits for it.
  const cam = useRef<{ main: MediaStream | null; other: MediaStream | null; mainV: HTMLVideoElement | null; otherV: HTMLVideoElement | null; facing: Facing; zoom: number; pip: { x: number; y: number }; dual: boolean; grid: Grid; parts: HTMLCanvasElement[]; held: HTMLCanvasElement | null; fade: number }>({
    main: null, other: null, mainV: null, otherV: null, facing: "environment", zoom: 1, pip: { x: 0.05, y: 0.1 }, dual: false, grid: null, parts: [], held: null, fade: 0,
  });
  const rec = useRef<{ r: MediaRecorder; chunks: Blob[]; mic: MediaStream | null; out: MediaStream; keep: boolean; at: number } | null>(null);

  const draw = useCallback((c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d");
    const s = cam.current;
    if (!ctx || !s.mainV) return;
    const mirror = s.facing === "user";
    if (s.grid) {
      const gap = c.width * 0.008;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, c.width, c.height);
      for (const [i, g] of GRIDS[s.grid].entries()) {
        const b = { x: g.x * c.width + (g.x ? gap : 0), y: g.y * c.height + (g.y ? gap : 0), w: g.w * c.width - (g.x || g.w < 1 ? gap : 0), h: g.h * c.height - (g.y || g.h < 1 ? gap : 0) };
        if (s.parts[i]) cover(ctx, s.parts[i], b, false);
        else if (i === s.parts.length) cover(ctx, s.mainV, b, mirror, s.zoom);
        else {
          ctx.fillStyle = "#1b1b1e";
          ctx.fillRect(b.x, b.y, b.w, b.h);
        }
      }
      return;
    }
    // Waiting for the small picture on a phone with one camera at a time: the big one is already taken.
    if (s.held) cover(ctx, s.held, { x: 0, y: 0, w: c.width, h: c.height }, false);
    else cover(ctx, s.mainV, { x: 0, y: 0, w: c.width, h: c.height }, mirror, s.zoom);
    const small = s.held ? s.mainV : s.otherV;
    if (s.dual && small) {
      const w = c.width * 0.32;
      const h = w * 1.36;
      const b = { x: s.pip.x * c.width, y: s.pip.y * c.height, w, h };
      const r = w * 0.17;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, w, h, r);
      ctx.clip();
      cover(ctx, small, b, s.held ? mirror : !mirror);
      ctx.restore();
      ctx.lineWidth = c.width * 0.005;
      ctx.strokeStyle = "rgb(255 255 255 / 0.9)";
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, w, h, r);
      ctx.stroke();
    }
  }, []);

  // The cameras, for as long as this is open.
  useEffect(() => {
    let live = true;
    let frame = 0;
    const s = cam.current;
    s.mainV = document.createElement("video");
    s.otherV = document.createElement("video");
    const loop = () => {
      const c = canvas.current;
      if (c) draw(c);
      frame = requestAnimationFrame(loop);
    };
    void (async () => {
      if (!(await ensureDevice("camera"))) return live && setReady("refused");
      try {
        const m = await openCamera("environment");
        if (!live) return stop(m);
        s.main = m;
        const f = m.getVideoTracks()[0]?.getSettings().facingMode as Facing | undefined;
        // A computer's one camera faces the person.
        s.facing = f ?? (matchMedia("(pointer: coarse)").matches ? "environment" : "user");
        setFacing(s.facing);
        await play(s.mainV!, m);
        if (!live) return;
        setReady("on");
        frame = requestAnimationFrame(loop);
      } catch {
        if (live) setReady("refused");
      }
    })();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      const r = rec.current;
      if (r) {
        r.keep = false;
        if (r.r.state !== "inactive") r.r.stop();
        stop(r.mic);
      }
      stop(s.main);
      stop(s.other);
      s.main = s.other = null;
    };
  }, [draw]);

  const turn = async (to?: Facing) => {
    const s = cam.current;
    if (turning) return;
    const next = to ?? (s.facing === "user" ? "environment" : "user");
    haptic("rigid");
    setTurning(true);
    try {
      if (s.other && s.dual) {
        // Both are running: they change places.
        [s.main, s.other] = [s.other, s.main];
        [s.mainV, s.otherV] = [s.otherV, s.mainV];
      } else {
        stop(s.main);
        s.main = await openCamera(next);
        await play(s.mainV!, s.main);
      }
      s.facing = next;
      s.zoom = 1;
      setFacing(next);
      if (next === "user") torch(false);
    } catch {
      // No second camera: the one there was is opened again.
      s.main = await openCamera(s.facing).catch(() => null);
      if (s.main) await play(s.mainV!, s.main);
    }
    setTurning(false);
  };
  const torch = (on: boolean) => void cam.current.main?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }).catch(() => {});
  const pickDual = async () => {
    const s = cam.current;
    const on = !s.dual;
    haptic("light");
    s.dual = on;
    s.grid = null;
    s.parts = [];
    s.held = null;
    setDual(on);
    setGrid(null);
    setSecond(false);
    if (!on) {
      stop(s.other);
      s.other = null;
      return;
    }
    try {
      const o = await openCamera(s.facing === "user" ? "environment" : "user");
      // Some phones answer with the same camera again, or stop the first: then it is one after the other.
      const same = o.getVideoTracks()[0]?.getSettings().deviceId === s.main?.getVideoTracks()[0]?.getSettings().deviceId;
      const dead = s.main?.getVideoTracks()[0]?.readyState !== "live" || s.main?.getVideoTracks()[0]?.muted;
      if (same || dead) {
        stop(o);
        if (dead) {
          s.main = await openCamera(s.facing);
          await play(s.mainV!, s.main);
        }
        return;
      }
      s.other = o;
      await play(s.otherV!, o);
    } catch {}
  };
  const pickGrid = () => {
    const s = cam.current;
    const keys = [null, ...Object.keys(GRIDS)] as Grid[];
    const next = keys[(keys.indexOf(s.grid) + 1) % keys.length];
    haptic("light");
    if (s.dual) void pickDual();
    s.grid = next;
    s.parts = [];
    s.dual = false;
    s.held = null;
    setDual(false);
    setGrid(next);
    setFilled(0);
  };
  const finish = async () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    draw(c);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
    if (blob) onPhoto(new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" }));
  };
  const shoot = async () => {
    const s = cam.current;
    if (ready !== "on" || turning) return;
    haptic("rigid");
    const lit = flash && s.facing === "environment";
    if (lit) {
      torch(true);
      await new Promise((r) => setTimeout(r, 260));
    }
    setBlink((b) => b + 1);
    if (flash && s.facing === "user") await new Promise((r) => setTimeout(r, 180));
    const still = (w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      cover(c.getContext("2d")!, s.mainV!, { x: 0, y: 0, w, h }, s.facing === "user", s.zoom);
      return c;
    };
    if (s.grid) {
      const g = GRIDS[s.grid][s.parts.length];
      s.parts = [...s.parts, still(Math.round(g.w * W), Math.round(g.h * H))];
      setFilled(s.parts.length);
      if (lit) torch(false);
      if (s.parts.length === GRIDS[s.grid].length) await finish();
      return;
    }
    if (s.dual && !s.other && !s.held) {
      // One camera at a time: this is the big picture; turned round, the next tap takes the small one.
      s.held = still(W, H);
      if (lit) torch(false);
      setSecond(true);
      await turn();
      return;
    }
    await finish();
    if (lit) torch(false);
  };

  const film = async () => {
    const s = cam.current;
    const c = canvas.current;
    const type = filmType();
    if (ready !== "on" || !c || rec.current || !type || s.grid || s.held) return false;
    haptic("success");
    c.width = FILM_W;
    c.height = FILM_H;
    const out = c.captureStream(30);
    const mic = (await ensureDevice("mic")) ? await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } }).catch(() => null) : null;
    mic?.getAudioTracks().forEach((a) => out.addTrack(a));
    const r = new MediaRecorder(out, { mimeType: type, videoBitsPerSecond: 4_500_000 });
    const mine = { r, chunks: [] as Blob[], mic, out, keep: true, at: performance.now() };
    rec.current = mine;
    r.ondataavailable = (e) => e.data.size && mine.chunks.push(e.data);
    r.onstop = () => {
      stop(mic);
      rec.current = null;
      torch(false);
      setFilming(null);
      if (canvas.current) {
        canvas.current.width = W;
        canvas.current.height = H;
      }
      if (!mine.keep || performance.now() - mine.at < 700) return;
      const plain = type.split(";")[0];
      onVideo(new File([new Blob(mine.chunks, { type: plain })], `video-${Date.now()}.${plain === "video/mp4" ? "mp4" : "webm"}`, { type: plain }));
    };
    if (flash && s.facing === "environment") torch(true);
    r.start(500);
    setSecs(0);
    setFilming({ since: Date.now(), locked: false });
    return true;
  };
  const cut = () => {
    const r = rec.current;
    if (r && r.r.state !== "inactive") r.r.stop();
  };
  useEffect(() => {
    if (!filming) return;
    const id = window.setInterval(() => {
      const s = (Date.now() - filming.since) / 1000;
      setSecs(s);
      if (s >= LONGEST) cut();
    }, 100);
    return () => window.clearInterval(id);
  }, [filming]);

  // The shutter: a tap, or a hold that films while it lasts.
  const key = useRef<{ timer: number; y: number; x: number; zoom: number; held: boolean; gone: boolean } | null>(null);
  const press = (e: React.PointerEvent) => {
    if (filming?.locked) return cut();
    e.currentTarget.setPointerCapture(e.pointerId);
    const k = { timer: 0, y: e.clientY, x: e.clientX, zoom: cam.current.zoom, held: false, gone: false };
    key.current = k;
    k.timer = window.setTimeout(() => {
      k.held = true;
      void film().then((on) => {
        // Let go before the camera had begun: it goes on by itself, and a tap ends it.
        if (on && k.gone) setFilming((f) => f && { ...f, locked: true });
      });
    }, 280);
  };
  const slide = (e: React.PointerEvent) => {
    const k = key.current;
    if (!k?.held) return;
    cam.current.zoom = Math.max(1, Math.min(6, k.zoom * Math.exp(Math.max(0, k.y - e.clientY - 30) / 170)));
    if (Math.abs(e.clientX - k.x) > 74 && filming && !filming.locked) {
      haptic("success");
      key.current = null;
      setFilming((f) => f && { ...f, locked: true });
    }
  };
  const lift = () => {
    const k = key.current;
    key.current = null;
    if (!k) return;
    window.clearTimeout(k.timer);
    k.gone = true;
    if (!k.held) void shoot();
    else cut();
  };
  // The picture: two fingers zoom, two taps turn it round, and the small one can be dragged anywhere on it.
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; zoom: number } | null>(null);
  const move = useRef<{ dx: number; dy: number } | null>(null);
  const tapped = useRef(0);
  const at = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = cam.current;
    const p = at(e);
    const h = (0.32 * 1.36 * W) / H;
    if (s.dual && fingers.current.size === 1 && p.x > s.pip.x && p.x < s.pip.x + 0.32 && p.y > s.pip.y && p.y < s.pip.y + h) move.current = { dx: p.x - s.pip.x, dy: p.y - s.pip.y };
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: s.zoom };
      move.current = null;
    }
  };
  const drag = (e: React.PointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = cam.current;
    if (pinch.current && fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()];
      s.zoom = Math.max(1, Math.min(6, (pinch.current.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d));
    } else if (move.current) {
      const p = at(e);
      const h = (0.32 * 1.36 * W) / H;
      s.pip = { x: Math.max(0.03, Math.min(0.65, p.x - move.current.dx)), y: Math.max(0.03, Math.min(0.97 - h, p.y - move.current.dy)) };
    }
  };
  const up = (e: React.PointerEvent) => {
    const was = pinch.current || move.current;
    fingers.current.delete(e.pointerId);
    if (fingers.current.size < 2) pinch.current = null;
    move.current = null;
    if (was || e.type === "pointercancel") return;
    if (e.timeStamp - tapped.current < 300) {
      tapped.current = 0;
      void turn();
    } else tapped.current = e.timeStamp;
  };
  const round = "grid size-12 place-items-center rounded-full bg-black/35 backdrop-blur-xl transition-[scale,background-color] active:scale-90";
  const GridIcon = grid === "rows" ? Rows2 : grid === "columns" ? Columns2 : grid === "three" ? LayoutGrid : Grid2x2;
  const progress = Math.min(1, secs / LONGEST);
  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden pt-[env(safe-area-inset-top)]">
        <div className="relative h-full max-h-full w-full max-w-[calc((100dvh-150px)*0.5625)] overflow-hidden rounded-[26px] bg-[#151517]" style={{ aspectRatio: "9 / 16" }}>
          <motion.canvas
            ref={canvas}
            width={W}
            height={H}
            className="size-full touch-none object-cover"
            animate={reduce ? {} : { rotateY: turning ? 90 : 0, filter: turning ? "blur(14px)" : "blur(0px)" }}
            transition={{ duration: 0.22 }}
            onPointerDown={down}
            onPointerMove={drag}
            onPointerUp={up}
            onPointerCancel={up}
            data-story-view
          />
          {/* A photo taken: the screen shuts for a moment; with the flash on the front camera, it lights the face instead. */}
          <AnimatePresence>
            {blink > 0 && <motion.span key={blink} aria-hidden className={cn("pointer-events-none absolute inset-0", flash && facing === "user" ? "bg-white" : "bg-black")} initial={{ opacity: flash && facing === "user" ? 1 : 0.75 }} animate={{ opacity: 0 }} transition={{ duration: flash && facing === "user" ? 0.6 : 0.22 }} />}
          </AnimatePresence>
          {ready === "refused" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
              <p className="text-[17px] font-semibold">{t("status.camera.refused")}</p>
              <button type="button" onClick={onGallery} className="h-12 rounded-full bg-white px-6 text-[16px] font-semibold text-black active:scale-95">
                {t("status.camera.gallery")}
              </button>
            </div>
          )}
          <div className={cn("absolute inset-x-0 top-0 flex items-start justify-between p-3 transition-opacity", filming && "pointer-events-none opacity-0")}>
            <button type="button" aria-label={t("common.close")} onClick={onClose} className={round}>
              <X size={22} strokeWidth={2} aria-hidden />
            </button>
            <div className="flex flex-col gap-2.5">
              <button type="button" aria-label={t("status.camera.flash")} aria-pressed={flash} onClick={() => (haptic("light"), setFlash((f) => !f))} className={cn(round, flash && "bg-white text-black")}>
                {flash ? <Zap size={21} strokeWidth={2} fill="currentColor" aria-hidden /> : <ZapOff size={21} strokeWidth={2} aria-hidden />}
              </button>
              <button type="button" aria-label={t("status.camera.dual")} aria-pressed={dual} onClick={() => void pickDual()} className={cn(round, dual && "bg-white text-black")} data-story-dual>
                <PictureInPicture2 size={21} strokeWidth={2} aria-hidden />
              </button>
              <button type="button" aria-label={t("status.camera.collage")} aria-pressed={!!grid} onClick={pickGrid} className={cn(round, grid && "bg-white text-black")} data-story-grid={grid ?? "none"}>
                <GridIcon size={21} strokeWidth={2} aria-hidden />
              </button>
            </div>
          </div>
          {(second || (grid && filled > 0)) && (
            <p role="status" className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-4 py-2 text-[14.5px] font-medium whitespace-nowrap backdrop-blur-xl">
              {second ? t("status.camera.partOf", { n: format.number(2), total: format.number(2) }) : t("status.camera.partOf", { n: format.number(filled + 1), total: format.number(GRIDS[grid!].length) })}
            </p>
          )}
          {filming && (
            <p className="absolute top-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/45 px-3.5 py-1.5 text-[15px] font-semibold tabular-nums backdrop-blur-xl" data-story-filming>
              <span className="size-2.5 animate-pulse rounded-full bg-[#ff3b30]" />
              {`${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`}
            </p>
          )}
        </div>
      </div>
      <div className="relative mx-auto flex h-[calc(env(safe-area-inset-bottom)+150px)] w-full max-w-[460px] shrink-0 items-center justify-between px-7 pb-[calc(env(safe-area-inset-bottom)+30px)]">
        <button type="button" aria-label={t("status.camera.gallery")} onClick={onGallery} className={cn("grid size-[52px] place-items-center rounded-[17px] bg-white/[0.14] transition-[scale,opacity] active:scale-90", filming && "pointer-events-none opacity-0")}>
          <Images size={24} strokeWidth={1.8} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={filming ? t("status.voice.stop") : t("status.camera.shutter")}
          onPointerDown={press}
          onPointerMove={slide}
          onPointerUp={lift}
          onPointerCancel={lift}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            if (filming) cut();
            else void shoot();
          }}
          className="relative grid size-[84px] touch-none place-items-center rounded-full select-none [-webkit-touch-callout:none]"
          data-story-shutter
        >
          <svg viewBox="0 0 84 84" className="absolute inset-0 size-full -rotate-90" aria-hidden>
            <circle cx="42" cy="42" r="39" fill="none" stroke="white" strokeOpacity={filming ? 0.3 : 1} strokeWidth="4" />
            {filming && <circle cx="42" cy="42" r="39" fill="none" stroke="#ff3b30" strokeWidth="5" strokeLinecap="round" strokeDasharray={2 * Math.PI * 39} strokeDashoffset={2 * Math.PI * 39 * (1 - progress)} />}
          </svg>
          <motion.span className="block" animate={filming ? { width: 32, height: 32, borderRadius: 9, backgroundColor: "#ff3b30" } : { width: 66, height: 66, borderRadius: 33, backgroundColor: "#ffffff" }} transition={{ type: "spring", visualDuration: 0.28, bounce: 0.25 }} />
        </button>
        {filming && !filming.locked ? (
          <span className="grid size-[52px] place-items-center rounded-full bg-white/[0.14]" aria-hidden>
            <Lock size={21} strokeWidth={2} />
          </span>
        ) : (
          <button type="button" aria-label={t("calls.control.flip")} onClick={() => void turn()} className="grid size-[52px] place-items-center rounded-full bg-white/[0.14] transition-[scale] active:scale-90">
            <SwitchCamera size={24} strokeWidth={1.8} aria-hidden />
          </button>
        )}
        {!filming && (
          <button type="button" onClick={onText} className="absolute bottom-[calc(env(safe-area-inset-bottom)+8px)] left-1/2 flex h-7 -translate-x-1/2 items-center gap-1.5 text-[13.5px] font-semibold text-white/70">
            <Type size={14} strokeWidth={2.4} aria-hidden /> {t("status.compose.mode.text")}
          </button>
        )}
      </div>
    </div>
  );
}

"use client";
import { putKeysAway } from "@/lib/keyboard-viewport";

import { blockedBy, ensureDevice } from "./permission-store";
import { AnimatePresence, useMotionValue, useTransform, type MotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Mic, SwitchCamera, Trash2, Zap } from "lucide-react";
import { TrimWave, useTakePlayer } from "./record-side";
import { dropNote, keepNote, keptNote } from "@/lib/takes";
import type { Id } from "@/lib/types";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { failure, type Failure } from "@/lib/i18n/errors";
import { fade, spring, useReduceMotion, VideoNoteIcon } from "./ui";
import { useI18n } from "./i18n";
import { VIEW_ONCE_MAX_BYTES } from "./upload";

// Recording a video message (a round "video note"), as in WhatsApp. It works like a voice message: on a phone, hold the
// camera button to record and let go to send; slide towards the start of the line to cancel, or up to lock, which frees
// the finger and leaves Delete and Send. With a mouse or the keyboard, one click starts a locked recording. While it
// records, the front camera shows large and round in the middle of the chat, with a ring that fills over the minute a
// video message may last; at the minute it is sent by itself.
//
// The camera is drawn into a square canvas (the middle of the picture, 480 × 480) and the canvas is what is recorded,
// with the microphone, at 500 kbps for the picture and 32 kbps for the sound (speech, as in a voice message). So the file
// is small (about 0.65 MB for ten seconds, under 4 MB for the full minute), every screen shows exactly what was seen here,
// and switching between the front and back camera mid-recording doesn't stop it.

const VIDEO_NOTE_MAX_MS = 60_000;
const SIDE = 480;
const FPS = 30;
const VIDEO_BPS = 500_000;
const AUDIO_BPS = 32_000;
// A note never outgrows what a view once file may be (one request of 12 MB), with room to spare.
const NOTE_MAX_BYTES = VIEW_ONCE_MAX_BYTES - 512 * 1024;
// Most compatible first: VP8 encodes cheaply on older phones and plays wherever WebM does; Safari records MP4.
const TYPES = ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4"];

type Facing = "user" | "environment";

type NotePhase =
  | { phase: "idle" }
  | { phase: "starting"; mode: "hold" | "locked" }
  | { phase: "recording"; mode: "hold" | "locked"; startedAt: number }
  // Paused: looked back at, cut at either end, gone on with or sent. `making`: its pieces are being put together.
  | { phase: "review"; mode: "locked"; making: boolean; blob: Blob; url: string; seconds: number; poster: Blob | null };

interface NotePiece {
  blob: Blob;
  seconds: number;
  poster: Blob | null;
}

export interface VideoNoteTake {
  blob: Blob;
  // The first moments as a still, for the chat to show before it plays.
  poster: Blob | null;
  // Seconds, at most 60.
  duration: number;
  side: number;
}

function cameraProblem(err: unknown): Failure {
  const name = err instanceof DOMException || err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return failure("media.cameraDenied");
  if (name === "NotFoundError" || name === "OverconstrainedError") return failure("media.cameraMissing");
  if (name === "NotReadableError" || name === "AbortError") return failure("media.cameraBusy");
  if (name === "Unsupported") return failure("media.cameraUnsupported");
  return failure("media.cameraDenied");
}

function pickType(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return "";
  return TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function facingOf(stream: MediaStream): Facing {
  const mode = stream.getVideoTracks()[0]?.getSettings().facingMode;
  return mode === "environment" ? "environment" : "user";
}

const cameraAsk = (facing: Facing): MediaTrackConstraints => ({ facingMode: facing, width: { ideal: 720 }, height: { ideal: 720 }, frameRate: { ideal: FPS } });

// The picture at a moment of a clip, for the still of one cut at its start.
function stillAt(blob: Blob, at: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const v = document.createElement("video");
    const done = (b: Blob | null) => {
      URL.revokeObjectURL(url);
      resolve(b);
    };
    const timer = window.setTimeout(() => done(null), 3000);
    v.muted = true;
    v.preload = "auto";
    v.onerror = () => done(null);
    v.onloadeddata = () => (v.currentTime = at);
    v.onseeked = () => {
      window.clearTimeout(timer);
      const c = document.createElement("canvas");
      c.width = c.height = SIDE;
      c.getContext("2d")?.drawImage(v, 0, 0, SIDE, SIDE);
      c.toBlob(done, "image/jpeg", 0.8);
    };
    v.src = url;
  });
}

// The live picture the screen shows while recording, and whether it is drawn mirrored (the front camera, as a mirror).
export interface NotePreview {
  stream: MediaStream;
  mirror: boolean;
}

export function useVideoNoteRecorder({ chatId, onSend, onProblem, onLimit }: { chatId?: Id; onSend: (take: VideoNoteTake) => void; onProblem: (problem: Failure) => void; onLimit: () => void }) {
  const [state, setState] = useState<NotePhase>({ phase: "idle" });
  const [elapsed, setElapsed] = useState(0);
  const [preview, setPreview] = useState<NotePreview | null>(null);
  const [canFlip, setCanFlip] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [lit, setLit] = useState(false);
  const gone = useRef(false);
  const rec = useRef<{
    mic: MediaStream | null;
    cam: MediaStream | null;
    // The canvas's own picture, which the recorder takes.
    out: MediaStream | null;
    video: HTMLVideoElement;
    canvas: HTMLCanvasElement;
    recorder: MediaRecorder | null;
    raf: number;
    timer: number;
    limit: number;
    lastDraw: number;
    chunks: Blob[];
    bytes: number;
    startedAt: number;
    mirror: boolean;
    facing: Facing;
    poster: Blob | null;
    posterAsked: boolean;
    flipping: boolean;
    hitLimit: boolean;
    // What to do once the recorder has stopped.
    then: "send" | "cancel" | "review";
    // What was recorded before a pause.
    before: NotePiece | null;
    zoom: number;
    // The finger came up before the camera was ready.
    released: boolean;
  } | null>(null);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);
  const callbacks = useRef({ onSend, onProblem, onLimit });
  useEffect(() => {
    callbacks.current = { onSend, onProblem, onLimit };
  });
  const inHand = useCallback(() => rec.current !== null, []);

  const teardown = useCallback(() => {
    const r = rec.current;
    if (!r) return;
    cancelAnimationFrame(r.raf);
    window.clearInterval(r.timer);
    window.clearTimeout(r.limit);
    r.mic?.getTracks().forEach((tr) => tr.stop());
    r.cam?.getTracks().forEach((tr) => tr.stop());
    r.out?.getTracks().forEach((tr) => tr.stop());
    r.video.srcObject = null;
    rec.current = null;
    setPreview(null);
  }, []);

  useEffect(
    () => {
      // Come back to a page kept as it was: what waited here has its picture again.
      if (gone.current && live.current.phase === "review") queueMicrotask(() => setState((now) => (now.phase === "review" && !now.making ? { ...now, url: URL.createObjectURL(now.blob) } : now)));
      gone.current = false;
      return () => {
      gone.current = true;
      const s = live.current;
      if (s.phase === "review" && s.url) URL.revokeObjectURL(s.url);
      const r = rec.current;
      if (r?.recorder && r.recorder.state !== "inactive") {
        // Left while it recorded: what there is so far waits in the chat.
        if (r.then !== "cancel") r.then = "review";
        r.recorder.stop();
        return;
      }
      teardown();
      };
    },
    [teardown],
  );

  const showPiece = useCallback((p: NotePiece) => {
    if (chatId) void keepNote(chatId, { blobs: [p.blob], seconds: p.seconds, poster: p.poster });
    setState({ phase: "review", mode: "locked", making: false, blob: p.blob, url: URL.createObjectURL(p.blob), seconds: p.seconds, poster: p.poster });
  }, [chatId]);
  const give = useCallback((p: NotePiece) => {
    if (chatId) void dropNote(chatId);
    callbacks.current.onSend({ blob: p.blob, poster: p.poster, duration: Math.max(1, Math.round(p.seconds)), side: SIDE });
  }, [chatId]);
  const cutPiece = useCallback(async (p: NotePiece, [from, to]: [number, number]): Promise<NotePiece> => {
    if (from <= 0.001 && to >= 0.999) return p;
    const { cutClip } = await import("@/lib/media/cut-clip");
    const cut = await cutClip(p.blob, from * p.seconds, to * p.seconds).catch(() => null);
    return cut ? { ...cut, poster: from > 0.02 ? ((await stillAt(p.blob, from * p.seconds)) ?? p.poster) : p.poster } : p;
  }, []);

  // One left here before, paused.
  useEffect(() => {
    if (!chatId) return;
    let here = true;
    void (async () => {
      const k = await keptNote(chatId);
      if (!k || !here) return;
      const { joinClips } = await import("@/lib/media/cut-clip");
      const one = await joinClips(k.blobs).catch(() => null);
      if (!one) return void dropNote(chatId);
      if (here && live.current.phase === "idle" && !rec.current) showPiece({ ...one, poster: k.poster });
    })();
    return () => {
      here = false;
    };
  }, [chatId, showPiece]);

  const start = useCallback(
    async (mode: "hold" | "locked", before: NotePiece | null = null) => {
      // One at a time: a recording is in hand until its recorder has fully stopped.
      if ((live.current.phase !== "idle" && !before) || inHand()) return;
      // The keys go as the recording starts (WhatsApp's way): nothing is typed while it runs, and they'd cover its bar.
      putKeysAway();
      const type = pickType();
      if (!navigator.mediaDevices?.getUserMedia || !type || typeof HTMLCanvasElement.prototype.captureStream !== "function") {
        callbacks.current.onProblem(cameraProblem({ name: "Unsupported" }));
        return;
      }
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      const canvas = document.createElement("canvas");
      canvas.width = SIDE;
      canvas.height = SIDE;
      const r = {
        mic: null,
        cam: null,
        out: null,
        video,
        canvas,
        recorder: null,
        raf: 0,
        timer: 0,
        limit: 0,
        lastDraw: 0,
        chunks: [] as Blob[],
        bytes: 0,
        startedAt: 0,
        mirror: true,
        facing: "user" as Facing,
        poster: null,
        posterAsked: false,
        flipping: false,
        hitLimit: false,
        then: "send" as const,
        released: false,
        before,
        zoom: 1,
      };
      // Held before anything is awaited, so a finger lifted while the camera is still being asked for stops it (see the
      // voice recorder): otherwise the lift found nothing to stop and the recording ran on with nobody holding it.
      rec.current = r as NonNullable<typeof rec.current>;
      // The first time, what the camera is for, before the browser asks (permission-store.ts).
      const allowed = await ensureDevice("camera", { again: mode === "hold" });
      if (!allowed || rec.current !== r || r.released) {
        if (rec.current === r) rec.current = null;
        return;
      }
      setState({ phase: "starting", mode });
      setElapsed(before ? Math.floor(before.seconds) : 0);
      setZoom(1);
      setLit(false);
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: cameraAsk("user"), audio: { echoCancellation: true, noiseSuppression: true, channelCount: { ideal: 1 } } });
      } catch (err) {
        // No microphone (a desktop without one): the camera alone still makes a video message, silent.
        const name = err instanceof DOMException ? err.name : "";
        try {
          if (name !== "NotFoundError") throw err;
          stream = await navigator.mediaDevices.getUserMedia({ video: cameraAsk("user") });
        } catch (second) {
          if (rec.current === r) teardown();
          if (before) showPiece(before);
          else setState({ phase: "idle" });
          if (!blockedBy(second, "camera")) callbacks.current.onProblem(cameraProblem(second));
          return;
        }
      }
      const current = rec.current;
      if (!current || current !== r || current.released) {
        stream.getTracks().forEach((tr) => tr.stop());
        if (rec.current === r) teardown();
        setState({ phase: "idle" });
        return;
      }
      current.mic = stream;
      current.cam = stream;
      current.facing = facingOf(stream);
      current.mirror = current.facing === "user";
      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        // A muted, inline video may always play; if this browser says no, the frames still arrive as it loads.
      }
      if (rec.current !== current) return;
      if (current.released) {
        teardown();
        setState({ phase: "idle" });
        return;
      }
      setPreview({ stream, mirror: current.mirror });
      // A phone with a back camera offers the switch. Asked once the camera is allowed, when the list has names.
      void navigator.mediaDevices
        .enumerateDevices?.()
        .then((list) => setCanFlip(list.filter((d) => d.kind === "videoinput").length > 1))
        .catch(() => setCanFlip(false));

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, SIDE, SIDE);
      }
      // The middle square of the camera's picture, about thirty times a second. A still is kept from the first moments.
      const draw = (now: number) => {
        if (rec.current !== current) return;
        current.raf = requestAnimationFrame(draw);
        if (now - current.lastDraw < 1000 / FPS - 4) return;
        const v = current.video;
        const vw = v.videoWidth;
        const vh = v.videoHeight;
        if (!ctx || v.readyState < 2 || !vw || !vh) return;
        current.lastDraw = now;
        const s = Math.min(vw, vh) / current.zoom;
        ctx.setTransform(current.mirror ? -1 : 1, 0, 0, 1, current.mirror ? SIDE : 0, 0);
        ctx.drawImage(v, (vw - s) / 2, (vh - s) / 2, s, s, 0, 0, SIDE, SIDE);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (!current.posterAsked && current.startedAt && Date.now() - current.startedAt > 450) {
          current.posterAsked = true;
          canvas.toBlob((b) => (current.poster = b), "image/jpeg", 0.8);
        }
      };
      current.raf = requestAnimationFrame(draw);

      // Nothing is recorded until the camera has given its first picture, or every video would open on black.
      for (let i = 0; i < 60 && !current.lastDraw && rec.current === current; i++) await new Promise((ok) => setTimeout(ok, 25));
      if (rec.current !== current) return;
      if (current.released) {
        teardown();
        if (before) showPiece(before);
        else setState({ phase: "idle" });
        return;
      }
      const out = canvas.captureStream(FPS);
      current.out = out;
      const tracks = [...out.getVideoTracks(), ...stream.getAudioTracks()];
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: VIDEO_BPS, audioBitsPerSecond: AUDIO_BPS });
      } catch (err) {
        teardown();
        setState({ phase: "idle" });
        callbacks.current.onProblem(cameraProblem(err instanceof Error && err.name === "NotSupportedError" ? { name: "Unsupported" } : err));
        return;
      }
      current.recorder = recorder;
      let kept = 0;
      recorder.ondataavailable = (e) => {
        if (!e.data.size) return;
        current.chunks.push(e.data);
        current.bytes += e.data.size;
        // Written down as it goes, so a closed tab or a flat battery loses no more than a few seconds.
        if (chatId && Date.now() - kept > 3500) {
          kept = Date.now();
          void keepNote(chatId, { blobs: [...(before ? [before.blob] : []), new Blob(current.chunks, { type: recorder.mimeType || type })], seconds: (before?.seconds ?? 0) + (kept - current.startedAt) / 1000, poster: before?.poster ?? current.poster });
        }
        if (current.bytes >= NOTE_MAX_BYTES && recorder.state === "recording") {
          current.hitLimit = true;
          current.then = "send";
          recorder.stop();
        }
      };
      recorder.onstop = () => {
        const seconds = Math.min(VIDEO_NOTE_MAX_MS, Date.now() - current.startedAt) / 1000;
        const raw = new Blob(current.chunks, { type: (recorder.mimeType || type).split(";")[0] || "video/webm" });
        const { then, hitLimit, before: earlier } = current;
        const kept = earlier?.poster ?? current.poster;
        cancelAnimationFrame(current.raf);
        // The still: the one kept from the first moments, or the last frame drawn for a very short note.
        const still = kept ? Promise.resolve(kept) : new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
        teardown();
        if (then === "cancel" || current.chunks.length === 0) {
          if (chatId) void dropNote(chatId);
          return setState({ phase: "idle" });
        }
        if (then === "send") setState({ phase: "idle" });
        else setState({ phase: "review", mode: "locked", making: true, blob: raw, url: "", seconds: (earlier?.seconds ?? 0) + seconds, poster: kept });
        void (async () => {
          const poster = await still;
          let piece: NotePiece = { blob: raw, seconds, poster };
          if (earlier || then === "review") {
            const { joinClips } = await import("@/lib/media/cut-clip");
            const one = await joinClips(earlier ? [earlier.blob, raw] : [raw]).catch(() => null);
            // Should this browser not manage to join the two, what was there before is not lost.
            piece = one ? { ...one, poster } : (earlier ?? piece);
          }
          if (then === "send") {
            if (hitLimit) callbacks.current.onLimit();
            return give(piece);
          }
          showPiece(piece);
        })();
      };
      current.startedAt = Date.now();
      recorder.start(500);
      current.timer = window.setInterval(() => setElapsed(Math.min(VIDEO_NOTE_MAX_MS / 1000, Math.floor((before?.seconds ?? 0) + (Date.now() - current.startedAt) / 1000))), 250);
      // At the minute the note goes, as if Send were pressed.
      current.limit = window.setTimeout(() => {
        if (recorder.state !== "recording") return;
        current.hitLimit = true;
        current.then = "send";
        recorder.stop();
      }, VIDEO_NOTE_MAX_MS - (before?.seconds ?? 0) * 1000);
      // The ring goes on from where it was.
      setState({ phase: "recording", mode, startedAt: current.startedAt - (before?.seconds ?? 0) * 1000 });
      // A firm knock the moment the camera is recording, and again as it stops (lib/haptics.ts).
      haptic("rigid");
    },
    [teardown, inHand, give, showPiece, chatId],
  );

  // Paused, then sent as it was cut, gone on with, or thrown away.
  const finish = useCallback(
    async (then: "send" | "more" | "cancel", cut: [number, number] = [0, 1]) => {
      const s = live.current;
      if (s.phase !== "review" || s.making) return;
      URL.revokeObjectURL(s.url);
      if (then === "cancel") {
        if (chatId) void dropNote(chatId);
        return setState({ phase: "idle" });
      }
      if (then === "send") setState({ phase: "idle" });
      else setState({ ...s, url: "", making: true });
      const piece = await cutPiece(s, cut);
      if (then === "send") return give(piece);
      await start("locked", piece);
      // Not allowed the camera after all: it is there as it was.
      if (!rec.current) showPiece(piece);
    },
    [cutPiece, give, start, showPiece, chatId],
  );

  // Ends a recording: "send" sends it, "review" pauses it to be looked back at, "cancel" throws it away.
  const stop = useCallback((then: "send" | "cancel" | "review") => {
    const r = rec.current;
    if (!r) return void finish(then === "review" ? "cancel" : then);
    r.then = then;
    if (!r.recorder) {
      // Still waiting for the camera: drop it as soon as it answers.
      r.released = true;
      return;
    }
    // Thrown away, the caller says so its own way (a slide to cancel and the bin are a warning).
    if (r.recorder.state === "recording" && then !== "cancel") haptic("rigid");
    if (r.recorder.state !== "inactive") r.recorder.stop();
  }, [finish]);

  const lock = useCallback(() => {
    setState((s) => (s.phase === "recording" || s.phase === "starting" ? { ...s, mode: "locked" } : s));
  }, []);

  // Front to back camera and back again. The old camera is let go first: many phones can't open two at once. The
  // recording goes on through the switch, holding the last picture for the moment it takes.
  const flip = useCallback(async () => {
    const r = rec.current;
    if (!r || !r.cam || r.flipping) return;
    r.flipping = true;
    const before = r.facing;
    const want: Facing = before === "user" ? "environment" : "user";
    r.cam.getVideoTracks().forEach((tr) => tr.stop());
    const open = (facing: Facing) => navigator.mediaDevices.getUserMedia({ video: cameraAsk(facing) });
    let cam: MediaStream | null = null;
    try {
      cam = await open(want);
    } catch {
      cam = await open(before).catch(() => null);
    }
    r.flipping = false;
    if (!cam) return;
    if (rec.current !== r) {
      cam.getTracks().forEach((tr) => tr.stop());
      return;
    }
    // The first stream also carries the microphone, which stays; only its camera went.
    if (r.cam !== r.mic) r.cam.getTracks().forEach((tr) => tr.stop());
    r.cam = cam;
    // A camera that doesn't say which way it faces is taken to be the one asked for.
    const said = cam.getVideoTracks()[0]?.getSettings().facingMode;
    r.facing = said === "environment" || said === "user" ? said : want;
    r.mirror = r.facing === "user";
    r.video.srcObject = cam;
    void r.video.play().catch(() => {});
    setPreview({ stream: cam, mirror: r.mirror });
  }, []);

  // Closer or further, by drawing less of the picture; and light: a phone's own beside its back camera, the white of the screen
  // in front (VideoNoteStage).
  const zoomTo = useCallback((v: number) => {
    const z = Math.max(1, Math.min(5, v));
    if (rec.current) rec.current.zoom = z;
    setZoom(z);
  }, []);
  const light = useCallback(() => {
    setLit((on) => {
      const track = rec.current?.cam?.getVideoTracks()[0];
      if (rec.current?.facing === "environment") void track?.applyConstraints({ advanced: [{ torch: !on } as MediaTrackConstraintSet] }).catch(() => {});
      return !on;
    });
  }, []);

  return { state, elapsed, preview, canFlip, start, stop, lock, flip, finish, zoom, zoomTo, lit, light };
}

// ----- Which recording the composer's button makes -----

// Voice or video message: a tap on the button switches it, as in WhatsApp, and the choice stays for next time on this
// device.
export type RecordMode = "voice" | "video";
const MODE_KEY = "parley.recordMode";
const modeListeners = new Set<() => void>();
let modeNow: RecordMode | null = null;

function readMode(): RecordMode {
  if (modeNow) return modeNow;
  try {
    modeNow = globalThis.localStorage?.getItem(MODE_KEY) === "video" ? "video" : "voice";
  } catch {
    modeNow = "voice";
  }
  return modeNow;
}

export function setRecordMode(mode: RecordMode) {
  modeNow = mode;
  try {
    globalThis.localStorage?.setItem(MODE_KEY, mode);
  } catch {
    // Kept for this visit only.
  }
  modeListeners.forEach((l) => l());
}

export function useRecordMode(): RecordMode {
  return useSyncExternalStore(
    (cb) => {
      modeListeners.add(cb);
      return () => {
        modeListeners.delete(cb);
      };
    },
    readMode,
    () => "voice",
  );
}

// ----- On screen while recording -----

function clockOf(sec: number, number: (n: number) => string) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${number(m)}:${number(Math.floor(s / 10))}${number(s % 10)}`;
}

// The ring's share of the minute, moved every frame from when the recording started, so it fills smoothly.
function useMinute(startedAt: number | null): MotionValue<number> {
  const share = useMotionValue(0);
  useEffect(() => {
    if (startedAt === null) {
      share.set(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      share.set(Math.min(1, (Date.now() - startedAt) / VIDEO_NOTE_MAX_MS));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [startedAt, share]);
  return share;
}

function LivePicture({ preview, zoom }: { preview: NotePreview | null; zoom: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.srcObject = preview?.stream ?? null;
    if (preview) void v.play().catch(() => {});
  }, [preview]);
  return (
    <video
      ref={ref}
      muted
      playsInline
      autoPlay
      aria-hidden
      data-note-live
      className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", preview ? "opacity-100" : "opacity-0", preview?.mirror && "-scale-x-100")}
      style={zoom > 1 ? { transform: `scale(${preview?.mirror ? -zoom : zoom}, ${zoom})` } : undefined}
    />
  );
}

// Over the chat while a video message records: the chat dims, and the camera's picture shows large and round in the
// middle, with the minute as a ring around it and the camera switch under it. It covers the chat only (not the list
// beside it on a computer), under the composer, which keeps the controls.
export function VideoNoteStage({
  preview,
  startedAt,
  elapsed,
  locked,
  canFlip,
  onFlip,
  zoom,
  onZoom,
  lit,
  onLight,
  review,
}: {
  zoom: number;
  onZoom: (v: number) => void;
  lit: boolean;
  onLight: () => void;
  // Paused: what there is, played in the round instead of the camera (NoteReview has its keys).
  review?: { url: string; at: MotionValue<number>; attach: (v: HTMLVideoElement | null) => void; onTap: () => void } | null;
  preview: NotePreview | null;
  startedAt: number | null;
  elapsed: number;
  locked: boolean;
  canFlip: boolean;
  onFlip: () => void;
}) {
  const { t, format, dir } = useI18n();
  const still = useReduceMotion();
  // The chat's stage is the composer's dock's parent (thread.tsx): found from a mark in the composer.
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const host = anchor?.closest<HTMLElement>("[data-dock]")?.parentElement ?? null;
  const share = useMinute(startedAt);
  const none = useMotionValue(0);
  const offset = useTransform([share, review?.at ?? none] as const, ([v, at]: number[]) => 100 - (review ? at : v) * 100);
  const pinch = useRef<{ pts: Map<number, { x: number; y: number }>; from: number; zoom: number }>({ pts: new Map(), from: 0, zoom: 1 });
  const gap = () => {
    const [a, b] = [...pinch.current.pts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const late = elapsed >= VIDEO_NOTE_MAX_MS / 1000 - 10;
  const stage = (
    <motion.div
      key="note-stage"
      data-note-stage={locked ? "locked" : "hold"}
      className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-center gap-5 px-6 pt-[calc(env(safe-area-inset-top)+12px)] pb-[calc(env(safe-area-inset-bottom)+112px)] md:pb-32"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // Long enough for the circle to be seen going back into the button.
      exit={{ opacity: 0, transition: { duration: 0.24, ease: [0.4, 0, 0.6, 1] } }}
      transition={fade}
    >
      {/* The chat goes dark and soft behind the camera, warm rather than grey, so the round picture is all that's lit. It
          also takes the taps meant for the chat under it, which is out of reach while recording. */}
      {/* On a phone the dark is deeper and has no blur: a blur of the whole chat fading in was what made the stage stutter as
          it opened and closed. */}
      <span aria-hidden className="pointer-events-auto absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_42%,rgb(28_25_21/0.8),rgb(12_11_9/0.94))] md:bg-[radial-gradient(120%_80%_at_50%_42%,rgb(28_25_21/0.66),rgb(12_11_9/0.86))] md:backdrop-blur-[18px] md:backdrop-saturate-[1.1]" />
      {/* The front camera's light: the screen itself, white. */}
      <span aria-hidden data-note-light={lit ? "" : undefined} className={cn("absolute inset-0 bg-[#fff6ea] transition-opacity duration-300", lit && preview?.mirror ? "opacity-95" : "opacity-0")} />
      {/* The circle grows out of the record button at the composer's end and goes back into it. */}
      <motion.div
        className="relative size-[min(76vw,340px,50vh)] shrink-0"
        initial={still ? false : { opacity: 0, transform: `translate(${dir === "rtl" ? -34 : 34}%, 62%) scale(0.22)` }}
        animate={{ opacity: 1, transform: "translate(0%, 0%) scale(1)", transition: { type: "spring", visualDuration: 0.34, bounce: 0.14, opacity: { duration: 0.14, ease: "easeOut" } } }}
        exit={still ? undefined : { opacity: 0, transform: `translate(${dir === "rtl" ? -34 : 34}%, 62%) scale(0.22)`, transition: { type: "spring", visualDuration: 0.26, bounce: 0, opacity: { duration: 0.2, delay: 0.06 } } }}
      >
        {/* A soft light under the circle, so it sits on the dimmed chat rather than in a hole. */}
        <span aria-hidden className="absolute -inset-8 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.14),transparent)]" />
        <div className="absolute inset-0 overflow-hidden rounded-full bg-[#151412] shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_40px_90px_-30px_rgb(0_0_0/0.9)]" role="img" aria-label={t("thread.videoNote.camera")}
          // Two fingers, or a wheel, bring it closer; twice turns the camera round.
          style={{ pointerEvents: "auto", touchAction: "none" }}
          onDoubleClick={() => !review && canFlip && onFlip()}
          onClick={() => review?.onTap()}
          onWheel={(e) => !review && onZoom(zoom * Math.exp(-e.deltaY / 400))}
          onPointerDown={(e) => {
            pinch.current.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pinch.current.pts.size === 2) Object.assign(pinch.current, { from: gap(), zoom });
          }}
          onPointerMove={(e) => {
            if (!pinch.current.pts.has(e.pointerId)) return;
            pinch.current.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pinch.current.pts.size === 2 && pinch.current.from > 0) onZoom((pinch.current.zoom * gap()) / pinch.current.from);
          }}
          onPointerUp={(e) => pinch.current.pts.delete(e.pointerId)}
          onPointerCancel={(e) => pinch.current.pts.delete(e.pointerId)}
        >
          <span aria-hidden className={cn("absolute inset-0 grid place-items-center text-white/35", !still && !preview && "animate-pulse")}>
            <VideoNoteIcon size={44} strokeWidth={1.4} />
          </span>
          <LivePicture preview={preview} zoom={zoom} />
          {review?.url && <video ref={(v) => review.attach(v)} src={review.url} playsInline preload="auto" aria-hidden data-note-review className="absolute inset-0 size-full object-cover" />}
          {/* A faint inner edge, as on a lens. */}
          <span aria-hidden className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),inset_0_-30px_60px_-30px_rgb(0_0_0/0.45)]" />
        </div>
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          className="pointer-events-none absolute -inset-[11px] size-[calc(100%+22px)] -rotate-90 overflow-visible"
        >
          {/* About 3.5px whatever the circle's size: the box is 100 units across and the circle 200–360px. */}
          <circle cx="50" cy="50" r="49" fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth={1.15} />
          {(startedAt !== null || review) && (
            <motion.circle
              cx="50"
              cy="50"
              r="49"
              fill="none"
              stroke={late && !review ? "var(--call-end)" : lit ? "#1f1d1a" : "#fff"}
              strokeWidth={1.15}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{ strokeDashoffset: offset }}
              className="transition-[stroke] duration-300"
            />
          )}
        </svg>
        <span
          role="progressbar"
          aria-label={t("thread.videoNote.time")}
          aria-valuemin={0}
          aria-valuemax={VIDEO_NOTE_MAX_MS / 1000}
          aria-valuenow={elapsed}
          aria-valuetext={clockOf(elapsed, format.number)}
          className="sr-only"
        />
      </motion.div>
      <div className="pointer-events-auto flex h-11 items-center justify-center gap-3">
        <AnimatePresence initial={false}>
          {canFlip && !review && (
            <motion.button
              key="flip"
              type="button"
              onClick={onFlip}
              aria-label={t("thread.videoNote.flip")}
              title={t("thread.videoNote.flip")}
              data-note-flip
              initial={{ opacity: 0, transform: "scale(0.7)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              exit={{ opacity: 0, transform: "scale(0.7)" }}
              transition={spring}
              className="glass-dark focus-light hit-area relative grid size-11 place-items-center rounded-full transition-transform active:scale-[0.92]"
            >
              <SwitchCamera size={20} strokeWidth={1.8} />
            </motion.button>
          )}
          {preview && !review && (
            <motion.button
              key="light"
              type="button"
              onClick={onLight}
              aria-label={t("thread.videoNote.light")}
              aria-pressed={lit}
              title={t("thread.videoNote.light")}
              initial={{ opacity: 0, transform: "scale(0.7)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              exit={{ opacity: 0, transform: "scale(0.7)" }}
              transition={spring}
              className={cn("focus-light hit-area relative grid size-11 place-items-center rounded-full transition-transform active:scale-[0.92]", lit ? "bg-white text-[#1f1d1a] shadow-[0_8px_24px_-10px_rgb(0_0_0/0.5)]" : "glass-dark")}
            >
              <Zap size={19} strokeWidth={1.8} fill={lit ? "currentColor" : "none"} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {locked ? t("thread.videoNote.locked") : t("thread.videoNote.hold")}
      </span>
    </motion.div>
  );
  return (
    <>
      <span ref={setAnchor} hidden />
      {host ? createPortal(stage, host) : anchor ? createPortal(<div className="fixed inset-0 z-[55]">{stage}</div>, document.body) : null}
    </>
  );
}

function RedDot() {
  return (
    <span className="relative flex size-2.5 shrink-0">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-(--call-end) opacity-70" />
      <span className="relative inline-flex size-2.5 rounded-full bg-(--call-end)" />
    </span>
  );
}

// A locked video message in the composer: Delete and the time. Pause and View once stand over Send (record-side.tsx RecordSide), and
// Send where the button was.
export function VideoLockedBar({ elapsed, onDelete }: { elapsed: number; onDelete: () => void }) {
  const { t, format } = useI18n();
  return (
    <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 ps-1 pe-1" data-note-locked>
      <button type="button" aria-label={t("thread.voice.cancel")} title={t("thread.voice.cancel")} onClick={onDelete} className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] hover:bg-foreground/[0.07] hover:text-(--danger) active:scale-[0.92]">
        <Trash2 size={19} strokeWidth={1.8} />
      </button>
      <RedDot />
      <span className="w-11 shrink-0 text-[15px] font-medium tabular-nums" dir="ltr" role="timer" aria-label={t("thread.voice.recording")}>
        {clockOf(elapsed, format.number)}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground">
        <span aria-hidden className="inline-flex items-center gap-1.5">
          <VideoNoteIcon size={15} strokeWidth={1.9} className="shrink-0" />
          {t("thread.preview.videoNote")}
        </span>
      </span>
    </div>
  );
}

// A paused video message: its pictures along the box, its ends to cut it by. It plays in the round over the chat (VideoNoteStage),
// whose video this drives (`media`).
export function NoteReview({ url, seconds, making, cut, onCut, media, at, toggleRef, onDelete }: { url: string; seconds: number; making: boolean; cut: [number, number]; onCut?: (cut: [number, number]) => void; media: () => HTMLVideoElement | null; at: MotionValue<number>; toggleRef: RefObject<() => void>; onDelete: () => void }) {
  const { t } = useI18n();
  const play = useTakePlayer(media, seconds, cut);
  const [frames, setFrames] = useState<string[]>([]);
  useEffect(() => {
    at.set(play.at);
    toggleRef.current = play.toggle;
  });
  // It plays as soon as it is there, as the app's does; and an end moved shows the picture it is moved to.
  const begin = useEffectEvent(() => play.toggle());
  useEffect(() => {
    if (!url) return;
    const id = window.setTimeout(() => begin(), 120);
    return () => window.clearTimeout(id);
  }, [url]);
  const trim = (next: [number, number]) => {
    if (play.playing) play.toggle();
    onCut?.(next);
    play.seek(next[0] !== cut[0] ? next[0] : next[1]);
  };
  // Nine stills along it, from a video of its own so the one being watched isn't moved about.
  useEffect(() => {
    if (!url) return;
    let on = true;
    const v = document.createElement("video");
    v.muted = true;
    v.preload = "auto";
    v.src = url;
    const c = document.createElement("canvas");
    c.width = c.height = 72;
    void (async () => {
      await new Promise((ok) => (v.onloadeddata = ok));
      const out: string[] = [];
      for (let i = 0; i < 9 && on; i++) {
        const seen = new Promise((ok) => (v.onseeked = ok));
        v.currentTime = (seconds * (i + 0.5)) / 9;
        await seen;
        c.getContext("2d")?.drawImage(v, 0, 0, 72, 72);
        out.push(c.toDataURL("image/jpeg", 0.6));
        if (on) setFrames([...out]);
      }
    })();
    return () => {
      on = false;
      v.removeAttribute("src");
      v.load();
    };
  }, [url, seconds]);
  return (
    <div className={cn("voice-in flex min-h-10 min-w-0 flex-1 items-center gap-1 ps-0.5 transition-opacity", making && "pointer-events-none opacity-60")} data-note-review-bar>
      <button type="button" aria-label={t("thread.voice.delete")} title={t("thread.voice.delete")} onClick={onDelete} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] hover:bg-foreground/[0.07] hover:text-(--danger) active:scale-[0.92]">
        <Trash2 size={19} strokeWidth={1.8} />
      </button>
      <TrimWave seconds={seconds} cut={cut} onCut={onCut && seconds > 1.3 ? trim : undefined} playing={play.playing} at={play.at} onPlay={play.toggle} onSeek={play.seek}>
        <div aria-hidden className="absolute inset-y-0 -inset-x-4 flex">
          {frames.map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={f} alt="" className="h-full min-w-0 flex-1 object-cover" />
          ))}
        </div>
      </TrimWave>
    </div>
  );
}

// The composer's record button's face: a microphone or the video message mark, turning into each other.
// The microphone and the camera turn into each other quickly, with a touch of give, as a switch does.
const FLIP = { type: "spring", visualDuration: 0.22, bounce: 0.18 } as const;

export function RecordFace({ mode }: { mode: RecordMode }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={mode}
        className="grid place-items-center"
        initial={{ opacity: 0, transform: `scale(0.5) rotate(${mode === "video" ? -90 : 90}deg)` }}
        animate={{ opacity: 1, transform: "scale(1) rotate(0deg)" }}
        exit={{ opacity: 0, transform: `scale(0.5) rotate(${mode === "video" ? 90 : -90}deg)` }}
        transition={FLIP}
      >
        {mode === "video" ? <VideoNoteIcon size={20} strokeWidth={1.9} /> : <Mic size={20} strokeWidth={1.9} />}
      </motion.span>
    </AnimatePresence>
  );
}

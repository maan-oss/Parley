"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Crop, TrianglesCenterlineDashedVertical, Play, RotateCw, Sticker, Type, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { editedBytes, type VideoEdit } from "@/lib/media/video-plan";
import { openFrames, type VideoFrames } from "@/lib/media/video-frames";
import { STATUS_DECOR_MAX, STATUS_MENTIONS_MAX } from "@/lib/status";
import type { Id, MediaQuality, StatusDecor, StatusPlace, User } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { HdIcon, spring, useLayer, useReduceMotion } from "./ui";
import { springCss } from "./spring-css";
import { ClipTrimmer, type Stretch } from "./clip-trimmer";
import { HdButton } from "./media-quality";
import { EmojiArt, StickerArt, MentionSheet, NameTag, PLACE_SCALE, PlaceLayer, STATUS_TEXT_DECOR_MAX, StickerTray, TextArt, type PlacedItem, type TrayPick } from "./status-place";
import { BOX_PAD, DONE_BUTTON, PLAIN_PAD, TEXT_MAX, TEXT_MIN, TEXT_START, TextWriter, WRAP_EM, type TextFont, type TextStyle, type Typing } from "./text-look";
import { mentionsIn, useMentionPicker } from "./status-mentions";
import { ShareButton, Stage, StageButton, useSize, type PickedVideo } from "./status-composer";

// A video for a status update, edited before it goes, as an iPhone's Photos and WhatsApp edit one: the clip plays large, its
// filmstrip under the tools picks the stretch to keep (up to a minute; a longer clip opens on its first minute, and the frame
// slides along it), the sound can be left out, HD where the stretch fits, and the crop tool turns it a quarter at a time,
// mirrors it, and cuts it to a shape (its own, free, square, 9:16, 4:5 or 16:9) with a frame dragged by its corners. Words
// (written as on a photo, text-look.tsx), emoji and name tags go on it where they are put, and are drawn over the clip in the
// viewer. Nothing is made until Share: then the clip is cut, turned and made smaller in the browser (lib/media/transcode.ts),
// in a worker, while the composer shows the progress.

const FRAMES = 10;
const MOVE_MS = 420;
// The picture and the crop frame glide on a spring with no bounce: they slow into place as a thing let go does, rather than
// on an easing that stops a touch abruptly.
const EASE_CSS = springCss(MOVE_MS / 1000, 0).easing;
// The room the crop tool's bars take at the top and the foot, around the picture.
const CROP_TOP = 76;
const CROP_FOOT = 176;
// The smallest crop, as a share of the picture's shorter side.
const MIN_CROP = 0.14;
const BAR_AWAY = 260;
const SLIDE = { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const };
const barIn = { opacity: 0, y: -8 };
const barRest = { opacity: 1, y: 0 };
const barOut = { opacity: 0, y: 6 };

type Rect = { left: number; top: number; width: number; height: number };
type Aspect = "original" | "free" | "square" | "9:16" | "4:5" | "16:9";
const ASPECTS: Aspect[] = ["original", "free", "square", "9:16", "4:5", "16:9"];
type Decor = StatusDecor & { key: string };
const withoutKey = ({ key, ...d }: Decor): StatusDecor => (void key, d);

// Words with their look and face taken off, for them to be set again.
const withoutLook = (d: Decor & { kind: "text" }) => {
  const { look, font, ...rest } = d;
  void look;
  void font;
  return rest;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round2 = (n: number) => Math.round(n * 100) / 100;

function ratioOf(a: Aspect, rw: number, rh: number): number | null {
  if (a === "free") return null;
  if (a === "original") return rw / rh;
  if (a === "square") return 1;
  if (a === "9:16") return 9 / 16;
  if (a === "4:5") return 4 / 5;
  return 16 / 9;
}

// The largest rectangle of this shape on the picture, as near the middle of `around` as it fits.
function largest(r: number, rw: number, rh: number, around: Rect): Rect {
  const width = Math.min(rw, rh * r);
  const height = width / r;
  const cx = around.left + around.width / 2;
  const cy = around.top + around.height / 2;
  return { left: clamp(cx - width / 2, 0, rw - width), top: clamp(cy - height / 2, 0, rh - height), width, height };
}

const sameRect = (a: Rect, b: Rect) => Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;

// What the video editor hands back on Share: what to do to the clip, how it looks once done, and what goes with it.
export interface EditedVideo {
  edit: VideoEdit;
  quality: MediaQuality;
  caption: string;
  decor: StatusDecor[];
  // The name tags put on it, for their notes (with the people named in the caption).
  tags: { id: Id; name: string }[];
  // Its first frame as it will look, as a data: URL.
  poster: string;
  w: number;
  h: number;
  duration: number;
}

export function VideoEditor({
  video,
  label,
  initialCaption = "",
  maxCaption,
  maxSeconds,
  maxBytes,
  people,
  footer,
  shareLabel,
  onClose,
  onPrepare,
  onShare,
}: {
  video: PickedVideo;
  label: string;
  initialCaption?: string;
  maxCaption: number;
  maxSeconds: number;
  // The most it may go up at: HD is offered while the stretch kept fits.
  maxBytes: number;
  // Who can be named in the caption or tagged on it.
  people: User[];
  footer?: ReactNode;
  shareLabel: string;
  onClose: () => void;
  // The edits as they rest a moment, for the clip to be made ahead of Share; called again whenever they change.
  onPrepare?: (edit: VideoEdit, quality: MediaQuality) => void;
  onShare: (video: EditedVideo) => void;
}) {
  const { state } = useApp();
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useSize(stageRef);
  const W = video.w;
  const H = video.h;

  // ----- The clip as it will be -----
  // Quarter turns clockwise, counted on (never wrapped), so a turn always animates the short way round.
  const [turns, setTurns] = useState(0);
  const [flip, setFlip] = useState(false);
  // The part of the turned picture kept, in its own pixels; null is all of it.
  const [crop, setCrop] = useState<Rect | null>(null);
  const [aspect, setAspect] = useState<Aspect>("free");
  // The crop tool, open: how things were when it opened (Cancel goes back to them), and the frame being set.
  const [cropping, setCropping] = useState<{ turns: number; flip: boolean; crop: Rect | null; aspect: Aspect } | null>(null);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [gridOn, setGridOn] = useState(false);
  const [stretch, setStretch] = useState<Stretch>(() => ({ start: 0, end: round2(Math.min(video.duration, maxSeconds)) }));
  const [mute, setMute] = useState(false);
  const [hd, setHd] = useState(false);
  const [note, setNote] = useState<{ hd?: boolean; text: string; at: number } | null>(null);

  const rotate = ((((turns % 4) + 4) % 4) * 90) as 0 | 90 | 180 | 270;
  const sideways = rotate % 180 !== 0;
  const RW = sideways ? H : W;
  const RH = sideways ? W : H;
  const full: Rect = { left: 0, top: 0, width: RW, height: RH };
  const kept = crop ?? full;
  const frame = draft ?? kept;

  // ----- Where it shows -----
  // On the whole stage as it will be (under the bars, as a story is); with the crop tool open, all of the turned picture,
  // between the tool's bars, with the frame over it.
  const view = cropping ? full : kept;
  const area = cropping ? { x: 16, y: CROP_TOP, w: Math.max(40, stage.w - 32), h: Math.max(40, stage.h - CROP_TOP - CROP_FOOT) } : { x: 0, y: 0, w: stage.w, h: stage.h };
  const k = stage.w && view.width && view.height ? Math.min(area.w / view.width, area.h / view.height) : 0;
  const box = { left: area.x + (area.w - view.width * k) / 2, top: area.y + (area.h - view.height * k) / 2, w: view.width * k, h: view.height * k };
  // Its moves glide once it has been drawn where it belongs.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!stage.w || ready) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, [stage.w, ready]);
  const glide = (props: string) => (ready && !reduce ? props.split(",").map((p) => `${p.trim()} ${MOVE_MS}ms ${EASE_CSS}`).join(", ") : "none");

  // ----- Playing -----
  const videoRef = useRef<HTMLVideoElement>(null);
  const stretchRef = useRef(stretch);
  const scrubbing = useRef(false);
  const resumeTimer = useRef(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  // The browser wouldn't play it with sound before a tap: it plays silent until the next one.
  const [quietTillTap, setQuietTillTap] = useState(false);
  useEffect(() => {
    stretchRef.current = stretch;
  }, [stretch]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = mute || quietTillTap;
  }, [mute, quietTillTap]);
  // It starts with sound where the browser lets it, silent where it doesn't.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.play().catch(() => {
      v.muted = true;
      setQuietTillTap(true);
      void v.play().catch(() => setPaused(true));
    });
  }, []);
  // Round the kept stretch, on every frame: back to its start once it reaches its end.
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const v = videoRef.current;
      const s = stretchRef.current;
      if (v && !scrubbing.current && !v.paused && (v.currentTime >= s.end - 0.04 || v.currentTime < s.start - 0.3)) v.currentTime = s.start;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(resumeTimer.current);
    };
  }, []);
  const playFromStart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = stretchRef.current.start;
    if (!pausedRef.current) void v.play().catch(() => {});
  };
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setPaused(false);
      void v.play().catch(() => {});
    } else {
      v.pause();
      setPaused(true);
    }
  };
  const wake = () => {
    if (quietTillTap) setQuietTillTap(false);
  };

  // ----- The filmstrip -----
  const [frames, setFrames] = useState<(string | null)[]>(() => Array.from({ length: FRAMES }, () => null));
  const framesRef = useRef<VideoFrames | null>(null);
  useEffect(() => {
    let gone = false;
    void openFrames(video.file).then(async (reader) => {
      if (!reader) return;
      if (gone) return reader.dispose();
      framesRef.current = reader;
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const times = Array.from({ length: FRAMES }, (_, i) => ((i + 0.5) / FRAMES) * video.duration);
      await reader.strip(
        times,
        112,
        (i, img, w, h) => {
          // Each cell's picture covers it, as the filmstrip's cells do.
          c.height = 112;
          c.width = Math.round(112 * Math.min(2, Math.max(0.5, w / Math.max(1, h))));
          const s = Math.max(c.width / w, c.height / h);
          ctx.drawImage(img, (c.width - w * s) / 2, (c.height - h * s) / 2, w * s, h * s);
          const url = c.toDataURL("image/jpeg", 0.62);
          setFrames((list) => list.map((f, j) => (j === i ? url : f)));
        },
        () => gone,
      );
    }).catch(() => {});
    return () => {
      gone = true;
      framesRef.current?.dispose();
      framesRef.current = null;
    };
  }, [video.file, video.duration]);

  // ----- HD and the notes over the clip -----
  const len = stretch.end - stretch.start;
  const hdPerSecond = editedBytes(Math.round(kept.width), Math.round(kept.height), 1, "hd");
  const hdSeconds = Math.max(1, Math.floor(maxBytes / Math.max(1, hdPerSecond)));
  const hdFits = (seconds: number) => seconds <= hdSeconds + 0.05;
  const hdOn = hd && hdFits(len);
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(null), 2400);
    return () => window.clearTimeout(id);
  }, [note]);
  const toggleHd = () => {
    if (!hdOn && !hdFits(len)) return setNote({ hd: true, text: t("media.editor.hdTooLong", { seconds: hdSeconds }), at: Date.now() });
    setHd(!hdOn);
    setNote({ hd: true, text: hdOn ? t("media.hd.hintOffTitle") : t("media.hd.hintOnTitle"), at: Date.now() });
  };

  const changeStretch = (next: Stretch) => {
    const v = videoRef.current;
    const moved = next.start !== stretch.start && next.end !== stretch.end ? "both" : next.start !== stretch.start ? "start" : "end";
    if (hd && hdFits(len) && !hdFits(next.end - next.start)) setNote({ hd: true, text: t("media.editor.hdTooLong", { seconds: hdSeconds }), at: Date.now() });
    setStretch(next);
    stretchRef.current = next;
    // The picture follows the handle while it moves, then plays the stretch from its start.
    if (v) {
      scrubbing.current = true;
      v.pause();
      v.currentTime = moved === "end" ? Math.max(next.start, next.end - 0.05) : next.start;
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = window.setTimeout(() => {
        scrubbing.current = false;
        playFromStart();
      }, 450);
    }
  };

  // ----- The crop tool -----
  const openCrop = () => {
    haptic("light");
    setPicked(null);
    setCropping({ turns, flip, crop, aspect });
    setDraft(kept);
  };
  const cancelCrop = () => {
    if (!cropping) return;
    setTurns(cropping.turns);
    setFlip(cropping.flip);
    setCrop(cropping.crop);
    setAspect(cropping.aspect);
    setCropping(null);
    setDraft(null);
  };
  const doneCrop = () => {
    if (!cropping) return;
    const d = draft ?? full;
    setCrop(sameRect(d, full) ? null : { left: Math.round(d.left), top: Math.round(d.top), width: Math.round(d.width), height: Math.round(d.height) });
    setCropping(null);
    setDraft(null);
  };
  useLayer(!!cropping, cancelCrop);
  // A quarter turn clockwise on screen, frame and all. Mirrored, the picture is turned the other way round under the mirror,
  // which shows as clockwise.
  const turn = () => {
    haptic("light");
    const was = frame;
    setTurns((n) => n + (flip ? -1 : 1));
    setDraft({ left: RH - (was.top + was.height), top: was.left, width: was.height, height: was.width });
    setAspect((a) => (a === "9:16" ? "16:9" : a === "16:9" ? "9:16" : a === "4:5" ? "free" : a));
  };
  const mirror = () => {
    haptic("light");
    setFlip((f) => !f);
    setDraft({ ...frame, left: RW - (frame.left + frame.width) });
  };
  const resetCrop = () => {
    const r = ((turns % 4) + 4) % 4;
    const back = r <= 2 ? turns - r : turns + (4 - r);
    setTurns(back);
    setFlip(false);
    setAspect("free");
    setDraft({ left: 0, top: 0, width: W, height: H });
  };
  const changed = !!cropping && (rotate !== 0 || flip || !sameRect(frame, full));
  const chooseAspect = (a: Aspect) => {
    setAspect(a);
    const r = ratioOf(a, RW, RH);
    if (r) setDraft(largest(r, RW, RH, frame));
  };
  const ratio = ratioOf(aspect, RW, RH);
  const least = MIN_CROP * Math.min(RW, RH);
  const dragRef = useRef<{ part: "move" | "nw" | "ne" | "sw" | "se"; x: number; y: number; from: Rect } | null>(null);
  const resize = (from: Rect, part: "nw" | "ne" | "sw" | "se", dx: number, dy: number): Rect => {
    const west = part === "nw" || part === "sw";
    const north = part === "nw" || part === "ne";
    const ax = west ? from.left + from.width : from.left;
    const ay = north ? from.top + from.height : from.top;
    const roomX = west ? ax : RW - ax;
    const roomY = north ? ay : RH - ay;
    let w = clamp((west ? -dx : dx) + from.width, least, roomX);
    let h = clamp((north ? -dy : dy) + from.height, least, roomY);
    if (ratio) {
      if (w / h > ratio) h = w / ratio;
      else w = h * ratio;
      const most = Math.min(roomX, roomY * ratio);
      const fewest = Math.min(most, Math.max(least, least * ratio));
      w = clamp(w, fewest, most);
      h = w / ratio;
    }
    return { left: west ? ax - w : ax, top: north ? ay - h : ay, width: w, height: h };
  };
  const onCropDown = (e: ReactPointerEvent<HTMLElement>, part: "move" | "nw" | "ne" | "sw" | "se") => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { part, x: e.clientX, y: e.clientY, from: frame };
    setGridOn(true);
  };
  const onCropMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d || !k) return;
    const dx = (e.clientX - d.x) / k;
    const dy = (e.clientY - d.y) / k;
    if (d.part === "move") setDraft({ ...d.from, left: clamp(d.from.left + dx, 0, RW - d.from.width), top: clamp(d.from.top + dy, 0, RH - d.from.height) });
    else setDraft(resize(d.from, d.part, dx, dy));
  };
  const onCropUp = () => {
    dragRef.current = null;
    setGridOn(false);
  };
  // Arrow keys move the frame, with Shift they size it from its far corner; Enter finishes.
  const onCropKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    const step = Math.max(2, Math.min(RW, RH) * 0.02) * (e.altKey ? 0.25 : 1);
    const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
    const dy = e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
    if (e.key === "Enter") {
      e.preventDefault();
      return doneCrop();
    }
    if (!dx && !dy) return;
    e.preventDefault();
    if (e.shiftKey) setDraft(resize(frame, "se", dx, dy));
    else setDraft({ ...frame, left: clamp(frame.left + dx, 0, RW - frame.width), top: clamp(frame.top + dy, 0, RH - frame.height) });
  };

  // ----- What is put on it -----
  const [decor, setDecor] = useState<Decor[]>([]);
  const decorKey = useRef(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const addDecor = (d: StatusDecor) => {
    if (decor.length >= STATUS_DECOR_MAX) return;
    decorKey.current += 1;
    const key = `d${decorKey.current}`;
    setDecor((list) => [...list, { ...d, key }]);
    return key;
  };
  // Something new goes in the middle, a little apart from what went there before.
  const nextSpot = (): StatusPlace => ({ x: 0.5, dy: ((decor.length % 5) - 2) * 0.06 });
  const fromTray = (pick: TrayPick) => {
    setTrayOpen(false);
    if (pick.kind === "emoji") return void addDecor({ kind: "emoji", e: pick.e, ...nextSpot() });
    if (pick.kind === "sticker") return void addDecor({ kind: "sticker", id: pick.id, ...nextSpot() });
    if (pick.kind === "mention") setTagOpen(true);
  };
  const placeOne = (key: string, p: StatusPlace) => setDecor((list) => list.map((d) => (d.key === key ? { ...d, x: p.x, dy: p.dy, s: p.s, r: p.r } : d)));
  const removeOne = (key: string) => setDecor((list) => list.filter((d) => d.key !== key));
  const pickOne = (key: string | null) => {
    setPicked(key);
    if (!key) return;
    setDecor((list) => {
      const i = list.findIndex((d) => d.key === key);
      return i < 0 || i === list.length - 1 ? list : [...list.slice(0, i), ...list.slice(i + 1), list[i]];
    });
  };
  const tagged = new Set(decor.flatMap((d) => (d.kind === "mention" ? [d.id] : [])));

  // ----- Words -----
  const [writing, setWriting] = useState<Typing | null>(null);
  const [writerKey, setWriterKey] = useState(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState<{ color: string; style: TextStyle; font: TextFont }>({ color: "#ffffff", style: "plain", font: "sans" });
  const grow = (box.w || 360) / 360;
  const openText = (key: string | null) => {
    const d = key ? decor.find((x) => x.key === key) : undefined;
    const words = d?.kind === "text" ? d : undefined;
    const px = words ? Math.round(clamp(words.size * (words.s ?? 1) * grow, TEXT_MIN, TEXT_MAX)) : TEXT_START;
    setPicked(null);
    setWriting({
      id: words?.key ?? null,
      initial: words?.text ?? "",
      color: words?.color ?? look.color,
      style: words?.look ?? look.style,
      font: (words?.font as TextFont | undefined) ?? look.font,
      px,
      startPx: px,
      empty: !words?.text,
    });
    setWriterKey((n) => n + 1);
  };
  const writePad = writing?.style === "box" ? BOX_PAD : PLAIN_PAD;
  const writeMax = writing ? Math.max(writing.px * 2, Math.min(WRAP_EM * writing.px, (stage.w || 360) - 48 - writePad.x * 2 * writing.px)) : 0;
  const finishText = () => {
    const w = writing;
    if (!w) return;
    const raw = (fieldRef.current?.innerText ?? "").replace(/ /g, " ");
    const text = Array.from(raw.replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "")).slice(0, STATUS_TEXT_DECOR_MAX).join("");
    setWriting(null);
    setLook({ color: w.color, style: w.style, font: w.font });
    const existing = w.id ? decor.find((x) => x.key === w.id) : undefined;
    if (!text) {
      if (existing) removeOne(existing.key);
      return;
    }
    const wrap = round2(writeMax / w.px);
    const lookOf = { color: w.color, ...(w.style !== "plain" ? { look: w.style } : {}), ...(w.font !== "sans" ? { font: w.font } : {}) };
    if (existing?.kind === "text") {
      const size = w.px === w.startPx ? existing.size : round2(w.px / ((existing.s ?? 1) * grow));
      setDecor((list) => list.map((d) => (d.key === existing.key ? { ...withoutLook(existing), text, size, wrap, ...lookOf, key: d.key } : d)));
      return;
    }
    addDecor({ kind: "text", text, size: round2(w.px / grow), wrap, ...lookOf, x: 0.5, dy: 0 });
  };
  useLayer(!!writing, finishText);

  const items: PlacedItem[] = decor
    .filter((d) => d.key !== writing?.id)
    .map((d) =>
      d.kind === "emoji"
        ? { key: d.key, place: d, label: d.e, scale: PLACE_SCALE.emoji, children: <EmojiArt e={d.e} /> }
        : d.kind === "text"
          ? { key: d.key, place: d, label: t("media.editor.textItem", { text: d.text }), scale: PLACE_SCALE.words, onEdit: () => openText(d.key), children: <TextArt text={d.text} color={d.color} look={d.look} font={d.font} size={d.size} wrap={d.wrap} /> }
          : d.kind === "sticker"
            ? { key: d.key, place: d, label: t("thread.emoji.stickers"), scale: PLACE_SCALE.emoji, children: <StickerArt id={d.id} /> }
            : { key: d.key, place: d, label: `@${d.name}`, scale: PLACE_SCALE.mention, children: <NameTag name={d.name} hue={state.users[d.id]?.hue} photo={state.users[d.id]?.photo} /> },
    );

  // ----- The caption -----
  const [caption, setCaption] = useState(() => initialCaption.slice(0, maxCaption));
  const inputRef = useRef<HTMLInputElement>(null);
  const picker = useMentionPicker({ value: caption, people, inputRef, onPicked: (next) => setCaption(next.slice(0, maxCaption)) });
  const named = mentionsIn(caption.trim(), people);
  const mentionOff = people.length === 0 || named.length + tagged.size >= STATUS_MENTIONS_MAX;

  // ----- Share -----
  const sending = useRef(false);
  const posterOf = async (start: number): Promise<string> => {
    const plain = !crop && !rotate && !flip && start < 0.05;
    if (plain) return video.poster;
    const img: CanvasImageSource | null = (framesRef.current ? await framesRef.current.at(start + 0.05) : null) ?? videoRef.current;
    if (!img) return video.poster;
    const c = kept;
    const s = Math.min(1, 720 / Math.max(c.width, c.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(2, Math.round(c.width * s));
    canvas.height = Math.max(2, Math.round(c.height * s));
    const ctx = canvas.getContext("2d");
    if (!ctx) return video.poster;
    ctx.scale(s, s);
    ctx.translate(-c.left, -c.top);
    if (flip) {
      ctx.translate(RW, 0);
      ctx.scale(-1, 1);
    }
    ctx.translate(RW / 2, RH / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.drawImage(img, -W / 2, -H / 2, W, H);
    return canvas.toDataURL("image/jpeg", 0.82);
  };
  // What is to be done to the clip, as things stand.
  const editOf = (s: Stretch): VideoEdit => {
    const trimmed = s.start > 0.05 || s.end < video.duration - 0.05;
    return {
      ...(trimmed ? { start: s.start, end: s.end } : {}),
      ...(rotate ? { rotate } : {}),
      ...(flip ? { flip: true } : {}),
      ...(crop ? { crop } : {}),
      ...(mute ? { mute: true } : {}),
    };
  };
  // Once the edits have rested a moment (not while a tool is open or a handle moves), the clip starts being made for them.
  const prepareRef = useRef(onPrepare);
  useEffect(() => {
    prepareRef.current = onPrepare;
  });
  const quality: MediaQuality = hdOn ? "hd" : "standard";
  const restKey = JSON.stringify([stretch.start, stretch.end, rotate, flip, crop, mute, quality]);
  const restingEdit = editOf(stretch);
  const editRef = useRef(restingEdit);
  useEffect(() => {
    editRef.current = restingEdit;
  });
  useEffect(() => {
    if (cropping || writing) return;
    const id = window.setTimeout(() => prepareRef.current?.(editRef.current, quality), 900);
    return () => window.clearTimeout(id);
  }, [restKey, cropping, writing, quality]);
  const share = async () => {
    if (sending.current || writing || cropping) return;
    sending.current = true;
    const s = stretch;
    const edit = editOf(s);
    try {
      const poster = await posterOf(s.start);
      onShare({
        edit,
        quality,
        caption: caption.trim(),
        decor: decor.map(withoutKey),
        tags: decor.flatMap((d) => (d.kind === "mention" ? [{ id: d.id, name: d.name }] : [])),
        poster,
        w: Math.round(kept.width),
        h: Math.round(kept.height),
        duration: Math.round((s.end - s.start) * 10) / 10,
      });
    } finally {
      sending.current = false;
    }
  };

  // ----- Drawn -----
  const arranging = picked !== null || moving;
  const tooLong = video.duration > maxSeconds + 0.5;
  const videoStyle: CSSProperties = {
    left: (RW * k - W * k) / 2,
    top: (RH * k - H * k) / 2,
    width: W * k,
    height: H * k,
    transform: `${flip ? "scaleX(-1) " : ""}rotate(${turns * 90}deg)`,
    transition: glide("left, top, width, height, transform"),
  };

  return (
    <Stage label={label} background="#0b0b0a" onClose={onClose} stageRef={stageRef}>
      <div className="absolute inset-0" onPointerDownCapture={wake}>
        {/* The clip: all of the turned picture with the crop tool open, the part kept otherwise. */}
        <div
          className={cn("absolute", !cropping && "overflow-hidden", !k && "opacity-0")}
          style={{ left: box.left, top: box.top, width: box.w, height: box.h, transition: glide("left, top, width, height") }}
          onClick={() => {
            if (cropping) return;
            if (picked) return setPicked(null);
            togglePlay();
          }}
        >
          <div className="absolute" style={{ left: -view.left * k, top: -view.top * k, width: RW * k, height: RH * k, transition: glide("left, top, width, height") }}>
            <video
              ref={videoRef}
              src={video.src}
              poster={video.poster}
              playsInline
              preload="auto"
              muted={mute || quietTillTap}
              onEnded={playFromStart}
              aria-label={t("status.compose.videoAlt")}
              className="absolute max-w-none"
              style={videoStyle}
            />
          </div>
          {cropping && (
            <CropFrame
              rect={{ left: frame.left * k, top: frame.top * k, width: frame.width * k, height: frame.height * k }}
              grid={gridOn}
              still={gridOn || reduce}
              label={t("media.editor.cropArea", { width: Math.round(frame.width), height: Math.round(frame.height) })}
              onDown={onCropDown}
              onMove={onCropMove}
              onUp={onCropUp}
              onKey={onCropKey}
            />
          )}
        </div>

        {/* Paused: the play button in the middle of it. */}
        <AnimatePresence>
          {paused && !cropping && !arranging && (
            <motion.button
              key="play"
              type="button"
              aria-label={t("status.story.play")}
              onClick={togglePlay}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={spring}
              className="glass-dark absolute z-[8] -ms-8 -mt-8 grid size-16 place-items-center rounded-full text-white focus-light"
              style={{ left: box.left + box.w / 2, top: box.top + box.h / 2 }}
            >
              <Play size={28} fill="currentColor" className="ms-1 rtl:-scale-x-100" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* What is put on it, on the part kept, where it is put. */}
        <div
          className={cn("pointer-events-none absolute z-[9] transition-opacity duration-200", cropping && "opacity-0")}
          inert={!!cropping || undefined}
          style={{ left: box.left, top: box.top, width: box.w, height: box.h, transition: `${glide("left, top, width, height")}, opacity 200ms` }}
        >
          <PlaceLayer items={items} picked={picked} onPick={pickOne} onPlace={placeOne} onRemove={removeOne} onMoving={setMoving} light={false} />
        </div>
      </div>

      {/* The top: close, then the tools; under them the filmstrip. The crop tool's own bar in its place while it is open. */}
      <motion.div
        initial={false}
        animate={{ y: arranging ? -BAR_AWAY : 0 }}
        transition={SLIDE}
        inert={arranging || undefined}
        className="pointer-events-none relative z-20 text-white"
      >
        <span aria-hidden className={cn("absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b from-black/60 via-black/25 to-transparent transition-opacity duration-300", cropping && "opacity-0")} />
        <AnimatePresence mode="popLayout" initial={false}>
          {cropping ? (
            // The outer columns are the same width, so the title is in the middle of the bar, not of the room the buttons leave.
            <motion.div key="crop" initial={barIn} animate={barRest} exit={barOut} transition={spring} className="pointer-events-auto grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2">
              <button type="button" onClick={cancelCrop} className="glass-dark inline-flex h-10 items-center justify-self-start rounded-full px-4 text-[14.5px] font-semibold transition-[background-color,transform] duration-150 hover:bg-black/55 active:scale-[0.96] focus-light">
                {t("common.cancel")}
              </button>
              <span className="max-w-[46vw] truncate text-center text-[15px] font-semibold">{t("media.editor.crop")}</span>
              <button type="button" onClick={doneCrop} className={cn(DONE_BUTTON, "justify-self-end")}>
                {t("common.done")}
              </button>
            </motion.div>
          ) : (
            <motion.div key="main" initial={barIn} animate={barRest} exit={barOut} transition={spring} className="pointer-events-auto flex flex-col gap-3 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2">
              <div className="flex items-center gap-2">
                <StageButton label={t("status.compose.close")} onClick={onClose}>
                  <X size={20} />
                </StageButton>
                <span className="min-w-0 flex-1" />
                <div role="toolbar" aria-label={t("status.compose.tools")} className="flex items-center gap-1.5">
                  <HdButton hd={hdOn} onToggle={toggleHd} className={cn(!hdOn && "glass-dark hover:bg-black/55")} />
                  <StageButton label={mute ? t("status.story.unmute") : t("status.story.mute")} pressed={mute} onClick={() => setMute((m) => !m)}>
                    {mute ? <VolumeX size={19} /> : <Volume2 size={19} />}
                  </StageButton>
                  <StageButton label={t("media.editor.cropZoom")} onClick={openCrop}>
                    <Crop size={19} />
                  </StageButton>
                  <StageButton
                    label={t("thread.emoji.stickers")}
                    pressed={trayOpen}
                    onClick={() => {
                      setPicked(null);
                      setTrayOpen(true);
                    }}
                    disabled={decor.length >= STATUS_DECOR_MAX}
                  >
                    <Sticker size={19} strokeWidth={1.8} />
                  </StageButton>
                  <StageButton label={t("media.editor.addText")} onClick={() => openText(null)} disabled={decor.length >= STATUS_DECOR_MAX}>
                    <Type size={19} />
                  </StageButton>
                </div>
              </div>
              <div>
                <ClipTrimmer dark duration={video.duration} max={maxSeconds} value={stretch} onChange={changeStretch} frames={frames} turn={turns * 90} flip={flip} playhead={() => videoRef.current?.currentTime ?? null} />
              </div>
              {tooLong && <p className="px-1 text-center text-[12.5px] leading-snug text-white/70">{t("media.editor.trimLong", { max: maxSeconds })}</p>}
            </motion.div>
          )}
        </AnimatePresence>
        {/* A note for a moment under the bar: HD on or off, or how long a clip HD fits. */}
        <div aria-live="polite" className="pointer-events-none grid justify-items-center px-4 pt-1">
          <AnimatePresence initial={false}>
            {note && (
              <motion.p
                key={note.at}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={spring}
                className="glass-dark flex max-w-full items-center gap-2 rounded-full py-2 ps-3 pe-4 text-[13px] leading-snug font-semibold text-white [grid-area:1/1]"
              >
                {note.hd && <HdIcon size={18} strokeWidth={1.8} />}
                {note.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <span aria-hidden className="min-h-0 flex-1" />

      {/* The foot: the caption and Share, and who sees it; the crop tool's shapes and turns while it is open. */}
      <motion.div initial={false} animate={{ y: arranging ? BAR_AWAY : 0 }} transition={SLIDE} inert={arranging || undefined} className="relative z-20 text-white">
        <span aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[calc(100%+64px)] bg-gradient-to-t from-black/75 via-black/40 to-transparent transition-opacity duration-300", cropping && "opacity-0")} />
        <AnimatePresence mode="popLayout" initial={false}>
          {cropping ? (
            <motion.div key="crop" initial={{ opacity: 0, y: 14 }} animate={barRest} exit={{ opacity: 0, y: 10 }} transition={spring} className="flex flex-col items-center gap-4 px-3 pb-[max(16px,env(safe-area-inset-bottom))]">
              <Shapes value={aspect} rw={RW} rh={RH} onChange={chooseAspect} />
              <div className="flex items-center gap-2">
                <ToolButton label={t("media.editor.rotate")} onClick={turn}>
                  <RotateCw size={20} />
                </ToolButton>
                <ToolButton label={t("media.editor.flip")} pressed={flip} onClick={mirror}>
                  <TrianglesCenterlineDashedVertical size={20} />
                </ToolButton>
                <button
                  type="button"
                  onClick={resetCrop}
                  disabled={!changed}
                  className="ms-2 inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold text-white/85 transition-[background-color,opacity] duration-150 hover:bg-white/12 disabled:opacity-35 focus-light"
                >
                  {t("media.editor.reset")}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="main" initial={{ opacity: 0, y: 14 }} animate={barRest} exit={{ opacity: 0, y: 10 }} transition={spring} className="flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))]">
              {picker.open && <div className="absolute inset-x-3 bottom-full mb-2">{picker.list}</div>}
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={caption}
                  onChange={(e) => {
                    setCaption(e.target.value);
                    picker.detect(e.target.value, e.target.selectionStart);
                  }}
                  maxLength={maxCaption}
                  placeholder={t("status.compose.captionPlaceholder")}
                  aria-label={t("status.compose.caption")}
                  dir="auto"
                  {...picker.aria}
                  className="glass-dark h-12 min-w-0 flex-1 rounded-full px-5 text-[15px] text-white outline-none placeholder:text-white/55 focus:bg-black/50"
                  onKeyDown={(e) => {
                    if (picker.onKeyDown(e)) return;
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void share();
                    }
                  }}
                />
                <ShareButton label={shareLabel} onClick={() => void share()} />
              </div>
              {footer && <div className="flex flex-wrap items-center gap-2">{footer}</div>}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <StickerTray open={trayOpen} onClose={() => setTrayOpen(false)} bg="dusk" me={state.me} onPick={fromTray} mentionOff={mentionOff} only={["mention"]} />
      <MentionSheet
        open={tagOpen}
        onClose={() => setTagOpen(false)}
        people={people}
        taken={new Set([...tagged, ...named.map((m) => m.id)])}
        onPick={(u) => {
          setTagOpen(false);
          addDecor({ kind: "mention", id: u.id, name: u.name, ...nextSpot() });
        }}
      />
      {writing &&
        createPortal(
          <div className="relative z-[75] text-white">
            <TextWriter key={writerKey} typing={writing} onChange={(patch) => setWriting((w) => (w ? { ...w, ...patch } : w))} onDone={finishText} fieldRef={fieldRef} maxWidth={writeMax} family="var(--font-sans)" />
          </div>,
          document.body,
        )}
    </Stage>
  );
}

// A round tool on the crop tool's foot, as the photo editor's.
function ToolButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "hit-area relative grid size-11 place-items-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.92] focus-light",
        pressed ? "bg-white text-[#0d0d0c]" : "bg-white/[0.08] text-white hover:bg-white/[0.16]",
      )}
    >
      {children}
    </button>
  );
}

// The shapes the crop can take, side by side, each drawn small in its shape over its name; the one in use on a white light that
// glides to the next.
function Shapes({ value, rw, rh, onChange }: { value: Aspect; rw: number; rh: number; onChange: (a: Aspect) => void }) {
  const { t } = useI18n();
  const name = (a: Aspect) => (a === "original" ? t("thread.wallpaper.bubble.original") : a === "free" ? t("media.editor.aspect.free") : a === "square" ? t("media.editor.aspect.square") : a);
  return (
    <div role="radiogroup" aria-label={t("media.editor.crop")} className="grid w-full max-w-[420px] grid-cols-6 gap-1 rounded-[22px] bg-white/[0.06] p-1.5">
      {ASPECTS.map((a) => {
        const on = a === value;
        const r = ratioOf(a, rw, rh);
        // The little shape: as wide as 22 and as tall as 22 at most.
        const [gw, gh] = r ? (r >= 1 ? [22, Math.max(8, 22 / r)] : [Math.max(8, 22 * r), 22]) : [20, 20];
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(a)}
            className={cn("relative flex h-[58px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-[16px] transition-colors duration-200 focus-light", on ? "text-[#0d0d0c]" : "text-white/80 hover:bg-white/[0.08] hover:text-white")}
          >
            {on && <motion.span layoutId="video-shape-light" aria-hidden className="metal-bright absolute inset-0 rounded-[16px]" transition={spring} />}
            <span aria-hidden className="relative grid h-[22px] w-[22px] place-items-center">
              {r ? (
                <span className="rounded-[4px] bg-current opacity-90" style={{ width: gw, height: gh }} />
              ) : (
                <svg viewBox="0 0 20 20" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
                  <path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" />
                </svg>
              )}
            </span>
            <span className="relative w-full truncate px-0.5 text-center text-[11.5px] leading-none font-semibold">{name(a)}</span>
          </button>
        );
      })}
    </div>
  );
}

// The crop's frame over the picture: outside it dims, a fine white edge round it with its four corners drawn bold (each a
// handle, 44 pixels to touch), and thirds while it is being moved. Dragged inside, the frame moves.
function CropFrame({
  rect,
  grid,
  still,
  label,
  onDown,
  onMove,
  onUp,
  onKey,
}: {
  rect: { left: number; top: number; width: number; height: number };
  grid: boolean;
  still: boolean;
  label: string;
  onDown: (e: ReactPointerEvent<HTMLElement>, part: "move" | "nw" | "ne" | "sw" | "se") => void;
  onMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onUp: () => void;
  onKey: (e: ReactKeyboardEvent<HTMLElement>) => void;
}) {
  const corner = (part: "nw" | "ne" | "sw" | "se") => {
    const west = part === "nw" || part === "sw";
    const north = part === "nw" || part === "ne";
    return (
      <span
        key={part}
        aria-hidden
        data-crop-corner={part}
        onPointerDown={(e) => onDown(e, part)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={cn("absolute z-[2] size-11 touch-none", west ? "-left-[22px]" : "-right-[22px]", north ? "-top-[22px]" : "-bottom-[22px]", (part === "nw" || part === "se") ? "cursor-nwse-resize" : "cursor-nesw-resize")}
      >
        <span
          className={cn(
            "crop-corner absolute size-[22px] border-white",
            west ? "left-[19px] border-l-[3px]" : "right-[19px] border-r-[3px]",
            north ? "top-[19px] border-t-[3px]" : "bottom-[19px] border-b-[3px]",
            north && west && "rounded-tl-[3px]",
            north && !west && "rounded-tr-[3px]",
            !north && west && "rounded-bl-[3px]",
            !north && !west && "rounded-br-[3px]",
          )}
        />
      </span>
    );
  };
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={label}
      data-crop-frame
      onPointerDown={(e) => onDown(e, "move")}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      onClick={(e) => e.stopPropagation()}
      className={cn("absolute cursor-move touch-none rounded-[2px] outline-none [--focus-offset:4px] focus-visible:ring-2 focus-visible:ring-white/70", !still && "crop-in")}
      style={{
        ...rect,
        boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.58), inset 0 0 0 1px rgb(255 255 255 / 0.9)",
        transition: still ? "none" : `left ${MOVE_MS}ms ${EASE_CSS}, top ${MOVE_MS}ms ${EASE_CSS}, width ${MOVE_MS}ms ${EASE_CSS}, height ${MOVE_MS}ms ${EASE_CSS}`,
      }}
    >
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-200", grid ? "opacity-100" : "opacity-0")}>
        <span className="absolute inset-y-0 left-1/3 w-px bg-white/45" />
        <span className="absolute inset-y-0 left-2/3 w-px bg-white/45" />
        <span className="absolute inset-x-0 top-1/3 h-px bg-white/45" />
        <span className="absolute inset-x-0 top-2/3 h-px bg-white/45" />
      </span>
      {corner("nw")}
      {corner("ne")}
      {corner("sw")}
      {corner("se")}
    </div>
  );
}

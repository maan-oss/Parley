"use client";

// Make a GIF, from the GIF tab's tile (gif-panel.tsx): a video from the gallery, cut to at most six seconds on its
// filmstrip (clip-trimmer.tsx) and cropped to the part of the picture wanted (crop-frame.tsx), goes as a GIF: a muted clip
// that loops (lib/media/gif-clip.ts). The preview plays the stretch picked on a loop, silent, as it will look. Loaded only
// when it opens.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { tinyThumb } from "@/lib/media/image";
import { GIF_MAX_SECONDS } from "@/lib/gifs";
import { filmstrip, openClip, type ClipSource } from "@/lib/media/clip-frames";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { Button, Reveal, Spinner } from "./ui";
import { ClipTrimmer, type Stretch } from "./clip-trimmer";
import { CropFrame, WHOLE, isWhole, type CropRect } from "./crop-frame";

export interface MadeGifClip {
  blob: Blob;
  w: number;
  h: number;
  thumb?: string;
}

const FRAMES = 9;

export function GifMaker({ file, onClose, onDone }: { file: File | null; onClose: () => void; onDone: (gif: MadeGifClip) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={!!file} onClose={onClose} title={t("thread.gif.makeTitle")}>
      {file && <MakerBody key={`${file.name}-${file.size}-${file.lastModified}`} file={file} onDone={onDone} onClose={onClose} />}
    </PickerSheet>
  );
}

function MakerBody({ file, onDone, onClose }: { file: File; onDone: (gif: MadeGifClip) => void; onClose: () => void }) {
  const { t } = useI18n();
  const [src] = useState(() => URL.createObjectURL(file));
  const [duration, setDuration] = useState<number | null>(null);
  const [shape, setShape] = useState({ w: 16, h: 9 });
  const [stretch, setStretch] = useState<Stretch>({ start: 0, end: GIF_MAX_SECONDS });
  const [frames, setFrames] = useState<(string | null)[]>(() => new Array(FRAMES).fill(null));
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [crop, setCrop] = useState<CropRect>(WHOLE);
  const video = useRef<HTMLVideoElement>(null);
  const stop = useRef<AbortController | null>(null);

  useEffect(() => () => {
    stop.current?.abort();
    URL.revokeObjectURL(src);
  }, [src]);

  // The filmstrip, from a reader of its own so it doesn't stop the preview.
  useEffect(() => {
    let alive = true;
    let strip: ClipSource | null = null;
    void openClip(file).then(async (s) => {
      if (!alive) return s?.dispose();
      strip = s;
      if (!s) return;
      await filmstrip(s, FRAMES, 112, (i, url) => {
        if (alive) setFrames((f) => f.map((x, j) => (j === i ? url : x)));
      });
    });
    return () => {
      alive = false;
      strip?.dispose();
    };
  }, [file]);

  // The clip's length and shape, once the preview knows them. Asked from the element's event and again once it is on the page:
  // a clip that loads before the event is listened for (a small file, opened from memory) would otherwise never get them.
  const measured = useRef(false);
  const takeMeta = (v: HTMLVideoElement) => {
    if (measured.current) return;
    measured.current = true;
    void clipLength(v).then((d) => {
      if (!(d > 0)) return setFailed(true);
      setDuration(d);
      setShape({ w: v.videoWidth || 16, h: v.videoHeight || 9 });
      setStretch({ start: 0, end: Math.min(d, GIF_MAX_SECONDS) });
    });
  };
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (v.readyState >= 1) return takeMeta(v);
    const ready = () => takeMeta(v);
    v.addEventListener("loadedmetadata", ready);
    return () => v.removeEventListener("loadedmetadata", ready);
  });

  // The preview keeps to the stretch: back to its start once it reaches its end.
  const onTime = () => {
    const v = video.current;
    if (!v) return;
    if (v.currentTime >= stretch.end - 0.03 || v.currentTime < stretch.start - 0.1) v.currentTime = stretch.start;
  };
  const changeStretch = (next: Stretch) => {
    const moved = next.start !== stretch.start;
    setStretch(next);
    const v = video.current;
    if (v && moved) v.currentTime = next.start;
  };

  const send = async () => {
    const v = video.current;
    if (!v || duration === null || busy !== null) return;
    setNote(null);
    setBusy(0);
    const thumb = v.videoWidth ? tinyThumb(v, v.videoWidth, v.videoHeight) : undefined;
    const ctl = new AbortController();
    stop.current = ctl;
    const { makeGifClip } = await import("@/lib/media/gif-clip");
    const made = await makeGifClip(file, stretch, { signal: ctl.signal, onProgress: (p) => setBusy(p), crop });
    if (ctl.signal.aborted) return;
    setBusy(null);
    if (made) return onDone({ blob: made.blob, w: made.width, h: made.height, thumb });
    // A browser without a video encoder (WebCodecs) can't cut the clip or take its sound out, so nothing goes.
    setNote(t("thread.gif.cantMake"));
  };

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <p className="max-w-[32ch] text-[14px] leading-relaxed text-muted-foreground">{t("errors.media.videoUnreadable")}</p>
        <Button variant="glass" onClick={onClose}>{t("common.close")}</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" data-gif-maker>
      {/* The preview is the clip's own shape, as large as the sheet allows, so nothing frames it but its rounded corners. */}
      <div
        className="relative mx-auto overflow-hidden rounded-[22px] bg-foreground/[0.06] [transform:translateZ(0)]"
        style={{ aspectRatio: `${shape.w} / ${shape.h}`, width: `min(100%, calc(40dvh * ${shape.w / shape.h}))` }}
      >
        <video
          ref={video}
          src={src}
          muted
          autoPlay
          playsInline
          loop
          disablePictureInPicture
          aria-label={t("thread.gif.makePreview")}
          onTimeUpdate={onTime}
          onLoadedMetadata={(e) => takeMeta(e.currentTarget)}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full rounded-[22px] object-cover"
        />
        {duration !== null && busy === null && <CropFrame value={crop} onChange={setCrop} label={t("media.editor.crop")} radius={22} />}
        {busy !== null && (
          <span className="absolute inset-0 grid place-items-center bg-black/35" aria-live="polite">
            <span className="glass-strong flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium">
              <Spinner size={16} />
              {t("thread.gif.making", { percent: Math.round(busy * 100) })}
            </span>
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {!isWhole(crop) && busy === null && (
          <Reveal key="reset">
            <div className="-mt-1 flex justify-center">
              <Button size="sm" variant="glass" onClick={() => setCrop(WHOLE)}>{t("media.editor.reset")}</Button>
            </div>
          </Reveal>
        )}
      </AnimatePresence>

      {duration !== null ? (
        <ClipTrimmer duration={duration} max={GIF_MAX_SECONDS} value={stretch} onChange={changeStretch} frames={frames} playhead={() => video.current?.currentTime ?? null} />
      ) : (
        <div className="h-[84px]" aria-busy="true" />
      )}

      {note && <p className="text-center text-[12.5px] leading-snug text-muted-foreground">{note}</p>}

      <Button className="w-full" disabled={duration === null || busy !== null} onClick={() => void send()} data-gif-send>
        {t("thread.gif.sendMade")}
      </Button>
    </div>
  );
}

// A clip's length in seconds. A WebM recorded in a browser (or cut without an index) says its length is unknown until it has
// been played through: seeking far past its end makes the browser work it out, and the clip goes back to its start.
function clipLength(v: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(v.duration)) return Promise.resolve(v.duration);
  return new Promise((done) => {
    const finish = () => {
      v.removeEventListener("durationchange", changed);
      window.clearTimeout(giveUp);
      const d = Number.isFinite(v.duration) ? v.duration : 0;
      v.currentTime = 0;
      done(d);
    };
    const changed = () => {
      if (Number.isFinite(v.duration)) finish();
    };
    const giveUp = window.setTimeout(finish, 4000);
    v.addEventListener("durationchange", changed);
    v.currentTime = 1e101;
  });
}

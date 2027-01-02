"use client";

// Ringtones by their names, in plain lists as a phone's sound settings have them: a tap picks one and plays it. Everyone's seven, then
// Plus's, then "Your ringtones": any video or song made into a ring, cut to the part you choose (SoundMaker), kept on every device of the
// account (lib/custom-sounds.ts). Used for the app's ring (Settings → Notifications), a chat's and a folder's.

import { useEffect, useId, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { PauseMark, PlayMark } from "./play-marks";
import { lazyPart } from "./lazy";
import { Lock, Minus, Plus as PlusIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_RINGTONE, OPEN_RINGTONES, PLUS_RINGTONES, type RingtoneId } from "@/lib/ringtones";
import { MAX_SECONDS, MAX_SOUNDS, MIN_SECONDS, addSound, cut, deleteSound, peaksOf, serverSounds, soundsSnapshot, subscribeSounds, wavOf, type SoundListing } from "@/lib/custom-sounds";
import { useT } from "./i18n";
import { ringtoneKey, ringtoneName } from "./ringtone-name";
import { useApp } from "./provider";
import { previewLevels, previewRingtone, stopRingtonePreview } from "./tone-preview";
import { Button, NotchedField, PickMark, Sheet, Spinner, Switch } from "./ui";
import { PlusHeading } from "./plus-heading";
import { usePlusGate } from "./plus-gate";

const PerkSheet = lazyPart(() => import("./plus-perks").then((m) => m.PerkSheet));

export { ringtoneKey, ringtoneName };

function useSounds(): SoundListing[] {
  const { state } = useApp();
  const me = state.me.id;
  return useSyncExternalStore((l) => subscribeSounds(me, l), soundsSnapshot, serverSounds);
}

// What plays, over its cover: one small glass pill at the foot, the pause sign and five bars that move with the sound's own
// loudness (five bands). Each bar rises at once with a beat and falls back slowly, so they read as a meter, not a flicker,
// and they are drawn straight onto the page each frame, not through a render. The pill grows in as it starts and away as it
// stops.
function Listening({ on, bare = false }: { on: boolean; bare?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on) return;
    const bands = new Float32Array(5);
    const shown = new Float32Array(5).fill(0.2);
    let raf = 0;
    const draw = () => {
      const el = ref.current;
      if (el) {
        const live = previewLevels(bands);
        el.querySelectorAll<HTMLElement>("i").forEach((bar, i) => {
          const want = live ? 0.2 + bands[i] * 0.8 : 0.2;
          shown[i] += (want - shown[i]) * (want > shown[i] ? 0.55 : 0.12);
          bar.style.transform = `scaleY(${shown[i].toFixed(3)})`;
        });
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none flex transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]",
        !bare && "absolute inset-x-0 bottom-2 mx-auto h-7 w-fit items-center gap-2 rounded-full glass-clear ps-2.5 pe-3 text-white shadow-[0_4px_12px_-4px_rgb(0_0_0/0.45)]",
        on ? "scale-100 opacity-100" : "scale-75 opacity-0",
      )}
    >
      {!bare && <PauseMark size={10} className="shrink-0" />}
      <span ref={ref} className="flex h-3.5 items-center gap-[2.5px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={cn("block h-full w-[3px] scale-y-[0.2] rounded-full will-change-transform", bare ? "bg-foreground" : "bg-white")} />
        ))}
      </span>
    </span>
  );
}

const LIST = "divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px] glass-tile";
const ROW = "focus-inset flex min-h-[54px] w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.08]";

// A ringtone by its name: a tap picks and plays it, the bars at its end moving with it; a lock while it is Plus's.
function RingRow({ id, label, on, playing, locked, onTap, onRemove }: { id: string; label: string; on: boolean; playing: boolean; locked?: boolean; onTap: () => void; onRemove?: () => void }) {
  const t = useT();
  return (
    <li role="none" className="flex items-center">
      <button type="button" role="radio" aria-checked={on} data-ringtone={id} onClick={onTap} className={cn(ROW, "min-w-0 flex-1")}>
        <PickMark on={on} />
        <span className="min-w-0 flex-1 truncate text-[15.5px] font-medium">{label}</span>
        <Listening bare on={playing} />
        {locked && <Lock size={15} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />}
      </button>
      {onRemove && (
        <button type="button" aria-label={t("settings.ringtone.delete", { name: label })} onClick={onRemove} className="hit-area relative me-4 grid size-7 shrink-0 place-items-center rounded-full bg-(--danger) text-white active:scale-90">
          <Minus size={15} strokeWidth={3} aria-hidden />
        </button>
      )}
    </li>
  );
}

export function RingtoneSheet({
  open,
  onClose,
  value,
  onPick,
  defaultRow,
  layer,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onPick: (id: string) => void;
  // A chat's or a folder's first choice: follow what is above it ("default"), with the name it comes to.
  defaultRow?: { label: string; hint?: string };
  layer?: string;
}) {
  const t = useT();
  const { toast } = useApp();
  const { member, offered } = usePlusGate();
  const sounds = useSounds();
  const { state } = useApp();
  const [perk, setPerk] = useState<"ringtones" | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  // A pick shows at once; the app's own state catches up and takes over.
  const [picked, setPicked] = useState<string | null>(null);
  if (picked !== null && picked === value) setPicked(null);
  const current = picked ?? value;
  const setCurrent = setPicked;
  const [editing, setEditing] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setEditing(false);
      setPicked(null);
    }
  }
  const [file, setFile] = useState<File | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const group = useId();
  useEffect(() => {
    if (!open) stopRingtonePreview();
  }, [open]);
  const play = (id: RingtoneId) => {
    setPlaying(id);
    void previewRingtone(id, () => setPlaying((p) => (p === id ? null : p)));
  };
  const tap = (id: string, locked = false) => {
    if (locked) return setPerk("ringtones");
    if (playing === id) {
      stopRingtonePreview();
      setPlaying(null);
      return;
    }
    setCurrent(id);
    onPick(id);
    if (id !== "default") play(id as RingtoneId);
    else stopRingtonePreview();
  };
  const remove = (s: SoundListing) => {
    const ref = `sound:${s.id}`;
    if (playing === ref) stopRingtonePreview();
    if (current === ref) {
      const back = defaultRow ? "default" : DEFAULT_RINGTONE;
      setCurrent(back);
      onPick(back);
    }
    void deleteSound(state.me.id, ref).then(() => toast(t("settings.ringtone.deleted")));
  };
  const make = () => {
    if (!member) return setPerk("ringtones");
    // Making a new one ends deleting: it comes back to a list at rest, not one still showing its delete marks.
    setEditing(false);
    if (sounds.length >= MAX_SOUNDS) return toast(t("settings.ringtone.full", { count: MAX_SOUNDS }));
    picker.current?.click();
  };
  const showPlus = member || offered;
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.ringtone.title")} layer={layer}>
        <div className="flex flex-col gap-5 px-5 pt-1 pb-6" data-ringtone-sheet>
          <span id={group} className="sr-only">
            {t("settings.ringtone.title")}
          </span>
          {defaultRow && (
            <button
              type="button"
              role="radio"
              aria-checked={current === "default"}
              data-ringtone="default"
              onClick={() => tap("default")}
              className={cn(
                "glass focus-inset flex min-h-[54px] items-center gap-3 rounded-[20px] px-4 py-2.5 text-start",
                // Chosen, it wears the same ring as the covers below: one sign of a choice in the whole sheet. An outline, so the
                // glass keeps its own shadow.
                current === "default" && "outline-2 outline-offset-[2.5px] outline-foreground",
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{defaultRow.label}</span>
                {defaultRow.hint && <span className="block truncate text-[12.5px] text-muted-foreground">{defaultRow.hint}</span>}
              </span>
            </button>
          )}
          <ul role="radiogroup" aria-label={t("settings.ringtone.title")} className={LIST}>
            {OPEN_RINGTONES.map((id) => (
              <RingRow key={id} id={id} label={t(ringtoneKey(id))} on={current === id} playing={playing === id} onTap={() => tap(id)} />
            ))}
          </ul>
          {showPlus && (
            <section className="flex flex-col gap-3" aria-labelledby={`${group}-plus`}>
              <PlusHeading id={`${group}-plus`} />
              <ul role="radiogroup" aria-labelledby={`${group}-plus`} className={LIST}>
                {PLUS_RINGTONES.map((id) => (
                  <RingRow key={id} id={id} label={t(ringtoneKey(id))} on={current === id} playing={playing === id} locked={!member} onTap={() => (member ? tap(id) : playing === id ? (stopRingtonePreview(), setPlaying(null)) : play(id))} />
                ))}
              </ul>
            </section>
          )}
          {showPlus && (
            <section className="flex flex-col gap-3" aria-labelledby={`${group}-own`} data-own-ringtones>
              <div className="flex min-h-8 items-center gap-2 px-1">
                <h3 id={`${group}-own`} className="min-w-0 flex-1 text-[15.5px] font-semibold tracking-[-0.01em]">
                  {t("settings.ringtone.yours")}
                </h3>
                {sounds.length > 0 && (
                  <button type="button" onClick={() => setEditing((e) => !e)} className="hit-area relative rounded-full px-2 py-1 text-[14px] font-semibold text-(--metal-mid) dark:text-(--metal-top)">
                    {editing ? t("common.done") : t("settings.ringtone.edit")}
                  </button>
                )}
              </div>
              <ul role="radiogroup" aria-labelledby={`${group}-own`} className={LIST}>
                {sounds.map((s) => {
                  const ref = `sound:${s.id}`;
                  return <RingRow key={s.id} id={ref} label={s.name || t("settings.ringtone.yourSound")} on={current === ref} playing={playing === ref} onTap={() => (editing ? undefined : tap(ref))} onRemove={editing ? () => remove(s) : undefined} />;
                })}
                <li role="none">
                  <button type="button" onClick={make} data-make-ringtone className={ROW}>
                    <PlusIcon size={20} strokeWidth={2} aria-hidden className="mx-px shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-[15.5px] font-medium">{t("settings.ringtone.make")}</span>
                    {!member && <Lock size={15} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />}
                  </button>
                </li>
              </ul>
            </section>
          )}
          <input
            ref={picker}
            type="file"
            accept="audio/*,video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) {
                stopRingtonePreview();
                setPlaying(null);
                setFile(f);
              }
            }}
          />
        </div>
      </Sheet>
      <SoundMaker
        file={file}
        onClose={() => setFile(null)}
        onSaved={(id) => {
          setFile(null);
          setEditing(false);
          setCurrent(id);
          onPick(id);
          toast(t("settings.ringtone.saved"));
        }}
        layer={layer ? `${layer} z-[70]` : "z-[70]"}
      />
      {!member && <PerkSheet perk={perk} onClose={() => setPerk(null)} />}
    </>
  );
}

// ----- Making a ringtone from a video or a song -----

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function SoundMaker({ file, onClose, onSaved, layer }: { file: File | null; onClose: () => void; onSaved: (id: string) => void; layer: string }) {
  const t = useT();
  const { toast, state } = useApp();
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [from, setFrom] = useState(0);
  const [length, setLength] = useState(MAX_SECONDS);
  const [fade, setFade] = useState(true);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [playingAt, setPlayingAt] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const ctx = useRef<AudioContext | null>(null);
  const src = useRef<AudioBufferSourceNode | null>(null);

  // A new file starts afresh: nothing read yet, its own name as the ringtone's.
  const [forFile, setForFile] = useState<File | null>(null);
  if (forFile !== file) {
    setForFile(file);
    setBuffer(null);
    setPeaks([]);
    setFrom(0);
    setPlayingAt(null);
    if (file) setName(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 32));
  }
  // Reading the sound out of the file: the browser decodes the audio of a video as it does a song's.
  useEffect(() => {
    if (!file) return;
    let alive = true;
    void (async () => {
      try {
        ctx.current ??= new AudioContext();
        const decoded = await ctx.current.decodeAudioData(await file.arrayBuffer());
        if (!alive) return;
        // A first guess at the part worth hearing: the loudest stretch of the length chosen.
        const data = decoded.getChannelData(0);
        const p = peaksOf(data, 120);
        const span = Math.min(MAX_SECONDS, decoded.duration);
        const per = decoded.duration / p.length;
        const w = Math.max(1, Math.round(span / per));
        let best = 0;
        let bestAt = 0;
        for (let i = 0; i + w <= p.length; i++) {
          let s = 0;
          for (let j = i; j < i + w; j++) s += p[j];
          if (s > best) {
            best = s;
            bestAt = i;
          }
        }
        setPeaks(p);
        setLength(span);
        setFrom(Math.min(bestAt * per, Math.max(0, decoded.duration - span)));
        setBuffer(decoded);
      } catch {
        if (!alive) return;
        toast(t("settings.ringtone.unreadable"));
        onClose();
      }
    })();
    return () => {
      alive = false;
    };
    // Read once per file chosen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const stop = () => {
    try {
      src.current?.stop();
    } catch {
      // Already over.
    }
    src.current = null;
    setPlayingAt(null);
  };
  useEffect(
    () => () => {
      try {
        src.current?.stop();
      } catch {
        // Already over.
      }
    },
    [],
  );
  const listen = () => {
    if (!buffer || !ctx.current) return;
    if (src.current) return stop();
    const c = ctx.current;
    void c.resume();
    const s = c.createBufferSource();
    s.buffer = buffer;
    const g = c.createGain();
    const f = fade ? Math.min(0.6, length / 6) : 0;
    const now = c.currentTime + 0.03;
    if (f) {
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(1, now + f);
      g.gain.setValueAtTime(1, now + length - f);
      g.gain.linearRampToValueAtTime(0, now + length);
    }
    s.connect(g).connect(c.destination);
    s.start(now, from, length);
    s.onended = () => {
      if (src.current === s) {
        src.current = null;
        setPlayingAt(null);
      }
    };
    src.current = s;
    setPlayingAt(0);
  };

  const total = buffer?.duration ?? 1;
  // Dragging the window along the sound, or one of its ends to make it shorter or longer.
  const drag = (mode: "move" | "start" | "end", e: ReactPointerEvent) => {
    if (!buffer || !track.current) return;
    e.preventDefault();
    e.stopPropagation();
    stop();
    const box = track.current.getBoundingClientRect();
    const x0 = e.clientX;
    const a0 = from;
    const l0 = length;
    const perPx = total / box.width;
    const rtl = getComputedStyle(track.current).direction === "rtl";
    const moveTo = (ev: PointerEvent) => {
      const dx = (ev.clientX - x0) * perPx * (rtl ? -1 : 1);
      const top = Math.min(MAX_SECONDS, total);
      if (mode === "move") setFrom(Math.max(0, Math.min(total - l0, a0 + dx)));
      else if (mode === "end") setLength(Math.max(Math.min(MIN_SECONDS, total), Math.min(top, total - a0, l0 + dx)));
      else {
        const na = Math.max(0, Math.min(a0 + l0 - Math.min(MIN_SECONDS, total), a0 + dx, a0 + l0));
        const nl = Math.min(top, a0 + l0 - na);
        setFrom(a0 + l0 - nl);
        setLength(nl);
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", moveTo);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", moveTo);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const save = async () => {
    if (!buffer || busy) return;
    setBusy(true);
    stop();
    try {
      const data = await cut(buffer, from, from + length, fade);
      const id = await addSound(state.me.id, { name: name.trim() || t("settings.ringtone.yourSound"), wav: wavOf(data), peaks: peaksOf(data, 48), duration: length });
      onSaved(id);
    } catch {
      toast(t("settings.ringtone.unreadable"));
    } finally {
      setBusy(false);
    }
  };

  const left = `${(from / total) * 100}%`;
  const width = `${(length / total) * 100}%`;
  return (
    <Sheet
      open={!!file}
      onClose={() => {
        stop();
        onClose();
      }}
      title={t("settings.ringtone.makerTitle")}
      layer={layer}
    >
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-sound-maker>
        <div className="glass relative overflow-hidden rounded-[22px] px-3 pt-4 pb-3">
          <div ref={track} className="relative h-[92px] touch-none select-none" onPointerDown={(e) => buffer && drag("move", e)}>
            {/* The whole sound, bar by bar; the part picked is drawn in full, the rest faint. */}
            <div aria-hidden className="absolute inset-0 flex items-center gap-[2px]">
              {(peaks.length ? peaks : Array.from({ length: 120 }, (_, i) => 0.25 + 0.2 * Math.sin(i / 4))).map((p, i, all) => {
                const at = (i / all.length) * total;
                const inside = buffer && at >= from && at <= from + length;
                // Read, each bar grows from the waiting wave to the sound's own height, a little after the one before it.
                return <i key={i} className={cn("block flex-1 rounded-full transition-[height,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", buffer ? (inside ? "bg-foreground/80" : "bg-foreground/[0.16]") : "skeleton-bar bg-foreground/[0.08]")} style={{ height: `${8 + p * 84}%`, transitionDelay: buffer ? `${Math.round((i / all.length) * 220)}ms, 0ms` : undefined }} />;
              })}
            </div>
            {buffer && (
              <div className="absolute inset-y-[-6px] rounded-[14px] shadow-[0_0_0_2.5px_var(--metal-mid)]" style={{ insetInlineStart: left, width }} data-sound-window>
                <span className="pointer-events-none absolute inset-0 rounded-[14px] bg-(--metal-mid)/10" />
                {/* The playhead crosses the part once, as long as it plays (a CSS animation, so nothing is drawn by script). */}
                {playingAt !== null && <span aria-hidden className="sound-playhead absolute inset-y-1 start-0 w-[2px] rounded-full bg-(--metal-mid)" style={{ animationDuration: `${length}s` }} />}
                {(["start", "end"] as const).map((end) => (
                  <span
                    key={end}
                    role="slider"
                    aria-label={end === "start" ? fmt(from) : fmt(from + length)}
                    aria-valuemin={0}
                    aria-valuemax={Math.round(total)}
                    aria-valuenow={Math.round(end === "start" ? from : from + length)}
                    tabIndex={0}
                    onPointerDown={(e) => drag(end, e)}
                    className={cn("metal absolute inset-y-0 grid w-4 cursor-ew-resize place-items-center", end === "start" ? "-start-2 rounded-s-[12px]" : "-end-2 rounded-e-[12px]")}
                  >
                    <i aria-hidden className="block h-5 w-[2px] rounded-full bg-current opacity-70" />
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={!buffer}
              onClick={listen}
              aria-label={playingAt !== null ? t("settings.ringtone.stop") : t("settings.notify.play", { tone: name || t("settings.ringtone.yourSound") })}
              className="metal grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-[0.94] disabled:opacity-40"
            >
              {playingAt !== null ? <PauseMark size={17} /> : <PlayMark size={17} />}
            </button>
            <span className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground">{buffer ? t("settings.ringtone.pick", { seconds: MAX_SECONDS }) : t("settings.ringtone.reading")}</span>
            <span className="shrink-0 text-[13px] font-semibold tabular-nums" dir="ltr">
              {buffer ? `${fmt(from)} – ${fmt(from + length)}` : ""}
            </span>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-[20px] px-4 py-2">
          <span className="min-w-0 flex-1 text-[15px]">{t("settings.ringtone.fade")}</span>
          <Switch checked={fade} onChange={setFade} label={t("settings.ringtone.fade")} />
        </div>
        <NotchedField id="ringtone-name" label={t("settings.ringtone.name")} value={name} onChange={(v) => setName(v.slice(0, 32))} maxLength={32} dir="auto" />
        <Button onClick={() => void save()} disabled={!buffer || busy} className="w-full">
          {busy ? <Spinner size={16} /> : t("settings.ringtone.save")}
        </Button>
      </div>
    </Sheet>
  );
}

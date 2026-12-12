"use client";

// Parley Plus's own screens, as WhatsApp Plus has them: App colour (eighteen colours as dots, and one of your own), App icon
// (fourteen icons and Parley's own), and the sheets for a ringtone, a folder's alert tone, and the person's folders. Each
// says at its foot that it comes with Plus. A pick shows at once: the page takes its colours there and then
// (lib/plus-look.ts), and the save to the account follows at a lower priority.

import { startTransition, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Check, Folders, Lock, Pipette, Play, Plus as PlusIcon, Square } from "lucide-react";
import { DEFAULT_APP_ICON, PLUS_APP_ICONS, isCustomAppTheme } from "@/lib/billing-rules";
import { THEME_CHOICES, THEME_DOTS } from "@/lib/plus-colours";
import { applyPlusLook, setCustomTheme } from "@/lib/plus-look";
import { DEFAULT_RINGTONE, PLUS_RINGTONES, type RingtoneName } from "@/lib/ringtones";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import type { ChatFolder, ToneName } from "@/lib/types";
import { inPhoneApp } from "@/lib/native/plugin";
import { useT } from "./i18n";
import { useApp } from "./provider";
import { ScrollPage } from "./shell";
import { goBack } from "./app-nav";
import { SubHeader } from "./settings";
import { Button, RadioMark, Sheet, useMounted } from "./ui";
import { PerkSheet, PlusIncluded, PlusLabel, ringtoneKey, type PerkKey } from "./plus-perks";
import { TONES, previewRingtone, previewTone, stopRingtonePreview } from "./tones";
import { wallpaperName } from "./pickers";

const ColourMixer = dynamic(() => import("./pickers").then((m) => m.ColourMixer), { ssr: false });
const FolderSheet = dynamic(() => import("./folders").then((m) => m.FolderSheet), { ssr: false });

// Whether this account has Plus (as its copy last said), and whether Plus is sold here.
export function usePlusGate() {
  const { state } = useApp();
  const member = !!state.plusOn && !!state.plus?.plus;
  const offered = !!state.plusOn && !inPhoneApp();
  return { member, offered, shown: member || offered };
}

// A pick shows at once, however fast one follows another, and the app's own state catches up (plus.tsx has the same).
function useQuickPick<T>(value: T): [T, (next: T) => void] {
  const [held, setHeld] = useState<{ v: T } | null>(null);
  if (held && held.v === value) setHeld(null);
  return [held ? held.v : value, (next: T) => setHeld({ v: next })];
}

// A Plus page opened by someone without Plus goes to the Plus page itself, where it is explained.
function useMembersOnly(): boolean {
  const router = useRouter();
  const mounted = useMounted();
  const { member } = usePlusGate();
  useEffect(() => {
    if (mounted && !member) router.replace("/settings/plus");
  }, [mounted, member, router]);
  return mounted && member;
}

const COLOUR_NAME = (id: string): Key => `settings.plus.colour.${id}` as Key;

// ----- App colour -----

export function PlusColourPage() {
  const t = useT();
  const router = useRouter();
  const { state, act, toast } = useApp();
  const ok = useMembersOnly();
  const saved = state.settings.plusTheme;
  const [colour, show] = useQuickPick(saved);
  const [mixing, setMixing] = useState(false);
  const custom = isCustomAppTheme(colour) ? colour : null;
  const icon = state.settings.appIcon;
  const pick = (id: string) => {
    show(id);
    applyPlusLook(id, icon);
    startTransition(() => act({ type: "settings", patch: { plusTheme: id } }));
    toast(t("settings.plus.colourApplied"));
  };
  return (
    <>
      <SubHeader title={t("settings.section.plusColour")} back="/settings/plus" onBack={() => goBack(router, "/settings/plus")} />
      <ScrollPage>
        <div className="px-4 pb-10 md:px-6" data-plus-page="colour">
          {ok && (
            <>
              <div role="radiogroup" aria-label={t("settings.section.plusColour")} className="mx-auto grid max-w-[360px] grid-cols-4 justify-items-center gap-x-3 gap-y-4 pt-3">
                {THEME_CHOICES.map((id) => {
                  const on = id === colour;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={t(COLOUR_NAME(id))}
                      title={t(COLOUR_NAME(id))}
                      data-plus-colour={id}
                      onClick={() => pick(id)}
                      className="relative grid size-[68px] place-items-center rounded-full transition-transform duration-150 active:scale-[0.94]"
                    >
                      <span aria-hidden className={cn("absolute inset-0 rounded-full transition-[box-shadow] duration-200", on ? "shadow-[0_0_0_2.5px_var(--foreground)]" : "shadow-[0_0_0_0_transparent]")} />
                      <span aria-hidden className="relative grid size-[56px] place-items-center rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.25),inset_0_-8px_14px_-8px_rgb(0_0_0/0.25)]" style={{ background: THEME_DOTS[id] }}>
                        {on && (
                          <span className="grid size-6 place-items-center rounded-full bg-black/70 text-white">
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
                {/* A colour of one's own, mixed here: the whole app takes it as the knob moves, and keeps it when Done is pressed. */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={!!custom}
                  aria-label={t("thread.wallpaper.customColour")}
                  title={t("thread.wallpaper.customColour")}
                  onClick={() => setMixing((m) => !m)}
                  className="relative grid size-[68px] place-items-center rounded-full transition-transform duration-150 active:scale-[0.94]"
                >
                  <span aria-hidden className={cn("absolute inset-0 rounded-full", custom && "shadow-[0_0_0_2.5px_var(--foreground)]")} />
                  <span
                    aria-hidden
                    data-plus-theme={custom ? "custom" : undefined}
                    className={cn("relative grid size-[56px] place-items-center rounded-full", custom && "metal")}
                    style={custom ? undefined : { background: "conic-gradient(from 200deg, #e8615a, #e8b35a, #8ccf6a, #4fc2c9, #6b7cf0, #c66be0, #e8615a)" }}
                  >
                    <Pipette size={20} strokeWidth={2} className={custom ? "" : "text-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]"} />
                  </span>
                </button>
              </div>
              {mixing && (
                <div className="mx-auto mt-6 max-w-[420px]">
                  <ColourMixer
                    hex={custom ? `#${custom.slice(2)}` : "#3a7bd5"}
                    onLive={(hex) => applyPlusLook(hex ? `c-${hex.replace("#", "").toLowerCase()}` : colour, icon)}
                    onCommit={(hex) => {
                      const id = `c-${hex.replace("#", "").toLowerCase()}`;
                      void setCustomTheme(id);
                      pick(id);
                    }}
                    onDone={() => setMixing(false)}
                  />
                </div>
              )}
              <PlusIncluded className="mt-10" />
            </>
          )}
        </div>
      </ScrollPage>
    </>
  );
}

// ----- App icon -----

const METAL_ICONS = ["tide", "ember", "fern", "dusk", "rose"];
const ICON_NAME = (id: string): Key => (id === DEFAULT_APP_ICON ? "settings.plus.iconDefault" : METAL_ICONS.includes(id) ? (`settings.plus.colour.${id}` as Key) : (`settings.plus.icon.${id}` as Key));
export const iconSrc = (id: string, png = false) => (id === DEFAULT_APP_ICON ? (png ? "/icon-192.png" : "/icon.svg") : png ? `/plus-icons/${id}-192.png` : `/plus-icons/${id}.svg`);

export function PlusIconPage() {
  const t = useT();
  const router = useRouter();
  const { state, act, toast } = useApp();
  const ok = useMembersOnly();
  const [icon, show] = useQuickPick(state.settings.appIcon);
  const ids = [DEFAULT_APP_ICON, ...PLUS_APP_ICONS];
  // An icon chosen before the list changed (Fern) still shows, chosen, at the end.
  if (!ids.includes(icon)) ids.push(icon);
  const pick = (id: string) => {
    show(id);
    applyPlusLook(state.settings.plusTheme, id);
    startTransition(() => act({ type: "settings", patch: { appIcon: id } }));
    toast(t("settings.plus.iconApplied"));
  };
  return (
    <>
      <SubHeader title={t("settings.section.plusIcon")} back="/settings/plus" onBack={() => goBack(router, "/settings/plus")} />
      <ScrollPage>
        <div className="px-4 pb-10 md:px-6" data-plus-page="icon">
          {ok && (
            <>
              <div role="radiogroup" aria-label={t("settings.section.plusIcon")} className="mx-auto grid max-w-[340px] grid-cols-3 justify-items-center gap-x-4 gap-y-5 pt-3">
                {ids.map((id) => {
                  const on = id === icon;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={t(ICON_NAME(id))}
                      title={t(ICON_NAME(id))}
                      data-plus-icon={id}
                      onClick={() => pick(id)}
                      className="relative rounded-[22px] transition-transform duration-150 active:scale-[0.94]"
                    >
                      {/* A 192 px picture shown at 80: crisp on any screen, and light (the SVGs carry filters). */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={iconSrc(id, true)} alt="" width={80} height={80} draggable={false} className={cn("block size-20 rounded-[20px] transition-[box-shadow] duration-200", on ? "shadow-[0_0_0_3px_var(--background),0_0_0_5.5px_var(--foreground)]" : "shadow-[0_8px_18px_-10px_rgb(0_0_0/0.45)]")} />
                      {on && (
                        <span aria-hidden className="absolute -end-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full bg-foreground text-background shadow-[0_0_0_3px_var(--background)]">
                          <Check size={15} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-8 px-4 text-center text-[13.5px] leading-snug text-muted-foreground">{t("settings.plus.iconNote")}</p>
              <PlusIncluded className="mt-4" />
            </>
          )}
        </div>
      </ScrollPage>
    </>
  );
}

// ----- Ringtones -----

// The ringtone list, as WhatsApp Plus's: Parley's own ring, then Plus's ten under "Parley Plus", each with a button that plays it.
// A pick plays it too. Without Plus (where it is sold) Plus's are shown locked, and a tap opens what Plus is. `choices` puts
// rows above (a chat's or a folder's "Default").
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
  // A chat's or a folder's first row: follow what is above it ("default"), with the name it comes to.
  defaultRow?: { label: string; hint?: string };
  layer?: string;
}) {
  const t = useT();
  const { member, offered } = usePlusGate();
  const [perk, setPerk] = useState<PerkKey | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [current, show] = useQuickPick(value);
  const marks = useId();
  useEffect(() => {
    if (!open) stopRingtonePreview();
  }, [open]);
  const play = (id: RingtoneName) => {
    if (playing === id) {
      stopRingtonePreview();
      setPlaying(null);
      return;
    }
    setPlaying(id);
    void previewRingtone(id, () => setPlaying((p) => (p === id ? null : p)));
  };
  const choose = (id: string) => {
    show(id);
    onPick(id);
  };
  const row = (id: string, label: string, opts: { hint?: string; tone?: RingtoneName; locked?: boolean } = {}) => {
    const on = current === id;
    const isPlaying = opts.tone && playing === opts.tone;
    return (
      <li key={id} role="none" className="flex items-center">
        {opts.tone ? (
          <button
            type="button"
            aria-label={t("settings.notify.play", { tone: label })}
            onClick={() => play(opts.tone!)}
            className={cn("ms-3 grid size-9 shrink-0 place-items-center rounded-full transition-colors", isPlaying ? "metal" : "bg-foreground/[0.07] hover:bg-foreground/[0.1]")}
            data-ringtone-play={id}
          >
            {isPlaying ? <Square size={11} fill="currentColor" strokeWidth={0} /> : <Play size={13} fill="currentColor" strokeWidth={0} className="ms-0.5" />}
          </button>
        ) : (
          <span className="ms-3 size-9 shrink-0" />
        )}
        <button
          type="button"
          role="radio"
          aria-checked={on}
          data-ringtone={id}
          onClick={() => {
            if (opts.locked) return setPerk("ringtones");
            choose(id);
            if (opts.tone) {
              setPlaying(opts.tone);
              void previewRingtone(opts.tone, () => setPlaying((p) => (p === opts.tone ? null : p)));
            }
          }}
          className="focus-inset flex min-h-[54px] min-w-0 flex-1 items-center gap-3 py-2 ps-3 pe-4 text-start"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] font-medium">{label}</span>
            {opts.hint && <span className="block truncate text-[12.5px] text-muted-foreground">{opts.hint}</span>}
          </span>
          {opts.locked ? <Lock size={15} strokeWidth={2} aria-hidden className="text-muted-foreground" /> : <RadioMark on={on} group={marks} />}
        </button>
      </li>
    );
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.ringtone.title")} layer={layer}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-ringtone-sheet>
          <ul role="radiogroup" aria-label={t("settings.ringtone.title")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
            {defaultRow && row("default", defaultRow.label, { hint: defaultRow.hint })}
            {row(DEFAULT_RINGTONE, t(ringtoneKey(DEFAULT_RINGTONE)), { tone: DEFAULT_RINGTONE })}
          </ul>
          {(member || offered) && (
            <section aria-labelledby={`${marks}-plus`} className="flex flex-col gap-2">
              <h3 id={`${marks}-plus`} className="px-1">
                <PlusLabel />
              </h3>
              <ul role="radiogroup" aria-labelledby={`${marks}-plus`} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
                {PLUS_RINGTONES.map((id) => row(id, t(ringtoneKey(id)), { tone: id, locked: !member }))}
              </ul>
              {member && <PlusIncluded className="pt-1" />}
            </section>
          )}
        </div>
      </Sheet>
      {!member && <PerkSheet perk={perk} onClose={() => setPerk(null)} />}
    </>
  );
}

// The name a ringtone choice shows on a row: Parley's own ring, or one of Plus's.
export function ringtoneName(id: string, t: (k: Key) => string): string {
  return (PLUS_RINGTONES as readonly string[]).includes(id) || id === DEFAULT_RINGTONE ? t(ringtoneKey(id as RingtoneName)) : t(ringtoneKey(DEFAULT_RINGTONE));
}

// ----- A folder's alert tone -----

export function ToneSheet({ open, onClose, value, onPick, layer }: { open: boolean; onClose: () => void; value: ToneName | "silent" | "default"; onPick: (id: ToneName | "silent" | "default") => void; layer?: string }) {
  const t = useT();
  const { state } = useApp();
  const [current, show] = useQuickPick(value);
  const marks = useId();
  const appTone = TONES.find((x) => x.id === state.settings.tone);
  // As in a chat's own sheet (chat-notify.tsx): while the app's tone is the one called Default (Glass), the first row is
  // that tone, listed once, rather than "Default (Default)".
  const plainDefault = appTone?.id === "glass";
  const choices: { id: ToneName | "silent" | "default"; label: string; hint?: string; tone?: ToneName }[] = [
    plainDefault && appTone
      ? { id: "default", label: t(appTone.label), hint: t(appTone.hint), tone: appTone.id }
      : { id: "default", label: t("info.notify.default", { name: appTone ? t(appTone.label) : "" }), tone: appTone?.id },
    ...TONES.filter((x) => x.id !== "silent" && !(plainDefault && x.id === "glass")).map((x) => ({ id: x.id, label: t(x.label), hint: t(x.hint), tone: x.id })),
    { id: "silent", label: t("info.notify.silent") },
  ];
  return (
    <Sheet open={open} onClose={onClose} title={t("info.notify.tone")} layer={layer}>
      <div className="px-5 pt-1 pb-6">
        <ul role="radiogroup" aria-label={t("info.notify.tone")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
          {choices.map((c) => {
            const on = current === c.id;
            return (
              <li key={c.id} role="none">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-tone={c.id}
                  onClick={() => {
                    show(c.id);
                    onPick(c.id);
                    if (c.tone) void previewTone(c.tone);
                  }}
                  className="focus-inset flex min-h-[56px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-medium">{c.label}</span>
                    {c.hint && <span className="block truncate text-[12.5px] text-muted-foreground">{c.hint}</span>}
                  </span>
                  <RadioMark on={on} group={marks} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Sheet>
  );
}

// ----- The person's folders, for a member's Plus page -----

// Each folder with what it sets for its chats, opening it to change them; and New folder.
export function FoldersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { state, act } = useApp();
  const [editing, setEditing] = useState<{ open: boolean; folder: ChatFolder | null }>({ open: false, folder: null });
  const summary = (f: ChatFolder) => {
    const parts: string[] = [];
    if (f.wallpaper) parts.push(wallpaperName(f.wallpaper, t));
    if (f.tone) parts.push(f.tone === "silent" ? t("info.notify.silent") : t(TONES.find((x) => x.id === f.tone)?.label ?? "settings.tone.glass"));
    if (f.ringtone) parts.push(ringtoneName(f.ringtone, t));
    return parts.join(", ");
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.plus.row.lists")}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-plus-folders>
          <p className="px-1 text-[14px] leading-snug text-muted-foreground">{t("settings.plus.perkText.lists")}</p>
          {state.folders.length > 0 && (
            <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
              {state.folders.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => setEditing({ open: true, folder: f })} className="focus-inset flex min-h-[58px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065]">
                    <Folders size={20} strokeWidth={1.8} aria-hidden className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15.5px] font-medium" dir="auto">{f.name}</span>
                      {summary(f) && <span className="block truncate text-[12.5px] text-muted-foreground">{summary(f)}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button variant="glass" className="w-full" onClick={() => setEditing({ open: true, folder: null })}>
            <PlusIcon size={16} strokeWidth={2.2} aria-hidden />
            {t("chats.folders.new")}
          </Button>
        </div>
      </Sheet>
      <FolderSheet
        open={editing.open}
        folder={editing.folder}
        onClose={() => setEditing((e) => ({ ...e, open: false }))}
        onDelete={(f) => {
          act({ type: "folders", folders: state.folders.filter((x) => x.id !== f.id) });
          setEditing((e) => ({ ...e, open: false }));
        }}
      />
    </>
  );
}

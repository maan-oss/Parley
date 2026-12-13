"use client";

// Parley Plus's own screens, as WhatsApp Plus has them: App colour (eighteen colours as dots, and one of your own), App icon
// (fourteen icons and Parley's own), and the sheets for a ringtone, a folder's alert tone, and the person's folders. Each
// says at its foot that it comes with Plus. A pick shows at once: the page takes its colours there and then
// (lib/plus-look.ts), and the save to the account follows at a lower priority.

import { startTransition, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { lazyPart } from "./lazy";
import { Folders, Pipette, Plus as PlusIcon, X } from "lucide-react";
import { DEFAULT_APP_ICON, PLUS_APP_ICONS, isCustomAppTheme } from "@/lib/billing-rules";
import { THEME_CHOICES, THEME_DOTS } from "@/lib/plus-colours";
import { applyPlusLook, setCustomTheme } from "@/lib/plus-look";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import type { ChatFolder, ToneName } from "@/lib/types";
import { useT } from "./i18n";
import { useApp } from "./provider";
import { usePlusGate } from "./plus-gate";
import { ScrollPage } from "./shell";
import { goBack } from "./app-nav";
import { SubHeader } from "./settings";
import { Button, IconButton, RadioMark, Sheet, Unfold, useMounted } from "./ui";
import { PerkArt, PlusIncluded } from "./plus-perks";
import { TONES, previewTone } from "./tone-preview";
// The mixer comes with the pickers this page already loads (wallpaperName), so it is there in the fold's first frame: loaded
// on demand, the fold opened an empty box and the mixer popped in after it.
import { ColourMixer, wallpaperName } from "./pickers";

const FolderSheet = lazyPart(() => import("./folders").then((m) => m.FolderSheet));

// Whether this account has Plus (as its copy last said), and whether Plus is sold here.
export { usePlusGate };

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

// The colours and the mixer: the App colour page's, and the drawer's on the Plus page.
export function ColourChooser() {
  const t = useT();
  const { state, act } = useApp();
  const saved = state.settings.plusTheme;
  const [colour, show] = useQuickPick(saved);
  const [mixing, setMixing] = useState(false);
  const custom = isCustomAppTheme(colour) ? colour : null;
  const icon = state.settings.appIcon;
  const pick = (id: string) => {
    show(id);
    applyPlusLook(id, icon);
    startTransition(() => act({ type: "settings", patch: { plusTheme: id } }));
  };
  return (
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
              data-keep-motion
              onClick={() => pick(id)}
              className="relative grid size-[68px] place-items-center rounded-full transition-transform duration-150 active:scale-[0.94]"
            >
              <span aria-hidden data-keep-motion className={cn("absolute inset-0 rounded-full transition-[box-shadow] duration-200", on ? "shadow-[0_0_0_2.5px_var(--foreground)]" : "shadow-[0_0_0_0_transparent]")} />
              <span aria-hidden className="relative grid size-[56px] place-items-center rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.25),inset_0_-8px_14px_-8px_rgb(0_0_0/0.25)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_1px_0_rgb(255_255_255/0.25),inset_0_-8px_14px_-8px_rgb(0_0_0/0.25)]" style={{ background: THEME_DOTS[id] }}>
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
          <span aria-hidden data-keep-motion className={cn("absolute inset-0 rounded-full transition-[box-shadow] duration-200", custom ? "shadow-[0_0_0_2.5px_var(--foreground)]" : "shadow-[0_0_0_0_var(--foreground)]")} />
          <span
            aria-hidden
            data-plus-theme={custom ? "custom" : undefined}
            className={cn("relative grid size-[56px] place-items-center rounded-full", custom && "metal")}
            style={custom ? undefined : { background: "conic-gradient(from 200deg, #e8615a, #e8b35a, #8ccf6a, #4fc2c9, #6b7cf0, #c66be0, #e8615a)" }}
          >
            <Pipette size={20} strokeWidth={2} className={cn("transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]", mixing && "scale-110 -rotate-[24deg]", custom ? "" : "text-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]")} />
          </span>
        </button>
      </div>
      {/* The mixer folds open under the colours from the pipette, and folds away with Done or a second tap on it. */}
      <AnimatePresence initial={false}>
        {mixing && (
        <Unfold key="mixer" className="-mx-4 overflow-hidden px-4">
        <div className="mx-auto max-w-[420px] pt-6 pb-1">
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
        </Unfold>
        )}
      </AnimatePresence>
    </>
  );
}

export function PlusColourPage() {
  const t = useT();
  const router = useRouter();
  const ok = useMembersOnly();
  return (
    <>
      <SubHeader title={t("settings.section.plusColour")} back="/settings/plus" onBack={() => goBack(router, "/settings/plus")} />
      <ScrollPage>
        <div className="px-4 pb-10 md:px-6" data-plus-page="colour">
          {ok && (
            <>
              <ColourChooser />
              <PlusIncluded className="mt-10" />
            </>
          )}
        </div>
      </ScrollPage>
    </>
  );
}

// The same, as the Plus page's drawer.
export function PlusColourSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.section.plusColour")}>
      <div className="px-4 pb-7" data-plus-sheet="colours">
        <ColourChooser />
      </div>
    </Sheet>
  );
}

// ----- App icon -----

const METAL_ICONS = ["tide", "ember", "fern", "dusk", "rose"];
const ICON_NAME = (id: string): Key => (id === DEFAULT_APP_ICON ? "settings.plus.iconDefault" : METAL_ICONS.includes(id) ? (`settings.plus.colour.${id}` as Key) : (`settings.plus.icon.${id}` as Key));
export const iconSrc = (id: string, png = false) => (id === DEFAULT_APP_ICON ? (png ? "/icon-192.png" : "/icon.svg") : png ? `/plus-icons/${id}-192.png` : `/plus-icons/${id}.svg`);

// Where the icon shows, drawn as it looks there: Parley's tab in the browser (with the unread count on it), an alert, and Parley
// on a phone's home screen. The icon picked drops into each. Pictures only: the note under it says the same in words.
function IconPlaces({ id }: { id: string }) {
  const src = iconSrc(id, true);
  return (
    <div aria-hidden data-icon-places className="relative mx-auto mt-2 h-[214px] w-full max-w-[340px] overflow-hidden rounded-[30px] bg-[linear-gradient(165deg,color-mix(in_oklab,var(--metal-top)_42%,var(--background)),color-mix(in_oklab,var(--metal-bottom)_62%,var(--background)))] shadow-[0_0_0_1px_var(--border),0_18px_36px_-24px_rgb(0_0_0/0.5)]">
      {/* The browser's tab strip. */}
      <div className="absolute inset-x-0 top-0 flex h-9 items-end gap-1 bg-black/[0.07] px-3 dark:bg-black/25">
        <span className="flex h-7 w-[150px] items-center gap-1.5 rounded-t-[10px] bg-(--card) px-2.5 text-[11.5px] font-semibold text-foreground">
          <span className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={`t-${id}`} src={src} alt="" width={14} height={14} className="icon-pop size-3.5 rounded-[4px]" />
            <span className="absolute -end-1 -top-1 size-[7px] rounded-full bg-[#e5262b] shadow-[0_0_0_1.5px_var(--card)]" />
          </span>
          <span className="truncate">Parley</span>
          <span className="ms-auto h-[2px] w-2 rotate-45 rounded-full bg-foreground/40" />
        </span>
        <span className="mb-2 h-[5px] w-14 rounded-full bg-foreground/15" />
      </div>
      {/* An alert, as the phone shows it. */}
      <div className="absolute inset-x-3 top-12 flex items-center gap-2.5 rounded-[18px] bg-white/75 px-3 py-2.5 shadow-[0_8px_20px_-12px_rgb(0_0_0/0.45)] backdrop-blur-xl dark:bg-black/45">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={`n-${id}`} src={src} alt="" width={34} height={34} className="icon-pop size-[34px] shrink-0 rounded-[9px]" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-foreground">Parley</span>
            <span className="h-[5px] w-5 rounded-full bg-foreground/25" />
          </span>
          <span className="h-[6px] w-[80%] rounded-full bg-foreground/35" />
        </span>
      </div>
      {/* The home screen's row, Parley in it with its count. */}
      <div className="absolute inset-x-0 bottom-4 flex items-end justify-center gap-5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-[50px] rounded-[14px] bg-white/35 dark:bg-white/10" />
        ))}
        <span className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={`h-${id}`} src={src} alt="" width={50} height={50} className="icon-pop size-[50px] rounded-[14px] shadow-[0_6px_14px_-8px_rgb(0_0_0/0.55)]" />
          <span className="absolute -end-2 -top-2 grid h-[20px] min-w-[20px] place-items-center rounded-full bg-[#e5262b] px-1 text-[11px] leading-none font-bold text-white shadow-[0_0_0_2px_rgb(255_255_255/0.9)]">3</span>
        </span>
      </div>
    </div>
  );
}

// The places the icon shows and the icons to pick: the App icon page's, and the drawer's on the Plus page.
export function IconChooser() {
  const t = useT();
  const { state, act } = useApp();
  const [icon, show] = useQuickPick(state.settings.appIcon);
  const ids = [DEFAULT_APP_ICON, ...PLUS_APP_ICONS];
  // An icon chosen before the list changed (Fern) still shows, chosen, at the end.
  if (!ids.includes(icon)) ids.push(icon);
  const pick = (id: string) => {
    show(id);
    applyPlusLook(state.settings.plusTheme, id);
    startTransition(() => act({ type: "settings", patch: { appIcon: id } }));
  };
  return (
    <>
      <IconPlaces id={icon} />
      <p className="mx-auto mt-3 max-w-[340px] px-2 text-center text-[13.5px] leading-snug text-pretty text-muted-foreground">{t("settings.plus.iconNote")}</p>
      <div role="radiogroup" aria-label={t("settings.section.plusIcon")} className="mx-auto mt-6 grid max-w-[340px] grid-cols-3 justify-items-center gap-x-4 gap-y-5 pt-1">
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
              <img src={iconSrc(id, true)} alt="" width={80} height={80} draggable={false} className={cn("block size-20 rounded-[20px] transition-[box-shadow] duration-200", on ? "shadow-[0_0_0_3px_var(--background),0_0_0_5.5px_var(--foreground),0_8px_18px_-10px_rgb(0_0_0/0.45)]" : "shadow-[0_0_0_0_var(--background),0_0_0_0_var(--foreground),0_8px_18px_-10px_rgb(0_0_0/0.45)]")} />
              {/* The one chosen catches the light now and then. */}
              {on && <span aria-hidden className="icon-shine pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]" />}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function PlusIconPage() {
  const t = useT();
  const router = useRouter();
  const ok = useMembersOnly();
  return (
    <>
      <SubHeader title={t("settings.section.plusIcon")} back="/settings/plus" onBack={() => goBack(router, "/settings/plus")} />
      <ScrollPage>
        <div className="px-4 pb-10 md:px-6" data-plus-page="icon">
          {ok && (
            <>
              <IconChooser />
              <PlusIncluded className="mt-8" />
            </>
          )}
        </div>
      </ScrollPage>
    </>
  );
}

// The same, as the Plus page's drawer.
export function PlusIconSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.section.plusIcon")}>
      <div className="px-4 pb-7" data-plus-sheet="icon">
        <IconChooser />
      </div>
    </Sheet>
  );
}

// ----- Ringtones -----

export { RingtoneSheet } from "./ringtone-picker";
export { ringtoneName } from "./ringtone-name";
import { ringtoneName } from "./ringtone-name";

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
      {/* As every Plus drawer: its picture, Parley Plus and its name over what it does, here the folders themselves. */}
      <Sheet open={open} onClose={onClose} bare>
        <div className="relative flex flex-col gap-4 px-5 pb-6" data-plus-folders>
          <IconButton label={t("common.close")} icon={X} tone="bar" size="sm" className="absolute end-4 top-1 z-10" onClick={onClose} />
          <div className="flex flex-col items-center text-center">
            <div aria-hidden className="relative flex h-[200px] w-full items-center justify-center overflow-hidden">
              <PerkArt perk="lists" />
            </div>
            <p className="mt-2 text-[13.5px] font-semibold text-(--metal-mid) dark:text-(--metal-top)">{t("settings.plus.title")}</p>
            <h2 className="mt-1 text-[24px] leading-tight font-bold tracking-[-0.02em] text-balance">{t("settings.plus.row.lists")}</h2>
            <p className="mt-2 max-w-[340px] text-[15px] leading-snug text-pretty text-muted-foreground">{t("settings.plus.perkText.lists")}</p>
          </div>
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

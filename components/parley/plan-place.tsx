"use client";

import { useEffect, useRef, useState } from "react";
import {
  BedDouble,
  Building2,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  House,
  Landmark,
  MapPin,
  Martini,
  Plane,
  Search,
  ShoppingBag,
  Ticket,
  TrainFront,
  Trees,
  Trophy,
  Utensils,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";
import { findVenue } from "@/app/actions";
import { cn } from "@/lib/cn";
import type { PlaceKind, PlanPlace } from "@/lib/plans";
import { useI18n } from "./i18n";
import { Sheet, Spinner } from "./ui";

// Where a plan is: a place found by typing its name, with a small picture for the kind of place it is (a stadium, a bar, an
// arcade, a house), so the list reads at a glance while searching and the plan says what sort of evening it is to a guest.
// What is typed is looked up by Parley's server (app/actions.ts findVenue) and dropped; the place picked is sealed in the plan.

export const PLACE_ICONS: Record<PlaceKind, LucideIcon> = {
  pin: MapPin,
  house: House,
  city: Building2,
  stadium: Trophy,
  drinks: Martini,
  food: Utensils,
  play: Gamepad2,
  show: Ticket,
  park: Trees,
  water: Waves,
  hotel: BedDouble,
  shop: ShoppingBag,
  school: GraduationCap,
  worship: Landmark,
  plane: Plane,
  train: TrainFront,
  sight: Landmark,
  gym: Dumbbell,
};

// The picture in a rounded tile of its own, the way Maps sets a place's glyph: white on the plan's colour.
export function PlaceGlyph({ kind, size = 40, className }: { kind: PlaceKind; size?: number; className?: string }) {
  const Icon = PLACE_ICONS[kind] ?? MapPin;
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-[30%] bg-white/14 text-white", className)} style={{ width: size, height: size }} data-place-kind={kind}>
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.9} />
    </span>
  );
}

// The small map of where a plan is (plan-map.ts), with the place's own picture as its pin: the map twice as wide as tall,
// the place at its middle. The map is OpenStreetMap's, and says so in its corner, as its licence asks.
export function PlaceMap({ src, kind, className }: { src: string; kind: PlaceKind; className?: string }) {
  const Icon = PLACE_ICONS[kind] ?? MapPin;
  return (
    <span className={cn("relative block aspect-[2/1] overflow-hidden rounded-[16px] bg-[#f2efe9] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]", className)} data-place-map>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} className="size-full object-cover" />
      <span aria-hidden className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center drop-shadow-[0_3px_6px_rgb(0_0_0/0.28)]">
        <span className="grid size-[38px] place-items-center rounded-full bg-(--plan-tint,#3b3b46) text-white shadow-[0_0_0_2.5px_white]">
          <Icon size={19} strokeWidth={2} />
        </span>
        <span className="-mt-[3px] size-[9px] rotate-45 bg-white" />
      </span>
      <span className="absolute end-1.5 bottom-1 rounded-[5px] bg-white/75 px-1.5 text-[9.5px] leading-[15px] font-medium text-black/65" dir="ltr">
        © OpenStreetMap
      </span>
    </span>
  );
}

export function PlaceSheet({ open, onClose, value, onPick }: { open: boolean; onClose: () => void; value: PlanPlace | null; onPick: (place: PlanPlace | null) => void }) {
  const { t } = useI18n();
  const [typed, setTyped] = useState("");
  const [found, setFound] = useState<PlanPlace[]>([]);
  const [looking, setLooking] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  // It opens with the place it has, ready to be typed over.
  useEffect(() => {
    if (!open) return;
    setTyped(value?.name ?? "");
    setFound([]);
    const id = window.setTimeout(() => field.current?.focus(), 350);
    return () => window.clearTimeout(id);
  }, [open, value?.name]);
  // Looked up a moment after the typing stops; an answer for words since changed is dropped.
  useEffect(() => {
    const q = typed.trim();
    if (!open || q.length < 2 || q === value?.name) {
      setFound([]);
      setLooking(false);
      return;
    }
    let live = true;
    setLooking(true);
    const id = window.setTimeout(() => {
      void findVenue(q)
        .then((res) => {
          if (!live) return;
          setFound(res.ok ? res.places.map((p) => ({ name: p.name, ...(p.detail ? { detail: p.detail } : {}), kind: p.kind as PlaceKind, lat: p.lat, lon: p.lng })) : []);
        })
        .catch(() => live && setFound([]))
        .finally(() => live && setLooking(false));
    }, 260);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [typed, open, value?.name]);
  const q = typed.trim();
  const pick = (place: PlanPlace | null) => {
    onPick(place);
    onClose();
  };
  const row = "flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-start transition-[background-color] active:bg-foreground/[0.06]";
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.preview.location")} layer="z-[60]" className="invite-sheet h-[calc(100dvh-max(76px,env(safe-area-inset-top)_+_56px))] md:h-[min(640px,86vh)]">
      <div className="flex flex-col gap-3 px-4 pb-6 md:px-5">
        <label className="glass flex h-[52px] items-center gap-2.5 rounded-[18px] px-3.5">
          <Search size={18} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />
          <input
            ref={field}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && q) pick(found[0] ?? { name: q.slice(0, 160), kind: "pin" });
            }}
            placeholder={t("chats.plan.placeSearch")}
            aria-label={t("chats.plan.placeSearch")}
            maxLength={160}
            enterKeyHint="search"
            dir="auto"
            className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground"
            data-place-search
          />
          {looking && <Spinner size={16} />}
          {!!typed && !looking && (
            <button type="button" aria-label={t("chats.search.clear")} onClick={() => setTyped("")} className="hit-area relative -me-2 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90">
              <X size={20} strokeWidth={2} aria-hidden />
            </button>
          )}
        </label>
        {(found.length > 0 || (q && q !== value?.name)) && (
          <ul className="glass flex flex-col overflow-hidden rounded-[22px] [&>li+li]:border-t [&>li+li]:border-foreground/[0.08]" data-place-results>
            {found.map((p, i) => (
              <li key={`${i}:${p.name}:${p.detail ?? ""}`}>
                <button type="button" onClick={() => pick(p)} className={row} data-place-result={p.kind}>
                  <PlaceGlyph kind={p.kind} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] leading-[22px]" dir="auto">{p.name}</span>
                    {p.detail && <span className="block truncate text-[13px] leading-[18px] text-muted-foreground" dir="auto">{p.detail}</span>}
                  </span>
                </button>
              </li>
            ))}
            {/* What was typed, as it is: a place a search doesn't know (a friend's house, "my place"). */}
            {q && q !== value?.name && (
              <li>
                <button type="button" onClick={() => pick({ name: q.slice(0, 160), kind: "pin" })} className={row} data-place-typed>
                  <PlaceGlyph kind="pin" />
                  <span className="min-w-0 flex-1 truncate text-[17px] leading-[22px]" dir="auto">{t("chats.plan.placeUse", { place: q })}</span>
                </button>
              </li>
            )}
          </ul>
        )}
        {value && (
          <button type="button" onClick={() => pick(null)} className="glass flex h-[52px] items-center justify-center rounded-[18px] text-[17px] text-(--danger) transition-[scale] active:scale-[0.98]" data-place-clear>
            {t("chats.plan.placeRemove")}
          </button>
        )}
      </div>
    </Sheet>
  );
}

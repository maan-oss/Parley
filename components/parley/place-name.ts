"use client";

import { useEffect, useState } from "react";
import type { LatLng } from "@/lib/google-maps";
import type { Message } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import { placeLabel } from "./activity";
import { useI18n } from "./i18n";

// The light half of the location feature: what the chat list and a location bubble need to name a spot. The map itself, and
// Google's loader, stay in google-map.tsx and lib/google-maps.ts, which load when a map is drawn or a name is looked up.

// The same switch as lib/google-maps.ts (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY), read here so this module doesn't pull the loader in.
const mapsOn = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "").length > 0;

// The name of a spot from Google's geocoder, in the reader's language. Undefined with no key or while it is looked up;
// null once looked up when Google has no name for the spot.
export function usePlaceName(at: LatLng | null): string | null | undefined {
  const { lang } = useI18n();
  const lat = at?.lat ?? null;
  const lng = at?.lng ?? null;
  const [found, setFound] = useState<{ key: string; name: string | null } | null>(null);
  const key = mapsOn && lat !== null && lng !== null ? `${lang}|${lat.toFixed(5)},${(lng ?? 0).toFixed(5)}` : null;
  useEffect(() => {
    if (!key || lat === null || lng === null) return;
    let alive = true;
    import("@/lib/google-maps")
      .then((maps) => maps.placeNameFor({ lat, lng }, lang))
      .then(
        (name) => alive && setFound({ key, name }),
        () => alive && setFound({ key, name: null }),
      );
    return () => {
      alive = false;
    };
  }, [key, lat, lng, lang]);
  return key && found?.key === key ? found.name : undefined;
}

// A location message's point, when it is a pin or a finished share (a live share moves; it has no name here).
export function locationPin(m: Message | undefined): LatLng | null {
  if (!m || m.deleted || m.kind !== "location" || m.meta.live || m.meta.arrived) return null;
  const { lat, lng } = m.meta;
  return typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
}

// Whether a pin's name is Parley's own default (sent without a name), which a reader may replace with the spot's name.
export function isDefaultPlace(place: string | undefined): boolean {
  return !place || place === "My current location";
}

// The name a location shows: the spot's name from Google when the message has no name of its own, else the words placeLabel gives.
export function shownPlace(place: string | undefined, named: string | null | undefined, t: Translate): string {
  return named && isDefaultPlace(place) ? named : placeLabel(place, t);
}

"use client";

// On a plan's day, in its place tile: who is on their way there, as KakaoMap's location sharing shows a party's destination
// and who is nearly there. It is built on the chat's own live location (live-location.tsx): a live share in the chat the plan
// was opened from, going "Until I arrive" to the plan's place, is someone on their way, and its arrival note is someone who
// has arrived. Positions are sealed as every live share is; this only reads what the chat already shows. "Share my way there"
// opens the chat's location sheet on Until I arrive at the place, with Check in beside it.
import { useMemo } from "react";
import { Check, Navigation } from "lucide-react";
import { metersBetween } from "@/lib/message-meta";
import type { LatLng } from "@/lib/google-maps";
import type { Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useLiveSharesIn } from "./live-now";
import { useLivePoints } from "./live-points";
import { LiveMap, AvatarPin } from "./live-map";
import { LOCATION_GO } from "./location-ask";
import { useNow } from "./ui";

// A share's destination this close to the plan's place counts as going there.
const SAME_PLACE_M = 400;

export function PlanOnTheWay({ chatId, dest }: { chatId: string; dest: LatLng & { name?: string } }) {
  const { state } = useApp();
  const { t, format } = useI18n();
  const now = useNow(30_000) ?? 0;
  const shares = useLiveSharesIn(chatId);
  const going = useMemo(() => shares.filter((m) => m.meta.dest && metersBetween(m.meta.dest, dest) <= SAME_PLACE_M), [shares, dest]);
  const points = useLivePoints(going);
  const messages = state.messages[chatId];
  // Who has arrived today: their arrival notes at this place in the last twelve hours, one each.
  const arrived = useMemo(() => {
    const seen = new Map<string, Message>();
    for (const m of messages ?? []) {
      if (m.kind !== "location" || !m.meta.arrived || m.deleted || now - m.createdAt > 12 * 3_600_000) continue;
      if (m.meta.lat === undefined || m.meta.lng === undefined || metersBetween({ lat: m.meta.lat, lng: m.meta.lng }, dest) > SAME_PLACE_M) continue;
      seen.set(m.senderId, m);
    }
    return [...seen.values()];
  }, [messages, dest, now]);
  const me = state.me.id;
  const mineGoing = going.some((m) => m.senderId === me);
  const mineThere = arrived.some((m) => m.senderId === me);
  const who = (id: string) => (id === me ? state.me : state.users[id]);
  const people = going.map((m) => ({ key: m.id, user: who(m.senderId), point: points[m.id] ?? null, dest: m.meta.dest ?? null }));

  return (
    <div className="mt-3.5 border-t border-white/12 px-4 pt-3.5" data-plan-way>
      <p className="px-1 text-[15px] font-semibold">{t("chats.plan.way.title")}</p>
      {going.length > 0 && (
        <div className="mt-2.5 h-[210px] overflow-hidden rounded-[18px]">
          <LiveMap id={`way-${chatId}`} people={people} here={null} focus={null} />
        </div>
      )}
      {(going.length > 0 || arrived.length > 0) && (
        <ul className="mt-1.5 flex flex-col" aria-label={t("chats.plan.way.title")}>
          {going.map((m) => {
            const at = points[m.id];
            const left = at ? metersBetween(at, dest) : null;
            const u = who(m.senderId);
            return (
              <li key={m.id} className="flex min-h-[52px] items-center gap-3 px-1 py-1.5" data-plan-way-going={m.senderId}>
                <AvatarPin user={u} size={30} ripple={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{m.senderId === me ? t("common.you") : u?.name}</span>
                  <span className="block truncate text-[13px] opacity-75">{left === null ? t("thread.liveNow.waiting") : t("chats.plan.way.toGo", { distance: format.distance(left) })}</span>
                </span>
              </li>
            );
          })}
          {arrived
            .filter((a) => !going.some((g) => g.senderId === a.senderId))
            .map((a) => {
              const u = who(a.senderId);
              return (
                <li key={a.id} className="flex min-h-[52px] items-center gap-3 px-1 py-1.5" data-plan-way-arrived={a.senderId}>
                  <AvatarPin user={u} size={30} ripple={false} running={false} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{a.senderId === me ? t("common.you") : u?.name}</span>
                    <span className="flex items-center gap-1 text-[13px] opacity-75">
                      <Check size={13} strokeWidth={2.4} aria-hidden />
                      {t("chats.plan.way.arrived", { time: format.clock(a.meta.arrived?.at ?? a.createdAt) })}
                    </span>
                  </span>
                </li>
              );
            })}
        </ul>
      )}
      {going.length === 0 && arrived.length === 0 && <p className="mt-1 px-1 text-[13.5px] leading-snug opacity-75">{t("chats.plan.way.none")}</p>}
      {!mineGoing && !mineThere && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent(LOCATION_GO, { detail: { chatId, dest } }))}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-[#1f1d1a] transition-[scale] active:scale-[0.98]"
          data-plan-way-share
        >
          <Navigation size={16} strokeWidth={2.2} aria-hidden />
          {t("chats.plan.way.share")}
        </button>
      )}
    </div>
  );
}

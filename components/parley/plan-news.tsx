"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Bell, BellRing, Megaphone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_NEWS_CHARS, type PlanNews } from "@/lib/plans";
import { useI18n } from "./i18n";
import { AutoHeight, Avatar, Switch, Unfold } from "./ui";
import * as motion from "motion/react-m";
import { unwatchPlan, watchPlan } from "./plan-api";

// One thing in another's place, faded where it stands while what holds it eases to the new height (AutoHeight eased).
export const SWAP = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, delay: 0.05, ease: "easeOut" as const } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: "easeIn" as const } },
};

// What a plan's maker tells everyone after it's made ("Moved inside, it's raining"), newest first, and their way of saying it.
// Posting one tells every browser that asked to hear about the plan (PlanWatch, below), with the plan's page closed.

export function PlanUpdates({
  news,
  maker,
  isMaker,
  off,
  onPost,
  onRemove,
}: {
  news: PlanNews[];
  maker: { name: string; hue: number };
  isMaker: boolean;
  off: boolean;
  onPost: (text: string) => Promise<PlanNews | null>;
  onRemove: (at: number) => Promise<boolean>;
}) {
  const { t, format } = useI18n();
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // What was just posted, shown at once (in the same moment the box it was written in closes) rather than when the plan is
  // read again a moment later: the list opens for it and the box closes as one movement.
  const [posted, setPosted] = useState<PlanNews[]>([]);
  // Taken off here: gone from the list at once (it folds away), and back if the change didn't go through.
  const [gone, setGone] = useState<number[]>([]);
  const all = [...news, ...posted.filter((p) => !news.some((n) => n.at === p.at))].filter((n) => !gone.includes(n.at));
  const remove = async (at: number) => {
    setGone((g) => [...g, at]);
    setPosted((p) => p.filter((n) => n.at !== at));
    if (!(await onRemove(at))) setGone((g) => g.filter((x) => x !== at));
  };
  if (all.length === 0 && !(isMaker && !off)) return null;
  const post = async () => {
    const words = text.trim();
    if (!words || busy) return;
    setBusy(true);
    setFailed(false);
    const out = await onPost(words);
    setBusy(false);
    if (!out) return setFailed(true);
    setPosted((was) => [...was, out]);
    setText("");
    setWriting(false);
  };
  const newest = [...all].reverse();
  // No gaps between the card's parts: each part brings its own room above it, inside what folds, so a part coming or going
  // takes its room with it and nothing jumps by a gap.
  return (
    <section className="glass flex flex-col rounded-[22px] px-4 pt-3.5 pb-2.5" aria-labelledby="plan-updates" data-plan-updates>
      <h2 id="plan-updates" className="text-[15.5px] font-semibold">
        {t("chats.plan.updates")}
      </h2>
      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {newest.map((n) => (
            <Unfold key={n.at} as="li" className="pt-3">
              <div className="flex gap-2.5" data-plan-news>
                <Avatar name={maker.name} hue={maker.hue} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-snug break-words whitespace-pre-wrap" dir="auto">
                    {n.text}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {format.listTime(n.at)}
                  </p>
                </div>
                {/* Its maker can take it back: a small X at the end of its line. */}
                {isMaker && !off && (
                  <button
                    type="button"
                    aria-label={t("common.delete")}
                    onClick={() => void remove(n.at)}
                    className="relative mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-foreground/[0.08] text-foreground/65 transition-[background-color,scale] after:absolute after:-inset-2.5 hover:bg-foreground/[0.13] active:scale-90"
                    data-plan-news-x
                  >
                    <X size={12} strokeWidth={2.8} aria-hidden />
                  </button>
                )}
              </div>
            </Unfold>
          ))}
        </AnimatePresence>
      </ul>
      {/* The way to post one, and the box it is written in, one in the other's place: the card eases to the new height as one
          fades out and the other in, where it stands (each sliding in from below the other read as a line of words coming up
          through a slit). */}
      {isMaker && !off ? (
        <AutoHeight eased className="relative">
          <AnimatePresence initial={false} mode="popLayout">
            {writing ? (
              <motion.div key="write" {...SWAP} className="pt-3 pb-1">
                <div className="flex flex-col gap-2">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value.slice(0, PLAN_NEWS_CHARS))}
                    placeholder={t("chats.plan.updateHint")}
                    aria-label={t("chats.plan.postUpdate")}
                    rows={2}
                    dir="auto"
                    className="min-h-[76px] resize-none rounded-[14px] bg-foreground/[0.05] px-3.5 py-3 text-[15px] leading-snug outline-none transition-shadow placeholder:text-muted-foreground focus:shadow-[0_0_0_2px_var(--ring)]"
                    data-plan-news-text
                  />
                  {failed && <p role="alert" className="text-[13px] text-(--danger)">{t("chats.plan.failed")}</p>}
                  <div className="flex items-center justify-end gap-2">
                    <span className="me-auto ps-1 text-[12px] text-muted-foreground tabular-nums">
                      {format.number(text.length)}/{format.number(PLAN_NEWS_CHARS)}
                    </span>
                    <button type="button" onClick={() => setWriting(false)} className="h-9 rounded-full px-3.5 text-[14px] font-medium text-foreground/80 hover:bg-foreground/[0.06]">
                      {t("common.cancel")}
                    </button>
                    <button type="button" disabled={!text.trim() || busy} onClick={() => void post()} className="metal h-9 rounded-full px-4 text-[14px] font-semibold transition-[opacity,scale] active:scale-[0.96] disabled:opacity-40" data-plan-news-post>
                      {t("chats.plan.post")}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="open" {...SWAP} className="flex pt-1.5">
                <button type="button" onClick={() => setWriting(true)} className="-ms-2 flex h-10 items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.06]" data-plan-news-open>
                  <Megaphone size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.postUpdate")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </AutoHeight>
      ) : (
        <div className="h-1" />
      )}
    </section>
  );
}

// ----- Hearing about it -----
//
// Someone who has answered can ask this browser to tell them when the plan changes, with or without an account and with the
// page closed: a push subscription kept for this plan (lib/server/plans.ts, watchPlan). The plan's key is left in this
// browser's store for the service worker, which opens what the maker's browser sealed and shows it (public/sw-core.js).
// Not in the Android and iPhone apps, whose own alerts don't come this way.

const WATCH_KEY = (id: string) => `parley.plan.watch.${id}`;

function canWatch(): boolean {
  if (typeof window === "undefined") return false;
  if ((window as unknown as { Capacitor?: unknown }).Capacitor) return false;
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const standard = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(standard);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

// The plan's key, where the service worker finds it (the same store and name it reads).
function keepKey(id: string, key: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const open = indexedDB.open("parley-plans", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("keys");
      open.onerror = () => resolve();
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction("keys", "readwrite");
        tx.objectStore("keys").put({ key, at: Date.now() }, id);
        tx.oncomplete = () => (db.close(), resolve());
        tx.onerror = () => (db.close(), resolve());
      };
    } catch {
      resolve();
    }
  });
}

async function subscribe(id: string): Promise<PushSubscription | "blocked" | null> {
  if (Notification.permission === "denied") return "blocked";
  // The server's key is asked for while the permission prompt is up (asked at once, in the tap, as browsers want it).
  const keyed = fetch(`/api/plans/${id}/watch`, { credentials: "same-origin" })
    .then((r) => r.json() as Promise<{ key?: string }>)
    .then((j) => j.key ?? null)
    .catch(() => null);
  if (Notification.permission === "default") {
    const answer = await Notification.requestPermission();
    if (answer !== "granted") return answer === "denied" ? "blocked" : null;
  }
  const key = await keyed;
  if (!key) return null;
  const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }));
  await navigator.serviceWorker.ready;
  const bytes = keyBytes(key);
  const had = await reg.pushManager.getSubscription();
  // One made with another key would be refused for every alert: Parley's own alerts make it with this same key.
  const ok = had?.options?.applicationServerKey ? new Uint8Array(had.options.applicationServerKey).every((b, i) => b === bytes[i]) : !!had;
  return ok && had ? had : reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
}

// One tile, the whole of it the row: a bell, what it does in two lines, and its switch. Nothing inside it has a ground of
// its own (`className` is the page's tile).
export function PlanWatch({ id, planKey, signedIn, className }: { id: string; planKey: string; signedIn: boolean; className?: string }) {
  const { t, lang } = useI18n();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [able, setAble] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAble(canWatch());
    try {
      setOn(!!localStorage.getItem(WATCH_KEY(id)) && Notification.permission === "granted");
    } catch {
      setOn(false);
    }
  }, [id]);
  if (!able) return null;
  const turn = async (next: boolean) => {
    if (busy) return;
    setBusy(true);
    setBlocked(false);
    try {
      if (next) {
        const sub = await subscribe(id).catch(() => null);
        if (sub === "blocked") setBlocked(true);
        else if (sub) {
          await keepKey(id, planKey);
          const out = await watchPlan(id, sub.toJSON(), lang, signedIn);
          if (out.ok) {
            localStorage.setItem(WATCH_KEY(id), sub.endpoint);
            setOn(true);
          }
        }
      } else {
        const endpoint = localStorage.getItem(WATCH_KEY(id));
        if (endpoint) await unwatchPlan(id, endpoint);
        localStorage.removeItem(WATCH_KEY(id));
        setOn(false);
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={cn(className, "gap-2 px-5 py-[18px]")} data-plan-watch={on ? "on" : "off"}>
      <div className="flex items-center gap-3.5">
        <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full transition-colors", on ? "metal" : "bg-white/14")}>
          {on ? <BellRing size={20} strokeWidth={1.9} /> : <Bell size={20} strokeWidth={1.9} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] leading-[22px] font-semibold">{t("chats.plan.notifyMe")}</span>
          <span className="block text-[13px] leading-[18px] text-muted-foreground">{on ? t("chats.plan.notifyOn") : t("chats.plan.notifyOff")}</span>
        </span>
        <Switch checked={on} onChange={(v) => void turn(v)} label={t("chats.plan.notifyMe")} disabled={busy} />
      </div>
      {blocked && (
        <p role="alert" className="text-[13px] leading-snug text-(--danger)">
          {t("chats.plan.notifyBlocked")}
        </p>
      )}
    </div>
  );
}

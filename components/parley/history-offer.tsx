"use client";

import { StepScene } from "./step-scene";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, X } from "lucide-react";
import type { HistoryEvent } from "@/lib/protocol";
import { EARLIER_STORED, askForEarlier, closeEarlierOffer, earlierAsked, earlierOffer, forgetEarlierAsk, onEarlierAsked, onEarlierOffer } from "@/lib/e2e/history";
import { thisDeviceId } from "@/lib/e2e/client";
import { useI18n } from "./i18n";
import { DeviceIcon, deviceName } from "./device-name";
import { Button, IconButton, Sheet, Spinner, spring } from "./ui";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";

import { HISTORY_EVENT } from "./history-share";

// On the new device, while its earlier messages are asked for: a note over the foot of the chat list saying what to do on
// the other device (open Parley there and tap Share), then that they're coming, then that they're here. A request nobody
// answered in time can be made again from it. It never covers the list: the list stays usable the whole time, and the note
// can be put away.
type Wait = "waiting" | "away" | "arriving" | "arrived" | "missed";

export function EarlierNotice() {
  const { t } = useI18n();
  const ask = useSyncExternalStore(onEarlierAsked, earlierAsked, () => null);
  // The note for the latest ask: a new ask starts it again, waiting. `id` follows the request when it is made again.
  // `beat` is when something last came of it: long quiet says the other device is away, or went away part-way.
  type Note = { ask: string; id: string; wait: Wait; hidden: boolean; beat: number };
  const [note, setNote] = useState<Note | null>(null);
  const [asking, setAsking] = useState(false);
  const askRef = useRef(ask);
  useEffect(() => {
    askRef.current = ask;
  });
  const update = useCallback((f: (n: Note) => Note) => {
    setNote((n) => {
      const a = askRef.current;
      if (!a) return n;
      return f(n?.ask === a.id ? n : { ask: a.id, id: a.id, wait: "waiting", hidden: false, beat: 0 });
    });
  }, []);
  const cur: Note | null = ask ? (note?.ask === ask.id ? note : { ask: ask.id, id: ask.id, wait: "waiting", hidden: false, beat: 0 }) : null;
  const me = useRef<string | null>(null);
  useEffect(() => {
    void thisDeviceId().then((id) => (me.current = id));
  }, [ask]);

  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<HistoryEvent>).detail;
      update((n) => {
        // Asked again on its own after this device was away a moment: the same wait, under the new request.
        if (event.kind === "request" && event.requester === me.current && n.wait !== "arrived") return { ...n, id: event.id, wait: n.wait === "missed" || n.wait === "away" ? "waiting" : n.wait, beat: Date.now() };
        if (event.kind === "batch" && event.to === me.current && n.wait !== "arrived") return { ...n, wait: "arriving", beat: Date.now() };
        if (event.kind === "closed" && event.id === n.id) {
          if (event.reason === "answered") return { ...n, wait: n.wait === "arrived" ? "arrived" : "arriving", beat: Date.now() };
          if (event.reason === "expired" && (n.wait === "waiting" || n.wait === "away")) return { ...n, wait: "missed" };
        }
        return n;
      });
    };
    const onStored = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== me.current) return;
      update((n) => ({ ...n, wait: "arrived", hidden: false }));
    };
    window.addEventListener(HISTORY_EVENT, onEvent);
    window.addEventListener(EARLIER_STORED, onStored);
    return () => {
      window.removeEventListener(HISTORY_EVENT, onEvent);
      window.removeEventListener(EARLIER_STORED, onStored);
    };
  }, [update]);

  // "Here" stays a few seconds, then goes by itself.
  const wait = cur?.wait ?? "waiting";
  useEffect(() => {
    if (wait !== "arrived") return;
    forgetEarlierAsk();
    const id = window.setTimeout(() => update((n) => ({ ...n, hidden: true })), 4000);
    return () => window.clearTimeout(id);
  }, [wait, update]);

  // The other device sends them by itself as soon as Parley is open on it. Quiet for a while, it isn't: the note says to open it
  // there. Quiet part-way through, it went away: the rest can be asked for again.
  const beat = cur?.beat ?? 0;
  useEffect(() => {
    if (!ask || (wait !== "waiting" && wait !== "arriving")) return;
    const id = window.setTimeout(() => update((n) => ({ ...n, wait: wait === "waiting" ? "away" : "missed" })), wait === "waiting" ? 25_000 : 150_000);
    return () => window.clearTimeout(id);
  }, [ask, wait, beat, update]);

  const shown = !!cur && !!ask && !cur.hidden;
  const text =
    wait === "waiting"
      ? t("history.arriving")
      : wait === "arriving"
        ? t("history.arriving")
        : wait === "away"
          ? t("history.open")
          : wait === "arrived"
          ? t("history.arrived")
          : t("history.missed");
  const again = () => {
    setAsking(true);
    void askForEarlier(true)
      .catch(() => false)
      .then(() => setAsking(false));
  };
  // It rises in from the tab bar and sinks back into it as it goes, put away or done; each new line fades in where the last
  // one stood, and the icon turns into the next (device, turning, tick).
  return (
    <AnimatePresence initial={false}>
      {shown && (
        <motion.div
          key="earlier"
          role="status"
          data-earlier-notice={wait}
          initial={{ opacity: 0, transform: "translateY(18px) scale(0.96)" }}
          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          exit={{ opacity: 0, transform: "translateY(12px) scale(0.97)", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
          transition={spring}
          className="pointer-events-auto menu-surface flex w-full max-w-[420px] items-center gap-3 rounded-[22px] py-2 ps-2.5 pe-1.5 text-[13.5px] leading-snug font-medium"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full glass-tile">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={wait === "arriving" || wait === "waiting" ? "turn" : wait === "arrived" ? "tick" : "device"}
                initial={{ opacity: 0, transform: "scale(0.6)" }}
                animate={{ opacity: 1, transform: "scale(1)" }}
                exit={{ opacity: 0, transform: "scale(0.6)" }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="grid place-items-center"
              >
                {wait === "arriving" || wait === "waiting" ? <Spinner size={17} /> : wait === "arrived" ? <Check size={18} strokeWidth={2.2} aria-hidden /> : <DeviceIcon device={ask?.from ?? ""} size={18} />}
              </motion.span>
            </AnimatePresence>
          </span>
          <span key={wait} dir="auto" className="min-w-0 flex-1 py-0.5 [animation:earlier-text-in_240ms_var(--ease-out)_both]">
            {text}
            {/* Nothing waits on it: the chats are there to use while the rest comes over. */}
            {(wait === "waiting" || wait === "arriving") && <span className="block text-[12.5px] font-normal text-muted-foreground">{t("history.range.background")}</span>}
          </span>
          {wait === "missed" && (
            <Button size="sm" variant="glass" disabled={asking} onClick={again}>
              {t("thread.askAgain")}
            </Button>
          )}
          {wait !== "arriving" && (
            <IconButton
              label={t("common.close")}
              icon={X}
              size="sm"
              tone="ghost"
              iconSize={15}
              onClick={() => {
                forgetEarlierAsk();
                update((n) => ({ ...n, hidden: true }));
              }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// On a browser that has just signed in, once it is set up: the offer to bring the messages from before it here, asking how far
// back (the last month, six months, a year, or everything). Nothing is asked of the other device until the person says so here.
// It rises a moment after the app has drawn, so it doesn't land on a page still loading.
const RANGES = ["month", "half", "year", "all"] as const;
type Range = (typeof RANGES)[number];
const DAY = 86_400_000;
const RANGE_KEY = { month: "history.range.month", half: "history.range.half", year: "history.range.year", all: "history.range.all" } as const;
const sinceOf = (r: Range) => (r === "month" ? Date.now() - 31 * DAY : r === "half" ? Date.now() - 183 * DAY : r === "year" ? Date.now() - 366 * DAY : 0);

export function EarlierOffer() {
  const { t } = useI18n();
  const offer = useSyncExternalStore(onEarlierOffer, earlierOffer, () => null);
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState<Range>("year");
  useEffect(() => {
    if (!offer) return setReady(false);
    const id = window.setTimeout(() => setReady(true), 700);
    return () => window.clearTimeout(id);
  }, [offer]);
  const from = offer?.from ?? "";
  const bring = () => {
    setReady(false);
    void askForEarlier(false, sinceOf(pick))
      .catch(() => false)
      .then(() => closeEarlierOffer());
  };
  return (
    <Sheet open={!!offer && ready} onClose={() => closeEarlierOffer()} title={t("history.offerTitle")}>
      <div className="flex flex-col gap-4 px-5 pb-6" data-earlier-offer>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="size-[132px]">
            <StepScene name="sync" />
          </span>
          {from && <p className="text-[15.5px] font-semibold">{deviceName(from, t)}</p>}
          <p className="max-w-[340px] text-[14.5px] leading-relaxed text-muted-foreground">{t("history.offerText")}</p>
        </div>
        <div role="radiogroup" aria-label={t("history.range.title")} className="flex flex-col gap-1.5">
          <p className="text-[13px] font-semibold text-muted-foreground">{t("history.range.title")}</p>
          <div className="field overflow-hidden rounded-2xl">
            {RANGES.map((r, i) => (
              <button key={r} type="button" role="radio" aria-checked={pick === r} onClick={() => setPick(r)} className={"flex h-13 w-full items-center justify-between px-4 text-start text-[15.5px]" + (i ? " border-t border-foreground/[0.07]" : "")}>
                {t(RANGE_KEY[r])}
                {pick === r && <Check size={18} strokeWidth={2.2} aria-hidden />}
              </button>
            ))}
          </div>
          <p className="px-1 text-[13px] text-muted-foreground">{t("history.range.background")}</p>
        </div>
        <div className="grid gap-2">
          <Button onClick={bring}>{t("history.offerYes")}</Button>
          <Button variant="glass" onClick={() => closeEarlierOffer()}>{t("history.notNow")}</Button>
        </div>
      </div>
    </Sheet>
  );
}

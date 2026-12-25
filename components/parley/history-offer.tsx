"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import type { HistoryEvent } from "@/lib/protocol";
import type { Chat } from "@/lib/types";
import { EARLIER_STORED, askForEarlier, closeEarlierOffer, earlierAsked, earlierOffer, forgetEarlierAsk, onEarlierAsked, onEarlierOffer } from "@/lib/e2e/history";
import { thisDeviceId } from "@/lib/e2e/client";
import { useI18n } from "./i18n";
import { DeviceIcon } from "./device-name";
import { useApp } from "./provider";
import { SheetSteps, StepBar } from "./sheet-steps";
import { StepScene } from "./step-scene";
import { Avatar, Button, IconButton, PickMark, Sheet, Spinner, spring } from "./ui";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";

import { HISTORY_EVENT } from "./history-share";

// On the new device, while its earlier messages are asked for: how that is going, followed once (Follow, with the offer, on every
// page) and shown in two places: the offer's own drawer, and once that is closed a small note over the foot of the chat list. The
// other device sends them by itself as soon as Parley is open on it. Quiet for a while, it isn't ("away": the note says to open it
// there). Nobody answered in time, or quiet part-way through ("missed"): the rest can be asked for again.
type Wait = "waiting" | "away" | "arriving" | "arrived" | "missed";
// `ask` and `id`: the ask being followed, and its request (a new one when it is made again). `beat` is when something last came of
// it, `part` how much has come (0 to 1). `hidden`: the note was put away. `drawer`: the drawer is up, and the note waits under it.
type Live = { ask: string; id: string; wait: Wait; part: number; beat: number; hidden: boolean; drawer: boolean };
let live: Live = { ask: "", id: "", wait: "waiting", part: 0, beat: 0, hidden: false, drawer: false };
const START = live;
const listeners = new Set<() => void>();
function setLive(patch: Partial<Live>) {
  live = { ...live, ...patch };
  for (const l of listeners) l();
}
const useLive = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => live,
    () => START,
  );
const earlierWords = (wait: Wait, t: ReturnType<typeof useI18n>["t"]) => t(wait === "away" ? "history.open" : wait === "missed" ? "history.missed" : wait === "arrived" ? "history.arrived" : "history.arriving");

function Follow() {
  const ask = useSyncExternalStore(onEarlierAsked, earlierAsked, () => null);
  const { ask: following, wait, beat, drawer } = useLive();
  const me = useRef<string | null>(null);
  useEffect(() => {
    void thisDeviceId().then((id) => (me.current = id));
    // A new ask starts it again, waiting.
    if (ask && ask.id !== live.ask) setLive({ ask: ask.id, id: ask.id, wait: "waiting", part: 0, beat: Date.now(), hidden: false });
  }, [ask]);
  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<HistoryEvent>).detail;
      if (!live.ask || live.wait === "arrived") return;
      const beat = Date.now();
      // Asked again on its own after this device was away a moment: the same wait, under the new request.
      if (event.kind === "request" && event.requester === me.current) setLive({ id: event.id, wait: live.wait === "arriving" ? "arriving" : "waiting", beat });
      if (event.kind === "batch" && event.to === me.current) setLive({ wait: "arriving", beat, part: Math.max(live.part, event.total ? (event.seq + 1) / event.total : 0) });
      if (event.kind === "closed" && event.id === live.id) {
        if (event.reason === "answered") setLive({ wait: "arriving", beat });
        else if (event.reason === "expired" && live.wait !== "arriving") setLive({ wait: "missed" });
      }
    };
    const onStored = (e: Event) => {
      if (live.ask && (e as CustomEvent<string>).detail === me.current) setLive({ wait: "arrived", part: 1, hidden: false });
    };
    window.addEventListener(HISTORY_EVENT, onEvent);
    window.addEventListener(EARLIER_STORED, onStored);
    return () => {
      window.removeEventListener(HISTORY_EVENT, onEvent);
      window.removeEventListener(EARLIER_STORED, onStored);
    };
  }, []);
  useEffect(() => {
    if (!following) return;
    if (wait === "arrived") {
      // "Here" stays a few seconds, then goes by itself; seen in the drawer, it goes with that.
      forgetEarlierAsk();
      if (drawer) return () => setLive({ hidden: true });
      const id = window.setTimeout(() => setLive({ hidden: true }), 4000);
      return () => window.clearTimeout(id);
    }
    if (wait !== "waiting" && wait !== "arriving") return;
    const id = window.setTimeout(() => setLive({ wait: wait === "waiting" ? "away" : "missed" }), wait === "waiting" ? 40_000 : 150_000);
    return () => window.clearTimeout(id);
  }, [following, wait, beat, drawer]);
  return null;
}

export function EarlierNotice() {
  const { t } = useI18n();
  const ask = useSyncExternalStore(onEarlierAsked, earlierAsked, () => null);
  const { ask: following, wait, hidden, drawer } = useLive();
  const [asking, setAsking] = useState(false);
  const shown = !!following && !hidden;
  const text = earlierWords(wait, t);
  const again = () => {
    setAsking(true);
    void askForEarlier(true)
      .catch(() => false)
      .then(() => setAsking(false));
  };
  const busy = wait === "waiting" || wait === "arriving";
  // It rises in from the tab bar and sinks back into it as it goes, put away or done; each new line fades in where the last
  // one stood, and the icon turns into the next (device, turning, tick).
  return (
    <AnimatePresence initial={false}>
      {shown && !drawer && (
        <motion.div
          key="earlier"
          role="status"
          data-earlier-notice={wait}
          initial={{ opacity: 0, transform: "translateY(18px) scale(0.96)" }}
          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
          exit={{ opacity: 0, transform: "translateY(12px) scale(0.97)", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
          transition={spring}
          className={"pointer-events-auto menu-surface flex min-h-[42px] w-max max-w-full items-center gap-2 rounded-full ps-3.5 text-[13.5px] leading-tight font-medium " + (busy || wait === "arrived" ? "pe-4" : "pe-1")}
        >
          <span className="grid size-[18px] shrink-0 place-items-center">
            {busy ? <Spinner size={16} /> : wait === "arrived" ? <CircleCheck size={18} strokeWidth={2} aria-hidden /> : wait === "away" ? <DeviceIcon device={ask?.from ?? ""} size={17} /> : <CircleAlert size={17} strokeWidth={1.9} aria-hidden />}
          </span>
          <span key={wait} dir="auto" className="min-w-0 py-1.5 [animation:earlier-text-in_240ms_var(--ease-out)_both]">
            {text}
          </span>
          {wait === "missed" && (
            <button type="button" disabled={asking} onClick={again} className="shrink-0 rounded-full px-1.5 py-2 font-bold disabled:opacity-50">
              {t("thread.askAgain")}
            </button>
          )}
          {!busy && wait !== "arrived" && (
            <IconButton
              label={t("common.close")}
              icon={X}
              size="sm"
              tone="ghost"
              iconSize={14}
              onClick={() => {
                forgetEarlierAsk();
                setLive({ hidden: true });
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

// The offer, in one drawer of two steps. The first asks how far back, and which chats. The second is smaller, and is their coming:
// its picture goes on while they do, with how much has come. Closed, the small note over the chat list carries on saying so.
export function EarlierOffer() {
  const { t } = useI18n();
  const { state } = useApp();
  const offer = useSyncExternalStore(onEarlierOffer, earlierOffer, () => null);
  const [ready, setReady] = useState(false);
  const [coming, setComing] = useState(false);
  const [pick, setPick] = useState<Range>("year");
  const [some, setSome] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => {
    if (!offer) return;
    const id = window.setTimeout(() => setReady(true), 700);
    return () => window.clearTimeout(id);
  }, [offer]);
  const showing = coming || (!!offer && ready);
  const bring = () => {
    setComing(true);
    setLive({ drawer: true, wait: "waiting", part: 0 });
    void askForEarlier(false, { since: sinceOf(pick), chats: some ? picked : [] })
      .catch(() => false)
      .then((asked) => {
        closeEarlierOffer();
        // No other device to ask after all: nothing is coming.
        if (!asked) close();
      });
  };
  const close = () => {
    setLive({ drawer: false });
    setComing(false);
    closeEarlierOffer();
  };
  // Locked chats keep their names to themselves here too; they come with "All".
  const at = (c: Chat) => state.messages[c.id]?.at(-1)?.createdAt ?? 0;
  const chats = coming ? [] : state.chats.filter((c) => !c.locked).sort((a, b) => at(b) - at(a));
  const nameOf = (c: Chat) => (c.kind === "direct" && c.memberIds.every((id) => id === state.me.id) ? state.me.name : c.name);
  return (
    <>
    <Follow />
    <Sheet open={showing} onClose={close} title={t(coming ? "history.enjoy" : "history.offerTitle")}>
      <SheetSteps step={coming ? "coming" : "ask"}>
        {coming ? (
          <Coming onDone={close} />
        ) : (
          <div className="flex flex-col px-5 pb-6" data-earlier-offer>
            <Choices2 label={t("history.range.title")} value={pick} options={RANGES.map((r) => [r, t(RANGE_KEY[r])] as const)} onPick={setPick} />
            <div className="h-4" />
            <Choices2 label={t("history.which")} value={some ? "some" : "all"} options={[["all", t("chats.filter.all")], ["some", t("history.choose")]] as const} onPick={(v) => setSome(v === "some")} />
            {some && (
              <ul className="glass mt-2.5 max-h-[248px] overflow-y-auto overscroll-contain rounded-[22px]" aria-label={t("history.choose")}>
                {chats.map((c) => {
                  const on = picked.includes(c.id);
                  const name = nameOf(c);
                  return (
                    <li key={c.id}>
                      <button type="button" role="checkbox" aria-checked={on} onClick={() => setPicked((l) => (on ? l.filter((x) => x !== c.id) : [...l, c.id]))} className="flex h-14 w-full items-center gap-3 px-3.5 text-start">
                        <Avatar name={name} hue={c.hue} photo={c.photo} size={36} />
                        <span className="min-w-0 flex-1 truncate text-[15.5px]" dir="auto">{name}</span>
                        <PickMark on={on} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-5 grid gap-2">
              <Button onClick={bring} disabled={some && picked.length === 0}>{t("history.offerYes")}</Button>
              <Button variant="glass" onClick={close}>{t("history.notNow")}</Button>
            </div>
          </div>
        )}
      </SheetSteps>
    </Sheet>
    </>
  );
}
// Two across: each with its mark, the picked one's words a little heavier.
function Choices2<V extends string>({ label, value, options, onPick }: { label: string; value: V; options: readonly (readonly [V, string])[]; onPick: (v: V) => void }) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="px-1 pb-2 text-[13px] font-semibold text-muted-foreground">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([v, words]) => (
          <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onPick(v)} className={"glass flex h-[52px] items-center gap-1 rounded-[18px] ps-3 pe-2 text-start text-[13.5px] tracking-[-0.015em] leading-tight transition-[scale] duration-150 active:scale-[0.97] " + (v === value ? "font-semibold" : "font-medium")}>
            <span className="min-w-0 flex-1">{words}</span>
            <PickMark on={v === value} size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

// Only ever one of two things: they are being brought over behind the chats, or they are here and the bar is full. What stands in
// the way (the other device is off, or stopped) is the small note's to say, once this is closed.
function Coming({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const { wait, part } = useLive();
  const here = wait === "arrived";
  return (
    <div className="flex flex-col items-center px-5 pb-6 text-center" data-earlier-coming={wait}>
      <span className="size-[196px]">
        <StepScene name="enjoy" loop />
      </span>
      <p role="status" className="mt-3 text-[13.5px] tracking-[-0.01em] text-muted-foreground">{t(here ? "history.arrived" : "history.syncing")}</p>
      <div className="mt-4">
        <StepBar fraction={here ? 1 : part > 0 ? Math.min(0.96, Math.max(0.08, part)) : null} />
      </div>
      <Button className="mt-5 w-full" onClick={onDone}>
        {t("common.done")}
      </Button>
    </div>
  );
}

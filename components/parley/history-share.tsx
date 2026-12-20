"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, X } from "lucide-react";
import type { HistoryEvent } from "@/lib/protocol";
import type { Failure } from "@/lib/i18n/errors";
import type { State } from "@/lib/types";
import { EARLIER_STORED, askForEarlier, closeEarlierOffer, earlierAsked, earlierOffer, forgetEarlierAsk, onEarlierAsked, onEarlierOffer, shareEarlier } from "@/lib/e2e/history";
import { thisDeviceId } from "@/lib/e2e/client";
import { spaced } from "@/lib/account-space";
import { useI18n } from "./i18n";
import { DeviceIcon, deviceName } from "./device-name";
import { Button, IconButton, Loading, Sheet, Spinner, spring } from "./ui";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";

// The provider passes the stream's history events here (HistoryEvent in lib/protocol.ts): a request, the end of one, or a
// batch on its way to a device.
export const HISTORY_EVENT = "parley:history";
export { EARLIER_STORED };

// Requests dismissed on this browser, so a request that was turned down doesn't come back when the stream reconnects.
const DISMISSED = "parley.historyDismissed";

function dismissed(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(spaced(DISMISSED)) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function remember(id: string) {
  try {
    localStorage.setItem(spaced(DISMISSED), JSON.stringify([...dismissed().filter((x) => x !== id), id].slice(-100)));
  } catch {
    // Private windows keep nothing: the request can come back after a reload, and can be dismissed again.
  }
}

// A request this device is showing: waiting for an answer, being shared now, or refused.
interface Ask {
  id: string;
  device: string;
  at: number;
  requester: string;
  phase: "ask" | "sharing" | "failed";
  error?: Failure;
}

// Asks, on a device with keys, whether to share the earlier messages with a new device of the account. Nothing is shared
// until someone taps Share here.
export function HistoryShare({ state }: { state: State }) {
  const { t, format, errorText } = useI18n();
  const [asks, setAsks] = useState<Ask[]>([]);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });
  // Requests that ended while this device was still checking them.
  const ended = useRef(new Set<string>());

  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<HistoryEvent>).detail;
      if (event.kind === "closed") {
        ended.current.add(event.id);
        // A question not yet answered here goes. One being shared stays until the share finishes.
        setAsks((list) => list.filter((a) => !(a.id === event.id && a.phase === "ask")));
        return;
      }
      if (event.kind !== "request" || ended.current.has(event.id) || dismissed().includes(event.id)) return;
      const { id, device, at, requester } = event;
      // A device never answers its own request, and a tab without keys of its own can't share anything.
      void thisDeviceId().then((me) => {
        if (!me || me === requester || ended.current.has(id)) return;
        // Another device of this account signed in: its earlier chats go to it by themselves, sealed for that device alone.
        // Nothing is asked here; only a share that fails shows, with why.
        setAsks((list) => (list.some((a) => a.id === id) ? list : [...list, { id, device, at, requester, phase: "sharing" }]));
        void shareEarlier(stateRef.current, id, requester).then((res) => {
          remember(id);
          // Another of this person's devices got there first, or the request closed meanwhile: nothing went wrong for them,
          // so nothing is shown.
          const quiet = !res || res.error === "e2e.historyGone" || res.error === "e2e.historyTaken";
          setAsks((list) => (quiet ? list.filter((a) => a.id !== id) : list.map((a) => (a.id === id ? { ...a, phase: "failed", error: res } : a))));
        });
      });
    };
    window.addEventListener(HISTORY_EVENT, onEvent);
    return () => window.removeEventListener(HISTORY_EVENT, onEvent);
  }, []);

  // Only a share that failed is shown; the others go quietly.
  const current = asks.find((a) => a.phase === "failed");

  const share = (ask: Ask) => {
    setAsks((list) => list.map((a) => (a.id === ask.id ? { ...a, phase: "sharing" } : a)));
    void shareEarlier(stateRef.current, ask.id, ask.requester).then((res) => {
      setAsks((list) => (res ? list.map((a) => (a.id === ask.id ? { ...a, phase: "failed", error: res } : a)) : list.filter((a) => a.id !== ask.id)));
    });
  };

  // Not now, or closing the sheet, remembers the request. A share in progress can't be closed.
  const close = () => {
    if (!current || current.phase === "sharing") return;
    if (current.phase === "ask") remember(current.id);
    setAsks((list) => list.filter((a) => a.id !== current.id));
  };

  return (
    <Sheet open={!!current} onClose={close} title={t("history.title")}>
      {current && (
        <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="metal grid size-16 place-items-center rounded-[22px]">
              <DeviceIcon device={current.device} size={30} />
            </span>
            <div>
              <p className="text-[17px] font-semibold" dir="auto">
                {current.device ? deviceName(current.device, t) : t("history.newDevice")}
              </p>
              <p className="mt-1 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                {t("history.asked", { time: format.clock(current.at) })}
              </p>
            </div>
          </div>
          {current.phase === "ask" && <p className="text-[13.5px] leading-relaxed text-muted-foreground">{t("history.onlyKnown")}</p>}
          {current.phase === "sharing" && <Loading label={t("history.sharing")} className="py-4" />}
          {current.phase === "failed" && current.error && (
            <p role="alert" className="text-center text-[14px] leading-relaxed text-muted-foreground">
              {errorText(current.error)}
            </p>
          )}
          {current.phase === "ask" && (
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="glass" onClick={close}>
                {t("history.notNow")}
              </Button>
              <Button onClick={() => share(current)}>{t("history.share")}</Button>
            </div>
          )}
          {current.phase === "failed" && (
            <Button variant="glass" onClick={close}>
              {t("common.close")}
            </Button>
          )}
        </div>
      )}
    </Sheet>
  );
}

// On the new device, while its earlier messages are asked for: a note over the foot of the chat list saying what to do on
// the other device (open Parley there and tap Share), then that they're coming, then that they're here. A request nobody
// answered in time can be made again from it. It never covers the list: the list stays usable the whole time, and the note
// can be put away.
type Wait = "waiting" | "arriving" | "arrived" | "missed";

export function EarlierNotice() {
  const { t } = useI18n();
  const ask = useSyncExternalStore(onEarlierAsked, earlierAsked, () => null);
  // The note for the latest ask: a new ask starts it again, waiting. `id` follows the request when it is made again.
  type Note = { ask: string; id: string; wait: Wait; hidden: boolean };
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
      return f(n?.ask === a.id ? n : { ask: a.id, id: a.id, wait: "waiting", hidden: false });
    });
  }, []);
  const cur: Note | null = ask ? (note?.ask === ask.id ? note : { ask: ask.id, id: ask.id, wait: "waiting", hidden: false }) : null;
  const me = useRef<string | null>(null);
  useEffect(() => {
    void thisDeviceId().then((id) => (me.current = id));
  }, [ask]);

  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<HistoryEvent>).detail;
      update((n) => {
        // Asked again on its own after this device was away a moment: the same wait, under the new request.
        if (event.kind === "request" && event.requester === me.current && n.wait !== "arrived") return { ...n, id: event.id, wait: n.wait === "missed" ? "waiting" : n.wait };
        if (event.kind === "batch" && event.to === me.current && n.wait !== "arrived") return { ...n, wait: "arriving" };
        if (event.kind === "closed" && event.id === n.id) {
          if (event.reason === "answered") return { ...n, wait: "arriving" };
          if (event.reason === "expired" && n.wait === "waiting") return { ...n, wait: "missed" };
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

  const shown = !!cur && !!ask && !cur.hidden;
  // The other device sends them by itself, so there is nothing to do there: waiting reads as on their way.
  const text =
    wait === "waiting"
      ? t("history.arriving")
      : wait === "arriving"
        ? t("history.arriving")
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
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06]">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={wait === "arriving" ? "turn" : wait === "arrived" ? "tick" : "device"}
                initial={{ opacity: 0, transform: "scale(0.6)" }}
                animate={{ opacity: 1, transform: "scale(1)" }}
                exit={{ opacity: 0, transform: "scale(0.6)" }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="grid place-items-center"
              >
                {wait === "arriving" ? <Spinner size={17} /> : wait === "arrived" ? <Check size={18} strokeWidth={2.2} aria-hidden /> : <DeviceIcon device={ask?.from ?? ""} size={18} />}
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
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{from ? t("history.offerFrom", { device: deviceName(from, t) }) : t("history.offerAny")}</p>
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

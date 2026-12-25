"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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
import { Avatar, Button, IconButton, PickMark, Sheet, Spinner, Unfold, spring } from "./ui";
import { SearchField } from "./pickers";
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
  const offer = useSyncExternalStore(onEarlierOffer, earlierOffer, () => null);
  const [ready, setReady] = useState(false);
  const [coming, setComing] = useState(false);
  const [pick, setPick] = useState<Range>("year");
  const [some, setSome] = useState(false);
  const [choosing, setChoosing] = useState(false);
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
            <Choices2 label={t("history.which")} value={some ? "some" : "all"} options={[["all", t("chats.filter.all")], ["some", some && picked.length ? t("settings.business.labels.chats", { count: picked.length }) : t("history.choose")]] as const} onPick={(v) => (v === "some" ? setChoosing(true) : setSome(false))} />
            <div className="mt-5 grid gap-2">
              <Button onClick={bring} disabled={some && picked.length === 0}>{t("history.offerYes")}</Button>
              <Button variant="glass" onClick={close}>{t("history.notNow")}</Button>
            </div>
          </div>
        )}
      </SheetSteps>
    </Sheet>
    {/* The chats have a drawer of their own, over the offer, which comes back as this one closes. */}
    <Sheet open={showing && !coming && choosing} onClose={() => setChoosing(false)} title={t("history.choose")} className="h-[88dvh] md:h-[min(720px,82vh)]" bodyClassName="flex flex-col">
      <ChatPicker
        chosen={some ? picked : []}
        onDone={(ids) => {
          setPicked(ids);
          setSome(ids.length > 0);
          setChoosing(false);
        }}
      />
    </Sheet>
    </>
  );
}

// Which chats to bring, made for a long list: a search, All or Groups, the ones chosen along the top (a tap takes one off again),
// Select all for what is shown, and only the rows in view drawn. Locked chats aren't named here; they come with "All".
const ROW = 62;
function ChatPicker({ chosen, onDone }: { chosen: string[]; onDone: (ids: string[]) => void }) {
  const { t } = useI18n();
  const { state } = useApp();
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(chosen));
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "personal" | "groups">("all");
  const [view, setView] = useState({ top: 0, height: 900 });
  const list = useRef<HTMLDivElement>(null);
  const me = state.me;
  const rows = useMemo(() => {
    const at = (c: Chat) => state.messages[c.id]?.at(-1)?.createdAt ?? 0;
    // A group's name is sealed, and may not be open on this new device yet ("Group"): it is told apart by who is in it.
    const nameOf = (c: Chat) => {
      if (c.kind === "direct") return c.memberIds.every((id) => id === me.id) ? me.name : c.name;
      const who = c.name === "Group" ? c.memberIds.filter((id) => id !== me.id).slice(0, 4).map((id) => state.users[id]?.name.split(" ")[0]).filter(Boolean).join(", ") : "";
      return who || c.name;
    };
    return state.chats
      .filter((c) => !c.locked)
      .map((c) => ({ c, at: at(c), name: nameOf(c) }))
      .sort((a, b) => b.at - a.at);
  }, [state.chats, state.messages, state.users, me.id, me.name]);
  const needle = q.trim().toLocaleLowerCase();
  const shown = rows.filter(({ c, name }) => (kind === "all" || (kind === "groups") === (c.kind !== "direct")) && (!needle || name.toLocaleLowerCase().includes(needle)));
  const every = shown.length > 0 && shown.every(({ c }) => picked.has(c.id));
  const change = (ids: string[], on: boolean) =>
    setPicked((before) => {
      const next = new Set(before);
      for (const id of ids) if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  // A new search or filter starts from the top of what it finds.
  const from = (set: () => void) => {
    set();
    list.current?.scrollTo({ top: 0 });
  };
  const first = Math.max(0, Math.floor(view.top / ROW) - 6);
  const last = Math.min(shown.length, Math.ceil((view.top + view.height) / ROW) + 6);
  const top = rows.filter(({ c }) => picked.has(c.id));
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col" data-chat-picker>
        <div className="px-5">
          <SearchField value={q} onChange={(v) => from(() => setQ(v))} placeholder={t("common.search")} />
          <div className="mt-3 flex items-center gap-2" role="radiogroup" aria-label={t("chats.filter.label")}>
            {(["all", "personal", "groups"] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => from(() => setKind(k))} className={"h-9 rounded-full px-4 text-[14px] font-medium transition-[scale] duration-150 active:scale-[0.96] " + (kind === k ? "metal" : "bg-foreground/[0.07]")}>
                {t(k === "all" ? "chats.filter.all" : k === "groups" ? "chats.filter.groups" : "chats.filter.personal")}
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence initial={false}>
          {top.length > 0 && (
            <Unfold as="ul" key="chosen" className="no-scrollbar flex shrink-0 gap-3 overflow-x-auto px-5 pt-3.5">
              {top.slice(0, 40).map(({ c, name }) => (
                <li key={c.id} className="w-[52px] shrink-0">
                  <button type="button" onClick={() => change([c.id], false)} aria-label={t("groups.broadcast.remove", { name })} className="flex w-full flex-col items-center gap-1 transition-[scale] duration-150 active:scale-[0.94]">
                    <span className="relative">
                      <Avatar name={name} hue={c.hue} photo={c.photo} size={44} />
                      <span className="absolute -end-0.5 -bottom-0.5 grid size-[18px] place-items-center rounded-full bg-foreground text-background ring-2 ring-background">
                        <X size={10} strokeWidth={3} />
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[11.5px] font-medium" dir="auto">{name.split(" ")[0]}</span>
                  </button>
                </li>
              ))}
            </Unfold>
          )}
        </AnimatePresence>
        {shown.length > 0 && (
          <button type="button" role="checkbox" aria-checked={every} onClick={() => change(shown.map(({ c }) => c.id), !every)} className="mx-5 mt-2 flex h-12 shrink-0 items-center justify-between border-b border-foreground/[0.08] text-[15px] font-semibold">
            {t("settings.manage.selectAll")}
            <PickMark on={every} />
          </button>
        )}
        <div
          ref={(el) => {
            list.current = el;
            if (el && el.clientHeight && el.clientHeight !== view.height) setView({ top: el.scrollTop, height: el.clientHeight });
          }}
          onScroll={(e) => setView({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight })}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <ul className="relative" style={{ height: shown.length * ROW }}>
            {shown.slice(first, last).map(({ c, name }, i) => {
              const on = picked.has(c.id);
              return (
                <li key={c.id} aria-setsize={shown.length} aria-posinset={first + i + 1} className="absolute inset-x-0" style={{ top: (first + i) * ROW, height: ROW }}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => change([c.id], !on)} className="flex size-full items-center gap-3.5 px-5 text-start transition-colors duration-150 active:bg-foreground/[0.05]">
                    <Avatar name={name} hue={c.hue} photo={c.photo} size={44} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-medium" dir="auto">{name}</span>
                    <PickMark on={on} />
                  </button>
                </li>
              );
            })}
          </ul>
          {shown.length === 0 && <p className="px-8 py-10 text-center text-[14px] text-muted-foreground">{t("calls.pick.noMatch")}</p>}
        </div>
      </div>
      <div className="border-t border-foreground/[0.08] px-5 pt-3 pb-5">
        <Button className="w-full" disabled={picked.size === 0} onClick={() => onDone(top.map(({ c }) => c.id))}>
          {picked.size ? `${t("common.done")} · ${t("settings.business.labels.chats", { count: picked.size })}` : t("common.done")}
        </Button>
      </div>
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
      {!here && <p className="mt-0.5 text-[13.5px] tracking-[-0.01em] text-muted-foreground">{t("history.canClose")}</p>}
      <div className="mt-4">
        <StepBar fraction={here ? 1 : part > 0 ? Math.min(0.96, Math.max(0.08, part)) : null} />
      </div>
      <Button className="mt-5 w-full" onClick={onDone}>
        {t(here ? "common.done" : "common.close")}
      </Button>
    </div>
  );
}

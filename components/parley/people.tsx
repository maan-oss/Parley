"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, type Transition } from "motion/react";
import * as motion from "motion/react-m";
import { Clock, Ellipsis, Heart, Hand, Languages, MapPin, Settings2, UserRoundPlus, Users } from "lucide-react";
import { answerAsk, askToTalk, meetPeople, meetRequests, notNowPerson, takeBackAsk, type Result } from "@/app/actions";
import { MEET_REQUESTS_KEY, askTab, meetKey, peekTab } from "./tab-data";
import { HIDE_DAYS, NOTE_MAX, nativeName, type Interest, type PersonCard, type Reason } from "@/lib/meet";
import type { Lang, Translate } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { ScrollPage } from "./shell";
import { CONNECTIONS_EVENT, useApp, useRequests } from "./provider";
import { ActionMenu, Avatar, Button, EASE, Empty, IconButton, PageTitle, Segmented, Sheet, SheetActions, spring, useIsSplit, useNow, useReduceMotion, Skeleton } from "./ui";
import { SWAP_FADE_MS, swapIn, swapShift } from "./sliding-pill";
import { PaneRest } from "./pane-rest";
import { Chip, ChipRow, INTEREST_GROUPS, INTEREST_ORDER, SideScroll, interestEmoji, interestLabel, joinNames } from "./meet-editors";
import { useFormat, useI18n } from "./i18n";
import { answered } from "@/lib/i18n/errors";
import { FamilyOff, firstName as firstNameOf, useSupervision } from "./family-parts";
import { MeetSetupSheet } from "./meet-setup";

// Meet people: who might be good to talk with, and the requests between people. Every suggestion says why it is
// here (the server works the reasons out, so the screen only words them), and nothing is shown that a person has
// not chosen to be found by. Saying hi sends a short note; the other person can accept or decline, and a decline
// goes no further than the two of them.

type Filter = "all" | "nearby" | "languages" | "interests";
type Tab = "for-you" | "requests";

// A card that is not wanted leaves in a quarter of a second.
const LEAVE: Transition = { duration: 0.25, ease: EASE };

const SCOPE: Record<Filter, "all" | "nearby" | "languages" | "interests"> = {
  all: "all",
  nearby: "nearby",
  languages: "languages",
  interests: "interests",
};

// Meet people is off for a supervised teen unless their parent turned it on (lib/family.ts): the server finds nobody for them
// and nobody finds them, and the tab says who turned it off rather than looking empty.
// On a computer the cards sit in rows across the window, each as wide as a phone's.
const GRID = "split:grid split:grid-cols-[repeat(auto-fill,minmax(340px,1fr))] split:items-start split:gap-4";

export function PeopleScreen() {
  const sup = useSupervision();
  const { t } = useI18n();
  if (sup && !sup.rules.meet) {
    return (
      <>
        <PageTitle title={t("meet.people.title")} />
        <ScrollPage>
          <FamilyOff icon={Users} title={t("settings.family.meetOff.title")} text={t("settings.family.meetOff.text", { name: firstNameOf(sup.parent.name) })} />
        </ScrollPage>
      </>
    );
  }
  return <PeopleView />;
}

function PeopleView() {
  const split = useIsSplit();
  const { state, toast, refresh, refreshRequests } = useApp();
  const requests = useRequests();
  const { t, errorText, lang, dir } = useI18n();
  const f = useFormat();
  const router = useRouter();
  const now = useNow(30_000);
  const [tab, setTab] = useState<Tab>("for-you");
  const [filter, setFilter] = useState<Filter>("all");
  const [interest, setInterest] = useState<Interest | null>(null);
  const [reload, setReload] = useState(0);
  // `filterKey` is the filter the cards were asked for, so a new filter's cards fade in over the last ones.
  // Drawn at once from what the app fetched ahead (tab-data.ts), then read again.
  const [suggested, setSuggested] = useState<{ key: string; filterKey: string; cards: PersonCard[] } | { key: string; filterKey: string; failed: true } | null>(() => {
    const cards = peekTab<PersonCard[]>(meetKey("all"));
    return cards ? { key: "", filterKey: "all|", cards } : null;
  });
  const [lists, setLists] = useState<{ key: number; incoming: PersonCard[]; outgoing: PersonCard[] } | { key: number; failed: true } | null>(() => {
    const r = peekTab<{ incoming: PersonCard[]; outgoing: PersonCard[] }>(MEET_REQUESTS_KEY);
    return r ? { key: 0, ...r } : null;
  });
  const [sayHi, setSayHi] = useState<PersonCard | null>(null);
  // Meet people set up right here, in a sheet over the tab (meet-setup.tsx), rather than in Settings.
  const [setupOpen, setSetupOpen] = useState(false);
  const [pageMenu, setPageMenu] = useState<{ x: number; y: number } | null>(null);
  const [blocking, setBlocking] = useState<PersonCard | null>(null);
  const sayHiCard = useHeldCard(sayHi);
  const blockingCard = useHeldCard(blocking);

  const meet = state.meet;
  const hasProfile = !!meet.area || meet.languages.length > 0 || meet.interests.length > 0;
  const pickingInterest = filter === "interests" && !interest;
  const key = `${filter}|${interest ?? ""}|${reload}|${JSON.stringify(meet)}`;
  const filterKey = `${filter}|${interest ?? ""}`;

  // Someone asked, answered or took back a request: the lists are read again.
  useEffect(() => {
    const again = () => setReload((n) => n + 1);
    window.addEventListener(CONNECTIONS_EVENT, again);
    return () => window.removeEventListener(CONNECTIONS_EVENT, again);
  }, []);

  // `key` already stands for filter, interest, reload and the profile; the cards are asked for with the values it names.
  const askSuggested = useEffectEvent(() => {
    let live = true;
    const which = filter === "interests" ? (interest ?? undefined) : undefined;
    askTab(meetKey(SCOPE[filter], which), () => meetPeople(SCOPE[filter], which)).then(
      (cards) => {
        if (live) setSuggested({ key, filterKey, cards });
      },
      () => {
        if (live) setSuggested({ key, filterKey, failed: true });
      },
    );
    return () => {
      live = false;
    };
  });
  // Asked whichever tab shows, so For you is ready to come back to at once (it no longer asks again on every switch).
  useEffect(() => {
    if (pickingInterest) return;
    return askSuggested();
  }, [pickingInterest, key]);

  useEffect(() => {
    let live = true;
    askTab(MEET_REQUESTS_KEY, () => meetRequests()).then(
      (r) => {
        if (live) setLists({ key: reload, ...r });
      },
      () => {
        if (live) setLists({ key: reload, failed: true });
      },
    );
    return () => {
      live = false;
    };
  }, [reload]);

  // The last cards that came back stay on screen while the next filter's are fetched, so the list isn't blanked between
  // two filters; the new cards then fade in over them.
  const cards = suggested && "cards" in suggested ? suggested.cards : null;
  const suggestFailed = !!suggested && suggested.key === key && "failed" in suggested;
  // While nothing is loaded yet the key says so, so the first cards fade in over the spinner as a filter's do.
  const listKey = pickingInterest ? filterKey : suggested && cards ? suggested.filterKey : `${filterKey}|waiting`;
  const listed = lists && lists.key === reload && !("failed" in lists) ? lists : null;
  const listFailed = !!lists && lists.key === reload && "failed" in lists;

  const bump = () => setReload((n) => n + 1);
  const drop = (id: string) => setSuggested((s) => (s && "cards" in s ? { ...s, cards: s.cards.filter((c) => c.id !== id) } : s));
  const first = (name: string) => name.split(" ")[0] || name;
  // Off to the end of the line: right in a left-to-right page, left in a right-to-left one.
  const leaveX = dir === "rtl" ? "-110%" : "110%";

  const notNow = async (card: PersonCard) => {
    drop(card.id);
    const res = await notNowPerson(card.id);
    if (!res.ok) {
      toast(errorText(res));
      bump();
      return;
    }
    toast(t("meet.hidden", { name: first(card.name), days: HIDE_DAYS }));
  };

  const sent = (card: PersonCard) => {
    setSayHi(null);
    toast(t("meet.sayHi.sent", { name: card.name }));
    bump();
    refreshRequests();
  };

  const takeBack = async (card: PersonCard) => {
    if (!card.requestId) return;
    const res = await takeBackAsk(card.requestId);
    if (!res.ok) {
      toast(errorText(res));
      return;
    }
    toast(t("meet.requests.takenBack"));
    bump();
    refreshRequests();
  };

  const answer = async (card: PersonCard, action: "accept" | "decline") => {
    if (!card.requestId) return;
    const res = await answerAsk(card.requestId, action);
    if (!res.ok) {
      toast(errorText(res));
      bump();
      return;
    }
    refreshRequests();
    if (action === "decline") {
      toast(t("meet.requests.declined"));
      bump();
      return;
    }
    if (res.chatId) {
      toast(t("meet.requests.accepted", { name: card.name }));
      await refresh();
      router.push(`/chats/${res.chatId}`);
    }
  };

  const block = (card: PersonCard, res: Result) => {
    setBlocking(null);
    if (!res.ok) {
      toast(errorText(res));
      return;
    }
    toast(t("meet.requests.blocked", { name: card.name }));
    bump();
    refreshRequests();
  };

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: t("meet.people.all") },
    { value: "nearby", label: t("meet.people.nearby") },
    { value: "languages", label: t("meet.people.languages") },
    { value: "interests", label: t("meet.people.interests") },
  ];
  const tabs: { value: Tab; label: string }[] = [
    { value: "for-you", label: t("meet.people.forYou") },
    { value: "requests", label: requests > 0 ? `${t("meet.people.requests")} · ${f.number(requests)}` : t("meet.people.requests") },
  ];

  // What the page shows, in parts, so a phone stacks them in one column and a computer splits them as every tab does: the
  // tabs, the filters and anything that isn't a card (the set-up picture, a loading line, an empty or failed list) down the
  // side, and the cards beside them; with no cards that side rests (pane-rest.tsx).
  const forYouStatus: ReactNode = !hasProfile ? (
    <Empty
      tight
      icon={UserRoundPlus}
      art="people"
      title={t("meet.people.setupTitle")}
      text={t("meet.people.intro")}
      action={<Button onClick={() => setSetupOpen(true)}>{t("meet.people.setupButton")}</Button>}
    />
  ) : pickingInterest ? (
    <Empty tight icon={Heart} art="people" title={t("meet.people.interestPick")} />
  ) : suggestFailed ? (
    <Empty tight icon={Users} art="offline" title={t("meet.people.loadFailed")} action={<Button variant="glass" onClick={bump}>{t("meet.people.retry")}</Button>} />
  ) : cards === null ? (
    <Skeleton kind="cards" label={t("meet.people.loading")} className="py-2" />
  ) : cards.length === 0 ? (
    <Empty tight icon={UserRoundPlus} art="people" title={t("meet.people.emptyTitle")} action={<Button variant="glass" onClick={() => setSetupOpen(true)}>{t("meet.people.emptyButton")}</Button>} />
  ) : null;
  const forYouCards: ReactNode =
    hasProfile && !pickingInterest && !suggestFailed && cards && cards.length > 0 ? (
      <ul className={cn("flex flex-col gap-3", GRID)}>
        <AnimatePresence initial={false} mode="popLayout">
          {cards.map((card) => (
            // A card that is not wanted slides off to the side; the ones under it move up to close the gap.
            <motion.li key={card.id} layout="position" transition={spring} exit={{ x: leaveX, opacity: 0, transition: LEAVE }}>
              <PersonView card={card} now={now} lang={lang} t={t} f={f}>
                <div className="mt-4 flex gap-2">
                  <Button variant="metal" size="sm" className="flex-1" onClick={() => setSayHi(card)}>
                    <Hand size={16} strokeWidth={1.9} aria-hidden />
                    {t("meet.card.sayHi")}
                  </Button>
                  <Button variant="glass" size="sm" onClick={() => void notNow(card)}>
                    {t("meet.card.notNow")}
                  </Button>
                </div>
              </PersonView>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    ) : null;

  const requestsStatus: ReactNode = listFailed ? (
    <Empty tight icon={Users} art="offline" title={t("meet.people.loadFailed")} action={<Button variant="glass" onClick={bump}>{t("meet.people.retry")}</Button>} />
  ) : !listed ? (
    <Skeleton kind="rows" count={4} label={t("meet.people.loading")} className="py-2" />
  ) : listed.incoming.length === 0 && listed.outgoing.length === 0 ? (
    <Empty tight icon={Clock} art="requests" title={t("meet.requests.emptyTitle")} text={t("meet.requests.emptyText")} />
  ) : null;
  const requestsCards: ReactNode =
    listed && (listed.incoming.length > 0 || listed.outgoing.length > 0) ? (
      <div className="space-y-7">
        {listed.incoming.length > 0 && (
          <section aria-labelledby="meet-incoming">
            <h2 id="meet-incoming" className="px-1 pb-2.5 text-[13px] font-semibold text-muted-foreground">
              {t("meet.requests.incoming")}
            </h2>
            <ul className={cn("flex flex-col gap-3", GRID)}>
              {listed.incoming.map((card) => (
                <li key={card.requestId ?? card.id}>
                  <PersonView card={card} now={now} lang={lang} t={t} f={f}>
                    {card.note && <Note text={card.note} />}
                    <div className="mt-4 flex items-center gap-2">
                      <Button variant="metal" size="sm" className="flex-1" onClick={() => void answer(card, "accept")}>
                        {t("meet.requests.accept")}
                      </Button>
                      <Button variant="glass" size="sm" className="flex-1" onClick={() => void answer(card, "decline")}>
                        {t("meet.requests.decline")}
                      </Button>
                    </div>
                    <div className="mt-1 flex justify-end">
                      <Button variant="danger" size="sm" onClick={() => setBlocking(card)}>
                        {t("meet.requests.block")}
                      </Button>
                    </div>
                  </PersonView>
                </li>
              ))}
            </ul>
          </section>
        )}

        {listed.outgoing.length > 0 && (
          <section aria-labelledby="meet-outgoing">
            <h2 id="meet-outgoing" className="px-1 pb-2.5 text-[13px] font-semibold text-muted-foreground">
              {t("meet.requests.outgoing")}
            </h2>
            <ul className={cn("flex flex-col gap-3", GRID)}>
              {listed.outgoing.map((card) => {
                const waiting = card.relation === "requested";
                return (
                  <li key={card.requestId ?? card.id}>
                    <PersonView card={card} now={now} lang={lang} t={t} f={f}>
                      {card.note && <Note text={card.note} />}
                      {waiting ? (
                        <div className="mt-4 flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
                            <Clock size={14} strokeWidth={1.9} aria-hidden />
                            {t("meet.requests.waiting")}
                          </span>
                          <Button variant="glass" size="sm" onClick={() => void takeBack(card)}>
                            {t("meet.card.takeBack")}
                          </Button>
                        </div>
                      ) : (
                        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">{t("meet.requests.notAccepted", { days: HIDE_DAYS })}</p>
                      )}
                    </PersonView>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    ) : null;

  const forYouKeyNow = !hasProfile ? "setup" : pickingInterest ? "people-empty" : suggestFailed ? "failed" : cards === null ? "loading" : cards.length === 0 ? "people-empty" : `cards|${listKey}`;
  const forYou = tab === "for-you";
  // A new filter whose answer hasn't come yet, with no cards on screen to keep meanwhile (the interest picker, or a filter
  // that found nobody): what was on screen stays for a moment rather than the last answer's empty picture flashing up before
  // the new cards. If the answer takes longer than that, the loading cards show.
  const answered = !!suggested && suggested.filterKey === filterKey;
  const awaiting = forYou && hasProfile && !pickingInterest && !answered && !suggestFailed && (!cards || cards.length === 0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!awaiting) return;
    const timer = window.setTimeout(() => setSlow(true), 450);
    return () => window.clearTimeout(timer);
  }, [awaiting, filterKey]);
  // What was last on screen, noted again whenever what it shows changes (the interest picker and an empty list share a key).
  const [held, setHeld] = useState<{ key: string; sig: string; status: ReactNode } | null>(null);
  const holding = awaiting && !slow && held !== null;
  const sig = `${forYouKeyNow}|${pickingInterest ? "pick" : ""}`;
  if (!holding && forYou && held?.sig !== sig) setHeld({ key: forYouKeyNow, sig, status: forYouStatus });
  const forYouShown = holding ? held.status : forYouStatus;
  const status = forYou ? forYouShown : requestsStatus;
  const cardsNode = forYou ? forYouCards : requestsCards;
  // A change of filter or tab fades what's shown over what was there. The status keeps one place in the page: its box holds
  // the height of a screen's empty picture, so moving between filters never moves the picture up and down, and on a phone it
  // stops clear of the tab bar.
  // Before Meet people is set up the set-up picture is all there is, whatever the list asked for does: one key, so it isn't
  // faded out and in again when that answer comes back.
  // An empty answer for one filter and the next (or the interest to pick) is the same picture with other words: one key,
  // so the words turn into the next ones in place (Empty) rather than the whole screen fading out and back.
  const forYouKey = holding ? held.key : forYouKeyNow;
  const shownKey = forYou ? forYouKey : `requests|${listed ? "in" : listFailed ? "failed" : "waiting"}`;

  // Where the page is along its choices (the tab, then the filter, then the interest), so a change of what it shows comes
  // in from the side of what was picked: measured each time the screen shown changes, from where it was the last time.
  const forYouAt = 1 + filters.findIndex((x) => x.value === filter) * 100 + (filter === "interests" && interest ? INTEREST_ORDER.indexOf(interest) + 1 : 0);
  const at = forYou ? forYouAt : 10_000;
  // How much stands over the list: no filters (Requests, or before setup), the filters, or the filters with the interests'
  // row. When that changes, the list moves up or down with it as it folds, so the next screen only fades in where it lands:
  // a slide from the side as well made it come in on a slant (from the top corner, then down) and judder.
  const over = forYou && hasProfile ? (filter === "interests" ? 2 : 1) : 0;
  // On a phone the two tabs are two panes, both kept (below): what changes in place is For you's own screen, as its filters
  // change. On a computer the side and the cards follow the tab and the filter together.
  const swapKey = split ? shownKey : forYouKey;
  const swapAt = split ? at : forYouAt;
  const swapOver = split ? over : hasProfile ? (filter === "interests" ? 2 : 1) : 0;
  const [swap, setSwap] = useState({ key: swapKey, at: swapAt, over: swapOver, dx: 0 });
  if (swap.key !== swapKey) setSwap({ key: swapKey, at: swapAt, over: swapOver, dx: swap.over === swapOver ? swapShift(swap.at, swapAt, dir === "rtl") : 0 });
  else if (swap.over !== swapOver) setSwap({ ...swap, over: swapOver });
  const still = useReduceMotion();

  // A tab picked on a phone: its pane comes in a short way from the side it sits on, as it fades up (compositor only).
  const forYouPane = useRef<HTMLDivElement>(null);
  const requestsPane = useRef<HTMLDivElement>(null);
  const tabWas = useRef(tab);
  useLayoutEffect(() => {
    if (tabWas.current === tab) return;
    tabWas.current = tab;
    const pane = (tab === "for-you" ? forYouPane : requestsPane).current;
    if (!pane || still) return;
    const dx = (tab === "for-you" ? -1 : 1) * (dir === "rtl" ? -1 : 1) * 18;
    pane.animate([{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
  }, [tab, still, dir]);

  const segmented = (
    <div className="px-4 md:px-6">
      <Segmented id="meet-tab" label={t("meet.people.title")} options={tabs} value={tab} onChange={setTab} />
    </div>
  );
  // Before Meet people is set up there is nothing to filter, so the chips wait until then. The interests' own row opens
  // and closes in its own space rather than pushing what's under it in one jump. The bottom padding is room for the chips'
  // shadows, which the scroll row would otherwise cut off; the margin takes it back.
  // The filters take their room, or give it back, at once, and what is under them (the cards, a request, a picture) glides
  // from where it was to its new place on the compositor (below), while the chips fade in or out where they are: no height
  // eased frame by frame on the page's own thread, which stuttered (and kinked near the end) whenever For you's cards were
  // being drawn at the same time. The same for the interests' own row under the chips.
  const showFilters = (split ? forYou : true) && hasProfile;
  const showInterests = showFilters && filter === "interests";
  const filtersBox = useRef<HTMLDivElement>(null);
  const interestsBox = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const folded = useRef({ filters: showFilters, interests: showInterests });
  useLayoutEffect(() => {
    const was = folded.current;
    folded.current = { filters: showFilters, interests: showInterests };
    const box = under.current;
    if (!box || still) return;
    // The room an element takes in the page: its height and its margins (the margin gives back the room for the chips' glow).
    const roomOf = (el: HTMLElement | null) => {
      if (!el) return 0;
      const st = getComputedStyle(el);
      return el.offsetHeight + parseFloat(st.marginTop) + parseFloat(st.marginBottom);
    };
    let room = 0;
    if (was.filters !== showFilters) room = (showFilters ? 1 : -1) * roomOf(filtersBox.current);
    else if (was.interests !== showInterests) room = (showInterests ? 1 : -1) * roomOf(interestsBox.current);
    if (!room) return;
    box.animate([{ transform: `translateY(${-room}px)` }, { transform: "translateY(0px)" }], { duration: 360, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
  }, [showFilters, showInterests, still]);
  const chipsIn = { opacity: 1, transition: { duration: 0.26, delay: 0.06, ease: "easeOut" } } as const;
  const chipsOut = { opacity: 0, transition: { duration: 0.16, ease: "easeOut" } } as const;
  const filtersNode = (
    <AnimatePresence initial={false} mode="popLayout">
      {showFilters && (
      // The chips appear and go with For you. Each row's room for its chips' glow (the padding under them) is inside the box,
      // and the margin under it takes that room back.
      <motion.div key="filters" ref={filtersBox} className="-mb-5" initial={{ opacity: 0 }} animate={chipsIn} exit={chipsOut}>
      <div className="pt-4">
        <ChipRow chosen={filter} label={t("meet.people.filter")} className="gap-2 px-4 pt-2 pb-7 md:px-6">
          {filters.map((f) => (
            <Chip key={f.value} slid selected={filter === f.value} onClick={() => setFilter(f.value)}>
              {f.label}
            </Chip>
          ))}
        </ChipRow>
        <AnimatePresence initial={false} mode="popLayout">
          {showInterests && (
            <motion.div key="interests" ref={interestsBox} className="-mt-5" initial={{ opacity: 0 }} animate={chipsIn} exit={chipsOut}>
              <InterestRows label={t("meet.people.interestPick")} picked={interest} onPick={(k) => setInterest(interest === k ? null : k)} t={t} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </motion.div>
      )}
    </AnimatePresence>
  );

  // One screen of the page giving way to the next: the new one comes in a short way from the side of the filter (or tab)
  // picked as it fades up, and the last one fades where it is, quickly, as the chat list's filters change (sliding-pill.ts).
  const fade = (key: string, child: ReactNode) => (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.div
        key={key}
        initial={still ? { opacity: 0 } : { opacity: 0, x: swap.dx }}
        animate={{ opacity: 1, x: 0, transitionEnd: { transform: "none" } }}
        exit={{ opacity: 0, transition: { duration: 0.1, ease: "easeOut" } }}
        // The new screen starts to show as the last is nearly gone, so the two are never seen drawn over each other at full strength.
        transition={{ x: { type: "spring", visualDuration: 0.34, bounce: 0 }, opacity: { duration: SWAP_FADE_MS / 1000, ease: EASE, delay: 0.05 } }}
      >
        {child}
      </motion.div>
    </AnimatePresence>
  );

  // The title row's one button, at its end: … (Meet settings). Connect has nothing to make, so no +.
  const titleButtons = (
    <IconButton
      label={t("common.more")}
      icon={Ellipsis}
      tone="bar"
      aria-haspopup="menu"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPageMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
      }}
    />
  );

  return (
    <>
      <MeetSetupSheet open={setupOpen} onClose={() => setSetupOpen(false)} />
      <ActionMenu
        open={!!pageMenu}
        onClose={() => setPageMenu(null)}
        anchor={pageMenu}
        items={[{ key: "settings", label: t("meet.people.emptyButton"), icon: Settings2, onSelect: () => setSetupOpen(true) }]}
      />
      {split ? (
        <div className="flex min-h-0 min-w-0 flex-1">
          <div className="flex min-h-0 w-(--pane-w,360px) shrink-0 flex-col border-e border-foreground/[0.07] bg-surface">
            <PageTitle title={t("meet.people.title")} trailing={titleButtons} />
            <ScrollPage drop="people-side">
              {segmented}
              {filtersNode}
              <div ref={under} className="relative mt-4 min-h-[min(60dvh,480px)]">{fade(`side|${shownKey}`, status)}</div>
            </ScrollPage>
          </div>
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            {cardsNode ? (
              <ScrollPage>
                <div className="relative px-6 pt-6 pb-8">{fade(`cards|${shownKey}`, cardsNode)}</div>
              </ScrollPage>
            ) : (
              <PaneRest />
            )}
          </div>
        </div>
      ) : (
        <>
          <PageTitle title={t("meet.people.title")} trailing={titleButtons} />
          <ScrollPage drop="people">
            {segmented}
            {/* For you and Requests are two panes, both kept: a tab shows its own at once (it fades in from its side on the
                compositor), with nothing built again and nothing folding over it. Before, each switch built the other tab
                afresh, its filters folding away over it, and quick switches piled up and stuck. */}
            <div ref={forYouPane} hidden={!forYou} data-meet-pane="for-you">
              {filtersNode}
              <div ref={under} className={cn("relative mt-4", forYouShown && "min-h-[min(62dvh,520px)] pb-28")}>{fade(forYouKey, forYouShown ?? <div className="px-4">{forYouCards}</div>)}</div>
            </div>
            <div ref={requestsPane} hidden={forYou} data-meet-pane="requests">
              <div className={cn("relative mt-4", requestsStatus && "min-h-[min(62dvh,520px)] pb-28")}>{requestsStatus ?? <div className="px-4">{requestsCards}</div>}</div>
            </div>
          </ScrollPage>
        </>
      )}

      {sayHiCard && <SayHiSheet open={!!sayHi} card={sayHiCard} onClose={() => setSayHi(null)} onSent={sent} />}
      {blockingCard && <BlockSheet open={!!blocking} card={blockingCard} onClose={() => setBlocking(null)} onDone={block} />}
    </>
  );
}

// ---------- One person ----------

function PersonView({
  card,
  now,
  lang,
  t,
  f,
  children,
}: {
  card: PersonCard;
  now: number | null;
  lang: Lang;
  t: Translate;
  f: ReturnType<typeof useFormat>;
  children: ReactNode;
}) {
  const name = card.name;
  const away = card.km === null ? null : card.km < 1 ? t("meet.card.nearAway") : t("meet.card.away", { km: card.km });
  // Right beside you the place name adds nothing, so the card says how near they are and no more.
  const near = card.km !== null && card.km < 1;
  const where = [near ? null : card.areaLabel, away].filter(Boolean).join(" · ");
  return (
    <article className="glass scroll-rise rounded-[24px] p-4 md:p-[18px]">
      <div className="flex items-start gap-3.5">
        <Avatar name={name} hue={card.hue} photo={card.photo} online={card.online} size={52} />
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="truncate text-[16px] leading-tight font-semibold">
            <bdi>{name}</bdi>
          </p>
          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
            <bdi dir="ltr">@{card.handle}</bdi>
            {where && <span> · <bdi>{where}</bdi></span>}
          </p>
          {card.about && (
            <p dir="auto" className="mt-1.5 line-clamp-2 text-[14px] leading-snug text-foreground/80">
              {card.about}
            </p>
          )}
        </div>
        {card.sentAt !== null && now !== null && (
          <span className="shrink-0 pt-0.5 text-[12px] text-muted-foreground tabular-nums">{sentAgo(card.sentAt, now, f)}</span>
        )}
      </div>

      {card.reasons.length > 0 && (
        <div>
          <p className="mt-3.5 mb-1.5 px-0.5 text-[12px] font-medium text-muted-foreground">{t("meet.card.why", { name: firstName(name) })}</p>
          <ul className="flex flex-wrap gap-1.5">
            {card.reasons.map((reason, i) => {
              const Icon = reasonIcon(reason);
              const tint = REASON_TINT[reason.kind];
              return (
                <li key={i} className={cn("inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium", tint.chip)}>
                  <Icon size={15} strokeWidth={2} aria-hidden className={cn("shrink-0", tint.icon)} />
                  <span dir="auto" className="truncate">
                    {reasonText(reason, t, lang)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {children}
    </article>
  );
}

function Note({ text }: { text: string }) {
  return (
    <blockquote dir="auto" className="mt-3.5 rounded-[16px] bg-foreground/[0.04] px-3.5 py-2.5 text-[14.5px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap">
      {text}
    </blockquote>
  );
}

function firstName(name: string) {
  return name.split(" ")[0] || name;
}

function reasonIcon(reason: Reason) {
  switch (reason.kind) {
    case "nearby":
      return MapPin;
    case "language":
      return Languages;
    case "interest":
      return Heart;
    case "mutual":
      return Users;
  }
}

// A soft tint per kind of reason, so each icon stands out from the glass behind it.
const REASON_TINT: Record<Reason["kind"], { chip: string; icon: string }> = {
  nearby: { chip: "bg-sky-500/15", icon: "text-sky-700 dark:text-sky-300" },
  language: { chip: "bg-emerald-500/15", icon: "text-emerald-700 dark:text-emerald-300" },
  interest: { chip: "bg-rose-500/15", icon: "text-rose-700 dark:text-rose-300" },
  mutual: { chip: "bg-amber-500/20", icon: "text-amber-700 dark:text-amber-300" },
};

// What a reason says, in the reader's language. The server gives the facts; this words them.
function reasonText(reason: Reason, t: Translate, lang: Lang): string {
  switch (reason.kind) {
    case "nearby":
      return reason.km < 1 ? t("meet.reason.nearbyUnder") : t("meet.reason.nearby", { km: reason.km });
    case "language":
      return t("meet.reason.language", { languages: joinNames(reason.codes.map(nativeName), lang) });
    case "interest":
      return t("meet.reason.interest", { interests: joinNames(reason.items.map((k) => interestLabel(t, k)), lang) });
    case "mutual":
      return t("meet.reason.mutual", { count: reason.count });
  }
}

// "3 min ago", "2 days ago", in the reader's language.
function sentAgo(sentAt: number, now: number, f: ReturnType<typeof useFormat>): string {
  const minutes = Math.max(0, Math.round((now - sentAt) / 60_000));
  if (minutes < 1) return f.relative(0, "second");
  if (minutes < 60) return f.relative(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return f.relative(-hours, "hour");
  return f.relative(-Math.round(hours / 24), "day");
}

// ---------- Saying hi ----------

// The last card shown, held while its sheet slides away: a sheet closed by clearing its card animates out instead
// of vanishing with the card.
function useHeldCard(card: PersonCard | null): PersonCard | null {
  const [held, setHeld] = useState(card);
  if (card && card !== held) setHeld(card);
  return card ?? held;
}

function SayHiSheet({ open, card, onClose, onSent }: { open: boolean; card: PersonCard; onClose: () => void; onSent: (card: PersonCard) => void }) {
  const { t, errorText } = useI18n();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = firstName(card.name);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(() => askToTalk(card.id, note));
    setBusy(false);
    if (!res.ok) {
      setError(errorText(res));
      return;
    }
    onSent(card);
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("meet.sayHi.title", { name })}>
      <form onSubmit={send} className="space-y-4 px-5 pt-0.5 pb-6">
        <div>
          <label htmlFor="meet-note" className="mb-2 block px-0.5 text-[13px] font-medium">
            {t("meet.sayHi.noteLabel")}
          </label>
          <textarea
            id="meet-note"
            value={note}
            maxLength={NOTE_MAX}
            rows={3}
            dir="auto"
            placeholder={t("meet.sayHi.notePlaceholder")}
            onChange={(e) => setNote(e.target.value)}
            className="field w-full resize-none rounded-[18px] px-4 py-3 text-[16px] leading-relaxed outline-none placeholder:text-muted-foreground"
          />
          <p className="mt-1.5 px-0.5 text-end text-[12px] text-muted-foreground tabular-nums">{t("meet.sayHi.count", { count: note.length, max: NOTE_MAX })}</p>
        </div>
        {error && (
          <p role="alert" className="text-[13.5px] text-(--danger)">
            {error}
          </p>
        )}
        <SheetActions>
          <Button variant="glass" onClick={onClose}>
            {t("meet.sayHi.cancel")}
          </Button>
          <Button type="submit" variant="metal" disabled={busy}>
            {busy ? t("meet.sayHi.sending") : t("meet.sayHi.send")}
          </Button>
        </SheetActions>
      </form>
    </Sheet>
  );
}

// ---------- Blocking, from a request ----------

function BlockSheet({ open, card, onClose, onDone }: { open: boolean; card: PersonCard; onClose: () => void; onDone: (card: PersonCard, res: Result) => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const name = firstName(card.name);
  const confirm = async () => {
    const requestId = card.requestId;
    if (!requestId || busy) return;
    setBusy(true);
    const res = await answered(() => answerAsk(requestId, "block"));
    setBusy(false);
    onDone(card, res);
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("meet.requests.blockConfirm", { name })}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("meet.requests.blockText", { name })}</p>
        <SheetActions>
          <Button variant="glass" onClick={onClose}>
            {t("meet.sayHi.cancel")}
          </Button>
          <Button variant="destructive" onClick={() => void confirm()} disabled={busy}>
            {t("meet.requests.block")}
          </Button>
        </SheetActions>
      </div>
    </Sheet>
  );
}

// Before Meet people is set up: what it will look like, three cards of the kind it suggests, each with the one reason it
// gives (nearby, a language, an interest), fanned out over the words that say what it is and the one way to start.

// The interest to find people by, one theme at a time: the six themes along a short row, and the chosen theme's interests
// under it, wrapped onto a few lines, so any interest is two taps away instead of at the end of a row of sixty. It opens on
// the theme of the interest already picked. Switching theme crossfades the chips in place and the block eases to its new
// height. The room under the chips is for the chosen one's glow (the box holding this clips, and takes the room back).
function InterestRows({ label, picked, onPick, t }: { label: string; picked: Interest | null; onPick: (k: Interest) => void; t: Translate }) {
  const { dir } = useI18n();
  const [theme, setTheme] = useState(() => Math.max(0, INTEREST_GROUPS.findIndex((g) => picked !== null && g.items.includes(picked))));
  const group = INTEREST_GROUPS[theme] ?? INTEREST_GROUPS[0];
  // A theme picked comes in from its side (sliding-pill.ts), its chips on one line that scrolls, back to its start.
  const [seen, setSeen] = useState({ theme, dx: 0, n: 0 });
  if (seen.theme !== theme) setSeen({ theme, dx: swapShift(seen.theme, theme, dir === "rtl"), n: seen.n + 1 });
  const chips = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!seen.n) return;
    const el = chips.current;
    if (!el) return;
    el.scrollLeft = 0;
    swapIn(el.firstElementChild as HTMLElement | null, seen.dx);
  }, [seen]);
  return (
    // Two slim lines and no more: the themes, then the chosen theme's interests in a row that scrolls sideways, so picking
    // an interest never pushes the people under it far down the page.
    <div role="group" aria-label={label} className="pt-2.5">
      <ChipRow chosen={String(theme)} label={label} pill="glass" className="gap-0.5 px-3 md:px-5">
        {INTEREST_GROUPS.map((g, i) => {
          const on = i === theme;
          const has = picked !== null && g.items.includes(picked);
          return (
            <button
              key={g.label}
              type="button"
              aria-pressed={on}
              data-pill-on={on ? "" : undefined}
              onClick={() => setTheme(i)}
              className={cn("relative h-8 shrink-0 rounded-full px-3 text-[13.5px] font-semibold transition-[color,scale] duration-base active:scale-[0.95]", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {t(g.label)}
              {has && !on && <span aria-hidden className="absolute top-1 end-1 size-1.5 rounded-full bg-foreground/70" />}
            </button>
          );
        })}
      </ChipRow>
      <SideScroll ref={chips} className="px-4 pt-2 pb-7 md:px-6">
        <div key={group.label} className="flex w-max gap-2">
          {group.items.map((k) => (
            <Chip key={k} selected={picked === k} onClick={() => onPick(k as Interest)} className="ps-3">
              <span aria-hidden className="text-[15px] leading-none">
                {interestEmoji(k)}
              </span>
              {interestLabel(t, k)}
            </Chip>
          ))}
        </div>
      </SideScroll>
    </div>
  );
}


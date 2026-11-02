"use client";

// UPI payment cards: Attach → Payment (Request money, Send money, and Split in a group), the card in the chat, and Settings →
// Payments. Parley never moves money and never sees a payment: Pay with UPI opens the payer's own UPI app on NPCI's upi://pay
// link, and on a computer it shows the same link as a UPI QR code to scan. "I've paid" and "Received" are what people tap
// here, sealed like a poll's votes (lib/e2e/pay.ts); the card says plainly that Parley can't check them. The rules are in
// lib/pay.ts.

import { useEffect, useEffectEvent, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import * as motion from "motion/react-m";
import {
  AtSign, CircleAlert, CircleCheck, CircleSlash, Clock3, Copy, Hourglass, IndianRupee, Info, QrCode, ShieldAlert, Trash2, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { copyToClipboard } from "@/lib/clipboard";
import { openWith, newKey } from "@/lib/e2e/secret";
import { changePayEntry, onPayKey, openPayProfile, openPayStates, sealPayEntry, sealPayProfile, type PayProfile, type ProfileState } from "@/lib/e2e/pay";
import {
  MAX_SHARE_PAISE, MIN_SHARE_PAISE, NAME_MAX, NOTE_MAX, UTR_MAX, formatRupees, groupTyped, isVpa, normalizeVpa, parseRupees, payView, readCard, readEntry, settled, shareFits, splitEvenly, typedOf,
  upiLink, type PayCard, type PayEntry, type PayerRow, type PayView,
} from "@/lib/pay";
import { moneyLocaleFor } from "@/lib/pay-text";
import { canOpenUpiApps, inAndroidApp, openUpiInApp } from "@/lib/native/pay";
import type { Chat, Id, Message, Meta, State } from "@/lib/types";
import type { Op } from "@/lib/ops";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Group, Row, Segmented, Sheet, Spinner, Switch, Tick, progressSpring, useIsDesktop } from "./ui";
import { QrPlate } from "./qr-plate";
import { ConfirmSheet } from "./ui";

// ----- Shared -----

// Rupees in the reader's language and locale (lib/pay-text.ts). In a right-to-left language each amount is isolated, so
// "₹750 of ₹1,000" keeps its order inside an Arabic sentence.
function useMoney(): (paise: number) => string {
  const { lang, dir } = useI18n();
  return useMemo(() => {
    const locale = moneyLocaleFor(lang);
    return dir === "rtl" ? (paise: number) => `⁨${formatRupees(paise, locale)}⁩` : (paise: number) => formatRupees(paise, locale);
  }, [lang, dir]);
}

// Whether someone is one of your contacts, as the server counts them (lib/server/contacts.ts): you share a one-to-one chat or a
// group with them that you have said yes to (not a message request, not a group still on its safety card).
export function isKnownPerson(state: State, userId: Id): boolean {
  if (userId === state.me.id) return true;
  return state.chats.some((c) => (c.kind === "direct" || c.kind === "group") && !c.screen && c.memberIds.includes(userId) && c.memberIds.includes(state.me.id));
}

// Your UPI details as this device can open them. Null while they are being opened.
export function usePayProfile(): ProfileState | null {
  const { state } = useApp();
  const cipher = state.settings.payCipher ?? "";
  const [opened, setOpened] = useState<{ cipher: string; value: ProfileState } | null>(null);
  const [keyArrived, setKeyArrived] = useState(0);
  useEffect(() => onPayKey(() => setKeyArrived((n) => n + 1)), []);
  useEffect(() => {
    let live = true;
    void openPayProfile(cipher).then((value) => {
      if (live) setOpened({ cipher, value });
    });
    return () => {
      live = false;
    };
  }, [cipher, keyArrived]);
  return opened && opened.cipher === cipher ? opened.value : null;
}

// Seals and saves your UPI details for your own devices. False when this device can't seal them yet.
async function saveProfile(act: (op: Op) => void, profile: PayProfile): Promise<boolean> {
  const cipher = await sealPayProfile(profile);
  if (!cipher) return false;
  act({ type: "settings", patch: { payCipher: cipher } });
  return true;
}

// The entries on a card, opened with its key. Null until they have opened, which keeps the last state on screen meanwhile.
function usePayEntries(m: Message): Record<Id, PayEntry> | null {
  const states = m.meta.payStates;
  const key = m.meta.key;
  const [opened, setOpened] = useState<{ states: Record<Id, string> | undefined; value: Record<Id, PayEntry> } | null>(null);
  useEffect(() => {
    if (!states || key === undefined) return;
    let live = true;
    void openPayStates(key, states).then((value) => {
      if (live) setOpened({ states, value });
    });
    return () => {
      live = false;
    };
  }, [states, key]);
  if (!states) return {};
  return opened?.states === states ? opened.value : (opened?.value ?? null);
}

// A person's first name, or "You".
function useNames(state: State) {
  const { t } = useI18n();
  return (id: Id) => (id === state.me.id ? t("common.you") : (state.users[id]?.name.split(" ")[0] ?? t("common.unknown")));
}

// A UPI ID, shown left to right with a button to copy it.
function VpaLine({ vpa, className }: { vpa: string; className?: string }) {
  const { t } = useI18n();
  const { toast } = useApp();
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      <bdi dir="ltr" data-vpa className="min-w-0 truncate font-medium">{vpa}</bdi>
      <button
        type="button"
        aria-label={t("thread.pay.copyId")}
        title={t("thread.pay.copyId")}
        onClick={() => void copyToClipboard(vpa).then((ok) => toast(t(ok ? "common.copied" : "common.copyFailed")))}
        className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground"
      >
        <Copy size={14} strokeWidth={1.9} />
      </button>
    </span>
  );
}

// The plain words every card's details carry: Parley moves no money and can't check a payment.
function TrustNote({ vpa }: { vpa?: string }) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-2.5 rounded-[18px] bg-foreground/[0.045] px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground" data-pay-note>
      <Info size={15} className="mt-[3px] shrink-0" aria-hidden />
      <span>
        {t("thread.pay.note.unverified")} {vpa ? t("thread.pay.note.appRefuses", { id: `⁨${vpa}⁩` }) : null}
      </span>
    </div>
  );
}

// Cards a person has just made with Send money: on a computer the card opens its QR code once it is on screen, and on a phone
// it waits for the person to come back from their UPI app (the link already opened from the sheet).
const justSent = new Map<Id, "qr" | "return">();

// How long after opening a UPI app coming back to Parley asks "Did you pay?".
const RETURN_WINDOW_MS = 30 * 60_000;

// The moment a UPI app was opened, before the page has been hidden by it.
function leftForUpiApp(): { at: number; hidden: boolean } {
  return { at: Date.now(), hidden: false };
}

// ----- The card -----

type CardSheet = null | "paid" | "qr" | "details" | "stranger" | "shareId" | "cancel" | "confirm";

export function PaymentCard({ m, mine, state, stamp, panelClassName }: { m: Message; mine: boolean; state: State; stamp: ReactNode; panelClassName?: string }) {
  const { act, toast } = useApp();
  const { t } = useI18n();
  const money = useMoney();
  const name = useNames(state);
  const card = useMemo(() => readCard(m.meta.pay), [m.meta.pay]);
  const entries = usePayEntries(m);
  const profile = usePayProfile();
  const chat = state.chats.find((c) => c.id === m.chatId);
  const me = state.me.id;
  const [sheet, setSheet] = useState<CardSheet>(null);
  // The payer of a split the person paid is answering. Kept after the sheet closes, so it doesn't empty as it slides away.
  const [confirmId, setConfirmId] = useState<Id | null>(null);
  const confirm = (id: Id) => {
    setConfirmId(id);
    setSheet("confirm");
  };
  const [noApp, setNoApp] = useState(false);
  const waiting = useRef<{ at: number; hidden: boolean } | null>(null);

  // Coming back from the UPI app (the page was hidden, and is shown again) asks whether the payment went through.
  useEffect(() => {
    const onVisible = () => {
      const w = waiting.current;
      if (!w) return;
      if (document.hidden) {
        w.hidden = true;
        return;
      }
      if (w.hidden) {
        waiting.current = null;
        if (Date.now() - w.at < RETURN_WINDOW_MS) setSheet("paid");
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);
  // A card made a moment ago with Send money picks up where the sheet left off.
  useEffect(() => {
    const next = justSent.get(m.id);
    if (!next) return;
    justSent.delete(m.id);
    if (next === "return") waiting.current = leftForUpiApp();
    else queueMicrotask(() => setSheet("qr"));
  }, [m.id]);

  if (!card) {
    return (
      <div className={cn("flex w-[288px] max-w-full flex-col")}>
        <div className={cn("flex items-center gap-2 rounded-(--bubble-inner-radius) px-3.5 py-3",mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]", panelClassName)}>
          <IndianRupee size={16} aria-hidden className="opacity-60" />
          <span className="text-[14px] opacity-75">{t("thread.preview.payment")}</span>
        </div>
        <div className="flex justify-end px-2 pt-1.5 pb-1">{stamp}</div>
      </div>
    );
  }

  const view = payView(card, m.senderId, chat?.memberIds ?? [], entries ?? {});
  const myRow = view.rows.find((r) => r.id === me);
  const iAmPayee = view.payee === me;
  const maker = m.senderId === me;
  const key = m.meta.key;
  // Answers need the card to be on the server, its key, and the entries opened.
  const ready = m.ticks !== "sending" && typeof key === "string" && entries !== null && !chat?.exited;
  // A card from someone who isn't your contact, or in a chat you haven't said yes to, carries a warning, and paying it asks first.
  const stranger = !mine && (!!chat?.screen || !isKnownPerson(state, m.senderId));
  const live = !view.cancelled && !m.deleted;
  const payeeName = view.name || state.users[view.payee]?.name || name(view.payee);

  const change = (fn: (e: PayEntry) => PayEntry) => {
    if (!ready || typeof key !== "string") return;
    changePayEntry(m.id, entries?.[me], fn, async (entry) => {
      act({ type: "payState", messageId: m.id, cipher: await sealPayEntry(key, entry), userId: me });
    });
  };
  // Saying a payment went, or that one came in, is felt as done (lib/haptics.ts).
  const markPaid = (utr: string) => {
    if (ready) haptic("success");
    change((e) => ({ ...e, paid: Date.now(), utr: utr || undefined, declined: undefined }));
  };
  const unmarkPaid = () => change((e) => ({ ...e, paid: undefined, utr: undefined }));
  const decline = () => change((e) => ({ ...e, declined: Date.now() }));
  const answer = (payer: Id, got: boolean) => {
    if (ready && got) haptic("success");
    change((e) => (got ? { ...e, got: { ...e.got, [payer]: Date.now() } } : { ...e, missed: { ...e.missed, [payer]: Date.now() } }));
  };
  const cancel = () => change((e) => ({ ...e, cancelled: Date.now() }));
  const shareId = (p: { vpa: string; name: string }) => change((e) => ({ ...e, vpa: p.vpa, name: p.name, declined: undefined }));

  // The link for this person's own payment: their share, to the payee's UPI ID.
  const link = myRow && view.vpa ? upiLink({ vpa: view.vpa, name: payeeName, amount: myRow.amount, note: card.note }) : null;

  // Pay with UPI. On a phone it is a link to the UPI app (in the Android app the plugin opens it, and says when there is no UPI
  // app); on a computer it shows the QR code. A stranger's card asks first.
  const launch = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!link) {
      e.preventDefault();
      return;
    }
    if (!canOpenUpiApps()) {
      e.preventDefault();
      setSheet("qr");
      return;
    }
    if (inAndroidApp()) {
      e.preventDefault();
      void openUpiInApp(link, t("thread.pay.chooser")).then((r) => {
        if (r === null) {
          window.location.href = link;
        } else if (!r.opened) {
          setNoApp(true);
          setSheet("qr");
          return;
        }
        waiting.current = leftForUpiApp();
      });
      return;
    }
    waiting.current = leftForUpiApp();
  };
  const onPay = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (stranger) {
      e.preventDefault();
      setSheet("stranger");
      return;
    }
    launch(e);
  };

  const panel = mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]";
  const primary = cn(
    "hit-area relative inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition-[transform,filter,background-color,opacity] duration-150 active:scale-[0.97] aria-disabled:pointer-events-none aria-disabled:opacity-40 disabled:pointer-events-none disabled:opacity-40",
    mine ? "metal-bright" : "metal-sheen",
  );
  const secondary = cn(
    "hit-area relative inline-flex h-10 min-w-0 flex-1 items-center justify-center rounded-full px-3 text-[14px] font-semibold whitespace-nowrap transition-[transform,background-color,opacity] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
    mine ? "bg-(--bubble-out-wash)/[0.11] hover:bg-(--bubble-out-wash)/[0.16]" : "bg-foreground/[0.065] hover:bg-foreground/[0.1]",
  );

  // What this person can do here, as buttons under the card.
  let actions: ReactNode = null;
  if (live && myRow && (myRow.state === "due" || myRow.state === "missing") && link) {
    actions = (
      <>
        <a href={link} data-pay-link onClick={onPay} aria-disabled={!ready || undefined} className={primary}>
          <IndianRupee size={15} strokeWidth={2.2} aria-hidden />
          {view.split ? t("thread.pay.payShare", { amount: money(myRow.amount) }) : t("thread.pay.payWithUpi")}
        </a>
        <button type="button" disabled={!ready} onClick={() => setSheet("paid")} className={secondary}>
          {t("thread.pay.iPaid")}
        </button>
      </>
    );
  } else if (live && iAmPayee && card.type === "send" && !view.vpa && view.rows[0]?.state === "due") {
    actions = (
      <button
        type="button"
        disabled={!ready || profile === null}
        onClick={() => {
          if (profile?.kind === "ready") {
            shareId({ vpa: profile.profile.vpa, name: profile.profile.name || state.me.name });
            toast(t("thread.pay.shared"));
          } else {
            setSheet("shareId");
          }
        }}
        className={primary}
      >
        <AtSign size={15} strokeWidth={2.2} aria-hidden />
        {t("thread.pay.shareId")}
      </button>
    );
  } else if (live && iAmPayee && !view.split && view.rows[0]?.state === "paid") {
    const payer = view.rows[0].id;
    actions = (
      <>
        <button type="button" disabled={!ready} onClick={() => answer(payer, true)} className={primary}>
          <CircleCheck size={15} strokeWidth={2.2} aria-hidden />
          {t("thread.pay.received")}
        </button>
        <button type="button" disabled={!ready} onClick={() => answer(payer, false)} className={secondary}>
          {t("thread.pay.notReceived")}
        </button>
      </>
    );
  }

  const label = card.type === "send" ? t("thread.pay.label.send") : view.split ? t("thread.pay.label.split", { count: view.rows.length }) : t("thread.pay.label.request");
  const overall = view.cancelled ? "cancelled" : view.split ? (settled(view) ? "received" : "open") : !view.vpa ? "waitingId" : (view.rows[0]?.state ?? "due");

  return (
    <div
      data-payment-card
      data-pay-kind={card.type}
      data-pay-state={overall}
      role="group"
      aria-label={`${label} · ${money(view.total)}`}
      className="flex w-[292px] max-w-full flex-col"
    >
      {stranger && (
        <div role="note" data-pay-warning className={cn("mb-[3px] flex items-start gap-2 rounded-(--bubble-inner-radius) bg-(--danger)/[0.09] px-3 py-2.5 text-[12.5px] leading-snug text-(--danger)", panelClassName)}>
          <ShieldAlert size={15} strokeWidth={2} className="mt-px shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">{t("thread.pay.stranger.title", { name: name(m.senderId) })}</span>{" "}
            {card.type === "send" && iAmPayee ? t("thread.pay.stranger.bodySend") : t("thread.pay.stranger.body")}
          </span>
        </div>
      )}
      <div className={cn("rounded-(--bubble-inner-radius) px-3.5 pt-3 pb-3.5", panel,!stranger && panelClassName)}>
        <div className="flex items-center gap-2">
          <span aria-hidden className={cn("grid size-[22px] shrink-0 place-items-center rounded-full", mine ? "bg-(--bubble-out-wash)/[0.14]" : "bg-foreground/[0.08]")}>
            <IndianRupee size={12.5} strokeWidth={2.4} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold tracking-[0.01em] opacity-75">{label}</span>
          <span aria-hidden className="shrink-0 rounded-[6px] border border-current/25 px-1.5 py-px text-[10px] leading-[14px] font-bold tracking-[0.08em] opacity-55">UPI</span>
        </div>
        <p
          data-pay-amount
          className={cn("mt-2.5 text-[34px] leading-none font-semibold tracking-[-0.025em] tabular-nums", view.cancelled && "line-through decoration-2 opacity-55")}
        >
          {money(view.total)}
        </p>
        {card.note && (
          <p dir="auto" data-pay-note-text className="mt-1.5 text-start text-[15px] leading-snug [overflow-wrap:anywhere]">
            {card.note}
          </p>
        )}
        {view.split ? (
          <SplitRows view={view} state={state} mine={mine} iAmPayee={iAmPayee} live={live && ready} onConfirm={confirm} />
        ) : (
          <StatusLine card={card} view={view} mine={mine} state={state} />
        )}
      </div>
      {actions && <div className="flex gap-2 px-0.5 pt-2">{actions}</div>}
      <div className="flex items-center justify-between gap-2 ps-1 pe-1.5 pt-1 pb-0.5">
        <button
          type="button"
          onClick={() => setSheet("details")}
          className={cn("hit-area relative -ms-0.5 rounded-full px-2 py-1 text-[12.5px] font-semibold transition-colors", mine ? "opacity-75 hover:bg-(--bubble-out-wash)/[0.08] hover:opacity-100" : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground")}
        >
          {t("thread.pay.details")}
        </button>
        {stamp}
      </div>

      {/* The sheets are drawn over the page, but their touches would still reach the bubble's long press. */}
      <div onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <PaidSheet
          open={sheet === "paid"}
          onClose={() => setSheet(null)}
          payee={payeeName}
          amount={myRow ? money(myRow.amount) : ""}
          onPaid={(utr) => {
            markPaid(utr);
            setSheet(null);
          }}
        />
        <Sheet open={sheet === "qr"} onClose={() => setSheet(null)} title={t("thread.pay.qr.title")}>
          {link && myRow && view.vpa && (
            <PayQr
              link={link}
              amount={money(myRow.amount)}
              payee={payeeName}
              vpa={view.vpa}
              note={card.note}
              noApp={noApp}
              stranger={stranger ? name(m.senderId) : null}
              onPaid={() => setSheet("paid")}
            />
          )}
        </Sheet>
        <Sheet open={sheet === "stranger"} onClose={() => setSheet(null)} title={t("thread.pay.strangerSheet.title")}>
          <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
            <div className="flex items-start gap-3 rounded-[18px] bg-(--danger)/[0.08] p-3.5 text-[14px] leading-relaxed">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-(--danger)" aria-hidden />
              <span>{t("thread.pay.strangerSheet.body", { name: name(m.senderId) })}</span>
            </div>
            <ul className="flex list-disc flex-col gap-1.5 ps-5 text-[13.5px] leading-relaxed text-muted-foreground">
              <li>{t("thread.pay.strangerSheet.tip1")}</li>
              <li>{t("thread.pay.strangerSheet.tip2")}</li>
            </ul>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="glass" onClick={() => setSheet(null)}>{t("common.cancel")}</Button>
              {link && (
                <a
                  href={link}
                  data-pay-link
                  onClick={(e) => {
                    setSheet(null);
                    launch(e);
                  }}
                  className="hit-area metal-sheen relative inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[transform,filter] duration-base active:scale-[0.97]"
                >
                  {t("thread.pay.strangerSheet.payAnyway")}
                </a>
              )}
            </div>
          </div>
        </Sheet>
        <ShareIdSheet
          open={sheet === "shareId"}
          onClose={() => setSheet(null)}
          profile={profile}
          onShare={(p) => {
            shareId(p);
            setSheet(null);
            toast(t("thread.pay.shared"));
          }}
        />
        <ConfirmReceipt
          open={sheet === "confirm"}
          row={view.rows.find((r) => r.id === confirmId) ?? null}
          state={state}
          money={money}
          onClose={() => setSheet(null)}
          onAnswer={(id, got) => {
            answer(id, got);
            setSheet(null);
          }}
        />
        <ConfirmSheet
          state={
            sheet === "cancel"
              ? {
                  title: card.type === "send" ? t("thread.pay.cancel.sendTitle") : t("thread.pay.cancel.title"),
                  body: card.type === "send" ? t("thread.pay.cancel.sendBody") : t("thread.pay.cancel.body"),
                  label: card.type === "send" ? t("thread.pay.cancel.sendAction") : t("thread.pay.cancel.action"),
                  danger: true,
                  run: cancel,
                }
              : null
          }
          onClose={() => setSheet(null)}
        />
        <Sheet open={sheet === "details"} onClose={() => setSheet(null)} title={t("thread.pay.detailsTitle")}>
          <PayDetails
            m={m}
            card={card}
            view={view}
            state={state}
            payeeName={payeeName}
            link={link}
            myRow={myRow}
            ready={ready}
            live={live}
            maker={maker}
            onConfirm={confirm}
            onAnswer={(id, got) => answer(id, got)}
            onUnpaid={() => {
              unmarkPaid();
              setSheet(null);
            }}
            onDecline={() => {
              decline();
              setSheet(null);
            }}
            onCancel={() => setSheet("cancel")}
          />
        </Sheet>
      </div>
    </div>
  );
}

// The line under a one-person card: where it stands, in words, with a mark.
function StatusLine({ card, view, mine, state }: { card: PayCard; view: PayView; mine: boolean; state: State }) {
  const { t } = useI18n();
  const name = useNames(state);
  const me = state.me.id;
  const row = view.rows[0];
  const payee = view.payee;
  const payer = row?.id ?? "";
  const meIsPayee = payee === me;
  let icon: LucideIcon = Clock3;
  let tone: "muted" | "wait" | "good" | "bad" = "muted";
  let text: string;
  if (view.cancelled) {
    icon = CircleSlash;
    const by = card.type === "send" ? payer : payee;
    text = by === me ? (card.type === "send" ? t("thread.pay.status.cancelledSendYou") : t("thread.pay.status.cancelledYou")) : card.type === "send" ? t("thread.pay.status.cancelledSend", { name: name(by) }) : t("thread.pay.status.cancelled", { name: name(by) });
  } else if (!row) {
    text = t("thread.pay.status.due");
  } else if (row.state === "received") {
    icon = CircleCheck;
    tone = "good";
    text = meIsPayee ? t("thread.pay.status.receivedYou") : t("thread.pay.status.received", { name: name(payee) });
  } else if (row.state === "paid") {
    icon = Hourglass;
    tone = "wait";
    text = meIsPayee ? t("thread.pay.status.paidYou") : t("thread.pay.status.paid", { name: name(payee) });
  } else if (row.state === "missing") {
    icon = CircleAlert;
    tone = "bad";
    text = meIsPayee ? t("thread.pay.status.missingYou") : t("thread.pay.status.missing", { name: name(payee) });
  } else if (row.state === "declined") {
    icon = CircleSlash;
    const by = card.type === "send" ? payee : payer;
    text = by === me ? t("thread.pay.status.declinedYou") : t("thread.pay.status.declined", { name: name(by) });
  } else if (card.type === "send" && !view.vpa) {
    icon = AtSign;
    text = meIsPayee ? t("thread.pay.status.askedId", { name: name(payer) }) : t("thread.pay.status.waitingId", { name: name(payee) });
  } else {
    text = payer === me ? t("thread.pay.status.dueYou") : t("thread.pay.status.waiting", { name: name(payer) });
  }
  const Icon = icon;
  return (
    <p
      data-pay-status
      className={cn(
        "mt-3 flex items-start gap-1.5 text-[13px] leading-snug font-medium",
        tone === "muted" && "opacity-75",
        tone === "good" && (mine ? "text-(--tone-good-out)" : "text-(--tone-good-in)"),
        tone === "wait" && (mine ? "text-(--tone-wait-out)" : "text-(--tone-wait-in)"),
        tone === "bad" && (mine ? "text-(--tone-bad-out)" : "text-(--tone-bad-in)"),
      )}
    >
      <Icon size={14} strokeWidth={2.2} className="mt-px shrink-0" aria-hidden />
      <span>{text}</span>
    </p>
  );
}

// A split's tally and its people: who pays what, and where each stands. The person paid confirms each payment from here.
function SplitRows({ view, state, mine, iAmPayee, live, onConfirm }: { view: PayView; state: State; mine: boolean; iAmPayee: boolean; live: boolean; onConfirm: (id: Id) => void }) {
  const { t } = useI18n();
  const money = useMoney();
  const name = useNames(state);
  const share = view.total ? view.received / view.total : 0;
  return (
    <div className="mt-3">
      <p data-pay-tally className="text-[13px] font-medium">
        {view.cancelled ? t("thread.pay.status.cancelledSplit") : t("thread.pay.tally", { received: money(view.received), total: money(view.total) })}
      </p>
      <span className="mt-1.5 block h-[5px] overflow-hidden rounded-full bg-current/15">
        <motion.span className={cn("block h-full rounded-full", mine ? "bg-(--tone-bar-out)" : "bg-(--tone-bar-in)")} initial={false} animate={{ width: `${share * 100}%` }} transition={progressSpring} />
      </span>
      <ul role="list" className="mt-3 flex flex-col gap-2">
        {view.rows.map((r) => {
          const u = state.users[r.id];
          return (
            <li key={r.id} data-pay-row={r.id} data-state={r.state} className="flex min-h-7 items-center gap-2.5">
              <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={24} />
              <span className={cn("min-w-0 flex-1 truncate text-[14px]", r.id === state.me.id && "font-semibold")}>{name(r.id)}</span>
              <span className="shrink-0 text-[13px] tabular-nums opacity-80">{money(r.amount)}</span>
              {iAmPayee && live && (r.state === "paid" || r.state === "missing") ? (
                <button
                  type="button"
                  onClick={() => onConfirm(r.id)}
                  className={cn("hit-area relative shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold", mine ? "metal-bright" : "metal")}
                >
                  {t("thread.pay.confirmShort")}
                </button>
              ) : (
                <RowChip state={r.state} mine={mine} />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RowChip({ state, mine }: { state: PayerRow["state"]; mine: boolean }) {
  const { t } = useI18n();
  const words = {
    due: t("thread.pay.chip.due"),
    paid: t("thread.pay.chip.paid"),
    received: t("thread.pay.chip.received"),
    missing: t("thread.pay.chip.missing"),
    declined: t("thread.pay.chip.declined"),
  }[state];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold",
        state === "due" && "opacity-55",
        state === "declined" && "opacity-55",
        state === "received" && (mine ? "text-(--tone-good-out)" : "text-(--tone-good-in)"),
        state === "paid" && (mine ? "text-(--tone-wait-out)" : "text-(--tone-wait-in)"),
        state === "missing" && (mine ? "text-(--tone-bad-out)" : "text-(--tone-bad-in)"),
      )}
    >
      {state === "received" && <CircleCheck size={12} strokeWidth={2.4} aria-hidden />}
      {words}
    </span>
  );
}

// "I've paid": tells the person paid, with the UPI transaction id when the payer has it.
function PaidSheet({ open, onClose, payee, amount, onPaid }: { open: boolean; onClose: () => void; payee: string; amount: string; onPaid: (utr: string) => void }) {
  const { t } = useI18n();
  const [utr, setUtr] = useState("");
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.pay.paid.title")}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("thread.pay.paid.body", { name: payee, amount })}</p>
        <div className="flex flex-col gap-1.5">
          <input
            value={utr}
            onChange={(e) => setUtr(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, UTR_MAX))}
            placeholder={t("thread.pay.paid.utr")}
            aria-label={t("thread.pay.paid.utr")}
            inputMode="numeric"
            autoComplete="off"
            className="glass h-12 rounded-2xl px-4 text-[15.5px] tracking-[0.04em] tabular-nums outline-none placeholder:tracking-normal placeholder:text-muted-foreground"
          />
          <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("thread.pay.paid.utrHint")}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={onClose}>{t("thread.pay.paid.notYet")}</Button>
          <Button
            onClick={() => {
              onPaid(utr);
              setUtr("");
            }}
          >
            {t("thread.pay.iPaid")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

// The UPI QR code of one payment, amount and note included, to scan with any UPI app: Pay with UPI on a computer, or on a
// phone with no UPI app.
function PayQr({ link, amount, payee, vpa, note, noApp, stranger, onPaid }: { link: string; amount: string; payee: string; vpa: string; note?: string; noApp: boolean; stranger: string | null; onPaid: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4 px-5 pt-0.5 pb-6">
      {noApp && (
        <p role="status" className="w-full rounded-[16px] bg-foreground/[0.05] px-3.5 py-2.5 text-center text-[13.5px] text-muted-foreground">
          {t("thread.pay.qr.noApp")}
        </p>
      )}
      {stranger && (
        <p role="note" className="flex w-full items-start gap-2 rounded-[16px] bg-(--danger)/[0.08] px-3.5 py-2.5 text-[13px] leading-snug text-(--danger)">
          <ShieldAlert size={15} className="mt-px shrink-0" aria-hidden />
          <span>{t("thread.pay.strangerSheet.body", { name: stranger })}</span>
        </p>
      )}
      <div className="text-center">
        <p className="text-[32px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{amount}</p>
        <p className="mt-1.5 text-[14px] text-muted-foreground">{note ? t("thread.pay.qr.toFor", { name: payee, note }) : t("thread.pay.qr.to", { name: payee })}</p>
      </div>
      <div data-upi-qr data-upi-link={link} className="w-[236px] rounded-[24px] bg-[#fbf8f2] p-2 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(31_29_26/0.06)]">
        <QrPlate value={link} label={t("thread.pay.qr.label", { name: payee, amount })} />
      </div>
      <p className="flex items-center gap-1.5 text-[14.5px] font-medium">
        <QrCode size={16} aria-hidden />
        {t("thread.pay.qr.scan")}
      </p>
      <div className="flex w-full items-center justify-between gap-3 rounded-[18px] bg-foreground/[0.045] py-1.5 ps-3.5 pe-1.5 text-[14px]">
        <span className="shrink-0 text-muted-foreground">{t("thread.pay.upiId")}</span>
        <VpaLine vpa={vpa} />
      </div>
      <Button className="w-full" onClick={onPaid}>{t("thread.pay.iPaid")}</Button>
    </div>
  );
}

// Answering "send me your UPI ID" without one saved: type it here, and it is saved in Settings → Payments too.
function ShareIdSheet({ open, onClose, profile, onShare }: { open: boolean; onClose: () => void; profile: ProfileState | null; onShare: (p: { vpa: string; name: string }) => void }) {
  const { t } = useI18n();
  const { state, act } = useApp();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.pay.shareId")}>
      <UpiIdForm
        initial={null}
        defaultName={state.me.name}
        locked={profile?.kind === "locked"}
        action={t("thread.pay.shareId")}
        onSave={(p) => {
          onShare(p);
          void saveProfile(act, { v: 1, vpa: p.vpa, name: p.name, qr: false });
        }}
      />
    </Sheet>
  );
}

// The person paid answers one payer of a split: received, or not.
function ConfirmReceipt({ open, row, state, money, onClose, onAnswer }: { open: boolean; row: PayerRow | null; state: State; money: (p: number) => string; onClose: () => void; onAnswer: (id: Id, got: boolean) => void }) {
  const { t } = useI18n();
  const name = useNames(state);
  const r = row;
  return (
    <Sheet open={open && !!row} onClose={onClose} title={r ? t("thread.pay.confirm.title", { name: name(r.id) }) : undefined}>
      {r && (
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">
            {r.state === "paid" || r.state === "missing" ? t("thread.pay.confirm.said", { name: name(r.id), amount: money(r.amount) }) : t("thread.pay.confirm.notSaid", { name: name(r.id), amount: money(r.amount) })}
          </p>
          {r.utr && (
            <p className="flex items-center justify-between gap-3 rounded-[16px] bg-foreground/[0.045] px-3.5 py-2.5 text-[14px]">
              <span className="text-muted-foreground">{t("thread.pay.utr")}</span>
              <bdi dir="ltr" className="font-medium tabular-nums">{r.utr}</bdi>
            </p>
          )}
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">{t("thread.pay.confirm.check")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => onAnswer(r.id, false)}>{t("thread.pay.notReceived")}</Button>
            <Button onClick={() => onAnswer(r.id, true)}>{t("thread.pay.received")}</Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

// Everything about a card: the amount, who is paid and where, each payer with what they said and when, the QR code for the
// viewer's own payment, the plain note about what Parley can't see, and the actions that aren't on the card itself.
function PayDetails({
  m, card, view, state, payeeName, link, myRow, ready, live, maker, onConfirm, onAnswer, onUnpaid, onDecline, onCancel,
}: {
  m: Message;
  card: PayCard;
  view: PayView;
  state: State;
  payeeName: string;
  link: string | null;
  myRow: PayerRow | undefined;
  ready: boolean;
  live: boolean;
  maker: boolean;
  onConfirm: (id: Id) => void;
  onAnswer: (id: Id, got: boolean) => void;
  onUnpaid: () => void;
  onDecline: () => void;
  onCancel: () => void;
}) {
  const { t, format } = useI18n();
  const money = useMoney();
  const name = useNames(state);
  const me = state.me.id;
  const iAmPayee = view.payee === me;
  const payee = state.users[view.payee];
  const stateWords = (r: PayerRow) => {
    switch (r.state) {
      case "paid":
        return t("thread.pay.detail.paid", { time: format.clock(r.paidAt ?? 0) });
      case "received":
        return t("thread.pay.detail.received", { time: format.clock(r.answeredAt ?? 0) });
      case "missing":
        return t("thread.pay.detail.missing", { time: format.clock(r.answeredAt ?? 0) });
      case "declined":
        return t("thread.pay.chip.declined");
      default:
        return t("thread.pay.chip.due");
    }
  };
  const open = live && !settled(view);
  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6" data-pay-details>
      <div>
        <p className="text-[13px] font-medium text-muted-foreground">
          {card.type === "send" ? t("thread.pay.label.send") : view.split ? t("thread.pay.label.split", { count: view.rows.length }) : t("thread.pay.label.request")}
          {" · "}
          <span suppressHydrationWarning>{format.date(m.createdAt)}</span>
        </p>
        <p className={cn("mt-1 text-[36px] leading-none font-semibold tracking-[-0.025em] tabular-nums", view.cancelled && "line-through decoration-2 opacity-55")}>{money(view.total)}</p>
        {card.note && <p dir="auto" className="mt-1.5 text-[15.5px] [overflow-wrap:anywhere]">{card.note}</p>}
      </div>

      <section className="rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035] p-3.5">
        <p className="text-[12px] font-semibold text-muted-foreground">{t("thread.pay.payTo")}</p>
        <div className="mt-2 flex items-center gap-3">
          <Avatar name={payee?.name ?? payeeName} hue={payee?.hue ?? 0} photo={payee?.photo} size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold">{view.payee === me ? t("common.you") : payeeName}</span>
            {view.vpa ? <VpaLine vpa={view.vpa} className="text-[13.5px] text-muted-foreground" /> : <span className="block text-[13px] text-muted-foreground">{t("thread.pay.noIdYet")}</span>}
          </span>
        </div>
      </section>

      <section>
        <p className="px-1 pb-2 text-[12px] font-semibold text-muted-foreground">{card.type === "send" ? t("thread.pay.from") : t("thread.pay.who")}</p>
        <ul role="list" className="flex flex-col divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
          {view.rows.map((r) => {
            const u = state.users[r.id];
            return (
              <li key={r.id} className="flex items-center gap-3 px-3.5 py-2.5">
                <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-medium">{name(r.id)}</span>
                  <span className="block truncate text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {stateWords(r)}
                    {r.utr ? ` · ${t("thread.pay.utrShort", { utr: r.utr })}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-[14px] font-medium tabular-nums">{money(r.amount)}</span>
                {iAmPayee && live && ready && r.state !== "received" && (
                  <button
                    type="button"
                    onClick={() => (r.state === "paid" || r.state === "missing" ? onConfirm(r.id) : onAnswer(r.id, true))}
                    className="hit-area relative shrink-0 rounded-full bg-foreground/[0.07] px-2.5 py-1 text-[12px] font-semibold transition-colors hover:bg-foreground/[0.11]"
                  >
                    {r.state === "paid" || r.state === "missing" ? t("thread.pay.confirmShort") : t("thread.pay.markReceived")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {link && myRow && view.vpa && live && myRow.state !== "received" && (
        <section className="flex flex-col items-center gap-2.5 rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035] p-4">
          <div data-upi-qr data-upi-link={link} className="w-[188px] rounded-[20px] bg-[#fbf8f2] p-1.5">
            <QrPlate value={link} label={t("thread.pay.qr.label", { name: payeeName, amount: money(myRow.amount) })} />
          </div>
          <p className="text-center text-[13.5px] font-medium">{t("thread.pay.qr.scanShare", { amount: money(myRow.amount) })}</p>
        </section>
      )}

      <TrustNote vpa={myRow && live ? view.vpa : undefined} />

      {(myRow?.state === "paid" || (myRow?.state === "due" && card.type === "request") || (iAmPayee && card.type === "send" && open) || (maker && open)) && live && ready && (
        <div className="flex flex-col gap-1">
          {myRow?.state === "paid" && (
            <Button variant="ghost" className="w-full" onClick={onUnpaid}>{t("thread.pay.unpaid")}</Button>
          )}
          {myRow?.state === "due" && card.type === "request" && (
            <Button variant="ghost" className="w-full" onClick={onDecline}>{t("thread.pay.decline")}</Button>
          )}
          {iAmPayee && card.type === "send" && view.rows[0]?.state === "due" && (
            <Button variant="ghost" className="w-full" onClick={onDecline}>{t("thread.pay.declineSend")}</Button>
          )}
          {maker && open && (
            <Button variant="danger" className="w-full" onClick={onCancel}>
              <Trash2 size={16} aria-hidden />
              {card.type === "send" ? t("thread.pay.cancel.sendAction") : t("thread.pay.cancel.action")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// ----- Your UPI ID, as a form -----

// A UPI ID and the name shown with it. `initial` fills the form for a change. Shared by Settings → Payments, the request
// sheet and answering an ask.
function UpiIdForm({ initial, defaultName, locked, action, onSave, compact = false }: { initial: PayProfile | null; defaultName: string; locked: boolean; action: string; onSave: (p: { vpa: string; name: string }) => void; compact?: boolean }) {
  const { t } = useI18n();
  const [vpa, setVpa] = useState(initial?.vpa ?? "");
  const [name, setName] = useState(initial?.name || defaultName);
  const [tried, setTried] = useState(false);
  const clean = normalizeVpa(vpa);
  const valid = isVpa(clean);
  const save = () => {
    setTried(true);
    if (!valid) return;
    onSave({ vpa: clean, name: name.trim().slice(0, NAME_MAX) || defaultName });
  };
  return (
    <form
      className={cn("flex flex-col gap-3", !compact && "px-5 pt-0.5 pb-6")}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {locked && <p className="rounded-[16px] bg-foreground/[0.045] px-3.5 py-2.5 text-[13px] leading-relaxed text-muted-foreground">{t("settings.payments.lockedForm")}</p>}
      <label className="flex flex-col gap-1.5">
        <span className="px-1 text-[13px] font-medium text-muted-foreground">{t("settings.payments.idLabel")}</span>
        <input
          value={vpa}
          onChange={(e) => setVpa(e.target.value)}
          placeholder={t("settings.payments.idPlaceholder")}
          aria-invalid={tried && !valid}
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          dir="ltr"
          maxLength={120}
          className={cn("glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground", tried && !valid && "ring-2 ring-(--danger)/50")}
        />
      </label>
      {tried && !valid && <p role="alert" className="-mt-1 px-1 text-[13px] text-(--danger)">{t("settings.payments.idInvalid")}</p>}
      <label className="flex flex-col gap-1.5">
        <span className="px-1 text-[13px] font-medium text-muted-foreground">{t("settings.payments.nameLabel")}</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX}
          autoComplete="name"
          className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground"
        />
      </label>
      <p className="px-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("settings.payments.sealedNote")}</p>
      <Button type="submit" className="mt-1 w-full">{action}</Button>
    </form>
  );
}

// ----- Attach → Payment -----

type Mode = "request" | "send";
type SplitMode = "equal" | "custom";

// A known UPI ID for someone, from a card they sent you (a request carries the sender's own), or their answer on a send card
// (sealed under that card's key, so it is opened here). The newest wins. Only their own word counts.
async function knownIdOf(state: State, userId: Id): Promise<{ vpa: string; name: string } | null> {
  const cards = Object.values(state.messages)
    .flat()
    .filter((m) => m.kind === "payment" && !m.deleted && m.meta.pay)
    .sort((a, b) => b.createdAt - a.createdAt);
  for (const m of cards) {
    const card = readCard(m.meta.pay);
    if (!card) continue;
    if (card.type === "request" && m.senderId === userId && card.vpa) return { vpa: card.vpa, name: card.name ?? "" };
    const cipher = m.meta.payStates?.[userId];
    if (card.type === "send" && card.to === userId && cipher && typeof m.meta.key === "string") {
      const entry = readEntry(await openWith(m.meta.key, cipher));
      if (entry?.vpa) return { vpa: entry.vpa, name: entry.name ?? "" };
    }
  }
  return null;
}

export function PaymentSheet({ open, onClose, chat, onSend }: { open: boolean; onClose: () => void; chat: Chat; onSend: (meta: Meta) => Id | null }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.pay.sheetTitle")} bodyClassName="flex flex-col">
      <PaymentForm chat={chat} onClose={onClose} onSend={onSend} />
    </Sheet>
  );
}

// Mounted as the sheet opens, so each payment starts afresh.
function PaymentForm({ chat, onClose, onSend }: { chat: Chat; onClose: () => void; onSend: (meta: Meta) => Id | null }) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const money = useMoney();
  const name = useNames(state);
  const desktop = useIsDesktop();
  const profile = usePayProfile();
  const me = state.me.id;
  const group = chat.kind === "group";
  const others = useMemo(() => chat.memberIds.filter((id) => id !== me), [chat.memberIds, me]);
  const [mode, setMode] = useState<Mode>("request");
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  // Request: your UPI ID, from Settings → Payments unless changed here.
  const [editingId, setEditingId] = useState(false);
  const [vpaText, setVpaText] = useState("");
  const [nameText, setNameText] = useState(state.me.name);
  // Split (groups): who, and how.
  const [picked, setPicked] = useState<Id[]>(others);
  const [splitMode, setSplitMode] = useState<SplitMode>("equal");
  const [withMe, setWithMe] = useState(true);
  const [custom, setCustom] = useState<Record<Id, string>>({});
  // Send: who (in a group), and what is known of their UPI ID.
  const [payee, setPayee] = useState<Id | null>(group ? null : (others[0] ?? null));
  const [known, setKnown] = useState<{ for: Id; id: { vpa: string; name: string } | null } | null>(null);
  const [tried, setTried] = useState(false);

  // Looked up once per payee: a card that arrives meanwhile is picked up next time the sheet opens.
  const lookUpPayee = useEffectEvent((who: Id) => knownIdOf(state, who));
  useEffect(() => {
    if (!payee) return;
    let live = true;
    void lookUpPayee(payee).then((id) => {
      if (live) setKnown({ for: payee, id });
    });
    return () => {
      live = false;
    };
  }, [payee]);

  const saved = profile?.kind === "ready" ? profile.profile : null;
  const typingId = mode === "request" && (!saved || editingId);
  const myVpa = typingId ? normalizeVpa(vpaText) : (saved?.vpa ?? "");
  const myName = (typingId ? nameText.trim() : saved?.name) || state.me.name;
  const amount = parseRupees(amountText);

  // The request: each person's share, and the total asked.
  const shares = useMemo(() => {
    if (!group) return amount ? [{ id: others[0] ?? "", amount }] : [];
    if (splitMode === "custom") return picked.map((id) => ({ id, amount: parseRupees(custom[id] ?? "") ?? 0 }));
    return amount ? splitEvenly(amount, picked, withMe) : [];
  }, [group, amount, others, splitMode, picked, custom, withMe]);
  const asked = shares.reduce((n, s) => n + s.amount, 0);

  let problem: string | null = null;
  if (mode === "request") {
    if (group && picked.length === 0) problem = t("thread.pay.form.pickSomeone");
    else if (group && splitMode === "custom" && shares.some((s) => !shareFits(s.amount))) problem = t("thread.pay.form.shareRange", { min: money(MIN_SHARE_PAISE), max: money(MAX_SHARE_PAISE) });
    else if (!(group && splitMode === "custom") && amount === null) problem = t("thread.pay.form.enterAmount");
    else if (shares.some((s) => !shareFits(s.amount))) problem = group ? t("thread.pay.form.shareRange", { min: money(MIN_SHARE_PAISE), max: money(MAX_SHARE_PAISE) }) : t("thread.pay.form.range", { min: money(MIN_SHARE_PAISE), max: money(MAX_SHARE_PAISE) });
    else if (!isVpa(myVpa)) problem = t("settings.payments.idInvalid");
  } else {
    if (!payee) problem = t("thread.pay.form.pickPayee");
    else if (amount === null) problem = t("thread.pay.form.enterAmount");
    else if (!shareFits(amount)) problem = t("thread.pay.form.range", { min: money(MIN_SHARE_PAISE), max: money(MAX_SHARE_PAISE) });
  }

  const payeeId = mode === "send" && payee && known?.for === payee ? known.id : null;
  const lookingUp = mode === "send" && !!payee && known?.for !== payee;
  const cleanNote = note.trim().slice(0, NOTE_MAX);

  const sendRequest = () => {
    setTried(true);
    if (problem) return;
    const card: PayCard = { v: 1, type: "request", amount: asked, vpa: myVpa, name: myName };
    if (cleanNote) card.note = cleanNote;
    if (group) card.split = shares;
    const id = onSend({ pay: card, key: newKey() });
    if (!id) return;
    // A UPI ID typed here is kept for next time, unless one is saved and this was only for this request.
    if (typingId && !saved) void saveProfile(act, { v: 1, vpa: myVpa, name: myName, qr: false });
    onClose();
  };
  // Send money: the card goes into the chat, and when the payee's UPI ID is known the payment opens at once (a phone's UPI
  // app, from this very tap, or the QR code on a computer).
  const sendPayment = (e?: ReactMouseEvent<HTMLAnchorElement>) => {
    setTried(true);
    if (problem || !payee || amount === null || lookingUp) {
      e?.preventDefault();
      return;
    }
    const card: PayCard = { v: 1, type: "send", amount, to: payee };
    if (cleanNote) card.note = cleanNote;
    if (payeeId) {
      card.vpa = payeeId.vpa;
      card.name = payeeId.name;
    }
    const id = onSend({ pay: card, key: newKey() });
    if (!id) {
      e?.preventDefault();
      return;
    }
    if (payeeId) {
      const phone = canOpenUpiApps();
      if (!phone || inAndroidApp()) e?.preventDefault();
      justSent.set(id, phone ? "return" : "qr");
      if (inAndroidApp()) {
        // No UPI app on the phone: the card's Details has the QR code to scan from another phone.
        const link = upiLink({ vpa: payeeId.vpa, name: payeeId.name || name(payee), amount, note: cleanNote });
        void openUpiInApp(link, t("thread.pay.chooser")).then((r) => {
          if (r && !r.opened) toast(t("thread.pay.noAppToast"));
        });
      }
    }
    onClose();
  };

  const field = "glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground";
  const amountHint =
    mode === "request" && group
      ? splitMode === "equal" && amount && picked.length
        ? withMe
          ? t("thread.pay.form.eachWithYou", { each: money(shares[0]?.amount ?? 0), count: picked.length + 1 })
          : t("thread.pay.form.each", { each: money(shares[0]?.amount ?? 0), count: picked.length })
        : null
      : t("thread.pay.form.limit", { max: money(MAX_SHARE_PAISE) });

  const sendLink = mode === "send" && payeeId && payee && amount !== null && !problem ? upiLink({ vpa: payeeId.vpa, name: payeeId.name || name(payee), amount, note: cleanNote }) : null;

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 px-5 pb-5">
        <Segmented
          id="pay-mode"
          label={t("thread.pay.sheetTitle")}
          value={mode}
          onChange={(v) => {
            setMode(v);
            setTried(false);
          }}
          options={[
            { value: "request", label: t("thread.pay.form.request") },
            { value: "send", label: t("thread.pay.form.send") },
          ]}
        />

        {mode === "send" && group && (
          <section>
            <p className="px-1 pb-2 text-[13px] font-medium text-muted-foreground">{t("thread.pay.form.payWho")}</p>
            <div role="radiogroup" aria-label={t("thread.pay.form.payWho")} className="flex flex-wrap gap-2">
              {others.map((id) => {
                const u = state.users[id];
                const on = payee === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPayee(id)}
                    className={cn("flex h-10 items-center gap-2 rounded-full ps-1 pe-3.5 text-[14px] font-medium transition-colors", on ? "metal" : "glass hover:bg-foreground/[0.05]")}
                  >
                    <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={30} />
                    {u?.name.split(" ")[0] ?? t("common.unknown")}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {!(mode === "request" && group && splitMode === "custom") ? (
          <div className="flex flex-col items-center pt-2">
            <label dir="ltr" className="flex items-center justify-center gap-1.5">
              <span aria-hidden className={cn("text-[34px] leading-none font-semibold", amountText ? "text-foreground/70" : "text-foreground/25")}>₹</span>
              {/* The field is as wide as what is typed: an invisible copy of the text sizes the cell the field fills. */}
              <span className="inline-grid">
                <span aria-hidden className="invisible col-start-1 row-start-1 pe-0.5 text-[46px] leading-tight font-semibold tracking-[-0.02em] whitespace-pre tabular-nums">
                  {amountText || "0"}
                </span>
                <input
                value={amountText}
                onChange={(e) => setAmountText(groupTyped(e.target.value))}
                inputMode="decimal"
                placeholder="0"
                size={1}
                aria-label={mode === "request" && group ? t("thread.pay.form.total") : t("thread.pay.form.amount")}
                aria-invalid={tried && amount === null}
                autoFocus={desktop}
                data-pay-amount-input
                dir="ltr"
                className="col-start-1 row-start-1 w-full min-w-0 bg-transparent text-start text-[46px] leading-tight font-semibold tracking-[-0.02em] tabular-nums caret-foreground/60 outline-none placeholder:text-foreground/25"
              />
              </span>
            </label>
            {/* Always a line high, so nothing under it (the split's switch) jumps as the hint comes and goes. */}
            <p className="mt-0.5 min-h-5 text-[13px] text-muted-foreground">{amountHint}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center pt-2">
            <p className="text-[13px] text-muted-foreground">{t("thread.pay.form.total")}</p>
            <p className="text-[40px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{money(asked)}</p>
          </div>
        )}

        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("thread.pay.form.notePlaceholder")}
          aria-label={t("thread.pay.form.note")}
          maxLength={NOTE_MAX}
          className={field}
        />

        {mode === "request" && group && (
          <section className="rounded-[22px] border border-foreground/[0.07] bg-foreground/[0.035] p-3">
            <div className="flex items-center justify-between gap-3 px-1 pb-2.5">
              <span className="text-[14px] font-semibold">{t("thread.pay.form.splitWith")}</span>
              <button
                type="button"
                onClick={() => setPicked(picked.length === others.length ? [] : others)}
                className="text-[13px] font-semibold text-muted-foreground hover:text-foreground"
              >
                {picked.length === others.length ? t("thread.pay.form.none") : t("thread.pay.form.all")}
              </button>
            </div>
            <Segmented
              id="pay-split"
              label={t("thread.pay.form.splitWith")}
              value={splitMode}
              onChange={(v) => {
                if (v === "custom") {
                  // Custom starts from the equal shares, so only the ones that differ need typing.
                  const start: Record<Id, string> = {};
                  for (const s of shares) start[s.id] = typedOf(s.amount);
                  setCustom(start);
                }
                setSplitMode(v);
              }}
              options={[
                { value: "equal", label: t("thread.pay.form.equally") },
                { value: "custom", label: t("thread.pay.form.custom") },
              ]}
            />
            {splitMode === "equal" && (
              <div className="mt-2 flex items-center justify-between gap-3 px-1 py-1.5">
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium">{t("thread.pay.form.withMe")}</span>
                  <span className="block text-[12.5px] leading-snug text-muted-foreground">{t("thread.pay.form.withMeSub")}</span>
                </span>
                <Switch checked={withMe} onChange={setWithMe} label={t("thread.pay.form.withMe")} />
              </div>
            )}
            <ul role="list" className="mt-1.5 flex flex-col">
              {others.map((id) => {
                const u = state.users[id];
                const on = picked.includes(id);
                const share = shares.find((s) => s.id === id);
                return (
                  <li key={id} className="flex min-h-12 items-center gap-3 px-1">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      aria-label={u?.name ?? t("common.unknown")}
                      onClick={() => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : others.filter((x) => x === id || list.includes(x))))}
                      className="flex min-w-0 flex-1 items-center gap-3 text-start"
                    >
                      <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] transition-colors", on ? "metal border-transparent" : "border-foreground/30")}>
                        <Tick on={on} size={13} />
                      </span>
                      <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={30} />
                      <span className="min-w-0 flex-1 truncate text-[14.5px]">{u?.name ?? t("common.unknown")}</span>
                    </button>
                    {on && splitMode === "custom" ? (
                      <label className="glass flex h-9 w-[104px] shrink-0 items-center gap-0.5 rounded-xl px-2.5">
                        <span aria-hidden className="text-[14px] text-muted-foreground">₹</span>
                        <input
                          value={custom[id] ?? ""}
                          onChange={(e) => setCustom((c) => ({ ...c, [id]: groupTyped(e.target.value) }))}
                          inputMode="decimal"
                          placeholder="0"
                          dir="ltr"
                          aria-label={t("thread.pay.form.shareOf", { name: u?.name ?? "" })}
                          className="min-w-0 flex-1 bg-transparent text-end text-[14.5px] tabular-nums outline-none"
                        />
                      </label>
                    ) : (
                      <span className={cn("shrink-0 text-[14px] tabular-nums", on ? "font-medium" : "text-muted-foreground")}>{on && share ? money(share.amount) : "—"}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {mode === "request" && (
          <section className="rounded-[22px] border border-foreground/[0.07] bg-foreground/[0.035] p-3">
            <p className="px-1 pb-2 text-[12px] font-semibold text-muted-foreground">{t("thread.pay.form.paidTo")}</p>
            {profile === null ? (
              <div className="flex h-12 items-center justify-center"><Spinner /></div>
            ) : typingId ? (
              <div className="flex flex-col gap-2.5">
                {profile.kind === "locked" && <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("settings.payments.lockedForm")}</p>}
                <input
                  value={vpaText}
                  onChange={(e) => setVpaText(e.target.value)}
                  placeholder={t("settings.payments.idPlaceholder")}
                  aria-label={t("settings.payments.idLabel")}
                  aria-invalid={tried && !isVpa(myVpa)}
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  dir="ltr"
                  maxLength={120}
                  className={cn(field, tried && !isVpa(myVpa) && "ring-2 ring-(--danger)/50")}
                />
                <input value={nameText} onChange={(e) => setNameText(e.target.value)} aria-label={t("settings.payments.nameLabel")} placeholder={t("settings.payments.nameLabel")} maxLength={NAME_MAX} className={field} />
                {!saved && <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("thread.pay.form.savedForNext")}</p>}
              </div>
            ) : (
              <div className="flex items-center gap-3 px-1">
                <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07]"><AtSign size={17} strokeWidth={1.8} aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <bdi dir="ltr" data-my-vpa className="block truncate text-[15px] font-semibold">{saved?.vpa}</bdi>
                  <span className="block truncate text-[12.5px] text-muted-foreground">{saved?.name || state.me.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVpaText(saved?.vpa ?? "");
                    setNameText(saved?.name || state.me.name);
                    setEditingId(true);
                  }}
                  className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  {t("thread.pay.form.change")}
                </button>
              </div>
            )}
          </section>
        )}

        {mode === "send" && payee && (
          <section className="rounded-[22px] border border-foreground/[0.07] bg-foreground/[0.035] p-3.5" data-pay-send-to>
            <p className="pb-1.5 text-[12px] font-semibold text-muted-foreground">{t("thread.pay.payTo")}</p>
            {lookingUp ? (
              <div className="flex h-10 items-center"><Spinner /></div>
            ) : payeeId ? (
              <p className="text-[14px] leading-relaxed">
                <span className="font-semibold">{state.users[payee]?.name ?? name(payee)}</span>
                {" · "}
                <bdi dir="ltr" className="font-medium">{payeeId.vpa}</bdi>
                <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{t("thread.pay.form.idFromCard", { name: name(payee) })}</span>
              </p>
            ) : (
              <p className="text-[13.5px] leading-relaxed text-muted-foreground">{t("thread.pay.form.noIdKnown", { name: name(payee) })}</p>
            )}
          </section>
        )}

        <p className="px-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("thread.pay.form.footnote")}</p>
      </div>

      <div className="sticky bottom-0 border-t border-foreground/[0.08] bg-[color-mix(in_oklab,var(--background)_70%,transparent)] px-5 py-3 backdrop-blur-xl">
        {tried && problem && <p role="alert" className="pb-2 text-center text-[13px] text-(--danger)">{problem}</p>}
        {mode === "request" ? (
          <Button className="w-full" onClick={sendRequest} disabled={profile === null}>
            <IndianRupee size={16} aria-hidden />
            {asked > 0 && !problem ? t("thread.pay.form.requestAmount", { amount: money(asked) }) : t("thread.pay.form.requestAction")}
          </Button>
        ) : sendLink && canOpenUpiApps() && !inAndroidApp() ? (
          <a href={sendLink} data-pay-link onClick={sendPayment} className="hit-area metal-sheen relative inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[transform,filter] duration-base active:scale-[0.97]">
            <IndianRupee size={16} aria-hidden />
            {t("thread.pay.form.payAmount", { amount: money(amount ?? 0) })}
          </a>
        ) : (
          <Button className="w-full" onClick={() => sendPayment()} disabled={lookingUp}>
            {payee && !lookingUp && !payeeId ? <AtSign size={16} aria-hidden /> : <IndianRupee size={16} aria-hidden />}
            {payee && !lookingUp && !payeeId
              ? t("thread.pay.form.askId", { name: name(payee) })
              : amount !== null && !problem
                ? t("thread.pay.form.payAmount", { amount: money(amount) })
                : t("thread.pay.form.payAction")}
          </Button>
        )}
      </div>
    </>
  );
}

// ----- Settings → Payments -----

export function PaymentsSettings() {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const profile = usePayProfile();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const saved = profile?.kind === "ready" ? profile.profile : null;
  const save = async (p: { vpa: string; name: string }) => {
    const ok = await saveProfile(act, { v: 1, vpa: p.vpa, name: p.name, qr: saved?.qr ?? false });
    if (ok) {
      setEditing(false);
      toast(t("settings.payments.saved"));
    } else {
      toast(t("settings.payments.cantSave"));
    }
  };
  // Your own UPI QR code, as UPI apps make it: your UPI ID and name, with no amount, so whoever scans it types one.
  const qrLink = saved ? upiLink({ vpa: saved.vpa, name: saved.name || state.me.name }) : null;
  return (
    <div className="px-4 pb-10 md:px-8" data-payments-settings>
      {profile === null ? (
        <div className="flex justify-center py-10"><Spinner /></div>
      ) : profile.kind === "none" ? (
        <section className="glass mb-6 flex flex-col items-center gap-3 rounded-[24px] px-6 py-7 text-center">
          <span className="metal grid size-14 place-items-center rounded-[18px]"><IndianRupee size={26} strokeWidth={1.9} aria-hidden /></span>
          <p className="text-[18px] font-semibold tracking-tight">{t("settings.payments.emptyTitle")}</p>
          <p className="max-w-[40ch] text-[14px] leading-relaxed text-muted-foreground">{t("settings.payments.emptyBody")}</p>
          <Button className="mt-1" onClick={() => setEditing(true)}>{t("settings.payments.add")}</Button>
        </section>
      ) : profile.kind === "locked" ? (
        <Group title={t("settings.payments.yourId")} note={t("settings.payments.lockedNote")}>
          <Row icon={AtSign} title={t("settings.payments.lockedTitle")} subtitle={t("settings.payments.lockedSub")} chevron={false} />
        </Group>
      ) : (
        <>
          <Group title={t("settings.payments.yourId")} note={t("settings.payments.idNote")}>
            <Row
              icon={AtSign}
              title={<bdi dir="ltr" data-saved-vpa>{saved?.vpa}</bdi>}
              subtitle={t("settings.payments.shownAs", { name: saved?.name || state.me.name })}
              onClick={() => setEditing(true)}
            />
            <Row
              icon={QrCode}
              title={t("settings.payments.showQr")}
              subtitle={t("settings.payments.showQrSub")}
              chevron={false}
              trailing={
                <Switch
                  checked={!!saved?.qr}
                  label={t("settings.payments.showQr")}
                  onChange={(qr) => {
                    if (saved) void saveProfile(act, { ...saved, qr });
                  }}
                />
              }
            />
          </Group>
          {saved?.qr && qrLink && (
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass mb-6 flex flex-col items-center gap-3 rounded-[24px] px-6 py-6 text-center"
              data-my-upi-qr
            >
              <div data-upi-qr data-upi-link={qrLink} className="w-[220px] rounded-[22px] bg-[#fbf8f2] p-2 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.4),inset_0_0_0_1px_rgb(31_29_26/0.06)]">
                <QrPlate value={qrLink} label={t("settings.payments.qrLabel", { name: saved.name || state.me.name })} />
              </div>
              <div>
                <p className="text-[16px] font-semibold">{saved.name || state.me.name}</p>
                <bdi dir="ltr" className="text-[14px] text-muted-foreground">{saved.vpa}</bdi>
              </div>
              <p className="text-[13px] text-muted-foreground">{t("settings.payments.qrScan")}</p>
            </motion.section>
          )}
          <Group>
            <Row icon={Trash2} title={t("settings.payments.remove")} danger chevron={false} onClick={() => setRemoving(true)} />
          </Group>
        </>
      )}
      <Group title={t("settings.payments.howTitle")} plain className="mb-0">
        <div className="flex flex-col gap-2.5 rounded-[22px] border border-foreground/[0.07] bg-foreground/[0.035] px-4 py-3.5 text-[13.5px] leading-relaxed text-muted-foreground">
          <p>{t("settings.payments.how1")}</p>
          <p>{t("settings.payments.how2")}</p>
          <p>{t("settings.payments.how3")}</p>
        </div>
      </Group>
      <Sheet open={editing} onClose={() => setEditing(false)} title={saved ? t("settings.payments.change") : t("settings.payments.add")}>
        <UpiIdForm initial={saved} defaultName={state.me.name} locked={false} action={t("common.save")} onSave={(p) => void save(p)} />
      </Sheet>
      <ConfirmSheet
        state={
          removing
            ? {
                title: t("settings.payments.removeTitle"),
                body: t("settings.payments.removeBody"),
                label: t("settings.payments.remove"),
                danger: true,
                run: () => act({ type: "settings", patch: { payCipher: "" } }),
              }
            : null
        }
        onClose={() => setRemoving(false)}
      />
    </div>
  );
}

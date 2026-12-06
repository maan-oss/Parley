"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowRightLeft, Check, ChevronDown, LogOut, UserMinus, UserPlus, X } from "lucide-react";
import { activeAccount, removeAccountHere, signOutAllHere, switchAccount } from "@/app/actions";
import { announceSpace, dropRetired, forgetAllSpaces, knownAccounts, retireSpace } from "@/lib/account-space";
import { arrivalFor, keepArrival, type Arrival } from "@/lib/switch-veil";
import { forgetDevice } from "@/lib/e2e/client";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { rootScreen, useApp, useCallView, useGroupView } from "./provider";
import { Avatar, Folding, IconButton, PopBadge, Sheet, sheetSpring, settleSpring, fade, useIsDesktop, useTouchScreen, usePrefersReducedMotion } from "./ui";
import { SwitchVeil } from "./switch-veil";
import { disablePush, joinBrowserAlerts } from "./push";
import { useI18n } from "./i18n";
import { openAccounts, publishAccounts, refreshAccounts, setAccountsOpen, useAccountsOpen, useDeviceAccounts, useOtherAccounts, type DeviceAccount } from "./accounts-store";

// More than one account on this phone or browser: up to five (WhatsApp allows two). The sessions live in one httpOnly cookie
// (lib/server/wallet.ts), and each account's things on this device are kept under names of its own (lib/account-space.ts).
// These are the screens: the Accounts sheet (from the profile card in Settings, or a long press on the Settings tab or on your
// photo in the rail, accounts-store.tsx), adding an account without signing out of this one, switching (a short spring cross-fade
// with the photo moving, switch-veil.tsx), removing an account from this device, and signing out of all of them.

// ----- Switching -----

interface Switching {
  arrival: Arrival;
  from: DOMRect | null;
  to: string;
  // Whether the server has made the account active.
  ready: Promise<boolean>;
}
let switching: Switching | null = null;
const switchListeners = new Set<() => void>();
function setSwitching(next: Switching | null) {
  switching = next;
  for (const l of switchListeners) l();
}
function useSwitching() {
  return useSyncExternalStore(
    (cb) => {
      switchListeners.add(cb);
      return () => switchListeners.delete(cb);
    },
    () => switching,
    () => null,
  );
}

// Starts a switch into `account`: the veil comes up while the server makes it active, then the page loads into it at `to`.
// `ready` is passed when the account is active already (one just signed in, or the next one after a removal).
function beginSwitch(account: Pick<DeviceAccount, "id" | "name" | "handle" | "hue" | "photo">, from: DOMRect | null, to: string, ready?: Promise<boolean>) {
  if (switching) return;
  const answer = ready ?? switchAccount(account.id).then((r) => r.ok, () => false);
  setSwitching({ arrival: arrivalFor(account), from, to, ready: answer });
}

// The page leaves for the account the veil shows, once the server has made it active. A refusal (the account was signed out
// meanwhile) takes the veil down again.
async function finishSwitch(s: Switching, onRefused: () => void) {
  const ok = await s.ready;
  if (!ok) {
    setSwitching(null);
    onRefused();
    return;
  }
  keepArrival(s.arrival);
  await announceSpace(s.arrival.id, true);
  window.location.replace(s.to);
}

// ----- The host: mounted once, in the app's frame (shell.tsx) -----

// The sign-in screen is loaded only when an account is being added.
const AuthScreen = dynamic(() => import("./auth-screen").then((m) => m.AuthScreen), { ssr: false });

export function AccountsHost() {
  const { state, toast } = useApp();
  const { t, errorText } = useI18n();
  const me = state.me;
  const open = useAccountsOpen();
  const s = useSwitching();
  const [adding, setAdding] = useState(false);
  const list = useDeviceAccounts();
  const many = (list?.accounts.length ?? 0) > 1;

  // Once the app has settled: what an earlier page left to delete goes (an account removed from this device), and the list is
  // brought up to date where there is more than one account to list (one account alone asks only once, and when the sheet
  // opens). The service worker hears which account is active from the provider, as the app opens.
  const keptMany = list ? list.accounts.length > 1 : null;
  useEffect(() => {
    if (me.guest) return;
    const later = window.setTimeout(() => {
      void dropRetired();
      if (keptMany !== false || knownAccounts().length > 1) void refreshAccounts();
    }, 1500);
    return () => window.clearTimeout(later);
    // Only as the app opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.guest]);

  // With more than one account here, the others' counts stay fresh: when the page comes back into view, and every minute while it
  // is in view. Their alerts reach the service worker, not this page. An account that wants alerts also takes the browser's,
  // when another account here has turned them on.
  const n = state.settings.notifications;
  const wantsAlerts = n.messages || n.groups || n.calls;
  useEffect(() => {
    if (!many) return;
    if (wantsAlerts) void joinBrowserAlerts();
    const onView = () => {
      if (document.visibilityState === "visible") void refreshAccounts();
    };
    const every = window.setInterval(onView, 60_000);
    document.addEventListener("visibilitychange", onView);
    return () => {
      window.clearInterval(every);
      document.removeEventListener("visibilitychange", onView);
    };
  }, [many, wantsAlerts]);

  // The new account is active on the server already; the page follows it, the veil rising from the middle of the screen.
  const added = (created: boolean) => {
    void activeAccount().then((who) => {
      if (!who) return void window.location.replace("/welcome");
      beginSwitch(who, null, created ? "/setup" : "/chats", Promise.resolve(true));
    });
  };

  return (
    <>
      <AccountsSheet
        open={open}
        onClose={() => setAccountsOpen(false)}
        onAdd={() => {
          setAccountsOpen(false);
          setAdding(true);
        }}
      />
      <AnimatePresence>{adding && !s && <AddAccountLayer key="add" onClose={() => setAdding(false)} onAdded={added} />}</AnimatePresence>
      {s && (
        <SwitchVeil
          arrival={s.arrival}
          from={s.from}
          label={t("settings.accounts.switching", { name: s.arrival.name })}
          onShown={() =>
            void finishSwitch(s, () => {
              toast(errorText({ error: "", code: "accounts.notHere" }));
              void refreshAccounts();
            })
          }
        />
      )}
    </>
  );
}

// ----- The sheet -----

// A row's light, held or under the pointer, fills the whole row from edge to edge of the card: the row doesn't shrink as it is
// pressed (a smaller row left its light short of the card's edges, and drew it in as the finger held).
const ROW_BASE = "focus-inset flex w-full items-center gap-3.5 text-start";
const ROW = `${ROW_BASE} transition-[background-color] duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]`;
const COUNT = "grid h-[21px] min-w-[21px] shrink-0 place-items-center rounded-full bg-(--badge) px-1.5 text-[11.5px] font-bold text-(--badge-text) tabular-nums";

function AccountsSheet({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: () => void }) {
  const { state, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const list = useDeviceAccounts();
  const call = useCallView();
  const group = useGroupView();
  const desktop = useIsDesktop();
  // Where the switch is kept: your photo in a computer's sidebar (a right-click) or a tablet's (touched and held), or the
  // phone's Settings tab.
  const touch = useTouchScreen();
  const me = state.me;
  // One sheet, never one over another: a row's ⋯ opens its actions under it, and a removal is asked inside the sheet, which
  // turns to the question and back.
  const [opened, setOpened] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setOpened(null);
      setConfirm(null);
    }
  }
  const [busy, setBusy] = useState(false);
  // Until the server's list arrives, this account alone: it is certainly here.
  const accounts: DeviceAccount[] = list?.accounts.length ? list.accounts : [{ id: me.id, name: me.name, handle: me.handle, hue: me.hue, photo: me.photo, unread: 0, active: true }];
  const many = accounts.length > 1;
  const refused = list?.addRefused ?? null;

  const pick = (account: DeviceAccount, row: Element | null) => {
    // This account's own row opens what can be done with it, as its arrow does: anywhere on the row, not just the arrow.
    if (account.id === me.id) {
      haptic("light");
      return setOpened((o) => (o === account.id ? null : account.id));
    }
    // A call belongs to the account it was made in; switching would end it.
    if (call.phase !== "idle" || group.phase !== "idle") return toast(t("settings.accounts.inCall"));
    haptic("light");
    beginSwitch(account, row?.querySelector("[data-avatar]")?.getBoundingClientRect() ?? null, rootScreen());
    onClose();
  };

  // Removing the active account is its sign-out here: this browser forgets its device and everything it read, and the page loads
  // into the next account (or the welcome screen when none is left). Another account's things go at once.
  const remove = async (account: DeviceAccount) => {
    if (busy) return;
    setBusy(true);
    try {
      if (account.id === me.id) {
        // The alerts of the account leaving stop first; the push service can be slow, so this waits a few seconds at most.
        await Promise.race([disablePush().catch(() => {}), new Promise<void>((done) => setTimeout(done, 4000))]);
        const out = await removeAccountHere(account.id);
        if (!out.ok) return toast(errorText(out));
        await forgetDevice().catch(() => {});
        await retireSpace(account.id, false);
        const next = out.next ? (accounts.find((a) => a.id === out.next) ?? (await activeAccount().catch(() => null))) : null;
        if (!next) {
          await forgetAllSpaces().catch(() => {});
          publishAccounts(null);
          return void window.location.replace("/welcome");
        }
        onClose();
        beginSwitch(next, null, "/chats", Promise.resolve(true));
        return;
      }
      const out = await removeAccountHere(account.id);
      if (!out.ok) return toast(errorText(out));
      await retireSpace(account.id, true);
      toast(t("settings.accounts.removed", { name: account.name }));
      await refreshAccounts();
    } finally {
      setBusy(false);
    }
  };

  const signOutAll = async () => {
    setBusy(true);
    await Promise.race([disablePush(true).catch(() => {}), new Promise<void>((done) => setTimeout(done, 4000))]);
    await signOutAllHere().catch(() => undefined);
    await forgetDevice().catch(() => {});
    await forgetAllSpaces().catch(() => {});
    publishAccounts(null);
    window.location.replace("/welcome");
  };

  const askRemove = (account: DeviceAccount) =>
    setConfirm({
      title: t("settings.accounts.removeTitle", { name: account.name }),
      body: t("settings.accounts.removeBody"),
      label: t("settings.accounts.removeAction"),
      danger: true,
      run: () => void remove(account),
    });

  const rowOf = (a: DeviceAccount) => document.querySelector(`[data-account-row="${CSS.escape(a.id)}"]`);
  const still = usePrefersReducedMotion();
  const turn = still ? { duration: 0.15 } : settleSpring;

  return (
    <Sheet open={open} onClose={confirm ? () => setConfirm(null) : onClose} title={confirm ? confirm.title : t("settings.accounts.title")}>
      <AnimatePresence mode="popLayout" initial={false}>
        {confirm ? (
          <motion.div
            key="confirm"
            data-accounts-confirm
            initial={still ? { opacity: 0 } : { opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={still ? { opacity: 0 } : { opacity: 0, x: 40 }}
            transition={turn}
            className="flex flex-col px-5 pb-6"
          >
            <p className="text-[14.5px] leading-relaxed text-muted-foreground">{confirm.body}</p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setConfirm(null)} className="glass h-12 rounded-full text-[15.5px] font-semibold transition-transform duration-fast active:scale-[0.96]">
                {t("common.cancel")}
              </button>
              <button
                type="button"
                disabled={busy}
                aria-busy={busy || undefined}
                onClick={() => {
                  const run = confirm.run;
                  setConfirm(null);
                  run();
                }}
                className={cn("h-12 rounded-full text-[15.5px] font-semibold transition-transform duration-fast active:scale-[0.96] disabled:opacity-50", confirm.danger ? "danger-metal" : "metal")}
              >
                {confirm.label}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={still ? { opacity: 0 } : { opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={still ? { opacity: 0 } : { opacity: 0, x: -40 }}
            transition={turn}
            className="flex flex-col px-4 pb-5 md:px-5"
          >
            <ul className="glass inset-rows overflow-hidden rounded-[22px]">
              {accounts.map((a, i) => {
                const actionsOpen = opened === a.id;
                return (
                  <motion.li key={a.id} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={{ ...settleSpring, delay: Math.min(i, 5) * 0.03 }} className="relative flex flex-col">
                    {/* The light is the whole row's, the arrow's end included, as one row; the arrow keeps its own round light. */}
                    <div className="flex items-center transition-[background-color] duration-fast hover:bg-foreground/[0.065] has-[>button[data-account-row]:active]:bg-foreground/[0.07]">
                      <button
                        type="button"
                        data-account-row={a.id}
                        data-account-handle={a.handle}
                        aria-current={a.id === me.id ? "true" : undefined}
                        aria-expanded={a.id === me.id ? actionsOpen : undefined}
                        onClick={(e) => pick(a, e.currentTarget)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setOpened(a.id);
                        }}
                        className={cn(ROW_BASE, "min-h-[64px] min-w-0 flex-1 py-2.5 ps-4")}
                      >
                        <span className="relative">
                          <Avatar name={a.name} hue={a.hue} photo={a.photo} size={44} />
                          {a.id === me.id && (
                            <span aria-hidden className="absolute -end-0.5 -bottom-0.5 grid size-[18px] place-items-center rounded-full bg-foreground text-background ring-2 ring-(--glass-strong)">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15.5px] leading-snug font-semibold">
                            <bdi>{a.name}</bdi>
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                            <bdi dir="ltr">@{a.handle}</bdi>
                            {a.id === me.id && <span> · {t("settings.accounts.inUse")}</span>}
                          </span>
                        </span>
                        <PopBadge show={a.id !== me.id && a.unread > 0} value={a.unread} data-account-unread={a.handle} label={t("settings.accounts.unread", { count: a.unread })} className={COUNT}>
                          {a.unread > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(a.unread)}
                        </PopBadge>
                      </button>
                      <IconButton
                        label={t("settings.accounts.more", { name: a.name })}
                        icon={ChevronDown}
                        tone="ghost"
                        aria-expanded={actionsOpen}
                        className={cn("ms-1 me-2 text-muted-foreground [&>svg]:transition-transform [&>svg]:duration-[340ms] [&>svg]:ease-[cubic-bezier(0.32,0.72,0,1)]", actionsOpen && "text-foreground [&>svg]:rotate-180")}
                        onClick={() => setOpened(actionsOpen ? null : a.id)}
                      />
                    </div>
                    {/* The row's actions open under it, in the same card: no second sheet over this one. They open to their height
                        as they fade in, and fold away the same way, and the sheet grows and shrinks with them in the same frames
                        (Folding marks itself while it moves, and the sheet follows it exactly), so the buttons appearing and the
                        sheet making room for them are one movement, with the arrow turning over the same time. */}
                    <Folding show={actionsOpen} id={`actions-${a.id}`}>
                      <div data-account-actions={a.handle} className="flex gap-2 px-4 pt-0.5 pb-3.5">
                        {a.id !== me.id && (
                          <button
                            type="button"
                            onClick={() => pick(a, rowOf(a))}
                            className="glass-strong flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[14px] font-semibold transition-transform duration-fast active:scale-[0.96]"
                          >
                            <ArrowRightLeft size={16} aria-hidden className="shrink-0" />
                            <span className="truncate">{t("settings.accounts.switchTo")}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => askRemove(a)}
                          className="flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-(--danger)/12 px-3 text-[14px] font-semibold text-(--danger) transition-transform duration-fast active:scale-[0.96]"
                        >
                          <UserMinus size={16} aria-hidden className="shrink-0" />
                          <span className="truncate">{t("settings.accounts.remove")}</span>
                        </button>
                      </div>
                    </Folding>
                  </motion.li>
                );
              })}
              <li>
                <button type="button" data-accounts-add onClick={onAdd} disabled={!!refused} className={cn(ROW, "min-h-[60px] px-4 py-3 disabled:pointer-events-none")}>
                  <span className={cn("grid size-11 shrink-0 place-items-center rounded-full border border-dashed border-foreground/25", refused && "opacity-50")}>
                    <UserPlus size={20} strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[15.5px] leading-snug font-medium", refused && "text-muted-foreground")}>{t("settings.accounts.add")}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{refused ? errorText(refused) : undefined}</span>
                  </span>
                </button>
              </li>
            </ul>
            <p className="px-4 pt-2.5 text-[13px] leading-snug text-muted-foreground">{t(!desktop ? "settings.accounts.holdPhone" : touch ? "settings.accounts.holdTablet" : "settings.accounts.holdDesktop")}</p>
            {many && (
              <div className="glass mt-5 overflow-hidden rounded-[22px]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    setConfirm({
                      title: t("settings.accounts.signOutAllTitle"),
                      body: t("settings.accounts.signOutAllBody"),
                      label: t("settings.accounts.signOutAllAction"),
                      danger: true,
                      run: () => void signOutAll(),
                    })
                  }
                  className={cn(ROW, "min-h-[56px] px-4 py-3 text-(--danger) disabled:opacity-50")}
                >
                  <span className="grid h-9 w-6 shrink-0 place-items-center">
                    <LogOut size={22} strokeWidth={1.8} aria-hidden className="rtl:-scale-x-100" />
                  </span>
                  <span className="text-[15.5px] font-medium">{t("settings.accounts.signOutAll")}</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  );
}

// ----- Adding an account -----

// The sign-in and create-account screen over the app, without signing this account out. The app stays as it is under it until
// the new account is in; then the page switches to it.
function AddAccountLayer({ onClose, onAdded }: { onClose: () => void; onAdded: (created: boolean) => void }) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const reduce = usePrefersReducedMotion();
  // Once the new account exists and its recovery code shows, the only way on is past the code: Close and Escape go.
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, locked]);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t("settings.accounts.addTitle")}
      data-accounts-adding
      className="app-canvas fixed inset-0 z-[60] flex flex-col"
      initial={reduce ? { opacity: 0 } : desktop ? { opacity: 0, scale: 0.985 } : { transform: "translateY(100%)" }}
      animate={reduce ? { opacity: 1 } : desktop ? { opacity: 1, scale: 1 } : { transform: "translateY(0%)" }}
      exit={reduce ? { opacity: 0 } : desktop ? { opacity: 0, scale: 0.99, transition: fade } : { transform: "translateY(100%)", transition: settleSpring }}
      transition={reduce || desktop ? fade : sheetSpring}
    >
      <header className="flex shrink-0 items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-1 md:px-5 md:pt-4">
        {locked ? <span aria-hidden className="size-10 shrink-0" /> : <IconButton label={t("common.close")} icon={X} tone="ghost" onClick={onClose} />}
        <h2 className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-tight">{t("settings.accounts.addTitle")}</h2>
      </header>
      <AuthScreen adding={{ onAdded, onCode: () => setLocked(true) }} />
    </motion.div>
  );
}

// ----- Settings: the row under the profile card -----

// The other accounts here (their photos and what is unread in them), or Add account when this is the only one.
export function AccountsCardRow() {
  const { state } = useApp();
  const { t, format } = useI18n();
  const { count, unread, others } = useOtherAccounts(state.me.id);
  return (
    <button type="button" onClick={openAccounts} data-accounts-open className="focus-inset flex min-h-[52px] w-full items-center gap-3 border-t border-foreground/[0.07] px-5 py-2.5 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
      {count > 1 ? (
        <span className="flex shrink-0 -space-x-2" aria-hidden>
          {others.slice(0, 3).map((a) => (
            <span key={a.id} className="rounded-full ring-2 ring-(--glass)">
              <Avatar name={a.name} hue={a.hue} photo={a.photo} size={26} />
            </span>
          ))}
        </span>
      ) : (
        <span className="grid size-[26px] shrink-0 place-items-center rounded-full border border-dashed border-foreground/30" aria-hidden>
          <UserPlus size={14} strokeWidth={2} />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">{count > 1 ? t("settings.accounts.switch") : t("settings.accounts.add")}</span>
      <PopBadge show={unread > 0} value={unread} label={t("settings.accounts.othersUnread", { count: unread })} className={COUNT}>
        {unread > 99 ? t("chats.nav.badgeMax", { count: 99 }) : format.number(unread)}
      </PopBadge>
      <ChevronDown size={18} aria-hidden className="-me-1 shrink-0 text-muted-foreground/70" />
    </button>
  );
}

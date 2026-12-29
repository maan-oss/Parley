"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { spaced } from "@/lib/account-space";
import { keepTipRoom, releaseTipRoom } from "@/lib/tip-room";
import { openAccounts, useOtherAccounts } from "./accounts-store";
import { PasskeysSheet, TwoStepSheet, useSecurityStatus } from "./account-security";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { StepScene, type SceneName } from "./step-scene";
import { formatFree, useStorageRoom } from "./storage-low";
import { Button, IconButton, spring } from "./ui";

// The card at the top of Settings: the one thing most worth doing next, with its picture and its button. Storage running out
// comes first, then a second code at sign-in, a chat backup, a passkey and another account. Only what is really missing is
// offered, one at a time. Put away, a card doesn't come back (storage does after a week), and the next waits a day.
// The answers take a moment to come, and a card arriving then would push the rows down under a finger. So the card is chosen
// for the next time Settings opens, and one chosen before is there from the first drawing.
type Tip = "storage" | "twoStep" | "backup" | "passkey" | "account";
const PICTURE: Record<Tip, SceneName> = { storage: "storage", twoStep: "lock", backup: "backup", passkey: "passkey", account: "account" };
const KEY = "parley.settingsTips";
const DAY = 86_400_000;
type Kept = { gone: Partial<Record<Tip, number>>; backup?: boolean; next?: Tip | null };

function read(): Kept {
  try {
    const v = JSON.parse(localStorage.getItem(spaced(KEY)) ?? "{}") as Partial<Kept>;
    return { gone: v.gone && typeof v.gone === "object" ? v.gone : {}, backup: v.backup === true, next: v.next && v.next in PICTURE ? v.next : null };
  } catch {
    return { gone: {} };
  }
}
function keep(next: Kept) {
  try {
    localStorage.setItem(spaced(KEY), JSON.stringify(next));
  } catch {
    // Storage is blocked: the card is away until the page loads again.
  }
}

const never = () => () => undefined;

export function SettingsTip() {
  const { state } = useApp();
  // A guest has nothing here to set up.
  return state.me.guest ? null : <Card key={state.me.id} />;
}

function Card() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { state } = useApp();
  const sec = useSecurityStatus();
  const room = useStorageRoom();
  const alone = useOtherAccounts(state.me.id).count === 1;
  const passkeysWork = useSyncExternalStore(never, browserSupportsWebAuthn, () => false);
  const [kept, setKept] = useState(read);
  const [now] = useState(() => Date.now());
  const [chosen] = useState(() => read().next ?? null);
  const card = useRef<HTMLElement>(null);
  const [backup, setBackup] = useState<boolean | null>(() => (read().backup ? true : null));
  const [open, setOpen] = useState<null | "twoStep" | "passkeys">(null);

  // Whether chats are backed up: asked while that isn't known to be so, once each time Settings opens.
  useEffect(() => {
    const was = read();
    if (was.gone.backup || was.backup) return;
    let alive = true;
    void import("@/lib/e2e/cloud-backup")
      .then((m) => m.backupStatus())
      .then((s) => {
        if (!alive) return;
        const on = !!s.backup || (!!s.settings && s.settings.frequency !== "off");
        setBackup(on);
        if (on) keep({ ...read(), backup: true });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const low = room?.low && now - (kept.gone.storage ?? 0) > 7 * DAY;
  const others = Object.entries(kept.gone).filter(([k]) => k !== "storage").map(([, at]) => at);
  const resting = now - Math.max(0, ...others) < DAY;
  // Nothing is chosen until every answer is in, so one card never turns into another.
  const known = sec.twoStep !== null && sec.passkeys !== null && (backup !== null || !!kept.gone.backup);
  const missing: [Tip, boolean][] = [
    ["twoStep", sec.twoStep === false],
    ["backup", backup === false],
    ["passkey", passkeysWork && sec.passkeys?.length === 0],
    ["account", alone],
  ];
  const next: Tip | null | undefined = low ? "storage" : !known ? undefined : resting ? null : (missing.find(([k, yes]) => yes && !kept.gone[k])?.[0] ?? null);
  useEffect(() => {
    if (next !== undefined && read().next !== next) keep({ ...read(), next });
  }, [next]);
  // The one chosen last time stands while nothing says it has been seen to since.
  const done: Record<Tip, boolean> = { storage: room !== null && !low, twoStep: sec.twoStep === true, backup: backup === true, passkey: !passkeysWork || !!sec.passkeys?.length, account: !alone };
  const away = chosen === "storage" ? now - (kept.gone.storage ?? 0) <= 7 * DAY : resting || (!!chosen && !!kept.gone[chosen]);
  // The storage card says how much is left: its room is held for the moment it takes to ask.
  const asking = chosen === "storage" && !away && room === null;
  const tip: Tip | null = chosen && !away && !asking && !done[chosen] ? chosen : null;
  useLayoutEffect(() => {
    if (asking) return;
    releaseTipRoom();
    // With its margin, as it takes up in the page.
    keepTipRoom(state.me.id, tip && card.current ? card.current.offsetHeight + 20 : 0);
  }, [tip, asking, state.me.id]);

  const dismiss = (k: Tip) => {
    const next = { ...read(), gone: { ...read().gone, [k]: Date.now() }, next: null };
    keep(next);
    setKept(next);
  };
  const words: Record<Tip, { title: string; text: string; action: string; run: () => void }> = {
    storage: { title: t(room?.full ? "settings.storageLow.full" : "settings.storageLow.title"), text: t("settings.storageLow.text", { free: formatFree(room?.free ?? 0, locale) }), action: t("settings.storage.manage"), run: () => router.push("/settings/manage-storage") },
    twoStep: { title: t("settings.tips.protect"), text: t("settings.tips.twoStep"), action: t("settings.strict.setUpTwoStep"), run: () => setOpen("twoStep") },
    backup: { title: t("settings.chatBackup.offTitle"), text: t("settings.tips.backup"), action: t("settings.chatBackup.turnOn"), run: () => router.push("/settings/chat-backup") },
    passkey: { title: t("settings.tips.passkeyTitle"), text: t("settings.tips.passkey"), action: t("settings.passkeys.add"), run: () => setOpen("passkeys") },
    account: { title: t("settings.accounts.add"), text: t("settings.tips.account"), action: t("settings.accounts.add"), run: openAccounts },
  };
  const w = tip && words[tip];
  return (
    <>
      <AnimatePresence initial={false}>
        {tip && w && (
          <motion.section
            key={tip}
            ref={card}
            aria-label={w.title}
            data-settings-tip={tip}
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: "auto", marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0, transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] } }}
            transition={spring}
            className="-mx-2 overflow-hidden px-2"
          >
            <div className="tip-card glass relative flex items-center gap-4 rounded-[24px] py-4 ps-4 pe-3">
              <span className="size-[84px] shrink-0">
                <StepScene name={PICTURE[tip]} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="pe-6 text-[16px] leading-snug font-semibold tracking-tight">{w.title}</h2>
                <p className="mt-0.5 text-[13.5px] leading-[1.4] text-muted-foreground">{w.text}</p>
                <Button size="sm" className="mt-2.5" onClick={w.run}>
                  {w.action}
                </Button>
              </div>
              <IconButton label={t("chats.alerts.dismiss")} icon={X} size="sm" tone="ghost" iconSize={16} className="absolute end-1.5 top-1.5" onClick={() => dismiss(tip)} />
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <TwoStepSheet open={open === "twoStep"} onClose={() => setOpen(null)} on={sec.twoStep} onChanged={sec.setTwoStep} />
      <PasskeysSheet open={open === "passkeys"} onClose={() => setOpen(null)} list={sec.passkeys} onList={sec.setPasskeys} />
    </>
  );
}

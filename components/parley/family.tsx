"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import {
  Camera,
  CameraOff,
  CircleUserRound,
  Compass,
  Eye,
  EyeOff,
  Hourglass,
  ImageOff,
  Lock,
  Megaphone,
  MessageCircle,
  MoonStar,
  ShieldHouse,
  ShieldUser,
  UserRoundPlus,
  UserRoundX,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  askToEndFamily,
  cancelFamilyCode,
  checkFamilyCode,
  confirmFamily,
  decideFamilyAsk,
  endFamily,
  familyAsks,
  familyCode,
  joinFamily,
  keepFamily,
  setFamilyRules,
  withdrawFamilyJoin,
} from "@/app/family-actions";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { DEFAULT_FAMILY_RULES, DEFAULT_QUIET, endsAt, type FamilyAsk, type FamilyGroups, type FamilyLink, type FamilyMessages, type FamilyPerson, type FamilyProfile, type FamilyRules } from "@/lib/family";
import { TimeField } from "./time-field";
import { cn } from "@/lib/cn";
import { useApp, useCalmMotion } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, ConfirmSheet, Group, Loading, Reveal, Row, Segmented, Sheet, Switch, spring, useNow, usePrefersReducedMotion } from "./ui";
// Choices and the sheet card are the Privacy section's own; this module is loaded from Settings when Family opens.
import { PickerSheet } from "./pickers";
import { Choices, SHEET_CARD } from "./settings";
import { QrPlate } from "./qr-plate";
import { CodeCells, QrScanner } from "./link-with-code";
import { firstName, quietSpan } from "./family-parts";

// Settings → Family. Three faces: someone in no family (what supervision is, and the two ways in), a parent (each teen's
// rules, what waits for their yes, and ending it), and a supervised teen (who supervises them, exactly what is set, what
// the parent can and can't see, and asking to end it). The rules are kept and applied on the server (lib/server/family.ts);
// this screen shows them and sends changes. Every line says plainly what happens, with nothing to alarm anyone.

type Problem = Pick<Failure, "error" | "code" | "vars">;
type ConfirmState = { title: string; body: string; label: string; danger?: boolean; run: () => void } | null;

// The page's padding, as every settings section has it: on a phone the tab bar floats over the foot of the page.
function Pad({ children }: { children: ReactNode }) {
  return <div className="px-4 pb-[calc(env(safe-area-inset-bottom)+112px)] md:px-6 md:pb-10">{children}</div>;
}

export function FamilySettings() {
  const { state } = useApp();
  const family = state.family ?? null;
  return <Pad>{family?.role === "teen" ? <TeenView link={family.link} /> : family?.role === "parent" ? <ParentView links={family.links} /> : <Intro />}</Pad>;
}

// ----- Someone in no family -----

function Intro() {
  const { t } = useI18n();
  const [sheet, setSheet] = useState<"code" | "join" | null>(null);
  const [initial, setInitial] = useState<string | null>(null);
  // A code arrives in the address when the teen's phone camera opened the parent's QR code (/settings/family?join=…): Join a
  // family opens with it. It is read once and taken out of the address, so a reload doesn't use it again.
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("join");
    if (!value) return;
    window.history.replaceState(null, "", window.location.pathname);
    const digits = value.replace(/\D/g, "").slice(0, 6);
    if (digits.length !== 6) return;
    void Promise.resolve().then(() => {
      setInitial(digits);
      setSheet("join");
    });
  }, []);
  return (
    <>
      <Hero icon={ShieldHouse} title={t("settings.family.intro.title")} text={t("settings.family.intro.text")} />
      <Group title={t("settings.family.start.group")}>
        <Row icon={ShieldUser} title={t("settings.family.start.supervise")} onClick={() => setSheet("code")} />
        <Row icon={UserRoundPlus} title={t("settings.family.start.join")} onClick={() => setSheet("join")} />
      </Group>
      <StartingRules />
      <CodeSheet open={sheet === "code"} onClose={() => setSheet(null)} />
      <JoinSheet
        open={sheet === "join"}
        initial={initial}
        onClose={() => {
          setSheet(null);
          setInitial(null);
        }}
      />
    </>
  );
}

// The rules a new link starts with (DEFAULT_FAMILY_RULES, which the server applies), each as the parent's screen words its
// value. A parent sees the same rules, with the controls to change them, once the teen is linked.
function StartingRules() {
  const { t } = useI18n();
  const r = DEFAULT_FAMILY_RULES;
  const messages = r.messages === "approve" ? t("settings.family.parent.messagesApprove") : t("settings.family.teen.messagesContacts");
  const groups = r.groups === "approve" ? t("settings.family.parent.groupsApprove") : r.groups === "nobody" ? t("settings.family.parent.groupsNobody") : t("settings.family.teen.groupsContacts");
  const profile = r.profile === "nobody" ? t("settings.family.parent.profileNobody") : t("settings.family.teen.profileContacts");
  const onOff = (v: boolean) => (v ? t("settings.family.on") : t("settings.family.off"));
  return (
    <Group title={t("settings.family.start.rules")}>
      <Row icon={MessageCircle} title={t("settings.family.teen.messages")} value={messages} chevron={false} />
      <Row icon={Users} title={t("settings.family.teen.groups")} value={groups} chevron={false} />
      <Row icon={CircleUserRound} title={t("settings.family.teen.profile")} value={profile} chevron={false} />
      <Row icon={Megaphone} title={t("settings.family.teen.channels")} value={onOff(r.channels)} chevron={false} />
      <Row icon={Compass} title={t("settings.family.teen.meet")} value={onOff(r.meet)} chevron={false} />
      <Row icon={UsersRound} title={t("settings.family.teen.accounts")} value={onOff(r.accounts)} chevron={false} />
      <Row icon={MoonStar} title={t("settings.family.teen.quiet")} value={onOff(!!r.quiet)} chevron={false} />
    </Group>
  );
}

// The card at the top of the page: a metal tile with the section's mark, a title and a line under it. The encryption note
// is not on the card: it is the lock in the page's title row (settings.tsx, SettingsSection).
function Hero({ icon: Icon, title, text, person }: { icon?: LucideIcon; title: ReactNode; text?: ReactNode; person?: FamilyPerson }) {
  return (
    <section className={cn("glass relative mb-6 flex gap-4 rounded-[24px] p-5", text ? "items-start" : "items-center")} data-family-hero>
      {person ? (
        <Avatar name={person.name} hue={person.hue} photo={person.photo} size={56} />
      ) : Icon ? (
        <span aria-hidden className="metal grid size-12 shrink-0 place-items-center rounded-[16px]">
          <Icon size={24} strokeWidth={1.7} />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-[16px] leading-snug font-semibold [overflow-wrap:anywhere]">{title}</p>
        {text && <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>}
      </div>
    </section>
  );
}

// What their parent sees and never sees, told to the teen in their own words. The parent's page doesn't repeat it.
function SeesList({ name = "", approving = true }: { name?: string; approving?: boolean }) {
  const { t } = useI18n();
  const sees = [t("settings.family.teen.sees.groups"), t("settings.family.teen.sees.size"), t("settings.family.teen.sees.requests"), ...(approving ? [t("settings.family.teen.sees.approve")] : [])];
  const never = [t("settings.family.teen.never.messages"), t("settings.family.teen.never.who"), t("settings.family.teen.never.groups")];
  return (
    <>
      <Group title={t("settings.family.teen.sees.title", { name })}>
        <Lines icon={Eye} lines={sees} />
      </Group>
      <Group title={t("settings.family.teen.never.title", { name })}>
        <Lines icon={EyeOff} lines={never} />
      </Group>
    </>
  );
}

function Lines({ icon: Icon, lines }: { icon: LucideIcon; lines: string[] }) {
  return (
    <ul role="list" className="divide-y divide-foreground/[0.07]">
      {lines.map((line) => (
        <li key={line} className="flex min-h-[52px] items-center gap-3.5 px-4 py-3 text-[14.5px] leading-snug">
          <Icon aria-hidden size={19} strokeWidth={1.8} className="shrink-0 text-foreground/70" />
          <span className="min-w-0">{line}</span>
        </li>
      ))}
    </ul>
  );
}

// ----- The parent's code -----

type CodePhase = { kind: "loading" } | { kind: "code"; code: string; expiresAt: number } | { kind: "error"; why: Problem };

// Supervise a teen's account: a QR code and six digits for the teen's phone, good for 15 minutes. When the teen uses it
// and says yes, the sheet turns to asking the parent to confirm it's their teen.
function CodeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp();
  const { t, format, errorText } = useI18n();
  const me = state.me;
  const pending = state.family?.role === "parent" ? state.family.links.filter((l) => l.state === "pending") : [];
  const [phase, setPhase] = useState<CodePhase>({ kind: "loading" });
  const [round, setRound] = useState(0);
  // The teens already waiting when the sheet opened, so the one that appears now is the teen who used this code. Kept once
  // seen, so the sheet doesn't fall back to the code while the confirmation goes through.
  const [before, setBefore] = useState<string[]>([]);
  const [arrived, setArrived] = useState<FamilyLink | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPhase({ kind: "loading" });
      setBefore(pending.map((l) => l.teen.id));
      setArrived(null);
    }
  }
  const fresh = open && !arrived ? pending.find((l) => !before.includes(l.teen.id)) : undefined;
  if (fresh) setArrived(fresh);
  const now = useNow(1000) ?? 0;

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void answered(() => familyCode()).then((res) => {
      if (!alive) return;
      if (!res.ok) return setPhase({ kind: "error", why: res });
      setPhase({ kind: "code", code: res.code, expiresAt: res.expiresAt });
    });
    return () => {
      alive = false;
    };
  }, [open, round]);

  const close = () => {
    // A code nobody used stops working when the sheet closes.
    if (phase.kind === "code" && !arrived) void cancelFamilyCode();
    onClose();
  };
  const expired = phase.kind === "code" && now > 0 && phase.expiresAt <= now;
  const url = phase.kind === "code" && typeof window !== "undefined" ? `${window.location.origin}/settings/family?join=${phase.code}` : "";
  const again = () => {
    setPhase({ kind: "loading" });
    setRound((r) => r + 1);
  };

  return (
    <Sheet open={open} onClose={close} title={t("settings.family.code.title")}>
      <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={arrived ? "arrived" : expired ? "expired" : phase.kind} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-4px)" }} transition={spring} className="flex flex-col gap-5">
            {arrived ? (
              <ConfirmPanel link={arrived} onDone={close} />
            ) : phase.kind === "loading" ? (
              <Loading label={t("settings.family.code.making")} className="h-[420px]" />
            ) : phase.kind === "error" ? (
              <Outcome icon={ShieldHouse} title={t("settings.family.code.failed")} text={errorText(phase.why)} action={<Button variant="glass" onClick={close}>{t("common.close")}</Button>} />
            ) : expired ? (
              <Outcome icon={Hourglass} title={t("settings.family.code.expiredTitle")} action={<Button onClick={again}>{t("settings.family.code.new")}</Button>} />
            ) : (
              <>
                <div className="mx-auto aspect-square w-[min(232px,64vw)] rounded-[22px] p-1.5 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.55)] ring-1 ring-foreground/10" data-family-qr>
                  <QrPlate value={url} label={t("settings.family.code.qr", { name: me.name })} center={<Avatar name={me.name} hue={me.hue} photo={me.photo} size={40} className="!size-full" />} />
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-center text-[13px] text-muted-foreground">{t("settings.family.code.orType")}</p>
                  <div role="group" aria-label={t("settings.family.code.label", { digits: phase.code.split("").join(" ") })} data-family-code={phase.code} dir="ltr">
                    <CodeCells code={phase.code} className="mx-auto max-w-[320px]" />
                  </div>
                  <p suppressHydrationWarning className="text-center text-[12.5px] text-muted-foreground tabular-nums">
                    {t("settings.family.code.until", { time: format.clock(phase.expiresAt) })}
                  </p>
                </div>
                <ol role="list" className="flex flex-col gap-2 text-[14px] leading-snug text-muted-foreground">
                  {[t("settings.family.code.step1"), t("settings.family.code.step2"), t("settings.family.code.step3")].map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="w-4 shrink-0 font-semibold text-foreground tabular-nums">{format.number(i + 1)}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Sheet>
  );
}

function Outcome({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center" role="status">
      <span className="metal grid size-16 place-items-center rounded-[22px]">
        <Icon size={28} strokeWidth={1.7} />
      </span>
      <div>
        <p className="text-[17px] font-semibold">{title}</p>
        {text && <p className="mx-auto mt-1 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">{text}</p>}
      </div>
      {action}
    </div>
  );
}

// "Ada entered your code": the parent confirms it is their teen, or says it isn't. On the code sheet as it happens, and on
// the Family screen for as long as it waits.
function ConfirmPanel({ link, onDone, card = false }: { link: FamilyLink; onDone?: () => void; card?: boolean }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState<"yes" | "no" | null>(null);
  const decide = async (yes: boolean) => {
    setBusy(yes ? "yes" : "no");
    const res = await answered(() => confirmFamily(link.teen.id, yes));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    toast(yes ? t("settings.family.confirm.done", { name: firstName(link.teen.name) }) : t("settings.family.confirm.declined", { name: firstName(link.teen.name) }));
    onDone?.();
  };
  return (
    <div role="alertdialog" aria-labelledby={`family-confirm-${link.teen.id}`} className={cn("flex flex-col gap-5", card ? "glass mb-6 rounded-[24px] p-5" : "pt-2")} data-family-confirm>
      <div className="flex flex-col items-center gap-3 text-center">
        <Avatar name={link.teen.name} hue={link.teen.hue} photo={link.teen.photo} size={64} />
        <div>
          <h3 id={`family-confirm-${link.teen.id}`} className="text-[19px] leading-snug font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">
            {t("settings.family.confirm.title", { name: link.teen.name })}
          </h3>
          {link.teen.handle && (
            <p className="mt-0.5 text-[13.5px] text-muted-foreground">
              <bdi dir="ltr">@{link.teen.handle}</bdi>
            </p>
          )}
        </div>
        <p className="max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground">{t("settings.family.confirm.text")}</p>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="glass" disabled={busy !== null} onClick={() => void decide(false)}>
          {t("settings.family.confirm.no")}
        </Button>
        <Button disabled={busy !== null} onClick={() => void decide(true)}>
          {t("settings.family.confirm.yes")}
        </Button>
      </div>
    </div>
  );
}

// ----- The teen joining -----

type JoinPhase = { kind: "enter" } | { kind: "scan" } | { kind: "check"; code: string; parent: FamilyPerson };

// What a scanned code holds: the parent's family address (/settings/family?join=…), or six digits on their own.
function readFamilyScan(text: string): string | null {
  const raw = text.trim();
  if (/^\d{6}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    const code = url.searchParams.get("join") ?? "";
    if (url.origin === window.location.origin && url.pathname === "/settings/family" && /^\d{6}$/.test(code)) return code;
  } catch {
    // Not an address.
  }
  return null;
}

// Join a family: the six digits (typed or scanned), then whose family it is and exactly what that means, then Join. The
// parent confirms on their phone after.
function JoinSheet({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: string | null }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [phase, setPhase] = useState<JoinPhase>({ kind: "enter" });
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Problem | null>(null);
  const tried = useRef<string | null>(null);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPhase({ kind: "enter" });
      setCode(initial ?? "");
      setError(null);
    }
  }

  const check = async (digits: string) => {
    setBusy(true);
    setError(null);
    const res = await answered(() => checkFamilyCode(digits));
    setBusy(false);
    if (!res.ok) {
      setError(res);
      setCode("");
      return;
    }
    setPhase({ kind: "check", code: digits, parent: res.parent });
  };

  // A code that came with the address is checked straight away, once.
  useEffect(() => {
    if (!open || !initial || tried.current === initial) return;
    tried.current = initial;
    void Promise.resolve().then(() => check(initial));
  }, [open, initial]);

  const join = async () => {
    if (phase.kind !== "check") return;
    setBusy(true);
    const res = await answered(() => joinFamily(phase.code));
    setBusy(false);
    if (!res.ok) {
      setError(res);
      setPhase({ kind: "enter" });
      setCode("");
      return;
    }
    toast(t("settings.family.join.sent", { name: firstName(phase.parent.name) }));
    onClose();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length === 6 && !busy) void check(code);
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("settings.family.join.title")}>
      <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={phase.kind} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-4px)" }} transition={spring} className="flex flex-col gap-4">
            {phase.kind === "check" ? (
              <WhatJoiningMeans parent={phase.parent} busy={busy} onJoin={() => void join()} onBack={() => setPhase({ kind: "enter" })} />
            ) : phase.kind === "scan" ? (
              <>
                <QrScanner
                  hint={t("settings.family.join.pointCamera")}
                  onFound={(text) => {
                    const found = readFamilyScan(text);
                    setPhase({ kind: "enter" });
                    if (!found) return setError(failure("family.codeWrong"));
                    setCode(found);
                    void check(found);
                  }}
                  onClose={(problem) => {
                    setPhase({ kind: "enter" });
                    if (problem) setError(problem);
                  }}
                />
                <Button variant="glass" onClick={() => setPhase({ kind: "enter" })}>
                  <CameraOff size={17} aria-hidden /> {t("settings.family.join.type")}
                </Button>
              </>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <p className="text-center text-[14px] leading-relaxed text-muted-foreground">{t("settings.family.join.enter")}</p>
                <label className="relative block">
                  <input
                    aria-label={t("settings.family.join.codeLabel")}
                    value={code}
                    onChange={(e) => {
                      const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setCode(next);
                      setError(null);
                      if (next.length === 6 && !busy) void check(next);
                    }}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={busy}
                    data-family-input
                    className="absolute inset-0 z-10 w-full cursor-text opacity-0"
                  />
                  <CodeCells code={code} active={focused ? Math.min(code.length, 5) : -1} />
                </label>
                {error && (
                  <p role="alert" className="rounded-2xl bg-(--danger)/10 px-4 py-3 text-center text-[14px] leading-relaxed text-(--danger)">
                    {errorText(error)}
                  </p>
                )}
                <Button type="submit" disabled={busy || code.length !== 6}>
                  {t("settings.family.join.continue")}
                </Button>
                <Button
                  variant="glass"
                  disabled={busy}
                  onClick={() => {
                    setError(null);
                    setPhase({ kind: "scan" });
                  }}
                >
                  <Camera size={17} aria-hidden /> {t("settings.family.join.scan")}
                </Button>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Sheet>
  );
}

// Whose family this is and what joining it means, before the teen says yes: what the parent will be able to do, what they
// won't, and how to leave.
function WhatJoiningMeans({ parent, busy, onJoin, onBack }: { parent: FamilyPerson; busy: boolean; onJoin: () => void; onBack: () => void }) {
  const { t } = useI18n();
  const name = firstName(parent.name);
  return (
    <div className="flex flex-col gap-4" data-family-preview>
      <div className="flex flex-col items-center gap-3 text-center">
        <Avatar name={parent.name} hue={parent.hue} photo={parent.photo} size={64} />
        <div>
          <h3 className="text-[19px] leading-snug font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">{t("settings.family.join.who", { name: parent.name })}</h3>
          {parent.handle && (
            <p className="mt-0.5 text-[13.5px] text-muted-foreground">
              <bdi dir="ltr">@{parent.handle}</bdi>
            </p>
          )}
        </div>
      </div>
      <div>
        <p className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("settings.family.join.can", { name })}</p>
        <div className="glass overflow-hidden rounded-[20px]">
          <Lines icon={Lock} lines={[t("settings.family.join.canRules"), t("settings.family.join.canApps"), t("settings.family.join.canAlerts")]} />
        </div>
      </div>
      <div className="glass overflow-hidden rounded-[20px]">
        <Lines icon={EyeOff} lines={[t("settings.family.join.cant", { name })]} />
      </div>
      <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("settings.family.join.leave", { name })}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="glass" disabled={busy} onClick={onBack}>
          {t("settings.family.join.back")}
        </Button>
        <Button disabled={busy} onClick={onJoin} data-family-join>
          {busy ? t("settings.family.join.joining") : t("settings.family.join.yes")}
        </Button>
      </div>
    </div>
  );
}

// ----- The teen's page -----

function TeenView({ link }: { link: FamilyLink }) {
  const { toast } = useApp();
  const { t, locale, format, errorText } = useI18n();
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const name = firstName(link.parent.name);
  const rules = link.rules;

  if (link.state === "pending") {
    return (
      <>
        <Hero person={link.parent} title={t("settings.family.pending.title", { name: link.parent.name })} />
        <Group>
          <Row
            icon={UserRoundX}
            title={t("settings.family.pending.cancel")}
            chevron={false}
            danger
            onClick={() =>
              void answered(() => withdrawFamilyJoin()).then((res) => toast(res.ok ? t("settings.family.pending.cancelled") : errorText(res)))
            }
          />
        </Group>
        <SeesList name={name} />
      </>
    );
  }

  const held = () => toast(t("settings.family.held", { name }));
  const lock = <Lock size={16} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />;
  const messages: Record<FamilyMessages, string> = { contacts: t("settings.family.teen.messagesContacts"), approve: t("settings.family.teen.messagesApprove", { name }) };
  const groups: Record<FamilyGroups, string> = { contacts: t("settings.family.teen.groupsContacts"), approve: t("settings.family.teen.groupsApprove", { name }), nobody: t("settings.family.teen.groupsNobody") };
  const profile: Record<FamilyProfile, string> = { contacts: t("settings.family.teen.profileContacts"), nobody: t("settings.family.teen.profileNobody") };
  const onOff = (v: boolean) => (v ? t("settings.family.on") : t("settings.family.off"));
  const ends = endsAt(link);
  const set: { icon: LucideIcon; title: string; value: string }[] = [
    { icon: MessageCircle, title: t("settings.family.teen.messages"), value: messages[rules.messages] },
    { icon: Users, title: t("settings.family.teen.groups"), value: groups[rules.groups] },
    { icon: CircleUserRound, title: t("settings.family.teen.profile"), value: profile[rules.profile] },
    { icon: Megaphone, title: t("settings.family.teen.channels"), value: onOff(rules.channels) },
    { icon: Compass, title: t("settings.family.teen.meet"), value: onOff(rules.meet) },
    { icon: UsersRound, title: t("settings.family.teen.accounts"), value: onOff(rules.accounts) },
    { icon: MoonStar, title: t("settings.family.teen.quiet"), value: rules.quiet ? quietSpan(locale, rules.quiet, t) : onOff(false) },
    { icon: ImageOff, title: t("settings.family.teen.media"), value: t("settings.family.teen.mediaValue") },
  ];

  return (
    <>
      <Hero
        person={link.parent}
        title={t("settings.family.teen.title", { name: link.parent.name })}
        text={link.since ? <span suppressHydrationWarning>{t("settings.family.teen.since", { date: format.date(link.since) })}</span> : undefined}
      />
      <AnimatePresence initial={false}>
        {ends !== null && (
          <Reveal key="ending">
            <Group>
              <Row
                icon={Hourglass}
                title={<span suppressHydrationWarning>{t("settings.family.teen.ending", { date: format.date(ends) })}</span>}
                chevron={false}
                trailing={
                  <Button
                    size="sm"
                    variant="glass"
                    onClick={() => void answered(() => keepFamily()).then((res) => toast(res.ok ? t("settings.family.teen.kept", { name }) : errorText(res)))}
                  >
                    {t("settings.family.teen.keep")}
                  </Button>
                }
              />
            </Group>
          </Reveal>
        )}
      </AnimatePresence>
      <Group title={t("settings.family.teen.setTitle", { name })}>
        {set.map((s) => (
          <Row key={s.title} icon={s.icon} title={s.title} subtitle={s.value} onClick={held} trailing={lock} />
        ))}
      </Group>
      <SeesList name={name} approving={rules.messages === "approve" || rules.groups === "approve"} />
      {ends === null && (
        <Group className="mb-0">
          <Row
            icon={UserRoundX}
            title={t("settings.family.teen.askEnd")}
            subtitle={t("settings.family.teen.askEndSub", { name })}
            chevron={false}
            onClick={() =>
              setConfirm({
                title: t("settings.family.teen.askEndTitle"),
                body: t("settings.family.teen.askEndBody", { name, date: format.date(Date.now() + 7 * 86_400_000) }),
                label: t("settings.family.teen.askEndAction"),
                run: () => void answered(() => askToEndFamily()).then((res) => toast(res.ok ? t("settings.family.teen.asked", { name }) : errorText(res))),
              })
            }
          />
        </Group>
      )}
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

// ----- The parent's page -----

function ParentView({ links }: { links: FamilyLink[] }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState(links[0]?.teen.id ?? "");
  const [code, setCode] = useState(false);
  const link = links.find((l) => l.teen.id === picked) ?? links[0];
  if (!link) return null;
  return (
    <>
      {links.length > 1 && (
        <div className="mb-6">
          <Segmented id="family-teens" label={t("settings.family.parent.pick")} value={link.teen.id} onChange={setPicked} options={links.map((l) => ({ value: l.teen.id, label: firstName(l.teen.name) }))} />
        </div>
      )}
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={link.teen.id} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-4px)" }} transition={spring}>
          {link.state === "pending" ? <ConfirmPanel link={link} card /> : <TeenControls link={link} />}
        </motion.div>
      </AnimatePresence>
      <Group className="mb-0">
        <Row icon={UserRoundPlus} title={t("settings.family.parent.another")} onClick={() => setCode(true)} />
      </Group>
      <CodeSheet open={code} onClose={() => setCode(false)} />
    </>
  );
}

const sameRules = (a: FamilyRules, b: FamilyRules) => JSON.stringify(a) === JSON.stringify(b);

// Minutes after midnight from an <input type="time"> value ("22:30"), or null.
function readTime(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!m) return null;
  const minutes = Number(m[1]) * 60 + Number(m[2]);
  return minutes >= 0 && minutes < 24 * 60 ? minutes : null;
}
const timeValue = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// One teen's rules, what waits for the parent, and ending it. Each change is saved as it is made, as the switches in
// Privacy are; the screen shows it at once, and the server's copy takes over when it comes back.
function TeenControls({ link }: { link: FamilyLink }) {
  const { toast } = useApp();
  const { t, locale, format, errorText } = useI18n();
  const name = firstName(link.teen.name);
  const [draft, setDraft] = useState<FamilyRules | null>(null);
  const [pick, setPick] = useState<"messages" | "groups" | "profile" | null>(null);
  const [last, setLast] = useState<"messages" | "groups" | "profile">("messages");
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  // The change shown until the server's copy says the same.
  if (draft && sameRules(draft, link.rules)) setDraft(null);
  const rules = draft ?? link.rules;
  const save = (patch: Partial<FamilyRules>) => {
    const next = { ...rules, ...patch };
    setDraft(next);
    void answered(() => setFamilyRules(link.teen.id, next)).then((res) => {
      if (!res.ok) {
        setDraft(null);
        toast(errorText(res));
      }
    });
  };
  const choose = (p: "messages" | "groups" | "profile") => {
    setPick(p);
    setLast(p);
  };
  const ends = endsAt(link);

  const messages: { value: FamilyMessages; label: string; sub?: string }[] = [
    { value: "contacts", label: t("settings.family.parent.messagesContacts") },
    { value: "approve", label: t("settings.family.parent.messagesApprove") },
  ];
  const groups: { value: FamilyGroups; label: string; sub?: string }[] = [
    { value: "contacts", label: t("settings.family.parent.groupsContacts") },
    { value: "approve", label: t("settings.family.parent.groupsApprove") },
    { value: "nobody", label: t("settings.family.parent.groupsNobody") },
  ];
  const profile: { value: FamilyProfile; label: string; sub?: string }[] = [
    { value: "contacts", label: t("settings.family.parent.profileContacts") },
    { value: "nobody", label: t("settings.family.parent.profileNobody") },
  ];
  const label = <T extends string>(list: { value: T; label: string }[], v: T) => list.find((o) => o.value === v)?.label ?? "";
  const sheet =
    last === "messages"
      ? { title: t("settings.family.parent.messages", { name }), node: <Choices label={t("settings.family.parent.messages", { name })} value={rules.messages} options={messages} onChange={(v) => { save({ messages: v }); setPick(null); }} /> }
      : last === "groups"
        ? { title: t("settings.family.parent.groups", { name }), node: <Choices label={t("settings.family.parent.groups", { name })} value={rules.groups} options={groups} onChange={(v) => { save({ groups: v }); setPick(null); }} /> }
        : { title: t("settings.family.parent.profile"), node: <Choices label={t("settings.family.parent.profile")} value={rules.profile} options={profile} onChange={(v) => { save({ profile: v }); setPick(null); }} /> };

  const quiet = rules.quiet;
  const setQuiet = (part: "from" | "to", value: string) => {
    const minutes = readTime(value);
    if (minutes === null || !quiet) return;
    const next = { ...quiet, [part]: minutes };
    // A span from a time to the same time is no span: the change waits for a time that differs.
    if (next.from !== next.to) save({ quiet: next });
  };

  const end = () =>
    void answered(() => endFamily(link.teen.id)).then((res) => toast(res.ok ? t("settings.family.parent.ended", { name }) : errorText(res)));

  return (
    <>
      <Hero
        person={link.teen}
        title={link.teen.name}
        text={link.since ? <span suppressHydrationWarning>{t("settings.family.parent.since", { date: format.date(link.since) })}</span> : undefined}
      />
      <AnimatePresence initial={false}>
        {ends !== null && (
          <Reveal key="ending">
            <Group>
              <Row
                icon={Hourglass}
                title={t("settings.family.parent.endAsked", { name })}
                subtitle={<span suppressHydrationWarning>{t("settings.family.parent.endAskedSub", { date: format.date(ends) })}</span>}
                chevron={false}
                trailing={
                  <Button size="sm" variant="glass" onClick={end}>
                    {t("settings.family.parent.agree")}
                  </Button>
                }
              />
            </Group>
          </Reveal>
        )}
      </AnimatePresence>
      <Asks link={link} />
      <Group title={t("settings.family.parent.reach", { name })}>
        <Row icon={MessageCircle} title={t("settings.family.parent.messages", { name })} subtitle={label(messages, rules.messages)} onClick={() => choose("messages")} />
        <Row icon={Users} title={t("settings.family.parent.groups", { name })} subtitle={label(groups, rules.groups)} onClick={() => choose("groups")} />
      </Group>
      <Group title={t("settings.family.parent.use", { name })}>
        <Row icon={Megaphone} title={t("settings.family.parent.channels")} chevron={false} trailing={<Switch checked={rules.channels} onChange={(v) => save({ channels: v })} label={t("settings.family.parent.channels")} />} />
        <Row icon={Compass} title={t("settings.family.parent.meet")} chevron={false} trailing={<Switch checked={rules.meet} onChange={(v) => save({ meet: v })} label={t("settings.family.parent.meet")} />} />
        <Row icon={UsersRound} title={t("settings.family.parent.accounts")} chevron={false} trailing={<Switch checked={rules.accounts} onChange={(v) => save({ accounts: v })} label={t("settings.family.parent.accounts")} />} />
      </Group>
      <Group title={t("settings.family.parent.profileGroup")}>
        <Row icon={CircleUserRound} title={t("settings.family.parent.profile")} subtitle={label(profile, rules.profile)} onClick={() => choose("profile")} />
        <Row icon={ImageOff} title={t("settings.family.parent.media")} chevron={false} trailing={<Lock size={16} strokeWidth={1.9} aria-hidden className="text-muted-foreground" />} />
      </Group>
      <Group title={t("settings.family.parent.quiet")}>
        <Row
          icon={MoonStar}
          title={t("settings.family.parent.quiet")}
          subtitle={quiet ? quietSpan(locale, quiet, t) : undefined}
          chevron={false}
          trailing={<Switch checked={!!quiet} onChange={(v) => save({ quiet: v ? DEFAULT_QUIET : null })} label={t("settings.family.parent.quiet")} />}
        />
        <AnimatePresence initial={false}>
          {quiet && (
            <Reveal key="times">
              <div className="grid grid-cols-2 gap-3 px-4 pt-1 pb-4">
                {(["from", "to"] as const).map((part) => (
                  <div key={part} className="flex min-w-0 flex-col gap-1.5">
                    <span className="px-1 text-[12.5px] font-semibold text-muted-foreground">{t(part === "from" ? "settings.family.parent.quietFrom" : "settings.family.parent.quietTo")}</span>
                    <TimeField
                      minutes={quiet[part]}
                      onChange={(m) => setQuiet(part, timeValue(m))}
                      label={`${t("settings.family.parent.quiet")}: ${t(part === "from" ? "settings.family.parent.quietFrom" : "settings.family.parent.quietTo")}`}
                      data-family-quiet={part}
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </AnimatePresence>
      </Group>
      <Group>
        <Row
          icon={UserRoundX}
          title={t("settings.family.parent.end")}
          danger
          chevron={false}
          onClick={() =>
            setConfirm({ title: t("settings.family.parent.endTitle", { name }), body: t("settings.family.parent.endBody"), label: t("settings.family.parent.endAction"), danger: true, run: end })
          }
        />
      </Group>
      <PickerSheet open={pick !== null} onClose={() => setPick(null)} title={sheet.title}>
        <div className={SHEET_CARD}>{sheet.node}</div>
      </PickerSheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

// What waits for the parent's yes or no: someone new asking to message the teen, or someone adding them to a group. Each
// shows who is asking (their name and photo as the parent may see them) and never what they wrote. Read again whenever the
// count the server sends changes.
function Asks({ link }: { link: FamilyLink }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const [asks, setAsks] = useState<FamilyAsk[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const name = firstName(link.teen.name);
  const teenId = link.teen.id;
  const waiting = link.waiting;
  useEffect(() => {
    let alive = true;
    if (waiting === 0) {
      void Promise.resolve().then(() => alive && setAsks([]));
      return () => {
        alive = false;
      };
    }
    void answered(() => familyAsks(teenId)).then((res) => {
      if (alive && res.ok) setAsks(res.asks);
    });
    return () => {
      alive = false;
    };
  }, [teenId, waiting]);

  const decide = async (ask: FamilyAsk, yes: boolean) => {
    setBusy(ask.id);
    const res = await answered(() => decideFamilyAsk(ask.id, yes));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    setAsks((list) => list.filter((a) => a.id !== ask.id));
    toast(!yes ? t("settings.family.parent.declined", { name }) : ask.kind === "group" ? t("settings.family.parent.allowedGroup", { name }) : t("settings.family.parent.allowedMessage", { name }));
  };

  return (
    <AnimatePresence initial={false}>
      {asks.length > 0 && (
        <Reveal key="asks">
          <Group title={t("settings.family.parent.waiting")}>
            <ul role="list" className="divide-y divide-foreground/[0.07]" data-family-asks>
              <AnimatePresence initial={false}>
                {asks.map((ask) => (
                  <motion.li
                    key={ask.id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
                    transition={spring}
                    data-family-ask={ask.kind}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-3.5">
                      <Avatar name={ask.from.name} hue={ask.from.hue} photo={ask.from.photo} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15.5px] font-medium">
                          <bdi>{ask.from.name}</bdi>
                        </span>
                        <span className="block text-[13px] leading-snug text-muted-foreground">
                          {ask.kind === "group" ? t("settings.family.parent.askGroup", { name, count: ask.members }) : t("settings.family.parent.askMessage", { name })}
                        </span>
                      </span>
                    </span>
                    <span className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
                      <Button size="sm" variant="glass" disabled={busy === ask.id} aria-label={t("settings.family.parent.declineLabel", { name: ask.from.name })} onClick={() => void decide(ask, false)}>
                        {t("settings.family.parent.decline")}
                      </Button>
                      <Button size="sm" disabled={busy === ask.id} aria-label={t("settings.family.parent.allowLabel", { name: ask.from.name })} onClick={() => void decide(ask, true)}>
                        {t("settings.family.parent.allow")}
                      </Button>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Group>
        </Reveal>
      )}
    </AnimatePresence>
  );
}


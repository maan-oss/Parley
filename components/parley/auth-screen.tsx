"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { Check, CircleAlert, Download, Eye, EyeOff, KeyRound, MessagesSquare, Phone, Radio, type LucideIcon } from "lucide-react";
import { recoverAccount, signIn, signUp, accountStatus, accountsHere, passkeySignIn, passkeySignInOptions, botCheckSiteKey } from "@/app/actions";
import { announceSpace, forgetAllCopies, forgetOtherSpaces, holdForAdding } from "@/lib/account-space";
import { browserSupportsWebAuthn, startAuthentication } from "@simplewebauthn/browser";
import { cn } from "@/lib/cn";
import { browserRegion } from "@/lib/region";
import { ageGate } from "@/lib/age";
import type { Key, Lang } from "@/lib/i18n";
import type { Vars } from "@/lib/i18n/types";
import { failure, type Failure } from "@/lib/i18n/errors";
import { ActionButton, Button, CharCount, CopyButton, fadeFast, HoldButton, Logo, nearLimit, popSpring, Reveal, Segmented, Spinner, useShake } from "./ui";
import { LinkWithCode } from "./link-with-code";
import { useI18n } from "./i18n";
import { LanguageButton } from "./language-picker";
import { SimOptions } from "./sim-gate";
import { canListSims, requestSimAccess, simStatus, type SimStatus } from "@/lib/native/sim";

// An Indian mobile as typed, with or without +91 or 0. A rough check that decides whether sign-up asks which SIM has the
// number; the server settles the binding from the stored number.
function isIndianTyped(typed: string): boolean {
  return /^(91|0)?[6-9]\d{9}$/.test(typed.replace(/\D/g, ""));
}

// The bot check (Cloudflare Turnstile) is shown only when the server has it set up (botCheckSiteKey). Each token works
// once, so the check is reset after every refused try.
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};
export function turnstileApi(): TurnstileApi | undefined {
  return (window as unknown as { turnstile?: TurnstileApi }).turnstile;
}
export function loadTurnstile(): Promise<void> {
  return new Promise((resolve) => {
    if (turnstileApi()) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => resolve(), { once: true });
  });
}

type Mode = "in" | "up" | "recover" | "link";
type FieldName = "name" | "handle" | "phone" | "recovery" | "password" | "code" | "birthDate";

// A problem is kept as what went wrong, not its words, so it follows a change of language: a check made
// here (a key in auth.check.* or errors.auth.*) or the server's refusal (a code in errors.*).
type Problem = { check: Key; vars?: Vars } | { failure: Pick<Failure, "error" | "code" | "vars"> };

// Passwords need this many characters, and usernames follow the server's rule (both are checked again there).
const MIN_PASSWORD = 8;
const MIN_HANDLE = 3;
const MAX_HANDLE = 24;
const MAX_NAME = 40;
const HANDLE_RULE = /^[a-z0-9_.]{3,24}$/;

// The order the fields appear in, so the first one with a problem is the one that takes focus.
const FIELD_ORDER: FieldName[] = ["name", "handle", "recovery", "password", "birthDate", "code", "phone"];

const submit =
  "metal inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold select-none transition-[transform,filter,opacity] duration-200 hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";
const textLink = "rounded-full px-3 py-1.5 font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline";

// The field a refusal from the server is about, so it shows under that field rather than at the bottom.
const FIELD_OF: Partial<Record<string, FieldName>> = {
  "auth.nameMissing": "name",
  "auth.handleInvalid": "handle",
  "auth.handleTaken": "handle",
  "auth.phoneInvalid": "phone",
  "auth.phoneTaken": "phone",
  "auth.phoneRequired": "phone",
  "auth.passwordShort": "password",
  "auth.birthDateNeeded": "birthDate",
  "auth.tooYoung": "birthDate",
  "auth.mismatch": "password",
  "auth.codeWrong": "code",
  "auth.recoveryMismatch": "recovery",
};

// The invite link, call link or contact link (a QR code) the person opened before signing in, if any.
function inviteNext() {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(join|call-link|add)\/[A-Za-z0-9_-]+$/.test(next) ? next : null;
}

// Where to go once signed in: back to that invite link, else their chats.
function afterSignIn() {
  return inviteNext() ?? "/chats";
}

// A new account goes to the first-run setup, then on to the invite link or its chats.
function afterSignUp() {
  const next = inviteNext();
  return next ? `/setup?next=${encodeURIComponent(next)}` : "/setup";
}

// `linkToken` is set when the page was opened by scanning a link code's QR code with a phone's camera.
// Nothing outside the page changes what a browser can do, so there is nothing to subscribe to.
const noSubscribe = () => () => {};

// Signed in on the welcome screen: the app opens with a full load, so everything it keeps on the device opens under the
// account's own names from its first script (lib/account-space.ts). The things kept for accounts that are no longer signed in
// on this browser go, as another account's keys always went when someone else signed in here.
async function arrive(to: string) {
  try {
    const here = await accountsHere();
    const who = here.accounts.find((a) => a.active);
    if (who) {
      await forgetOtherSpaces(here.accounts.map((a) => a.id));
      await announceSpace(who.id, true);
    }
  } catch {
    // The app sorts it out as it opens (it announces its account itself).
  }
  window.location.replace(to);
}

// Adding an account over the app asks with fetch rather than the actions themselves: an action that signs someone in makes
// the page draw itself again as that account, before its recovery code has been seen (app/api/accounts/add/route.ts).
async function askAdding<T>(mode: "up" | "in" | "recover", input: object): Promise<T> {
  const res = await fetch("/api/accounts/add", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, input }), credentials: "same-origin" });
  return (await res.json()) as T;
}

// `create` opens on Create account (a contact link's Create account button). `adding`: the screen is opened over the app to add
// another account (components/parley/accounts.tsx): the account signed in stays, nothing kept on the device is touched, and
// `onAdded` takes over once the new one is in.
export function AuthScreen({ linkToken = null, create = false, adding, endedNote = false }: { linkToken?: string | null; create?: boolean; endedNote?: boolean; adding?: { onAdded: (created: boolean) => void; onCode?: () => void } }) {
  const { t, lang, setLang, errorText } = useI18n();
  const [mode, setMode] = useState<Mode>(linkToken ? "link" : create ? "up" : "in");
  const [busy, setBusy] = useState(false);
  // The first screen opens on the mark alone, in the middle, as the native splash does; it settles into its place after a moment.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setSettled(true), LAUNCH_MS);
    return () => window.clearTimeout(id);
  }, []);
  // The bot check's site key, once the server says it is on, and the token it gives for the next try.
  const [botKey, setBotKey] = useState<string | null>(null);
  const botBox = useRef<HTMLDivElement>(null);
  const botToken = useRef<string | undefined>(undefined);
  const botWidget = useRef<string | undefined>(undefined);
  useEffect(() => {
    let live = true;
    botCheckSiteKey().then((key) => { if (live) setBotKey(key); }).catch(() => {});
    return () => { live = false; };
  }, []);
  // Drawn into the form whenever the form is shown, and taken down when it goes, so it can be drawn again.
  useEffect(() => {
    if (!botKey || !botBox.current) return;
    let cancelled = false;
    const draw = () => {
      const api = turnstileApi();
      if (cancelled || !api || !botBox.current || botWidget.current) return;
      botWidget.current = api.render(botBox.current, {
        sitekey: botKey,
        callback: (token: string) => { botToken.current = token; },
        "expired-callback": () => { botToken.current = undefined; },
        "error-callback": () => { botToken.current = undefined; },
      });
    };
    if (turnstileApi()) draw();
    else void loadTurnstile().then(draw);
    return () => {
      cancelled = true;
      const api = turnstileApi();
      if (api && botWidget.current) api.remove(botWidget.current);
      botWidget.current = undefined;
      botToken.current = undefined;
    };
  }, [botKey, mode]);
  // A token works once: after a refused try, the check is cleared and drawn again for the next.
  const resetBot = () => {
    botToken.current = undefined;
    const api = turnstileApi();
    if (api && botWidget.current) api.reset(botWidget.current);
  };
  // Problems by field; `form` is one that belongs to no single field (the network, too many attempts).
  const [problems, setProblems] = useState<Partial<Record<FieldName | "form", Problem>>>({});
  // Counts how often each field was refused on sending, so the field shakes each time, not only the first.
  const [tries, setTries] = useState<Partial<Record<FieldName, number>>>({});
  // Set once the person picks a language here. Signing in then makes it the account's language;
  // otherwise the account's own language is used. A new account always starts with the one on screen.
  const [picked, setPicked] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  // Whether this browser can sign in with a passkey. The server has no such check, so it starts as not offered.
  const canPasskey = useSyncExternalStore(noSubscribe, browserSupportsWebAuthn, () => false);
  // Whether this browser's language points at India, so the phone number is asked for (problemOf). Off on the server and
  // the first paint, so the label never disagrees with the page it hydrates into.
  const inBrowser = useSyncExternalStore(noSubscribe, () => browserRegion() === "IN", () => false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  // Adding an account: once its recovery code shows, the page stays on it until it is saved (lib/account-space.ts), and the
  // layer over the app can't be closed past it.
  const onCode = adding?.onCode;
  useEffect(() => {
    if (!adding || !recoveryCode) return;
    holdForAdding(true);
    onCode?.();
  }, [adding, recoveryCode, onCode]);
  // Set when the code on screen belongs to an account made just now, rather than a reset.
  const [created, setCreated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [phone, setPhone] = useState("");
  // On the Android app an Indian number is tied to a SIM (lib/session-policy.ts), so sign-up asks which SIM has it, before
  // the account is made. Where the phone can't list its SIMs, nothing is asked here.
  const [simRead, setSimRead] = useState<SimStatus | null>(null);
  const [simPick, setSimPick] = useState<string | null>(null);
  const indianTyped = isIndianTyped(phone);
  const simAsked = mode === "up" && indianTyped && canListSims();
  useEffect(() => {
    if (!simAsked) return;
    let live = true;
    simStatus()
      .then((s) => {
        if (!live) return;
        setSimRead(s);
        setSimPick((cur) => (s.sims.length === 1 ? s.sims[0].id : s.sims.some((x) => x.id === cur) ? cur : null));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [simAsked]);
  const allowSims = async () => {
    try {
      const s = await requestSimAccess();
      setSimRead(s);
      if (s.sims.length === 1) setSimPick(s.sims[0].id);
    } catch {
      // The same screen stays.
    }
  };
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const values: Record<FieldName, string> = { name, handle, phone, recovery, password, code, birthDate };

  const chooseLanguage = (next: Lang) => {
    setLang(next);
    setPicked(true);
  };
  const chosen = picked ? lang : undefined;

  const switchMode = (next: Mode) => {
    setMode(next);
    setProblems({});
    setNeedsCode(false);
    setShowPassword(false);
  };

  const done = () => {
    if (adding) return adding.onAdded(created);
    void arrive(created ? afterSignUp() : afterSignIn());
  };

  // Signs in with a passkey: the browser offers the passkeys saved for this site, and the server checks the one chosen.
  const signInWithPasskey = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const started = await passkeySignInOptions();
      if (!started.ok) return refuse(started);
      const response = await startAuthentication({ optionsJSON: started.options });
      const res = await passkeySignIn(response, chosen);
      if (!res.ok) return refuse(res);
      return done();
    } catch (err) {
      // Closing the browser's prompt is not an error worth showing.
      if (err instanceof Error && err.name === "NotAllowedError") return;
      refuse({ error: t("errors.network"), code: "network" });
    } finally {
      setBusy(false);
    }
  };

  // Someone who is already signed in goes straight to their chats. A fresh sign-up stays here to show its recovery code.
  // Nobody signed in: a copy of an account this browser kept to open from (its session ended elsewhere, or ran out) goes,
  // with the screens kept for it, so nothing of it opens on this device again (lib/device-store.ts).
  // Every account's copy goes then (lib/account-space.ts). Not when adding an account: this browser is signed in.
  useEffect(() => {
    if (adding) return;
    let alive = true;
    void accountStatus().then((status) => {
      if (alive && status.signedIn) void arrive(afterSignIn());
      else if (alive) void forgetAllCopies().catch(() => undefined);
    });
    return () => {
      alive = false;
    };
  }, [adding]);

  const words = (p: Problem | undefined) => (!p ? null : "check" in p ? t(p.check, p.vars) : errorText(p.failure));

  // What is wrong with one field, if anything, from what is typed in it. The browser makes these checks in the
  // person's language, and the server makes them again.
  const problemOf = (field: FieldName, value: string): Problem | undefined => {
    switch (field) {
      case "name":
        return mode === "up" && !value.trim() ? { check: "auth.check.name" } : undefined;
      case "handle":
        if (!value.trim()) return { check: "auth.check.username" };
        return mode === "up" && !HANDLE_RULE.test(value) ? { check: "errors.auth.handleInvalid" } : undefined;
      case "recovery":
        return mode === "recover" && !value.trim() ? { check: "auth.check.recoveryCode" } : undefined;
      case "password":
        if (!value) return { check: "auth.check.password" };
        return mode !== "in" && value.length < MIN_PASSWORD ? { check: "errors.auth.passwordShort", vars: { min: MIN_PASSWORD } } : undefined;
      case "code":
        return mode === "in" && needsCode && !value.trim() ? { check: "auth.check.twoStep" } : undefined;
      case "birthDate": {
        if (mode !== "up") return undefined;
        const age = ageGate(value);
        return age === "ok" ? undefined : { check: age === "tooYoung" ? "errors.auth.tooYoung" : "errors.auth.birthDateNeeded" };
      }
      case "phone":
        // An account made from India needs its number (auth.phoneRequired): it is what ties the account to a SIM.
        return mode === "up" && !value.trim() && browserRegion() === "IN" ? { failure: failure("auth.phoneRequired") } : undefined;
    }
  };

  // Typing re-checks a field that already has a problem, so its message goes as soon as it's right, and a
  // new one waits until the field is left. Any typing also clears what the server said.
  const edit = (field: FieldName, set: (v: string) => void, clean: (v: string) => string = (v) => v) => (raw: string) => {
    const v = clean(raw);
    set(v);
    setProblems((p) => {
      const next = { ...p };
      delete next.form;
      if (p[field]) {
        const again = problemOf(field, v);
        if (again) next[field] = again;
        else delete next[field];
      }
      return next;
    });
  };

  // Leaving a field checks it, if it has something in it or already has a problem. A field that was never
  // touched isn't flagged until the form is sent.
  const left = (field: FieldName) => () => {
    const v = values[field];
    if (!v && !problems[field]) return;
    setProblems((p) => {
      const next = { ...p };
      const again = problemOf(field, v);
      if (again) next[field] = again;
      else delete next[field];
      return next;
    });
  };

  const bump = (fields: FieldName[]) =>
    setTries((n) => {
      const next = { ...n };
      for (const f of fields) next[f] = (next[f] ?? 0) + 1;
      return next;
    });

  // Every check at once, when the form is sent. The first field with a problem takes focus, and each one shakes.
  const check = (): boolean => {
    const found: Partial<Record<FieldName, Problem>> = {};
    for (const f of FIELD_ORDER) {
      const p = problemOf(f, values[f]);
      if (p) found[f] = p;
    }
    setProblems(found);
    const bad = FIELD_ORDER.filter((f) => found[f]);
    bump(bad);
    if (bad[0]) formRef.current?.querySelector<HTMLInputElement>(`#auth-${bad[0]}`)?.focus();
    return bad.length === 0;
  };

  const refuse = (failure: Pick<Failure, "error" | "code" | "vars">) => {
    resetBot();
    const field = failure.code ? FIELD_OF[failure.code] : undefined;
    setProblems({ [field ?? "form"]: { failure } });
    if (field) {
      bump([field]);
      formRef.current?.querySelector<HTMLInputElement>(`#auth-${field}`)?.focus();
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !check()) return;
    setBusy(true);
    // Adding an account: the server makes the new one active the moment it answers, so this page holds from before it asks
    // (lib/account-space.ts, holdForAdding) and lets go only if nobody was signed in.
    if (adding) holdForAdding(true);
    const turnedDown = (res: Pick<Failure, "error" | "code" | "vars">) => {
      if (adding) holdForAdding(false);
      refuse(res);
    };
    try {
      if (mode === "in") {
        const inInput = { handle, password, code: needsCode ? code : undefined, language: chosen, botToken: botToken.current };
        const res = adding ? await askAdding<Awaited<ReturnType<typeof signIn>>>("in", inInput) : await signIn(inInput);
        if (!res.ok) return turnedDown(res);
        if (res.needsCode) {
          if (adding) holdForAdding(false);
          setNeedsCode(true);
          return;
        }
        return done();
      }
      if (mode === "up") {
        const upInput = { name, handle, password, phone, birthDate, region: browserRegion() ?? undefined, language: lang, botToken: botToken.current, sim: simPick ?? undefined };
        const res = adding ? await askAdding<Awaited<ReturnType<typeof signUp>>>("up", upInput) : await signUp(upInput);
        if (!res.ok) return turnedDown(res);
        setCreated(true);
        return setRecoveryCode(res.recoveryCode);
      }
      const recoverInput = { handle, recoveryCode: recovery, password, language: chosen, botToken: botToken.current };
      const res = adding ? await askAdding<Awaited<ReturnType<typeof recoverAccount>>>("recover", recoverInput) : await recoverAccount(recoverInput);
      if (!res.ok) return turnedDown(res);
      return setRecoveryCode(res.recoveryCode);
    } catch {
      turnedDown({ error: t("errors.network"), code: "network" });
    } finally {
      setBusy(false);
    }
  };

  // The first screen: sign in or create an account, not over the app (adding) and not the recovery screen.
  const intro = !adding && mode !== "recover";

  if (mode === "link") {
    return (
      <Shell>
        <LinkWithCode
          initialToken={linkToken}
          onBack={() => switchMode("in")}
          onSignedIn={() => (adding ? adding.onAdded(false) : void arrive(afterSignIn()))}
        />
      </Shell>
    );
  }

  if (recoveryCode) {
    // The code is saved as a plain text file too, with the username it belongs to, so it can be kept with
    // other things rather than only on this screen.
    const download = () => {
      const text = `Parley\n${t("auth.field.recoveryCode")}: ${recoveryCode}\n${t("auth.field.username")}: ${handle}\n\n${t("auth.recovery.fileNote")}\n`;
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "parley-recovery-code.txt";
      a.click();
      URL.revokeObjectURL(url);
      return true;
    };
    return (
      <Shell>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="metal grid size-16 place-items-center rounded-[22px] shadow-[0_18px_36px_-16px_rgb(0_0_0/0.55)]">
            <KeyRound size={28} strokeWidth={1.7} />
          </span>
          <div>
            <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">{t("auth.recovery.title")}</h1>
            <p className="mx-auto mt-2 max-w-[36ch] text-[15px] leading-relaxed text-muted-foreground">{t("auth.recovery.body")}</p>
          </div>
        </div>
        <RecoveryPlate code={recoveryCode} />
        <div className="grid grid-cols-2 gap-2.5">
          <CopyButton text={recoveryCode} onCopied={(ok) => { if (!ok) refuse({ error: t("common.copyFailed") }); }} className="w-full" />
          <ActionButton icon={Download} label={t("auth.recovery.download")} doneLabel={t("auth.recovery.downloaded")} onRun={download} className="w-full" />
        </div>
        {problems.form && (
          <p role="alert" className="-mt-2 flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-[14px] leading-snug text-destructive">
            <CircleAlert size={16} className="mt-px shrink-0" />
            {words(problems.form)}
          </p>
        )}
        {/* Held, not clicked: the code is the only way back in, so going on takes a deliberate press. */}
        <div className="flex flex-col gap-2.5">
          <HoldButton onConfirm={done} className={submit}>
            {t("auth.recovery.continue")}
          </HoldButton>
          <p className="text-center text-[13px] text-muted-foreground">{t("auth.recovery.hold")}</p>
        </div>
      </Shell>
    );
  }

  const passwordLabel = mode === "recover" ? t("auth.field.newPassword") : t("auth.field.password");
  // A recovery code belongs to one username, so the code can't be pasted or sent until the username is typed.
  const needsName = mode === "recover" && !handle.trim();
  // The username and password each say how far they are from their rule, and get a check once they pass it.
  const handleOk = mode === "up" && HANDLE_RULE.test(handle);
  const handleHint =
    mode === "up" && !handleOk
      ? handle.length > 0 && handle.length < MIN_HANDLE
        ? t("auth.field.addMore", { count: MIN_HANDLE - handle.length })
        : t("auth.field.usernameHint")
      : undefined;
  const passwordOk = mode !== "in" && password.length >= MIN_PASSWORD;
  const passwordHint =
    mode === "in" || passwordOk
      ? undefined
      : password.length > 0
        ? t("auth.field.addMore", { count: MIN_PASSWORD - password.length })
        : t("auth.field.passwordRule", { min: MIN_PASSWORD });

  return (
    <Shell intro={intro ? <Intro settled={settled} /> : undefined} launching={intro && !settled}>
      <AnimatePresence mode="wait" initial={false}>
        {mode === "recover" ? (
          <motion.div key="recover" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={fadeFast} className="flex flex-col items-center gap-4 text-center">
            <Logo size={56} className="drop-shadow-[0_16px_22px_rgb(0_0_0/0.22)]" />
            <div>
              <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">{t("auth.recover.title")}</h1>
              <p className="mx-auto mt-2 max-w-[36ch] text-[14.5px] leading-relaxed text-muted-foreground">{t("auth.recover.text")}</p>
            </div>
          </motion.div>
        ) : intro ? null : (
          <motion.div key="brand" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={fadeFast} className="flex flex-col items-center gap-3 text-center">
            <Logo size={76} className="mb-1 drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]" />
            <h1 className="text-[30px] leading-none font-bold tracking-[-0.025em]">Parley</h1>
            <p className="text-[14.5px] leading-relaxed text-balance text-muted-foreground">{t("auth.welcome.tagline")}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {endedNote && mode === "in" && (
        <p role="status" className="mt-4 rounded-2xl border border-border px-4 py-3 text-[14px] leading-relaxed text-muted-foreground">
          {t("auth.session.signedOut")}
        </p>
      )}

      {mode !== "recover" && (
        <Segmented
          id="auth-mode"
          label={t("auth.mode.label")}
          value={mode}
          onChange={(v) => switchMode(v as Mode)}
          options={[
            { value: "in", label: t("auth.mode.signIn") },
            { value: "up", label: t("auth.mode.signUp") },
          ]}
        />
      )}

      <form ref={formRef} onSubmit={onSubmit} noValidate className="-mb-2 flex flex-col">
        <AnimatePresence initial={false}>
          {mode === "up" && (
            <Reveal key="name">
              <TextField
                id="auth-name"
                label={t("auth.field.name")}
                value={name}
                onChange={edit("name", setName)}
                onBlur={left("name")}
                maxLength={MAX_NAME}
                limit={MAX_NAME}
                ok={!!name.trim()}
                autoComplete="name"
                error={words(problems.name)}
                shake={tries.name}
              />
            </Reveal>
          )}
        </AnimatePresence>
        <TextField
          id="auth-handle"
          label={t("auth.field.username")}
          value={handle}
          onChange={edit("handle", setHandle, (v) => v.toLowerCase())}
          onBlur={left("handle")}
          maxLength={MAX_HANDLE}
          limit={MAX_HANDLE}
          ok={handleOk}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint={handleHint}
          error={words(problems.handle)}
          shake={tries.handle}
        />
        <AnimatePresence initial={false}>
          {mode === "recover" && (
            <Reveal key="recovery">
              <TextField
                id="auth-recovery"
                label={t("auth.field.recoveryCode")}
                value={recovery}
                onChange={edit("recovery", setRecovery)}
                onBlur={left("recovery")}
                autoCapitalize="characters"
                spellCheck={false}
                disabled={needsName}
                hint={needsName ? t("auth.recover.nameFirst") : undefined}
                inputClassName={recovery ? "font-mono tracking-[0.06em]" : undefined}
                error={words(problems.recovery)}
                shake={tries.recovery}
              />
            </Reveal>
          )}
        </AnimatePresence>
        <TextField
          id="auth-password"
          label={passwordLabel}
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={edit("password", setPassword)}
          onBlur={left("password")}
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          placeholder={mode === "recover" ? t("auth.field.newPasswordHint", { min: MIN_PASSWORD }) : mode === "up" ? t("auth.field.passwordHint", { min: MIN_PASSWORD }) : undefined}
          ok={passwordOk}
          error={words(problems.password)}
          hint={passwordHint}
          shake={tries.password}
          // Hidden, the password is dots: they're spaced out and a touch larger so each one reads as its own mark.
          // The field stays a real password input, so password managers and autofill still work with it.
          inputClassName={showPassword ? undefined : "tracking-[0.2em] text-[18px]"}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("auth.field.hidePassword") : t("auth.field.showPassword")}
              aria-pressed={showPassword}
              className="hit-area relative me-2 grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground focus:outline-none focus-visible:bg-foreground/[0.06] focus-visible:text-foreground active:scale-95"
            >
              {showPassword ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
            </button>
          }
        />
        {/* Needed to make an account. Checked here and on the server, and not kept (lib/age.ts). */}
        <AnimatePresence initial={false}>
          {mode === "up" && (
            <Reveal key="birth">
              <TextField
                id="auth-birthDate"
                type="date"
                lifted
                label={t("auth.field.birthDate")}
                value={birthDate}
                onChange={edit("birthDate", setBirthDate)}
                onBlur={left("birthDate")}
                autoComplete="bday"
                ok={ageGate(birthDate) === "ok"}
                hint={t("auth.field.birthDateHint")}
                error={words(problems.birthDate)}
                shake={tries.birthDate}
              />
            </Reveal>
          )}
        </AnimatePresence>
        {/* Optional, so it comes after everything that's needed. */}
        <AnimatePresence initial={false}>
          {mode === "up" && (
            <Reveal key="phone">
              <TextField id="auth-phone" label={inBrowser ? t("auth.field.phoneIndia") : t("auth.field.phone")} value={phone} onChange={edit("phone", setPhone)} inputMode="tel" autoComplete="tel" error={words(problems.phone)} shake={tries.phone} hint={inBrowser ? t("auth.field.phoneHintIndia") : t("auth.field.phoneHint")} />
              {simAsked && simRead && (
                <div className="mt-3 rounded-2xl border border-border p-4">
                  {simRead.permission !== "granted" ? (
                    <>
                      <p className="text-[14px] text-muted-foreground">{t("auth.sim.noPermission")}</p>
                      <Button variant="glass" className="mt-3 w-full" onClick={() => void allowSims()}>
                        {t("auth.sim.allowPhone")}
                      </Button>
                    </>
                  ) : simRead.sims.length === 0 ? (
                    <p className="text-[14px] text-muted-foreground">{t("auth.sim.missingBody")}</p>
                  ) : (
                    <>
                      <p id="auth-sim-title" className="text-[15px] font-semibold">{t("auth.sim.pick")}</p>
                      <p className="mb-3 mt-1 text-[13px] text-muted-foreground">{t("auth.sim.pickHint")}</p>
                      <SimOptions sims={simRead.sims} value={simPick} onChange={setSimPick} labelledBy="auth-sim-title" />
                    </>
                  )}
                </div>
              )}
            </Reveal>
          )}
          {mode === "in" && needsCode && (
            <Reveal key="code">
              <TextField
                id="auth-code"
                label={t("auth.field.twoStep")}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={edit("code", setCode)}
                onBlur={left("code")}
                maxLength={8}
                autoFocus
                inputClassName="tracking-[0.2em]"
                hint={t("auth.field.twoStepHint")}
                error={words(problems.code)}
                shake={tries.code}
              />
            </Reveal>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {problems.form && (
            <Reveal key="form-problem">
              <p role="alert" className="mb-3 flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-[14px] leading-snug text-destructive">
                <CircleAlert size={16} className="mt-px shrink-0" />
                {words(problems.form)}
              </p>
            </Reveal>
          )}
        </AnimatePresence>

        {botKey && <div ref={botBox} className="mt-3 flex justify-center" />}
        <button type="submit" disabled={busy || needsName} aria-busy={busy || undefined} className={`${submit} mt-1 mb-2`}>
          {busy && <Spinner size={17} />}
          {busy
            ? t("common.working")
            : mode === "in"
              ? needsCode
                ? t("common.confirm")
                : t("auth.submit.signIn")
              : mode === "up"
                ? t("auth.submit.signUp")
                : t("auth.submit.reset")}
        </button>
      </form>

      {mode === "in" && canPasskey && !needsCode && (
        <button type="button" onClick={() => void signInWithPasskey()} disabled={busy} className="glass flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition-colors hover:bg-foreground/[0.05] disabled:opacity-60">
          <KeyRound size={17} aria-hidden /> {t("auth.passkey.signIn")}
        </button>
      )}

      <div className="flex flex-col items-center gap-1 text-[14px]">
        {mode === "in" && (
          <>
            <button type="button" onClick={() => switchMode("link")} className={textLink}>
              {t("auth.link.withCode")}
            </button>
            <button type="button" onClick={() => switchMode("recover")} className={textLink}>
              {t("auth.link.forgot")}
            </button>
          </>
        )}
        {mode === "recover" && (
          <button type="button" onClick={() => switchMode("in")} className={textLink}>
            {t("auth.link.backToSignIn")}
          </button>
        )}
      </div>

      {/* Over the app the language is the signed-in account's; a new account starts in it. */}
      {!adding && <LanguageButton value={lang} onChange={chooseLanguage} />}
    </Shell>
  );
}

// The recovery code as a plate: four groups of four, the same plate as the chat backup's key, so the two read alike.
function RecoveryPlate({ code }: { code: string }) {
  const groups = code.split("-");
  return (
    <div role="group" aria-label={code.replace(/-/g, " ")} className="metal rounded-[22px] px-4 pt-4 pb-4 select-text" dir="ltr">
      <ol className="grid grid-cols-2 gap-2.5">
        {groups.map((g, i) => (
          <li key={i} className="flex items-center justify-center rounded-[14px] bg-white/[0.07] py-3">
            <span className="font-mono text-[19px] leading-none font-semibold tracking-[0.12em]">{g}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// A text field whose label sits inside it and moves up out of the way once there's something typed, so the
// field keeps its name when filled. Under it sits its problem, or a hint, and on the right how much of its limit is
// used once that's near. A field that passes its check shows a tick. A refused field shakes.
function TextField({
  id,
  label,
  error,
  hint,
  trailing,
  inputClassName,
  onChange,
  limit,
  ok = false,
  shake,
  disabled,
  lifted,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  trailing?: ReactNode;
  inputClassName?: string;
  onChange: (value: string) => void;
  // The most the field takes; the count shows once it's near.
  limit?: number;
  ok?: boolean;
  // Goes up each time the field is refused on sending.
  shake?: number;
  disabled?: boolean;
  // Keeps the label lifted when the field shows something of its own (a date's blank segments), even while it's empty.
  lifted?: boolean;
}) {
  const shaker = useShake<HTMLDivElement>(shake);
  const value = String(input.value ?? "");
  const counted = limit !== undefined && nearLimit(value.length, limit);
  // Whether the label has to stay lifted: it's set from the value here, not from CSS peer selectors (which didn't
  // reliably match a filled field), so a filled field keeps its name above its text.
  const filled = value.length > 0 || !!lifted;
  const note = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const showRow = !!error || !!hint || counted;
  return (
    <div className="pb-3">
      {/* The field clips what is painted inside it, so a browser's own fill (autofill) keeps the rounded corners. */}
      <div ref={shaker} className={cn("field relative flex h-14 items-center overflow-hidden rounded-2xl", disabled && "opacity-60")} data-invalid={error ? "true" : undefined}>
        <input
          id={id}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={note}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          {...input}
          // The label does the placeholder's job; the placeholder (kept for screen readers' hints) stays unseen,
          // and is what tells the label whether the field is empty.
          placeholder={input.placeholder || " "}
          className={cn("peer h-full min-w-0 flex-1 rounded-none bg-transparent ps-4 pe-4 pt-[19px] pb-[5px] text-start text-[16px] outline-none placeholder:text-transparent disabled:cursor-not-allowed", inputClassName)}
        />
        <label
          htmlFor={id}
          className={cn(
            "pointer-events-none absolute start-4 top-1/2 max-w-[calc(100%-2rem)] origin-[0_50%] -translate-y-1/2 truncate text-[16px] text-muted-foreground transition-[top,scale,color] duration-150 ease-out rtl:origin-[100%_50%]",
            filled ? "top-[17px] scale-[0.74]" : "peer-focus:top-[17px] peer-focus:scale-[0.74]",
            error && "peer-focus:text-destructive",
          )}
        >
          {label}
        </label>
        <AnimatePresence initial={false}>
          {ok && (
            <motion.span
              key="ok"
              aria-hidden
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={popSpring}
              className="grid size-8 shrink-0 place-items-center rounded-full text-(--fresh-ink)"
            >
              <Check size={16} strokeWidth={2.4} />
            </motion.span>
          )}
        </AnimatePresence>
        {trailing}
      </div>
      {showRow && (
        <div className="flex items-start justify-between gap-3 px-1 pt-1.5">
          <div className="min-w-0 flex-1">
            <AnimatePresence initial={false} mode="wait">
              {error ? (
                <motion.p key="error" id={`${id}-error`} role="alert" initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={fadeFast} className="flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
                  <CircleAlert size={14} className="mt-[2px] shrink-0" />
                  {error}
                </motion.p>
              ) : hint ? (
                // Keyed by its words, so a hint that changes as you type fades to the new one.
                <motion.p key={`hint-${hint}`} id={`${id}-hint`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fadeFast} className="text-[12.5px] text-muted-foreground">
                  {hint}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
          {limit !== undefined && <CharCount value={value} max={limit} />}
        </div>
      )}
    </div>
  );
}

// The mark is drawn in one place, the same size in the launch cover and on the first screen, so it moves rather than changes.
const LAUNCH_MARK = "parley-launch-mark";
const LAUNCH_SIZE = 96;
// How long the mark is alone in the middle of the screen, as the native splash holds it, before it settles into its place.
const LAUNCH_MS = 480;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
// The name and the lines start once the mark has landed in its place (the mark's glide takes about 0.3 s from the settle).
const TEXT_DELAY = 0.3;

// The first screen: the mark, the name, and what Parley is in three short lines. The mark glides from the middle of the screen
// to its place, and the rest rises in after it.
function Intro({ settled }: { settled: boolean }) {
  const { t } = useI18n();
  const rows: { icon: LucideIcon; text: string }[] = [
    { icon: MessagesSquare, text: t("auth.intro.messages") },
    { icon: Phone, text: t("auth.intro.calls") },
    { icon: Radio, text: t("auth.intro.updates") },
  ];
  const up = settled ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 };
  return (
    <div className="flex flex-col items-center gap-7 text-center md:items-start md:gap-9 md:text-start">
      <div className="grid h-[109px] w-[96px] place-items-center">
        {settled && (
          <motion.div layoutId={LAUNCH_MARK} className="drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]">
            <Logo size={LAUNCH_SIZE} />
          </motion.div>
        )}
      </div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={up} transition={{ duration: 0.42, ease: EASE, delay: TEXT_DELAY }} className="flex flex-col gap-2.5">
        <h1 className="text-[34px] leading-none font-bold tracking-[-0.03em] md:text-[46px]">Parley</h1>
        <p className="max-w-[28ch] text-[15px] leading-relaxed text-balance text-muted-foreground md:max-w-[24ch] md:text-[18px]">{t("auth.welcome.tagline")}</p>
      </motion.div>
      <ul role="list" className="grid w-full max-w-[320px] gap-3.5 md:max-w-none">
        {rows.map(({ icon: Icon, text }, i) => (
          <motion.li key={text} initial={{ opacity: 0, y: 10 }} animate={up} transition={{ duration: 0.42, ease: EASE, delay: TEXT_DELAY + 0.08 + i * 0.07 }} className="flex items-center gap-3.5 text-start">
            <span className="glass grid size-10 shrink-0 place-items-center rounded-full">
              <Icon size={18} strokeWidth={1.8} aria-hidden />
            </span>
            <span className="text-[15px] leading-snug md:text-[16px]">{text}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

// The screen's frame. With an intro, a phone stacks it over the form and a wide screen sets the two side by side; without one,
// the form sits centred. `launching` holds the mark alone in the middle of the screen until the intro takes it.
function Shell({ children, intro, launching = false }: { children: ReactNode; intro?: ReactNode; launching?: boolean }) {
  return (
    // Motion here follows the device's reduced-motion setting; there's no account setting to read yet.
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {launching && (
          <motion.div key="launch" aria-hidden exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="app-canvas fixed inset-0 z-50 grid place-items-center">
            <motion.div layoutId={LAUNCH_MARK}>
              <Logo size={LAUNCH_SIZE} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {intro ? (
        <main className="app-canvas flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="m-auto grid w-full max-w-[940px] shrink-0 gap-10 px-5 py-10 md:grid-cols-[minmax(0,1fr)_400px] md:items-center md:gap-16 md:px-10 md:py-16">
            {intro}
            {/* During the launch the form waits, hidden, so it rises after the mark has landed, not under the cover. */}
            <div className={`${launching ? "opacity-0" : "enter-stagger"} flex w-full flex-col gap-5 md:max-w-[400px] md:justify-self-end`}>{children}</div>
          </div>
        </main>
      ) : (
        <main className="app-canvas flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-10">
          {/* Centred in the space there is; a taller screen (a phone, a small window) scrolls from its top. */}
          <div className="enter-stagger m-auto flex w-full max-w-[400px] shrink-0 flex-col gap-5">{children}</div>
        </main>
      )}
    </MotionConfig>
  );
}

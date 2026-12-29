"use client";

import type { PhoneProofConfig } from "@/lib/server/phone-proof";
import { e164Of, shownNumber, providerProof, sendCode, smsTrouble, type SentCode } from "@/lib/phone-sms";
import { noteSignedIn } from "@/lib/app-lock";
import { LOOK_COOKIE } from "@/lib/plus-look-script";
import { AnimatePresence, MotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, CircleAlert, Download, KeyRound, MailOpen, QrCode } from "lucide-react";
import { oauthSignIn, phoneProof, recoverAccount, signIn, signUp, suggestHandles, handleTaken, accountStatus, accountsHere, passkeySignIn, passkeySignInOptions } from "@/app/actions";
import { announceSpace, forgetAllCopies, forgetOtherSpaces, holdForAdding } from "@/lib/account-space";
import { cn } from "@/lib/cn";
import { DatePicker, isoOf } from "./date-picker";
import { browserRegion } from "@/lib/region";
import { callingCode, joinNumber, splitNumber, type Country } from "@/lib/dial";
import { keepSignupLook, type SignupLook } from "@/lib/signup-look";
import { PhoneField } from "./phone-field";
import { SignupPhoto } from "./signup-look";
import { ageGate } from "@/lib/age";
import type { Key, Lang } from "@/lib/i18n";
import type { Vars } from "@/lib/i18n/types";
import { failure, type Failure } from "@/lib/i18n/errors";
import { ActionButton, Button, CharCount, CopyButton, fadeFast, FloatField, HoldButton, keepFieldFocus, Logo, nearLimit, Reveal, Spinner, useReduceMotion, useShake } from "./ui";
import { NightGlow, StepBars, WaveTitle } from "./night";
import { usePathname } from "next/navigation";
import { setPageTheme } from "@/lib/theme";
import { InsecureBar } from "./insecure-bar";
import { useBotCheck } from "./bot-check";
// Only the link-from-another-device screen needs it, so its code loads when that screen opens.
const LinkWithCode = lazy(() => import("./link-with-code").then((m) => ({ default: m.LinkWithCode })));
import { useI18n } from "./i18n";
import { PASSWORD_MIN, passwordProblem } from "@/lib/password-rule";
import { PasswordChecks } from "./password-checks";
import { HelloFilm, LAUNCH_MARK, LIGHTS_UP_MS, type Way } from "./first-run";
import { EASE_CSS } from "./motion";
import { LanguageButton } from "./language-picker";
import { InstallChip } from "./install";
import { SimOptions } from "./sim-cover";
import { canListSims, requestSimAccess, simStatus, type SimStatus } from "@/lib/native/sim";

// An Indian mobile as typed, with or without +91 or 0. A rough check that decides whether sign-up asks which SIM has the
// number; the server settles the binding from the stored number.
function isIndianTyped(typed: string): boolean {
  return /^(91|0)?[6-9]\d{9}$/.test(typed.replace(/\D/g, ""));
}

type Mode = "in" | "up" | "recover" | "link";
type FieldName = "name" | "handle" | "phone" | "recovery" | "password" | "code" | "birthDate";

// A problem is kept as what went wrong, not its words, so it follows a change of language: a check made
// here (a key in auth.check.* or errors.auth.*) or the server's refusal (a code in errors.*).
type Problem = { check: Key; vars?: Vars } | { failure: Pick<Failure, "error" | "code" | "vars"> };

// Passwords need this many characters, and usernames follow the server's rule (both are checked again there).
const MIN_HANDLE = 3;
const MAX_HANDLE = 24;
const MAX_NAME = 40;
// A new username: letters and numbers only (older ones may have dots and underscores, and still sign in).
const HANDLE_RULE = /^[a-z0-9]{3,24}$/;

// The order the fields appear in, so the first one with a problem is the one that takes focus.
const FIELD_ORDER: FieldName[] = ["phone", "birthDate", "name", "handle", "recovery", "password", "code"];
// Creating an account, a screen at a time: the number (and the code texted to it), the date of birth, so someone too young has
// given nothing else, the name and photo, the username, and the password, which makes the account.
// The phone number is asked for only where an account needs one (India, problemOf); Parley is found by name and username,
// so everywhere else sign-up doesn't ask for a number at all (it can still be added later in Settings).
const ALL_STEPS = ["phone", "birthDate", "name", "handle", "password"] as const satisfies readonly FieldName[];
type Step = (typeof ALL_STEPS)[number];
const NO_PHONE_STEPS: readonly Step[] = ALL_STEPS.filter((s) => s !== "phone");
// Each question's picture; the name's is the person's own photo.
const STEP_TITLE = { name: "auth.step.name", handle: "auth.step.username", password: "auth.step.password", birthDate: "auth.step.birthDate", phone: "auth.step.phoneProof" } as const;

// A question, small over its large answer.
const QUESTION = "text-[20px] leading-[26px] font-bold tracking-[-0.015em] text-balance md:text-[24px] md:leading-[31px]";
const submit =
  "metal inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold select-none transition-[transform,filter,opacity] duration-200 metal-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";
// The small ones: a pill of the same glass.
const textLink = "glass-tile inline-flex h-10 items-center rounded-full px-4 text-[14.5px] font-semibold transition-[scale,opacity,background-color] duration-150 hover:bg-foreground/[0.07] active:scale-[0.97] disabled:opacity-50";
// The other ways in, under Sign in: a passkey, a code from another device.
const otherWay =
  "glass-tile flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full text-[15.5px] font-semibold transition-[transform,background-color] duration-150 hover:bg-foreground/[0.07] active:scale-[0.98] disabled:opacity-50";

// The field a refusal from the server is about, so it shows under that field rather than at the bottom.
const FIELD_OF: Partial<Record<string, FieldName>> = {
  "auth.nameMissing": "name",
  "auth.handleInvalid": "handle",
  "auth.handleTaken": "handle",
  "auth.phoneInvalid": "phone",
  "auth.phoneTaken": "phone",
  "auth.phoneRequired": "phone",
  "auth.phoneUnproved": "phone",
  "auth.passwordShort": "password",
  "auth.passwordShortCase": "password",
  "auth.passwordShortNumber": "password",
  "auth.passwordShortSymbol": "password",
  "auth.passwordShortCommon": "password",
  "auth.passwordShortName": "password",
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
  return next && /^\/(join|call-link|add|c|channels)\/[A-Za-z0-9_-]+$/.test(next) ? next : null;
}

// A group invite link's key rides in the address's fragment (#…), which the browser keeps through the redirect to sign in and
// never sends to the server. It goes back on with the link, so the group's name and picture still open on the join page.
function linkKey() {
  return typeof window !== "undefined" && /^#[A-Za-z0-9_-]{8,200}$/.test(window.location.hash) ? window.location.hash : "";
}

// Where to go once signed in: back to that invite link, else their chats.
function afterSignIn() {
  const next = inviteNext();
  return next ? next + linkKey() : "/chats";
}

// A new account goes to the first-run setup, then on to the invite link or its chats.
function afterSignUp() {
  const next = inviteNext();
  return next ? `/setup?next=${encodeURIComponent(next)}${linkKey()}` : "/setup";
}

// `linkToken` is set when the page was opened by scanning a link code's QR code with a phone's camera.
// Nothing outside the page changes what a browser can do, so there is nothing to subscribe to.
const noSubscribe = () => () => {};
// The same check as browserSupportsWebAuthn() in @simplewebauthn/browser, without loading that library on the sign-in page.
const passkeysInBrowser = () => typeof window.PublicKeyCredential === "function";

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
  // Just signed in with the account itself: the app it opens doesn't ask for the app lock's PIN on top (app-lock-gate.tsx).
  noteSignedIn();
  window.location.replace(to);
}

// Adding an account over the app asks with fetch rather than the actions themselves: an action that signs someone in makes
// the page draw itself again as that account, before its recovery code has been seen (app/api/accounts/add/route.ts).
async function askAdding<T>(mode: "up" | "in" | "recover", input: object): Promise<T> {
  const res = await fetch("/api/accounts/add", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, input }), credentials: "same-origin" });
  return (await res.json()) as T;
}

// The field of the first create-account question: the number where one is asked for, else the date of birth.
const firstQuestion = () => document.getElementById("auth-phone") ?? document.getElementById("auth-birthDate");
const clock = () => Date.now();

// `create` opens on Create account (a contact link's Create account button). `adding`: the screen is opened over the app to add
// another account (components/parley/accounts.tsx): the account signed in stays, nothing kept on the device is touched, and
// `onAdded` takes over once the new one is in.
const coarsePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export function AuthScreen({ linkToken = null, create = false, adding, endedNote = false, seen = true, inApp = false, proof = null }: { proof?: PhoneProofConfig | null; linkToken?: string | null; create?: boolean; endedNote?: boolean; seen?: boolean; inApp?: boolean; adding?: { onAdded: (created: boolean) => void; onCode?: () => void } }) {
  const { t, lang, setLang, errorText } = useI18n();
  // A browser that is shown the opening film (below) starts on Create account, the film's first choice, so choosing it has
  // nothing to draw again; Sign in switches the tab as the lights come up.
  const [mode, setMode] = useState<Mode>(linkToken ? "link" : create || (!seen && !adding && !endedNote) ? "up" : "in");
  const [busy, setBusy] = useState(false);
  // Which of the create-account screens is showing (STEPS).
  const [step, setStep] = useState(0);
  // Whether this browser's language points at India, so the phone number is asked for (problemOf). Off on the server and
  // the first paint, so the label never disagrees with the page it hydrates into.
  const inBrowser = useSyncExternalStore(noSubscribe, () => browserRegion() === "IN", () => false);
  // Came from someone's link or a group's invite: sign in says so, and that it goes straight there after.
  const invited = useSyncExternalStore(noSubscribe, () => /^\/(join|add)\//.test(inviteNext() ?? ""), () => false);
  // Proving a number by text message (lib/server/phone-proof.ts): when the server asks for it, every sign-up starts with its
  // number, which is texted a code and kept hidden, as Signal does.
  const [proving, setProving] = useState<PhoneProofConfig | null>(proof);
  // Made with Google or Apple (oauthSignIn): its proof stands in for a password, so that screen is skipped.
  const [oauth, setOauth] = useState<string | null>(null);
  // Opened by way of another address (an old link, a page that needs signing in), the page was painted for that one first.
  // The address turns to this page's only after it is drawn, so it is painted a moment later.
  const path = usePathname();
  useEffect(() => {
    const timer = setTimeout(() => setPageTheme(), 0);
    return () => clearTimeout(timer);
  }, [path]);
  useEffect(() => {
    if (proving) return;
    void phoneProof().then(setProving, () => {});
  }, [mode, proving]);
  const proveOn = !!proving?.required && !!proving.web;
  const STEPS: readonly Step[] = (inBrowser || proveOn ? ALL_STEPS : NO_PHONE_STEPS).filter((s) => !(oauth && s === "password"));
  const stepping = mode === "up";
  const asked: Step | null = stepping ? (STEPS[step] ?? null) : null;
  // A browser that has never opened Parley is shown the opening film first (HelloFilm, components/parley/first-run.tsx), which
  // ends on a choice of Create account or Sign in. The launch itself (the mark alone, then settled) is the frame's own state
  // (Shell), so settling doesn't draw the form again. Someone whose session ran out has been here before, whatever the browser
  // remembers.
  const hello = !seen && !adding && !linkToken && !endedNote;
  // Signed out, the screens show in Parley's own colours: the last account's Plus look, app colours and text size (which a page
  // this device kept, or its cookie, could bring back) are taken off. Not while adding an account over the one signed in.
  useEffect(() => {
    if (adding) return;
    // The phone's own bars take this screen's black (THEME_SCRIPT).
    (window as Window & { __parleyTheme?: () => void }).__parleyTheme?.();
    const root = document.documentElement;
    root.removeAttribute("data-plus-theme");
    root.style.removeProperty("--text-scale");
    document.cookie = `${LOOK_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  }, [adding]);
  // On a computer the first field has the cursor from the first frame, so typing works at once. A phone is left alone: focus
  // there would raise the keyboard. (During the film the form can't take the cursor; it is given it when the film ends, below.)
  const focusFirst = useCallback((which: Mode) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    (which === "up" ? firstQuestion() : document.getElementById("auth-handle"))?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (adding || linkToken || hello) return;
    focusFirst(create ? "up" : "in");
  }, [adding, linkToken, create, hello, focusFirst]);
  // On a computer each create-account screen opens with the cursor in its field. A phone's keyboard never comes up by itself:
  // it stays up only when it already was, going from one screen to the next.
  const arrived = useRef(false);
  const typing = useRef(false);
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true;
      return;
    }
    if (!asked) return;
    if (coarsePointer() && !typing.current) return;
    const id = window.setTimeout(() => document.getElementById(`auth-${asked}`)?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(id);
  }, [asked]);
  // The bot check, when the server has it on (bot-check.ts). Nobody sees it unless Cloudflare asks them to tick it.
  const { on: botOn, asking: botAsking, setBox: setBotBox, token: botToken, reset: resetBot } = useBotCheck(true, mode === "up" ? "signup" : "signin");
  // Problems by field; `form` is one that belongs to no single field (the network, too many attempts).
  const [problems, setProblems] = useState<Partial<Record<FieldName | "form", Problem>>>({});
  // Counts how often each field was refused on sending, so the field shakes each time, not only the first.
  const [tries, setTries] = useState<Partial<Record<FieldName, number>>>({});
  // Set once the person picks a language here. Signing in then makes it the account's language;
  // otherwise the account's own language is used. A new account always starts with the one on screen.
  const [picked, setPicked] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  // Whether this browser can sign in with a passkey. The server has no such check, so it starts as not offered.
  const canPasskey = useSyncExternalStore(noSubscribe, passkeysInBrowser, () => false);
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
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const name = [first.trim(), last.trim()].filter(Boolean).join(" ");
  const [look, setLook] = useState<SignupLook>({});
  const [handle, setHandle] = useState("");
  // The username that the server said is taken, as the person types on sign-up (see handleTaken). Kept with the name it was
  // asked for, so a name typed on since is not shown as taken.
  const [takenNow, setTakenNow] = useState<string | null>(null);
  // Free usernames offered when the one typed is taken (suggestHandles).
  const [ideas, setIdeas] = useState<string[]>([]);
  // On a phone the suggestions wait for the keyboard to go down, so they don't move under a thumb that's still typing.
  const [handleFocused, setHandleFocused] = useState(false);
  // A field nobody sees (people never fill it in; scripts that fill every field do), and when sign-up began.
  const [trap, setTrap] = useState("");
  const began = useRef(0);
  // The number as lib/dial.ts keeps it, and the country it is in: this browser's own until the code typed says another.
  const [typedPhone, setTypedPhone] = useState<string | null>(null);
  const [typedCountry, setCountry] = useState<Country | null>(null);
  const homeRegion = useSyncExternalStore(noSubscribe, browserRegion, () => null);
  const homeCode = callingCode(homeRegion);
  const phone = typedPhone ?? joinNumber(homeCode, "");
  const country = typedPhone === null ? (homeCode ? (homeRegion as Country) : null) : typedCountry;
  const phoneGiven = !!splitNumber(phone).rest.trim();
  // The number proved, and Firebase's word for it, kept for the account that is made at the end.
  const [proved, setProved] = useState<{ number: string; token: string } | null>(null);
  // The code texted to the number, once sent: the number it went to, when (for Send a new code), and how to check it.
  const [sent, setSent] = useState<{ to: string; at: number; code: SentCode } | null>(null);
  const [smsCode, setSmsCode] = useState("");
  const [, tick] = useState(0);
  useEffect(() => {
    if (!sent) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [sent]);
  const resendIn = sent ? Math.max(0, 30 - Math.floor((clock() - sent.at) / 1000)) : 0;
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
  // On sign-up, asks as the person types whether the username is taken. Waits for a pause in typing, so one ask covers a burst of
  // keys.
  // Nothing typed yet on the username step: a few free ones made from the name, to take with a tap.
  useEffect(() => {
    if (mode !== "up" || asked !== "handle" || handle !== "" || !name.trim()) return;
    let live = true;
    void suggestHandles(name, "").then((list) => { if (live) setIdeas(list); }).catch(() => {});
    return () => {
      live = false;
    };
  }, [mode, asked, handle, name]);
  useEffect(() => {
    if (mode !== "up" || !HANDLE_RULE.test(handle)) return;
    let live = true;
    const wait = window.setTimeout(() => {
      handleTaken(handle)
        .then((taken) => {
          if (!live) return;
          setTakenNow(taken ? handle : null);
          setIdeas([]);
          if (taken) void suggestHandles(name, handle).then((list) => { if (live) setIdeas(list); }).catch(() => {});
        })
        .catch(() => {});
    }, 400);
    return () => {
      live = false;
      window.clearTimeout(wait);
    };
  }, [handle, mode, name]);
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

  // Which way the last move went (Create account and Next forward, Back and Sign in back), so the screen that comes in
  // comes from that side; null until the first move, so the first screen only rises in with the rest.
  const [moved, setMoved] = useState<1 | -1 | null>(null);
  useEffect(() => {
    if (mode === "up" && !began.current) began.current = Date.now();
  }, [mode]);
  const switchMode = (next: Mode) => {
    if (next !== "up") setOauth(null);
    setMoved(next === "in" ? -1 : 1);
    setMode(next);
    setStep(0);
    setProblems({});
    setNeedsCode(false);
    setShowPassword(false);
  };
  // Back, on a create-account screen: the one before it, or sign in from the first.
  const stepBack = () => {
    typing.current = !!document.activeElement?.matches("input");
    setProblems({});
    // From the code, back to the number (to change it).
    if (sent) {
      setMoved(-1);
      setSent(null);
      return;
    }
    if (step > 0) {
      setMoved(-1);
      setStep(step - 1);
    } else switchMode("in");
  };
  // The film's title was answered: the form opens on that tab, and on a computer its first field takes the cursor once the
  // form can (the frame frees it as the lights come up).
  const chooseWay = (way: Way) => {
    if (way !== mode) switchMode(way);
    window.setTimeout(() => focusFirst(way), 60);
  };

  const done = () => {
    if (created) keepSignupLook(handle, look);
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
      // Loaded when a passkey is used, so the sign-in page does not wait for it.
      const { startAuthentication } = await import("@simplewebauthn/browser");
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
        if (mode === "up" && oauth) return undefined;
        if (!value) return { check: "auth.check.password" };
        if (mode === "in") return undefined;
        {
          const weak = passwordProblem(value, [handle, name]);
          return weak ? { check: `errors.${weak}`, vars: { min: PASSWORD_MIN } } : undefined;
        }
      case "code":
        return mode === "in" && needsCode && !value.trim() ? { check: "auth.check.twoStep" } : undefined;
      case "birthDate": {
        if (mode !== "up") return undefined;
        const age = ageGate(value);
        return age === "ok" ? undefined : { check: age === "tooYoung" ? "errors.auth.tooYoung" : "errors.auth.birthDateNeeded" };
      }
      case "phone":
        if (mode === "up" && proveOn) return !splitNumber(value).rest.trim() ? { failure: failure("auth.phoneInvalid") } : !e164Of(value, country) ? { failure: failure("auth.phoneInvalid") } : undefined;
        // An account made from India needs its number (auth.phoneRequired): it is what ties the account to a SIM.
        return mode === "up" && !splitNumber(value).rest.trim() && browserRegion() === "IN" ? { failure: failure("auth.phoneRequired") } : undefined;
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

  // A whole date of birth is checked as soon as it's in: under 13, the field shakes and says why, without waiting for it to be
  // left. A date field gives a value only once the whole date is there, and the years it passes through while one is typed
  // (0002, 0020, 0201) are never too young, so it doesn't fire half way.
  const editBirthDate = (raw: string) => {
    edit("birthDate", setBirthDate)(raw);
    if (mode === "up" && ageGate(raw) === "tooYoung") {
      setProblems((p) => ({ ...p, birthDate: { check: "errors.auth.tooYoung" } }));
      bump(["birthDate"]);
    }
  };

  // What the browser filled in by itself (a saved username and password) is in the fields but may not have reached the form's
  // own state: a password filled as the page opens isn't even shown to the page until it's pressed. Sending reads the fields
  // on this screen themselves, so it goes with what they show.
  const filled = (): Record<FieldName, string> => {
    const now = { ...values };
    const take: [FieldName, (v: string) => void, (v: string) => string][] = [
      ["handle", setHandle, (v) => v.toLowerCase()],
      ["password", setPassword, (v) => v],
    ];
    for (const [f, set, clean] of take) {
      const el = formRef.current?.querySelector<HTMLInputElement>(`#auth-${f}`);
      const v = el?.value ? clean(el.value) : "";
      if (v && v !== now[f]) {
        now[f] = v;
        set(v);
      }
    }
    // The name's two parts, filled in by the browser.
    const part = (id: string, was: string, set: (v: string) => void) => {
      const v = formRef.current?.querySelector<HTMLInputElement>(id)?.value ?? "";
      if (v && v !== was) set(v);
      return v || was;
    };
    now.name = [part("#auth-name", first, setFirst), part("#auth-lastName", last, setLast)].map((s) => s.trim()).filter(Boolean).join(" ");
    return now;
  };

  // Every check at once, when the form is sent. The first field with a problem takes focus, and each one shakes.
  const check = (vals: Record<FieldName, string>): boolean => {
    const found: Partial<Record<FieldName, Problem>> = {};
    for (const f of FIELD_ORDER) {
      const p = problemOf(f, vals[f]);
      if (p) found[f] = p;
    }
    setProblems(found);
    const bad = FIELD_ORDER.filter((f) => found[f]);
    bump(bad);
    if (bad[0]) {
      // Creating an account: the screen that asks for it comes back (its field takes the cursor when it does).
      const at = stepping ? STEPS.indexOf(bad[0] as Step) : -1;
      if (at >= 0 && at !== step) {
        setMoved(at > step ? 1 : -1);
        setStep(at);
      }
      else formRef.current?.querySelector<HTMLInputElement>(`#auth-${bad[0]}`)?.focus();
    }
    return bad.length === 0;
  };

  const refuse = (failure: Pick<Failure, "error" | "code" | "vars">) => {
    resetBot();
    const field = failure.code ? FIELD_OF[failure.code] : undefined;
    if (field === "phone") {
      setProved(null);
      setSent(null);
    }
    setProblems({ [field ?? "form"]: { failure } });
    if (field) {
      bump([field]);
      const at = stepping ? STEPS.indexOf(field as Step) : -1;
      if (at >= 0 && at !== step) setStep(at);
      else formRef.current?.querySelector<HTMLInputElement>(`#auth-${field}`)?.focus();
    }
  };

  // Continue with Google or Apple: the provider's window, then signed straight in, or on into making the account with the
  // name it gave (no password to choose).
  const providers = proving?.web && !adding ? proving.providers : [];
  const social = async (provider: "google" | "apple") => {
    if (!proving?.web || busy) return;
    setBusy(true);
    setProblems({});
    try {
      const proof = await providerProof(proving.web, provider, lang);
      if (!proof) return;
      const res = await oauthSignIn({ proof, botToken: await botToken(), language: chosen });
      if (!res.ok) return refuse(res);
      if (res.signedIn) return done();
      switchMode("up");
      setOauth(proof);
      if (res.name) {
        const [a, ...rest] = res.name.trim().split(/\s+/);
        setFirst(a ?? "");
        setLast(rest.join(" "));
      }
    } catch {
      setProblems({ form: { failure: failure("auth.oauthFailed") } });
    } finally {
      setBusy(false);
    }
  };

  // Texts a code to the number, the first time or again: the page for the code opens once it has gone.
  const textCode = async (to: string) => {
    if (!proving?.web) return;
    const at: FieldName = sent ? "code" : "phone";
    setBusy(true);
    try {
      const code = await sendCode(proving.web, to, "auth-sms-anchor", lang);
      setMoved(1);
      setSent({ to, at: clock(), code });
      setSmsCode("");
      setProblems({});
    } catch {
      setProblems({ [at]: { check: "auth.code.sendFailed" } });
      bump([at]);
    } finally {
      setBusy(false);
    }
  };

  // Proving the number: the first press of Next texts the code; the next one (or the sixth digit, by itself) checks it. True
  // once the number is proved, here or before.
  const provePhone = async (): Promise<boolean> => {
    if (!proving?.web) return false;
    const to = e164Of(phone, country)!;
    if (proved?.number === to) return true;
    setBusy(true);
    try {
      if (!sent || sent.to !== to) {
        await textCode(to);
        return false;
      }
      // Read from the field: the sixth digit sends the form in the same moment it is typed.
      const typed = (formRef.current?.querySelector<HTMLInputElement>("#auth-code")?.value ?? smsCode).replace(/\D/g, "");
      if (typed.length < 6) {
        setProblems({ code: { check: "auth.code.wrong" } });
        bump(["code"]);
        return false;
      }
      try {
        const token = await sent.code.confirm(typed);
        setProved({ number: to, token });
        setSent(null);
        return true;
      } catch (e) {
        setProblems({ code: { check: smsTrouble(e) === "wrong" ? "auth.code.wrong" : "auth.code.sendFailed" } });
        bump(["code"]);
        return false;
      }
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const vals = filled();
    typing.current = !!document.activeElement?.matches("input");
    // Creating an account, before its last screen: this screen's answer is checked, and the next one asked.
    if (asked && step < STEPS.length - 1) {
      const problem: Problem | undefined = problemOf(asked, vals[asked]) ?? (asked === "handle" && handleTakenNow ? { failure: failure("auth.handleTaken") } : undefined);
      if (problem) {
        setProblems({ [asked]: problem });
        bump([asked]);
        // On a phone, the keyboard's Done (or return) with nothing right yet puts the keyboard away, so the screen and what
        // it says can be seen; it used to hold the cursor in the field and leave no way out but the keyboard's own key.
        if (window.matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
        else formRef.current?.querySelector<HTMLInputElement>(`#auth-${asked}`)?.focus();
        return;
      }
      if (asked === "phone" && proveOn && !(await provePhone())) return;
      setProblems({});
      setMoved(1);
      setStep(step + 1);
      return;
    }
    if (!check(vals)) return;
    if (mode === "up" && handleTakenNow) return refuse(failure("auth.handleTaken"));
    // Proved at the start, but the number was changed since: back to it.
    const phoneProofToken = mode === "up" && proveOn ? proved?.token : undefined;
    if (mode === "up" && proveOn && !phoneProofToken) return refuse(failure("auth.phoneUnproved"));
    setBusy(true);
    // Adding an account: the server makes the new one active the moment it answers, so this page holds from before it asks
    // (lib/account-space.ts, holdForAdding) and lets go only if nobody was signed in.
    if (adding) holdForAdding(true);
    const turnedDown = (res: Pick<Failure, "error" | "code" | "vars">) => {
      if (adding) holdForAdding(false);
      refuse(res);
    };
    try {
      // A check still running is waited for, behind the button's spinner.
      const proof = await botToken();
      if (mode === "in") {
        const inInput = { handle: vals.handle, password: vals.password, code: needsCode ? code : undefined, language: chosen, botToken: proof };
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
        const upInput = { name: vals.name, handle: vals.handle, password: oauth ? "" : vals.password, oauth: oauth ?? undefined, took: began.current ? clock() - began.current : undefined, trap: trap || undefined, phone: phoneProofToken || !phoneGiven || !STEPS.includes("phone") ? "" : phone, phoneProof: phoneProofToken, birthDate, region: browserRegion() ?? undefined, language: lang, botToken: proof, sim: simPick ?? undefined };
        const res = adding ? await askAdding<Awaited<ReturnType<typeof signUp>>>("up", upInput) : await signUp(upInput);
        if (!res.ok) return turnedDown(res);
        setCreated(true);
        return setRecoveryCode(res.recoveryCode);
      }
      const recoverInput = { handle: vals.handle, recoveryCode: recovery, password: vals.password, language: chosen, botToken: proof };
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
        <Suspense fallback={null}>
          <LinkWithCode
            initialToken={linkToken}
            onBack={() => switchMode("in")}
            onSignedIn={() => (adding ? adding.onAdded(false) : void arrive(afterSignIn()))}
          />
        </Suspense>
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
      // The mark stays where it was on the form (a new account's first run never loses sight of it); only what is under it
      // changes. Adding an account over the app has no mark, so there the screen keeps its key.
      <Shell
        intro={!adding}
        light={3}
        stage="recovery"
        // Held, not clicked: the code is the only way back in, so going on takes a deliberate press. It is at the foot, where
        // each question's Next was.
        foot={
          <>
            <HoldButton onConfirm={done} hint={t("auth.recovery.hold")} className={cn(submit, "h-14 text-[17px]")}>
              {t("auth.recovery.continue")}
            </HoldButton>
          </>
        }
      >
        {adding ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="metal grid size-16 place-items-center rounded-[22px] shadow-[0_18px_36px_-16px_rgb(0_0_0/0.55)]">
              <KeyRound size={28} strokeWidth={1.7} />
            </span>
            <div>
              <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">{t("auth.recovery.title")}</h1>
              <p className="mx-auto mt-2 max-w-[36ch] text-[15px] leading-relaxed text-muted-foreground">{t("auth.recovery.body")}</p>
            </div>
          </div>
        ) : (
          // A new account's first run: the same layout as the questions before it.
          <div className="mt-8 mb-2 flex flex-col items-center text-center">
            <WaveTitle text={t("auth.recovery.title")} className={cn(QUESTION, "text-[28px] leading-[34px] md:text-[34px] md:leading-[40px]")} />
            <p className="mt-2 max-w-[36ch] text-[16px] leading-6 text-balance text-muted-foreground">{t("auth.recovery.body")}</p>
          </div>
        )}
        <RecoveryPlate code={recoveryCode} />
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
          <CopyButton text={recoveryCode} onCopied={(ok) => { if (!ok) refuse({ error: t("common.copyFailed") }); }} className="w-full min-w-0 px-2" />
          <ActionButton icon={Download} label={t("auth.recovery.download")} doneLabel={t("auth.recovery.downloaded")} onRun={download} className="w-full min-w-0 px-2" />
        </div>
        {problems.form && (
          <p role="alert" className="-mt-2 flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-[14px] leading-snug text-destructive">
            <CircleAlert size={16} className="mt-px shrink-0" />
            {words(problems.form)}
          </p>
        )}
      </Shell>
    );
  }

  // The line under a create-account question, only where the question can't be answered without it: that a text is coming, and
  // the number it went to.
  const stepReason = asked === "phone" && proveOn ? (sent ? shownNumber(sent.to) : t("auth.field.phoneProofHint")) : null;
  const passwordLabel = mode === "recover" ? t("auth.field.newPassword") : t("auth.field.password");
  // A recovery code belongs to one username, so the code can't be pasted or sent until the username is typed.
  const needsName = mode === "recover" && !handle.trim();
  // The username and password each say how far they are from their rule, and get a check once they pass it.
  const handleOk = mode === "up" && HANDLE_RULE.test(handle);
  const handleTakenNow = handleOk && takenNow === handle;
  const handleHint =
    mode === "up" && !handleOk
      ? handle.length > 0 && handle.length < MIN_HANDLE
        ? t("auth.field.addMore", { count: MIN_HANDLE - handle.length })
        : undefined
      : undefined;
  const weakPassword = !!password && mode !== "in" && !!problems.password && !!passwordProblem(password, [handle, name]);
  const passwordOk = mode !== "in" && !passwordProblem(password, [handle, name]);
  // Whether this create-account screen's answer is ready to go on with. Next is quiet until it is (it can still be pressed:
  // that is how an answer that isn't right gets told what is wrong with it).
  const stepReady = asked === "name" ? !!name.trim() : asked === "handle" ? handleOk && !handleTakenNow : asked === "password" ? passwordOk : asked === "birthDate" ? ageGate(birthDate) === "ok" : sent ? smsCode.length === 6 : !!e164Of(phone, country);
  // How a screen's own parts come in after a move: all together (data-step-in takes the stagger's wait off them).
  const stepIn = moved === 1 ? "[animation:step-in-end_420ms_var(--ease-out)_both]" : moved === -1 ? "[animation:step-in-start_420ms_var(--ease-out)_both]" : undefined;
  // Sign in opened straight (not out of the first-run film, which carries the mark in itself): the mark settles from above,
  // then the fields and the buttons rise in after it, one beat apart, as one entrance.
  const entering = !hello && !moved && !asked && mode === "in" && !adding;
  return (
    <Shell
      intro={intro}
      hello={hello}
      splash={inApp}
      onWay={chooseWay}
      stage={stepping ? "steps" : "form"}
      light={stepping ? step + (sent ? 1 : 0) : 4}
      // The foot of the screen, as on a phone's own sign-in and sign-ups: on sign in, the way out to making an account; and
      // the language, which over the app (adding an account) is the signed-in account's.
      foot={
        <>
          {mode === "in" && !needsCode && (
            <button type="button" data-to="up" onClick={() => switchMode("up")} className={cn("flex h-12 w-full items-center justify-center rounded-full glass-tile text-[15.5px] font-semibold transition-[background-color,scale] duration-150 hover:bg-foreground/[0.09] active:scale-[0.98]", moved === -1 && "[animation:enter-rise_420ms_var(--ease-out)_120ms_both]", entering && "[animation:auth-rise_440ms_var(--ease-out)_120ms_both]")}>
              {t("auth.mode.signUp")}
            </button>
          )}
          {!adding && (
            // The language, and beside it Parley as an app of its own where this browser can install it (install.tsx).
            <div className="flex flex-wrap items-center justify-center gap-1">
              <LanguageButton value={lang} onChange={chooseLanguage} className="mx-0" />
              {mode === "in" && !needsCode && <InstallChip />}
            </div>
          )}
        </>
      }
      bar={
        stepping ? (
          <>
            <button type="button" onClick={stepBack} aria-label={t("common.back")} className="glass absolute start-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-foreground/85 transition-[background-color,color,scale] duration-150 hover:text-foreground active:scale-[0.94] rtl:-scale-x-100">
              <ChevronLeft size={23} strokeWidth={2} className="-ms-0.5" />
            </button>
            {/* How far along this is. */}
            <StepBars count={STEPS.length} at={step} label={t("setup.progress", { step: step + 1, total: STEPS.length })} name={t("auth.mode.signUp")} className="absolute start-[60px] end-1 top-1/2 -translate-y-1/2" />
          </>
        ) : null
      }
    >
      {/* The screen's heading. A plain element, not one that fades out first: the screen under it changes shape in the same
          frame (sign in sits in the middle, a create-account question starts at the top), so a heading still leaving would
          jump with it. It comes in together with the form, as one screen. */}
      {mode === "recover" ? (
        <div key="recover" data-step-in={moved ? "" : undefined} className={cn("flex flex-col items-center gap-4 text-center", stepIn)}>
          <WaveTitle text={t("auth.recover.title")} className={cn(QUESTION, "text-[28px] leading-tight")} />
        </div>
      ) : intro || asked ? null : (
        // Over the app (adding an account) the mark and the name head sign in only; a create-account question is its own
        // heading under Back and the progress.
        <div key="brand" data-auth-brand data-step-in={moved ? "" : undefined} className={cn("flex flex-col items-center gap-3 text-center", stepIn)}>
          <Logo size={76} className={cn("mb-1 drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]", entering && "[animation:auth-mark-in_620ms_var(--ease-out)_both]")} />
          <h1 className={cn("text-[30px] leading-none font-bold tracking-[-0.025em]", entering && "[animation:auth-rise_480ms_var(--ease-out)_40ms_both]")}>Parley</h1>
        </div>
      )}

      {invited && !endedNote && mode === "in" && (
        // An envelope, opened: someone's link brought them here.
        <p role="status" data-invited-note className={cn("mt-4 inline-flex items-center gap-2 self-center rounded-full bg-foreground/[0.05] py-1.5 ps-1.5 pe-4 text-[14px] font-medium text-foreground/80", entering && "[animation:auth-rise_480ms_var(--ease-out)_60ms_both]")}>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08)]">
            <MailOpen size={14} strokeWidth={2} aria-hidden />
          </span>
          {t("auth.invitedShort")}
        </p>
      )}

      {endedNote && mode === "in" && (
        <p role="status" className="mt-4 rounded-2xl border border-border px-4 py-3 text-[14px] leading-relaxed text-muted-foreground">
          {t("auth.session.signedOut")}
        </p>
      )}

      {/* Firebase's invisible check that a person is asking for the code sits here, outside the pages that come and go. */}
      {proveOn && stepping && <div id="auth-sms-anchor" className="absolute" />}

      {/* Creating an account, the form is one screen a question: keyed by the screen, so each rises in whole. */}
      <form
        ref={formRef}
        key={asked ? `step-${asked}${asked === "phone" && sent ? "-code" : ""}` : `form-${mode}`}
        onSubmit={onSubmit}
        onMouseDown={keepFieldFocus}
        // The first press or key on the page lets the page read a password the browser filled as it opened: the form takes it
        // then, before anything is drawn again (a field drawn with the form's own empty value would clear what was filled).
        onPointerDownCapture={() => window.setTimeout(filled, 0)}
        onKeyDownCapture={() => window.setTimeout(filled, 0)}
        noValidate
        data-step-in={moved ? "" : undefined}
        className={cn("flex flex-col", asked ? "flex-1" : "-mb-2", stepIn, !moved && asked && "[animation:enter-rise_460ms_var(--ease-out)_both]", entering && "[animation:auth-rise_480ms_var(--ease-out)_80ms_both]")}
      >
        {asked && (
          <div className={cn("flex flex-col items-center text-center", asked === "name" ? "mt-3 mb-4" : "mt-7 mb-4 md:mt-4", (asked === "phone" || asked === "birthDate") && "mb-6")}>
            {asked === "name" && <SignupPhoto value={look} onChange={setLook} />}
            <WaveTitle text={t(asked === "phone" && sent ? "auth.step.code" : STEP_TITLE[asked])} className={QUESTION} />
            {stepReason && <p data-beat style={{ "--beat": 2 } as CSSProperties} className="mt-1.5 max-w-[34ch] text-[15px] leading-6 text-balance text-muted-foreground">{stepReason}</p>}
          </div>
        )}
        <AnimatePresence initial={false}>
          {asked === "name" && (
            <Reveal eased key="name">
              <div className="flex flex-col">
                <TextField
                  id="auth-name"
                  huge
                  label={t("auth.field.firstName")}
                  value={first}
                  onChange={edit("name", setFirst)}
                  onBlur={left("name")}
                  maxLength={Math.max(1, MAX_NAME - (last ? last.length + 1 : 0))}
                  limit={Math.max(1, MAX_NAME - (last ? last.length + 1 : 0))}
                  autoComplete="given-name"
                  error={words(problems.name)}
                  shake={tries.name}
                />
                <TextField id="auth-lastName" huge label={t("auth.field.lastName")} value={last} onChange={setLast} maxLength={Math.max(1, MAX_NAME - first.length - 1)} autoComplete="family-name" />
              </div>
            </Reveal>
          )}
        </AnimatePresence>
        {(!asked || asked === "handle") && (
        <TextField
          id="auth-handle"
          big
          huge={!!asked}
          prefix="@"
          label={t("auth.field.username")}
          value={handle}
          onChange={edit("handle", setHandle, (v) => (mode === "up" ? v.toLowerCase().replace(/[^a-z0-9]/g, "") : v.toLowerCase()))}
          onFocus={() => setHandleFocused(true)}
          onBlur={() => { setHandleFocused(false); left("handle")(); }}
          maxLength={MAX_HANDLE}
          limit={MAX_HANDLE}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint={handleHint}
          error={words(problems.handle) ?? (handleTakenNow ? errorText(failure("auth.handleTaken")) : null)}
          shake={tries.handle}
        />
        )}
        {/* Taken: a few free ones made from the name, to pick with a tap. */}
        <AnimatePresence initial={false}>
          {asked === "handle" && (handleTakenNow || handle === "") && ideas.length > 0 && !(handleFocused && coarsePointer()) && (
            <Reveal eased key="ideas">
              <div className="-mt-1 mb-2 flex flex-col gap-2 px-1" data-handle-ideas>
                <div role="group" aria-label={t("auth.username.suggest")} className="flex flex-wrap justify-center gap-2">
                  {ideas.map((idea) => (
                    <button key={idea} type="button" onClick={() => setHandle(idea)} className="glass-tile h-10 rounded-full px-4 text-[14.5px] font-semibold transition-[scale,background-color] duration-150 hover:bg-foreground/[0.07] active:scale-95">
                      @{idea}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {mode === "recover" && (
            <Reveal eased key="recovery">
              <TextField
                id="auth-recovery"
                label={t("auth.field.recoveryCode")}
                value={recovery}
                onChange={edit("recovery", setRecovery)}
                onBlur={left("recovery")}
                autoCapitalize="characters"
                spellCheck={false}
                                inputClassName={recovery ? "font-mono tracking-[0.06em]" : undefined}
                error={words(problems.recovery)}
                shake={tries.recovery}
              />
            </Reveal>
          )}
        </AnimatePresence>
        {asked === "password" && (
          // The username chosen on the screen before, for the browser's password manager: it saves the new password under the
          // username. Out of sight, and out of the tab order.
          <input type="text" name="username" autoComplete="username" value={handle} readOnly tabIndex={-1} aria-hidden className="sr-only" />
        )}
        {(!asked || asked === "password") && (
        <TextField
          id="auth-password"
          big
          huge={!!asked}
          label={passwordLabel}
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={edit("password", setPassword)}
          onBlur={left("password")}
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          placeholder={mode === "recover" ? t("auth.field.newPasswordHint", { min: PASSWORD_MIN }) : mode === "up" ? t("auth.field.passwordHint", { min: PASSWORD_MIN }) : undefined}
          // What a new password is missing is said by the checks under it, not twice.
          error={weakPassword ? undefined : words(problems.password)}
          shake={tries.password}
          // Hidden, the password is dots: they're spaced out and a touch larger so each one reads as its own mark.
          // The field stays a real password input, so password managers and autofill still work with it.
          // On its own screen the placeholder carries the rule, which is longer than a name: it is set smaller so it fits a phone.
          inputClassName={cn("placeholder:tracking-normal", !showPassword && password && "tracking-[0.2em]")}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("auth.field.hidePassword") : t("auth.field.showPassword")}
              aria-pressed={showPassword}
              className={cn(
                "hit-area relative grid shrink-0 place-items-center rounded-full text-muted-foreground transition-[color,transform] duration-150 ease-out hover:text-foreground focus:outline-none focus-visible:text-foreground active:scale-[0.92]",
                "me-2 size-10",
              )}
            >
              <EyeMark open={showPassword} size={20} />
            </button>
          }
        />
        )}
        {/* What a new password needs, ticked off as it is typed: always there while making an account, and on a reset once one is typed. */}
        <AnimatePresence initial={false}>
          {(asked === "password" || (mode === "recover" && password)) && (
            <Reveal eased key="password-checks">
              <PasswordChecks password={password} own={[handle, name]} flagged={weakPassword} className="px-1 pt-1 pb-3" />
            </Reveal>
          )}
        </AnimatePresence>
        {/* Forgot the password: small, under the password, where it is looked for (an iPhone's own sign-ins put it there). */}
        {mode === "in" && !needsCode && (
          <div className="-mt-0.5 mb-3 flex justify-center">
            <button type="button" onClick={() => switchMode("recover")} className={textLink}>
              {t("auth.link.forgot")}
            </button>
          </div>
        )}
        {/* Needed to make an account. Checked here and on the server, and not kept (lib/age.ts). */}
        <AnimatePresence initial={false}>
          {asked === "birthDate" && (
            <Reveal eased key="birth">
              <BirthDateField
                id="auth-birthDate"
                label={t("auth.field.birthDate")}
                pickLabel={t("auth.field.birthDatePick")}
                value={birthDate}
                onChange={editBirthDate}
                onBlur={left("birthDate")}
                error={words(problems.birthDate)}
                shake={tries.birthDate}
              />
            </Reveal>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {asked === "phone" && (
            <Reveal eased key="phone">
              {proveOn && sent ? (
                <>
                  <CodeBoxes
                    id="auth-code"
                    label={t("auth.field.smsCode")}
                    value={smsCode}
                    onChange={(raw) => {
                      const v = raw.replace(/\D/g, "").slice(0, 6);
                      edit("code", setSmsCode)(v);
                      // The whole code is in (typed, or filled in from the message): it is checked at once.
                      if (v.length === 6 && !busy) window.setTimeout(() => formRef.current?.requestSubmit(), 60);
                    }}
                    error={words(problems.code)}
                    shake={tries.code}
                  />
                  <div className="mt-4 flex flex-wrap justify-center gap-2 tabular-nums">
                    <button type="button" className={cn(textLink, "px-3.5 text-[13.5px]")} disabled={busy} onClick={stepBack}>
                      {t("auth.code.change")}
                    </button>
                    <button type="button" className={cn(textLink, "px-3.5 text-[13.5px]")} disabled={busy || resendIn > 0} onClick={() => void textCode(sent.to)}>
                      {resendIn > 0 ? `${t("auth.code.resend")} (0:${String(resendIn).padStart(2, "0")})` : t("auth.code.resend")}
                    </button>
                  </div>
                </>
              ) : (
                <PhoneField
                  id="auth-phone"
                  value={phone}
                  country={country}
                  onChange={(v, c) => {
                    setCountry(c);
                    edit("phone", setTypedPhone)(v);
                  }}
                  error={words(problems.phone)}
                  shake={tries.phone}
                />
              )}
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
            <Reveal eased key="code">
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
            <Reveal eased key="form-problem">
              <p role="alert" className="mb-3 flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-[14px] leading-snug text-destructive">
                <CircleAlert size={16} className="mt-px shrink-0" />
                {words(problems.form)}
              </p>
            </Reveal>
          )}
        </AnimatePresence>

        {/* The bot check, under the fields, there only while Cloudflare wants its box ticked (bot-check.ts). */}
        {botOn && <div ref={setBotBox} data-bot-box={botAsking ? "asking" : "quiet"} className={botAsking ? "mb-3" : "h-0 overflow-hidden"} />}
        {/* A create-account screen's button is at the foot of the screen, above the keyboard on a phone. */}
        {asked && <div className="min-h-8 flex-1" />}
        {asked && step === STEPS.length - 1 && (
          // To read before the account is made.
          <p data-legal className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px] text-muted-foreground">
            <a href="/terms" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">{t("settings.help.terms")}</a>
            <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">{t("settings.help.privacy")}</a>
          </p>
        )}
        <div className={cn("flex items-center gap-2.5", !asked && "mt-1 mb-2")}>
          <button type="submit" disabled={busy || needsName} aria-busy={busy || undefined} data-ready={asked ? stepReady : undefined} className={cn(submit, "h-14 min-w-0 flex-1 text-[17px]")}>
            {busy && <Spinner size={17} />}
            {busy
              ? t("common.working")
              : mode === "in"
                ? needsCode
                  ? t("common.confirm")
                  : t("auth.submit.signIn")
                : mode === "up"
                  ? step < STEPS.length - 1
                    ? t("common.next")
                    : t("auth.submit.signUp")
                  : t("auth.submit.reset")}
            {/* The way on, once the answer is in. */}
            {asked && !busy && <ChevronRight size={20} strokeWidth={2.4} aria-hidden className={cn("-me-1 transition-[opacity,margin,scale] duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)] rtl:-scale-x-100", stepReady ? "opacity-100" : "-ms-7 scale-50 opacity-0")} />}
          </button>
        </div>
        {/* The other ways in, each by its name: a passkey, and a code from the app on another device. */}
        {mode === "in" && !needsCode && (
          <div className="mt-1 mb-2 flex flex-col gap-2.5">
            {canPasskey && (
              <button type="button" onClick={() => void signInWithPasskey()} disabled={busy} className={otherWay}>
                <KeyRound size={18} strokeWidth={1.9} aria-hidden />
                {t("auth.passkey.signIn")}
              </button>
            )}
            <button type="button" onClick={() => switchMode("link")} disabled={busy} className={otherWay}>
              <QrCode size={18} strokeWidth={1.9} aria-hidden />
              {t("auth.link.withCode")}
            </button>
          </div>
        )}
        {/* Nobody sees this field or tabs to it; a script that fills in every field fills it in too (signUp refuses it). */}
        {mode === "up" && <input name="website" tabIndex={-1} autoComplete="off" aria-hidden value={trap} onChange={(e) => setTrap(e.target.value)} className="pointer-events-none absolute h-0 w-0 opacity-0" />}
        {providers.length > 0 && ((mode === "in" && !needsCode) || (mode === "up" && step === 0 && !oauth)) && (
          <div data-social className="mt-4 flex flex-col gap-2.5">
            <div aria-hidden className="flex items-center gap-3 text-[13px] text-muted-foreground">
              <span className="h-px flex-1 bg-foreground/10" />
              {t("auth.oauth.or")}
              <span className="h-px flex-1 bg-foreground/10" />
            </div>
            {providers.map((p) => (
              <button key={p} type="button" disabled={busy} onClick={() => void social(p)} className={otherWay}>
                {p === "google" ? <GoogleMark /> : <AppleMark />}
                {t(p === "google" ? "auth.oauth.google" : "auth.oauth.apple")}
              </button>
            ))}
          </div>
        )}
      </form>

      {mode === "recover" && (
        <div className="-mt-3 flex flex-col items-center text-[14px]">
          <button type="button" onClick={() => switchMode("in")} className={textLink}>
            {t("auth.link.backToSignIn")}
          </button>
        </div>
      )}

    </Shell>
  );
}

// A tap on the page away from any field or button puts the keyboard away. Safari on an iPhone doesn't do it by itself: a field
// kept the cursor (and the keyboard stayed up) however often the page around it was tapped.
function awayFromField(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType === "mouse") return;
  const at = document.activeElement;
  if (!(at instanceof HTMLElement) || !at.matches("input, textarea, [contenteditable]")) return;
  if (e.target instanceof Element && e.target.closest("input, textarea, button, a, label, select, [role=button], [contenteditable], [data-date-parts]")) return;
  at.blur();
}

// The providers' own marks, as their sign-in guidelines ask: Google's "G" in its four colours, Apple's in the text's colour.
function GoogleMark() {
  return (
    <svg aria-hidden width="19" height="19" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg aria-hidden width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.37 12.73c-.03-2.66 2.17-3.94 2.27-4-1.24-1.81-3.16-2.06-3.84-2.09-1.63-.17-3.19.96-4.02.96-.83 0-2.1-.94-3.46-.91-1.78.03-3.42 1.04-4.34 2.63-1.85 3.21-.47 7.96 1.33 10.56.88 1.27 1.93 2.7 3.3 2.65 1.33-.05 1.83-.86 3.43-.86 1.6 0 2.05.86 3.45.83 1.43-.03 2.33-1.3 3.2-2.58 1.01-1.47 1.42-2.9 1.45-2.97-.03-.01-2.77-1.06-2.8-4.22zM13.73 4.92c.73-.89 1.23-2.12 1.09-3.35-1.06.04-2.34.7-3.1 1.59-.68.79-1.28 2.05-1.12 3.26 1.18.09 2.39-.6 3.13-1.5z" />
    </svg>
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

// The code from a text message: six boxes, drawn over one real field, so the keyboard's own offer of the code, a paste and a
// screen reader all have the one field to deal with.
function CodeBoxes({ id, label, value, onChange, error, shake }: { id: string; label: string; value: string; onChange: (raw: string) => void; error?: string | null; shake?: number }) {
  const [on, setOn] = useState(false);
  const shaker = useShake<HTMLDivElement>(shake, "field", !!error);
  const at = Math.min(value.length, 5);
  return (
    <div className="pb-3">
      <div ref={shaker} dir="ltr" className="relative mx-auto flex max-w-[360px] gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} aria-hidden data-on={(on && i === at) || undefined} data-invalid={error ? true : undefined} className={cn("field grid h-[58px] min-w-0 flex-1 place-items-center text-[24px] font-semibold tabular-nums", on && i === at && "field-on")}>
            {value[i] ? <span className="digit-pop">{value[i]}</span> : (on && i === at ? <span className="h-6 w-[2px] rounded-full bg-foreground [animation:caret-blink_1.1s_steps(1)_infinite]" /> : null)}
          </span>
        ))}
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setOn(true)}
          onBlur={() => setOn(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 size-full bg-transparent text-[16px] text-transparent caret-transparent opacity-0 outline-none"
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start justify-center gap-1.5 px-1 pt-2.5 text-[13px] leading-snug text-destructive">
          <CircleAlert size={14} className="mt-[2px] shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// The show-password mark says what the field shows now: an open eye while the password can be read, the same eye struck
// through while it is dots. Changing over, the stroke draws across the eye (or is taken back off it) and the eye blinks
// shut and open round it, in 260 ms.
function EyeMark({ open, size }: { open: boolean; size: number }) {
  const reduce = useReduceMotion();
  const ease = [0.22, 1, 0.36, 1] as const;
  const timing = reduce ? { duration: 0 } : { duration: 0.26, ease };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.g
        key={open ? "open" : "shut"}
        initial={reduce ? false : { scaleY: 0.2 }}
        animate={{ scaleY: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.24, ease }}
        style={{ transformOrigin: "12px 12px" }}
      >
        <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
        <circle cx="12" cy="12" r="3" />
      </motion.g>
      {/* The stroke through it, with a gap cut either side in the field's colour so it reads over the eye's lines. */}
      <motion.path d="M3 3 21 21" initial={false} animate={{ pathLength: open ? 0 : 1, opacity: open ? 0 : 1 }} transition={timing} stroke="var(--background)" strokeWidth={4.6} />
      <motion.path d="M3 3 21 21" initial={false} animate={{ pathLength: open ? 0 : 1, opacity: open ? 0 : 1 }} transition={timing} />
    </svg>
  );
}

// ----- The date of birth -----

type DatePart = "day" | "month" | "year";
type DateParts = Record<DatePart, string>;
const PART_LENGTH: Record<DatePart, number> = { day: 2, month: 2, year: 4 };
// The zero of each set of digits a phone's keyboard may type in (Arabic, Persian, the Indian scripts, Thai, Lao, Burmese,
// Khmer, full width), so a date typed in any of them reads as the same numbers.
const DIGIT_ZEROS = [0x30, 0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xde6, 0xe50, 0xed0, 0x1040, 0x17e0, 0xff10];
function westernDigits(text: string): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
    out += zero === undefined ? ch : String(cp - zero);
  }
  return out;
}

// The order the language writes a date in (day first in most of the world, month first in American English, year first in
// Chinese, Japanese, Korean, Hungarian, Lithuanian and Persian) and the mark between its parts.
function dateShape(lang: string): { order: DatePart[]; sep: string } {
  try {
    const parts = new Intl.DateTimeFormat(lang, { day: "2-digit", month: "2-digit", year: "numeric", calendar: "gregory", numberingSystem: "latn" }).formatToParts(new Date(2001, 7, 14));
    const order = parts.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => p.type as DatePart);
    const sep = parts.find((p) => p.type === "literal")?.value.trim().replace(/[^\p{P}\p{S}]/gu, "") || "/";
    if (order.length === 3) return { order, sep: sep.slice(0, 1) };
  } catch {
    // An old browser: day, month, year.
  }
  return { order: ["day", "month", "year"], sep: "/" };
}

// What each empty part shows: the first letter of the part's name in the language, as each language writes the pattern
// (DD MM YYYY, TT MM JJJJ, JJ MM AAAA, ДД ММ ГГГГ). A script with no letters to speak of in that way gets DD MM YYYY.
function datePlaceholders(lang: string): DateParts {
  const fallback = { day: "DD", month: "MM", year: "YYYY" };
  try {
    const names = new Intl.DisplayNames(lang, { type: "dateTimeField" });
    const first = (p: DatePart) => (names.of(p) ?? "").trim().charAt(0).toLocaleUpperCase(lang);
    const letters = { day: first("day"), month: first("month"), year: first("year") };
    if (!Object.values(letters).every((l) => /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]$/u.test(l))) return fallback;
    return { day: letters.day.repeat(2), month: letters.month.repeat(2), year: letters.year.repeat(4) };
  } catch {
    return fallback;
  }
}

const fieldSizing = () => CSS.supports("field-sizing", "content");
const noFieldSizing = () => false;

function partsOf(iso: string): DateParts {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? { year: m[1], month: m[2], day: m[3] } : { day: "", month: "", year: "" };
}

// A whole date typed or pasted into one part (or filled by the browser): 2001-08-14, or the language's own order with any
// marks between (14/8/2001, 8.14.2001).
function wholeDate(text: string, order: DatePart[]): DateParts | null {
  const iso = /^\s*(\d{4})\D(\d{1,2})\D(\d{1,2})\s*$/.exec(text);
  if (iso) return { year: iso[1], month: iso[2].padStart(2, "0"), day: iso[3].padStart(2, "0") };
  const local = /^\s*(\d{1,4})\D(\d{1,4})\D(\d{1,4})\s*$/.exec(text);
  if (!local) return null;
  const got = {} as DateParts;
  order.forEach((p, i) => (got[p] = local[i + 1]));
  if (got.year.length !== 4 || got.day.length > 2 || got.month.length > 2) return null;
  return { year: got.year, month: got.month.padStart(2, "0"), day: got.day.padStart(2, "0") };
}

// The date of birth as three parts typed large on one line, in the language's order: day, month and year each in a part of
// its own, with the number pad, going on to the next part as each is full. It gives the date as YYYY-MM-DD once it is whole,
// and nothing before. Backspace in an empty part goes back to the part before. A whole date typed, pasted or filled into
// any part is taken whole.
function BirthDateField({ id, label, pickLabel, value, onChange, onBlur, error, shake }: { id: string; label: string; pickLabel: string; value: string; onChange: (iso: string) => void; onBlur?: () => void; error?: string | null; shake?: number }) {
  const { lang } = useI18n();
  const pickerButton = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const shaker = useShake<HTMLDivElement>(shake, "field", !!error);
  // The browser's own form of the language where it has one, so English in Australia or India is day first and in the US
  // month first.
  const locale = useMemo(() => (typeof navigator === "undefined" ? lang : (navigator.languages ?? []).find((l) => l.split("-")[0].toLowerCase() === lang.split("-")[0].toLowerCase()) ?? lang), [lang]);
  const { order, sep } = useMemo(() => dateShape(locale), [locale]);
  const holders = useMemo(() => datePlaceholders(lang), [lang]);
  const [parts, setParts] = useState<DateParts>(() => partsOf(value));
  const boxes = useRef<Partial<Record<DatePart, HTMLInputElement | null>>>({});
  // `field-sizing: content` lets each part be as wide as what it shows; a browser without it gets fixed widths.
  const sized = useSyncExternalStore(noSubscribe, fieldSizing, noFieldSizing);

  const give = (next: DateParts) => {
    setParts(next);
    const whole = next.year.length === 4 && next.month.length === 2 && next.day.length === 2;
    onChange(whole ? `${next.year}-${next.month}-${next.day}` : "");
  };
  const go = (part: DatePart, step: 1 | -1, at: "start" | "end") => {
    const to = order[order.indexOf(part) + step];
    const el = to ? boxes.current[to] : null;
    if (!el) return false;
    el.focus();
    const end = at === "end" ? el.value.length : 0;
    el.setSelectionRange(end, end);
    return true;
  };

  const type = (part: DatePart, raw: string) => {
    const text = westernDigits(raw);
    const whole = wholeDate(text, order);
    if (whole) {
      give(whole);
      boxes.current[order[2]]?.focus();
      return;
    }
    const max = PART_LENGTH[part];
    const typed = text.replace(/\D/g, "");
    let own = typed.slice(0, max);
    let over = typed.slice(max);
    if (part !== "year") {
      const top = part === "day" ? 31 : 12;
      // A second figure that would make no day or month (a 4 after a 1 in the month, 00) isn't taken: the first figure is the
      // whole part, and the second starts the next one.
      if (own.length === 2 && (Number(own) > top || own === "00")) {
        over = own[1] + over;
        own = own === "00" ? "0" : `0${own[0]}`;
      }
      // A day of 4 to 9, or a month of 2 to 9, can only be one figure: it is taken as 04 or 02 and goes on. So does a part
      // ended early with a mark (1/ for the 1st).
      const ended = /\D/.test(text);
      if (own.length === 1 && own !== "0" && (ended || Number(own) > Math.floor(top / 10))) own = own.padStart(2, "0");
    }
    const next = { ...parts, [part]: own };
    const following = order[order.indexOf(part) + 1];
    if (own.length === max && following) {
      if (over) next[following] = over.slice(0, PART_LENGTH[following]);
      give(next);
      go(part, 1, "end");
      return;
    }
    give(next);
  };

  const key = (part: DatePart, e: ReactKeyboardEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
    const atEnd = el.selectionStart === el.value.length;
    if (e.key === "Backspace" && el.value === "" && go(part, -1, "end")) e.preventDefault();
    else if (e.key === "ArrowLeft" && atStart && go(part, document.dir === "rtl" ? 1 : -1, "end")) e.preventDefault();
    else if (e.key === "ArrowRight" && atEnd && go(part, document.dir === "rtl" ? -1 : 1, "start")) e.preventDefault();
  };

  const note = error ? `${id}-error` : undefined;
  const auto: Record<DatePart, string> = { day: "bday-day", month: "bday-month", year: "bday-year" };
  const names = useMemo(() => {
    try {
      const d = new Intl.DisplayNames(lang, { type: "dateTimeField" });
      return { day: d.of("day") ?? "day", month: d.of("month") ?? "month", year: d.of("year") ?? "year" };
    } catch {
      return { day: "day", month: "month", year: "year" };
    }
  }, [lang]);
  return (
    <div className="pb-3">
      <div
        ref={shaker}
        role="group"
        aria-label={label}
        data-value={value}
        onBlur={(e) => {
          if (!picking && !e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
        }}
        className="relative flex h-16 items-center justify-center gap-1"
        data-filled={value || error || Object.values(parts).some(Boolean) ? "true" : undefined}
        data-invalid={error ? "true" : undefined}
      >
        {/* The parts sit in the language's order, read left to right even in a right-to-left language, as dates are typed;
            the row itself starts on the language's side. */}
        <span dir="ltr" data-date-parts className="flex h-full items-center gap-1">
          {order.map((part, i) => (
            <Fragment key={part}>
              {i > 0 && (
                <span aria-hidden className="mx-1 text-[30px] font-semibold text-foreground/22">
                  {sep}
                </span>
              )}
              <input
                ref={(el) => {
                  boxes.current[part] = el;
                }}
                // The first part carries the field's id, so the question's label and a whole date filled in reach it.
                id={i === 0 ? id : `${id}-${part}`}
                aria-label={`${label}: ${names[part]}`}
                aria-invalid={error ? true : undefined}
                aria-describedby={note}
                inputMode="numeric"
                autoComplete={auto[part]}
                enterKeyHint={i === 2 ? "next" : undefined}
                value={parts[part]}
                placeholder={holders[part]}
                onChange={(e) => type(part, e.target.value)}
                onKeyDown={(e) => key(part, e)}
                onFocus={(e) => e.currentTarget.select()}
                style={sized ? undefined : { width: `${PART_LENGTH[part] * 0.68 + 0.2}em` }}
                className={cn(
                  "h-full min-w-0 bg-transparent p-0 text-center text-[34px] font-bold tracking-[-0.02em] tabular-nums caret-[#3fa9ff] outline-none placeholder:font-bold placeholder:text-foreground/20 [@media(max-width:350px)]:text-[27px]",
                  sized && "[field-sizing:content] min-w-[1.2em]",
                )}
              />
            </Fragment>
          ))}
        </span>
        {/* The calendar at the end: Parley's own (date-picker.tsx), a sheet on a phone and a card under the button on a
            computer, opening on the date typed so far or, with none, on the years. What is picked fills the three parts. */}
        <button
          ref={pickerButton}
          type="button"
          aria-label={pickLabel}
          title={pickLabel}
          aria-haspopup="dialog"
          aria-expanded={picking}
          onClick={() => setPicking(true)}
          className={cn("hit-area absolute end-0 grid size-11 shrink-0 place-items-center rounded-full transition-[color,transform,background-color] duration-150 hover:text-foreground active:scale-[0.92]", picking ? "bg-foreground/[0.07] text-foreground" : "text-muted-foreground")}
        >
          <CalendarDays size={22} strokeWidth={1.8} />
        </button>
        <label htmlFor={id} className="sr-only">{label}</label>
      </div>
      <DatePicker
        open={picking}
        onClose={() => setPicking(false)}
        anchor={pickerButton}
        title={label}
        value={value}
        min="1900-01-01"
        max={isoOf(new Date())}
        start={`${new Date().getFullYear() - 20}-01-01`}
        startView="years"
        onPick={(iso) => {
          const picked = partsOf(iso);
          if (!picked.year) return;
          give(picked);
          // With keys at hand the last part takes the focus, to carry on typing or press Enter. On a phone or a tablet a date
          // picked on the calendar is done: focus goes back to the calendar's button, so the keyboard doesn't come up over
          // the date just picked.
          if (matchMedia("(pointer: coarse)").matches) pickerButton.current?.focus({ preventScroll: true });
          else boxes.current[order[2]]?.focus({ preventScroll: true });
        }}
      />
      {error && (
        <div className="flex justify-center px-1 pt-1.5 text-center">
          <motion.p key="error" id={`${id}-error`} role="alert" initial={{ opacity: 0, transform: "translateY(-3px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={fadeFast} className="flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
            <CircleAlert size={14} className="mt-[2px] shrink-0" />
            {error}
          </motion.p>
        </div>
      )}
    </div>
  );
}

// A text field whose label sits inside it and moves up out of the way once there's something typed, so the
// field keeps its name when filled. Under it sits its problem, or a hint, and on the right how much of its limit is
// used once that's near. A refused field shakes.
function TextField({
  id,
  label,
  error,
  hint,
  trailing,
  inputClassName,
  onChange,
  limit,
  shake,
  disabled,
  lifted,
  big = false,
  huge = false,
  prefix,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "prefix"> & {
  big?: boolean;
  // The answer to a create-account question: no box, typed very large in the middle, the field's name faint until it is typed.
  huge?: boolean;
  // Stands before a huge answer (a username's @).
  prefix?: string;
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  trailing?: ReactNode;
  inputClassName?: string;
  onChange: (value: string) => void;
  // The most the field takes; the count shows once it's near.
  limit?: number;
  // Goes up each time the field is refused on sending.
  shake?: number;
  disabled?: boolean;
  // Keeps the label lifted when the field shows something of its own (a date's blank segments), even while it's empty.
  lifted?: boolean;
}) {
  const shaker = useShake<HTMLDivElement>(shake, "field", !!error);
  const value = String(input.value ?? "");
  const counted = limit !== undefined && nearLimit(value.length, limit);
  const note = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const showRow = !!error || !!hint || counted;
  // What the line under the field last showed, kept while it closes.
  const [last, setLast] = useState({ error, hint, counted });
  if (showRow && (last.error !== error || last.hint !== hint || last.counted !== counted)) setLast({ error, hint, counted });
  // Once it has shut, the words go too: a message that was put right is gone, not kept out of sight under the field.
  useEffect(() => {
    if (showRow || (!last.error && !last.hint && !last.counted)) return;
    const timer = window.setTimeout(() => setLast({ error: undefined, hint: undefined, counted: false }), 320);
    return () => window.clearTimeout(timer);
  }, [showRow, last]);
  const shownError = showRow ? error : last.error;
  const shownHint = showRow ? hint : last.hint;
  const shownCount = last.counted;
  return (
    <div className="pb-3">
      {/* An outline with the field's name inside, which glides up onto the line when the field is used (FloatField). */}
      <div ref={shaker}>
        {huge ? (
          <HugeInput {...input} id={id} label={label} onChange={onChange} invalid={!!error} disabled={disabled} trailing={trailing} prefix={prefix} note={note} value={value} />
        ) : (
          <FloatField
            {...input}
            id={id}
            label={label}
            onChange={onChange}
            size={big ? "lg" : "md"}
            invalid={!!error}
            lifted={lifted}
            disabled={disabled}
            trailing={trailing}
            aria-describedby={note}
            inputClassName={inputClassName}
            value={value}
          />
        )}
      </div>
      {/* The line under the field opens and closes with a glide, so what's under the field (Sign in) moves down rather than
          jumping. Closing, it keeps the words it had until it's shut. */}
      <div aria-hidden={!showRow || undefined} className={cn("grid transition-[grid-template-rows,opacity] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)]", showRow ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <div className={cn("flex items-start gap-3 px-1 pt-1.5", huge ? "justify-center text-center [&>div]:flex-none" : "justify-between")}>
            <div className="min-w-0 flex-1">
              <AnimatePresence initial={false} mode="wait">
                {shownError ? (
                  <motion.p key="error" id={`${id}-error`} role="alert" initial={{ opacity: 0, transform: "translateY(-3px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(0px)" }} transition={fadeFast} className="flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
                    <CircleAlert size={14} className="mt-[2px] shrink-0" />
                    {shownError}
                  </motion.p>
                ) : shownHint ? (
                  // Keyed by its words, so a hint that changes as you type fades to the new one.
                  <motion.p key={`hint-${shownHint}`} id={`${id}-hint`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fadeFast} className="text-[12.5px] text-muted-foreground">
                    {shownHint}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
            {limit !== undefined && (showRow ? counted : shownCount) && <CharCount value={value} max={limit} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// A create-account answer: very large, in the middle, with no box round it. It gets smaller as it gets long, so a whole name or
// username is always seen.
function HugeInput({ id, label, value, onChange, invalid, disabled, trailing, prefix, note, type, ...input }: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "prefix" | "value"> & { id: string; label: string; value: string; onChange: (v: string) => void; invalid: boolean; trailing?: ReactNode; prefix?: string; note?: string }) {
  const n = Math.max(value.length, value ? 0 : label.length) + (prefix ? 1 : 0);
  const size = Math.max(19, Math.min(38, Math.round((trailing ? 440 : prefix ? 500 : 560) / Math.max(1, n))));
  return (
    <div data-huge dir={prefix ? "ltr" : undefined} onClick={(e) => e.currentTarget.querySelector("input")?.focus()} className="relative flex min-h-[54px] cursor-text items-center justify-center">
      {prefix && <span aria-hidden className={cn("font-bold tracking-[-0.02em] transition-[color,font-size] duration-200", value ? "text-foreground/55" : "text-foreground/20")} style={{ fontSize: size }}>{prefix}</span>}
      <input
        {...input}
        id={id}
        type={type}
        value={value}
        disabled={disabled}
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={note}
        placeholder={label}
        onChange={(e) => onChange(e.target.value)}
        dir={prefix ? "ltr" : "auto"}
        style={{ fontSize: size, width: prefix ? `${Math.max(2, value ? value.length + 1 : label.length + 1) * 0.64}em` : undefined }}
        className={cn(
          "h-[54px] min-w-0 bg-transparent font-bold tracking-[-0.02em] outline-none transition-[font-size] duration-200 placeholder:text-foreground/20 [field-sizing:content]",
          prefix ? "max-w-[85%] !w-auto text-start" : "w-full text-center [field-sizing:fixed]",
          trailing && "px-11",
          invalid ? "text-destructive caret-destructive" : "text-foreground caret-[#3fa9ff]",
        )}
      />
      {trailing && <span className="absolute end-0 top-1/2 -translate-y-1/2 [&>button]:me-0">{trailing}</span>}
    </div>
  );
}

const LAUNCH_SIZE = LAUNCH_MARK;
// How long the whole mark is alone in the middle of the screen before it settles into its place, for a browser that has been
// here before. Short: a returning person is at the form in well under a second.
const LAUNCH_MS = 260;
// How long after the mark leaves the middle of the screen the form starts to rise: the mark is clear of it by then.
const FORM_AFTER_MS = 170;
// How long the mark takes from the middle of the screen to its place.
const SETTLE_MS = 420;

// The launch position the mark last flew in from (Intro): each launch is flown once.
let flown: DOMRect | null = null;

// The first screen is the mark and the name, and nothing else. The mark moves from the middle of the screen (where the launch
// held it, at `from`) to its place at the top, and the name rises in after it. The form sits below them, centred, at every
// width. The move, the shadow and the name's rise are all left to the browser's own animator (no script runs per frame), so
// the hand-over stays smooth on a slow phone.
function Intro({ settled, from }: { settled: boolean; from: DOMRect | null }) {
  const mark = useRef<HTMLDivElement>(null);
  const shown = useRef(false);
  useLayoutEffect(() => {
    const el = mark.current;
    if (!settled || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const first = !shown.current;
    shown.current = true;
    // The launch's flight is made once: a mark drawn again later (back from linking with a code, where the frame stays and
    // keeps the launch's place) comes up where it stands instead, a short fade, rather than flying in again from the middle.
    if (!from || from === flown) {
      if (first) el.animate([{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: EASE_CSS });
      return;
    }
    flown = from;
    const to = el.getBoundingClientRect();
    if (to.width === 0) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }], { duration: SETTLE_MS, easing: EASE_CSS });
  }, [settled, from]);
  return (
    <div className="flex flex-col items-center gap-6 text-center [@media(max-height:700px)]:gap-3">
      <div className="grid h-[109px] w-[96px] place-items-center [@media(max-height:700px)]:h-[72px] [@media(max-height:700px)]:[&_svg]:h-[72px] [@media(max-height:700px)]:[&_svg]:w-auto">
        {settled && (
          <div ref={mark} data-intro-mark>
            <Logo size={LAUNCH_SIZE} />
          </div>
        )}
      </div>
      <div role="heading" aria-level={1} className={cn("text-[34px] leading-none font-bold tracking-[-0.03em] md:text-[46px]", settled ? "[animation:enter-rise_420ms_var(--ease-out)_300ms_both]" : "opacity-0")}>
        Parley
      </div>
    </div>
  );
}

// Whether this visit's launch has played (Shell): set as the mark first lands, and read by every later first screen.
let introPlayed = false;

// The screen's frame. With an intro, the mark and the name sit at the top and the form goes below them, centred at every width;
// without one, the form sits centred alone. `launching` holds the mark alone in the middle of the screen until the intro takes it.
function Shell({ children, intro = false, hello = false, splash = false, stage = "form", bar = null, foot = null, onWay, light = 0 }: { light?: number; children: ReactNode; intro?: boolean; hello?: boolean; splash?: boolean; stage?: "form" | "recovery" | "steps"; bar?: ReactNode; foot?: ReactNode; onWay?: (way: Way) => void }) {
  // A phone's keyboard covers the foot of the page without the page being told. The space it takes is left under the foot,
  // so the foot (a create-account screen's Next) rides above it.
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const fit = () => page.current?.style.setProperty("padding-bottom", `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, []);
  // The create-account screens, and the recovery code after them: the mark small at the top (with Back beside it and the
  // progress under it on a question, `bar`), and the screen starting near the top, where a phone's keyboard can't cover it;
  // sign in sits in the middle.
  const steps = stage === "steps" || stage === "recovery";
  // The first screen opens on the mark alone, in the middle; it settles into its place after a moment (LAUNCH_MS), or when
  // the opening says it is done. Kept here, not in the screen, so that settling draws only this frame again and not the form:
  // on a slow phone that keeps the hand-over to one short frame.
  // The launch plays once a visit: coming back to this screen later (from linking with a code, say) finds the mark in place.
  const [settled, setSettled] = useState(() => intro && introPlayed);
  // Where the mark was in the middle of the screen when the launch ended: the first screen's mark moves from there.
  const [from, setFrom] = useState<DOMRect | null>(null);
  // The film ended with its dark still on screen: its layer stays, clearing, while the first screen comes up under it.
  const [lifting, setLifting] = useState(false);
  const chose = useRef(onWay);
  useEffect(() => {
    chose.current = onWay;
  }, [onWay]);
  const landed = useCallback((way?: Way, lit?: boolean) => {
    setFrom(document.querySelector("[data-launch-mark]")?.getBoundingClientRect() ?? null);
    setSettled(true);
    introPlayed = true;
    if (lit) {
      setLifting(true);
      window.setTimeout(() => setLifting(false), LIGHTS_UP_MS + 80);
    }
    if (way) chose.current?.(way);
  }, []);
  useEffect(() => {
    if (hello || !intro || settled) return;
    const id = window.setTimeout(() => landed(), LAUNCH_MS);
    return () => window.clearTimeout(id);
  }, [hello, intro, settled, landed]);
  const launching = intro && !settled;
  // The form waits for the mark to clear the middle of the screen on its way to the top, then rises. A screen with no launch
  // (the recovery code, adding an account) shows its form at once.
  const [risen, setRisen] = useState(() => !intro || introPlayed);
  useEffect(() => {
    if (launching || risen) return;
    const id = window.setTimeout(() => setRisen(true), FORM_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [launching, risen]);
  return (
    // Motion here follows the device's reduced-motion setting; there's no account setting to read yet.
    <MotionConfig reducedMotion="user">
      {/* The launch layer: the mark alone in the middle of the screen, over the same canvas the first screen has (the form
          under it is hidden until the mark has settled). On a later visit it goes at once, with no fade, so the mark is handed
          to its place on the first screen as one solid thing. On a first visit it is the film, which has two buttons on its
          last frame, so it is not hidden from a screen reader; it stays a moment after the choice while its dark clears. */}
      {(launching || lifting) && (
        <div aria-hidden={hello && !lifting ? undefined : true} data-launch className={cn("fixed inset-0 z-50 grid place-items-center", lifting && "pointer-events-none")}>
          {hello ? (
            <HelloFilm onDone={landed} splash={splash} />
          ) : (
            <div data-launch-mark>
              <Logo size={LAUNCH_SIZE} />
            </div>
          )}
        </div>
      )}
      {/* At an address where the browser withholds encryption, signing up would leave an account that can't send: said first. */}
      {!launching && <InsecureBar />}
      {intro ? (
        // While the film plays, the form under it can't be reached by a key or a screen reader.
        <main ref={page} inert={hello && launching} onPointerDown={awayFromField} className="relative isolate flex min-h-0 flex-1 flex-col overflow-y-auto bg-background">
          {/* The two lights behind it, which travel at each question (night.tsx). */}
          <NightGlow at={light} className="fixed -z-10" />
          {/* One column, the full height of the screen: the screen's own content, then the foot. Sign in sits in the middle of
              what is left; a create-account screen starts at the top and its form reaches down to the foot. */}
          <div className={cn("mx-auto flex w-full flex-1 shrink-0 flex-col items-center px-5 md:px-10", steps ? "max-w-[440px] pt-[calc(env(safe-area-inset-top)+0.75rem)] md:max-w-[520px] md:pt-[8vh]" : "max-w-[400px]")}>
            <div className={cn("flex w-full flex-col items-center", steps ? "flex-1 gap-5 md:gap-8" : "my-auto gap-10 py-10 md:py-14 [@media(max-height:700px)]:gap-5 [@media(max-height:700px)]:py-4")}>
              <div className="relative flex w-full justify-center">
                {/* Back and the progress wait with the form: nothing of the screen shows before the mark has landed. */}
                {bar && <div className={cn("absolute inset-0", risen ? "[animation:enter-rise_640ms_var(--ease-out)_both]" : "opacity-0")}>{bar}</div>}
                {steps ? <div className="h-11" /> : <Intro settled={settled} from={from} />}
              </div>
              {/* During the launch the form waits, hidden, so it rises after the mark has landed, not under the cover. */}
              {/* Keyed by what the screen is showing, so a new one rises in under the mark, which stays. (Sign in and the
                  create-account screens share a key: each of those screens rises in by itself.) */}
              <div key={stage === "recovery" ? stage : "form"} className={cn(risen ? "enter-stagger" : "opacity-0", "flex w-full flex-col gap-5", steps && "flex-1")}>
                {children}
              </div>
            </div>
            {foot && <div className={cn("flex w-full flex-col items-center gap-1.5 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] md:pb-7", risen ? "[animation:enter-rise_640ms_var(--ease-out)_140ms_both]" : "opacity-0")}>{foot}</div>}
          </div>
        </main>
      ) : (
        <main onPointerDown={awayFromField} className="app-canvas flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-10 md:pb-10">
          {/* Sign in is centred in the space there is; a taller screen (a phone, a small window) scrolls from its top. The
              create-account questions sit as they do on the first screen: one column from near the top, the question under
              Back and the progress, Next at the foot. */}
          <div className={cn("enter-stagger flex w-full shrink-0 flex-col gap-5", steps ? "mx-auto max-w-[440px] flex-1 md:max-w-[520px] md:pt-[5vh]" : "m-auto max-w-[400px] py-6")}>
            {/* Over the app (adding an account) there is no mark: Back and the progress have a row of their own. */}
            {bar && <div className="relative h-11 w-full">{bar}</div>}
            {children}
            {foot && <div className="flex flex-col items-center gap-1.5">{foot}</div>}
          </div>
        </main>
      )}
    </MotionConfig>
  );
}

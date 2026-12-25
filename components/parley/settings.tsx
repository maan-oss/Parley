"use client";

import dynamic from "next/dynamic";
import type * as DeviceLink from "./device-link";
import type * as Qr from "./qr-code";
import { lazyPart, useLatch, whenIdle } from "./lazy";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Bell, Copy, Pencil, Forward, Heart, Star, CircleSlash, Check, ChevronDown, PhoneIncoming, CircleHelp, ScrollText, Contrast, Database, Download, FileUp, Lock, Compass, LogOut, MessageCircle, Palette, PhoneOff, Smartphone, ShieldCheck, WandSparkles, Trash2, Type, User, Zap, Gem, KeyRound, Timer, History, Image as ImageIcon, Archive, Link2, LockOpen, Eye, Play, Keyboard, QrCode, SmilePlus, Store, Mic, EyeOff, MoonStar, ShieldHouse, UserRoundX, ImageOff, Globe, Link2Off, Ban, BellRing, CircleDashed, CircleUserRound, Clock, Info, Users, Volume2, AudioLines, UserPlus, FileText, Bug, RotateCcw, HardDrive, Signal, Wifi, Headphones, ImageUp, BadgeCheck, type LucideIcon, Settings2, LockKeyhole, Fingerprint, LifeBuoy, AtSign } from "lucide-react";
import { Send, StrictShield } from "./glyphs";
import { PlusPanel, usePlusPlace } from "./plus";
import { PlusColourPage, PlusIconPage, RingtoneSheet, ringtoneName } from "./plus-pages";
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { TimeField } from "./time-field";
import { cn } from "@/lib/cn";
import { rememberAccountRows } from "@/lib/viewport";
import { useServerHint } from "@/components/parley/viewport";
import { browserRegion } from "@/lib/region";
import { strictOff, strictOn } from "@/lib/strict-mode";
import { withoutLocked, type FamilyGroups, type FamilyMessages } from "@/lib/family";
import { FamilyOff, LockedBy, familySubtitle, firstName, quietSpan, useSupervision } from "./family-parts";
import { QUICK_SWIPES, type QuickSwipe, type AutoMediaKind, type Disappearing, type MediaCleanup, type MediaQuality, type PowerPart, type PowerSaving as PowerSavingChoice, type Settings, type SettingsPatch, type Visibility } from "@/lib/types";
import { AUTO_MEDIA_KINDS, choiceFor, downloadsOn, kindLoadsOn, listedOn, type Network } from "@/lib/auto-download";
import { readDevice, subscribeDevice, deviceVersion } from "@/lib/media-cache";
import { cleanUp, lastCleanup, subscribeCleanup } from "@/lib/media-cleanup";
import {
  changeChatLockPin,
  changePassword,
  changeUsername,
  chatLockStatus,
  deleteAccount,
  getDevices,
  nameDevice,
  turnOffChatLock,
  usernameStatus,
  removeDevice,
  securityStatus,
  setPhone,
  phoneProof,
  sendTestAlert,
  signOut,
  signOutOtherDevices,
  activeAccount,
  myPhotoViews,
} from "@/app/actions";
import { useNumberShown, useNumbersProved } from "./numbers";
import { useApp, useCalmMotion, usePrefs } from "./provider";
import { useBattery } from "./power";
import { disablePush, enablePush, pushState, type PushState } from "./push";
import { forgetDevice } from "@/lib/e2e/client";
import { e164Of, sendCode, smsTrouble, type PhoneProofWeb, type SentCode } from "@/lib/phone-sms";
import { Logo } from "./logo";
import { PASSWORD_MIN, passwordProblem } from "@/lib/password-rule";
import { PasswordChecks } from "./password-checks";
import { Unfold, BackChevron, Avatar, Button, Choices, Empty, Group, IconButton, LockChip, Reveal, Row, SHEET_CARD, Segmented, Sheet, Spinner, Switch, spring, useIsDesktop, useIsComputer, useTouchScreen, useIsSplit, useMounted, usePrefersReducedMotion, useShake, ConfirmSheet, SUB_HEADER, SUB_TITLE, keepFieldFocus, useAreaPathname, PickMark } from "./ui";
import { InstallCard } from "./install";
import { Crumb, ScrollPage, paneEnter, scrollPageTop } from "./shell";
import { SECTION_PARENTS, SECTION_TITLES } from "./settings-sections";
import { PickerSheet } from "./pickers";
import { FeedbackSheet, PinSheet, ShortcutsSheet, useOpenLocked } from "./chat-controls";
import { AppLockSettings, AppLockSetup } from "./app-lock";
import { PasskeysSheet, RecoverySheet, RowPill, TwoStepSheet, useSecurityStatus } from "./account-security";
import { readAppLock } from "@/lib/app-lock";
import { TONES, previewTone } from "./tone-preview";
import { ProfileCard } from "./profile-card";
import { SettingsHero } from "./settings-hero";
import { keptSearch, SettingsSearch, useFoundRow } from "./settings-search";
import { useOtherAccounts } from "./accounts-store";
import { announceSpace, forgetAllSpaces, pageAccount, retireSpace, spaced } from "@/lib/account-space";
import { arrivalFor, keepArrival } from "@/lib/switch-veil";
import { BumpButton } from "./bump";
import { StatusPrivacy, statusAudienceLabel } from "./status-privacy";
import { ChatBackupPage, ChatBackupRow } from "./chat-backup";
import { deviceName } from "./device-name";
import { useI18n, useT } from "./i18n";
import { AssistantSettings } from "./assistant-settings";
import type { MeetProfile } from "@/lib/meet";
import { goBack } from "./app-nav";
import { screeningMode, type CallScreening } from "@/lib/call-screening";
import { languageInfo, type Key, type Translate } from "@/lib/i18n";
import { SPEECH_LANG, speechHere } from "./transcript";
import { answered } from "@/lib/i18n/errors";
import { getServerUsage, getUsage, resetUsage, subscribeUsage } from "@/lib/usage";
import * as motion from "motion/react-m";
import { AnimatePresence } from "motion/react";

// The parts of Settings that only one section or one sheet uses load when first needed, so the Settings screen itself loads
// light: storage, Meet, linking a device and the QR code. They are fetched once Settings has settled
// (SettingsFrame), so opening one doesn't wait. A sheet is drawn from the first time it opens, and kept after, so it can
// animate away when it closes.
const loadStorage = () => import("./storage-manager");
const loadMeet = () => import("./meet-editors");
const loadDeviceLink = () => import("./device-link");
const loadQr = () => import("./qr-code");
const loadFamily = () => import("./family");
const loadBusiness = () => import("./business-tools");
// The browser and system marks on Linked devices are full-colour pictures, so they come with that section, not with Settings.
const loadDeviceLogo = () => import("./device-logo");
const HiddenFromRow = dynamic(() => import("./hidden-from").then((m) => m.HiddenFromRow), { ssr: false });
const StopSlider = dynamic(() => import("./appearance").then((m) => m.StopSlider), { ssr: false });
const NewSignInCard = dynamic(() => import("./new-sign-in").then((m) => m.NewSignInCard), { ssr: false });
const SettingsTip = dynamic(() => import("./settings-tip").then((m) => m.SettingsTip), { ssr: false });
const NewSignInNote = dynamic(() => import("./new-sign-in").then((m) => m.NewSignInNote), { ssr: false });
const BusinessSettings = dynamic(() => loadBusiness().then((m) => m.BusinessSettings));
const DeviceLogo = dynamic(() => loadDeviceLogo().then((m) => m.DeviceLogo), {
  ssr: false,
  loading: () => <span className="size-10 shrink-0" />,
});
const ManageStorage = dynamic(() => loadStorage().then((m) => m.ManageStorage));
const MeetSettings = dynamic(() => loadMeet().then((m) => m.MeetSettings));
const FamilySettings = dynamic(() => loadFamily().then((m) => m.FamilySettings));
const LazyLinkDevice = lazyPart(() => loadDeviceLink().then((m) => m.LinkDeviceSheet));
const LazyQr = lazyPart(() => loadQr().then((m) => m.QrCodeSheet));
// Your own link and the apps to send it through (invite.tsx), from Invite a friend.
const InviteSheet = lazyPart(() => import("./invite").then((m) => m.InviteSheet));
// Appearance (appearance-section.tsx), off Settings' first load.
const LazyAppearance = lazyPart(() => import("./appearance-section").then((m) => m.AppearanceSection));
const ManagedChannelsRow = lazyPart(() => import("./channel-manage").then((m) => m.ManagedChannelsRow));
const LazyNightKey = lazyPart(() => import("./appearance-section").then((m) => m.AppearanceNightKey));
function LinkDeviceSheet(props: ComponentProps<typeof DeviceLink.LinkDeviceSheet>) {
  return useLatch(props.open) ? <LazyLinkDevice {...props} /> : null;
}
function QrCodeSheet(props: ComponentProps<typeof Qr.QrCodeSheet>) {
  return useLatch(props.open) ? <LazyQr {...props} /> : null;
}
const preloadSettingsParts = () => Promise.all([loadStorage(), loadMeet(), loadDeviceLink(), loadQr(), loadFamily(), loadBusiness(), loadDeviceLogo(), import("./invite")]);

// ----- Shared helpers -----

export function useSettings() {
  const { state, act, toast } = useApp();
  return {
    s: state.settings,
    set: (patch: SettingsPatch) => act({ type: "settings", patch }),
    toast,
  };
}


// A username inside a plain-text sentence (a toast) keeps its own left-to-right order in Arabic.
const isolate = (text: string) => `⁨${text}⁩`;

// The choice list and its card live in ui.tsx, so Chat info can use them without loading Settings; named here too for the
// screens that took them from Settings.
export { Choices, SHEET_CARD };

// Every text field in the account, privacy and security forms: one height, one radius, one size.
// A field that is a row of its card (Username, Phone number, Password): no box of its own, the card is its edge.
const CARD_FIELD = "block h-[54px] bg-transparent px-4 text-[16px] outline-none placeholder:text-muted-foreground/80 disabled:opacity-60";

export function Pad({ children }: { children: ReactNode }) {
  // The room at the foot is the page's own (ScrollPage). On a computer a section is one
  // calm column in the middle of the pane, as a desktop's own settings are: groups read top to bottom, never side by side.
  // A page that starts with a label rather than a card gives it a little room under the page's name.
  return (
    <div className="px-4 md:px-6 [&>section:first-child>h3:first-child]:pt-2.5">
      {children}
    </div>
  );
}

function ErrorLine({ text }: { text: string | null }) {
  return text ? <p role="alert" className="px-1 text-[13.5px] text-(--danger)">{text}</p> : null;
}

// ----- Home -----

// Signs this account out of this browser, then loads the next account signed in here (Settings → Accounts), or the welcome
// screen afresh when there is none.
async function signOutHere() {
  let next: string | null = null;
  try {
    // Stop alerts for this browser before the session that owns them ends. The push service can be slow to answer, so
    // this waits at most a few seconds: signing out must not hang on it. With other accounts here, only this one's stop.
    await Promise.race([disablePush().catch(() => {}), new Promise<void>((done) => setTimeout(done, 4000))]);
    // The session ends first, so nothing below can leave the account signed in on this browser.
    next = (await signOut().catch(() => ({ next: null }))).next;
    // This browser's encryption keys and read text go with the session.
    await forgetDevice().catch(() => {});
    forgetAccountNotes();
    if (await leaveForNext(next).catch(() => false)) return;
  } catch {
    // Whatever failed, the page still leaves.
  }
  // A full load: the wipe above is finished, and nothing from the old page keeps running.
  window.location.replace("/welcome");
}

// The settings list. On a phone it is the Settings tab; on a computer it stays beside the open section,
// with that section's row lit (`selected`). The order follows WhatsApp's: who you are and who sees it, then
// how chats behave, then how Parley looks, then help and your other devices, and signing out set apart.
function SettingsHome({ selected }: { selected?: string }) {
  // Parley Plus sits right under Account: everywhere it is sold, and in the phone app for an account that has it.
  const plus = usePlusPlace();
  const { state } = useApp();
  const t = useT();
  const [signingOut, setSigningOut] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [qr, setQr] = useState(false);
  const qrButton = useRef<HTMLButtonElement>(null);
  // Settings' search (settings-search.tsx): open over the list, and still open, with what was typed, on coming back to it
  // from a result.
  const [search, setSearch] = useState<null | { from: DOMRect | null; area: DOMRect; restored: boolean }>(null);
  const areaOf = () => document.querySelector("[data-settings-hero]")?.closest("[data-scroll-page]")?.getBoundingClientRect() ?? null;
  const openSearch = (from: DOMRect) => {
    const area = areaOf();
    if (area) setSearch({ from, area, restored: false });
  };
  useEffect(() => {
    if (!keptSearch().open) return;
    const area = areaOf();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the place it opens over can only be measured once it is on screen
    if (area) setSearch({ from: null, area, restored: true });
  }, []);
  const [inviting, setInviting] = useState(false);
  // Kept mounted once opened, so closing it slides it away instead of cutting it off.
  const inviteSeen = useLatch(inviting);
  // How many accounts are signed in on this device: signing out then moves to the next one.
  const accountCount = useOtherAccounts(state.me.id).count;
  // A QR code no one has seen yet, kept waiting while Settings is on screen, so each opening shows a new one at once.
  useEffect(() => {
    if (state.me.guest || qr) return;
    const warm = () => loadQr().then((m) => m.warmMyCode(state.me.id));
    const stop = whenIdle(warm, 900);
    const id = window.setInterval(() => document.visibilityState === "visible" && void warm(), 15_000);
    return () => {
      stop();
      window.clearInterval(id);
    };
  }, [state.me.id, state.me.guest, qr]);
  // Plus's pictures, fetched while Settings sits idle, so its page opens with them all there.
  useEffect(() => {
    if (!plus.shown) return;
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 600));
    const id = idle(() => void import("./plus-perks").then((m) => m.warmPlusArt()));
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id);
  }, [plus.shown]);

  const logout = async () => {
    setSigningOut(true);
    await signOutHere();
  };
  const askSignOut = () => {
    if (signingOut) return;
    setConfirm({
      title: t("settings.home.signOutTitle"),
      body: accountCount > 1 ? t("settings.home.signOutBodyOthers") : t("settings.home.signOutBody"),
      label: t("settings.home.signOutAction"),
      danger: true,
      run: () => void logout(),
    });
  };

  const row = (section: string, icon: LucideIcon, subtitle?: ReactNode) => (
    <Row icon={icon} title={t(SECTION_TITLES[section])} subtitle={subtitle} href={`/settings/${section}`} active={(selected && SECTION_PARENTS[selected]) === section || selected === section} />
  );

  return (
    <>
      {/* You at the top, large and centred, under a bar with your QR code and Edit (settings-hero.tsx): scrolled, your photo is
          drawn up and away and your name docks in the bar as its title. Your other accounts on this device come next. */}
      <ScrollPage className="relative pb-[92px] md:pb-12" edge={false}>
        {/* The page's name, for a screen reader and the tab: on screen your own name heads the page, as Telegram's does. */}
        <h1 className="sr-only">{t("settings.title")}</h1>
        <SettingsHero onQr={() => setQr(true)} qrRef={qrButton} onSearch={openSearch} onSignOut={askSignOut} />
        {/* Your other accounts, and adding one, are under ⋯ at the top (settings-hero.tsx). */}
        <div aria-hidden className="h-2" />
        <QrCodeSheet open={qr} onClose={() => setQr(false)} from={() => qrButton.current} />
        <AnimatePresence>{search && <SettingsSearch key="search" from={search.from} area={search.area} restored={search.restored} onClose={() => setSearch(null)} />}</AnimatePresence>
        {inviteSeen && <InviteSheet open={inviting} onClose={() => setInviting(false)} />}

        <div className="flex flex-col px-4 md:px-5">
          <SettingsTip />
          <Group>
            {row("account", User)}
            {plus.shown && row("plus", Gem, plus.has ? t("settings.plus.rowActive") : undefined)}
            {row("privacy", Lock)}
            {row("safety", ShieldCheck)}
            {row("meet", Compass)}
            {row("family", ShieldHouse, familySubtitle(state.family, t))}
          </Group>
          {/* Business tools: free for every shop, so it sits with the account rows rather than behind a separate app. */}
          <Group>
            {row("business", Store, state.me.business ? t("settings.home.businessOn", { category: t(`settings.business.category.${state.me.business.category}`) }) : undefined)}
          </Group>
          <Group>
            {row("chats", MessageCircle)}
            {row("notifications", Bell)}
            {row("storage", Database)}
          </Group>
          <Group>
            {row("appearance", Palette)}
          </Group>
          <Group>
            {row("help", CircleHelp)}
            {row("devices", Smartphone, <NewSignInNote />)}
            {/* Your own link, which opens a chat with you (and making an account first, for someone new), not just Parley's address. */}
            <Row icon={UserPlus} title={t("settings.home.invite")} chevron={false} onClick={() => setInviting(true)} />
          </Group>
          <Group>
            <Row
              icon={LogOut}
              title={signingOut ? t("settings.home.signingOut") : t("settings.home.signOut")}
              danger
              chevron={false}
              onClick={askSignOut}
            />
          </Group>
        </div>
        <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      </ScrollPage>
    </>
  );
}

// Settings on a computer: the list stays on the start side and the open section fills the rest, as in
// WhatsApp's desktop app. On a phone one shows at a time, and the section slides in over the list.
export function SettingsFrame({ children }: { children: ReactNode }) {
  const pathname = useAreaPathname(/^\/settings(?:\/|$)/);
  const router = useRouter();
  const { dir } = useI18n();
  useEffect(() => whenIdle(preloadSettingsParts), []);
  // Your own banner fetched while Settings rests, so Account opens with it already there rather than it coming in after the
  // rest of the card.
  const myBanner = useApp().state.me.banner;
  useEffect(() => {
    if (!myBanner) return;
    return whenIdle(() => {
      const img = new Image();
      img.decoding = "async";
      img.src = myBanner;
      return img.decode().catch(() => undefined);
    }, 600);
  }, [myBanner]);
  const section = /^\/settings\/([^/?#]+)/.exec(pathname)?.[1];
  const open = !!section;
  // Two panes from `split` (900px) up. Narrower, a section is pushed over the list (screen-push.tsx): the list stays on
  // the page beneath it, with its place, and the section just closed stays on top while it slides off.
  const split = useIsSplit();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const pane = useSectionTransition(section, split);
  const listRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const push = usePush({ under: listRef, over: pane, shade: shadeRef }, { top: open, enabled: !split, rtl: dir === "rtl", still: reduce, onBack: () => goBack(router, "/settings") });
  const [lastSection, setLastSection] = useState(section);
  if (section && section !== lastSection) setLastSection(section);
  const shown = section ?? (push.both ? lastSection : undefined);

  return (
    <div data-screen="settings" className="relative flex min-h-0 min-w-0 flex-1">
      <div
        ref={listRef}
        className={cn("flex min-h-0 w-full flex-col split:w-(--pane-w,360px) split:shrink-0 split:border-e split:border-foreground/[0.07]", open && !push.both && "max-split:hidden")}
      >
        <SettingsHome selected={section} />
      </div>
      {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
      <div ref={pane} className={cn("@container relative min-h-0 min-w-0 flex-1 flex-col", open || push.both ? "flex" : "hidden split:flex", push.both && PUSHED)}>
        {/* The section is drawn here from the address (as its page draws it), so it can stay while it slides off. */}
        {shown ? (
          <div key={shown} className="flex min-h-0 w-full flex-1 flex-col [&>[data-scroll-page]>*]:mx-auto [&>[data-scroll-page]>*]:max-w-[760px] [&>header]:mx-auto [&>header]:w-full [&>header]:max-w-[760px]">
            <SettingsSection section={shown} />
          </div>
        ) : (
          children
        )}
        <PullEdge push={push} />
      </div>
    </div>
  );
}

// Opening a section, and moving between sections, on the app's own motion (slideIn in ui.tsx, motion.ts).
// On a phone the list and a section are separate screens, so AppShell slides the whole screen: forward into a section
// and back to the list. On a computer the list stays put and only the pane beside it changes, which AppShell leaves
// still, so the new section glides in here from the end of the line while it fades up. Going up the list it comes
// from the start instead. Under reduced motion it only fades. Started before paint, so no frame shows it in place first.
function useSectionTransition(section: string | undefined, split: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const { dir } = useI18n();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const last = useRef(section);
  useLayoutEffect(() => {
    const prev = last.current;
    last.current = section;
    const el = ref.current;
    if (prev === section || !split || !el) return;
    // The same motion as every pane beside a list (paneEnter): a section earlier in the list comes from the other side.
    const order = Object.keys(SECTION_TITLES);
    const back = !!prev && !!section && order.indexOf(section) < order.indexOf(prev);
    paneEnter(el, !section ? "close" : !prev ? "open" : back ? "back" : "swap", dir === "rtl", reduce);
  }, [section, split, reduce, dir]);
  return ref;
}

// The space beside the list on a computer before a section is chosen.
export function SettingsPicker() {
  const { state } = useApp();
  const t = useT();
  return (
    <Empty
      pane
      icon={Settings2}
      art="settings"
      title={t("settings.title")}
      action={
        <Link scroll={false} href="/settings/account" className="glass flex items-center gap-3 rounded-full py-1.5 ps-1.5 pe-4 transition-colors hover:bg-foreground/[0.065]">
          <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={30} />
          <span className="text-[13px] text-muted-foreground">
            <bdi dir="ltr">@{state.me.handle}</bdi>
          </span>
        </Link>
      }
    />
  );
}

// ----- Section router -----

function SettingsSection({ section }: { section: string }) {
  const t = useT();
  const { state } = useApp();
  // A row picked in Settings' search, brought into view and lit once the page is in (settings-search.tsx).
  const found = useRef<HTMLDivElement>(null);
  useFoundRow(found, section);
  const title = Object.hasOwn(SECTION_TITLES, section) ? SECTION_TITLES[section] : undefined;
  // The encryption note is the lock in the title row, top right, never on a card. Family always has it; Account has it when
  // the profile is sealed.
  // Family says it in its first card, so its header carries no lock of its own.
  const seal = section === "account" && state.me.sealed ? t("settings.profile.sealedNote") : null;
  if (section === "manage-storage") return <ManageStorage />;
  if (section === "plus-colour") return <PlusColourPage />;
  if (section === "plus-icon") return <PlusIconPage />;
  if (section === "chat-backup") return <ChatBackupPage />;
  if (section === "plus") return <PlusFrame />;
  return (
    <>
      <SubHeader
        title={t(title ?? "settings.section.notFound")}
        trailing={section === "appearance" ? <LazyNightKey /> : seal ? <LockChip inline label={t("info.encryption.title")} title={t("info.encryption.title")} text={seal} /> : undefined}
      />
      <ScrollPage>
        <div ref={found}>{title ? <SectionBody section={section} /> : <BackToSettings />}</div>
      </ScrollPage>
    </>
  );
}

// The Plus page's own frame, as WhatsApp Plus has: the app's colour all round, with Parley's mark and the way back on it, and
// everything else on one rounded sheet set into it (the app's PlusFrame).
function PlusFrame() {
  const router = useRouter();
  const t = useT();
  return (
    <div data-plus-frame className="plus-frame flex min-h-0 w-full flex-1 flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="relative grid h-[60px] shrink-0 place-items-center px-3">
        <button type="button" aria-label={t("settings.back")} onClick={() => goBack(router, "/settings")} className="metal hit-area absolute start-3 grid size-11 place-items-center rounded-full active:scale-[0.94] split:hidden">
          <BackChevron size={27} strokeWidth={2} className="rtl:-scale-x-100" aria-hidden />
        </button>
        <Logo size={30} className="[&_path]:fill-current" />
      </div>
      <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[34px] bg-background">
        <ScrollPage edge={false} className="pb-5">
          <SectionBody section="plus" />
        </ScrollPage>
      </div>
    </div>
  );
}

// A section's header. `back` is where its back button goes: the settings list (on a phone only, since on a computer the
// list is beside the section), or a page inside a section (Manage storage), which shows it on a computer too.
export function SubHeader({ title, back, backLabel, trailing, onBack }: { title: string; back?: string; backLabel?: string; trailing?: ReactNode; onBack?: () => void }) {
  const router = useRouter();
  const t = useT();
  // A page opened from inside a section shows where it sits on a computer ("Chats › Chat backup"), with the section as a link,
  // rather than a back arrow: the settings list is beside it. A phone keeps the arrow.
  const parent = back ? /^\/settings\/([^/?#]+)$/.exec(back)?.[1] : undefined;
  const parentTitle = parent && Object.hasOwn(SECTION_TITLES, parent) ? t(SECTION_TITLES[parent]) : undefined;
  return (
    <header className={cn(SUB_HEADER, "isolate")}>
      <IconButton label={backLabel ?? t("settings.back")} icon={BackChevron} mirror tone="ghost" className={back && !parentTitle ? undefined : "split:hidden"} onClick={onBack ?? (() => goBack(router, back ?? "/settings"))} />
      {parent && parentTitle && <Crumb href={`/settings/${parent}`} label={parentTitle} />}
      <h1 className={cn(SUB_TITLE, "max-md:overflow-visible md:text-[26px] md:leading-none md:tracking-[-0.02em]")}>
        <button type="button" className="float-title block max-w-full truncate text-start max-md:-my-1.5 max-md:px-3.5 max-md:py-1.5" onClick={(e) => scrollPageTop(e.currentTarget)}>
          {title}
        </button>
      </h1>
      {trailing}
    </header>
  );
}

// An address with no settings page behind it (an old link, or Plus where it isn't offered) goes back to Settings in its place,
// rather than showing a page that only says it isn't there.
function BackToSettings() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/settings");
  }, [router]);
  return null;
}

// Plus where it has a place (usePlusPlace): sold here, or the account has it. While the phone app is still asking whether the
// account has it, the page waits rather than sending the person back.
function PlusOrMissing() {
  const plus = usePlusPlace();
  const mounted = useMounted();
  if (!mounted) return null;
  if (plus.shown) return <PlusPanel />;
  if (!plus.settled)
    return (
      <div className="grid place-items-center py-16" role="status">
        <Spinner size={20} />
      </div>
    );
  return <BackToSettings />;
}

function SectionBody({ section }: { section: string }) {
  switch (section) {
    case "account":
      return <AccountSection />;
    case "plus":
      return <PlusOrMissing />;
    case "privacy":
      return <PrivacySection />;
    case "safety":
      return <SafetySection />;
    case "meet":
      return <MeetSection />;
    case "family":
      return <FamilySettings />;
    case "devices":
      return (
        <>
          <NewSignInCard />
          <DevicesSection />
        </>
      );
    case "chats":
      return <ChatsSection />;
    case "notifications":
      return <NotificationsSection />;
    case "appearance":
    case "accessibility":
      return <LazyAppearance />;
    case "storage":
      return <StorageSection />;
    case "business":
      return <BusinessSettings />;
    case "help":
      return <HelpSection />;
    case "parley-ai":
      return <AssistantSettings />;
    default:
      return null;
  }
}

// ----- Account -----

// Security notifications: a switch for an alert when the account signs in on a new device. The choice is saved with the other
// settings. The server does not send that alert yet, and the line says so rather than promise it.
function SecurityNotices() {
  const { s, set } = useSettings();
  const t = useT();
  return (
    <>
      <Row
        icon={ShieldCheck}
        title={t("settings.security.notify")}
        chevron={false}
        trailing={<Switch checked={s.securityAlerts} disabled={s.strictMode === true} onChange={(v) => set({ securityAlerts: v })} label={t("settings.security.notify")} />}
      />
      {/* Messages to a verified contact wait when their safety number changes (lib/e2e/key-notices.ts). Strict mode holds it on. */}
      <Row
        icon={BadgeCheck}
        title={t("settings.security.hold")}
        subtitle={s.strictMode ? t("settings.strict.heldShortOn") : undefined}
        chevron={false}
        trailing={<Switch checked={s.verifiedHold === true} disabled={s.strictMode === true} onChange={(v) => set({ verifiedHold: v })} label={t("settings.security.hold")} />}
      />
    </>
  );
}

// Settings → Account → Security: two-step verification, passkeys and the recovery code, each a row that opens its own sheet
// (account-security.tsx), then the alerts. Strict mode's Set up opens this page at #two-step, and the sheet with it.
function SecurityGroup() {
  const t = useT();
  const { format } = useI18n();
  const sec = useSecurityStatus();
  const [open, setOpen] = useState<"twoStep" | "passkeys" | "recovery" | null>(null);
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current || sec.twoStep !== false || window.location.hash !== "#two-step") return;
    asked.current = true;
    setOpen("twoStep");
  }, [sec.twoStep]);
  const count = sec.passkeys?.length;
  return (
    <>
    <Group title={t("settings.security.title")}>
      <div id="two-step" className="scroll-mt-4">
        <Row
          icon={LockKeyhole}
          title={t("settings.twoStep.title")}
          value={sec.twoStep ? t("settings.security.on") : undefined}
          onClick={() => setOpen("twoStep")}
          trailing={sec.twoStep === false ? <RowPill onClick={() => setOpen("twoStep")}>{t("settings.twoStep.setUp")}</RowPill> : undefined}
        />
      </div>
      <Row icon={Fingerprint} title={t("settings.passkeys.title")} value={count === undefined ? undefined : count === 0 ? t("settings.security.off") : format.number(count)} onClick={() => setOpen("passkeys")} />
      <Row icon={LifeBuoy} title={t("settings.recovery.title")} onClick={() => setOpen("recovery")} />
      <SecurityNotices />
    </Group>
    <TwoStepSheet open={open === "twoStep"} onClose={() => setOpen(null)} on={sec.twoStep} onChanged={sec.setTwoStep} />
    <PasskeysSheet open={open === "passkeys"} onClose={() => setOpen(null)} list={sec.passkeys} onList={sec.setPasskeys} />
    <RecoverySheet open={open === "recovery"} onClose={() => setOpen(null)} />
    </>
  );
}

// ----- Safety -----

// One step of the security check-up: done or not, and what does it (a switch where it's one tap, else a way to where it's set up).
function CheckStep({ done, title, action, hidden }: { done: boolean | null; title: string; action: ReactNode; hidden?: boolean }) {
  return (
    <li className="flex min-h-[52px] items-center gap-3 py-1.5">
      <span
        aria-hidden
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-300",
          done ? "metal" : done === false ? "border-[1.5px] border-dashed border-foreground/30" : "bg-foreground/[0.06]",
        )}
      >
        {done && <Check size={13} strokeWidth={3} />}
      </span>
      <span className={cn("min-w-0 flex-1 text-[15px] leading-snug", done && "text-muted-foreground")}>{title}</span>
      <span className={cn("flex shrink-0 transition-opacity duration-200 ease-out", hidden && "invisible opacity-0")}>{action}</span>
    </li>
  );
}

// The ring that fills as the check-up's steps are done.
function CheckRing({ done, total }: { done: number; total: number }) {
  const { format } = useI18n();
  const r = 26;
  const length = 2 * Math.PI * r;
  return (
    <span className="relative grid size-[68px] shrink-0 place-items-center">
      <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden className="-rotate-90">
        <circle cx="34" cy="34" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-foreground/[0.08]" />
        <circle
          cx="34"
          cy="34"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - done / total)}
          className="text-(--fresh) transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </svg>
      <span className="absolute text-[17px] font-bold tabular-nums" dir="ltr">
        {format.number(done)}/{format.number(total)}
      </span>
    </span>
  );
}

// Settings → Safety: what keeps the account yours (a check-up of the protections that stop someone else signing in as you or
// reading as you), and what keeps scams out (the chat warnings and the check before a private number is sent). Each step is
// done where it lives (Account, Privacy); the switches here are the same settings as there.
function SafetySection() {
  const { s, set } = useSettings();
  const t = useT();
  const sec = useSecurityStatus();
  // The lock lives on this device (localStorage): read after mount, and again once it has been set up here.
  const [lockTick, setLockTick] = useState(0);
  const [lockSetUp, setLockSetUp] = useState(0);
  const [lockOff, setLockOff] = useState(0);
  const appLock = useSyncExternalStore(noopSubscribe, () => readAppLock() !== null, () => false);
  void lockTick;
  // Each step that needs setting up opens its own sheet right here, over the check-up, rather than taking the person off to
  // another page; once it is done the step ticks.
  const [open, setOpen] = useState<"twoStep" | "passkeys" | "appLock" | null>(null);
  const setUp = (which: "twoStep" | "passkeys" | "appLock") => <RowPill onClick={() => setOpen(which)}>{t("settings.twoStep.setUp")}</RowPill>;
  const passkeys = sec.passkeys?.length ?? null;
  const steps = [
    { key: "two-step", done: sec.twoStep, title: t("settings.twoStep.title"), action: sec.twoStep === false ? setUp("twoStep") : null },
    { key: "passkeys", done: passkeys === null ? null : passkeys > 0, title: t("settings.passkeys.title"), action: passkeys === 0 ? setUp("passkeys") : null },
    {
      key: "app-lock",
      done: appLock,
      title: t("settings.appLock.title"),
      // A switch, as the rows under it have: on sets the lock up here, off turns it off as the App lock group's switch does.
      action: <Switch checked={appLock} onChange={(v) => (v ? setOpen("appLock") : setLockOff((n) => n + 1))} label={t("settings.appLock.title")} />,
    },
    {
      key: "alerts",
      done: s.securityAlerts,
      title: t("settings.security.notify"),
      action: <Switch checked={s.securityAlerts} disabled={s.strictMode === true} onChange={(v) => set({ securityAlerts: v })} label={t("settings.security.notify")} />,
    },
    {
      key: "hold",
      done: s.verifiedHold === true,
      title: t("settings.security.hold"),
      action: <Switch checked={s.verifiedHold === true} disabled={s.strictMode === true} onChange={(v) => set({ verifiedHold: v })} label={t("settings.security.hold")} />,
    },
  ];
  // The check-up shows once everything in it is known (the server's two answers and this device's lock), all at once: rows
  // never fill in one by one. Until then its rows keep their places, empty.
  const known = sec.twoStep !== null && passkeys !== null;
  const done = known ? steps.filter((x) => x.done).length : 0;
  return (
    <Pad>
      <section aria-labelledby="safety-checkup" data-safety-checkup className="glass mb-8 rounded-[24px] p-5 md:p-6">
        <div className="flex items-center gap-4">
          <CheckRing done={done} total={steps.length} />
          <h2 id="safety-checkup" className="min-w-0 flex-1 text-[19px] leading-snug font-semibold tracking-tight">
            {t("settings.safety.checkup")}
          </h2>
        </div>
        <ul className="mt-4 flex flex-col divide-y divide-foreground/[0.06]">
          {steps.map((x) => (
            <CheckStep key={x.key} done={known ? x.done : null} title={x.title} action={x.action} hidden={!known} />
          ))}
        </ul>
      </section>
      <TwoStepSheet open={open === "twoStep"} onClose={() => setOpen(null)} on={sec.twoStep} onChanged={sec.setTwoStep} />
      <PasskeysSheet open={open === "passkeys"} onClose={() => setOpen(null)} list={sec.passkeys} onList={sec.setPasskeys} />
      <AppLockSetup
        open={open === "appLock"}
        onClose={() => setOpen(null)}
        onDone={() => {
          setLockTick((n) => n + 1);
          setLockSetUp((n) => n + 1);
        }}
      />
      {/* The app lock's own switches, here as on Privacy: turning it off, the face, a new PIN, Face ID or fingerprint. Read
          again when the check-up above has just set it up. */}
      <AppLockSettings key={lockSetUp} offAsk={lockOff} optionsOnly onChange={() => setLockTick((n) => n + 1)} />
      <Group title={t("settings.safety.protection")}>
        <Row
          icon={ShieldCheck}
          title={t("settings.safety.scamChats")}
          chevron={false}
          trailing={<Switch checked={s.scamShield !== false} onChange={(v) => set({ scamShield: v })} label={t("settings.safety.scamChats")} />}
        />
        <Row
          icon={KeyRound}
          title={t("settings.safety.sendGuard")}
          chevron={false}
          trailing={<Switch checked={s.sendGuard !== false} onChange={(v) => set({ sendGuard: v })} label={t("settings.safety.sendGuard")} />}
        />
        <Row icon={PhoneOff} title={t("settings.privacy.callFiltering")} href="/settings/privacy" />
        <Row icon={StrictShield} title={t("settings.strict.title")} href="/settings/privacy" />
      </Group>
      <Group>
        <Row icon={Smartphone} title={t("settings.section.devices")} href="/settings/devices" />
      </Group>
    </Pad>
  );
}

function AccountSection() {
  const { state } = useApp();
  const numberShown = useNumberShown(state.me.phone);
  const t = useT();
  return (
    <Pad>
      {/* The profile card: tap the banner, the photo, the name or the line to change it. The same card is shared by a bump,
          whose button sits under it on a phone. */}
      <div className="scroll-recede mb-8 flex flex-col gap-5">
        <ProfileCard person={state.me} editable />
        <div className="pc:hidden">
          <BumpButton />
        </div>
      </div>
      <UsernameForm />
      {numberShown && <PhoneForm phone={state.me.phone} />}
      <Group title={t("settings.password.title")}>
        <PasswordForm />
      </Group>
      <SecurityGroup />
      <Group title={t("settings.section.storage")}>
        <DownloadDataRow />
        {/* Your chats' backup is your data too: the same page as Settings → Chats → Chat backup, where the backup file is. */}
        <ChatBackupRow />
      </Group>
      {/* Deleting the account stands on its own at the foot of the page, away from everything else. */}
      <Group className="mt-10 mb-0">
        <DeleteAccountRow />
      </Group>
    </Pad>
  );
}

const HANDLE = /^[a-z0-9]{3,24}$/;

// Same rules as sign-up. Once every 14 days; the server checks both, and that nobody else has it. A problem with the name
// shows in red where the hint was, and the field shakes to say so: a character that isn't allowed, or a name someone has.
function UsernameForm() {
  const { state, toast } = useApp();
  const { t, locale, errorText } = useI18n();
  const [value, setValue] = useState(state.me.handle);
  // When the next change is allowed. Undefined while loading, null when it's allowed now.
  const [wait, setWait] = useState<number | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const [shake, setShake] = useState(0);
  const field = useShake<HTMLLabelElement>(shake, "small", !!error);

  useEffect(() => {
    let alive = true;
    void usernameStatus().then((r) => alive && setWait(r.nextChangeAt));
    return () => {
      alive = false;
    };
  }, []);

  const clean = value.trim().replace(/^@/, "");
  const dirty = clean !== state.me.handle;
  const valid = HANDLE.test(clean);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!dirty || busy || wait) return;
    if (!valid) return setShake((n) => n + 1);
    setBusy(true);
    setError(null);
    const res = await answered(() => changeUsername(clean));
    setBusy(false);
    if (!res.ok) {
      setError(res);
      setShake((n) => n + 1);
      return;
    }
    setWait(res.nextChangeAt);
    toast(t("settings.username.changed", { handle: isolate(`@${res.handle}`) }));
  };
  const until = wait ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(wait) : null;
  // The reason, in red, when there is one; otherwise the rules.
  const problem = error ? errorText(error) : dirty && clean && !valid ? t("settings.username.invalid") : null;
  return (
    <Group title={t("settings.username.title")}>
      <form onSubmit={save} onMouseDown={keepFieldFocus}>
        {/* A username is written left to right in every language, so its field is too. The field is a row of its card, as a
            phone's settings have them: no box inside the box. */}
        <label ref={field} dir="ltr" className={cn(CARD_FIELD, "flex cursor-text items-center gap-1")}>
          <span className="text-[16px] text-muted-foreground" aria-hidden>@</span>
          <input
            value={value}
            onChange={(e) => {
              const next = e.target.value.toLowerCase().replace(/\s/g, "");
              setValue(next);
              setError(null);
              // A character that can't be in a username shakes the field as it is typed.
              if (/[^a-z0-9]/.test(next.replace(/^@/, ""))) setShake((n) => n + 1);
            }}
            disabled={!!wait}
            maxLength={25}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label={t("settings.username.title")}
            aria-describedby={until || problem ? "username-rules" : undefined}
            aria-invalid={!!problem || undefined}
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none disabled:opacity-60"
          />
        </label>
        <AnimatePresence initial={false}>
          {(until || problem) && (
            <Unfold as="p"
              key="rules"
              id="username-rules"
              suppressHydrationWarning
              role={problem && !until ? "alert" : undefined}
              className={cn("overflow-hidden px-4 text-[13px] leading-relaxed", problem && !until ? "text-(--danger)" : "text-muted-foreground")}
            >
              <span className="block pb-3">{until ? t("settings.username.wait", { date: until }) : problem}</span>
            </Unfold>
          )}
        </AnimatePresence>
        <SaveReveal show={busy || (dirty && !wait)}>
          <Button type="submit" className="w-full" disabled={busy || !dirty || !!wait}>
            {busy ? t("settings.account.saving") : t("settings.username.change")}
          </Button>
        </SaveReveal>
      </form>
    </Group>
  );
}

// Saved or removed. Where numbers are proved by a text message (lib/server/phone-proof.ts), a new one gets its code first and is
// saved once that is right, as at sign-up.
function PhoneForm({ phone }: { phone: string }) {
  const { sync, toast } = useApp();
  const { t, errorText, lang } = useI18n();
  const [value, setValue] = useState(phone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ to: string; code: SentCode } | null>(null);
  const [code, setCode] = useState("");
  const keep = async (proof?: string) => {
    const res = await answered(() => setPhone(value, browserRegion() ?? undefined, proof));
    if (!res.ok) return setError(errorText(res));
    setSent(null);
    setCode("");
    await sync();
    toast(value.trim() ? t("settings.phone.saved") : t("settings.phone.removed"));
  };
  const send = async (web: PhoneProofWeb | null) => {
    const to = e164Of(value, browserRegion());
    if (!to) return setError(t("errors.auth.phoneInvalid"));
    if (!web) return setError(t("auth.code.sendFailed"));
    try {
      setSent({ to, code: await sendCode(web, to, "phone-sms-anchor", lang) });
      setCode("");
    } catch {
      setError(t("auth.code.sendFailed"));
    }
  };
  const check = async (typed: string) => {
    if (!sent) return;
    let token: string;
    try {
      token = await sent.code.confirm(typed);
    } catch (e) {
      setCode("");
      return setError(t(smsTrouble(e) === "wrong" ? "auth.code.wrong" : "auth.code.sendFailed"));
    }
    await keep(token);
  };
  const run = async (what: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await what();
    } catch {
      setError(t("errors.network"));
    } finally {
      setBusy(false);
    }
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (sent) return check(code);
      const proving = value.trim() ? await phoneProof() : null;
      if (proving?.required) return send(proving.web);
      return keep();
    });
  };
  return (
    <Group title={t("settings.phone.title")}>
      <form onSubmit={save} onMouseDown={keepFieldFocus}>
        {/* A typed number keeps its left-to-right order and sits on the reading side in Arabic. */}
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSent(null);
            setError(null);
          }}
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="+61 400 000 000"
          maxLength={24}
          disabled={busy}
          aria-label={t("settings.phone.title")}
          className={cn(CARD_FIELD, "w-full rtl:text-end")}
        />
        <AnimatePresence initial={false}>
          {sent && (
            <Unfold key="code">
              <input
                autoFocus
                value={code}
                onChange={(e) => {
                  const typed = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setCode(typed);
                  setError(null);
                  if (typed.length === 6) void run(() => check(typed));
                }}
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                disabled={busy}
                placeholder={t("auth.field.smsCode")}
                aria-label={t("auth.field.smsCode")}
                className={cn(CARD_FIELD, "w-full border-t border-foreground/[0.07] tabular-nums rtl:text-end")}
              />
              <p className="flex items-center gap-3 px-4 pb-3 text-[13px] leading-snug text-muted-foreground">
                <span className="min-w-0 flex-1">{t("auth.code.sentTo", { number: sent.to })}</span>
                <button type="button" disabled={busy} onClick={() => void run(async () => send((await phoneProof()).web))} className="shrink-0 font-semibold text-foreground disabled:opacity-50">
                  {t("auth.code.resend")}
                </button>
              </p>
            </Unfold>
          )}
        </AnimatePresence>
        <div id="phone-sms-anchor" />
        {error && (
          <div className="px-3 pb-3">
            <ErrorLine text={error} />
          </div>
        )}
        <SaveReveal show={busy || value !== phone}>
          <Button type="submit" className="w-full" disabled={busy || value === phone || (!!sent && code.length < 6)}>
            {busy ? t("settings.account.saving") : sent ? t("common.next") : t("settings.phone.save")}
          </Button>
        </SaveReveal>
      </form>
    </Group>
  );
}

// A field's save button comes in under it once there's a change to save, and folds away again, rather than sitting there
// greyed out and reading as a second field. The margin takes back the form's gap, so the fold leaves no space behind.
function SaveReveal({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <Unfold key="save" className="overflow-hidden">
          <div className="px-3 pt-1 pb-3">{children}</div>
        </Unfold>
      )}
    </AnimatePresence>
  );
}

function PasswordForm() {
  const { toast, state } = useApp();
  const own = [state.me.handle, state.me.name];
  const { t, errorText } = useI18n();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  // The refusal itself is kept, not its words, so it follows a change of language.
  const [error, setError] = useState<Parameters<typeof errorText>[0] | "mismatch" | null>(null);
  const valid = current.length > 0 && !passwordProblem(next, own) && next === confirm;
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return setError("mismatch");
    setBusy(true);
    setError(null);
    const res = await answered(() => changePassword({ current, next }));
    setBusy(false);
    if (!res.ok) return setError(res);
    setCurrent("");
    setNext("");
    setConfirm("");
    toast(t("settings.password.changed"));
  };
  return (
    <form onSubmit={save} onMouseDown={keepFieldFocus}>
      {/* Three rows of the card, with a line between them, as a phone's settings have them. Change password comes in under
          them once something is typed. */}
      <div className="divide-y divide-foreground/[0.07]">
        <input id="password-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder={t("settings.password.current")} aria-label={t("settings.password.current")} className={cn(CARD_FIELD, "w-full")} />
        <input id="password-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder={t("settings.password.newPlaceholder", { min: PASSWORD_MIN })} aria-label={t("settings.password.new")} className={cn(CARD_FIELD, "ms-4 w-[calc(100%-1rem)] ps-0")} />
        <input id="password-again" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t("settings.password.confirm")} aria-label={t("settings.password.confirm")} aria-invalid={error === "mismatch" || undefined} className={cn(CARD_FIELD, "ms-4 w-[calc(100%-1rem)] ps-0")} />
      </div>
      <SaveReveal show={!!next}>
        <PasswordChecks password={next} own={own} className="px-1 pt-1" />
      </SaveReveal>
      {error && (
        <div className="px-3 pb-3">
          <ErrorLine text={error === "mismatch" ? t("settings.password.mismatch") : errorText(error)} />
        </div>
      )}
      <SaveReveal show={busy || !!(current || next || confirm)}>
        <Button type="submit" className="w-full" disabled={!valid || busy}>
          {busy ? t("settings.password.changing") : t("settings.password.change")}
        </Button>
      </SaveReveal>
    </form>
  );
}

// What this browser noted about the account (its call links, live shares and loaded media) goes with the session, so the
// next person on a shared browser doesn't see it. Preferences (theme, layout, emoji) stay. Each account's notes are its own
// (lib/account-space.ts).
function forgetAccountNotes() {
  for (const key of ["parley:call-links", "parley.liveShares", "parley.loadedMedia"]) {
    try {
      localStorage.removeItem(spaced(key));
    } catch {
      // Blocked storage: there is nothing kept to remove.
    }
  }
}

// After this account has left this browser (signed out, or deleted): the next account signed in here becomes the page's, under
// the switch's veil. False when there is none, and the caller goes to the welcome screen; this browser then forgets everything.
async function leaveForNext(next: string | null): Promise<boolean> {
  const me = pageAccount();
  await retireSpace(me, false);
  const who = next ? await activeAccount().catch(() => null) : null;
  if (!who) {
    await forgetAllSpaces().catch(() => {});
    return false;
  }
  keepArrival(arrivalFor(who));
  await announceSpace(who.id, true);
  window.location.replace("/chats");
  return true;
}

// The server builds the ZIP and streams it as a download, so the page stays where it is. It resolves once the download has
// really begun (the response sets the token it was given as a cookie, see app/api/export/route.ts), or after a while without.
async function downloadData(): Promise<boolean> {
  const token = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  const a = document.createElement("a");
  a.href = `/api/export?ready=${token}`;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  a.remove();
  const began = Date.now();
  return await new Promise<boolean>((resolve) => {
    const look = window.setInterval(() => {
      const seen = document.cookie.split("; ").some((c) => c === `parley-export-ready=${token}`);
      if (!seen && Date.now() - began < 120_000) return;
      window.clearInterval(look);
      document.cookie = "parley-export-ready=; Path=/; Max-Age=0; SameSite=Lax";
      resolve(seen);
    }, 300);
  });
}

function DeleteAccountRow() {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<Parameters<typeof errorText>[0] | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await answered(() => deleteAccount(password));
    if (!res.ok) {
      setBusy(false);
      return setError(res);
    }
    await forgetDevice().catch(() => {});
    forgetAccountNotes();
    // Another account signed in on this browser takes over (lib/server/wallet.ts); with none, the welcome screen.
    if (await leaveForNext(res.next)) return;
    router.replace("/welcome");
  };

  return (
    <>
      <Row icon={Trash2} title={t("settings.deleteAccount.row")} danger chevron={false} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("settings.deleteAccount.title")}>
        <form onSubmit={remove} className="flex flex-col gap-4 px-5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.deleteAccount.body")}</p>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("settings.twoStep.yourPassword")} aria-label={t("settings.deleteAccount.passwordLabel")} className="field h-12 rounded-2xl px-4 text-[15px] outline-none placeholder:text-muted-foreground" />
          <ErrorLine text={error && errorText(error)} />
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setOpen(false)}>{t("settings.deleteAccount.keep")}</Button>
            <Button type="submit" variant="destructive" disabled={!password || busy}>{busy ? t("settings.deleteAccount.deleting") : t("common.delete")}</Button>
          </div>
        </form>
      </Sheet>
    </>
  );
}

// ----- Privacy -----

type PrivacyPick = "lastSeen" | "photo" | "about" | "status" | "groups" | "messages";

// Updates' lock button opens Privacy at the status choice (/settings/privacy#status), which opens its sheet.
function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
const readHash = () => window.location.hash;

// Whether two-step verification is on, asked of the server when a strict mode screen needs it. Until it answers, the hint the
// account screens keep (lib/viewport.ts) stands in.
function useTwoStep(ask: boolean): boolean {
  const { rows } = useServerHint();
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    if (!ask) return;
    let alive = true;
    void securityStatus().then(
      (r) => {
        if (!alive) return;
        setOn(r.twoStep);
        rememberAccountRows({ twoStep: r.twoStep });
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [ask]);
  return on ?? rows.twoStep;
}

// Two-step verification, as strict mode shows it: WhatsApp's strict mode turns it on; here it needs an authenticator app, so it
// can't be turned on for you. A tick when it is on, and Set up (which opens it in Settings → Account) when it isn't.
function TwoStepLine({ on, onSetUp }: { on: boolean; onSetUp: () => void }) {
  const t = useT();
  return (
    <li className="flex min-h-[44px] items-center gap-3 px-4 py-2 text-[14.5px] leading-snug" data-strict-two-step={on ? "on" : "off"}>
      <KeyRound aria-hidden size={18} strokeWidth={1.8} className="shrink-0 text-foreground/70" />
      <span className="min-w-0 flex-1">{on ? t("settings.strict.lineTwoStepOn") : t("settings.strict.lineTwoStepOff")}</span>
      {on ? (
        <Check aria-hidden size={17} strokeWidth={2.4} className="shrink-0 text-foreground/70" />
      ) : (
        <Button size="sm" variant="glass" className="h-8 shrink-0 px-3 text-[13px]" onClick={onSetUp}>
          {t("settings.strict.setUpTwoStep")}
        </Button>
      )}
    </li>
  );
}

// What turning on strict mode changes, said before it happens, as one short list to agree to: each change on one line
// with its own icon, sized so the whole sheet fits a phone screen without scrolling.
function StrictSheet({ open, relay, onClose, onTurnOn }: { open: boolean; relay: boolean; onClose: () => void; onTurnOn: () => void }) {
  const t = useT();
  const router = useRouter();
  const twoStep = useTwoStep(open);
  const lines: { icon: LucideIcon; text: string }[] = [
    { icon: MessageCircle, text: t("settings.strict.lineMessages") },
    { icon: EyeOff, text: t("settings.strict.lineProfile") },
    { icon: Users, text: t("settings.strict.lineGroups") },
    { icon: PhoneOff, text: t("settings.strict.lineCalls") },
    ...(relay ? [{ icon: ShieldCheck, text: t("settings.strict.lineIp") }] : []),
    { icon: Link2Off, text: t("settings.strict.lineLinks") },
    { icon: ImageOff, text: t("settings.strict.lineMedia") },
    { icon: BellRing, text: t("settings.strict.lineAlerts") },
    { icon: BadgeCheck, text: t("settings.strict.lineVerified") },
  ];
  return (
    <PickerSheet open={open} onClose={onClose} title={t("settings.strict.askTitle")}>
      <div className="flex flex-col gap-3.5">
        <ul role="list" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px]">
          {lines.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 px-4 py-2.5 text-[14.5px] leading-snug">
              <Icon aria-hidden size={18} strokeWidth={1.8} className="shrink-0 text-foreground/70" />
              <span className="min-w-0">{text}</span>
            </li>
          ))}
          <TwoStepLine
            on={twoStep}
            onSetUp={() => {
              onClose();
              router.push("/settings/account#two-step");
            }}
          />
        </ul>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
          <Button onClick={onTurnOn}>{t("settings.strict.turnOn")}</Button>
        </div>
      </div>
    </PickerSheet>
  );
}

// Strict mode's own card at the top of Privacy: its shield, its name and one line, and the switch. The words start
// close to the edge, so the line fits on one line on a phone.
// While it is on and two-step verification isn't, the card says so under its line, with Set up: the one strict setting that
// can't be switched on for you.
function StrictCard({ on, onChange, twoStep }: { on: boolean; onChange: (v: boolean) => void; twoStep: boolean }) {
  const t = useT();
  const router = useRouter();
  return (
    <section className="mb-6">
      <div className="glass overflow-hidden rounded-[22px]">
        <div className="flex min-h-[60px] items-center gap-3.5 px-4 py-3">
          <StrictShield aria-hidden size={21} strokeWidth={1.9} className="shrink-0 text-foreground" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] leading-snug font-medium">{t("settings.strict.title")}</span>
            {on && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t("settings.strict.onSub")}</span>}
          </span>
          <Switch checked={on} onChange={onChange} label={t("settings.strict.title")} />
        </div>
        <AnimatePresence initial={false}>
        {on && !twoStep && (
          <Reveal key="nudge">
          <div data-strict-nudge className="flex min-h-[52px] items-center gap-3 border-t border-foreground/[0.07] ps-[17px] pe-3 py-2">
            <KeyRound aria-hidden size={17} strokeWidth={1.9} className="shrink-0 text-foreground/70" />
            <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-muted-foreground">{t("settings.strict.twoStepMissing")}</span>
            <Button size="sm" variant="glass" className="h-8 shrink-0 px-3 text-[13px]" onClick={() => router.push("/settings/account#two-step")}>
              {t("settings.strict.setUpTwoStep")}
            </Button>
          </div>
          </Reveal>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// Counting who looks at your photo, without ever saying who (lib/server/photo-views.ts): the switch, and the week's number under it.
function PhotoViewsRow({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const { t } = useI18n();
  const [seen, setSeen] = useState<{ count: number | null } | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void myPhotoViews().then((r) => live && setSeen(r), () => {});
    return () => {
      live = false;
    };
  }, [on]);
  const line = !on || !seen ? t("settings.privacy.photoViewsSub") : seen.count === null ? t("settings.privacy.photoViewsFew") : t("settings.privacy.photoViewsCount", { count: seen.count });
  return <Row icon={Eye} title={t("settings.privacy.photoViews")} subtitle={line} chevron={false} trailing={<Switch checked={on} onChange={onChange} label={t("settings.privacy.photoViews")} />} />;
}

function PrivacySection() {
  const numbersProved = useNumbersProved();
  const { state, act, toast } = useApp();
  const { s, set } = useSettings();
  const { t, locale } = useI18n();
  const [pick, setPick] = useState<PrivacyPick | null>(null);
  // The choice sheet keeps showing the last one picked while it slides away.
  const [last, setLast] = useState<Exclude<PrivacyPick, "status">>("lastSeen");
  const choose = (p: PrivacyPick) => {
    setPick(p);
    if (p !== "status") setLast(p);
  };
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [hashDone, setHashDone] = useState(false);
  const open = pick ?? (hash === "#status" && !hashDone ? "status" : null);
  const close = () => {
    setPick(null);
    setHashDone(true);
  };
  const [filterOpen, setFilterOpen] = useState(false);
  const filtering = screeningMode(s);
  const filterShown: Record<CallScreening, string> = {
    never: t("settings.privacy.filterNever"),
    ask: t("settings.privacy.filterAsk"),
    silence: t("settings.privacy.silenceCalls"),
  };
  const shown: Record<Visibility, string> = {
    everyone: t("settings.visibility.everyone"),
    contacts: t("settings.visibility.contacts"),
    nobody: t("settings.visibility.nobody"),
  };
  // Who sees each part of your profile, and who can add you to groups: one row each, opening its choices.
  const sheets: Record<Exclude<PrivacyPick, "status">, { title: string; value: Visibility; save: (v: Visibility) => void }> = {
    lastSeen: { title: t("settings.privacy.lastSeen"), value: s.lastSeen, save: (v) => set({ lastSeen: v }) },
    photo: { title: t("settings.privacy.photo"), value: s.photoVisibility, save: (v) => set({ photoVisibility: v }) },
    about: { title: t("settings.privacy.about"), value: s.aboutVisibility, save: (v) => set({ aboutVisibility: v }) },
    groups: { title: t("settings.privacy.groupsQuestion"), value: s.groupsAdd, save: (v) => set({ groupsAdd: v }) },
    messages: { title: t("settings.privacy.messagesQuestion"), value: s.messagesFrom, save: (v) => set({ messagesFrom: v }) },
  };
  const sheet = sheets[last];
  const blocked = state.blocked.length;
  // Strict mode holds the settings it changed: a tap on one of them says so, instead of opening its choices.
  const strict = s.strictMode === true;
  const [strictAsk, setStrictAsk] = useState(false);
  const twoStep = useTwoStep(strict);
  const held = (go: () => void) => () => (strict ? toast(t("settings.strict.held")) : go());
  // A supervised teen's parent holds who sees their profile and who can reach them (lib/family.ts): the server refuses a
  // change from here, so each of those rows says who set it, and a tap says how to get it changed.
  const sup = useSupervision();
  const parent = sup ? firstName(sup.parent.name) : "";
  const family = (go: () => void) => (sup ? () => toast(t("settings.family.held", { name: parent })) : held(go));
  const lockEnd = sup ? <LockedBy name={sup.parent.name} /> : undefined;
  const familyMessages: Record<FamilyMessages, string> = { contacts: t("settings.family.teen.messagesContacts"), approve: t("settings.family.teen.messagesApprove", { name: parent }) };
  const familyGroups: Record<FamilyGroups, string> = { contacts: t("settings.family.teen.groupsContacts"), approve: t("settings.family.teen.groupsApprove", { name: parent }), nobody: t("settings.family.teen.groupsNobody") };
  const statusHeld = sup?.rules.profile === "nobody";
  // Strict mode turning on or off leaves the settings the parent holds as they are.
  const strictPatch = (patch: SettingsPatch) => (sup ? withoutLocked(patch) : patch);

  // WhatsApp's order: what people see of you (status included), read receipts, who can add you to groups, calls,
  // then the people you've blocked. Strict mode, the one switch over several of them, comes first.
  return (
    <Pad>
      <StrictCard
        on={strict}
        twoStep={twoStep}
        onChange={(v) => {
          if (v) return setStrictAsk(true);
          set(strictPatch(strictOff(s)));
          toast(t("settings.strict.turnedOff"));
        }}
      />
      <StrictSheet
        open={strictAsk}
        relay={!!state.callRelay}
        onClose={() => setStrictAsk(false)}
        onTurnOn={() => {
          set(strictPatch(strictOn(s, !!state.callRelay)));
          setStrictAsk(false);
          toast(t("settings.strict.turnedOn"));
        }}
      />
      <Group title={t("settings.privacy.seen")}>
        <Row icon={Clock} title={t("settings.privacy.lastSeen")} subtitle={shown[s.lastSeen]} onClick={family(() => choose("lastSeen"))} trailing={lockEnd} />
        <HiddenFromRow onHeld={sup ? family(() => {}) : undefined} trailing={lockEnd} />
        <Row icon={CircleUserRound} title={t("settings.privacy.photo")} subtitle={shown[s.photoVisibility]} onClick={family(() => choose("photo"))} trailing={lockEnd} />
        <Row icon={Info} title={t("settings.privacy.about")} subtitle={shown[s.aboutVisibility]} onClick={family(() => choose("about"))} trailing={lockEnd} />
        <PhotoViewsRow on={s.photoViews === true} onChange={(v) => set({ photoViews: v })} />
        {/* As Signal keeps it: the number proved at sign-up is never shown, and finds this account only when this is on. */}
        {numbersProved && (
          <Row
            icon={Smartphone}
            title={t("settings.privacy.findByNumber")}
            subtitle={t("settings.privacy.findByNumberSub")}
            chevron={false}
            trailing={<Switch checked={s.findByNumber === true} onChange={(v) => set({ findByNumber: v })} label={t("settings.privacy.findByNumber")} />}
          />
        )}
        <div id="status" className="scroll-mt-4">
          {statusHeld ? (
            <Row icon={CircleDashed} title={t("status.privacy.title")} subtitle={t("settings.family.teen.profileNobody")} onClick={family(() => choose("status"))} trailing={lockEnd} />
          ) : (
            <Row icon={CircleDashed} title={t("status.privacy.title")} subtitle={statusAudienceLabel(s, state.users, t, locale)} onClick={() => choose("status")} />
          )}
        </div>
      </Group>
      <Group title={t("settings.privacy.messages")}>
        <Row icon={Lock} title={t("settings.privacy.messagesQuestion")} subtitle={sup ? familyMessages[sup.rules.messages] : shown[s.messagesFrom]} onClick={family(() => choose("messages"))} trailing={lockEnd} />
        <Row icon={Check} title={t("settings.privacy.readReceipts")} chevron={false} trailing={<Switch checked={s.readReceipts} onChange={(v) => set({ readReceipts: v })} label={t("settings.privacy.readReceipts")} />} />
        <Row icon={MessageCircle} title={t("settings.privacy.typing")} chevron={false} trailing={<Switch checked={s.typingIndicator} onChange={(v) => set({ typingIndicator: v })} label={t("settings.privacy.typing")} />} />
      </Group>
      <Group title={t("settings.privacy.groups")}>
        <Row icon={Users} title={t("settings.privacy.groupsQuestion")} subtitle={sup ? familyGroups[sup.rules.groups] : shown[s.groupsAdd]} onClick={family(() => choose("groups"))} trailing={lockEnd} />
      </Group>
      <Group title={t("settings.privacy.calls")}>
        <Row icon={PhoneOff} title={t("settings.privacy.callFiltering")} subtitle={filterShown[filtering]} onClick={held(() => setFilterOpen(true))} />
        {state.callRelay && (
          <Row icon={ShieldCheck} title={t("settings.privacy.protectIp")} chevron={false} trailing={<Switch checked={s.protectCallIp === true} disabled={strict} onChange={(v) => set({ protectCallIp: v })} label={t("settings.privacy.protectIp")} />} />
        )}
        <Row icon={WandSparkles} title={t("settings.privacy.cameraEffects")} chevron={false} trailing={<Switch checked={s.allowCameraEffects !== false} onChange={(v) => set({ allowCameraEffects: v })} label={t("settings.privacy.cameraEffects")} />} />
      </Group>
      <AppLockSettings />
      {/* The people who can't reach you: one plain line on what blocking does, and each person with an Unblock button. */}
      <Group title={blocked ? t("settings.privacy.blocked", { count: blocked }) : t("settings.privacy.blockedTitle")} className="mb-0">
        {blocked === 0 && <Reveal><Row icon={Ban} title={t("settings.privacy.noneBlocked")} chevron={false} /></Reveal>}
        {state.blocked.map((id) => {
          const u = state.users[id];
          const name = u?.name ?? t("settings.privacy.unknownPerson");
          return (
            <div key={id} className="flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 md:min-h-[56px]">
              <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-medium"><bdi>{name}</bdi></span>
                {u?.handle && <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{u.handle}</bdi></span>}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 border border-foreground/[0.14]"
                aria-label={t("settings.privacy.unblockName", { name })}
                onClick={() => {
                  act({ type: "block", userId: id, value: false });
                  toast(t("settings.privacy.unblocked"));
                }}
              >
                {t("settings.privacy.unblock")}
              </Button>
            </div>
          );
        })}
      </Group>

      <PickerSheet open={!!open && open !== "status"} onClose={close} title={sheet.title}>
        <div className={SHEET_CARD}>
          <Choices
            label={sheet.title}
            value={sheet.value}
            options={[
              { value: "everyone", label: shown.everyone },
              { value: "contacts", label: shown.contacts },
              { value: "nobody", label: shown.nobody },
            ]}
            onChange={(v) => {
              sheet.save(v);
              close();
            }}
          />
        </div>
      </PickerSheet>
      {/* Calls from people who aren't contacts: ring as usual, ask the caller why they're calling first, or don't ring. */}
      <PickerSheet open={filterOpen} onClose={() => setFilterOpen(false)} title={t("settings.privacy.callFiltering")}>
        <div className={SHEET_CARD}>
          <Choices
            label={t("settings.privacy.callFiltering")}
            value={filtering}
            options={[
              { value: "never", label: filterShown.never },
              { value: "ask", label: filterShown.ask },
              { value: "silence", label: filterShown.silence },
            ]}
            onChange={(v) => {
              // The old switch is kept in step, for a Parley that only knows that.
              set({ callScreening: v, silenceUnknownCalls: v === "silence" });
              setFilterOpen(false);
            }}
          />
        </div>
      </PickerSheet>
      <PickerSheet open={open === "status"} onClose={close} title={t("status.privacy.title")}>
        <StatusPrivacy inSheet archive />
      </PickerSheet>
    </Pad>
  );
}

// ----- Meet people -----

// Four rows that say what's set (languages, interests, area, who can find you), each opening the same picker as
// setup in a sheet, and one row for what others see and what Parley keeps (meet-editors.tsx MeetSettings). Each
// change is saved as it's made, the way the switches in Privacy are.
function MeetSection() {
  const { state, act, toast } = useApp();
  const t = useT();
  const sup = useSupervision();
  const save = (patch: Partial<MeetProfile>) => act({ type: "meet", patch });
  // Off for a supervised teen unless their parent turned it on (lib/family.ts): the server refuses it, and this says so.
  if (sup && !sup.rules.meet) return <FamilyOff icon={Compass} title={t("settings.family.meetOff.title")} text={t("settings.family.meetOff.text", { name: firstName(sup.parent.name) })} />;
  return (
    <Pad>
      <MeetSettings value={state.meet} onChange={save} onDownload={() => { void downloadData(); toast(t("settings.data.preparing")); }} />
    </Pad>
  );
}

// ----- Devices -----

interface DeviceRow {
  id: string;
  device: string;
  lastSeen: number;
  createdAt: number;
  current: boolean;
  ip: string | null;
  // What its owner calls it; null until they name it.
  name: string | null;
}

function DevicesSection() {
  const { toast } = useApp();
  const { t, format: f, errorText } = useI18n();
  const [devices, setDevices] = useState<DeviceRow[] | null>(null);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [linking, setLinking] = useState(false);
  const { rows } = useServerHint();

  useEffect(() => {
    let alive = true;
    void getDevices().then((r) => {
      if (!alive) return;
      setDevices(r.devices);
      rememberAccountRows({ devices: r.devices.length });
    });
    return () => {
      alive = false;
    };
  }, []);

  const reload = async () => setDevices((await getDevices()).devices);

  const remove = async (id: string) => {
    const res = await removeDevice(id);
    if (!res.ok) return toast(errorText(res));
    toast(t("settings.devices.signedOut"));
    await reload();
  };

  const others = devices?.filter((d) => !d.current).length ?? 0;
  // When it was last used: the time, today; else the day and time.
  const lastUsed = (d: DeviceRow) => (new Date(d.lastSeen).toDateString() === new Date().toDateString() ? f.clock(d.lastSeen) : f.dateTime(d.lastSeen));
  // One device's own sheet: its name, to change, and what is known of it. It keeps showing the last one while it goes away.
  const [shown, setShown] = useState<string | null>(null);
  const [kept, setKept] = useState<DeviceRow | null>(null);
  const open = devices?.find((d) => d.id === shown) ?? null;
  if (open && open !== kept) setKept(open);

  return (
    <Pad>
      <section className="glass mb-6 flex flex-col items-start gap-4 rounded-[24px] p-5 md:flex-row md:items-center">
        <span className="grid shrink-0 place-items-center text-foreground">
          <QrCode size={30} strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold">{t("settings.devices.title")}</p>
        </div>
        <Button className="w-full shrink-0 md:w-auto" onClick={() => setLinking(true)}>
          {t("calls.device.title")}
        </Button>
      </section>
      <InstallCard onDone={() => toast(t("settings.install.done"))} />
      <Group title={t("settings.devices.signedIn")}>
        {devices === null && (
          <>
            <span className="sr-only">{t("common.loading")}</span>
            {Array.from({ length: rows.devices }, (_, i) => (
              <div key={i} aria-hidden className="invisible">
                <Row leading={<span className="size-10 shrink-0 rounded-full glass-tile" />} title={"\u00A0"} subtitle={"\u00A0"} chevron={false} />
              </div>
            ))}
          </>
        )}
        {devices?.map((d) => (
          <Row
            key={d.id}
            leading={<DeviceLogo device={d.device} />}
            title={d.name ?? deviceName(d.device, t)}
            subtitle={<span suppressHydrationWarning className="inline-block first-letter:uppercase">{d.current ? t("settings.mode.online") : `${t("settings.devices.lastUsed")}: ${lastUsed(d)}`}</span>}
            onClick={() => setShown(d.id)}
          />
        ))}
      </Group>
      {others > 0 && (
        <Group className="mb-0">
          <Row
            icon={LogOut}
            title={t("settings.devices.signOutAll")}
            danger
            chevron={false}
            onClick={() =>
              setConfirm({
                title: t("settings.devices.othersTitle"),
                body: t("settings.devices.othersBody"),
                label: t("settings.devices.othersAction"),
                danger: true,
                run: () =>
                  void signOutOtherDevices().then(async (r) => {
                    toast(r.ok ? t("settings.devices.othersDone") : errorText(r));
                    await reload();
                  }),
              })
            }
          />
        </Group>
      )}
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <LinkDeviceSheet open={linking} onClose={() => setLinking(false)} onLinked={() => void reload()} />
      <Sheet open={!!open} onClose={() => setShown(null)} title={t("settings.section.devices")}>
        {kept && (
          <DeviceSheet
            key={kept.id}
            row={kept}
            seen={kept.current ? t("settings.mode.online") : lastUsed(kept)}
            onName={async (name) => {
              const res = await nameDevice(kept.id, name);
              if (!res.ok) return toast(errorText(res));
              await reload();
            }}
            onOut={() => {
              setShown(null);
              void remove(kept.id);
            }}
          />
        )}
      </Sheet>
    </Pad>
  );
}

function DeviceSheet({ row, seen, onName, onOut }: { row: DeviceRow; seen: string; onName: (name: string) => Promise<unknown>; onOut: () => void }) {
  const { t, format: f } = useI18n();
  const own = deviceName(row.device, t);
  const [name, setName] = useState(row.name ?? own);
  const save = () => {
    const next = name.trim();
    if (!next) setName(own);
    const to = next === own ? "" : next;
    if (to !== (row.name ?? "")) void onName(to);
  };
  const facts: [string, string][] = [
    [t("settings.devices.platform"), own],
    [t("settings.devices.lastUsed"), seen],
    [t("settings.devices.signedIn"), f.dateTime(row.createdAt)],
    ...(row.ip ? [[t("settings.devices.address"), row.ip] as [string, string]] : []),
  ];
  return (
    <div className="flex flex-col gap-4 px-4 pb-[calc(env(safe-area-inset-bottom)+20px)] md:px-5" data-device-sheet>
      <div className="flex flex-col items-center gap-3 pt-1">
        <span className="grid size-[72px] place-items-center [&>*]:scale-[1.7]">
          <DeviceLogo device={row.device} />
        </span>
        <label className="flex w-full items-center justify-center gap-2">
          <span className="sr-only">{t("settings.profile.editName")}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 40))}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur();
            }}
            maxLength={40}
            enterKeyHint="done"
            dir="auto"
            className="max-w-[16rem] min-w-0 bg-transparent text-center text-[21px] leading-7 font-semibold tracking-[-0.01em] outline-none [field-sizing:content]"
          />
          <Pencil size={16} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />
        </label>
      </div>
      <dl className="glass rounded-[24px] px-4">
        {facts.map(([label, value], i) => (
          <div key={label} className={cn("flex min-h-[52px] items-center justify-between gap-4 py-2.5", i > 0 && "border-t border-foreground/[0.07]")}>
            <dt className="shrink-0 text-[15.5px]">{label}</dt>
            <dd className="min-w-0 first-letter:uppercase text-end text-[15px] break-words text-muted-foreground tabular-nums" suppressHydrationWarning>{value}</dd>
          </div>
        ))}
      </dl>
      {!row.current && (
        <Button variant="danger" className="w-full" onClick={onOut}>
          {t("settings.home.signOut")}
        </Button>
      )}
    </div>
  );
}

// ----- Chats -----

function timerOptions(t: Translate): { value: Disappearing; label: string; sub?: string }[] {
  return [
    { value: "off", label: t("settings.timer.off") },
    { value: "24h", label: t("settings.timer.24h") },
    { value: "7d", label: t("settings.timer.7d") },
    { value: "90d", label: t("settings.timer.90d") },
  ];
}

// Call history keeps calls for a while: its own option names, each with one line on what happens to the calls.
function callLogOptions(t: Translate): { value: Disappearing; label: string; sub?: string }[] {
  return [
    { value: "off", label: t("settings.chats.callLogKeep") },
    { value: "24h", label: t("settings.chats.callLogDay") },
    { value: "7d", label: t("settings.chats.callLogWeek") },
    { value: "90d", label: t("settings.chats.callLogQuarter") },
  ];
}

// What this browser does with a recording to write it down (transcript.ts), so the note under the switch says it plainly.
// Unknown at first, which reads as the speech service: the more careful thing to say.
function useSpeechHere(lang: Settings["language"]) {
  const [here, setHere] = useState<Awaited<ReturnType<typeof speechHere>> | null>(null);
  useEffect(() => {
    let live = true;
    void speechHere(SPEECH_LANG[lang]).then((v) => {
      if (live) setHere(v);
    });
    return () => {
      live = false;
    };
  }, [lang]);
  return here;
}

const QUICK_ICON: Record<QuickSwipe, LucideIcon> = { forward: Forward, react: Heart, star: Star, copy: Copy, off: CircleSlash };

function ChatsSection() {
  const { state, act, toast } = useApp();
  const { s, set } = useSettings();
  const { t, locale } = useI18n();
  const speech = useSpeechHere(s.language);
  // Said only where a recording leaves the device: the browser's speech service hears it.
  const speechNote =
    speech === "local" || speech === "none"
      ? undefined
      : speech === "soon"
        ? t("settings.chats.voiceTranscriptsNoteSoon", { language: languageInfo(s.language).native })
        : t("settings.chats.voiceTranscriptsNoteService");
  // Enter sending is a choice for a computer's keyboard; on a phone or a tablet the keyboard's own key adds a line.
  const desktop = useIsComputer();
  const [timer, setTimer] = useState(false);
  const [callLog, setCallLog] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const timers = timerOptions(t);
  const callLogs = callLogOptions(t);
  const filters: { value: Settings["listFilter"]; label: string }[] = [
    { value: "all", label: t("chats.filter.all") },
    { value: "unread", label: t("chats.filter.unread") },
    { value: "groups", label: t("chats.filter.groups") },
    { value: "personal", label: t("chats.filter.personal") },
  ];
  // "New chats start with 24 hours": the length reads as part of the sentence.
  const startsWith = (v: Disappearing) => t("settings.chats.timerOn", { length: (timers.find((o) => o.value === v)?.label ?? "").toLocaleLowerCase(locale) });
  return (
    <Pad>
      {desktop && (
        <Group title={t("settings.chats.display")}>
          <Row icon={Type} title={t("settings.chats.enterSends")} chevron={false} trailing={<Switch checked={s.enterToSend} onChange={(v) => set({ enterToSend: v })} label={t("settings.chats.enterSends")} />} />
        </Group>
      )}
      <Group title={t("settings.chats.listOpensOn")} plain>
        <Segmented id="lists-default" label={t("settings.chats.listOpensOn")} options={filters} value={s.listFilter} onChange={(v) => set({ listFilter: v })} />
      </Group>
      {/* Pulling a message towards its reply side answers it; the other way does this. */}
      <Group title={t("settings.chats.quickSwipe")} note={t("settings.chats.quickSwipeNote")}>
        <div role="radiogroup" aria-label={t("settings.chats.quickSwipe")} data-quick-swipe>
          {QUICK_SWIPES.map((q) => {
            const on = (s.quickSwipe ?? "forward") === q;
            const Icon = QUICK_ICON[q];
            return (
              <button key={q} type="button" role="radio" aria-checked={on} onClick={() => set({ quickSwipe: q })} className="group/quick flex min-h-[54px] w-full items-center gap-3.5 ps-4 text-start">
                <Icon size={21} strokeWidth={1.8} aria-hidden className={cn("w-6 shrink-0 transition-colors", !on && "text-muted-foreground")} />
                <span className="flex min-h-[54px] min-w-0 flex-1 items-center gap-3 border-b border-foreground/[0.07] pe-4 text-[15.5px] font-medium group-last/quick:border-b-0">
                  <span className="min-w-0 flex-1">{t(`settings.chats.quick.${q}`)}</span>
                  <Check size={19} strokeWidth={2.4} aria-hidden className={cn("shrink-0 transition-[opacity,scale] duration-200", on ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
                </span>
              </button>
            );
          })}
        </div>
      </Group>
      {/* Chat backup has a page of its own (components/parley/chat-backup.tsx), near the top, where it is found. A group of
          one row whose title says it all has no label over it: the label would only say the row's title again. */}
      <Group>
        <ChatBackupRow />
        <ManagedChannelsRow Row={(p) => <Row {...p} />} />
      </Group>
      <Group title={t("settings.chats.newChats")}>
        <Row
          icon={Timer}
          title={t("settings.chats.timer")}
          subtitle={s.defaultDisappearing === "off" ? t("settings.timer.off") : startsWith(s.defaultDisappearing)}
          onClick={() => setTimer(true)}
        />
      </Group>
      <Group>
        <Row
          icon={ImageIcon}
          title={t("settings.chats.fullQuality")}
          chevron={false}
          trailing={<Switch checked={s.fullQualityPhotos} onChange={(v) => set({ fullQualityPhotos: v })} label={t("settings.chats.fullQuality")} />}
        />
      </Group>
      <Group>
        <Row
          icon={History}
          title={t("settings.chats.callLog")}
          subtitle={callLogs.find((o) => o.value === s.callLogKeep)?.label ?? t("settings.chats.callLogKeep")}
          onClick={() => setCallLog(true)}
        />
      </Group>
      <Group title={t("settings.chats.archive")}>
        <Row
          icon={Archive}
          title={t("settings.chats.keepArchived")}
          chevron={false}
          trailing={<Switch checked={s.keepArchived} onChange={(v) => set({ keepArchived: v })} label={t("settings.chats.keepArchived")} />}
        />
      </Group>
      {/* The Updates tab is not part of the archive: it has a group of its own. */}
      <Group>
        <Row
          icon={CircleDashed}
          title={t("settings.chats.showUpdates")}
          chevron={false}
          trailing={<Switch checked={s.showUpdates} onChange={(v) => set({ showUpdates: v })} label={t("settings.chats.showUpdates")} />}
        />
      </Group>
      <Group note={speechNote}>
        <Row icon={Mic} title={t("settings.chats.voiceTranscripts")} chevron={false} trailing={<Switch checked={s.voiceTranscripts} onChange={(v) => set({ voiceTranscripts: v })} label={t("settings.chats.voiceTranscripts")} />} />
      </Group>

      <Group title={t("settings.chats.links")}>
        <Row icon={Link2} title={t("settings.chats.linkPreviews")} subtitle={s.strictMode ? t("settings.strict.heldShort") : undefined} chevron={false} trailing={<Switch checked={s.linkPreviews} disabled={s.strictMode === true} onChange={(v) => set({ linkPreviews: v })} label={t("settings.chats.linkPreviews")} />} />
      </Group>
      <LockedChatsSettings />
      <Group title={t("settings.chats.history")} className="mb-0">
        <Row
          icon={Trash2}
          title={t("settings.chats.clearAll")}
          danger
          chevron={false}
          onClick={() =>
            setConfirm({
              title: t("settings.chats.clearAllTitle"),
              body: t("settings.chats.clearAllBody"),
              label: t("settings.chats.clearAllAction"),
              danger: true,
              run: () => {
                for (const c of state.chats) act({ type: "clear", chatId: c.id });
                toast(t("settings.chats.cleared"));
              },
            })
          }
        />
      </Group>
      <PickerSheet open={callLog} onClose={() => setCallLog(false)} title={t("settings.chats.callLog")}>
        <div className={SHEET_CARD}>
          <Choices
            label={t("settings.chats.callLog")}
            value={s.callLogKeep}
            options={callLogs}
            onChange={(v) => {
              set({ callLogKeep: v });
              setCallLog(false);
              toast(v === "off" ? t("settings.chats.callLogOff") : t("settings.chats.callLogOn", { length: (callLogs.find((o) => o.value === v)?.label ?? "").toLocaleLowerCase(locale) }));
            }}
          />
        </div>
      </PickerSheet>
      <PickerSheet open={timer} onClose={() => setTimer(false)} title={t("settings.chats.timer")}>
        <div className={SHEET_CARD}>
          <Choices
            label={t("settings.chats.timer")}
            value={s.defaultDisappearing}
            options={timers}
            onChange={(v) => {
              set({ defaultDisappearing: v });
              setTimer(false);
              toast(v === "off" ? t("settings.chats.timerOff") : startsWith(v));
            }}
          />
        </div>
      </PickerSheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </Pad>
  );
}

// Locked chats: open them, show or hide their row in Chats, change the PIN, or turn chat lock off.
function LockedChatsSettings() {
  const { state, sync, toast, lockedOpen, setListView } = useApp();
  const { s, set } = useSettings();
  const t = useT();
  const router = useRouter();
  const openLocked = useOpenLocked();
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [ask, setAsk] = useState<null | "change" | "off">(null);
  const count = state.chats.filter((c) => c.locked).length;

  useEffect(() => {
    let alive = true;
    void chatLockStatus().then((r) => alive && setHasPin(r.hasPin));
    return () => {
      alive = false;
    };
  }, []);

  const view = () => {
    if (!lockedOpen) return openLocked.ask(true);
    setListView("locked");
    router.push("/chats");
  };

  return (
    <>
      <Group title={t("chats.locked")}>
        <Row
          icon={Lock}
          title={t("chats.locked")}
          subtitle={count ? t("settings.locked.count", { count }) : hasPin === null ? "\u00A0" : hasPin ? t("settings.locked.none") : undefined}
          chevron={count > 0}
          onClick={count > 0 ? view : undefined}
        />
        <Row
          icon={Eye}
          title={t("settings.locked.show")}
          chevron={false}
          trailing={<Switch checked={s.lockedChatsInList} onChange={(v) => set({ lockedChatsInList: v })} label={t("settings.locked.showLabel")} />}
        />
        {hasPin && <Reveal><Row icon={KeyRound} title={t("settings.locked.changePin")} chevron={false} onClick={() => setAsk("change")} /></Reveal>}
        {hasPin && <Reveal><Row icon={LockOpen} title={t("settings.locked.turnOff")} danger chevron={false} onClick={() => setAsk("off")} /></Reveal>}
      </Group>
      {openLocked.sheet}
      <PinSheet
        open={ask === "change"}
        onClose={() => setAsk(null)}
        title={t("settings.locked.changePin")}
        steps={[
          { key: "current", title: t("settings.locked.currentPin") },
          { key: "next", title: t("settings.locked.newPin"), digits: 6 },
          { key: "again", title: t("settings.locked.newPinAgain"), confirms: "next", digits: 6 },
        ]}
        submitLabel={t("settings.locked.changePin")}
        onSubmit={({ current, next }) => changeChatLockPin(current, next)}
        onDone={() => toast(t("settings.locked.pinChanged"))}
      />
      <PinSheet
        open={ask === "off"}
        onClose={() => setAsk(null)}
        title={t("settings.locked.turnOff")}
        steps={[{ key: "pin", title: t("info.pin.enter"), hint: t("settings.locked.turnOffHint") }]}
        submitLabel={t("settings.locked.turnOff")}
        onSubmit={async ({ pin }) => {
          const res = await turnOffChatLock(pin);
          if (res.ok) await sync();
          return res;
        }}
        onDone={() => {
          setHasPin(false);
          toast(t("settings.locked.turnedOff"));
        }}
      />
    </>
  );
}

// ----- Notifications -----

const noopSubscribe = () => () => {};
function readPermission(): NotificationPermission | "unsupported" {
  return typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported";
}

function NotificationsSection() {
  // A phone's alerts are its own, not a desktop's, and a tablet's are its own too.
  const desktop = useIsDesktop();
  const touch = useTouchScreen();
  const { s, set, toast } = useSettings();
  const t = useT();
  const { errorText, locale } = useI18n();
  const sup = useSupervision();
  const perm = useSyncExternalStore(noopSubscribe, readPermission, () => "unsupported" as const);
  // An iPhone or iPad says how alerts work there (they come from the Home Screen app); nothing else needs a note.
  const iosPhone = useSyncExternalStore(noopSubscribe, () => /iPhone|iPad/.test(navigator.userAgent), () => false);
  const note = iosPhone ? t("settings.notify.footerPhone") : undefined;
  const [, bump] = useState(0);
  const [push, setPush] = useState<PushState>("off");
  const [pushBusy, setPushBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  // The ring of a call while Parley is open: Parley's own, or one of Plus's (plus-pages.tsx).
  const [ringing, setRinging] = useState(false);
  useEffect(() => {
    let alive = true;
    void pushState().then((v) => {
      if (alive) setPush(v);
    });
    return () => {
      alive = false;
    };
  }, []);
  const allow = async () => {
    const result = await Notification.requestPermission();
    bump((n) => n + 1);
    toast(result === "granted" ? t(desktop && !touch ? "settings.notify.desktopOn" : "settings.notify.pushOn") : t("settings.notify.stayOff"));
  };
  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    if (on) {
      const problem = await enablePush();
      toast(problem ? t(`errors.push.${problem}`) : t("settings.notify.pushOn"));
    } else {
      await disablePush().catch(() => {});
      toast(t("settings.notify.pushOff"));
    }
    setPush(await pushState());
    setPushBusy(false);
  };
  const sendTest = async () => {
    setTestBusy(true);
    const res = await answered(() => sendTestAlert());
    setTestBusy(false);
    if (!res.ok) return toast(errorText(res));
    toast(res.devices > 0 ? t("settings.notify.testSent") : t("settings.notify.testNone"));
  };
  const pushText: Record<PushState, string | undefined> = {
    on: t("settings.notify.closedOn"),
    off: undefined,
    denied: t("settings.notify.blocked"),
    unsupported: t("settings.notify.closedUnsupported"),
  };
  // Each kind of alert, and how alerts look: a name, one line, a switch.
  type Item = { key: Exclude<keyof Settings["notifications"], "previewsChosen">; icon: LucideIcon; title: string; sub?: string };
  const kinds: Item[] = [
    { key: "messages", icon: MessageCircle, title: t("settings.notify.messages") },
    { key: "groups", icon: Users, title: t("settings.notify.groups") },
    { key: "calls", icon: Phone, title: t("settings.notify.calls") },
    { key: "reactions", icon: SmilePlus, title: t("settings.notify.reactions") },
    { key: "status", icon: CircleDashed, title: t("settings.notify.status") },
  ];
  const style: Item[] = [
    { key: "previews", icon: Eye, title: t("settings.notify.previews") },
    { key: "sounds", icon: Volume2, title: t("settings.notify.sounds") },
    { key: "appSounds", icon: AudioLines, title: t("settings.notify.appSounds") },
    { key: "outgoingSound", icon: Send, title: t("settings.notify.outgoingSound") },
  ];
  const toggle = (i: Item) => (
    <Row
      key={i.key}
      icon={i.icon}
      title={i.title}
      subtitle={i.sub}
      chevron={false}
      // Setting previews is a choice from then on (lib/defaults.ts, previewsChosen).
      trailing={<Switch checked={s.notifications[i.key]} onChange={(v) => set({ notifications: { ...s.notifications, [i.key]: v, ...(i.key === "previews" ? { previewsChosen: true } : {}) } })} label={i.title} />}
    />
  );
  const permText =
    perm === "granted"
      ? t("settings.notify.permGranted")
      : perm === "denied"
        ? t("settings.notify.blocked")
        : perm === "unsupported"
          ? t("settings.notify.permUnsupported")
          : undefined;
  return (
    <Pad>
      <Group note={note}>
        <Row
          icon={Bell}
          title={!desktop ? t("settings.notify.phone") : touch ? t("settings.notify.tablet") : t("settings.notify.desktop")}
          subtitle={permText}
          chevron={false}
          onClick={perm === "default" ? allow : undefined}
          trailing={perm === "default" ? <Button size="sm" onClick={allow}>{t("settings.notify.allow")}</Button> : <span className="text-[14px] text-muted-foreground">{perm === "granted" ? t("settings.notify.on") : t("settings.notify.off")}</span>}
        />
        <Row
          icon={Smartphone}
          title={t("settings.notify.closed")}
          subtitle={pushText[push]}
          chevron={false}
          trailing={<Switch checked={push === "on"} disabled={pushBusy || push === "unsupported" || push === "denied"} onChange={(v) => void togglePush(v)} label={t("settings.notify.closed")} />}
        />
        <Row
          icon={BellRing}
          title={t("settings.notify.testAlert")}
          subtitle={push === "on" ? undefined : t("settings.notify.testAlertOff")}
          chevron={false}
          trailing={<Button size="sm" disabled={push !== "on" || testBusy} onClick={() => void sendTest()}>{t("settings.notify.testAlertSend")}</Button>}
        />
      </Group>
      {/* A supervised teen's quiet hours, which their parent set (lib/family.ts): no alerts then, on this device's clock. */}
      {sup?.rules.quiet && (
        <Group>
          <Row
            icon={MoonStar}
            title={t("settings.family.quietRow")}
            subtitle={t("settings.family.quietRowSub", { span: quietSpan(locale, sup.rules.quiet, t), name: firstName(sup.parent.name) })}
            onClick={() => toast(t("settings.family.held", { name: firstName(sup.parent.name) }))}
            trailing={<LockedBy name={sup.parent.name} />}
          />
        </Group>
      )}
      <Group title={t("settings.notify.sendFor")}>
        {kinds.map(toggle)}
        <Row
          icon={AtSign}
          title={t("settings.notify.mentionsOnly")}
          subtitle={t("settings.notify.mentionsOnlySub")}
          chevron={false}
          trailing={<Switch checked={!!s.groupsMentionsOnly} onChange={(v) => set({ groupsMentionsOnly: v })} label={t("settings.notify.mentionsOnly")} />}
        />
      </Group>
      <Group title={t("settings.notify.style")}>{style.map(toggle)}</Group>
      <Group title={t("settings.notify.tone")} className="mb-0">
        <div role="radiogroup" aria-label={t("settings.notify.tone")} className={cn("divide-y divide-foreground/[0.07] transition-opacity", !s.notifications.sounds && "opacity-60")}>
          {TONES.map((tone) => {
            const on = s.tone === tone.id;
            const name = t(tone.label);
            return (
              <div key={tone.id} className="flex items-center gap-2 pe-3">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    set({ tone: tone.id });
                    void previewTone(tone.id);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3.5 py-3 ps-4 text-start md:py-2.5"
                >
                  <PickMark on={on} />
                  <span className="min-w-0">
                    <span className="block text-[15.5px] font-medium">{name}</span>
                    <span className="mt-0.5 block text-[13px] text-muted-foreground">{t(tone.hint)}</span>
                  </span>
                </button>
                <IconButton label={t("settings.notify.play", { tone: name })} icon={Play} size="sm" tone="ghost" iconSize={14} className="bg-foreground/[0.06]" onClick={() => void previewTone(tone.id)} />
              </div>
            );
          })}
        </div>
      </Group>
      <Group className="mt-6 mb-0">
        <Row icon={PhoneIncoming} title={t("settings.ringtone.title")} value={ringtoneName(s.ringtone, t)} onClick={() => setRinging(true)} />
      </Group>
      <RingtoneSheet open={ringing} onClose={() => setRinging(false)} value={s.ringtone} onPick={(id) => set({ ringtone: id })} />
    </Pad>
  );
}

// ----- Storage -----

// Power saving: Off, On, or Automatic below 20% battery (components/parley/power.tsx). The note under it says what it
// changes and, for Automatic, whether it is on now, or that this browser can't tell.
function PowerSaving() {
  const { s, set } = useSettings();
  const { powerSave } = usePrefs();
  const battery = useBattery();
  const { t, locale } = useI18n();
  const percent = (n: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(n);
  const choice = s.powerSaving ?? "off";
  const options: { value: PowerSavingChoice; label: string }[] = [
    { value: "off", label: t("settings.storage.powerOff") },
    { value: "on", label: t("settings.storage.powerOn") },
    { value: "auto", label: t("settings.storage.powerAuto") },
  ];
  const below = s.powerSavingAt ?? 20;
  const keep = s.powerKeep ?? [];
  const parts: { key: PowerPart; icon: LucideIcon; label: string }[] = [
    { key: "motion", icon: Zap, label: t("settings.storage.powerMotion") },
    { key: "glass", icon: Contrast, label: t("settings.storage.powerGlass") },
    { key: "loops", icon: Play, label: t("settings.storage.powerLoops") },
  ];
  const auto =
    choice !== "auto"
      ? null
      : !battery.known
        ? t("settings.storage.powerAutoUnknown")
        : powerSave
          ? t("settings.storage.powerAutoNow", { percent: percent(battery.level) })
          : null;
  return (
    <>
    <Group
      title={t("settings.storage.power")}
      plain
      className={choice === "off" ? undefined : "mb-3"}
      note={auto ? <span data-power-auto>{auto}</span> : undefined}
    >
      <Segmented id="power-saving" label={t("settings.storage.power")} options={options} value={choice} onChange={(v) => set({ powerSaving: v })} />
    </Group>
    {/* Below what charge it comes on, and what it may leave running, as Telegram's page has it. */}
    <AnimatePresence initial={false}>
      {choice !== "off" && (
        <Unfold key="power">
          <Group>
            {choice === "auto" && (
              <div className="px-4 pt-3 pb-1">
                <p className="flex items-baseline justify-between text-[15.5px] font-medium">
                  {t("settings.storage.powerBelow")} <span className="font-semibold tabular-nums">{percent(below / 100)}</span>
                </p>
                <StopSlider label={t("settings.storage.powerBelow")} values={[5, 10, 15, 20, 25, 30, 40, 50, 60]} dots={false} value={below} valueText={(v) => percent(v / 100)} onChange={(v) => set({ powerSavingAt: v })} start={null} end={null} />
              </div>
            )}
            {parts.map((p) => (
              <Row key={p.key} icon={p.icon} title={p.label} chevron={false} trailing={<Switch checked={keep.includes(p.key)} onChange={(v) => set({ powerKeep: v ? [...keep, p.key] : keep.filter((k) => k !== p.key) })} label={p.label} />} />
            ))}
          </Group>
        </Unfold>
      )}
    </AnimatePresence>
    </>
  );
}

// Your data, as WhatsApp's Storage and data: what this device keeps (Manage storage) and when old media leaves it, what
// the network has carried, data for calls, which media downloads by itself on mobile data, on Wi-Fi and while roaming (and
// that media from people who aren't your contacts waits for a tap), the quality photos and videos go in, and what the
// account keeps on the server.
function StorageSection() {
  const { state } = useApp();
  const { s, set, toast } = useSettings();
  const { t, format: f, locale } = useI18n();
  const usage = useSyncExternalStore(subscribeUsage, getUsage, getServerUsage);
  const [sheet, setSheet] = useState<null | Network | "quality" | "cleanup">(null);
  const kept = useKeptBytes();
  const cleanup = s.mediaCleanup ?? "off";
  const cleanups: { value: MediaCleanup; label: string; sub?: string }[] = [
    { value: "off", label: t("settings.cleanup.off") },
    { value: "30d", label: t("settings.cleanup.30d") },
    { value: "90d", label: t("settings.cleanup.90d") },
    { value: "1y", label: t("settings.cleanup.1y") },
  ];
  // A new choice runs at once, so the person sees what it frees; after that it runs as the app opens and once a day.
  const pickCleanup = (v: MediaCleanup) => {
    setSheet(null);
    if (v === cleanup) return;
    set({ mediaCleanup: v });
    if (v === "off") return;
    void cleanUp(state, v).then((run) => toast(run.files ? t("settings.cleanup.done", { count: run.files, size: f.bytes(run.freed) }) : t("settings.cleanup.doneNone")));
  };
  const strangersTap = s.mediaStrangersTap !== false;
  const usageRows = [
    { key: "sent", label: t("settings.storage.sent"), value: f.bytes(usage.sent) },
    { key: "received", label: t("settings.storage.received"), value: f.bytes(usage.received) },
    { key: "mediaSent", label: t("settings.storage.mediaSent"), value: f.bytes(usage.mediaSent) },
    { key: "mediaReceived", label: t("settings.storage.mediaReceived"), value: f.bytes(usage.mediaReceived) },
  ];
  const all = Object.values(state.messages).flat();
  const media = all.filter((m) => m.kind === "image" || m.kind === "sticker" || m.kind === "voice");
  const docs = all.filter((m) => m.kind === "document");
  const docBytes = docs.reduce((n, m) => n + (m.meta.size ?? 0), 0);
  const texts = all.filter((m) => m.kind === "text").length;
  const mine = state.statuses.filter((s) => s.userId === state.me.id).length;
  const rows = [
    { key: "chats", label: t("settings.storage.chats"), value: f.number(state.chats.length) },
    { key: "texts", label: t("settings.storage.texts"), value: f.number(texts) },
    { key: "media", label: t("settings.storage.media"), value: f.number(media.length) },
    { key: "docs", label: t("settings.storage.documents"), value: docs.length ? t("settings.storage.documentsValue", { count: f.number(docs.length), size: f.bytes(docBytes) }) : t("settings.storage.none") },
    { key: "statuses", label: t("settings.storage.statuses"), value: t("settings.storage.statusesValue", { mine, others: state.statuses.length - mine }) },
    { key: "calls", label: t("settings.storage.calls"), value: f.number(state.calls.length) },
  ];
  const kindName = (k: AutoMediaKind) => t(`settings.autoDownload.${k}`);
  const listOf = (network: Network) => {
    const on = listedOn(s, network);
    if (!on.length) return t("settings.autoDownload.none");
    if (on.length === AUTO_MEDIA_KINDS.length) return t("settings.autoDownload.all");
    return new Intl.ListFormat(locale, { style: "short", type: "unit" }).format(on.map(kindName));
  };
  const qualities: { value: MediaQuality; label: string; sub?: string }[] = [
    { value: "standard", label: t("settings.quality.standard") },
    { value: "hd", label: t("settings.quality.hd") },
  ];
  return (
    <Pad>
      <Group title={t("settings.storage.device")} note={cleanup !== "off" ? <CleanupNote choice={cleanup} /> : undefined}>
        <Row
          icon={HardDrive}
          title={t("settings.storage.manage")}
          subtitle={kept === null ? "\u00a0" : kept > 0 ? t("settings.storage.manageSub", { size: f.bytes(kept) }) : t("settings.storage.manageSubNone")}
          href="/settings/manage-storage"
        />
        <Row icon={History} title={t("settings.cleanup.title")} subtitle={cleanups.find((c) => c.value === cleanup)?.label} onClick={() => setSheet("cleanup")} />
      </Group>
      <Group title={t("settings.autoDownload.title")}>
        <Row icon={Signal} title={t("settings.autoDownload.mobile")} subtitle={listOf("mobile")} onClick={() => setSheet("mobile")} />
        <Row icon={Wifi} title={t("settings.autoDownload.wifi")} subtitle={listOf("wifi")} onClick={() => setSheet("wifi")} />
        <Row icon={Globe} title={t("settings.autoDownload.roaming")} subtitle={listOf("roaming")} onClick={() => setSheet("roaming")} />
        <Row
          icon={UserRoundX}
          title={t("settings.autoDownload.strangers")}
          subtitle={s.strictMode ? t("settings.strict.held") : undefined}
          chevron={false}
          trailing={<Switch checked={strangersTap} disabled={s.strictMode === true} onChange={(v) => set({ mediaStrangersTap: v })} label={t("settings.autoDownload.strangersSwitch")} />}
        />
      </Group>
      <Group title={t("settings.quality.title")}>
        <Row icon={ImageUp} title={t("settings.quality.row")} subtitle={qualities.find((q) => q.value === s.mediaQuality)?.label} onClick={() => setSheet("quality")} />
      </Group>
      <Group title={t("settings.storage.network")}>
        <Row icon={Phone} title={t("settings.storage.lessData")} chevron={false} trailing={<Switch checked={s.lessDataCalls} onChange={(v) => set({ lessDataCalls: v })} label={t("settings.storage.lessData")} />} />
      </Group>
      <PowerSaving />

      <Group title={t("settings.storage.usage")}>
        {usageRows.map((r) => (
          <div key={r.key} className="flex min-h-[52px] items-center justify-between gap-4 px-4 py-3">
            <span className="text-[15px] font-medium">{r.label}</span>
            <span className="shrink-0 text-end text-[14px] whitespace-nowrap tabular-nums text-muted-foreground">{r.value}</span>
          </div>
        ))}
        <Row icon={RotateCcw} title={t("settings.storage.resetUsage")} chevron={false} onClick={resetUsage} />
      </Group>
      <Group title={t("settings.storage.saved")}>
        {rows.map((r) => (
          <div key={r.key} className="flex min-h-[52px] items-center justify-between gap-4 px-4 py-3">
            <span className="text-[15px] font-medium">{r.label}</span>
            <span className="shrink-0 text-end text-[14px] whitespace-nowrap tabular-nums text-muted-foreground">{r.value}</span>
          </div>
        ))}
      </Group>
      <Group>
        <Row icon={FileUp} title={t("settings.import.row.title")} href="/imports" />
      </Group>
      <Group className="mb-0">
        <DownloadDataRow />
      </Group>
      <AutoDownloadSheet network={sheet === "mobile" || sheet === "wifi" || sheet === "roaming" ? sheet : null} onClose={() => setSheet(null)} />
      <PickerSheet open={sheet === "cleanup"} onClose={() => setSheet(null)} title={t("settings.cleanup.title")}>
        <div className={SHEET_CARD}>
          <Choices label={t("settings.cleanup.title")} value={cleanup} options={cleanups} onChange={pickCleanup} />
        </div>
      </PickerSheet>
      <PickerSheet open={sheet === "quality"} onClose={() => setSheet(null)} title={t("settings.quality.title")}>
        <div className={SHEET_CARD}>
          <Choices
            label={t("settings.quality.title")}
            value={s.mediaQuality}
            options={qualities}
            onChange={(v) => {
              set({ mediaQuality: v });
              setSheet(null);
            }}
          />
        </div>
      </PickerSheet>
    </Pad>
  );
}

// The line under On this device while old media is removed: when that last ran on this device and what it freed, or that
// it runs when Parley opens. What ran is kept by this browser alone, so the server's render has none of it.
function CleanupNote({ choice }: { choice: MediaCleanup }) {
  const { t, format: f } = useI18n();
  const last = useSyncExternalStore(subscribeCleanup, lastCleanup, () => null);
  if (!last || last.choice !== choice) return <>{t("settings.cleanup.pending")}</>;
  const when = f.listTime(last.at);
  return (
    <span data-cleanup-last suppressHydrationWarning>
      {last.files ? t("settings.cleanup.last", { when, count: last.files, size: f.bytes(last.freed) }) : t("settings.cleanup.lastNone", { when })}
    </span>
  );
}

// The sealed bytes this device keeps (lib/media-cache.ts), for the Manage storage row. Null until read.
function useKeptBytes(): number | null {
  const version = useSyncExternalStore(subscribeDevice, deviceVersion, () => -1);
  const [bytes, setBytes] = useState<number | null>(null);
  useEffect(() => {
    if (version < 0) return;
    let live = true;
    void readDevice().then((files) => {
      if (live) setBytes([...files.values()].reduce((n, f) => n + f.bytes, 0));
    });
    return () => {
      live = false;
    };
  }, [version]);
  return bytes;
}

const KIND_ICONS: Record<AutoMediaKind, LucideIcon> = { photos: ImageIcon, audio: Headphones, videos: Video, documents: FileText };


// One network's list, as in WhatsApp: a box for each kind. A change is saved at once, for that kind alone. Mobile data and
// Wi-Fi change each kind's one saved choice; roaming has its own list (lib/auto-download.ts).
function AutoDownloadSheet({ network, onClose }: { network: Network | null; onClose: () => void }) {
  const { s, set } = useSettings();
  const t = useT();
  // Kept while the sheet closes, so its words don't change as it goes.
  const [shown, setShown] = useState<Network>("mobile");
  if (network && network !== shown) setShown(network);
  const net = network ?? shown;
  const title = net === "mobile" ? t("settings.autoDownload.mobile") : net === "wifi" ? t("settings.autoDownload.wifi") : t("settings.autoDownload.roaming");
  const toggle = (kind: AutoMediaKind, on: boolean) => {
    if (net === "roaming") {
      const list = s.mediaRoaming ?? [];
      set({ mediaRoaming: AUTO_MEDIA_KINDS.filter((k) => (k === kind ? !on : list.includes(k))) });
      return;
    }
    const choice = s.mediaAutoDownload[kind];
    const mobile = net === "mobile" ? !on : downloadsOn(choice, "mobile");
    const wifi = net === "wifi" ? !on : downloadsOn(choice, "wifi");
    set({ mediaAutoDownload: { [kind]: choiceFor(mobile, wifi) } });
  };
  return (
    <PickerSheet open={!!network} onClose={onClose} title={title}>
      <div role="group" aria-label={title} className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
        {AUTO_MEDIA_KINDS.map((kind) => {
          const on = kindLoadsOn(s, kind, net);
          const Icon = KIND_ICONS[kind];
          const name = t(`settings.autoDownload.${kind}`);
          return (
            <button
              key={kind}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(kind, on)}
              className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.1] md:min-h-[56px] md:py-2.5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07] text-foreground">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] leading-snug font-medium">{name}</span>
              </span>
              <PickMark on={on} />
            </button>
          );
        })}
      </div>
    </PickerSheet>
  );
}

// ----- Appearance preferences -----

// A time of day to pick, as a row: the label, and Parley's own time field (its wheels open in a card under it).
export function TimeRow({ label, minutes, onChange }: { label: string; minutes: number; onChange: (minutes: number) => void }) {
  return (
    <div className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-2">
      <span className="text-[15.5px] font-medium">{label}</span>
      <TimeField minutes={minutes} onChange={onChange} label={label} className="h-9 w-auto gap-2.5 rounded-xl px-3 text-[15px]" />
    </div>
  );
}

// Everything about how the app looks and reads, in one place: light or dark, the chat theme (its background and its bubble
// style), the text size, motion and contrast, and the language. Settings → Accessibility is this same page, for links that
// still name it.
// The text sizes Appearance preferences offers. The setup's Look step has the same three.
export function textSizeOptions(t: Translate): { value: string; label: string }[] {
  return [
    { value: "0.9", label: t("settings.a11y.sizeSmall") },
    { value: "1", label: t("settings.a11y.sizeDefault") },
    { value: "1.12", label: t("settings.a11y.sizeLarger") },
    { value: "1.25", label: t("settings.a11y.sizeLargest") },
  ];
}

// ----- Help -----

const FAQS: [Key, Key][] = [
  ["settings.help.q1", "settings.help.a1"],
  ["settings.help.q2", "settings.help.a2"],
  ["settings.help.q3", "settings.help.a3"],
  ["settings.help.q4", "settings.help.a4"],
  ["settings.help.q5", "settings.help.a5"],
  ["settings.help.q6", "settings.help.a6"],
];

function HelpSection() {
  const t = useT();
  // Keyboard shortcuts are for a computer's keyboard; a phone or a tablet doesn't list them.
  const desktop = useIsComputer();
  const [open, setOpen] = useState<number | null>(null);
  const [keys, setKeys] = useState(false);
  const [feedback, setFeedback] = useState(false);
  return (
    <Pad>
      {/* Two groups of two: how to use the app (its shortcuts, and telling the team about a fault), and the rules (the privacy
          policy, and the terms). A phone has no keyboard to list, so its first group has the one row. */}
      <Group>
        {desktop && <Row icon={Keyboard} title={t("chats.menu.keyboard")} onClick={() => setKeys(true)} />}
        <Row icon={Bug} title={t("chats.feedback.title")} chevron={false} onClick={() => setFeedback(true)} />
      </Group>
      <ShortcutsSheet open={keys} onClose={() => setKeys(false)} />
      <Group>
        <Row icon={FileText} title={t("settings.help.privacy")} href="/privacy" />
        <Row icon={ScrollText} title={t("settings.help.terms")} href="/terms" />
      </Group>
      <FeedbackSheet open={feedback} onClose={() => setFeedback(false)} />
      <Group title={t("settings.help.questions")} className="mb-0">
        {FAQS.map(([q, a], i) => (
          <div key={q}>
            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="focus-inset flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-start transition-colors focus-visible:bg-foreground/[0.05]">
              <span className="flex-1 text-[15px] leading-snug font-medium">{t(q)}</span>
              {/* Down when shut, turning up as it opens: the arrow says which way the answer goes. */}
              <ChevronDown size={18} aria-hidden className={cn("shrink-0 text-muted-foreground/60 transition-transform duration-200", open === i && "rotate-180")} />
            </button>
            {/* The answer folds open under its question as every other block does (Unfold): what is below slides to make room,
                rather than the page being laid out again at every frame of an eased height. */}
            <AnimatePresence initial={false}>
              {open === i && (
                <Unfold as="p" className="px-4 pb-4 text-[14px] leading-relaxed text-muted-foreground">
                  {t(a)}
                </Unfold>
              )}
            </AnimatePresence>
          </div>
        ))}
      </Group>
    </Pad>
  );
}

function DownloadDataRow() {
  const t = useT();
  const [step, setStep] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => {
    if (step !== "done") return;
    const id = window.setTimeout(() => setStep("idle"), 4000);
    return () => window.clearTimeout(id);
  }, [step]);
  const start = () => {
    if (step === "busy") return;
    setStep("busy");
    void downloadData().then((ok) => setStep(ok ? "done" : "idle"));
  };
  // The row says how it is going under its name; the button at its end keeps its size, its words giving way to a spinner
  // and then a tick.
  return (
    <Row
      icon={Download}
      title={t("settings.data.download")}
      subtitle={
        <span aria-live="polite" suppressHydrationWarning>
          {step === "busy" ? t("settings.data.preparing") : step === "done" ? t("settings.data.started") : null}
        </span>
      }
      chevron={false}
      onClick={start}
      trailing={
        <Button variant="glass" size="sm" className="relative h-8 shrink-0 px-3.5 text-[13px]" disabled={step === "busy"} onClick={start}>
          <span className={cn("transition-opacity duration-150", step !== "idle" && "opacity-0")}>{t("settings.data.downloadAction")}</span>
          <span aria-hidden className="absolute inset-0 grid place-items-center">
            <AnimatePresence initial={false}>
              {step !== "idle" && (
                <motion.span key={step} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className="col-start-1 row-start-1 grid place-items-center">
                  {step === "busy" ? <Spinner size={15} /> : <Check size={16} strokeWidth={2.4} />}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </Button>
      }
    />
  );
}


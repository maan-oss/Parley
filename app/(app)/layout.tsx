import { connection } from "next/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentUserId } from "@/lib/server/accounts";
import { chatGuestOf, guestLinkOf, isGuestId } from "@/lib/server/guests";
import { GuestChatLazy } from "@/components/parley/guest-chat-lazy";
import { projectState } from "@/lib/server/projection";
import { buildId } from "@/lib/server/build-id";
import { COPY_COOKIE, COPY_SEP } from "@/lib/device-store";
import { DEVICE_COPY_SCRIPT } from "@/lib/device-copy-script";
import { AppProvider } from "@/components/parley/provider";
import { AppShell } from "@/components/parley/shell";
import { IncomingCall, IncomingGroupCall, NativeCalls } from "@/components/parley/call-gates";
import { CallSounds } from "@/components/parley/call-sounds";
import { LiveLocationHost } from "@/components/parley/live-location-host";
import { NativePush } from "@/components/parley/native-push";
import { RepeatKeeper } from "@/components/parley/repeat-keeper";
import { AppLinks } from "@/components/parley/app-links";
import { BackButton } from "@/components/parley/back-button";
import { IncomingFiles } from "@/components/parley/incoming-files";
import { AppLockGate } from "@/components/parley/app-lock-gate";
import { SimGate } from "@/components/parley/sim-gate";
import { ReminderHosts } from "@/components/parley/reminder-hosts";
import { FeaturesProvider } from "@/components/parley/features";
import { FirstRunHandoff } from "@/components/parley/first-run-handoff";
import { giphyOn } from "@/lib/server/giphy";
import { UpdatingCover } from "@/components/parley/updating-cover";
import { requestLanguage } from "@/lib/server/language";
import { loadLanguage, t } from "@/lib/i18n";

export const instant = false;

// The service worker asks for a screen with this header when it keeps it on the device (public/sw-core.js): the page
// without the state, which the app draws from the device's copy.
const SHELL_HEADER = "x-parley-shell";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await connection();
  const userId = await currentUserId();
  if (!userId) redirect("/welcome");
  // A guest writing from a contact link has only that chat (guest-chat.tsx), on any address here.
  const guestChat = isGuestId(userId) ? await chatGuestOf(userId) : null;
  if (guestChat) {
    const state = await projectState(userId);
    if (!state) redirect("/welcome");
    return (
      <AppProvider initial={state} expect={userId} keep={false}>
        <FeaturesProvider value={{ giphy: false }}>
          <GuestChatLazy chatId={guestChat.chatId} ownerId={guestChat.ownerId} />
        </FeaturesProvider>
      </AppProvider>
    );
  }
  // A guest (in a call through a link, without an account) has only that call.
  if (isGuestId(userId)) {
    const linkId = await guestLinkOf(userId);
    redirect(linkId ? `/guest/${linkId}` : "/welcome");
  }
  // A browser that keeps a copy of this account (lib/device-store.ts) gets the page without the state: it draws from its
  // copy at once, and asks only for what changed since (lib/sync.ts). Anyone else gets the state with the page, as before.
  // The cookie lists every account on this browser that keeps a copy (each in its own database, lib/account-space.ts).
  const fromDevice = (await headers()).get(SHELL_HEADER) === "1" || ((await cookies()).get(COPY_COOKIE)?.value ?? "").split(COPY_SEP).includes(userId);
  const state = fromDevice ? null : await projectState(userId);
  // The update screen's words, in the page's language (the root layout has loaded it).
  const lang = await requestLanguage();
  await loadLanguage(lang);
  if (!fromDevice && !state) redirect("/welcome");
  return (
    <>
      {/* Which build drew the page, for the service worker's updates (lib/sw-client.ts). */}
      <template id="parley-build" data-build={buildId() ?? ""} />
      {/* The update screen: shown from the first frame when the page before is updating into this one (updating.ts). */}
      <UpdatingCover title={t(lang, "chats.update.updating")} sub={t(lang, "chats.update.wait")} />
      {/* Starts reading the copy before the page's code has loaded, so it is ready when the app first draws. */}
      {fromDevice && <script id="parley-shell" dangerouslySetInnerHTML={{ __html: DEVICE_COPY_SCRIPT }} />}
      <AppProvider initial={state} expect={userId}>
        <FeaturesProvider value={{ giphy: giphyOn() }}>
          <SimGate>
            <AppLockGate>
              <AppShell>{children}</AppShell>
            </AppLockGate>
          </SimGate>
        </FeaturesProvider>
        <FirstRunHandoff />
        <IncomingCall />
        <CallSounds />
        <IncomingGroupCall />
        <NativeCalls />
        <LiveLocationHost />
        <NativePush />
        <RepeatKeeper />
        <AppLinks />
        <BackButton />
        <IncomingFiles />
        <ReminderHosts />
      </AppProvider>
    </>
  );
}

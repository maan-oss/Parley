import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentUserId } from "@/lib/server/accounts";
import { guestLinkOf, isGuestId } from "@/lib/server/guests";
import { projectState } from "@/lib/server/projection";
import { AppProvider } from "@/components/parley/provider";
import { AppShell } from "@/components/parley/shell";
import { IncomingCall, IncomingGroupCall, NativeCalls } from "@/components/parley/call-gates";
import { LiveLocationSharer } from "@/components/parley/live-location";
import { NativePush } from "@/components/parley/native-push";
import { IncomingFiles } from "@/components/parley/incoming-files";
import { AppLockGate } from "@/components/parley/app-lock-gate";
import { CallbackReminders } from "@/components/parley/call-reminder-cards";
import { DueReminders } from "@/components/parley/reminder-cards";
import { FeaturesProvider } from "@/components/parley/features";

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  await connection();
  const userId = await currentUserId();
  if (!userId) redirect("/welcome");
  // A guest (in a call through a link, without an account) has only that call.
  if (isGuestId(userId)) {
    const linkId = await guestLinkOf(userId);
    redirect(linkId ? `/guest/${linkId}` : "/welcome");
  }
  const state = await projectState(userId);
  if (!state) redirect("/welcome");
  return (
    <AppProvider initial={state}>
      <FeaturesProvider value={{ gifs: !!process.env.GIPHY_API_KEY }}>
        <AppLockGate>
          <AppShell>{children}</AppShell>
        </AppLockGate>
      </FeaturesProvider>
      <IncomingCall />
      <IncomingGroupCall />
      <NativeCalls />
      <LiveLocationSharer />
      <NativePush />
      <IncomingFiles />
      <CallbackReminders />
      <DueReminders />
    </AppProvider>
  );
}

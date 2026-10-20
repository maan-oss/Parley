import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { currentUserId } from "@/lib/server/accounts";
import { projectState } from "@/lib/server/projection";
import { AppProvider } from "@/components/parley/provider";
import { AppShell } from "@/components/parley/shell";
import { IncomingCall, IncomingGroupCall } from "@/components/parley/incoming-call";
import { LiveLocationSharer } from "@/components/parley/live-location";
import { NativePush } from "@/components/parley/native-push";
import { IncomingFiles } from "@/components/parley/incoming-files";
import { AppLockGate } from "@/components/parley/app-lock";

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  await connection();
  const userId = await currentUserId();
  if (!userId) redirect("/welcome");
  const state = await projectState(userId);
  if (!state) redirect("/welcome");
  return (
    <AppProvider initial={state}>
      <AppLockGate>
        <AppShell>{children}</AppShell>
      </AppLockGate>
      <IncomingCall />
      <IncomingGroupCall />
      <LiveLocationSharer />
      <NativePush />
      <IncomingFiles />
    </AppProvider>
  );
}

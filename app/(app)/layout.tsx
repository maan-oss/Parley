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

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  await connection();
  const userId = await currentUserId();
  if (!userId) redirect("/welcome");
  const state = await projectState(userId);
  if (!state) redirect("/welcome");
  return (
    <AppProvider initial={state}>
      <AppShell>{children}</AppShell>
      <IncomingCall />
      <IncomingGroupCall />
      <LiveLocationSharer />
      <NativePush />
    </AppProvider>
  );
}

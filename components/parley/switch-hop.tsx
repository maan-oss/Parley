"use client";

import { useEffect, useRef } from "react";
import { activeAccount, switchAccount } from "@/app/actions";
import { announceSpace } from "@/lib/account-space";
import { arrivalFor, keepArrival } from "@/lib/switch-veil";
import { Loading } from "./ui";

// The hop an alert for another account takes (app/switch/page.tsx): the account is made active (a server action, so no link
// can switch accounts by itself), the service worker is told, and the alert's page opens in it under the switch's veil
// (lib/switch-veil.ts). An account no longer signed in here opens the chats of the one that is.
export function SwitchHop({ to, next }: { to: string; next: string }) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      const switched = to ? await switchAccount(to).then((r) => r.ok, () => false) : false;
      const who = await activeAccount().catch(() => null);
      if (!who) return window.location.replace("/welcome");
      if (switched) keepArrival(arrivalFor(who));
      await announceSpace(who.id, switched);
      window.location.replace(switched ? next : "/chats");
    })();
  }, [to, next]);
  return (
    <main className="app-canvas grid min-h-0 flex-1 place-items-center">
      <Loading />
    </main>
  );
}

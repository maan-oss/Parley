"use client";

import { useEffect } from "react";
import { isLive } from "@/lib/status";
import type { Id, Status } from "@/lib/types";

// Keeps this person's own updates in the status archive (lib/status-archive.ts, the same on each of their devices) as they arrive opened. From the
// provider, so it runs whichever screen is open. The archive's own code loads only once there is an update of this person's
// to keep. An update deleted from the status leaves the archive where the deletion is seen: the viewer's Delete here, and the
// server's removal for one deleted elsewhere (lib/e2e/flow.ts, openOps). An update that leaves the screen any other way (it
// expired, or a fresh copy from the server no longer has it) stays.
export function StatusArchiveKeeper({ statuses, me, on }: { statuses: Status[]; me: Id; on: boolean }) {
  useEffect(() => {
    const now = Date.now();
    const own = statuses.filter((s) => s.userId === me && isLive(s, now));
    if (own.length === 0 || !on) return;
    void import("@/lib/status-archive")
      .then((archive) => archive.keepUpdates(me, own, on))
      .catch(() => {});
  }, [statuses, me, on]);
  return null;
}

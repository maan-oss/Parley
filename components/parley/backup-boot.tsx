"use client";

import { useEffect, useState } from "react";
import type { BackupMeta } from "@/lib/server/cloud-backup";
import { registeredThisVisit, whenDeviceReady } from "@/lib/e2e/client";
import { lazyPart, whenIdle } from "./lazy";

// Chat backup's start (lib/e2e/cloud-backup.ts), from the provider. A browser that has just signed in to an account with a
// backup is offered the restore at once, beside the existing ask to the account's other devices; and automatic backups run while
// Parley is open on the device that makes them. Small on purpose: the backup's own code loads once the app has settled, and the
// restore screen only when it is shown, so the first load of Parley carries neither.
const RestoreOffer = lazyPart(() => import("./chat-backup").then((m) => m.RestoreOffer));

export function BackupBoot({ userId }: { userId: string }) {
  const [offer, setOffer] = useState<BackupMeta | null>(null);

  useEffect(() => {
    let alive = true;
    let stop: (() => void) | null = null;
    // A new device: the offer comes as soon as the device is set up, not after the app has settled.
    void whenDeviceReady().then(async () => {
      if (!alive || !registeredThisVisit()) return;
      const backup = await import("@/lib/e2e/cloud-backup");
      if (!alive || (await backup.heldKey(userId)) || (await backup.wasOffered())) return;
      const status = await backup.backupStatus().catch(() => null);
      if (alive && status?.backup) {
        // The backup brings everything back: it is offered instead of asking the other device.
        const { offerBackupInstead } = await import("@/lib/e2e/history");
        offerBackupInstead();
        setOffer(status.backup);
      }
    });
    const cancel = whenIdle(async () => {
      await whenDeviceReady();
      const backup = await import("@/lib/e2e/cloud-backup");
      if (alive) stop = backup.autoBackups(userId);
    }, 4000);
    return () => {
      alive = false;
      cancel();
      stop?.();
    };
  }, [userId]);

  return offer ? <RestoreOffer meta={offer} onClose={() => setOffer(null)} /> : null;
}

"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { handOver } from "@/lib/import/handover";
import { isNativeShell, onSharedFile, pendingSharedFiles } from "@/lib/native/files";

// In the Capacitor apps: a WhatsApp or Telegram export, or a contacts file, shared to Parley or opened with it, goes to
// the Imports screen. Files left from before (shared while signed out, or while the app was closed) go there once per
// start. In a browser this renders nothing and does nothing.
let announcedThisStart = false;

export function IncomingFiles() {
  const router = useRouter();
  const routerRef = useRef(router);
  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    void (async () => {
      if (!(await isNativeShell())) return;
      const pending = await pendingSharedFiles();
      if (cancelled) return;
      if (pending.length > 0 && !announcedThisStart) {
        announcedThisStart = true;
        for (const file of pending) handOver(file);
        routerRef.current.push("/imports");
      }
      const off = await onSharedFile((file) => {
        handOver(file);
        routerRef.current.push("/imports");
      });
      if (cancelled) off();
      else stop = off;
    })().catch(() => {});
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return null;
}

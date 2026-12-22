"use client";

import { useEffect, useRef, useState } from "react";
import type { HistoryEvent } from "@/lib/protocol";
import type { Failure } from "@/lib/i18n/errors";
import type { State } from "@/lib/types";
import { EARLIER_STORED, shareEarlier } from "@/lib/e2e/history";
import { thisDeviceId } from "@/lib/e2e/client";
import { spaced } from "@/lib/account-space";
import { useI18n } from "./i18n";
import { DeviceIcon, deviceName } from "./device-name";
import { Button, Loading, Sheet } from "./ui";

// The provider passes the stream's history events here (HistoryEvent in lib/protocol.ts): a request, the end of one, or a
// batch on its way to a device.
export const HISTORY_EVENT = "parley:history";
export { EARLIER_STORED };

// Requests dismissed on this browser, so a request that was turned down doesn't come back when the stream reconnects.
const DISMISSED = "parley.historyDismissed";

function dismissed(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(spaced(DISMISSED)) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function remember(id: string) {
  try {
    localStorage.setItem(spaced(DISMISSED), JSON.stringify([...dismissed().filter((x) => x !== id), id].slice(-100)));
  } catch {
    // Private windows keep nothing: the request can come back after a reload, and can be dismissed again.
  }
}

// A request this device is showing: waiting for an answer, being shared now, or refused.
interface Ask {
  id: string;
  device: string;
  at: number;
  requester: string;
  phase: "ask" | "sharing" | "failed";
  error?: Failure;
}

// Asks, on a device with keys, whether to share the earlier messages with a new device of the account. Nothing is shared
// until someone taps Share here.
export function HistoryShare({ state }: { state: State }) {
  const { t, format, errorText } = useI18n();
  const [asks, setAsks] = useState<Ask[]>([]);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });
  // Requests that ended while this device was still checking them.
  const ended = useRef(new Set<string>());

  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<HistoryEvent>).detail;
      if (event.kind === "closed") {
        ended.current.add(event.id);
        // A question not yet answered here goes. One being shared stays until the share finishes.
        setAsks((list) => list.filter((a) => !(a.id === event.id && a.phase === "ask")));
        return;
      }
      if (event.kind !== "request" || ended.current.has(event.id) || dismissed().includes(event.id)) return;
      const { id, device, at, requester } = event;
      // A device never answers its own request, and a tab without keys of its own can't share anything.
      void thisDeviceId().then((me) => {
        if (!me || me === requester || ended.current.has(id)) return;
        // Another device of this account signed in: its earlier chats go to it by themselves, sealed for that device alone.
        // Nothing is asked here; only a share that fails shows, with why.
        setAsks((list) => (list.some((a) => a.id === id) ? list : [...list, { id, device, at, requester, phase: "sharing" }]));
        void shareEarlier(stateRef.current, id, requester).then((res) => {
          remember(id);
          // Another of this person's devices got there first, or the request closed meanwhile: nothing went wrong for them,
          // so nothing is shown.
          const quiet = !res || res.error === "e2e.historyGone" || res.error === "e2e.historyTaken";
          setAsks((list) => (quiet ? list.filter((a) => a.id !== id) : list.map((a) => (a.id === id ? { ...a, phase: "failed", error: res } : a))));
        });
      });
    };
    window.addEventListener(HISTORY_EVENT, onEvent);
    return () => window.removeEventListener(HISTORY_EVENT, onEvent);
  }, []);

  // Only a share that failed is shown; the others go quietly.
  const current = asks.find((a) => a.phase === "failed");

  const share = (ask: Ask) => {
    setAsks((list) => list.map((a) => (a.id === ask.id ? { ...a, phase: "sharing" } : a)));
    void shareEarlier(stateRef.current, ask.id, ask.requester).then((res) => {
      setAsks((list) => (res ? list.map((a) => (a.id === ask.id ? { ...a, phase: "failed", error: res } : a)) : list.filter((a) => a.id !== ask.id)));
    });
  };

  // Not now, or closing the sheet, remembers the request. A share in progress can't be closed.
  const close = () => {
    if (!current || current.phase === "sharing") return;
    if (current.phase === "ask") remember(current.id);
    setAsks((list) => list.filter((a) => a.id !== current.id));
  };

  return (
    <Sheet open={!!current} onClose={close} title={t("history.title")}>
      {current && (
        <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="metal grid size-16 place-items-center rounded-[22px]">
              <DeviceIcon device={current.device} size={30} />
            </span>
            <div>
              <p className="text-[17px] font-semibold" dir="auto">
                {current.device ? deviceName(current.device, t) : t("history.newDevice")}
              </p>
              <p className="mt-1 text-[13.5px] text-muted-foreground tabular-nums" suppressHydrationWarning>
                {t("history.asked", { time: format.clock(current.at) })}
              </p>
            </div>
          </div>
          {current.phase === "ask" && <p className="text-[13.5px] leading-relaxed text-muted-foreground">{t("history.onlyKnown")}</p>}
          {current.phase === "sharing" && <Loading label={t("history.sharing")} className="py-4" />}
          {current.phase === "failed" && current.error && (
            <p role="alert" className="text-center text-[14px] leading-relaxed text-muted-foreground">
              {errorText(current.error)}
            </p>
          )}
          {current.phase === "ask" && (
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="glass" onClick={close}>
                {t("history.notNow")}
              </Button>
              <Button onClick={() => share(current)}>{t("history.share")}</Button>
            </div>
          )}
          {current.phase === "failed" && (
            <Button variant="glass" onClick={close}>
              {t("common.close")}
            </Button>
          )}
        </div>
      )}
    </Sheet>
  );
}

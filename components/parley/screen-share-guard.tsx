"use client";

import { useEffect, useState } from "react";
import { MonitorUp, ShieldAlert } from "lucide-react";
import { fastScreenShareCheck } from "./group-route";
import { answered } from "@/lib/i18n/errors";
import { Button, Sheet } from "./ui";
import { useI18n } from "./i18n";
import { nameList } from "./activity";

// The warning before sharing a screen with someone who isn't a contact (as WhatsApp has it): scammers on a call ask for a
// shared screen to read one-time codes and banking apps. The server says who in the call wasn't a contact before the call
// began (lib/server/calls.ts, screenShareRisk). It is asked as the call goes on, ahead of the tap, so a tap on Share screen
// with only contacts in the call still starts sharing at once, inside the tap, as browsers require. `who` changes when the
// people in the call change, and it is asked again then.
export function useScreenShareGuard(callId: string | null, who: string) {
  const { t, locale } = useI18n();
  const [risk, setRisk] = useState<{ key: string; names: string[] | null } | null>(null);
  const [ask, setAsk] = useState<{ names: string[]; start: () => void } | null>(null);
  const key = `${callId ?? ""}|${who}`;

  useEffect(() => {
    if (!callId) return;
    let live = true;
    void answered(() => fastScreenShareCheck(callId)).then((res) => {
      if (!live) return;
      // When the server can't say, the warning shows (with no names), which is the safe way round.
      setRisk({ key, names: res.ok ? res.names : null });
    });
    return () => {
      live = false;
    };
  }, [callId, key]);

  const known = risk?.key === key ? risk.names : null;
  // Starts sharing, or asks first when someone in the call isn't a contact (or that isn't known yet).
  const guard = (start: () => void) => {
    if (known && known.length === 0) return start();
    setAsk({ names: known ?? [], start });
  };

  const names = ask?.names.filter(Boolean) ?? [];
  const title = names.length === 1 ? t("calls.screenShare.titleOne", { name: names[0].split(" ")[0] }) : t("calls.screenShare.title");
  const body =
    names.length === 1
      ? t("calls.screenShare.bodyOne", { name: names[0].split(" ")[0] })
      : names.length > 1
        ? t("calls.screenShare.bodyMany", { names: nameList(names.slice(0, 3).map((n) => n.split(" ")[0]), locale) })
        : t("calls.screenShare.bodyUnknown");

  const sheet = (
    <Sheet open={!!ask} onClose={() => setAsk(null)} title={title} layer="z-[80]">
      <div data-screen-share-warning className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
        <p className="flex items-start gap-2.5 rounded-2xl bg-(--danger)/[0.07] px-3.5 py-3 text-[13px] leading-relaxed text-foreground/85">
          <ShieldAlert size={16} className="mt-0.5 shrink-0 text-(--danger)" aria-hidden />
          {t("calls.screenShare.tip")}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={() => setAsk(null)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="metal"
            onClick={() => {
              const start = ask?.start;
              setAsk(null);
              start?.();
            }}
          >
            <MonitorUp size={16} aria-hidden /> {t("calls.screenShare.share")}
          </Button>
        </div>
      </div>
    </Sheet>
  );

  return { guard, sheet };
}

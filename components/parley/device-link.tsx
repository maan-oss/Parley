"use client";

import { useEffect, useRef, useState } from "react";
import { Check, QrCode, ShieldX } from "lucide-react";
import type { Key } from "@/lib/i18n";
import type { Failure } from "@/lib/i18n/errors";
import type { LinkEvent } from "@/lib/protocol";
import { cancelDeviceLink, decideDeviceLink, startDeviceLink } from "@/app/actions";
import { useI18n } from "./i18n";
import { LINK_EVENT, useApp } from "./provider";
import { Button, Sheet, useNow, Loading } from "./ui";
import { CodeCells } from "./link-with-code";
import { DeviceIcon, deviceName } from "./device-name";

interface Code {
  id: string;
  code: string;
  qr: { size: number; cells: string };
  expiresAt: number;
}

// Why nothing was linked: one of this sheet's own outcomes, or a refusal from the server. Kept as a key or
// a code, not words, so it follows a change of language.
type Why = { key: Key } | Pick<Failure, "error" | "code" | "vars">;

type Phase =
  | { kind: "loading" }
  | { kind: "code"; code: Code }
  | { kind: "asked"; id: string; device: string; at: number }
  | { kind: "allowing"; id: string; device: string; at: number }
  | { kind: "linked"; device: string }
  | { kind: "denied"; device: string }
  | { kind: "closed"; why: Why }
  | { kind: "error"; why: Why };

// How long a code works (LINK_CODE_MS in lib/server/device-link.ts).
const CODE_MS = 120_000;

const FINDER = [
  [0, 0],
  [1, 0],
  [0, 1],
];

// The QR code, drawn as rounded ink modules on a light plate. It stays dark on light in the dark theme
// too, because that is what every camera reads best.
function QrPlate({ size, cells }: { size: number; cells: string }) {
  const t = useI18n().t;
  const quiet = 3;
  const dim = size + quiet * 2;
  const inFinder = (x: number, y: number) =>
    FINDER.some(([fx, fy]) => {
      const ox = fx ? size - 7 : 0;
      const oy = fy ? size - 7 : 0;
      return x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    });
  const dots: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (cells[y * size + x] !== "1" || inFinder(x, y)) continue;
      // Nearly full modules with soft corners: webcams reading a phone's screen need the contrast.
      const px = x + quiet + 0.03;
      const py = y + quiet + 0.03;
      dots.push(`M${px + 0.22},${py}h0.5a0.22,0.22 0 0 1 0.22,0.22v0.5a0.22,0.22 0 0 1 -0.22,0.22h-0.5a0.22,0.22 0 0 1 -0.22,-0.22v-0.5a0.22,0.22 0 0 1 0.22,-0.22z`);
    }
  }
  return (
    <svg viewBox={`0 0 ${dim} ${dim}`} role="img" aria-label={t("calls.device.qr")} className="block size-full" shapeRendering="geometricPrecision">
      <rect width={dim} height={dim} rx={2.4} fill="#fbf8f2" />
      <path d={dots.join("")} fill="#1f1d1a" />
      {FINDER.map(([fx, fy]) => {
        const ox = (fx ? size - 7 : 0) + quiet;
        const oy = (fy ? size - 7 : 0) + quiet;
        return (
          <g key={`${fx}${fy}`}>
            <rect x={ox + 0.5} y={oy + 0.5} width={6} height={6} rx={1.7} fill="none" stroke="#1f1d1a" strokeWidth={1} />
            <rect x={ox + 2} y={oy + 2} width={3} height={3} rx={0.9} fill="#1f1d1a" />
          </g>
        );
      })}
    </svg>
  );
}

function Countdown({ until, total, now }: { until: number; total: number; now: number }) {
  const { t, locale } = useI18n();
  const left = now ? Math.min(total, Math.max(0, until - now)) : total;
  const s = Math.ceil(left / 1000);
  const twoDigits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  return (
    <div className="flex flex-col gap-1.5">
      <div className="h-1 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
        <div className="metal h-full rounded-full transition-[width] duration-1000 ease-linear" style={{ width: `${(left / total) * 100}%` }} />
      </div>
      <p className="text-center text-[12.5px] tabular-nums text-muted-foreground" role="timer" aria-live="off">
        {t("calls.device.expiresIn", { time: `${new Intl.NumberFormat(locale).format(Math.floor(s / 60))}:${twoDigits.format(s % 60)}` })}
      </p>
    </div>
  );
}

// Settings → Linked devices → Link a new device. Shows a QR code and six digits for two minutes. When the
// new browser uses them, this sheet asks whether to let it sign in. Closing the sheet cancels the code.
export function LinkDeviceSheet({ open, onClose, onLinked }: { open: boolean; onClose: () => void; onLinked: () => void }) {
  const { state } = useApp();
  const { t, format, errorText } = useI18n();
  const say = (why: Why) => ("key" in why ? t(why.key) : errorText(why));
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [round, setRound] = useState(0);
  const current = useRef<string | null>(null);
  const linked = useRef(onLinked);
  useEffect(() => {
    linked.current = onLinked;
  });
  // Zero until the first tick after mounting; the countdown shows full until then.
  const now = useNow(1000) ?? 0;

  // Each opening (and each "Show a new code") gets a fresh code. Closing cancels whatever is still open.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPhase({ kind: "loading" });
  }
  useEffect(() => {
    if (!open) return;
    let alive = true;
    void startDeviceLink().then((res) => {
      if (!alive) {
        if (res.ok) void cancelDeviceLink(res.id);
        return;
      }
      if (!res.ok) return setPhase({ kind: "error", why: res });
      current.current = res.id;
      setPhase({ kind: "code", code: res });
    });
    return () => {
      alive = false;
      if (current.current) void cancelDeviceLink(current.current);
      current.current = null;
    };
  }, [open, round]);

  // The new browser used the code, the new session exists, or the request went away.
  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<LinkEvent>).detail;
      if (!event || event.id !== current.current) return;
      if (event.kind === "claimed") setPhase({ kind: "asked", id: event.id, device: event.device, at: event.at });
      else if (event.kind === "linked") {
        current.current = null;
        setPhase({ kind: "linked", device: event.device });
        linked.current();
      } else if (event.reason === "cancelled") setPhase({ kind: "closed", why: { key: "calls.device.stoppedWaiting" } });
      else if (event.reason === "expired") setPhase({ kind: "closed", why: { key: "calls.device.timedOut" } });
    };
    window.addEventListener(LINK_EVENT, onEvent);
    return () => window.removeEventListener(LINK_EVENT, onEvent);
  }, []);

  // Allowed, but the new browser never came back for its session (closed, or offline).
  const allowingId = phase.kind === "allowing" ? phase.id : null;
  useEffect(() => {
    if (!allowingId) return;
    const timer = window.setTimeout(() => {
      if (current.current !== allowingId) return;
      current.current = null;
      setPhase({ kind: "closed", why: { key: "calls.device.unfinished" } });
    }, 30_000);
    return () => window.clearTimeout(timer);
  }, [allowingId]);

  const again = () => {
    setPhase({ kind: "loading" });
    setRound((r) => r + 1);
  };

  const decide = async (allow: boolean) => {
    if (phase.kind !== "asked") return;
    const { id, device, at } = phase;
    setPhase(allow ? { kind: "allowing", id, device, at } : { kind: "denied", device });
    const res = await decideDeviceLink(id, allow);
    if (!res.ok) {
      current.current = null;
      setPhase({ kind: "closed", why: res });
      return;
    }
    if (!allow) current.current = null;
  };

  const expired = phase.kind === "code" && now > 0 && phase.code.expiresAt <= now;

  return (
    <Sheet open={open} onClose={onClose} title={t("calls.device.title")}>
      <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
        {phase.kind === "loading" && <Loading label={t("calls.device.making")} className="h-[420px]" />}

        {phase.kind === "code" && !expired && (
          <>
            <div className="mx-auto w-[min(232px,64vw)] rounded-[22px] p-1.5 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.55)] ring-1 ring-foreground/10" data-link-qr>
              <QrPlate size={phase.code.qr.size} cells={phase.code.qr.cells} />
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-center text-[13px] text-muted-foreground">{t("calls.device.orTypeHere")}</p>
              <div role="group" aria-label={t("calls.device.codeLabel", { digits: phase.code.code.split("").join(" ") })} data-link-code={phase.code.code} dir="ltr">
                <CodeCells code={phase.code.code} className="mx-auto max-w-[320px]" />
              </div>
            </div>
            <Countdown until={phase.code.expiresAt} total={CODE_MS} now={now} />
            <ol role="list" className="flex flex-col gap-2 text-[14px] leading-snug text-muted-foreground">
              {[t("calls.device.step1", { action: t("auth.link.withCode") }), t("calls.device.step2"), t("calls.device.step3")].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-4 shrink-0 font-semibold text-foreground tabular-nums">{format.number(i + 1)}</span>
                  {step}
                </li>
              ))}
            </ol>
          </>
        )}

        {expired && (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <span className="glass grid size-16 place-items-center rounded-[22px] text-muted-foreground">
              <QrCode size={28} strokeWidth={1.5} />
            </span>
            <div>
              <p className="text-[17px] font-semibold">{t("calls.device.expiredTitle")}</p>
              <p className="mt-1 text-[14px] text-muted-foreground">{t("calls.device.expiredText")}</p>
            </div>
            <Button onClick={again}>{t("calls.device.newCode")}</Button>
          </div>
        )}

        {(phase.kind === "asked" || phase.kind === "allowing") && (
          <Ask device={phase.device} at={phase.at} name={state.me.name} allowing={phase.kind === "allowing"} onDecide={(allow) => void decide(allow)} />
        )}

        {phase.kind === "linked" && (
          <Outcome
            icon={Check}
            title={t("calls.device.linked", { device: deviceName(phase.device, t) })}
            text={t("calls.device.linkedText", { section: t("settings.section.devices") })}
            action={<Button onClick={onClose}>{t("common.done")}</Button>}
          />
        )}

        {phase.kind === "denied" && (
          <Outcome
            icon={ShieldX}
            title={t("calls.device.refused")}
            text={t("calls.device.refusedText", { device: deviceName(phase.device, t) })}
            action={
              <Button variant="glass" onClick={onClose}>
                {t("common.done")}
              </Button>
            }
          />
        )}

        {(phase.kind === "closed" || phase.kind === "error") && (
          <Outcome
            icon={ShieldX}
            title={phase.kind === "error" ? t("calls.device.makeFailed") : t("calls.device.nothingLinked")}
            text={say(phase.why)}
            action={
              <div className="flex gap-2.5">
                <Button variant="glass" onClick={onClose}>
                  {t("common.close")}
                </Button>
                <Button onClick={again}>{t("calls.device.newCode")}</Button>
              </div>
            }
          />
        )}
      </div>
    </Sheet>
  );
}

function Ask({ device, at, name, allowing, onDecide }: { device: string; at: number; name: string; allowing: boolean; onDecide: (allow: boolean) => void }) {
  const { t, format } = useI18n();
  return (
    <div className="flex flex-col gap-5 pt-2" role="alertdialog" aria-labelledby="link-ask-title" aria-describedby="link-ask-text">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="metal grid size-16 place-items-center rounded-[22px]">
          <DeviceIcon device={device} size={30} />
        </span>
        <h3 id="link-ask-title" className="max-w-[26ch] text-[19px] leading-snug font-semibold tracking-[-0.01em]">
          {t("calls.device.ask", { name })}
        </h3>
      </div>
      <div className="glass flex items-center justify-between gap-3 rounded-[18px] px-4 py-3">
        <span className="text-[15px] font-medium" dir="auto">
          {deviceName(device, t)}
        </span>
        <span className="text-[13.5px] text-muted-foreground tabular-nums">{t("calls.device.askedAt", { time: format.clock(at) })}</span>
      </div>
      <p id="link-ask-text" className="text-[13.5px] leading-relaxed text-muted-foreground">
        {t("calls.device.askText", { deny: t("calls.device.deny") })}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="glass" disabled={allowing} onClick={() => onDecide(false)}>
          {t("calls.device.deny")}
        </Button>
        <Button disabled={allowing} onClick={() => onDecide(true)}>
          {allowing ? t("calls.device.allowing") : t("calls.device.allow")}
        </Button>
      </div>
    </div>
  );
}

function Outcome({ icon: Icon, title, text, action }: { icon: typeof Check; title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center" role="status">
      <span className="metal grid size-16 place-items-center rounded-[22px]">
        <Icon size={28} strokeWidth={1.7} />
      </span>
      <div>
        <p className="text-[17px] font-semibold">{title}</p>
        <p className="mx-auto mt-1 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">{text}</p>
      </div>
      {action}
    </div>
  );
}

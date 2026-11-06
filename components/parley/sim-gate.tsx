"use client";

// India's SIM-binding rule, in the Android app (lib/session-policy.ts). An account whose number is an Indian mobile is tied to
// the SIM it was signed in with: while that SIM isn't in this phone, the app covers itself and nothing under the cover takes a
// click. The first time, the person picks the SIM that carries the number. A browser, an iPhone, and a phone whose app can't
// list its SIMs have nothing to check here, so nothing is drawn over them.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { bindSim, simBinding } from "@/app/actions";
import { canListSims, requestSimAccess, simStatus, type SimStatus } from "@/lib/native/sim";
import { simGraceOver, simReported, type SimReport } from "@/lib/session-policy";
import { Button } from "./ui";
import { useT } from "./i18n";

// The SIMs are looked at again this often while the app is open, and at once when it comes back to the front.
const RECHECK_MS = 60_000;

const noChange = () => () => {};

// When the app first saw the tied SIM missing. It is kept on the device, so an app that restarts doesn't start the hour again;
// if the device can't keep it, the app keeps it for as long as it runs, so the hour can't be reset that way either.
const MISSING_KEY = "parley.simMissingSince";
let remembered: number | null = null;
function missingSince(): number | null {
  try {
    const v = Number(window.localStorage.getItem(MISSING_KEY));
    return v > 0 ? v : remembered;
  } catch {
    return remembered;
  }
}
function markMissing(): number {
  const since = missingSince() ?? Date.now();
  remembered = since;
  try {
    window.localStorage.setItem(MISSING_KEY, String(since));
  } catch {
    // Kept for this run of the app only (above).
  }
  return since;
}
function clearMissing() {
  remembered = null;
  try {
    window.localStorage.removeItem(MISSING_KEY);
  } catch {
    // Nothing kept to clear.
  }
}

type Phase = "checking" | "open" | "pick" | "access" | "missing";

// The SIMs in this phone, as one choice each (a SIM by its slot, an eSIM by its name), with the carrier under it. Used by the
// gate and by sign-up, so the choice reads the same in both.
export function SimOptions({ sims, value, onChange, labelledBy }: { sims: SimReport[]; value: string | null; onChange: (id: string) => void; labelledBy?: string }) {
  const t = useT();
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid gap-2">
      {sims.map((s) => {
        const selected = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(s.id)}
            className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${selected ? "border-foreground bg-foreground/5" : "border-border"}`}
          >
            <span>
              <span className="block text-[15px] font-semibold">{s.embedded ? t("auth.sim.esim") : t("auth.sim.slot", { slot: s.slot + 1 })}</span>
              {s.carrier && <span className="block text-[13px] text-muted-foreground">{s.carrier}</span>}
            </span>
            <span aria-hidden className={`size-4 rounded-full border ${selected ? "bg-foreground" : "border-border"}`} />
          </button>
        );
      })}
    </div>
  );
}

export function SimGate({ children }: { children: ReactNode }) {
  const t = useT();
  // Whether this is the Android app with the SIM plugin, read from the page's native globals (lib/native/plugin.ts). A
  // browser, which has no such globals, gets no cover at all.
  const listable = useSyncExternalStore(noChange, canListSims, () => false);
  const [phase, setPhase] = useState<Phase>("checking");
  const [sims, setSims] = useState<SimReport[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The account's binding, asked for once the app has said it is signed in: the SIM the session is tied to, if any.
  const bound = useRef<{ required: boolean; sim: string | null } | null>(null);
  const tying = useRef(false);

  const tie = useCallback(async (sim: string) => {
    tying.current = true;
    setBusy(true);
    try {
      const r = await bindSim(sim);
      if (r.ok && r.sim) {
        bound.current = { required: true, sim: r.sim };
        setPhase("open");
      }
    } catch {
      // Still no SIM tied: the picker stays, and the person can try again.
    } finally {
      tying.current = false;
      setBusy(false);
    }
  }, []);

  const check = useCallback(async () => {
    if (tying.current || !canListSims()) return;
    try {
      if (!bound.current) {
        const b = await simBinding();
        // No session, or an account without an Indian number: nothing to check. A network failure throws instead, and the
        // cover stays as it is until the next look.
        if (!b.ok || !b.app || !b.required) {
          bound.current = { required: false, sim: null };
        } else {
          bound.current = { required: true, sim: b.sim };
        }
      }
      if (!bound.current.required) return setPhase("open");
      const status: SimStatus = await simStatus();
      if (status.permission !== "granted") return setPhase("access");
      const want = bound.current.sim;
      // The SIM is missing: the app works for an hour from the first look that found it so, then covers itself.
      const absent = () => setPhase(simGraceOver(markMissing()) ? "missing" : "open");
      if (!want) {
        if (status.sims.length === 0) return absent();
        // One SIM in the phone: that is the one the number is on, so it is tied at once.
        if (status.sims.length === 1) return void (await tie(status.sims[0].id));
        setSims(status.sims);
        return setPhase("pick");
      }
      if (simReported(want, status.sims)) {
        clearMissing();
        return setPhase("open");
      }
      return absent();
    } catch {
      // The plugin or the server didn't answer: the cover stays, and the next look tries again.
    }
  }, [tie]);

  useEffect(() => {
    if (!listable) return;
    // The first look waits a tick, so the page's first paint is never a state change made inside the effect.
    const first = window.setTimeout(() => void check(), 0);
    const timer = window.setInterval(() => void check(), RECHECK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [listable, check]);

  const blocked = phase === "pick" || phase === "access" || phase === "missing";
  const covered = listable && (phase === "checking" || blocked);

  const allow = async () => {
    setBusy(true);
    try {
      const status = await requestSimAccess();
      if (status.permission === "granted") await check();
    } catch {
      // Still not allowed: the same screen stays.
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="contents" inert={covered ? true : undefined} aria-hidden={covered || undefined}>
        {children}
      </div>
      {covered && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sim-gate-title"
          className="fixed inset-0 z-[400] grid place-items-center overflow-y-auto bg-background px-6 py-10"
        >
          {blocked && (
            <div className="w-full max-w-[360px]">
              {phase === "access" && (
                <>
                  <h1 id="sim-gate-title" className="text-center text-[22px] font-bold tracking-[-0.01em]">
                    {t("auth.sim.allowPhone")}
                  </h1>
                  <p className="mt-2 text-center text-[14px] text-muted-foreground">{t("auth.sim.noPermission")}</p>
                  <div className="mt-6">
                    <Button variant="metal" className="w-full" disabled={busy} onClick={() => void allow()}>
                      {t("auth.sim.allowPhone")}
                    </Button>
                  </div>
                </>
              )}
              {phase === "missing" && (
                <>
                  <h1 id="sim-gate-title" className="text-center text-[22px] font-bold tracking-[-0.01em]">
                    {t("auth.sim.missingTitle")}
                  </h1>
                  <p className="mt-2 text-center text-[14px] text-muted-foreground">{t("auth.sim.missingBody")}</p>
                  <div className="mt-6">
                    <Button variant="metal" className="w-full" disabled={busy} onClick={() => void check()}>
                      {t("auth.sim.check")}
                    </Button>
                  </div>
                </>
              )}
              {phase === "pick" && (
                <>
                  <h1 id="sim-gate-title" className="text-center text-[22px] font-bold tracking-[-0.01em]">
                    {t("auth.sim.pick")}
                  </h1>
                  <p className="mt-2 text-center text-[14px] text-muted-foreground">{t("auth.sim.pickHint")}</p>
                  <div className="mt-6">
                    <SimOptions sims={sims} value={choice} onChange={setChoice} labelledBy="sim-gate-title" />
                  </div>
                  <div className="mt-6">
                    <Button variant="metal" className="w-full" disabled={busy || !choice} onClick={() => choice && void tie(choice)}>
                      {t("common.next")}
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

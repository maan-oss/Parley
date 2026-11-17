"use client";

// The SIM checks and the cover over the Android app (sim-gate.tsx says when, and loads this only in the Android app). The
// first time, the person picks the SIM that carries the number.
import { useCallback, useEffect, useRef, useState } from "react";
import { bindSim, simBinding } from "@/app/actions";
import { canListSims, requestSimAccess, simStatus, type SimStatus } from "@/lib/native/sim";
import { simGraceOver, simReported, type SimReport } from "@/lib/session-policy";
import { Button } from "./ui";
import { useT } from "./i18n";
import { clearMissing, keepBinding, knownBinding, markMissing, missingSince, type KnownBinding } from "./sim-gate";

// The SIMs are looked at again this often while the app is open, and at once when it comes back to the front. The account's
// binding is asked of the server when the app opens, when it comes back to the front, and at most this often otherwise, so a
// number changed in Settings (on any device) applies here without signing in again.
const RECHECK_MS = 60_000;
const BINDING_EVERY_MS = 10 * 60_000;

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

export function SimCover({ onCovered }: { onCovered: (covered: boolean) => void }) {
  const t = useT();
  // What the server said last time, so the app opens at once: only a device that has never heard starts covered, and one
  // whose SIM was already gone past its hour starts on that cover.
  const [known] = useState(knownBinding);
  const [phase, setPhase] = useState<Phase>(() => {
    if (!known) return "checking";
    const since = known.required ? missingSince() : null;
    return since !== null && simGraceOver(since) ? "missing" : "open";
  });
  const [sims, setSims] = useState<SimReport[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The account's binding: the SIM the session is tied to, if any, and when the server was last asked.
  const bound = useRef<KnownBinding | null>(known);
  const askedAt = useRef(0);
  const tying = useRef(false);

  const learn = useCallback((b: KnownBinding) => {
    bound.current = b;
    keepBinding(b);
  }, []);

  const tie = useCallback(async (sim: string) => {
    tying.current = true;
    setBusy(true);
    try {
      const r = await bindSim(sim);
      if (r.ok && r.sim) {
        learn({ required: true, sim: r.sim });
        setPhase("open");
      }
    } catch {
      // Still no SIM tied: the picker stays, and the person can try again.
    } finally {
      tying.current = false;
      setBusy(false);
    }
  }, [learn]);

  const check = useCallback(
    async (askServer = false) => {
      if (tying.current || !canListSims()) return;
      try {
        if (askServer || !bound.current || Date.now() - askedAt.current > BINDING_EVERY_MS) {
          try {
            const b = await simBinding();
            askedAt.current = Date.now();
            // No session, or an account without an Indian number: nothing to check.
            learn(!b.ok || !b.app || !b.required ? { required: false } : { required: true, sim: b.sim });
          } catch (err) {
            // No network: what the server said last time stands. A device that has never heard stays covered until it can ask.
            if (!bound.current) throw err;
          }
        }
        const b = bound.current;
        if (!b || !b.required) {
          clearMissing();
          return setPhase("open");
        }
        const status: SimStatus = await simStatus();
        if (status.permission !== "granted") return setPhase("access");
        const want = b.sim;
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
        // The plugin or the server didn't answer: the cover stays as it is, and the next look tries again.
      }
    },
    [tie, learn],
  );

  useEffect(() => {
    // The first look waits a tick, so the page's first paint is never a state change made inside the effect.
    const first = window.setTimeout(() => void check(true), 0);
    const timer = window.setInterval(() => void check(), RECHECK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [check]);

  const blocked = phase === "pick" || phase === "access" || phase === "missing";
  const covered = phase === "checking" || blocked;
  useEffect(() => onCovered(covered), [covered, onCovered]);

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

  if (!covered) return null;
  return (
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
  );
}

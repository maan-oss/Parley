"use client";

// Catch up: Parley AI's recap of a chat, written on the device from messages it has already decrypted. Nothing about the chat
// leaves the phone. The quick recap (lib/assistant/recap.ts) shows at once and needs no download; once the on-device model is
// kept here (lib/assistant/engine.ts), it writes a better one, which replaces the quick one point by point as each point passes
// the grounding check. Every point names the messages it comes from, and tapping it shows them in the chat.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronRight, Download, MessageCircleQuestion, ShieldCheck, X } from "lucide-react";
import { buildPrompt, groundRecap, parseAnswer, pickLines, quickRecap, type ChatLine, type Point } from "@/lib/assistant/recap";
import { chatLines, scopeLines } from "@/lib/assistant/from-chat";
import { MODELS, cancelDownload, download, generate, installedPacks, packsUsed, serverSnapshot, snapshot, subscribe, type EngineState } from "@/lib/assistant/engine";
import { packLabel, route, type Pack } from "@/lib/assistant/packs";
import { languageInfo } from "@/lib/i18n";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Chat, Id, Message } from "@/lib/types";
import { Button, IconButton, Sheet, Spinner, spring, useIsDesktop } from "./ui";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { localTranscript } from "./voice-words";
import { cn } from "@/lib/cn";

export function useEngine(): EngineState {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

export const DOWNLOADED = new Set<EngineState["phase"]>(["present", "loading", "ready", "writing"]);

export function CatchUpSheet({
  open,
  onClose,
  chat,
  messages,
  unreadFrom,
  onJump,
}: {
  open: boolean;
  onClose: () => void;
  chat: Chat;
  messages: Message[];
  unreadFrom: Id | null;
  onJump: (id: Id) => void;
}) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("assistant.catchUp")}>
      <CatchUpBody chat={chat} messages={messages} unreadFrom={unreadFrom} onJump={(id) => {
        onClose();
        // After the sheet has gone, so the jump scrolls the chat and not the sheet.
        window.setTimeout(() => onJump(id), 180);
      }} />
    </Sheet>
  );
}
type Run = { key: string; points: Point[]; state: "running" | "done" | "failed"; packs?: Pack[] };

function CatchUpBody({ chat, messages, unreadFrom, onJump }: { chat: Chat; messages: Message[]; unreadFrom: Id | null; onJump: (id: Id) => void }) {
  const { state } = useApp();
  const { t, lang, locale, format } = useI18n();
  const desktop = useIsDesktop();
  const phone = inPhoneApp() || !desktop;
  const engine = useEngine();
  // The lines the recap reads are fixed when the sheet opens, so a message arriving meanwhile doesn't restart the model.
  const [{ lines, scope }] = useState(() => scopeLines(chatLines(messages, state, lang, (m) => localTranscript(m.id)), unreadFrom));
  const quick = useMemo(() => quickRecap(lines, state.me.name), [lines, state.me.name]);
  const byId = useMemo(() => new Map(lines.map((l) => [l.id, l])), [lines]);
  const key = lines.length ? `${lines[0].id}:${lines.at(-1)?.id}:${engine.choice}` : "";
  const [run, setRun] = useState<Run | null>(null);
  const downloaded = DOWNLOADED.has(engine.phase);
  const started = useRef("");

  useEffect(() => {
    if (!downloaded || lines.length < 3 || started.current === key) return;
    started.current = key;
    const stop = new AbortController();
    const picked = pickLines(lines, state.me.name);
    const prompt = buildPrompt(picked, { me: state.me.name.split(" ")[0] || state.me.name, language: languageInfo(lang).name, group: chat.kind !== "direct" });
    // The router picks the expert packs this chat's language calls for (lib/assistant/packs.ts).
    const packs = route(picked, installedPacks());
    const used = packsUsed(packs);
    setRun({ key, points: [], state: "running", packs: used });
    void (async () => {
      let answer = "";
      let shown = 0;
      try {
        for await (const piece of generate(prompt, stop.signal, packs)) {
          answer += piece;
          // A point is checked and shown as soon as its line is finished.
          const done = answer.slice(0, answer.lastIndexOf("\n") + 1);
          const points = groundRecap(parseAnswer(done, picked), picked, state.me.name);
          if (points.length !== shown) {
            shown = points.length;
            setRun({ key, points, state: "running", packs: used });
          }
        }
        if (stop.signal.aborted) return;
        setRun({ key, points: groundRecap(parseAnswer(answer, picked), picked, state.me.name), state: "done", packs: used });
      } catch {
        if (!stop.signal.aborted) setRun((r) => ({ key, points: r?.points ?? [], state: "failed" }));
      }
    })();
    return () => {
      stop.abort();
      started.current = "";
    };
  }, [downloaded, key, lines, lang, chat.kind, state.me.name]);

  if (!lines.length) {
    return <p className="px-5 pt-1 pb-8 text-[15px] text-muted-foreground">{t("assistant.empty")}</p>;
  }

  const modelPoints = run?.key === key ? run.points : [];
  const fromModel = modelPoints.length > 0;
  const points = fromModel ? modelPoints : quick.points;
  const writing = run?.key === key && run.state === "running";
  const info = MODELS[engine.choice];
  const size = format.bytes(engine.size || info.bytes);
  let status: string | null = null;
  if (engine.phase === "loading") status = t("assistant.loading");
  else if (writing) status = t("assistant.writing");
  const problem = engine.problem === "load" ? t("assistant.problemLoad") : engine.problem === "run" || run?.state === "failed" ? t("assistant.problemRun") : null;

  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
      <div className="flex flex-col gap-1.5">
        <p className="text-[13px] text-muted-foreground">
          {scope.kind === "unread" ? t("assistant.scopeUnread", { count: scope.count }) : t("assistant.scopeRecent", { count: scope.count })}
        </p>
        <p className="flex items-start gap-2 text-[13.5px] leading-[1.45] text-foreground/85">
          <ShieldCheck size={17} strokeWidth={1.9} className="mt-px shrink-0" aria-hidden />
          <span>{phone ? t("assistant.trustPhone") : t("assistant.trustDevice")}</span>
        </p>
      </div>

      {quick.asks.length > 0 && (
        <section aria-label={t("assistant.waiting")}>
          <h3 className="px-1 pb-1.5 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">{t("assistant.waiting")}</h3>
          <div className="glass divide-y divide-foreground/[0.06] overflow-hidden rounded-[22px]">
            {quick.asks.map((a) => (
              <PointRow key={a.refs[0]} point={a} byId={byId} onJump={onJump} icon />
            ))}
          </div>
        </section>
      )}

      {points.length > 0 && (
        <section aria-label={t("assistant.points")} aria-busy={writing}>
          <div className="flex items-center gap-2 px-1 pb-1.5">
            <h3 className="flex-1 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">{t("assistant.points")}</h3>
            <span className="text-[12px] text-muted-foreground">{fromModel
                ? run?.packs?.length
                  ? t("assistant.byModelPacks", { model: info.name, packs: new Intl.ListFormat(locale, { type: "conjunction" }).format(run.packs.map((p) => packLabel(p, locale))) })
                  : t("assistant.byModel", { model: info.name })
                : t("assistant.quick")}</span>
          </div>
          <div className="glass divide-y divide-foreground/[0.06] overflow-hidden rounded-[22px]">
            <AnimatePresence initial={false} mode="popLayout">
              {points.map((p, i) => (
                <motion.div key={`${fromModel ? "m" : "q"}-${i}-${p.refs[0]}`} layout="position" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
                  <PointRow point={p} byId={byId} onJump={onJump} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      {status && (
        <p role="status" className="flex items-center gap-2 px-1 text-[13.5px] text-muted-foreground">
          <Spinner size={14} />
          {status}
        </p>
      )}
      {problem && !writing && <p className="px-1 text-[13.5px] leading-snug text-muted-foreground">{problem}</p>}

      <EngineCard engine={engine} phone={phone} size={size} />
    </div>
  );
}

function PointRow({ point, byId, onJump, icon = false }: { point: Point; byId: Map<Id, ChatLine>; onJump: (id: Id) => void; icon?: boolean }) {
  const { t, format } = useI18n();
  const sources = point.refs.map((r) => byId.get(r)).filter((l): l is ChatLine => !!l);
  const first = sources[0];
  if (!first) return null;
  const names = [...new Set(sources.map((s) => s.who))].join(", ");
  return (
    <button
      type="button"
      onClick={() => onJump(first.id)}
      aria-label={`${point.text}. ${t("assistant.showInChat")}`}
      className="focus-inset group flex w-full items-start gap-3 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.04] active:bg-foreground/[0.07]"
    >
      {icon ? (
        <MessageCircleQuestion size={17} strokeWidth={1.9} className="mt-0.5 shrink-0 text-foreground/80" aria-hidden />
      ) : (
        <span aria-hidden className="mt-[8px] size-1.5 shrink-0 rounded-full bg-foreground/45" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug [overflow-wrap:anywhere]">{point.text}</span>
        <span className="mt-1 block truncate text-[12.5px] text-muted-foreground">
          {names} · {format.clock(first.at)}
        </span>
      </span>
      <ChevronRight size={17} aria-hidden className="mt-0.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
    </button>
  );
}

// Under the recap (and atop the Parley AI chat): what the on-device model is doing, or the offer to download it.
export function EngineCard({ engine, phone, size, body }: { engine: EngineState; phone: boolean; size: string; body?: string }) {
  const { t, format } = useI18n();
  if (engine.phase === "unknown" || DOWNLOADED.has(engine.phase)) {
    return engine.tight && engine.phase === "present" ? <p className="px-1 text-[13px] text-muted-foreground">{t("assistant.tightMemory")}</p> : null;
  }
  if (engine.phase === "unsupported") return <p className="px-1 text-[13px] leading-snug text-muted-foreground">{t("assistant.unsupported")}</p>;
  const downloading = engine.phase === "downloading";
  const problem = engine.problem === "network" ? t("assistant.problemNetwork") : engine.problem === "space" ? t("assistant.problemSpace", { size }) : null;
  return (
    <div className="glass rounded-[22px] p-4">
      <p className="text-[15px] font-semibold tracking-tight">{t("assistant.getTitle")}</p>
      <p className="mt-1 text-[13.5px] leading-[1.45] text-muted-foreground">{body ?? (phone ? t("assistant.getBody") : t("assistant.getBodyDevice"))}</p>
      {engine.tight && !downloading && <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">{t("assistant.tightMemory")}</p>}
      {problem && <p className="mt-1.5 text-[13px] leading-snug text-(--danger)">{problem}</p>}
      <AnimatePresence initial={false} mode="popLayout">
        {downloading ? (
          <motion.div key="bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring} className="mt-3.5 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.1]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(engine.progress * 100)}
                aria-label={t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) })}
              >
                <div className="metal-sheen h-full rounded-full transition-[width] duration-base" style={{ width: `${Math.max(2, engine.progress * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-[12.5px] text-muted-foreground tabular-nums">{t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) })}</p>
            </div>
            <IconButton label={t("assistant.cancel")} icon={X} size="sm" onClick={cancelDownload} />
          </motion.div>
        ) : (
          <motion.div key="get" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring} className="mt-3.5">
            <Button variant="metal" size="sm" onClick={() => void download()} className={cn("w-full sm:w-auto")}>
              <Download size={16} strokeWidth={2} aria-hidden />
              {t("assistant.download", { size })}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

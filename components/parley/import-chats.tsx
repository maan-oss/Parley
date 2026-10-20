"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, FileUp, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { planFile, saveImport, type ImportPlan, type PlanChat, type SaveResult } from "@/lib/import/plan";
import { listChats, subscribeImports } from "@/lib/import/store";
import { syncVault } from "@/lib/import/vault";
import { useApp } from "./provider";
import { Button, Loading, Tick } from "./ui";
import { PartLabel } from "./meet-editors";
import { useI18n, useT } from "./i18n";

// Bringing chats in from a WhatsApp or Telegram export, kept on this device. One hook holds the whole flow, so the
// first-run setup's footer and the Imported chats page drive the same steps: pick a file, read it, choose what to
// bring in and whose name is theirs, then save with a progress count.

// Files a person can pick: WhatsApp's own .zip (with its chat and media), a bare .txt, or Telegram's result.json.
export const IMPORT_ACCEPT = ".zip,.txt,.json,application/zip,text/plain,application/json";

export type ImportPhase = "idle" | "reading" | "review" | "saving" | "done";
export type ImportProblem = "notExport" | "read";

export function useChatImport() {
  const { state } = useApp();
  const [phase, setPhase] = useState<ImportPhase>("idle");
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [problem, setProblem] = useState<ImportProblem | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<SaveResult | null>(null);
  const running = useRef(false);

  const chosen = plan ? plan.chats.filter((c) => c.include).length : 0;

  // Opens a file and reads its chats. With `save`, the chats are stored straight away, all of them (the one-tap route for a
  // file shared to Parley); otherwise the person reviews them first.
  const pick = async (file: Blob & { name: string }, options: { save?: boolean } = {}) => {
    setPhase("reading");
    setProblem(null);
    let next: ImportPlan;
    try {
      next = await planFile(file, state.me.name);
      if (next.chats.length === 0) throw new Error("not an export");
    } catch (e) {
      // A file that can't be read at all is a read problem; anything else isn't an export this app knows.
      setProblem(e instanceof DOMException ? "read" : "notExport");
      setPhase("idle");
      return;
    }
    setPlan(next);
    if (options.save) await storeChats(next);
    else setPhase("review");
  };

  const edit = (key: number, patch: Partial<Pick<PlanChat, "include" | "me">>) =>
    setPlan((p) => (p ? { ...p, chats: p.chats.map((c) => (c.key === key ? { ...c, ...patch } : c)) } : p));

  // Stores the chosen chats on this device, then starts sending them to the account's other devices (lib/import/vault.ts).
  const storeChats = async (target: ImportPlan) => {
    if (running.current || target.chats.filter((c) => c.include).length === 0) return;
    running.current = true;
    setPhase("saving");
    setProblem(null);
    setProgress({ done: 0, total: 0 });
    try {
      const res = await saveImport(
        target,
        (done, total) => setProgress({ done, total }),
        // A chat that's stored is unticked, so trying again after a failure doesn't store it twice.
        (key) => edit(key, { include: false }),
      );
      setResult(res);
      setPlan(null);
      setPhase("done");
      void syncVault().catch(() => undefined);
    } catch {
      setProblem("read");
      setPhase("review");
    } finally {
      running.current = false;
    }
  };

  const save = () => (plan ? storeChats(plan) : Promise.resolve());

  const reset = () => {
    if (running.current) return;
    setPlan(null);
    setProblem(null);
    setResult(null);
    setPhase("idle");
  };

  return { phase, plan, problem, progress, result, chosen, ready: phase === "review" && chosen > 0, pick, edit, save, reset };
}

export type ChatImport = ReturnType<typeof useChatImport>;

// How many chats are stored on this device, for the Chats list's shelf row. Zero while it loads or when storage
// isn't available.
export function useImportedCount(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let alive = true;
    const read = () =>
      listChats()
        .then((chats) => {
          if (alive) setCount(chats.length);
        })
        .catch(() => {});
    void read();
    const off = subscribeImports(() => {
      void read();
    });
    return () => {
      alive = false;
      off();
    };
  }, []);
  return count;
}

// The file picker and each step's body. `inline` puts the import button under the list (the Imported chats page);
// without it, the setup's footer carries that button instead.
export function ImportPanel({ flow, inline, heading = true }: { flow: ChatImport; inline: boolean; heading?: boolean }) {
  const t = useT();
  const { format: f } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const { phase, plan, problem, progress, result } = flow;
  const pct = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;
  const choose = () => input.current?.click();

  return (
    <div className="flex flex-col">
      {/* The picker is always here, so "Choose another file" can open it from any step. */}
      <input
        ref={input}
        type="file"
        accept={IMPORT_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void flow.pick(file);
        }}
      />

      {heading && <PartLabel>{t("settings.import.row.title")}</PartLabel>}

      {(phase === "idle" || phase === "reading") && (
        <>
          {phase === "reading" ? (
            <Loading label={t("settings.import.reading")} className="py-8" />
          ) : (
            <>
              <section aria-labelledby="import-how" className={cn(heading ? "pt-4" : "pt-1")}>
                <PartLabel id="import-how">{t("settings.import.how.title")}</PartLabel>
                <ul role="list" className="glass mt-3 divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
                  <li className="px-4 py-3 text-[14.5px] leading-relaxed">{t("settings.import.how.whatsapp")}</li>
                  <li className="px-4 py-3 text-[14.5px] leading-relaxed">{t("settings.import.how.telegram")}</li>
                </ul>
              </section>
              <div className="pt-5">
                <Button variant="glass" onClick={choose} className="w-full md:w-auto">
                  <FileUp size={17} strokeWidth={1.9} aria-hidden />
                  {t("settings.import.choose")}
                </Button>
              </div>
            </>
          )}
          {problem && <ProblemLine text={t(problem === "notExport" ? "settings.import.error.notExport" : "settings.import.error.read")} />}
        </>
      )}

      {phase === "review" && plan && (
        <>
          <p className={cn("text-[14.5px] leading-relaxed text-muted-foreground", heading ? "pt-4" : "pt-1")}>{t("settings.import.review.text")}</p>
          <ul role="list" className="mt-4 flex flex-col gap-3">
            {plan.chats.map((c) => (
              <ReviewChat key={c.key} chat={c} onEdit={(patch) => flow.edit(c.key, patch)} />
            ))}
          </ul>
          {problem && <ProblemLine text={t("settings.import.error.read")} />}
          <div className={cn("mt-5 flex flex-col gap-2", inline && "md:flex-row md:justify-end")}>
            {inline && (
              <Button onClick={() => void flow.save()} disabled={!flow.ready} className="w-full md:w-auto">
                {flow.chosen > 0 ? t("settings.import.review.import", { count: flow.chosen }) : t("settings.import.review.none")}
              </Button>
            )}
            <Button variant="ghost" onClick={() => { flow.reset(); choose(); }} className="self-start md:self-auto">
              {t("settings.import.another")}
            </Button>
          </div>
        </>
      )}

      {phase === "saving" && (
        <div className={cn("flex flex-col gap-3", heading ? "pt-4" : "pt-1")}>
          <p role="status" className="text-[15px] font-medium tabular-nums">
            {t("settings.import.saving", { done: f.number(progress.done), total: f.number(progress.total) })}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.08]" aria-hidden>
            <div className="metal h-full rounded-full transition-[width] duration-base" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {phase === "done" && result && (
        <div className={cn("flex flex-col gap-4", heading ? "pt-4" : "pt-1")}>
          <div className="glass flex gap-3.5 rounded-[22px] p-4">
            <span className="metal grid size-9 shrink-0 place-items-center rounded-full">
              <Check size={17} strokeWidth={2.2} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] leading-relaxed">{t("settings.import.done.text")}</p>
              <p className="mt-1.5 text-[13px] text-muted-foreground">
                {[t("settings.import.count", { count: result.messages }), result.media > 0 ? t("settings.import.files", { count: result.media }) : null].filter(Boolean).join(" · ")}
              </p>
              {result.missing > 0 && <p className="mt-1.5 text-[13px] text-muted-foreground">{t("settings.import.missing", { count: result.missing })}</p>}
            </div>
          </div>
          {inline && (
            <Button variant="glass" onClick={flow.reset} className="self-start">
              {t("settings.import.another")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// One chat in the review: whether to bring it in, and which name in it is the person's own.
function ReviewChat({ chat, onEdit }: { chat: PlanChat; onEdit: (patch: Partial<Pick<PlanChat, "include" | "me">>) => void }) {
  const t = useT();
  const id = useId();
  const files = new Set(chat.messages.flatMap((m) => (m.media ? [m.media] : []))).size;
  const counts = [t("settings.import.count", { count: chat.messages.length }), files > 0 ? t("settings.import.files", { count: files }) : null];
  return (
    <li className={cn("glass rounded-[22px] p-4 transition-opacity duration-base", !chat.include && "opacity-60")}>
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={chat.include}
          aria-label={chat.title}
          onClick={() => onEdit({ include: !chat.include })}
          className="hit-area grid shrink-0 place-items-center"
        >
          <span className={cn("grid size-6 place-items-center rounded-full transition-colors duration-base", chat.include ? "metal" : "bg-foreground/[0.08]")}>
            <Tick on={chat.include} size={13} strokeWidth={2.6} />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <p dir="auto" className="truncate text-[15px] font-semibold">
            {chat.title}
          </p>
          <p className="text-[13px] text-muted-foreground tabular-nums">{counts.filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {chat.include && chat.senders.length > 0 && (
        <div className="mt-3.5">
          <label htmlFor={`${id}-me`} className="text-[12px] font-medium text-muted-foreground">
            {t("settings.import.review.me")}
          </label>
          <select
            id={`${id}-me`}
            value={chat.me}
            onChange={(e) => onEdit({ me: e.target.value })}
            dir="auto"
            className="field mt-1 h-11 w-full rounded-[14px] px-3 text-[15px] outline-none"
          >
            <option value="">{t("settings.import.review.notSure")}</option>
            {chat.senders.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}
    </li>
  );
}

function ProblemLine({ text }: { text: string }) {
  return (
    <p role="alert" className="mt-3 flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
      <CircleAlert size={14} className="mt-[2px] shrink-0" aria-hidden />
      {text}
    </p>
  );
}

"use client";

import { useRef, useState } from "react";
import * as motion from "motion/react-m";
import { ChevronRight, CircleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { planFile, saveImport, type ImportPlan, type SaveResult } from "@/lib/import/plan";
import { syncVault } from "@/lib/import/vault";
import { useApp } from "./provider";
import { SheetSteps, StepBar } from "./sheet-steps";
import { StepScene, type SceneName } from "./step-scene";
import { Button, Sheet, popSpring, useReduceMotion } from "./ui";
import { PartLabel } from "./meet-editors";
import { SourceGlyph } from "./source-marks";
import { useI18n, useT } from "./i18n";

// Bringing chats in from a WhatsApp, Telegram, Messenger, Instagram or iMessage export, kept on this device. One tap picks the source, then the file, and the
// app does the rest: every chat in the file is read, the person's own name is found in each, and all of them are stored
// (and sent to the account's other devices). The panel shows each step as it happens.

// Files a person can pick: a .zip from WhatsApp, Telegram, Messenger or Instagram (with its chats and media), a bare .txt or
// .json, or an iMessage database (chat.db or sms.db, also in a .zip with its Attachments folder).
export const IMPORT_ACCEPT = ".zip,.txt,.json,.db,.sqlite,.sqlite3,application/zip,text/plain,application/json,application/x-sqlite3";

import type { ImportSource } from "@/lib/import/store";

export type { ImportSource };
export type ImportPhase = "idle" | "reading" | "saving" | "done" | "failed";
export type ImportProblem = "notExport" | "read";

export function useChatImport() {
  const { state } = useApp();
  const [phase, setPhase] = useState<ImportPhase>("idle");
  const [source, setSource] = useState<ImportSource | null>(null);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [problem, setProblem] = useState<ImportProblem | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState<SaveResult | null>(null);
  const running = useRef(false);
  // The chats already stored from this file, so trying again after a failure never stores one twice.
  const stored = useRef(new Set<number>());

  // Reads the file and brings all of its chats in, with no question asked. Shared files (handed to Parley) come in this way too.
  const pick = async (file: Blob & { name: string }, from: ImportSource | null = null) => {
    if (running.current) return;
    setSource(from);
    setPhase("reading");
    setProblem(null);
    setResult(null);
    // Another file: what was stored from the last one says nothing of this one.
    stored.current = new Set();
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
    await storeChats(next);
  };

  const storeChats = async (target: ImportPlan) => {
    if (running.current) return;
    const todo: ImportPlan = { ...target, chats: target.chats.map((c) => ({ ...c, include: c.include && !stored.current.has(c.key) })) };
    if (todo.chats.every((c) => !c.include)) {
      setPhase("done");
      return;
    }
    running.current = true;
    setPhase("saving");
    setProblem(null);
    setProgress({ done: 0, total: 0 });
    try {
      const res = await saveImport(
        todo,
        (done, total) => setProgress({ done, total }),
        (key) => stored.current.add(key),
      );
      setResult(res);
      setPhase("done");
      void syncVault().catch(() => undefined);
    } catch {
      setProblem("read");
      setPhase("failed");
    } finally {
      running.current = false;
    }
  };

  // Tries the stored-and-failed file again, from the chats not yet stored.
  const retry = () => (plan ? storeChats(plan) : Promise.resolve());

  const reset = () => {
    if (running.current) return;
    setPlan(null);
    setProblem(null);
    setResult(null);
    setSource(null);
    stored.current = new Set();
    setPhase("idle");
  };

  return { phase, source, problem, progress, result, pick, retry, reset };
}

export type ChatImport = ReturnType<typeof useChatImport>;

// The apps a chat can be brought in from (a guest chat kept on making an account is the other source, guest-keep.ts).
type Pickable = Exclude<ImportSource, "parley">;

// Each source by its name; its logo (source-marks.tsx) sits on the app's own metal.
export const SOURCES: Record<ImportSource, { name: string }> = {
  whatsapp: { name: "WhatsApp" },
  telegram: { name: "Telegram" },
  messenger: { name: "Messenger" },
  instagram: { name: "Instagram" },
  imessage: { name: "iMessage" },
  parley: { name: "Parley" },
};

// A source's mark: its logo in its tile. It enters with a small turn and settles, and grows a touch when the tile is pressed.
export function SourceMark({ source, size = "md", pulse = false }: { source: ImportSource; size?: "md" | "lg" | "sm"; pulse?: boolean }) {
  const reduce = useReduceMotion();
  return (
    <span className="relative grid shrink-0 place-items-center">
      {pulse && (
        <motion.span
          aria-hidden
          className={"metal absolute inset-0 rounded-[20px]"}
          animate={reduce ? undefined : { transform: ["scale(1)", "scale(1.22)"], opacity: [0.45, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <motion.span
        initial={reduce ? false : { transform: "scale(0.5) rotate(-10deg)" }}
        animate={{ transform: "scale(1) rotate(0deg)" }}
        transition={reduce ? { duration: 0 } : popSpring}
        className={cn("relative grid place-items-center metal", size === "lg" ? "size-20 rounded-[20px]" : size === "sm" ? "size-10 rounded-[13px]" : "size-14 rounded-[20px]")}
      >
        <SourceGlyph source={source} className={size === "lg" ? "size-[46%]" : "size-[50%]"} />
      </motion.span>
    </span>
  );
}

const APPS: Pickable[] = ["whatsapp", "telegram", "messenger", "instagram", "imessage"];

// The apps a chat can come from, a row each, and the drawer they open (ImportSheet): how to get the file and the picker, then the
// chats going in, then what came. A file shared or dropped here opens it at the second step. The picker is always here, so it can be
// opened from any of them. `heading` puts the section's label above (on the Imported chats page).
export function ImportPanel({ flow, heading = true }: { flow: ChatImport; heading?: boolean }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Pickable | null>(null);
  const [open, setOpen] = useState(false);
  // A file that came in by itself opens the drawer, and one picked here is already in it.
  const [was, setWas] = useState(flow.phase);
  if (flow.phase !== was) {
    setWas(flow.phase);
    if (flow.phase === "reading") setOpen(true);
  }
  return (
    <div className="flex flex-col">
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
          if (file) void flow.pick(file, picked);
        }}
      />
      {heading && <PartLabel>{t("settings.import.row.title")}</PartLabel>}
      <ul role="list" className="glass inset-rows overflow-hidden rounded-[22px]">
        {APPS.map((which) => (
          <li key={which}>
            <button
              type="button"
              onClick={() => {
                flow.reset();
                setPicked(which);
                setOpen(true);
              }}
              className="focus-inset flex h-16 w-full items-center gap-4 ps-4 pe-3.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]"
            >
              <span data-row-avatar className="contents">
                <SourceMark source={which} size="sm" />
              </span>
              <span className="min-w-0 flex-1 text-[16px] font-medium">{SOURCES[which].name}</span>
              <ChevronRight size={18} className="shrink-0 text-muted-foreground/60 rtl:-scale-x-100" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <ImportSheet flow={flow} which={picked} open={open} onClose={() => setOpen(false)} choose={() => input.current?.click()} />
    </div>
  );
}

function ImportSheet({ flow, which, open, onClose, choose }: { flow: ChatImport; which: Pickable | null; open: boolean; onClose: () => void; choose: () => void }) {
  const t = useT();
  const { format: f } = useI18n();
  const { phase, source, problem, progress, result } = flow;
  const from = source ?? which;
  const step = phase === "reading" || phase === "saving" ? "work" : phase;
  const title = step === "done" ? t("settings.import.done.title") : from ? SOURCES[from].name : t("settings.import.row.title");
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <SheetSteps step={step}>
        <div className="flex flex-col items-center px-5 pb-6 text-center" data-import-step={step}>
          {step === "idle" && (
            <>
              {which ? <SourceMark source={which} size="lg" /> : <Art name="import" />}
              {which && <p className="mt-4 max-w-[340px] text-[15px] leading-normal text-muted-foreground">{t(`settings.import.how.${which}`)}</p>}
              {problem && <ProblemLine text={t(problem === "notExport" ? "settings.import.error.notExport" : "settings.import.error.read")} />}
              <Button className="mt-5 w-full" onClick={choose}>
                {t("settings.import.choose")}
              </Button>
            </>
          )}
          {step === "work" && (
            <>
              <Art name="import" loop />
              <div className="mt-3.5">
                <StepBar fraction={phase === "saving" && progress.total > 0 ? Math.max(0.12, progress.done / progress.total) : 0.12} />
              </div>
              <p role="status" className="mt-2.5 pb-2 text-[14px] text-muted-foreground tabular-nums">
                {phase === "reading" ? t("settings.import.reading") : t("settings.import.saving", { done: f.number(progress.done), total: f.number(progress.total) })}
              </p>
            </>
          )}
          {step === "done" && (
            <>
              <Art name="enjoy" />
              {result && (
                <p className="mt-3 text-[14px] text-muted-foreground tabular-nums">
                  {[t("settings.import.count", { count: result.messages }), result.media > 0 ? t("settings.import.files", { count: result.media }) : null].filter(Boolean).join(" · ")}
                </p>
              )}
              {result && result.missing > 0 && <p className="mt-1 text-[13px] text-muted-foreground">{t("settings.import.missing", { count: result.missing })}</p>}
              <Button className="mt-4 w-full" onClick={onClose}>
                {t("common.done")}
              </Button>
            </>
          )}
          {step === "failed" && (
            <>
              {from && <SourceMark source={from} size="lg" />}
              <ProblemLine text={t("settings.import.error.read")} />
              <Button className="mt-5 w-full" onClick={() => void flow.retry()}>
                {t("common.tryAgain")}
              </Button>
              <Button variant="glass" className="mt-2 w-full" onClick={choose}>
                {t("settings.import.another")}
              </Button>
            </>
          )}
        </div>
      </SheetSteps>
    </Sheet>
  );
}

function Art({ name, loop }: { name: SceneName; loop?: boolean }) {
  return (
    <span className="size-[176px]">
      <StepScene name={name} loop={loop} />
    </span>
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

// How to get each app's export: each app's steps beside its mark (beside the list, on a computer).
export function HowToExport() {
  const t = useT();
  return (
    <ul role="list" className="glass inset-rows overflow-hidden rounded-[22px]">
      {APPS.map((which) => (
        <li key={which} className="flex gap-3.5 px-4 py-3.5">
          <span data-row-avatar className="contents">
            <SourceMark source={which} size="sm" />
          </span>
          <span className="min-w-0">
            <span className="block text-[14.5px] font-semibold">{SOURCES[which].name}</span>
            <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted-foreground">{t(`settings.import.how.${which}`)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

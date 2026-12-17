"use client";

import { useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import { CircleAlert, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { planFile, saveImport, type ImportPlan, type SaveResult } from "@/lib/import/plan";
import { syncVault } from "@/lib/import/vault";
import { useApp, useCalmMotion } from "./provider";
import { Unfold, Button, Spinner, spring, popSpring, fade, fadeFast, useReduceMotion } from "./ui";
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

// Each source's tile: the app's own colour behind its logo (source-marks.tsx).
export const SOURCES: Record<ImportSource, { name: string; tile: string }> = {
  whatsapp: { name: "WhatsApp", tile: "bg-[linear-gradient(160deg,#2fd46f,#12824a)]" },
  telegram: { name: "Telegram", tile: "bg-[linear-gradient(160deg,#4fc3f2,#1b74b6)]" },
  messenger: { name: "Messenger", tile: "bg-[linear-gradient(160deg,#4fa8ff,#7a3cff)]" },
  instagram: { name: "Instagram", tile: "bg-[linear-gradient(150deg,#feda75,#fa7e1e_28%,#d62976_52%,#962fbf_76%,#4f5bd5)]" },
  imessage: { name: "iMessage", tile: "bg-[linear-gradient(160deg,#4a4e57,#0c0d10)]" },
  parley: { name: "Parley", tile: "bg-[linear-gradient(160deg,#3a3835,#141311)]" },
};

// A source's mark: its logo in its tile. It enters with a small turn and settles, and grows a touch when the tile is pressed.
export function SourceMark({ source, size = "md", pulse = false }: { source: ImportSource; size?: "md" | "lg" | "sm"; pulse?: boolean }) {
  const reduce = useReduceMotion();
  const s = SOURCES[source];
  return (
    <span className="relative grid shrink-0 place-items-center">
      {pulse && (
        <motion.span
          aria-hidden
          className={cn("absolute inset-0 rounded-[20px]", s.tile)}
          animate={reduce ? undefined : { transform: ["scale(1)", "scale(1.22)"], opacity: [0.45, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <motion.span
        initial={reduce ? false : { transform: "scale(0.5) rotate(-10deg)" }}
        animate={{ transform: "scale(1) rotate(0deg)" }}
        transition={reduce ? { duration: 0 } : popSpring}
        className={cn("relative grid place-items-center text-white shadow-[0_14px_26px_-14px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.35)]", s.tile, size === "lg" ? "size-20 rounded-[20px]" : size === "sm" ? "size-9 rounded-[11px]" : "size-14 rounded-[20px]")}
      >
        <SourceGlyph source={source} className={size === "lg" ? "size-[46%]" : "size-[50%]"} />
      </motion.span>
    </span>
  );
}

// The file picker and each step's body. The picker is always here, so a source's tile can open it from the idle step, and
// "Choose another file" from the others. `heading` puts the section's label above (on the Imported chats page), and `explain` keeps the line about what an import does (the first-run setup leaves it out).
export function ImportPanel({ flow, heading = true }: { flow: ChatImport; heading?: boolean }) {
  const t = useT();
  const { format: f } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const calm = useCalmMotion();
  const reduce = useReduceMotion() || calm;
  const [picked, setPicked] = useState<ImportSource | null>(null);
  const { phase, source, problem, progress, result } = flow;
  const from = source ?? picked;
  const pct = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;
  const open = (which: ImportSource | null) => {
    setPicked(which);
    input.current?.click();
  };
  const tiles: Pickable[] = ["whatsapp", "telegram", "messenger", "instagram", "imessage"];
  // An odd last tile spans both columns, and reads across as a row instead of stacking into empty space.
  const spans = (i: number) => i === tiles.length - 1 && tiles.length % 2 === 1;

  return (
    <div className="@container/imp flex flex-col">
      {/* The picker is always here, so a tile or "Choose another file" can open it from any step. */}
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

      <MotionConfig reducedMotion={calm ? "always" : "user"}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={phase === "reading" || phase === "saving" ? "work" : phase}
            initial={{ opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: "translateY(-4px)", transition: fadeFast }}
            transition={fade}
            className="flex flex-col pt-1"
          >
            {phase === "idle" && (
              <>
                {/* Two across where there's room for them; in a narrow column (the list beside a chat on a computer) one
                    under another, each a row with its mark beside its name, so no line breaks into three. */}
                <ul role="list" className="grid grid-cols-1 gap-2.5 @[24rem]/imp:grid-cols-2 @[24rem]/imp:gap-3">
                  {tiles.map((which, i) => (
                    <li key={which} className={cn(spans(i) && "@[24rem]/imp:col-span-2")}>
                      <motion.button
                        type="button"
                        onClick={() => open(which)}
                        initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={reduce ? { duration: 0 } : { ...spring, delay: 0.08 + i * 0.07 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        aria-label={`${SOURCES[which].name}. ${t(`settings.import.source.${which}`)}`}
                        className={cn("glass flex h-full w-full items-center gap-4 rounded-[22px] p-4 text-start transition-colors hover:bg-foreground/[0.065]", !spans(i) && "@[24rem]/imp:flex-col @[24rem]/imp:items-start @[24rem]/imp:gap-3")}
                      >
                        <SourceMark source={which} />
                        <span className="min-w-0">
                          <span className="block text-[15.5px] font-semibold">{SOURCES[which].name}</span>
                          <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{t(`settings.import.source.${which}`)}</span>
                        </span>
                      </motion.button>
                    </li>
                  ))}
                </ul>
                <HowToExport />
                {problem && <ProblemLine text={t(problem === "notExport" ? "settings.import.error.notExport" : "settings.import.error.read")} />}
              </>
            )}

            {(phase === "reading" || phase === "saving") && (
              <div className="glass flex flex-col gap-4 rounded-[22px] p-5">
                <div className="flex items-center gap-4">
                  {from ? <SourceMark source={from} pulse /> : <span className="grid size-14 place-items-center text-muted-foreground"><Spinner size={24} /></span>}
                  <div className="min-w-0 flex-1">
                    {phase === "reading" ? (
                      <p role="status" className="text-[15px] font-semibold">{t("settings.import.reading")}</p>
                    ) : (
                      <p role="status" className="text-[15px] font-semibold tabular-nums">
                        {t("settings.import.saving", { done: f.number(progress.done), total: f.number(progress.total) })}
                      </p>
                    )}
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{from ? SOURCES[from].name : null}</p>
                  </div>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.08]" aria-hidden>
                  <motion.div
                    className="metal h-full rounded-full"
                    initial={false}
                    animate={{ width: phase === "reading" ? "35%" : `${pct}%` }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 26, mass: 0.6 }}
                  />
                </div>
              </div>
            )}

            {phase === "done" && result && (
              <div className="glass flex gap-4 rounded-[22px] p-5">
                <motion.span initial={reduce ? false : { transform: "scale(0.3)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} transition={popSpring} className="metal grid size-12 shrink-0 place-items-center rounded-full">
                  <Check size={21} strokeWidth={2.4} aria-hidden />
                </motion.span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold">{t("settings.import.done.title")}</p>
                  <p className="mt-2 text-[13px] text-muted-foreground tabular-nums">
                    {[t("settings.import.count", { count: result.messages }), result.media > 0 ? t("settings.import.files", { count: result.media }) : null].filter(Boolean).join(" · ")}
                  </p>
                  {result.missing > 0 && <p className="mt-1.5 text-[13px] text-muted-foreground">{t("settings.import.missing", { count: result.missing })}</p>}
                </div>
              </div>
            )}

            {phase === "failed" && (
              <div className="flex flex-col gap-3">
                <ProblemLine text={t("settings.import.error.read")} />
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="glass" onClick={() => open(from)}>
                    {t("settings.import.another")}
                  </Button>
                  <Button onClick={() => void flow.retry()}>{t("common.tryAgain")}</Button>
                </div>
              </div>
            )}

            {(phase === "done" || phase === "failed") && (
              <div className="mt-4 flex">
                <Button variant="ghost" size="sm" onClick={() => { flow.reset(); }} className="-ms-3">
                  {phase === "done" ? t("settings.import.another") : t("common.cancel")}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </MotionConfig>
    </div>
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

// How to get each app's export, under a line that opens it in place: each app's steps beside its mark.
export function HowToExport({ open: always = false }: { open?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(always);
  const reduce = useReduceMotion();
  const steps: Pickable[] = ["whatsapp", "telegram", "messenger", "instagram", "imessage"];
  const list = (
    <ul role="list" className="glass inset-rows overflow-hidden rounded-[22px]">
      {steps.map((which) => (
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
  if (always) return list;
  return (
    <div className="mt-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="-mx-1 flex items-center gap-1 rounded-full px-1 py-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground">
        {t("settings.import.how.title")}
        <motion.span initial={false} animate={{ rotate: open ? 180 : 0 }} transition={reduce ? { duration: 0 } : spring} className="inline-flex">
          <ChevronDown size={15} strokeWidth={2} aria-hidden />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <Unfold key="how" className="overflow-hidden">
            <div className="pt-3">{list}</div>
          </Unfold>
        )}
      </AnimatePresence>
    </div>
  );
}

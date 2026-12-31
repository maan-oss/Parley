"use client";

// Settings → Chats → Parley AI (/settings/parley-ai), also opened from the Parley AI chat's header: the on-device model that
// writes every answer (lib/assistant/engine.ts), downloading and deleting it, whether the chat shows in the chat list, its
// add-on packs, and clearing the conversation.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Eraser, Languages, MessageCircle, Puzzle, Sparkles, Trash2, X } from "lucide-react";
import { MODELS, cancelDownload, cancelPack, download, downloadPack, remove, removePack } from "@/lib/assistant/engine";
import { packLabel, type Pack } from "@/lib/assistant/packs";
import { packsFor } from "@/lib/assistant/pack-catalogue";
import { conversation, inList } from "@/lib/assistant/conversation";
import { Button, ConfirmSheet, Group, IconButton, Row, Spinner, Switch } from "./ui";
import { cn } from "@/lib/cn";
import { spring } from "./motion";
import { AssistantFace } from "./assistant-face";
import { ModelKey } from "./ai-parts";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useEngine } from "./catch-up";

// The row in Settings → Chats that opens the page.
export function AssistantRow() {
  const { t, format } = useI18n();
  const engine = useEngine();
  const kept = engine.phase === "present" || engine.phase === "loading" || engine.phase === "ready" || engine.phase === "writing";
  const subtitle =
    engine.phase === "unsupported"
      ? t("assistant.modelUnsupported")
      : engine.phase === "downloading"
        ? t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) })
        : kept
          ? t("assistant.modelKept", { size: format.bytes(engine.size || MODELS[engine.choice].bytes) })
          : t("assistant.modelAbsent");
  return (
    <Group>
      <Row icon={Sparkles} title={t("assistant.settingsTitle")} subtitle={subtitle} href="/settings/parley-ai" />
    </Group>
  );
}

export function AssistantSettings() {
  const { toast } = useApp();
  const { t, format, locale } = useI18n();
  const shownInList = useSyncExternalStore(inList.subscribe, inList.snapshot, inList.server);
  const [dropPack, setDropPack] = useState<Pack | null>(null);
  const engine = useEngine();
  const [confirm, setConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);
  const said = useSyncExternalStore(conversation.subscribe, conversation.snapshot, conversation.server).length > 0;
  const info = MODELS[engine.choice];
  const size = format.bytes(engine.size || info.bytes);
  const kept = engine.phase === "present" || engine.phase === "loading" || engine.phase === "ready" || engine.phase === "writing";
  const downloading = engine.phase === "downloading";
  const packs = engine.phase === "unsupported" ? [] : packsFor(engine.choice);
  const packProblem =
    engine.packProblem === "mismatch" ? t("assistant.packProblemMismatch") : engine.packProblem === "network" ? t("assistant.problemNetwork") : engine.packProblem === "space" ? t("assistant.problemSpace", { size }) : null;
  const problem = engine.problem === "network" ? t("assistant.problemNetwork") : engine.problem === "space" ? t("assistant.problemSpace", { size }) : null;
  // The bird works while its model comes in, and is pleased for a moment once it's here.
  const [pleased, setPleased] = useState(false);
  const was = useRef(engine.phase);
  useEffect(() => {
    const from = was.current;
    was.current = engine.phase;
    if (from !== "downloading" || engine.phase !== "present") return;
    setPleased(true);
    const id = window.setTimeout(() => setPleased(false), 2400);
    return () => window.clearTimeout(id);
  }, [engine.phase]);
  const mood = downloading ? "thinking" : pleased ? "happy" : "idle";
  const line =
    engine.phase === "unsupported"
      ? t("assistant.modelUnsupported")
      : downloading
        ? t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) })
        : problem
          ? problem
          : kept
            ? `${t("assistant.ready")} · ${size}`
            : t("assistant.download", { size });
  const canGet = engine.phase === "absent";

  return (
    <>
      {/* The model, as one card: the bird, its name, a word on where the model is, and the key. */}
      <div className="mx-4 mb-6 md:mx-5">
        <div
          role={canGet ? "button" : undefined}
          tabIndex={canGet ? 0 : undefined}
          onClick={canGet ? () => void download() : undefined}
          onKeyDown={canGet ? (e) => (e.key === "Enter" || e.key === " ") && void download() : undefined}
          className={cn("glass flex items-center gap-3 rounded-[24px] p-3.5 ps-3 transition-transform duration-150", canGet && "cursor-pointer active:scale-[0.985]")}
        >
          <AssistantFace size={64} mood={mood} plate={false} />
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-semibold tracking-[-0.01em]">{t("assistant.name")}</p>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={cn("text-[13px] leading-snug tabular-nums", problem && !downloading ? "text-(--danger)" : "text-muted-foreground")}
              >
                {line}
              </motion.p>
            </AnimatePresence>
          </div>
          <AnimatePresence initial={false}>
            {downloading && (
              <motion.span key="x" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={spring}>
                <IconButton label={t("assistant.cancel")} icon={X} size="sm" onClick={cancelDownload} />
              </motion.span>
            )}
          </AnimatePresence>
          {engine.phase === "unknown" ? (
            <Spinner size={16} />
          ) : engine.phase !== "unsupported" ? (
            <ModelKey state={downloading ? "downloading" : kept ? "done" : "get"} progress={engine.progress} size={44} />
          ) : null}
        </div>
      </div>
      <Group className="mx-4 md:mx-5">
        <Row icon={MessageCircle} title={t("assistant.inListRow")} chevron={false} trailing={<Switch checked={shownInList} onChange={(v) => inList.set(v)} label={t("assistant.inListRow")} />} />
      </Group>
      {(said || kept) && (
        <Group>
          {said && <Row icon={Eraser} title={t("assistant.chatClear")} danger chevron={false} onClick={() => setClearing(true)} />}
          {kept && <Row icon={Trash2} title={t("assistant.delete")} danger chevron={false} onClick={() => setConfirm(true)} />}
        </Group>
      )}
      {packs.length > 0 && (
        <Group title={t("assistant.packsTitle")} note={packProblem ?? undefined}>
          {packs.map((p) => {
            const have = engine.packs.includes(p.id);
            const job = engine.packJob?.id === p.id ? engine.packJob : null;
            return (
              <Row
                key={p.id}
                icon={p.kind === "language" ? Languages : Puzzle}
                title={packLabel(p, locale)}
                subtitle={
                  job
                    ? t("assistant.downloading", { done: format.bytes(job.progress * p.bytes), size: format.bytes(p.bytes) })
                    : have
                      ? t("assistant.packKept", { size: format.bytes(p.bytes) })
                      : format.bytes(p.bytes)
                }
                chevron={false}
                trailing={
                  job ? (
                    <IconButton label={t("assistant.cancel")} icon={X} size="sm" onClick={cancelPack} />
                  ) : have ? (
                    <IconButton label={t("assistant.packDelete")} icon={Trash2} size="sm" onClick={() => setDropPack(p)} />
                  ) : (
                    <Button variant="glass" size="sm" disabled={!!engine.packJob} onClick={() => void downloadPack(p.id)}>
                      {t("assistant.packDownload", { size: format.bytes(p.bytes) })}
                    </Button>
                  )
                }
              />
            );
          })}
        </Group>
      )}
      <ConfirmSheet
        state={
          confirm
            ? {
                title: t("assistant.deleteTitle"),
                body: t("assistant.deleteBody"),
                label: t("assistant.delete"),
                danger: true,
                run: () =>
                  void remove().then(() => {
                    toast(t("assistant.deleted"));
                  }),
              }
            : null
        }
        onClose={() => setConfirm(false)}
      />
      <ConfirmSheet
        state={
          clearing
            ? {
                title: t("assistant.chatClearTitle"),
                body: t("assistant.chatClearBody"),
                label: t("assistant.chatClear"),
                danger: true,
                run: () => {
                  conversation.clear();
                  toast(t("assistant.chatCleared"));
                },
              }
            : null
        }
        onClose={() => setClearing(false)}
      />
      <ConfirmSheet
        state={
          dropPack
            ? {
                title: t("assistant.packDelete"),
                body: packLabel(dropPack, locale),
                label: t("assistant.packDelete"),
                danger: true,
                run: () => void removePack(dropPack.id).then(() => toast(t("assistant.packDeleted"))),
              }
            : null
        }
        onClose={() => setDropPack(null)}
      />
    </>
  );
}

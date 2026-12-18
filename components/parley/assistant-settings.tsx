"use client";

// Settings → Chats → Parley AI (/settings/parley-ai), also opened from the Parley AI chat's header: the on-device model that
// writes every answer (lib/assistant/engine.ts), downloading and deleting it, whether the chat shows in the chat list, its
// add-on packs, and clearing the conversation.

import { useState, useSyncExternalStore } from "react";
import { Cpu, Eraser, Languages, MessageCircle, Puzzle, Sparkles, Trash2, X } from "lucide-react";
import { MODELS, cancelDownload, cancelPack, download, downloadPack, remove, removePack } from "@/lib/assistant/engine";
import { packLabel, type Pack } from "@/lib/assistant/packs";
import { packsFor } from "@/lib/assistant/pack-catalogue";
import { conversation, inList } from "@/lib/assistant/conversation";
import { inPhoneApp } from "@/lib/native/plugin";
import { Button, ConfirmSheet, Group, IconButton, Row, Spinner, Switch, useIsDesktop } from "./ui";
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
  const desktop = useIsDesktop();
  const phone = inPhoneApp() || !desktop;
  const [confirm, setConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);
  const said = useSyncExternalStore(conversation.subscribe, conversation.snapshot, conversation.server).length > 0;
  const info = MODELS[engine.choice];
  const size = format.bytes(engine.size || info.bytes);
  const kept = engine.phase === "present" || engine.phase === "loading" || engine.phase === "ready" || engine.phase === "writing";
  const downloading = engine.phase === "downloading";
  const subtitle =
    engine.phase === "unsupported"
      ? t("assistant.modelUnsupported")
      : downloading
        ? t("assistant.downloading", { done: format.bytes(engine.progress * engine.total), size: format.bytes(engine.total) })
        : kept
          ? t("assistant.modelKept", { size })
          : t("assistant.modelAbsent");
  const packs = engine.phase === "unsupported" ? [] : packsFor(engine.choice);
  const packProblem =
    engine.packProblem === "mismatch" ? t("assistant.packProblemMismatch") : engine.packProblem === "network" ? t("assistant.problemNetwork") : engine.packProblem === "space" ? t("assistant.problemSpace", { size }) : null;
  const problem = engine.problem === "network" ? t("assistant.problemNetwork") : engine.problem === "space" ? t("assistant.problemSpace", { size }) : null;

  return (
    <>
      <Group note={`${phone ? t("assistant.settingsNote") : t("assistant.settingsNoteDevice")}${engine.tight && engine.phase === "absent" ? ` ${t("assistant.tightMemory")}` : ""}`}>
        <Row
          icon={Cpu}
          title={t("assistant.modelRow")}
          subtitle={problem ?? subtitle}
          chevron={false}
          trailing={
            engine.phase === "unknown" ? (
              <Spinner size={16} />
            ) : downloading ? (
              <IconButton label={t("assistant.cancel")} icon={X} size="sm" onClick={cancelDownload} />
            ) : engine.phase === "absent" ? (
              <Button variant="metal" size="sm" onClick={() => void download()}>
                {t("assistant.download", { size })}
              </Button>
            ) : undefined
          }
        />
        {kept && <Row icon={Trash2} title={t("assistant.delete")} danger chevron={false} onClick={() => setConfirm(true)} />}
      </Group>
      <Group>
        <Row
          icon={MessageCircle}
          title={t("assistant.inListRow")}
          subtitle={t("assistant.inListSub")}
          chevron={false}
          trailing={<Switch checked={shownInList} onChange={(v) => inList.set(v)} label={t("assistant.inListRow")} />}
        />
        {said && <Row icon={Eraser} title={t("assistant.chatClear")} danger chevron={false} onClick={() => setClearing(true)} />}
      </Group>
      {packs.length > 0 && (
        <Group title={t("assistant.packsTitle")} note={packProblem ?? t("assistant.packsNote")}>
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
                      : p.about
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

"use client";

// Settings → Chats → Parley AI: the on-device model that writes recaps (lib/assistant/engine.ts). Downloading it, choosing the
// light or the sharper one, and deleting it.

import { useState } from "react";
import { Cpu, Trash2, X } from "lucide-react";
import { MODELS, cancelDownload, choose, download, remove, type ModelId } from "@/lib/assistant/engine";
import { inPhoneApp } from "@/lib/native/plugin";
import { Button, ConfirmSheet, Group, IconButton, Row, Segmented, Spinner, useIsDesktop } from "./ui";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useEngine } from "./catch-up";

export function AssistantSettings() {
  const { toast } = useApp();
  const { t, format } = useI18n();
  const engine = useEngine();
  const desktop = useIsDesktop();
  const phone = inPhoneApp() || !desktop;
  const [confirm, setConfirm] = useState(false);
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
  const options: { value: ModelId; label: string }[] = [
    { value: "light", label: t("assistant.modelLight") },
    { value: "sharp", label: t("assistant.modelSharp") },
  ];
  const choiceNote = engine.choice === "light" ? t("assistant.modelLightSub", { size: format.bytes(MODELS.light.bytes) }) : t("assistant.modelSharpSub", { size: format.bytes(MODELS.sharp.bytes) });
  const problem = engine.problem === "network" ? t("assistant.problemNetwork") : engine.problem === "space" ? t("assistant.problemSpace", { size }) : null;

  return (
    <>
      <Group title={t("assistant.settingsTitle")} note={phone ? t("assistant.settingsNote") : t("assistant.settingsNoteDevice")}>
        <Row
          icon={Cpu}
          title={t("assistant.modelRow")}
          subtitle={problem ?? subtitle}
          value={kept ? info.name : undefined}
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
      {engine.phase !== "unsupported" && (
        <Group title={t("assistant.modelChoice")} note={engine.tight ? `${choiceNote}. ${t("assistant.tightMemory")}` : choiceNote} plain>
          <Segmented id="ai-model" label={t("assistant.modelChoice")} options={options} value={engine.choice} onChange={(v) => void choose(v)} />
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
    </>
  );
}

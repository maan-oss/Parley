"use client";

import { useState, type FormEvent } from "react";
import { Download, Upload } from "lucide-react";
import { useApp } from "./provider";
import { Button, Sheet } from "./ui";
import { useI18n } from "./i18n";
import { BackupError, MIN_PASSPHRASE, passphraseProblem } from "@/lib/e2e/backup";
import { makeBackup, restoreBackup } from "@/lib/e2e/backup-flow";
import type { Failure } from "@/lib/i18n/errors";

// The encrypted backup: a file of the messages this browser has read, sealed with a passphrase the person chooses, and the
// way back from one. The file is made and opened here. Parley never receives the file or the passphrase (lib/e2e/backup.ts).
export function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, toast } = useApp();
  const { t, errorText } = useI18n();
  const [pass, setPass] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState<"save" | "restore" | null>(null);
  const [restorePass, setRestorePass] = useState("");
  const [file, setFile] = useState<File | null>(null);
  // The refusal itself, not its words, so it follows a change of language.
  const [refusal, setRefusal] = useState<Pick<Failure, "code" | "vars"> | null>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setRefusal(null);
    const short = passphraseProblem(pass);
    if (short) return setRefusal({ code: short, vars: { min: MIN_PASSPHRASE } });
    if (pass !== again) return setRefusal({ code: "backup.mismatch" });
    setBusy("save");
    try {
      const made = await makeBackup(state.me.id, pass);
      if (made.count === 0) return setRefusal({ code: "backup.nothing" });
      download(made.file);
      setPass("");
      setAgain("");
      toast(t("settings.backup.saved", { count: made.count }));
    } catch (err) {
      setRefusal({ code: err instanceof BackupError ? err.code : "backup.failed" });
    } finally {
      setBusy(null);
    }
  };

  const restore = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setRefusal(null);
    setBusy("restore");
    try {
      const count = await restoreBackup(await file.text(), restorePass, state.me.id);
      toast(t("settings.backup.restored", { count }));
      // The page reloads so the messages the server still holds show their text from the restored copy.
      window.setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      setRefusal({ code: err instanceof BackupError ? err.code : "backup.failed" });
      setBusy(null);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("settings.chatBackup.fileRow")}>
      <div className="flex flex-col gap-7 px-5 pb-6">
        <p className="text-[14px] leading-relaxed text-muted-foreground">{t("settings.backup.sub")}</p>
        <form onSubmit={save} className="flex flex-col gap-3">
          <h3 className="text-[15px] font-semibold">{t("settings.backup.saveTitle")}</h3>
          <p className="text-[13.5px] leading-relaxed text-muted-foreground">{t("settings.backup.saveBody")}</p>
          <input
            type="password"
            autoComplete="new-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder={t("settings.backup.passphrase")}
            aria-label={t("settings.backup.passphrase")}
            className="field h-12 rounded-2xl px-4 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <input
            type="password"
            autoComplete="new-password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            placeholder={t("settings.backup.again")}
            aria-label={t("settings.backup.again")}
            className="field h-12 rounded-2xl px-4 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" disabled={!pass || !again || busy !== null}>
            <Download size={16} /> {busy === "save" ? t("settings.backup.saving") : t("settings.backup.save")}
          </Button>
        </form>
        <form onSubmit={restore} className="flex flex-col gap-3">
          <h3 className="text-[15px] font-semibold">{t("settings.backup.restoreTitle")}</h3>
          <p className="text-[13.5px] leading-relaxed text-muted-foreground">{t("settings.backup.restoreBody")}</p>
          <label className="glass flex h-12 cursor-pointer items-center gap-2.5 rounded-2xl px-4 text-[15px]">
            <Upload size={16} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">{file ? file.name : t("settings.backup.file")}</span>
            <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          <input
            type="password"
            autoComplete="off"
            value={restorePass}
            onChange={(e) => setRestorePass(e.target.value)}
            placeholder={t("settings.backup.passphrase")}
            aria-label={t("settings.backup.passphrase")}
            className="field h-12 rounded-2xl px-4 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" variant="glass" disabled={!file || !restorePass || busy !== null}>
            {busy === "restore" ? t("settings.backup.restoring") : t("settings.backup.restore")}
          </Button>
        </form>
        {refusal && (
          <p role="alert" className="text-[13.5px] leading-relaxed text-(--danger)">
            {errorText({ error: "", code: refusal.code, vars: refusal.vars })}
          </p>
        )}
      </div>
    </Sheet>
  );
}

// Hands the file to the browser as a download. Nothing is sent anywhere: the file is made on this device.
function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `parley-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

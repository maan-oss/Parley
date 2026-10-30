"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createChannelAction } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { CHANNEL_DESCRIPTION_MAX, CHANNEL_NAME_MAX, type ChannelVisibility } from "@/lib/channel";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, CharCount, Sheet } from "./ui";

// The sheet to make a channel. It goes to the new channel's page once it is made.
export function CreateChannel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<ChannelVisibility>("discoverable");
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);

  const choices: { value: ChannelVisibility; title: string; text: string }[] = [
    { value: "discoverable", title: t("channels.create.discoverable"), text: t("channels.create.discoverableText") },
    { value: "link", title: t("channels.create.linkOnly"), text: t("channels.create.linkOnlyText") },
  ];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const made = name.trim();
    const res = await answered(() => createChannelAction({ name, description, visibility }));
    setBusy(false);
    if (!res.ok) return setError(res);
    toast(t("channels.create.ready", { name: made }));
    setName("");
    setDescription("");
    setVisibility("discoverable");
    onClose();
    router.push(`/channels/${res.channelId}`);
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("channels.create.title")}>
      <form onSubmit={submit} className="flex flex-col gap-3 px-5 pt-1 pb-6">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={CHANNEL_NAME_MAX}
          placeholder={t("channels.create.name")}
          aria-label={t("channels.create.name")}
          dir="auto"
          className="field h-14 rounded-2xl px-4 text-[16px] outline-none placeholder:text-muted-foreground"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={CHANNEL_DESCRIPTION_MAX}
          rows={3}
          placeholder={t("channels.create.description")}
          aria-label={t("channels.create.description")}
          dir="auto"
          className="field resize-none rounded-2xl px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground"
        />
        <div className="flex justify-end">
          <CharCount value={description} max={CHANNEL_DESCRIPTION_MAX} />
        </div>

        <p id="channel-visibility" className="px-1 text-[13px] font-medium text-muted-foreground">
          {t("channels.create.visibility")}
        </p>
        <div role="radiogroup" aria-labelledby="channel-visibility" className="flex flex-col gap-2">
          {choices.map((c) => {
            const on = visibility === c.value;
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setVisibility(c.value)}
                className={cn("flex items-start gap-3 rounded-[18px] p-3.5 text-start transition-[background-color,box-shadow] duration-base", on ? "glass-strong ring-1 ring-foreground/20" : "glass hover:bg-foreground/[0.03]")}
              >
                <span aria-hidden className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full ring-1", on ? "bg-foreground ring-foreground" : "ring-foreground/30")}>
                  {on && <span className="size-[7px] rounded-full bg-background" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{c.title}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-muted-foreground">{c.text}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("channels.create.note")}</p>
        {error && (
          <p role="alert" className="px-1 text-[13.5px] text-(--danger)">
            {errorText(error)}
          </p>
        )}
        <Button type="submit" className="mt-1 w-full" disabled={!name.trim() || busy}>
          {busy ? t("channels.create.creating") : t("channels.create.submit")}
        </Button>
      </form>
    </Sheet>
  );
}

"use client";

import { useState } from "react";
import { EyeOff } from "lucide-react";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { StatusPeopleSheet, who } from "./status-privacy";
import { Row } from "./ui";

// Settings → Privacy: the people who never see when you're online, when you last were, or that you're typing, whatever everyone
// else may see. Picked one by one or a whole folder at a time; it goes both ways, as last seen itself does.
export function HiddenFromRow({ onHeld, trailing }: { onHeld?: () => void; trailing?: React.ReactNode }) {
  const { state, act, toast } = useApp();
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const list = state.settings.hiddenFrom ?? [];
  return (
    <>
      <Row icon={EyeOff} title={t("settings.privacy.hiddenFrom")} subtitle={list.length ? who(list, state.users, t, locale) : t("settings.visibility.nobody")} onClick={onHeld ?? (() => setOpen(true))} trailing={trailing} />
      <StatusPeopleSheet
        mode={open ? "hidden" : null}
        initial={list}
        onClose={() => setOpen(false)}
        onDone={(_, ids) => {
          act({ type: "settings", patch: { hiddenFrom: ids } });
          setOpen(false);
          toast(ids.length ? t("settings.privacy.hiddenFromSaved", { who: who(ids, state.users, t, locale) }) : t("settings.privacy.hiddenFromCleared"));
        }}
      />
    </>
  );
}

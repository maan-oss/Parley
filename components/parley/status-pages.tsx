"use client";

import { useEffect, useState } from "react";
import { MessageCircleQuestion, MessageCircleWarning, RotateCw } from "lucide-react";
import { StatusScreen, StatusAction } from "./status-screen";
import { useI18n } from "./i18n";

// The page for a link that goes nowhere (app/not-found.tsx): what happened, and the way back into Parley.
export function NotFoundView() {
  const { t } = useI18n();
  // "Back" only when there is somewhere to go back to in this tab.
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setCanGoBack(window.history.length > 1), 0);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <StatusScreen
      full
      icon={MessageCircleQuestion}
      title={t("common.notFound.title")}
      text={t("common.notFound.text")}
      actions={
        <>
          <StatusAction href="/chats" primary>
            {t("common.notFound.home")}
          </StatusAction>
          {canGoBack && <StatusAction onClick={() => window.history.back()}>{t("common.back")}</StatusAction>}
        </>
      }
    />
  );
}

// The error boundary's screen (app/error.tsx, app/(app)/error.tsx): a screen failed to draw. Try again re-runs
// it (from the server too), and the way back to the chats is always there. Inside the app it fills the pane
// beside the rail, so the rest of Parley stays usable.
export function ErrorView({ error, retry, inApp = false }: { error: Error & { digest?: string }; retry: () => void; inApp?: boolean }) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);
  useEffect(() => {
    const before = document.title;
    document.title = t("common.title.page", { page: t("common.error.title") });
    return () => {
      document.title = before;
    };
  }, [t]);
  return (
    <StatusScreen
      full={!inApp}
      icon={MessageCircleWarning}
      title={t("common.error.title")}
      text={t("common.error.text")}
      note={error.digest ? t("common.error.code", { code: error.digest }) : undefined}
      actions={
        <>
          <StatusAction primary onClick={retry}>
            <RotateCw size={16} strokeWidth={2} aria-hidden />
            {t("common.tryAgain")}
          </StatusAction>
          <StatusAction href="/chats">{t("common.error.home")}</StatusAction>
        </>
      }
    />
  );
}

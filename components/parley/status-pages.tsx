"use client";

import { useEffect, useState } from "react";
import { MessageCircleQuestion, MessageCircleWarning, RotateCw } from "lucide-react";
import { StatusScreen, StatusAction } from "./status-screen";
import { EmptyArt } from "./empty-art";
import { useI18n } from "./i18n";
import { useReloadForNewBuild } from "@/lib/new-build";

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
      art={<EmptyArt variant="search" />}
      title={t("common.notFound.title")}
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
  // A screen from the build before a deploy: the page loads again instead (lib/new-build.ts).
  const reloading = useReloadForNewBuild(error);
  useEffect(() => {
    console.error(error);
  }, [error]);
  useEffect(() => {
    if (reloading) return;
    const before = document.title;
    document.title = t("common.title.page", { page: t("common.error.title") });
    return () => {
      document.title = before;
    };
  }, [t, reloading]);
  if (reloading) return null;
  return (
    <StatusScreen
      full={!inApp}
      icon={MessageCircleWarning}
      art={<EmptyArt variant="offline" />}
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

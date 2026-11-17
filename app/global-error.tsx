"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { MessageCircleWarning, RotateCw } from "lucide-react";
import { LANG_COOKIE, languageInfo, parseLang, t } from "@/lib/i18n";
import { StatusScreen, StatusAction } from "@/components/parley/status-screen";
import { useReloadForNewBuild } from "@/lib/new-build";
import "./globals.css";

// The page draws in the device's own fonts: the app's are loaded by the layout this page replaces.
const SYSTEM_FONTS = { "--font-stack": 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' } as CSSProperties;

// When even the root layout fails: Parley's own error page in place of the browser's. It draws its own
// document, so it picks up the language itself, from the language cookie the root layout uses, and the system font.

function cookieLang() {
  if (typeof document === "undefined") return parseLang(undefined);
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${LANG_COOKIE}=`));
  return parseLang(raw?.slice(LANG_COOKIE.length + 1));
}

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [lang] = useState(cookieLang);
  const { locale, dir } = languageInfo(lang);
  // From the build before a deploy: the page loads again instead of showing this (lib/new-build.ts).
  const reloading = useReloadForNewBuild(error);
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang={locale} dir={dir} suppressHydrationWarning style={SYSTEM_FONTS}>
      <head>
        <title>{t(lang, "common.title.page", { page: t(lang, "common.error.title") })}</title>
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">
        {!reloading && <StatusScreen
          full
          icon={MessageCircleWarning}
          title={t(lang, "common.error.title")}
          text={t(lang, "common.error.text")}
          note={error.digest ? t(lang, "common.error.code", { code: error.digest }) : undefined}
          actions={
            <>
              <StatusAction primary onClick={retry}>
                <RotateCw size={16} strokeWidth={2} aria-hidden />
                {t(lang, "common.tryAgain")}
              </StatusAction>
              <StatusAction href="/chats" reload>
                {t(lang, "common.error.home")}
              </StatusAction>
            </>
          }
        />}
      </body>
    </html>
  );
}

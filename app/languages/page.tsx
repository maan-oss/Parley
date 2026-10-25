import type { Metadata } from "next";
import { LanguagesPage, type LanguagePreview } from "@/components/marketing/languages-page";
import { PageShell } from "@/components/marketing/page-shell";
import { LANGUAGES, loadAllLanguages, t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Languages · Parley",
  description: "Parley's menus and labels come in five languages, one of them written right to left. Messages stay as they were written.",
};

// The preview's labels are the app's own translations, read here so the page shows exactly what the app does.
async function previews(): Promise<LanguagePreview[]> {
  await loadAllLanguages();
  return LANGUAGES.map((l) => ({
    code: l.code,
    name: l.name,
    native: l.native,
    dir: l.dir,
    labels: {
      chats: t(l.code, "chats.nav.chats"),
      updates: t(l.code, "chats.nav.updates"),
      calls: t(l.code, "chats.nav.calls"),
      settings: t(l.code, "chats.nav.settings"),
      search: t(l.code, "common.search"),
      newChat: t(l.code, "chats.newChat"),
      starred: t(l.code, "chats.starred"),
      privacy: t(l.code, "settings.section.privacy"),
    },
  })).sort((a, b) => (a.code === "en" ? -1 : b.code === "en" ? 1 : a.name.localeCompare(b.name, "en")));
}

export default async function LanguagesRoute() {
  return (
    <PageShell>
      <LanguagesPage languages={await previews()} />
    </PageShell>
  );
}

import { loadLanguage, t } from "./i18n";

// The words on a plan's link card and its title in other apps, in English (the app fetching them says nothing of the
// reader's language).
export async function planWords(host: string): Promise<{ invited: string; invitedPlan: string; line: string; button: string }> {
  await loadLanguage("en");
  const name = host.trim().split(/\s+/)[0] || host;
  return {
    invited: t("en", "chats.plan.ogFrom", { name }),
    invitedPlan: t("en", "chats.plan.ogFromPlan", { name }),
    line: t("en", "chats.plan.ogText"),
    button: t("en", "chats.plan.open"),
  };
}

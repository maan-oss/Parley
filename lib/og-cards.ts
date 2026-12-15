import { loadLanguage, t } from "@/lib/i18n";
import { boardCard, groupCard, planCard, siteCard } from "./og-card";

// The link pictures that are the same for every link of their kind (Parley's own, a plan's, a group invite's: what those
// links lead to is sealed in their fragment, so the card can't say more). Each is drawn once per server and kept, rather
// than at every request: drawn each time, a plan's took over three seconds, and WhatsApp waits for the picture before it
// shows a link's preview at all, so a link sent within those seconds went as a bare link. Drawn when the server starts
// (instrumentation.ts), so even the first link shared after an update has it at once.
type Kind = "site" | "plan" | "group" | "board";
const kept = new Map<Kind, Promise<ArrayBuffer>>();

async function make(kind: Kind): Promise<ArrayBuffer> {
  await loadLanguage("en");
  const res =
    kind === "plan"
      ? await planCard({
          title: t("en", "chats.plan.ogTitle"),
          button: t("en", "chats.plan.open"),
          line: t("en", "chats.plan.ogText"),
          going: t("en", "thread.event.going"),
          maybe: t("en", "thread.event.maybe"),
          cantGo: t("en", "thread.event.cantGo"),
          count: t("en", "chats.plan.going", { count: 4 }),
        })
      : kind === "board"
        ? await boardCard({ title: t("en", "groups.board.ogTitle"), button: t("en", "groups.board.openBoard"), line: t("en", "groups.board.ogText") })
        : kind === "group"
        ? await groupCard({ title: t("en", "groups.invite.ogTitle"), button: t("en", "groups.join.join"), line: t("en", "groups.invite.ogText") })
        : await siteCard(t("en", "auth.welcome.tagline"));
  return res.arrayBuffer();
}

export async function fixedCard(kind: Kind): Promise<Response> {
  let bytes = kept.get(kind);
  if (!bytes) {
    bytes = make(kind);
    kept.set(kind, bytes);
    // A failed drawing isn't kept: the next request tries again.
    bytes.catch(() => kept.delete(kind));
  }
  return new Response(await bytes, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
}

export function drawFixedCards(): void {
  for (const kind of ["plan", "group", "site", "board"] as const) void fixedCard(kind).catch(() => {});
}

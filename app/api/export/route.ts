import { allow } from "@/lib/server/limits";
import { currentSession } from "@/lib/server/accounts";
import { accountLanguage, requestLanguage } from "@/lib/server/language";
import { t } from "@/lib/i18n";
import { buildExport } from "@/lib/server/export";
import { zipStream } from "@/lib/server/zip";

// Download my data: a ZIP of the signed-in person's own copy and the media they can see, streamed as it's written.
// `ready`: a token from the page that asked. The response sets it as a short-lived cookie as soon as the ZIP starts to come, so
// the page can say "Download started" when it really has, rather than when the link was clicked.
export async function GET(request: Request) {
  const ready = new URL(request.url).searchParams.get("ready");
  const token = ready && /^[a-z0-9]{8,32}$/.test(ready) ? ready : null;
  const session = await currentSession();
  // Opened as a link, so a refusal is a page of its own, in the person's language.
  if (!session) return new Response(t(await requestLanguage(), "errors.session.signInAgain"), { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  if (!allow("export", session.userId)) return new Response(t(await accountLanguage(session.userId), "errors.channels.tooMany"), { status: 429, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const built = await buildExport(session.userId);
  if (!built) return new Response(t(await accountLanguage(session.userId), "errors.export.unreadable"), { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(zipStream(built.entries), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${built.filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(token ? { "Set-Cookie": `parley-export-ready=${token}; Path=/; Max-Age=120; SameSite=Lax` } : {}),
    },
  });
}

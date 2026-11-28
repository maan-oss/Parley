import { frameSnapshot } from "@/lib/server/link-view";

// The page as the website draws it, for the Parley browser's frame (lib/server/link-view.ts, snapshot). The frame has no
// origin of its own (the sandbox below and the iframe's), runs only Parley's script by its nonce, sends no forms, opens no
// frames and fetches nothing by script; it may only be shown inside Parley. Pictures, styles and fonts come from the site.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const snap = /^[\w-]{20,40}$/.test(id) ? frameSnapshot(id) : null;
  // A copy with the site's own code left in (a page the check found nothing wrong with) runs that code, from anywhere the site
  // loads it, and lets it fetch and frame as it would, still inside the sandbox: no origin, no forms, no popups, and no way
  // to move Parley's page.
  const policy = (
    snap?.run
      ? [
          "sandbox allow-scripts",
          "default-src 'none'",
          "script-src * data: blob: 'unsafe-inline' 'unsafe-eval'",
          "style-src * data: blob: 'unsafe-inline'",
          "img-src * data: blob:",
          "font-src * data:",
          "media-src * data: blob:",
          "connect-src *",
          "frame-src *",
          "worker-src * blob:",
          "base-uri *",
          "form-action 'none'",
          "frame-ancestors 'self'",
        ]
      : [
          "sandbox allow-scripts",
          "default-src 'none'",
          `script-src 'nonce-${snap?.nonce ?? "none"}'`,
          "style-src * data: 'unsafe-inline'",
          "img-src * data: blob:",
          "font-src * data:",
          "media-src *",
          "base-uri *",
          "form-action 'none'",
          "frame-src 'none'",
          "connect-src 'none'",
          "frame-ancestors 'self'",
        ]
  ).join("; ");
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": policy,
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  };
  if (!snap) return new Response("<!doctype html><title>Gone</title>", { status: 404, headers });
  return new Response(snap.html, { headers });
}

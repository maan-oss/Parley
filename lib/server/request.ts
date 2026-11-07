import { NextResponse } from "next/server";

// Shared by the routes that take a request from the browser (and the one from Stripe).

export const NO_STORE = { "cache-control": "no-store" } as const;

// A browser sends its Origin on every cross-site POST, so a POST is accepted only when its Origin is this site. Another
// site's page can't make the browser send a matching Origin.
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// The body as text, or null when it is larger than `max` bytes (checked as it arrives, not only from the length header).
export async function readLimited(req: Request, max: number): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

// A small JSON body, or null when it is missing, too big or not JSON.
export async function jsonBody(req: Request, max = 1024): Promise<unknown> {
  const text = await readLimited(req, max);
  if (text === null) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export function answer(body: object, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

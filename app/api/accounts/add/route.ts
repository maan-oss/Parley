import { jsonBody } from "@/lib/server/request";
import { NextResponse } from "next/server";
import { recoverAccount, signIn, signUp } from "@/app/actions";
import { failure } from "@/lib/i18n/errors";

// Adding an account over the app (components/parley/accounts.tsx): sign-up, sign-in and recovery, as the sign-in screen's own
// actions do them, but asked with fetch. A server action that sets the session cookie makes the page draw itself again as
// the account now active, which would take the page to the new account before its recovery code has been seen and saved.
// Asked this way, the page stays as it is and moves to the new account itself (lib/account-space.ts, holdForAdding).

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(req: Request) {
  // Only this site's own pages ask (a JSON body from elsewhere is stopped by the browser first; this says so here too).
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return NextResponse.json(failure("network"), { status: 403, headers: NO_STORE });
  const body = (await jsonBody(req, 32_768)) as { mode?: unknown; input?: unknown } | null;
  const input = body?.input && typeof body.input === "object" ? (body.input as Record<string, unknown>) : null;
  if (!input) return NextResponse.json(failure("network"), { status: 400, headers: NO_STORE });
  const text = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : "");
  const maybe = (k: string) => (typeof input[k] === "string" ? (input[k] as string) : undefined);
  if (body?.mode === "up") {
    return NextResponse.json(
      await signUp({ name: text("name"), handle: text("handle"), password: text("password"), phone: text("phone"), birthDate: text("birthDate"), region: maybe("region"), language: maybe("language"), botToken: maybe("botToken") }),
      { headers: NO_STORE },
    );
  }
  if (body?.mode === "in") {
    return NextResponse.json(await signIn({ handle: text("handle"), password: text("password"), code: maybe("code"), language: maybe("language"), botToken: maybe("botToken") }), { headers: NO_STORE });
  }
  if (body?.mode === "recover") {
    return NextResponse.json(await recoverAccount({ handle: text("handle"), recoveryCode: text("recoveryCode"), password: text("password"), language: maybe("language"), botToken: maybe("botToken") }), {
      headers: NO_STORE,
    });
  }
  return NextResponse.json(failure("network"), { status: 400, headers: NO_STORE });
}

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_DAYS, cookieOptions, lookupSession, userRow } from "@/lib/server/accounts";
import { WALLET_COOKIE, sessionsOf } from "@/lib/server/wallet-cookie";
import { isOperator } from "@/lib/server/operators";
import { one } from "@/lib/server/pg";

// Runs before a page renders, so each answer keeps its real status code. A page's own redirect() or notFound() comes
// after the response has started streaming, and then the status is already 200 (see the Next.js docs on status codes).
// So the two checks that need a real status happen here:
// - the operators' review screen answers as a missing page for everyone who isn't an operator;
// - the signed-in pages send someone without a valid session to the welcome screen;
// - "/" sends someone signed in to their chats, and anyone else to sign in;
// - a guest (someone in a call through a link, without an account) is sent back to that call from every other page.
// The pages still check for themselves too.

// A path that no page has, so Next answers it with its own not-found page and a 404 status.
const NOT_FOUND = "/not-found-page";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const document = request.method === "GET" && !request.headers.get("rsc") && (request.headers.get("accept") ?? "").includes("text/html");
  // One lookup. A session that has run out is removed only by a document request, which is the one the sign-in redirect below
  // answers with the reason (ranOut); a page still open keeps its row until then.
  const found = token ? await lookupSession(token, { remove: document }) : null;
  const session = found && found !== "ranOut" ? found.row : undefined;
  const ranOut = found === "ranOut";

  // The active account's session has ended (signed out elsewhere, or run out) while another account is still signed in on this
  // browser (lib/server/wallet.ts): the page is asked for again as that account, with a real redirect.
  if (!session && document && request.cookies.get(WALLET_COOKIE)?.value) {
    const [next] = await sessionsOf(request.cookies.get(WALLET_COOKIE)?.value, undefined);
    if (next) {
      const res = NextResponse.redirect(request.nextUrl, 307);
      const secure = request.headers.get("x-forwarded-proto") === "https" || process.env.PARLEY_SECURE_COOKIES === "1";
      res.cookies.set(SESSION_COOKIE, next.token, cookieOptions(secure, SESSION_DAYS * 86_400));
      return res;
    }
  }

  if (pathname === "/admin/reports" || pathname.startsWith("/admin/reports/")) {
    const handle = session ? (await userRow(session.user_id))?.handle : undefined;
    if (!isOperator(handle)) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
    return NextResponse.next();
  }

  // Only a page the browser asks for in full (`document`) gets the redirects below. The app's own requests (its page refreshes
  // and server actions) keep going to the layout, which answers them as before; a sign-out depends on that timing.

  // The landing page at "/" is for people who are not signed in. Someone who is goes straight to their chats, with a real 307.
  // (The id test and the query are lib/server/guests.ts's, kept here so the proxy doesn't load the rest of the server.)
  if (document && session && session.user_id.startsWith("gu_")) {
    // A guest writing from a contact link has their chat, and may go to the welcome page to make an account (guest-chat.tsx).
    const chat = await one<{ chat_id: string }>("SELECT chat_id FROM chat_link_guests WHERE user_id = ?", [session.user_id]);
    if (chat) {
      if (pathname === `/chats/${chat.chat_id}` || pathname === "/welcome" || pathname.startsWith("/add/")) return NextResponse.next();
      return NextResponse.redirect(new URL(`/chats/${chat.chat_id}`, request.url));
    }
    const row = await one<{ link_id: string }>("SELECT link_id FROM call_link_guests WHERE user_id = ? ORDER BY joined_at DESC LIMIT 1", [session.user_id]);
    const linkId = row?.link_id;
    return NextResponse.redirect(new URL(linkId ? `/guest/${linkId}` : "/welcome", request.url));
  }
  if (pathname === "/" && document && session) return NextResponse.redirect(new URL("/chats", request.url));
  // Parley opens on the app itself: someone signed out goes from "/" straight to sign in and create account.
  if (pathname === "/" && document && !session) return NextResponse.redirect(new URL("/welcome", request.url));
  // The app's sign-in lasts from its latest use (lib/session-policy.ts), so its cookie is renewed for the same span as it is
  // opened. A browser's keeps the time it was given.
  if (document && session && session.kind === "app") {
    const res = NextResponse.next();
    const secure = request.headers.get("x-forwarded-proto") === "https" || process.env.PARLEY_SECURE_COOKIES === "1";
    res.cookies.set(SESSION_COOKIE, token!, cookieOptions(secure, SESSION_DAYS * 86_400));
    return res;
  }
  // A browser whose six hours ran out (lib/session-policy.ts) is sent to the sign-in screen saying why. A session that was
  // signed out or removed elsewhere is sent there with no note, as before.
  if (document && !session && pathname !== "/") return NextResponse.redirect(new URL(ranOut ? "/welcome?ended=1" : "/welcome", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/chats/:path*",
    "/calendar/:path*",
    "/money/:path*",
    "/calls/:path*",
    "/call/:path*",
    "/call-room/:path*",
    "/communities/:path*",
    "/group-call/:path*",
    "/new/:path*",
    "/people/:path*",
    "/settings/:path*",
    "/setup/:path*",
    "/starred/:path*",
    "/updates/:path*",
  ],
};

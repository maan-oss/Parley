import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionFromToken, userRow } from "@/lib/server/accounts";
import { isOperator } from "@/lib/server/operators";
import { one } from "@/lib/server/pg";

// Runs before a page renders, so each answer keeps its real status code. A page's own redirect() or notFound() comes
// after the response has started streaming, and then the status is already 200 (see the Next.js docs on status codes).
// So the two checks that need a real status happen here:
// - the operators' review screen answers as a missing page for everyone who isn't an operator;
// - the signed-in pages send someone without a valid session to the welcome screen;
// - the landing page at "/" sends someone who is signed in to their chats;
// - a guest (someone in a call through a link, without an account) is sent back to that call from every other page.
// The pages still check for themselves too.

// A path that no page has, so Next answers it with its own not-found page and a 404 status.
const NOT_FOUND = "/not-found-page";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await sessionFromToken(token) : undefined;

  if (pathname === "/admin/reports" || pathname.startsWith("/admin/reports/")) {
    const handle = session ? (await userRow(session.user_id))?.handle : undefined;
    if (!isOperator(handle)) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
    return NextResponse.next();
  }

  // Only a page the browser asks for in full gets the redirect. The app's own requests (its page refreshes and server
  // actions) keep going to the layout, which answers them as before; a sign-out depends on that timing.
  const document = request.method === "GET" && !request.headers.get("rsc") && (request.headers.get("accept") ?? "").includes("text/html");

  // The landing page at "/" is for people who are not signed in. Someone who is goes straight to their chats, with a real 307.
  // (The id test and the query are lib/server/guests.ts's, kept here so the proxy doesn't load the rest of the server.)
  if (document && session && session.user_id.startsWith("gu_")) {
    const row = await one<{ link_id: string }>("SELECT link_id FROM call_link_guests WHERE user_id = ? ORDER BY joined_at DESC LIMIT 1", [session.user_id]);
    const linkId = row?.link_id;
    return NextResponse.redirect(new URL(linkId ? `/guest/${linkId}` : "/welcome", request.url));
  }
  if (pathname === "/" && document && session) return NextResponse.redirect(new URL("/chats", request.url));
  if (document && !session && pathname !== "/") return NextResponse.redirect(new URL("/welcome", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/chats/:path*",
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

import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { AuthScreen } from "@/components/parley/auth-screen";
import { HELLO_COOKIE } from "@/lib/first-run";
import { phoneProofConfig } from "@/lib/server/phone-proof";
import { APP_MARK } from "@/lib/session-policy";

// Not redirected on the server: creating an account sets the session cookie, which re-renders this page,
// and a server redirect here would skip the one-time recovery code. The screen checks on mount instead.
export const instant = false;

// `link` is the token in a link code's QR code, when the code was scanned with a phone's own camera. `new=1` opens on
// Create account.
// `ended=1` is set when a browser's session has run out (app/(app)/layout.tsx): the screen says why it is signed out.
export default async function WelcomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { link, new: fresh, ended } = await searchParams;
  const token = typeof link === "string" && /^[A-Za-z0-9_-]{32,128}$/.test(link) ? link : null;
  // A browser that has never opened Parley is shown the opening film once (components/parley/first-run.tsx). So is the app
  // on a phone the first time it is opened; its native launch screen has already shown the whole mark, so there the film
  // starts from it.
  const inApp = ((await headers()).get("user-agent") ?? "").includes(APP_MARK);
  const seen = (await cookies()).get(HELLO_COOKIE)?.value === "1";
  return <AuthScreen linkToken={token} create={fresh === "1"} endedNote={ended === "1"} seen={seen} inApp={inApp} proof={phoneProofConfig()} />;
}

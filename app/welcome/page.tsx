import { connection } from "next/server";
import { AuthScreen } from "@/components/parley/auth-screen";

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
  return <AuthScreen linkToken={token} create={fresh === "1"} endedNote={ended === "1"} />;
}

import { Setup } from "@/components/parley/setup";

export const instant = false;

// The first-run setup for a new account, and the same steps again from Settings → Help.
// "next" is where to land afterwards, such as an invite link the person opened before signing up.
export default async function SetupPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { next } = await searchParams;
  return <Setup next={typeof next === "string" ? next : null} />;
}

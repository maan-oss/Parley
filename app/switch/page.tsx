import { connection } from "next/server";
import { SwitchHop } from "@/components/parley/switch-hop";

export const instant = false;

// Where an alert for one of several accounts on this device opens (lib/server/wallet.ts, forAccount): that account becomes the
// active one, then its page opens. `next` is an address inside Parley only.
export default async function SwitchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { to, next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/switch") ? next : "/chats";
  return <SwitchHop to={typeof to === "string" ? to : ""} next={target} />;
}

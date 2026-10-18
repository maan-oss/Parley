import { redirect } from "next/navigation";
import { connection } from "next/server";
import { currentSession } from "@/lib/server/accounts";
import { Landing } from "@/components/marketing/landing";

// Signed-in people go straight to their chats. Everyone else sees the page about Parley, with its way in.
export default async function Home() {
  await connection();
  if (await currentSession()) redirect("/chats");
  return <Landing />;
}

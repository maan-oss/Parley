import { redirect } from "next/navigation";
import { connection } from "next/server";
import { currentSession } from "@/lib/server/accounts";

// Parley opens on the app itself: signed in, the chats; otherwise sign in and create account. There is no separate website
// in front of it.
export default async function Home() {
  await connection();
  redirect((await currentSession()) ? "/chats" : "/welcome");
}

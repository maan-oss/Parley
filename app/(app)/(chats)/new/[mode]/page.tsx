import { notFound } from "next/navigation";

export const instant = false;

// New chat, New group, New contact and New broadcast list are drawn by the chats layout from the address alone (ChatsFrame in
// components/parley/chats-frame.tsx), so they open at the tap, in place. This page only gives the address a route.
export default async function NewPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "chat" && mode !== "group" && mode !== "contact" && mode !== "broadcast") notFound();
  return null;
}

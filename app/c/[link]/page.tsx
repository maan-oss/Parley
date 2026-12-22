import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { SignInFirst } from "@/components/parley/join";
import { currentUserId } from "@/lib/server/accounts";
import { channelAtLink } from "@/lib/server/channels";

export const instant = false;

// A public channel's own address, /c/<link>: what it says when it is pasted elsewhere, and on to the channel itself.
export async function generateMetadata({ params }: { params: Promise<{ link: string }> }): Promise<Metadata> {
  const channel = await channelAtLink((await params).link).catch(() => null);
  if (!channel) return {};
  return { title: channel.name, description: channel.description, openGraph: { type: "website", siteName: "Parley", title: channel.name, description: channel.description } };
}

// Signed out, it goes by the sign-in screen and comes back here.
export default async function ChannelLinkPage({ params }: { params: Promise<{ link: string }> }) {
  await connection();
  const { link } = await params;
  const channel = await channelAtLink(link);
  if (!channel) notFound();
  if (!(await currentUserId())) return <SignInFirst next={`/c/${link}`} />;
  redirect(`/channels/${channel.id}`);
}

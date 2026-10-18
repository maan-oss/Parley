import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { currentUserId, userRow } from "@/lib/server/accounts";
import { isOperator, reportedChats } from "@/lib/server/operators";
import { dismissReportsAction } from "./actions";

export const metadata: Metadata = {
  title: "Reports",
  robots: { index: false, follow: false },
};

const KINDS: Record<string, string> = {
  direct: "One-to-one chat",
  group: "Group",
  announcement: "Broadcast",
};

function when(at: number): string {
  return `${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

// The reports people have made about chats, for the operators listed in PARLEY_OPERATORS. Anyone else gets the
// not-found page, so the screen doesn't show that it exists.
export default async function ReportsPage() {
  await connection();
  const userId = await currentUserId();
  const me = userId ? await userRow(userId) : undefined;
  if (!me || !isOperator(me.handle)) notFound();
  const chats = await reportedChats();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 text-foreground">
      <h1 className="text-2xl font-semibold">Reported chats</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Reports stay here until an operator dismisses them. Parley can&apos;t read messages, so each chat shows its name,
        its members, who reported it and when.
      </p>
      {chats.length === 0 ? (
        <p className="mt-8">No reports are waiting.</p>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {chats.map((chat) => {
            const kind = (chat.kind && KINDS[chat.kind]) || "Chat no longer exists";
            // A chat without a name is titled by its members, so its type is shown once, in the line below the title.
            const title = chat.name || chat.members.map((m) => m.name).join(" and ") || kind;
            return (
              <li key={chat.id} data-chat={chat.id} className="rounded-2xl border border-border bg-card p-5 text-card-foreground">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {title !== kind ? `${kind}. ` : ""}Reported {chat.count === 1 ? "once" : `${chat.count} times`}, last on {when(chat.last)}.
                </p>
                {chat.members.length > 0 && (
                  <p className="mt-3 text-sm">
                    Members: {chat.members.map((m) => `${m.name} (@${m.handle})`).join(", ")}
                  </p>
                )}
                <p className="mt-1 text-sm">Reported by {chat.reporters.map((h) => (h === "deleted account" ? h : `@${h}`)).join(", ")}</p>
                <form action={dismissReportsAction} className="mt-4">
                  <input type="hidden" name="chatId" value={chat.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Dismiss reports
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

import type { Message } from "./types";

// Whether this person came into a group in the last two weeks, by the line that says so in their copy of the chat: a group's board
// is only read for its "Start here" (components/parley/start-here.tsx) while they are new.
const NEW_FOR = 14 * 86_400_000;
const LINES = new Set(["notices.addedYouTo", "notices.joinedByLinkYou", "notices.created", "notices.createdSecret"]);

export function newHere(messages: Message[]): boolean {
  const since = Date.now() - NEW_FOR;
  for (let i = messages.length - 1; i >= 0 && messages[i].createdAt > since; i--) if (messages[i].kind === "system" && LINES.has(messages[i].meta.notice?.key ?? "")) return true;
  return false;
}

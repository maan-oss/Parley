import { newestPage } from "../message-pages";
import { usersFor } from "./accounts";
import { readDoc } from "./docs";
import { groupFieldsFor } from "./engine";
import { statusesFor } from "./statuses";
import { meetOf } from "./meet-profile";
import { callMax } from "./sfu";
import { hydrateState, senderKeysOn } from "./sender-keys";
import { reduce } from "../ops";
import { screensOf } from "./screening";
import type { Chat, State } from "../types";

// The state a signed-in person sees right now: their saved copy (brought up to date by readDoc, so settings
// added since it was saved have their defaults), with people's presence, profile and
// photos worked out afresh (each owner's privacy choices applied), so a reload never shows a stale value.
// How many messages of a chat the first load carries. The older ones come a page at a time (olderMessages).
export const HISTORY_PAGE = Number(process.env.PARLEY_HISTORY_PAGE) || 200;

// Every open of the app renders this, so its cost is a fixed handful of queries, run side by side where they don't depend on each
// other, however many chats, groups and people the account has (usersFor, groupFieldsFor and statusesFor each batch theirs).
export async function projectState(userId: string): Promise<State | null> {
  const doc = await readDoc(userId);
  if (!doc) return null;
  const groupIds = doc.chats.filter((c) => c.kind !== "direct").map((c) => c.id);
  const [statuses, groups, meet] = await Promise.all([
    // Status updates come from the statuses table, filtered by each owner's choice at this moment, so someone
    // left out never gets one, and a privacy change, block or deletion holds after a reload.
    statusesFor(userId),
    // Group photos come from the chat itself, and only for the people still in it. So do a group's name,
    // description, admins and rules, so a reload always shows them as they are now.
    groupFieldsFor(userId, groupIds),
    // Meet people is kept in the database, so the copy here is always the saved one.
    meetOf(userId),
  ]);
  const people = new Set(Object.keys(doc.users));
  for (const s of statuses) {
    people.add(s.userId);
    for (const v of s.viewers ?? []) people.add(v.id);
    for (const r of s.reactions ?? []) people.add(r.id);
  }
  const [users, screens] = await Promise.all([
    usersFor(userId, people),
    // Whether each chat is still a message request or on its safety card comes from the person's own memberships
    // (lib/server/screening.ts), so a reload shows it as the server keeps it.
    screensOf(userId),
  ]);
  const withScreen = (c: Chat): Chat => {
    const screen = screens.get(c.id);
    if (screen) return { ...c, screen };
    if (!c.screen) return c;
    const next = { ...c };
    delete next.screen;
    return next;
  };
  const chats = doc.chats.map(withScreen).map((c) => {
    if (c.kind === "direct") return c;
    const fields = groups.get(c.id);
    return fields ? { ...c, ...fields } : { ...c, photo: "" };
  });
  // Applying the fresh profiles also refreshes each one-to-one chat's name, colour and photo.
  const state = reduce({ ...doc, chats, statuses, users: {} }, { type: "upsertUsers", users });
  // Group messages sealed once get their sealed copy back (lib/server/sender-keys.ts), and the browser learns whether
  // to seal group messages that way.
  const page = newestPage(state, HISTORY_PAGE);
  return {
    ...page,
    messages: await hydrateState(page.messages),
    meet,
    callMax: callMax(),
    callRelay: !!process.env.PARLEY_TURN_URLS?.trim(),
    senderKeys: senderKeysOn(),
  };
}

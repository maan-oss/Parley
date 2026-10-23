import { newestPage } from "../message-pages";
import { userFor } from "./accounts";
import { readDoc } from "./docs";
import { adminsOf, chatPhotoFor, chatRow, groupKeyFields, isMember, isSealedGroup, permissionsOf } from "./engine";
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

export async function projectState(userId: string): Promise<State | null> {
  const doc = await readDoc(userId);
  if (!doc) return null;
  // Status updates come from the statuses table, filtered by each owner's choice at this moment, so someone
  // left out never gets one, and a privacy change, block or deletion holds after a reload.
  const statuses = await statusesFor(userId);
  const users: State["users"] = {};
  const people = new Set(Object.keys(doc.users));
  for (const s of statuses) {
    people.add(s.userId);
    for (const v of s.viewers ?? []) people.add(v.id);
    for (const r of s.reactions ?? []) people.add(r.id);
  }
  for (const id of people) {
    const fresh = await userFor(userId, id);
    if (fresh) users[id] = fresh;
  }
  // Whether each chat is still a message request or on its safety card comes from the person's own memberships
  // (lib/server/screening.ts), so a reload shows it as the server keeps it.
  const screens = await screensOf(userId);
  const withScreen = (c: Chat): Chat => {
    const screen = screens.get(c.id);
    if (screen) return { ...c, screen };
    if (!c.screen) return c;
    const next = { ...c };
    delete next.screen;
    return next;
  };
  // Group photos come from the chat itself, and only for the people still in it. So do a group's name,
  // description, admins and rules, so a reload always shows them as they are now.
  const chats = await Promise.all(
    doc.chats.map(withScreen).map(async (c) => {
      if (c.kind === "direct") return c;
      const row = await chatRow(c.id);
      if (!row) return { ...c, photo: "" };
      const photo = await chatPhotoFor(userId, row);
      if (!(await isMember(c.id, userId))) return { ...c, photo };
      return {
        ...c,
        photo,
        name: row.name,
        description: row.description,
        admins: await adminsOf(c.id),
        ...(row.kind === "group" ? { permissions: permissionsOf(row) } : {}),
        // An encrypted group's sealed name and description, and this person's copy of its key (lib/e2e/group.ts).
        ...(isSealedGroup(row) ? await groupKeyFields(row, userId) : {}),
      };
    }),
  );
  // Applying the fresh profiles also refreshes each one-to-one chat's name, colour and photo.
  const state = reduce({ ...doc, chats, statuses, users: {} }, { type: "upsertUsers", users: Object.values(users) });
  // Meet people is kept in the database, so the copy here is always the saved one. Group messages sealed once get their sealed
  // copy back (lib/server/sender-keys.ts), and the browser learns whether to seal group messages that way.
  const page = newestPage(state, HISTORY_PAGE);
  return {
    ...page,
    messages: await hydrateState(page.messages),
    meet: await meetOf(userId),
    callMax: callMax(),
    callRelay: !!process.env.PARLEY_TURN_URLS?.trim(),
    senderKeys: senderKeysOn(),
  };
}

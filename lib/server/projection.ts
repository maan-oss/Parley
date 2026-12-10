import { newestPage } from "../message-pages";
import { archivedChats } from "./archive";
import { usersFor } from "./accounts";
import { readDocAt } from "./docs";
import { groupFieldsFor } from "./engine";
import { statusesFor } from "./statuses";
import { meetOf } from "./meet-profile";
import { callMax } from "./sfu";
import { hydrateState, senderKeysOn } from "./sender-keys";
import { androidTelecomOn } from "./native-push";
import { reduce } from "../ops";
import { screensOf } from "./screening";
import { syncCursor } from "./sync-epoch";
import { familyOf } from "./family";
import type { Chat, State } from "../types";
import { billingEnabled, statusFor } from "./billing";

// The state a signed-in person sees right now: their saved copy (brought up to date by readDoc, so settings
// added since it was saved have their defaults), with people's presence, profile and
// photos worked out afresh (each owner's privacy choices applied), so a reload never shows a stale value.
// How many messages of a chat the first load carries. The older ones come a page at a time (olderMessages).
export const HISTORY_PAGE = Number(process.env.PARLEY_HISTORY_PAGE) || 200;

// The projected copy with every message it holds (not yet paged or hydrated), and the rev its messages had reached when it
// was read (lib/server/sync.ts). Its cost is a fixed handful of queries, run side by side where they don't depend on each
// other, however many chats, groups and people the account has (usersFor, groupFieldsFor and statusesFor each batch theirs).
export async function projectBase(userId: string): Promise<{ state: State; rev: number } | null> {
  const read = await readDocAt(userId);
  if (!read) return null;
  const doc = read.state;
  const groupIds = doc.chats.filter((c) => c.kind !== "direct").map((c) => c.id);
  const [statuses, groups, meet, family, plusNow] = await Promise.all([
    // Status updates come from the statuses table, filtered by each owner's choice at this moment, so someone
    // left out never gets one, and a privacy change, block or deletion holds after a reload.
    statusesFor(userId),
    // Group photos come from the chat itself, and only for the people still in it. So do a group's name,
    // description, admins and rules, so a reload always shows them as they are now.
    groupFieldsFor(userId, groupIds),
    // Meet people is kept in the database, so the copy here is always the saved one.
    meetOf(userId),
    // So is family supervision (lib/server/family.ts): who supervises whom, and the rules, as they are now.
    familyOf(userId),
    // Whether this account has Plus, so Settings and the Plus page know at once rather than after asking (plus.tsx). The
    // page still asks again when it opens.
    statusFor(userId).catch(() => null),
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
    // A sealed photo's and banner's references, and the banner and its colour, come only from the chat as it is now, and only for
    // its members.
    const { photoCipher: _, banner: _banner, bannerCipher: _bannerCipher, bannerHue: _bannerHue, ...rest } = c;
    void _;
    void _banner;
    void _bannerCipher;
    void _bannerHue;
    return fields ? { ...rest, ...fields } : { ...rest, photo: "" };
  });
  // Applying the fresh profiles also refreshes each one-to-one chat's name, colour and photo.
  const state = reduce({ ...doc, chats, statuses, users: {} }, { type: "upsertUsers", users });
  return {
    // The browser learns whether to seal group messages once (lib/e2e/sender-keys.ts).
    state: { ...state, meet, family, callMax: callMax(), callRelay: !!process.env.PARLEY_TURN_URLS?.trim(), plusOn: billingEnabled(), plus: plusNow ? plusFacts(plusNow) : undefined, senderKeys: senderKeysOn(), androidTelecom: androidTelecomOn() },
    rev: read.rev,
  };
}

// Every open of the app without a copy on the device renders this. Each chat carries its newest page of messages; group
// messages sealed once get their sealed copy back (lib/server/sender-keys.ts). `cursor` is where the browser's delta sync
// starts from (lib/server/sync.ts).
export async function projectState(userId: string): Promise<State | null> {
  const [base, archived] = await Promise.all([projectBase(userId), archivedChats(userId)]);
  if (!base) return null;
  const page = withArchived(newestPage(base.state, HISTORY_PAGE), archived);
  return { ...page, messages: await hydrateState(page.messages), cursor: await syncCursor(base.rev) };
}

// A chat with messages put away (lib/server/archive.ts) has more to load, however few of its messages are still in the table.
export function withArchived(state: State, archived: ReadonlySet<string>): State {
  if (archived.size === 0) return state;
  return { ...state, chats: state.chats.map((c) => (archived.has(c.id) && !c.historyMore ? { ...c, historyMore: true } : c)) };
}

// What the state carries of an account's Plus: whether it has it, and how (monthly, or for good) and until when.
function plusFacts(s: Awaited<ReturnType<typeof statusFor>>): NonNullable<State["plus"]> {
  return { plus: s.plus, interval: s.interval, status: s.status, endsAt: s.endsAt, cancelAtEnd: s.cancelAtEnd };
}

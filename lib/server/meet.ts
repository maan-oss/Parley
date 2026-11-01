import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { contactListOf, isContact } from "./contacts";
import { userFor, userRow } from "./accounts";
import { commitOp, endScreen, ensureDirectChat, isBlocked, isMember } from "./engine";
import { emit } from "./bus";
import { readDoc } from "./docs";
import { pushToUser } from "./push";
import { failure, type Failure } from "../i18n/errors";
import { parseLang } from "../i18n/languages";
import { t } from "../i18n";
import * as M from "../meet";
import type { Message } from "../types";
import { meetOf, parseJson } from "./meet-profile";
import { LIVE_LINK, liveCutoff, meetAllowed } from "./family-rules";

const DAY = 24 * 60 * 60 * 1000;

// Counts the rows a statement returns in its one `n` column.
async function countOf(text: string, params: unknown[]): Promise<number> {
  return (await one<{ n: number }>(text, params))?.n ?? 0;
}

// ---------- Suggestions ----------

export type Scope = "all" | "nearby" | "languages" | "interests";
const SCOPES: readonly string[] = ["all", "nearby", "languages", "interests"];

interface Candidate {
  id: string;
  languages: string[];
  interests: string[];
  label: string;
  lat: number | null;
  lng: number | null;
  range: number;
}

// What the viewer already has with each other person: a request either way, or a "no" they got.
async function relationsOf(viewer: string): Promise<Map<string, M.Relation>> {
  const out = new Map<string, M.Relation>();
  const since = Date.now() - M.HIDE_DAYS * DAY;
  const rows = await all<{ from_id: string; to_id: string; status: string }>(
    `SELECT from_id, to_id, status, updated_at FROM connections
       WHERE (from_id = ? OR to_id = ?) AND (status = 'pending' OR (status = 'declined' AND updated_at > ?))`,
    [viewer, viewer, since],
  );
  for (const r of rows) {
    const other = r.from_id === viewer ? r.to_id : r.from_id;
    if (r.status === "pending") out.set(other, r.from_id === viewer ? "requested" : "incoming");
    // A "no" in either direction keeps the two apart for 30 days, so neither is pushed at the other.
    else out.set(other, "declined");
  }
  return out;
}

async function hiddenBy(viewer: string): Promise<Set<string>> {
  const rows = await all<{ other_id: string }>("SELECT other_id FROM meet_hidden WHERE user_id = ? AND until > ?", [viewer, Date.now()]);
  return new Set(rows.map((r) => r.other_id));
}

// The languages and interests two people share, and how close they live (if both have an area).
function matchOf(me: M.MeetProfile, c: Candidate) {
  const codes = new Set(me.languages);
  const sharedLanguages = c.languages.filter((code) => codes.has(code));
  const sharedInterests = c.interests.filter((i) => me.interests.includes(i));
  let km: number | null = null;
  let nearby = false;
  if (me.area && c.lat !== null && c.lng !== null) {
    km = M.kmBetween(me.area, { lat: c.lat, lng: c.lng });
    // Both sides' ranges count: each person chooses how far they're willing to be found.
    nearby = km <= Math.min(me.area.range, c.range);
  }
  return { sharedLanguages, sharedInterests, km, nearby };
}

// Candidate rows that could match at all. The bounding box and the LIKE filters keep this to a short list.
async function candidatesFor(viewer: string, me: M.MeetProfile, scope: Scope, interest: string | undefined): Promise<Candidate[]> {
  const terms: string[] = [];
  const args: (string | number)[] = [];
  const wantNearby = (scope === "all" || scope === "nearby") && !!me.area;
  if (wantNearby && me.area) {
    const deg = me.area.range / 111;
    const cos = Math.max(0.2, Math.cos((me.area.lat * Math.PI) / 180));
    const dLng = deg / cos;
    terms.push("(u.area_lat BETWEEN ? AND ? AND u.area_lng BETWEEN ? AND ?)");
    args.push(me.area.lat - deg, me.area.lat + deg, me.area.lng - dLng, me.area.lng + dLng);
  }
  if (scope === "all" || scope === "languages") {
    for (const code of me.languages) {
      terms.push("u.languages LIKE ?");
      args.push(`%"${code}"%`);
    }
  }
  if (scope === "all" || scope === "interests") {
    const list = scope === "interests" && interest ? [interest] : me.interests;
    for (const i of list) {
      terms.push("u.interests LIKE ?");
      args.push(`%"${i}"%`);
    }
  }
  if (terms.length === 0) return [];
  // NULLS LAST keeps SQLite's order here: a person never seen (NULL last_seen) comes last, as it did.
  const rows = await all<{
    id: string;
    languages: string;
    interests: string;
    area_label: string;
    area_lat: number | null;
    area_lng: number | null;
    area_range: number;
    meet_visibility: string;
  }>(
    `SELECT u.id, u.languages, u.interests, u.area_label, u.area_lat, u.area_lng, u.area_range, u.meet_visibility FROM users u
       WHERE u.id <> ? AND u.id NOT LIKE 'gu\\_%' ESCAPE '\\' AND u.meet_visibility IN ('everyone', 'contacts')
         AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?))
         AND NOT EXISTS (SELECT 1 FROM family_links f WHERE f.teen_id = u.id AND ${LIVE_LINK} AND (f.rules::json->>'meet') IS DISTINCT FROM 'true')
         AND (${terms.join(" OR ")})
       ORDER BY u.last_seen DESC NULLS LAST
       LIMIT 600`,
    [viewer, viewer, viewer, liveCutoff(), ...args],
  );
  // "Friends in common" people are found by people who share a contact with them, and by no one else.
  const mine = new Set(await contactListOf(viewer));
  const out: Candidate[] = [];
  for (const r of rows) {
    if (!(r.meet_visibility === "everyone" || (await contactListOf(r.id)).some((id) => mine.has(id)))) continue;
    out.push({
      id: r.id,
      languages: M.cleanLanguages(parseJson(r.languages)) ?? [],
      interests: M.cleanInterests(parseJson(r.interests)) ?? [],
      label: r.area_label,
      lat: r.area_lat,
      lng: r.area_lng,
      range: M.isRange(r.area_range) ? r.area_range : 10,
    });
  }
  return out;
}

function reasonsOf(me: M.MeetProfile, c: Candidate, mutual: number, match: ReturnType<typeof matchOf>): M.Reason[] {
  const reasons: M.Reason[] = [];
  if (match.nearby && match.km !== null) reasons.push({ kind: "nearby", km: M.roundKm(match.km) });
  if (match.sharedLanguages.length > 0) reasons.push({ kind: "language", codes: match.sharedLanguages });
  if (match.sharedInterests.length > 0) reasons.push({ kind: "interest", items: match.sharedInterests });
  if (mutual > 0) reasons.push({ kind: "mutual", count: mutual });
  return reasons;
}

// The card for one person as the viewer may see them: the same privacy rules as everywhere else decide the photo
// and the about line.
async function cardFor(viewer: string, c: Candidate, relation: M.Relation, reasons: M.Reason[], extra: Partial<M.PersonCard> = {}): Promise<M.PersonCard | null> {
  const user = await userFor(viewer, c.id);
  if (!user) return null;
  return {
    id: c.id,
    name: user.name,
    handle: user.handle,
    hue: user.hue,
    photo: user.photo,
    about: user.about,
    online: user.online,
    areaLabel: c.label,
    km: null,
    languages: c.languages,
    interests: c.interests,
    reasons,
    relation,
    chatId: null,
    note: "",
    requestId: null,
    sentAt: null,
    ...extra,
  };
}

// People the viewer might want to talk to, best match first. Equal matches go to whoever was active most recently, so
// a busy area still shows the people who are around now. Nobody who isn't open to being found, who is blocked either
// way, who is already a contact, or who is already in a request is ever returned.
export async function suggestionsFor(viewer: string, scope: Scope, interest?: string): Promise<M.PersonCard[]> {
  if (!SCOPES.includes(scope)) return [];
  // A supervised teen finds nobody here unless their parent turned Meet people on (lib/family.ts), and nobody finds them
  // (candidatesFor leaves them out).
  if (!(await meetAllowed(viewer))) return [];
  if (interest !== undefined && !(M.INTERESTS as readonly string[]).includes(interest)) return [];
  const me = await meetOf(viewer);
  const relations = await relationsOf(viewer);
  const hidden = await hiddenBy(viewer);
  const contacts = new Set(await contactListOf(viewer));
  const candidates = await candidatesFor(viewer, me, scope, interest);
  const scored = candidates
    .filter((c) => !contacts.has(c.id) && !relations.has(c.id) && !hidden.has(c.id))
    .map((c) => {
      const match = matchOf(me, c);
      // Picking an interest to browse shows people who have it, whether or not the viewer lists it too.
      const chosen = scope === "interests" && interest ? [interest] : null;
      const shared = chosen ? c.interests.filter((i) => i === interest) : match.sharedInterests;
      const include =
        scope === "nearby" ? match.nearby : scope === "languages" ? match.sharedLanguages.length > 0 : scope === "interests" ? shared.length > 0 : match.nearby || match.sharedLanguages.length > 0 || shared.length > 0;
      const score =
        (match.nearby && match.km !== null ? 40 * (1 - match.km / 50) + 40 : 0) + 25 * Math.min(match.sharedLanguages.length, 2) + 8 * Math.min(shared.length, 3);
      return { c, match: { ...match, sharedInterests: shared }, include, score };
    })
    .filter((x) => x.include)
    .sort((a, b) => b.score - a.score)
    .slice(0, 60);

  // Mutual contacts are counted for the strongest matches only, so the list stays quick to build.
  const mine = contacts;
  const cards: M.PersonCard[] = [];
  for (const { c, match } of scored) {
    const theirs = new Set(await contactListOf(c.id));
    let mutual = 0;
    for (const id of mine) if (theirs.has(id)) mutual += 1;
    const card = await cardFor(viewer, c, "none", reasonsOf(me, c, mutual, match), { km: match.km === null ? null : M.roundKm(match.km) });
    if (card) cards.push(card);
    if (cards.length >= 30) break;
  }
  return cards;
}

// ---------- Requests ----------

interface RequestRow {
  id: string;
  from_id: string;
  to_id: string;
  note: string;
  status: string;
  created_at: number;
}

async function requestCard(viewer: string, row: RequestRow, relation: M.Relation): Promise<M.PersonCard | null> {
  const other = relation === "incoming" ? row.from_id : row.to_id;
  const c = await candidateOf(other);
  if (!c) return null;
  const me = await meetOf(viewer);
  const match = matchOf(me, c);
  const mutual = await (async () => {
    const mine = new Set(await contactListOf(viewer));
    return (await contactListOf(other)).filter((id) => mine.has(id)).length;
  })();
  return cardFor(viewer, c, relation, reasonsOf(me, c, mutual, match), {
    km: match.km === null ? null : M.roundKm(match.km),
    note: row.note,
    requestId: row.id,
    sentAt: row.created_at,
    chatId: null,
  });
}

async function candidateOf(id: string): Promise<Candidate | null> {
  const row = await one<{ id: string; languages: string; interests: string; area_label: string; area_lat: number | null; area_lng: number | null; area_range: number }>(
    "SELECT id, languages, interests, area_label, area_lat, area_lng, area_range FROM users WHERE id = ?",
    [id],
  );
  if (!row) return null;
  return {
    id: row.id,
    languages: M.cleanLanguages(parseJson(row.languages)) ?? [],
    interests: M.cleanInterests(parseJson(row.interests)) ?? [],
    label: row.area_label,
    lat: row.area_lat,
    lng: row.area_lng,
    range: M.isRange(row.area_range) ? row.area_range : 10,
  };
}

// Requests in both directions: what's waiting for the viewer, and what they sent that is still open or was
// not accepted lately.
export async function requestsFor(viewer: string): Promise<{ incoming: M.PersonCard[]; outgoing: M.PersonCard[] }> {
  if (!(await meetAllowed(viewer))) return { incoming: [], outgoing: [] };
  const since = Date.now() - M.HIDE_DAYS * DAY;
  const incoming = await all<RequestRow>("SELECT * FROM connections WHERE to_id = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 50", [viewer]);
  const outgoing = await all<RequestRow>(
    "SELECT * FROM connections WHERE from_id = ? AND (status = 'pending' OR (status = 'declined' AND updated_at > ?)) ORDER BY created_at DESC LIMIT 50",
    [viewer, since],
  );
  const inCards: M.PersonCard[] = [];
  for (const r of incoming) {
    const card = await requestCard(viewer, r, "incoming");
    if (card) inCards.push(card);
  }
  const outCards: M.PersonCard[] = [];
  for (const r of outgoing) {
    const card = await requestCard(viewer, r, r.status === "pending" ? "requested" : "declined");
    if (card) outCards.push(card);
  }
  return { incoming: inCards, outgoing: outCards };
}

export async function incomingCount(viewer: string): Promise<number> {
  if (!(await meetAllowed(viewer))) return 0;
  return countOf("SELECT count(*) AS n FROM connections WHERE to_id = ? AND status = 'pending'", [viewer]);
}

function notifyRecipient(to: string) {
  emit(to, { type: "connections" });
}

// Asks someone to talk. They get the request, the note, and why it's in front of them, and can answer when they like.
export async function sendRequest(actor: string, toId: string, rawNote: string): Promise<{ ok: true; requestId: string } | Failure> {
  if (toId === actor) return failure("meet.notAllowed");
  const other = await userRow(toId);
  if (!other) return failure("meet.notFound");
  if ((await isBlocked(actor, toId)) || (await isBlocked(toId, actor))) return failure("meet.notAllowed");
  // Meet people off for a supervised teen: they can't ask anyone, and nobody can ask them (told as any refusal is).
  if (!(await meetAllowed(actor))) return failure("family.meetOff");
  if (!(await meetAllowed(toId))) return failure("meet.notAllowed");
  if (await isContact(actor, toId)) return failure("meet.alreadyContacts");
  // Strangers can ask only people who are open to everyone, or who share a friend with them.
  const theirs = (await meetOf(toId)).visibility;
  const theirContacts = await contactListOf(toId);
  const sharesFriend = (await contactListOf(actor)).some((id) => theirContacts.includes(id));
  if (theirs === "nobody" || (theirs === "contacts" && !sharesFriend)) return failure("meet.notAllowed");
  const note = (typeof rawNote === "string" ? rawNote : "").trim();
  if (note.length > M.NOTE_MAX) return failure("meet.noteTooLong", { max: M.NOTE_MAX });
  // The checks on earlier requests and the insert are one write, so two requests can't both pass the limits.
  const id = randomUUID();
  const refused = await tx(async (): Promise<Failure | null> => {
    const pair = await all<{ from_id: string; status: string; updated_at: number }>(
      "SELECT from_id, status, updated_at FROM connections WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?) ORDER BY created_at DESC",
      [actor, toId, toId, actor],
    );
    if (pair.some((p) => p.status === "pending" && p.from_id === actor)) return failure("meet.alreadyRequested");
    if (pair.some((p) => p.status === "pending")) return failure("meet.theyAskedYou");
    if (pair.some((p) => p.status === "declined" && p.updated_at > Date.now() - M.HIDE_DAYS * DAY)) return failure("meet.declinedRecently", { days: M.HIDE_DAYS });
    const day = Date.now() - DAY;
    const sentToday = await countOf("SELECT count(*) AS n FROM connections WHERE from_id = ? AND created_at > ?", [actor, day]);
    if (sentToday >= M.MAX_PER_DAY) return failure("meet.tooManyToday", { max: M.MAX_PER_DAY });
    const open = await countOf("SELECT count(*) AS n FROM connections WHERE from_id = ? AND status = 'pending'", [actor]);
    if (open >= M.MAX_OUTGOING) return failure("meet.tooManyPending", { max: M.MAX_OUTGOING });

    const now = Date.now();
    await run("INSERT INTO connections (id, from_id, to_id, note, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', ?, ?)", [id, actor, toId, note, now, now]);
    return null;
  });
  if (refused) return refused;
  notifyRecipient(toId);
  const doc = await readDoc(toId);
  if (doc?.settings.notifications.messages) {
    const lang = parseLang(doc.settings.language);
    void pushToUser(toId, {
      title: t(lang, "meet.push.title", { name: (await userRow(actor))?.name ?? "" }),
      body: note || t(lang, "meet.push.body"),
      tag: `request-${actor}`,
      url: "/people",
    });
  }
  return { ok: true, requestId: id };
}

// The recipient answers: accept starts the chat (with the note as its first line), decline is quiet, block also
// blocks. Only the recipient can answer, and only while it is still pending.
export function answerRequest(actor: string, requestId: string, action: "accept" | "decline" | "block"): Promise<{ ok: true; chatId: string | null } | Failure> {
  // The request is read, then answered, as one write: a second answer finds it no longer pending.
  return tx(async (): Promise<{ ok: true; chatId: string | null } | Failure> => {
    const row = await one<RequestRow>("SELECT * FROM connections WHERE id = ? AND to_id = ? AND status = 'pending'", [requestId, actor]);
    if (!row) return failure("meet.requestGone");
    const now = Date.now();
    if (action === "block") {
      await commitOp(actor, { type: "block", userId: row.from_id, value: true }, "meet");
      await run("UPDATE connections SET status = 'declined', updated_at = ? WHERE id = ?", [now, requestId]);
      notifyRecipient(row.from_id);
      notifyRecipient(actor);
      return { ok: true, chatId: null };
    }
    if (action === "decline") {
      await run("UPDATE connections SET status = 'declined', updated_at = ? WHERE id = ?", [now, requestId]);
      notifyRecipient(actor);
      return { ok: true, chatId: null };
    }
    if ((await isBlocked(actor, row.from_id)) || (await isBlocked(row.from_id, actor))) return failure("meet.notAllowed");
    if (!(await meetAllowed(actor))) return failure("family.meetOff");
    // Accepting is this person's yes, so the chat is an ordinary one for them, never a message request
    // (lib/server/screening.ts), and one already waiting as a request stops waiting.
    const chatId = await ensureDirectChat(row.from_id, actor, true);
    await endScreen(actor, chatId);
    if (row.note && (await isMember(chatId, row.from_id))) {
      const message: Message = {
        id: randomUUID(),
        chatId,
        senderId: row.from_id,
        kind: "text",
        body: row.note,
        meta: {},
        replyToId: null,
        forwarded: false,
        createdAt: now,
        ticks: "sent",
        starred: false,
        deleted: false,
        edited: false,
        reactions: {},
      };
      await commitOp(row.from_id, { type: "insert", message, bumpUnread: true }, "meet");
    }
    await run("UPDATE connections SET status = 'accepted', updated_at = ? WHERE id = ?", [now, requestId]);
    notifyRecipient(row.from_id);
    notifyRecipient(actor);
    return { ok: true, chatId };
  });
}

// The person who asked takes the request back.
export function cancelRequest(actor: string, requestId: string): Promise<{ ok: true } | Failure> {
  return tx(async () => {
    const row = await one<{ to_id: string }>("SELECT to_id FROM connections WHERE id = ? AND from_id = ? AND status = 'pending'", [requestId, actor]);
    if (!row) return failure("meet.requestGone");
    await run("UPDATE connections SET status = 'cancelled', updated_at = ? WHERE id = ?", [Date.now(), requestId]);
    notifyRecipient(row.to_id);
    return { ok: true as const };
  });
}

// "Not now": leaves this person out of Meet people for 30 days, without telling them anything.
export async function hideSuggestion(actor: string, otherId: string): Promise<{ ok: true } | Failure> {
  if (!(await userRow(otherId)) || otherId === actor) return failure("meet.notFound");
  await run(
    "INSERT INTO meet_hidden (user_id, other_id, until) VALUES (?, ?, ?) ON CONFLICT (user_id, other_id) DO UPDATE SET until = EXCLUDED.until",
    [actor, otherId, Date.now() + M.HIDE_DAYS * DAY],
  );
  return { ok: true };
}

// The Meet data a person can download with their other data (lib/server/export.ts).
export async function meetExport(userId: string) {
  const profile = await meetOf(userId);
  const requests = await all<{ from_id: string; to_id: string; note: string; status: string; created_at: number; updated_at: number }>(
    "SELECT from_id, to_id, note, status, created_at, updated_at FROM connections WHERE from_id = ? OR to_id = ? ORDER BY created_at",
    [userId, userId],
  );
  return { profile, requests };
}

import { randomInt, randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { sha256, takeAttempt } from "./security";
import { userFor, userRow } from "./accounts";
import { readDoc } from "./docs";
import { pushToUser } from "./push";
import { statusRule } from "./status-audience";
import { statusAudienceChanged } from "./statuses";
import { addApproved, applySettings, chatOps, chatRow, endScreen, ensureDirectChat, insertLine, isBlocked, memberIds, send, systemMessage, withLine, type Line } from "./engine";
import { familyRoleOf, supervisionOf, supervisionsOf } from "./family-rules";
import { failure, type Failure } from "../i18n/errors";
import { isTimeZone } from "../i18n/format";
import { parseLang } from "../i18n/languages";
import { t } from "../i18n";
import { notice, noticeText } from "../notices";
import {
  DEFAULT_FAMILY_RULES,
  FAMILY_CODE_MS,
  FAMILY_END_WAIT_MS,
  FAMILY_GROUP_MARKS,
  cleanFamilyRules,
  familySettings,
  readFamilyRules,
  type FamilyAsk,
  type FamilyLink,
  type FamilyPerson,
  type FamilyRules,
  type FamilyView,
} from "../family";
import type { Message } from "../types";

// Family supervision on the server: linking a teen's account to a parent's, the parent's rules, the requests that wait
// for the parent's yes, the alerts the parent gets, and ending a link. What the rules are, and what they mean for the teen,
// is in lib/family.ts; where each rule is applied, see lib/server/family-rules.ts and the gates in lib/server/contacts.ts.
//
// The alerts are system lines in the parent and teen's one-to-one chat, written here as notices (lib/notices.ts), so each
// reads them in their own language. Both see every line: the teen reads what the parent was told. They say what happened
// and how many people a group has, never a message, a name in a group, or a group's name (an encrypted group's name is
// sealed, and the server doesn't know it).

type Result = { ok: true } | Failure;

interface LinkRow {
  teen_id: string;
  parent_id: string;
  state: string;
  rules: string;
  created_at: number;
  confirmed_at: number | null;
  end_asked_at: number | null;
  zone: string | null;
}

interface AskRow {
  id: string;
  teen_id: string;
  kind: string;
  from_id: string;
  chat_id: string;
  key_envelope: string | null;
  created_at: number;
}

// A link waiting for the parent's confirmation is let go after a week, as a request to end one is.
const PENDING_MS = FAMILY_END_WAIT_MS;
// How many held messages are kept per chat: the newest. Someone writing on and on to a teen who can't see it yet doesn't
// fill the database.
const HELD_MAX = 200;
// Wrong codes: ten tries in fifteen minutes per account.
const CODE_TRIES = 10;
const CODE_WINDOW_MS = 15 * 60_000;

// A row whose rules no longer hold, though the sweep hasn't removed it yet: a week past the teen's request to end it, or a
// week waiting for the parent.
function over(row: LinkRow, now = Date.now()): boolean {
  if (row.state === "active") return row.end_asked_at !== null && row.end_asked_at + FAMILY_END_WAIT_MS <= now;
  return row.created_at + PENDING_MS <= now;
}

async function firstName(userId: string): Promise<string> {
  return (await userRow(userId))?.name.split(" ")[0] ?? "";
}

async function personFor(viewer: string, id: string): Promise<FamilyPerson> {
  const u = await userFor(viewer, id);
  return { id, name: u?.name ?? "", handle: u?.handle ?? "", hue: u?.hue ?? 0, photo: u?.photo ?? "" };
}

async function linkView(viewer: string, row: LinkRow): Promise<FamilyLink> {
  const waiting = Number((await one<{ n: number }>("SELECT count(*) AS n FROM family_asks WHERE teen_id = ?", [row.teen_id]))?.n ?? 0);
  return {
    state: row.state === "active" ? "active" : "pending",
    parent: await personFor(viewer, row.parent_id),
    teen: await personFor(viewer, row.teen_id),
    rules: readFamilyRules(row.rules),
    since: row.confirmed_at,
    endAskedAt: row.end_asked_at,
    waiting,
  };
}

// This account's side of family supervision, for its state (lib/server/projection.ts) and each change to it.
export async function familyOf(userId: string): Promise<FamilyView | null> {
  const mine = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ?", [userId]);
  if (mine && !over(mine)) return { role: "teen", link: await linkView(userId, mine) };
  const rows = (await all<LinkRow>("SELECT * FROM family_links WHERE parent_id = ? ORDER BY created_at", [userId])).filter((r) => !over(r));
  if (rows.length === 0) return null;
  const links: FamilyLink[] = [];
  for (const r of rows) links.push(await linkView(userId, r));
  return { role: "parent", links };
}

// Each person's screens get their side again.
async function tell(...ids: string[]) {
  for (const id of new Set(ids)) await send(id, [{ type: "family", family: await familyOf(id) }]);
}

async function liveLink(teen: string, parent?: string): Promise<LinkRow | null> {
  const row = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ?", [teen]);
  if (!row || row.state !== "active" || over(row) || (parent !== undefined && row.parent_id !== parent)) return null;
  return row;
}

// ----- The lines in the parent and teen's chat -----

// One line, worded for each: `line(true)` is what the teen reads, `line(false)` the parent. `alert` marks something the
// parent should hear about now: it counts as unread for them and sends them a push while Parley is closed.
async function familyLine(teen: string, parent: string, line: (forTeen: boolean) => Line, alert: boolean) {
  const chatId = await ensureDirectChat(parent, teen, true);
  const base = systemMessage(chatId, teen, line(false));
  await insertLine(parent, chatId, base, alert);
  await insertLine(teen, chatId, withLine(base, line(true)), false);
  if (alert) await pushParent(parent, chatId, line(false));
}

async function pushParent(parent: string, chatId: string, line: Line) {
  const doc = await readDoc(parent);
  if (!doc?.settings.notifications.messages) return;
  const lang = parseLang(doc.settings.language);
  void pushToUser(parent, { title: t(lang, "settings.family.alertTitle"), body: noticeText(lang, notice(line.key, line.vars), "", false), tag: `family-${chatId}`, url: `/chats/${chatId}` });
}

// The line about the teen, worded for each side: the parent reads "{teen} …", the teen "{parent} was told you …".
async function aboutTeen(teen: string, parent: string, key: Line["key"], teenKey: Line["key"], vars: Record<string, number> = {}, alert = true) {
  const teenName = await firstName(teen);
  const parentName = await firstName(parent);
  await familyLine(teen, parent, (forTeen) => (forTeen ? { key: teenKey, vars: { ...vars, parent: parentName } } : { key, vars: { ...vars, teen: teenName } }), alert);
}

// ----- Linking -----

// The parent's one-time code. Any code they had open stops working.
export async function startCode(parent: string): Promise<({ ok: true; code: string; expiresAt: number }) | Failure> {
  return tx(async (): Promise<({ ok: true; code: string; expiresAt: number }) | Failure> => {
    if ((await familyRoleOf(parent)) === "teen") return failure("family.teenCantSupervise");
    const now = Date.now();
    await run("DELETE FROM family_codes WHERE parent_id = ? OR expires_at < ?", [parent, now]);
    let code = "";
    do {
      code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    } while (await one("SELECT 1 FROM family_codes WHERE code_hash = ?", [sha256(code)]));
    const expiresAt = now + FAMILY_CODE_MS;
    await run("INSERT INTO family_codes (code_hash, parent_id, created_at, expires_at) VALUES (?, ?, ?, ?)", [sha256(code), parent, now, expiresAt]);
    return { ok: true, code, expiresAt };
  });
}

export async function cancelCode(parent: string): Promise<void> {
  await run("DELETE FROM family_codes WHERE parent_id = ?", [parent]);
}

async function codeOwner(code: unknown): Promise<string | null> {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
  const row = await one<{ parent_id: string }>("SELECT parent_id FROM family_codes WHERE code_hash = ? AND expires_at > ?", [sha256(code), Date.now()]);
  return row?.parent_id ?? null;
}

// Why this account can't join the code's family, or null when it can. A wrong code, one that ran out, and one from someone
// either side has blocked all read the same, so a code says nothing about whose it is.
async function joinProblem(teen: string, parent: string | null): Promise<Failure | null> {
  if (!parent) return failure("family.codeWrong");
  if (parent === teen) return failure("family.ownCode");
  const role = await familyRoleOf(teen);
  if (role === "teen") return failure("family.alreadySupervised");
  if (role === "parent") return failure("family.parentCantJoin");
  if ((await isBlocked(teen, parent)) || (await isBlocked(parent, teen))) return failure("family.codeWrong");
  return null;
}

// Who a code belongs to, for the teen to see before they say yes. Each try counts against the limit.
export async function checkCode(teen: string, code: unknown): Promise<({ ok: true; parent: FamilyPerson }) | Failure> {
  if (!(await takeAttempt(`family-code:${teen}`, CODE_TRIES, CODE_WINDOW_MS))) return failure("family.tooManyTries");
  const parent = await codeOwner(code);
  const problem = await joinProblem(teen, parent);
  if (problem) return problem;
  return { ok: true, parent: await personFor(teen, parent!) };
}

// The teen says yes to the code's family. The link waits for the parent to confirm; the code is used up.
export async function joinWithCode(teen: string, code: unknown, zone: string | null): Promise<Result> {
  if (!(await takeAttempt(`family-code:${teen}`, CODE_TRIES, CODE_WINDOW_MS))) return failure("family.tooManyTries");
  return tx(async (): Promise<Result> => {
    const parent = await codeOwner(code);
    const problem = await joinProblem(teen, parent);
    if (problem) return problem;
    await run("DELETE FROM family_codes WHERE parent_id = ?", [parent]);
    await run("INSERT INTO family_links (teen_id, parent_id, state, rules, created_at, zone) VALUES (?, ?, 'pending', ?, ?, ?)", [
      teen,
      parent,
      JSON.stringify(DEFAULT_FAMILY_RULES),
      Date.now(),
      zone && isTimeZone(zone) ? zone : null,
    ]);
    await tell(teen, parent!);
    return { ok: true };
  });
}

// The teen takes back a link the parent hasn't confirmed yet.
export async function withdrawJoin(teen: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ? AND state = 'pending'", [teen]);
    if (!row) return { ok: true };
    await run("DELETE FROM family_links WHERE teen_id = ?", [teen]);
    await tell(teen, row.parent_id);
    return { ok: true };
  });
}

// The parent confirms the teen who used their code, or says it isn't their teen. From the confirmation the rules hold: the
// teen's locked settings take the rules' values, and the two get a chat for the alerts, if they had none.
export async function confirmLink(parent: string, teen: string, yes: boolean): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ? AND parent_id = ?", [teen, parent]);
    if (!row || over(row)) return failure("family.gone");
    if (row.state === "active") return { ok: true };
    if (!yes) {
      await run("DELETE FROM family_links WHERE teen_id = ?", [teen]);
      await tell(teen, parent);
      return { ok: true };
    }
    const statusBefore = await statusRule(teen);
    await run("UPDATE family_links SET state = 'active', confirmed_at = ? WHERE teen_id = ?", [Date.now(), teen]);
    const chatId = await ensureDirectChat(parent, teen, true);
    // A chat that was waiting as a request, either way, stops waiting: they're family.
    await endScreen(teen, chatId);
    await endScreen(parent, chatId);
    await applyRules(teen, readFamilyRules(row.rules), statusBefore);
    await tell(teen, parent);
    await aboutTeen(teen, parent, "family.started", "family.startedTeen", {}, false);
    return { ok: true };
  });
}

// The teen's settings as the rules hold them, and their status updates shown again to whoever the rules now allow.
async function applyRules(teen: string, rules: FamilyRules, statusBefore: Awaited<ReturnType<typeof statusRule>>) {
  await applySettings(teen, familySettings(rules));
  await statusAudienceChanged(teen, statusBefore);
}

// One "changed your family settings" line every few minutes at most: a parent setting things up flips several at once.
const rulesLineAt = new Map<string, number>();
const RULES_LINE_GAP_MS = 5 * 60_000;

export async function setRules(parent: string, teen: string, raw: unknown): Promise<Result> {
  const rules = cleanFamilyRules(raw);
  if (!rules) return failure("family.rulesUnavailable");
  return tx(async (): Promise<Result> => {
    const row = await liveLink(teen, parent);
    if (!row) return failure("family.gone");
    if (JSON.stringify(readFamilyRules(row.rules)) === JSON.stringify(rules)) return { ok: true };
    const statusBefore = await statusRule(teen);
    await run("UPDATE family_links SET rules = ? WHERE teen_id = ?", [JSON.stringify(rules), teen]);
    await applyRules(teen, rules, statusBefore);
    await tell(teen, parent);
    const now = Date.now();
    if (now - (rulesLineAt.get(teen) ?? 0) > RULES_LINE_GAP_MS) {
      rulesLineAt.set(teen, now);
      await aboutTeen(teen, parent, "family.changed", "family.changedTeen", {}, false);
    }
    return { ok: true };
  });
}

// The teen's browser says which time zone its clock is in, so quiet hours fall at the right hours on the server too.
export async function setZone(teen: string, zone: unknown): Promise<void> {
  if (!isTimeZone(zone)) return;
  await run("UPDATE family_links SET zone = ? WHERE teen_id = ? AND (zone IS NULL OR zone <> ?)", [zone, teen, zone]);
}

// ----- Ending a link -----

// The teen asks to end it. The parent is told; it ends a week from now, or as soon as the parent agrees.
export async function askToEnd(teen: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await liveLink(teen);
    if (!row) return failure("family.gone");
    if (row.end_asked_at !== null) return { ok: true };
    await run("UPDATE family_links SET end_asked_at = ? WHERE teen_id = ?", [Date.now(), teen]);
    await tell(teen, row.parent_id);
    await aboutTeen(teen, row.parent_id, "family.endAsked", "family.endAskedTeen");
    return { ok: true };
  });
}

// The teen changes their mind before it ends.
export async function keepLink(teen: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await liveLink(teen);
    if (!row) return failure("family.gone");
    if (row.end_asked_at === null) return { ok: true };
    await run("UPDATE family_links SET end_asked_at = NULL WHERE teen_id = ?", [teen]);
    await tell(teen, row.parent_id);
    await aboutTeen(teen, row.parent_id, "family.endKept", "family.endKeptTeen", {}, false);
    return { ok: true };
  });
}

// The parent ends it, at once (agreeing to the teen's request is the same).
export async function endByParent(parent: string, teen: string): Promise<Result> {
  return tx(async (): Promise<Result> => {
    const row = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ? AND parent_id = ?", [teen, parent]);
    if (!row) return { ok: true };
    await endLink(row);
    return { ok: true };
  });
}

// Ends a link. The teen's settings stay as they are, now theirs to change. Message requests still waiting for the parent go
// to the teen as ordinary message requests, as they would have without supervision; ones the parent said no to stay
// closed, and group adds still waiting are dropped (whoever added the teen was already told they couldn't).
async function endLink(row: LinkRow) {
  const teen = row.teen_id;
  const parent = row.parent_id;
  const active = row.state === "active";
  const statusBefore = active ? await statusRule(teen) : null;
  const held = active ? await all<{ chat_id: string }>("SELECT chat_id FROM chat_members WHERE user_id = ? AND screen = 'held'", [teen]) : [];
  for (const h of held) await releaseHeld(teen, h.chat_id);
  await run("DELETE FROM family_asks WHERE teen_id = ?", [teen]);
  await run("DELETE FROM family_marks WHERE teen_id = ?", [teen]);
  await run("DELETE FROM family_links WHERE teen_id = ?", [teen]);
  if (statusBefore) await statusAudienceChanged(teen, statusBefore);
  await tell(teen, parent);
  if (active) await aboutTeen(teen, parent, "family.ended", "family.endedTeen", {}, false);
}

// Links a week past the teen's request to end them, and ones the parent never confirmed: run by the scheduler. The rules
// already stopped at the week (family-rules.ts LIVE_LINK); this tidies up and tells both people.
export async function sweepFamily(): Promise<void> {
  const now = Date.now();
  await run("DELETE FROM family_codes WHERE expires_at < ?", [now]);
  const rows = await all<LinkRow>(
    "SELECT * FROM family_links WHERE (state = 'active' AND end_asked_at IS NOT NULL AND end_asked_at <= ?) OR (state <> 'active' AND created_at <= ?)",
    [now - FAMILY_END_WAIT_MS, now - PENDING_MS],
  );
  for (const row of rows) {
    try {
      await tx(async () => {
        const fresh = await one<LinkRow>("SELECT * FROM family_links WHERE teen_id = ?", [row.teen_id]);
        if (fresh && over(fresh)) await endLink(fresh);
      });
    } catch (err) {
      console.error("ending a family link", err);
    }
  }
}

// ----- Requests that wait for the parent -----

// Someone new started a chat with a supervised teen whose rules want the parent's yes. The chat waits (the teen isn't sent
// it), the parent is asked, and both are told in their chat. Who wrote shows only on the parent's Family screen, where they
// decide.
export async function heldChat(teen: string, from: string, chatId: string): Promise<void> {
  const sup = await supervisionOf(teen);
  if (!sup) return;
  const made = await one("INSERT INTO family_asks (id, teen_id, kind, from_id, chat_id, created_at) VALUES (?, ?, 'message', ?, ?, ?) ON CONFLICT (teen_id, kind, chat_id) DO NOTHING RETURNING id", [
    randomUUID(),
    teen,
    from,
    chatId,
    Date.now(),
  ]);
  if (!made) return;
  await tell(teen, sup.parentId);
  await aboutTeen(teen, sup.parentId, "family.askMessage", "family.askMessageTeen");
}

// A message in a held chat, kept as the teen's own copy until the parent decides.
export async function holdMessage(teen: string, chatId: string, message: Message): Promise<void> {
  await run("INSERT INTO family_held (teen_id, chat_id, id, json, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (teen_id, id) DO NOTHING", [teen, chatId, message.id, JSON.stringify(message), message.createdAt]);
  await run(
    "DELETE FROM family_held WHERE teen_id = ? AND chat_id = ? AND id NOT IN (SELECT id FROM family_held WHERE teen_id = ? AND chat_id = ? ORDER BY created_at DESC LIMIT ?)",
    [teen, chatId, teen, chatId, HELD_MAX],
  );
}

// A held chat goes to the teen as a message request, with what was written in it. The teen then decides as with any request.
// Also used when the teen opens a chat with that person themselves (lib/server/engine.ts createDirect), which they may.
export async function releaseHeld(teen: string, chatId: string): Promise<void> {
  const other = (await memberIds(chatId)).find((id) => id !== teen) ?? "";
  const rows = await all<{ json: string }>("SELECT json FROM family_held WHERE teen_id = ? AND chat_id = ? ORDER BY created_at", [teen, chatId]);
  await run("UPDATE chat_members SET screen = 'request', screen_by = ?, screen_at = ? WHERE chat_id = ? AND user_id = ? AND screen IN ('held', 'declined')", [other, Date.now(), chatId, teen]);
  await run("DELETE FROM family_held WHERE teen_id = ? AND chat_id = ?", [teen, chatId]);
  const asked = await one<{ id: string }>("DELETE FROM family_asks WHERE teen_id = ? AND kind = 'message' AND chat_id = ? RETURNING id", [teen, chatId]);
  await send(teen, await chatOps(teen, chatId, rows.map((r) => JSON.parse(r.json) as Message)));
  if (asked) {
    const sup = await supervisionOf(teen);
    if (sup) await tell(teen, sup.parentId);
  }
}

// Someone added a supervised teen to a group under "approve": the parent is asked. `keyEnvelope` is an encrypted group's
// key as it came for the teen's devices, kept for when the teen is added.
export async function groupAsk(teen: string, adder: string, chatId: string, keyEnvelope: string | null): Promise<void> {
  const sup = await supervisionOf(teen);
  if (!sup) return;
  // Asked again for the same group: the newest adder and key stand, and the parent isn't told twice.
  if (await one("SELECT 1 FROM family_asks WHERE teen_id = ? AND kind = 'group' AND chat_id = ?", [teen, chatId])) {
    await run("UPDATE family_asks SET from_id = ?, key_envelope = ? WHERE teen_id = ? AND kind = 'group' AND chat_id = ?", [adder, keyEnvelope, teen, chatId]);
    return;
  }
  await run("INSERT INTO family_asks (id, teen_id, kind, from_id, chat_id, key_envelope, created_at) VALUES (?, ?, 'group', ?, ?, ?, ?)", [randomUUID(), teen, adder, chatId, keyEnvelope, Date.now()]);
  await tell(teen, sup.parentId);
  await aboutTeen(teen, sup.parentId, "family.askGroup", "family.askGroupTeen", { count: (await memberIds(chatId)).length });
}

// What waits for the parent's yes or no, oldest first.
export async function asksFor(parent: string, teen: string): Promise<({ ok: true; asks: FamilyAsk[] }) | Failure> {
  if (!(await liveLink(teen, parent))) return failure("family.gone");
  const rows = await all<AskRow>("SELECT * FROM family_asks WHERE teen_id = ? ORDER BY created_at", [teen]);
  const asks: FamilyAsk[] = [];
  for (const r of rows) {
    const kind = r.kind === "group" ? "group" : "message";
    asks.push({ id: r.id, kind, from: await personFor(parent, r.from_id), members: kind === "group" ? (await memberIds(r.chat_id)).length : 0, at: r.created_at });
  }
  return { ok: true, asks };
}

// The lines that say how the parent decided, for the parent and for the teen.
const DECIDED: Record<"message" | "group", Record<"yes" | "no", [Line["key"], Line["key"]]>> = {
  message: { yes: ["family.allowedMessage", "family.allowedMessageTeen"], no: ["family.declinedMessage", "family.declinedMessageTeen"] },
  group: { yes: ["family.allowedGroup", "family.allowedGroupTeen"], no: ["family.declinedGroup", "family.declinedGroupTeen"] },
};

// The parent's yes or no. Yes to a message: the teen gets it as a message request, and decides. No: nothing of it reaches the
// teen, and that person's chat stays closed to them unless the teen opens it themselves. Yes to a group: the teen is added,
// as whoever added them would have; no: they aren't.
export async function decideAsk(parent: string, askId: unknown, yes: boolean): Promise<Result> {
  if (typeof askId !== "string") return failure("family.askGone");
  return tx(async (): Promise<Result> => {
    const ask = await one<AskRow>("SELECT * FROM family_asks WHERE id = ?", [askId]);
    if (!ask) return failure("family.askGone");
    const teen = ask.teen_id;
    if (!(await liveLink(teen, parent))) return failure("family.gone");
    await run("DELETE FROM family_asks WHERE id = ?", [ask.id]);
    if (ask.kind === "message") {
      if (yes) {
        await releaseHeld(teen, ask.chat_id);
      } else {
        await run("UPDATE chat_members SET screen = 'declined' WHERE chat_id = ? AND user_id = ? AND screen = 'held'", [ask.chat_id, teen]);
        await run("DELETE FROM family_held WHERE teen_id = ? AND chat_id = ?", [teen, ask.chat_id]);
      }
    } else if (yes) {
      const added = await addApproved(ask.from_id, ask.chat_id, teen, ask.key_envelope);
      if (!added) {
        await tell(teen, parent);
        return failure("family.askGone");
      }
    }
    await tell(teen, parent);
    const [key, teenKey] = DECIDED[ask.kind === "group" ? "group" : "message"][yes ? "yes" : "no"];
    await aboutTeen(teen, parent, key, teenKey, {}, false);
    return { ok: true };
  });
}

// ----- Alerts about what happens to the teen -----

// A message request reached a supervised teen (a chat someone outside their contacts started, which they decide about).
export async function requestArrived(teen: string): Promise<void> {
  const sup = await supervisionOf(teen);
  if (sup) await aboutTeen(teen, sup.parentId, "family.request", "family.requestTeen");
}

// The highest of the marks (30, 100, 250) a group of this size has reached; 0 below the first.
function markFor(size: number): number {
  let mark = 0;
  for (const m of FAMILY_GROUP_MARKS) if (size >= m) mark = m;
  return mark;
}

// Who joined and who left a group, just after the change: a supervised teen joining or leaving is told to their parent with
// the group's size, and a group a supervised teen is in that grows past 30, 100 or 250 people is too, once for each mark.
export async function membersChanged(chatId: string, joined: string[], left: { id: string; how: "left" | "removed" }[] = []): Promise<void> {
  const row = await chatRow(chatId);
  if (!row || row.kind !== "group") return;
  const members = await memberIds(chatId);
  const size = members.length;
  const sups = await supervisionsOf([...members, ...left.map((l) => l.id)]);
  if (sups.size === 0) return;
  const joinedSet = new Set(joined);
  for (const l of left) {
    const sup = sups.get(l.id);
    if (!sup) continue;
    await run("DELETE FROM family_marks WHERE teen_id = ? AND chat_id = ?", [l.id, chatId]);
    await aboutTeen(l.id, sup.parentId, l.how === "removed" ? "family.removedGroup" : "family.leftGroup", l.how === "removed" ? "family.removedGroupTeen" : "family.leftGroupTeen", { count: size + 1 });
  }
  for (const teen of members) {
    const sup = sups.get(teen);
    if (!sup) continue;
    const mark = markFor(size);
    if (joinedSet.has(teen)) {
      // A teen who joins a large group hears of its size in the joining line, so the marks it has already passed are noted
      // without a line of their own.
      await run("INSERT INTO family_marks (teen_id, chat_id, mark) VALUES (?, ?, ?) ON CONFLICT (teen_id, chat_id) DO UPDATE SET mark = EXCLUDED.mark", [teen, chatId, mark]);
      await aboutTeen(teen, sup.parentId, "family.inGroup", "family.inGroupTeen", { count: size });
      continue;
    }
    // A group that was already past a mark before the parent started supervising, with no mark kept yet, counts from its size
    // before this change, so only a mark crossed now is told.
    const kept = await one<{ mark: number }>("SELECT mark FROM family_marks WHERE teen_id = ? AND chat_id = ?", [teen, chatId]);
    const before = kept ? Number(kept.mark) : markFor(size - joined.length);
    if (mark > before) {
      await run("INSERT INTO family_marks (teen_id, chat_id, mark) VALUES (?, ?, ?) ON CONFLICT (teen_id, chat_id) DO UPDATE SET mark = EXCLUDED.mark", [teen, chatId, mark]);
      await aboutTeen(teen, sup.parentId, "family.groupSize", "family.groupSizeTeen", { size: mark });
    } else if (!kept) {
      await run("INSERT INTO family_marks (teen_id, chat_id, mark) VALUES (?, ?, ?) ON CONFLICT (teen_id, chat_id) DO NOTHING", [teen, chatId, before]);
    }
  }
}

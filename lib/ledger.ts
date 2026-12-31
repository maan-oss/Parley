import type { Id, Message } from "./types";

// Who owes who, worked out on this device from the bills and payments people sent each other (meta.bill, meta.billPaid, meta.paid;
// data/Ledger.kt is the app's, e2e/ledger-cases.json holds both to the same answers). Parley's server never has any of it.
//
// Each pair of people has one running balance in each currency, through every chat they share. A bill's shares are owed to whoever paid
// it. A payment pays off the oldest shares first, so a part payment shows on the bill it went to; "Mark as paid" on a bill pays what is
// left of that one share. When a pair is even, everything between them is settled.

export interface MoneyIn {
  id: Id;
  chatId: Id;
  at: number;
  by: Id;
  bill?: { what: string; cents: number; cur: string; ids: Id[]; shares: number[] };
  // A share of a bill said to be paid, in full.
  mark?: { bill: Id; who: Id };
  paid?: { from: Id; to: Id; cents: number; cur: string };
  // An entry taken back by whoever made it.
  off?: Id;
}

export interface Share {
  bill: Id;
  from: Id;
  to: Id;
  cents: number;
  left: number;
}

// One line of the log between two people. `cents` is what it changed and `after` where that left them: above zero, `b` owes `a`.
export interface LedgerLine {
  id: Id;
  chatId: Id;
  at: number;
  by: Id;
  paid: boolean;
  what: string;
  total: number;
  cents: number;
  after: number;
}

export interface Pair {
  a: Id;
  b: Id;
  cur: string;
  net: number;
  // Paid back since they were last even: how far round the ring goes.
  back: number;
  at: number;
  lines: LedgerLine[];
}

export interface Ledger {
  pairs: Pair[];
  shares: Map<Id, Share[]>;
  // Entries taken back.
  gone: Set<Id>;
}

export function ledger(items: readonly MoneyIn[]): Ledger {
  const gone = new Set<Id>();
  const by = new Map(items.map((x) => [x.id, x]));
  for (const x of items) if (x.off && by.get(x.off)?.by === x.by) gone.add(x.off);
  const bills = new Map(items.filter((x) => x.bill && !gone.has(x.id)).map((x) => [x.id, x]));
  // A mark can't come before its bill, whatever two phones' clocks say.
  const when = (x: MoneyIn) => (x.mark ? Math.max(x.at, (bills.get(x.mark.bill)?.at ?? 0) + 1) : x.at);
  const order = items.filter((x) => !gone.has(x.id) && !x.off).sort((x, y) => when(x) - when(y) || (x.id < y.id ? -1 : 1));
  const pairs = new Map<string, Pair & { open: Share[] }>();
  const shares = new Map<Id, Share[]>();
  const pairOf = (x: Id, y: Id, cur: string) => {
    const [a, b] = x < y ? [x, y] : [y, x];
    const key = `${a} ${b} ${cur}`;
    let p = pairs.get(key);
    if (!p) pairs.set(key, (p = { a, b, cur, net: 0, back: 0, at: 0, lines: [], open: [] }));
    return p;
  };
  // `to` is owed `cents` more by `from`; less, for a payment.
  const move = (x: MoneyIn, from: Id, to: Id, cur: string, cents: number, paid: boolean, what: string, total: number) => {
    const p = pairOf(from, to, cur);
    const was = p.net;
    const change = p.a === to ? cents : -cents;
    p.net += change;
    if (p.net === 0 || Math.sign(p.net) !== Math.sign(was)) p.back = 0;
    else if (paid && Math.abs(p.net) < Math.abs(was)) p.back += Math.abs(cents);
    p.at = x.at;
    p.lines.push({ id: x.id, chatId: x.chatId, at: x.at, by: x.by, paid, what, total, cents: change, after: p.net });
    if (p.net === 0) {
      for (const s of p.open) s.left = 0;
      p.open = [];
    }
  };
  for (const x of order) {
    if (x.bill) {
      const { ids, shares: parts, cur, what, cents } = x.bill;
      const mine: Share[] = [];
      shares.set(x.id, mine);
      ids.slice(1).forEach((id, i) => {
        const part = parts[i + 1];
        if (part <= 0) return;
        const s: Share = { bill: x.id, from: id, to: ids[0], cents: part, left: part };
        mine.push(s);
        pairOf(id, ids[0], cur).open.push(s);
        move(x, id, ids[0], cur, part, false, what, cents);
      });
    } else if (x.mark) {
      const bill = bills.get(x.mark.bill);
      const s = shares.get(x.mark.bill)?.find((q) => q.from === x.mark!.who);
      if (!bill || !s || s.left <= 0 || (x.by !== s.from && x.by !== s.to && x.by !== bill.by)) continue;
      const left = s.left;
      s.left = 0;
      move(x, s.from, s.to, bill.bill!.cur, -left, true, bill.bill!.what, left);
    } else if (x.paid) {
      const { from, to, cents, cur } = x.paid;
      let rest = cents;
      const p = pairOf(from, to, cur);
      for (const s of p.open) {
        if (s.from !== from || s.left <= 0) continue;
        const n = Math.min(rest, s.left);
        s.left -= n;
        rest -= n;
        if (!rest) break;
      }
      move(x, from, to, cur, -cents, true, "", cents);
    }
  }
  return { pairs: [...pairs.values()].filter((p) => p.lines.length > 0).map(({ open, ...p }) => (void open, p)), shares, gone };
}

// ---------- From messages ----------

export const PERSON_OUTSIDE = /^x:[A-Za-z0-9-]{8,40}$/;
const CUR = /^[A-Z]{3}$/;
const sum = (list: readonly number[]) => list.reduce((x, n) => x + n, 0);
const whole = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) > 0;

// What a message says about money, if it is one that may say it: a chat's own people only (anyone in a group), by one of those it is
// between. People who aren't on Parley are only in the notes a person keeps for themselves.
export function moneyIn(m: Message, members: readonly Id[], group: boolean): MoneyIn | null {
  if (m.kind !== "text" || m.deleted) return null;
  const { bill, billPaid, paid, moneyOff } = m.meta;
  const base = { id: m.id, chatId: m.chatId, at: m.createdAt, by: m.senderId };
  const own = members.length === 1;
  const may = (id: Id) => typeof id === "string" && (PERSON_OUTSIDE.test(id) ? own : group || members.includes(id));
  if (moneyOff) return typeof moneyOff === "string" ? { ...base, off: moneyOff } : null;
  if (bill) {
    const { ids, cents, cur } = bill;
    if (!whole(cents) || !CUR.test(cur) || !Array.isArray(ids) || ids.length < 2 || ids.length > 20 || new Set(ids).size !== ids.length || !ids.every(may) || !ids.includes(m.senderId)) return null;
    const said = Array.isArray(bill.shares) && bill.shares.length === ids.length && bill.shares.every((n) => Number.isSafeInteger(n) && n >= 0) && sum(bill.shares) === cents ? bill.shares : null;
    const each = Math.floor(cents / ids.length);
    return { ...base, bill: { what: typeof bill.what === "string" ? bill.what.trim() : "", cents, cur, ids, shares: said ?? ids.map((_, i) => (i ? each : cents - each * (ids.length - 1))) } };
  }
  if (billPaid) return { ...base, mark: { bill: billPaid.bill, who: billPaid.who } };
  if (paid) return whole(paid.cents) && CUR.test(paid.cur) && paid.from !== paid.to && may(paid.from) && may(paid.to) && [paid.from, paid.to].includes(m.senderId) ? { ...base, paid: { from: paid.from, to: paid.to, cents: paid.cents, cur: paid.cur } } : null;
  return null;
}

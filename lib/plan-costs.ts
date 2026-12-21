// A plan's costs, split (components/parley/plan-costs.tsx shows them). Each person says what they paid in their own answer
// (lib/plans.ts, PlanAnswer.paid), so nobody writes over anyone else's; everything below is worked out from the answers, the
// same way in every browser.
//
// Who shares: everyone going, each with the people they bring (so someone coming with two pays for three). Before anyone has
// said they're going, it is shared between the people who paid. Each share is the total over the heads, in whole cents,
// the cents left over going one each to the largest fractions, so the shares always add up to the total exactly.
//
// Someone's balance is what they paid, less their share, plus what they have paid others back, less what others have paid
// them. Settling up then takes the fewest payments the simple way: the one owing most pays the one owed most, as much as
// either needs, and on to the next.

import { headsOf, type PlanAnswer } from "./plans";

export interface Transfer {
  from: string;
  to: string;
  cents: number;
}

export interface Split {
  total: number;
  // People sharing, counted with whoever they bring; 0 when nothing has been paid.
  heads: number;
  // What one head comes to (rounded down), for "each".
  each: number;
  // Each person's balance: above 0 they are owed, below 0 they owe.
  balance: Map<string, number>;
  transfers: Transfer[];
}

export function splitCosts(people: { who: string; answer: PlanAnswer }[]): Split {
  const paid = new Map<string, number>();
  for (const p of people) {
    const sum = (p.answer.paid ?? []).reduce((n, c) => n + c.cents, 0);
    if (sum) paid.set(p.who, sum);
  }
  const total = [...paid.values()].reduce((n, c) => n + c, 0);
  const balance = new Map<string, number>();
  if (total === 0) return { total: 0, heads: 0, each: 0, balance, transfers: [] };
  // A cost split with chosen people (PlanCost.with) is shared by them and whoever paid it, one head each; the rest go in
  // one pot shared by everyone going.
  const share = new Map<string, number>();
  const shareOut = (amount: number, sharing: { who: string; heads: number }[]) => {
    const heads = sharing.reduce((n, s) => n + s.heads, 0);
    if (!heads || !amount) return;
    // Largest remainder: floors first, then the cents left over to the biggest fractions (ties by who, the same everywhere).
    const exact = sharing.map((s) => ({ who: s.who, exact: (amount * s.heads) / heads }));
    let left = amount - exact.reduce((n, e) => n + Math.floor(e.exact), 0);
    const extra = new Set<string>();
    for (const e of [...exact].sort((a, b) => b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact)) || (a.who < b.who ? -1 : 1))) {
      if (left <= 0) break;
      extra.add(e.who);
      left--;
    }
    for (const e of exact) share.set(e.who, (share.get(e.who) ?? 0) + Math.floor(e.exact) + (extra.has(e.who) ? 1 : 0));
  };
  let pot = 0;
  for (const p of people)
    for (const c of p.answer.paid ?? []) {
      if (c.with?.length) shareOut(c.cents, [p.who, ...c.with.filter((w) => w !== p.who)].map((who) => ({ who, heads: 1 })));
      else pot += c.cents;
    }
  const going = people.filter((p) => p.answer.choice === "yes");
  const sharing = going.length ? going.map((p) => ({ who: p.who, heads: headsOf(p.answer) })) : [...paid.keys()].map((who) => ({ who, heads: 1 }));
  const heads = sharing.reduce((n, s) => n + s.heads, 0);
  shareOut(pot, sharing);
  const add = (who: string, n: number) => balance.set(who, (balance.get(who) ?? 0) + n);
  for (const [who, n] of paid) add(who, n);
  for (const [who, n] of share) add(who, -n);
  for (const p of people) for (const s of p.answer.settled ?? []) {
    add(p.who, s.cents);
    add(s.to, -s.cents);
  }
  const owing = [...balance].filter(([, n]) => n < 0).map(([who, n]) => ({ who, n: -n })).sort((a, b) => b.n - a.n || (a.who < b.who ? -1 : 1));
  const owed = [...balance].filter(([, n]) => n > 0).map(([who, n]) => ({ who, n })).sort((a, b) => b.n - a.n || (a.who < b.who ? -1 : 1));
  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < owing.length && j < owed.length) {
    const cents = Math.min(owing[i].n, owed[j].n);
    if (cents > 0) transfers.push({ from: owing[i].who, to: owed[j].who, cents });
    owing[i].n -= cents;
    owed[j].n -= cents;
    if (owing[i].n === 0) i++;
    if (owed[j].n === 0) j++;
  }
  return { total, heads, each: heads ? Math.floor(pot / heads) : 0, balance, transfers };
}

// How someone is paid back, read from what they wrote: a link to open (PayPal.me and the like, with the amount added where the
// service takes it), a UPI ID (paid through a UPI app, amount and all, where rupees are owed), or details to copy (a PayID,
// an account's numbers).
export type PayWay = { kind: "link"; url: string } | { kind: "upi"; url: string } | { kind: "copy"; text: string };

export function payWay(payTo: string, cents: number, currency: string, digits: number, name: string, note: string): PayWay {
  const amount = (cents / 10 ** digits).toFixed(digits);
  const link = /^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.)+[a-z]{2,}\/\S*$/i.test(payTo) ? (payTo.startsWith("http") ? payTo : `https://${payTo}`) : null;
  if (link) {
    try {
      const url = new URL(link);
      if (url.protocol !== "https:") return { kind: "copy", text: payTo };
      // PayPal.me takes the amount and currency after the name.
      if (/(^|\.)paypal\.me$/i.test(url.hostname) && /^\/[^/]+\/?$/.test(url.pathname)) return { kind: "link", url: `https://paypal.me${url.pathname.replace(/\/$/, "")}/${amount}${currency}` };
      return { kind: "link", url: url.toString() };
    } catch {
      return { kind: "copy", text: payTo };
    }
  }
  if (currency === "INR" && /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$/.test(payTo)) {
    const q = new URLSearchParams({ pa: payTo, pn: name.slice(0, 40), am: amount, cu: "INR", tn: note.slice(0, 40) });
    return { kind: "upi", url: `upi://pay?${q.toString()}` };
  }
  return { kind: "copy", text: payTo };
}

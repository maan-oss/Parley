import { useMemo } from "react";
import { openDirect } from "@/app/actions";
import { PERSON_OUTSIDE, ledger, moneyIn, type Ledger, type LedgerLine, type MoneyIn } from "@/lib/ledger";
import type { Id, Message, Meta, State } from "@/lib/types";
import { answered } from "@/lib/i18n/errors";
import { useI18n } from "./i18n";
import { useApp } from "./provider";

// Who owes who, as this browser works it out (lib/ledger.ts) from the bills and payments in its chats.

export interface Person {
  id: Id;
  name: string;
  hue: number;
  photo?: string;
  // Not on Parley: only in this person's own notes.
  outside?: boolean;
}

// What there is between this person and one other, in one currency. `net` above zero: they owe this person.
export interface Balance {
  id: Id;
  cur: string;
  net: number;
  back: number;
  at: number;
  // The log, the newest first.
  lines: LedgerLine[];
}

// What a chat's messages say about money: read once for each new list, not each time something else changes.
const read = new WeakMap<readonly Message[], MoneyIn[]>();
function entries(list: readonly Message[], members: readonly Id[], group: boolean): MoneyIn[] {
  let out = read.get(list);
  if (!out) read.set(list, (out = list.flatMap((m) => moneyIn(m, members, group) ?? [])));
  return out;
}

const whole = new WeakMap<State["messages"], Ledger>();

// Every chat's together, a stranger's or a blocked person's left out. The page leaves locked chats out too, unless it is one's own.
export function ledgerOf(state: State, locked = true, only?: Id): Ledger {
  const kept = locked ? whole.get(state.messages) : undefined;
  if (kept) return kept;
  const items = state.chats
    .filter((c) => c.kind !== "announcement" && !c.screen && (locked || !c.locked || c.id === only) && !(c.kind === "direct" && c.memberIds.some((id) => state.blocked.includes(id))))
    .flatMap((c) => entries(state.messages[c.id] ?? [], c.memberIds.includes(state.me.id) ? c.memberIds : [...c.memberIds, state.me.id], c.kind !== "direct"));
  const l = ledger(items);
  if (locked) whole.set(state.messages, l);
  return l;
}

const hueOf = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);

export function useBalances(only?: Id) {
  const { state } = useApp();
  const { chats, messages, blocked, users, me } = state;
  return useMemo(() => {
    const l = ledgerOf({ chats, messages, blocked, users, me } as State, false, only);
    // The names this person gave people who aren't on Parley, the latest standing.
    const names: Record<Id, string> = {};
    const own = chats.find((c) => c.kind === "direct" && c.memberIds.every((id) => id === me.id));
    for (const m of own ? (messages[own.id] ?? []) : []) if (!m.deleted) Object.assign(names, m.meta.bill?.names, m.meta.paid?.names);
    const personOf = (id: Id): Person => {
      if (PERSON_OUTSIDE.test(id)) return { id, name: names[id] ?? "?", hue: hueOf(id), outside: true };
      const u = id === me.id ? me : users[id];
      return { id, name: u?.name ?? "?", hue: u?.hue ?? 0, photo: u?.photo };
    };
    const mine: Balance[] = l.pairs
      .filter((p) => p.a === me.id || p.b === me.id)
      .map((p) => {
        const way = p.a === me.id ? 1 : -1;
        return { id: p.a === me.id ? p.b : p.a, cur: p.cur, net: p.net * way || 0, back: p.back, at: p.at, lines: p.lines.map((x) => ({ ...x, cents: x.cents * way, after: x.after * way || 0 })).reverse() };
      })
      .filter((b) => PERSON_OUTSIDE.test(b.id) || users[b.id])
      .sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || b.at - a.at);
    return { ledger: l, mine, personOf };
  }, [chats, messages, blocked, users, me, only]);
}

// Where an entry about someone goes: the chat with them (opened if it wasn't), or this person's own for someone not on Parley.
export function useMoneyLog() {
  const { state, send, sync, act, toast } = useApp();
  const { errorText } = useI18n();
  const chatWith = (id: Id) => {
    const other = PERSON_OUTSIDE.test(id) ? state.me.id : id;
    return state.chats.find((c) => c.kind === "direct" && c.memberIds.every((x) => x === state.me.id || x === other) && (other === state.me.id || c.memberIds.includes(other)))?.id;
  };
  const log = async (to: { chatId?: Id; id: Id }, meta: Meta, body: string): Promise<boolean> => {
    let chat = to.chatId ?? chatWith(to.id);
    if (!chat) {
      const res = await answered(() => openDirect(PERSON_OUTSIDE.test(to.id) ? state.me.id : to.id));
      if (!res.ok) {
        toast(errorText(res));
        return false;
      }
      await sync();
      chat = res.chatId;
    }
    return !!send(chat, { kind: "text", body, meta: { ...meta, keep: true }, replyToId: null });
  };
  return { log, chatWith, act };
}

import type { Message } from "./types";

// An entry of who owes who (lib/ledger.ts): a bill, a payment, or one taken back. On its own, as every page asks and only a few do the sums.
export const isMoney = (m: Pick<Message, "kind" | "meta">) => m.kind === "text" && !!(m.meta.bill || m.meta.billPaid || m.meta.paid || m.meta.moneyOff);

// Rupee amounts and the one-line stand-in for a payment card, in the reader's language (lib/pay.ts has the rules).
import { languageInfo, t, type Lang } from "./i18n";
import { formatRupees, moneyLocale, readCard } from "./pay";
import type { Message } from "./types";

// The locale amounts are written in for this reader: Indian grouping in the languages of India, the device's own locale in
// others (lib/pay.ts, moneyLocale). On the server, the language's own.
export function moneyLocaleFor(lang: Lang): string {
  const browser = typeof navigator === "undefined" ? undefined : navigator.language;
  return moneyLocale(lang, languageInfo(lang).locale, browser);
}

export function rupees(paise: number, lang: Lang): string {
  return formatRupees(paise, moneyLocaleFor(lang));
}

// "₹250 request · Dinner", "₹500 payment": the chat list's line and an open tab's alert for a payment card. A card this
// browser hasn't opened (the server's copy, a push) says only "Payment".
export function paymentLine(m: Message, lang: Lang): string {
  const card = readCard(m.meta.pay);
  if (!card) return t(lang, "thread.preview.payment");
  const amount = rupees(card.amount, lang);
  const line = card.type === "request" ? t(lang, "thread.pay.preview.request", { amount }) : t(lang, "thread.pay.preview.send", { amount });
  return card.note ? t(lang, "thread.pay.preview.withNote", { line, note: card.note }) : line;
}

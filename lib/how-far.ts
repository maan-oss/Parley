// "How far away are you?": words that ask how long someone still needs, in the languages people write to each other in here. Read on
// this device only, to offer Share ETA under the message (eta-share.tsx; native/android ui/thread/EtaShare.kt keeps the same list).
const ASKS = [
  /\bhow far(?: away)?\s*(?:are|r|you|u|off|out)\b/i,
  /\bwhere\s*(?:(?:are|r)\s*(?:you|u)|(?:you|u)\s*at|(?:you|u))\b(?!\s+(?:guys\s+|all\s+)?(?:from|going|working|living|staying|headed))/i,
  /\bwya\b|\bwru\b|\beta\s*\?|\b(?:what'?s|whats|what is) (?:your|ur) eta\b/i,
  /\bhow long (?:till|til|until|before|'?ll|will)\b.*\b(?:you|u|here|there)\b/i,
  /\b(?:are|r) (?:you|u) (?:close|near|nearby|almost here|on (?:your|ur|the) way)\b/i,
  /\bwhen (?:will|are|do|r) (?:you|u)\b.*\b(?:here|there|arriv\w*|get(?:ting)? here)\b/i,
  // Hindi and Gujarati, in either script and as they are typed in Latin letters.
  /\bkah?a+n?\s+(?:ho|hai|h|pahun?ch\w*|tak)\b|\bkitn[aei]\s+(?:der|time|door|dur|minute)\b|कहाँ|कहां|कितनी देर|कितना समय|कितनी दूर/i,
  /\bk[iy]?a+[ny]?\s+(?:che|cho|chhe|chho|pahoch\w*)\b|\bketl[iu]\s+(?:var|vaar|dur|time)\b|ક્યાં|કેટલી વાર|કેટલે/i,
  /d[oó]nde (?:est[aá]s|vas|andas|vienes)|cu[aá]nto te (?:falta|queda)|por d[oó]nde vas/i,
  /onde (?:voc[eê]|vc|c[eê]|tu)? ?(?:est[aá]s?|t[aá]|anda)\b|cad[eê] (?:voc[eê]|vc)|(?:falta|demora) muito|quanto (?:tempo )?falta/i,
  /(?:t'?es|tu es|vous [eê]tes) o[uù]|o[uù] (?:es[- ]tu|[eê]tes[- ]vous|t'?es)|tu arrives quand|t'?es loin|dans combien de temps/i,
  /wo bist du|wo seid ihr|wie weit bist du|wann bist du (?:da|hier)|wie lange (?:brauchst|noch)/i,
  /dove sei|quanto (?:ti )?manca|a che punto sei|waar ben je|hoe ver ben je|hoe lang nog|gdzie jeste[sś]|daleko jeste[sś]/i,
  /neredesin|nerdesin|ne kadar kald[ıi]|di ?mana|sampai mana|masih lama|(?:bạn|em|anh|chị) (?:đang )?ở đâu|bao lâu nữa|nasaan ka|malayo ka pa/i,
  /где ты|ты где|скоро будешь|далеко ещ[её]|де ти|ти де/i,
  /(?:وين|فين|أين|اين) ?(?:انت|أنت|إنت|وصلت|صرت)|كم باقي|باقي كم|کہاں ہو|کتنی دیر|کجایی|چقدر مونده/,
  /到哪|在哪|还有多久|還有多久|多久到|几点到|幾點到|今どこ|どこにいる|あとどのくらい|あとどれくらい|何分で着|어디야|어디쯤|언제 도착|얼마나 걸려|ถึงไหน|อยู่ไหน|อยู่ที่ไหน|อีกนานไหม/,
];
export function asksHowFar(text: string): boolean {
  const words = text.trim();
  return words.length > 2 && words.length < 90 && ASKS.some((re) => re.test(words));
}

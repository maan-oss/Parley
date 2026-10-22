import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sk: Translation<typeof en> = {
  gone: "Táto skupina už nie je vo vašich chatoch.",
  nothingHere: "V tejto skupine neprebieha žiadny hovor",
  "end.timeout": "Nikto neodpovedal",
  "end.permission": "Povoľte prístup k mikrofónu a kamere, aby ste sa mohli pripojiť",
  "end.revoked": "Odkaz na hovor bol zrušený",
  "end.expired": "Platnosť odkazu na hovor vypršala",
  "banner.label": "Pripojiť sa ku skupinovému hovoru",
  "banner.title": "Prebieha skupinový hovor",
  "banner.count_one": "{count} osoba v hovore",
  "banner.count_few": "{count} osoby v hovore",
  "banner.count_other": "{count} osôb v hovore",
  "banner.join": "Pripojiť sa",
  "mini.label": "Prebiehajúci skupinový hovor",
  "mini.return": "Späť na skupinový hovor: {name}",
  "incoming.label": "Prichádzajúci skupinový hovor",
  "incoming.voice": "Prichádzajúci skupinový hlasový hovor",
  "incoming.video": "Prichádzajúci skupinový videohovor",
  "incoming.from": "{name} začal(a) hovor",
  "end.lobbyClosed": "Hovor sa skončil skôr, ako vás pustili dnu",
  "end.removed": "{name} vás odstránil(a) z hovoru",
  "end.transferred": "K tomuto hovoru ste sa pripojili na inom zariadení",
};

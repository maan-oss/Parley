import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sl: Translation<typeof en> = {
  gone: "Ta skupina ni več med vašimi klepeti.",
  nothingHere: "V tej skupini trenutno ni klica",
  "end.timeout": "Ni odgovora",
  "end.permission": "Dovolite dostop do mikrofona in kamere, da se pridružite",
  "end.revoked": "Povezava do klica je bila preklicana",
  "end.expired": "Povezava do klica je potekla",
  "banner.label": "Pridružite se skupinskemu klicu",
  "banner.title": "Skupinski klic poteka",
  "banner.count_one": "{count} oseba v klicu",
  "banner.count_two": "{count} osebi v klicu",
  "banner.count_few": "{count} osebe v klicu",
  "banner.count_other": "{count} oseb v klicu",
  "banner.join": "Pridruži se",
  "mini.label": "Skupinski klic v teku",
  "mini.return": "Vrnite se na skupinski klic v {name}",
  "incoming.label": "Dohodni skupinski klic",
  "incoming.voice": "Dohodni skupinski glasovni klic",
  "incoming.video": "Dohodni skupinski videoklic",
  "incoming.from": "{name} je začel/a klic",
  "end.lobbyClosed": "Klic se je končal, preden ste bili spuščeni noter",
  "end.removed": "{name} vas je odstranil/a iz klica",
  "end.transferred": "Temu klicu ste se pridružili na drugi napravi",
};

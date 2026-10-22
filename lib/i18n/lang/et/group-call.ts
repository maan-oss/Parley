import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const et: Translation<typeof en> = {
  gone: "See grupp ei ole enam teie vestluste hulgas.",
  nothingHere: "Selles grupis ei toimu praegu kõnet",
  "end.timeout": "Vastust ei tulnud",
  "end.permission": "Liitumiseks lubage mikrofon ja kaamera",
  "end.revoked": "Kõnelingi tühistati",
  "end.expired": "Kõnelingi kehtivusaeg on läbi",
  "banner.label": "Liitu grupikõnega",
  "banner.title": "Käib grupikõne",
  "banner.count_one": "Kõnes on {count} inimene",
  "banner.count_other": "Kõnes on {count} inimest",
  "banner.join": "Liitu",
  "mini.label": "Käimasolev grupikõne",
  "mini.return": "Naase grupikõnesse grupis {name}",
  "incoming.label": "Sissetulev grupikõne",
  "incoming.voice": "Sissetulev grupi häälkõne",
  "incoming.video": "Sissetulev grupi videokõne",
  "incoming.from": "{name} alustas kõnet",
  "end.lobbyClosed": "Kõne lõppes enne, kui teid sisse lasti",
  "end.removed": "{name} eemaldas teid kõnest",
  "end.transferred": "Liitusite selle kõnega teises seadmes",
};

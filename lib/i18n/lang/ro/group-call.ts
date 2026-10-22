import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ro: Translation<typeof en> = {
  gone: "Acest grup nu mai este în conversațiile dumneavoastră.",
  nothingHere: "Nu există niciun apel în desfășurare în acest grup",
  "end.timeout": "Niciun răspuns",
  "end.permission": "Permiteți accesul la microfon și cameră ca să vă alăturați",
  "end.revoked": "Linkul de apel a fost revocat",
  "end.expired": "Linkul de apel a expirat",
  "banner.label": "Alăturați-vă apelului de grup",
  "banner.title": "Apel de grup în desfășurare",
  "banner.count_one": "{count} persoană în apel",
  "banner.count_few": "{count} persoane în apel",
  "banner.count_other": "{count} de persoane în apel",
  "banner.join": "Alăturați-vă",
  "mini.label": "Apel de grup în desfășurare",
  "mini.return": "Reveniți la apelul de grup din {name}",
  "incoming.label": "Apel de grup primit",
  "incoming.voice": "Apel vocal de grup primit",
  "incoming.video": "Apel video de grup primit",
  "incoming.from": "{name} a început apelul",
  "end.lobbyClosed": "Apelul s-a încheiat înainte să fiți primit",
  "end.removed": "{name} v-a eliminat din apel",
  "end.transferred": "V-ați alăturat acestui apel pe alt dispozitiv",
};

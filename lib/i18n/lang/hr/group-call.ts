import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const hr: Translation<typeof en> = {
  gone: "Ova grupa više nije u vašim razgovorima.",
  nothingHere: "U ovoj grupi nema poziva u tijeku",
  "end.timeout": "Nema odgovora",
  "end.permission": "Dopustite pristup mikrofonu i kameri za pridruživanje",
  "end.revoked": "Poveznica za poziv je opozvana",
  "end.expired": "Poveznica za poziv je istekla",
  "banner.label": "Pridruži se grupnom pozivu",
  "banner.title": "Grupni poziv u tijeku",
  "banner.count_one": "{count} osoba u pozivu",
  "banner.count_few": "{count} osobe u pozivu",
  "banner.count_other": "{count} osoba u pozivu",
  "banner.join": "Pridruži se",
  "mini.label": "Grupni poziv u tijeku",
  "mini.return": "Vrati se na grupni poziv u {name}",
  "incoming.label": "Dolazni grupni poziv",
  "incoming.voice": "Dolazni grupni glasovni poziv",
  "incoming.video": "Dolazni grupni videopoziv",
  "incoming.from": "{name} je započeo/la poziv",
  "end.lobbyClosed": "Poziv je završio prije nego što ste pušteni unutra",
  "end.removed": "{name} vas je uklonio/la iz poziva",
  "end.transferred": "Pridružili ste se ovom pozivu na drugom uređaju",
};

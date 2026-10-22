import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sr: Translation<typeof en> = {
  gone: "Ova grupa više nije među vašim ćaskanjima.",
  nothingHere: "U ovoj grupi trenutno nema poziva",
  "end.timeout": "Nema odgovora",
  "end.permission": "Dozvolite pristup mikrofonu i kameri da biste se pridružili",
  "end.revoked": "Link za poziv je opozvan",
  "end.expired": "Link za poziv je istekao",
  "banner.label": "Pridružite se grupnom pozivu",
  "banner.title": "Grupni poziv je u toku",
  "banner.count_one": "{count} osoba u pozivu",
  "banner.count_few": "{count} osobe u pozivu",
  "banner.count_other": "{count} osoba u pozivu",
  "banner.join": "Pridružite se",
  "mini.label": "Grupni poziv u toku",
  "mini.return": "Vratite se na grupni poziv u grupi „{name}“",
  "incoming.label": "Dolazni grupni poziv",
  "incoming.voice": "Dolazni grupni glasovni poziv",
  "incoming.video": "Dolazni grupni video poziv",
  "incoming.from": "{name} je započeo/la poziv",
  "end.lobbyClosed": "Poziv je završen pre nego što ste pušteni",
  "end.removed": "{name} vas je uklonio/la iz poziva",
  "end.transferred": "Pridružili ste se ovom pozivu na drugom uređaju",
};

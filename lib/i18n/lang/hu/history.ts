import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const hu: Translation<typeof en> = {
  "title": "Megosztja a korábbi üzeneteket ezzel az eszközzel?",
  "newDevice": "Új eszköz",
  "asked": "Kérés ideje: {time}",
  "onlyKnown": "Csak olyan eszközzel ossza meg, amelyet felismer. A korábbi üzenetek csak ahhoz az eszközhöz vannak lezárva, és csak az tudja megnyitni őket.",
  "share": "Megosztás",
  "notNow": "Most nem",
  "sharing": "Korábbi üzenetek megosztása…",
  "waitFrom": "Nyisd meg a Parley-t ezen: {device}, és koppints a Megosztás gombra, hogy idehozd a korábbi üzeneteidet.",
  "waitAny": "Nyisd meg a Parley-t a másik eszközödön, és koppints a Megosztás gombra, hogy idehozd a korábbi üzeneteidet.",
  "arriving": "Korábbi üzeneteid áthozása…",
  "arrived": "Korábbi üzeneteid itt vannak",
  "missed": "A másik eszközöd nem válaszolt.",
  "offerTitle": "Áthozod ide a korábbi csevegéseidet?",
  "offerFrom": "Kérd meg ezt: {device}, hogy küldje el a korábbi üzeneteidet. Semmi sem kerül át, amíg ott jóvá nem hagyod.",
  "offerAny": "Kérd meg a másik eszközödet, hogy küldje el a korábbi üzeneteidet. Semmi sem kerül át, amíg ott jóvá nem hagyod.",
  "offerYes": "Áthozás ide",
  "native.onOther_one": "{count} korábbi üzenet a többi eszközödön van. Nyisd meg a Parley-t az egyiken, és koppints a Megosztásra, hogy itt is elolvashasd.",
  "native.onOther_other": "{count} korábbi üzenet a többi eszközödön van. Nyisd meg a Parley-t az egyiken, és koppints a Megosztásra, hogy itt is elolvashasd őket.",
  "range.title": "Mennyire visszamenőleg?",
  "range.month": "Az elmúlt hónap",
  "range.half": "Az elmúlt 6 hónap",
  "range.year": "Az elmúlt év",
  "range.all": "Minden",
  "range.background": "Csevegj nyugodtan, amíg átjönnek. Minden a háttérben történik.",
};

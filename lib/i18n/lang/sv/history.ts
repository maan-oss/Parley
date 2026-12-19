import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const sv: Translation<typeof en> = {
  "title": "Dela tidigare meddelanden med den här enheten?",
  "newDevice": "En ny enhet",
  "asked": "Begärd {time}",
  "onlyKnown": "Dela bara med en enhet som ni känner igen. Tidigare meddelanden är förseglade för just den enheten, och bara den kan öppna dem.",
  "share": "Dela",
  "notNow": "Inte nu",
  "sharing": "Delar tidigare meddelanden…",
  "waitFrom": "Öppna Parley på {device} och tryck på Dela för att hämta hit dina tidigare meddelanden.",
  "waitAny": "Öppna Parley på din andra enhet och tryck på Dela för att hämta hit dina tidigare meddelanden.",
  "arriving": "Hämtar dina tidigare meddelanden…",
  "arrived": "Dina tidigare meddelanden är här",
  "missed": "Din andra enhet svarade inte.",
  "offerTitle": "Hämta dina tidigare chattar hit?",
  "offerFrom": "Be {device} att skicka dina tidigare meddelanden. Inget flyttas förrän du godkänner det där.",
  "offerAny": "Be din andra enhet att skicka dina tidigare meddelanden. Inget flyttas förrän du godkänner det där.",
  "offerYes": "Hämta hit",
  "native.onOther_one": "{count} tidigare meddelande finns på dina andra enheter. Öppna Parley på en av dem och tryck på Dela för att läsa det här.",
  "native.onOther_other": "{count} tidigare meddelanden finns på dina andra enheter. Öppna Parley på en av dem och tryck på Dela för att läsa dem här.",
};

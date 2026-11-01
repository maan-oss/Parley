import type { Translation } from "../../types";
import type { en } from "../../ns/history";

// Earlier messages for a new device: the sheet a device with keys shows when another device of the account asks for
// the messages from before it. The refusals it can show are in the errors namespace under "e2e.history*".
export const gu: Translation<typeof en> = {
  "title": "આ ડિવાઇસ સાથે પહેલાંના મેસેજ શેર કરીએ?",
  "newDevice": "એક નવું ડિવાઇસ",
  "asked": "{time} વાગ્યે પૂછાયું",
  "onlyKnown": "ફક્ત એવા ડિવાઇસ સાથે જ શેર કરો જેને તમે ઓળખો છો. પહેલાંના મેસેજ ફક્ત તે ડિવાઇસ માટે સીલ કરેલા હોય છે, અને ફક્ત એ જ તેમને ખોલી શકે છે.",
  "share": "શેર કરો",
  "notNow": "અત્યારે નહીં",
  "sharing": "પહેલાંના મેસેજ શેર થઈ રહ્યા છે…",
};

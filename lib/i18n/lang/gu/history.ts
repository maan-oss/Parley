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
  "arriving": "તમારી ચેટ આવી રહી છે",
  "arrived": "તમારી ચેટ આવી ગઈ",
  "missed": "તમારા બીજા ડિવાઇસે જવાબ ન આપ્યો.",
  "offerTitle": "તમારી અગાઉની ચેટ અહીં લાવીએ?",
  "offerYes": "અહીં લાવો",
  "range.title": "કેટલું જૂનું?",
  "range.month": "છેલ્લો મહિનો",
  "range.half": "છેલ્લા 6 મહિના",
  "range.year": "છેલ્લું વર્ષ",
  "range.all": "બધું",
  open: "બીજા ડિવાઇસ પર Parley ખોલો",
  enjoy: "ચેટનો આનંદ માણો",
  which: "કઈ ચેટ?",
  choose: "ચેટ પસંદ કરો",
  syncing: "અમે બેકગ્રાઉન્ડમાં તમારા મેસેજ સિંક કરી રહ્યા છીએ.",
  "canClose": "તમે આ બંધ કરી શકો છો.",
};

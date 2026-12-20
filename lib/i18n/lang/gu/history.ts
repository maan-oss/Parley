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
  "waitFrom": "તમારા પહેલાંના મેસેજ અહીં લાવવા {device} પર Parley ખોલો અને શેર કરો પર ટૅપ કરો.",
  "waitAny": "તમારા પહેલાંના મેસેજ અહીં લાવવા તમારા બીજા ડિવાઇસ પર Parley ખોલો અને શેર કરો પર ટૅપ કરો.",
  "arriving": "તમારા પહેલાંના મેસેજ લાવી રહ્યાં છીએ…",
  "arrived": "તમારા પહેલાંના મેસેજ અહીં આવી ગયા છે",
  "missed": "તમારા બીજા ડિવાઇસે જવાબ ન આપ્યો.",
  "offerTitle": "તમારી અગાઉની ચેટ અહીં લાવીએ?",
  "offerFrom": "{device}ને તમારા અગાઉના મેસેજ મોકલવા કહો. તમે ત્યાં મંજૂરી ન આપો ત્યાં સુધી કંઈ ખસતું નથી.",
  "offerAny": "તમારા બીજા ડિવાઇસને તમારા અગાઉના મેસેજ મોકલવા કહો. તમે ત્યાં મંજૂરી ન આપો ત્યાં સુધી કંઈ ખસતું નથી.",
  "offerYes": "અહીં લાવો",
  "native.onOther_one": "{count} જૂનો મેસેજ તમારા અન્ય ડિવાઇસ પર છે. તેમાંથી એક પર Parley ખોલો અને તેને અહીં વાંચવા માટે શેર પર ટૅપ કરો.",
  "native.onOther_other": "{count} જૂના મેસેજ તમારા અન્ય ડિવાઇસ પર છે. તેમાંથી એક પર Parley ખોલો અને તેમને અહીં વાંચવા માટે શેર પર ટૅપ કરો.",
  "range.title": "કેટલું જૂનું?",
  "range.month": "છેલ્લો મહિનો",
  "range.half": "છેલ્લા 6 મહિના",
  "range.year": "છેલ્લું વર્ષ",
  "range.all": "બધું",
  "range.background": "તે આવે ત્યાં સુધી ચેટ ચાલુ રાખો. બધું બેકગ્રાઉન્ડમાં થાય છે.",
};

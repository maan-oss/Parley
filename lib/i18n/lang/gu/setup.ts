import type { Translation } from "../../types";
import type { en } from "../../ns/setup";

// The first-run setup, one question a screen, then a finish screen. Words it shares with Settings come from the
// settings namespace.
export const gu: Translation<typeof en> = {
  "step.chats": "આયાત",
  "chats.title": "તમારી ચેટ લાવીએ?",
  "chats.text": "WhatsApp અથવા Telegram માંથી ચેટ આયાત કરો. તે એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ છે અને તમારા બધા ઉપકરણો પર દેખાય છે.",
  "step.name": "નામ",
  "done.open": "ચૅટ ખોલો",
  "name.title": "લોકો તમને શું કહીને બોલાવે?",
  "name.text": "ચૅટ અને કૉલમાં બતાવવામાં આવશે.",
  "name.addPhoto": "ફોટો ઉમેરો",
  "name.changePhoto": "ફોટો બદલો",
  "alerts.title": "નોટિફિકેશન ચાલુ કરીએ?",
  "alerts.text": "જેથી તમારો કોઈ મેસેજ કે કૉલ ચૂકી ન જાય.",
  "step.alerts": "નોટિફિકેશન",
  label: "Parley સેટ કરો",
  labelAgain: "Parley ફરી સેટ કરો",
  close: "સેટઅપ બંધ કરો",
  skipSetup: "સેટઅપ છોડો",
  finish: "પૂરું કરો",
  progress: "પગલું {step} / {total}",
  "stepper.done": "{step}: થઈ ગયું. ત્યાં પાછા જાઓ",
  "stepper.current": "{step}: હાલનું પગલું",
  "stepper.next": "{step}: હજી બાકી",
  "profile.nameMissing": "તમારું નામ ઉમેરો. લોકો તે ચૅટ અને કૉલમાં જુએ છે.",
  "alerts.list": "તમને આની જાણ થશે",
  "alerts.messages": "નવા મેસેજ, એક-એક સાથે અને ગ્રુપમાં",
  "alerts.calls": "આવતા અને ન ઉપાડેલા કૉલ",
  "alerts.reminders": "Reminders you set on messages and calls", // en
  "alerts.turningOn": "ચાલુ કરી રહ્યા છીએ…",
  "alerts.turnOn": "નોટિફિકેશન ચાલુ કરો",
  "alerts.notNow": "અત્યારે નહીં",
  "alerts.browserAsks": "તમારું બ્રાઉઝર પૂછે છે કે Parley નોટિફિકેશન બતાવી શકે કે નહીં.",
  "alerts.on": "મેસેજ અને કૉલ માટે નોટિફિકેશન ચાલુ છે",
  "alerts.openTab": "જ્યારે Parley બીજા ટૅબમાં ખુલ્લું હોય",
  "alerts.closedOn": "જ્યારે Parley બંધ હોય, આ બ્રાઉઝર પર",
  "alerts.closedUnsupported": "Parley બંધ હોય ત્યારે નહીં: આ બ્રાઉઝર તે મેળવી શકતું નથી",
  "alerts.closedNotYet": "Parley બંધ હોય ત્યારે હજી નહીં",
  "alerts.closedFailed": "Parley બંધ હોય ત્યારે નહીં. આ બ્રાઉઝર નોટિફિકેશન ચાલુ કરી શક્યું નહીં.",
  "alerts.closedSignIn": "Parley બંધ હોય ત્યારે નહીં. નોટિફિકેશન ચાલુ કરવા ફરી સાઇન ઇન કરો.",
  "alerts.turnOnClosed": "Parley બંધ હોય ત્યારે ચાલુ કરો",
  "alerts.choose": "સેટિંગ્સ → નોટિફિકેશનમાં તમને કયા નોટિફિકેશન મળે તે બરાબર પસંદ કરો.",
  "alerts.dismissedTitle": "નોટિફિકેશન હજી બંધ છે",
  "alerts.dismissedText": "તમારા બ્રાઉઝરને જવાબ મળ્યો નથી. ફરી પ્રયાસ કરો, અથવા પછીથી સેટિંગ્સ → નોટિફિકેશનમાં ચાલુ કરો.",
  "alerts.deniedTitle": "તમારા બ્રાઉઝરે નોટિફિકેશન બ્લૉક કરી છે",
  "alerts.deniedText": "તે મેળવવા માટે, તમારા બ્રાઉઝરની સેટિંગ્સમાં આ સાઇટ માટે નોટિફિકેશનની મંજૂરી આપો, પછી સેટિંગ્સ → નોટિફિકેશનમાં તે ચાલુ કરો. નોટિફિકેશન વિના પણ Parley કામ કરે છે.",
  "alerts.unsupportedTitle": "આ બ્રાઉઝર નોટિફિકેશન બતાવી શકતું નથી",
  "alerts.unsupportedText": "નોટિફિકેશન વિના પણ Parley કામ કરે છે. iPhone અને iPad પર, Parley ને તમારી હોમ સ્ક્રીન પર ઉમેરો, ત્યાંથી ખોલો, અને સેટિંગ્સ → નોટિફિકેશનમાં નોટિફિકેશન ચાલુ કરો.",
  "chats.saving": "Bringing in your chats…", // en
  "alerts.noneOn": "All three are off, so Parley won’t ask for alerts on this device.", // en
};

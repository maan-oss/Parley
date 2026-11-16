import type { Translation } from "../../types";
import type { en } from "../../ns/setup";

// The first-run setup, one question a screen: Name, About, Languages, Interests, Nearby, Privacy and Alerts, then a
// finish screen (setup.tsx). Words it shares with Settings (Everyone, My contacts, Nobody, the privacy labels, text
// sizes, theme names) come from the settings namespace.

export const it: Translation<typeof en> = {
  "chats.title": "Vuoi importare le tue chat?",
  "done.open": "Apri chat",
  "done.title": "Tutto pronto, {name}.",
  "name.title": "Come devono chiamarLa le persone?",
  "name.addPhoto": "Aggiungi una foto",
  "name.greet": "Piacere di conoscerti, {name}.",
  "name.photoReason": "Aggiungi una foto, così gli altri sapranno che sei tu.",
  "name.changePhoto": "Cambia foto",
  "alerts.title": "Attivare le notifiche?",
  "label": "Configura Parley",
  "labelAgain": "Configura di nuovo Parley",
  "close": "Chiudi configurazione",
  "skipSetup": "Salta configurazione",
  "finish": "Fine",
  "progress": "Passo {step} di {total}",
  "profile.nameMissing": "Aggiunga il suo nome. Le persone lo vedono nelle chat e nelle chiamate.",
  "alerts.list": "Riceverà notifiche per",
  "alerts.messages": "Nuovi messaggi, singoli e nei gruppi",
  "alerts.calls": "Chiamate in arrivo e perse",
  "alerts.reminders": "Promemoria impostati su messaggi e chiamate",
  "alerts.turningOn": "Attivazione in corso…",
  "alerts.turnOn": "Attiva notifiche",
  "alerts.notNow": "Non ora",
  "alerts.on": "Le notifiche sono attive per messaggi e chiamate",
  "alerts.closedUnsupported": "Non mentre Parley è chiuso: questo browser non può riceverle",
  "alerts.closedNotYet": "Non ancora mentre Parley è chiuso",
  "alerts.closedFailed": "Non mentre Parley è chiuso. Questo browser non è riuscito ad attivare le notifiche.",
  "alerts.closedSignIn": "Non mentre Parley è chiuso. Acceda di nuovo per attivare le notifiche.",
  "alerts.turnOnClosed": "Attiva per quando Parley è chiuso",
  "alerts.dismissedTitle": "Le notifiche sono ancora disattivate",
  "alerts.dismissedText": "Il browser non ha dato risposta. Riprovi, oppure le attivi più tardi in Impostazioni → Notifiche.",
  "alerts.deniedTitle": "Il browser ha bloccato le notifiche",
  "alerts.deniedText": "Per riceverle, consenta le notifiche per questo sito nelle impostazioni del browser, poi le attivi in Impostazioni → Notifiche. Parley funziona anche senza.",
  "alerts.unsupportedTitle": "Questo browser non può mostrare notifiche",
  "alerts.unsupportedText": "Parley funziona anche senza. Su iPhone e iPad aggiunga Parley alla schermata Home, lo apra da lì e attivi le notifiche in Impostazioni → Notifiche.",
  "chats.saving": "Importazione delle chat…",
};

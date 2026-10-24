import type { Translation } from "../../types";
import type { en } from "../../ns/setup";

// The first-run setup, one question a screen: Name, About, Languages, Interests, Nearby, Privacy and Alerts, then a
// finish screen (setup.tsx). Words it shares with Settings (Everyone, My contacts, Nobody, the privacy labels, text
// sizes, theme names) come from the settings namespace.

export const it: Translation<typeof en> = {
  "step.chats": "Importa",
  "chats.title": "Vuoi importare le tue chat?",
  "chats.text": "Importa chat da WhatsApp o Telegram. Sono crittografate end-to-end e compaiono su tutti i tuoi dispositivi.",
  "step.name": "Nome",
  "done.open": "Apri chat",
  "name.title": "Come devono chiamarLa le persone?",
  "name.text": "Mostrato nelle chat e nelle chiamate.",
  "name.addPhoto": "Aggiungi una foto",
  "name.changePhoto": "Cambia foto",
  "alerts.title": "Attivare le notifiche?",
  "alerts.text": "Così non perde un messaggio o una chiamata.",
  "step.alerts": "Notifiche",
  label: "Configura Parley",
  labelAgain: "Configura di nuovo Parley",
  close: "Chiudi configurazione",
  skipSetup: "Salta configurazione",
  finish: "Fine",
  progress: "Passo {step} di {total}",
  "stepper.done": "{step}: fatto. Torni a questo passo",
  "stepper.current": "{step}: passo attuale",
  "stepper.next": "{step}: non ancora",
  "profile.nameMissing": "Aggiunga il suo nome. Le persone lo vedono nelle chat e nelle chiamate.",
  "alerts.list": "Riceverà notifiche per",
  "alerts.messages": "Nuovi messaggi, singoli e nei gruppi",
  "alerts.calls": "Chiamate in arrivo e perse",
  "alerts.reminders": "Reminders you set on messages and calls", // en
  "alerts.turningOn": "Attivazione in corso…",
  "alerts.turnOn": "Attiva notifiche",
  "alerts.notNow": "Non ora",
  "alerts.browserAsks": "Il browser chiede se Parley può mostrare notifiche.",
  "alerts.on": "Le notifiche sono attive per messaggi e chiamate",
  "alerts.openTab": "Mentre Parley è aperto in un’altra scheda",
  "alerts.closedOn": "Mentre Parley è chiuso, in questo browser",
  "alerts.closedUnsupported": "Non mentre Parley è chiuso: questo browser non può riceverle",
  "alerts.closedNotYet": "Non ancora mentre Parley è chiuso",
  "alerts.closedFailed": "Non mentre Parley è chiuso. Questo browser non è riuscito ad attivare le notifiche.",
  "alerts.closedSignIn": "Non mentre Parley è chiuso. Acceda di nuovo per attivare le notifiche.",
  "alerts.turnOnClosed": "Attiva per quando Parley è chiuso",
  "alerts.choose": "Scelga con precisione quali notifiche ricevere in Impostazioni → Notifiche.",
  "alerts.dismissedTitle": "Le notifiche sono ancora disattivate",
  "alerts.dismissedText": "Il browser non ha dato risposta. Riprovi, oppure le attivi più tardi in Impostazioni → Notifiche.",
  "alerts.deniedTitle": "Il browser ha bloccato le notifiche",
  "alerts.deniedText": "Per riceverle, consenta le notifiche per questo sito nelle impostazioni del browser, poi le attivi in Impostazioni → Notifiche. Parley funziona anche senza.",
  "alerts.unsupportedTitle": "Questo browser non può mostrare notifiche",
  "alerts.unsupportedText": "Parley funziona anche senza. Su iPhone e iPad aggiunga Parley alla schermata Home, lo apra da lì e attivi le notifiche in Impostazioni → Notifiche.",
  "chats.saving": "Bringing in your chats…", // en
  "alerts.noneOn": "All three are off, so Parley won’t ask for alerts on this device.", // en
};

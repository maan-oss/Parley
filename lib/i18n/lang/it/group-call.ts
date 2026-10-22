import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const it: Translation<typeof en> = {
  gone: "Questo gruppo non è più tra le sue chat.",
  nothingHere: "Nessuna chiamata in corso in questo gruppo",
  "end.timeout": "Nessuna risposta",
  "end.permission": "Consenta l’accesso a microfono e fotocamera per partecipare",
  "end.revoked": "Il link della chiamata è stato revocato",
  "end.expired": "Il link della chiamata è scaduto",
  "banner.label": "Partecipi alla chiamata di gruppo",
  "banner.title": "Chiamata di gruppo in corso",
  "banner.count_one": "{count} persona nella chiamata",
  "banner.count_other": "{count} persone nella chiamata",
  "banner.join": "Partecipa",
  "mini.label": "Chiamata di gruppo in corso",
  "mini.return": "Torna alla chiamata di gruppo in {name}",
  "incoming.label": "Chiamata di gruppo in arrivo",
  "incoming.voice": "Chiamata vocale di gruppo in arrivo",
  "incoming.video": "Videochiamata di gruppo in arrivo",
  "incoming.from": "{name} ha avviato la chiamata",
  "end.lobbyClosed": "La chiamata è terminata prima che potesse entrare",
  "end.removed": "È stato rimosso dalla chiamata da {name}",
  "end.transferred": "Ora partecipa a questa chiamata da un altro dispositivo",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const de: Translation<typeof en> = {
  gone: "Diese Gruppe ist nicht mehr in Ihren Chats.",
  nothingHere: "In dieser Gruppe läuft kein Anruf",
  "end.timeout": "Keine Antwort",
  "end.permission": "Erlauben Sie Mikrofon und Kamera, um beizutreten",
  "end.revoked": "Der Anruflink wurde widerrufen",
  "end.expired": "Der Anruflink ist abgelaufen",
  "banner.label": "Dem Gruppenanruf beitreten",
  "banner.title": "Gruppenanruf läuft",
  "banner.count_one": "{count} Person im Anruf",
  "banner.count_other": "{count} Personen im Anruf",
  "banner.join": "Beitreten",
  "mini.label": "Laufender Gruppenanruf",
  "mini.return": "Zurück zum Gruppenanruf in {name}",
  "incoming.label": "Eingehender Gruppenanruf",
  "incoming.voice": "Eingehender Gruppen-Sprachanruf",
  "incoming.video": "Eingehender Gruppen-Videoanruf",
  "incoming.from": "{name} hat den Anruf gestartet",
  "end.lobbyClosed": "Der Anruf wurde beendet, bevor Sie hereingelassen wurden",
  "end.removed": "{name} hat Sie aus dem Anruf entfernt",
  "end.transferred": "Sie sind diesem Anruf auf einem anderen Gerät beigetreten",
};

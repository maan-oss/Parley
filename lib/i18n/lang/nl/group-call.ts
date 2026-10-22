import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const nl: Translation<typeof en> = {
  gone: "Deze groep staat niet meer in uw chats.",
  nothingHere: "Er is geen oproep bezig in deze groep",
  "end.timeout": "Geen antwoord",
  "end.permission": "Toestemming voor microfoon en camera is nodig om mee te doen",
  "end.revoked": "De oproeplink is ingetrokken",
  "end.expired": "De oproeplink is verlopen",
  "banner.label": "Doe mee aan de groepsoproep",
  "banner.title": "Groepsoproep bezig",
  "banner.count_one": "{count} persoon in de oproep",
  "banner.count_other": "{count} personen in de oproep",
  "banner.join": "Meedoen",
  "mini.label": "Lopende groepsoproep",
  "mini.return": "Terug naar de groepsoproep in {name}",
  "incoming.label": "Inkomende groepsoproep",
  "incoming.voice": "Inkomende groepsspraakoproep",
  "incoming.video": "Inkomende groepsvideo-oproep",
  "incoming.from": "{name} is de oproep gestart",
  "end.lobbyClosed": "De oproep is beëindigd voordat u werd binnengelaten",
  "end.removed": "U bent door {name} uit de oproep verwijderd",
  "end.transferred": "U neemt nu op een ander apparaat deel aan deze oproep",
};

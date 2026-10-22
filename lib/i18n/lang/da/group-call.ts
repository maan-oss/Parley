import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const da: Translation<typeof en> = {
  gone: "Denne gruppe er ikke længere i dine chats.",
  nothingHere: "Der er ingen opkald i gang i denne gruppe",
  "end.timeout": "Ingen svar",
  "end.permission": "Tillad mikrofon og kamera for at deltage",
  "end.revoked": "Opkaldslinket er blevet tilbagekaldt",
  "end.expired": "Opkaldslinket er udløbet",
  "banner.label": "Deltag i gruppeopkaldet",
  "banner.title": "Gruppeopkald i gang",
  "banner.count_one": "{count} person i opkaldet",
  "banner.count_other": "{count} personer i opkaldet",
  "banner.join": "Deltag",
  "mini.label": "Igangværende gruppeopkald",
  "mini.return": "Vend tilbage til gruppeopkaldet i {name}",
  "incoming.label": "Indgående gruppeopkald",
  "incoming.voice": "Indgående gruppestemmeopkald",
  "incoming.video": "Indgående gruppevideoopkald",
  "incoming.from": "{name} startede opkaldet",
  "end.lobbyClosed": "Opkaldet sluttede, før du blev lukket ind",
  "end.removed": "{name} fjernede dig fra opkaldet",
  "end.transferred": "Du deltog i opkaldet på en anden enhed",
};

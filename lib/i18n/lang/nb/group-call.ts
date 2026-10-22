import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const nb: Translation<typeof en> = {
  gone: "Denne gruppen er ikke lenger i chattene dine.",
  nothingHere: "Ingen samtale pågår i denne gruppen",
  "end.timeout": "Ingen svar",
  "end.permission": "Tillat mikrofon og kamera for å bli med",
  "end.revoked": "Samtalelenken ble trukket tilbake",
  "end.expired": "Samtalelenken har utløpt",
  "banner.label": "Bli med i gruppesamtalen",
  "banner.title": "Gruppesamtale pågår",
  "banner.count_one": "{count} person i samtalen",
  "banner.count_other": "{count} personer i samtalen",
  "banner.join": "Bli med",
  "mini.label": "Pågående gruppesamtale",
  "mini.return": "Gå tilbake til gruppesamtalen i {name}",
  "incoming.label": "Innkommende gruppesamtale",
  "incoming.voice": "Innkommende gruppe-stemmesamtale",
  "incoming.video": "Innkommende gruppe-videosamtale",
  "incoming.from": "{name} startet samtalen",
  "end.lobbyClosed": "Samtalen ble avsluttet før du ble sluppet inn",
  "end.removed": "Du ble fjernet fra samtalen av {name}",
  "end.transferred": "Du ble med i denne samtalen på en annen enhet",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sv: Translation<typeof en> = {
  gone: "Den här gruppen finns inte längre bland era chattar.",
  nothingHere: "Inget samtal pågår i den här gruppen",
  "end.timeout": "Inget svar",
  "end.permission": "Tillåt mikrofonen och kameran för att gå med",
  "end.revoked": "Samtalslänken har återkallats",
  "end.expired": "Samtalslänken har gått ut",
  "banner.label": "Gå med i gruppsamtalet",
  "banner.title": "Gruppsamtal pågår",
  "banner.count_one": "{count} person i samtalet",
  "banner.count_other": "{count} personer i samtalet",
  "banner.join": "Gå med",
  "mini.label": "Pågående gruppsamtal",
  "mini.return": "Återgå till gruppsamtalet i {name}",
  "incoming.label": "Inkommande gruppsamtal",
  "incoming.voice": "Inkommande röstsamtal i grupp",
  "incoming.video": "Inkommande videosamtal i grupp",
  "incoming.from": "{name} startade samtalet",
  "end.lobbyClosed": "Samtalet avslutades innan ni släpptes in",
  "end.removed": "{name} tog bort er från samtalet",
  "end.transferred": "Ni anslöt till samtalet på en annan enhet",
};

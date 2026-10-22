import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const fi: Translation<typeof en> = {
  gone: "Tämä ryhmä ei ole enää keskusteluissanne.",
  nothingHere: "Tässä ryhmässä ei ole käynnissä puhelua",
  "end.timeout": "Ei vastausta",
  "end.permission": "Salli mikrofoni ja kamera, jotta voitte liittyä",
  "end.revoked": "Puhelulinkki on peruttu",
  "end.expired": "Puhelulinkki on vanhentunut",
  "banner.label": "Liity ryhmäpuheluun",
  "banner.title": "Ryhmäpuhelu käynnissä",
  "banner.count_one": "{count} henkilö puhelussa",
  "banner.count_other": "{count} henkilöä puhelussa",
  "banner.join": "Liity",
  "mini.label": "Käynnissä oleva ryhmäpuhelu",
  "mini.return": "Palaa ryhmäpuheluun ryhmässä {name}",
  "incoming.label": "Saapuva ryhmäpuhelu",
  "incoming.voice": "Saapuva ryhmän äänipuhelu",
  "incoming.video": "Saapuva ryhmän videopuhelu",
  "incoming.from": "{name} aloitti puhelun",
  "end.lobbyClosed": "Puhelu päättyi ennen kuin teidät päästettiin sisään",
  "end.removed": "{name} poisti teidät puhelusta",
  "end.transferred": "Liityitte tähän puheluun toisella laitteella",
};

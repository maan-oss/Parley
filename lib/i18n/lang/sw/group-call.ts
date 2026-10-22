import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sw: Translation<typeof en> = {
  gone: "Kikundi hiki hakiko tena kwenye mazungumzo yako.",
  nothingHere: "Hakuna simu inayoendelea kwenye kikundi hiki",
  "end.timeout": "Hakuna jibu",
  "end.permission": "Ruhusu maikrofoni na kamera ili ujiunge",
  "end.revoked": "Kiungo cha simu kimebatilishwa",
  "end.expired": "Muda wa kiungo cha simu umeisha",
  "banner.label": "Jiunge na simu ya kikundi",
  "banner.title": "Simu ya kikundi inaendelea",
  "banner.count_one": "Mtu {count} kwenye simu",
  "banner.count_other": "Watu {count} kwenye simu",
  "banner.join": "Jiunge",
  "mini.label": "Simu ya kikundi inayoendelea",
  "mini.return": "Rudi kwenye simu ya kikundi ya {name}",
  "incoming.label": "Simu ya kikundi inayoingia",
  "incoming.voice": "Simu ya sauti ya kikundi inayoingia",
  "incoming.video": "Simu ya video ya kikundi inayoingia",
  "incoming.from": "{name} ameanzisha simu",
  "end.lobbyClosed": "Simu iliisha kabla hujaruhusiwa kuingia",
  "end.removed": "{name} amekuondoa kwenye simu",
  "end.transferred": "Umejiunga na simu hii kwenye kifaa kingine",
};

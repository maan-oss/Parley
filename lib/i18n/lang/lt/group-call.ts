import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const lt: Translation<typeof en> = {
  gone: "Šios grupės nebėra jūsų pokalbiuose.",
  nothingHere: "Šioje grupėje grupinis skambutis nevyksta",
  "end.timeout": "Atsakymo nebuvo",
  "end.permission": "Leiskite naudoti mikrofoną ir kamerą, kad prisijungtumėte",
  "end.revoked": "Skambučio nuoroda buvo panaikinta",
  "end.expired": "Skambučio nuorodos galiojimas baigėsi",
  "banner.label": "Prisijungti prie grupinio skambučio",
  "banner.title": "Vyksta grupinis skambutis",
  "banner.count_one": "{count} dalyvis skambutyje",
  "banner.count_few": "{count} dalyviai skambutyje",
  "banner.count_other": "{count} dalyvių skambutyje",
  "banner.join": "Prisijungti",
  "mini.label": "Vykstantis grupinis skambutis",
  "mini.return": "Grįžti į grupinį skambutį: {name}",
  "incoming.label": "Gaunamas grupinis skambutis",
  "incoming.voice": "Gaunamas grupinis balso skambutis",
  "incoming.video": "Gaunamas grupinis vaizdo skambutis",
  "incoming.from": "{name} pradėjo skambutį",
  "end.lobbyClosed": "Skambutis baigėsi, kol dar nebuvote įleisti",
  "end.removed": "{name} pašalino jus iš skambučio",
  "end.transferred": "Prisijungėte prie šio skambučio kitame įrenginyje",
};

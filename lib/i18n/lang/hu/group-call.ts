import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const hu: Translation<typeof en> = {
  gone: "Ez a csoport már nincs a csevegései között.",
  nothingHere: "Ebben a csoportban nem zajlik hívás",
  "end.timeout": "Nincs válasz",
  "end.permission": "Engedélyezze a mikrofon és a kamera használatát a csatlakozáshoz",
  "end.revoked": "A hívási hivatkozást visszavonták",
  "end.expired": "A hívási hivatkozás lejárt",
  "banner.label": "Csatlakozás a csoportos híváshoz",
  "banner.title": "Csoportos hívás folyamatban",
  "banner.count_one": "{count} személy van a hívásban",
  "banner.count_other": "{count} személy van a hívásban",
  "banner.join": "Csatlakozás",
  "mini.label": "Folyamatban lévő csoportos hívás",
  "mini.return": "Vissza a csoportos híváshoz: {name}",
  "incoming.label": "Bejövő csoportos hívás",
  "incoming.voice": "Bejövő csoportos hanghívás",
  "incoming.video": "Bejövő csoportos videóhívás",
  "incoming.from": "{name} kezdeményezte a hívást",
  "end.lobbyClosed": "A hívás véget ért, mielőtt beengedték volna",
  "end.removed": "{name} eltávolította Önt a hívásból",
  "end.transferred": "Egy másik eszközön csatlakozott ehhez a híváshoz",
};

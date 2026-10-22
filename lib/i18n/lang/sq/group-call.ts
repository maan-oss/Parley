import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sq: Translation<typeof en> = {
  gone: "Ky grup nuk është më në bisedat tuaja.",
  nothingHere: "Asnjë telefonatë nuk po zhvillohet në këtë grup",
  "end.timeout": "Nuk u përgjigj askush",
  "end.permission": "Lejoni mikrofonin dhe kamerën për t’u bashkuar",
  "end.revoked": "Lidhja e telefonatës u anulua",
  "end.expired": "Lidhja e telefonatës ka skaduar",
  "banner.label": "Bashkohu me telefonatën e grupit",
  "banner.title": "Telefonatë grupi në vazhdim",
  "banner.count_one": "{count} person në telefonatë",
  "banner.count_other": "{count} persona në telefonatë",
  "banner.join": "Bashkohu",
  "mini.label": "Telefonatë grupi në vazhdim",
  "mini.return": "Kthehu te telefonata e grupit në {name}",
  "incoming.label": "Telefonatë grupi në hyrje",
  "incoming.voice": "Telefonatë grupi me zë në hyrje",
  "incoming.video": "Telefonatë grupi me video në hyrje",
  "incoming.from": "{name} filloi telefonatën",
  "end.lobbyClosed": "Telefonata përfundoi para se t’ju lejonin të hyni",
  "end.removed": "{name} ju hoqi nga telefonata",
  "end.transferred": "U bashkuat me këtë telefonatë në një pajisje tjetër",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ca: Translation<typeof en> = {
  gone: "Aquest grup ja no és als seus xats.",
  nothingHere: "No hi ha cap trucada en curs en aquest grup",
  "end.timeout": "Sense resposta",
  "end.permission": "Permeti l’accés al micròfon i a la càmera per unir-se",
  "end.revoked": "S’ha revocat l’enllaç de la trucada",
  "end.expired": "L’enllaç de la trucada ha caducat",
  "banner.label": "Unir-se a la trucada de grup",
  "banner.title": "Trucada de grup en curs",
  "banner.count_one": "{count} persona a la trucada",
  "banner.count_other": "{count} persones a la trucada",
  "banner.join": "Unir-se",
  "mini.label": "Trucada de grup en curs",
  "mini.return": "Tornar a la trucada de grup de {name}",
  "incoming.label": "Trucada de grup entrant",
  "incoming.voice": "Trucada de veu de grup entrant",
  "incoming.video": "Videotrucada de grup entrant",
  "incoming.from": "{name} ha iniciat la trucada",
  "end.lobbyClosed": "La trucada ha acabat abans que l’admetessin",
  "end.removed": "{name} l’ha tret de la trucada",
  "end.transferred": "S’ha unit a aquesta trucada des d’un altre dispositiu",
};

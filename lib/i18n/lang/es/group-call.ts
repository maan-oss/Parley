import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const es: Translation<typeof en> = {
  gone: "Este grupo ya no está en tus chats.",
  nothingHere: "No hay ninguna llamada en curso en este grupo",
  "end.timeout": "Sin respuesta",
  "end.permission": "Permite el micrófono y la cámara para unirte",
  "end.revoked": "El enlace de llamada fue revocado",
  "end.expired": "El enlace de llamada caducó",
  "banner.label": "Unirse a la llamada grupal",
  "banner.title": "Llamada grupal en curso",
  "banner.count_one": "{count} persona en la llamada",
  "banner.count_other": "{count} personas en la llamada",
  "banner.join": "Unirse",
  "mini.label": "Llamada grupal en curso",
  "mini.return": "Volver a la llamada grupal de {name}",
  "incoming.label": "Llamada grupal entrante",
  "incoming.voice": "Llamada de voz grupal entrante",
  "incoming.video": "Videollamada grupal entrante",
  "incoming.from": "{name} inició la llamada",
  "end.lobbyClosed": "La llamada terminó antes de que te dejaran entrar",
  "end.removed": "{name} te quitó de la llamada",
  "end.transferred": "Te uniste a esta llamada en otro dispositivo",
};

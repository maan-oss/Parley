import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const fr: Translation<typeof en> = {
  gone: "Ce groupe ne fait plus partie de vos discussions.",
  nothingHere: "Aucun appel en cours dans ce groupe",
  "end.timeout": "Pas de réponse",
  "end.permission": "Autorisez le micro et la caméra pour rejoindre l’appel",
  "end.revoked": "Le lien d’appel a été révoqué",
  "end.expired": "Le lien d’appel a expiré",
  "banner.label": "Rejoindre l’appel de groupe",
  "banner.title": "Appel de groupe en cours",
  "banner.count_one": "{count} personne dans l’appel",
  "banner.count_other": "{count} personnes dans l’appel",
  "banner.join": "Rejoindre",
  "mini.label": "Appel de groupe en cours",
  "mini.return": "Revenir à l’appel de groupe de {name}",
  "incoming.label": "Appel de groupe entrant",
  "incoming.voice": "Appel vocal de groupe entrant",
  "incoming.video": "Appel vidéo de groupe entrant",
  "incoming.from": "{name} a lancé l’appel",
  "end.lobbyClosed": "L’appel s’est terminé avant votre admission",
  "end.removed": "{name} a mis fin à votre participation à l’appel",
  "end.transferred": "Vous avez rejoint cet appel sur un autre appareil",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const fr: Translation<typeof en> = {
  "title": "Partager les messages précédents avec cet appareil ?",
  "newDevice": "Un nouvel appareil",
  "asked": "Demandé à {time}",
  "onlyKnown": "Ne partagez qu'avec un appareil que vous reconnaissez. Les messages précédents sont chiffrés pour cet appareil seul, et lui seul peut les ouvrir.",
  "share": "Partager",
  "notNow": "Pas maintenant",
  "sharing": "Partage des messages précédents…",
  "waitFrom": "Ouvrez Parley sur {device} et touchez Partager pour récupérer ici vos messages précédents.",
  "waitAny": "Ouvrez Parley sur votre autre appareil et touchez Partager pour récupérer ici vos messages précédents.",
  "arriving": "Récupération de vos messages précédents…",
  "arrived": "Vos messages précédents sont là",
  "missed": "Votre autre appareil n’a pas répondu.",
};

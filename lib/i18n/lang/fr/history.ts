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
  "offerTitle": "Récupérer ici vos discussions précédentes ?",
  "offerFrom": "Demandez à {device} d’envoyer vos messages précédents. Rien n’est transféré tant que vous ne l’approuvez pas là-bas.",
  "offerAny": "Demandez à votre autre appareil d’envoyer vos messages précédents. Rien n’est transféré tant que vous ne l’approuvez pas là-bas.",
  "offerYes": "Les récupérer ici",
  "native.onOther_one": "{count} message plus ancien se trouve sur vos autres appareils. Ouvrez Parley sur l’un d’eux et touchez Partager pour le lire ici.",
  "native.onOther_other": "{count} messages plus anciens se trouvent sur vos autres appareils. Ouvrez Parley sur l’un d’eux et touchez Partager pour les lire ici.",
  "range.title": "Jusqu'à quand ?",
  "range.month": "Le dernier mois",
  "range.half": "Les 6 derniers mois",
  "range.year": "La dernière année",
  "range.all": "Tout",
  "range.background": "Continuez à discuter pendant le transfert. Tout se fait en arrière-plan.",
};

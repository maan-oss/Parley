import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const fr: Translation<typeof en> = {
  "gone": "Ce groupe ne fait plus partie de vos discussions.",
  "nothingHere": "Aucun appel en cours dans ce groupe",
  "end.timeout": "Pas de réponse",
  "end.permission": "Autorisez le micro et la caméra pour rejoindre l’appel",
  "end.revoked": "Le lien d’appel a été révoqué",
  "end.expired": "Le lien d’appel a expiré",
  "end.lobbyClosed": "L’appel s’est terminé avant votre admission",
  "end.removed": "{name} a mis fin à votre participation à l’appel",
  "end.transferred": "Vous avez rejoint cet appel sur un autre appareil",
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
  "voiceChat.start": "Discussion vocale",
  "voiceChat.title": "Discussion vocale",
  "voiceChat.label": "Discussion vocale de ce groupe",
  "voiceChat.join": "Rejoindre",
  "voiceChat.joining": "Connexion…",
  "voiceChat.joinLabel": "Rejoindre la discussion vocale",
  "voiceChat.busy": "Vous êtes déjà en appel",
  "voiceChat.leave": "Quitter",
  "voiceChat.mute": "Couper le micro",
  "voiceChat.unmute": "Réactiver le micro",
  "voiceChat.expand": "Ouvrir la discussion vocale en plein écran",
  "voiceChat.people": "Participants à la discussion vocale",
  "voiceChat.you": "Vous",
  "voiceChat.alone": "En attente d’autres participants",
  "voiceChat.one": "{name} est là",
  "voiceChat.two": "{first} et {second} sont là",
  "voiceChat.more_one": "{first}, {second} et {count} autre personne sont là",
  "voiceChat.more_other": "{first}, {second} et {count} autres personnes sont là",
  "voiceChat.count_one": "{count} personne présente",
  "voiceChat.count_other": "{count} personnes présentes",
  "voiceChat.push": "{name} a lancé une discussion vocale",
  "voiceChat.ended": "Discussion vocale terminée",
  "voiceChat.joined_one": "{count} participant",
  "voiceChat.joined_other": "{count} participants",
  "voiceChat.raiseHand": "Lever la main",
  "voiceChat.lowerHand": "Baisser la main",
  "voiceChat.handUp": "Main levée",
  "voiceChat.react": "Réagir",
  "voiceChat.reactWith": "Réagir avec {emoji}",
  "voiceChat.noMic": "Parley a besoin de votre micro pour rejoindre la discussion vocale.",
  "voiceChat.noMicListen": "Parley couldn’t open your microphone. You’re still listening.", // en
  "voiceChat.listen": "Listen", // en
  "voiceChat.listenLabel": "Listen to the voice chat, with your microphone off", // en
  "voiceChat.listening": "Listening · your microphone is off", // en
  "voiceChat.admin": "Admin", // en
  "voiceChat.personLabel": "{name}: what you can do", // en
  "voiceChat.handPlace": "Hand raised, number {count} in line", // en
  "voiceChat.handFirst": "Hand raised · next to speak", // en
  "voiceChat.handLater_one": "Hand raised · {count} person before them", // en
  "voiceChat.handLater_other": "Hand raised · {count} people before them", // en
  "voiceChat.canSpeak": "Microphone on", // en
  "voiceChat.next": "Next to speak", // en
  "voiceChat.justNow": "Just now", // en
  "voiceChat.handsUp_one": "{count} hand up", // en
  "voiceChat.handsUp_other": "{count} hands up", // en
  "voiceChat.invite": "Invite to speak", // en
  "voiceChat.inviteName": "Invite {name} to speak", // en
  "voiceChat.inviteSub": "They’re asked. Their microphone stays off until they choose.", // en
  "voiceChat.invited": "Asked {name} to speak", // en
  "voiceChat.lower": "Lower hand", // en
  "voiceChat.lowerName": "Lower {name}’s hand", // en
  "voiceChat.askTitle": "{name} invites you to speak", // en
  "voiceChat.askNotNow": "Not now", // en
  "voiceChat.askUnmute": "Unmute", // en
  "voiceChat.captions": "Live captions", // en
  "voiceChat.captionsOn": "Turn on live captions", // en
  "voiceChat.captionsOff": "Turn off live captions", // en
  "voiceChat.captionsPreparing": "Getting captions ready on this device…", // en
  "voiceChat.captionsWaiting": "What people say will show here.", // en
  "voiceChat.captionsNote": "Written on this device. The call’s audio isn’t sent anywhere.", // en
  "voiceChat.captionsUnavailable": "Live captions aren’t available in your language on this device.", // en
};

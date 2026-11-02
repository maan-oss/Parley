import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const hu: Translation<typeof en> = {
  "gone": "Ez a csoport már nincs a csevegései között.",
  "nothingHere": "Ebben a csoportban nem zajlik hívás",
  "end.timeout": "Nincs válasz",
  "end.permission": "Engedélyezze a mikrofon és a kamera használatát a csatlakozáshoz",
  "end.revoked": "A hívási hivatkozást visszavonták",
  "end.expired": "A hívási hivatkozás lejárt",
  "end.lobbyClosed": "A hívás véget ért, mielőtt beengedték volna",
  "end.removed": "{name} eltávolította Önt a hívásból",
  "end.transferred": "Egy másik eszközön csatlakozott ehhez a híváshoz",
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
  "voiceChat.start": "Hangcsevegés",
  "voiceChat.title": "Hangcsevegés",
  "voiceChat.label": "Hangcsevegés ebben a csoportban",
  "voiceChat.join": "Csatlakozás",
  "voiceChat.joining": "Csatlakozás…",
  "voiceChat.joinLabel": "Csatlakozás a hangcsevegéshez",
  "voiceChat.busy": "Ön másik hívásban van",
  "voiceChat.leave": "Kilépés",
  "voiceChat.mute": "Némítás",
  "voiceChat.unmute": "Némítás feloldása",
  "voiceChat.expand": "Hangcsevegés megnyitása teljes képernyőn",
  "voiceChat.people": "A hangcsevegés résztvevői",
  "voiceChat.you": "Ön",
  "voiceChat.alone": "Várakozás, hogy mások is csatlakozzanak",
  "voiceChat.one": "{name} bent van",
  "voiceChat.two": "{first} és {second} bent van",
  "voiceChat.more_one": "{first}, {second} és még {count} személy bent van",
  "voiceChat.more_other": "{first}, {second} és még {count} személy bent van",
  "voiceChat.count_one": "{count} személy van bent",
  "voiceChat.count_other": "{count} személy van bent",
  "voiceChat.push": "{name} hangcsevegést indított",
  "voiceChat.ended": "A hangcsevegés véget ért",
  "voiceChat.joined_one": "{count} személy csatlakozott",
  "voiceChat.joined_other": "{count} személy csatlakozott",
  "voiceChat.raiseHand": "Kézfeltartás",
  "voiceChat.lowerHand": "Kéz leengedése",
  "voiceChat.handUp": "Kéz feltartva",
  "voiceChat.react": "Reagálás",
  "voiceChat.reactWith": "Reagálás: {emoji}",
  "voiceChat.noMic": "A hangcsevegéshez való csatlakozáshoz a Parleynak szüksége van a mikrofonjára.",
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

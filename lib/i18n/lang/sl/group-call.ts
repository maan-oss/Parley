import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sl: Translation<typeof en> = {
  "gone": "Ta skupina ni več med vašimi klepeti.",
  "nothingHere": "V tej skupini trenutno ni klica",
  "end.timeout": "Ni odgovora",
  "end.permission": "Dovolite dostop do mikrofona in kamere, da se pridružite",
  "end.revoked": "Povezava do klica je bila preklicana",
  "end.expired": "Povezava do klica je potekla",
  "end.lobbyClosed": "Klic se je končal, preden ste bili spuščeni noter",
  "end.removed": "{name} vas je odstranil/a iz klica",
  "end.transferred": "Temu klicu ste se pridružili na drugi napravi",
  "banner.label": "Pridružite se skupinskemu klicu",
  "banner.title": "Skupinski klic poteka",
  "banner.count_one": "{count} oseba v klicu",
  "banner.count_other": "{count} oseb v klicu",
  "banner.count_two": "{count} osebi v klicu",
  "banner.count_few": "{count} osebe v klicu",
  "banner.join": "Pridruži se",
  "mini.label": "Skupinski klic v teku",
  "mini.return": "Vrnite se na skupinski klic v {name}",
  "incoming.label": "Dohodni skupinski klic",
  "incoming.voice": "Dohodni skupinski glasovni klic",
  "incoming.video": "Dohodni skupinski videoklic",
  "incoming.from": "{name} je začel/a klic",
  "voiceChat.start": "Glasovni klepet",
  "voiceChat.title": "Glasovni klepet",
  "voiceChat.label": "Glasovni klepet v tej skupini",
  "voiceChat.join": "Pridruži se",
  "voiceChat.joining": "Pridruževanje…",
  "voiceChat.joinLabel": "Pridružite se glasovnemu klepetu",
  "voiceChat.busy": "Ste v drugem klicu",
  "voiceChat.leave": "Zapustiti",
  "voiceChat.mute": "Izklopiti mikrofon",
  "voiceChat.unmute": "Vklopiti mikrofon",
  "voiceChat.expand": "Odpreti glasovni klepet na celem zaslonu",
  "voiceChat.people": "Osebe v glasovnem klepetu",
  "voiceChat.you": "Vi",
  "voiceChat.alone": "Čakam, da se pridružijo drugi",
  "voiceChat.one": "{name} je v klepetu",
  "voiceChat.two": "{first} in {second} sta v klepetu",
  "voiceChat.more_one": "{first}, {second} in še {count} drug so v klepetu",
  "voiceChat.more_other": "{first}, {second} in še {count} drugih so v klepetu",
  "voiceChat.more_two": "{first}, {second} in še {count} druga so v klepetu",
  "voiceChat.more_few": "{first}, {second} in še {count} drugi so v klepetu",
  "voiceChat.count_one": "{count} oseba v klepetu",
  "voiceChat.count_other": "{count} oseb v klepetu",
  "voiceChat.count_two": "{count} osebi v klepetu",
  "voiceChat.count_few": "{count} osebe v klepetu",
  "voiceChat.push": "Začel se je glasovni klepet: {name}",
  "voiceChat.ended": "Glasovni klepet se je končal",
  "voiceChat.joined_one": "Pridružila se je {count} oseba",
  "voiceChat.joined_other": "Pridružilo se je {count} oseb",
  "voiceChat.joined_two": "Pridružili sta se {count} osebi",
  "voiceChat.joined_few": "Pridružile so se {count} osebe",
  "voiceChat.raiseHand": "Dvigni roko",
  "voiceChat.lowerHand": "Spusti roko",
  "voiceChat.handUp": "Roka dvignjena",
  "voiceChat.react": "Odzovi se",
  "voiceChat.reactWith": "Odzovi se z {emoji}",
  "voiceChat.noMic": "Parley potrebuje vaš mikrofon, da se pridružite glasovnemu klepetu.",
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

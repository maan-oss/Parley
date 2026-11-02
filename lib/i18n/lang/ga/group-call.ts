import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ga: Translation<typeof en> = {
  "gone": "Níl an grúpa seo i do chomhráite a thuilleadh.",
  "nothingHere": "Níl aon glao ar siúl sa ghrúpa seo",
  "end.timeout": "Gan freagra",
  "end.permission": "Ceadaigh an micreafón agus an ceamara chun teacht isteach",
  "end.revoked": "Cúlghairmeadh an nasc glao",
  "end.expired": "Tá an nasc glao caite",
  "end.lobbyClosed": "Chríochnaigh an glao sular ligeadh isteach thú",
  "end.removed": "Bhain {name} as an nglao thú",
  "end.transferred": "Chuaigh tú isteach sa ghlao seo ar ghléas eile",
  "banner.label": "Téigh isteach sa ghlao grúpa",
  "banner.title": "Glao grúpa ar siúl",
  "banner.count_one": "Duine amháin sa ghlao",
  "banner.count_other": "{count} duine sa ghlao",
  "banner.count_two": "Beirt sa ghlao",
  "banner.count_few": "{count} dhuine sa ghlao",
  "banner.count_many": "{count} nduine sa ghlao",
  "banner.join": "Téigh isteach",
  "mini.label": "Glao grúpa ar siúl",
  "mini.return": "Fill ar an nglao grúpa i {name}",
  "incoming.label": "Glao grúpa isteach",
  "incoming.voice": "Glao gutha grúpa isteach",
  "incoming.video": "Glao físe grúpa isteach",
  "incoming.from": "Thosaigh {name} an glao",
  "voiceChat.start": "Comhrá gutha",
  "voiceChat.title": "Comhrá gutha",
  "voiceChat.label": "Comhrá gutha sa ghrúpa seo",
  "voiceChat.join": "Téigh isteach",
  "voiceChat.joining": "Ag dul isteach…",
  "voiceChat.joinLabel": "Téigh isteach sa chomhrá gutha",
  "voiceChat.busy": "Tá tú ar ghlao eile",
  "voiceChat.leave": "Fág",
  "voiceChat.mute": "Ciúnaigh",
  "voiceChat.unmute": "Bain an ciúnú",
  "voiceChat.expand": "Oscail an comhrá gutha ar an scáileán iomlán",
  "voiceChat.people": "Daoine sa chomhrá gutha",
  "voiceChat.you": "Tusa",
  "voiceChat.alone": "Ag fanacht le daoine eile teacht isteach",
  "voiceChat.one": "Tá {name} ann",
  "voiceChat.two": "Tá {first} agus {second} ann",
  "voiceChat.more_one": "Tá {first}, {second} agus {count} eile ann",
  "voiceChat.more_other": "Tá {first}, {second} agus {count} eile ann",
  "voiceChat.more_two": "Tá {first}, {second} agus beirt eile ann",
  "voiceChat.more_few": "Tá {first}, {second} agus {count} eile ann",
  "voiceChat.more_many": "Tá {first}, {second} agus {count} eile ann",
  "voiceChat.count_one": "{count} duine ann",
  "voiceChat.count_other": "{count} duine ann",
  "voiceChat.count_two": "Beirt ann",
  "voiceChat.count_few": "{count} dhuine ann",
  "voiceChat.count_many": "{count} nduine ann",
  "voiceChat.push": "Thosaigh {name} comhrá gutha",
  "voiceChat.ended": "Críochnaíodh an comhrá gutha",
  "voiceChat.joined_one": "Tháinig {count} duine isteach",
  "voiceChat.joined_other": "Tháinig {count} duine isteach",
  "voiceChat.joined_two": "Tháinig beirt isteach",
  "voiceChat.joined_few": "Tháinig {count} dhuine isteach",
  "voiceChat.joined_many": "Tháinig {count} nduine isteach",
  "voiceChat.raiseHand": "Ardaigh lámh",
  "voiceChat.lowerHand": "Ísligh lámh",
  "voiceChat.handUp": "Lámh ardaithe",
  "voiceChat.react": "Freagair",
  "voiceChat.reactWith": "Freagair le {emoji}",
  "voiceChat.noMic": "Teastaíonn do mhicreafón ó Parley chun dul isteach sa chomhrá gutha.",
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

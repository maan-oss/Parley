import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const sv: Translation<typeof en> = {
  "gone": "Den här gruppen finns inte längre bland era chattar.",
  "nothingHere": "Inget samtal pågår i den här gruppen",
  "end.timeout": "Inget svar",
  "end.permission": "Tillåt mikrofonen och kameran för att gå med",
  "end.revoked": "Samtalslänken har återkallats",
  "end.expired": "Samtalslänken har gått ut",
  "end.lobbyClosed": "Samtalet avslutades innan ni släpptes in",
  "end.removed": "{name} tog bort er från samtalet",
  "end.transferred": "Ni anslöt till samtalet på en annan enhet",
  "banner.label": "Gå med i gruppsamtalet",
  "banner.title": "Gruppsamtal pågår",
  "banner.count_one": "{count} person i samtalet",
  "banner.count_other": "{count} personer i samtalet",
  "banner.join": "Gå med",
  "mini.label": "Pågående gruppsamtal",
  "mini.return": "Återgå till gruppsamtalet i {name}",
  "incoming.label": "Inkommande gruppsamtal",
  "incoming.voice": "Inkommande röstsamtal i grupp",
  "incoming.video": "Inkommande videosamtal i grupp",
  "incoming.from": "{name} startade samtalet",
  "voiceChat.start": "Röstchatt",
  "voiceChat.title": "Röstchatt",
  "voiceChat.label": "Röstchatt i den här gruppen",
  "voiceChat.join": "Gå med",
  "voiceChat.joining": "Går med…",
  "voiceChat.joinLabel": "Gå med i röstchatten",
  "voiceChat.busy": "Ni är i ett annat samtal",
  "voiceChat.leave": "Lämna",
  "voiceChat.mute": "Stäng av ljudet",
  "voiceChat.unmute": "Slå på ljudet",
  "voiceChat.expand": "Öppna röstchatten i helskärm",
  "voiceChat.people": "Personer i röstchatten",
  "voiceChat.you": "Ni",
  "voiceChat.alone": "Väntar på att andra ska gå med",
  "voiceChat.one": "{name} är med",
  "voiceChat.two": "{first} och {second} är med",
  "voiceChat.more_one": "{first}, {second} och {count} till är med",
  "voiceChat.more_other": "{first}, {second} och {count} till är med",
  "voiceChat.count_one": "{count} person i chatten",
  "voiceChat.count_other": "{count} personer i chatten",
  "voiceChat.push": "{name} startade en röstchatt",
  "voiceChat.ended": "Röstchatten avslutades",
  "voiceChat.joined_one": "{count} gick med",
  "voiceChat.joined_other": "{count} gick med",
  "voiceChat.raiseHand": "Räck upp handen",
  "voiceChat.lowerHand": "Sänk handen",
  "voiceChat.handUp": "Handen är uppsträckt",
  "voiceChat.react": "Reagera",
  "voiceChat.reactWith": "Reagera med {emoji}",
  "voiceChat.noMic": "Parley behöver er mikrofon för att ni ska kunna gå med i röstchatten.",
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

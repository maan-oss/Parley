import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const hi: Translation<typeof en> = {
  "gone": "यह ग्रुप अब आपकी चैट में नहीं है।",
  "nothingHere": "इस ग्रुप में अभी कोई कॉल नहीं चल रही",
  "end.timeout": "कोई जवाब नहीं",
  "end.permission": "शामिल होने के लिए माइक्रोफ़ोन और कैमरा की अनुमति दें",
  "end.revoked": "कॉल लिंक वापस ले लिया गया",
  "end.expired": "कॉल लिंक का समय खत्म हो गया",
  "end.lobbyClosed": "आपको अंदर आने देने से पहले ही कॉल खत्म हो गई",
  "end.removed": "{name} ने आपको कॉल से हटा दिया है",
  "end.transferred": "आप किसी दूसरे डिवाइस पर इस कॉल में शामिल हो गए हैं",
  "banner.label": "ग्रुप कॉल में शामिल हों",
  "banner.title": "ग्रुप कॉल चल रही है",
  "banner.count_one": "कॉल में {count} व्यक्ति",
  "banner.count_other": "कॉल में {count} लोग",
  "banner.join": "शामिल हों",
  "mini.label": "चल रही ग्रुप कॉल",
  "mini.return": "{name} की ग्रुप कॉल पर लौटें",
  "incoming.label": "आने वाली ग्रुप कॉल",
  "incoming.voice": "आने वाली ग्रुप वॉइस कॉल",
  "incoming.video": "आने वाली ग्रुप वीडियो कॉल",
  "incoming.from": "{name} ने कॉल शुरू की",
  "voiceChat.start": "वॉइस चैट",
  "voiceChat.title": "वॉइस चैट",
  "voiceChat.label": "इस ग्रुप में वॉइस चैट",
  "voiceChat.join": "शामिल हों",
  "voiceChat.joining": "शामिल हो रहे हैं…",
  "voiceChat.joinLabel": "वॉइस चैट में शामिल हों",
  "voiceChat.busy": "आप किसी दूसरी कॉल पर हैं",
  "voiceChat.leave": "छोड़ें",
  "voiceChat.mute": "म्यूट करें",
  "voiceChat.unmute": "अनम्यूट करें",
  "voiceChat.expand": "वॉइस चैट को फ़ुल स्क्रीन में खोलें",
  "voiceChat.people": "वॉइस चैट में मौजूद लोग",
  "voiceChat.you": "आप",
  "voiceChat.alone": "दूसरों के शामिल होने का इंतज़ार",
  "voiceChat.one": "{name} चैट में हैं",
  "voiceChat.two": "{first} और {second} चैट में हैं",
  "voiceChat.more_one": "{first}, {second} और {count} अन्य चैट में हैं",
  "voiceChat.more_other": "{first}, {second} और {count} अन्य चैट में हैं",
  "voiceChat.count_one": "चैट में {count} व्यक्ति",
  "voiceChat.count_other": "चैट में {count} लोग",
  "voiceChat.push": "{name} ने वॉइस चैट शुरू की",
  "voiceChat.ended": "वॉइस चैट खत्म हुई",
  "voiceChat.joined_one": "{count} व्यक्ति शामिल हुआ",
  "voiceChat.joined_other": "{count} लोग शामिल हुए",
  "voiceChat.raiseHand": "हाथ उठाएँ",
  "voiceChat.lowerHand": "हाथ नीचे करें",
  "voiceChat.handUp": "हाथ उठा है",
  "voiceChat.react": "रिएक्ट करें",
  "voiceChat.reactWith": "{emoji} से रिएक्ट करें",
  "voiceChat.noMic": "वॉइस चैट में शामिल होने के लिए Parley को आपके माइक्रोफ़ोन की ज़रूरत है।",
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

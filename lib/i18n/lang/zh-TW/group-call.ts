import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const zhTW: Translation<typeof en> = {
  "gone": "這個群組已不在你的聊天中。",
  "nothingHere": "這個群組目前沒有進行中的通話",
  "end.timeout": "沒有人接聽",
  "end.permission": "請允許使用麥克風和相機後再加入",
  "end.revoked": "通話連結已被撤銷",
  "end.expired": "通話連結已過期",
  "end.lobbyClosed": "通話在你獲准進入前就已結束",
  "end.removed": "{name} 已將你移出通話",
  "end.transferred": "你已在另一部裝置上加入這通通話",
  "banner.label": "加入群組通話",
  "banner.title": "群組通話進行中",
  "banner.count_one": "通話中有 {count} 位成員",
  "banner.count_other": "通話中有 {count} 位成員",
  "banner.join": "加入",
  "mini.label": "進行中的群組通話",
  "mini.return": "返回 {name} 的群組通話",
  "incoming.label": "群組來電",
  "incoming.voice": "群組語音來電",
  "incoming.video": "群組視訊來電",
  "incoming.from": "{name} 發起了通話",
  "voiceChat.start": "語音聊天",
  "voiceChat.title": "語音聊天",
  "voiceChat.label": "此群組中的語音聊天",
  "voiceChat.join": "加入",
  "voiceChat.joining": "加入中…",
  "voiceChat.joinLabel": "加入語音聊天",
  "voiceChat.busy": "你正在另一通通話中",
  "voiceChat.leave": "離開",
  "voiceChat.mute": "靜音",
  "voiceChat.unmute": "取消靜音",
  "voiceChat.expand": "以全螢幕開啟語音聊天",
  "voiceChat.people": "語音聊天中的成員",
  "voiceChat.you": "你",
  "voiceChat.alone": "等待其他人加入",
  "voiceChat.one": "{name} 在聊天中",
  "voiceChat.two": "{first} 和 {second} 在聊天中",
  "voiceChat.more_one": "{first}、{second} 和另外 {count} 人在聊天中",
  "voiceChat.more_other": "{first}、{second} 和另外 {count} 人在聊天中",
  "voiceChat.count_one": "有 {count} 人在聊天中",
  "voiceChat.count_other": "有 {count} 人在聊天中",
  "voiceChat.push": "{name} 發起了語音聊天",
  "voiceChat.ended": "語音聊天已結束",
  "voiceChat.joined_one": "{count} 人加入",
  "voiceChat.joined_other": "{count} 人加入",
  "voiceChat.raiseHand": "舉手",
  "voiceChat.lowerHand": "放下手",
  "voiceChat.handUp": "已舉手",
  "voiceChat.react": "回應",
  "voiceChat.reactWith": "用 {emoji} 回應",
  "voiceChat.noMic": "Parley 需要使用你的麥克風才能加入語音聊天。",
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

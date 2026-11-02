import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const zhCN: Translation<typeof en> = {
  "gone": "此群组已不在你的聊天中。",
  "nothingHere": "此群组中没有正在进行的通话",
  "end.timeout": "无人接听",
  "end.permission": "请允许使用麦克风和摄像头以加入通话",
  "end.revoked": "通话链接已被撤销",
  "end.expired": "通话链接已过期",
  "end.lobbyClosed": "在你获准进入之前，通话已结束",
  "end.removed": "{name} 已将你移出通话",
  "end.transferred": "你已在另一台设备上加入此通话",
  "banner.label": "加入群组通话",
  "banner.title": "群组通话进行中",
  "banner.count_one": "{count} 人在通话中",
  "banner.count_other": "{count} 人在通话中",
  "banner.join": "加入",
  "mini.label": "进行中的群组通话",
  "mini.return": "返回 {name} 中的群组通话",
  "incoming.label": "群组来电",
  "incoming.voice": "群组语音来电",
  "incoming.video": "群组视频来电",
  "incoming.from": "{name} 发起了通话",
  "voiceChat.start": "语音聊天",
  "voiceChat.title": "语音聊天",
  "voiceChat.label": "此群组中的语音聊天",
  "voiceChat.join": "加入",
  "voiceChat.joining": "正在加入…",
  "voiceChat.joinLabel": "加入语音聊天",
  "voiceChat.busy": "你正在另一通通话中",
  "voiceChat.leave": "离开",
  "voiceChat.mute": "静音",
  "voiceChat.unmute": "取消静音",
  "voiceChat.expand": "全屏打开语音聊天",
  "voiceChat.people": "语音聊天中的成员",
  "voiceChat.you": "你",
  "voiceChat.alone": "等待其他人加入",
  "voiceChat.one": "{name} 在聊天中",
  "voiceChat.two": "{first} 和 {second} 在聊天中",
  "voiceChat.more_one": "{first}、{second} 和另外 {count} 人在聊天中",
  "voiceChat.more_other": "{first}、{second} 和另外 {count} 人在聊天中",
  "voiceChat.count_one": "{count} 人在聊天中",
  "voiceChat.count_other": "{count} 人在聊天中",
  "voiceChat.push": "{name} 发起了语音聊天",
  "voiceChat.ended": "语音聊天已结束",
  "voiceChat.joined_one": "{count} 人加入了",
  "voiceChat.joined_other": "{count} 人加入了",
  "voiceChat.raiseHand": "举手",
  "voiceChat.lowerHand": "放下手",
  "voiceChat.handUp": "已举手",
  "voiceChat.react": "回应",
  "voiceChat.reactWith": "用 {emoji} 回应",
  "voiceChat.noMic": "Parley 需要使用你的麦克风才能加入语音聊天。",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ja: Translation<typeof en> = {
  "gone": "このグループは、もうチャットに表示されません。",
  "nothingHere": "このグループで通話は行われていません",
  "end.timeout": "応答がありませんでした",
  "end.permission": "参加するにはマイクとカメラを許可してください",
  "end.revoked": "通話リンクは無効になりました",
  "end.expired": "通話リンクの有効期限が切れました",
  "end.lobbyClosed": "参加が許可される前に通話が終了しました",
  "end.removed": "{name}によって通話から削除されました",
  "end.transferred": "別の端末でこの通話に参加しました",
  "banner.label": "グループ通話に参加",
  "banner.title": "グループ通話が進行中",
  "banner.count_one": "通話中 {count}人",
  "banner.count_other": "通話中 {count}人",
  "banner.join": "参加",
  "mini.label": "進行中のグループ通話",
  "mini.return": "{name}のグループ通話に戻る",
  "incoming.label": "着信中のグループ通話",
  "incoming.voice": "グループ音声通話の着信",
  "incoming.video": "グループビデオ通話の着信",
  "incoming.from": "{name}が通話を開始しました",
  "voiceChat.start": "ボイスチャット",
  "voiceChat.title": "ボイスチャット",
  "voiceChat.label": "このグループのボイスチャット",
  "voiceChat.join": "参加",
  "voiceChat.joining": "参加中…",
  "voiceChat.joinLabel": "ボイスチャットに参加",
  "voiceChat.busy": "別の通話中です",
  "voiceChat.leave": "退出",
  "voiceChat.mute": "ミュート",
  "voiceChat.unmute": "ミュートを解除",
  "voiceChat.expand": "ボイスチャットを全画面で開く",
  "voiceChat.people": "ボイスチャットの参加者",
  "voiceChat.you": "あなた",
  "voiceChat.alone": "他の参加者を待っています",
  "voiceChat.one": "{name} が参加中",
  "voiceChat.two": "{first} と {second} が参加中",
  "voiceChat.more_one": "{first}、{second}、ほか {count} 人が参加中",
  "voiceChat.more_other": "{first}、{second}、ほか {count} 人が参加中",
  "voiceChat.count_one": "{count}人が参加中",
  "voiceChat.count_other": "{count}人が参加中",
  "voiceChat.push": "{name} がボイスチャットを開始しました",
  "voiceChat.ended": "ボイスチャットが終了しました",
  "voiceChat.joined_one": "{count}人が参加しました",
  "voiceChat.joined_other": "{count}人が参加しました",
  "voiceChat.raiseHand": "手を挙げる",
  "voiceChat.lowerHand": "手を下げる",
  "voiceChat.handUp": "挙手中",
  "voiceChat.react": "リアクション",
  "voiceChat.reactWith": "{emoji} でリアクション",
  "voiceChat.noMic": "ボイスチャットに参加するには、Parley にマイクの使用を許可してください。",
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

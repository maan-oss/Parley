import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ko: Translation<typeof en> = {
  "gone": "이 그룹은 더 이상 채팅 목록에 없어요.",
  "nothingHere": "이 그룹에서 진행 중인 통화가 없어요",
  "end.timeout": "응답이 없어요",
  "end.permission": "참여하려면 마이크와 카메라를 허용해 주세요",
  "end.revoked": "통화 링크가 취소되었어요",
  "end.expired": "통화 링크가 만료되었어요",
  "end.lobbyClosed": "입장이 수락되기 전에 통화가 끝났어요",
  "end.removed": "{name}님이 회원님을 통화에서 내보냈어요",
  "end.transferred": "다른 기기에서 이 통화에 참여했어요",
  "banner.label": "그룹 통화 참여",
  "banner.title": "그룹 통화 진행 중",
  "banner.count_one": "통화 중인 사람 {count}명",
  "banner.count_other": "통화 중인 사람 {count}명",
  "banner.join": "참여",
  "mini.label": "진행 중인 그룹 통화",
  "mini.return": "{name} 그룹 통화로 돌아가기",
  "incoming.label": "걸려 온 그룹 통화",
  "incoming.voice": "걸려 온 그룹 음성 통화",
  "incoming.video": "걸려 온 그룹 영상 통화",
  "incoming.from": "{name}님이 통화를 시작했어요",
  "voiceChat.start": "음성 채팅",
  "voiceChat.title": "음성 채팅",
  "voiceChat.label": "이 그룹의 음성 채팅",
  "voiceChat.join": "참여",
  "voiceChat.joining": "참여하는 중…",
  "voiceChat.joinLabel": "음성 채팅 참여",
  "voiceChat.busy": "다른 통화 중이에요",
  "voiceChat.leave": "나가기",
  "voiceChat.mute": "음소거",
  "voiceChat.unmute": "음소거 해제",
  "voiceChat.expand": "음성 채팅 전체 화면으로 열기",
  "voiceChat.people": "음성 채팅 참여자",
  "voiceChat.you": "나",
  "voiceChat.alone": "다른 사람이 참여하기를 기다리는 중",
  "voiceChat.one": "{name}님이 참여 중이에요",
  "voiceChat.two": "{first}님과 {second}님이 참여 중이에요",
  "voiceChat.more_one": "{first}님, {second}님 외 {count}명이 참여 중이에요",
  "voiceChat.more_other": "{first}님, {second}님 외 {count}명이 참여 중이에요",
  "voiceChat.count_one": "{count}명 참여 중",
  "voiceChat.count_other": "{count}명 참여 중",
  "voiceChat.push": "{name}님이 음성 채팅을 시작했어요",
  "voiceChat.ended": "음성 채팅이 종료됐어요",
  "voiceChat.joined_one": "{count}명 참여함",
  "voiceChat.joined_other": "{count}명 참여함",
  "voiceChat.raiseHand": "손 들기",
  "voiceChat.lowerHand": "손 내리기",
  "voiceChat.handUp": "손 든 상태",
  "voiceChat.react": "반응",
  "voiceChat.reactWith": "{emoji} 반응 보내기",
  "voiceChat.noMic": "음성 채팅에 참여하려면 Parley에서 마이크를 사용할 수 있어야 해요.",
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

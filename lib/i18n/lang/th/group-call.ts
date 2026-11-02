import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const th: Translation<typeof en> = {
  "gone": "กลุ่มนี้ไม่ได้อยู่ในแชทของคุณอีกต่อไป",
  "nothingHere": "ไม่มีการโทรในกลุ่มนี้",
  "end.timeout": "ไม่มีผู้รับสาย",
  "end.permission": "กรุณาอนุญาตให้ใช้ไมโครโฟนและกล้องเพื่อเข้าร่วม",
  "end.revoked": "ลิงก์การโทรถูกยกเลิกแล้ว",
  "end.expired": "ลิงก์การโทรหมดอายุแล้ว",
  "end.lobbyClosed": "การโทรสิ้นสุดก่อนที่คุณจะได้รับอนุญาตให้เข้า",
  "end.removed": "{name} นำคุณออกจากการโทร",
  "end.transferred": "คุณเข้าร่วมการโทรนี้บนอุปกรณ์อื่นแล้ว",
  "banner.label": "เข้าร่วมการโทรกลุ่ม",
  "banner.title": "กำลังมีการโทรกลุ่ม",
  "banner.count_one": "มี {count} คนในการโทร",
  "banner.count_other": "มี {count} คนในการโทร",
  "banner.join": "เข้าร่วม",
  "mini.label": "การโทรกลุ่มที่กำลังดำเนินอยู่",
  "mini.return": "กลับไปที่การโทรกลุ่มใน {name}",
  "incoming.label": "สายเรียกเข้ากลุ่ม",
  "incoming.voice": "สายเรียกเข้ากลุ่มแบบเสียง",
  "incoming.video": "สายเรียกเข้ากลุ่มแบบวิดีโอ",
  "incoming.from": "{name} เริ่มการโทร",
  "voiceChat.start": "แชทเสียง",
  "voiceChat.title": "แชทเสียง",
  "voiceChat.label": "แชทเสียงในกลุ่มนี้",
  "voiceChat.join": "เข้าร่วม",
  "voiceChat.joining": "กำลังเข้าร่วม…",
  "voiceChat.joinLabel": "เข้าร่วมแชทเสียง",
  "voiceChat.busy": "คุณกำลังใช้งานการโทรอื่นอยู่",
  "voiceChat.leave": "ออก",
  "voiceChat.mute": "ปิดเสียง",
  "voiceChat.unmute": "เปิดเสียง",
  "voiceChat.expand": "เปิดแชทเสียงแบบเต็มหน้าจอ",
  "voiceChat.people": "คนในแชทเสียง",
  "voiceChat.you": "คุณ",
  "voiceChat.alone": "กำลังรอคนอื่นเข้าร่วม",
  "voiceChat.one": "{name} อยู่ในนี้",
  "voiceChat.two": "{first} และ {second} อยู่ในนี้",
  "voiceChat.more_one": "{first}, {second} และอีก {count} คนอยู่ในนี้",
  "voiceChat.more_other": "{first}, {second} และอีก {count} คนอยู่ในนี้",
  "voiceChat.count_one": "มี {count} คนอยู่ในนี้",
  "voiceChat.count_other": "มี {count} คนอยู่ในนี้",
  "voiceChat.push": "{name} เริ่มแชทเสียง",
  "voiceChat.ended": "แชทเสียงสิ้นสุดแล้ว",
  "voiceChat.joined_one": "{count} คนเข้าร่วม",
  "voiceChat.joined_other": "{count} คนเข้าร่วม",
  "voiceChat.raiseHand": "ยกมือ",
  "voiceChat.lowerHand": "เอามือลง",
  "voiceChat.handUp": "ยกมืออยู่",
  "voiceChat.react": "แสดงรีแอ็กชัน",
  "voiceChat.reactWith": "แสดงรีแอ็กชันด้วย {emoji}",
  "voiceChat.noMic": "Parley ต้องใช้ไมโครโฟนของคุณเพื่อเข้าร่วมแชทเสียง",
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

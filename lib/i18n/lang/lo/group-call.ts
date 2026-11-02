import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const lo: Translation<typeof en> = {
  "gone": "ກຸ່ມນີ້ບໍ່ຢູ່ໃນແຊັດຂອງທ່ານອີກແລ້ວ.",
  "nothingHere": "ບໍ່ມີການໂທໃນກຸ່ມນີ້",
  "end.timeout": "ບໍ່ມີຄົນຮັບສາຍ",
  "end.permission": "ກະລຸນາອະນຸຍາດໄມໂຄຣໂຟນ ແລະ ກ້ອງເພື່ອເຂົ້າຮ່ວມ",
  "end.revoked": "ລິ້ງການໂທຖືກຍົກເລີກແລ້ວ",
  "end.expired": "ລິ້ງການໂທໝົດອາຍຸແລ້ວ",
  "end.lobbyClosed": "ການໂທສິ້ນສຸດກ່ອນທີ່ທ່ານຈະໄດ້ຮັບອະນຸຍາດໃຫ້ເຂົ້າ",
  "end.removed": "{name} ໄດ້ລຶບທ່ານອອກຈາກການໂທ",
  "end.transferred": "ທ່ານເຂົ້າຮ່ວມການໂທນີ້ໃນອຸປະກອນອື່ນແລ້ວ",
  "banner.label": "ເຂົ້າຮ່ວມການໂທກຸ່ມ",
  "banner.title": "ກຳລັງໂທກຸ່ມ",
  "banner.count_one": "ມີ {count} ຄົນໃນການໂທ",
  "banner.count_other": "ມີ {count} ຄົນໃນການໂທ",
  "banner.join": "ເຂົ້າຮ່ວມ",
  "mini.label": "ການໂທກຸ່ມທີ່ກຳລັງດຳເນີນຢູ່",
  "mini.return": "ກັບໄປການໂທກຸ່ມໃນ {name}",
  "incoming.label": "ມີການໂທກຸ່ມເຂົ້າມາ",
  "incoming.voice": "ມີການໂທສຽງກຸ່ມເຂົ້າມາ",
  "incoming.video": "ມີການໂທວິດີໂອກຸ່ມເຂົ້າມາ",
  "incoming.from": "{name} ໄດ້ເລີ່ມການໂທ",
  "voiceChat.start": "ແຊັດສຽງ",
  "voiceChat.title": "ແຊັດສຽງ",
  "voiceChat.label": "ແຊັດສຽງໃນກຸ່ມນີ້",
  "voiceChat.join": "ເຂົ້າຮ່ວມ",
  "voiceChat.joining": "ກຳລັງເຂົ້າຮ່ວມ…",
  "voiceChat.joinLabel": "ເຂົ້າຮ່ວມແຊັດສຽງ",
  "voiceChat.busy": "ທ່ານກຳລັງໂທຢູ່ອີກສາຍໜຶ່ງ",
  "voiceChat.leave": "ອອກ",
  "voiceChat.mute": "ປິດສຽງ",
  "voiceChat.unmute": "ເປີດສຽງ",
  "voiceChat.expand": "ເປີດແຊັດສຽງແບບເຕັມຈໍ",
  "voiceChat.people": "ຄົນໃນແຊັດສຽງ",
  "voiceChat.you": "ທ່ານ",
  "voiceChat.alone": "ກຳລັງລໍຖ້າຄົນອື່ນເຂົ້າຮ່ວມ",
  "voiceChat.one": "{name} ຢູ່ໃນນີ້",
  "voiceChat.two": "{first} ແລະ {second} ຢູ່ໃນນີ້",
  "voiceChat.more_one": "{first}, {second} ແລະ ອີກ {count} ຄົນຢູ່ໃນນີ້",
  "voiceChat.more_other": "{first}, {second} ແລະ ອີກ {count} ຄົນຢູ່ໃນນີ້",
  "voiceChat.count_one": "ມີ {count} ຄົນຢູ່ໃນນີ້",
  "voiceChat.count_other": "ມີ {count} ຄົນຢູ່ໃນນີ້",
  "voiceChat.push": "{name} ໄດ້ເລີ່ມແຊັດສຽງ",
  "voiceChat.ended": "ແຊັດສຽງສິ້ນສຸດແລ້ວ",
  "voiceChat.joined_one": "{count} ຄົນເຂົ້າຮ່ວມ",
  "voiceChat.joined_other": "{count} ຄົນເຂົ້າຮ່ວມ",
  "voiceChat.raiseHand": "ຍົກມື",
  "voiceChat.lowerHand": "ເອົາມືລົງ",
  "voiceChat.handUp": "ຍົກມືແລ້ວ",
  "voiceChat.react": "ປະຕິກິລິຍາ",
  "voiceChat.reactWith": "ໃຊ້ປະຕິກິລິຍາ {emoji}",
  "voiceChat.noMic": "Parley ຕ້ອງການໄມໂຄຣໂຟນຂອງທ່ານເພື່ອເຂົ້າຮ່ວມແຊັດສຽງ.",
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

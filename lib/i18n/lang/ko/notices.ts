import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ko: Translation<typeof en> = {
  "created": "{who}님이 “{name}” 그룹을 만들었습니다.",
  "createdYou": "“{name}” 그룹을 만들었습니다.",
  "added": "{who}님이 {names}을(를) 추가했습니다.",
  "addedYou": "{names}을(를) 추가했습니다.",
  "addedYouTo": "{who}님이 회원님을 추가했습니다.",
  "joinedByLink": "{who}님이 초대 링크로 참여했습니다.",
  "joinedByLinkYou": "초대 링크로 참여했습니다.",
  "left": "{who}님이 나갔습니다.",
  "leftYou": "나갔습니다.",
  "removed": "{who}님이 {them}님을 내보냈습니다.",
  "removedYou": "{them}님을 내보냈습니다.",
  "removedYouBy": "{who}님이 회원님을 내보냈습니다.",
  "madeYouAdmin": "{who}님이 회원님을 관리자로 지정했습니다.",
  "dismissedYouAdmin": "{who}님이 회원님의 관리자 권한을 해제했습니다.",
  "noLongerAdmin": "더 이상 관리자가 아닙니다.",
  "nowAdmin": "이제 관리자입니다.",
  "renamed": "{who}님이 그룹 이름을 “{name}”(으)로 바꿨습니다.",
  "renamedYou": "그룹 이름을 “{name}”(으)로 바꿨습니다.",
  "createdSecret": "{who}님이 그룹을 만들었습니다.",
  "createdSecretYou": "그룹을 만들었습니다.",
  "renamedSecret": "{who}님이 그룹 이름을 바꿨습니다.",
  "renamedSecretYou": "그룹 이름을 바꿨습니다.",
  "descriptionChanged": "{who}님이 그룹 설명을 바꿨습니다.",
  "descriptionChangedYou": "그룹 설명을 바꿨습니다.",
  "descriptionDeleted": "{who}님이 그룹 설명을 삭제했습니다.",
  "descriptionDeletedYou": "그룹 설명을 삭제했습니다.",
  "photoChanged": "{who}님이 그룹 사진을 바꿨습니다.",
  "photoChangedYou": "그룹 사진을 바꿨습니다.",
  "photoRemoved": "{who}님이 그룹 사진을 삭제했습니다.",
  "photoRemovedYou": "그룹 사진을 삭제했습니다.",
  "channelPhotoChanged": "{who}님이 채널 사진을 바꿨습니다.",
  "channelPhotoChangedYou": "채널 사진을 바꿨습니다.",
  "channelPhotoRemoved": "{who}님이 채널 사진을 삭제했습니다.",
  "channelPhotoRemovedYou": "채널 사진을 삭제했습니다.",
  "rule.sendAdmins": "{who}님이 이 그룹 설정을 바꿔, 관리자만 이 그룹에 메시지를 보낼 수 있게 했습니다.",
  "rule.sendAdminsYou": "이 그룹 설정을 바꿔, 관리자만 이 그룹에 메시지를 보낼 수 있게 했습니다.",
  "rule.sendAll": "{who}님이 이 그룹 설정을 바꿔, 모든 멤버가 이 그룹에 메시지를 보낼 수 있게 했습니다.",
  "rule.sendAllYou": "이 그룹 설정을 바꿔, 모든 멤버가 이 그룹에 메시지를 보낼 수 있게 했습니다.",
  "rule.editInfoAdmins": "{who}님이 이 그룹 설정을 바꿔, 관리자만 그룹 정보를 수정할 수 있게 했습니다.",
  "rule.editInfoAdminsYou": "이 그룹 설정을 바꿔, 관리자만 그룹 정보를 수정할 수 있게 했습니다.",
  "rule.editInfoAll": "{who}님이 이 그룹 설정을 바꿔, 모든 멤버가 그룹 정보를 수정할 수 있게 했습니다.",
  "rule.editInfoAllYou": "이 그룹 설정을 바꿔, 모든 멤버가 그룹 정보를 수정할 수 있게 했습니다.",
  "rule.addMembersAdmins": "{who}님이 이 그룹 설정을 바꿔, 관리자만 다른 사람을 이 그룹에 추가할 수 있게 했습니다.",
  "rule.addMembersAdminsYou": "이 그룹 설정을 바꿔, 관리자만 다른 사람을 이 그룹에 추가할 수 있게 했습니다.",
  "rule.addMembersAll": "{who}님이 이 그룹 설정을 바꿔, 모든 멤버가 다른 사람을 이 그룹에 추가할 수 있게 했습니다.",
  "rule.addMembersAllYou": "이 그룹 설정을 바꿔, 모든 멤버가 다른 사람을 이 그룹에 추가할 수 있게 했습니다.",
  "rule.tagsAdmins": "{who}님이 관리자만 멤버 태그를 설정할 수 있도록 그룹 설정을 변경했어요",
  "rule.tagsAdminsYou": "관리자만 멤버 태그를 설정할 수 있도록 그룹 설정을 변경했어요",
  "rule.tagsAll": "{who}님이 모든 멤버가 자신의 멤버 태그를 설정할 수 있도록 그룹 설정을 변경했어요",
  "rule.tagsAllYou": "모든 멤버가 자신의 멤버 태그를 설정할 수 있도록 그룹 설정을 변경했어요",
  "historyShared": "{who}님이 {names}님에게 최근 메시지를 공유했어요",
  "historySharedYou": "{names}님에게 최근 메시지를 공유했어요",
  "historySharedWithYou": "{who}님이 나에게 최근 메시지를 공유했어요",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "family.started": "You now supervise {teen}’s account. Alerts about it come here. You can’t see their messages.", // en
  "family.startedTeen": "{parent} now supervises your account. They can’t read your messages or see who you talk to. Settings → Family shows exactly what they can see.", // en
  "family.changed": "You changed {teen}’s family settings", // en
  "family.changedTeen": "{parent} changed your family settings. Settings → Family shows them.", // en
  "family.inGroup_one": "{teen} is now in a group of {count} person", // en
  "family.inGroup_other": "{teen} is now in a group of {count} people", // en
  "family.inGroupTeen_one": "{parent} was told you’re now in a group of {count} person", // en
  "family.inGroupTeen_other": "{parent} was told you’re now in a group of {count} people", // en
  "family.leftGroup_one": "{teen} left a group of {count} person", // en
  "family.leftGroup_other": "{teen} left a group of {count} people", // en
  "family.leftGroupTeen_one": "{parent} was told you left a group of {count} person", // en
  "family.leftGroupTeen_other": "{parent} was told you left a group of {count} people", // en
  "family.removedGroup_one": "{teen} was removed from a group of {count} person", // en
  "family.removedGroup_other": "{teen} was removed from a group of {count} people", // en
  "family.removedGroupTeen_one": "{parent} was told you were removed from a group of {count} person", // en
  "family.removedGroupTeen_other": "{parent} was told you were removed from a group of {count} people", // en
  "family.groupSize": "A group {teen} is in has reached {size} people", // en
  "family.groupSizeTeen": "{parent} was told a group you’re in has reached {size} people", // en
  "family.request": "{teen} got a message request", // en
  "family.requestTeen": "{parent} was told you got a message request", // en
  "family.askMessage": "Someone new wants to message {teen}. Open Settings → Family to say yes or no.", // en
  "family.askMessageTeen": "Someone new wants to message you. {parent} was asked to say yes or no first.", // en
  "family.askGroup_one": "Someone wants to add {teen} to a group of {count} person. Open Settings → Family to say yes or no.", // en
  "family.askGroup_other": "Someone wants to add {teen} to a group of {count} people. Open Settings → Family to say yes or no.", // en
  "family.askGroupTeen_one": "Someone wants to add you to a group of {count} person. {parent} was asked to say yes or no first.", // en
  "family.askGroupTeen_other": "Someone wants to add you to a group of {count} people. {parent} was asked to say yes or no first.", // en
  "family.allowedMessage": "You said yes to a message request for {teen}. It’s theirs to accept or not.", // en
  "family.allowedMessageTeen": "{parent} said yes to a message request. It’s in your message requests, for you to accept or not.", // en
  "family.declinedMessage": "You said no to a message request for {teen}", // en
  "family.declinedMessageTeen": "{parent} said no to a message request for you", // en
  "family.allowedGroup": "You said yes to adding {teen} to a group", // en
  "family.allowedGroupTeen": "{parent} said yes to adding you to a group", // en
  "family.declinedGroup": "You said no to adding {teen} to a group", // en
  "family.declinedGroupTeen": "{parent} said no to adding you to a group", // en
  "family.endAsked": "{teen} asked to end supervision. It ends in 7 days, or now if you agree in Settings → Family.", // en
  "family.endAskedTeen": "You asked to end supervision, and {parent} was told. It ends in 7 days, or sooner if they agree.", // en
  "family.endKept": "{teen} chose to keep supervision", // en
  "family.endKeptTeen": "You chose to keep supervision, and {parent} was told", // en
  "family.ended": "Supervision of {teen}’s account has ended. Their settings are theirs to change again.", // en
  "family.endedTeen": "Supervision by {parent} has ended. Your settings are yours to change again.", // en
};

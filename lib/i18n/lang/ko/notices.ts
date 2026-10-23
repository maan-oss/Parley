import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ko: Translation<typeof en> = {
  created: "{who}님이 “{name}” 그룹을 만들었습니다.",
  createdYou: "“{name}” 그룹을 만들었습니다.",
  added: "{who}님이 {names}을(를) 추가했습니다.",
  addedYou: "{names}을(를) 추가했습니다.",
  addedYouTo: "{who}님이 회원님을 추가했습니다.",
  joinedByLink: "{who}님이 초대 링크로 참여했습니다.",
  joinedByLinkYou: "초대 링크로 참여했습니다.",
  left: "{who}님이 나갔습니다.",
  leftYou: "나갔습니다.",
  removed: "{who}님이 {them}님을 내보냈습니다.",
  removedYou: "{them}님을 내보냈습니다.",
  removedYouBy: "{who}님이 회원님을 내보냈습니다.",
  madeYouAdmin: "{who}님이 회원님을 관리자로 지정했습니다.",
  dismissedYouAdmin: "{who}님이 회원님의 관리자 권한을 해제했습니다.",
  noLongerAdmin: "더 이상 관리자가 아닙니다.",
  nowAdmin: "이제 관리자입니다.",
  renamed: "{who}님이 그룹 이름을 “{name}”(으)로 바꿨습니다.",
  renamedYou: "그룹 이름을 “{name}”(으)로 바꿨습니다.",
  createdSecret: "{who}님이 그룹을 만들었습니다.",
  createdSecretYou: "그룹을 만들었습니다.",
  renamedSecret: "{who}님이 그룹 이름을 바꿨습니다.",
  renamedSecretYou: "그룹 이름을 바꿨습니다.",
  descriptionChanged: "{who}님이 그룹 설명을 바꿨습니다.",
  descriptionChangedYou: "그룹 설명을 바꿨습니다.",
  descriptionDeleted: "{who}님이 그룹 설명을 삭제했습니다.",
  descriptionDeletedYou: "그룹 설명을 삭제했습니다.",
  photoChanged: "{who}님이 그룹 사진을 바꿨습니다.",
  photoChangedYou: "그룹 사진을 바꿨습니다.",
  photoRemoved: "{who}님이 그룹 사진을 삭제했습니다.",
  photoRemovedYou: "그룹 사진을 삭제했습니다.",
  channelPhotoChanged: "{who}님이 채널 사진을 바꿨습니다.",
  channelPhotoChangedYou: "채널 사진을 바꿨습니다.",
  channelPhotoRemoved: "{who}님이 채널 사진을 삭제했습니다.",
  channelPhotoRemovedYou: "채널 사진을 삭제했습니다.",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

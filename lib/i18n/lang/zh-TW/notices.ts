import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const zhTW: Translation<typeof en> = {
  created: "{who}建立了「{name}」",
  createdYou: "你建立了「{name}」",
  added: "{who}新增了{names}",
  addedYou: "你新增了{names}",
  addedYouTo: "{who}把你加入了",
  joinedByLink: "{who}透過邀請連結加入",
  joinedByLinkYou: "你透過邀請連結加入",
  left: "{who}離開了",
  leftYou: "你離開了",
  removed: "{who}移除了{them}",
  removedYou: "你移除了{them}",
  removedYouBy: "{who}把你移除了",
  madeYouAdmin: "{who}讓你成為管理員",
  dismissedYouAdmin: "{who}取消了你的管理員身分",
  noLongerAdmin: "你已不再是管理員",
  nowAdmin: "你現在是管理員",
  renamed: "{who}將群組名稱改為「{name}」",
  renamedYou: "你將群組名稱改為「{name}」",
  createdSecret: "{who}建立了群組",
  createdSecretYou: "你建立了群組",
  renamedSecret: "{who}變更了群組名稱",
  renamedSecretYou: "你變更了群組名稱",
  descriptionChanged: "{who}變更了群組說明",
  descriptionChangedYou: "你變更了群組說明",
  descriptionDeleted: "{who}刪除了群組說明",
  descriptionDeletedYou: "你刪除了群組說明",
  photoChanged: "{who}變更了群組照片",
  photoChangedYou: "你變更了群組照片",
  photoRemoved: "{who}移除了群組照片",
  photoRemovedYou: "你移除了群組照片",
  channelPhotoChanged: "{who}變更了頻道照片",
  channelPhotoChangedYou: "你變更了頻道照片",
  channelPhotoRemoved: "{who}移除了頻道照片",
  channelPhotoRemovedYou: "你移除了頻道照片",
  "rule.sendAdmins": "{who}將此群組的設定改為只有管理員可以傳送訊息",
  "rule.sendAdminsYou": "你將此群組的設定改為只有管理員可以傳送訊息",
  "rule.sendAll": "{who}將此群組的設定改為所有成員都可以傳送訊息",
  "rule.sendAllYou": "你將此群組的設定改為所有成員都可以傳送訊息",
  "rule.editInfoAdmins": "{who}將此群組的設定改為只有管理員可以編輯群組資訊",
  "rule.editInfoAdminsYou": "你將此群組的設定改為只有管理員可以編輯群組資訊",
  "rule.editInfoAll": "{who}將此群組的設定改為所有成員都可以編輯群組資訊",
  "rule.editInfoAllYou": "你將此群組的設定改為所有成員都可以編輯群組資訊",
  "rule.addMembersAdmins": "{who}將此群組的設定改為只有管理員可以新增成員",
  "rule.addMembersAdminsYou": "你將此群組的設定改為只有管理員可以新增成員",
  "rule.addMembersAll": "{who}將此群組的設定改為所有成員都可以新增成員",
  "rule.addMembersAllYou": "你將此群組的設定改為所有成員都可以新增成員",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

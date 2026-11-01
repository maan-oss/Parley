import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const zhTW: Translation<typeof en> = {
  "created": "{who}建立了「{name}」",
  "createdYou": "你建立了「{name}」",
  "added": "{who}新增了{names}",
  "addedYou": "你新增了{names}",
  "addedYouTo": "{who}把你加入了",
  "joinedByLink": "{who}透過邀請連結加入",
  "joinedByLinkYou": "你透過邀請連結加入",
  "left": "{who}離開了",
  "leftYou": "你離開了",
  "removed": "{who}移除了{them}",
  "removedYou": "你移除了{them}",
  "removedYouBy": "{who}把你移除了",
  "madeYouAdmin": "{who}讓你成為管理員",
  "dismissedYouAdmin": "{who}取消了你的管理員身分",
  "noLongerAdmin": "你已不再是管理員",
  "nowAdmin": "你現在是管理員",
  "renamed": "{who}將群組名稱改為「{name}」",
  "renamedYou": "你將群組名稱改為「{name}」",
  "createdSecret": "{who}建立了群組",
  "createdSecretYou": "你建立了群組",
  "renamedSecret": "{who}變更了群組名稱",
  "renamedSecretYou": "你變更了群組名稱",
  "descriptionChanged": "{who}變更了群組說明",
  "descriptionChangedYou": "你變更了群組說明",
  "descriptionDeleted": "{who}刪除了群組說明",
  "descriptionDeletedYou": "你刪除了群組說明",
  "photoChanged": "{who}變更了群組照片",
  "photoChangedYou": "你變更了群組照片",
  "photoRemoved": "{who}移除了群組照片",
  "photoRemovedYou": "你移除了群組照片",
  "channelPhotoChanged": "{who}變更了頻道照片",
  "channelPhotoChangedYou": "你變更了頻道照片",
  "channelPhotoRemoved": "{who}移除了頻道照片",
  "channelPhotoRemovedYou": "你移除了頻道照片",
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
  "rule.tagsAdmins": "{who}將此群組的設定改為只有管理員可以設定成員標籤",
  "rule.tagsAdminsYou": "你將此群組的設定改為只有管理員可以設定成員標籤",
  "rule.tagsAll": "{who}將此群組的設定改為所有成員都可以設定自己的成員標籤",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "你將此群組的設定改為所有成員都可以設定自己的成員標籤",
  "historyShared": "{who}向 {names} 分享了近期訊息",
  "historySharedYou": "你向 {names} 分享了近期訊息",
  "historySharedWithYou": "{who}向你分享了近期訊息",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const zhCN: Translation<typeof en> = {
  "created": "{who} 创建了“{name}”",
  "createdYou": "你创建了“{name}”",
  "added": "{who} 添加了 {names}",
  "addedYou": "你添加了 {names}",
  "addedYouTo": "{who} 把你加了进来",
  "joinedByLink": "{who} 通过邀请链接加入了群组",
  "joinedByLinkYou": "你通过邀请链接加入了群组",
  "left": "{who} 退出了群组",
  "leftYou": "你退出了群组",
  "removed": "{who} 移除了 {them}",
  "removedYou": "你移除了 {them}",
  "removedYouBy": "{who} 将你移除了",
  "madeYouAdmin": "{who} 将你设为管理员",
  "dismissedYouAdmin": "{who} 取消了你的管理员身份",
  "noLongerAdmin": "你已不再是管理员",
  "nowAdmin": "你现在是管理员",
  "renamed": "{who} 将群组名称改为“{name}”",
  "renamedYou": "你将群组名称改为“{name}”",
  "createdSecret": "{who} 创建了群组",
  "createdSecretYou": "你创建了群组",
  "renamedSecret": "{who} 更改了群组名称",
  "renamedSecretYou": "你更改了群组名称",
  "descriptionChanged": "{who} 更改了群组描述",
  "descriptionChangedYou": "你更改了群组描述",
  "descriptionDeleted": "{who} 删除了群组描述",
  "descriptionDeletedYou": "你删除了群组描述",
  "photoChanged": "{who} 更换了群组照片",
  "photoChangedYou": "你更换了群组照片",
  "photoRemoved": "{who} 移除了群组照片",
  "photoRemovedYou": "你移除了群组照片",
  "channelPhotoChanged": "{who} 更换了频道照片",
  "channelPhotoChangedYou": "你更换了频道照片",
  "channelPhotoRemoved": "{who} 移除了频道照片",
  "channelPhotoRemovedYou": "你移除了频道照片",
  "rule.sendAdmins": "{who} 将此群组的设置改为仅管理员可以发送消息",
  "rule.sendAdminsYou": "你将此群组的设置改为仅管理员可以发送消息",
  "rule.sendAll": "{who} 将此群组的设置改为允许所有成员发送消息",
  "rule.sendAllYou": "你将此群组的设置改为允许所有成员发送消息",
  "rule.editInfoAdmins": "{who} 将此群组的设置改为仅管理员可以编辑群组信息",
  "rule.editInfoAdminsYou": "你将此群组的设置改为仅管理员可以编辑群组信息",
  "rule.editInfoAll": "{who} 将此群组的设置改为允许所有成员编辑群组信息",
  "rule.editInfoAllYou": "你将此群组的设置改为允许所有成员编辑群组信息",
  "rule.addMembersAdmins": "{who} 将此群组的设置改为仅管理员可以添加他人进入此群组",
  "rule.addMembersAdminsYou": "你将此群组的设置改为仅管理员可以添加他人进入此群组",
  "rule.addMembersAll": "{who} 将此群组的设置改为允许所有成员添加他人进入此群组",
  "rule.addMembersAllYou": "你将此群组的设置改为允许所有成员添加他人进入此群组",
  "rule.tagsAdmins": "{who} 已更改群组设置，仅允许管理员设置成员标签",
  "rule.tagsAdminsYou": "你已更改群组设置，仅允许管理员设置成员标签",
  "rule.tagsAll": "{who} 已更改群组设置，允许所有成员设置自己的成员标签",
  "rule.tagsAllYou": "你已更改群组设置，允许所有成员设置自己的成员标签",
  "historyShared": "{who} 与 {names} 分享了最近的消息",
  "historySharedYou": "你与 {names} 分享了最近的消息",
  "historySharedWithYou": "{who} 与你分享了最近的消息",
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

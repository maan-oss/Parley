import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const zhCN: Translation<typeof en> = {
  created: "{who} 创建了“{name}”",
  createdYou: "你创建了“{name}”",
  added: "{who} 添加了 {names}",
  addedYou: "你添加了 {names}",
  addedYouTo: "{who} 把你加了进来",
  joinedByLink: "{who} 通过邀请链接加入了群组",
  joinedByLinkYou: "你通过邀请链接加入了群组",
  left: "{who} 退出了群组",
  leftYou: "你退出了群组",
  removed: "{who} 移除了 {them}",
  removedYou: "你移除了 {them}",
  removedYouBy: "{who} 将你移除了",
  madeYouAdmin: "{who} 将你设为管理员",
  dismissedYouAdmin: "{who} 取消了你的管理员身份",
  noLongerAdmin: "你已不再是管理员",
  nowAdmin: "你现在是管理员",
  renamed: "{who} 将群组名称改为“{name}”",
  renamedYou: "你将群组名称改为“{name}”",
  createdSecret: "{who} 创建了群组",
  createdSecretYou: "你创建了群组",
  renamedSecret: "{who} 更改了群组名称",
  renamedSecretYou: "你更改了群组名称",
  descriptionChanged: "{who} 更改了群组描述",
  descriptionChangedYou: "你更改了群组描述",
  descriptionDeleted: "{who} 删除了群组描述",
  descriptionDeletedYou: "你删除了群组描述",
  photoChanged: "{who} 更换了群组照片",
  photoChangedYou: "你更换了群组照片",
  photoRemoved: "{who} 移除了群组照片",
  photoRemovedYou: "你移除了群组照片",
  channelPhotoChanged: "{who} 更换了频道照片",
  channelPhotoChangedYou: "你更换了频道照片",
  channelPhotoRemoved: "{who} 移除了频道照片",
  channelPhotoRemovedYou: "你移除了频道照片",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

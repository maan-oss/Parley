import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const vi: Translation<typeof en> = {
  "created": "{who} đã tạo “{name}”",
  "createdYou": "Bạn đã tạo “{name}”",
  "added": "{who} đã thêm {names}",
  "addedYou": "Bạn đã thêm {names}",
  "addedYouTo": "{who} đã thêm bạn",
  "joinedByLink": "{who} đã tham gia bằng liên kết mời",
  "joinedByLinkYou": "Bạn đã tham gia bằng liên kết mời",
  "left": "{who} đã rời đi",
  "leftYou": "Bạn đã rời đi",
  "removed": "{who} đã xóa {them}",
  "removedYou": "Bạn đã xóa {them}",
  "removedYouBy": "{who} đã xóa bạn",
  "madeYouAdmin": "{who} đã đặt bạn làm quản trị viên",
  "dismissedYouAdmin": "{who} đã gỡ quyền quản trị viên của bạn",
  "noLongerAdmin": "Bạn không còn là quản trị viên",
  "nowAdmin": "Bạn hiện là quản trị viên",
  "renamed": "{who} đã đổi tên nhóm thành “{name}”",
  "renamedYou": "Bạn đã đổi tên nhóm thành “{name}”",
  "createdSecret": "{who} đã tạo nhóm",
  "createdSecretYou": "Bạn đã tạo nhóm",
  "renamedSecret": "{who} đã đổi tên nhóm",
  "renamedSecretYou": "Bạn đã đổi tên nhóm",
  "descriptionChanged": "{who} đã thay đổi mô tả nhóm",
  "descriptionChangedYou": "Bạn đã thay đổi mô tả nhóm",
  "descriptionDeleted": "{who} đã xóa mô tả nhóm",
  "descriptionDeletedYou": "Bạn đã xóa mô tả nhóm",
  "photoChanged": "{who} đã đổi ảnh nhóm",
  "photoChangedYou": "Bạn đã đổi ảnh nhóm",
  "photoRemoved": "{who} đã xóa ảnh nhóm",
  "photoRemovedYou": "Bạn đã xóa ảnh nhóm",
  "channelPhotoChanged": "{who} đã đổi ảnh kênh",
  "channelPhotoChangedYou": "Bạn đã đổi ảnh kênh",
  "channelPhotoRemoved": "{who} đã xóa ảnh kênh",
  "channelPhotoRemovedYou": "Bạn đã xóa ảnh kênh",
  "rule.sendAdmins": "{who} đã thay đổi cài đặt nhóm, chỉ quản trị viên được gửi tin nhắn vào nhóm này",
  "rule.sendAdminsYou": "Bạn đã thay đổi cài đặt nhóm, chỉ quản trị viên được gửi tin nhắn vào nhóm này",
  "rule.sendAll": "{who} đã thay đổi cài đặt nhóm, mọi thành viên đều được gửi tin nhắn vào nhóm này",
  "rule.sendAllYou": "Bạn đã thay đổi cài đặt nhóm, mọi thành viên đều được gửi tin nhắn vào nhóm này",
  "rule.editInfoAdmins": "{who} đã thay đổi cài đặt nhóm, chỉ quản trị viên được sửa thông tin của nhóm này",
  "rule.editInfoAdminsYou": "Bạn đã thay đổi cài đặt nhóm, chỉ quản trị viên được sửa thông tin của nhóm này",
  "rule.editInfoAll": "{who} đã thay đổi cài đặt nhóm, mọi thành viên đều được sửa thông tin của nhóm này",
  "rule.editInfoAllYou": "Bạn đã thay đổi cài đặt nhóm, mọi thành viên đều được sửa thông tin của nhóm này",
  "rule.addMembersAdmins": "{who} đã thay đổi cài đặt nhóm, chỉ quản trị viên được thêm người khác vào nhóm này",
  "rule.addMembersAdminsYou": "Bạn đã thay đổi cài đặt nhóm, chỉ quản trị viên được thêm người khác vào nhóm này",
  "rule.addMembersAll": "{who} đã thay đổi cài đặt nhóm, mọi thành viên đều được thêm người khác vào nhóm này",
  "rule.addMembersAllYou": "Bạn đã thay đổi cài đặt nhóm, mọi thành viên đều được thêm người khác vào nhóm này",
  "rule.tagsAdmins": "{who} đã thay đổi cài đặt nhóm để chỉ quản trị viên mới đặt được thẻ thành viên",
  "rule.tagsAdminsYou": "Bạn đã thay đổi cài đặt nhóm để chỉ quản trị viên mới đặt được thẻ thành viên",
  "rule.tagsAll": "{who} đã thay đổi cài đặt nhóm để mọi thành viên đều tự đặt được thẻ thành viên của mình",
  "rule.tagsAllYou": "Bạn đã thay đổi cài đặt nhóm để mọi thành viên đều tự đặt được thẻ thành viên của mình",
  "historyShared": "{who} đã chia sẻ tin nhắn gần đây với {names}",
  "historySharedYou": "Bạn đã chia sẻ tin nhắn gần đây với {names}",
  "historySharedWithYou": "{who} đã chia sẻ tin nhắn gần đây với bạn",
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

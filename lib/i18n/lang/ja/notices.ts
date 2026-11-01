import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ja: Translation<typeof en> = {
  "created": "{who}が「{name}」を作成しました",
  "createdYou": "「{name}」を作成しました",
  "added": "{who}が{names}を追加しました",
  "addedYou": "{names}を追加しました",
  "addedYouTo": "{who}があなたを追加しました",
  "joinedByLink": "{who}が招待リンクから参加しました",
  "joinedByLinkYou": "招待リンクから参加しました",
  "left": "{who}が退出しました",
  "leftYou": "退出しました",
  "removed": "{who}が{them}を削除しました",
  "removedYou": "{them}を削除しました",
  "removedYouBy": "{who}があなたを削除しました",
  "madeYouAdmin": "{who}があなたを管理者にしました",
  "dismissedYouAdmin": "{who}があなたの管理者権限を解除しました",
  "noLongerAdmin": "あなたは管理者ではなくなりました",
  "nowAdmin": "あなたは管理者になりました",
  "renamed": "{who}がグループ名を「{name}」に変更しました",
  "renamedYou": "グループ名を「{name}」に変更しました",
  "createdSecret": "{who}がグループを作成しました",
  "createdSecretYou": "グループを作成しました",
  "renamedSecret": "{who}がグループ名を変更しました",
  "renamedSecretYou": "グループ名を変更しました",
  "descriptionChanged": "{who}がグループの説明を変更しました",
  "descriptionChangedYou": "グループの説明を変更しました",
  "descriptionDeleted": "{who}がグループの説明を削除しました",
  "descriptionDeletedYou": "グループの説明を削除しました",
  "photoChanged": "{who}がグループの写真を変更しました",
  "photoChangedYou": "グループの写真を変更しました",
  "photoRemoved": "{who}がグループの写真を削除しました",
  "photoRemovedYou": "グループの写真を削除しました",
  "channelPhotoChanged": "{who}がチャンネルの写真を変更しました",
  "channelPhotoChangedYou": "チャンネルの写真を変更しました",
  "channelPhotoRemoved": "{who}がチャンネルの写真を削除しました",
  "channelPhotoRemovedYou": "チャンネルの写真を削除しました",
  "rule.sendAdmins": "{who}がこのグループの設定を変更し、メッセージを送信できるのを管理者だけにしました",
  "rule.sendAdminsYou": "このグループの設定を変更し、メッセージを送信できるのを管理者だけにしました",
  "rule.sendAll": "{who}がこのグループの設定を変更し、メッセージを送信できるのを全メンバーにしました",
  "rule.sendAllYou": "このグループの設定を変更し、メッセージを送信できるのを全メンバーにしました",
  "rule.editInfoAdmins": "{who}がこのグループの設定を変更し、グループ情報を編集できるのを管理者だけにしました",
  "rule.editInfoAdminsYou": "このグループの設定を変更し、グループ情報を編集できるのを管理者だけにしました",
  "rule.editInfoAll": "{who}がこのグループの設定を変更し、グループ情報を編集できるのを全メンバーにしました",
  "rule.editInfoAllYou": "このグループの設定を変更し、グループ情報を編集できるのを全メンバーにしました",
  "rule.addMembersAdmins": "{who}がこのグループの設定を変更し、他の人を追加できるのを管理者だけにしました",
  "rule.addMembersAdminsYou": "このグループの設定を変更し、他の人を追加できるのを管理者だけにしました",
  "rule.addMembersAll": "{who}がこのグループの設定を変更し、他の人を追加できるのを全メンバーにしました",
  "rule.addMembersAllYou": "このグループの設定を変更し、他の人を追加できるのを全メンバーにしました",
  "rule.tagsAdmins": "{who}がグループの設定を変更し、メンバータグを設定できるのを管理者のみにしました",
  "rule.tagsAdminsYou": "あなたがグループの設定を変更し、メンバータグを設定できるのを管理者のみにしました",
  "rule.tagsAll": "{who}がグループの設定を変更し、全メンバーが自分のメンバータグを設定できるようにしました",
  "rule.tagsAllYou": "あなたがグループの設定を変更し、全メンバーが自分のメンバータグを設定できるようにしました",
  "historyShared": "{who}が{names}に最近のメッセージを共有しました",
  "historySharedYou": "あなたが{names}に最近のメッセージを共有しました",
  "historySharedWithYou": "{who}があなたに最近のメッセージを共有しました",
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

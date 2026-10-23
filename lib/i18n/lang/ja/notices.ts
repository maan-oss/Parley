import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ja: Translation<typeof en> = {
  created: "{who}が「{name}」を作成しました",
  createdYou: "「{name}」を作成しました",
  added: "{who}が{names}を追加しました",
  addedYou: "{names}を追加しました",
  addedYouTo: "{who}があなたを追加しました",
  joinedByLink: "{who}が招待リンクから参加しました",
  joinedByLinkYou: "招待リンクから参加しました",
  left: "{who}が退出しました",
  leftYou: "退出しました",
  removed: "{who}が{them}を削除しました",
  removedYou: "{them}を削除しました",
  removedYouBy: "{who}があなたを削除しました",
  madeYouAdmin: "{who}があなたを管理者にしました",
  dismissedYouAdmin: "{who}があなたの管理者権限を解除しました",
  noLongerAdmin: "あなたは管理者ではなくなりました",
  nowAdmin: "あなたは管理者になりました",
  renamed: "{who}がグループ名を「{name}」に変更しました",
  renamedYou: "グループ名を「{name}」に変更しました",
  createdSecret: "{who}がグループを作成しました",
  createdSecretYou: "グループを作成しました",
  renamedSecret: "{who}がグループ名を変更しました",
  renamedSecretYou: "グループ名を変更しました",
  descriptionChanged: "{who}がグループの説明を変更しました",
  descriptionChangedYou: "グループの説明を変更しました",
  descriptionDeleted: "{who}がグループの説明を削除しました",
  descriptionDeletedYou: "グループの説明を削除しました",
  photoChanged: "{who}がグループの写真を変更しました",
  photoChangedYou: "グループの写真を変更しました",
  photoRemoved: "{who}がグループの写真を削除しました",
  photoRemovedYou: "グループの写真を削除しました",
  channelPhotoChanged: "{who}がチャンネルの写真を変更しました",
  channelPhotoChangedYou: "チャンネルの写真を変更しました",
  channelPhotoRemoved: "{who}がチャンネルの写真を削除しました",
  channelPhotoRemovedYou: "チャンネルの写真を削除しました",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

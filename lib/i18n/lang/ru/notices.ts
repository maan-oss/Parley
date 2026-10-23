import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ru: Translation<typeof en> = {
  created: "{who} создал(а) группу «{name}»",
  createdYou: "Вы создали группу «{name}»",
  added: "{who} добавил(а): {names}",
  addedYou: "Вы добавили: {names}",
  addedYouTo: "{who} добавил(а) вас",
  joinedByLink: "{who} присоединился(ась) по ссылке-приглашению",
  joinedByLinkYou: "Вы присоединились по ссылке-приглашению",
  left: "{who} покинул(а) группу",
  leftYou: "Вы вышли из группы",
  removed: "{who} исключил(а) из группы: {them}",
  removedYou: "Вы исключили из группы: {them}",
  removedYouBy: "{who} исключил(а) вас из группы",
  madeYouAdmin: "{who} назначил(а) вас администратором",
  dismissedYouAdmin: "{who} снял(а) с вас права администратора",
  noLongerAdmin: "Права администратора с вас сняты",
  nowAdmin: "Вам назначены права администратора",
  renamed: "{who} изменил(а) название группы на «{name}»",
  renamedYou: "Вы изменили название группы на «{name}»",
  createdSecret: "{who} создал(а) группу",
  createdSecretYou: "Вы создали группу",
  renamedSecret: "{who} изменил(а) название группы",
  renamedSecretYou: "Вы изменили название группы",
  descriptionChanged: "{who} изменил(а) описание группы",
  descriptionChangedYou: "Вы изменили описание группы",
  descriptionDeleted: "{who} удалил(а) описание группы",
  descriptionDeletedYou: "Вы удалили описание группы",
  photoChanged: "{who} изменил(а) фото группы",
  photoChangedYou: "Вы изменили фото группы",
  photoRemoved: "{who} удалил(а) фото группы",
  photoRemovedYou: "Вы удалили фото группы",
  channelPhotoChanged: "{who} изменил(а) фото канала",
  channelPhotoChangedYou: "Вы изменили фото канала",
  channelPhotoRemoved: "{who} удалил(а) фото канала",
  channelPhotoRemovedYou: "Вы удалили фото канала",
  "rule.sendAdmins": "{who} изменил(а) настройки группы: писать в группу могут только администраторы",
  "rule.sendAdminsYou": "Вы изменили настройки группы: писать в группу могут только администраторы",
  "rule.sendAll": "{who} изменил(а) настройки группы: писать в группу могут все участники",
  "rule.sendAllYou": "Вы изменили настройки группы: писать в группу могут все участники",
  "rule.editInfoAdmins": "{who} изменил(а) настройки группы: менять данные группы могут только администраторы",
  "rule.editInfoAdminsYou": "Вы изменили настройки группы: менять данные группы могут только администраторы",
  "rule.editInfoAll": "{who} изменил(а) настройки группы: менять данные группы могут все участники",
  "rule.editInfoAllYou": "Вы изменили настройки группы: менять данные группы могут все участники",
  "rule.addMembersAdmins": "{who} изменил(а) настройки группы: добавлять участников могут только администраторы",
  "rule.addMembersAdminsYou": "Вы изменили настройки группы: добавлять участников могут только администраторы",
  "rule.addMembersAll": "{who} изменил(а) настройки группы: добавлять участников могут все участники",
  "rule.addMembersAllYou": "Вы изменили настройки группы: добавлять участников могут все участники",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

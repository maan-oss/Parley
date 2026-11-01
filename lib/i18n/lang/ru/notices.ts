import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ru: Translation<typeof en> = {
  "created": "{who} создал(а) группу «{name}»",
  "createdYou": "Вы создали группу «{name}»",
  "added": "{who} добавил(а): {names}",
  "addedYou": "Вы добавили: {names}",
  "addedYouTo": "{who} добавил(а) вас",
  "joinedByLink": "{who} присоединился(ась) по ссылке-приглашению",
  "joinedByLinkYou": "Вы присоединились по ссылке-приглашению",
  "left": "{who} покинул(а) группу",
  "leftYou": "Вы вышли из группы",
  "removed": "{who} исключил(а) из группы: {them}",
  "removedYou": "Вы исключили из группы: {them}",
  "removedYouBy": "{who} исключил(а) вас из группы",
  "madeYouAdmin": "{who} назначил(а) вас администратором",
  "dismissedYouAdmin": "{who} снял(а) с вас права администратора",
  "noLongerAdmin": "Права администратора с вас сняты",
  "nowAdmin": "Вам назначены права администратора",
  "renamed": "{who} изменил(а) название группы на «{name}»",
  "renamedYou": "Вы изменили название группы на «{name}»",
  "createdSecret": "{who} создал(а) группу",
  "createdSecretYou": "Вы создали группу",
  "renamedSecret": "{who} изменил(а) название группы",
  "renamedSecretYou": "Вы изменили название группы",
  "descriptionChanged": "{who} изменил(а) описание группы",
  "descriptionChangedYou": "Вы изменили описание группы",
  "descriptionDeleted": "{who} удалил(а) описание группы",
  "descriptionDeletedYou": "Вы удалили описание группы",
  "photoChanged": "{who} изменил(а) фото группы",
  "photoChangedYou": "Вы изменили фото группы",
  "photoRemoved": "{who} удалил(а) фото группы",
  "photoRemovedYou": "Вы удалили фото группы",
  "channelPhotoChanged": "{who} изменил(а) фото канала",
  "channelPhotoChangedYou": "Вы изменили фото канала",
  "channelPhotoRemoved": "{who} удалил(а) фото канала",
  "channelPhotoRemovedYou": "Вы удалили фото канала",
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
  "rule.tagsAdmins": "{who} изменил(а) настройки группы: теперь метки участников могут задавать только администраторы",
  "rule.tagsAdminsYou": "Вы изменили настройки группы: теперь метки участников могут задавать только администраторы",
  "rule.tagsAll": "{who} изменил(а) настройки группы: теперь все участники могут задавать себе метки",
  "rule.tagsAllYou": "Вы изменили настройки группы: теперь все участники могут задавать себе метки",
  "historyShared": "{who} поделился(ась) недавними сообщениями с участниками: {names}",
  "historySharedYou": "Вы поделились недавними сообщениями с участниками: {names}",
  "historySharedWithYou": "{who} поделился(ась) с вами недавними сообщениями",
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

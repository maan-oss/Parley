import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const bg: Translation<typeof en> = {
  "created": "{who} създаде „{name}“",
  "createdYou": "Вие създадохте „{name}“",
  "added": "{who} добави {names}",
  "addedYou": "Вие добавихте {names}",
  "addedYouTo": "{who} ви добави",
  "joinedByLink": "{who} се присъедини чрез линк за покана",
  "joinedByLinkYou": "Вие се присъединихте чрез линк за покана",
  "left": "{who} напусна",
  "leftYou": "Вие напуснахте",
  "removed": "{who} премахна {them}",
  "removedYou": "Вие премахнахте {them}",
  "removedYouBy": "{who} ви премахна",
  "madeYouAdmin": "{who} ви направи администратор",
  "dismissedYouAdmin": "{who} ви отстрани като администратор",
  "noLongerAdmin": "Вече не сте администратор",
  "nowAdmin": "Вече сте администратор",
  "renamed": "{who} промени името на групата на „{name}“",
  "renamedYou": "Вие променихте името на групата на „{name}“",
  "createdSecret": "{who} създаде групата",
  "createdSecretYou": "Вие създадохте групата",
  "renamedSecret": "{who} промени името на групата",
  "renamedSecretYou": "Вие променихте името на групата",
  "descriptionChanged": "{who} промени описанието на групата",
  "descriptionChangedYou": "Вие променихте описанието на групата",
  "descriptionDeleted": "{who} изтри описанието на групата",
  "descriptionDeletedYou": "Вие изтрихте описанието на групата",
  "photoChanged": "{who} смени снимката на групата",
  "photoChangedYou": "Вие сменихте снимката на групата",
  "photoRemoved": "{who} премахна снимката на групата",
  "photoRemovedYou": "Вие премахнахте снимката на групата",
  "channelPhotoChanged": "{who} смени снимката на канала",
  "channelPhotoChangedYou": "Вие сменихте снимката на канала",
  "channelPhotoRemoved": "{who} премахна снимката на канала",
  "channelPhotoRemovedYou": "Вие премахнахте снимката на канала",
  "rule.sendAdmins": "{who} промени настройките на групата, така че само администраторите да могат да изпращат съобщения в нея",
  "rule.sendAdminsYou": "Вие променихте настройките на групата, така че само администраторите да могат да изпращат съобщения в нея",
  "rule.sendAll": "{who} промени настройките на групата, така че всички членове да могат да изпращат съобщения в нея",
  "rule.sendAllYou": "Вие променихте настройките на групата, така че всички членове да могат да изпращат съобщения в нея",
  "rule.editInfoAdmins": "{who} промени настройките на групата, така че само администраторите да могат да редактират информацията за групата",
  "rule.editInfoAdminsYou": "Вие променихте настройките на групата, така че само администраторите да могат да редактират информацията за групата",
  "rule.editInfoAll": "{who} промени настройките на групата, така че всички членове да могат да редактират информацията за групата",
  "rule.editInfoAllYou": "Вие променихте настройките на групата, така че всички членове да могат да редактират информацията за групата",
  "rule.addMembersAdmins": "{who} промени настройките на групата, така че само администраторите да могат да добавят други хора в групата",
  "rule.addMembersAdminsYou": "Вие променихте настройките на групата, така че само администраторите да могат да добавят други хора в групата",
  "rule.addMembersAll": "{who} промени настройките на групата, така че всички членове да могат да добавят други хора в групата",
  "rule.addMembersAllYou": "Вие променихте настройките на групата, така че всички членове да могат да добавят други хора в групата",
  "rule.tagsAdmins": "{who} промени настройките на групата, така че само администраторите да могат да задават етикети на членове",
  "rule.tagsAdminsYou": "Вие променихте настройките на групата, така че само администраторите да могат да задават етикети на членове",
  "rule.tagsAll": "{who} промени настройките на групата, така че всички членове да могат да задават собствен етикет",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Вие променихте настройките на групата, така че всички членове да могат да задават собствен етикет",
  "historyShared": "{who} сподели скорошни съобщения с {names}",
  "historySharedYou": "Вие споделихте скорошни съобщения с {names}",
  "historySharedWithYou": "{who} сподели скорошни съобщения с вас",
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

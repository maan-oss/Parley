import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const mk: Translation<typeof en> = {
  "created": "{who} ја создаде „{name}“",
  "createdYou": "Вие ја создадовте „{name}“",
  "added": "{who} додаде {names}",
  "addedYou": "Вие додадовте {names}",
  "addedYouTo": "{who} ве додаде",
  "joinedByLink": "{who} се придружи со врска за покана",
  "joinedByLinkYou": "Вие се придруживте со врска за покана",
  "left": "{who} излезе",
  "leftYou": "Вие излеговте",
  "removed": "{who} го отстрани {them}",
  "removedYou": "Вие го отстранивте {them}",
  "removedYouBy": "{who} ве отстрани",
  "madeYouAdmin": "{who} ве направи администратор",
  "dismissedYouAdmin": "{who} ве отстрани како администратор",
  "noLongerAdmin": "Повеќе не сте администратор",
  "nowAdmin": "Сега сте администратор",
  "renamed": "{who} го промени името на групата во „{name}“",
  "renamedYou": "Вие го променивте името на групата во „{name}“",
  "createdSecret": "{who} ја создаде групата",
  "createdSecretYou": "Вие ја создадовте групата",
  "renamedSecret": "{who} го промени името на групата",
  "renamedSecretYou": "Вие го променивте името на групата",
  "descriptionChanged": "{who} го промени описот на групата",
  "descriptionChangedYou": "Вие го променивте описот на групата",
  "descriptionDeleted": "{who} го избриша описот на групата",
  "descriptionDeletedYou": "Вие го избришавте описот на групата",
  "photoChanged": "{who} ја промени фотографијата на групата",
  "photoChangedYou": "Вие ја променивте фотографијата на групата",
  "photoRemoved": "{who} ја отстрани фотографијата на групата",
  "photoRemovedYou": "Вие ја отстранивте фотографијата на групата",
  "channelPhotoChanged": "{who} ја промени фотографијата на каналот",
  "channelPhotoChangedYou": "Вие ја променивте фотографијата на каналот",
  "channelPhotoRemoved": "{who} ја отстрани фотографијата на каналот",
  "channelPhotoRemovedYou": "Вие ја отстранивте фотографијата на каналот",
  "rule.sendAdmins": "{who} ги промени поставките на оваа група така што само администраторите можат да испраќаат пораки во оваа група",
  "rule.sendAdminsYou": "Вие ги променивте поставките на оваа група така што само администраторите можат да испраќаат пораки во оваа група",
  "rule.sendAll": "{who} ги промени поставките на оваа група така што сите членови можат да испраќаат пораки во оваа група",
  "rule.sendAllYou": "Вие ги променивте поставките на оваа група така што сите членови можат да испраќаат пораки во оваа група",
  "rule.editInfoAdmins": "{who} ги промени поставките на оваа група така што само администраторите можат да ги уредуваат информациите за групата",
  "rule.editInfoAdminsYou": "Вие ги променивте поставките на оваа група така што само администраторите можат да ги уредуваат информациите за групата",
  "rule.editInfoAll": "{who} ги промени поставките на оваа група така што сите членови можат да ги уредуваат информациите за групата",
  "rule.editInfoAllYou": "Вие ги променивте поставките на оваа група така што сите членови можат да ги уредуваат информациите за групата",
  "rule.addMembersAdmins": "{who} ги промени поставките на оваа група така што само администраторите можат да додаваат други во групата",
  "rule.addMembersAdminsYou": "Вие ги променивте поставките на оваа група така што само администраторите можат да додаваат други во групата",
  "rule.addMembersAll": "{who} ги промени поставките на оваа група така што сите членови можат да додаваат други во групата",
  "rule.addMembersAllYou": "Вие ги променивте поставките на оваа група така што сите членови можат да додаваат други во групата",
  "rule.tagsAdmins": "{who} ги промени поставките на групата така што само администраторите да можат да поставуваат ознаки на членови",
  "rule.tagsAdminsYou": "Вие ги променивте поставките на групата така што само администраторите да можат да поставуваат ознаки на членови",
  "rule.tagsAll": "{who} ги промени поставките на групата така што сите членови да можат да поставуваат своја ознака",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Вие ги променивте поставките на групата така што сите членови да можат да поставуваат своја ознака",
  "historyShared": "{who} сподели неодамнешни пораки со {names}",
  "historySharedYou": "Вие споделивте неодамнешни пораки со {names}",
  "historySharedWithYou": "{who} сподели неодамнешни пораки со вас",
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

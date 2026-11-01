import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const uk: Translation<typeof en> = {
  "created": "{who} створив(ла) “{name}”",
  "createdYou": "Ви створили “{name}”",
  "added": "{who} додав(ла) {names}",
  "addedYou": "Ви додали {names}",
  "addedYouTo": "{who} додав(ла) вас",
  "joinedByLink": "{who} приєднався(лася) за посиланням-запрошенням",
  "joinedByLinkYou": "Ви приєдналися за посиланням-запрошенням",
  "left": "{who} вийшов(ла)",
  "leftYou": "Ви вийшли",
  "removed": "{who} видалив(ла) {them}",
  "removedYou": "Ви видалили {them}",
  "removedYouBy": "{who} видалив(ла) вас",
  "madeYouAdmin": "{who} призначив(ла) вас адміністратором",
  "dismissedYouAdmin": "{who} зняв(ла) вас із посади адміністратора",
  "noLongerAdmin": "Ви більше не адміністратор",
  "nowAdmin": "Тепер ви адміністратор",
  "renamed": "{who} змінив(ла) назву групи на “{name}”",
  "renamedYou": "Ви змінили назву групи на “{name}”",
  "createdSecret": "{who} створив(ла) групу",
  "createdSecretYou": "Ви створили групу",
  "renamedSecret": "{who} змінив(ла) назву групи",
  "renamedSecretYou": "Ви змінили назву групи",
  "descriptionChanged": "{who} змінив(ла) опис групи",
  "descriptionChangedYou": "Ви змінили опис групи",
  "descriptionDeleted": "{who} видалив(ла) опис групи",
  "descriptionDeletedYou": "Ви видалили опис групи",
  "photoChanged": "{who} змінив(ла) фото групи",
  "photoChangedYou": "Ви змінили фото групи",
  "photoRemoved": "{who} видалив(ла) фото групи",
  "photoRemovedYou": "Ви видалили фото групи",
  "channelPhotoChanged": "{who} змінив(ла) фото каналу",
  "channelPhotoChangedYou": "Ви змінили фото каналу",
  "channelPhotoRemoved": "{who} видалив(ла) фото каналу",
  "channelPhotoRemovedYou": "Ви видалили фото каналу",
  "rule.sendAdmins": "{who} змінив(ла) налаштування групи: писати в групу можуть лише адміністратори",
  "rule.sendAdminsYou": "Ви змінили налаштування групи: писати в групу можуть лише адміністратори",
  "rule.sendAll": "{who} змінив(ла) налаштування групи: писати в групу можуть усі учасники",
  "rule.sendAllYou": "Ви змінили налаштування групи: писати в групу можуть усі учасники",
  "rule.editInfoAdmins": "{who} змінив(ла) налаштування групи: змінювати її інформацію можуть лише адміністратори",
  "rule.editInfoAdminsYou": "Ви змінили налаштування групи: змінювати її інформацію можуть лише адміністратори",
  "rule.editInfoAll": "{who} змінив(ла) налаштування групи: змінювати її інформацію можуть усі учасники",
  "rule.editInfoAllYou": "Ви змінили налаштування групи: змінювати її інформацію можуть усі учасники",
  "rule.addMembersAdmins": "{who} змінив(ла) налаштування групи: додавати інших можуть лише адміністратори",
  "rule.addMembersAdminsYou": "Ви змінили налаштування групи: додавати інших можуть лише адміністратори",
  "rule.addMembersAll": "{who} змінив(ла) налаштування групи: додавати інших можуть усі учасники",
  "rule.addMembersAllYou": "Ви змінили налаштування групи: додавати інших можуть усі учасники",
  "rule.tagsAdmins": "{who} змінив(ла) налаштування групи: мітки учасників можуть встановлювати лише адміністратори",
  "rule.tagsAdminsYou": "Ви змінили налаштування групи: мітки учасників можуть встановлювати лише адміністратори",
  "rule.tagsAll": "{who} змінив(ла) налаштування групи: кожен учасник може встановлювати собі мітку",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ви змінили налаштування групи: кожен учасник може встановлювати собі мітку",
  "historyShared": "{who} поділився(лася) нещодавніми повідомленнями з {names}",
  "historySharedYou": "Ви поділилися нещодавніми повідомленнями з {names}",
  "historySharedWithYou": "{who} поділився(лася) з вами нещодавніми повідомленнями",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const hu: Translation<typeof en> = {
  "created": "{who} létrehozta a(z) „{name}” csoportot",
  "createdYou": "Ön létrehozta a(z) „{name}” csoportot",
  "added": "{who} hozzáadta: {names}",
  "addedYou": "Ön hozzáadta: {names}",
  "addedYouTo": "{who} hozzáadta Önt",
  "joinedByLink": "{who} meghívó-hivatkozással csatlakozott",
  "joinedByLinkYou": "Ön meghívó-hivatkozással csatlakozott",
  "left": "{who} kilépett",
  "leftYou": "Ön kilépett",
  "removed": "{who} eltávolította: {them}",
  "removedYou": "Ön eltávolította: {them}",
  "removedYouBy": "{who} eltávolította Önt",
  "madeYouAdmin": "{who} adminisztrátorrá tette Önt",
  "dismissedYouAdmin": "{who} megszüntette az Ön adminisztrátori jogát",
  "noLongerAdmin": "Ön már nem adminisztrátor",
  "nowAdmin": "Ön mostantól adminisztrátor",
  "renamed": "{who} megváltoztatta a csoport nevét: „{name}”",
  "renamedYou": "Ön megváltoztatta a csoport nevét: „{name}”",
  "createdSecret": "{who} létrehozta a csoportot",
  "createdSecretYou": "Ön létrehozta a csoportot",
  "renamedSecret": "{who} megváltoztatta a csoport nevét",
  "renamedSecretYou": "Ön megváltoztatta a csoport nevét",
  "descriptionChanged": "{who} megváltoztatta a csoport leírását",
  "descriptionChangedYou": "Ön megváltoztatta a csoport leírását",
  "descriptionDeleted": "{who} törölte a csoport leírását",
  "descriptionDeletedYou": "Ön törölte a csoport leírását",
  "photoChanged": "{who} megváltoztatta a csoport fényképét",
  "photoChangedYou": "Ön megváltoztatta a csoport fényképét",
  "photoRemoved": "{who} eltávolította a csoport fényképét",
  "photoRemovedYou": "Ön eltávolította a csoport fényképét",
  "channelPhotoChanged": "{who} megváltoztatta a csatorna fényképét",
  "channelPhotoChangedYou": "Ön megváltoztatta a csatorna fényképét",
  "channelPhotoRemoved": "{who} eltávolította a csatorna fényképét",
  "channelPhotoRemovedYou": "Ön eltávolította a csatorna fényképét",
  "rule.sendAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok küldhessenek üzenetet a csoportba",
  "rule.sendAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok küldhessenek üzenetet a csoportba",
  "rule.sendAll": "{who} úgy módosította a csoport beállításait, hogy minden tag küldhessen üzenetet a csoportba",
  "rule.sendAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag küldhessen üzenetet a csoportba",
  "rule.editInfoAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok szerkeszthessék a csoport adatait",
  "rule.editInfoAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok szerkeszthessék a csoport adatait",
  "rule.editInfoAll": "{who} úgy módosította a csoport beállításait, hogy minden tag szerkeszthesse a csoport adatait",
  "rule.editInfoAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag szerkeszthesse a csoport adatait",
  "rule.addMembersAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok adhassanak hozzá másokat a csoporthoz",
  "rule.addMembersAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok adhassanak hozzá másokat a csoporthoz",
  "rule.addMembersAll": "{who} úgy módosította a csoport beállításait, hogy minden tag hozzáadhasson másokat a csoporthoz",
  "rule.addMembersAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag hozzáadhasson másokat a csoporthoz",
  "rule.tagsAdmins": "{who} úgy módosította a csoport beállításait, hogy csak az adminisztrátorok állíthassanak be tagcímkéket",
  "rule.tagsAdminsYou": "Ön úgy módosította a csoport beállításait, hogy csak az adminisztrátorok állíthassanak be tagcímkéket",
  "rule.tagsAll": "{who} úgy módosította a csoport beállításait, hogy minden tag beállíthassa a saját tagcímkéjét",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ön úgy módosította a csoport beállításait, hogy minden tag beállíthassa a saját tagcímkéjét",
  "historyShared": "{who} megosztotta a legutóbbi üzeneteket a következőkkel: {names}",
  "historySharedYou": "Ön megosztotta a legutóbbi üzeneteket a következőkkel: {names}",
  "historySharedWithYou": "{who} megosztotta Önnel a legutóbbi üzeneteket",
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

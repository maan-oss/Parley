import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sl: Translation<typeof en> = {
  "created": "{who} je ustvaril/a skupino „{name}“",
  "createdYou": "Ustvarili ste skupino „{name}“",
  "added": "{who} je dodal/a: {names}",
  "addedYou": "Dodali ste: {names}",
  "addedYouTo": "{who} vas je dodal/a",
  "joinedByLink": "{who} se je pridružil/a s povezavo za povabilo",
  "joinedByLinkYou": "Pridružili ste se s povezavo za povabilo",
  "left": "{who} je zapustil/a skupino",
  "leftYou": "Zapustili ste skupino",
  "removed": "{who} je odstranil/a: {them}",
  "removedYou": "Odstranili ste: {them}",
  "removedYouBy": "{who} vas je odstranil/a",
  "madeYouAdmin": "{who} vas je imenoval/a za skrbnika",
  "dismissedYouAdmin": "{who} vam je odvzel/a vlogo skrbnika",
  "noLongerAdmin": "Nimate več vloge skrbnika",
  "nowAdmin": "Zdaj imate vlogo skrbnika",
  "renamed": "{who} je spremenil/a ime skupine v „{name}“",
  "renamedYou": "Spremenili ste ime skupine v „{name}“",
  "createdSecret": "{who} je ustvaril/a skupino",
  "createdSecretYou": "Ustvarili ste skupino",
  "renamedSecret": "{who} je spremenil/a ime skupine",
  "renamedSecretYou": "Spremenili ste ime skupine",
  "descriptionChanged": "{who} je spremenil/a opis skupine",
  "descriptionChangedYou": "Spremenili ste opis skupine",
  "descriptionDeleted": "{who} je izbrisal/a opis skupine",
  "descriptionDeletedYou": "Izbrisali ste opis skupine",
  "photoChanged": "{who} je spremenil/a fotografijo skupine",
  "photoChangedYou": "Spremenili ste fotografijo skupine",
  "photoRemoved": "{who} je odstranil/a fotografijo skupine",
  "photoRemovedYou": "Odstranili ste fotografijo skupine",
  "channelPhotoChanged": "{who} je spremenil/a fotografijo kanala",
  "channelPhotoChangedYou": "Spremenili ste fotografijo kanala",
  "channelPhotoRemoved": "{who} je odstranil/a fotografijo kanala",
  "channelPhotoRemovedYou": "Odstranili ste fotografijo kanala",
  "rule.sendAdmins": "{who} je nastavitve skupine spremenil/a tako, da lahko sporočila v skupino pošiljajo samo skrbniki",
  "rule.sendAdminsYou": "Spremenili ste nastavitve skupine tako, da lahko sporočila v skupino pošiljajo samo skrbniki",
  "rule.sendAll": "{who} je nastavitve skupine spremenil/a tako, da lahko sporočila v skupino pošiljajo vsi člani",
  "rule.sendAllYou": "Spremenili ste nastavitve skupine tako, da lahko sporočila v skupino pošiljajo vsi člani",
  "rule.editInfoAdmins": "{who} je nastavitve skupine spremenil/a tako, da lahko podatke skupine urejajo samo skrbniki",
  "rule.editInfoAdminsYou": "Spremenili ste nastavitve skupine tako, da lahko podatke skupine urejajo samo skrbniki",
  "rule.editInfoAll": "{who} je nastavitve skupine spremenil/a tako, da lahko podatke skupine urejajo vsi člani",
  "rule.editInfoAllYou": "Spremenili ste nastavitve skupine tako, da lahko podatke skupine urejajo vsi člani",
  "rule.addMembersAdmins": "{who} je nastavitve skupine spremenil/a tako, da lahko druge v skupino dodajajo samo skrbniki",
  "rule.addMembersAdminsYou": "Spremenili ste nastavitve skupine tako, da lahko druge v skupino dodajajo samo skrbniki",
  "rule.addMembersAll": "{who} je nastavitve skupine spremenil/a tako, da lahko druge v skupino dodajajo vsi člani",
  "rule.addMembersAllYou": "Spremenili ste nastavitve skupine tako, da lahko druge v skupino dodajajo vsi člani",
  "rule.tagsAdmins": "{who} je nastavitve skupine spremenil/a tako, da lahko oznake članov nastavljajo samo skrbniki",
  "rule.tagsAdminsYou": "Spremenili ste nastavitve skupine tako, da lahko oznake članov nastavljajo samo skrbniki",
  "rule.tagsAll": "{who} je nastavitve skupine spremenil/a tako, da lahko vsi člani nastavijo svojo oznako člana",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Spremenili ste nastavitve skupine tako, da lahko vsi člani nastavijo svojo oznako člana",
  "historyShared": "{who} je delil/a nedavna sporočila (prejemniki: {names})",
  "historySharedYou": "Delili ste nedavna sporočila (prejemniki: {names})",
  "historySharedWithYou": "{who} je z vami delil/a nedavna sporočila",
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

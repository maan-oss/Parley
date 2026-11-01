import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const lt: Translation<typeof en> = {
  "created": "{who} sukūrė „{name}“",
  "createdYou": "Jūs sukūrėte „{name}“",
  "added": "{who} pridėjo {names}",
  "addedYou": "Jūs pridėjote {names}",
  "addedYouTo": "{who} jus pridėjo",
  "joinedByLink": "{who} prisijungė naudodamas kvietimo nuorodą",
  "joinedByLinkYou": "Jūs prisijungėte naudodami kvietimo nuorodą",
  "left": "{who} išėjo",
  "leftYou": "Jūs išėjote",
  "removed": "{who} pašalino {them}",
  "removedYou": "Jūs pašalinote {them}",
  "removedYouBy": "{who} jus pašalino",
  "madeYouAdmin": "{who} jums suteikė administratoriaus teises",
  "dismissedYouAdmin": "{who} jus atleido iš administratoriaus",
  "noLongerAdmin": "Jūs nebesate administratorius",
  "nowAdmin": "Dabar jūs esate administratorius",
  "renamed": "{who} pakeitė grupės pavadinimą į „{name}“",
  "renamedYou": "Jūs pakeitėte grupės pavadinimą į „{name}“",
  "createdSecret": "{who} sukūrė grupę",
  "createdSecretYou": "Jūs sukūrėte grupę",
  "renamedSecret": "{who} pakeitė grupės pavadinimą",
  "renamedSecretYou": "Jūs pakeitėte grupės pavadinimą",
  "descriptionChanged": "{who} pakeitė grupės aprašymą",
  "descriptionChangedYou": "Jūs pakeitėte grupės aprašymą",
  "descriptionDeleted": "{who} ištrynė grupės aprašymą",
  "descriptionDeletedYou": "Jūs ištrynėte grupės aprašymą",
  "photoChanged": "{who} pakeitė grupės nuotrauką",
  "photoChangedYou": "Jūs pakeitėte grupės nuotrauką",
  "photoRemoved": "{who} pašalino grupės nuotrauką",
  "photoRemovedYou": "Jūs pašalinote grupės nuotrauką",
  "channelPhotoChanged": "{who} pakeitė kanalo nuotrauką",
  "channelPhotoChangedYou": "Jūs pakeitėte kanalo nuotrauką",
  "channelPhotoRemoved": "{who} pašalino kanalo nuotrauką",
  "channelPhotoRemovedYou": "Jūs pašalinote kanalo nuotrauką",
  "rule.sendAdmins": "{who} pakeitė šios grupės nustatymus, leisdamas žinutes siųsti tik administratoriams",
  "rule.sendAdminsYou": "Jūs pakeitėte šios grupės nustatymus, leisdami žinutes siųsti tik administratoriams",
  "rule.sendAll": "{who} pakeitė šios grupės nustatymus, leisdamas visiems nariams siųsti žinutes",
  "rule.sendAllYou": "Jūs pakeitėte šios grupės nustatymus, leisdami visiems nariams siųsti žinutes",
  "rule.editInfoAdmins": "{who} pakeitė šios grupės nustatymus, leisdamas keisti grupės informaciją tik administratoriams",
  "rule.editInfoAdminsYou": "Jūs pakeitėte šios grupės nustatymus, leisdami keisti grupės informaciją tik administratoriams",
  "rule.editInfoAll": "{who} pakeitė šios grupės nustatymus, leisdamas visiems nariams keisti grupės informaciją",
  "rule.editInfoAllYou": "Jūs pakeitėte šios grupės nustatymus, leisdami visiems nariams keisti grupės informaciją",
  "rule.addMembersAdmins": "{who} pakeitė šios grupės nustatymus, leisdamas tik administratoriams pridėti kitų narių į šią grupę",
  "rule.addMembersAdminsYou": "Jūs pakeitėte šios grupės nustatymus, leisdami tik administratoriams pridėti kitų narių į šią grupę",
  "rule.addMembersAll": "{who} pakeitė šios grupės nustatymus, leisdamas visiems nariams pridėti kitų narių į šią grupę",
  "rule.addMembersAllYou": "Jūs pakeitėte šios grupės nustatymus, leisdami visiems nariams pridėti kitų narių į šią grupę",
  "rule.tagsAdmins": "{who} pakeitė šios grupės nustatymus, kad narių žymas galėtų nustatyti tik administratoriai",
  "rule.tagsAdminsYou": "Jūs pakeitėte šios grupės nustatymus, kad narių žymas galėtų nustatyti tik administratoriai",
  "rule.tagsAll": "{who} pakeitė šios grupės nustatymus, kad kiekvienas narys galėtų nustatyti savo žymą",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Jūs pakeitėte šios grupės nustatymus, kad kiekvienas narys galėtų nustatyti savo žymą",
  "historyShared": "{who} pasidalijo naujausiomis žinutėmis su: {names}",
  "historySharedYou": "Jūs pasidalijote naujausiomis žinutėmis su: {names}",
  "historySharedWithYou": "{who} pasidalijo naujausiomis žinutėmis su jumis",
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

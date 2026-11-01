import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ro: Translation<typeof en> = {
  "created": "{who} a creat „{name}”",
  "createdYou": "Ați creat „{name}”",
  "added": "{who} a adăugat pe {names}",
  "addedYou": "Ați adăugat pe {names}",
  "addedYouTo": "{who} v-a adăugat",
  "joinedByLink": "{who} s-a alăturat folosind un link de invitație",
  "joinedByLinkYou": "V-ați alăturat folosind un link de invitație",
  "left": "{who} a părăsit grupul",
  "leftYou": "Ați părăsit grupul",
  "removed": "{who} l-a eliminat pe {them}",
  "removedYou": "Ați eliminat pe {them}",
  "removedYouBy": "{who} v-a eliminat",
  "madeYouAdmin": "{who} v-a făcut administrator",
  "dismissedYouAdmin": "{who} v-a scos din rolul de administrator",
  "noLongerAdmin": "Nu mai sunteți administrator",
  "nowAdmin": "Acum sunteți administrator",
  "renamed": "{who} a schimbat numele grupului în „{name}”",
  "renamedYou": "Ați schimbat numele grupului în „{name}”",
  "createdSecret": "{who} a creat grupul",
  "createdSecretYou": "Ați creat grupul",
  "renamedSecret": "{who} a schimbat numele grupului",
  "renamedSecretYou": "Ați schimbat numele grupului",
  "descriptionChanged": "{who} a schimbat descrierea grupului",
  "descriptionChangedYou": "Ați schimbat descrierea grupului",
  "descriptionDeleted": "{who} a șters descrierea grupului",
  "descriptionDeletedYou": "Ați șters descrierea grupului",
  "photoChanged": "{who} a schimbat fotografia grupului",
  "photoChangedYou": "Ați schimbat fotografia grupului",
  "photoRemoved": "{who} a eliminat fotografia grupului",
  "photoRemovedYou": "Ați eliminat fotografia grupului",
  "channelPhotoChanged": "{who} a schimbat fotografia canalului",
  "channelPhotoChangedYou": "Ați schimbat fotografia canalului",
  "channelPhotoRemoved": "{who} a eliminat fotografia canalului",
  "channelPhotoRemovedYou": "Ați eliminat fotografia canalului",
  "rule.sendAdmins": "{who} a modificat setările grupului, astfel încât doar administratorii pot trimite mesaje în grup",
  "rule.sendAdminsYou": "Ați modificat setările grupului, astfel încât doar administratorii pot trimite mesaje în grup",
  "rule.sendAll": "{who} a modificat setările grupului, astfel încât toți membrii pot trimite mesaje în grup",
  "rule.sendAllYou": "Ați modificat setările grupului, astfel încât toți membrii pot trimite mesaje în grup",
  "rule.editInfoAdmins": "{who} a modificat setările grupului, astfel încât doar administratorii pot edita informațiile grupului",
  "rule.editInfoAdminsYou": "Ați modificat setările grupului, astfel încât doar administratorii pot edita informațiile grupului",
  "rule.editInfoAll": "{who} a modificat setările grupului, astfel încât toți membrii pot edita informațiile grupului",
  "rule.editInfoAllYou": "Ați modificat setările grupului, astfel încât toți membrii pot edita informațiile grupului",
  "rule.addMembersAdmins": "{who} a modificat setările grupului, astfel încât doar administratorii pot adăuga alte persoane în grup",
  "rule.addMembersAdminsYou": "Ați modificat setările grupului, astfel încât doar administratorii pot adăuga alte persoane în grup",
  "rule.addMembersAll": "{who} a modificat setările grupului, astfel încât toți membrii pot adăuga alte persoane în grup",
  "rule.addMembersAllYou": "Ați modificat setările grupului, astfel încât toți membrii pot adăuga alte persoane în grup",
  "rule.tagsAdmins": "{who} a schimbat setările grupului astfel încât doar administratorii să poată seta etichetele membrilor",
  "rule.tagsAdminsYou": "Ați schimbat setările grupului astfel încât doar administratorii să poată seta etichetele membrilor",
  "rule.tagsAll": "{who} a schimbat setările grupului astfel încât toți membrii să-și poată seta propria etichetă de membru",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ați schimbat setările grupului astfel încât toți membrii să-și poată seta propria etichetă de membru",
  "historyShared": "{who} a partajat mesaje recente cu {names}",
  "historySharedYou": "Ați partajat mesaje recente cu {names}",
  "historySharedWithYou": "{who} a partajat mesaje recente cu dumneavoastră",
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

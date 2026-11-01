import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const ha: Translation<typeof en> = {
  "created": "{who} ya ƙirƙiri “{name}”",
  "createdYou": "Kun ƙirƙiri “{name}”",
  "added": "{who} ya ƙara {names}",
  "addedYou": "Kun ƙara {names}",
  "addedYouTo": "{who} ya ƙara ku",
  "joinedByLink": "{who} ya shiga ta hanyar gayyatar hanyar haɗi",
  "joinedByLinkYou": "Kun shiga ta hanyar gayyatar hanyar haɗi",
  "left": "{who} ya bar",
  "leftYou": "Kun bar",
  "removed": "{who} ya cire {them}",
  "removedYou": "Kun cire {them}",
  "removedYouBy": "{who} ya cire ku",
  "madeYouAdmin": "{who} ya mai da ku mai gudanarwa",
  "dismissedYouAdmin": "{who} ya cire ku daga matsayin mai gudanarwa",
  "noLongerAdmin": "Ba ku ƙara zama mai gudanarwa ba",
  "nowAdmin": "Yanzu kun zama mai gudanarwa",
  "renamed": "{who} ya canja sunan rukunin zuwa “{name}”",
  "renamedYou": "Kun canja sunan rukunin zuwa “{name}”",
  "createdSecret": "{who} ya ƙirƙiri rukunin",
  "createdSecretYou": "Kun ƙirƙiri rukunin",
  "renamedSecret": "{who} ya canja sunan rukunin",
  "renamedSecretYou": "Kun canja sunan rukunin",
  "descriptionChanged": "{who} ya canja bayanin rukunin",
  "descriptionChangedYou": "Kun canja bayanin rukunin",
  "descriptionDeleted": "{who} ya goge bayanin rukunin",
  "descriptionDeletedYou": "Kun goge bayanin rukunin",
  "photoChanged": "{who} ya canja hoton rukunin",
  "photoChangedYou": "Kun canja hoton rukunin",
  "photoRemoved": "{who} ya cire hoton rukunin",
  "photoRemovedYou": "Kun cire hoton rukunin",
  "channelPhotoChanged": "{who} ya canja hoton tasha",
  "channelPhotoChangedYou": "Kun canja hoton tasha",
  "channelPhotoRemoved": "{who} ya cire hoton tasha",
  "channelPhotoRemovedYou": "Kun cire hoton tasha",
  "rule.sendAdmins": "{who} ya canja saitunan wannan rukunin don masu gudanarwa kawai su iya aika saƙo a rukunin",
  "rule.sendAdminsYou": "Kun canja saitunan wannan rukunin don masu gudanarwa kawai su iya aika saƙo a rukunin",
  "rule.sendAll": "{who} ya canja saitunan wannan rukunin don duk mambobi su iya aika saƙo a rukunin",
  "rule.sendAllYou": "Kun canja saitunan wannan rukunin don duk mambobi su iya aika saƙo a rukunin",
  "rule.editInfoAdmins": "{who} ya canja saitunan wannan rukunin don masu gudanarwa kawai su iya gyara bayanin rukunin",
  "rule.editInfoAdminsYou": "Kun canja saitunan wannan rukunin don masu gudanarwa kawai su iya gyara bayanin rukunin",
  "rule.editInfoAll": "{who} ya canja saitunan wannan rukunin don duk mambobi su iya gyara bayanin rukunin",
  "rule.editInfoAllYou": "Kun canja saitunan wannan rukunin don duk mambobi su iya gyara bayanin rukunin",
  "rule.addMembersAdmins": "{who} ya canja saitunan wannan rukunin don masu gudanarwa kawai su iya ƙara wasu a rukunin",
  "rule.addMembersAdminsYou": "Kun canja saitunan wannan rukunin don masu gudanarwa kawai su iya ƙara wasu a rukunin",
  "rule.addMembersAll": "{who} ya canja saitunan wannan rukunin don duk mambobi su iya ƙara wasu a rukunin",
  "rule.addMembersAllYou": "Kun canja saitunan wannan rukunin don duk mambobi su iya ƙara wasu a rukunin",
  "rule.tagsAdmins": "{who} ya canja saitunan wannan rukunin don masu gudanarwa kawai su iya saita lakabin mambobi",
  "rule.tagsAdminsYou": "Kun canja saitunan wannan rukunin don masu gudanarwa kawai su iya saita lakabin mambobi",
  "rule.tagsAll": "{who} ya canja saitunan wannan rukunin don duk mambobi su iya saita lakabinsu na mamba",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Kun canja saitunan wannan rukunin don duk mambobi su iya saita lakabinsu na mamba",
  "historyShared": "{who} ya raba saƙonnin kwanan nan da {names}",
  "historySharedYou": "Kun raba saƙonnin kwanan nan da {names}",
  "historySharedWithYou": "{who} ya raba muku saƙonnin kwanan nan",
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

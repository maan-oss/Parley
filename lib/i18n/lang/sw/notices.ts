import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sw: Translation<typeof en> = {
  "created": "{who} ameunda kikundi “{name}”",
  "createdYou": "Umeunda kikundi “{name}”",
  "added": "{who} ameongeza {names}",
  "addedYou": "Umeongeza {names}",
  "addedYouTo": "{who} amekuongeza",
  "joinedByLink": "{who} amejiunga kwa kutumia kiungo cha mwaliko",
  "joinedByLinkYou": "Umejiunga kwa kutumia kiungo cha mwaliko",
  "left": "{who} ametoka",
  "leftYou": "Umetoka",
  "removed": "{who} ameondoa {them}",
  "removedYou": "Umeondoa {them}",
  "removedYouBy": "{who} amekuondoa",
  "madeYouAdmin": "{who} amekufanya msimamizi",
  "dismissedYouAdmin": "{who} amekuondoa kama msimamizi",
  "noLongerAdmin": "Wewe si msimamizi tena",
  "nowAdmin": "Sasa wewe ni msimamizi",
  "renamed": "{who} amebadilisha jina la kikundi kuwa “{name}”",
  "renamedYou": "Umebadilisha jina la kikundi kuwa “{name}”",
  "createdSecret": "{who} ameunda kikundi",
  "createdSecretYou": "Umeunda kikundi",
  "renamedSecret": "{who} amebadilisha jina la kikundi",
  "renamedSecretYou": "Umebadilisha jina la kikundi",
  "descriptionChanged": "{who} amebadilisha maelezo ya kikundi",
  "descriptionChangedYou": "Umebadilisha maelezo ya kikundi",
  "descriptionDeleted": "{who} amefuta maelezo ya kikundi",
  "descriptionDeletedYou": "Umefuta maelezo ya kikundi",
  "photoChanged": "{who} amebadilisha picha ya kikundi",
  "photoChangedYou": "Umebadilisha picha ya kikundi",
  "photoRemoved": "{who} ameondoa picha ya kikundi",
  "photoRemovedYou": "Umeondoa picha ya kikundi",
  "channelPhotoChanged": "{who} amebadilisha picha ya chaneli",
  "channelPhotoChangedYou": "Umebadilisha picha ya chaneli",
  "channelPhotoRemoved": "{who} ameondoa picha ya chaneli",
  "channelPhotoRemovedYou": "Umeondoa picha ya chaneli",
  "rule.sendAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.editInfoAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuhariri taarifa za kikundi hiki",
  "rule.addMembersAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.tagsAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweke lebo za wanachama",
  "rule.tagsAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweke lebo za wanachama",
  "rule.tagsAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweke lebo zao wenyewe",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweke lebo zao wenyewe",
  "historyShared": "{who} ameshiriki ujumbe wa hivi karibuni na {names}",
  "historySharedYou": "Umeshiriki ujumbe wa hivi karibuni na {names}",
  "historySharedWithYou": "{who} ameshiriki nawe ujumbe wa hivi karibuni",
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

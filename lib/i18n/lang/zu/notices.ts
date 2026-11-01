import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const zu: Translation<typeof en> = {
  "created": "{who} udale “{name}”",
  "createdYou": "Udale “{name}”",
  "added": "{who} wengeze {names}",
  "addedYou": "Ungeze {names}",
  "addedYouTo": "{who} ukungezile",
  "joinedByLink": "{who} ujoyine ngexhumanisi lokumemela",
  "joinedByLinkYou": "Ujoyine ngexhumanisi lokumemela",
  "left": "{who} ushiyile",
  "leftYou": "Ushiyile",
  "removed": "{who} ususe {them}",
  "removedYou": "Ususe {them}",
  "removedYouBy": "{who} ukususile",
  "madeYouAdmin": "{who} ukwenzile umphathi",
  "dismissedYouAdmin": "{who} ukhiphile ubuphathi bakho",
  "noLongerAdmin": "Awusaphathi",
  "nowAdmin": "Manje ungumphathi",
  "renamed": "{who} ushintshe igama leqembu laba “{name}”",
  "renamedYou": "Ushintshe igama leqembu laba “{name}”",
  "createdSecret": "{who} udale iqembu",
  "createdSecretYou": "Udale iqembu",
  "renamedSecret": "{who} ushintshe igama leqembu",
  "renamedSecretYou": "Ushintshe igama leqembu",
  "descriptionChanged": "{who} ushintshe incazelo yeqembu",
  "descriptionChangedYou": "Ushintshe incazelo yeqembu",
  "descriptionDeleted": "{who} ususe incazelo yeqembu",
  "descriptionDeletedYou": "Susile incazelo yeqembu",
  "photoChanged": "{who} ushintshe isithombe seqembu",
  "photoChangedYou": "Ushintshe isithombe seqembu",
  "photoRemoved": "{who} ususe isithombe seqembu",
  "photoRemovedYou": "Susile isithombe seqembu",
  "channelPhotoChanged": "{who} ushintshe isithombe sechaneli",
  "channelPhotoChangedYou": "Ushintshe isithombe sechaneli",
  "channelPhotoRemoved": "{who} ususe isithombe sechaneli",
  "channelPhotoRemovedYou": "Susile isithombe sechaneli",
  "rule.sendAdmins": "{who} ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukuthumela imilayezo eqenjini",
  "rule.sendAdminsYou": "Ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukuthumela imilayezo eqenjini",
  "rule.sendAll": "{who} ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukuthumela imilayezo eqenjini",
  "rule.sendAllYou": "Ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukuthumela imilayezo eqenjini",
  "rule.editInfoAdmins": "{who} ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukuhlela ulwazi lweqembu",
  "rule.editInfoAdminsYou": "Ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukuhlela ulwazi lweqembu",
  "rule.editInfoAll": "{who} ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukuhlela ulwazi lweqembu",
  "rule.editInfoAllYou": "Ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukuhlela ulwazi lweqembu",
  "rule.addMembersAdmins": "{who} ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukwengeza abanye eqenjini",
  "rule.addMembersAdminsYou": "Ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukwengeza abanye eqenjini",
  "rule.addMembersAll": "{who} ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukwengeza abanye eqenjini",
  "rule.addMembersAllYou": "Ushintshe izilungiselelo zeqembu ukuze wonke amalungu akwazi ukwengeza abanye eqenjini",
  "rule.tagsAdmins": "{who} ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukusetha amalebula amalungu",
  "rule.tagsAdminsYou": "Ushintshe izilungiselelo zeqembu ukuze abaphathi kuphela bakwazi ukusetha amalebula amalungu",
  "rule.tagsAll": "{who} ushintshe izilungiselelo zeqembu ukuze onke amalungu asethe ilebula lawo",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ushintshe izilungiselelo zeqembu ukuze onke amalungu asethe ilebula lawo",
  "historyShared": "{who} ubelane ngemilayezo yakamuva no-{names}",
  "historySharedYou": "Ubelane ngemilayezo yakamuva no-{names}",
  "historySharedWithYou": "{who} ubelane nawe ngemilayezo yakamuva",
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

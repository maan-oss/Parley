import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const da: Translation<typeof en> = {
  "created": "{who} oprettede „{name}“",
  "createdYou": "Du oprettede „{name}“",
  "added": "{who} tilføjede {names}",
  "addedYou": "Du tilføjede {names}",
  "addedYouTo": "{who} tilføjede dig",
  "joinedByLink": "{who} kom med via et invitationslink",
  "joinedByLinkYou": "Du kom med via et invitationslink",
  "left": "{who} forlod gruppen",
  "leftYou": "Du forlod gruppen",
  "removed": "{who} fjernede {them}",
  "removedYou": "Du fjernede {them}",
  "removedYouBy": "{who} fjernede dig",
  "madeYouAdmin": "{who} gjorde dig til admin",
  "dismissedYouAdmin": "{who} fratog dig rollen som admin",
  "noLongerAdmin": "Du er ikke længere admin",
  "nowAdmin": "Du er nu admin",
  "renamed": "{who} ændrede gruppens navn til „{name}“",
  "renamedYou": "Du ændrede gruppens navn til „{name}“",
  "createdSecret": "{who} oprettede gruppen",
  "createdSecretYou": "Du oprettede gruppen",
  "renamedSecret": "{who} ændrede gruppens navn",
  "renamedSecretYou": "Du ændrede gruppens navn",
  "descriptionChanged": "{who} ændrede gruppens beskrivelse",
  "descriptionChangedYou": "Du ændrede gruppens beskrivelse",
  "descriptionDeleted": "{who} slettede gruppens beskrivelse",
  "descriptionDeletedYou": "Du slettede gruppens beskrivelse",
  "photoChanged": "{who} ændrede gruppefotoet",
  "photoChangedYou": "Du ændrede gruppefotoet",
  "photoRemoved": "{who} fjernede gruppefotoet",
  "photoRemovedYou": "Du fjernede gruppefotoet",
  "channelPhotoChanged": "{who} ændrede kanalfotoet",
  "channelPhotoChangedYou": "Du ændrede kanalfotoet",
  "channelPhotoRemoved": "{who} fjernede kanalfotoet",
  "channelPhotoRemovedYou": "Du fjernede kanalfotoet",
  "rule.sendAdmins": "{who} ændrede gruppens indstillinger, så kun admins kan sende beskeder til gruppen",
  "rule.sendAdminsYou": "Du ændrede gruppens indstillinger, så kun admins kan sende beskeder til gruppen",
  "rule.sendAll": "{who} ændrede gruppens indstillinger, så alle medlemmer kan sende beskeder til gruppen",
  "rule.sendAllYou": "Du ændrede gruppens indstillinger, så alle medlemmer kan sende beskeder til gruppen",
  "rule.editInfoAdmins": "{who} ændrede gruppens indstillinger, så kun admins kan redigere gruppens oplysninger",
  "rule.editInfoAdminsYou": "Du ændrede gruppens indstillinger, så kun admins kan redigere gruppens oplysninger",
  "rule.editInfoAll": "{who} ændrede gruppens indstillinger, så alle medlemmer kan redigere gruppens oplysninger",
  "rule.editInfoAllYou": "Du ændrede gruppens indstillinger, så alle medlemmer kan redigere gruppens oplysninger",
  "rule.addMembersAdmins": "{who} ændrede gruppens indstillinger, så kun admins kan tilføje andre til gruppen",
  "rule.addMembersAdminsYou": "Du ændrede gruppens indstillinger, så kun admins kan tilføje andre til gruppen",
  "rule.addMembersAll": "{who} ændrede gruppens indstillinger, så alle medlemmer kan tilføje andre til gruppen",
  "rule.addMembersAllYou": "Du ændrede gruppens indstillinger, så alle medlemmer kan tilføje andre til gruppen",
  "rule.tagsAdmins": "{who} ændrede gruppens indstillinger, så kun admins kan angive medlemsetiketter",
  "rule.tagsAdminsYou": "Du ændrede gruppens indstillinger, så kun admins kan angive medlemsetiketter",
  "rule.tagsAll": "{who} ændrede gruppens indstillinger, så alle medlemmer kan angive deres egen medlemsetiket",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Du ændrede gruppens indstillinger, så alle medlemmer kan angive deres egen medlemsetiket",
  "historyShared": "{who} delte seneste beskeder med {names}",
  "historySharedYou": "Du delte seneste beskeder med {names}",
  "historySharedWithYou": "{who} delte seneste beskeder med dig",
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

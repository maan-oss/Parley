import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sv: Translation<typeof en> = {
  "created": "{who} skapade ”{name}”",
  "createdYou": "Ni skapade ”{name}”",
  "added": "{who} lade till {names}",
  "addedYou": "Ni lade till {names}",
  "addedYouTo": "{who} lade till er",
  "joinedByLink": "{who} gick med via en inbjudningslänk",
  "joinedByLinkYou": "Ni gick med via en inbjudningslänk",
  "left": "{who} lämnade",
  "leftYou": "Ni lämnade",
  "removed": "{who} tog bort {them}",
  "removedYou": "Ni tog bort {them}",
  "removedYouBy": "{who} tog bort er",
  "madeYouAdmin": "{who} gjorde er till admin",
  "dismissedYouAdmin": "{who} tog bort er som admin",
  "noLongerAdmin": "Ni är inte längre admin",
  "nowAdmin": "Ni är nu admin",
  "renamed": "{who} ändrade gruppnamnet till ”{name}”",
  "renamedYou": "Ni ändrade gruppnamnet till ”{name}”",
  "createdSecret": "{who} skapade gruppen",
  "createdSecretYou": "Ni skapade gruppen",
  "renamedSecret": "{who} ändrade gruppnamnet",
  "renamedSecretYou": "Ni ändrade gruppnamnet",
  "descriptionChanged": "{who} ändrade gruppbeskrivningen",
  "descriptionChangedYou": "Ni ändrade gruppbeskrivningen",
  "descriptionDeleted": "{who} tog bort gruppbeskrivningen",
  "descriptionDeletedYou": "Ni tog bort gruppbeskrivningen",
  "photoChanged": "{who} bytte gruppbild",
  "photoChangedYou": "Ni bytte gruppbild",
  "photoRemoved": "{who} tog bort gruppbilden",
  "photoRemovedYou": "Ni tog bort gruppbilden",
  "channelPhotoChanged": "{who} bytte kanalbild",
  "channelPhotoChangedYou": "Ni bytte kanalbild",
  "channelPhotoRemoved": "{who} tog bort kanalbilden",
  "channelPhotoRemovedYou": "Ni tog bort kanalbilden",
  "rule.sendAdmins": "{who} ändrade gruppens inställningar så att bara admins kan skicka meddelanden till gruppen",
  "rule.sendAdminsYou": "Ni ändrade gruppens inställningar så att bara admins kan skicka meddelanden till gruppen",
  "rule.sendAll": "{who} ändrade gruppens inställningar så att alla medlemmar kan skicka meddelanden till gruppen",
  "rule.sendAllYou": "Ni ändrade gruppens inställningar så att alla medlemmar kan skicka meddelanden till gruppen",
  "rule.editInfoAdmins": "{who} ändrade gruppens inställningar så att bara admins kan redigera gruppens info",
  "rule.editInfoAdminsYou": "Ni ändrade gruppens inställningar så att bara admins kan redigera gruppens info",
  "rule.editInfoAll": "{who} ändrade gruppens inställningar så att alla medlemmar kan redigera gruppens info",
  "rule.editInfoAllYou": "Ni ändrade gruppens inställningar så att alla medlemmar kan redigera gruppens info",
  "rule.addMembersAdmins": "{who} ändrade gruppens inställningar så att bara admins kan lägga till andra i gruppen",
  "rule.addMembersAdminsYou": "Ni ändrade gruppens inställningar så att bara admins kan lägga till andra i gruppen",
  "rule.addMembersAll": "{who} ändrade gruppens inställningar så att alla medlemmar kan lägga till andra i gruppen",
  "rule.addMembersAllYou": "Ni ändrade gruppens inställningar så att alla medlemmar kan lägga till andra i gruppen",
  "rule.tagsAdmins": "{who} ändrade gruppens inställningar så att bara admins kan ange medlemsetiketter",
  "rule.tagsAdminsYou": "Ni ändrade gruppens inställningar så att bara admins kan ange medlemsetiketter",
  "rule.tagsAll": "{who} ändrade gruppens inställningar så att alla medlemmar kan ange sin egen medlemsetikett",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ni ändrade gruppens inställningar så att alla medlemmar kan ange sin egen medlemsetikett",
  "historyShared": "{who} delade senaste meddelanden med {names}",
  "historySharedYou": "Ni delade senaste meddelanden med {names}",
  "historySharedWithYou": "{who} delade senaste meddelanden med er",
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

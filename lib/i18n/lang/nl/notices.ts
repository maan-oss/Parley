import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const nl: Translation<typeof en> = {
  "created": "{who} heeft “{name}” gemaakt",
  "createdYou": "U heeft “{name}” gemaakt",
  "added": "{who} heeft {names} toegevoegd",
  "addedYou": "U heeft {names} toegevoegd",
  "addedYouTo": "{who} heeft u toegevoegd",
  "joinedByLink": "{who} is lid geworden via een uitnodigingslink",
  "joinedByLinkYou": "U bent lid geworden via een uitnodigingslink",
  "left": "{who} is weggegaan",
  "leftYou": "U bent weggegaan",
  "removed": "{who} heeft {them} verwijderd",
  "removedYou": "U heeft {them} verwijderd",
  "removedYouBy": "{who} heeft u verwijderd",
  "madeYouAdmin": "{who} heeft u beheerder gemaakt",
  "dismissedYouAdmin": "{who} heeft uw beheerdersrol ingetrokken",
  "noLongerAdmin": "U bent geen beheerder meer",
  "nowAdmin": "U bent nu beheerder",
  "renamed": "{who} heeft de groepsnaam gewijzigd in “{name}”",
  "renamedYou": "U heeft de groepsnaam gewijzigd in “{name}”",
  "createdSecret": "{who} heeft de groep gemaakt",
  "createdSecretYou": "U heeft de groep gemaakt",
  "renamedSecret": "{who} heeft de groepsnaam gewijzigd",
  "renamedSecretYou": "U heeft de groepsnaam gewijzigd",
  "descriptionChanged": "{who} heeft de groepsbeschrijving gewijzigd",
  "descriptionChangedYou": "U heeft de groepsbeschrijving gewijzigd",
  "descriptionDeleted": "{who} heeft de groepsbeschrijving verwijderd",
  "descriptionDeletedYou": "U heeft de groepsbeschrijving verwijderd",
  "photoChanged": "{who} heeft de groepsfoto gewijzigd",
  "photoChangedYou": "U heeft de groepsfoto gewijzigd",
  "photoRemoved": "{who} heeft de groepsfoto verwijderd",
  "photoRemovedYou": "U heeft de groepsfoto verwijderd",
  "channelPhotoChanged": "{who} heeft de kanaalfoto gewijzigd",
  "channelPhotoChangedYou": "U heeft de kanaalfoto gewijzigd",
  "channelPhotoRemoved": "{who} heeft de kanaalfoto verwijderd",
  "channelPhotoRemovedYou": "U heeft de kanaalfoto verwijderd",
  "rule.sendAdmins": "{who} heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders berichten naar deze groep kunnen sturen",
  "rule.sendAdminsYou": "U heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders berichten naar deze groep kunnen sturen",
  "rule.sendAll": "{who} heeft de instellingen van deze groep zo gewijzigd dat alle leden berichten naar deze groep kunnen sturen",
  "rule.sendAllYou": "U heeft de instellingen van deze groep zo gewijzigd dat alle leden berichten naar deze groep kunnen sturen",
  "rule.editInfoAdmins": "{who} heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders de groepsinfo kunnen bewerken",
  "rule.editInfoAdminsYou": "U heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders de groepsinfo kunnen bewerken",
  "rule.editInfoAll": "{who} heeft de instellingen van deze groep zo gewijzigd dat alle leden de groepsinfo kunnen bewerken",
  "rule.editInfoAllYou": "U heeft de instellingen van deze groep zo gewijzigd dat alle leden de groepsinfo kunnen bewerken",
  "rule.addMembersAdmins": "{who} heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders anderen aan deze groep kunnen toevoegen",
  "rule.addMembersAdminsYou": "U heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders anderen aan deze groep kunnen toevoegen",
  "rule.addMembersAll": "{who} heeft de instellingen van deze groep zo gewijzigd dat alle leden anderen aan deze groep kunnen toevoegen",
  "rule.addMembersAllYou": "U heeft de instellingen van deze groep zo gewijzigd dat alle leden anderen aan deze groep kunnen toevoegen",
  "rule.tagsAdmins": "{who} heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders ledenlabels kunnen instellen",
  "rule.tagsAdminsYou": "U heeft de instellingen van deze groep zo gewijzigd dat alleen beheerders ledenlabels kunnen instellen",
  "rule.tagsAll": "{who} heeft de instellingen van deze groep zo gewijzigd dat alle leden hun eigen ledenlabel kunnen instellen",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "U heeft de instellingen van deze groep zo gewijzigd dat alle leden hun eigen ledenlabel kunnen instellen",
  "historyShared": "{who} heeft recente berichten gedeeld met {names}",
  "historySharedYou": "U heeft recente berichten gedeeld met {names}",
  "historySharedWithYou": "{who} heeft recente berichten met u gedeeld",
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

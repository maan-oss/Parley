import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const nb: Translation<typeof en> = {
  "created": "{who} opprettet «{name}»",
  "createdYou": "Du opprettet «{name}»",
  "added": "{who} la til {names}",
  "addedYou": "Du la til {names}",
  "addedYouTo": "{who} la deg til",
  "joinedByLink": "{who} ble med via en invitasjonslenke",
  "joinedByLinkYou": "Du ble med via en invitasjonslenke",
  "left": "{who} forlot",
  "leftYou": "Du forlot",
  "removed": "{who} fjernet {them}",
  "removedYou": "Du fjernet {them}",
  "removedYouBy": "{who} fjernet deg",
  "madeYouAdmin": "{who} gjorde deg til administrator",
  "dismissedYouAdmin": "{who} fjernet administratorrollen din",
  "noLongerAdmin": "Du er ikke lenger administrator",
  "nowAdmin": "Du er nå administrator",
  "renamed": "{who} endret gruppenavnet til «{name}»",
  "renamedYou": "Du endret gruppenavnet til «{name}»",
  "createdSecret": "{who} opprettet gruppen",
  "createdSecretYou": "Du opprettet gruppen",
  "renamedSecret": "{who} endret gruppenavnet",
  "renamedSecretYou": "Du endret gruppenavnet",
  "descriptionChanged": "{who} endret gruppebeskrivelsen",
  "descriptionChangedYou": "Du endret gruppebeskrivelsen",
  "descriptionDeleted": "{who} slettet gruppebeskrivelsen",
  "descriptionDeletedYou": "Du slettet gruppebeskrivelsen",
  "photoChanged": "{who} endret gruppebildet",
  "photoChangedYou": "Du endret gruppebildet",
  "photoRemoved": "{who} fjernet gruppebildet",
  "photoRemovedYou": "Du fjernet gruppebildet",
  "channelPhotoChanged": "{who} endret kanalbildet",
  "channelPhotoChangedYou": "Du endret kanalbildet",
  "channelPhotoRemoved": "{who} fjernet kanalbildet",
  "channelPhotoRemovedYou": "Du fjernet kanalbildet",
  "rule.sendAdmins": "{who} endret innstillingene for denne gruppen, slik at bare administratorer kan sende meldinger til gruppen",
  "rule.sendAdminsYou": "Du endret innstillingene for denne gruppen, slik at bare administratorer kan sende meldinger til gruppen",
  "rule.sendAll": "{who} endret innstillingene for denne gruppen, slik at alle medlemmer kan sende meldinger til gruppen",
  "rule.sendAllYou": "Du endret innstillingene for denne gruppen, slik at alle medlemmer kan sende meldinger til gruppen",
  "rule.editInfoAdmins": "{who} endret innstillingene for denne gruppen, slik at bare administratorer kan redigere gruppeinformasjonen",
  "rule.editInfoAdminsYou": "Du endret innstillingene for denne gruppen, slik at bare administratorer kan redigere gruppeinformasjonen",
  "rule.editInfoAll": "{who} endret innstillingene for denne gruppen, slik at alle medlemmer kan redigere gruppeinformasjonen",
  "rule.editInfoAllYou": "Du endret innstillingene for denne gruppen, slik at alle medlemmer kan redigere gruppeinformasjonen",
  "rule.addMembersAdmins": "{who} endret innstillingene for denne gruppen, slik at bare administratorer kan legge til andre i gruppen",
  "rule.addMembersAdminsYou": "Du endret innstillingene for denne gruppen, slik at bare administratorer kan legge til andre i gruppen",
  "rule.addMembersAll": "{who} endret innstillingene for denne gruppen, slik at alle medlemmer kan legge til andre i gruppen",
  "rule.addMembersAllYou": "Du endret innstillingene for denne gruppen, slik at alle medlemmer kan legge til andre i gruppen",
  "rule.tagsAdmins": "{who} endret innstillingene for denne gruppen, slik at bare administratorer kan angi medlemsmerker",
  "rule.tagsAdminsYou": "Du endret innstillingene for denne gruppen, slik at bare administratorer kan angi medlemsmerker",
  "rule.tagsAll": "{who} endret innstillingene for denne gruppen, slik at alle medlemmer kan angi sitt eget medlemsmerke",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Du endret innstillingene for denne gruppen, slik at alle medlemmer kan angi sitt eget medlemsmerke",
  "historyShared": "{who} delte nylige meldinger med {names}",
  "historySharedYou": "Du delte nylige meldinger med {names}",
  "historySharedWithYou": "{who} delte nylige meldinger med deg",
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

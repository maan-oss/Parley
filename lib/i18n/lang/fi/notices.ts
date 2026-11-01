import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fi: Translation<typeof en> = {
  "created": "{who} loi ryhmän ”{name}”",
  "createdYou": "Loitte ryhmän ”{name}”",
  "added": "{who} lisäsi {names}",
  "addedYou": "Lisäsitte {names}",
  "addedYouTo": "{who} lisäsi teidät",
  "joinedByLink": "{who} liittyi kutsulinkin kautta",
  "joinedByLinkYou": "Liityitte kutsulinkin kautta",
  "left": "{who} poistui",
  "leftYou": "Poistuitte",
  "removed": "{who} poisti käyttäjän {them}",
  "removedYou": "Poistitte käyttäjän {them}",
  "removedYouBy": "{who} poisti teidät",
  "madeYouAdmin": "{who} teki teistä ylläpitäjän",
  "dismissedYouAdmin": "{who} poisti teidät ylläpitäjistä",
  "noLongerAdmin": "Ette ole enää ylläpitäjä",
  "nowAdmin": "Olette nyt ylläpitäjä",
  "renamed": "{who} vaihtoi ryhmän nimeksi ”{name}”",
  "renamedYou": "Vaihdoitte ryhmän nimeksi ”{name}”",
  "createdSecret": "{who} loi ryhmän",
  "createdSecretYou": "Loitte ryhmän",
  "renamedSecret": "{who} vaihtoi ryhmän nimen",
  "renamedSecretYou": "Vaihdoitte ryhmän nimen",
  "descriptionChanged": "{who} muutti ryhmän kuvausta",
  "descriptionChangedYou": "Muutitte ryhmän kuvausta",
  "descriptionDeleted": "{who} poisti ryhmän kuvauksen",
  "descriptionDeletedYou": "Poistitte ryhmän kuvauksen",
  "photoChanged": "{who} vaihtoi ryhmän kuvan",
  "photoChangedYou": "Vaihdoitte ryhmän kuvan",
  "photoRemoved": "{who} poisti ryhmän kuvan",
  "photoRemovedYou": "Poistitte ryhmän kuvan",
  "channelPhotoChanged": "{who} vaihtoi kanavan kuvan",
  "channelPhotoChangedYou": "Vaihdoitte kanavan kuvan",
  "channelPhotoRemoved": "{who} poisti kanavan kuvan",
  "channelPhotoRemovedYou": "Poistitte kanavan kuvan",
  "rule.sendAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat lähettää viestejä ryhmään",
  "rule.sendAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat lähettää viestejä ryhmään",
  "rule.sendAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat lähettää viestejä ryhmään",
  "rule.sendAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat lähettää viestejä ryhmään",
  "rule.editInfoAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat muokata ryhmän tietoja",
  "rule.editInfoAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat muokata ryhmän tietoja",
  "rule.editInfoAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat muokata ryhmän tietoja",
  "rule.editInfoAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat muokata ryhmän tietoja",
  "rule.addMembersAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat lisätä muita ryhmään",
  "rule.addMembersAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat lisätä muita ryhmään",
  "rule.addMembersAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat lisätä muita ryhmään",
  "rule.addMembersAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat lisätä muita ryhmään",
  "rule.tagsAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat asettaa jäsennimikkeitä",
  "rule.tagsAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat asettaa jäsennimikkeitä",
  "rule.tagsAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat asettaa oman jäsennimikkeensä",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat asettaa oman jäsennimikkeensä",
  "historyShared": "{who} jakoi viimeisimpiä viestejä käyttäjille: {names}",
  "historySharedYou": "Jaoitte viimeisimpiä viestejä käyttäjille: {names}",
  "historySharedWithYou": "{who} jakoi viimeisimpiä viestejä teille",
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

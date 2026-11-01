import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const de: Translation<typeof en> = {
  "created": "{who} hat „{name}“ erstellt",
  "createdYou": "Sie haben „{name}“ erstellt",
  "added": "{who} hat {names} hinzugefügt",
  "addedYou": "Sie haben {names} hinzugefügt",
  "addedYouTo": "{who} hat Sie hinzugefügt",
  "joinedByLink": "{who} ist über einen Einladungslink beigetreten",
  "joinedByLinkYou": "Sie sind über einen Einladungslink beigetreten",
  "left": "{who} hat die Gruppe verlassen",
  "leftYou": "Sie haben die Gruppe verlassen",
  "removed": "{who} hat {them} entfernt",
  "removedYou": "Sie haben {them} entfernt",
  "removedYouBy": "{who} hat Sie entfernt",
  "madeYouAdmin": "{who} hat Sie zum Admin gemacht",
  "dismissedYouAdmin": "{who} hat Ihnen die Admin-Rechte entzogen",
  "noLongerAdmin": "Sie sind nicht mehr Admin",
  "nowAdmin": "Sie sind jetzt Admin",
  "renamed": "{who} hat den Gruppennamen in „{name}“ geändert",
  "renamedYou": "Sie haben den Gruppennamen in „{name}“ geändert",
  "createdSecret": "{who} hat die Gruppe erstellt",
  "createdSecretYou": "Sie haben die Gruppe erstellt",
  "renamedSecret": "{who} hat den Gruppennamen geändert",
  "renamedSecretYou": "Sie haben den Gruppennamen geändert",
  "descriptionChanged": "{who} hat die Gruppenbeschreibung geändert",
  "descriptionChangedYou": "Sie haben die Gruppenbeschreibung geändert",
  "descriptionDeleted": "{who} hat die Gruppenbeschreibung gelöscht",
  "descriptionDeletedYou": "Sie haben die Gruppenbeschreibung gelöscht",
  "photoChanged": "{who} hat das Gruppenfoto geändert",
  "photoChangedYou": "Sie haben das Gruppenfoto geändert",
  "photoRemoved": "{who} hat das Gruppenfoto entfernt",
  "photoRemovedYou": "Sie haben das Gruppenfoto entfernt",
  "channelPhotoChanged": "{who} hat das Kanalfoto geändert",
  "channelPhotoChangedYou": "Sie haben das Kanalfoto geändert",
  "channelPhotoRemoved": "{who} hat das Kanalfoto entfernt",
  "channelPhotoRemovedYou": "Sie haben das Kanalfoto entfernt",
  "rule.sendAdmins": "{who} hat die Einstellungen dieser Gruppe so geändert, dass nur Admins Nachrichten in dieser Gruppe senden können",
  "rule.sendAdminsYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass nur Admins Nachrichten in dieser Gruppe senden können",
  "rule.sendAll": "{who} hat die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder Nachrichten in dieser Gruppe senden können",
  "rule.sendAllYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder Nachrichten in dieser Gruppe senden können",
  "rule.editInfoAdmins": "{who} hat die Einstellungen dieser Gruppe so geändert, dass nur Admins die Infos dieser Gruppe bearbeiten können",
  "rule.editInfoAdminsYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass nur Admins die Infos dieser Gruppe bearbeiten können",
  "rule.editInfoAll": "{who} hat die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder die Infos dieser Gruppe bearbeiten können",
  "rule.editInfoAllYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder die Infos dieser Gruppe bearbeiten können",
  "rule.addMembersAdmins": "{who} hat die Einstellungen dieser Gruppe so geändert, dass nur Admins andere zu dieser Gruppe hinzufügen können",
  "rule.addMembersAdminsYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass nur Admins andere zu dieser Gruppe hinzufügen können",
  "rule.addMembersAll": "{who} hat die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder andere zu dieser Gruppe hinzufügen können",
  "rule.addMembersAllYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder andere zu dieser Gruppe hinzufügen können",
  "rule.tagsAdmins": "{who} hat die Einstellungen dieser Gruppe so geändert, dass nur Admins Mitgliedslabels festlegen können",
  "rule.tagsAdminsYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass nur Admins Mitgliedslabels festlegen können",
  "rule.tagsAll": "{who} hat die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder ihr eigenes Mitgliedslabel festlegen können",
  "rule.tagsAllYou": "Sie haben die Einstellungen dieser Gruppe so geändert, dass alle Mitglieder ihr eigenes Mitgliedslabel festlegen können",
  "historyShared": "{who} hat aktuelle Nachrichten mit {names} geteilt",
  "historySharedYou": "Sie haben aktuelle Nachrichten mit {names} geteilt",
  "historySharedWithYou": "{who} hat aktuelle Nachrichten mit Ihnen geteilt",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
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

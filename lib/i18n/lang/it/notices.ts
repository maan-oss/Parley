import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

// The lines Parley writes into a chat when something happens in it: a group is made, renamed or given a new
// photo, someone is added, leaves or becomes an admin, a rule changes. The server saves each one as a key and
// its values (meta.notice, lib/notices.ts), and every screen draws it in the reader's language. "…You" is the
// line the person who did it reads. {who} and {them} are people's first names; {names} is a list of them,
// joined the language's own way. "rule.*" are the group permission changes (lib/groups.ts).

export const it: Translation<typeof en> = {
  "created": "{who} ha creato “{name}”",
  "createdYou": "Ha creato “{name}”",
  "added": "{who} ha aggiunto {names}",
  "addedYou": "Ha aggiunto {names}",
  "addedYouTo": "{who} ha aggiunto Lei",
  "joinedByLink": "{who} è entrato tramite un link di invito",
  "joinedByLinkYou": "Ha usato un link di invito per entrare",
  "left": "{who} ha lasciato il gruppo",
  "leftYou": "Ha lasciato il gruppo",
  "removed": "{who} ha rimosso {them}",
  "removedYou": "Ha rimosso {them}",
  "removedYouBy": "{who} ha rimosso Lei",
  "madeYouAdmin": "{who} ha nominato Lei amministratore",
  "dismissedYouAdmin": "{who} ha tolto a Lei il ruolo di amministratore",
  "noLongerAdmin": "Non è più amministratore",
  "nowAdmin": "Ora è amministratore",
  "renamed": "{who} ha cambiato il nome del gruppo in “{name}”",
  "renamedYou": "Ha cambiato il nome del gruppo in “{name}”",
  "createdSecret": "{who} ha creato il gruppo",
  "createdSecretYou": "Ha creato il gruppo",
  "renamedSecret": "{who} ha cambiato il nome del gruppo",
  "renamedSecretYou": "Ha cambiato il nome del gruppo",
  "descriptionChanged": "{who} ha cambiato la descrizione del gruppo",
  "descriptionChangedYou": "Ha cambiato la descrizione del gruppo",
  "descriptionDeleted": "{who} ha eliminato la descrizione del gruppo",
  "descriptionDeletedYou": "Ha eliminato la descrizione del gruppo",
  "photoChanged": "{who} ha cambiato la foto del gruppo",
  "photoChangedYou": "Ha cambiato la foto del gruppo",
  "photoRemoved": "{who} ha rimosso la foto del gruppo",
  "photoRemovedYou": "Ha rimosso la foto del gruppo",
  "channelPhotoChanged": "{who} ha cambiato la foto del canale",
  "channelPhotoChangedYou": "Ha cambiato la foto del canale",
  "channelPhotoRemoved": "{who} ha rimosso la foto del canale",
  "channelPhotoRemovedYou": "Ha rimosso la foto del canale",
  "rule.sendAdmins": "{who} ha modificato le impostazioni di questo gruppo: solo gli amministratori possono inviare messaggi",
  "rule.sendAdminsYou": "Ha modificato le impostazioni di questo gruppo: solo gli amministratori possono inviare messaggi",
  "rule.sendAll": "{who} ha modificato le impostazioni di questo gruppo: tutti i membri possono inviare messaggi",
  "rule.sendAllYou": "Ha modificato le impostazioni di questo gruppo: tutti i membri possono inviare messaggi",
  "rule.editInfoAdmins": "{who} ha modificato le impostazioni di questo gruppo: solo gli amministratori possono modificarne le informazioni",
  "rule.editInfoAdminsYou": "Ha modificato le impostazioni di questo gruppo: solo gli amministratori possono modificarne le informazioni",
  "rule.editInfoAll": "{who} ha modificato le impostazioni di questo gruppo: tutti i membri possono modificarne le informazioni",
  "rule.editInfoAllYou": "Ha modificato le impostazioni di questo gruppo: tutti i membri possono modificarne le informazioni",
  "rule.addMembersAdmins": "{who} ha modificato le impostazioni di questo gruppo: solo gli amministratori possono aggiungere altre persone",
  "rule.addMembersAdminsYou": "Ha modificato le impostazioni di questo gruppo: solo gli amministratori possono aggiungere altre persone",
  "rule.addMembersAll": "{who} ha modificato le impostazioni di questo gruppo: tutti i membri possono aggiungere altre persone",
  "rule.addMembersAllYou": "Ha modificato le impostazioni di questo gruppo: tutti i membri possono aggiungere altre persone",
  "rule.tagsAdmins": "{who} ha modificato le impostazioni di questo gruppo: solo gli amministratori possono impostare le etichette dei membri",
  "rule.tagsAdminsYou": "Ha modificato le impostazioni di questo gruppo: solo gli amministratori possono impostare le etichette dei membri",
  "rule.tagsAll": "{who} ha modificato le impostazioni di questo gruppo: tutti i membri possono impostare la propria etichetta",
  "rule.tagsAllYou": "Ha modificato le impostazioni di questo gruppo: tutti i membri possono impostare la propria etichetta",
  "historyShared": "{who} ha condiviso messaggi recenti con {names}",
  "historySharedYou": "Ha condiviso messaggi recenti con {names}",
  "historySharedWithYou": "{who} ha condiviso messaggi recenti con Lei",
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

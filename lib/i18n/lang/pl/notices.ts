import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const pl: Translation<typeof en> = {
  "created": "{who} utworzył(a) grupę „{name}”",
  "createdYou": "Utworzono grupę „{name}”",
  "added": "{who} dodał(a) {names}",
  "addedYou": "Dodano {names}",
  "addedYouTo": "{who} dodał(a) Cię",
  "joinedByLink": "{who} dołączył(a) przez link z zaproszeniem",
  "joinedByLinkYou": "Dołączono przez link z zaproszeniem",
  "left": "{who} opuścił(a) grupę",
  "leftYou": "Opuszczono grupę",
  "removed": "{who} usunął(ęła) z grupy: {them}",
  "removedYou": "Usunięto z grupy: {them}",
  "removedYouBy": "{who} usunął(ęła) Cię z grupy",
  "madeYouAdmin": "{who} nadał(a) Ci uprawnienia administratora",
  "dismissedYouAdmin": "{who} odebrał(a) Ci uprawnienia administratora",
  "noLongerAdmin": "Nie masz już uprawnień administratora",
  "nowAdmin": "Masz teraz uprawnienia administratora",
  "renamed": "{who} zmienił(a) nazwę grupy na „{name}”",
  "renamedYou": "Zmieniono nazwę grupy na „{name}”",
  "createdSecret": "{who} utworzył(a) grupę",
  "createdSecretYou": "Utworzono grupę",
  "renamedSecret": "{who} zmienił(a) nazwę grupy",
  "renamedSecretYou": "Zmieniono nazwę grupy",
  "descriptionChanged": "{who} zmienił(a) opis grupy",
  "descriptionChangedYou": "Zmieniono opis grupy",
  "descriptionDeleted": "{who} usunął(ęła) opis grupy",
  "descriptionDeletedYou": "Usunięto opis grupy",
  "photoChanged": "{who} zmienił(a) zdjęcie grupy",
  "photoChangedYou": "Zmieniono zdjęcie grupy",
  "photoRemoved": "{who} usunął(ęła) zdjęcie grupy",
  "photoRemovedYou": "Usunięto zdjęcie grupy",
  "channelPhotoChanged": "{who} zmienił(a) zdjęcie kanału",
  "channelPhotoChangedYou": "Zmieniono zdjęcie kanału",
  "channelPhotoRemoved": "{who} usunął(ęła) zdjęcie kanału",
  "channelPhotoRemovedYou": "Usunięto zdjęcie kanału",
  "rule.sendAdmins": "{who} zmienił(a) ustawienia grupy tak, aby wiadomości mogli wysyłać tylko administratorzy",
  "rule.sendAdminsYou": "Zmieniono ustawienia grupy tak, aby wiadomości mogli wysyłać tylko administratorzy",
  "rule.sendAll": "{who} zmienił(a) ustawienia grupy tak, aby wiadomości mogli wysyłać wszyscy członkowie",
  "rule.sendAllYou": "Zmieniono ustawienia grupy tak, aby wiadomości mogli wysyłać wszyscy członkowie",
  "rule.editInfoAdmins": "{who} zmienił(a) ustawienia grupy tak, aby informacje o grupie mogli edytować tylko administratorzy",
  "rule.editInfoAdminsYou": "Zmieniono ustawienia grupy tak, aby informacje o grupie mogli edytować tylko administratorzy",
  "rule.editInfoAll": "{who} zmienił(a) ustawienia grupy tak, aby informacje o grupie mogli edytować wszyscy członkowie",
  "rule.editInfoAllYou": "Zmieniono ustawienia grupy tak, aby informacje o grupie mogli edytować wszyscy członkowie",
  "rule.addMembersAdmins": "{who} zmienił(a) ustawienia grupy tak, aby innych osób do grupy mogli dodawać tylko administratorzy",
  "rule.addMembersAdminsYou": "Zmieniono ustawienia grupy tak, aby innych osób do grupy mogli dodawać tylko administratorzy",
  "rule.addMembersAll": "{who} zmienił(a) ustawienia grupy tak, aby innych osób do grupy mogli dodawać wszyscy członkowie",
  "rule.addMembersAllYou": "Zmieniono ustawienia grupy tak, aby innych osób do grupy mogli dodawać wszyscy członkowie",
  "rule.tagsAdmins": "{who} zmienił(a) ustawienia grupy tak, aby etykiety członków mogli ustawiać tylko administratorzy",
  "rule.tagsAdminsYou": "Zmieniono ustawienia grupy tak, aby etykiety członków mogli ustawiać tylko administratorzy",
  "rule.tagsAll": "{who} zmienił(a) ustawienia grupy tak, aby każdy członek mógł ustawić własną etykietę",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Zmieniono ustawienia grupy tak, aby każdy członek mógł ustawić własną etykietę",
  "historyShared": "{who} udostępnił(a) ostatnie wiadomości osobom: {names}",
  "historySharedYou": "Udostępniono ostatnie wiadomości osobom: {names}",
  "historySharedWithYou": "{who} udostępnił(a) Ci ostatnie wiadomości",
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

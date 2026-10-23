import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const pl: Translation<typeof en> = {
  created: "{who} utworzył(a) grupę „{name}”",
  createdYou: "Utworzono grupę „{name}”",
  added: "{who} dodał(a) {names}",
  addedYou: "Dodano {names}",
  addedYouTo: "{who} dodał(a) Cię",
  joinedByLink: "{who} dołączył(a) przez link z zaproszeniem",
  joinedByLinkYou: "Dołączono przez link z zaproszeniem",
  left: "{who} opuścił(a) grupę",
  leftYou: "Opuszczono grupę",
  removed: "{who} usunął(ęła) z grupy: {them}",
  removedYou: "Usunięto z grupy: {them}",
  removedYouBy: "{who} usunął(ęła) Cię z grupy",
  madeYouAdmin: "{who} nadał(a) Ci uprawnienia administratora",
  dismissedYouAdmin: "{who} odebrał(a) Ci uprawnienia administratora",
  noLongerAdmin: "Nie masz już uprawnień administratora",
  nowAdmin: "Masz teraz uprawnienia administratora",
  renamed: "{who} zmienił(a) nazwę grupy na „{name}”",
  renamedYou: "Zmieniono nazwę grupy na „{name}”",
  createdSecret: "{who} utworzył(a) grupę",
  createdSecretYou: "Utworzono grupę",
  renamedSecret: "{who} zmienił(a) nazwę grupy",
  renamedSecretYou: "Zmieniono nazwę grupy",
  descriptionChanged: "{who} zmienił(a) opis grupy",
  descriptionChangedYou: "Zmieniono opis grupy",
  descriptionDeleted: "{who} usunął(ęła) opis grupy",
  descriptionDeletedYou: "Usunięto opis grupy",
  photoChanged: "{who} zmienił(a) zdjęcie grupy",
  photoChangedYou: "Zmieniono zdjęcie grupy",
  photoRemoved: "{who} usunął(ęła) zdjęcie grupy",
  photoRemovedYou: "Usunięto zdjęcie grupy",
  channelPhotoChanged: "{who} zmienił(a) zdjęcie kanału",
  channelPhotoChangedYou: "Zmieniono zdjęcie kanału",
  channelPhotoRemoved: "{who} usunął(ęła) zdjęcie kanału",
  channelPhotoRemovedYou: "Usunięto zdjęcie kanału",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

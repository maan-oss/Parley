import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sv: Translation<typeof en> = {
  created: "{who} skapade ”{name}”",
  createdYou: "Ni skapade ”{name}”",
  added: "{who} lade till {names}",
  addedYou: "Ni lade till {names}",
  addedYouTo: "{who} lade till er",
  joinedByLink: "{who} gick med via en inbjudningslänk",
  joinedByLinkYou: "Ni gick med via en inbjudningslänk",
  left: "{who} lämnade",
  leftYou: "Ni lämnade",
  removed: "{who} tog bort {them}",
  removedYou: "Ni tog bort {them}",
  removedYouBy: "{who} tog bort er",
  madeYouAdmin: "{who} gjorde er till admin",
  dismissedYouAdmin: "{who} tog bort er som admin",
  noLongerAdmin: "Ni är inte längre admin",
  nowAdmin: "Ni är nu admin",
  renamed: "{who} ändrade gruppnamnet till ”{name}”",
  renamedYou: "Ni ändrade gruppnamnet till ”{name}”",
  createdSecret: "{who} skapade gruppen",
  createdSecretYou: "Ni skapade gruppen",
  renamedSecret: "{who} ändrade gruppnamnet",
  renamedSecretYou: "Ni ändrade gruppnamnet",
  descriptionChanged: "{who} ändrade gruppbeskrivningen",
  descriptionChangedYou: "Ni ändrade gruppbeskrivningen",
  descriptionDeleted: "{who} tog bort gruppbeskrivningen",
  descriptionDeletedYou: "Ni tog bort gruppbeskrivningen",
  photoChanged: "{who} bytte gruppbild",
  photoChangedYou: "Ni bytte gruppbild",
  photoRemoved: "{who} tog bort gruppbilden",
  photoRemovedYou: "Ni tog bort gruppbilden",
  channelPhotoChanged: "{who} bytte kanalbild",
  channelPhotoChangedYou: "Ni bytte kanalbild",
  channelPhotoRemoved: "{who} tog bort kanalbilden",
  channelPhotoRemovedYou: "Ni tog bort kanalbilden",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

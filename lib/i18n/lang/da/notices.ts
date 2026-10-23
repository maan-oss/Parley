import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const da: Translation<typeof en> = {
  created: "{who} oprettede „{name}“",
  createdYou: "Du oprettede „{name}“",
  added: "{who} tilføjede {names}",
  addedYou: "Du tilføjede {names}",
  addedYouTo: "{who} tilføjede dig",
  joinedByLink: "{who} kom med via et invitationslink",
  joinedByLinkYou: "Du kom med via et invitationslink",
  left: "{who} forlod gruppen",
  leftYou: "Du forlod gruppen",
  removed: "{who} fjernede {them}",
  removedYou: "Du fjernede {them}",
  removedYouBy: "{who} fjernede dig",
  madeYouAdmin: "{who} gjorde dig til admin",
  dismissedYouAdmin: "{who} fratog dig rollen som admin",
  noLongerAdmin: "Du er ikke længere admin",
  nowAdmin: "Du er nu admin",
  renamed: "{who} ændrede gruppens navn til „{name}“",
  renamedYou: "Du ændrede gruppens navn til „{name}“",
  createdSecret: "{who} oprettede gruppen",
  createdSecretYou: "Du oprettede gruppen",
  renamedSecret: "{who} ændrede gruppens navn",
  renamedSecretYou: "Du ændrede gruppens navn",
  descriptionChanged: "{who} ændrede gruppens beskrivelse",
  descriptionChangedYou: "Du ændrede gruppens beskrivelse",
  descriptionDeleted: "{who} slettede gruppens beskrivelse",
  descriptionDeletedYou: "Du slettede gruppens beskrivelse",
  photoChanged: "{who} ændrede gruppefotoet",
  photoChangedYou: "Du ændrede gruppefotoet",
  photoRemoved: "{who} fjernede gruppefotoet",
  photoRemovedYou: "Du fjernede gruppefotoet",
  channelPhotoChanged: "{who} ændrede kanalfotoet",
  channelPhotoChangedYou: "Du ændrede kanalfotoet",
  channelPhotoRemoved: "{who} fjernede kanalfotoet",
  channelPhotoRemovedYou: "Du fjernede kanalfotoet",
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
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

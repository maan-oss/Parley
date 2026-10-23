import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fil: Translation<typeof en> = {
  created: "Ginawa ni {who} ang “{name}”",
  createdYou: "Ikaw ang gumawa ng “{name}”",
  added: "Idinagdag ni {who} sa grupo: {names}",
  addedYou: "Ikaw ang nagdagdag sa grupo: {names}",
  addedYouTo: "Idinagdag ka ni {who}",
  joinedByLink: "Sumali si {who} gamit ang invite link",
  joinedByLinkYou: "Sumali ka gamit ang invite link",
  left: "Umalis si {who}",
  leftYou: "Umalis ka",
  removed: "Inalis ni {who} si {them}",
  removedYou: "Inalis mo si {them}",
  removedYouBy: "Inalis ka ni {who}",
  madeYouAdmin: "Ginawa kang admin ni {who}",
  dismissedYouAdmin: "Inalis ka ni {who} bilang admin",
  noLongerAdmin: "Hindi ka na admin",
  nowAdmin: "Admin ka na",
  renamed: "Pinalitan ni {who} ang pangalan ng grupo ng “{name}”",
  renamedYou: "Ikaw ang nagpalit ng pangalan ng grupo sa “{name}”",
  createdSecret: "Ginawa ni {who} ang grupo",
  createdSecretYou: "Ikaw ang gumawa ng grupo",
  renamedSecret: "Pinalitan ni {who} ang pangalan ng grupo",
  renamedSecretYou: "Ikaw ang nagpalit ng pangalan ng grupo",
  descriptionChanged: "Pinalitan ni {who} ang paglalarawan ng grupo",
  descriptionChangedYou: "Ikaw ang nagpalit ng paglalarawan ng grupo",
  descriptionDeleted: "Binura ni {who} ang paglalarawan ng grupo",
  descriptionDeletedYou: "Ikaw ang nagbura ng paglalarawan ng grupo",
  photoChanged: "Pinalitan ni {who} ang larawan ng grupo",
  photoChangedYou: "Ikaw ang nagpalit ng larawan ng grupo",
  photoRemoved: "Inalis ni {who} ang larawan ng grupo",
  photoRemovedYou: "Ikaw ang nag-alis ng larawan ng grupo",
  channelPhotoChanged: "Pinalitan ni {who} ang larawan ng channel",
  channelPhotoChangedYou: "Ikaw ang nagpalit ng larawan ng channel",
  channelPhotoRemoved: "Inalis ni {who} ang larawan ng channel",
  channelPhotoRemovedYou: "Ikaw ang nag-alis ng larawan ng channel",
  "rule.sendAdmins": "Pinalitan ni {who} ang setting ng grupong ito para admin lang ang makapagpadala ng mensahe sa grupo",
  "rule.sendAdminsYou": "Ikaw ang nagpalit ng setting ng grupong ito para admin lang ang makapagpadala ng mensahe sa grupo",
  "rule.sendAll": "Pinalitan ni {who} ang setting ng grupong ito para lahat ng miyembro ay makapagpadala ng mensahe sa grupo",
  "rule.sendAllYou": "Ikaw ang nagpalit ng setting ng grupong ito para lahat ng miyembro ay makapagpadala ng mensahe sa grupo",
  "rule.editInfoAdmins": "Pinalitan ni {who} ang setting ng grupong ito para admin lang ang makapag-edit ng impormasyon ng grupo",
  "rule.editInfoAdminsYou": "Ikaw ang nagpalit ng setting ng grupong ito para admin lang ang makapag-edit ng impormasyon ng grupo",
  "rule.editInfoAll": "Pinalitan ni {who} ang setting ng grupong ito para lahat ng miyembro ay makapag-edit ng impormasyon ng grupo",
  "rule.editInfoAllYou": "Ikaw ang nagpalit ng setting ng grupong ito para lahat ng miyembro ay makapag-edit ng impormasyon ng grupo",
  "rule.addMembersAdmins": "Pinalitan ni {who} ang setting ng grupong ito para admin lang ang makapagdagdag ng iba sa grupo",
  "rule.addMembersAdminsYou": "Ikaw ang nagpalit ng setting ng grupong ito para admin lang ang makapagdagdag ng iba sa grupo",
  "rule.addMembersAll": "Pinalitan ni {who} ang setting ng grupong ito para lahat ng miyembro ay makapagdagdag ng iba sa grupo",
  "rule.addMembersAllYou": "Ikaw ang nagpalit ng setting ng grupong ito para lahat ng miyembro ay makapagdagdag ng iba sa grupo",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

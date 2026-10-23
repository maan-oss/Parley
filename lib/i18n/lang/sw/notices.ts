import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sw: Translation<typeof en> = {
  created: "{who} ameunda kikundi “{name}”",
  createdYou: "Umeunda kikundi “{name}”",
  added: "{who} ameongeza {names}",
  addedYou: "Umeongeza {names}",
  addedYouTo: "{who} amekuongeza",
  joinedByLink: "{who} amejiunga kwa kutumia kiungo cha mwaliko",
  joinedByLinkYou: "Umejiunga kwa kutumia kiungo cha mwaliko",
  left: "{who} ametoka",
  leftYou: "Umetoka",
  removed: "{who} ameondoa {them}",
  removedYou: "Umeondoa {them}",
  removedYouBy: "{who} amekuondoa",
  madeYouAdmin: "{who} amekufanya msimamizi",
  dismissedYouAdmin: "{who} amekuondoa kama msimamizi",
  noLongerAdmin: "Wewe si msimamizi tena",
  nowAdmin: "Sasa wewe ni msimamizi",
  renamed: "{who} amebadilisha jina la kikundi kuwa “{name}”",
  renamedYou: "Umebadilisha jina la kikundi kuwa “{name}”",
  createdSecret: "{who} ameunda kikundi",
  createdSecretYou: "Umeunda kikundi",
  renamedSecret: "{who} amebadilisha jina la kikundi",
  renamedSecretYou: "Umebadilisha jina la kikundi",
  descriptionChanged: "{who} amebadilisha maelezo ya kikundi",
  descriptionChangedYou: "Umebadilisha maelezo ya kikundi",
  descriptionDeleted: "{who} amefuta maelezo ya kikundi",
  descriptionDeletedYou: "Umefuta maelezo ya kikundi",
  photoChanged: "{who} amebadilisha picha ya kikundi",
  photoChangedYou: "Umebadilisha picha ya kikundi",
  photoRemoved: "{who} ameondoa picha ya kikundi",
  photoRemovedYou: "Umeondoa picha ya kikundi",
  channelPhotoChanged: "{who} amebadilisha picha ya chaneli",
  channelPhotoChangedYou: "Umebadilisha picha ya chaneli",
  channelPhotoRemoved: "{who} ameondoa picha ya chaneli",
  channelPhotoRemovedYou: "Umeondoa picha ya chaneli",
  "rule.sendAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.sendAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kutuma ujumbe kwenye kikundi hiki",
  "rule.editInfoAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuhariri taarifa za kikundi hiki",
  "rule.editInfoAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuhariri taarifa za kikundi hiki",
  "rule.addMembersAdmins": "{who} amebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAdminsYou": "Umebadilisha mipangilio ya kikundi hiki ili wasimamizi pekee waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAll": "{who} amebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.addMembersAllYou": "Umebadilisha mipangilio ya kikundi hiki ili wanachama wote waweze kuwaongeza wengine kwenye kikundi hiki",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

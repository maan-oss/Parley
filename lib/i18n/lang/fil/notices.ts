import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fil: Translation<typeof en> = {
  "created": "Ginawa ni {who} ang “{name}”",
  "createdYou": "Ikaw ang gumawa ng “{name}”",
  "added": "Idinagdag ni {who} sa grupo: {names}",
  "addedYou": "Ikaw ang nagdagdag sa grupo: {names}",
  "addedYouTo": "Idinagdag ka ni {who}",
  "joinedByLink": "Sumali si {who} gamit ang invite link",
  "joinedByLinkYou": "Sumali ka gamit ang invite link",
  "left": "Umalis si {who}",
  "leftYou": "Umalis ka",
  "removed": "Inalis ni {who} si {them}",
  "removedYou": "Inalis mo si {them}",
  "removedYouBy": "Inalis ka ni {who}",
  "madeYouAdmin": "Ginawa kang admin ni {who}",
  "dismissedYouAdmin": "Inalis ka ni {who} bilang admin",
  "noLongerAdmin": "Hindi ka na admin",
  "nowAdmin": "Admin ka na",
  "renamed": "Pinalitan ni {who} ang pangalan ng grupo ng “{name}”",
  "renamedYou": "Ikaw ang nagpalit ng pangalan ng grupo sa “{name}”",
  "createdSecret": "Ginawa ni {who} ang grupo",
  "createdSecretYou": "Ikaw ang gumawa ng grupo",
  "renamedSecret": "Pinalitan ni {who} ang pangalan ng grupo",
  "renamedSecretYou": "Ikaw ang nagpalit ng pangalan ng grupo",
  "descriptionChanged": "Pinalitan ni {who} ang paglalarawan ng grupo",
  "descriptionChangedYou": "Ikaw ang nagpalit ng paglalarawan ng grupo",
  "descriptionDeleted": "Binura ni {who} ang paglalarawan ng grupo",
  "descriptionDeletedYou": "Ikaw ang nagbura ng paglalarawan ng grupo",
  "photoChanged": "Pinalitan ni {who} ang larawan ng grupo",
  "photoChangedYou": "Ikaw ang nagpalit ng larawan ng grupo",
  "photoRemoved": "Inalis ni {who} ang larawan ng grupo",
  "photoRemovedYou": "Ikaw ang nag-alis ng larawan ng grupo",
  "channelPhotoChanged": "Pinalitan ni {who} ang larawan ng channel",
  "channelPhotoChangedYou": "Ikaw ang nagpalit ng larawan ng channel",
  "channelPhotoRemoved": "Inalis ni {who} ang larawan ng channel",
  "channelPhotoRemovedYou": "Ikaw ang nag-alis ng larawan ng channel",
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
  "rule.tagsAdmins": "Pinalitan ni {who} ang setting ng grupong ito para admin lang ang makapagtakda ng tag ng miyembro",
  "rule.tagsAdminsYou": "Ikaw ang nagpalit ng setting ng grupong ito para admin lang ang makapagtakda ng tag ng miyembro",
  "rule.tagsAll": "Pinalitan ni {who} ang setting ng grupong ito para lahat ng miyembro ay makapagtakda ng sarili nilang tag ng miyembro",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Ikaw ang nagpalit ng setting ng grupong ito para lahat ng miyembro ay makapagtakda ng sarili nilang tag ng miyembro",
  "historyShared": "Ibinahagi ni {who} ang mga kamakailang mensahe sa {names}",
  "historySharedYou": "Ikaw ang nagbahagi ng mga kamakailang mensahe sa {names}",
  "historySharedWithYou": "Ibinahagi ni {who} sa iyo ang mga kamakailang mensahe",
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

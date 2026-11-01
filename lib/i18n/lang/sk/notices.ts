import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sk: Translation<typeof en> = {
  "created": "{who} vytvoril(a) „{name}“",
  "createdYou": "Vytvorili ste „{name}“",
  "added": "{who} pridal(a) {names}",
  "addedYou": "Pridali ste {names}",
  "addedYouTo": "{who} vás pridal(a)",
  "joinedByLink": "{who} sa pripojil(a) cez pozvánkový odkaz",
  "joinedByLinkYou": "Pripojili ste sa cez pozvánkový odkaz",
  "left": "{who} opustil(a) skupinu",
  "leftYou": "Opustili ste skupinu",
  "removed": "{who} odstránil(a) {them}",
  "removedYou": "Odstránili ste {them}",
  "removedYouBy": "{who} vás odstránil(a)",
  "madeYouAdmin": "{who} vás urobil(a) správcom",
  "dismissedYouAdmin": "{who} vás odvolal(a) zo správcov",
  "noLongerAdmin": "Už nie ste správcom",
  "nowAdmin": "Teraz ste správcom",
  "renamed": "{who} zmenil(a) názov skupiny na „{name}“",
  "renamedYou": "Zmenili ste názov skupiny na „{name}“",
  "createdSecret": "{who} vytvoril(a) skupinu",
  "createdSecretYou": "Vytvorili ste skupinu",
  "renamedSecret": "{who} zmenil(a) názov skupiny",
  "renamedSecretYou": "Zmenili ste názov skupiny",
  "descriptionChanged": "{who} zmenil(a) popis skupiny",
  "descriptionChangedYou": "Zmenili ste popis skupiny",
  "descriptionDeleted": "{who} vymazal(a) popis skupiny",
  "descriptionDeletedYou": "Vymazali ste popis skupiny",
  "photoChanged": "{who} zmenil(a) fotografiu skupiny",
  "photoChangedYou": "Zmenili ste fotografiu skupiny",
  "photoRemoved": "{who} odstránil(a) fotografiu skupiny",
  "photoRemovedYou": "Odstránili ste fotografiu skupiny",
  "channelPhotoChanged": "{who} zmenil(a) fotografiu kanála",
  "channelPhotoChangedYou": "Zmenili ste fotografiu kanála",
  "channelPhotoRemoved": "{who} odstránil(a) fotografiu kanála",
  "channelPhotoRemovedYou": "Odstránili ste fotografiu kanála",
  "rule.sendAdmins": "{who} zmenil(a) nastavenia tejto skupiny tak, že správy v nej môžu posielať iba správcovia",
  "rule.sendAdminsYou": "Zmenili ste nastavenia tejto skupiny tak, že správy v nej môžu posielať iba správcovia",
  "rule.sendAll": "{who} zmenil(a) nastavenia tejto skupiny tak, že správy v nej môžu posielať všetci členovia",
  "rule.sendAllYou": "Zmenili ste nastavenia tejto skupiny tak, že správy v nej môžu posielať všetci členovia",
  "rule.editInfoAdmins": "{who} zmenil(a) nastavenia tejto skupiny tak, že informácie o nej môžu upravovať iba správcovia",
  "rule.editInfoAdminsYou": "Zmenili ste nastavenia tejto skupiny tak, že informácie o nej môžu upravovať iba správcovia",
  "rule.editInfoAll": "{who} zmenil(a) nastavenia tejto skupiny tak, že informácie o nej môžu upravovať všetci členovia",
  "rule.editInfoAllYou": "Zmenili ste nastavenia tejto skupiny tak, že informácie o nej môžu upravovať všetci členovia",
  "rule.addMembersAdmins": "{who} zmenil(a) nastavenia tejto skupiny tak, že ďalších ľudí do nej môžu pridávať iba správcovia",
  "rule.addMembersAdminsYou": "Zmenili ste nastavenia tejto skupiny tak, že ďalších ľudí do nej môžu pridávať iba správcovia",
  "rule.addMembersAll": "{who} zmenil(a) nastavenia tejto skupiny tak, že ďalších ľudí do nej môžu pridávať všetci členovia",
  "rule.addMembersAllYou": "Zmenili ste nastavenia tejto skupiny tak, že ďalších ľudí do nej môžu pridávať všetci členovia",
  "rule.tagsAdmins": "{who} zmenil(a) nastavenia tejto skupiny tak, že štítky členov môžu nastavovať iba správcovia",
  "rule.tagsAdminsYou": "Zmenili ste nastavenia tejto skupiny tak, že štítky členov môžu nastavovať iba správcovia",
  "rule.tagsAll": "{who} zmenil(a) nastavenia tejto skupiny tak, že si štítok môže nastaviť každý člen sám",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Zmenili ste nastavenia tejto skupiny tak, že si štítok môže nastaviť každý člen sám",
  "historyShared": "{who} zdieľal(a) nedávne správy s {names}",
  "historySharedYou": "Zdieľali ste nedávne správy s {names}",
  "historySharedWithYou": "{who} s vami zdieľal(a) nedávne správy",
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

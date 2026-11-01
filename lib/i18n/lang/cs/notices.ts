import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const cs: Translation<typeof en> = {
  "created": "{who} vytvořil(a) skupinu „{name}“",
  "createdYou": "Vytvořil(a) jste skupinu „{name}“",
  "added": "{who} přidal(a) do skupiny: {names}",
  "addedYou": "Přidal(a) jste do skupiny: {names}",
  "addedYouTo": "{who} vás přidal(a)",
  "joinedByLink": "{who} se připojil(a) pomocí odkazu s pozvánkou",
  "joinedByLinkYou": "Připojil(a) jste se pomocí odkazu s pozvánkou",
  "left": "{who} opustil(a) skupinu",
  "leftYou": "Opustil(a) jste skupinu",
  "removed": "{who} odebral(a) ze skupiny: {them}",
  "removedYou": "Odebral(a) jste ze skupiny: {them}",
  "removedYouBy": "{who} vás odebral(a) ze skupiny",
  "madeYouAdmin": "{who} vás jmenoval(a) správcem",
  "dismissedYouAdmin": "{who} vás odvolal(a) ze správců",
  "noLongerAdmin": "Už nejste správcem",
  "nowAdmin": "Nyní jste správcem",
  "renamed": "{who} změnil(a) název skupiny na „{name}“",
  "renamedYou": "Změnil(a) jste název skupiny na „{name}“",
  "createdSecret": "{who} vytvořil(a) skupinu",
  "createdSecretYou": "Vytvořil(a) jste skupinu",
  "renamedSecret": "{who} změnil(a) název skupiny",
  "renamedSecretYou": "Změnil(a) jste název skupiny",
  "descriptionChanged": "{who} změnil(a) popis skupiny",
  "descriptionChangedYou": "Změnil(a) jste popis skupiny",
  "descriptionDeleted": "{who} smazal(a) popis skupiny",
  "descriptionDeletedYou": "Smazal(a) jste popis skupiny",
  "photoChanged": "{who} změnil(a) fotografii skupiny",
  "photoChangedYou": "Změnil(a) jste fotografii skupiny",
  "photoRemoved": "{who} odebral(a) fotografii skupiny",
  "photoRemovedYou": "Odebral(a) jste fotografii skupiny",
  "channelPhotoChanged": "{who} změnil(a) fotografii kanálu",
  "channelPhotoChangedYou": "Změnil(a) jste fotografii kanálu",
  "channelPhotoRemoved": "{who} odebral(a) fotografii kanálu",
  "channelPhotoRemovedYou": "Odebral(a) jste fotografii kanálu",
  "rule.sendAdmins": "{who} změnil(a) nastavení skupiny tak, že zprávy do této skupiny mohou posílat jen správci",
  "rule.sendAdminsYou": "Změnil(a) jste nastavení skupiny tak, že zprávy do této skupiny mohou posílat jen správci",
  "rule.sendAll": "{who} změnil(a) nastavení skupiny tak, že zprávy do této skupiny mohou posílat všichni členové",
  "rule.sendAllYou": "Změnil(a) jste nastavení skupiny tak, že zprávy do této skupiny mohou posílat všichni členové",
  "rule.editInfoAdmins": "{who} změnil(a) nastavení skupiny tak, že informace o skupině mohou upravovat jen správci",
  "rule.editInfoAdminsYou": "Změnil(a) jste nastavení skupiny tak, že informace o skupině mohou upravovat jen správci",
  "rule.editInfoAll": "{who} změnil(a) nastavení skupiny tak, že informace o skupině mohou upravovat všichni členové",
  "rule.editInfoAllYou": "Změnil(a) jste nastavení skupiny tak, že informace o skupině mohou upravovat všichni členové",
  "rule.addMembersAdmins": "{who} změnil(a) nastavení skupiny tak, že ostatní do skupiny mohou přidávat jen správci",
  "rule.addMembersAdminsYou": "Změnil(a) jste nastavení skupiny tak, že ostatní do skupiny mohou přidávat jen správci",
  "rule.addMembersAll": "{who} změnil(a) nastavení skupiny tak, že ostatní do skupiny mohou přidávat všichni členové",
  "rule.addMembersAllYou": "Změnil(a) jste nastavení skupiny tak, že ostatní do skupiny mohou přidávat všichni členové",
  "rule.tagsAdmins": "{who} změnil(a) nastavení skupiny tak, že štítky členů mohou nastavovat jen správci",
  "rule.tagsAdminsYou": "Změnil(a) jste nastavení skupiny tak, že štítky členů mohou nastavovat jen správci",
  "rule.tagsAll": "{who} změnil(a) nastavení skupiny tak, že si štítek může nastavit každý člen sám",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Změnil(a) jste nastavení skupiny tak, že si štítek může nastavit každý člen sám",
  "historyShared": "{who} sdílel(a) nedávné zprávy s {names}",
  "historySharedYou": "Sdílel(a) jste nedávné zprávy s {names}",
  "historySharedWithYou": "{who} s vámi sdílel(a) nedávné zprávy",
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

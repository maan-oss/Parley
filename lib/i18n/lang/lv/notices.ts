import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const lv: Translation<typeof en> = {
  "created": "{who} izveidoja „{name}“",
  "createdYou": "Jūs izveidojāt „{name}“",
  "added": "{who} pievienoja: {names}",
  "addedYou": "Jūs pievienojāt: {names}",
  "addedYouTo": "{who} pievienoja jūs",
  "joinedByLink": "{who} pievienojās, izmantojot uzaicinājuma saiti",
  "joinedByLinkYou": "Jūs pievienojāties, izmantojot uzaicinājuma saiti",
  "left": "{who} izgāja",
  "leftYou": "Jūs izgājāt",
  "removed": "{who} izslēdza: {them}",
  "removedYou": "Jūs izslēdzāt: {them}",
  "removedYouBy": "{who} izslēdza jūs",
  "madeYouAdmin": "{who} padarīja jūs par administratoru",
  "dismissedYouAdmin": "{who} atcēla jūsu administratora tiesības",
  "noLongerAdmin": "Jūsu administratora tiesības vairs nav spēkā",
  "nowAdmin": "Tagad jums ir administratora tiesības",
  "renamed": "{who} mainīja grupas nosaukumu uz „{name}“",
  "renamedYou": "Jūs mainījāt grupas nosaukumu uz „{name}“",
  "createdSecret": "{who} izveidoja grupu",
  "createdSecretYou": "Jūs izveidojāt grupu",
  "renamedSecret": "{who} mainīja grupas nosaukumu",
  "renamedSecretYou": "Jūs mainījāt grupas nosaukumu",
  "descriptionChanged": "{who} mainīja grupas aprakstu",
  "descriptionChangedYou": "Jūs mainījāt grupas aprakstu",
  "descriptionDeleted": "{who} dzēsa grupas aprakstu",
  "descriptionDeletedYou": "Jūs dzēsāt grupas aprakstu",
  "photoChanged": "{who} mainīja grupas fotoattēlu",
  "photoChangedYou": "Jūs mainījāt grupas fotoattēlu",
  "photoRemoved": "{who} noņēma grupas fotoattēlu",
  "photoRemovedYou": "Jūs noņēmāt grupas fotoattēlu",
  "channelPhotoChanged": "{who} mainīja kanāla fotoattēlu",
  "channelPhotoChangedYou": "Jūs mainījāt kanāla fotoattēlu",
  "channelPhotoRemoved": "{who} noņēma kanāla fotoattēlu",
  "channelPhotoRemovedYou": "Jūs noņēmāt kanāla fotoattēlu",
  "rule.sendAdmins": "{who} mainīja šīs grupas iestatījumus, lai ziņas šajā grupā varētu sūtīt tikai administratori",
  "rule.sendAdminsYou": "Jūs mainījāt šīs grupas iestatījumus, lai ziņas šajā grupā varētu sūtīt tikai administratori",
  "rule.sendAll": "{who} mainīja šīs grupas iestatījumus, lai ziņas šajā grupā varētu sūtīt visi dalībnieki",
  "rule.sendAllYou": "Jūs mainījāt šīs grupas iestatījumus, lai ziņas šajā grupā varētu sūtīt visi dalībnieki",
  "rule.editInfoAdmins": "{who} mainīja šīs grupas iestatījumus, lai grupas informāciju varētu rediģēt tikai administratori",
  "rule.editInfoAdminsYou": "Jūs mainījāt šīs grupas iestatījumus, lai grupas informāciju varētu rediģēt tikai administratori",
  "rule.editInfoAll": "{who} mainīja šīs grupas iestatījumus, lai grupas informāciju varētu rediģēt visi dalībnieki",
  "rule.editInfoAllYou": "Jūs mainījāt šīs grupas iestatījumus, lai grupas informāciju varētu rediģēt visi dalībnieki",
  "rule.addMembersAdmins": "{who} mainīja šīs grupas iestatījumus, lai citus dalībniekus šajā grupā varētu pievienot tikai administratori",
  "rule.addMembersAdminsYou": "Jūs mainījāt šīs grupas iestatījumus, lai citus dalībniekus šajā grupā varētu pievienot tikai administratori",
  "rule.addMembersAll": "{who} mainīja šīs grupas iestatījumus, lai citus dalībniekus šajā grupā varētu pievienot visi dalībnieki",
  "rule.addMembersAllYou": "Jūs mainījāt šīs grupas iestatījumus, lai citus dalībniekus šajā grupā varētu pievienot visi dalībnieki",
  "rule.tagsAdmins": "{who} mainīja šīs grupas iestatījumus, lai dalībnieku birkas varētu iestatīt tikai administratori",
  "rule.tagsAdminsYou": "Jūs mainījāt šīs grupas iestatījumus, lai dalībnieku birkas varētu iestatīt tikai administratori",
  "rule.tagsAll": "{who} mainīja šīs grupas iestatījumus, lai ikviens dalībnieks varētu iestatīt savu dalībnieka birku",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Jūs mainījāt šīs grupas iestatījumus, lai ikviens dalībnieks varētu iestatīt savu dalībnieka birku",
  "historyShared": "{who} kopīgoja nesenās ziņas ar: {names}",
  "historySharedYou": "Jūs kopīgojāt nesenās ziņas ar: {names}",
  "historySharedWithYou": "{who} kopīgoja nesenās ziņas ar jums",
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

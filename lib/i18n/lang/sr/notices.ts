import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const sr: Translation<typeof en> = {
  "created": "{who} je napravio/napravila „{name}“",
  "createdYou": "Vi ste napravili „{name}“",
  "added": "{who} je dodao/dodala članove: {names}",
  "addedYou": "Vi ste dodali članove: {names}",
  "addedYouTo": "{who} vas je dodao/dodala",
  "joinedByLink": "{who} se pridružio/pridružila preko linka za pozivnicu",
  "joinedByLinkYou": "Pridružili ste se preko linka za pozivnicu",
  "left": "{who} je napustio/napustila grupu",
  "leftYou": "Vi ste napustili grupu",
  "removed": "{who} je uklonio/uklonila člana „{them}“",
  "removedYou": "Vi ste uklonili člana „{them}“",
  "removedYouBy": "{who} vas je uklonio/uklonila",
  "madeYouAdmin": "{who} vas je postavio/postavila za administratora",
  "dismissedYouAdmin": "{who} vas je uklonio/uklonila sa mesta administratora",
  "noLongerAdmin": "Više niste administrator",
  "nowAdmin": "Sada ste administrator",
  "renamed": "{who} je promenio/promenila naziv grupe u „{name}“",
  "renamedYou": "Vi ste promenili naziv grupe u „{name}“",
  "createdSecret": "{who} je napravio/napravila grupu",
  "createdSecretYou": "Vi ste napravili grupu",
  "renamedSecret": "{who} je promenio/promenila naziv grupe",
  "renamedSecretYou": "Vi ste promenili naziv grupe",
  "descriptionChanged": "{who} je promenio/promenila opis grupe",
  "descriptionChangedYou": "Vi ste promenili opis grupe",
  "descriptionDeleted": "{who} je obrisao/obrisala opis grupe",
  "descriptionDeletedYou": "Vi ste obrisali opis grupe",
  "photoChanged": "{who} je promenio/promenila fotografiju grupe",
  "photoChangedYou": "Vi ste promenili fotografiju grupe",
  "photoRemoved": "{who} je uklonio/uklonila fotografiju grupe",
  "photoRemovedYou": "Vi ste uklonili fotografiju grupe",
  "channelPhotoChanged": "{who} je promenio/promenila fotografiju kanala",
  "channelPhotoChangedYou": "Vi ste promenili fotografiju kanala",
  "channelPhotoRemoved": "{who} je uklonio/uklonila fotografiju kanala",
  "channelPhotoRemovedYou": "Vi ste uklonili fotografiju kanala",
  "rule.sendAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da šalju poruke u grupu",
  "rule.sendAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da šalju poruke u grupu",
  "rule.sendAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da šalju poruke u grupu",
  "rule.sendAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da šalju poruke u grupu",
  "rule.editInfoAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da menjaju podatke o grupi",
  "rule.editInfoAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da menjaju podatke o grupi",
  "rule.editInfoAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da menjaju podatke o grupi",
  "rule.editInfoAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da menjaju podatke o grupi",
  "rule.addMembersAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da dodaju druge u grupu",
  "rule.addMembersAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da dodaju druge u grupu",
  "rule.addMembersAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da dodaju druge u grupu",
  "rule.addMembersAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da dodaju druge u grupu",
  "rule.tagsAdmins": "{who} je promenio/promenila podešavanja ove grupe tako da samo administratori mogu da postavljaju oznake članova",
  "rule.tagsAdminsYou": "Vi ste promenili podešavanja ove grupe tako da samo administratori mogu da postavljaju oznake članova",
  "rule.tagsAll": "{who} je promenio/promenila podešavanja ove grupe tako da svi članovi mogu da postave sopstvenu oznaku člana",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Vi ste promenili podešavanja ove grupe tako da svi članovi mogu da postave sopstvenu oznaku člana",
  "historyShared": "{who} je podelio/podelila nedavne poruke sa {names}",
  "historySharedYou": "Vi ste podelili nedavne poruke sa {names}",
  "historySharedWithYou": "{who} je podelio/podelila nedavne poruke sa vama",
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

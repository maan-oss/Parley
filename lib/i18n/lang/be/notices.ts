import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

// The lines Parley writes into a chat when something happens in it: a group is made, renamed or given a new
// photo, someone is added, leaves or becomes an admin, a rule changes. The server saves each one as a key and
// its values (meta.notice, lib/notices.ts), and every screen draws it in the reader's language. "…You" is the
// line the person who did it reads. {who} and {them} are people's first names; {names} is a list of them,
// joined the language's own way. "rule.*" are the group permission changes (lib/groups.ts).

export const be: Translation<typeof en> = {
  "created": "{who} стварыў(ла) групу «{name}»",
  "createdYou": "Вы стварылі групу «{name}»",
  "added": "{who} дадаў(-ла): {names}",
  "addedYou": "Вы дадалі: {names}",
  "addedYouTo": "{who} дадаў(-ла) вас",
  "joinedByLink": "{who} далучыўся(-лася) па запрашальнай спасылцы",
  "joinedByLinkYou": "Вы далучыліся па запрашальнай спасылцы",
  "left": "{who} выйшаў(-шла)",
  "leftYou": "Вы выйшлі",
  "removed": "{who} выдаліў(-ла) з групы: {them}",
  "removedYou": "Вы выдалілі з групы: {them}",
  "removedYouBy": "{who} выдаліў(-ла) вас",
  "madeYouAdmin": "{who} прызначыў(-ла) вас адміністратарам",
  "dismissedYouAdmin": "{who} пазбавіў(-ла) вас правоў адміністратара",
  "noLongerAdmin": "Вы больш не маеце правоў адміністратара",
  "nowAdmin": "Вам цяпер дадзены правы адміністратара",
  "renamed": "{who} змяніў(-ла) назву групы на «{name}»",
  "renamedYou": "Вы змянілі назву групы на «{name}»",
  "createdSecret": "{who} стварыў(ла) групу",
  "createdSecretYou": "Вы стварылі групу",
  "renamedSecret": "{who} змяніў(-ла) назву групы",
  "renamedSecretYou": "Вы змянілі назву групы",
  "descriptionChanged": "{who} змяніў(-ла) апісанне групы",
  "descriptionChangedYou": "Вы змянілі апісанне групы",
  "descriptionDeleted": "{who} выдаліў(-ла) апісанне групы",
  "descriptionDeletedYou": "Вы выдалілі апісанне групы",
  "photoChanged": "{who} змяніў(-ла) фота групы",
  "photoChangedYou": "Вы змянілі фота групы",
  "photoRemoved": "{who} выдаліў(-ла) фота групы",
  "photoRemovedYou": "Вы выдалілі фота групы",
  "channelPhotoChanged": "{who} змяніў(-ла) фота канала",
  "channelPhotoChangedYou": "Вы змянілі фота канала",
  "channelPhotoRemoved": "{who} выдаліў(-ла) фота канала",
  "channelPhotoRemovedYou": "Вы выдалілі фота канала",
  "rule.sendAdmins": "{who} змяніў(-ла) налады гэтай групы: пісаць паведамленні ў групу могуць толькі адміністратары",
  "rule.sendAdminsYou": "Вы змянілі налады гэтай групы: пісаць паведамленні ў групу могуць толькі адміністратары",
  "rule.sendAll": "{who} змяніў(-ла) налады гэтай групы: пісаць паведамленні ў групу могуць усе ўдзельнікі",
  "rule.sendAllYou": "Вы змянілі налады гэтай групы: пісаць паведамленні ў групу могуць усе ўдзельнікі",
  "rule.editInfoAdmins": "{who} змяніў(-ла) налады гэтай групы: змяняць інфармацыю пра групу могуць толькі адміністратары",
  "rule.editInfoAdminsYou": "Вы змянілі налады гэтай групы: змяняць інфармацыю пра групу могуць толькі адміністратары",
  "rule.editInfoAll": "{who} змяніў(-ла) налады гэтай групы: змяняць інфармацыю пра групу могуць усе ўдзельнікі",
  "rule.editInfoAllYou": "Вы змянілі налады гэтай групы: змяняць інфармацыю пра групу могуць усе ўдзельнікі",
  "rule.addMembersAdmins": "{who} змяніў(-ла) налады гэтай групы: дадаваць іншых у групу могуць толькі адміністратары",
  "rule.addMembersAdminsYou": "Вы змянілі налады гэтай групы: дадаваць іншых у групу могуць толькі адміністратары",
  "rule.addMembersAll": "{who} змяніў(-ла) налады гэтай групы: дадаваць іншых у групу могуць усе ўдзельнікі",
  "rule.addMembersAllYou": "Вы змянілі налады гэтай групы: дадаваць іншых у групу могуць усе ўдзельнікі",
  "rule.tagsAdmins": "{who} змяніў(-ла) налады гэтай групы: задаваць меткі ўдзельнікаў могуць толькі адміністратары",
  "rule.tagsAdminsYou": "Вы змянілі налады гэтай групы: задаваць меткі ўдзельнікаў могуць толькі адміністратары",
  "rule.tagsAll": "{who} змяніў(-ла) налады гэтай групы: кожны ўдзельнік можа задаць сабе ўласную метку",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.tagsAllYou": "Вы змянілі налады гэтай групы: кожны ўдзельнік можа задаць сабе ўласную метку",
  "historyShared": "{who} падзяліўся(-лася) апошнімі паведамленнямі: {names}",
  "historySharedYou": "Вы падзяліліся апошнімі паведамленнямі: {names}",
  "historySharedWithYou": "{who} падзяліўся(-лася) з вамі апошнімі паведамленнямі",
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

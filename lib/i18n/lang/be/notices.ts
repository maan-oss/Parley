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
};

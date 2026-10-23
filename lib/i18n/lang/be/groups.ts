import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

// Group admin and broadcast lists: permissions, admins, adding people, invite links, communities (group-admin.tsx, broadcast.tsx, invite.tsx, join.tsx, communities.tsx).
// Invite links ("invite.*", invite.tsx), the join page ("join.*", join.tsx), communities ("community.*",
// communities.tsx), group admin tools ("admin.*", the permissions summary "summary.*" and the people a group
// couldn't take, "refused.*", group-admin.tsx) and broadcast lists ("broadcast.*", broadcast.tsx).

export const be: Translation<typeof en> = {
  "invite.title": "Запрасіць па спасылцы",
  "invite.subtitle": "Любы, у каго ёсць спасылка, можа далучыцца",
  "invite.body": "Любы, у каго ёсць гэтая спасылка, можа далучыцца да «{name}» без чакання, пакуль яго дададуць. Скіньце спасылку, каб старая перастала працаваць.",
  "invite.copy": "Скапіяваць спасылку",
  "invite.copied": "Спасылка скапіявана",
  "invite.shareText": "Далучайцеся да «{name}» у Parley",
  "invite.reset": "Скінуць спасылку",
  "invite.resetDone": "Створана новая спасылка. Старая больш не працуе.",
  "invite.message": "Перайдзіце па гэтай спасылцы, каб далучыцца да маёй групы Parley «{name}»: {url}",
  "invite.linkMessage": "Перайдзіце па гэтай спасылцы, каб далучыцца да маёй групы Parley: {url}",
  "join.invalidTitle": "Гэта запрашальная спасылка больш не дзейнічае",
  "join.invalidText": "Папрасіце ў кагосьці з групы новую.",
  "join.members_one": "{count} удзельнік",
  "join.members_few": "{count} удзельнікі",
  "join.members_many": "{count} удзельнікаў",
  "join.members_other": "{count} удзельнікаў",
  "join.already": "Вы ўжо ў гэтай групе.",
  "join.note": "Вы далучыцеся са сваім імем, каб група бачыла, што вы тут.",
  "join.open": "Адкрыць групу",
  "join.joining": "Далучаемся…",
  "join.join": "Далучыцца да групы",
  "join.request": "Запытаць далучэнне",
  "join.requestNote": "Гэтая група зацвярджае новых удзельнікаў. Адміністратар вырашыць, ці дапусціць вас.",
  "join.requested": "Запыт адпраўлены. Адміністратар яго разгледзіць.",
  "join.requestedNote": "Вас дапусцяць, калі адміністратар вас зацвердзіць. Гэтую старонку можна закрыць.",
  "community.title": "Супольнасці",
  "community.new": "Новая супольнасць",
  "community.name": "Назва супольнасці",
  "community.about": "Пра што яна? (неабавязкова)",
  "community.description": "Апісанне",
  "community.note": "Вы становіцеся яе адміністратарам. Пісаць у канал аб’яў могуць толькі адміністратары.",
  "community.create": "Стварыць супольнасць",
  "community.ready": "«{name}» гатова",
  "community.yours": "Вашы супольнасці",
  "community.noDescription": "Без апісання",
  "community.discover": "Знайсці",
  "community.members_one": "{count} удзельнік",
  "community.members_few": "{count} удзельнікі",
  "community.members_many": "{count} удзельнікаў",
  "community.members_other": "{count} удзельнікаў",
  "community.joinButton": "Далучыцца",
  "community.joined": "Вы далучыліся да «{name}»",
  "community.empty": "Супольнасцей пакуль няма. Стварыце сваю для групы груп з каналам аб’яў.",
  "community.notFound": "Супольнасць не знойдзена.",
  "community.heading": "Супольнасць",
  "community.groups_one": "{count} група",
  "community.groups_few": "{count} групы",
  "community.groups_many": "{count} груп",
  "community.groups_other": "{count} груп",
  "community.groupsTitle": "Групы",
  "community.announcements": "Аб’явы · пісаць могуць толькі адміністратары",
  "community.tapToJoin_one": "{count} удзельнік · націсніце, каб далучыцца",
  "community.tapToJoin_few": "{count} удзельнікі · націсніце, каб далучыцца",
  "community.tapToJoin_many": "{count} удзельнікаў · націсніце, каб далучыцца",
  "community.tapToJoin_other": "{count} удзельнікаў · націсніце, каб далучыцца",
  "community.noGroups": "Груп пакуль няма.",
  "community.newGroup": "Новая група ў гэтай супольнасці",
  "community.leaveConfirm": "Выйсці з «{name}»? Вы выйдзеце і з яе груп.",
  "community.keep": "Застацца",
  "community.leave": "Выйсці",
  "community.leaveTitle": "Выйсці з супольнасці",
  "community.join": "Далучыцца да супольнасці",
  "admin.nameRequired": "Група павінна мець назву.",
  "admin.editInfo": "Змяніць інфармацыю пра групу",
  "admin.editInfoText": "Змяніць назву, апісанне і фота групы.",
  "admin.send": "Пісаць паведамленні",
  "admin.sendText": "Пісаць у групу. Чытаць яе могуць усе.",
  "admin.addMembers": "Дадаваць удзельнікаў",
  "admin.addMembersText": "Дадаваць людзей і дзяліцца спасылкай на групу.",
  "admin.everyone": "Усе",
  "admin.onlyAdmins": "Толькі адміністратары",
  "admin.note": "Адміністратары заўсёды могуць рабіць усё гэта. Змены бачаць усе ўдзельнікі групы.",
  "summary.none": "Усе могуць змяняць інфармацыю, пісаць і дадаваць людзей",
  "summary.e": "Змяняць інфармацыю могуць толькі адміністратары",
  "summary.s": "Пісаць могуць толькі адміністратары",
  "summary.a": "Дадаваць людзей могуць толькі адміністратары",
  "summary.es": "Змяняць інфармацыю і пісаць могуць толькі адміністратары",
  "summary.ea": "Змяняць інфармацыю і дадаваць людзей могуць толькі адміністратары",
  "summary.sa": "Пісаць і дадаваць людзей могуць толькі адміністратары",
  "summary.esa": "Змяняць інфармацыю, пісаць і дадаваць людзей могуць толькі адміністратары",
  "refused.titleOne": "Не ўдалося дадаць: {name}",
  "refused.titleMany_one": "Не ўдалося дадаць {count} чалавека",
  "refused.titleMany_other": "Не ўдалося дадаць {count} чалавекаў",
  "refused.list": "Людзі, якіх не ўдалося дадаць",
  "refused.text_one": "{names}: дадаць нельга з-за налад прыватнасці.",
  "refused.text_other": "{names}: дадаць нельга з-за налад прыватнасці.",
  "refused.invite": "Замест гэтага можна адправіць ім прыватную спасылку, каб яны далучыліся.",
  "refused.notNow": "Не зараз",
  "refused.sending": "Адпраўляем…",
  "refused.send": "Адправіць запрашальную спасылку",
  "refused.sent": "Запрашальная спасылка адпраўлена",
  "refused.sentTo_one": "Запрашальная спасылка адпраўлена {count} чалавеку",
  "refused.sentTo_other": "Запрашальная спасылка адпраўлена {count} людзям",
  "refused.ok": "Добра",
  "broadcast.recipients_one": "{count} атрымальнік",
  "broadcast.recipients_few": "{count} атрымальнікі",
  "broadcast.recipients_many": "{count} атрымальнікаў",
  "broadcast.recipients_other": "{count} атрымальнікаў",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} і яшчэ {count}",
  "broadcast.chosen": "Абраныя",
  "broadcast.remove": "Выдаліць са спісу: {name}",
  "broadcast.search": "Пошук у кантактах",
  "broadcast.loading": "Загружаем вашы кантакты…",
  "broadcast.noMatch": "Ніводны кантакт не адпавядае «{query}».",
  "broadcast.pickedOf": "Абрана {count} з {max}",
  "broadcast.noContacts": "Кантактаў пакуль няма",
  "broadcast.noContactsText": "Вашы кантакты — людзі, з якімі вы пішаце, у адной групе або з якімі размаўляеце па званку. Калі іх стане некалькі, можна будзе рабіць рассылку.",
  "broadcast.intro": "Кожны атрымае ваша паведамленне ў сваім чаце з вамі. Ніхто не бачыць, хто яшчэ ёсць у спісе, а адказы прыходзяць толькі вам.",
  "broadcast.listName": "Назва спісу",
  "broadcast.recipientsHeading": "Атрымальнікі · {count}",
  "broadcast.create": "Стварыць спіс рассылкі",
  "broadcast.editRecipients": "Змяніць атрымальнікаў",
  "broadcast.countOf": "{count} з {max}",
  "broadcast.updated": "Атрымальнікі абноўлены",
  "broadcast.deleteTitle": "Выдаліць «{name}»?",
  "broadcast.deleteBody": "Спіс і яго размова будуць выдалены. Адпраўленыя паведамленні застануцца ў чаце кожнага з вамі.",
  "broadcast.deleteList": "Выдаліць спіс",
  "broadcast.deleted": "Спіс рассылкі выдалены",
  "broadcast.gone": "Гэтага спісу рассылкі тут больш няма",
  "broadcast.goneText": "Гэты спіс рассылкі больш не існуе.",
  "broadcast.kinds": "Спісы рассылкі могуць адпраўляць тэкст, фота і галасавыя паведамленні.",
  "broadcast.noViewOnce": "Фота для аднаго прагляду нельга адправіць у спіс рассылкі.",
  "broadcast.info": "Інфармацыя пра спіс рассылкі",
  "broadcast.rename": "Перайменаваць спіс",
  "broadcast.delete": "Выдаліць спіс рассылкі",
  "broadcast.label": "Спіс рассылкі {name}",
  "broadcast.sendingTo": "Вы пішаце: {recipients}. Кожны атрымае ваша паведамленне ў сваім чаце з вамі, і ніхто не бачыць, хто яшчэ ёсць у спісе.",
  "broadcast.emptyTitle": "Пакуль нічога не адпраўлена",
  "broadcast.emptyText": "Напішыце ніжэй, каб адправіць паведамленне, фота або галасавое паведамленне ўсім з гэтага спісу адразу.",
  "broadcast.readBy": "Прачыталі",
  "broadcast.deliveredTo": "Дастаўлена",
  "broadcast.notDelivered": "Пакуль не дастаўлена",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Адпраўляем: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Назад да спісу",
  "broadcast.subtitle": "Спіс рассылкі · {recipients}",
  "broadcast.created": "Створаны {when}",
  "broadcast.infoNote": "Паведамленні ў гэты спіс ідуць кожнаму ў яго чат з вамі. Ніхто не бачыць, хто яшчэ ў спісе, а адказы прыходзяць толькі вам.",
  "broadcast.lists": "Спісы рассылкі",
  "broadcast.newList": "Новы спіс",
  "invite.qr": "QR-код для далучэння да «{name}»",
  "invite.scan": "Адсканіруйце камерай тэлефона, каб далучыцца да «{name}».",
  "invite.sendTitle": "Адправіць запрашэнне…",
  "invite.sent": "Запрашэнне адпраўлена: {chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};

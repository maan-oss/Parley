import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const bg: Translation<typeof en> = {
  "invite.title": "Покана с линк",
  "invite.subtitle": "Всеки с линка може да се присъедини",
  "invite.body": "Всеки с този линк може да се присъедини към {name}, без да чака да бъде добавен. Нулирайте линка, за да спре да работи старият.",
  "invite.copy": "Копирай линка",
  "invite.copied": "Линкът е копиран",
  "invite.shareText": "Присъединете се към {name} в Parley",
  "invite.reset": "Нулирай линка",
  "invite.resetDone": "Създаден е нов линк. Старият вече не работи.",
  "invite.message": "Отворете този линк, за да се присъедините към моята група „{name}“ в Parley: {url}",
  "invite.linkMessage": "Отворете този линк, за да се присъедините към моята група в Parley: {url}",
  "join.invalidTitle": "Този линк за покана вече не е валиден",
  "join.invalidText": "Помолете някого от групата за нов.",
  "join.members_one": "{count} член",
  "join.members_other": "{count} члена",
  "join.already": "Вече сте в тази група.",
  "join.note": "Ще се присъедините с името си, за да види групата, че сте тук.",
  "join.open": "Отвори групата",
  "join.joining": "Присъединяване…",
  "join.join": "Присъедини се към групата",
  "join.request": "Заявка за присъединяване",
  "join.requestNote": "Тази група одобрява нови членове. Администратор ще реши дали да ви приеме.",
  "join.requested": "Заявката е изпратена. Администратор ще я прегледа.",
  "join.requestedNote": "Ще ви приемем, след като администратор ви одобри. Можете да затворите тази страница.",
  "community.title": "Общности",
  "community.new": "Нова общност",
  "community.name": "Име на общността",
  "community.about": "За какво е? (незадължително)",
  "community.description": "Описание",
  "community.note": "Ставате неин администратор. Само администраторите могат да публикуват в канала ѝ за обяви.",
  "community.create": "Създай общност",
  "community.ready": "{name} е готова",
  "community.yours": "Вашите общности",
  "community.noDescription": "Без описание",
  "community.discover": "Открий",
  "community.members_one": "{count} член",
  "community.members_other": "{count} члена",
  "community.joinButton": "Присъедини се",
  "community.joined": "Присъединихте се към {name}",
  "community.empty": "Още няма общности. Създайте една за група от групи, с канал за обяви.",
  "community.notFound": "Общността не е намерена.",
  "community.heading": "Общност",
  "community.groups_one": "{count} група",
  "community.groups_other": "{count} групи",
  "community.groupsTitle": "Групи",
  "community.announcements": "Обяви · публикуват само администраторите",
  "community.tapToJoin_one": "{count} член · докоснете, за да се присъедините",
  "community.tapToJoin_other": "{count} члена · докоснете, за да се присъедините",
  "community.noGroups": "Още няма групи.",
  "community.newGroup": "Нова група в тази общност",
  "community.leaveConfirm": "Да напуснете ли {name}? Ще напуснете и групите ѝ.",
  "community.keep": "Остани",
  "community.leave": "Напусни",
  "community.leaveTitle": "Напусни общността",
  "community.join": "Присъедини се към общността",
  "admin.nameRequired": "Групата трябва да има име.",
  "admin.editInfo": "Редактиране на информацията за групата",
  "admin.editInfoText": "Променете името, описанието и снимката на групата.",
  "admin.send": "Изпращане на съобщения",
  "admin.sendText": "Пишете в групата. Всички пак могат да я четат.",
  "admin.addMembers": "Добавяне на членове",
  "admin.addMembersText": "Добавяйте хора и споделяйте линка за покана към групата.",
  "admin.everyone": "Всеки",
  "admin.onlyAdmins": "Само администраторите",
  "admin.note": "Администраторите винаги могат да правят всичко това. Промените се виждат в групата за всички.",
  "summary.none": "Всеки може да редактира информацията, да изпраща съобщения и да добавя хора",
  "summary.e": "Само администраторите могат да редактират информацията",
  "summary.s": "Само администраторите могат да изпращат съобщения",
  "summary.a": "Само администраторите могат да добавят хора",
  "summary.es": "Само администраторите могат да редактират информацията и да изпращат съобщения",
  "summary.ea": "Само администраторите могат да редактират информацията и да добавят хора",
  "summary.sa": "Само администраторите могат да изпращат съобщения и да добавят хора",
  "summary.esa": "Само администраторите могат да редактират информацията, да изпращат съобщения и да добавят хора",
  "refused.titleOne": "Не може да се добави {name}",
  "refused.titleMany_one": "Не може да се добави {count} човек",
  "refused.titleMany_other": "Не могат да се добавят {count} души",
  "refused.list": "Хора, които не могат да се добавят",
  "refused.text_one": "{names} не може да се добави заради настройките за поверителност.",
  "refused.text_other": "{names} не могат да се добавят заради настройките за поверителност.",
  "refused.invite": "Вместо това можете да им изпратите личен линк, за да се присъединят.",
  "refused.notNow": "Не сега",
  "refused.sending": "Изпращане…",
  "refused.send": "Изпрати линк за покана",
  "refused.sent": "Линкът за покана е изпратен",
  "refused.sentTo_one": "Линкът за покана е изпратен до {count} човек",
  "refused.sentTo_other": "Линкът за покана е изпратен до {count} души",
  "refused.ok": "ОК",
  "broadcast.recipients_one": "{count} получател",
  "broadcast.recipients_other": "{count} получатели",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} и още {count}",
  "broadcast.chosen": "Избрани",
  "broadcast.remove": "Премахни {name}",
  "broadcast.search": "Търсете в контактите си",
  "broadcast.loading": "Зареждане на контактите ви…",
  "broadcast.noMatch": "Няма контакти, които отговарят на „{query}“.",
  "broadcast.pickedOf": "Избрани: {count} от {max}",
  "broadcast.noContacts": "Още нямате контакти",
  "broadcast.noContactsText": "Вашите контакти са хората, с които сте чатили, с които имате обща група или на които сте се обаждали. Щом имате такива, можете да разпращате до тях.",
  "broadcast.intro": "Всеки получава съобщението ви в собствения си чат с вас. Никой не вижда кой друг е в списъка, а отговорите идват само при вас.",
  "broadcast.listName": "Име на списъка",
  "broadcast.recipientsHeading": "Получатели · {count}",
  "broadcast.create": "Създай списък за разпращане",
  "broadcast.editRecipients": "Редактирай получателите",
  "broadcast.countOf": "{count} от {max}",
  "broadcast.updated": "Получателите са обновени",
  "broadcast.deleteTitle": "Да се изтрие ли „{name}“?",
  "broadcast.deleteBody": "Списъкът и нишката му се премахват. Вече изпратените съобщения остават в личните чатове на всеки с вас.",
  "broadcast.deleteList": "Изтрий списъка",
  "broadcast.deleted": "Списъкът за разпращане е изтрит",
  "broadcast.gone": "Този списък за разпращане вече не е тук",
  "broadcast.goneText": "Този списък за разпращане вече не е тук.",
  "broadcast.kinds": "Списъците за разпращане могат да изпращат текст, снимки и гласови съобщения.",
  "broadcast.noViewOnce": "Снимки за еднократно гледане не могат да се изпращат в списък за разпращане.",
  "broadcast.info": "Информация за списъка за разпращане",
  "broadcast.rename": "Преименувай списъка",
  "broadcast.delete": "Изтрий списъка за разпращане",
  "broadcast.label": "Списък за разпращане {name}",
  "broadcast.sendingTo": "Изпращате до {recipients}. Всеки получава съобщението ви в личния си чат с вас и никой не вижда кой друг е в списъка.",
  "broadcast.emptyTitle": "Още нищо не е изпратено",
  "broadcast.emptyText": "Пишете по-долу, за да изпратите съобщение, снимка или гласово съобщение на всички от този списък наведнъж.",
  "broadcast.readBy": "Прочетено от",
  "broadcast.deliveredTo": "Доставено до",
  "broadcast.notDelivered": "Още не е доставено",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Изпращане до {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Назад към списъка",
  "broadcast.subtitle": "Списък за разпращане · {recipients}",
  "broadcast.created": "Създаден {when}",
  "broadcast.infoNote": "Съобщенията до този списък отиват при всеки в личния му чат с вас. Никой не вижда кой друг е в него, а отговорите идват само при вас.",
  "broadcast.lists": "Списъци за разпращане",
  "broadcast.newList": "Нов списък",
  "invite.qr": "QR код за присъединяване към {name}",
  "invite.scan": "Сканирайте с камерата на телефон, за да се присъедините към {name}.",
  "invite.sendTitle": "Изпрати поканата до…",
  "invite.sent": "Поканата е изпратена до {chat}",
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

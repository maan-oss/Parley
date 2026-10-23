import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const ru: Translation<typeof en> = {
  "invite.title": "Пригласить по ссылке",
  "invite.subtitle": "Присоединиться может любой, у кого есть ссылка",
  "invite.body": "Любой, у кого есть эта ссылка, сможет присоединиться к группе «{name}» без приглашения. Сбросьте ссылку, чтобы старая перестала работать.",
  "invite.copy": "Копировать ссылку",
  "invite.copied": "Ссылка скопирована",
  "invite.shareText": "Присоединяйтесь к группе «{name}» в Parley",
  "invite.reset": "Сбросить ссылку",
  "invite.resetDone": "Создана новая ссылка. Старая больше не работает.",
  "invite.message": "Перейдите по ссылке, чтобы присоединиться к моей группе «{name}» в Parley: {url}",
  "invite.linkMessage": "Перейдите по ссылке, чтобы присоединиться к моей группе в Parley: {url}",
  "join.invalidTitle": "Эта ссылка-приглашение больше не действует",
  "join.invalidText": "Попросите кого-нибудь из группы прислать новую.",
  "join.members_one": "{count} участник",
  "join.members_few": "{count} участника",
  "join.members_many": "{count} участников",
  "join.members_other": "{count} участника",
  "join.already": "Вы уже в этой группе.",
  "join.note": "Вы присоединитесь под своим именем, чтобы группа видела, что вы здесь.",
  "join.open": "Открыть группу",
  "join.joining": "Присоединяем…",
  "join.join": "Присоединиться",
  "join.request": "Отправить заявку",
  "join.requestNote": "В этой группе новых участников принимают после одобрения. Администратор решит, можно ли вас добавить.",
  "join.requested": "Заявка отправлена. Администратор её рассмотрит.",
  "join.requestedNote": "Вас пустят, как только администратор одобрит заявку. Эту страницу можно закрыть.",
  "community.title": "Сообщества",
  "community.new": "Новое сообщество",
  "community.name": "Название сообщества",
  "community.about": "О чём оно? (необязательно)",
  "community.description": "Описание",
  "community.note": "Вы станете его администратором. Писать в канал объявлений могут только администраторы.",
  "community.create": "Создать сообщество",
  "community.ready": "Сообщество «{name}» создано",
  "community.yours": "Ваши сообщества",
  "community.noDescription": "Без описания",
  "community.discover": "Обзор",
  "community.members_one": "{count} участник",
  "community.members_few": "{count} участника",
  "community.members_many": "{count} участников",
  "community.members_other": "{count} участника",
  "community.joinButton": "Вступить",
  "community.joined": "Вы вступили в сообщество «{name}»",
  "community.empty": "Сообществ пока нет. Создайте сообщество, чтобы объединить группы и вести канал объявлений.",
  "community.notFound": "Сообщество не найдено.",
  "community.heading": "Сообщество",
  "community.groups_one": "{count} группа",
  "community.groups_few": "{count} группы",
  "community.groups_many": "{count} групп",
  "community.groups_other": "{count} группы",
  "community.groupsTitle": "Группы",
  "community.announcements": "Объявления · пишут только администраторы",
  "community.tapToJoin_one": "{count} участник · нажмите, чтобы вступить",
  "community.tapToJoin_few": "{count} участника · нажмите, чтобы вступить",
  "community.tapToJoin_many": "{count} участников · нажмите, чтобы вступить",
  "community.tapToJoin_other": "{count} участника · нажмите, чтобы вступить",
  "community.noGroups": "Групп пока нет.",
  "community.newGroup": "Новая группа в этом сообществе",
  "community.leaveConfirm": "Выйти из сообщества «{name}»? Вы также выйдете из его групп.",
  "community.keep": "Остаться",
  "community.leave": "Выйти",
  "community.leaveTitle": "Выход из сообщества",
  "community.join": "Вступить в сообщество",
  "admin.nameRequired": "У группы должно быть название.",
  "admin.editInfo": "Редактирование данных группы",
  "admin.editInfoText": "Изменить название, описание и фото группы.",
  "admin.send": "Отправка сообщений",
  "admin.sendText": "Писать в группу. Читать её смогут все участники.",
  "admin.addMembers": "Добавление участников",
  "admin.addMembersText": "Добавлять людей и делиться ссылкой-приглашением.",
  "admin.everyone": "Все",
  "admin.onlyAdmins": "Только администраторы",
  "admin.note": "Администраторы могут делать всё из этого списка. Изменения видны всем в группе.",
  "summary.none": "Все могут менять данные, писать и добавлять людей",
  "summary.e": "Только администраторы меняют данные группы",
  "summary.s": "Только администраторы пишут в группу",
  "summary.a": "Только администраторы добавляют людей",
  "summary.es": "Только администраторы меняют данные группы и пишут в неё",
  "summary.ea": "Только администраторы меняют данные группы и добавляют людей",
  "summary.sa": "Только администраторы пишут в группу и добавляют людей",
  "summary.esa": "Только администраторы меняют данные группы, пишут в неё и добавляют людей",
  "refused.titleOne": "Не удалось добавить: {name}",
  "refused.titleMany_one": "Не удалось добавить {count} человека",
  "refused.titleMany_few": "Не удалось добавить {count} человека",
  "refused.titleMany_many": "Не удалось добавить {count} человек",
  "refused.titleMany_other": "Не удалось добавить {count} человека",
  "refused.list": "Люди, которых не удалось добавить",
  "refused.text_one": "{names} нельзя добавить из-за настроек приватности.",
  "refused.text_other": "{names} нельзя добавить из-за настроек приватности.",
  "refused.invite": "Вы можете отправить им личную ссылку, чтобы они присоединились сами.",
  "refused.notNow": "Не сейчас",
  "refused.sending": "Отправляем…",
  "refused.send": "Отправить ссылку-приглашение",
  "refused.sent": "Ссылка-приглашение отправлена",
  "refused.sentTo_one": "Ссылка-приглашение отправлена {count} человеку",
  "refused.sentTo_other": "Ссылка-приглашение отправлена {count} людям",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} получатель",
  "broadcast.recipients_few": "{count} получателя",
  "broadcast.recipients_many": "{count} получателей",
  "broadcast.recipients_other": "{count} получателя",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} и ещё {count}",
  "broadcast.chosen": "Выбрано",
  "broadcast.remove": "Убрать: {name}",
  "broadcast.search": "Поиск по контактам",
  "broadcast.loading": "Загружаем контакты…",
  "broadcast.noMatch": "Нет контактов, подходящих под запрос «{query}».",
  "broadcast.pickedOf": "Выбрано {count} из {max}",
  "broadcast.noContacts": "Контактов пока нет",
  "broadcast.noContactsText": "Контакты — это люди, с которыми вы общаетесь, которые есть в одной группе с вами или которым вы звонили. Когда они появятся, можно будет отправлять им рассылку.",
  "broadcast.intro": "Каждый получатель видит ваше сообщение в своём чате с вами. Никто не видит, кто ещё есть в списке, а ответы приходят только вам.",
  "broadcast.listName": "Название списка",
  "broadcast.recipientsHeading": "Получатели · {count}",
  "broadcast.create": "Создать список рассылки",
  "broadcast.editRecipients": "Изменить получателей",
  "broadcast.countOf": "{count} из {max}",
  "broadcast.updated": "Получатели обновлены",
  "broadcast.deleteTitle": "Удалить «{name}»?",
  "broadcast.deleteBody": "Список и его переписка будут удалены. Сообщения, которые уже отправлены, останутся в чатах каждого получателя с вами.",
  "broadcast.deleteList": "Удалить список",
  "broadcast.deleted": "Список рассылки удалён",
  "broadcast.gone": "Этого списка рассылки здесь больше нет",
  "broadcast.goneText": "Этого списка рассылки здесь больше нет.",
  "broadcast.kinds": "В списки рассылки можно отправлять текст, фото и голосовые сообщения.",
  "broadcast.noViewOnce": "Фото «Посмотреть один раз» нельзя отправить в список рассылки.",
  "broadcast.info": "Сведения о списке рассылки",
  "broadcast.rename": "Переименовать список",
  "broadcast.delete": "Удалить список рассылки",
  "broadcast.label": "Список рассылки «{name}»",
  "broadcast.sendingTo": "Вы отправляете: {recipients}. Каждый получает сообщение в своём чате с вами, и никто не видит, кто ещё в списке.",
  "broadcast.emptyTitle": "Пока ничего не отправлено",
  "broadcast.emptyText": "Напишите ниже сообщение, фото или голосовое, чтобы отправить его сразу всем в этом списке.",
  "broadcast.readBy": "Прочитали",
  "broadcast.deliveredTo": "Доставлено",
  "broadcast.notDelivered": "Пока не доставлено",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Отправляем: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Назад к списку",
  "broadcast.subtitle": "Список рассылки · {recipients}",
  "broadcast.created": "Создан {when}",
  "broadcast.infoNote": "Сообщения в этот список приходят каждому в его чат с вами. Никто не видит, кто ещё в списке, а ответы приходят только вам.",
  "broadcast.lists": "Списки рассылки",
  "broadcast.newList": "Новый список",
  "invite.qr": "QR-код, чтобы присоединиться к «{name}»",
  "invite.scan": "Отсканируйте камерой телефона, чтобы присоединиться к «{name}».",
  "invite.sendTitle": "Кому отправить приглашение…",
  "invite.sent": "Приглашение отправлено в «{chat}»",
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

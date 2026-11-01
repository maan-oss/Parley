import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ru: Translation<typeof en> = {
  "navLabel": "Каналы",
  "title": "Каналы",
  "create": "Создать канал",
  "filter": "Фильтр каналов",
  "following": "Подписки",
  "discover": "Обзор",
  "followingEmpty": "Здесь появятся каналы, на которые вы подписаны.",
  "discoverEmpty": "Пока нет каналов для обзора.",
  "noMatch": "Нет каналов по запросу «{query}».",
  "noPosts": "Публикаций пока нет",
  "picture": "Изображение",
  "unread": "Новые публикации",
  "muted": "Без звука",
  "followers_one": "{count} подписчик",
  "followers_other": "{count} подписчика",
  "followers_few": "{count} подписчика",
  "followers_many": "{count} подписчиков",
  "follow": "Подписаться",
  "emptyTitle": "Канал не открыт",
  "emptyText": "Канал — это лента, на которую подписываются, чтобы читать ваши публикации. Выберите канал слева или создайте свой.",
  "feed.ownerTag": "Ваш канал",
  "feed.unfollow": "Отписаться",
  "feed.mute": "Выключить звук канала",
  "feed.unmute": "Включить звук канала",
  "feed.more": "Ещё",
  "feed.copyLink": "Копировать ссылку",
  "feed.linkCopied": "Ссылка скопирована",
  "feed.linkFailed": "Не удалось скопировать ссылку. Скопируйте её из адресной строки.",
  "feed.report": "Пожаловаться на канал",
  "feed.followHint": "Подпишитесь на канал, чтобы читать его публикации.",
  "feed.emptyOwner": "Пока ничего не опубликовано. Подписчики канала увидят здесь всё, что вы опубликуете.",
  "feed.emptyFollower": "Пока ничего не опубликовано.",
  "feed.missingTitle": "Канал не найден",
  "feed.missingText": "Проверьте ссылку или выберите другой канал.",
  "feed.unfollowTitle": "Отписаться от канала «{name}»?",
  "feed.unfollowText": "Вы не будете видеть его публикации, пока снова не подпишетесь.",
  "feed.reportTitle": "Пожаловаться на канал «{name}»?",
  "feed.reportText": "Жалоба уйдёт на проверку команде Parley. Владелец канала не узнает, кто её отправил.",
  "feed.reportSend": "Пожаловаться",
  "feed.reported": "Спасибо. Жалоба отправлена.",
  "feed.followed": "Вы подписались на канал «{name}»",
  "feed.unfollowed": "Вы отписались от канала «{name}»",
  "feed.muted": "Звук канала «{name}» выключен",
  "feed.unmuted": "Звук канала «{name}» включён",
  "post.picture": "Изображение: {name}",
  "post.addReaction": "Добавить реакцию",
  "post.chooseReaction": "Выберите реакцию",
  "composer.placeholder": "Напишите публикацию",
  "composer.attach": "Прикрепить изображение",
  "composer.remove": "Убрать изображение",
  "composer.post": "Опубликовать",
  "composer.posting": "Публикация…",
  "create.title": "Новый канал",
  "create.name": "Название канала",
  "create.description": "Описание (необязательно)",
  "create.visibility": "Кто может найти канал",
  "create.discoverable": "Виден в обзоре",
  "create.discoverableText": "Показывается в разделе «Обзор» для всех в Parley.",
  "create.linkOnly": "Только по ссылке-приглашению",
  "create.linkOnlyText": "Найти канал смогут только те, у кого есть ссылка.",
  "create.note": "Публикации канала может читать любой подписчик. В отличие от чатов, они не защищены сквозным шифрованием.",
  "create.submit": "Создать",
  "create.creating": "Создание…",
  "create.ready": "Канал «{name}» готов",
  "post.menu": "Действия с публикацией",
  "post.edit": "Изменить",
  "post.editTitle": "Изменить публикацию",
  "post.editNote": "Подписчики увидят, что публикация изменена.",
  "post.edited": "Публикация обновлена",
  "post.editedAt": "Изменено · {time}",
  "post.deleteTitle": "Удалить эту публикацию?",
  "post.deleteText": "Она будет удалена у всех подписчиков канала вместе с реакциями.",
  "post.deleted": "Публикация удалена",
  "post.copied": "Скопировано",
  "post.views_one": "Просмотрел {count} подписчик",
  "post.views_other": "Просмотрели {count} подписчика",
  "post.views_few": "Просмотрели {count} подписчика",
  "post.views_many": "Просмотрели {count} подписчиков",
  "pollPreview": "Poll: {question}", // en
  "feed.adminTag": "You’re an admin", // en
  "post.comment": "Comment", // en
  "post.comments_one": "{count} comment", // en
  "post.comments_other": "{count} comments", // en
  "composer.add": "Add a picture or a poll", // en
  "composer.addPoll": "Add a poll", // en
  "composer.editPoll": "Edit poll", // en
  "composer.removePoll": "Remove poll", // en
  "composer.pollOptions_one": "{count} option", // en
  "composer.pollOptions_other": "{count} options", // en
  "composer.schedule": "Schedule post", // en
  "poll.voters_one": "{count} person voted", // en
  "poll.voters_other": "{count} people voted", // en
  "poll.voteToSee": "Vote to see the results", // en
  "poll.totalsOnly": "Results show totals. Nobody sees who voted.", // en
  "poll.sameOption": "Two options are the same. Change one of them.", // en
  "poll.endsNote": "Counted from when the post goes out.", // en
  "poll.privacy": "Votes are anonymous: the owner and admins see how many picked each option, never who. Like the rest of a channel, votes aren’t end-to-end encrypted.", // en
  "poll.attach": "Add to post", // en
  "poll.update": "Update poll", // en
  "comments.title": "Comments", // en
  "comments.placeholder": "Write a comment", // en
  "comments.send": "Send comment", // en
  "comments.you": "You", // en
  "comments.ownerTag": "Owner", // en
  "comments.adminTag": "Admin", // en
  "comments.options": "Comment options", // en
  "comments.report": "Report comment", // en
  "comments.emptyTitle": "No comments yet", // en
  "comments.emptyText": "Be the first to say something about this post.", // en
  "comments.deleteTitle": "Delete this comment?", // en
  "comments.deleteOwnText": "It’s removed for everyone who follows this channel.", // en
  "comments.deleteText": "{name}’s comment is removed for everyone who follows this channel.", // en
  "comments.deleted": "Comment deleted", // en
  "comments.reportTitle": "Report this comment?", // en
  "comments.reportText": "Your report goes to the Parley team to review, with the comment’s words. Its author isn’t told who sent it.", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.sheetTitle": "Schedule post", // en
  "scheduled.editTitle": "Edit scheduled post", // en
  "scheduled.today": "Today", // en
  "scheduled.tomorrow": "Tomorrow", // en
  "scheduled.goesAt": "Posts {when}", // en
  "scheduled.options": "Scheduled post options", // en
  "scheduled.edit": "Edit", // en
  "scheduled.postNow": "Post now", // en
  "scheduled.cancel": "Cancel post", // en
  "scheduled.all": "Show all {n}", // en
  "scheduled.fewer": "Show fewer", // en
  "scheduled.cancelTitle": "Cancel this scheduled post?", // en
  "scheduled.cancelText": "It won’t be posted, and a picture attached to it is deleted.", // en
  "scheduled.cancelConfirm": "Cancel post", // en
  "scheduled.words": "Words of the post", // en
  "scheduled.keeps": "Its picture or poll stays as it was scheduled.", // en
  "scheduled.note": "Parley posts it at the time you choose, even if you’ve closed the app. Followers see it then, not before.", // en
  "scheduled.saveAt": "Save for {when}", // en
  "scheduled.booked": "Scheduled for {when}", // en
  "scheduled.saved": "Scheduled post updated", // en
  "scheduled.posted": "Posted", // en
  "scheduled.cancelled": "Scheduled post cancelled", // en
  "info.title": "Channel info", // en
  "info.summary": "Channel · {followers}", // en
  "info.insightsText": "Followers, views and most seen posts", // en
  "info.comments": "Comments", // en
  "info.allowComments": "Allow comments", // en
  "info.commentsNote": "Followers can comment on every post. You and your admins can delete any comment. Turned off, comments are hidden, not deleted.", // en
  "info.commentsOn": "Comments are on", // en
  "info.commentsOffDone": "Comments are off", // en
  "info.admins": "Admins", // en
  "info.adminsNote": "Admins can post, schedule posts, delete comments and see insights. A channel can have up to {max}.", // en
  "info.addAdmin": "Add admin", // en
  "info.removeAdmin": "Remove {name} as admin", // en
  "info.removeTitle": "Remove {name} as admin?", // en
  "info.removeText": "They keep following the channel, but can no longer post, delete comments or see insights. Posts they scheduled won’t go out.", // en
  "info.remove": "Remove", // en
  "info.adminAdded": "{name} is now an admin", // en
  "info.adminRemoved": "{name} is no longer an admin", // en
  "info.searchFollowers": "Search followers", // en
  "info.noFollowers": "Nobody else follows this channel yet.", // en
  "info.noFollowerMatch": "No followers match that.", // en
  "info.privacy": "A channel’s posts, comments and votes are kept on Parley’s servers so its followers can read them. Unlike your chats, they aren’t end-to-end encrypted.", // en
  "insights.title": "Insights", // en
  "insights.span": "Time span", // en
  "insights.week": "7 days", // en
  "insights.month": "30 days", // en
  "insights.lastWeek": "Last 7 days", // en
  "insights.lastMonth": "Last 30 days", // en
  "insights.followers": "Followers", // en
  "insights.changeWeek": "{change} in the last 7 days", // en
  "insights.changeMonth": "{change} in the last 30 days", // en
  "insights.views": "Views", // en
  "insights.reactions": "Reactions", // en
  "insights.comments": "Comments", // en
  "insights.daily": "Views per day", // en
  "insights.today": "Today", // en
  "insights.dayViews_one": "{day}: {count} view", // en
  "insights.dayViews_other": "{day}: {count} views", // en
  "insights.spanViews_one": "{count} view", // en
  "insights.spanViews_other": "{count} views", // en
  "insights.top": "Most seen posts, last 30 days", // en
  "insights.noPosts": "Nothing has been posted in the last 30 days.", // en
  "insights.note": "Views count each follower once per post; your own visits and your admins’ aren’t counted. The numbers start from when Parley began keeping them.", // en
};

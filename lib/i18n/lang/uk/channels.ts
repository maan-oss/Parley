import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const uk: Translation<typeof en> = {
  "navLabel": "Канали",
  "title": "Канали",
  "create": "Створити канал",
  "filter": "Фільтрувати канали",
  "following": "Підписки",
  "discover": "Огляд",
  "followingEmpty": "Тут з’являться канали, на які ви підпишетеся.",
  "discoverEmpty": "Каналів для огляду поки немає.",
  "noMatch": "Жоден канал не відповідає запиту «{query}».",
  "noPosts": "Дописів поки немає",
  "picture": "Зображення",
  "unread": "Нові дописи",
  "muted": "Звук вимкнено",
  "followers_one": "{count} підписник",
  "followers_other": "{count} підписника",
  "followers_few": "{count} підписники",
  "followers_many": "{count} підписників",
  "follow": "Підписатися",
  "emptyTitle": "Жоден канал не відкрито",
  "emptyText": "Канал — це стрічка, на яку підписуються люди, щоб читати ваші дописи. Виберіть канал ліворуч або створіть власний.",
  "feed.ownerTag": "Ваш канал",
  "feed.unfollow": "Відписатися",
  "feed.mute": "Вимкнути звук каналу",
  "feed.unmute": "Увімкнути звук каналу",
  "feed.more": "Більше",
  "feed.copyLink": "Копіювати посилання",
  "feed.linkCopied": "Посилання скопійовано",
  "feed.linkFailed": "Не вдалося скопіювати посилання. Скопіюйте його з адресного рядка.",
  "feed.report": "Поскаржитися на канал",
  "feed.followHint": "Підпишіться на цей канал, щоб читати його дописи.",
  "feed.emptyOwner": "Поки нічого не опубліковано. Люди, які підписані на цей канал, бачитимуть тут ваші дописи.",
  "feed.emptyFollower": "Поки нічого не опубліковано.",
  "feed.missingTitle": "Канал не знайдено",
  "feed.missingText": "Перевірте посилання або виберіть інший канал.",
  "feed.unfollowTitle": "Відписатися від {name}?",
  "feed.unfollowText": "Ви не бачитимете його дописів, доки знову не підпишетеся.",
  "feed.reportTitle": "Поскаржитися на {name}?",
  "feed.reportText": "Вашу скаргу буде передано команді Parley на розгляд. Власнику каналу не повідомляють, хто її надіслав.",
  "feed.reportSend": "Поскаржитися",
  "feed.reported": "Дякуємо. Вашу скаргу надіслано.",
  "feed.followed": "Ви підписалися на {name}",
  "feed.unfollowed": "Ви відписалися від {name}",
  "feed.muted": "Звук вимкнено: {name}",
  "feed.unmuted": "Звук увімкнено: {name}",
  "post.picture": "Зображення від {name}",
  "post.addReaction": "Додати реакцію",
  "post.chooseReaction": "Вибрати реакцію",
  "composer.placeholder": "Напишіть допис",
  "composer.attach": "Додати зображення",
  "composer.remove": "Видалити зображення",
  "composer.post": "Опублікувати",
  "composer.posting": "Публікуємо…",
  "create.title": "Створити канал",
  "create.name": "Назва каналу",
  "create.description": "Опис (необов’язково)",
  "create.visibility": "Хто може його знайти",
  "create.discoverable": "Доступний для пошуку",
  "create.discoverableText": "Показується в розділі «Огляд» для всіх у Parley.",
  "create.linkOnly": "Лише за посиланням-запрошенням",
  "create.linkOnlyText": "Знайти його можуть лише люди, які мають посилання.",
  "create.note": "Усі, хто підписаний на цей канал, можуть читати його дописи. Дописи не мають наскрізного шифрування, як чати.",
  "create.submit": "Створити",
  "create.creating": "Створюємо…",
  "create.ready": "Канал {name} готовий",
  "post.menu": "Параметри допису",
  "post.edit": "Редагувати",
  "post.editTitle": "Редагувати допис",
  "post.editNote": "Підписники бачать, що допис змінено.",
  "post.edited": "Допис оновлено",
  "post.editedAt": "Змінено · {time}",
  "post.deleteTitle": "Видалити цей допис?",
  "post.deleteText": "Його буде видалено в усіх, хто підписаний на цей канал, разом з реакціями.",
  "post.deleted": "Допис видалено",
  "post.copied": "Скопійовано",
  "post.views_one": "Переглянули: {count}",
  "post.views_other": "Переглянули: {count}",
  "post.views_few": "Переглянули: {count}",
  "post.views_many": "Переглянули: {count}",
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

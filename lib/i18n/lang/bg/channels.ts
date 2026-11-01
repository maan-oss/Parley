import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const bg: Translation<typeof en> = {
  "navLabel": "Канали",
  "title": "Канали",
  "create": "Създай канал",
  "filter": "Филтрирай каналите",
  "following": "Последвани",
  "discover": "Откриване",
  "followingEmpty": "Каналите, които следвате, ще се показват тук.",
  "discoverEmpty": "Още няма канали за откриване.",
  "noMatch": "Няма канали, които съвпадат с „{query}“.",
  "noPosts": "Още няма публикации",
  "picture": "Снимка",
  "unread": "Нови публикации",
  "muted": "Заглушен",
  "followers_one": "{count} последовател",
  "followers_other": "{count} последователи",
  "follow": "Последвай",
  "emptyTitle": "Няма отворен канал",
  "emptyText": "Каналът е поток от публикации, който хората следват, за да четат какво публикувате. Изберете канал отляво или създайте свой.",
  "feed.ownerTag": "Вашият канал",
  "feed.unfollow": "Спри следването",
  "feed.mute": "Заглуши канала",
  "feed.unmute": "Включи звука на канала",
  "feed.more": "Още",
  "feed.copyLink": "Копирай връзката",
  "feed.linkCopied": "Връзката е копирана",
  "feed.linkFailed": "Връзката не можа да се копира. Копирайте я от адресната лента.",
  "feed.report": "Докладвай канала",
  "feed.followHint": "Последвайте този канал, за да четете публикациите му.",
  "feed.emptyOwner": "Още няма нищо публикувано. Хората, които следват този канал, ще виждат тук това, което публикувате.",
  "feed.emptyFollower": "Още няма нищо публикувано.",
  "feed.missingTitle": "Каналът не е намерен",
  "feed.missingText": "Проверете връзката или изберете друг канал.",
  "feed.unfollowTitle": "Да спрете ли следването на {name}?",
  "feed.unfollowText": "Няма да виждате публикациите му, докато не го последвате отново.",
  "feed.reportTitle": "Да докладвате ли {name}?",
  "feed.reportText": "Докладът ви отива при екипа на Parley за преглед. Собственикът на канала не научава кой го е изпратил.",
  "feed.reportSend": "Докладвай",
  "feed.reported": "Благодарим. Докладът ви е изпратен.",
  "feed.followed": "Следвате {name}",
  "feed.unfollowed": "Спряхте да следвате {name}",
  "feed.muted": "{name} е заглушен",
  "feed.unmuted": "Звукът на {name} е включен",
  "post.picture": "Снимка от {name}",
  "post.addReaction": "Добави реакция",
  "post.chooseReaction": "Избери реакция",
  "composer.placeholder": "Напишете публикация",
  "composer.attach": "Прикачи снимка",
  "composer.remove": "Премахни снимката",
  "composer.post": "Публикувай",
  "composer.posting": "Публикуване…",
  "create.title": "Създай канал",
  "create.name": "Име на канала",
  "create.description": "Описание (незадължително)",
  "create.visibility": "Кой може да го намери",
  "create.discoverable": "Откриваем",
  "create.discoverableText": "Показва се в „Откриване“ за всички в Parley.",
  "create.linkOnly": "Само с покана по връзка",
  "create.linkOnlyText": "Само хората, които имат връзката, могат да го намерят.",
  "create.note": "Всеки, който следва този канал, може да чете публикациите му. Публикациите не са шифровани от край до край като чатовете.",
  "create.submit": "Създай",
  "create.creating": "Създаване…",
  "create.ready": "Каналът {name} е готов",
  "post.menu": "Опции за публикацията",
  "post.edit": "Редактирай",
  "post.editTitle": "Редактиране на публикация",
  "post.editNote": "Последователите виждат, че е редактирана.",
  "post.edited": "Публикацията е обновена",
  "post.editedAt": "Редактирана · {time}",
  "post.deleteTitle": "Да се изтрие ли тази публикация?",
  "post.deleteText": "Ще бъде премахната за всички, които следват този канал, заедно с реакциите ѝ.",
  "post.deleted": "Публикацията е изтрита",
  "post.copied": "Копирано",
  "post.views_one": "Видяна от {count} последовател",
  "post.views_other": "Видяна от {count} последователи",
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

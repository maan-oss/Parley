import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const he: Translation<typeof en> = {
  "navLabel": "ערוצים",
  "title": "ערוצים",
  "create": "צור ערוץ",
  "filter": "סנן ערוצים",
  "following": "במעקב",
  "discover": "גלה",
  "followingEmpty": "ערוצים שאתה עוקב אחריהם יופיעו כאן.",
  "discoverEmpty": "עדיין אין ערוצים לגילוי.",
  "noMatch": "אין ערוצים שתואמים ל-“{query}”.",
  "noPosts": "עדיין אין פוסטים",
  "picture": "תמונה",
  "unread": "פוסטים חדשים",
  "muted": "מושתק",
  "followers_one": "{count} עוקב",
  "followers_other": "{count} עוקבים",
  "followers_two": "{count} עוקבים",
  "follow": "עקוב",
  "emptyTitle": "אין ערוץ פתוח",
  "emptyText": "ערוץ הוא פיד שאנשים עוקבים אחריו כדי לקרוא את מה שאתה מפרסם. בחר ערוץ מהרשימה, או צור ערוץ משלך.",
  "feed.ownerTag": "הערוץ שלך",
  "feed.unfollow": "הפסק לעקוב",
  "feed.mute": "השתק ערוץ",
  "feed.unmute": "בטל השתקת ערוץ",
  "feed.more": "עוד",
  "feed.copyLink": "העתק קישור",
  "feed.linkCopied": "הקישור הועתק",
  "feed.linkFailed": "לא הצלחנו להעתיק את הקישור. אפשר להעתיק אותו משורת הכתובת.",
  "feed.report": "דווח על הערוץ",
  "feed.followHint": "עקוב אחרי הערוץ הזה כדי לקרוא את הפוסטים שלו.",
  "feed.emptyOwner": "עדיין לא פורסם דבר. העוקבים אחרי הערוץ הזה יראו כאן את מה שתפרסם.",
  "feed.emptyFollower": "עדיין לא פורסם דבר.",
  "feed.missingTitle": "הערוץ לא נמצא",
  "feed.missingText": "בדוק את הקישור, או בחר ערוץ אחר.",
  "feed.unfollowTitle": "להפסיק לעקוב אחרי {name}?",
  "feed.unfollowText": "לא תראה את הפוסטים שלו עד שתעקוב אחריו שוב.",
  "feed.reportTitle": "לדווח על {name}?",
  "feed.reportText": "הדיווח שלך עובר לצוות Parley לבדיקה. הבעלים של הערוץ לא יידע מי שלח אותו.",
  "feed.reportSend": "דווח",
  "feed.reported": "תודה. הדיווח שלך נשלח.",
  "feed.followed": "אתה עוקב אחרי {name}",
  "feed.unfollowed": "הפסקת לעקוב אחרי {name}",
  "feed.muted": "{name} הושתק",
  "feed.unmuted": "ההשתקה של {name} בוטלה",
  "post.picture": "תמונה מאת {name}",
  "post.addReaction": "הוסף תגובה",
  "post.chooseReaction": "בחר תגובה",
  "composer.placeholder": "כתוב פוסט",
  "composer.attach": "צרף תמונה",
  "composer.remove": "הסר תמונה",
  "composer.post": "פרסם",
  "composer.posting": "מפרסם…",
  "create.title": "יצירת ערוץ",
  "create.name": "שם הערוץ",
  "create.description": "תיאור (לא חובה)",
  "create.visibility": "מי יכול למצוא אותו",
  "create.discoverable": "ניתן לגילוי",
  "create.discoverableText": "מופיע ב'גלה' לכל מי שמשתמש ב-Parley.",
  "create.linkOnly": "קישור הזמנה בלבד",
  "create.linkOnlyText": "רק מי שיש לו את הקישור יכול למצוא אותו.",
  "create.note": "כל מי שעוקב אחרי הערוץ הזה יכול לקרוא את הפוסטים שלו. הפוסטים אינם מוצפנים מקצה לקצה כמו צ'אטים.",
  "create.submit": "צור",
  "create.creating": "יוצר…",
  "create.ready": "{name} מוכן",
  "post.menu": "אפשרויות פוסט",
  "post.edit": "ערוך",
  "post.editTitle": "עריכת פוסט",
  "post.editNote": "העוקבים רואים שהוא נערך.",
  "post.edited": "הפוסט עודכן",
  "post.editedAt": "נערך · {time}",
  "post.deleteTitle": "למחוק את הפוסט הזה?",
  "post.deleteText": "הוא יוסר אצל כל מי שעוקב אחרי הערוץ הזה, יחד עם התגובות אליו.",
  "post.deleted": "הפוסט נמחק",
  "post.copied": "הועתק",
  "post.views_one": "נצפה על ידי {count} עוקב",
  "post.views_other": "נצפה על ידי {count} עוקבים",
  "post.views_two": "נצפה על ידי {count} עוקבים",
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

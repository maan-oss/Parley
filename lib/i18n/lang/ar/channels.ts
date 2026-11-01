import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ar: Translation<typeof en> = {
  "navLabel": "القنوات",
  "title": "القنوات",
  "create": "إنشاء قناة",
  "filter": "تصفية القنوات",
  "following": "المتابَعة",
  "discover": "اكتشف",
  "followingEmpty": "ستظهر هنا القنوات التي تتابعها.",
  "discoverEmpty": "لا توجد قنوات لاكتشافها بعد.",
  "noMatch": "لا توجد قنوات تطابق «{query}».",
  "noPosts": "لا منشورات بعد",
  "picture": "صورة",
  "unread": "منشورات جديدة",
  "muted": "مكتومة",
  "followers_one": "متابِع واحد",
  "followers_other": "{count} متابِع",
  "followers_two": "متابِعان",
  "followers_few": "{count} متابِعين",
  "followers_many": "{count} متابِعًا",
  "follow": "متابعة",
  "emptyTitle": "لا توجد قناة مفتوحة",
  "emptyText": "القناة هي خلاصة يتابعها الناس لقراءة ما تنشره. اختر واحدة من اليسار، أو أنشئ قناتك.",
  "feed.ownerTag": "قناتك",
  "feed.unfollow": "إلغاء المتابعة",
  "feed.mute": "كتم القناة",
  "feed.unmute": "إلغاء كتم القناة",
  "feed.more": "المزيد",
  "feed.copyLink": "نسخ الرابط",
  "feed.linkCopied": "تم نسخ الرابط",
  "feed.linkFailed": "تعذّر نسخ الرابط. انسخه من شريط العنوان.",
  "feed.report": "الإبلاغ عن القناة",
  "feed.followHint": "تابِع هذه القناة لقراءة منشوراتها.",
  "feed.emptyOwner": "لم يُنشر شيء بعد. سيرى متابعو هذه القناة ما تنشره هنا.",
  "feed.emptyFollower": "لم يُنشر شيء بعد.",
  "feed.missingTitle": "القناة غير موجودة",
  "feed.missingText": "تحقّق من الرابط، أو اختر قناة أخرى.",
  "feed.unfollowTitle": "إلغاء متابعة {name}؟",
  "feed.unfollowText": "لن ترى منشوراتها حتى تتابعها من جديد.",
  "feed.reportTitle": "الإبلاغ عن {name}؟",
  "feed.reportText": "يُرسل بلاغك إلى فريق Parley لمراجعته. ولا يعرف مالك القناة من أرسل البلاغ.",
  "feed.reportSend": "إبلاغ",
  "feed.reported": "شكرًا. تم إرسال بلاغك.",
  "feed.followed": "أنت تتابع {name}",
  "feed.unfollowed": "ألغيت متابعة {name}",
  "feed.muted": "تم كتم {name}",
  "feed.unmuted": "تم إلغاء كتم {name}",
  "post.picture": "صورة من {name}",
  "post.addReaction": "إضافة تفاعل",
  "post.chooseReaction": "اختر تفاعلًا",
  "composer.placeholder": "اكتب منشورًا",
  "composer.attach": "إرفاق صورة",
  "composer.remove": "إزالة الصورة",
  "composer.post": "نشر",
  "composer.posting": "جارٍ النشر…",
  "create.title": "إنشاء قناة",
  "create.name": "اسم القناة",
  "create.description": "الوصف (اختياري)",
  "create.visibility": "من يمكنه العثور عليها",
  "create.discoverable": "قابلة للاكتشاف",
  "create.discoverableText": "تظهر في «اكتشف» لكل من في Parley.",
  "create.linkOnly": "بالرابط الخاص فقط",
  "create.linkOnlyText": "لا يستطيع العثور عليها إلا من لديهم الرابط.",
  "create.note": "يمكن لأي شخص يتابع هذه القناة قراءة منشوراتها. المنشورات غير مشفّرة من طرف إلى طرف كالمحادثات.",
  "create.submit": "إنشاء",
  "create.creating": "جارٍ الإنشاء…",
  "create.ready": "{name} جاهزة",
  "post.menu": "خيارات المنشور",
  "post.edit": "تعديل",
  "post.editTitle": "تعديل المنشور",
  "post.editNote": "سيرى المتابعون أنه عُدّل.",
  "post.edited": "تم تحديث المنشور",
  "post.editedAt": "مُعدَّل · {time}",
  "post.deleteTitle": "حذف هذا المنشور؟",
  "post.deleteText": "سيُحذف لكل من يتابع هذه القناة، مع تفاعلاته.",
  "post.deleted": "تم حذف المنشور",
  "post.copied": "تم النسخ",
  "post.views_one": "شاهده {count} متابع",
  "post.views_other": "شاهده {count} متابعين",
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

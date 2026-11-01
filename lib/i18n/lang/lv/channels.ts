import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const lv: Translation<typeof en> = {
  "navLabel": "Kanāli",
  "title": "Kanāli",
  "create": "Izveidot kanālu",
  "filter": "Filtrēt kanālus",
  "following": "Sekoju",
  "discover": "Atklāt",
  "followingEmpty": "Šeit parādīsies kanāli, kuriem sekojat.",
  "discoverEmpty": "Vēl nav kanālu, ko atklāt.",
  "noMatch": "Neviens kanāls neatbilst vaicājumam „{query}“.",
  "noPosts": "Vēl nav ierakstu",
  "picture": "Attēls",
  "unread": "Jauni ieraksti",
  "muted": "Paziņojumi izslēgti",
  "followers_one": "{count} sekotājs",
  "followers_other": "{count} sekotāji",
  "followers_zero": "{count} sekotāju",
  "follow": "Sekot",
  "emptyTitle": "Neviens kanāls nav atvērts",
  "emptyText": "Kanāls ir plūsma, kurai cilvēki seko, lai lasītu jūsu publicēto. Izvēlieties kādu kreisajā pusē vai izveidojiet savu.",
  "feed.ownerTag": "Jūsu kanāls",
  "feed.unfollow": "Pārtraukt sekot",
  "feed.mute": "Izslēgt kanāla paziņojumus",
  "feed.unmute": "Ieslēgt kanāla paziņojumus",
  "feed.more": "Vairāk",
  "feed.copyLink": "Kopēt saiti",
  "feed.linkCopied": "Saite nokopēta",
  "feed.linkFailed": "Saiti nevarēja nokopēt. Nokopējiet to no adreses joslas.",
  "feed.report": "Ziņot par kanālu",
  "feed.followHint": "Sekojiet šim kanālam, lai lasītu tā ierakstus.",
  "feed.emptyOwner": "Vēl nekas nav publicēts. Šī kanāla sekotāji redzēs šeit publicēto.",
  "feed.emptyFollower": "Vēl nekas nav publicēts.",
  "feed.missingTitle": "Kanāls nav atrasts",
  "feed.missingText": "Pārbaudiet saiti vai izvēlieties citu kanālu.",
  "feed.unfollowTitle": "Pārtraukt sekot kanālam {name}?",
  "feed.unfollowText": "Jūs neredzēsit tā ierakstus, kamēr atkal neuzsāksit sekot.",
  "feed.reportTitle": "Ziņot par kanālu {name}?",
  "feed.reportText": "Jūsu ziņojums nonāk Parley komandai izskatīšanai. Kanāla īpašniekam netiek pateikts, kas to nosūtīja.",
  "feed.reportSend": "Ziņot",
  "feed.reported": "Paldies. Jūsu ziņojums ir nosūtīts.",
  "feed.followed": "Jūs sekojat kanālam {name}",
  "feed.unfollowed": "Pārtraukta sekošana kanālam {name}",
  "feed.muted": "Kanāla {name} paziņojumi izslēgti",
  "feed.unmuted": "Kanāla {name} paziņojumi ieslēgti",
  "post.picture": "Attēls no {name}",
  "post.addReaction": "Pievienot reakciju",
  "post.chooseReaction": "Izvēlēties reakciju",
  "composer.placeholder": "Uzrakstiet ierakstu",
  "composer.attach": "Pievienot attēlu",
  "composer.remove": "Noņemt attēlu",
  "composer.post": "Publicēt",
  "composer.posting": "Publicē…",
  "create.title": "Izveidot kanālu",
  "create.name": "Kanāla nosaukums",
  "create.description": "Apraksts (neobligāti)",
  "create.visibility": "Kas to var atrast",
  "create.discoverable": "Atklājams",
  "create.discoverableText": "Tiek rādīts sadaļā Atklāt visiem Parley lietotājiem.",
  "create.linkOnly": "Tikai ar uzaicinājuma saiti",
  "create.linkOnlyText": "To var atrast tikai cilvēki, kuriem ir saite.",
  "create.note": "Ikviens, kas seko šim kanālam, var lasīt tā ierakstus. Ieraksti nav šifrēti no gala līdz galam, kā tērzēšanas.",
  "create.submit": "Izveidot",
  "create.creating": "Izveido…",
  "create.ready": "Kanāls {name} ir gatavs",
  "post.menu": "Ieraksta opcijas",
  "post.edit": "Rediģēt",
  "post.editTitle": "Rediģēt ierakstu",
  "post.editNote": "Sekotāji redz, ka tas ir rediģēts.",
  "post.edited": "Ieraksts atjaunināts",
  "post.editedAt": "Rediģēts · {time}",
  "post.deleteTitle": "Dzēst šo ierakstu?",
  "post.deleteText": "Tas tiek noņemts visiem, kas seko šim kanālam, kopā ar reakcijām.",
  "post.deleted": "Ieraksts izdzēsts",
  "post.copied": "Nokopēts",
  "post.views_one": "Redzēts {count} sekotājam",
  "post.views_other": "Redzēts {count} sekotājiem",
  "post.views_zero": "Redzēts {count} sekotājiem",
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

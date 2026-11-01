import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const rw: Translation<typeof en> = {
  "navLabel": "Imiyoboro",
  "title": "Imiyoboro",
  "create": "Kora umuyoboro",
  "filter": "Shungura imiyoboro",
  "following": "Ibyo ukurikira",
  "discover": "Shakisha",
  "followingEmpty": "Imiyoboro ukurikira izagaragara hano.",
  "discoverEmpty": "Nta miyoboro yo gushakisha irahari.",
  "noMatch": "Nta muyoboro uhuye na “{query}”.",
  "noPosts": "Nta cyashyizweho kugeza ubu",
  "picture": "Ifoto",
  "unread": "Ibyashyizweho bishya",
  "muted": "Amajwi yafunzwe",
  "followers_one": "Umukurikira {count}",
  "followers_other": "Abakurikira {count}",
  "follow": "Kurikira",
  "emptyTitle": "Nta muyoboro ufunguye",
  "emptyText": "Umuyoboro ni urutonde abantu bakurikira kugira ngo basome ibyo ushyiraho. Hitamo umwe ibumoso, cyangwa wikorere uwawe.",
  "feed.ownerTag": "Umuyoboro wawe",
  "feed.unfollow": "Reka gukurikira",
  "feed.mute": "Funga amajwi y’umuyoboro",
  "feed.unmute": "Fungura amajwi y’umuyoboro",
  "feed.more": "Ibindi",
  "feed.copyLink": "Kopi umurongo",
  "feed.linkCopied": "Umurongo wakopiwe",
  "feed.linkFailed": "Ntibyakunze gukopera umurongo. Uwukopere uri mu kibanza cy’aderesi.",
  "feed.report": "Tanga raporo y’umuyoboro",
  "feed.followHint": "Kurikira uyu muyoboro kugira ngo usome ibyashyizweho.",
  "feed.emptyOwner": "Nta cyashyizweho kugeza ubu. Abakurikira uyu muyoboro bazabona ibyo ushyiraho hano.",
  "feed.emptyFollower": "Nta kintu cyashyizweho kugeza ubu.",
  "feed.missingTitle": "Umuyoboro ntiboneka",
  "feed.missingText": "Reba umurongo, cyangwa uhitemo undi muyoboro.",
  "feed.unfollowTitle": "Reka gukurikira {name}?",
  "feed.unfollowText": "Ntuzabona ibyayo bishyirwaho kugeza wongeye kuyikurikira.",
  "feed.reportTitle": "Tanga raporo kuri {name}?",
  "feed.reportText": "Raporo yawe igera ku ikipe ya Parley kugira ngo isuzumwe. Nyir’umuyoboro ntabwirwa uwayitanze.",
  "feed.reportSend": "Tanga raporo",
  "feed.reported": "Murakoze. Raporo yawe yoherejwe.",
  "feed.followed": "Ukurikiye {name}",
  "feed.unfollowed": "Wareze gukurikira {name}",
  "feed.muted": "Amajwi ya {name} yafunzwe",
  "feed.unmuted": "Amajwi ya {name} yafunguwe",
  "post.picture": "Ifoto ya {name}",
  "post.addReaction": "Ongeraho icyiyumvo",
  "post.chooseReaction": "Hitamo icyiyumvo",
  "composer.placeholder": "Andika icyo ushyiraho",
  "composer.attach": "Omekaho ifoto",
  "composer.remove": "Kuraho ifoto",
  "composer.post": "Shyiraho",
  "composer.posting": "Birimo gushyiraho…",
  "create.title": "Kora umuyoboro",
  "create.name": "Izina ry’umuyoboro",
  "create.description": "Ibisobanuro (si ngombwa)",
  "create.visibility": "Ni nde ushobora kuwubona",
  "create.discoverable": "Ushobora gushakishwa",
  "create.discoverableText": "Ugaragara muri Shakisha ku bantu bose bari kuri Parley.",
  "create.linkOnly": "Umurongo w’ubutumire gusa",
  "create.linkOnlyText": "Abafite umurongo gusa ni bo bawubona.",
  "create.note": "Umuntu wese ukurikira uyu muyoboro ashobora gusoma ibyashyizweho. Ibyashyizweho ntibirindwa kuva ku ruhande rumwe kugeza ku rundi nk’ibiganiro.",
  "create.submit": "Kora",
  "create.creating": "Birimo gukorwa…",
  "create.ready": "{name} yiteguye",
  "post.menu": "Ibikubiye mu byashyizweho",
  "post.edit": "Hindura",
  "post.editTitle": "Hindura icyashyizweho",
  "post.editNote": "Abakurikira babona ko cyahinduwe.",
  "post.edited": "Icyashyizweho cyavuguruwe",
  "post.editedAt": "Cyahinduwe · {time}",
  "post.deleteTitle": "Usiba icyo cyashyizweho?",
  "post.deleteText": "Gikurwaho ku bantu bose bakurikira uyu muyoboro, hamwe n’ibyiyumvo byacyo.",
  "post.deleted": "Icyashyizweho cyasibwe",
  "post.copied": "Byakopiwe",
  "post.views_one": "Cyarebwe n’umukurikira {count}",
  "post.views_other": "Cyarebwe n’abakurikira {count}",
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

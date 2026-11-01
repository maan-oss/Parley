import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const fil: Translation<typeof en> = {
  "navLabel": "Mga channel",
  "title": "Mga channel",
  "create": "Gumawa ng channel",
  "filter": "I-filter ang mga channel",
  "following": "Sinusundan",
  "discover": "Tumuklas",
  "followingEmpty": "Dito lalabas ang mga channel na sinusundan mo.",
  "discoverEmpty": "Wala pang channel na matutuklasan.",
  "noMatch": "Walang channel na tumutugma sa “{query}”.",
  "noPosts": "Wala pang post",
  "picture": "Larawan",
  "unread": "Mga bagong post",
  "muted": "Naka-mute",
  "followers_one": "{count} tagasunod",
  "followers_other": "{count} tagasunod",
  "follow": "Sundan",
  "emptyTitle": "Walang bukas na channel",
  "emptyText": "Ang channel ay isang feed na sinusundan ng mga tao para mabasa ang ipino-post mo. Pumili ng isa sa kaliwa, o gumawa ng sarili mo.",
  "feed.ownerTag": "Ang channel mo",
  "feed.unfollow": "Huwag nang sundan",
  "feed.mute": "I-mute ang channel",
  "feed.unmute": "I-unmute ang channel",
  "feed.more": "Higit pa",
  "feed.copyLink": "Kopyahin ang link",
  "feed.linkCopied": "Nakopya ang link",
  "feed.linkFailed": "Hindi makopya ang link. Kopyahin ito mula sa address bar.",
  "feed.report": "I-report ang channel",
  "feed.followHint": "Sundan ang channel na ito para mabasa ang mga post nito.",
  "feed.emptyOwner": "Wala pang nai-post. Makikita rito ng mga sumusunod sa channel na ito ang ipo-post mo.",
  "feed.emptyFollower": "Wala pang nai-post.",
  "feed.missingTitle": "Hindi nakita ang channel",
  "feed.missingText": "Tingnan ang link, o pumili ng ibang channel.",
  "feed.unfollowTitle": "Huwag nang sundan ang {name}?",
  "feed.unfollowText": "Hindi mo makikita ang mga post nito hanggang sa sundan mo ulit ito.",
  "feed.reportTitle": "I-report ang {name}?",
  "feed.reportText": "Mapupunta ang report mo sa team ng Parley para suriin. Hindi sasabihin sa may-ari ng channel kung sino ang nagpadala nito.",
  "feed.reportSend": "I-report",
  "feed.reported": "Salamat. Naipadala na ang report mo.",
  "feed.followed": "Sinusundan na ang {name}",
  "feed.unfollowed": "Hindi mo na sinusundan ang {name}",
  "feed.muted": "Na-mute ang {name}",
  "feed.unmuted": "Na-unmute ang {name}",
  "post.picture": "Larawan mula sa {name}",
  "post.addReaction": "Magdagdag ng reaksyon",
  "post.chooseReaction": "Pumili ng reaksyon",
  "composer.placeholder": "Magsulat ng post",
  "composer.attach": "Mag-attach ng larawan",
  "composer.remove": "Alisin ang larawan",
  "composer.post": "I-post",
  "composer.posting": "Nagpo-post…",
  "create.title": "Gumawa ng channel",
  "create.name": "Pangalan ng channel",
  "create.description": "Paglalarawan (opsyonal)",
  "create.visibility": "Sino ang makakahanap nito",
  "create.discoverable": "Matutuklasan",
  "create.discoverableText": "Lalabas sa Tumuklas para sa lahat sa Parley.",
  "create.linkOnly": "Invite link lang",
  "create.linkOnlyText": "Ang mga may link lang ang makakahanap nito.",
  "create.note": "Mababasa ng sinumang sumusunod sa channel na ito ang mga post nito. Hindi end-to-end encrypted ang mga post, gaya ng mga chat.",
  "create.submit": "Gumawa",
  "create.creating": "Ginagawa…",
  "create.ready": "Handa na ang {name}",
  "post.menu": "Mga opsyon sa post",
  "post.edit": "I-edit",
  "post.editTitle": "I-edit ang post",
  "post.editNote": "Makikita ng mga tagasunod na na-edit ito.",
  "post.edited": "Na-update ang post",
  "post.editedAt": "Na-edit · {time}",
  "post.deleteTitle": "Burahin ang post na ito?",
  "post.deleteText": "Aalisin ito para sa lahat ng sumusunod sa channel na ito, kasama ang mga reaksyon nito.",
  "post.deleted": "Binura ang post",
  "post.copied": "Nakopya",
  "post.views_one": "Nakita ng {count} tagasunod",
  "post.views_other": "Nakita ng {count} tagasunod",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const zhCN: Translation<typeof en> = {
  "navLabel": "频道",
  "title": "频道",
  "create": "创建频道",
  "filter": "筛选频道",
  "following": "已关注",
  "discover": "发现",
  "followingEmpty": "你关注的频道会显示在这里。",
  "discoverEmpty": "暂时还没有可发现的频道。",
  "noMatch": "没有与“{query}”匹配的频道。",
  "noPosts": "还没有帖子",
  "picture": "图片",
  "unread": "新帖子",
  "muted": "已静音",
  "followers_one": "{count} 位关注者",
  "followers_other": "{count} 位关注者",
  "follow": "关注",
  "emptyTitle": "未打开频道",
  "emptyText": "频道是一种信息流，大家关注后即可阅读你发布的内容。在左侧选择一个频道，或创建你自己的频道。",
  "feed.ownerTag": "你的频道",
  "feed.unfollow": "取消关注",
  "feed.mute": "将频道静音",
  "feed.unmute": "取消频道静音",
  "feed.more": "更多",
  "feed.copyLink": "复制链接",
  "feed.linkCopied": "链接已复制",
  "feed.linkFailed": "无法复制链接。请从地址栏复制。",
  "feed.report": "举报频道",
  "feed.followHint": "关注此频道即可阅读其帖子。",
  "feed.emptyOwner": "还没有发布任何内容。关注此频道的人会看到你在这里发布的内容。",
  "feed.emptyFollower": "还没有发布任何内容。",
  "feed.missingTitle": "未找到频道",
  "feed.missingText": "请检查链接，或选择其他频道。",
  "feed.unfollowTitle": "要取消关注 {name} 吗？",
  "feed.unfollowText": "重新关注之前，你将看不到它的帖子。",
  "feed.reportTitle": "要举报 {name} 吗？",
  "feed.reportText": "你的举报将发送给 Parley 团队审核。频道所有者不会得知举报人是谁。",
  "feed.reportSend": "举报",
  "feed.reported": "谢谢，你的举报已发送。",
  "feed.followed": "已关注 {name}",
  "feed.unfollowed": "已取消关注 {name}",
  "feed.muted": "已将 {name} 静音",
  "feed.unmuted": "已取消 {name} 的静音",
  "post.picture": "来自 {name} 的图片",
  "post.addReaction": "添加回应",
  "post.chooseReaction": "选择回应",
  "composer.placeholder": "写帖子",
  "composer.attach": "添加图片",
  "composer.remove": "移除图片",
  "composer.post": "发布",
  "composer.posting": "正在发布…",
  "create.title": "创建频道",
  "create.name": "频道名称",
  "create.description": "简介（可选）",
  "create.visibility": "谁可以找到它",
  "create.discoverable": "可被发现",
  "create.discoverableText": "在 Parley 所有人的“发现”中显示。",
  "create.linkOnly": "仅限邀请链接",
  "create.linkOnlyText": "只有拥有链接的人才能找到它。",
  "create.note": "关注此频道的任何人都能阅读其帖子。帖子不像聊天那样经过端到端加密。",
  "create.submit": "创建",
  "create.creating": "正在创建…",
  "create.ready": "{name} 已创建好",
  "post.menu": "帖子选项",
  "post.edit": "编辑",
  "post.editTitle": "编辑帖子",
  "post.editNote": "关注者会看到它已被编辑。",
  "post.edited": "帖子已更新",
  "post.editedAt": "已编辑 · {time}",
  "post.deleteTitle": "删除这条帖子？",
  "post.deleteText": "它会连同表情回应一起从所有关注者处移除。",
  "post.deleted": "帖子已删除",
  "post.copied": "已复制",
  "post.views_one": "{count} 位关注者已看过",
  "post.views_other": "{count} 位关注者已看过",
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

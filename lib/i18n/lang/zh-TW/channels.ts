import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const zhTW: Translation<typeof en> = {
  "navLabel": "頻道",
  "title": "頻道",
  "create": "建立頻道",
  "filter": "篩選頻道",
  "following": "追蹤中",
  "discover": "探索",
  "followingEmpty": "你追蹤的頻道會顯示在這裡。",
  "discoverEmpty": "目前還沒有可探索的頻道。",
  "noMatch": "沒有符合「{query}」的頻道。",
  "noPosts": "還沒有貼文",
  "picture": "圖片",
  "unread": "新貼文",
  "muted": "已靜音",
  "followers_one": "{count} 位追蹤者",
  "followers_other": "{count} 位追蹤者",
  "follow": "追蹤",
  "emptyTitle": "未開啟任何頻道",
  "emptyText": "頻道讓大家追蹤並閱讀你發佈的內容。請從左側選擇一個頻道，或建立你自己的頻道。",
  "feed.ownerTag": "你的頻道",
  "feed.unfollow": "取消追蹤",
  "feed.mute": "將頻道靜音",
  "feed.unmute": "取消頻道靜音",
  "feed.more": "更多",
  "feed.copyLink": "複製連結",
  "feed.linkCopied": "已複製連結",
  "feed.linkFailed": "無法複製連結。請從網址列複製。",
  "feed.report": "檢舉頻道",
  "feed.followHint": "追蹤此頻道即可閱讀其貼文。",
  "feed.emptyOwner": "還沒有發佈任何內容。追蹤此頻道的人會在這裡看到你發佈的內容。",
  "feed.emptyFollower": "還沒有發佈任何內容。",
  "feed.missingTitle": "找不到頻道",
  "feed.missingText": "請檢查連結，或選擇其他頻道。",
  "feed.unfollowTitle": "要取消追蹤 {name} 嗎？",
  "feed.unfollowText": "在你再次追蹤之前，將不會看到其貼文。",
  "feed.reportTitle": "要檢舉 {name} 嗎？",
  "feed.reportText": "你的檢舉會交由 Parley 團隊審查。頻道擁有者不會知道是誰檢舉的。",
  "feed.reportSend": "檢舉",
  "feed.reported": "謝謝。你的檢舉已送出。",
  "feed.followed": "已追蹤 {name}",
  "feed.unfollowed": "已取消追蹤 {name}",
  "feed.muted": "已將 {name} 靜音",
  "feed.unmuted": "已取消 {name} 的靜音",
  "post.picture": "{name} 的圖片",
  "post.addReaction": "新增回應",
  "post.chooseReaction": "選擇回應",
  "composer.placeholder": "撰寫貼文",
  "composer.attach": "附加圖片",
  "composer.remove": "移除圖片",
  "composer.post": "發佈",
  "composer.posting": "發佈中…",
  "create.title": "建立頻道",
  "create.name": "頻道名稱",
  "create.description": "說明（選填）",
  "create.visibility": "誰能找到",
  "create.discoverable": "可被探索",
  "create.discoverableText": "所有 Parley 使用者都能在「探索」中看到。",
  "create.linkOnly": "僅限邀請連結",
  "create.linkOnlyText": "只有擁有連結的人才能找到。",
  "create.note": "任何追蹤此頻道的人都能閱讀其貼文。貼文不像聊天那樣採用端對端加密。",
  "create.submit": "建立",
  "create.creating": "建立中…",
  "create.ready": "{name} 已準備就緒",
  "post.menu": "貼文選項",
  "post.edit": "編輯",
  "post.editTitle": "編輯貼文",
  "post.editNote": "追蹤者會看到此貼文已編輯。",
  "post.edited": "貼文已更新",
  "post.editedAt": "已編輯 · {time}",
  "post.deleteTitle": "要刪除這則貼文嗎？",
  "post.deleteText": "所有追蹤此頻道的人都將看不到這則貼文及其回應。",
  "post.deleted": "貼文已刪除",
  "post.copied": "已複製",
  "post.views_one": "{count} 位追蹤者已查看",
  "post.views_other": "{count} 位追蹤者已查看",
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

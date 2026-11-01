import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ja: Translation<typeof en> = {
  "navLabel": "チャンネル",
  "title": "チャンネル",
  "create": "チャンネルを作成",
  "filter": "チャンネルを絞り込む",
  "following": "フォロー中",
  "discover": "見つける",
  "followingEmpty": "フォローしたチャンネルがここに表示されます。",
  "discoverEmpty": "見つけられるチャンネルはまだありません。",
  "noMatch": "「{query}」に一致するチャンネルはありません。",
  "noPosts": "まだ投稿はありません",
  "picture": "画像",
  "unread": "新しい投稿",
  "muted": "ミュート中",
  "followers_one": "フォロワー {count}人",
  "followers_other": "フォロワー {count}人",
  "follow": "フォロー",
  "emptyTitle": "チャンネルが開かれていません",
  "emptyText": "チャンネルは、あなたの投稿を読むために人々がフォローするフィードです。左から選ぶか、自分で作成してください。",
  "feed.ownerTag": "あなたのチャンネル",
  "feed.unfollow": "フォロー解除",
  "feed.mute": "チャンネルをミュート",
  "feed.unmute": "チャンネルのミュートを解除",
  "feed.more": "その他",
  "feed.copyLink": "リンクをコピー",
  "feed.linkCopied": "リンクをコピーしました",
  "feed.linkFailed": "リンクをコピーできませんでした。アドレスバーからコピーしてください。",
  "feed.report": "チャンネルを報告",
  "feed.followHint": "投稿を読むには、このチャンネルをフォローしてください。",
  "feed.emptyOwner": "まだ何も投稿されていません。ここに投稿した内容は、このチャンネルのフォロワーに表示されます。",
  "feed.emptyFollower": "まだ何も投稿されていません。",
  "feed.missingTitle": "チャンネルが見つかりません",
  "feed.missingText": "リンクを確認するか、別のチャンネルを選んでください。",
  "feed.unfollowTitle": "{name}のフォローを解除しますか？",
  "feed.unfollowText": "もう一度フォローするまで、投稿は表示されなくなります。",
  "feed.reportTitle": "{name}を報告しますか？",
  "feed.reportText": "報告は Parley チームに送られ、確認されます。誰が報告したかは、チャンネルの所有者に知らされません。",
  "feed.reportSend": "報告",
  "feed.reported": "ありがとうございます。報告を送信しました。",
  "feed.followed": "{name}をフォローしました",
  "feed.unfollowed": "{name}のフォローを解除しました",
  "feed.muted": "{name}をミュートしました",
  "feed.unmuted": "{name}のミュートを解除しました",
  "post.picture": "{name}の画像",
  "post.addReaction": "リアクションを追加",
  "post.chooseReaction": "リアクションを選択",
  "composer.placeholder": "投稿を書く",
  "composer.attach": "画像を添付",
  "composer.remove": "画像を削除",
  "composer.post": "投稿",
  "composer.posting": "投稿しています…",
  "create.title": "チャンネルを作成",
  "create.name": "チャンネル名",
  "create.description": "説明（任意）",
  "create.visibility": "見つけられる人",
  "create.discoverable": "公開",
  "create.discoverableText": "Parley のすべての人の「見つける」に表示されます。",
  "create.linkOnly": "招待リンクのみ",
  "create.linkOnlyText": "リンクを知っている人だけが見つけられます。",
  "create.note": "このチャンネルをフォローしている人は誰でも投稿を読めます。投稿は、チャットのようなエンドツーエンド暗号化はされていません。",
  "create.submit": "作成",
  "create.creating": "作成しています…",
  "create.ready": "{name}の準備ができました",
  "post.menu": "投稿のオプション",
  "post.edit": "編集",
  "post.editTitle": "投稿を編集",
  "post.editNote": "編集されたことがフォロワーに表示されます。",
  "post.edited": "投稿を更新しました",
  "post.editedAt": "編集済み · {time}",
  "post.deleteTitle": "この投稿を削除しますか？",
  "post.deleteText": "このチャンネルのすべてのフォロワーから、リアクションと一緒に削除されます。",
  "post.deleted": "投稿を削除しました",
  "post.copied": "コピーしました",
  "post.views_one": "フォロワー {count}人が既読",
  "post.views_other": "フォロワー {count}人が既読",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ko: Translation<typeof en> = {
  "navLabel": "채널",
  "title": "채널",
  "create": "채널 만들기",
  "filter": "채널 필터",
  "following": "팔로우 중",
  "discover": "둘러보기",
  "followingEmpty": "팔로우한 채널이 여기에 표시돼요.",
  "discoverEmpty": "아직 둘러볼 채널이 없어요.",
  "noMatch": "‘{query}’와(과) 일치하는 채널이 없어요.",
  "noPosts": "아직 게시물이 없어요",
  "picture": "사진",
  "unread": "새 게시물",
  "muted": "음소거됨",
  "followers_one": "팔로워 {count}명",
  "followers_other": "팔로워 {count}명",
  "follow": "팔로우",
  "emptyTitle": "열린 채널이 없어요",
  "emptyText": "채널은 내가 올린 게시물을 사람들이 팔로우해서 읽는 피드예요. 왼쪽에서 채널을 고르거나 직접 만들어 보세요.",
  "feed.ownerTag": "내 채널",
  "feed.unfollow": "팔로우 취소",
  "feed.mute": "채널 음소거",
  "feed.unmute": "채널 음소거 해제",
  "feed.more": "더보기",
  "feed.copyLink": "링크 복사",
  "feed.linkCopied": "링크를 복사했어요",
  "feed.linkFailed": "링크를 복사하지 못했어요. 주소창에서 복사하세요.",
  "feed.report": "채널 신고",
  "feed.followHint": "게시물을 보려면 이 채널을 팔로우하세요.",
  "feed.emptyOwner": "아직 게시물이 없어요. 여기에 올리는 게시물은 이 채널의 팔로워에게 표시돼요.",
  "feed.emptyFollower": "아직 게시물이 없어요.",
  "feed.missingTitle": "채널을 찾을 수 없어요",
  "feed.missingText": "링크를 확인하거나 다른 채널을 선택하세요.",
  "feed.unfollowTitle": "{name} 팔로우를 취소할까요?",
  "feed.unfollowText": "다시 팔로우할 때까지 게시물이 표시되지 않아요.",
  "feed.reportTitle": "{name}을(를) 신고할까요?",
  "feed.reportText": "신고 내용은 Parley 팀이 검토해요. 채널 소유자에게는 누가 신고했는지 알리지 않아요.",
  "feed.reportSend": "신고",
  "feed.reported": "감사합니다. 신고가 접수됐어요.",
  "feed.followed": "{name} 팔로우 중",
  "feed.unfollowed": "{name} 팔로우를 취소했어요",
  "feed.muted": "{name}을(를) 음소거했어요",
  "feed.unmuted": "{name} 음소거를 해제했어요",
  "post.picture": "{name}님의 사진",
  "post.addReaction": "반응 추가",
  "post.chooseReaction": "반응 선택",
  "composer.placeholder": "게시물 작성",
  "composer.attach": "사진 첨부",
  "composer.remove": "사진 삭제",
  "composer.post": "게시",
  "composer.posting": "게시하는 중…",
  "create.title": "채널 만들기",
  "create.name": "채널 이름",
  "create.description": "설명(선택 사항)",
  "create.visibility": "검색 허용 범위",
  "create.discoverable": "공개",
  "create.discoverableText": "Parley의 모든 사용자에게 둘러보기에 표시돼요.",
  "create.linkOnly": "초대 링크로만",
  "create.linkOnlyText": "링크가 있는 사람만 찾을 수 있어요.",
  "create.note": "이 채널을 팔로우하는 사람은 누구나 게시물을 읽을 수 있어요. 게시물은 채팅처럼 종단간 암호화되지 않아요.",
  "create.submit": "만들기",
  "create.creating": "만드는 중…",
  "create.ready": "{name} 채널이 준비됐어요",
  "post.menu": "게시물 옵션",
  "post.edit": "수정",
  "post.editTitle": "게시물 수정",
  "post.editNote": "수정되었다는 표시가 팔로워에게 보입니다.",
  "post.edited": "게시물을 수정했습니다",
  "post.editedAt": "수정됨 · {time}",
  "post.deleteTitle": "이 게시물을 삭제할까요?",
  "post.deleteText": "이 채널의 모든 팔로워에게서 반응과 함께 삭제됩니다.",
  "post.deleted": "게시물을 삭제했습니다",
  "post.copied": "복사했습니다",
  "post.views_one": "팔로워 {count}명이 봄",
  "post.views_other": "팔로워 {count}명이 봄",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const tr: Translation<typeof en> = {
  "navLabel": "Kanallar",
  "title": "Kanallar",
  "create": "Kanal oluştur",
  "filter": "Kanalları filtrele",
  "following": "Takip edilenler",
  "discover": "Keşfet",
  "followingEmpty": "Takip ettiğiniz kanallar burada görünür.",
  "discoverEmpty": "Henüz keşfedilecek kanal yok.",
  "noMatch": "“{query}” ile eşleşen kanal yok.",
  "noPosts": "Henüz gönderi yok",
  "picture": "Resim",
  "unread": "Yeni gönderiler",
  "muted": "Sessizde",
  "followers_one": "{count} takipçi",
  "followers_other": "{count} takipçi",
  "follow": "Takip et",
  "emptyTitle": "Açık kanal yok",
  "emptyText": "Kanal, paylaştıklarınızı okumak için insanların takip ettiği bir akıştır. Soldan birini seçin ya da kendi kanalınızı oluşturun.",
  "feed.ownerTag": "Kanalınız",
  "feed.unfollow": "Takibi bırak",
  "feed.mute": "Kanalı sessize al",
  "feed.unmute": "Kanalın sesini aç",
  "feed.more": "Diğer",
  "feed.copyLink": "Bağlantıyı kopyala",
  "feed.linkCopied": "Bağlantı kopyalandı",
  "feed.linkFailed": "Bağlantı kopyalanamadı. Adres çubuğundan kopyalayın.",
  "feed.report": "Kanalı bildir",
  "feed.followHint": "Gönderilerini okumak için bu kanalı takip edin.",
  "feed.emptyOwner": "Henüz bir şey paylaşılmadı. Bu kanalı takip edenler, burada paylaştıklarınızı görür.",
  "feed.emptyFollower": "Henüz bir şey paylaşılmadı.",
  "feed.missingTitle": "Kanal bulunamadı",
  "feed.missingText": "Bağlantıyı kontrol edin ya da başka bir kanal seçin.",
  "feed.unfollowTitle": "{name} kanalı takipten çıkarılsın mı?",
  "feed.unfollowText": "Yeniden takip edene kadar gönderilerini görmezsiniz.",
  "feed.reportTitle": "{name} kanalı bildirilsin mi?",
  "feed.reportText": "Bildiriminiz incelenmek üzere Parley ekibine gider. Kanal sahibine bildirimi kimin gönderdiği söylenmez.",
  "feed.reportSend": "Bildir",
  "feed.reported": "Teşekkürler. Bildiriminiz gönderildi.",
  "feed.followed": "{name} kanalı takip ediliyor",
  "feed.unfollowed": "{name} kanalı takipten çıkarıldı",
  "feed.muted": "{name} kanalı sessize alındı",
  "feed.unmuted": "{name} kanalının sesi açıldı",
  "post.picture": "{name} tarafından paylaşılan resim",
  "post.addReaction": "Tepki ekle",
  "post.chooseReaction": "Bir tepki seçin",
  "composer.placeholder": "Bir gönderi yazın",
  "composer.attach": "Resim ekle",
  "composer.remove": "Resmi kaldır",
  "composer.post": "Paylaş",
  "composer.posting": "Paylaşılıyor…",
  "create.title": "Kanal oluştur",
  "create.name": "Kanal adı",
  "create.description": "Açıklama (isteğe bağlı)",
  "create.visibility": "Kimler bulabilir",
  "create.discoverable": "Keşfedilebilir",
  "create.discoverableText": "Parley’deki herkes için Keşfet’te görünür.",
  "create.linkOnly": "Yalnızca davet bağlantısıyla",
  "create.linkOnlyText": "Yalnızca bağlantıya sahip olanlar bulabilir.",
  "create.note": "Bu kanalı takip eden herkes gönderilerini okuyabilir. Gönderiler, sohbetler gibi uçtan uca şifreli değildir.",
  "create.submit": "Oluştur",
  "create.creating": "Oluşturuluyor…",
  "create.ready": "{name} kanalı hazır",
  "post.menu": "Gönderi seçenekleri",
  "post.edit": "Düzenle",
  "post.editTitle": "Gönderiyi düzenle",
  "post.editNote": "Takipçiler düzenlendiğini görür.",
  "post.edited": "Gönderi güncellendi",
  "post.editedAt": "Düzenlendi · {time}",
  "post.deleteTitle": "Bu gönderi silinsin mi?",
  "post.deleteText": "Bu kanalı takip eden herkes için tepkileriyle birlikte kaldırılır.",
  "post.deleted": "Gönderi silindi",
  "post.copied": "Kopyalandı",
  "post.views_one": "{count} takipçi gördü",
  "post.views_other": "{count} takipçi gördü",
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

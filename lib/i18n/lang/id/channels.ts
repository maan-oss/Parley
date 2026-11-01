import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const id: Translation<typeof en> = {
  "navLabel": "Saluran",
  "title": "Saluran",
  "create": "Buat saluran",
  "filter": "Filter saluran",
  "following": "Diikuti",
  "discover": "Jelajahi",
  "followingEmpty": "Saluran yang Anda ikuti akan muncul di sini.",
  "discoverEmpty": "Belum ada saluran untuk dijelajahi.",
  "noMatch": "Tidak ada saluran yang cocok dengan “{query}”.",
  "noPosts": "Belum ada postingan",
  "picture": "Gambar",
  "unread": "Postingan baru",
  "muted": "Dibisukan",
  "followers_one": "{count} pengikut",
  "followers_other": "{count} pengikut",
  "follow": "Ikuti",
  "emptyTitle": "Tidak ada saluran yang dibuka",
  "emptyText": "Saluran adalah feed yang diikuti orang untuk membaca postingan Anda. Pilih salah satu di sebelah kiri, atau buat saluran sendiri.",
  "feed.ownerTag": "Saluran Anda",
  "feed.unfollow": "Berhenti ikuti",
  "feed.mute": "Bisukan saluran",
  "feed.unmute": "Bunyikan saluran",
  "feed.more": "Lainnya",
  "feed.copyLink": "Salin tautan",
  "feed.linkCopied": "Tautan disalin",
  "feed.linkFailed": "Tautan tidak bisa disalin. Salin dari bilah alamat.",
  "feed.report": "Laporkan saluran",
  "feed.followHint": "Ikuti saluran ini untuk membaca postingannya.",
  "feed.emptyOwner": "Belum ada postingan. Orang yang mengikuti saluran ini akan melihat apa yang Anda posting di sini.",
  "feed.emptyFollower": "Belum ada yang diposting.",
  "feed.missingTitle": "Saluran tidak ditemukan",
  "feed.missingText": "Periksa tautannya, atau pilih saluran lain.",
  "feed.unfollowTitle": "Berhenti mengikuti {name}?",
  "feed.unfollowText": "Anda tidak akan melihat postingannya sampai Anda mengikutinya lagi.",
  "feed.reportTitle": "Laporkan {name}?",
  "feed.reportText": "Laporan Anda dikirim ke tim Parley untuk ditinjau. Pemilik saluran tidak diberi tahu siapa pengirimnya.",
  "feed.reportSend": "Laporkan",
  "feed.reported": "Terima kasih. Laporan Anda sudah dikirim.",
  "feed.followed": "Mengikuti {name}",
  "feed.unfollowed": "Berhenti mengikuti {name}",
  "feed.muted": "{name} dibisukan",
  "feed.unmuted": "{name} dibunyikan",
  "post.picture": "Gambar dari {name}",
  "post.addReaction": "Tambahkan reaksi",
  "post.chooseReaction": "Pilih reaksi",
  "composer.placeholder": "Tulis postingan",
  "composer.attach": "Lampirkan gambar",
  "composer.remove": "Hapus gambar",
  "composer.post": "Posting",
  "composer.posting": "Memposting…",
  "create.title": "Buat saluran",
  "create.name": "Nama saluran",
  "create.description": "Deskripsi (opsional)",
  "create.visibility": "Siapa yang bisa menemukannya",
  "create.discoverable": "Bisa ditemukan",
  "create.discoverableText": "Tampil di Jelajahi untuk semua orang di Parley.",
  "create.linkOnly": "Hanya dengan tautan undangan",
  "create.linkOnlyText": "Hanya orang yang punya tautannya yang bisa menemukannya.",
  "create.note": "Siapa pun yang mengikuti saluran ini bisa membaca postingannya. Postingan tidak dienkripsi secara end-to-end seperti chat.",
  "create.submit": "Buat",
  "create.creating": "Membuat…",
  "create.ready": "{name} sudah siap",
  "post.menu": "Opsi postingan",
  "post.edit": "Edit",
  "post.editTitle": "Edit postingan",
  "post.editNote": "Pengikut akan melihat bahwa postingan ini diedit.",
  "post.edited": "Postingan diperbarui",
  "post.editedAt": "Diedit · {time}",
  "post.deleteTitle": "Hapus postingan ini?",
  "post.deleteText": "Postingan akan dihapus untuk semua pengikut saluran ini, beserta reaksinya.",
  "post.deleted": "Postingan dihapus",
  "post.copied": "Disalin",
  "post.views_one": "Dilihat {count} pengikut",
  "post.views_other": "Dilihat {count} pengikut",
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

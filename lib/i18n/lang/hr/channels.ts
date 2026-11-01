import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const hr: Translation<typeof en> = {
  "navLabel": "Kanali",
  "title": "Kanali",
  "create": "Stvori kanal",
  "filter": "Filtriraj kanale",
  "following": "Pratim",
  "discover": "Otkrij",
  "followingEmpty": "Ovdje će se prikazivati kanali koje pratite.",
  "discoverEmpty": "Još nema kanala za otkrivanje.",
  "noMatch": "Nijedan kanal ne odgovara upitu „{query}“.",
  "noPosts": "Još nema objava",
  "picture": "Slika",
  "unread": "Nove objave",
  "muted": "Utišano",
  "followers_one": "{count} pratitelj",
  "followers_other": "{count} pratitelja",
  "followers_few": "{count} pratitelja",
  "follow": "Prati",
  "emptyTitle": "Nijedan kanal nije otvoren",
  "emptyText": "Kanal je tok objava koji ljudi prate kako bi čitali što objavljujete. Odaberite jedan s lijeve strane ili napravite svoj.",
  "feed.ownerTag": "Vaš kanal",
  "feed.unfollow": "Prestani pratiti",
  "feed.mute": "Utišaj kanal",
  "feed.unmute": "Uključi zvuk kanala",
  "feed.more": "Više",
  "feed.copyLink": "Kopiraj poveznicu",
  "feed.linkCopied": "Poveznica kopirana",
  "feed.linkFailed": "Poveznicu nije bilo moguće kopirati. Kopirajte je iz adresne trake.",
  "feed.report": "Prijavi kanal",
  "feed.followHint": "Pratite ovaj kanal da biste čitali njegove objave.",
  "feed.emptyOwner": "Još ništa nije objavljeno. Ljudi koji prate ovaj kanal vidjet će ovdje ono što objavite.",
  "feed.emptyFollower": "Još ništa nije objavljeno.",
  "feed.missingTitle": "Kanal nije pronađen",
  "feed.missingText": "Provjerite poveznicu ili odaberite drugi kanal.",
  "feed.unfollowTitle": "Prestati pratiti kanal {name}?",
  "feed.unfollowText": "Nećete vidjeti njegove objave dok ga ponovo ne počnete pratiti.",
  "feed.reportTitle": "Prijaviti kanal {name}?",
  "feed.reportText": "Vaša prijava ide timu Parleyja na pregled. Vlasnik kanala neće saznati tko je poslao prijavu.",
  "feed.reportSend": "Prijavi",
  "feed.reported": "Hvala. Vaša je prijava poslana.",
  "feed.followed": "Pratite {name}",
  "feed.unfollowed": "Više ne pratite {name}",
  "feed.muted": "Utišano: {name}",
  "feed.unmuted": "Zvuk uključen: {name}",
  "post.picture": "Slika: {name}",
  "post.addReaction": "Dodaj reakciju",
  "post.chooseReaction": "Odaberite reakciju",
  "composer.placeholder": "Napišite objavu",
  "composer.attach": "Priložite sliku",
  "composer.remove": "Ukloni sliku",
  "composer.post": "Objavi",
  "composer.posting": "Objavljivanje…",
  "create.title": "Stvori kanal",
  "create.name": "Naziv kanala",
  "create.description": "Opis (nije obavezno)",
  "create.visibility": "Tko ga može pronaći",
  "create.discoverable": "Može se otkriti",
  "create.discoverableText": "Prikazuje se u dijelu Otkrij svima na Parleyju.",
  "create.linkOnly": "Samo poveznica za pozivnicu",
  "create.linkOnlyText": "Pronaći ga mogu samo osobe koje imaju poveznicu.",
  "create.note": "Svatko tko prati ovaj kanal može čitati njegove objave. Objave nisu šifrirane od kraja do kraja kao razgovori.",
  "create.submit": "Stvori",
  "create.creating": "Stvaranje…",
  "create.ready": "Kanal {name} je spreman",
  "post.menu": "Opcije objave",
  "post.edit": "Uredi",
  "post.editTitle": "Uredi objavu",
  "post.editNote": "Pratitelji vide da je objava uređena.",
  "post.edited": "Objava ažurirana",
  "post.editedAt": "Uređeno · {time}",
  "post.deleteTitle": "Izbrisati ovu objavu?",
  "post.deleteText": "Uklanja se za sve koji prate ovaj kanal, zajedno s reakcijama.",
  "post.deleted": "Objava izbrisana",
  "post.copied": "Kopirano",
  "post.views_one": "Vidio {count} pratitelj",
  "post.views_other": "Vidjelo {count} pratitelja",
  "post.views_few": "Vidjela {count} pratitelja",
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

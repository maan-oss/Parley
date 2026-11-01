import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const lt: Translation<typeof en> = {
  "navLabel": "Kanalai",
  "title": "Kanalai",
  "create": "Sukurti kanalą",
  "filter": "Filtruoti kanalus",
  "following": "Sekami",
  "discover": "Atrasti",
  "followingEmpty": "Čia atsiras kanalai, kuriuos sekate.",
  "discoverEmpty": "Kol kas nėra kanalų, kuriuos būtų galima atrasti.",
  "noMatch": "Nė vienas kanalas neatitinka „{query}“.",
  "noPosts": "Įrašų dar nėra",
  "picture": "Paveikslėlis",
  "unread": "Nauji įrašai",
  "muted": "Nutildyta",
  "followers_one": "{count} sekėjas",
  "followers_other": "{count} sekėjų",
  "followers_few": "{count} sekėjai",
  "followers_many": "{count} sekėjo",
  "follow": "Sekti",
  "emptyTitle": "Nėra atidaryto kanalo",
  "emptyText": "Kanalas yra srautas, kurį žmonės seka, kad skaitytų tai, ką skelbiate. Pasirinkite vieną kairėje arba sukurkite savo.",
  "feed.ownerTag": "Jūsų kanalas",
  "feed.unfollow": "Nustoti sekti",
  "feed.mute": "Nutildyti kanalą",
  "feed.unmute": "Įjungti kanalo garsą",
  "feed.more": "Daugiau",
  "feed.copyLink": "Kopijuoti nuorodą",
  "feed.linkCopied": "Nuoroda nukopijuota",
  "feed.linkFailed": "Nepavyko nukopijuoti nuorodos. Nukopijuokite ją iš adreso juostos.",
  "feed.report": "Pranešti apie kanalą",
  "feed.followHint": "Sekite šį kanalą, kad galėtumėte skaityti jo įrašus.",
  "feed.emptyOwner": "Dar nieko nepaskelbta. Šio kanalo sekėjai čia matys tai, ką paskelbsite.",
  "feed.emptyFollower": "Dar nieko nepaskelbta.",
  "feed.missingTitle": "Kanalas nerastas",
  "feed.missingText": "Patikrinkite nuorodą arba pasirinkite kitą kanalą.",
  "feed.unfollowTitle": "Nustoti sekti kanalą {name}?",
  "feed.unfollowText": "Nematysite jo įrašų, kol vėl pradėsite jį sekti.",
  "feed.reportTitle": "Pranešti apie kanalą {name}?",
  "feed.reportText": "Jūsų pranešimas pateikiamas Parley komandai peržiūrėti. Kanalo savininkui nesakoma, kas jį išsiuntė.",
  "feed.reportSend": "Pranešti",
  "feed.reported": "Ačiū. Jūsų pranešimas išsiųstas.",
  "feed.followed": "Sekate kanalą {name}",
  "feed.unfollowed": "Nebesekate kanalo {name}",
  "feed.muted": "Kanalas {name} nutildytas",
  "feed.unmuted": "Kanalo {name} garsas įjungtas",
  "post.picture": "Paveikslėlis iš {name}",
  "post.addReaction": "Pridėti reakciją",
  "post.chooseReaction": "Pasirinkti reakciją",
  "composer.placeholder": "Parašykite įrašą",
  "composer.attach": "Pridėti paveikslėlį",
  "composer.remove": "Pašalinti paveikslėlį",
  "composer.post": "Skelbti",
  "composer.posting": "Skelbiama…",
  "create.title": "Sukurti kanalą",
  "create.name": "Kanalo pavadinimas",
  "create.description": "Aprašas (neprivaloma)",
  "create.visibility": "Kas gali jį rasti",
  "create.discoverable": "Randamas",
  "create.discoverableText": "Rodomas skiltyje „Atrasti“ visiems Parley naudotojams.",
  "create.linkOnly": "Tik su kvietimo nuoroda",
  "create.linkOnlyText": "Rasti jį gali tik turintys nuorodą.",
  "create.note": "Kiekvienas, sekantis šį kanalą, gali skaityti jo įrašus. Įrašai nėra šifruojami nuo galo iki galo kaip pokalbiai.",
  "create.submit": "Sukurti",
  "create.creating": "Kuriama…",
  "create.ready": "Kanalas {name} paruoštas",
  "post.menu": "Įrašo parinktys",
  "post.edit": "Redaguoti",
  "post.editTitle": "Redaguoti įrašą",
  "post.editNote": "Sekėjai mato, kad jis redaguotas.",
  "post.edited": "Įrašas atnaujintas",
  "post.editedAt": "Redaguota · {time}",
  "post.deleteTitle": "Ištrinti šį įrašą?",
  "post.deleteText": "Jis pašalinamas visiems, kurie seka šį kanalą, kartu su reakcijomis.",
  "post.deleted": "Įrašas ištrintas",
  "post.copied": "Nukopijuota",
  "post.views_one": "Matė {count} sekėjas",
  "post.views_other": "Matė {count} sekėjų",
  "post.views_few": "Matė {count} sekėjai",
  "post.views_many": "Matė {count} sekėjo",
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

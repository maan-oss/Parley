import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const sl: Translation<typeof en> = {
  "navLabel": "Kanali",
  "title": "Kanali",
  "create": "Ustvari kanal",
  "filter": "Filtriraj kanale",
  "following": "Sledim",
  "discover": "Odkrij",
  "followingEmpty": "Tukaj se bodo prikazali kanali, ki jim sledite.",
  "discoverEmpty": "Za odkrivanje še ni kanalov.",
  "noMatch": "Noben kanal ne ustreza iskanju „{query}“.",
  "noPosts": "Še ni objav",
  "picture": "Slika",
  "unread": "Nove objave",
  "muted": "Utišano",
  "followers_one": "{count} sledilec",
  "followers_other": "{count} sledilcev",
  "followers_two": "{count} sledilca",
  "followers_few": "{count} sledilci",
  "follow": "Sledi",
  "emptyTitle": "Noben kanal ni odprt",
  "emptyText": "Kanal je tok objav, ki mu ljudje sledijo, da berejo, kar objavljate. Izberite enega na levi ali ustvarite svojega.",
  "feed.ownerTag": "Vaš kanal",
  "feed.unfollow": "Prenehaj slediti",
  "feed.mute": "Utišaj kanal",
  "feed.unmute": "Vklopi zvok kanala",
  "feed.more": "Več",
  "feed.copyLink": "Kopiraj povezavo",
  "feed.linkCopied": "Povezava kopirana",
  "feed.linkFailed": "Povezave ni bilo mogoče kopirati. Kopirajte jo iz naslovne vrstice.",
  "feed.report": "Prijavi kanal",
  "feed.followHint": "Sledite temu kanalu, da boste brali njegove objave.",
  "feed.emptyOwner": "Še ni objav. Ljudje, ki sledijo temu kanalu, bodo tukaj videli, kar objavite.",
  "feed.emptyFollower": "Še ni nič objavljeno.",
  "feed.missingTitle": "Kanala ni mogoče najti",
  "feed.missingText": "Preverite povezavo ali izberite drug kanal.",
  "feed.unfollowTitle": "Želite prenehati slediti kanalu {name}?",
  "feed.unfollowText": "Njegovih objav ne boste videli, dokler mu ne boste znova sledili.",
  "feed.reportTitle": "Želite prijaviti kanal {name}?",
  "feed.reportText": "Vaša prijava gre v pregled ekipi Parley. Lastnik kanala ne izve, kdo jo je poslal.",
  "feed.reportSend": "Prijavi",
  "feed.reported": "Hvala. Vaša prijava je poslana.",
  "feed.followed": "Sledite: {name}",
  "feed.unfollowed": "Ne sledite več: {name}",
  "feed.muted": "Utišano: {name}",
  "feed.unmuted": "Zvok vklopljen: {name}",
  "post.picture": "Slika: {name}",
  "post.addReaction": "Dodaj odziv",
  "post.chooseReaction": "Izberite odziv",
  "composer.placeholder": "Napišite objavo",
  "composer.attach": "Priložite sliko",
  "composer.remove": "Odstrani sliko",
  "composer.post": "Objavi",
  "composer.posting": "Objavljanje…",
  "create.title": "Ustvari kanal",
  "create.name": "Ime kanala",
  "create.description": "Opis (neobvezno)",
  "create.visibility": "Kdo ga lahko najde",
  "create.discoverable": "Mogoče odkriti",
  "create.discoverableText": "Prikaže se v razdelku Odkrij vsem v Parleyju.",
  "create.linkOnly": "Samo povezava za povabilo",
  "create.linkOnlyText": "Najdejo ga lahko samo osebe s povezavo.",
  "create.note": "Vsak, ki sledi temu kanalu, lahko bere njegove objave. Objave niso šifrirane od konca do konca kot klepeti.",
  "create.submit": "Ustvari",
  "create.creating": "Ustvarjanje…",
  "create.ready": "Kanal {name} je pripravljen",
  "post.menu": "Možnosti objave",
  "post.edit": "Uredi",
  "post.editTitle": "Uredi objavo",
  "post.editNote": "Sledilci vidijo, da je bila objava urejena.",
  "post.edited": "Objava posodobljena",
  "post.editedAt": "Urejeno · {time}",
  "post.deleteTitle": "Želite izbrisati to objavo?",
  "post.deleteText": "Odstranjena bo za vse, ki sledijo temu kanalu, skupaj z odzivi.",
  "post.deleted": "Objava izbrisana",
  "post.copied": "Kopirano",
  "post.views_one": "Ogledal si je {count} sledilec",
  "post.views_other": "Ogledalo si je {count} sledilcev",
  "post.views_two": "Ogledala sta si {count} sledilca",
  "post.views_few": "Ogledali so si {count} sledilci",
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

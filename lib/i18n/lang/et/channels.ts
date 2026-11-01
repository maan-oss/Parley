import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const et: Translation<typeof en> = {
  "navLabel": "Kanalid",
  "title": "Kanalid",
  "create": "Loo kanal",
  "filter": "Filtreeri kanaleid",
  "following": "Jälgitavad",
  "discover": "Avasta",
  "followingEmpty": "Siin kuvatakse kanalid, mida jälgite.",
  "discoverEmpty": "Avastamiseks pole veel ühtegi kanalit.",
  "noMatch": "Ükski kanal ei vasta päringule „{query}“.",
  "noPosts": "Postitusi pole veel",
  "picture": "Pilt",
  "unread": "Uued postitused",
  "muted": "Vaigistatud",
  "followers_one": "{count} jälgija",
  "followers_other": "{count} jälgijat",
  "follow": "Jälgi",
  "emptyTitle": "Ühtegi kanalit pole avatud",
  "emptyText": "Kanal on voog, mida inimesed jälgivad, et lugeda, mida te postitate. Valige vasakul üks või looge enda oma.",
  "feed.ownerTag": "Teie kanal",
  "feed.unfollow": "Lõpeta jälgimine",
  "feed.mute": "Vaigista kanal",
  "feed.unmute": "Tühista kanali vaigistus",
  "feed.more": "Veel",
  "feed.copyLink": "Kopeeri link",
  "feed.linkCopied": "Link kopeeritud",
  "feed.linkFailed": "Linki ei õnnestunud kopeerida. Kopeerige see aadressiribalt.",
  "feed.report": "Teata kanalist",
  "feed.followHint": "Jälgige seda kanalit, et lugeda selle postitusi.",
  "feed.emptyOwner": "Midagi pole veel postitatud. Selle kanali jälgijad näevad siin seda, mida postitate.",
  "feed.emptyFollower": "Midagi pole veel postitatud.",
  "feed.missingTitle": "Kanalit ei leitud",
  "feed.missingText": "Kontrollige linki või valige mõni teine kanal.",
  "feed.unfollowTitle": "Kas lõpetada kanali {name} jälgimine?",
  "feed.unfollowText": "Te ei näe selle postitusi enne, kui hakkate seda uuesti jälgima.",
  "feed.reportTitle": "Kas teatada kanalist {name}?",
  "feed.reportText": "Teie teade läheb ülevaatamiseks Parley meeskonnale. Kanali omanikule ei öelda, kes selle saatis.",
  "feed.reportSend": "Teata",
  "feed.reported": "Aitäh. Teie teade on saadetud.",
  "feed.followed": "Jälgite kanalit {name}",
  "feed.unfollowed": "Kanali {name} jälgimine lõpetatud",
  "feed.muted": "Kanal {name} vaigistatud",
  "feed.unmuted": "Kanali {name} vaigistus tühistatud",
  "post.picture": "Pilt kanalilt {name}",
  "post.addReaction": "Lisa reaktsioon",
  "post.chooseReaction": "Vali reaktsioon",
  "composer.placeholder": "Kirjuta postitus",
  "composer.attach": "Lisa pilt",
  "composer.remove": "Eemalda pilt",
  "composer.post": "Postita",
  "composer.posting": "Postitamine…",
  "create.title": "Loo kanal",
  "create.name": "Kanali nimi",
  "create.description": "Kirjeldus (valikuline)",
  "create.visibility": "Kes selle leida saab",
  "create.discoverable": "Leitav",
  "create.discoverableText": "Kuvatakse jaotises Avasta kõigile Parley kasutajatele.",
  "create.linkOnly": "Ainult kutselink",
  "create.linkOnlyText": "Selle leiavad ainult need, kellel on link.",
  "create.note": "Igaüks, kes seda kanalit jälgib, saab selle postitusi lugeda. Postitused ei ole otsast-lõpuni krüptitud nagu vestlused.",
  "create.submit": "Loo",
  "create.creating": "Loomine…",
  "create.ready": "{name} on valmis",
  "post.menu": "Postituse valikud",
  "post.edit": "Muuda",
  "post.editTitle": "Muuda postitust",
  "post.editNote": "Jälgijad näevad, et seda on muudetud.",
  "post.edited": "Postitus uuendatud",
  "post.editedAt": "Muudetud · {time}",
  "post.deleteTitle": "Kas kustutada see postitus?",
  "post.deleteText": "See eemaldatakse kõigilt, kes seda kanalit jälgivad, koos reaktsioonidega.",
  "post.deleted": "Postitus kustutatud",
  "post.copied": "Kopeeritud",
  "post.views_one": "Nähtud {count} jälgija poolt",
  "post.views_other": "Nähtud {count} jälgija poolt",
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

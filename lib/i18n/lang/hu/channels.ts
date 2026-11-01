import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const hu: Translation<typeof en> = {
  "navLabel": "Csatornák",
  "title": "Csatornák",
  "create": "Csatorna létrehozása",
  "filter": "Csatornák szűrése",
  "following": "Követett",
  "discover": "Felfedezés",
  "followingEmpty": "Az Ön által követett csatornák itt jelennek meg.",
  "discoverEmpty": "Még nincs felfedezhető csatorna.",
  "noMatch": "Egyetlen csatorna sem egyezik a következővel: „{query}”.",
  "noPosts": "Még nincs bejegyzés",
  "picture": "Kép",
  "unread": "Új bejegyzések",
  "muted": "Némítva",
  "followers_one": "{count} követő",
  "followers_other": "{count} követő",
  "follow": "Követés",
  "emptyTitle": "Nincs megnyitott csatorna",
  "emptyText": "A csatorna egy hírfolyam, amelyet az emberek azért követnek, hogy elolvassák, amit Ön közzétesz. Válasszon egyet a bal oldalon, vagy hozzon létre egy sajátot.",
  "feed.ownerTag": "Az Ön csatornája",
  "feed.unfollow": "Követés megszüntetése",
  "feed.mute": "Csatorna némítása",
  "feed.unmute": "Csatorna némításának feloldása",
  "feed.more": "Továbbiak",
  "feed.copyLink": "Hivatkozás másolása",
  "feed.linkCopied": "Hivatkozás másolva",
  "feed.linkFailed": "Nem sikerült másolni a hivatkozást. Másolja ki a címsorból.",
  "feed.report": "Csatorna jelentése",
  "feed.followHint": "Kövesse ezt a csatornát, hogy olvashassa a bejegyzéseit.",
  "feed.emptyOwner": "Még nem tett közzé semmit. A csatornát követők itt látják majd az Ön bejegyzéseit.",
  "feed.emptyFollower": "Még nem tettek közzé semmit.",
  "feed.missingTitle": "A csatorna nem található",
  "feed.missingText": "Ellenőrizze a hivatkozást, vagy válasszon másik csatornát.",
  "feed.unfollowTitle": "Megszünteti a(z) {name} követését?",
  "feed.unfollowText": "Amíg újra nem követi, nem fogja látni a bejegyzéseit.",
  "feed.reportTitle": "Jelenti a(z) {name} csatornát?",
  "feed.reportText": "A jelentés a Parley csapatához kerül, akik átnézik. A csatorna tulajdonosa nem tudja meg, ki küldte.",
  "feed.reportSend": "Jelentés",
  "feed.reported": "Köszönjük. A jelentését elküldtük.",
  "feed.followed": "Követi: {name}",
  "feed.unfollowed": "Már nem követi: {name}",
  "feed.muted": "{name} némítva",
  "feed.unmuted": "{name} némítása feloldva",
  "post.picture": "Kép tőle: {name}",
  "post.addReaction": "Reakció hozzáadása",
  "post.chooseReaction": "Válasszon reakciót",
  "composer.placeholder": "Írjon egy bejegyzést",
  "composer.attach": "Kép csatolása",
  "composer.remove": "Kép eltávolítása",
  "composer.post": "Közzététel",
  "composer.posting": "Közzététel…",
  "create.title": "Csatorna létrehozása",
  "create.name": "A csatorna neve",
  "create.description": "Leírás (nem kötelező)",
  "create.visibility": "Ki találhatja meg",
  "create.discoverable": "Felfedezhető",
  "create.discoverableText": "Megjelenik a Felfedezésben mindenki számára a Parleyben.",
  "create.linkOnly": "Csak meghívó hivatkozással",
  "create.linkOnlyText": "Csak azok találhatják meg, akiknél megvan a hivatkozás.",
  "create.note": "A csatornát követő bárki elolvashatja a bejegyzéseit. A bejegyzések nincsenek végpontok közötti titkosítással védve, ellentétben a csevegésekkel.",
  "create.submit": "Létrehozás",
  "create.creating": "Létrehozás…",
  "create.ready": "{name} elkészült",
  "post.menu": "Bejegyzés beállításai",
  "post.edit": "Szerkesztés",
  "post.editTitle": "Bejegyzés szerkesztése",
  "post.editNote": "A követők látják, hogy a bejegyzést szerkesztették.",
  "post.edited": "A bejegyzés frissítve",
  "post.editedAt": "Szerkesztve · {time}",
  "post.deleteTitle": "Törli ezt a bejegyzést?",
  "post.deleteText": "Mindenkinél törlődik, aki követi ezt a csatornát, a reakcióival együtt.",
  "post.deleted": "A bejegyzés törölve",
  "post.copied": "Másolva",
  "post.views_one": "{count} követő látta",
  "post.views_other": "{count} követő látta",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const sk: Translation<typeof en> = {
  "navLabel": "Kanály",
  "title": "Kanály",
  "create": "Vytvoriť kanál",
  "filter": "Filtrovať kanály",
  "following": "Sledované",
  "discover": "Objaviť",
  "followingEmpty": "Tu sa zobrazia kanály, ktoré sledujete.",
  "discoverEmpty": "Zatiaľ tu nie sú žiadne kanály na objavenie.",
  "noMatch": "Žiadny kanál nezodpovedá „{query}“.",
  "noPosts": "Zatiaľ žiadne príspevky",
  "picture": "Obrázok",
  "unread": "Nové príspevky",
  "muted": "Stíšené",
  "followers_one": "{count} sledovateľ",
  "followers_other": "{count} sledovateľov",
  "followers_few": "{count} sledovatelia",
  "followers_many": "{count} sledovateľa",
  "follow": "Sledovať",
  "emptyTitle": "Žiadny otvorený kanál",
  "emptyText": "Kanál je prúd príspevkov, ktorý ľudia sledujú, aby čítali, čo zverejníte. Vyberte kanál vľavo alebo si vytvorte vlastný.",
  "feed.ownerTag": "Váš kanál",
  "feed.unfollow": "Prestať sledovať",
  "feed.mute": "Stíšiť kanál",
  "feed.unmute": "Zrušiť stíšenie kanála",
  "feed.more": "Viac",
  "feed.copyLink": "Kopírovať odkaz",
  "feed.linkCopied": "Odkaz skopírovaný",
  "feed.linkFailed": "Odkaz sa nepodarilo skopírovať. Skopírujte ho z adresného riadka.",
  "feed.report": "Nahlásiť kanál",
  "feed.followHint": "Sledujte tento kanál, aby ste mohli čítať jeho príspevky.",
  "feed.emptyOwner": "Zatiaľ nič nezverejnené. Ľudia, ktorí tento kanál sledujú, tu uvidia, čo zverejníte.",
  "feed.emptyFollower": "Zatiaľ nebolo nič zverejnené.",
  "feed.missingTitle": "Kanál sa nenašiel",
  "feed.missingText": "Skontrolujte odkaz alebo vyberte iný kanál.",
  "feed.unfollowTitle": "Prestať sledovať {name}?",
  "feed.unfollowText": "Jeho príspevky neuvidíte, kým ho znova nezačnete sledovať.",
  "feed.reportTitle": "Nahlásiť {name}?",
  "feed.reportText": "Vaše nahlásenie pôjde tímu Parley na posúdenie. Vlastníkovi kanála sa nepovie, kto ho poslal.",
  "feed.reportSend": "Nahlásiť",
  "feed.reported": "Ďakujeme. Vaše nahlásenie bolo odoslané.",
  "feed.followed": "Sledujete {name}",
  "feed.unfollowed": "Prestali ste sledovať {name}",
  "feed.muted": "Stíšené: {name}",
  "feed.unmuted": "Stíšenie zrušené: {name}",
  "post.picture": "Obrázok od {name}",
  "post.addReaction": "Pridať reakciu",
  "post.chooseReaction": "Vyberte reakciu",
  "composer.placeholder": "Napíšte príspevok",
  "composer.attach": "Pripojiť obrázok",
  "composer.remove": "Odstrániť obrázok",
  "composer.post": "Zverejniť",
  "composer.posting": "Zverejňuje sa…",
  "create.title": "Vytvoriť kanál",
  "create.name": "Názov kanála",
  "create.description": "Popis (nepovinné)",
  "create.visibility": "Kto ho môže nájsť",
  "create.discoverable": "Dá sa objaviť",
  "create.discoverableText": "Zobrazuje sa v sekcii Objaviť všetkým na Parley.",
  "create.linkOnly": "Iba s pozvánkovým odkazom",
  "create.linkOnlyText": "Nájsť ho môžu iba ľudia, ktorí majú odkaz.",
  "create.note": "Každý, kto tento kanál sleduje, môže čítať jeho príspevky. Príspevky nie sú šifrované end-to-end ako chaty.",
  "create.submit": "Vytvoriť",
  "create.creating": "Vytvára sa…",
  "create.ready": "Kanál {name} je pripravený",
  "post.menu": "Možnosti príspevku",
  "post.edit": "Upraviť",
  "post.editTitle": "Upraviť príspevok",
  "post.editNote": "Sledovatelia uvidia, že bol upravený.",
  "post.edited": "Príspevok upravený",
  "post.editedAt": "Upravené · {time}",
  "post.deleteTitle": "Vymazať tento príspevok?",
  "post.deleteText": "Odstráni sa všetkým, ktorí tento kanál sledujú, spolu s reakciami.",
  "post.deleted": "Príspevok vymazaný",
  "post.copied": "Skopírované",
  "post.views_one": "Videl to {count} sledovateľ",
  "post.views_other": "Videlo to {count} sledovateľov",
  "post.views_few": "Videli to {count} sledovatelia",
  "post.views_many": "Videlo to {count} sledovateľa",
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

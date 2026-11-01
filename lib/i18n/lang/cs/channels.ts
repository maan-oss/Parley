import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const cs: Translation<typeof en> = {
  "navLabel": "Kanály",
  "title": "Kanály",
  "create": "Vytvořit kanál",
  "filter": "Filtrovat kanály",
  "following": "Sledované",
  "discover": "Objevovat",
  "followingEmpty": "Tady se zobrazí kanály, které sledujete.",
  "discoverEmpty": "Zatím tu nejsou žádné kanály k objevení.",
  "noMatch": "Hledání „{query}“ neodpovídá žádný kanál.",
  "noPosts": "Zatím žádné příspěvky",
  "picture": "Obrázek",
  "unread": "Nové příspěvky",
  "muted": "Ztlumeno",
  "followers_one": "{count} sledující",
  "followers_other": "{count} sledujících",
  "followers_few": "{count} sledující",
  "followers_many": "{count} sledujícího",
  "follow": "Sledovat",
  "emptyTitle": "Žádný otevřený kanál",
  "emptyText": "Kanál je proud příspěvků, který lidé sledují, aby četli, co zveřejníte. Vyberte kanál vlevo, nebo si vytvořte vlastní.",
  "feed.ownerTag": "Váš kanál",
  "feed.unfollow": "Přestat sledovat",
  "feed.mute": "Ztlumit kanál",
  "feed.unmute": "Zrušit ztlumení kanálu",
  "feed.more": "Více",
  "feed.copyLink": "Kopírovat odkaz",
  "feed.linkCopied": "Odkaz zkopírován",
  "feed.linkFailed": "Odkaz se nepodařilo zkopírovat. Zkopírujte ho z adresního řádku.",
  "feed.report": "Nahlásit kanál",
  "feed.followHint": "Sledujte tento kanál, abyste mohli číst jeho příspěvky.",
  "feed.emptyOwner": "Zatím nic nezveřejněno. Lidé, kteří tento kanál sledují, tady uvidí, co zveřejníte.",
  "feed.emptyFollower": "Zatím nebylo nic zveřejněno.",
  "feed.missingTitle": "Kanál nenalezen",
  "feed.missingText": "Zkontrolujte odkaz, nebo vyberte jiný kanál.",
  "feed.unfollowTitle": "Přestat sledovat {name}?",
  "feed.unfollowText": "Jeho příspěvky neuvidíte, dokud ho znovu nezačnete sledovat.",
  "feed.reportTitle": "Nahlásit {name}?",
  "feed.reportText": "Vaše hlášení půjde týmu Parley k posouzení. Vlastníkovi kanálu se nesdělí, kdo ho poslal.",
  "feed.reportSend": "Nahlásit",
  "feed.reported": "Děkujeme. Vaše hlášení bylo odesláno.",
  "feed.followed": "Sledujete {name}",
  "feed.unfollowed": "Přestali jste sledovat {name}",
  "feed.muted": "Ztlumeno: {name}",
  "feed.unmuted": "Ztlumení zrušeno: {name}",
  "post.picture": "Obrázek od {name}",
  "post.addReaction": "Přidat reakci",
  "post.chooseReaction": "Vyberte reakci",
  "composer.placeholder": "Napište příspěvek",
  "composer.attach": "Připojit obrázek",
  "composer.remove": "Odebrat obrázek",
  "composer.post": "Zveřejnit",
  "composer.posting": "Zveřejňování…",
  "create.title": "Vytvořit kanál",
  "create.name": "Název kanálu",
  "create.description": "Popis (nepovinné)",
  "create.visibility": "Kdo ho může najít",
  "create.discoverable": "Lze objevit",
  "create.discoverableText": "Zobrazuje se v Objevovat všem na Parley.",
  "create.linkOnly": "Jen s odkazem s pozvánkou",
  "create.linkOnlyText": "Najít ho mohou jen lidé, kteří mají odkaz.",
  "create.note": "Kdokoli, kdo tento kanál sleduje, může číst jeho příspěvky. Příspěvky nejsou šifrované end-to-end jako chaty.",
  "create.submit": "Vytvořit",
  "create.creating": "Vytváření…",
  "create.ready": "Kanál {name} je připraven",
  "post.menu": "Možnosti příspěvku",
  "post.edit": "Upravit",
  "post.editTitle": "Upravit příspěvek",
  "post.editNote": "Sledující uvidí, že byl upraven.",
  "post.edited": "Příspěvek upraven",
  "post.editedAt": "Upraveno · {time}",
  "post.deleteTitle": "Smazat tento příspěvek?",
  "post.deleteText": "Odebere se všem, kdo tento kanál sledují, spolu s reakcemi.",
  "post.deleted": "Příspěvek smazán",
  "post.copied": "Zkopírováno",
  "post.views_one": "Viděl to {count} sledující",
  "post.views_other": "Vidělo to {count} sledujících",
  "post.views_few": "Vidělo to {count} sledující",
  "post.views_many": "Vidělo to {count} sledujícího",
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

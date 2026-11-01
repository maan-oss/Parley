import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const it: Translation<typeof en> = {
  "navLabel": "Canali",
  "title": "Canali",
  "create": "Crea canale",
  "filter": "Filtra canali",
  "following": "Seguiti",
  "discover": "Scopri",
  "followingEmpty": "I canali che segue compariranno qui.",
  "discoverEmpty": "Non ci sono ancora canali da scoprire.",
  "noMatch": "Nessun canale corrisponde a “{query}”.",
  "noPosts": "Ancora nessun post",
  "picture": "Immagine",
  "unread": "Nuovi post",
  "muted": "Silenziato",
  "followers_one": "{count} follower",
  "followers_other": "{count} follower",
  "follow": "Segui",
  "emptyTitle": "Nessun canale aperto",
  "emptyText": "Un canale è un feed che le persone seguono per leggere ciò che Lei pubblica. Ne scelga uno a sinistra o ne crei uno Suo.",
  "feed.ownerTag": "Il Suo canale",
  "feed.unfollow": "Non seguire più",
  "feed.mute": "Silenzia canale",
  "feed.unmute": "Riattiva audio del canale",
  "feed.more": "Altro",
  "feed.copyLink": "Copia link",
  "feed.linkCopied": "Link copiato",
  "feed.linkFailed": "Impossibile copiare il link. Lo copi dalla barra degli indirizzi.",
  "feed.report": "Segnala canale",
  "feed.followHint": "Segua questo canale per leggerne i post.",
  "feed.emptyOwner": "Ancora nessun post. Chi segue questo canale vedrà qui ciò che pubblica.",
  "feed.emptyFollower": "Non è stato ancora pubblicato nulla.",
  "feed.missingTitle": "Canale non trovato",
  "feed.missingText": "Controlli il link o scelga un altro canale.",
  "feed.unfollowTitle": "Non seguire più {name}?",
  "feed.unfollowText": "Non vedrà i suoi post finché non lo seguirà di nuovo.",
  "feed.reportTitle": "Segnalare {name}?",
  "feed.reportText": "La segnalazione arriva al team di Parley, che la esaminerà. Il proprietario del canale non saprà chi l’ha inviata.",
  "feed.reportSend": "Segnala",
  "feed.reported": "Grazie. La segnalazione è stata inviata.",
  "feed.followed": "Ora segue {name}",
  "feed.unfollowed": "Non segue più {name}",
  "feed.muted": "{name} silenziato",
  "feed.unmuted": "Audio di {name} riattivato",
  "post.picture": "Immagine di {name}",
  "post.addReaction": "Aggiungi una reazione",
  "post.chooseReaction": "Scegli una reazione",
  "composer.placeholder": "Scriva un post",
  "composer.attach": "Allega un’immagine",
  "composer.remove": "Rimuovi immagine",
  "composer.post": "Pubblica",
  "composer.posting": "Pubblicazione…",
  "create.title": "Crea canale",
  "create.name": "Nome del canale",
  "create.description": "Descrizione (facoltativa)",
  "create.visibility": "Chi può trovarlo",
  "create.discoverable": "Visibile in Scopri",
  "create.discoverableText": "Compare in Scopri per tutti su Parley.",
  "create.linkOnly": "Solo con link di invito",
  "create.linkOnlyText": "Solo chi ha il link può trovarlo.",
  "create.note": "Chiunque segua questo canale può leggerne i post. I post non sono protetti dalla crittografia end-to-end come le chat.",
  "create.submit": "Crea",
  "create.creating": "Creazione…",
  "create.ready": "{name} è pronto",
  "post.menu": "Opzioni del post",
  "post.edit": "Modifica",
  "post.editTitle": "Modifica post",
  "post.editNote": "I follower vedranno che è stato modificato.",
  "post.edited": "Post aggiornato",
  "post.editedAt": "Modificato · {time}",
  "post.deleteTitle": "Eliminare questo post?",
  "post.deleteText": "Verrà rimosso per tutti quelli che seguono questo canale, insieme alle reazioni.",
  "post.deleted": "Post eliminato",
  "post.copied": "Copiato",
  "post.views_one": "Visto da {count} follower",
  "post.views_other": "Visto da {count} follower",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const de: Translation<typeof en> = {
  "navLabel": "Kanäle",
  "title": "Kanäle",
  "create": "Kanal erstellen",
  "filter": "Kanäle filtern",
  "following": "Abonniert",
  "discover": "Entdecken",
  "followingEmpty": "Kanäle, denen Sie folgen, erscheinen hier.",
  "discoverEmpty": "Es gibt noch keine Kanäle zu entdecken.",
  "noMatch": "Keine Kanäle passen zu „{query}“.",
  "noPosts": "Noch keine Beiträge",
  "picture": "Bild",
  "unread": "Neue Beiträge",
  "muted": "Stummgeschaltet",
  "followers_one": "{count} Follower",
  "followers_other": "{count} Follower",
  "follow": "Folgen",
  "emptyTitle": "Kein Kanal geöffnet",
  "emptyText": "Ein Kanal ist ein Feed, dem andere folgen, um zu lesen, was Sie posten. Wählen Sie links einen aus oder erstellen Sie Ihren eigenen.",
  "feed.ownerTag": "Ihr Kanal",
  "feed.unfollow": "Nicht mehr folgen",
  "feed.mute": "Kanal stummschalten",
  "feed.unmute": "Stummschaltung des Kanals aufheben",
  "feed.more": "Mehr",
  "feed.copyLink": "Link kopieren",
  "feed.linkCopied": "Link kopiert",
  "feed.linkFailed": "Der Link konnte nicht kopiert werden. Kopieren Sie ihn aus der Adressleiste.",
  "feed.report": "Kanal melden",
  "feed.followHint": "Folgen Sie diesem Kanal, um seine Beiträge zu lesen.",
  "feed.emptyOwner": "Noch nichts gepostet. Wer diesem Kanal folgt, sieht hier, was Sie posten.",
  "feed.emptyFollower": "Es wurde noch nichts gepostet.",
  "feed.missingTitle": "Kanal nicht gefunden",
  "feed.missingText": "Prüfen Sie den Link oder wählen Sie einen anderen Kanal.",
  "feed.unfollowTitle": "{name} nicht mehr folgen?",
  "feed.unfollowText": "Sie sehen seine Beiträge erst wieder, wenn Sie ihm erneut folgen.",
  "feed.reportTitle": "{name} melden?",
  "feed.reportText": "Ihre Meldung geht zur Prüfung an das Parley-Team. Der Inhaber des Kanals erfährt nicht, wer sie gesendet hat.",
  "feed.reportSend": "Melden",
  "feed.reported": "Danke. Ihre Meldung wurde gesendet.",
  "feed.followed": "Sie folgen jetzt {name}",
  "feed.unfollowed": "Sie folgen {name} nicht mehr",
  "feed.muted": "{name} stummgeschaltet",
  "feed.unmuted": "Stummschaltung von {name} aufgehoben",
  "post.picture": "Bild von {name}",
  "post.addReaction": "Reaktion hinzufügen",
  "post.chooseReaction": "Reaktion auswählen",
  "composer.placeholder": "Beitrag schreiben",
  "composer.attach": "Bild anhängen",
  "composer.remove": "Bild entfernen",
  "composer.post": "Posten",
  "composer.posting": "Wird gepostet…",
  "create.title": "Kanal erstellen",
  "create.name": "Kanalname",
  "create.description": "Beschreibung (optional)",
  "create.visibility": "Wer ihn finden kann",
  "create.discoverable": "Auffindbar",
  "create.discoverableText": "Erscheint für alle auf Parley unter Entdecken.",
  "create.linkOnly": "Nur über Einladungslink",
  "create.linkOnlyText": "Nur Personen mit dem Link können ihn finden.",
  "create.note": "Alle, die diesem Kanal folgen, können seine Beiträge lesen. Beiträge sind nicht wie Chats Ende-zu-Ende-verschlüsselt.",
  "create.submit": "Erstellen",
  "create.creating": "Wird erstellt…",
  "create.ready": "{name} ist bereit",
  "post.menu": "Beitragsoptionen",
  "post.edit": "Bearbeiten",
  "post.editTitle": "Beitrag bearbeiten",
  "post.editNote": "Follower sehen, dass er bearbeitet wurde.",
  "post.edited": "Beitrag aktualisiert",
  "post.editedAt": "Bearbeitet · {time}",
  "post.deleteTitle": "Diesen Beitrag löschen?",
  "post.deleteText": "Er wird für alle, die diesem Kanal folgen, samt Reaktionen entfernt.",
  "post.deleted": "Beitrag gelöscht",
  "post.copied": "Kopiert",
  "post.views_one": "Von {count} Follower gesehen",
  "post.views_other": "Von {count} Followern gesehen",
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

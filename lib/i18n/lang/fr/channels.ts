import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const fr: Translation<typeof en> = {
  "navLabel": "Chaînes",
  "title": "Chaînes",
  "create": "Créer une chaîne",
  "filter": "Filtrer les chaînes",
  "following": "Abonnements",
  "discover": "Découvrir",
  "followingEmpty": "Les chaînes auxquelles vous êtes abonné apparaîtront ici.",
  "discoverEmpty": "Il n’y a pas encore de chaîne à découvrir.",
  "noMatch": "Aucune chaîne ne correspond à « {query} ».",
  "noPosts": "Aucune publication",
  "picture": "Photo",
  "unread": "Nouvelles publications",
  "muted": "Silencieux",
  "followers_one": "{count} abonné",
  "followers_other": "{count} abonnés",
  "follow": "Suivre",
  "emptyTitle": "Aucune chaîne ouverte",
  "emptyText": "Une chaîne est un fil que les gens suivent pour lire ce que vous publiez. Choisissez-en une à gauche, ou créez la vôtre.",
  "feed.ownerTag": "Votre chaîne",
  "feed.unfollow": "Ne plus suivre",
  "feed.mute": "Mettre la chaîne en sourdine",
  "feed.unmute": "Réactiver la chaîne",
  "feed.more": "Plus",
  "feed.copyLink": "Copier le lien",
  "feed.linkCopied": "Lien copié",
  "feed.linkFailed": "Le lien n’a pas pu être copié. Copiez-le depuis la barre d’adresse.",
  "feed.report": "Signaler la chaîne",
  "feed.followHint": "Suivez cette chaîne pour lire ses publications.",
  "feed.emptyOwner": "Rien n’a encore été publié. Les personnes qui suivent cette chaîne verront ici ce que vous publiez.",
  "feed.emptyFollower": "Rien n’a encore été publié.",
  "feed.missingTitle": "Chaîne introuvable",
  "feed.missingText": "Vérifiez le lien ou choisissez une autre chaîne.",
  "feed.unfollowTitle": "Ne plus suivre {name} ?",
  "feed.unfollowText": "Vous ne verrez plus ses publications tant que vous ne la suivrez pas à nouveau.",
  "feed.reportTitle": "Signaler {name} ?",
  "feed.reportText": "Votre signalement est transmis à l’équipe de Parley pour examen. Le propriétaire de la chaîne ne saura pas qui l’a envoyé.",
  "feed.reportSend": "Signaler",
  "feed.reported": "Merci. Votre signalement a été envoyé.",
  "feed.followed": "Vous suivez {name}",
  "feed.unfollowed": "Vous ne suivez plus {name}",
  "feed.muted": "{name} est en sourdine",
  "feed.unmuted": "{name} n’est plus en sourdine",
  "post.picture": "Photo de {name}",
  "post.addReaction": "Ajouter une réaction",
  "post.chooseReaction": "Choisir une réaction",
  "composer.placeholder": "Écrire une publication",
  "composer.attach": "Joindre une photo",
  "composer.remove": "Retirer la photo",
  "composer.post": "Publier",
  "composer.posting": "Publication…",
  "create.title": "Créer une chaîne",
  "create.name": "Nom de la chaîne",
  "create.description": "Description (facultative)",
  "create.visibility": "Qui peut la trouver",
  "create.discoverable": "Visible dans Découvrir",
  "create.discoverableText": "Apparaît dans Découvrir pour tous les utilisateurs de Parley.",
  "create.linkOnly": "Lien d’invitation uniquement",
  "create.linkOnlyText": "Seules les personnes qui ont le lien peuvent la trouver.",
  "create.note": "Toute personne qui suit cette chaîne peut lire ses publications. Les publications ne sont pas chiffrées de bout en bout comme les discussions.",
  "create.submit": "Créer",
  "create.creating": "Création…",
  "create.ready": "{name} est prête",
  "post.menu": "Options de la publication",
  "post.edit": "Modifier",
  "post.editTitle": "Modifier la publication",
  "post.editNote": "Les abonnés verront qu’elle a été modifiée.",
  "post.edited": "Publication modifiée",
  "post.editedAt": "Modifiée · {time}",
  "post.deleteTitle": "Supprimer cette publication ?",
  "post.deleteText": "Elle est supprimée pour tous les abonnés de la chaîne, avec ses réactions.",
  "post.deleted": "Publication supprimée",
  "post.copied": "Copié",
  "post.views_one": "Vue par {count} abonné",
  "post.views_other": "Vue par {count} abonnés",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ca: Translation<typeof en> = {
  "navLabel": "Canals",
  "title": "Canals",
  "create": "Crear canal",
  "filter": "Filtrar canals",
  "following": "Seguint",
  "discover": "Descobrir",
  "followingEmpty": "Els canals que segueixi apareixeran aquí.",
  "discoverEmpty": "Encara no hi ha canals per descobrir.",
  "noMatch": "Cap canal coincideix amb «{query}».",
  "noPosts": "Encara no hi ha publicacions",
  "picture": "Imatge",
  "unread": "Publicacions noves",
  "muted": "Silenciat",
  "followers_one": "{count} seguidor",
  "followers_other": "{count} seguidors",
  "followers_many": "{count} de seguidors",
  "follow": "Seguir",
  "emptyTitle": "Cap canal obert",
  "emptyText": "Un canal és un flux de publicacions que la gent segueix per llegir el que vostè hi publica. Triï’n un a l’esquerra o creï’n un de propi.",
  "feed.ownerTag": "El seu canal",
  "feed.unfollow": "Deixar de seguir",
  "feed.mute": "Silenciar el canal",
  "feed.unmute": "Deixar de silenciar el canal",
  "feed.more": "Més",
  "feed.copyLink": "Copiar l’enllaç",
  "feed.linkCopied": "Enllaç copiat",
  "feed.linkFailed": "No s’ha pogut copiar l’enllaç. Copiï’l de la barra d’adreces.",
  "feed.report": "Informar del canal",
  "feed.followHint": "Segueixi aquest canal per llegir-ne les publicacions.",
  "feed.emptyOwner": "Encara no hi ha res publicat. Les persones que segueixin aquest canal veuran aquí el que vostè publiqui.",
  "feed.emptyFollower": "Encara no s’ha publicat res.",
  "feed.missingTitle": "No s’ha trobat el canal",
  "feed.missingText": "Comprovi l’enllaç o triï un altre canal.",
  "feed.unfollowTitle": "Vol deixar de seguir {name}?",
  "feed.unfollowText": "No en veurà les publicacions fins que el torni a seguir.",
  "feed.reportTitle": "Vol informar de {name}?",
  "feed.reportText": "El seu informe arriba a l’equip de Parley perquè el revisi. No s’informa el propietari del canal de qui l’ha enviat.",
  "feed.reportSend": "Informa",
  "feed.reported": "Gràcies. S’ha enviat el seu informe.",
  "feed.followed": "Ara segueix {name}",
  "feed.unfollowed": "Ha deixat de seguir {name}",
  "feed.muted": "S’ha silenciat {name}",
  "feed.unmuted": "{name} ja no està silenciat",
  "post.picture": "Imatge de {name}",
  "post.addReaction": "Afegir una reacció",
  "post.chooseReaction": "Triar una reacció",
  "composer.placeholder": "Escriure una publicació",
  "composer.attach": "Adjuntar una imatge",
  "composer.remove": "Eliminar la imatge",
  "composer.post": "Publicar",
  "composer.posting": "Publicant…",
  "create.title": "Crear canal",
  "create.name": "Nom del canal",
  "create.description": "Descripció (opcional)",
  "create.visibility": "Qui el pot trobar",
  "create.discoverable": "Es pot descobrir",
  "create.discoverableText": "Apareix a Descobrir per a tothom a Parley.",
  "create.linkOnly": "Només amb enllaç d’invitació",
  "create.linkOnlyText": "Només el poden trobar les persones que tinguin l’enllaç.",
  "create.note": "Qualsevol persona que segueixi aquest canal en pot llegir les publicacions. Les publicacions no estan xifrades d’extrem a extrem com els xats.",
  "create.submit": "Crear",
  "create.creating": "Creant…",
  "create.ready": "{name} ja està a punt",
  "post.menu": "Opcions de la publicació",
  "post.edit": "Editar",
  "post.editTitle": "Editar la publicació",
  "post.editNote": "Els seguidors veuran que s’ha editat.",
  "post.edited": "Publicació actualitzada",
  "post.editedAt": "Editada · {time}",
  "post.deleteTitle": "Vol eliminar aquesta publicació?",
  "post.deleteText": "S’eliminarà per a tots els qui segueixen aquest canal, juntament amb les reaccions.",
  "post.deleted": "Publicació eliminada",
  "post.copied": "Copiat",
  "post.views_one": "Vista per {count} seguidor",
  "post.views_other": "Vista per {count} seguidors",
  "post.views_many": "Vista per {count} de seguidors",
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

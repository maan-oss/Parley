import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const es: Translation<typeof en> = {
  "navLabel": "Canales",
  "title": "Canales",
  "create": "Crear canal",
  "filter": "Filtrar canales",
  "following": "Siguiendo",
  "discover": "Descubrir",
  "followingEmpty": "Los canales que sigues aparecerán aquí.",
  "discoverEmpty": "Aún no hay canales para descubrir.",
  "noMatch": "Ningún canal coincide con «{query}».",
  "noPosts": "Aún no hay publicaciones",
  "picture": "Imagen",
  "unread": "Publicaciones nuevas",
  "muted": "Silenciado",
  "followers_one": "{count} seguidor",
  "followers_other": "{count} seguidores",
  "follow": "Seguir",
  "emptyTitle": "Ningún canal abierto",
  "emptyText": "Un canal es un feed que la gente sigue para leer lo que publicas. Elige uno a la izquierda o crea el tuyo.",
  "feed.ownerTag": "Tu canal",
  "feed.unfollow": "Dejar de seguir",
  "feed.mute": "Silenciar canal",
  "feed.unmute": "Dejar de silenciar canal",
  "feed.more": "Más",
  "feed.copyLink": "Copiar enlace",
  "feed.linkCopied": "Enlace copiado",
  "feed.linkFailed": "No se pudo copiar el enlace. Cópialo desde la barra de direcciones.",
  "feed.report": "Reportar canal",
  "feed.followHint": "Sigue este canal para leer sus publicaciones.",
  "feed.emptyOwner": "Aún no has publicado nada. Quienes sigan este canal verán aquí lo que publiques.",
  "feed.emptyFollower": "Aún no se ha publicado nada.",
  "feed.missingTitle": "No se encontró el canal",
  "feed.missingText": "Revisa el enlace o elige otro canal.",
  "feed.unfollowTitle": "¿Dejar de seguir {name}?",
  "feed.unfollowText": "No verás sus publicaciones hasta que vuelvas a seguirlo.",
  "feed.reportTitle": "¿Reportar {name}?",
  "feed.reportText": "Tu reporte llega al equipo de Parley para que lo revise. Al propietario del canal no se le dice quién lo envió.",
  "feed.reportSend": "Reportar",
  "feed.reported": "Gracias. Se envió tu reporte.",
  "feed.followed": "Ahora sigues {name}",
  "feed.unfollowed": "Dejaste de seguir {name}",
  "feed.muted": "Silenciaste {name}",
  "feed.unmuted": "Dejaste de silenciar {name}",
  "post.picture": "Imagen de {name}",
  "post.addReaction": "Añadir una reacción",
  "post.chooseReaction": "Elegir una reacción",
  "composer.placeholder": "Escribe una publicación",
  "composer.attach": "Adjuntar una imagen",
  "composer.remove": "Quitar imagen",
  "composer.post": "Publicar",
  "composer.posting": "Publicando…",
  "create.title": "Crear canal",
  "create.name": "Nombre del canal",
  "create.description": "Descripción (opcional)",
  "create.visibility": "Quién puede encontrarlo",
  "create.discoverable": "Visible en Descubrir",
  "create.discoverableText": "Aparece en Descubrir para todos en Parley.",
  "create.linkOnly": "Solo con enlace de invitación",
  "create.linkOnlyText": "Solo quienes tengan el enlace pueden encontrarlo.",
  "create.note": "Cualquiera que siga este canal puede leer sus publicaciones. Las publicaciones no están cifradas de extremo a extremo como los chats.",
  "create.submit": "Crear",
  "create.creating": "Creando…",
  "create.ready": "{name} está listo",
  "post.menu": "Opciones de la publicación",
  "post.edit": "Editar",
  "post.editTitle": "Editar publicación",
  "post.editNote": "Los seguidores verán que se editó.",
  "post.edited": "Publicación actualizada",
  "post.editedAt": "Editado · {time}",
  "post.deleteTitle": "¿Eliminar esta publicación?",
  "post.deleteText": "Se eliminará para todos los que siguen este canal, junto con sus reacciones.",
  "post.deleted": "Publicación eliminada",
  "post.copied": "Copiado",
  "post.views_one": "Vista por {count} seguidor",
  "post.views_other": "Vista por {count} seguidores",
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

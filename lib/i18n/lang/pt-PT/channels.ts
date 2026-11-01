import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ptPT: Translation<typeof en> = {
  "navLabel": "Canais",
  "title": "Canais",
  "create": "Criar canal",
  "filter": "Filtrar canais",
  "following": "A seguir",
  "discover": "Descobrir",
  "followingEmpty": "Os canais que seguir aparecem aqui.",
  "discoverEmpty": "Ainda não há canais para descobrir.",
  "noMatch": "Nenhum canal corresponde a “{query}”.",
  "noPosts": "Ainda sem publicações",
  "picture": "Imagem",
  "unread": "Novas publicações",
  "muted": "Silenciado",
  "followers_one": "{count} seguidor",
  "followers_other": "{count} seguidores",
  "followers_many": "{count} de seguidores",
  "follow": "Seguir",
  "emptyTitle": "Nenhum canal aberto",
  "emptyText": "Um canal é um feed de publicações que as pessoas seguem para ler o que publica. Escolha um à esquerda ou crie o seu.",
  "feed.ownerTag": "O seu canal",
  "feed.unfollow": "Deixar de seguir",
  "feed.mute": "Silenciar canal",
  "feed.unmute": "Reativar canal",
  "feed.more": "Mais",
  "feed.copyLink": "Copiar ligação",
  "feed.linkCopied": "Ligação copiada",
  "feed.linkFailed": "Não foi possível copiar a ligação. Copie-a da barra de endereço.",
  "feed.report": "Denunciar canal",
  "feed.followHint": "Siga este canal para ler as respetivas publicações.",
  "feed.emptyOwner": "Ainda não publicou nada. As pessoas que seguem este canal vão ver aqui o que publicar.",
  "feed.emptyFollower": "Ainda não foi publicado nada.",
  "feed.missingTitle": "Canal não encontrado",
  "feed.missingText": "Verifique a ligação ou escolha outro canal.",
  "feed.unfollowTitle": "Deixar de seguir {name}?",
  "feed.unfollowText": "Não vai ver as publicações até voltar a seguir.",
  "feed.reportTitle": "Denunciar {name}?",
  "feed.reportText": "A sua denúncia segue para a equipa do Parley, que a vai analisar. O proprietário do canal não é informado de quem a enviou.",
  "feed.reportSend": "Denunciar",
  "feed.reported": "Obrigado. A sua denúncia foi enviada.",
  "feed.followed": "A seguir {name}",
  "feed.unfollowed": "Deixou de seguir {name}",
  "feed.muted": "{name} silenciado",
  "feed.unmuted": "{name} reativado",
  "post.picture": "Imagem de {name}",
  "post.addReaction": "Adicionar uma reação",
  "post.chooseReaction": "Escolher uma reação",
  "composer.placeholder": "Escrever uma publicação",
  "composer.attach": "Anexar uma imagem",
  "composer.remove": "Remover imagem",
  "composer.post": "Publicar",
  "composer.posting": "A publicar…",
  "create.title": "Criar canal",
  "create.name": "Nome do canal",
  "create.description": "Descrição (opcional)",
  "create.visibility": "Quem o pode encontrar",
  "create.discoverable": "Pode ser descoberto",
  "create.discoverableText": "Aparece em Descobrir para todos no Parley.",
  "create.linkOnly": "Só com ligação de convite",
  "create.linkOnlyText": "Só as pessoas que tiverem a ligação o conseguem encontrar.",
  "create.note": "Qualquer pessoa que siga este canal pode ler as publicações. As publicações não são encriptadas de ponta a ponta como as conversas.",
  "create.submit": "Criar",
  "create.creating": "A criar…",
  "create.ready": "{name} está pronto",
  "post.menu": "Opções da publicação",
  "post.edit": "Editar",
  "post.editTitle": "Editar publicação",
  "post.editNote": "Os seguidores veem que foi editada.",
  "post.edited": "Publicação atualizada",
  "post.editedAt": "Editada · {time}",
  "post.deleteTitle": "Eliminar esta publicação?",
  "post.deleteText": "É removida para todos os que seguem este canal, juntamente com as reações.",
  "post.deleted": "Publicação eliminada",
  "post.copied": "Copiado",
  "post.views_one": "Vista por {count} seguidor",
  "post.views_other": "Vista por {count} seguidores",
  "post.views_many": "Vista por {count} de seguidores",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const pt: Translation<typeof en> = {
  privacyButton: "Privacidade do status",
  newText: "Novo status de texto",
  "mine.title": "Meu status",
  "mine.label_one": "Meu status, {count} atualização",
  "mine.label_other": "Meu status, {count} atualizações",
  "mine.add": "Meu status: adicionar uma atualização",
  "mine.summary_one": "{count} atualização · {time}",
  "mine.summary_other": "{count} atualizações · {time}",
  "mine.tapToAdd": "Toque para adicionar uma atualização de status",
  "mine.addMore": "Adicionar ao meu status",
  recent: "Atualizações recentes",
  viewed: "Atualizações vistas",
  muted: "Atualizações silenciadas",
  "empty.title": "Seus contatos ainda não publicaram atualizações.",
  "empty.text": "Compartilhe uma ideia, uma foto ou um vídeo curto para começar.",
  mute: "Silenciar atualizações",
  unmute: "Reativar atualizações",
  mutedToast: "Atualizações de {name} silenciadas",
  unmutedToast: "Atualizações de {name} reativadas",
  newUpdate: "Nova atualização",
  "tile.photo": "atualização com foto",
  "tile.video": "atualização com vídeo",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} atualização",
  "tile.labelMany_other": "{name}: {what}, {count} atualizações",
  "tile.more": "Mais opções para {name}",
  "audience.contacts": "Seus contatos",
  "audience.except_one": "Seus contatos, exceto {count} pessoa",
  "audience.except_other": "Seus contatos, exceto {count} pessoas",
  "audience.only_one": "Só {count} pessoa",
  "audience.only_other": "Só {count} pessoas",
  "audience.noOne": "Ninguém ainda",
  "audience.change": "Alterar",
  "compose.videoType": "Compartilhe um vídeo MP4, WebM ou QuickTime.",
  "compose.videoSize": "Atualizações em vídeo podem ter até {size}.",
  "compose.lengthUnknown": "Não foi possível ler a duração desse vídeo.",
  "compose.tooLong": "Atualizações em vídeo podem ter até {max} segundos. Este tem {length}.",
  "compose.unreadable": "Não foi possível ler esse arquivo.",
  "compose.failed": "Não foi possível compartilhar essa atualização. Tente de novo.",
  "compose.photoAlt": "A foto a compartilhar",
  "compose.videoAlt": "O vídeo a compartilhar",
  "compose.captionPlaceholder": "Adicione uma legenda",
  "compose.caption": "Legenda",
  "compose.sharing": "Compartilhando…",
  "compose.shareVideo": "Compartilhar vídeo",
  "compose.sharePhoto": "Compartilhar foto",
  "compose.placeholder": "Digite um status",
  "compose.textLabel": "Texto do status",
  "compose.share": "Compartilhar atualização",
  "compose.photoOrVideo": "Foto ou vídeo",
  "story.label": "Atualização de {name}",
  "story.reacted": "Você reagiu com {emoji} à atualização de {name}",
  "story.replySent": "Resposta enviada para {name}",
  "story.paused": "Pausado",
  "story.play": "Reproduzir",
  "story.pause": "Pausar",
  "story.mute": "Silenciar",
  "story.unmute": "Ativar som",
  "story.delete": "Apagar atualização",
  "story.close": "Fechar atualizações",
  "story.photoFrom": "Foto de {name}",
  "story.videoFrom": "Vídeo de {name}",
  "story.playVideo": "Reproduzir vídeo",
  "story.previous": "Atualização anterior",
  "story.next": "Próxima atualização",
  "story.noViews": "Nenhuma visualização ainda",
  "story.views_one": "{count} visualização",
  "story.views_other": "{count} visualizações",
  "story.reactions_one": "{count} reação",
  "story.reactions_other": "{count} reações",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Reações rápidas",
  "story.reactWith": "Reagir com {emoji}",
  "story.moreReactions": "Mais reações",
  "story.reactTo": "Reagir à atualização",
  "story.reactToMine": "Reagir à atualização (você reagiu com {emoji})",
  "story.replyTo": "Responder a {name}",
  "story.replyLabel": "Responder à atualização",
  "story.sendReply": "Enviar resposta",
  "story.deleteTitle": "Apagar esta atualização?",
  "story.deleteBody": "Ela some na hora para todos que podem vê-la. As respostas já enviadas continuam nas conversas.",
  "story.deleted": "Atualização apagada",
  "viewers.title_one": "Vista por {count}",
  "viewers.title_other": "Vista por {count}",
  "viewers.views": "Visualizações",
  "viewers.reactions": "Reações",
  "viewers.none": "Ninguém viu esta atualização ainda.",
  "viewers.reacted": "Reagiu com {emoji}",
  "privacy.title": "Status",
  "privacy.question": "Quem pode ver minhas atualizações de status",
  "privacy.contactsSub": "Todos com quem você conversa ou para quem ligou",
  "privacy.except": "Meus contatos, exceto…",
  "privacy.exceptSub": "Oculto para {who}",
  "privacy.exceptEmpty": "Escolha quem não vai ver suas atualizações",
  "privacy.only": "Compartilhar só com…",
  "privacy.onlySub": "Compartilhado com {who}",
  "privacy.onlyEmpty": "Escolha quem vai ver suas atualizações",
  "privacy.people_one": "{count} pessoa",
  "privacy.people_other": "{count} pessoas",
  "privacy.sharedAll": "Status compartilhado com todos os seus contatos",
  "privacy.hiddenFrom": "Status oculto para {who}",
  "privacy.sharedOnly": "Status compartilhado só com {who}",
  "privacy.sharedNone": "Status compartilhado com ninguém",
  "privacy.note": "As mudanças também valem para as atualizações que você já compartilhou. Quem ficar de fora para de vê-las na hora.",
  "privacy.exceptAll": "Todos os seus contatos vão ver suas atualizações",
  "privacy.exceptCount_one": "{count} pessoa não vai ver suas atualizações",
  "privacy.exceptCount_other": "{count} pessoas não vão ver suas atualizações",
  "privacy.onlyNone": "Ninguém vai ver suas atualizações",
  "privacy.onlyCount_one": "{count} pessoa vai ver suas atualizações",
  "privacy.onlyCount_other": "{count} pessoas vão ver suas atualizações",
  "privacy.hideFrom": "Ocultar status de…",
  "privacy.shareWith": "Compartilhar status com…",
  "privacy.search": "Pesquisar seus contatos",
  "privacy.loading": "Carregando seus contatos…",
  "privacy.noContacts": "Nenhum contato ainda. As pessoas viram seus contatos quando vocês compartilham uma conversa ou um grupo, ou quando você liga para elas.",
  "privacy.noMatch": "Nenhum contato corresponde.",
  "mine.sending": "Enviando… {percent}",
  "mine.failed": "Não foi possível enviar. Toque para tentar de novo",
  "mine.retryLabel": "Meu status: uma atualização não foi enviada. Tentar de novo",
  "mine.discard": "Descartar a atualização que não foi enviada",
  "time.justNow": "Agora mesmo",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Fechar sem compartilhar",
  "compose.emoji": "Emoji",
  "compose.font": "Fonte: {name}",
  "compose.backgrounds": "Fundos",
  "compose.audience": "Quem pode ver: {audience}",
  "compose.tooLongTitle": "Este vídeo tem {length}",
  "compose.tooLongText": "Atualizações em vídeo podem ter até {max} segundos. Escolha um trecho mais curto.",
  "compose.chooseAnother": "Escolher outro vídeo",
  "font.sans": "Limpa",
  "font.serif": "Serifada",
  "font.hand": "Manuscrita",
  "font.condensed": "Condensada",
  "font.mono": "Máquina de escrever",
  "story.more": "Mais opções",
  "story.message": "Enviar mensagem para {name}",
  "bg.teal": "Verde-azulado",
  "bg.green": "Verde",
  "bg.blue": "Azul",
  "bg.indigo": "Índigo",
  "bg.violet": "Violeta",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosa",
  "bg.coral": "Coral",
  "bg.orange": "Laranja",
  "bg.amber": "Âmbar",
  "bg.slate": "Ardósia",
  "bg.midnight": "Meia-noite",
  "bg.cream": "Creme",
  "story.collageFrom_one": "Collage of {count} photo from {name}", // en
  "story.collageFrom_other": "Collage of {count} photos from {name}", // en
  "tile.voice": "voice update", // en
  "tile.collage": "collage update", // en
  "compose.removeLink": "Remove the link’s preview", // en
  "compose.videoSmaller": "About {size} once made smaller", // en
  "mention.list": "People to mention", // en
  "mention.add": "Mention someone", // en
  "mention.you": "Mentioned you", // en
  "mention.alert": "{name} mentioned you in their status", // en
  "mention.alertBody": "Status update", // en
  "reshare.from": "Reshared from {name}", // en
  "reshare.button": "Reshare", // en
  "reshare.failed": "That update couldn’t be opened to reshare.", // en
  "reshare.gone": "That update isn’t available any more.", // en
  "sticker.add": "Add a question or poll", // en
  "sticker.title": "Add a sticker", // en
  "sticker.editTitle": "Change the sticker", // en
  "sticker.remove": "Remove the sticker", // en
  "sticker.kind": "Sticker", // en
  "sticker.question": "Question", // en
  "sticker.poll": "Poll", // en
  "sticker.questionDefault": "Ask me anything", // en
  "sticker.questionLabel": "Your question", // en
  "sticker.questionNote": "Answers come to you as private replies in your chats. Nobody else sees them.", // en
  "sticker.pollQuestion": "Ask a question", // en
  "sticker.pollNote": "Only you see the results and who voted for what. Votes are end-to-end encrypted.", // en
  "sticker.answerPlaceholder": "Type something…", // en
  "sticker.answerLabel": "Answer {name}’s question", // en
  "sticker.answerSend": "Send answer", // en
  "sticker.answerSent": "Sent to {name}", // en
  "sticker.answersToChats": "Answers come to your chats", // en
  "sticker.votes_one": "{count} vote", // en
  "sticker.votes_other": "{count} votes", // en
  "sticker.votesFor_one": "{count} vote", // en
  "sticker.votesFor_other": "{count} votes", // en
  "sticker.noVotes": "No votes yet", // en
  "sticker.onlyOwner": "Only {name} sees the results", // en
  "sticker.results": "Poll results", // en
  "sticker.votersFor": "Who voted for {option}", // en
  "sticker.voted": "You voted for {option}", // en
  "voice.title": "New voice update", // en
  "voice.record": "Record a voice update", // en
  "voice.prompt": "Say something", // en
  "voice.hint": "Up to {max} seconds", // en
  "voice.start": "Start recording", // en
  "voice.stop": "Stop recording", // en
  "voice.recording": "Recording…", // en
  "voice.ready": "Listen back, then share", // en
  "voice.again": "Record again", // en
  "voice.play": "Play", // en
  "voice.pause": "Pause", // en
  "voice.share": "Share voice update", // en
  "collage.open": "Make a collage", // en
  "collage.title": "New collage", // en
  "collage.layouts": "Layouts", // en
  "collage.layout.2-cols": "Side by side", // en
  "collage.layout.2-rows": "One above the other", // en
  "collage.layout.3-top": "One big, two below", // en
  "collage.layout.3-rows": "Three rows", // en
  "collage.layout.3-side": "One tall, two beside it", // en
  "collage.layout.4-grid": "Grid of four", // en
  "collage.layout.4-top": "One big, three below", // en
  "collage.layout.4-rows": "Four rows", // en
  "collage.layout.5-split": "Two above, three below", // en
  "collage.layout.5-top": "One big, four below", // en
  "collage.layout.6-grid": "Two across, three down", // en
  "collage.layout.6-tall": "Three across, two down", // en
  "collage.photo": "Photo {n} of {count}", // en
  "collage.swap": "Swap with the next photo", // en
  "collage.remove": "Take this photo out", // en
  "collage.add": "Add photos", // en
  "collage.share": "Share collage", // en
  "collage.tooMany": "A collage can have up to {max} photos.", // en
  "collage.needTwo": "Pick {min} to {max} photos for a collage.", // en
  "sticker.onlyYou": "Only you will see the results", // en
  "strip.yourStory": "Seu story",
  "empty.addStory": "Adicionar story",
  "story.replyPill": "Enviar mensagem",
  "story.seenBy": "Visto por",
  "compose.tools": "Ferramentas do story",
};

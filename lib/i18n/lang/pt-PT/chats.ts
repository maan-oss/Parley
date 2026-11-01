import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ptPT: Translation<typeof en> = {
  "new.chooseContacts": "Escolher contactos",
  "new.checkContacts_one": "Verificar {count} contacto",
  "new.checkContacts_other": "Verificar {count} contactos",
  "new.noNumbers": "Nenhum dos seus contactos tem número.",
  "new.contactsDenied": "O Parley precisa de acesso aos seus contactos. Permita o acesso nas definições do seu telemóvel.",
  "imported": "Conversas importadas",
  "new.fromContacts": "A partir dos contactos do seu telemóvel",
  "new.fromContactsHint": "Verifique os números dos seus contactos",
  "new.importing": "A verificar…",
  "new.importNote": "O Parley verifica estes números uma vez e não guarda nenhum deles.",
  "new.importNone": "Nenhum destes números está no Parley.",
  title: "Conversas",
  backToChats: "Voltar às conversas",
  archived: "Arquivadas",
  locked: "Conversas bloqueadas",
  starred: "Mensagens com estrela",
  newChat: "Nova conversa",
  messageYourself: "Enviar mensagem a si próprio",
  messageYourselfHint: "Notas e lembretes para si próprio",
  hideList: "Ocultar conversas",
  showList: "Mostrar conversas",
  lockAgain: "Bloquear conversas novamente",
  lockedHidden: "As conversas bloqueadas voltaram a ficar ocultas",
  lockedNote: "Ficam ocultas das Conversas e da pesquisa até as abrir com o seu PIN. Os alertas destas conversas não mostram nomes nem texto.",
  lockedNew: "Conversas bloqueadas, novas mensagens",
  typing: "a escrever",
  typingNames_one: "{names} está a escrever",
  typingNames_other: "{names} estão a escrever",
  recording: "a gravar áudio",
  recordingNames_one: "{names} está a gravar áudio",
  recordingNames_other: "{names} estão a gravar áudio",
  mentionYou: "@você",
  mentioned: "Mencionou-o",
  unread_one: "{count} por ler",
  unread_other: "{count} por ler",
  unreadMuted_one: "{count} por ler, silenciada",
  unreadMuted_other: "{count} por ler, silenciadas",
  selected_one: "{count} selecionada",
  selected_other: "{count} selecionadas",
  "filter.label": "Filtrar conversas",
  "filter.all": "Todas",
  "filter.unread": "Por ler",
  "filter.groups": "Grupos",
  "filter.personal": "Pessoais",
  "folders.new": "Nova pasta",
  "folders.edit": "Editar pasta",
  "folders.name": "Nome da pasta",
  "folders.chats": "Conversas nesta pasta",
  "folders.hint": "Escolha as conversas que aparecem nesta pasta na sua lista de Conversas.",
  "folders.delete": "Eliminar pasta",
  "folders.deleteTitle": "Eliminar esta pasta?",
  "folders.deleteBody": "As conversas continuam na sua lista de Conversas. Só a pasta é removida.",
  "folders.deleteAction": "Eliminar",
  "folders.noChats": "Comece primeiro uma conversa e, depois, adicione-a a uma pasta.",
  "folders.limit": "Atingiu o limite de pastas. Elimine uma para criar outra.",
  "search.placeholder": "Pesquisar ou iniciar uma nova conversa",
  "search.locked": "Pesquisar conversas bloqueadas",
  "search.label": "Pesquisar conversas",
  "search.clear": "Limpar pesquisa",
  "menu.newGroup": "Novo grupo",
  "menu.newBroadcast": "Nova lista de transmissão",
  "menu.refresh": "Atualizar",
  "menu.markAllRead": "Marcar todas como lidas",
  "menu.settings": "Definições das conversas",
  "menu.keyboard": "Atalhos de teclado",
  "shortcut.add": "Adicionar atalho",
  "shortcut.remove": "Remover atalho",
  "shortcut.added": "Atalho adicionado",
  "shortcut.removed": "Atalho removido",
  "shortcut.list": "Atalhos",
  "shortcut.open": "Abrir {name}",
  "row.pin": "Afixar conversa",
  "row.unpin": "Desafixar conversa",
  "row.markRead": "Marcar como lida",
  "row.markUnread": "Marcar como não lida",
  "row.archive": "Arquivar conversa",
  "row.unarchive": "Desarquivar conversa",
  "row.delete": "Eliminar conversa",
  "row.options": "Opções de {name}",
  "swipe.pin": "Afixar",
  "swipe.unpin": "Desafixar",
  "swipe.archive": "Arquivar",
  "swipe.restore": "Repor",
  "empty.title": "Ainda não há conversas",
  "empty.text": "Procure alguém no Parley pelo nome, nome de utilizador ou número de telefone para iniciar uma conversa.",
  "empty.action": "Procurar alguém",
  "empty.noMatch": "Nenhuma conversa corresponde a “{query}”.",
  "empty.archived": "Não há conversas arquivadas.",
  "empty.locked": "Não há conversas bloqueadas.",
  "empty.filter": "Não há conversas neste filtro.",
  "desktop.title": "Parley para computador",
  "desktop.hint": "Escolha uma conversa para começar. Use {keys} para pesquisar em todas as conversas e mensagens.",
  "desktop.signedIn": "Sessão iniciada como {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Espaço",
  "new.search": "Nome, nome de utilizador ou telefone",
  "new.broadcastHint": "Uma mensagem, enviada a cada pessoa individualmente",
  "new.contacts": "Os seus contactos",
  "new.opening": "A abrir…",
  "new.onParley": "No Parley",
  "new.noMatch": "Ninguém no Parley corresponde à pesquisa. Verifique a grafia ou peça-lhe o nome de utilizador.",
  "new.emptyText": "Pesquise pelo nome, nome de utilizador ou número de telefone. Para conversar, a pessoa precisa de uma conta no Parley.",
  "group.search": "Pesquisar pessoas",
  "group.selected": "Selecionadas",
  "group.hint": "Pesquise pessoas no Parley para as adicionar. Só pode adicionar pessoas que tenham conta.",
  "group.choose": "Escolha pelo menos uma pessoa",
  "group.name": "Nome do grupo",
  "group.description": "Descrição (opcional)",
  "group.inCommunity": "Este grupo ficará dentro de {name}.",
  "group.members_one": "Membros · {count}",
  "group.members_other": "Membros · {count}",
  "group.creating": "A criar…",
  "group.create": "Criar grupo",
  "group.created": "Grupo “{name}” criado",
  "starredEmpty.title": "Não há mensagens com estrela",
  "starredEmpty.text": "Mantenha premida uma mensagem e, depois, escolha Adicionar estrela. Ela aparece aqui.",
  starredUnstar: "Remover estrela",
  "nav.label": "Principal",
  "nav.chats": "Conversas",
  "nav.people": "Pessoas",
  "nav.updates": "Atualizações",
  "nav.groups": "Grupos",
  "nav.calls": "Chamadas",
  "nav.settings": "Definições",
  "nav.updatesNew": "{label}, novas atualizações",
  "nav.badgeMax": "{count}+",
  "nav.profile": "O seu perfil",
  "nav.search": "Pesquisar (Ctrl K)",
  "nav.themeLight": "Tema: claro",
  "nav.themeDark": "Tema: escuro",
  "nav.newChat": "Iniciar uma nova conversa",
  "connection.connecting": "A ligar…",
  "connection.waiting": "A aguardar rede",
  "connection.back": "Ligado",
  "nav.unread_one": "{label}, {count} mensagem por ler",
  "nav.unread_other": "{label}, {count} mensagens por ler",
  "palette.placeholder": "Pesquisar conversas e mensagens",
  "palette.noMessages": "Ainda não há mensagens",
  "palette.fromYou": "Você: {text}",
  "palette.contact": "Contacto",
  "palette.group": "Grupo",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Nada corresponde a “{query}”.",
  "palette.move": "mover",
  "palette.open": "abrir",
  "palette.toggle": "alternar",
  "alert.locked": "Nova mensagem numa conversa bloqueada",
  "alert.newMessage": "Nova mensagem",
  "alert.mentioned": "{name} mencionou-o em {chat}",
  "alert.fromSender": "{name}: {text}",
  refreshed: "Atualizado",
  "search.archived": "Pesquisar conversas arquivadas",
  "search.messages": "Mensagens",
  "swipe.mute": "Silenciar",
  "swipe.unmute": "Reativar som",
  "swipe.read": "Lida",
  "swipe.unread": "Não lida",
  archivedKeep: "Estas conversas continuam arquivadas quando chegam novas mensagens.",
  archivedReturn: "Uma conversa volta às Conversas quando chega uma nova mensagem.",
  "palette.recent": "Conversas recentes",
  resizeList: "Redimensionar lista de conversas",
  "empty.showAll": "Mostrar todas as conversas",
  "feedback.title": "Comunicar um erro",
  "feedback.intro": "Diga-nos o que correu mal",
  "feedback.category": "Sobre o quê?",
  "feedback.optional": "Opcional",
  "feedback.label": "O que aconteceu?",
  "feedback.placeholder": "Por exemplo: depois de arquivar uma conversa, a lista deixou de deslizar.",
  "feedback.tooShort": "Acrescente algumas palavras sobre o que aconteceu.",
  "feedback.limit": "Enviou vários relatos na última hora. Tente novamente daqui a pouco.",
  "feedback.note": "Enviado com o ecrã em que estava e com o seu navegador, nunca com as suas mensagens.",
  "feedback.send": "Enviar relato",
  "feedback.sending": "A enviar…",
  "feedback.thanksTitle": "Obrigado por nos informar",
  "feedback.thanksText": "O seu relato chegou à equipa do Parley. Lemos todos.",
  "feedback.cat.messages": "Mensagens",
  "feedback.cat.chats": "Lista de conversas",
  "feedback.cat.calls": "Chamadas",
  "feedback.cat.groups": "Grupos",
  "feedback.cat.looks": "Aspeto incorreto",
  "feedback.cat.slow": "Lento ou bloqueado",
  "feedback.cat.other": "Outra coisa",
  "nav.feedback": "Comentários",
  "nav.themeCurrent": "Atual",
  "menu.archive": "Conversas arquivadas",
  "menu.allReadDone": "Todas as conversas marcadas como lidas",
  "menu.allReadAlready": "Já não tem nada por ler",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Claro",
  "nav.themeDarkShort": "Escuro",
  "recordingVideo": "a gravar vídeo",
  "recordingVideoNames_one": "{names} está a gravar vídeo",
  "recordingVideoNames_other": "{names} estão a gravar vídeo",
  "new.scanQr": "Ler código QR",
  "new.scanQrHint": "Envie uma mensagem a alguém lendo o código dessa pessoa",
  "contactLink.message": "Enviar mensagem",
  "contactLink.opening": "A abrir…",
  "contactLink.notNow": "Agora não",
  "contactLink.self": "Este é o seu código QR. As pessoas leem-no para lhe enviarem mensagens.",
  "contactLink.signedOut": "Inicie sessão no Parley para enviar uma mensagem a {name}.",
  "contactLink.invalidTitle": "Este código QR já não é válido",
  "contactLink.invalidText": "Pode ter sido reposto. Peça à pessoa o código ou a ligação atual.",
  "contactLink.openParley": "Abrir o Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shown in Favourites", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Pick a folder for this chat", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
  "alert.reacted": "Reacted to your message", // en
};

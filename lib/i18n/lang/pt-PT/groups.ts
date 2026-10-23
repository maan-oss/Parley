import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const ptPT: Translation<typeof en> = {
  "invite.title": "Convidar através de ligação",
  "invite.subtitle": "Qualquer pessoa com a ligação pode entrar",
  "invite.body": "Qualquer pessoa com esta ligação pode entrar em {name} sem ser adicionada. Redefina a ligação para que a antiga deixe de funcionar.",
  "invite.copy": "Copiar ligação",
  "invite.copied": "Ligação copiada",
  "invite.shareText": "Entre em {name} no Parley",
  "invite.reset": "Redefinir ligação",
  "invite.resetDone": "Nova ligação criada. A antiga já não funciona.",
  "invite.message": "Siga esta ligação para entrar no meu grupo do Parley “{name}”: {url}",
  "invite.linkMessage": "Siga esta ligação para entrar no meu grupo do Parley: {url}",
  "join.invalidTitle": "Esta ligação de convite já não é válida",
  "join.invalidText": "Peça a alguém do grupo uma nova.",
  "join.members_one": "{count} membro",
  "join.members_other": "{count} membros",
  "join.already": "Já está neste grupo.",
  "join.note": "Vai entrar com o seu nome, para que o grupo saiba que está aqui.",
  "join.open": "Abrir grupo",
  "join.joining": "A entrar…",
  "join.join": "Entrar no grupo",
  "join.request": "Pedir para entrar",
  "join.requestNote": "Este grupo aprova os novos membros. Um administrador decidirá se pode entrar.",
  "join.requested": "Pedido enviado. Um administrador vai analisá-lo.",
  "join.requestedNote": "Entrará assim que um administrador o aprovar. Pode fechar esta página.",
  "community.title": "Comunidades",
  "community.new": "Nova comunidade",
  "community.name": "Nome da comunidade",
  "community.about": "Sobre o quê? (opcional)",
  "community.description": "Descrição",
  "community.note": "Passa a ser o seu administrador. Só os administradores podem publicar no canal de anúncios.",
  "community.create": "Criar comunidade",
  "community.ready": "{name} está pronta",
  "community.yours": "As suas comunidades",
  "community.noDescription": "Sem descrição",
  "community.discover": "Descobrir",
  "community.members_one": "{count} membro",
  "community.members_other": "{count} membros",
  "community.joinButton": "Entrar",
  "community.joined": "Entrou em {name}",
  "community.empty": "Ainda não há comunidades. Crie uma para um conjunto de grupos, com um canal de anúncios.",
  "community.notFound": "Comunidade não encontrada.",
  "community.heading": "Comunidade",
  "community.groups_one": "{count} grupo",
  "community.groups_other": "{count} grupos",
  "community.groupsTitle": "Grupos",
  "community.announcements": "Anúncios · só os administradores publicam",
  "community.tapToJoin_one": "{count} membro · toque para entrar",
  "community.tapToJoin_other": "{count} membros · toque para entrar",
  "community.noGroups": "Ainda não há grupos.",
  "community.newGroup": "Novo grupo nesta comunidade",
  "community.leaveConfirm": "Sair de {name}? Também vai sair dos grupos.",
  "community.keep": "Manter",
  "community.leave": "Sair",
  "community.leaveTitle": "Sair da comunidade",
  "community.join": "Entrar na comunidade",
  "admin.nameRequired": "Um grupo precisa de um nome.",
  "admin.editInfo": "Editar informações do grupo",
  "admin.editInfoText": "Alterar o nome, a descrição e a foto do grupo.",
  "admin.send": "Enviar mensagens",
  "admin.sendText": "Escrever no grupo. Todos continuam a poder ler.",
  "admin.addMembers": "Adicionar membros",
  "admin.addMembersText": "Adicionar pessoas e partilhar a ligação de convite do grupo.",
  "admin.everyone": "Todos",
  "admin.onlyAdmins": "Só administradores",
  "admin.note": "Os administradores podem sempre fazer tudo isto. As alterações aparecem no grupo para todos.",
  "summary.none": "Todos podem editar as informações, enviar mensagens e adicionar pessoas",
  "summary.e": "Só os administradores podem editar as informações",
  "summary.s": "Só os administradores podem enviar mensagens",
  "summary.a": "Só os administradores podem adicionar pessoas",
  "summary.es": "Só os administradores podem editar as informações e enviar mensagens",
  "summary.ea": "Só os administradores podem editar as informações e adicionar pessoas",
  "summary.sa": "Só os administradores podem enviar mensagens e adicionar pessoas",
  "summary.esa": "Só os administradores podem editar as informações, enviar mensagens e adicionar pessoas",
  "refused.titleOne": "Não foi possível adicionar {name}",
  "refused.titleMany_one": "Não foi possível adicionar {count} pessoa",
  "refused.titleMany_other": "Não foi possível adicionar {count} pessoas",
  "refused.list": "Pessoas que não puderam ser adicionadas",
  "refused.text_one": "{names} não pode ser adicionado por causa das definições de privacidade.",
  "refused.text_other": "{names} não podem ser adicionados por causa das definições de privacidade.",
  "refused.invite": "Pode enviar-lhes uma ligação privada para entrarem.",
  "refused.notNow": "Agora não",
  "refused.sending": "A enviar…",
  "refused.send": "Enviar ligação de convite",
  "refused.sent": "Ligação de convite enviada",
  "refused.sentTo_one": "Ligação de convite enviada a {count} pessoa",
  "refused.sentTo_other": "Ligação de convite enviada a {count} pessoas",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} destinatário",
  "broadcast.recipients_other": "{count} destinatários",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} e mais {count}",
  "broadcast.chosen": "Escolhidos",
  "broadcast.remove": "Remover {name}",
  "broadcast.search": "Pesquisar nos seus contactos",
  "broadcast.loading": "A carregar os seus contactos…",
  "broadcast.noMatch": "Nenhum contacto corresponde a “{query}”.",
  "broadcast.pickedOf": "{count} de {max} selecionados",
  "broadcast.noContacts": "Ainda não há contactos",
  "broadcast.noContactsText": "As pessoas com quem conversa, com quem partilha um grupo ou a quem liga são os seus contactos. Quando tiver alguns, pode enviar-lhes mensagens em transmissão.",
  "broadcast.intro": "Cada pessoa recebe a sua mensagem na conversa que tem consigo. Ninguém vê quem mais está na lista, e as respostas chegam só a si.",
  "broadcast.listName": "Nome da lista",
  "broadcast.recipientsHeading": "Destinatários · {count}",
  "broadcast.create": "Criar lista de transmissão",
  "broadcast.editRecipients": "Editar destinatários",
  "broadcast.countOf": "{count} de {max}",
  "broadcast.updated": "Destinatários atualizados",
  "broadcast.deleteTitle": "Eliminar “{name}”?",
  "broadcast.deleteBody": "A lista e a respetiva conversa são removidas. As mensagens já enviadas continuam na conversa de cada pessoa consigo.",
  "broadcast.deleteList": "Eliminar lista",
  "broadcast.deleted": "Lista de transmissão eliminada",
  "broadcast.gone": "Esta lista de transmissão já não existe",
  "broadcast.goneText": "Esta lista de transmissão já não existe.",
  "broadcast.kinds": "As listas de transmissão podem enviar texto, fotos e mensagens de voz.",
  "broadcast.noViewOnce": "As fotos de visualização única não podem ser enviadas para uma lista de transmissão.",
  "broadcast.info": "Informações da lista de transmissão",
  "broadcast.rename": "Mudar o nome da lista",
  "broadcast.delete": "Eliminar lista de transmissão",
  "broadcast.label": "Lista de transmissão {name}",
  "broadcast.sendingTo": "Está a enviar para {recipients}. Cada um recebe a sua mensagem na conversa que tem consigo, e ninguém vê quem mais está na lista.",
  "broadcast.emptyTitle": "Ainda não enviou nada",
  "broadcast.emptyText": "Escreva abaixo para enviar uma mensagem, foto ou mensagem de voz a todos os destinatários desta lista de uma só vez.",
  "broadcast.readBy": "Lida por",
  "broadcast.deliveredTo": "Entregue a",
  "broadcast.notDelivered": "Ainda não entregue",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "A enviar para {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Voltar à lista",
  "broadcast.subtitle": "Lista de transmissão · {recipients}",
  "broadcast.created": "Criada {when}",
  "broadcast.infoNote": "As mensagens enviadas para esta lista chegam a cada pessoa na conversa que tem consigo. Ninguém vê quem mais está na lista, e as respostas chegam só a si.",
  "broadcast.lists": "Listas de transmissão",
  "broadcast.newList": "Nova lista",
  "invite.qr": "Código QR para entrar em {name}",
  "invite.scan": "Leia com a câmara de um telemóvel para entrar em {name}.",
  "invite.sendTitle": "Enviar o convite a…",
  "invite.sent": "Convite enviado para {chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};

import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const pt: Translation<typeof en> = {
  "invite.title": "Convidar por link",
  "invite.subtitle": "Qualquer pessoa com o link pode entrar",
  "invite.body": "Qualquer pessoa com este link pode entrar em {name} sem esperar ser adicionada. Redefina o link para que o antigo pare de funcionar.",
  "invite.copy": "Copiar link",
  "invite.copied": "Link copiado",
  "invite.shareText": "Entre em {name} no Parley",
  "invite.reset": "Redefinir link",
  "invite.resetDone": "Novo link criado. O antigo não funciona mais.",
  "invite.message": "Abra este link para entrar no meu grupo do Parley “{name}”: {url}",
  "invite.linkMessage": "Abra este link para entrar no meu grupo do Parley: {url}",
  "join.invalidTitle": "Este link de convite não é mais válido",
  "join.invalidText": "Peça um novo a alguém do grupo.",
  "join.members_one": "{count} membro",
  "join.members_other": "{count} membros",
  "join.already": "Você já está neste grupo.",
  "join.note": "Você vai entrar com seu nome, para o grupo ver que você está aqui.",
  "join.open": "Abrir grupo",
  "join.joining": "Entrando…",
  "join.join": "Entrar no grupo",
  "join.request": "Pedir para entrar",
  "join.requestNote": "Este grupo aprova novos membros. Um administrador decidirá se você pode entrar.",
  "join.requested": "Pedido enviado. Um administrador vai analisá-lo.",
  "join.requestedNote": "Você entrará assim que um administrador aprovar. Pode fechar esta página.",
  "community.title": "Comunidades",
  "community.new": "Nova comunidade",
  "community.name": "Nome da comunidade",
  "community.about": "Sobre o que é? (opcional)",
  "community.description": "Descrição",
  "community.note": "Você passa a ser admin dela. Só admins podem publicar no canal de avisos.",
  "community.create": "Criar comunidade",
  "community.ready": "{name} está pronta",
  "community.yours": "Suas comunidades",
  "community.noDescription": "Sem descrição",
  "community.discover": "Descobrir",
  "community.members_one": "{count} membro",
  "community.members_other": "{count} membros",
  "community.joinButton": "Entrar",
  "community.joined": "Você entrou em {name}",
  "community.empty": "Nenhuma comunidade ainda. Crie uma para reunir vários grupos, com um canal de avisos.",
  "community.notFound": "Comunidade não encontrada.",
  "community.heading": "Comunidade",
  "community.groups_one": "{count} grupo",
  "community.groups_other": "{count} grupos",
  "community.groupsTitle": "Grupos",
  "community.announcements": "Avisos · só os admins publicam",
  "community.tapToJoin_one": "{count} membro · toque para entrar",
  "community.tapToJoin_other": "{count} membros · toque para entrar",
  "community.noGroups": "Nenhum grupo ainda.",
  "community.newGroup": "Novo grupo nesta comunidade",
  "community.leaveConfirm": "Sair de {name}? Você também vai sair dos grupos dela.",
  "community.keep": "Ficar",
  "community.leave": "Sair",
  "community.leaveTitle": "Sair da comunidade",
  "community.join": "Entrar na comunidade",
  "admin.nameRequired": "Um grupo precisa de um nome.",
  "admin.editInfo": "Editar dados do grupo",
  "admin.editInfoText": "Mudar o nome, a descrição e a foto do grupo.",
  "admin.send": "Enviar mensagens",
  "admin.sendText": "Escrever no grupo. Todos continuam podendo ler.",
  "admin.addMembers": "Adicionar membros",
  "admin.addMembersText": "Adicionar pessoas e compartilhar o link de convite do grupo.",
  "admin.everyone": "Todos",
  "admin.onlyAdmins": "Só admins",
  "admin.note": "Os admins sempre podem fazer tudo isso. As mudanças aparecem no grupo para todos.",
  "summary.none": "Todos podem editar os dados, enviar mensagens e adicionar pessoas",
  "summary.e": "Só os admins podem editar os dados",
  "summary.s": "Só os admins podem enviar mensagens",
  "summary.a": "Só os admins podem adicionar pessoas",
  "summary.es": "Só os admins podem editar os dados e enviar mensagens",
  "summary.ea": "Só os admins podem editar os dados e adicionar pessoas",
  "summary.sa": "Só os admins podem enviar mensagens e adicionar pessoas",
  "summary.esa": "Só os admins podem editar os dados, enviar mensagens e adicionar pessoas",
  "refused.titleOne": "Não foi possível adicionar {name}",
  "refused.titleMany_one": "Não foi possível adicionar {count} pessoa",
  "refused.titleMany_other": "Não foi possível adicionar {count} pessoas",
  "refused.list": "Pessoas que não puderam ser adicionadas",
  "refused.text_one": "{names} não pode ser adicionado por causa das configurações de privacidade.",
  "refused.text_other": "{names} não podem ser adicionados por causa das configurações de privacidade.",
  "refused.invite": "Em vez disso, você pode enviar um link privado para entrarem.",
  "refused.notNow": "Agora não",
  "refused.sending": "Enviando…",
  "refused.send": "Enviar link de convite",
  "refused.sent": "Link de convite enviado",
  "refused.sentTo_one": "Link de convite enviado para {count} pessoa",
  "refused.sentTo_other": "Link de convite enviado para {count} pessoas",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} destinatário",
  "broadcast.recipients_other": "{count} destinatários",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} e mais {count}",
  "broadcast.chosen": "Escolhidos",
  "broadcast.remove": "Remover {name}",
  "broadcast.search": "Pesquisar seus contatos",
  "broadcast.loading": "Carregando seus contatos…",
  "broadcast.noMatch": "Nenhum contato corresponde a “{query}”.",
  "broadcast.pickedOf": "{count} de {max} selecionados",
  "broadcast.noContacts": "Nenhum contato ainda",
  "broadcast.noContactsText": "Seus contatos são as pessoas com quem você conversa, tem um grupo em comum ou para quem liga. Quando tiver alguns, poderá enviar transmissões para eles.",
  "broadcast.intro": "Cada pessoa recebe sua mensagem na própria conversa com você. Ninguém vê quem mais está na lista, e as respostas chegam só para você.",
  "broadcast.listName": "Nome da lista",
  "broadcast.recipientsHeading": "Destinatários · {count}",
  "broadcast.create": "Criar lista de transmissão",
  "broadcast.editRecipients": "Editar destinatários",
  "broadcast.countOf": "{count} de {max}",
  "broadcast.updated": "Destinatários atualizados",
  "broadcast.deleteTitle": "Apagar “{name}”?",
  "broadcast.deleteBody": "A lista e a conversa dela são removidas. As mensagens já enviadas continuam na conversa de cada pessoa com você.",
  "broadcast.deleteList": "Apagar lista",
  "broadcast.deleted": "Lista de transmissão apagada",
  "broadcast.gone": "Esta lista de transmissão não existe mais",
  "broadcast.goneText": "Esta lista de transmissão não existe mais.",
  "broadcast.kinds": "Listas de transmissão podem enviar texto, fotos e mensagens de voz.",
  "broadcast.noViewOnce": "Fotos de visualização única não podem ser enviadas para uma lista de transmissão.",
  "broadcast.info": "Dados da lista de transmissão",
  "broadcast.rename": "Renomear lista",
  "broadcast.delete": "Apagar lista de transmissão",
  "broadcast.label": "Lista de transmissão {name}",
  "broadcast.sendingTo": "Você está enviando para {recipients}. Cada um recebe sua mensagem na própria conversa com você, e ninguém vê quem mais está na lista.",
  "broadcast.emptyTitle": "Nada enviado ainda",
  "broadcast.emptyText": "Escreva abaixo para enviar uma mensagem, foto ou mensagem de voz para todos desta lista de uma vez.",
  "broadcast.readBy": "Lida por",
  "broadcast.deliveredTo": "Entregue a",
  "broadcast.notDelivered": "Ainda não entregue",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Enviando para {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Voltar para a lista",
  "broadcast.subtitle": "Lista de transmissão · {recipients}",
  "broadcast.created": "Criada {when}",
  "broadcast.infoNote": "As mensagens para esta lista chegam a cada pessoa na própria conversa com você. Ninguém vê quem mais está nela, e as respostas chegam só para você.",
  "broadcast.lists": "Listas de transmissão",
  "broadcast.newList": "Nova lista",
  "invite.qr": "QR code para entrar em {name}",
  "invite.scan": "Escaneie com a câmera do celular para entrar em {name}.",
  "invite.sendTitle": "Enviar o convite para…",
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

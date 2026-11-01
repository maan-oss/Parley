import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ptPT: Translation<typeof en> = {
  "appLock.biometric": "Desbloquear com impressão digital ou rosto",
  "appLock.useBiometric": "Usar impressão digital ou rosto",
  "appLock.biometricReason": "Desbloquear o Parley",
  "import.media.clear": "Limpar multimédia",
  "import.media.clearTitle": "Apagar os conteúdos multimédia de todos os seus dispositivos?",
  "import.media.clearText": "As fotos, os vídeos e os ficheiros desta conversa serão removidos de todos os seus dispositivos. As mensagens mantêm-se.",
  "import.media.clearConfirm": "Limpar multimédia",
  "import.media.cleared": "Conteúdos multimédia apagados",
  "import.contacts.title": "Contactos de um ficheiro",
  "import.contacts.text": "Use um ficheiro de contactos (.vcf) do seu telemóvel, iCloud ou Google Contacts.",
  "import.contacts.choose": "Escolher um ficheiro de contactos",
  "import.contacts.count_one": "{count} contacto com número",
  "import.contacts.count_other": "{count} contactos com número",
  "import.contacts.find": "Encontrar no Parley",
  "import.contacts.error": "Este ficheiro não tem contactos com número.",
  "import.row.title": "Importar conversas",
  "import.row.sub": "Traga conversas do WhatsApp ou do Telegram",
  "import.title": "Conversas importadas",
  "import.empty.title": "Sem conversas importadas",
  "import.empty.text": "As conversas que importa são encriptadas de ponta a ponta. Aparecem em todos os seus dispositivos, e o Parley não as consegue ler.",
  "import.count_one": "{count} mensagem",
  "import.count_other": "{count} mensagens",
  "import.files_one": "{count} ficheiro",
  "import.files_other": "{count} ficheiros",
  "import.choose": "Escolher um ficheiro",
  "import.another": "Escolher outro ficheiro",
  "import.reading": "A ler o ficheiro…",
  "import.review.title": "Escolha o que importar",
  "import.review.text": "Assinale as conversas a importar. Depois escolha o seu nome em cada uma.",
  "import.review.me": "Qual é o seu nome?",
  "import.review.notSure": "Não tenho certeza",
  "import.review.import_one": "Importar {count} conversa",
  "import.review.import_other": "Importar {count} conversas",
  "import.review.none": "Escolha uma conversa",
  "import.saving": "A importar… {done} de {total}",
  "import.done.title": "Conversas importadas",
  "import.done.text": "Já estão aqui e chegam aos seus outros dispositivos à medida que sincronizam.",
  "import.missing_one": "{count} ficheiro não estava na exportação, por isso não pode ser mostrado.",
  "import.missing_other": "{count} ficheiros não estavam na exportação, por isso não podem ser mostrados.",
  "import.error.notExport": "Isto não é uma exportação do WhatsApp ou do Telegram.",
  "import.error.read": "O Parley não conseguiu ler esse ficheiro.",
  "import.viewer.note": "Encriptado de ponta a ponta. O Parley não consegue ler estas conversas, e elas aparecem em todos os seus dispositivos.",
  "import.syncing": "A enviar para os seus outros dispositivos…",
  "import.media.missing": "Não está na exportação",
  "import.media.open": "Abrir",
  "import.remove": "Remover conversa",
  "import.remove.title": "Remover esta conversa?",
  "import.remove.text": "É removida deste dispositivo e dos seus outros dispositivos. O seu ficheiro de exportação não é alterado.",
  "import.remove.confirm": "Remover",
  "import.how.title": "Como exportar",
  "import.how.whatsapp": "No WhatsApp, abra a conversa e escolha Exportar conversa. Escolha Incluir multimédia para trazer fotos e notas de voz e depois guarde o ficheiro.",
  "import.how.telegram": "No Telegram Desktop, escolha Exportar histórico de conversa e selecione JSON. Depois escolha esse ficheiro aqui.",
  "chats.showUpdates": "Mostrar atualizações",
  "chats.showUpdatesOn": "As atualizações aparecem na sua lista de conversas",
  "chats.showUpdatesOff": "As atualizações estão ocultas na sua lista de conversas",
  "notify.testAlert": "Enviar alerta de teste",
  "notify.testAlertSub": "Envia um para cada um dos seus dispositivos",
  "notify.testAlertOff": "Ative primeiro os alertas acima",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de teste enviado. Deverá chegar em poucos segundos.",
  "notify.testNone": "Ainda não há nenhum dispositivo configurado para alertas.",
  "notify.testBody": "Os alertas estão a funcionar neste dispositivo.",
  "privacy.messagesQuestion": "Quem lhe pode enviar mensagens",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Ninguém pode iniciar uma conversa consigo",
  "backup.sub": "Guarde as suas mensagens num ficheiro que só a sua frase-chave abre",
  "backup.saveTitle": "Guardar uma cópia de segurança",
  "backup.saveBody": "O Parley escreve as mensagens que este navegador já leu num único ficheiro e encripta-o com a sua frase-chave. O Parley não guarda o ficheiro. Se perder a frase-chave, a cópia de segurança não poderá ser aberta.",
  "backup.passphrase": "Frase-chave",
  "backup.again": "Escreva-a novamente",
  "backup.save": "Guardar cópia de segurança",
  "backup.saving": "A criar a cópia de segurança…",
  "backup.saved_one": "Cópia de segurança guardada com {count} mensagem.",
  "backup.saved_other": "Cópia de segurança guardada com {count} mensagens.",
  "backup.restoreTitle": "Restaurar uma cópia de segurança",
  "backup.restoreBody": "Escolha um ficheiro de cópia de segurança e introduza a respetiva frase-chave. As mensagens voltam a este navegador e a página é recarregada.",
  "backup.file": "Ficheiro de cópia de segurança",
  "backup.restore": "Restaurar",
  "backup.restoring": "A restaurar…",
  "backup.restored_one": "Restaurada {count} mensagem. A recarregar…",
  "backup.restored_other": "Restauradas {count} mensagens. A recarregar…",
  back: "Voltar às definições",
  title: "Definições",
  "section.account": "Conta",
  "section.privacy": "Privacidade",
  "section.devices": "Dispositivos associados",
  "section.chats": "Conversas",
  "section.notifications": "Notificações",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Acessibilidade",
  "section.storage": "Os seus dados",
  "section.help": "Ajuda e informações",
  "section.notFound": "Não encontrado",
  "section.missing": "Esta página de definições não existe.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Claro",
  "appearance.themeDark": "Escuro",
  "appearance.languageHint": "Os menus e as etiquetas mudam de imediato. As mensagens mantêm o idioma em que foram escritas.",
  "home.aboutEmpty": "Adicionar uma frase de apresentação",
  "home.accountSub": "Foto, nome, nome de utilizador, telefone, palavra-passe, os seus dados",
  "home.privacySub": "Visto pela última vez, foto, apresentação, grupos, estado, confirmações de leitura, pessoas bloqueadas",
  "home.devicesSub": "Onde tem sessão iniciada, associar um novo dispositivo",
  "home.chatsSub": "Novas conversas, arquivo, multimédia, conversas bloqueadas",
  "home.notificationsSub": "Mensagens, grupos, chamadas, toque de mensagem",
  "home.accessibilitySub": "Movimento, tamanho do texto, contraste",
  "home.helpSub": "Perguntas, atalhos de teclado, o que o Parley ainda não faz",
  "home.signOut": "Terminar sessão",
  "home.signingOut": "A terminar sessão…",
  "home.signOutTitle": "Terminar sessão no Parley?",
  "home.signOutBody": "Este navegador vai esquecer as suas conversas e chaves. Pode voltar a iniciar sessão quando quiser.",
  "home.signOutAction": "Terminar sessão",
  "home.signedInAs": "Sessão iniciada como {handle}",
  "account.photoUpdated": "Foto de perfil atualizada",
  "account.photoRemoved": "Foto de perfil removida",
  "account.name": "Nome",
  "account.about": "Apresentação",
  "account.saveProfile": "Guardar perfil",
  "account.profileSaved": "Perfil guardado",
  "account.saving": "A guardar…",
  "profile.editName": "Editar nome",
  "profile.editAbout": "Editar apresentação",
  "profile.addAbout": "Escrever uma frase sobre si",
  "profile.hint": "Toque no seu nome, na sua frase ou no seu banner para o alterar.",
  "profile.bannerUpdated": "Banner atualizado",
  "profile.bannerRemoved": "Banner removido",
  "bump.open": "Encostar para partilhar",
  "bump.title": "Encostar para partilhar",
  "bump.listenTitle": "Encoste os telemóveis um ao outro",
  "bump.timeout": "Nenhum telemóvel ficou perto o suficiente",
  "bump.again": "Tentar novamente",
  "bump.noSound": "Este navegador não consegue partilhar por som",
  "bump.micOff": "Permita o microfone para o Parley poder usar o encostar",
  "bump.save": "Guardar contacto",
  "bump.notNow": "Agora não",
  "bump.saved": "Guardado nos seus contactos",
  "username.title": "Nome de utilizador",
  "username.changed": "O seu nome de utilizador é agora {handle}",
  "username.wait": "Alterou o seu nome de utilizador recentemente. Pode voltar a alterá-lo a {date}.",
  "username.invalid": "Use de 3 a 24 letras minúsculas, números, pontos ou sublinhados.",
  "username.rules": "De 3 a 24 letras minúsculas, números, pontos ou sublinhados. Pode alterá-lo uma vez a cada 14 dias.",
  "username.change": "Alterar nome de utilizador",
  "phone.title": "Número de telefone",
  "phone.placeholder": "Opcional, por exemplo +351 912 000 000",
  "phone.hint": "As pessoas podem encontrá-lo pelo número quando pesquisam no Parley. O seu número nunca é mostrado a ninguém nos resultados da pesquisa.",
  "phone.save": "Guardar número",
  "phone.saved": "Número de telefone guardado",
  "phone.removed": "Número de telefone removido",
  "password.title": "Palavra-passe",
  "password.mismatch": "As novas palavras-passe não coincidem.",
  "password.changed": "Palavra-passe alterada. A sessão foi terminada nos outros dispositivos.",
  "password.current": "Palavra-passe atual",
  "password.newPlaceholder": "Nova palavra-passe ({min} ou mais caracteres)",
  "password.new": "Nova palavra-passe",
  "password.againPlaceholder": "Escreva novamente a nova palavra-passe",
  "password.confirm": "Confirmar nova palavra-passe",
  "password.changing": "A alterar…",
  "password.change": "Alterar palavra-passe",
  "twoStep.title": "Verificação em dois passos",
  "passkeys.title": "Chaves de acesso",
  "passkeys.intro": "Inicie sessão com a sua impressão digital, rosto ou bloqueio de ecrã, em vez da palavra-passe.",
  "passkeys.none": "Ainda não há chaves de acesso.",
  "passkeys.addedOn": "Adicionada em {date}",
  "passkeys.lastUsed": "Usada pela última vez em {date}",
  "passkeys.neverUsed": "Ainda não usada",
  "passkeys.namePlaceholder": "Dê um nome a esta chave de acesso",
  "passkeys.add": "Adicionar uma chave de acesso",
  "passkeys.remove": "Remover",
  "passkeys.removeTitle": "Remover esta chave de acesso?",
  "passkeys.removeText": "Já não vai poder iniciar sessão com ela.",
  "passkeys.removed": "Chave de acesso removida",
  "passkeys.added": "Chave de acesso adicionada",
  "passkeys.unsupported": "Este navegador não pode usar chaves de acesso.",
  "passkeys.defaultName": "Chave de acesso",
  "twoStep.turnedOn": "A verificação em dois passos está ativa",
  "twoStep.turnedOff": "A verificação em dois passos está desativada",
  "twoStep.checking": "A verificar…",
  "twoStep.onText": "Ativa. Para iniciar sessão é preciso um código da sua aplicação de autenticação.",
  "twoStep.yourPassword": "A sua palavra-passe",
  "twoStep.passwordLabel": "Palavra-passe para desativar a verificação em dois passos",
  "twoStep.turnOff": "Desativar",
  "twoStep.turnOffButton": "Desativar verificação em dois passos",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Copiar chave de configuração",
  "twoStep.keyCopied": "Chave de configuração copiada",
  "twoStep.codePlaceholder": "Código de 6 dígitos",
  "twoStep.codeLabel": "Código da sua aplicação",
  "twoStep.turnOn": "Ativar",
  "twoStep.offText": "Desativada. Adicione um segundo passo para iniciar sessão a partir de um novo dispositivo.",
  "twoStep.setUp": "Configurar",
  "recovery.title": "Código de recuperação",
  "recovery.created": "Novo código de recuperação criado. O antigo já não funciona.",
  "recovery.text": "Use este código com o seu nome de utilizador para repor uma palavra-passe esquecida. Criar um novo código faz com que o antigo deixe de funcionar.",
  "recovery.passwordLabel": "Palavra-passe para criar um novo código de recuperação",
  "recovery.createCode": "Criar novo código",
  "recovery.createNew": "Criar um novo código de recuperação",
  "recovery.sheetTitle": "O seu novo código de recuperação",
  "recovery.sheetText": "Anote-o e guarde-o num local seguro. Não voltará a ser mostrado.",
  "recovery.saved": "Já o guardei",
  "data.download": "Transferir os meus dados",
  "data.downloadSub": "Um ZIP com as suas conversas, chamadas, estados, definições e multimédia",
  "deleteAccount.row": "Eliminar conta",
  "deleteAccount.rowSub": "Remove o seu perfil, as conversas que iniciou e os seus dados",
  "deleteAccount.title": "Eliminar a sua conta?",
  "deleteAccount.body": "Isto não pode ser desfeito. Sai de todos os grupos, as suas mensagens são removidas das conversas, e os seus contactos veem “Conta eliminada” no seu lugar.",
  "deleteAccount.name": "Conta eliminada",
  "deleteAccount.passwordLabel": "Palavra-passe para eliminar a conta",
  "deleteAccount.keep": "Manter conta",
  "deleteAccount.deleting": "A eliminar…",
  "visibility.everyone": "Todos",
  "visibility.contacts": "Os meus contactos",
  "visibility.nobody": "Ninguém",
  "privacy.lastSeen": "Visto pela última vez online",
  "privacy.lastSeenQuestion": "Quem pode ver quando esteve online pela última vez",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Quem pode ver a sua foto de perfil",
  "privacy.about": "Apresentação",
  "privacy.aboutQuestion": "Quem pode ver a sua frase de apresentação",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quem o pode adicionar a grupos",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Chamadas",
  "privacy.silenceCalls": "Silenciar chamadas de desconhecidos",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Mensagens",
  "privacy.readReceipts": "Confirmações de leitura",
  "privacy.readReceiptsSub": "Marcas azuis quando leu uma mensagem",
  "privacy.typing": "Indicador de escrita",
  "privacy.typingSub": "Permitir que as pessoas vejam quando está a escrever",
  "privacy.blocked": "Bloqueadas ({count})",
  "privacy.noneBlocked": "Ninguém está bloqueado",
  "privacy.unknownPerson": "Pessoa desconhecida",
  "privacy.unblocked": "Desbloqueada",
  "devices.title": "Usar o Parley noutro navegador",
  "devices.text": "Mostre aqui um código, leia-o ou escreva-o no outro lado e, depois, autorize. Não é preciso palavra-passe no novo navegador.",
  "devices.signedIn": "Sessão iniciada",
  "devices.thisDevice": "{device} · este dispositivo",
  "devices.activeNow": "Ativo agora · desde {since}",
  "devices.lastActive": "Ativo pela última vez {when} · desde {since}",
  "devices.signOut": "Terminar sessão em {device}",
  "devices.signedOut": "Sessão terminada nesse dispositivo",
  "devices.othersTitle": "Terminar sessão nos outros dispositivos?",
  "devices.othersBody": "Em todos, exceto neste dispositivo, terá de voltar a iniciar sessão.",
  "devices.othersAction": "Terminar sessão nos outros",
  "devices.othersDone": "Sessão terminada nos outros dispositivos",
  "devices.signOutAll": "Terminar sessão em todos os outros dispositivos",
  "devices.label": "{browser} em {os}",
  "devices.browser": "Navegador",
  "devices.unknownOs": "Dispositivo desconhecido",
  "timer.off": "Desativado",
  "timer.offSub": "As mensagens ficam até alguém as eliminar",
  "timer.24h": "24 horas",
  "timer.24hSub": "As mensagens desaparecem após um dia",
  "timer.7d": "7 dias",
  "timer.7dSub": "As mensagens desaparecem após uma semana",
  "timer.90d": "90 dias",
  "timer.90dSub": "As mensagens desaparecem após três meses",
  "chats.display": "Visualização",
  "chats.enterSends": "Enter envia",
  "chats.enterSendsSub": "No computador: Enter envia, Shift+Enter acrescenta uma linha",
  "chats.listOpensOn": "A lista de conversas abre em",
  "chats.newChats": "Novas conversas",
  "chats.timer": "Mensagens com desaparecimento predefinidas",
  "chats.timerOffSub": "Desativado. As novas conversas mantêm as suas mensagens",
  "chats.timerOn": "As novas conversas começam com {length}",
  "chats.timerOff": "As novas conversas mantêm as suas mensagens",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arquivo",
  "chats.keepArchived": "Manter conversas arquivadas",
  "chats.keepArchivedOn": "As novas mensagens não as desarquivam",
  "chats.keepArchivedOff": "As novas mensagens fazem-nas voltar",
  "chats.links": "Ligações",
  "chats.linkPreviews": "Pré-visualização de ligações",
  "chats.linkPreviewsOn": "Cartões para ligações web nas conversas",
  "chats.linkPreviewsOff": "Sem cartões, e nada é obtido para as ligações que envia",
  "chats.voiceTranscripts": "Transcrições de mensagens de voz",
  "chats.voiceTranscriptsOn": "As mensagens de voz recebem uma versão escrita, enviada com elas.",
  "chats.voiceTranscriptsOff": "As mensagens de voz são enviadas sem versão escrita.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Histórico",
  "chats.clearAll": "Limpar todas as conversas",
  "chats.clearAllSub": "Esvazia todas as conversas. As conversas continuam na sua lista.",
  "chats.clearAllTitle": "Limpar todas as conversas?",
  "chats.clearAllBody": "Todas as mensagens são removidas das suas conversas. Os grupos e os contactos mantêm-se.",
  "chats.clearAllAction": "Limpar tudo",
  "chats.cleared": "Todas as conversas limpas",
  "locked.count_one": "{count} conversa, aberta com o seu PIN",
  "locked.count_other": "{count} conversas, abertas com o seu PIN",
  "locked.none": "Nenhuma bloqueada neste momento",
  "locked.start": "Bloqueie uma conversa a partir do respetivo ecrã de informações para começar",
  "locked.show": "Mostrar na lista de conversas",
  "locked.showOn": "Uma linha no topo das Conversas",
  "locked.showOff": "Abri-las apenas daqui",
  "locked.showLabel": "Mostrar conversas bloqueadas na lista de conversas",
  "locked.changePin": "Alterar PIN",
  "locked.changePinSub": "O PIN que abre todas as conversas bloqueadas",
  "locked.turnOff": "Desativar bloqueio de conversas",
  "locked.turnOffSub": "Desbloqueia todas as conversas e esquece o PIN",
  "locked.currentPin": "Introduza o seu PIN atual",
  "locked.currentPinHint": "O PIN que usa para abrir as conversas bloqueadas.",
  "locked.newPin": "Escolha um novo PIN",
  "locked.newPinHint": "De 4 a 6 dígitos.",
  "locked.newPinAgain": "Escreva novamente o novo PIN",
  "locked.pinChanged": "PIN alterado",
  "locked.turnOffHint": "Cada conversa bloqueada volta às Conversas, e o PIN é esquecido.",
  "locked.turnedOff": "O bloqueio de conversas está desativado. As conversas bloqueadas voltaram às Conversas.",
  "notify.desktopOn": "Os alertas no computador estão ativos",
  "notify.stayOff": "Os alertas continuam desativados",
  "notify.pushOn": "Os alertas estão ativos neste navegador",
  "notify.pushOff": "Os alertas estão desativados neste navegador",
  "notify.closedOn": "Ativo neste navegador, mesmo quando o Parley está fechado",
  "notify.closedOff": "Receber mensagens e chamadas neste navegador quando o Parley está fechado",
  "notify.blocked": "Bloqueado nas definições de site do navegador",
  "notify.closedUnsupported": "Este navegador não consegue mostrar alertas enquanto o Parley está fechado",
  "notify.messages": "Mensagens",
  "notify.messagesSub": "Novas mensagens em conversas individuais",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Novas mensagens em grupos e anúncios",
  "notify.calls": "Chamadas",
  "notify.callsSub": "Chamadas de voz e de vídeo recebidas",
  "notify.previews": "Mostrar pré-visualizações",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Sons",
  "notify.soundsSub": "Um som com cada alerta",
  "notify.permGranted": "Ativo enquanto o Parley estiver aberto noutro separador",
  "notify.permUnsupported": "Não suportado neste navegador",
  "notify.permDefault": "Permitir que os alertas apareçam quando está noutro lado",
  "notify.desktop": "Alertas no computador",
  "notify.allow": "Permitir",
  "notify.on": "Ativado",
  "notify.off": "Desativado",
  "notify.closed": "Alertas com o Parley fechado",
  "notify.sendFor": "Enviar-me alertas de",
  "notify.tone": "Toque de mensagem",
  "notify.play": "Reproduzir {tone}",
  "notify.toneOn": "Toca quando chega uma mensagem enquanto o Parley está aberto, a menos que essa conversa esteja no ecrã ou silenciada.",
  "notify.toneOff": "Os sons estão desativados, por isso as mensagens chegam em silêncio. Ative os Sons acima para ouvir este toque.",
  "notify.footer": "Os alertas no computador aparecem enquanto o Parley estiver aberto num separador em segundo plano. Os alertas com o Parley fechado são definidos por navegador. No iPhone e no iPad, adicione primeiro o Parley ao ecrã principal e, depois, ative-os aí.",
  "tone.glass": "Vidro",
  "tone.glassHint": "Duas batidas brilhantes",
  "tone.pop": "Pop",
  "tone.popHint": "Um som rápido e ascendente",
  "tone.chime": "Carrilhão",
  "tone.chimeHint": "Três notas ascendentes",
  "tone.drop": "Gota",
  "tone.dropHint": "Uma gota de água a cair",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Guardado na sua conta",
  "storage.chats": "Conversas",
  "storage.texts": "Mensagens de texto",
  "storage.media": "Fotos, notas de voz e autocolantes",
  "storage.documents": "Documentos",
  "storage.none": "Nenhum",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Estados",
  "storage.statusesValue": "{mine} seus · {others} de outros",
  "storage.calls": "Entradas do registo de chamadas",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Movimento e contraste",
  "a11y.reduceMotion": "Reduzir movimento",
  "a11y.reduceMotionSub": "Desativa a maioria das animações",
  "a11y.highContrast": "Contraste elevado",
  "a11y.highContrastSub": "Bordas e texto mais fortes",
  "a11y.textSize": "Tamanho do texto",
  "a11y.sizeDefault": "Predefinido",
  "a11y.sizeLarger": "Maior",
  "a11y.sizeLargest": "O maior",
  "a11y.textNote": "O texto aumenta em toda a aplicação.",
  "help.shortcutsSub": "Pesquisa, nova conversa, arquivo, envio",
  "help.questions": "Perguntas frequentes",
  "help.q1": "Como encontro alguém?",
  "help.a1": "Toque no botão de nova mensagem nas Conversas e pesquise pelo nome, nome de utilizador ou número de telefone. Só aparece quem tiver uma conta no Parley.",
  "help.q2": "Como crio um grupo?",
  "help.a2": "Toque no botão de nova mensagem, escolha Novo grupo, selecione pessoas e, depois, dê-lhe um nome.",
  "help.q3": "O que são comunidades?",
  "help.a3": "Uma comunidade tem um canal de anúncios, onde só os administradores publicam, e os grupos que os seus membros criarem. Entre numa a partir das Comunidades.",
  "help.q4": "Como funcionam as chamadas agendadas?",
  "help.q5": "Como funcionam as chamadas de grupo?",
  "help.q6": "Como oculto uma conversa?",
  "help.a6": "Abra o respetivo ecrã de informações e ative o Bloqueio da conversa. Ela passa para as Conversas bloqueadas, no topo das Conversas, que se abrem com o seu PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Escolha uma secção para ver e alterar as respetivas definições.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Tema da conversa",
  "wallpaper.plain": "Simples",
  "wallpaper.photo": "A sua foto",
  "wallpaper.upload": "Carregar foto",
  "wallpaper.change": "Alterar foto",
  "wallpaper.uploading": "A carregar foto…",
  "wallpaper.photoSet": "Foto definida como tema da conversa",
  "wallpaper.photoRemoved": "Foto removida",
  "wallpaper.remove": "Remover foto",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "O que os outros veem",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Qualquer pessoa no Parley",
  "privacy.contactsSub": "Pessoas com quem conversou ou a quem ligou",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Ninguém o pode adicionar",
  "privacy.photoNote": "As pessoas que não podem ver a sua foto veem as suas iniciais.",
  "privacy.blockedTitle": "Bloqueadas",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Para bloquear alguém, abra as informações da respetiva conversa.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear {name}",
  "notify.style": "Estilo de alertas",
  "notify.reactions": "Reações",
  "notify.reactionsSub": "Quando alguém reage à sua mensagem",
  "chats.callLog": "Histórico de chamadas",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "O histórico de chamadas é guardado até ser apagado",
  "chats.callLogOn": "Os registos de chamadas são apagados após {length}",
  "chats.fullQuality": "Enviar fotos em qualidade total",
  "chats.fullQualitySub": "As fotos mantêm o tamanho e os detalhes",
  "appLock.title": "Bloqueio da aplicação",
  "appLock.note": "Pede um PIN para abrir o Parley neste dispositivo. Não é o bloqueio do seu telemóvel. Fica guardado apenas neste dispositivo e bloqueia o ecrã; as conversas mantêm-se como estão.",
  "appLock.onSub": "Ativado. O Parley pede o PIN depois de um período de ausência",
  "appLock.offSub": "Desativado. O Parley abre sem PIN",
  "appLock.setTitle": "Ativar bloqueio da aplicação",
  "appLock.turnOn": "Ativar",
  "appLock.on": "O bloqueio da aplicação está ativado",
  "appLock.off": "O bloqueio da aplicação está desativado",
  "appLock.change": "Alterar PIN",
  "appLock.changeSub": "Escolha um novo PIN para o bloqueio da aplicação",
  "appLock.changed": "PIN do bloqueio da aplicação alterado",
  "appLock.turnOff": "Desativar bloqueio da aplicação",
  "appLock.offHint": "Introduza o PIN do bloqueio da aplicação para o desativar",
  "appLock.after": "Bloquear após",
  "appLock.now": "Imediatamente",
  "appLock.oneMinute": "1 minuto de ausência",
  "appLock.fiveMinutes": "5 minutos de ausência",
  "appLock.newPin": "Novo PIN",
  "appLock.newPinHint": "De 4 a 6 dígitos",
  "appLock.again": "Introduza-o novamente",
  "appLock.currentPin": "PIN atual",
  "appLock.currentPinHint": "O PIN que utiliza agora",
  "appLock.enter": "Introduza o seu PIN",
  "appLock.lockedHint": "De 4 a 6 dígitos",
  "appLock.lockedTitle": "O Parley está bloqueado",
  "appLock.lockedSub": "Introduza o PIN do bloqueio da aplicação para o abrir",
  "appLock.unlock": "Desbloquear",
  "clockOff": "O relógio do seu dispositivo está {minutes} minutos desfasado, pelo que as horas das mensagens que envia podem estar erradas. Ative a data e a hora automáticas nas definições do dispositivo.",
  "home.invite": "Convidar um amigo",
  "home.inviteSub": "Enviar a alguém a ligação para o Parley",
  "home.inviteText": "Junta-te a mim no Parley",
  "help.feedbackSub": "Diga à equipa o que funciona e o que não funciona",
  "help.privacy": "Política de privacidade",
  "help.privacySub": "Como o Parley trata os seus dados",
  "storage.sent": "Enviado",
  "storage.received": "Recebido",
  "storage.mediaSent": "Fotos, vídeos, notas de voz e ficheiros enviados",
  "storage.mediaReceived": "Fotos, vídeos, notas de voz e ficheiros recebidos",
  "storage.lessData": "Usar menos dados nas chamadas",
  "storage.lessDataOn": "Qualidade mais baixa, menos dados",
  "storage.lessDataOff": "Qualidade completa",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Utilização da rede",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Proteger endereço IP nas chamadas",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Permitir efeitos da câmara",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Chamadas de desconhecidos",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Tocar normalmente",
  "privacy.filterNeverSub": "As chamadas de qualquer pessoa que lhe possa ligar tocam normalmente.",
  "privacy.filterAsk": "Perguntar porque estão a ligar",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "O seu nome e foto, conversas a trazer e notificações",
  "help.a4": "Abra as Chamadas e toque em Agendar, ou toque em Agendar nas informações de alguém. Escolha quem, o dia e a hora. O Parley lembra-o cinco minutos antes, e a chamada começa a partir do respetivo cartão em Próximas.",
  "help.a5": "Toque no botão de chamada num grupo. Uma chamada de voz ou de vídeo toca para todas as pessoas do grupo que estiverem livres; uma conversa de voz não toca para ninguém e os outros entram quando quiserem. Qualquer pessoa do grupo pode entrar numa chamada em curso a partir da faixa no topo da conversa. Até 16 pessoas.",
  "locked.note": "O bloqueio de conversas mantém as conversas fora de vista nos seus ecrãs, e as respetivas notificações não mostram nomes nem texto. As conversas bloqueadas são encriptadas de ponta a ponta como todas as outras; o PIN apenas as oculta neste dispositivo.",
  "qr.open": "Código QR",
  "qr.title": "Código QR",
  "qr.mine": "O meu código",
  "qr.scan": "Ler código",
  "qr.contact": "Contacto do Parley",
  "qr.codeLabel": "Código QR para enviar uma mensagem a {name} no Parley",
  "qr.private": "O seu código QR é privado. Qualquer pessoa com quem o partilhar pode lê-lo para lhe enviar mensagens, mesmo que só os seus contactos o possam fazer.",
  "qr.copyLink": "Copiar ligação",
  "qr.copied": "Ligação copiada",
  "qr.shareText": "Envie uma mensagem a {name} no Parley",
  "qr.reset": "Repor código QR",
  "qr.resetTitle": "Repor o seu código QR?",
  "qr.resetBody": "O seu código QR e a sua ligação atuais deixarão de funcionar. Quem os tiver vai precisar do seu novo código.",
  "qr.resetAction": "Repor",
  "qr.resetDone": "Código QR reposto",
  "qr.pointCamera": "Aponte a câmara para um código QR do Parley",
  "qr.scanHint": "Leia o código QR do Parley de alguém para ver quem é e enviar-lhe uma mensagem.",
  "qr.fromPhoto": "Ler a partir de uma foto",
  "qr.scanAgain": "Ler novamente",
  "qr.reading": "A ler a foto…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "A preparar a transferência",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};

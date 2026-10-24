import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const pt: Translation<typeof en> = {
  "appLock.biometric": "Desbloquear com impressão digital ou rosto",
  "appLock.useBiometric": "Usar impressão digital ou rosto",
  "appLock.biometricReason": "Desbloquear o Parley",
  "import.media.clear": "Limpar mídia",
  "import.media.clearTitle": "Apagar a mídia de todos os seus dispositivos?",
  "import.media.clearText": "As fotos, os vídeos e os arquivos deste chat serão removidos de todos os seus dispositivos. As mensagens continuam.",
  "import.media.clearConfirm": "Limpar mídia",
  "import.media.cleared": "Mídia apagada",
  "import.contacts.title": "Contatos de um arquivo",
  "import.contacts.text": "Use um arquivo de contatos (.vcf) do seu celular, iCloud ou Google Contacts.",
  "import.contacts.choose": "Escolher um arquivo de contatos",
  "import.contacts.count_one": "{count} contato com número",
  "import.contacts.count_other": "{count} contatos com número",
  "import.contacts.find": "Encontrar no Parley",
  "import.contacts.error": "Este arquivo não tem contatos com número.",
  "import.row.title": "Importar conversas",
  "import.row.sub": "Traga conversas do WhatsApp ou do Telegram",
  "import.title": "Conversas importadas",
  "import.empty.title": "Nenhuma conversa importada",
  "import.empty.text": "Os chats que você importa são criptografados de ponta a ponta. Eles aparecem em todos os seus dispositivos, e o Parley não consegue lê-los.",
  "import.count_one": "{count} mensagem",
  "import.count_other": "{count} mensagens",
  "import.files_one": "{count} arquivo",
  "import.files_other": "{count} arquivos",
  "import.choose": "Escolher um arquivo",
  "import.another": "Escolher outro arquivo",
  "import.reading": "Lendo o arquivo…",
  "import.review.title": "Escolha o que importar",
  "import.review.text": "Marque as conversas que quer importar. Depois escolha seu nome em cada uma.",
  "import.review.me": "Qual nome é o seu?",
  "import.review.notSure": "Não sei",
  "import.review.import_one": "Importar {count} conversa",
  "import.review.import_other": "Importar {count} conversas",
  "import.review.none": "Escolha uma conversa",
  "import.saving": "Importando… {done} de {total}",
  "import.done.title": "Conversas importadas",
  "import.done.text": "Eles já estão aqui e chegam aos seus outros dispositivos conforme sincronizam.",
  "import.missing_one": "{count} arquivo não estava na exportação, então não pode ser mostrado.",
  "import.missing_other": "{count} arquivos não estavam na exportação, então não podem ser mostrados.",
  "import.error.notExport": "Isto não é uma exportação do WhatsApp ou do Telegram.",
  "import.error.read": "O Parley não conseguiu ler esse arquivo.",
  "import.viewer.note": "Criptografado de ponta a ponta. O Parley não consegue ler estes chats, e eles aparecem em todos os seus dispositivos.",
  "import.syncing": "Enviando para seus outros dispositivos…",
  "import.media.missing": "Não está na exportação",
  "import.media.open": "Abrir",
  "import.remove": "Remover conversa",
  "import.remove.title": "Remover esta conversa?",
  "import.remove.text": "Ele é removido deste dispositivo e dos seus outros dispositivos. Seu arquivo de exportação não muda.",
  "import.remove.confirm": "Remover",
  "import.how.title": "Como exportar",
  "import.how.whatsapp": "No WhatsApp, abra a conversa e escolha Exportar conversa. Toque em Incluir mídia para trazer fotos e mensagens de voz e depois salve o arquivo.",
  "import.how.telegram": "No Telegram Desktop, escolha Exportar histórico do chat e selecione JSON. Depois escolha esse arquivo aqui.",
  "chats.showUpdates": "Mostrar atualizações",
  "chats.showUpdatesOn": "As atualizações aparecem na sua lista de conversas",
  "chats.showUpdatesOff": "As atualizações estão ocultas da sua lista de conversas",
  "notify.testAlert": "Enviar alerta de teste",
  "notify.testAlertSub": "Envia um para cada um dos seus dispositivos",
  "notify.testAlertOff": "Ative os alertas acima primeiro",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de teste enviado. Ele deve chegar em alguns segundos.",
  "notify.testNone": "Nenhum dispositivo está configurado para alertas ainda.",
  "notify.testBody": "Os alertas estão funcionando neste dispositivo.",
  "privacy.messagesQuestion": "Quem pode enviar mensagens para você",
  "privacy.messagesNote": "Quem não pode enviar mensagens para você é avisado ao tentar começar uma conversa. Uma conversa que vocês já compartilham continua aberta.",
  "privacy.noMessagesSub": "Ninguém pode começar uma conversa com você",
  "backup.sub": "Guarde suas mensagens em um arquivo que só a sua senha de backup abre",
  "backup.saveTitle": "Salvar um backup",
  "backup.saveBody": "O Parley grava em um arquivo as mensagens que este navegador leu e o criptografa com a sua senha de backup. O Parley não guarda o arquivo. Se perder a senha, o backup não poderá ser aberto.",
  "backup.passphrase": "Senha de backup",
  "backup.again": "Digite de novo",
  "backup.save": "Salvar backup",
  "backup.saving": "Criando o backup…",
  "backup.saved_one": "Backup salvo com {count} mensagem.",
  "backup.saved_other": "Backup salvo com {count} mensagens.",
  "backup.restoreTitle": "Restaurar um backup",
  "backup.restoreBody": "Escolha um arquivo de backup e digite a senha dele. As mensagens voltam para este navegador, e a página é recarregada.",
  "backup.file": "Arquivo de backup",
  "backup.restore": "Restaurar",
  "backup.restoring": "Restaurando…",
  "backup.restored_one": "{count} mensagem restaurada. Recarregando…",
  "backup.restored_other": "{count} mensagens restauradas. Recarregando…",
  back: "Voltar para Configurações",
  title: "Configurações",
  "section.account": "Conta",
  "section.privacy": "Privacidade",
  "section.devices": "Aparelhos conectados",
  "section.chats": "Conversas",
  "section.notifications": "Notificações",
  "section.appearance": "Aparência",
  "section.accessibility": "Acessibilidade",
  "section.storage": "Seus dados",
  "section.help": "Ajuda e informações",
  "section.notFound": "Não encontrada",
  "section.missing": "Essa página de configurações não existe.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Claro",
  "appearance.themeDark": "Escuro",
  "appearance.languageHint": "Menus e rótulos mudam na hora. As mensagens continuam no idioma em que foram escritas.",
  "home.aboutEmpty": "Adicione um recado",
  "home.accountSub": "Foto, nome, nome de usuário, telefone, senha, seus dados",
  "home.privacySub": "Visto por último, foto, recado, grupos, status, confirmações de leitura, bloqueados",
  "home.devicesSub": "Onde você está conectado, conectar um novo aparelho",
  "home.chatsSub": "Novas conversas, arquivo, mídia, conversas trancadas",
  "home.notificationsSub": "Mensagens, grupos, ligações, som de mensagem",
  "home.accessibilitySub": "Animações, tamanho do texto, contraste",
  "home.helpSub": "Perguntas, atalhos de teclado, o que o Parley ainda não faz",
  "home.signOut": "Sair",
  "home.signingOut": "Saindo…",
  "home.signOutTitle": "Sair do Parley?",
  "home.signOutBody": "Este navegador vai esquecer suas conversas e suas chaves. Você pode entrar de novo quando quiser.",
  "home.signOutAction": "Sair",
  "home.signedInAs": "Conectado como {handle}",
  "account.photoUpdated": "Foto do perfil atualizada",
  "account.photoRemoved": "Foto do perfil removida",
  "account.name": "Nome",
  "account.about": "Recado",
  "account.saveProfile": "Salvar perfil",
  "account.profileSaved": "Perfil salvo",
  "account.saving": "Salvando…",
  "profile.editName": "Editar nome",
  "profile.editAbout": "Editar sobre",
  "profile.addAbout": "Escreva uma frase sobre você",
  "profile.hint": "Toque no seu nome, no seu sobre ou na sua capa para alterar.",
  "profile.bannerUpdated": "Imagem de capa atualizada",
  "profile.bannerRemoved": "Imagem de capa removida",
  "bump.open": "Encostar para compartilhar",
  "bump.title": "Encostar para compartilhar",
  "bump.listenTitle": "Encoste os celulares",
  "bump.timeout": "Nenhum celular chegou perto o bastante",
  "bump.again": "Tentar de novo",
  "bump.desktop": "Encostar funciona entre dois celulares, com o Parley aberto em cada um",
  "bump.noSound": "Este navegador não consegue compartilhar pelo som",
  "bump.micOff": "Permita o microfone para o Parley encostar",
  "bump.save": "Salvar contato",
  "bump.notNow": "Agora não",
  "bump.saved": "Salvo nos seus contatos",
  "username.title": "Nome de usuário",
  "username.changed": "Agora seu nome de usuário é {handle}",
  "username.wait": "Você mudou seu nome de usuário há pouco tempo. Poderá mudar de novo em {date}.",
  "username.invalid": "Use de 3 a 24 letras minúsculas, números, pontos ou sublinhados.",
  "username.rules": "De 3 a 24 letras minúsculas, números, pontos ou sublinhados. Dá para mudar uma vez a cada 14 dias. O nome antigo fica livre para qualquer pessoa, e quem conhece você passa a ver o novo.",
  "username.change": "Mudar nome de usuário",
  "phone.title": "Número de telefone",
  "phone.placeholder": "Opcional, ex.: +55 11 90000-0000",
  "phone.hint": "As pessoas podem encontrar você pelo número quando pesquisam no Parley. Seu número nunca aparece para ninguém nos resultados da pesquisa.",
  "phone.save": "Salvar número",
  "phone.saved": "Número de telefone salvo",
  "phone.removed": "Número de telefone removido",
  "password.title": "Senha",
  "password.mismatch": "As novas senhas não são iguais.",
  "password.changed": "Senha alterada. Os outros aparelhos foram desconectados.",
  "password.current": "Senha atual",
  "password.newPlaceholder": "Nova senha ({min} caracteres ou mais)",
  "password.new": "Nova senha",
  "password.againPlaceholder": "Digite a nova senha de novo",
  "password.confirm": "Confirmar nova senha",
  "password.changing": "Alterando…",
  "password.change": "Alterar senha",
  "twoStep.title": "Verificação em duas etapas",
  "passkeys.title": "Chaves de acesso",
  "passkeys.intro": "Entre com sua impressão digital, seu rosto ou o bloqueio de tela em vez da sua senha.",
  "passkeys.none": "Nenhuma chave de acesso ainda.",
  "passkeys.addedOn": "Adicionada em {date}",
  "passkeys.lastUsed": "Último uso: {date}",
  "passkeys.neverUsed": "Ainda não usada",
  "passkeys.namePlaceholder": "Dê um nome a esta chave",
  "passkeys.add": "Adicionar uma chave de acesso",
  "passkeys.remove": "Remover",
  "passkeys.removeTitle": "Remover esta chave de acesso?",
  "passkeys.removeText": "Você não poderá mais entrar com ela.",
  "passkeys.removed": "Chave de acesso removida",
  "passkeys.added": "Chave de acesso adicionada",
  "passkeys.unsupported": "Este navegador não pode usar chaves de acesso.",
  "passkeys.defaultName": "Chave de acesso",
  "twoStep.turnedOn": "A verificação em duas etapas está ativada",
  "twoStep.turnedOff": "A verificação em duas etapas está desativada",
  "twoStep.checking": "Verificando…",
  "twoStep.onText": "Ativada. Para entrar, é preciso um código do seu app autenticador.",
  "twoStep.yourPassword": "Sua senha",
  "twoStep.passwordLabel": "Senha para desativar a verificação em duas etapas",
  "twoStep.turnOff": "Desativar",
  "twoStep.turnOffButton": "Desativar a verificação em duas etapas",
  "twoStep.setupText": "Adicione esta chave a um app autenticador (Google Authenticator, 1Password, Authy) e digite o código de seis dígitos que ele mostrar.",
  "twoStep.copyKey": "Copiar chave de configuração",
  "twoStep.keyCopied": "Chave de configuração copiada",
  "twoStep.codePlaceholder": "Código de 6 dígitos",
  "twoStep.codeLabel": "Código do seu app",
  "twoStep.turnOn": "Ativar",
  "twoStep.offText": "Desativada. Adicione uma segunda etapa para entrar a partir de um novo aparelho.",
  "twoStep.setUp": "Configurar",
  "recovery.title": "Código de recuperação",
  "recovery.created": "Novo código de recuperação criado. O antigo não funciona mais.",
  "recovery.text": "Use este código com seu nome de usuário para redefinir uma senha esquecida. Criar um novo código faz o antigo parar de funcionar.",
  "recovery.passwordLabel": "Senha para criar um novo código de recuperação",
  "recovery.createCode": "Criar novo código",
  "recovery.createNew": "Criar um novo código de recuperação",
  "recovery.sheetTitle": "Seu novo código de recuperação",
  "recovery.sheetText": "Anote e guarde em um lugar seguro. Ele não vai aparecer de novo.",
  "recovery.saved": "Já guardei",
  "data.download": "Baixar meus dados",
  "data.downloadSub": "Um ZIP com suas conversas, ligações, status, configurações e mídia",
  "data.preparing": "Preparando seu download",
  "deleteAccount.row": "Apagar conta",
  "deleteAccount.rowSub": "Remove seu perfil, as conversas que você começou e seus dados",
  "deleteAccount.title": "Apagar sua conta?",
  "deleteAccount.body": "Não dá para desfazer. Você sai de todos os grupos, suas mensagens são removidas das suas conversas e seus contatos veem “Conta apagada” no seu lugar.",
  "deleteAccount.name": "Conta apagada",
  "deleteAccount.passwordLabel": "Senha para apagar a conta",
  "deleteAccount.keep": "Manter conta",
  "deleteAccount.deleting": "Apagando…",
  "visibility.everyone": "Todos",
  "visibility.contacts": "Meus contatos",
  "visibility.nobody": "Ninguém",
  "privacy.lastSeen": "Visto por último online",
  "privacy.lastSeenQuestion": "Quem pode ver quando você esteve online pela última vez",
  "privacy.lastSeenNote": "Se você escolher Ninguém, também não vai ver quando os outros estiveram online.",
  "privacy.photo": "Foto do perfil",
  "privacy.photoQuestion": "Quem pode ver sua foto do perfil",
  "privacy.about": "Recado",
  "privacy.aboutQuestion": "Quem pode ver seu recado",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quem pode adicionar você a grupos",
  "privacy.groupsNote": "Quem não puder adicionar você fica sabendo, e pode enviar um link para você entrar.",
  "privacy.calls": "Chamadas",
  "privacy.silenceCalls": "Silenciar chamadas desconhecidas",
  "privacy.silenceCallsSub": "Chamadas de pessoas que não são seus contatos não tocam. Aparecem como perdidas em Chamadas.",
  "privacy.messages": "Mensagens",
  "privacy.readReceipts": "Confirmações de leitura",
  "privacy.readReceiptsSub": "Tiques azuis quando você lê uma mensagem",
  "privacy.typing": "Indicador de digitação",
  "privacy.typingSub": "Mostrar quando você está digitando",
  "privacy.blocked": "Bloqueados ({count})",
  "privacy.noneBlocked": "Ninguém está bloqueado",
  "privacy.unknownPerson": "Pessoa desconhecida",
  "privacy.unblocked": "Desbloqueado",
  "devices.title": "Use o Parley em outro navegador",
  "devices.text": "Mostre um código aqui, escaneie ou digite lá e depois permita. Não precisa de senha no novo navegador.",
  "devices.signedIn": "Conectados",
  "devices.thisDevice": "{device} · este aparelho",
  "devices.activeNow": "Ativo agora · desde {since}",
  "devices.lastActive": "Última atividade: {when} · desde {since}",
  "devices.signOut": "Desconectar {device}",
  "devices.signedOut": "Aparelho desconectado",
  "devices.othersTitle": "Desconectar os outros aparelhos?",
  "devices.othersBody": "Em todos os lugares, menos neste aparelho, você vai precisar entrar de novo.",
  "devices.othersAction": "Desconectar os outros",
  "devices.othersDone": "Outros aparelhos desconectados",
  "devices.signOutAll": "Desconectar todos os outros aparelhos",
  "devices.label": "{browser} no {os}",
  "devices.browser": "Navegador",
  "devices.unknownOs": "aparelho desconhecido",
  "timer.off": "Desativadas",
  "timer.offSub": "As mensagens ficam até alguém apagar",
  "timer.24h": "24 horas",
  "timer.24hSub": "As mensagens somem depois de um dia",
  "timer.7d": "7 dias",
  "timer.7dSub": "As mensagens somem depois de uma semana",
  "timer.90d": "90 dias",
  "timer.90dSub": "As mensagens somem depois de três meses",
  "chats.display": "Exibição",
  "chats.enterSends": "Enter envia",
  "chats.enterSendsSub": "No computador: Enter envia, Shift+Enter adiciona uma linha",
  "chats.listOpensOn": "A lista de conversas abre em",
  "chats.newChats": "Novas conversas",
  "chats.timer": "Mensagens temporárias padrão",
  "chats.timerOffSub": "Desativadas. As novas conversas mantêm as mensagens",
  "chats.timerOn": "Novas conversas: {length}",
  "chats.timerOff": "As novas conversas mantêm as mensagens",
  "chats.timerNote": "Vale para as conversas que chegam à sua lista. Cada conversa ainda pode mudar o próprio temporizador na tela de dados.",
  "chats.archive": "Arquivo",
  "chats.keepArchived": "Manter conversas arquivadas",
  "chats.keepArchivedOn": "Novas mensagens não desarquivam",
  "chats.keepArchivedOff": "Novas mensagens trazem as conversas de volta",
  "chats.links": "Links",
  "chats.linkPreviews": "Prévias de links",
  "chats.linkPreviewsOn": "Cartões para links da web nas conversas",
  "chats.linkPreviewsOff": "Sem cartões, e nada é buscado para os links que você envia",
  "chats.voiceTranscripts": "Transcrições de mensagens de voz",
  "chats.voiceTranscriptsOn": "As mensagens de voz são enviadas com uma versão escrita.",
  "chats.voiceTranscriptsOff": "As mensagens de voz são enviadas sem versão escrita.",
  "chats.voiceTranscriptsNote": "Chrome e Edge enviam o áudio ao seu serviço de voz para escrevê-lo, então o texto vem desse serviço. Outros navegadores não enviam texto.",
  "chats.linkPreviewsNote": "Quando você envia um link, o servidor do Parley abre a página uma vez para montar o cartão, então o site vê o servidor, não você. Desative e nada é buscado para os links que você envia.",
  "chats.history": "Histórico",
  "chats.clearAll": "Limpar todas as conversas",
  "chats.clearAllSub": "Esvazia todas as conversas. Elas continuam na sua lista.",
  "chats.clearAllTitle": "Limpar todas as conversas?",
  "chats.clearAllBody": "Todas as mensagens são removidas das suas conversas. Grupos e contatos continuam.",
  "chats.clearAllAction": "Limpar tudo",
  "chats.cleared": "Todas as conversas foram limpas",
  "locked.count_one": "{count} conversa, aberta com seu PIN",
  "locked.count_other": "{count} conversas, abertas com seu PIN",
  "locked.none": "Nenhuma trancada agora",
  "locked.start": "Tranque uma conversa na tela de dados dela para começar",
  "locked.show": "Mostrar na lista de conversas",
  "locked.showOn": "Uma linha no topo de Conversas",
  "locked.showOff": "Abra só por aqui",
  "locked.showLabel": "Mostrar conversas trancadas na lista de conversas",
  "locked.changePin": "Mudar PIN",
  "locked.changePinSub": "O PIN que abre todas as conversas trancadas",
  "locked.turnOff": "Desativar o trancamento",
  "locked.turnOffSub": "Destranca todas as conversas e esquece o PIN",
  "locked.currentPin": "Digite seu PIN atual",
  "locked.currentPinHint": "O que você usa para abrir as conversas trancadas.",
  "locked.newPin": "Escolha um novo PIN",
  "locked.newPinHint": "De 4 a 6 dígitos.",
  "locked.newPinAgain": "Digite o novo PIN de novo",
  "locked.pinChanged": "PIN alterado",
  "locked.turnOffHint": "Todas as conversas trancadas voltam para Conversas, e o PIN é esquecido.",
  "locked.turnedOff": "O trancamento está desativado. As conversas trancadas voltaram para Conversas.",
  "notify.desktopOn": "Os alertas no computador estão ativados",
  "notify.stayOff": "Os alertas continuam desativados",
  "notify.pushOn": "Alertas ativados neste navegador",
  "notify.pushOff": "Alertas desativados neste navegador",
  "notify.closedOn": "Ativados neste navegador, mesmo com o Parley fechado",
  "notify.closedOff": "Receba mensagens e ligações neste navegador com o Parley fechado",
  "notify.blocked": "Bloqueados nas configurações do site no seu navegador",
  "notify.closedUnsupported": "Este navegador não mostra alertas com o Parley fechado",
  "notify.messages": "Mensagens",
  "notify.messagesSub": "Novas mensagens em conversas individuais",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Novas mensagens em grupos e avisos",
  "notify.calls": "Ligações",
  "notify.callsSub": "Chamadas de voz e vídeo recebidas",
  "notify.previews": "Mostrar prévias",
  "notify.previewsSub": "O texto da mensagem no alerta",
  "notify.sounds": "Sons",
  "notify.soundsSub": "Um som a cada alerta",
  "notify.permGranted": "Ativados com o Parley aberto em outra aba",
  "notify.permUnsupported": "Não funciona neste navegador",
  "notify.permDefault": "Permita alertas para quando você estiver em outro lugar",
  "notify.desktop": "Alertas no computador",
  "notify.allow": "Permitir",
  "notify.on": "Ativados",
  "notify.off": "Desativados",
  "notify.closed": "Alertas com o Parley fechado",
  "notify.sendFor": "Enviar alertas de",
  "notify.tone": "Som de mensagem",
  "notify.play": "Tocar {tone}",
  "notify.toneOn": "Toca quando chega uma mensagem com o Parley aberto, a não ser que essa conversa esteja na tela ou silenciada.",
  "notify.toneOff": "Os sons estão desativados, então as mensagens chegam em silêncio. Ative Sons acima para ouvir este som.",
  "notify.footer": "Os alertas no computador aparecem com o Parley aberto numa aba em segundo plano. Os alertas com o Parley fechado são configurados em cada navegador. No iPhone e no iPad, primeiro adicione o Parley à Tela de Início e ative os alertas por lá.",
  "tone.glass": "Cristal",
  "tone.glassHint": "Dois toques brilhantes",
  "tone.pop": "Pop",
  "tone.popHint": "Um bipe rápido que sobe",
  "tone.chime": "Sino",
  "tone.chimeHint": "Três notas que sobem",
  "tone.drop": "Gota",
  "tone.dropHint": "Uma gota d’água caindo",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Salvo na sua conta",
  "storage.chats": "Conversas",
  "storage.texts": "Mensagens de texto",
  "storage.media": "Fotos, mensagens de voz e figurinhas",
  "storage.documents": "Documentos",
  "storage.none": "Nenhum",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Status",
  "storage.statusesValue": "{mine} seus · {others} de outros",
  "storage.calls": "Registros de ligações",
  "storage.note": "Suas conversas ficam no servidor do Parley, então aparecem em todos os aparelhos em que você entra. Os status somem depois de 24 horas. As mensagens temporárias seguem a configuração de cada conversa.",
  "storage.zipNote": "O ZIP tem um arquivo JSON com tudo da sua conta, além das fotos, vídeos, mensagens de voz e documentos que você pode ver. Para remover tudo, apague sua conta em Conta.",
  "a11y.motion": "Animações e contraste",
  "a11y.reduceMotion": "Reduzir animações",
  "a11y.reduceMotionSub": "Desativa a maioria das animações",
  "a11y.highContrast": "Alto contraste",
  "a11y.highContrastSub": "Bordas e texto mais fortes",
  "a11y.textSize": "Tamanho do texto",
  "a11y.sizeDefault": "Padrão",
  "a11y.sizeLarger": "Grande",
  "a11y.sizeLargest": "Muito grande",
  "a11y.textNote": "O texto aumenta no app inteiro.",
  "help.shortcutsSub": "Pesquisar, nova conversa, arquivadas, enviar",
  "help.questions": "Perguntas frequentes",
  "help.q1": "Como encontro alguém?",
  "help.a1": "Toque no botão de nova conversa em Conversas e pesquise por nome, nome de usuário ou telefone. A pessoa só aparece se tiver conta no Parley.",
  "help.q2": "Como crio um grupo?",
  "help.a2": "Toque no botão de nova conversa, escolha Novo grupo, selecione as pessoas e dê um nome ao grupo.",
  "help.q3": "O que são comunidades?",
  "help.a3": "Uma comunidade tem um canal de avisos em que só os admins publicam, e os grupos que os membros criam. Entre em uma pela tela Comunidades.",
  "help.q4": "Como funcionam as ligações agendadas?",
  "help.q5": "Como funcionam as ligações em grupo?",
  "help.q6": "Como escondo uma conversa?",
  "help.a6": "Abra a tela de dados dela e ative Trancar conversa. Ela vai para Conversas trancadas, no topo de Conversas, que abre com seu PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Escolha uma seção para ver e mudar as configurações dela.",
  "chats.theme": "Tema da conversa",
  "wallpaper.plain": "Liso",
  "wallpaper.photo": "Sua foto",
  "wallpaper.upload": "Enviar foto",
  "wallpaper.change": "Trocar foto",
  "wallpaper.uploading": "Enviando a foto…",
  "wallpaper.photoSet": "Sua foto agora é o tema da conversa",
  "wallpaper.photoRemoved": "Foto removida",
  "wallpaper.remove": "Remover foto",
  "privacy.seen": "O que os outros veem",
  "privacy.seenNote": "Meus contatos são as pessoas com quem você conversou ou para quem ligou. Quem você bloqueia não vê nada disso.",
  "privacy.everyoneSub": "Qualquer pessoa no Parley",
  "privacy.contactsSub": "Pessoas com quem você conversou ou para quem ligou",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Ninguém pode adicionar você",
  "privacy.photoNote": "Quem não pode ver sua foto vê suas iniciais.",
  "privacy.blockedTitle": "Bloqueados",
  "privacy.blockedNote": "Pessoas bloqueadas não podem mandar mensagens nem ligar para você, nem ver quando você esteve online, sua foto ou seu recado.",
  "privacy.howToBlock": "Para bloquear alguém, abra os dados da conversa.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear {name}",
  "notify.style": "Como os alertas aparecem",
  "notify.reactions": "Reações",
  "notify.reactionsSub": "Quando alguém reage à sua mensagem",
  "chats.callLog": "Histórico de ligações",
  "chats.callLogNote": "Os registros de ligações mais antigos que isso são apagados, como as mensagens temporárias. Uma ligação perdida continua aparecendo na conversa até que as mensagens dela sumam.",
  "chats.callLogOff": "O histórico de ligações fica guardado até ser apagado",
  "chats.callLogOn": "Os registros de ligações são apagados depois de {length}",
  "chats.fullQuality": "Enviar fotos em qualidade original",
  "chats.fullQualitySub": "As fotos mantêm o tamanho e os detalhes",
  "appLock.title": "Bloqueio do app",
  "appLock.note": "Pede um PIN para abrir o Parley neste dispositivo. Não é o bloqueio do seu celular. Ele fica salvo só neste dispositivo e bloqueia a tela; as conversas continuam como estão.",
  "appLock.onSub": "Ativado. O Parley pede o PIN depois de um tempo longe",
  "appLock.offSub": "Desativado. O Parley abre sem PIN",
  "appLock.setTitle": "Ativar bloqueio do app",
  "appLock.turnOn": "Ativar",
  "appLock.on": "O bloqueio do app está ativado",
  "appLock.off": "O bloqueio do app está desativado",
  "appLock.change": "Mudar PIN",
  "appLock.changeSub": "Escolha um novo PIN do bloqueio do app",
  "appLock.changed": "PIN do bloqueio do app alterado",
  "appLock.turnOff": "Desativar bloqueio do app",
  "appLock.offHint": "Digite o PIN do bloqueio do app para desativá-lo",
  "appLock.after": "Bloquear após",
  "appLock.now": "Imediatamente",
  "appLock.oneMinute": "1 minuto longe",
  "appLock.fiveMinutes": "5 minutos longe",
  "appLock.newPin": "Novo PIN",
  "appLock.newPinHint": "De 4 a 6 dígitos",
  "appLock.again": "Digite de novo",
  "appLock.currentPin": "PIN atual",
  "appLock.currentPinHint": "O PIN que você usa agora",
  "appLock.enter": "Digite seu PIN",
  "appLock.lockedHint": "De 4 a 6 dígitos",
  "appLock.lockedTitle": "O Parley está bloqueado",
  "appLock.lockedSub": "Digite o PIN do bloqueio do app para abri-lo",
  "appLock.unlock": "Desbloquear",
  "clockOff": "O relógio do seu dispositivo está {minutes} minutos errado, então os horários das mensagens que você envia podem estar incorretos. Ative a data e a hora automáticas nas configurações do dispositivo.",
  "home.invite": "Convidar um amigo",
  "home.inviteSub": "Envie para alguém o link do Parley",
  "home.inviteText": "Entre no Parley comigo",
  "help.feedbackSub": "Conte à equipe o que funciona e o que não funciona",
  "help.privacy": "Política de privacidade",
  "help.privacySub": "Como o Parley trata seus dados",
  "storage.sent": "Enviado",
  "storage.received": "Recebido",
  "storage.mediaSent": "Fotos, vídeos, mensagens de voz e arquivos enviados",
  "storage.mediaReceived": "Fotos, vídeos, mensagens de voz e arquivos recebidos",
  "storage.lessData": "Usar menos dados nas chamadas",
  "storage.lessDataOn": "Qualidade menor, menos dados",
  "storage.lessDataOff": "Qualidade total",
  "storage.lessDataNote": "Reduz a qualidade de imagem e som das chamadas para usarem menos dados móveis. Vale a partir da sua próxima chamada.",
  "storage.usage": "Uso de rede",
  "storage.usageNote": "O que este navegador enviou e recebeu desde {date}. As chamadas não são contadas: o som e a imagem delas vão direto entre os dispositivos.",
  "storage.resetUsage": "Zerar contadores",
  "privacy.protectIp": "Proteger endereço IP nas ligações",
  "privacy.protectIpSub": "Suas ligações passam pelo servidor de retransmissão do Parley, então as pessoas para quem você liga não conseguem ver seu endereço IP. A qualidade das ligações pode ficar um pouco menor.",
  "privacy.cameraEffects": "Permitir efeitos de câmera",
  "privacy.cameraEffectsSub": "Filtros e planos de fundo para sua câmera em chamadas de vídeo. Se desativado, o botão de efeitos fica oculto.",
  "privacy.callFiltering": "Chamadas de pessoas desconhecidas",
  "privacy.callFilteringNote": "Pessoas desconhecidas são as que não estão nos seus contatos. Chamadas dos seus contatos sempre tocam.",
  "privacy.filterNever": "Tocar normalmente",
  "privacy.filterNeverSub": "As chamadas de qualquer pessoa que pode ligar para você tocam.",
  "privacy.filterAsk": "Perguntar por que estão ligando",
  "privacy.filterAskSub": "A pessoa precisa dizer quem é e por que está ligando. Você vê as palavras dela quando tocar e decide se vai atender.",
  "help.setupSub": "Seu nome e foto, conversas para trazer e notificações",
  "help.a4": "Abra Ligações e toque em Agendar, ou toque em Agendar nos dados de alguém. Escolha quem, o dia e o horário. O Parley lembra você cinco minutos antes, e a ligação começa pelo cartão dela em Próximas.",
  "help.a5": "Toque no botão de ligação em um grupo. Uma ligação de voz ou vídeo chama todo mundo do grupo que estiver livre; uma conversa por voz não chama ninguém, e os outros entram quando quiserem. Qualquer pessoa do grupo pode entrar em uma ligação em andamento pelo banner no topo da conversa. Até 16 pessoas.",
  "locked.note": "Trancar conversa deixa as conversas fora de vista nas suas telas, e as notificações delas não mostram nomes nem texto. As conversas trancadas são criptografadas de ponta a ponta como qualquer outra conversa; o PIN só as esconde neste aparelho.",
  "qr.open": "Código QR",
  "qr.title": "Código QR",
  "qr.mine": "Meu código",
  "qr.scan": "Escanear código",
  "qr.contact": "Contato do Parley",
  "qr.codeLabel": "Código QR para mandar mensagem para {name} no Parley",
  "qr.private": "Seu código QR é privado. Qualquer pessoa com quem você compartilhar pode escaneá-lo para mandar mensagens para você, mesmo que só seus contatos possam fazer isso.",
  "qr.copyLink": "Copiar link",
  "qr.copied": "Link copiado",
  "qr.shareText": "Mande uma mensagem para {name} no Parley",
  "qr.reset": "Redefinir código QR",
  "qr.resetTitle": "Redefinir seu código QR?",
  "qr.resetBody": "Seu código QR e link atuais vão deixar de funcionar. Quem os tiver vai precisar do seu código novo.",
  "qr.resetAction": "Redefinir",
  "qr.resetDone": "Código QR redefinido",
  "qr.pointCamera": "Aponte a câmera para um código QR do Parley",
  "qr.scanHint": "Escaneie o código QR do Parley de alguém para ver quem é e mandar uma mensagem.",
  "qr.fromPhoto": "Escanear de uma foto",
  "qr.scanAgain": "Escanear de novo",
  "qr.reading": "Lendo a foto…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};

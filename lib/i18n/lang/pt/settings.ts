import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const pt: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Quem pode enviar mensagens para você",
  "privacy.messagesNote": "Quem não pode enviar mensagens para você é avisado quando tenta começar uma conversa.",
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
  "section.chatBackup": "Backup de conversas",
  "chatBackup.row": "Backup de conversas",
  "chatBackup.rowOff": "Desativado",
  "chatBackup.rowLast": "Último backup: {when}",
  "chatBackup.rowNone": "Ativado, o primeiro backup ainda não terminou",
  "chatBackup.offTitle": "Faça backup das suas conversas",
  "chatBackup.offBody": "Recupere suas mensagens se perder ou trocar de celular, sem precisar de outro dispositivo. Só sua chave de recuperação ou sua chave de acesso abre o backup. O Parley não consegue.",
  "chatBackup.turnOn": "Ativar backup",
  "chatBackup.onTitle": "Suas conversas têm backup",
  "chatBackup.noneYetTitle": "O backup está ativado",
  "chatBackup.noneYet": "O primeiro backup ainda não terminou.",
  "chatBackup.lastBackup": "Último backup",
  "chatBackup.size": "Tamanho",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Feito neste dispositivo",
  "chatBackup.madeOn": "Feito em {device}",
  "chatBackup.otherDevice": "{device} faz seus backups. Faça backup agora para que eles passem a ser feitos neste dispositivo.",
  "chatBackup.deviceGone": "O dispositivo que fazia seus backups saiu da conta. Faça backup agora para continuar a partir deste dispositivo.",
  "chatBackup.olderOnServer": "O servidor do Parley tem um backup mais antigo que o último feito por este dispositivo, então é hora de fazer um novo.",
  "chatBackup.backUpNow": "Fazer backup agora",
  "chatBackup.preparing": "Criptografando suas mensagens…",
  "chatBackup.backingUp": "Fazendo backup… {percent}",
  "chatBackup.sent": "{size} enviados, com criptografia de ponta a ponta",
  "chatBackup.finishing": "Finalizando…",
  "chatBackup.doneToast": "Suas conversas têm backup.",
  "chatBackup.settings": "Backup",
  "chatBackup.frequency": "Backup automático",
  "chatBackup.daily": "Diário",
  "chatBackup.dailySub": "Uma vez por dia, com o Parley aberto",
  "chatBackup.weekly": "Semanal",
  "chatBackup.weeklySub": "Uma vez por semana, com o Parley aberto",
  "chatBackup.monthly": "Mensal",
  "chatBackup.monthlySub": "Uma vez por mês, com o Parley aberto",
  "chatBackup.off": "Desativado",
  "chatBackup.offSub": "Só quando você toca em Fazer backup agora",
  "chatBackup.videos": "Incluir vídeos",
  "chatBackup.videosOn": "Os vídeos tocam em um celular novo",
  "chatBackup.videosOff": "Os vídeos ficam bloqueados em um celular novo",
  "chatBackup.wifi": "Backup só no Wi-Fi",
  "chatBackup.wifiOn": "Os backups automáticos esperam o Wi-Fi",
  "chatBackup.wifiOff": "Os backups automáticos também usam dados móveis",
  "chatBackup.settingsNote": "Um backup guarda o texto das suas mensagens e as chaves das suas fotos, vídeos e documentos. Os arquivos em si ficam no servidor do Parley, criptografados, então o backup continua pequeno.",
  "chatBackup.protection": "Criptografia de ponta a ponta",
  "chatBackup.byKey": "Protegido com uma chave de recuperação",
  "chatBackup.byKeySub": "Sua chave de 64 dígitos abre o backup",
  "chatBackup.byPasskey": "Protegido com uma chave de acesso",
  "chatBackup.byPasskeySub": "Sua digital, seu rosto ou o bloqueio de tela abre o backup",
  "chatBackup.protectionNote": "O Parley não consegue abrir seu backup nem redefinir a chave dele. Sem sua chave ou sua chave de acesso, o backup não pode ser restaurado.",
  "chatBackup.changeTitle": "Alterar proteção",
  "chatBackup.changeKey": "Alterar chave de recuperação",
  "chatBackup.changeKeySub": "Gere uma chave nova. A antiga deixa de funcionar.",
  "chatBackup.usePasskey": "Usar uma chave de acesso",
  "chatBackup.usePasskeySub": "Desbloqueie com sua digital, seu rosto ou o bloqueio de tela",
  "chatBackup.useKey": "Usar uma chave de recuperação",
  "chatBackup.useKeySub": "Uma chave de 64 dígitos que funciona em qualquer celular",
  "chatBackup.changeNote": "Seu backup é criptografado de novo na hora. A proteção antiga para de funcionar assim que isso termina.",
  "chatBackup.restoreRow": "Restaurar backup",
  "chatBackup.restoreRowSub": "Traga para este dispositivo as mensagens do seu backup",
  "chatBackup.fileGroup": "Arquivo de backup",
  "chatBackup.fileRow": "Arquivo de backup",
  "chatBackup.turnOff": "Desativar backup",
  "chatBackup.turnOffSub": "Apaga seu backup do servidor do Parley",
  "chatBackup.turnOffTitle": "Desativar o backup de conversas?",
  "chatBackup.turnOffBody": "Seu backup será apagado do servidor do Parley agora. As mensagens nos seus dispositivos continuam.",
  "chatBackup.turnOffAction": "Desativar",
  "chatBackup.turnedOff": "O backup de conversas está desativado. Seu backup foi apagado.",
  "chatBackup.protectTitle": "Proteja seu backup",
  "chatBackup.protectBody": "Escolha o que abre seu backup. O Parley não consegue abrir nem redefinir isso para você.",
  "chatBackup.passkeyOption": "Chave de acesso",
  "chatBackup.passkeyOptionSub": "Sua digital, seu rosto ou o bloqueio de tela. Melhor quando suas chaves de acesso vão com você para um celular novo.",
  "chatBackup.passkeyNo": "Este navegador não consegue proteger um backup com chave de acesso.",
  "chatBackup.keyOption": "Chave de recuperação de 64 dígitos",
  "chatBackup.keyOptionSub": "Anote ou guarde em um gerenciador de senhas. Funciona em qualquer celular.",
  "chatBackup.recommended": "Recomendado",
  "chatBackup.continue": "Continuar",
  "chatBackup.keyTitle": "Sua chave de recuperação",
  "chatBackup.keyBody": "Anote ou salve em um lugar seguro, longe deste celular. Você vai precisar dela para restaurar suas conversas, e o Parley não pode mostrá-la de novo.",
  "chatBackup.keyAria": "Chave de recuperação, 16 grupos de 4 dígitos",
  "chatBackup.copy": "Copiar",
  "chatBackup.copied": "Chave copiada. Cole em um lugar seguro.",
  "chatBackup.download": "Salvar como arquivo",
  "chatBackup.saved": "Já salvei",
  "chatBackup.group": "Grupo {n}",
  "chatBackup.groupDigits": "Grupo {n}: {digits}",
  "chatBackup.confirmTitle": "Confirme sua chave",
  "chatBackup.confirmBody": "Digite os grupos {a} e {b} da sua chave de recuperação para confirmar que você a tem.",
  "chatBackup.confirmWrong": "Isso não corresponde à sua chave. Confira esses dois grupos e tente de novo.",
  "chatBackup.showAgain": "Mostrar chave",
  "chatBackup.confirm": "Ativar backup",
  "chatBackup.confirmChange": "Usar a nova chave",
  "chatBackup.passkeyWaiting": "Use sua chave de acesso para proteger o backup…",
  "chatBackup.passkeyName": "Backup de conversas",
  "chatBackup.keyFileTitle": "Backup de conversas do Parley: chave de recuperação de @{handle}",
  "chatBackup.keyFileNote": "Guarde em um lugar seguro, longe do seu celular. Ela abre seu backup de conversas, e o Parley não pode redefini-la.",
  "chatBackup.restoreTitle": "Restaure suas conversas",
  "chatBackup.restoreFrom": "Backup de {when}",
  "chatBackup.restoreSize": "{size}, feito em {device}",
  "chatBackup.restoreBody": "Digite a chave de recuperação que você salvou ao ativar o backup.",
  "chatBackup.restorePasskeyBody": "Este backup está protegido com uma chave de acesso. Use-a para restaurar suas conversas.",
  "chatBackup.keyLabel": "Chave de recuperação",
  "chatBackup.keyPlaceholder": "64 dígitos",
  "chatBackup.keyCount": "{count} de 64 dígitos",
  "chatBackup.restore": "Restaurar",
  "chatBackup.restorePasskey": "Restaurar com chave de acesso",
  "chatBackup.notNow": "Agora não",
  "chatBackup.checking": "Verificando sua chave…",
  "chatBackup.downloading": "{got} de {total}",
  "chatBackup.restoring": "Restaurando… {percent}",
  "chatBackup.restoredTitle": "Conversas restauradas",
  "chatBackup.restored_one": "{count} mensagem voltou do seu backup.",
  "chatBackup.restored_other": "{count} mensagens voltaram do seu backup.",
  "chatBackup.restoredNone": "Tudo do seu backup já estava neste dispositivo.",
  "chatBackup.restoredNote": "Uma mensagem que chegou depois de {when} mostra “Aguardando esta mensagem” até você tocar em Pedir de novo, para que o celular de quem enviou a mande outra vez.",
  "chatBackup.close": "Pronto",
  "chatBackup.unlockTitle": "Fazer backup a partir deste dispositivo",
  "chatBackup.unlockBody": "Digite sua chave de recuperação uma vez para que este dispositivo possa fazer seus backups.",
  "chatBackup.unlockPasskeyBody": "Use sua chave de acesso uma vez para que este dispositivo possa fazer seus backups.",
  "chatBackup.unlock": "Continuar",
  "chatBackup.unlockPasskey": "Usar chave de acesso",
  "chatBackup.offerOther": "Você também pode aprovar este dispositivo em um celular ou computador conectado à sua conta.",
  "back": "Voltar para Configurações",
  "title": "Configurações",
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
  "home.accountSub": "Perfil, nome de usuário, senha",
  "home.privacySub": "Visto por último, confirmações",
  "home.devicesSub": "Onde você está conectado",
  "home.chatsSub": "Backup, histórico, qualidade das fotos",
  "home.notificationsSub": "Mensagens, grupos e ligações",
  "home.accessibilitySub": "Tema, tamanho do texto, idioma",
  "home.helpSub": "Perguntas, relatar erros, privacidade",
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
  "bump.open": "Encostar para compartilhar",
  "bump.title": "Encostar para compartilhar",
  "bump.listenTitle": "Encoste os celulares",
  "bump.timeout": "Nenhum celular chegou perto o bastante",
  "bump.again": "Tentar de novo",
  "bump.noSound": "Este navegador não consegue compartilhar pelo som",
  "bump.micOff": "Permita o microfone para o Parley encostar",
  "bump.save": "Salvar contato",
  "bump.notNow": "Agora não",
  "bump.saved": "Salvo nos seus contatos",
  "username.title": "Nome de usuário",
  "username.changed": "Agora seu nome de usuário é {handle}",
  "username.wait": "Você mudou seu nome de usuário há pouco tempo. Poderá mudar de novo em {date}.",
  "username.invalid": "Use de 3 a 24 letras minúsculas, números, pontos ou sublinhados.",
  "username.rules": "De 3 a 24 letras minúsculas, números, pontos ou sublinhados. Dá para mudar uma vez a cada 14 dias.",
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
  "twoStep.setupText": "Adicione esta chave a um app autenticador e digite o código de seis dígitos que ele mostrar.",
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
  "privacy.lastSeenNote": "Ao escolher Ninguém, você também deixa de ver o visto por último das outras pessoas.",
  "privacy.photo": "Foto do perfil",
  "privacy.photoQuestion": "Quem pode ver sua foto do perfil",
  "privacy.about": "Recado",
  "privacy.aboutQuestion": "Quem pode ver seu recado",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quem pode adicionar você a grupos",
  "privacy.groupsNote": "Quem não puder adicionar você pode enviar um link para você entrar.",
  "privacy.calls": "Chamadas",
  "privacy.callFiltering": "Chamadas de pessoas desconhecidas",
  "privacy.callFilteringNote": "Ligações dos seus contatos sempre tocam.",
  "privacy.filterNever": "Tocar normalmente",
  "privacy.filterNeverSub": "As chamadas de qualquer pessoa que pode ligar para você tocam.",
  "privacy.filterAsk": "Perguntar por que estão ligando",
  "privacy.filterAskSub": "A pessoa diz quem é e por que está ligando antes de tocar.",
  "privacy.silenceCalls": "Silenciar chamadas desconhecidas",
  "privacy.silenceCallsSub": "Não tocam e aparecem como ligações perdidas.",
  "privacy.protectIp": "Proteger endereço IP nas ligações",
  "privacy.protectIpSub": "As ligações passam pelo servidor de retransmissão do Parley, então seu endereço IP fica oculto.",
  "privacy.cameraEffects": "Permitir efeitos de câmera",
  "privacy.cameraEffectsSub": "Filtros e fundos em chamadas de vídeo.",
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
  "chats.timerNote": "Cada conversa pode alterar o próprio temporizador na tela de dados dela.",
  "chats.archive": "Arquivo",
  "chats.keepArchived": "Manter conversas arquivadas",
  "chats.keepArchivedOn": "Novas mensagens não desarquivam",
  "chats.keepArchivedOff": "Novas mensagens trazem as conversas de volta",
  "chats.showUpdates": "Mostrar atualizações",
  "chats.showUpdatesOn": "As atualizações aparecem na sua lista de conversas",
  "chats.showUpdatesOff": "As atualizações estão ocultas da sua lista de conversas",
  "chats.links": "Links",
  "chats.linkPreviews": "Prévias de links",
  "chats.linkPreviewsOn": "Cartões para links da web nas conversas",
  "chats.linkPreviewsOff": "Sem cartões, e nada é buscado para os links que você envia",
  "chats.voiceTranscripts": "Transcrições de mensagens de voz",
  "chats.voiceTranscriptsOn": "As mensagens de voz são enviadas com uma versão escrita.",
  "chats.voiceTranscriptsOff": "As mensagens de voz são enviadas sem versão escrita.",
  "chats.voiceTranscriptsNote": "O Chrome e o Edge enviam o áudio para o serviço de reconhecimento de voz deles. Outros navegadores não enviam texto.",
  "chats.linkPreviewsNote": "O servidor do Parley acessa cada link uma vez para criar a prévia.",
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
  "locked.note": "Trancar conversa deixa as conversas fora de vista nas suas telas, e as notificações delas não mostram nomes nem texto. As conversas trancadas são criptografadas de ponta a ponta como qualquer outra conversa; o PIN só as esconde neste aparelho.",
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
  "notify.testAlert": "Enviar alerta de teste",
  "notify.testAlertSub": "Envia um para cada um dos seus dispositivos",
  "notify.testAlertOff": "Ative os alertas acima primeiro",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de teste enviado. Ele deve chegar em alguns segundos.",
  "notify.testNone": "Nenhum dispositivo está configurado para alertas ainda.",
  "notify.testBody": "Os alertas estão funcionando neste dispositivo.",
  "notify.blocked": "Bloqueados nas configurações do site no seu navegador",
  "notify.closedUnsupported": "Este navegador não mostra alertas com o Parley fechado",
  "notify.messages": "Mensagens",
  "notify.messagesSub": "Novas mensagens em conversas individuais",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Novas mensagens em grupos e avisos",
  "notify.calls": "Ligações",
  "notify.callsSub": "Chamadas de voz e vídeo recebidas",
  "clockOff": "O relógio do seu dispositivo está {minutes} minutos errado, então os horários das mensagens que você envia podem estar incorretos. Ative a data e a hora automáticas nas configurações do dispositivo.",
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
  "appLock.biometric": "Desbloquear com impressão digital ou rosto",
  "appLock.useBiometric": "Usar impressão digital ou rosto",
  "appLock.biometricReason": "Desbloquear o Parley",
  "import.media.clear": "Limpar mídia",
  "import.media.clearTitle": "Apagar a mídia de todos os seus dispositivos?",
  "import.media.clearText": "As fotos, os vídeos e os arquivos deste chat serão removidos de todos os seus dispositivos. As mensagens continuam.",
  "import.media.clearConfirm": "Limpar mídia",
  "import.media.cleared": "Mídia apagada",
  "chats.callLog": "Histórico de ligações",
  "chats.fullQuality": "Enviar fotos em qualidade original",
  "chats.fullQualitySub": "As fotos mantêm o tamanho e os detalhes",
  "chats.callLogOff": "O histórico de ligações fica guardado até ser apagado",
  "chats.callLogOn": "Os registros de ligações são apagados depois de {length}",
  "chats.callLogNote": "Ligações mais antigas são apagadas automaticamente.",
  "notify.reactions": "Reações",
  "notify.reactionsSub": "Quando alguém reage à sua mensagem",
  "notify.previews": "Mostrar prévias",
  "notify.previewsSub": "Mostrar o texto das novas mensagens no alerta",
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
  "tone.silent": "Silencioso",
  "tone.silentHint": "Sem som",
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
  "storage.note": "As conversas ficam no servidor do Parley, então aparecem em todo dispositivo em que você entrar na conta.",
  "storage.sent": "Enviado",
  "storage.received": "Recebido",
  "storage.mediaSent": "Fotos, vídeos, mensagens de voz e arquivos enviados",
  "storage.mediaReceived": "Fotos, vídeos, mensagens de voz e arquivos recebidos",
  "storage.lessData": "Usar menos dados nas chamadas",
  "storage.lessDataOn": "Qualidade menor, menos dados",
  "storage.lessDataOff": "Qualidade total",
  "storage.lessDataNote": "Reduz a qualidade das ligações para usar menos dados móveis.",
  "storage.usage": "Uso de rede",
  "storage.usageNote": "Contado desde {date}. Ligações não estão incluídas.",
  "storage.resetUsage": "Redefinir estatísticas",
  "storage.power": "Economia de bateria",
  "storage.powerOff": "Desativada",
  "storage.powerOn": "On",
  "storage.powerAuto": "Automática",
  "storage.powerNote": "Desativa a maioria das animações e imagens para o Parley gastar menos bateria.",
  "storage.powerAutoNote": "Ativa sozinha quando a bateria está abaixo de {percent} e não está carregando.",
  "storage.powerAutoNow": "Ativada agora: a bateria está em {percent}.",
  "storage.powerAutoUnknown": "Este navegador não informa a carga da bateria, então o modo Automático fica desativado aqui.",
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
  "help.setupSub": "Seu nome e foto, conversas para trazer e notificações",
  "help.shortcutsSub": "Pesquisar, nova conversa, arquivadas, enviar",
  "help.questions": "Perguntas frequentes",
  "help.q1": "Como encontro alguém?",
  "help.a1": "Toque no botão de nova conversa em Conversas e pesquise por nome, nome de usuário ou telefone. A pessoa só aparece se tiver conta no Parley.",
  "help.q2": "Como crio um grupo?",
  "help.a2": "Toque no botão de nova conversa, escolha Novo grupo, selecione as pessoas e dê um nome ao grupo.",
  "help.q3": "O que são comunidades?",
  "help.a3": "Uma comunidade tem um canal de avisos em que só os admins publicam, e os grupos que os membros criam. Entre em uma pela tela Comunidades.",
  "help.q4": "Como funcionam as ligações agendadas?",
  "help.a4": "Abra Ligações e toque em Agendar, ou toque em Agendar nos dados de alguém. Escolha quem, o dia e o horário. O Parley lembra você cinco minutos antes, e a ligação começa pelo cartão dela em Próximas.",
  "help.q5": "Como funcionam as ligações em grupo?",
  "help.a5": "Toque no botão de ligação em um grupo. Uma ligação de voz ou vídeo chama todo mundo do grupo que estiver livre; uma conversa por voz não chama ninguém, e os outros entram quando quiserem. Qualquer pessoa do grupo pode entrar em uma ligação em andamento pelo banner no topo da conversa. Até 64 pessoas.",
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
  "privacy.seenNote": "Meus contatos são as pessoas com quem você conversou ou para quem ligou.",
  "privacy.everyoneSub": "Qualquer pessoa no Parley",
  "privacy.contactsSub": "Pessoas com quem você conversou ou para quem ligou",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Ninguém pode adicionar você",
  "privacy.photoNote": "Quem não pode ver sua foto vê suas iniciais.",
  "privacy.blockedTitle": "Bloqueados",
  "privacy.blockedNote": "Pessoas bloqueadas não podem enviar mensagens, ligar nem ver seu perfil.",
  "privacy.howToBlock": "Para bloquear alguém, abra os dados da conversa.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear {name}",
  "notify.style": "Como os alertas aparecem",
  "home.invite": "Convidar um amigo",
  "home.inviteSub": "Envie para alguém o link do Parley",
  "home.inviteText": "Entre no Parley comigo",
  "help.feedbackSub": "Conte à equipe o que funciona e o que não funciona",
  "help.privacy": "Política de privacidade",
  "help.privacySub": "Como o Parley trata seus dados",
  "section.manageStorage": "Gerenciar armazenamento",
  "home.storageMediaSub": "Armazenamento, downloads",
  "chats.fullQualityHdNote": "Desativado: as fotos são reduzidas antes do envio.",
  "storage.device": "Neste dispositivo",
  "storage.manage": "Gerenciar armazenamento",
  "storage.manageSub": "{size} de mídia neste dispositivo",
  "storage.manageSubNone": "Nenhuma mídia guardada neste dispositivo ainda",
  "storage.network": "Rede",
  "autoDownload.title": "Download automático de mídia",
  "autoDownload.mobile": "Ao usar dados móveis",
  "autoDownload.wifi": "Quando conectado ao Wi-Fi",
  "autoDownload.none": "Nenhuma mídia",
  "autoDownload.all": "Todas as mídias",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Áudio",
  "autoDownload.videos": "Vídeos",
  "autoDownload.documents": "Documentos",
  "autoDownload.audioSub": "Mensagens de voz e arquivos de áudio",
  "autoDownload.documentsSub": "Guardados neste dispositivo, para abrir na hora",
  "autoDownload.note": "Sua própria mídia sempre aparece. Computadores sempre contam como Wi-Fi.",
  "autoDownload.sheetNote": "O que estiver marcado é baixado sozinho nesta rede. O resto espera um toque.",
  "quality.title": "Qualidade de envio de mídia",
  "quality.row": "Fotos e vídeos",
  "quality.standard": "Qualidade padrão",
  "quality.standardSub": "Menor e mais rápida de enviar, melhor com dados móveis",
  "quality.hd": "Qualidade HD",
  "quality.hdSub": "Mais nítida e cerca de quatro vezes maior",
  "quality.note": "Cada foto e vídeo ainda pode ir na outra qualidade: toque em HD antes de enviar.",
  "manage.onDevice": "Mídia neste dispositivo",
  "manage.legendMedia": "Mídia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Armazenamento que este navegador dá ao Parley: {media} de mídia, {other} de outros dados, {free} livres",
  "manage.honest": "Apagar aqui libera espaço só neste dispositivo. Os arquivos são baixados de novo quando você os abre.",
  "manage.review": "Revisar e apagar itens",
  "manage.large": "Maiores que 5 MB",
  "manage.chats": "Conversas",
  "manage.statuses": "Atualizações de status",
  "manage.other": "Other media",
  "manage.otherSub": "De conversas que este navegador não abriu recentemente",
  "manage.count_one": "{count} arquivo · {size}",
  "manage.count_other": "{count} arquivos · {size}",
  "manage.files_one": "{count} arquivo",
  "manage.files_other": "{count} arquivos",
  "manage.emptyTitle": "Nada guardado aqui ainda",
  "manage.emptyText": "A mídia que você abre fica guardada neste dispositivo, para nunca ser baixada duas vezes.",
  "manage.sort": "Ordenar",
  "manage.largest": "Maiores",
  "manage.newest": "Mais recentes",
  "manage.selectAll": "Selecionar tudo",
  "manage.selectNone": "Desmarcar tudo",
  "manage.selected_one": "{count} selecionado · {size}",
  "manage.selected_other": "{count} selecionados · {size}",
  "manage.delete": "Apagar deste dispositivo",
  "manage.deleteTitle_one": "Apagar {count} arquivo deste dispositivo?",
  "manage.deleteTitle_other": "Apagar {count} arquivos deste dispositivo?",
  "manage.deleteBody": "Eles continuam na conversa. São baixados de novo do servidor do Parley quando você os abrir.",
  "manage.freeUp": "Liberar espaço",
  "manage.freeUpTitle": "Liberar {size}?",
  "manage.freeUpBody": "As mensagens continuam. As fotos, os vídeos, as mensagens de voz e os documentos desta conversa saem deste dispositivo e são baixados de novo quando você os abrir.",
  "manage.freed": "{size} liberados",
  "manage.pick": "Selecionar {name}",
  "manage.chatEmpty": "Nada desta conversa está neste dispositivo",
  "manage.back": "Voltar para Gerenciar armazenamento",
  "manage.file": "Arquivo",
  "section.payments": "Pagamentos",
  "home.paymentsSub": "Seu ID UPI para pedidos de pagamento",
  "payments.yourId": "Seu ID UPI",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "seunome@banco",
  "payments.idInvalid": "Digite um ID UPI no formato nome@banco.",
  "payments.nameLabel": "Nome mostrado para quem paga",
  "payments.sealedNote": "Criptografado para os seus dispositivos. Os outros só o veem nas mensagens de pagamento que você envia.",
  "payments.saved": "ID UPI salvo",
  "payments.cantSave": "Este dispositivo ainda não consegue salvar. Abra o Parley em outro dispositivo seu e tente de novo.",
  "payments.emptyTitle": "Adicione seu ID UPI",
  "payments.emptyBody": "Para que as pessoas possam pagar você a partir de um pedido de pagamento, no próprio app UPI delas. Ele é criptografado para os seus dispositivos; os outros só o veem nas mensagens de pagamento que você envia.",
  "payments.add": "Adicionar ID UPI",
  "payments.change": "Alterar ID UPI",
  "payments.shownAs": "Aparece como {name}",
  "payments.idNote": "Os pedidos de pagamento que você envia levam este ID UPI, criptografado na mensagem.",
  "payments.showQr": "Mostrar meu QR UPI",
  "payments.showQrSub": "Um código que qualquer pessoa pode escanear para pagar você",
  "payments.qrLabel": "QR code UPI para pagar {name}",
  "payments.qrScan": "Escaneie com qualquer app UPI para pagar",
  "payments.remove": "Remover ID UPI",
  "payments.removeTitle": "Remover seu ID UPI?",
  "payments.removeBody": "Ele será removido de todos os seus dispositivos. As mensagens de pagamento que você já enviou mantêm o ID UPI que levam.",
  "payments.lockedTitle": "Salvo nos seus outros dispositivos",
  "payments.lockedSub": "Criptografado para que só os seus dispositivos possam ler",
  "payments.lockedNote": "Ele aparece aqui quando um dos seus outros dispositivos com o Parley aberto enviar a chave para este.",
  "payments.lockedForm": "Seu ID UPI salvo está criptografado para os seus outros dispositivos e ainda não pode ser lido aqui. Abra o Parley em um deles ou digite aqui.",
  "payments.howTitle": "Como os pagamentos funcionam",
  "payments.how1": "Anexar → Pagamento, numa conversa, pede que alguém pague você, divide uma conta num grupo ou paga alguém. Pagar com UPI abre o app UPI de quem paga com o valor já preenchido; no computador, mostra um QR code UPI para escanear.",
  "payments.how2": "O Parley não movimenta dinheiro e não vê pagamentos. “Já paguei” e “Recebido” são o que as pessoas tocam na mensagem, então confira seu app UPI ou seu banco para ter certeza.",
  "payments.how3": "As mensagens de pagamento são criptografadas de ponta a ponta: o servidor nunca vê o valor, a observação nem o ID UPI de ninguém.",
  "import.auto": "Cada conversa do arquivo é importada de uma vez. O Parley encontra seu nome em cada uma.",
  "import.source.whatsapp": "Escolha o .zip ou .txt que você exportou",
  "import.source.telegram": "Escolha o result.json que você exportou",
  "chatBackup.downloaded": "Baixado",
  "chats.callLogKeep": "Manter até apagar",
  "chats.callLogKeepSub": "As ligações ficam até você apagá-las.",
  "chats.callLogDay": "1 dia",
  "chats.callLogDaySub": "As ligações são apagadas depois de um dia.",
  "chats.callLogWeek": "1 semana",
  "chats.callLogWeekSub": "As ligações são apagadas depois de uma semana.",
  "chats.callLogQuarter": "3 meses",
  "chats.callLogQuarterSub": "As ligações são apagadas depois de três meses.",
  "data.downloadAction": "Baixar",
  "data.started": "Download iniciado",
  "data.preparing": "Preparando seu download",
  "notify.status": "Status",
  "notify.statusSub": "Alertas quando alguém menciona você numa atualização de status",
  "notify.outgoingSound": "Som de mensagens enviadas",
  "notify.outgoingSoundSub": "Toca o som da conversa quando você envia uma mensagem",
  "security.title": "Segurança",
  "security.notify": "Notificações de segurança",
  "appearance.themeAuto": "Automático",
  "appearance.themeNote": "O modo Automático segue a configuração de tema claro ou escuro do seu celular.",
  "security.notifyOn": "Receba um alerta nos seus outros aparelhos quando sua conta for acessada em um lugar novo.",
  "security.alertTitle": "Novo acesso à sua conta",
  "security.alertBody": "{device}. Se não foi você, desconecte esse aparelho em Configurações → Aparelhos conectados.",
  "strict.group": "Modo estrito",
  "strict.title": "Modo estrito",
  "strict.sub": "Privacidade e segurança máximas",
  "strict.onSub": "Só seus contatos podem falar com você",
  "strict.offNote": "Para quem pode virar alvo: jornalistas, ativistas, figuras públicas ou pessoas sofrendo assédio.",
  "strict.onNote": "As configurações que ele mudou ficam travadas enquanto estiver ativado. Ao desativar, elas voltam a ser como eram.",
  "strict.held": "O modo estrito define esta opção. Desative-o para mudar.",
  "strict.heldShort": "Desativado enquanto o modo estrito estiver ativado",
  "strict.askTitle": "Ativar o modo estrito?",
  "strict.askBody": "Fecha os caminhos que estranhos usam para golpes e spyware.",
  "strict.lineMessages": "Só seus contatos podem mandar mensagem",
  "strict.lineProfile": "Só seus contatos veem seu visto por último, foto e recado",
  "strict.lineGroups": "Só seus contatos podem adicionar você a grupos",
  "strict.lineCalls": "Chamadas de estranhos não tocam",
  "strict.lineIp": "As chamadas passam pelo relay do Parley e escondem seu IP",
  "strict.lineLinks": "Sem prévias de links",
  "strict.lineAlerts": "As notificações de segurança continuam ativadas",
  "strict.askNote": "Desative quando quiser para voltar tudo como era.",
  "strict.turnOn": "Ativar",
  "strict.turnedOn": "O modo estrito está ativado",
  "strict.turnedOff": "O modo estrito está desativado. Suas configurações voltaram a ser como eram.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};

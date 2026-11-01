import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ptPT: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Quem lhe pode enviar mensagens",
  "privacy.messagesNote": "Quem não puder enviar-lhe mensagens é informado quando tenta iniciar uma conversa.",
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
  "section.chatBackup": "Cópia de segurança das conversas",
  "chatBackup.row": "Cópia de segurança das conversas",
  "chatBackup.rowOff": "Desativada",
  "chatBackup.rowLast": "Última cópia: {when}",
  "chatBackup.rowNone": "Ativada, a primeira cópia ainda não terminou",
  "chatBackup.offTitle": "Faça uma cópia de segurança das suas conversas",
  "chatBackup.offBody": "Recupere as suas mensagens se perder ou mudar de telemóvel, sem precisar de outro dispositivo. Só a sua chave de recuperação ou chave de acesso pode abrir a cópia de segurança. O Parley não pode.",
  "chatBackup.turnOn": "Ativar cópia de segurança",
  "chatBackup.onTitle": "As suas conversas têm cópia de segurança",
  "chatBackup.noneYetTitle": "A cópia de segurança está ativada",
  "chatBackup.noneYet": "A primeira cópia de segurança ainda não terminou.",
  "chatBackup.lastBackup": "Última cópia de segurança",
  "chatBackup.size": "Tamanho",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Feita neste dispositivo",
  "chatBackup.madeOn": "Feita em {device}",
  "chatBackup.otherDevice": "{device} faz as suas cópias de segurança. Faça uma cópia agora para que passem a ser feitas neste dispositivo.",
  "chatBackup.deviceGone": "O dispositivo que fazia as cópias de segurança terminou a sessão. Faça uma cópia agora para continuar a partir deste dispositivo.",
  "chatBackup.olderOnServer": "O servidor do Parley mostra uma cópia mais antiga do que a última feita por este dispositivo, por isso é preciso fazer uma nova agora.",
  "chatBackup.backUpNow": "Fazer cópia agora",
  "chatBackup.preparing": "A encriptar as suas mensagens…",
  "chatBackup.backingUp": "A fazer a cópia de segurança… {percent}",
  "chatBackup.sent": "{size} enviados, encriptados de ponta a ponta",
  "chatBackup.finishing": "A concluir…",
  "chatBackup.doneToast": "A cópia de segurança das suas conversas está feita.",
  "chatBackup.settings": "Cópia de segurança",
  "chatBackup.frequency": "Cópia de segurança automática",
  "chatBackup.daily": "Diariamente",
  "chatBackup.dailySub": "Uma vez por dia, enquanto o Parley estiver aberto",
  "chatBackup.weekly": "Semanalmente",
  "chatBackup.weeklySub": "Uma vez por semana, enquanto o Parley estiver aberto",
  "chatBackup.monthly": "Mensalmente",
  "chatBackup.monthlySub": "Uma vez por mês, enquanto o Parley estiver aberto",
  "chatBackup.off": "Desativada",
  "chatBackup.offSub": "Apenas quando tocar em Fazer cópia agora",
  "chatBackup.videos": "Incluir vídeos",
  "chatBackup.videosOn": "Os vídeos reproduzem-se num telemóvel novo",
  "chatBackup.videosOff": "Os vídeos ficam bloqueados num telemóvel novo",
  "chatBackup.wifi": "Fazer cópia só por Wi-Fi",
  "chatBackup.wifiOn": "As cópias automáticas esperam por Wi-Fi",
  "chatBackup.wifiOff": "As cópias automáticas também usam dados móveis",
  "chatBackup.settingsNote": "Uma cópia de segurança contém o texto das mensagens e as chaves das fotos, vídeos e documentos. Os ficheiros em si ficam encriptados no servidor do Parley, por isso a cópia continua pequena.",
  "chatBackup.protection": "Encriptação de ponta a ponta",
  "chatBackup.byKey": "Protegida com uma chave de recuperação",
  "chatBackup.byKeySub": "Abre-se com a sua chave de 64 dígitos",
  "chatBackup.byPasskey": "Protegida com uma chave de acesso",
  "chatBackup.byPasskeySub": "Abre-se com a impressão digital, o rosto ou o bloqueio do ecrã",
  "chatBackup.protectionNote": "O Parley não consegue abrir a cópia de segurança nem repor a respetiva chave. Sem a chave ou a chave de acesso, a cópia não pode ser restaurada.",
  "chatBackup.changeTitle": "Alterar proteção",
  "chatBackup.changeKey": "Alterar chave de recuperação",
  "chatBackup.changeKeySub": "Obtenha uma chave nova. A antiga deixa de funcionar.",
  "chatBackup.usePasskey": "Usar antes uma chave de acesso",
  "chatBackup.usePasskeySub": "Desbloqueie-a com a impressão digital, o rosto ou o bloqueio do ecrã",
  "chatBackup.useKey": "Usar antes uma chave de recuperação",
  "chatBackup.useKeySub": "Uma chave de 64 dígitos que funciona em qualquer telemóvel",
  "chatBackup.changeNote": "A cópia de segurança é encriptada novamente de imediato. A proteção antiga deixa de funcionar depois disso.",
  "chatBackup.restoreRow": "Restaurar a partir de uma cópia de segurança",
  "chatBackup.restoreRowSub": "Recupere neste dispositivo as mensagens da cópia de segurança",
  "chatBackup.fileGroup": "Ficheiro de cópia de segurança",
  "chatBackup.fileRow": "Ficheiro de cópia de segurança",
  "chatBackup.turnOff": "Desativar cópia de segurança",
  "chatBackup.turnOffSub": "Elimina a cópia de segurança do servidor do Parley",
  "chatBackup.turnOffTitle": "Desativar a cópia de segurança das conversas?",
  "chatBackup.turnOffBody": "A cópia de segurança é eliminada agora do servidor do Parley. As mensagens nos seus dispositivos mantêm-se.",
  "chatBackup.turnOffAction": "Desativar",
  "chatBackup.turnedOff": "A cópia de segurança das conversas está desativada. A cópia foi eliminada.",
  "chatBackup.protectTitle": "Proteja a sua cópia de segurança",
  "chatBackup.protectBody": "Escolha o que abre a sua cópia de segurança. O Parley não a consegue abrir nem repor por si.",
  "chatBackup.passkeyOption": "Chave de acesso",
  "chatBackup.passkeyOptionSub": "A impressão digital, o rosto ou o bloqueio do ecrã. Ideal quando as suas chaves de acesso passam consigo para um telemóvel novo.",
  "chatBackup.passkeyNo": "Este navegador não consegue bloquear uma cópia de segurança com uma chave de acesso.",
  "chatBackup.keyOption": "Chave de recuperação de 64 dígitos",
  "chatBackup.keyOptionSub": "Escreva-a ou guarde-a num gestor de palavras-passe. Funciona em qualquer telemóvel.",
  "chatBackup.recommended": "Recomendado",
  "chatBackup.continue": "Continuar",
  "chatBackup.keyTitle": "A sua chave de recuperação",
  "chatBackup.keyBody": "Escreva-a ou guarde-a num local seguro, longe deste telemóvel. Vai precisar dela para restaurar as suas conversas e o Parley não a pode mostrar novamente.",
  "chatBackup.keyAria": "Chave de recuperação, 16 grupos de 4 dígitos",
  "chatBackup.copy": "Copiar",
  "chatBackup.copied": "Chave copiada. Cole-a num local seguro.",
  "chatBackup.download": "Guardar como ficheiro",
  "chatBackup.saved": "Já a guardei",
  "chatBackup.group": "Grupo {n}",
  "chatBackup.groupDigits": "Grupo {n}: {digits}",
  "chatBackup.confirmTitle": "Confirme a sua chave",
  "chatBackup.confirmBody": "Escreva os grupos {a} e {b} da chave de recuperação, para ter a certeza de que a tem.",
  "chatBackup.confirmWrong": "Não coincide com a sua chave. Verifique esses dois grupos e tente novamente.",
  "chatBackup.showAgain": "Mostrar chave",
  "chatBackup.confirm": "Ativar cópia de segurança",
  "chatBackup.confirmChange": "Usar a chave nova",
  "chatBackup.passkeyWaiting": "Use a chave de acesso para bloquear a cópia de segurança…",
  "chatBackup.passkeyName": "Cópia de segurança das conversas",
  "chatBackup.keyFileTitle": "Cópia de segurança das conversas do Parley: chave de recuperação de @{handle}",
  "chatBackup.keyFileNote": "Guarde isto num local seguro, longe do telemóvel. Abre a cópia de segurança das conversas e o Parley não a pode repor.",
  "chatBackup.restoreTitle": "Restaure as suas conversas",
  "chatBackup.restoreFrom": "Cópia de segurança de {when}",
  "chatBackup.restoreSize": "{size}, feita em {device}",
  "chatBackup.restoreBody": "Introduza a chave de recuperação que guardou ao ativar a cópia de segurança.",
  "chatBackup.restorePasskeyBody": "Esta cópia de segurança está bloqueada com uma chave de acesso. Use-a para restaurar as suas conversas.",
  "chatBackup.keyLabel": "Chave de recuperação",
  "chatBackup.keyPlaceholder": "64 dígitos",
  "chatBackup.keyCount": "{count} de 64 dígitos",
  "chatBackup.restore": "Restaurar",
  "chatBackup.restorePasskey": "Restaurar com chave de acesso",
  "chatBackup.notNow": "Agora não",
  "chatBackup.checking": "A verificar a chave…",
  "chatBackup.downloading": "{got} de {total}",
  "chatBackup.restoring": "A restaurar… {percent}",
  "chatBackup.restoredTitle": "Conversas restauradas",
  "chatBackup.restored_one": "{count} mensagem voltou da sua cópia de segurança.",
  "chatBackup.restored_other": "{count} mensagens voltaram da sua cópia de segurança.",
  "chatBackup.restored_many": "{count} de mensagens voltaram da sua cópia de segurança.",
  "chatBackup.restoredNone": "Tudo o que estava na cópia de segurança já estava neste dispositivo.",
  "chatBackup.restoredNote": "Uma mensagem que tenha chegado depois de {when} mostra “A aguardar esta mensagem” até tocar em Pedir novamente, para que o telemóvel do remetente a envie outra vez.",
  "chatBackup.close": "Concluído",
  "chatBackup.unlockTitle": "Fazer cópias a partir deste dispositivo",
  "chatBackup.unlockBody": "Introduza a chave de recuperação uma vez, para que este dispositivo possa fazer as suas cópias de segurança.",
  "chatBackup.unlockPasskeyBody": "Use a chave de acesso uma vez, para que este dispositivo possa fazer as suas cópias de segurança.",
  "chatBackup.unlock": "Continuar",
  "chatBackup.unlockPasskey": "Usar chave de acesso",
  "chatBackup.offerOther": "Também pode aprovar este dispositivo num telemóvel ou computador com sessão iniciada.",
  "back": "Voltar às definições",
  "title": "Definições",
  "section.account": "Conta",
  "section.privacy": "Privacidade",
  "section.devices": "Dispositivos associados",
  "section.chats": "Conversas",
  "section.notifications": "Notificações",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Adicione esta chave a uma aplicação de autenticação e introduza o código de seis dígitos que esta mostra.",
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
  "privacy.lastSeenNote": "Se escolher Ninguém, também deixa de ver quando os outros estiveram online pela última vez.",
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Quem pode ver a sua foto de perfil",
  "privacy.about": "Apresentação",
  "privacy.aboutQuestion": "Quem pode ver a sua frase de apresentação",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quem o pode adicionar a grupos",
  "privacy.groupsNote": "Quem não o puder adicionar pode enviar-lhe uma ligação para entrar.",
  "privacy.calls": "Chamadas",
  "privacy.callFiltering": "Chamadas de desconhecidos",
  "privacy.callFilteringNote": "As chamadas dos seus contactos tocam sempre.",
  "privacy.filterNever": "Tocar normalmente",
  "privacy.filterNeverSub": "As chamadas de qualquer pessoa que lhe possa ligar tocam normalmente.",
  "privacy.filterAsk": "Perguntar porque estão a ligar",
  "privacy.filterAskSub": "Dizem quem são e porque ligam antes de a chamada tocar.",
  "privacy.silenceCalls": "Silenciar chamadas de desconhecidos",
  "privacy.silenceCallsSub": "Não tocam e aparecem como chamadas perdidas.",
  "privacy.protectIp": "Proteger endereço IP nas chamadas",
  "privacy.protectIpSub": "As chamadas passam pelo servidor de retransmissão do Parley, por isso o seu endereço IP fica oculto.",
  "privacy.cameraEffects": "Permitir efeitos da câmara",
  "privacy.cameraEffectsSub": "Filtros e fundos nas videochamadas.",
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
  "chats.timerNote": "Cada conversa pode alterar o seu próprio temporizador a partir do ecrã de informações.",
  "chats.archive": "Arquivo",
  "chats.keepArchived": "Manter conversas arquivadas",
  "chats.keepArchivedOn": "As novas mensagens não as desarquivam",
  "chats.keepArchivedOff": "As novas mensagens fazem-nas voltar",
  "chats.showUpdates": "Mostrar atualizações",
  "chats.showUpdatesOn": "As atualizações aparecem na sua lista de conversas",
  "chats.showUpdatesOff": "As atualizações estão ocultas na sua lista de conversas",
  "chats.links": "Ligações",
  "chats.linkPreviews": "Pré-visualização de ligações",
  "chats.linkPreviewsOn": "Cartões para ligações web nas conversas",
  "chats.linkPreviewsOff": "Sem cartões, e nada é obtido para as ligações que envia",
  "chats.voiceTranscripts": "Transcrições de mensagens de voz",
  "chats.voiceTranscriptsOn": "As mensagens de voz recebem uma versão escrita, enviada com elas.",
  "chats.voiceTranscriptsOff": "As mensagens de voz são enviadas sem versão escrita.",
  "chats.voiceTranscriptsNote": "O Chrome e o Edge enviam o áudio para o respetivo serviço de voz. Os outros navegadores não enviam texto.",
  "chats.linkPreviewsNote": "O servidor do Parley obtém cada ligação uma vez para criar o respetivo cartão.",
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
  "locked.note": "O bloqueio de conversas mantém as conversas fora de vista nos seus ecrãs, e as respetivas notificações não mostram nomes nem texto. As conversas bloqueadas são encriptadas de ponta a ponta como todas as outras; o PIN apenas as oculta neste dispositivo.",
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
  "notify.testAlert": "Enviar alerta de teste",
  "notify.testAlertSub": "Envia um para cada um dos seus dispositivos",
  "notify.testAlertOff": "Ative primeiro os alertas acima",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de teste enviado. Deverá chegar em poucos segundos.",
  "notify.testNone": "Ainda não há nenhum dispositivo configurado para alertas.",
  "notify.testBody": "Os alertas estão a funcionar neste dispositivo.",
  "notify.blocked": "Bloqueado nas definições de site do navegador",
  "notify.closedUnsupported": "Este navegador não consegue mostrar alertas enquanto o Parley está fechado",
  "notify.messages": "Mensagens",
  "notify.messagesSub": "Novas mensagens em conversas individuais",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Novas mensagens em grupos e anúncios",
  "notify.calls": "Chamadas",
  "notify.callsSub": "Chamadas de voz e de vídeo recebidas",
  "clockOff": "O relógio do seu dispositivo está {minutes} minutos desfasado, pelo que as horas das mensagens que envia podem estar erradas. Ative a data e a hora automáticas nas definições do dispositivo.",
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
  "appLock.biometric": "Desbloquear com impressão digital ou rosto",
  "appLock.useBiometric": "Usar impressão digital ou rosto",
  "appLock.biometricReason": "Desbloquear o Parley",
  "import.media.clear": "Limpar multimédia",
  "import.media.clearTitle": "Apagar os conteúdos multimédia de todos os seus dispositivos?",
  "import.media.clearText": "As fotos, os vídeos e os ficheiros desta conversa serão removidos de todos os seus dispositivos. As mensagens mantêm-se.",
  "import.media.clearConfirm": "Limpar multimédia",
  "import.media.cleared": "Conteúdos multimédia apagados",
  "chats.callLog": "Histórico de chamadas",
  "chats.fullQuality": "Enviar fotos em qualidade total",
  "chats.fullQualitySub": "As fotos mantêm o tamanho e os detalhes",
  "chats.callLogOff": "O histórico de chamadas é guardado até ser apagado",
  "chats.callLogOn": "Os registos de chamadas são apagados após {length}",
  "chats.callLogNote": "As chamadas mais antigas são apagadas automaticamente.",
  "notify.reactions": "Reações",
  "notify.reactionsSub": "Quando alguém reage à sua mensagem",
  "notify.previews": "Mostrar pré-visualizações",
  "notify.previewsSub": "Mostrar o texto das mensagens novas no alerta",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Um som rápido e ascendente",
  "tone.chime": "Carrilhão",
  "tone.chimeHint": "Três notas ascendentes",
  "tone.drop": "Gota",
  "tone.dropHint": "Uma gota de água a cair",
  "tone.silent": "Silencioso",
  "tone.silentHint": "Sem som",
  "storage.saved": "Guardado na sua conta",
  "storage.chats": "Conversas",
  "storage.texts": "Mensagens de texto",
  "storage.media": "Fotos, notas de voz e autocolantes",
  "storage.documents": "Documentos",
  "storage.none": "Nenhum",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Estados",
  "storage.statusesValue": "{mine} seus · {others} de outros",
  "storage.calls": "Entradas do registo de chamadas",
  "storage.note": "As conversas ficam no servidor do Parley, por isso todos os dispositivos em que inicia sessão as mostram.",
  "storage.sent": "Enviado",
  "storage.received": "Recebido",
  "storage.mediaSent": "Fotos, vídeos, notas de voz e ficheiros enviados",
  "storage.mediaReceived": "Fotos, vídeos, notas de voz e ficheiros recebidos",
  "storage.lessData": "Usar menos dados nas chamadas",
  "storage.lessDataOn": "Qualidade mais baixa, menos dados",
  "storage.lessDataOff": "Qualidade completa",
  "storage.lessDataNote": "Reduz a qualidade das chamadas para que usem menos dados móveis.",
  "storage.usage": "Utilização da rede",
  "storage.usageNote": "Contabilizado desde {date}. As chamadas não estão incluídas.",
  "storage.resetUsage": "Repor estatísticas",
  "storage.power": "Poupança de energia",
  "storage.powerOff": "Desativado",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automático",
  "storage.powerNote": "Interrompe a maior parte do movimento e das imagens para que o Parley gaste menos bateria.",
  "storage.powerAutoNote": "Ativa-se sozinho enquanto a bateria estiver abaixo de {percent} e não estiver a carregar.",
  "storage.powerAutoNow": "Ativado agora: a bateria está em {percent}.",
  "storage.powerAutoUnknown": "Este navegador não indica o nível da bateria, por isso o modo Automático fica desativado aqui.",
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
  "help.setupSub": "O seu nome e foto, conversas a trazer e notificações",
  "help.shortcutsSub": "Pesquisa, nova conversa, arquivo, envio",
  "help.questions": "Perguntas frequentes",
  "help.q1": "Como encontro alguém?",
  "help.a1": "Toque no botão de nova mensagem nas Conversas e pesquise pelo nome, nome de utilizador ou número de telefone. Só aparece quem tiver uma conta no Parley.",
  "help.q2": "Como crio um grupo?",
  "help.a2": "Toque no botão de nova mensagem, escolha Novo grupo, selecione pessoas e, depois, dê-lhe um nome.",
  "help.q3": "O que são comunidades?",
  "help.a3": "Uma comunidade tem um canal de anúncios, onde só os administradores publicam, e os grupos que os seus membros criarem. Entre numa a partir das Comunidades.",
  "help.q4": "Como funcionam as chamadas agendadas?",
  "help.a4": "Abra as Chamadas e toque em Agendar, ou toque em Agendar nas informações de alguém. Escolha quem, o dia e a hora. O Parley lembra-o cinco minutos antes, e a chamada começa a partir do respetivo cartão em Próximas.",
  "help.q5": "Como funcionam as chamadas de grupo?",
  "help.a5": "Toque no botão de chamada num grupo. Uma chamada de voz ou de vídeo toca para todas as pessoas do grupo que estiverem livres; uma conversa de voz não toca para ninguém e os outros entram quando quiserem. Qualquer pessoa do grupo pode entrar numa chamada em curso a partir da faixa no topo da conversa. Até 64 pessoas.",
  "help.q6": "Como oculto uma conversa?",
  "help.a6": "Abra o respetivo ecrã de informações e ative o Bloqueio da conversa. Ela passa para as Conversas bloqueadas, no topo das Conversas, que se abrem com o seu PIN.",
  "help.version": "Parley {version}", // en
  "home.pick": "Escolha uma secção para ver e alterar as respetivas definições.",
  "chats.theme": "Tema da conversa",
  "wallpaper.plain": "Simples",
  "wallpaper.photo": "A sua foto",
  "wallpaper.upload": "Carregar foto",
  "wallpaper.change": "Alterar foto",
  "wallpaper.uploading": "A carregar foto…",
  "wallpaper.photoSet": "Foto definida como tema da conversa",
  "wallpaper.photoRemoved": "Foto removida",
  "wallpaper.remove": "Remover foto",
  "privacy.seen": "O que os outros veem",
  "privacy.seenNote": "Os meus contactos são as pessoas com quem trocou mensagens ou falou por chamada.",
  "privacy.everyoneSub": "Qualquer pessoa no Parley",
  "privacy.contactsSub": "Pessoas com quem conversou ou a quem ligou",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Ninguém o pode adicionar",
  "privacy.photoNote": "As pessoas que não podem ver a sua foto veem as suas iniciais.",
  "privacy.blockedTitle": "Bloqueadas",
  "privacy.blockedNote": "As pessoas bloqueadas não lhe podem enviar mensagens, ligar nem ver o seu perfil.",
  "privacy.howToBlock": "Para bloquear alguém, abra as informações da respetiva conversa.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear {name}",
  "notify.style": "Estilo de alertas",
  "home.invite": "Convidar um amigo",
  "home.inviteSub": "Enviar a alguém a ligação para o Parley",
  "home.inviteText": "Junta-te a mim no Parley",
  "help.feedbackSub": "Diga à equipa o que funciona e o que não funciona",
  "help.privacy": "Política de privacidade",
  "help.privacySub": "Como o Parley trata os seus dados",
  "section.manageStorage": "Gerir armazenamento",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Desativado, as fotos são reduzidas antes de serem enviadas.",
  "storage.device": "Neste dispositivo",
  "storage.manage": "Gerir armazenamento",
  "storage.manageSub": "{size} de multimédia neste dispositivo",
  "storage.manageSubNone": "Ainda não há multimédia guardada neste dispositivo",
  "storage.network": "Rede",
  "autoDownload.title": "Transferência automática de multimédia",
  "autoDownload.mobile": "Ao usar dados móveis",
  "autoDownload.wifi": "Quando ligado por Wi-Fi",
  "autoDownload.none": "Sem multimédia",
  "autoDownload.all": "Toda a multimédia",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Áudio",
  "autoDownload.videos": "Vídeos",
  "autoDownload.documents": "Documentos",
  "autoDownload.audioSub": "Mensagens de voz e ficheiros de áudio",
  "autoDownload.documentsSub": "Ficam guardados neste dispositivo, por isso abrem de imediato",
  "autoDownload.note": "A sua própria multimédia aparece sempre. Os computadores contam sempre como Wi-Fi.",
  "autoDownload.sheetNote": "O que estiver assinalado é transferido automaticamente nesta rede. O resto espera por um toque.",
  "quality.title": "Qualidade de envio de multimédia",
  "quality.row": "Fotos e vídeos",
  "quality.standard": "Qualidade padrão",
  "quality.standardSub": "Mais pequeno e mais rápido de enviar, ideal com dados móveis",
  "quality.hd": "Qualidade HD",
  "quality.hdSub": "Mais nítido e cerca de quatro vezes maior",
  "quality.note": "Cada foto e vídeo pode seguir pelo outro caminho: toque em HD antes de enviar.",
  "manage.onDevice": "Multimédia neste dispositivo",
  "manage.legendMedia": "Multimédia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Armazenamento que este navegador atribui ao Parley: {media} de multimédia, {other} de outros dados, {free} de espaço livre",
  "manage.honest": "Apagar aqui só liberta espaço neste dispositivo. Os ficheiros são transferidos novamente quando os abre.",
  "manage.review": "Rever e apagar itens",
  "manage.large": "Maiores que 5 MB",
  "manage.chats": "Conversas",
  "manage.statuses": "Atualizações de estado",
  "manage.other": "Other media",
  "manage.otherSub": "De conversas que este navegador não abriu recentemente",
  "manage.count_one": "{count} ficheiro · {size}",
  "manage.count_other": "{count} ficheiros · {size}",
  "manage.count_many": "{count} de ficheiros · {size}",
  "manage.files_one": "{count} ficheiro",
  "manage.files_other": "{count} ficheiros",
  "manage.files_many": "{count} de ficheiros",
  "manage.emptyTitle": "Ainda não há nada guardado aqui",
  "manage.emptyText": "A multimédia que abre fica guardada neste dispositivo, por isso nunca é transferida duas vezes.",
  "manage.sort": "Ordenar",
  "manage.largest": "Maiores",
  "manage.newest": "Mais recentes",
  "manage.selectAll": "Selecionar tudo",
  "manage.selectNone": "Desselecionar tudo",
  "manage.selected_one": "{count} selecionado · {size}",
  "manage.selected_other": "{count} selecionados · {size}",
  "manage.selected_many": "{count} selecionados · {size}",
  "manage.delete": "Apagar deste dispositivo",
  "manage.deleteTitle_one": "Apagar {count} ficheiro deste dispositivo?",
  "manage.deleteTitle_other": "Apagar {count} ficheiros deste dispositivo?",
  "manage.deleteTitle_many": "Apagar {count} de ficheiros deste dispositivo?",
  "manage.deleteBody": "Ficam na conversa. São transferidos novamente do servidor do Parley quando os abre.",
  "manage.freeUp": "Libertar espaço",
  "manage.freeUpTitle": "Libertar {size}?",
  "manage.freeUpBody": "As mensagens ficam. As fotos, os vídeos, as mensagens de voz e os documentos desta conversa saem deste dispositivo e são transferidos novamente quando os abre.",
  "manage.freed": "Libertados {size}",
  "manage.pick": "Selecionar {name}",
  "manage.chatEmpty": "Nada desta conversa está neste dispositivo",
  "manage.back": "Voltar a Gerir armazenamento",
  "manage.file": "Ficheiro",
  "section.payments": "Pagamentos",
  "home.paymentsSub": "O seu ID UPI para pedidos de pagamento",
  "payments.yourId": "O seu ID UPI",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "oseunome@banco",
  "payments.idInvalid": "Introduza um ID UPI como nome@banco.",
  "payments.nameLabel": "Nome mostrado a quem paga",
  "payments.sealedNote": "Encriptado para os seus próprios dispositivos. Os outros só o veem nos cartões de pagamento que lhes enviar.",
  "payments.saved": "ID UPI guardado",
  "payments.cantSave": "Este dispositivo ainda não o consegue guardar. Abra o Parley num dos seus outros dispositivos e tente novamente.",
  "payments.emptyTitle": "Adicione o seu ID UPI",
  "payments.emptyBody": "Para que as pessoas lhe possam pagar a partir de um pedido de pagamento, na sua própria aplicação UPI. Está encriptado para os seus dispositivos; os outros só o veem nos cartões que lhes enviar.",
  "payments.add": "Adicionar ID UPI",
  "payments.change": "Alterar ID UPI",
  "payments.shownAs": "Mostrado como {name}",
  "payments.idNote": "Os pedidos de pagamento que envia incluem este ID UPI, encriptado no cartão.",
  "payments.showQr": "Mostrar o meu QR UPI",
  "payments.showQrSub": "Um código que qualquer pessoa pode ler para lhe pagar",
  "payments.qrLabel": "Código QR UPI para pagar a {name}",
  "payments.qrScan": "Leia com qualquer aplicação UPI para pagar",
  "payments.remove": "Remover ID UPI",
  "payments.removeTitle": "Remover o seu ID UPI?",
  "payments.removeBody": "É removido de todos os seus dispositivos. Os cartões que já enviou mantêm o ID UPI que contêm.",
  "payments.lockedTitle": "Guardado nos seus outros dispositivos",
  "payments.lockedSub": "Encriptado para que só os seus dispositivos o possam ler",
  "payments.lockedNote": "Aparece aqui quando um dos seus outros dispositivos com o Parley aberto enviar a chave a este.",
  "payments.lockedForm": "O seu ID UPI guardado está encriptado para os seus outros dispositivos e ainda não pode ser lido aqui. Abra o Parley num deles ou escreva-o aqui.",
  "payments.howTitle": "Como funcionam os pagamentos",
  "payments.how1": "Anexar → Pagamento numa conversa pede a alguém que lhe pague, divide uma conta num grupo ou paga a alguém. Pagar com UPI abre a aplicação UPI do próprio pagador com o montante preenchido; num computador mostra um código QR UPI para ler.",
  "payments.how2": "O Parley não movimenta dinheiro e não consegue ver pagamentos. “Já paguei” e “Recebido” são o que as pessoas tocam no cartão, por isso verifique a aplicação UPI ou o banco para ter a certeza.",
  "payments.how3": "Os cartões são encriptados de ponta a ponta: o servidor nunca vê o montante, a nota nem o ID UPI de ninguém.",
  "import.auto": "Todas as conversas do ficheiro entram de uma só vez. O Parley encontra o seu nome em cada uma.",
  "import.source.whatsapp": "Escolha o .zip ou o .txt que exportou",
  "import.source.telegram": "Escolha o result.json que exportou",
  "chatBackup.downloaded": "Transferido",
  "chats.callLogKeep": "Manter até apagar",
  "chats.callLogKeepSub": "As chamadas ficam até as apagar.",
  "chats.callLogDay": "1 dia",
  "chats.callLogDaySub": "As chamadas são apagadas ao fim de um dia.",
  "chats.callLogWeek": "1 semana",
  "chats.callLogWeekSub": "As chamadas são apagadas ao fim de uma semana.",
  "chats.callLogQuarter": "3 meses",
  "chats.callLogQuarterSub": "As chamadas são apagadas ao fim de três meses.",
  "data.downloadAction": "Transferir",
  "data.started": "Transferência iniciada",
  "data.preparing": "A preparar a transferência",
  "notify.status": "Estado",
  "notify.statusSub": "Alertas quando alguém o menciona numa atualização de estado",
  "notify.outgoingSound": "Som para mensagens enviadas",
  "notify.outgoingSoundSub": "Reproduz o toque da conversa quando envia uma mensagem",
  "security.title": "Segurança",
  "security.notify": "Notificações de segurança",
  "appearance.themeAuto": "Automático",
  "appearance.themeNote": "Automático segue a definição clara ou escura do telemóvel.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Receba um alerta nos seus outros dispositivos quando a sua conta iniciar sessão num sítio novo.",
  "security.alertTitle": "Nova sessão iniciada na sua conta",
  "security.alertBody": "{device}. Se não foi você, termine a sessão em Definições → Dispositivos associados.",
  "strict.group": "Modo estrito",
  "strict.title": "Modo estrito",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Para quem possa ser alvo de ataques: jornalistas, ativistas, figuras públicas ou alguém que esteja a ser assediado.",
  "strict.onNote": "As definições que alterou ficam bloqueadas enquanto estiver ativado. Ao desativá-lo, voltam a ficar como estavam.",
  "strict.held": "O modo estrito define isto. Desative-o para alterar.",
  "strict.heldShort": "Desativado enquanto o modo estrito estiver ativo",
  "strict.askTitle": "Ativar o modo estrito?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "As notificações de segurança ficam ativas",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Ativar",
  "strict.turnedOn": "O modo estrito está ativado",
  "strict.turnedOff": "O modo estrito está desativado. As suas definições voltaram a ficar como estavam.",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ca: Translation<typeof en> = {
  "import.contacts.title": "Contactes d'un fitxer",
  "import.contacts.text": "Utilitza un fitxer de contactes (.vcf) del teu telèfon, d'iCloud o de Google Contacts.",
  "import.contacts.choose": "Tria un fitxer de contactes",
  "import.contacts.count_one": "{count} contacte amb un número",
  "import.contacts.count_other": "{count} contactes amb un número",
  "import.contacts.find": "Cerca a Parley",
  "import.contacts.error": "Aquest fitxer no té cap contacte amb un número.",
  "import.row.title": "Importa xats",
  "import.row.sub": "Porta xats de WhatsApp o Telegram",
  "import.title": "Xats importats",
  "import.empty.title": "No hi ha xats importats",
  "import.empty.text": "Els xats que importes estan xifrats de principi a fi. Es mostren a tots els teus dispositius, i Parley no els pot llegir.",
  "import.count_one": "{count} missatge",
  "import.count_other": "{count} missatges",
  "import.files_one": "{count} fitxer",
  "import.files_other": "{count} fitxers",
  "import.choose": "Tria un fitxer",
  "import.another": "Tria un altre fitxer",
  "import.reading": "Llegint el fitxer…",
  "import.review.title": "Tria què vols importar",
  "import.review.text": "Marca els xats que vols importar. Després tria el teu nom a cadascun.",
  "import.review.me": "Quin nom ets tu?",
  "import.review.notSure": "No ho sé",
  "import.review.import_one": "Importa {count} xat",
  "import.review.import_other": "Importa {count} xats",
  "import.review.none": "Tria un xat",
  "import.saving": "Important… {done} de {total}",
  "import.done.title": "Xats importats",
  "import.done.text": "Ja són aquí i arribaran als teus altres dispositius a mesura que se sincronitzin.",
  "import.missing_one": "{count} fitxer no era a l'exportació, així que no es pot mostrar.",
  "import.missing_other": "{count} fitxers no eren a l'exportació, així que no es poden mostrar.",
  "import.error.notExport": "Això no és una exportació de WhatsApp o Telegram.",
  "import.error.read": "Parley no ha pogut llegir aquest fitxer.",
  "import.viewer.note": "Xifrat de principi a fi. Parley no pot llegir aquests xats, i es mostren a tots els teus dispositius.",
  "import.syncing": "S'està enviant als teus altres dispositius…",
  "import.media.missing": "No és a l'exportació",
  "import.media.open": "Obre",
  "import.remove": "Elimina el xat",
  "import.remove.title": "Vols eliminar aquest xat?",
  "import.remove.text": "S'eliminarà d'aquest dispositiu i dels teus altres dispositius. El fitxer d'exportació no canvia.",
  "import.remove.confirm": "Elimina",
  "import.how.title": "Com exportar",
  "import.how.whatsapp": "A WhatsApp, obre el xat i tria Exporta el xat. Tria Inclou el contingut multimèdia per importar fotos i notes de veu, i després desa el fitxer.",
  "import.how.telegram": "A Telegram Desktop, tria Exporta l'historial del xat i tria JSON. Després tria aquest fitxer aquí.",
  "privacy.messagesQuestion": "Qui pot enviar-li missatges",
  "privacy.messagesNote": "Si algú no pot enviar-li missatges, se l’avisa quan intenta començar un xat.",
  "privacy.noMessagesSub": "Ningú no pot començar un xat amb vostè",
  "backup.sub": "Guardi els missatges en un fitxer que només obre la seva contrasenya",
  "backup.saveTitle": "Desa una còpia de seguretat",
  "backup.saveBody": "Parley escriu els missatges que aquest navegador ha llegit en un sol fitxer, i el xifra amb la seva contrasenya. Parley no guarda el fitxer. Si perd la contrasenya, la còpia de seguretat no es podrà obrir.",
  "backup.passphrase": "Contrasenya",
  "backup.again": "Torni-la a escriure",
  "backup.save": "Desa la còpia de seguretat",
  "backup.saving": "Creant la còpia de seguretat…",
  "backup.saved_one": "S’ha desat una còpia de seguretat de {count} missatge.",
  "backup.saved_other": "S’ha desat una còpia de seguretat de {count} missatges.",
  "backup.restoreTitle": "Restaura una còpia de seguretat",
  "backup.restoreBody": "Triï un fitxer de còpia de seguretat i introdueixi la seva contrasenya. Els missatges tornaran a aquest navegador, i la pàgina es tornarà a carregar.",
  "backup.file": "Fitxer de còpia de seguretat",
  "backup.restore": "Restaura",
  "backup.restoring": "Restaurant…",
  "backup.restored_one": "S’ha restaurat {count} missatge. S’està tornant a carregar…",
  "backup.restored_other": "S’han restaurat {count} missatges. S’està tornant a carregar…",
  "section.chatBackup": "Còpia de seguretat dels xats",
  "chatBackup.row": "Còpia de seguretat dels xats",
  "chatBackup.rowOff": "Desactivada",
  "chatBackup.rowLast": "Última còpia: {when}",
  "chatBackup.rowNone": "Activada; la primera còpia encara no ha acabat",
  "chatBackup.offTitle": "Faci una còpia de seguretat dels xats",
  "chatBackup.offBody": "Recuperi els seus missatges si perd o canvia de telèfon, sense necessitat de cap altre dispositiu. Només la seva clau de recuperació o clau d’accés pot obrir la còpia de seguretat. Parley no pot.",
  "chatBackup.turnOn": "Activa la còpia de seguretat",
  "chatBackup.onTitle": "Els seus xats tenen còpia de seguretat",
  "chatBackup.noneYetTitle": "La còpia de seguretat està activada",
  "chatBackup.noneYet": "La primera còpia de seguretat encara no ha acabat.",
  "chatBackup.lastBackup": "Última còpia de seguretat",
  "chatBackup.size": "Mida",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Feta en aquest dispositiu",
  "chatBackup.madeOn": "Feta a {device}",
  "chatBackup.otherDevice": "{device} fa les seves còpies de seguretat. Faci una còpia ara perquè es facin en aquest dispositiu.",
  "chatBackup.deviceGone": "El dispositiu que feia les còpies de seguretat ha tancat la sessió. Faci una còpia ara per continuar des d’aquest dispositiu.",
  "chatBackup.olderOnServer": "El servidor de Parley mostra una còpia més antiga que l’última feta per aquest dispositiu, de manera que ara toca fer-ne una de nova.",
  "chatBackup.backUpNow": "Fes una còpia ara",
  "chatBackup.preparing": "Xifrant els seus missatges…",
  "chatBackup.backingUp": "Fent la còpia de seguretat… {percent}",
  "chatBackup.sent": "{size} enviats, xifrats d’extrem a extrem",
  "chatBackup.finishing": "Acabant…",
  "chatBackup.doneToast": "S’ha fet la còpia de seguretat dels seus xats.",
  "chatBackup.settings": "Còpia de seguretat",
  "chatBackup.frequency": "Fes còpies automàticament",
  "chatBackup.daily": "Cada dia",
  "chatBackup.dailySub": "Un cop al dia, mentre Parley és obert",
  "chatBackup.weekly": "Cada setmana",
  "chatBackup.weeklySub": "Un cop a la setmana, mentre Parley és obert",
  "chatBackup.monthly": "Cada mes",
  "chatBackup.monthlySub": "Un cop al mes, mentre Parley és obert",
  "chatBackup.off": "Desactivada",
  "chatBackup.offSub": "Només quan toca Fes una còpia ara",
  "chatBackup.videos": "Inclou els vídeos",
  "chatBackup.videosOn": "Els vídeos es reprodueixen en un telèfon nou",
  "chatBackup.videosOff": "Els vídeos queden bloquejats en un telèfon nou",
  "chatBackup.wifi": "Fes còpies només amb Wi-Fi",
  "chatBackup.wifiOn": "Les còpies automàtiques esperen una xarxa Wi-Fi",
  "chatBackup.wifiOff": "Les còpies automàtiques també fan servir dades mòbils",
  "chatBackup.settingsNote": "Una còpia de seguretat conté el text dels missatges i les claus de les fotos, els vídeos i els documents. Els fitxers en si es queden xifrats al servidor de Parley, de manera que la còpia es manté petita.",
  "chatBackup.protection": "Xifratge d’extrem a extrem",
  "chatBackup.byKey": "Protegida amb una clau de recuperació",
  "chatBackup.byKeySub": "S’obre amb la seva clau de 64 dígits",
  "chatBackup.byPasskey": "Protegida amb una clau d’accés",
  "chatBackup.byPasskeySub": "S’obre amb l’empremta, la cara o el bloqueig de pantalla",
  "chatBackup.protectionNote": "Parley no pot obrir la còpia de seguretat ni restablir-ne la clau. Sense la clau o la clau d’accés, la còpia no es pot restaurar.",
  "chatBackup.changeTitle": "Canvia la protecció",
  "chatBackup.changeKey": "Canvia la clau de recuperació",
  "chatBackup.changeKeySub": "Obtingui una clau nova. L’antiga deixa de funcionar.",
  "chatBackup.usePasskey": "Utilitza una clau d’accés",
  "chatBackup.usePasskeySub": "Desbloquegi-la amb l’empremta, la cara o el bloqueig de pantalla",
  "chatBackup.useKey": "Utilitza una clau de recuperació",
  "chatBackup.useKeySub": "Una clau de 64 dígits que funciona en qualsevol telèfon",
  "chatBackup.changeNote": "La còpia de seguretat es torna a xifrar de seguida. La protecció antiga deixa de funcionar quan s’ha acabat.",
  "chatBackup.restoreRow": "Restaura des d’una còpia de seguretat",
  "chatBackup.restoreRowSub": "Recuperi en aquest dispositiu els missatges de la còpia de seguretat",
  "chatBackup.fileGroup": "Fitxer de còpia de seguretat",
  "chatBackup.fileRow": "Fitxer de còpia de seguretat",
  "chatBackup.turnOff": "Desactiva la còpia de seguretat",
  "chatBackup.turnOffSub": "Elimina la còpia de seguretat del servidor de Parley",
  "chatBackup.turnOffTitle": "Vol desactivar la còpia de seguretat dels xats?",
  "chatBackup.turnOffBody": "La còpia de seguretat s’elimina ara del servidor de Parley. Els missatges dels seus dispositius es mantenen.",
  "chatBackup.turnOffAction": "Desactiva",
  "chatBackup.turnedOff": "La còpia de seguretat dels xats està desactivada. S’ha eliminat la còpia.",
  "chatBackup.protectTitle": "Protegeixi la còpia de seguretat",
  "chatBackup.protectBody": "Triï què obre la còpia de seguretat. Parley no pot obrir-la ni restablir-la per vostè.",
  "chatBackup.passkeyOption": "Clau d’accés",
  "chatBackup.passkeyOptionSub": "L’empremta, la cara o el bloqueig de pantalla. Ideal si les seves claus d’accés passen amb vostè a un telèfon nou.",
  "chatBackup.passkeyNo": "Aquest navegador no pot bloquejar una còpia de seguretat amb una clau d’accés.",
  "chatBackup.keyOption": "Clau de recuperació de 64 dígits",
  "chatBackup.keyOptionSub": "Anoti-la o desi-la en un gestor de contrasenyes. Funciona en qualsevol telèfon.",
  "chatBackup.recommended": "Recomanat",
  "chatBackup.continue": "Continua",
  "chatBackup.keyTitle": "La seva clau de recuperació",
  "chatBackup.keyBody": "Anoti-la o desi-la en un lloc segur, lluny d’aquest telèfon. La necessitarà per restaurar els xats, i Parley no pot tornar-la a mostrar.",
  "chatBackup.keyAria": "Clau de recuperació, 16 grups de 4 dígits",
  "chatBackup.copy": "Copia",
  "chatBackup.copied": "Clau copiada. Enganxi-la en un lloc segur.",
  "chatBackup.download": "Desa com a fitxer",
  "chatBackup.saved": "Ja l’he desada",
  "chatBackup.group": "Grup {n}",
  "chatBackup.groupDigits": "Grup {n}: {digits}",
  "chatBackup.confirmTitle": "Confirmi la clau",
  "chatBackup.confirmBody": "Escrigui els grups {a} i {b} de la clau de recuperació, per assegurar-se que la té.",
  "chatBackup.confirmWrong": "No coincideix amb la clau. Comprovi aquests dos grups i torni-ho a provar.",
  "chatBackup.showAgain": "Mostra la clau",
  "chatBackup.confirm": "Activa la còpia de seguretat",
  "chatBackup.confirmChange": "Utilitza la clau nova",
  "chatBackup.passkeyWaiting": "Utilitzi la clau d’accés per bloquejar la còpia de seguretat…",
  "chatBackup.passkeyName": "Còpia de seguretat dels xats",
  "chatBackup.keyFileTitle": "Còpia de seguretat dels xats de Parley: clau de recuperació de @{handle}",
  "chatBackup.keyFileNote": "Guardi-ho en un lloc segur, lluny del telèfon. Obre la còpia de seguretat dels xats, i Parley no la pot restablir.",
  "chatBackup.restoreTitle": "Restauri els seus xats",
  "chatBackup.restoreFrom": "Còpia de seguretat de {when}",
  "chatBackup.restoreSize": "{size}, feta a {device}",
  "chatBackup.restoreBody": "Introdueixi la clau de recuperació que va desar en activar la còpia de seguretat.",
  "chatBackup.restorePasskeyBody": "Aquesta còpia de seguretat està bloquejada amb una clau d’accés. Utilitzi-la per restaurar els xats.",
  "chatBackup.keyLabel": "Clau de recuperació",
  "chatBackup.keyPlaceholder": "64 dígits",
  "chatBackup.keyCount": "{count} de 64 dígits",
  "chatBackup.restore": "Restaura",
  "chatBackup.restorePasskey": "Restaura amb clau d’accés",
  "chatBackup.notNow": "Ara no",
  "chatBackup.checking": "Comprovant la clau…",
  "chatBackup.downloading": "{got} de {total}",
  "chatBackup.restoring": "Restaurant… {percent}",
  "chatBackup.restoredTitle": "Xats restaurats",
  "chatBackup.restored_one": "S’ha recuperat {count} missatge de la còpia de seguretat.",
  "chatBackup.restored_other": "S’han recuperat {count} missatges de la còpia de seguretat.",
  "chatBackup.restored_many": "S’han recuperat {count} de missatges de la còpia de seguretat.",
  "chatBackup.restoredNone": "Tot el que hi havia a la còpia de seguretat ja era en aquest dispositiu.",
  "chatBackup.restoredNote": "Un missatge que hagi arribat després de {when} mostra «S’espera aquest missatge» fins que toqui Torna a demanar, de manera que el telèfon del remitent el torni a enviar.",
  "chatBackup.close": "Fet",
  "chatBackup.unlockTitle": "Fes la còpia des d’aquest dispositiu",
  "chatBackup.unlockBody": "Introdueixi la clau de recuperació una vegada perquè aquest dispositiu pugui fer les còpies de seguretat.",
  "chatBackup.unlockPasskeyBody": "Utilitzi la clau d’accés una vegada perquè aquest dispositiu pugui fer les còpies de seguretat.",
  "chatBackup.unlock": "Continua",
  "chatBackup.unlockPasskey": "Utilitza la clau d’accés",
  "chatBackup.offerOther": "També pot aprovar aquest dispositiu des d’un telèfon o ordinador que tingui la sessió iniciada.",
  "back": "Torna a la configuració",
  "title": "Configuració",
  "section.account": "Compte",
  "section.privacy": "Privadesa",
  "section.devices": "Dispositius enllaçats",
  "section.chats": "Xats",
  "section.notifications": "Notificacions",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Accessibilitat",
  "section.storage": "Les seves dades",
  "section.help": "Ajuda i informació",
  "section.notFound": "No trobat",
  "section.missing": "Aquesta pàgina de configuració no existeix.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Clar",
  "appearance.themeDark": "Fosc",
  "appearance.languageHint": "Els menús i les etiquetes canvien a l’instant. Els missatges es mantenen en l’idioma en què es van escriure.",
  "home.aboutEmpty": "Afegeixi una línia sobre vostè",
  "home.accountSub": "Foto, nom, nom d’usuari, telèfon, contrasenya, les seves dades",
  "home.privacySub": "Última connexió, foto, informació, grups, estat, confirmacions de lectura, persones bloquejades",
  "home.devicesSub": "On té la sessió iniciada, enllaça un dispositiu nou",
  "home.chatsSub": "Xats nous, arxiu, fitxers multimèdia, xats bloquejats",
  "home.notificationsSub": "Missatges, grups, trucades, to de missatge",
  "home.accessibilitySub": "Moviment, mida del text, contrast",
  "home.helpSub": "Preguntes, dreceres de teclat, què encara no fa Parley",
  "home.signOut": "Tanca la sessió",
  "home.signingOut": "Tancant la sessió…",
  "home.signOutTitle": "Vol tancar la sessió de Parley?",
  "home.signOutBody": "Aquest navegador oblidarà els seus xats i les seves claus. Pot tornar a iniciar sessió quan vulgui.",
  "home.signOutAction": "Tanca la sessió",
  "home.signedInAs": "Sessió iniciada com a {handle}",
  "account.photoUpdated": "Foto de perfil actualitzada",
  "account.photoRemoved": "Foto de perfil eliminada",
  "account.name": "Nom",
  "account.about": "Informació",
  "account.saveProfile": "Desa el perfil",
  "account.profileSaved": "Perfil desat",
  "account.saving": "Desant…",
  "profile.editName": "Edita el nom",
  "profile.editAbout": "Edita la informació",
  "profile.addAbout": "Afegeixi una línia sobre vostè",
  "profile.hint": "Toqui el seu nom, la seva línia o la seva imatge de capçalera per canviar-los.",
  "profile.bannerUpdated": "Imatge de capçalera actualitzada",
  "profile.bannerRemoved": "Imatge de capçalera eliminada",
  "qr.open": "Codi QR",
  "qr.title": "Codi QR",
  "qr.mine": "El meu codi",
  "qr.scan": "Escaneja un codi",
  "qr.contact": "Contacte de Parley",
  "qr.codeLabel": "Codi QR per enviar un missatge a {name} a Parley",
  "qr.private": "El seu codi QR és privat. Qualsevol persona amb qui el comparteixi el pot escanejar per enviar-li missatges, encara que només els seus contactes li’n puguin enviar.",
  "qr.copyLink": "Copia l’enllaç",
  "qr.copied": "Enllaç copiat",
  "qr.shareText": "Envia un missatge a {name} a Parley",
  "qr.reset": "Restableix el codi QR",
  "qr.resetTitle": "Vol restablir el codi QR?",
  "qr.resetBody": "El seu codi QR i el seu enllaç actuals deixaran de funcionar. Qui els tingui necessitarà el seu codi nou.",
  "qr.resetAction": "Restableix",
  "qr.resetDone": "Codi QR restablert",
  "qr.pointCamera": "Apunti la càmera a un codi QR de Parley",
  "qr.scanHint": "Escanegi el codi QR de Parley d’algú per veure qui és i enviar-li un missatge.",
  "qr.fromPhoto": "Escaneja des d’una foto",
  "qr.scanAgain": "Torna a escanejar",
  "qr.reading": "Llegint la foto…",
  "bump.open": "Toca per compartir",
  "bump.title": "Toca per compartir",
  "bump.listenTitle": "Toqui els telèfons junts",
  "bump.timeout": "Cap telèfon no ha estat prou a prop",
  "bump.again": "Torna-ho a provar",
  "bump.noSound": "Aquest navegador no pot compartir pel so",
  "bump.micOff": "Permeti el micròfon perquè Parley pugui fer el toc",
  "bump.save": "Desa el contacte",
  "bump.notNow": "Ara no",
  "bump.saved": "Desat als seus contactes",
  "username.title": "Nom d’usuari",
  "username.changed": "El seu nom d’usuari ara és {handle}",
  "username.wait": "Ha canviat el nom d’usuari fa poc. Podrà tornar a canviar-lo el {date}.",
  "username.invalid": "Utilitzi de 3 a 24 lletres minúscules, números, punts o guions baixos.",
  "username.rules": "De 3 a 24 lletres minúscules, números, punts o guions baixos. Pot canviar-lo una vegada cada 14 dies.",
  "username.change": "Canvia el nom d’usuari",
  "phone.title": "Número de telèfon",
  "phone.placeholder": "Opcional, p. ex. +61 400 000 000",
  "phone.hint": "Les persones el poden trobar pel número quan cerquen a Parley. El seu número mai es mostra a ningú als resultats de cerca.",
  "phone.save": "Desa el número",
  "phone.saved": "Número de telèfon desat",
  "phone.removed": "Número de telèfon eliminat",
  "password.title": "Contrasenya",
  "password.mismatch": "Les noves contrasenyes no coincideixen.",
  "password.changed": "Contrasenya canviada. Els altres dispositius han tancat la sessió.",
  "password.current": "Contrasenya actual",
  "password.newPlaceholder": "Nova contrasenya (de {min} caràcters o més)",
  "password.new": "Nova contrasenya",
  "password.againPlaceholder": "Torni a escriure la nova contrasenya",
  "password.confirm": "Confirma la nova contrasenya",
  "password.changing": "Canviant…",
  "password.change": "Canvia la contrasenya",
  "twoStep.title": "Verificació en dos passos",
  "passkeys.title": "Claus d’accés",
  "passkeys.intro": "Inicii sessió amb la seva empremta, la cara o el bloqueig de pantalla en lloc de la contrasenya.",
  "passkeys.none": "Encara no hi ha claus d’accés.",
  "passkeys.addedOn": "Afegida el {date}",
  "passkeys.lastUsed": "Última utilització el {date}",
  "passkeys.neverUsed": "Encara no s’ha utilitzat",
  "passkeys.namePlaceholder": "Doni un nom a aquesta clau d’accés",
  "passkeys.add": "Afegeix una clau d’accés",
  "passkeys.remove": "Elimina",
  "passkeys.removeTitle": "Vol eliminar aquesta clau d’accés?",
  "passkeys.removeText": "Ja no podrà iniciar sessió amb ella.",
  "passkeys.removed": "Clau d’accés eliminada",
  "passkeys.added": "Clau d’accés afegida",
  "passkeys.unsupported": "Aquest navegador no pot utilitzar claus d’accés.",
  "passkeys.defaultName": "Clau d’accés",
  "twoStep.turnedOn": "La verificació en dos passos està activada",
  "twoStep.turnedOff": "La verificació en dos passos està desactivada",
  "twoStep.checking": "Comprovant…",
  "twoStep.onText": "Activada. Per iniciar sessió cal un codi de l’aplicació d’autenticació.",
  "twoStep.yourPassword": "La seva contrasenya",
  "twoStep.passwordLabel": "Contrasenya per desactivar la verificació en dos passos",
  "twoStep.turnOff": "Desactiva",
  "twoStep.turnOffButton": "Desactiva la verificació en dos passos",
  "twoStep.setupText": "Afegeixi aquesta clau a una aplicació d’autenticació i introdueixi el codi de sis dígits que mostra.",
  "twoStep.copyKey": "Copia la clau de configuració",
  "twoStep.keyCopied": "Clau de configuració copiada",
  "twoStep.codePlaceholder": "Codi de 6 dígits",
  "twoStep.codeLabel": "Codi de la seva aplicació",
  "twoStep.turnOn": "Activa",
  "twoStep.offText": "Desactivada. Afegeixi un segon pas per iniciar sessió des d’un dispositiu nou.",
  "twoStep.setUp": "Configura",
  "recovery.title": "Codi de recuperació",
  "recovery.created": "S’ha creat un codi de recuperació nou. L’antic ja no funciona.",
  "recovery.text": "Utilitzi aquest codi amb el seu nom d’usuari per restablir una contrasenya oblidada. Si crea un codi nou, l’antic deixarà de funcionar.",
  "recovery.passwordLabel": "Contrasenya per crear un codi de recuperació nou",
  "recovery.createCode": "Crea un codi nou",
  "recovery.createNew": "Crea un codi de recuperació nou",
  "recovery.sheetTitle": "El seu nou codi de recuperació",
  "recovery.sheetText": "Apunti’l i guardi’l en un lloc segur. No es tornarà a mostrar.",
  "recovery.saved": "Ja l’he desat",
  "data.download": "Descarrega les meves dades",
  "data.downloadSub": "Un ZIP amb els seus xats, trucades, estats, configuració i fitxers multimèdia",
  "deleteAccount.row": "Elimina el compte",
  "deleteAccount.rowSub": "Elimina el seu perfil, els xats que ha començat i les seves dades",
  "deleteAccount.title": "Vol eliminar el seu compte?",
  "deleteAccount.body": "Això no es pot desfer. Sortirà de tots els grups, els seus missatges se n’eliminaran dels xats i els seus contactes veuran «Compte eliminat» en el seu lloc.",
  "deleteAccount.name": "Compte eliminat",
  "deleteAccount.passwordLabel": "Contrasenya per eliminar el compte",
  "deleteAccount.keep": "Conserva el compte",
  "deleteAccount.deleting": "Eliminant…",
  "visibility.everyone": "Tothom",
  "visibility.contacts": "Els meus contactes",
  "visibility.nobody": "Ningú",
  "privacy.lastSeen": "Última connexió",
  "privacy.lastSeenQuestion": "Qui pot veure quan va estar en línia per última vegada",
  "privacy.lastSeenNote": "Si tria Ningú, tampoc podrà veure l’última connexió dels altres.",
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Qui pot veure la seva foto de perfil",
  "privacy.about": "Informació",
  "privacy.aboutQuestion": "Qui pot veure la seva línia d’informació",
  "privacy.groups": "Grups",
  "privacy.groupsQuestion": "Qui pot afegir-lo a grups",
  "privacy.groupsNote": "Qui no pugui afegir-lo li pot enviar un enllaç per unir-se al grup.",
  "privacy.calls": "Trucades",
  "privacy.callFiltering": "Trucades de persones desconegudes",
  "privacy.callFilteringNote": "Les trucades dels seus contactes sempre sonen.",
  "privacy.filterNever": "Sona com sempre",
  "privacy.filterNeverSub": "Les trucades de qualsevol persona que pugui trucar-lo sonen normalment.",
  "privacy.filterAsk": "Pregunta per què truquen",
  "privacy.filterAskSub": "Diuen qui són i per què truquen abans que soni.",
  "privacy.silenceCalls": "Silencia les trucades de desconeguts",
  "privacy.silenceCallsSub": "No sonen i apareixen com a trucades perdudes.",
  "privacy.protectIp": "Protegeix l’adreça IP a les trucades",
  "privacy.protectIpSub": "Les trucades passen pel relé de Parley, de manera que la seva adreça IP queda amagada.",
  "privacy.cameraEffects": "Permet els efectes de càmera",
  "privacy.cameraEffectsSub": "Filtres i fons a les videotrucades.",
  "privacy.messages": "Missatges",
  "privacy.readReceipts": "Confirmacions de lectura",
  "privacy.readReceiptsSub": "Marques blaves quan ha llegit un missatge",
  "privacy.typing": "Indicador d’escriptura",
  "privacy.typingSub": "Permet que la gent vegi quan està escrivint",
  "privacy.blocked": "Bloquejats ({count})",
  "privacy.noneBlocked": "Ningú no està bloquejat",
  "privacy.unknownPerson": "Persona desconeguda",
  "privacy.unblocked": "Desbloquejat",
  "devices.title": "Utilitzi Parley en un altre navegador",
  "devices.text": "Mostri aquí un codi, escanegi’l o escrigui’l allà, i després permeti-ho. No cal contrasenya al navegador nou.",
  "devices.signedIn": "Sessió iniciada",
  "devices.thisDevice": "{device} · aquest dispositiu",
  "devices.activeNow": "Activa ara · des del {since}",
  "devices.lastActive": "Última activitat el {when} · des del {since}",
  "devices.signOut": "Tanca la sessió de {device}",
  "devices.signedOut": "S’ha tancat la sessió d’aquest dispositiu",
  "devices.othersTitle": "Vol tancar la sessió dels altres dispositius?",
  "devices.othersBody": "A tot arreu excepte en aquest dispositiu, haurà de tornar a iniciar sessió.",
  "devices.othersAction": "Tanca la sessió dels altres",
  "devices.othersDone": "S’ha tancat la sessió dels altres dispositius",
  "devices.signOutAll": "Tanca la sessió de tots els altres dispositius",
  "devices.label": "{browser} a {os}",
  "devices.browser": "Navegador",
  "devices.unknownOs": "Dispositiu desconegut",
  "timer.off": "Desactivat",
  "timer.offSub": "Els missatges es queden fins que algú els elimini",
  "timer.24h": "24 hores",
  "timer.24hSub": "Els missatges desapareixen després d’un dia",
  "timer.7d": "7 dies",
  "timer.7dSub": "Els missatges desapareixen després d’una setmana",
  "timer.90d": "90 dies",
  "timer.90dSub": "Els missatges desapareixen després de tres mesos",
  "chats.display": "Visualització",
  "chats.enterSends": "Intro envia",
  "chats.enterSendsSub": "A l’ordinador: Intro envia, Maj+Intro afegeix una línia",
  "chats.listOpensOn": "La llista de xats s’obre a",
  "chats.newChats": "Xats nous",
  "chats.timer": "Missatges que desapareixen per defecte",
  "chats.timerOffSub": "Desactivat. Els xats nous conserven els seus missatges",
  "chats.timerOn": "Els xats nous comencen amb {length}",
  "chats.timerOff": "Els xats nous conserven els seus missatges",
  "chats.timerNote": "Cada xat pot tenir el seu propi temporitzador a la pantalla d’informació.",
  "chats.archive": "Arxiu",
  "chats.keepArchived": "Mantén els xats arxivats",
  "chats.keepArchivedOn": "Els missatges nous no els desarxiven",
  "chats.keepArchivedOff": "Els missatges nous els tornen a la llista",
  "chats.showUpdates": "Mostra les actualitzacions",
  "chats.showUpdatesOn": "Les actualitzacions apareixen a la llista de xats",
  "chats.showUpdatesOff": "Les actualitzacions estan amagades de la llista de xats",
  "chats.links": "Enllaços",
  "chats.linkPreviews": "Vistes prèvies d’enllaços",
  "chats.linkPreviewsOn": "Targetes per als enllaços web dels xats",
  "chats.linkPreviewsOff": "Sense targetes, i no es recupera res dels enllaços que envia",
  "chats.voiceTranscripts": "Transcripcions de missatges de veu",
  "chats.voiceTranscriptsOn": "Els missatges de veu tenen una versió escrita, que s’envia amb ells.",
  "chats.voiceTranscriptsOff": "Els missatges de veu s’envien sense versió escrita.",
  "chats.voiceTranscriptsNote": "Chrome i Edge envien l’àudio al seu servei de veu. Els altres navegadors no envien cap text.",
  "chats.linkPreviewsNote": "El servidor de Parley recupera cada enllaç una vegada per crear-ne la targeta.",
  "chats.history": "Historial",
  "chats.clearAll": "Buida tots els xats",
  "chats.clearAllSub": "Buida tots els xats. Els xats es queden a la seva llista.",
  "chats.clearAllTitle": "Vol buidar tots els xats?",
  "chats.clearAllBody": "Tots els missatges se n’eliminen dels seus xats. Els grups i els contactes es mantenen.",
  "chats.clearAllAction": "Buida-ho tot",
  "chats.cleared": "Tots els xats s’han buidat",
  "locked.count_one": "{count} xat, obert amb el seu PIN",
  "locked.count_other": "{count} xats, oberts amb el seu PIN",
  "locked.none": "Cap xat bloquejat ara mateix",
  "locked.start": "Bloqueji un xat des de la seva pantalla d’informació per començar",
  "locked.show": "Mostra a la llista de xats",
  "locked.showOn": "Una fila a la part superior de Xats",
  "locked.showOff": "Obri’ls només des d’aquí",
  "locked.showLabel": "Mostra els xats bloquejats a la llista de xats",
  "locked.changePin": "Canvia el PIN",
  "locked.changePinSub": "El PIN que obre tots els xats bloquejats",
  "locked.turnOff": "Desactiva el bloqueig de xats",
  "locked.turnOffSub": "Desbloqueja tots els xats i oblida el PIN",
  "locked.note": "El bloqueig de xat manté els xats fora de la vista a les seves pantalles, i els seus avisos no mostren noms ni text. Els xats bloquejats estan xifrats d’extrem a extrem com qualsevol altre xat; el PIN només els amaga en aquest dispositiu.",
  "locked.currentPin": "Introdueixi el seu PIN actual",
  "locked.currentPinHint": "El que utilitza per obrir els xats bloquejats.",
  "locked.newPin": "Triï un PIN nou",
  "locked.newPinHint": "De 4 a 6 dígits.",
  "locked.newPinAgain": "Torni a escriure el PIN nou",
  "locked.pinChanged": "PIN canviat",
  "locked.turnOffHint": "Cada xat bloquejat torna a Xats, i el PIN s’oblida.",
  "locked.turnedOff": "El bloqueig de xats està desactivat. Els xats bloquejats tornen a Xats.",
  "notify.desktopOn": "Les alertes d’escriptori estan activades",
  "notify.stayOff": "Les alertes continuen desactivades",
  "notify.pushOn": "Les alertes estan activades en aquest navegador",
  "notify.pushOff": "Les alertes estan desactivades en aquest navegador",
  "notify.closedOn": "Activat en aquest navegador, fins i tot quan Parley està tancat",
  "notify.closedOff": "Rep missatges i trucades en aquest navegador quan Parley està tancat",
  "notify.testAlert": "Envia una alerta de prova",
  "notify.testAlertSub": "Envia una a cadascun dels teus dispositius",
  "notify.testAlertOff": "Activa abans les alertes de dalt",
  "notify.testAlertSend": "Envia",
  "notify.testSent": "Alerta de prova enviada. Hauria d'arribar en pocs segons.",
  "notify.testNone": "Encara no hi ha cap dispositiu configurat per a les alertes.",
  "notify.testBody": "Les alertes funcionen en aquest dispositiu.",
  "notify.blocked": "Bloquejat a la configuració del lloc del navegador",
  "notify.closedUnsupported": "Aquest navegador no pot mostrar alertes quan Parley està tancat",
  "notify.messages": "Missatges",
  "notify.messagesSub": "Missatges nous en xats d’una a una persona",
  "notify.groups": "Grups",
  "notify.groupsSub": "Missatges nous en grups i anuncis",
  "notify.calls": "Trucades",
  "notify.callsSub": "Trucades de veu i vídeo entrants",
  "clockOff": "El rellotge del dispositiu està desfasat {minutes} minuts, per la qual cosa les hores dels missatges que envieu poden ser incorrectes. Activi la data i l’hora automàtiques a la configuració del dispositiu.",
  "appLock.title": "Bloqueig de l’aplicació",
  "appLock.note": "Demana un PIN per obrir Parley en aquest dispositiu. No és el bloqueig del telèfon. Es guarda només en aquest dispositiu i bloqueja la pantalla; els xats es queden igual.",
  "appLock.onSub": "Activat. Parley demana el seu PIN després d’haver estat fora",
  "appLock.offSub": "Desactivat. Parley s’obre sense PIN",
  "appLock.setTitle": "Activa el bloqueig de l’aplicació",
  "appLock.turnOn": "Activa",
  "appLock.on": "El bloqueig de l’aplicació està activat",
  "appLock.off": "El bloqueig de l’aplicació està desactivat",
  "appLock.change": "Canvia el PIN",
  "appLock.changeSub": "Triï un PIN nou per al bloqueig de l’aplicació",
  "appLock.changed": "PIN del bloqueig de l’aplicació canviat",
  "appLock.turnOff": "Desactiva el bloqueig de l’aplicació",
  "appLock.offHint": "Introdueixi el PIN del bloqueig de l’aplicació per desactivar-lo",
  "appLock.after": "Bloqueja després de",
  "appLock.now": "De seguida",
  "appLock.oneMinute": "1 minut fora",
  "appLock.fiveMinutes": "5 minuts fora",
  "appLock.newPin": "PIN nou",
  "appLock.newPinHint": "De 4 a 6 xifres",
  "appLock.again": "Torni’l a introduir",
  "appLock.currentPin": "PIN actual",
  "appLock.currentPinHint": "El PIN que fa servir ara",
  "appLock.enter": "Introdueixi el seu PIN",
  "appLock.lockedHint": "De 4 a 6 xifres",
  "appLock.lockedTitle": "Parley està bloquejat",
  "appLock.lockedSub": "Introdueixi el PIN del bloqueig de l’aplicació per obrir-lo",
  "appLock.unlock": "Desbloqueja",
  "appLock.biometric": "Desbloqueja amb l’empremta digital o la cara",
  "appLock.useBiometric": "Fes servir l’empremta digital o la cara",
  "appLock.biometricReason": "Desbloqueja Parley",
  "import.media.clear": "Esborra el contingut multimèdia",
  "import.media.clearTitle": "Vols esborrar el contingut multimèdia de tots els teus dispositius?",
  "import.media.clearText": "Les imatges, els vídeos i els fitxers d'aquest xat se suprimiran de tots els teus dispositius. Els missatges es mantindran.",
  "import.media.clearConfirm": "Esborra el contingut multimèdia",
  "import.media.cleared": "Contingut multimèdia esborrat",
  "chats.callLog": "Historial de trucades",
  "chats.fullQuality": "Envia les fotos en qualitat completa",
  "chats.fullQualitySub": "Les fotos mantenen la mida i el detall",
  "chats.callLogOff": "L’historial de trucades es conserva fins que se suprimeixi",
  "chats.callLogOn": "Els registres de trucades se suprimeixen després de {length}",
  "chats.callLogNote": "Les trucades més antigues se suprimeixen automàticament.",
  "notify.reactions": "Reaccions",
  "notify.reactionsSub": "Quan algú reacciona al vostre missatge",
  "notify.previews": "Mostra les vistes prèvies",
  "notify.previewsSub": "Mostra el text dels missatges nous a l’alerta",
  "notify.sounds": "Sons",
  "notify.soundsSub": "Un so amb cada alerta",
  "notify.permGranted": "Activat mentre Parley està obert en una altra pestanya",
  "notify.permUnsupported": "No és compatible amb aquest navegador",
  "notify.permDefault": "Permeti que les alertes es mostrin quan és en un altre lloc",
  "notify.desktop": "Alertes d’escriptori",
  "notify.allow": "Permet",
  "notify.on": "Activat",
  "notify.off": "Desactivat",
  "notify.closed": "Alertes quan Parley està tancat",
  "notify.sendFor": "Envia’m alertes per a",
  "notify.tone": "To de missatge",
  "notify.play": "Reprodueix {tone}",
  "notify.toneOn": "Sona quan arriba un missatge mentre Parley és obert, tret que aquell xat sigui a la pantalla o silenciat.",
  "notify.toneOff": "Els sons estan desactivats, així que els missatges arriben en silenci. Activi Sons més amunt per sentir aquest to.",
  "notify.footer": "Les alertes d’escriptori es mostren mentre Parley és obert en una pestanya en segon pla. Les alertes quan Parley està tancat es configuren per navegador. Al iPhone i a l’iPad, primer afegeixi Parley a la pantalla d’inici i després activi-les allà.",
  "tone.glass": "Vidre",
  "tone.glassHint": "Dos tocs brillants",
  "tone.pop": "Pop", // en
  "tone.popHint": "Un petit so ascendent",
  "tone.chime": "Campana",
  "tone.chimeHint": "Tres notes ascendents",
  "tone.drop": "Gota",
  "tone.dropHint": "Una gota d’aigua que cau",
  "tone.silent": "Silenci",
  "tone.silentHint": "Sense so",
  "storage.saved": "Desat al seu compte",
  "storage.chats": "Xats",
  "storage.texts": "Missatges de text",
  "storage.media": "Fotos, notes de veu i adhesius",
  "storage.documents": "Documents", // en
  "storage.none": "Cap",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Estats",
  "storage.statusesValue": "{mine} seus · {others} d’altres",
  "storage.calls": "Entrades del registre de trucades",
  "storage.note": "Els xats viuen al servidor de Parley, de manera que tots els dispositius on inicia la sessió els mostren.",
  "storage.sent": "Enviat",
  "storage.received": "Rebut",
  "storage.mediaSent": "Fotos, vídeos, notes de veu i fitxers enviats",
  "storage.mediaReceived": "Fotos, vídeos, notes de veu i fitxers rebuts",
  "storage.lessData": "Usa menys dades per a les trucades",
  "storage.lessDataOn": "Qualitat més baixa, menys dades",
  "storage.lessDataOff": "Qualitat completa",
  "storage.lessDataNote": "Baixa la qualitat de les trucades perquè gastin menys dades mòbils.",
  "storage.usage": "Ús de la xarxa",
  "storage.usageNote": "Comptat des del {date}. No s’hi inclouen les trucades.",
  "storage.resetUsage": "Restableix les estadístiques",
  "storage.power": "Estalvi d’energia",
  "storage.powerOff": "Desactivat",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automàtic",
  "storage.powerNote": "Atura la major part del moviment i de les imatges perquè Parley gasti menys bateria.",
  "storage.powerAutoNote": "S’activa sol mentre la bateria està per sota del {percent} i no es carrega.",
  "storage.powerAutoNow": "Activat ara: la bateria és al {percent}.",
  "storage.powerAutoUnknown": "Aquest navegador no indica el nivell de bateria, així que el mode Automàtic queda desactivat aquí.",
  "a11y.motion": "Moviment i contrast",
  "a11y.reduceMotion": "Redueix el moviment",
  "a11y.reduceMotionSub": "Desactiva la majoria d’animacions",
  "a11y.highContrast": "Contrast alt",
  "a11y.highContrastSub": "Vores i text més marcats",
  "a11y.textSize": "Mida del text",
  "a11y.sizeDefault": "Per defecte",
  "a11y.sizeLarger": "Més gran",
  "a11y.sizeLargest": "La més gran",
  "a11y.textNote": "El text creix a tota l’aplicació.",
  "help.setupSub": "El seu nom i foto, els xats per importar i els avisos",
  "help.shortcutsSub": "Cerca, xat nou, arxivats, enviament",
  "help.questions": "Preguntes freqüents",
  "help.q1": "Com trobo algú?",
  "help.a1": "Toqui el botó de redacció a Xats i cerqui pel nom, el nom d’usuari o el número de telèfon. Algú només apareix si té un compte de Parley.",
  "help.q2": "Com començo un grup?",
  "help.a2": "Toqui el botó de redacció, triï Grup nou, triï les persones i després posi-li un nom.",
  "help.q3": "Què són les comunitats?",
  "help.a3": "Una comunitat té un canal d’anuncis en què només publiquen els seus administradors, i també els grups que començen els seus membres. Uneixi’s a una des de Comunitats.",
  "help.q4": "Com funcionen les trucades programades?",
  "help.a4": "Obri Trucades i toqui Programa, o toqui Programa a la informació d’algú. Triï qui, un dia i una hora. Parley l’avisa cinc minuts abans, i la trucada comença des de la seva targeta a Pròximes.",
  "help.q5": "Com funcionen les trucades de grup?",
  "help.a5": "Toqui el botó de trucada en un grup. Una trucada de veu o una videotrucada fa sonar tothom del grup que estigui disponible; un xat de veu no fa sonar ningú i els altres s’hi uneixen quan volen. Qualsevol persona del grup es pot unir a una trucada en curs des del bàner de la part superior del xat. Fins a 64 persones.",
  "help.q6": "Com amago un xat?",
  "help.a6": "Obri la seva pantalla d’informació i activi Bloqueig de xat. Es mou a Xats bloquejats, a la part superior de Xats, que s’obre amb el seu PIN.",
  "help.version": "Parley {version}", // en
  "home.pick": "Triï una secció per veure i canviar-ne la configuració.",
  "chats.theme": "Tema del xat",
  "wallpaper.plain": "Llis",
  "wallpaper.photo": "La seva foto",
  "wallpaper.upload": "Puja una foto",
  "wallpaper.change": "Canvia la foto",
  "wallpaper.uploading": "Pujant la foto…",
  "wallpaper.photoSet": "Foto establerta com a tema del xat",
  "wallpaper.photoRemoved": "Foto eliminada",
  "wallpaper.remove": "Elimina la foto",
  "privacy.seen": "Què veuen els altres",
  "privacy.seenNote": "Els meus contactes són les persones amb qui ha xatejat o ha parlat per telèfon.",
  "privacy.everyoneSub": "Qualsevol persona de Parley",
  "privacy.contactsSub": "Persones amb qui ha xatejat o trucat",
  "privacy.hiddenSub": "Amagat de tothom",
  "privacy.noAddSub": "Ningú no pot afegir-lo",
  "privacy.photoNote": "Les persones que no poden veure la seva foto veuen les seves inicials.",
  "privacy.blockedTitle": "Bloquejats",
  "privacy.blockedNote": "Les persones bloquejades no poden enviar-li missatges, trucar-li ni veure el seu perfil.",
  "privacy.howToBlock": "Per bloquejar algú, obri la informació del seu xat.",
  "privacy.unblock": "Desbloqueja",
  "privacy.unblockName": "Desbloqueja {name}",
  "notify.style": "Estil de l’alerta",
  "home.invite": "Convida un amic",
  "home.inviteSub": "Envia a algú l’enllaç de Parley",
  "home.inviteText": "Uneix-te a mi a Parley",
  "help.feedbackSub": "Explica a l’equip què funciona i què no",
  "help.privacy": "Política de privadesa",
  "help.privacySub": "Com tracta Parley les teves dades",
  "section.manageStorage": "Gestiona l’emmagatzematge",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Si està desactivat, les fotos es redueixen abans d’enviar-les.",
  "storage.device": "En aquest dispositiu",
  "storage.manage": "Gestiona l’emmagatzematge",
  "storage.manageSub": "{size} de contingut multimèdia en aquest dispositiu",
  "storage.manageSubNone": "Encara no hi ha contingut multimèdia desat en aquest dispositiu",
  "storage.network": "Xarxa",
  "autoDownload.title": "Descàrrega automàtica de contingut multimèdia",
  "autoDownload.mobile": "Amb dades mòbils",
  "autoDownload.wifi": "Quan hi ha connexió Wi-Fi",
  "autoDownload.none": "Cap contingut multimèdia",
  "autoDownload.all": "Tot el contingut multimèdia",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Àudio",
  "autoDownload.videos": "Vídeos",
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Missatges de veu i fitxers d’àudio",
  "autoDownload.documentsSub": "Es desen en aquest dispositiu, de manera que s’obren a l’instant",
  "autoDownload.note": "El seu propi contingut multimèdia sempre es mostra. Els ordinadors sempre compten com a Wi-Fi.",
  "autoDownload.sheetNote": "El que està marcat es descarrega automàticament en aquesta xarxa. La resta espera que el toqui.",
  "quality.title": "Qualitat de pujada del contingut multimèdia",
  "quality.row": "Fotos i vídeos",
  "quality.standard": "Qualitat estàndard",
  "quality.standardSub": "Més petit i més ràpid d’enviar; ideal amb dades mòbils",
  "quality.hd": "Qualitat HD",
  "quality.hdSub": "Més nítid i unes quatre vegades més gran",
  "quality.note": "Cada foto i vídeo encara es pot enviar de l’altra manera: toqui HD abans d’enviar-lo.",
  "manage.onDevice": "Contingut multimèdia en aquest dispositiu",
  "manage.legendMedia": "Multimèdia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Emmagatzematge que aquest navegador dona a Parley: {media} de contingut multimèdia, {other} d’altres dades, {free} d’espai lliure",
  "manage.honest": "Si els suprimeix aquí, només s’allibera espai en aquest dispositiu. Els fitxers es tornen a descarregar quan els obre.",
  "manage.review": "Revisa i suprimeix elements",
  "manage.large": "Més grans de 5 MB",
  "manage.chats": "Xats",
  "manage.statuses": "Actualitzacions d’estat",
  "manage.other": "Other media",
  "manage.otherSub": "De xats que aquest navegador no ha obert últimament",
  "manage.count_one": "{count} fitxer · {size}",
  "manage.count_other": "{count} fitxers · {size}",
  "manage.count_many": "{count} de fitxers · {size}",
  "manage.files_one": "{count} fitxer",
  "manage.files_other": "{count} fitxers",
  "manage.files_many": "{count} de fitxers",
  "manage.emptyTitle": "Encara no s’ha desat res aquí",
  "manage.emptyText": "El contingut multimèdia que obre es desa en aquest dispositiu, de manera que mai es descarrega dues vegades.",
  "manage.sort": "Ordena",
  "manage.largest": "Més grans",
  "manage.newest": "Més recents",
  "manage.selectAll": "Selecciona-ho tot",
  "manage.selectNone": "No en seleccionis cap",
  "manage.selected_one": "{count} seleccionat · {size}",
  "manage.selected_other": "{count} seleccionats · {size}",
  "manage.selected_many": "{count} seleccionats · {size}",
  "manage.delete": "Suprimeix d’aquest dispositiu",
  "manage.deleteTitle_one": "Vol suprimir {count} fitxer d’aquest dispositiu?",
  "manage.deleteTitle_other": "Vol suprimir {count} fitxers d’aquest dispositiu?",
  "manage.deleteTitle_many": "Vol suprimir {count} de fitxers d’aquest dispositiu?",
  "manage.deleteBody": "Es queden al xat. Es tornen a descarregar del servidor de Parley quan els obre.",
  "manage.freeUp": "Allibera espai",
  "manage.freeUpTitle": "Vol alliberar {size}?",
  "manage.freeUpBody": "Els missatges es queden. Les fotos, els vídeos, els missatges de veu i els documents d’aquest xat surten d’aquest dispositiu i es tornen a descarregar quan els obre.",
  "manage.freed": "S’han alliberat {size}",
  "manage.pick": "Selecciona {name}",
  "manage.chatEmpty": "No hi ha res d’aquest xat en aquest dispositiu",
  "manage.back": "Torna a Gestiona l’emmagatzematge",
  "manage.file": "Fitxer",
  "section.payments": "Pagaments",
  "home.paymentsSub": "El seu ID d’UPI per a les sol·licituds de pagament",
  "payments.yourId": "El seu ID d’UPI",
  "payments.idLabel": "ID d’UPI",
  "payments.idPlaceholder": "elseunom@banc",
  "payments.idInvalid": "Introdueixi un ID d’UPI com nom@banc.",
  "payments.nameLabel": "Nom que veuen els qui paguen",
  "payments.sealedNote": "Xifrat per als seus propis dispositius. Els altres el veuen només a les targetes de pagament que els envia.",
  "payments.saved": "ID d’UPI desat",
  "payments.cantSave": "Aquest dispositiu encara no el pot desar. Obri Parley en un dels seus altres dispositius i torni-ho a provar.",
  "payments.emptyTitle": "Afegeixi el seu ID d’UPI",
  "payments.emptyBody": "Perquè la gent pugui pagar-li des d’una sol·licitud de pagament, a la seva pròpia aplicació d’UPI. Està xifrat per als seus dispositius; els altres el veuen només a les targetes que els envia.",
  "payments.add": "Afegeix l’ID d’UPI",
  "payments.change": "Canvia l’ID d’UPI",
  "payments.shownAs": "Es mostra com a {name}",
  "payments.idNote": "Les sol·licituds de pagament que envia porten aquest ID d’UPI, xifrat dins de la targeta.",
  "payments.showQr": "Mostra el meu QR d’UPI",
  "payments.showQrSub": "Un codi que qualsevol pot escanejar per pagar-li",
  "payments.qrLabel": "Codi QR d’UPI per pagar {name}",
  "payments.qrScan": "Escanegi’l amb qualsevol aplicació d’UPI per pagar",
  "payments.remove": "Elimina l’ID d’UPI",
  "payments.removeTitle": "Vol eliminar el seu ID d’UPI?",
  "payments.removeBody": "S’elimina de tots els seus dispositius. Les targetes que ja ha enviat conserven l’ID d’UPI que porten.",
  "payments.lockedTitle": "Desat als seus altres dispositius",
  "payments.lockedSub": "Xifrat perquè només els seus dispositius el puguin llegir",
  "payments.lockedNote": "Apareixerà aquí quan un dels seus altres dispositius amb Parley obert hagi enviat la clau a aquest.",
  "payments.lockedForm": "El seu ID d’UPI desat està xifrat per als seus altres dispositius i encara no es pot llegir aquí. Obri Parley en un d’ells o escrigui’l aquí.",
  "payments.howTitle": "Com funcionen els pagaments",
  "payments.how1": "Adjunta → Pagament en un xat demana a algú que li pagui, reparteix una factura en un grup o paga algú. Paga amb UPI obre l’aplicació d’UPI de qui paga amb l’import ja escrit; en un ordinador mostra un codi QR d’UPI per escanejar.",
  "payments.how2": "Parley no mou diners i no pot veure els pagaments. «Ja he pagat» i «Rebut» són el que la gent toca a la targeta, així que comprovi l’aplicació d’UPI o el banc per assegurar-se’n.",
  "payments.how3": "Les targetes estan xifrades d’extrem a extrem: el servidor no veu mai l’import, la nota ni l’ID d’UPI de ningú.",
  "import.auto": "Tots els xats del fitxer s’importen alhora. Parley troba el seu nom a cadascun.",
  "import.source.whatsapp": "Triï el .zip o el .txt que va exportar",
  "import.source.telegram": "Triï el result.json que va exportar",
  "chatBackup.downloaded": "Descarregat",
  "chats.callLogKeep": "Conserva fins que se suprimeixin",
  "chats.callLogKeepSub": "Les trucades es conserven fins que les suprimeixi.",
  "chats.callLogDay": "1 dia",
  "chats.callLogDaySub": "Les trucades se suprimeixen al cap d’un dia.",
  "chats.callLogWeek": "1 setmana",
  "chats.callLogWeekSub": "Les trucades se suprimeixen al cap d’una setmana.",
  "chats.callLogQuarter": "3 mesos",
  "chats.callLogQuarterSub": "Les trucades se suprimeixen al cap de tres mesos.",
  "data.downloadAction": "Descarrega",
  "data.started": "Ha començat la descàrrega",
  "data.preparing": "Preparant la seva descàrrega",
  "notify.status": "Estat",
  "notify.statusSub": "Alertes quan algú el menciona en una actualització d’estat",
  "notify.outgoingSound": "So per als missatges enviats",
  "notify.outgoingSoundSub": "Reprodueix el to del xat quan envia un missatge",
  "security.title": "Seguretat",
  "security.notify": "Notificacions de seguretat",
  "appearance.themeAuto": "Automàtic",
  "appearance.themeNote": "Automàtic segueix el mode clar o fosc del telèfon.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Rebi una alerta als seus altres dispositius quan el seu compte iniciï la sessió en un lloc nou.",
  "security.alertTitle": "Nou inici de sessió al seu compte",
  "security.alertBody": "{device}. Si no ha estat vostè, tanqui’n la sessió a Configuració → Dispositius enllaçats.",
  "strict.group": "Mode estricte",
  "strict.title": "Mode estricte",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Per a qualsevol persona que pugui ser objectiu d’atacs: periodistes, activistes, personatges públics o algú que pateix assetjament.",
  "strict.onNote": "La configuració que ha canviat es manté mentre està activat. En desactivar-lo, torna a ser com era.",
  "strict.held": "El mode estricte ho estableix. Desactivi’l per canviar-ho.",
  "strict.heldShort": "Desactivat mentre el mode estricte és actiu",
  "strict.askTitle": "Vol activar el mode estricte?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Les notificacions de seguretat es mantenen activades",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Activa",
  "strict.turnedOn": "El mode estricte està activat",
  "strict.turnedOff": "El mode estricte està desactivat. La configuració ha tornat a ser com era.",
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

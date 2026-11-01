import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ca: Translation<typeof en> = {
  "appLock.biometric": "Desbloqueja amb l’empremta digital o la cara",
  "appLock.useBiometric": "Fes servir l’empremta digital o la cara",
  "appLock.biometricReason": "Desbloqueja Parley",
  "import.media.clear": "Esborra el contingut multimèdia",
  "import.media.clearTitle": "Vols esborrar el contingut multimèdia de tots els teus dispositius?",
  "import.media.clearText": "Les imatges, els vídeos i els fitxers d'aquest xat se suprimiran de tots els teus dispositius. Els missatges es mantindran.",
  "import.media.clearConfirm": "Esborra el contingut multimèdia",
  "import.media.cleared": "Contingut multimèdia esborrat",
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
  "chats.showUpdates": "Mostra les actualitzacions",
  "chats.showUpdatesOn": "Les actualitzacions apareixen a la llista de xats",
  "chats.showUpdatesOff": "Les actualitzacions estan amagades de la llista de xats",
  "notify.testAlert": "Envia una alerta de prova",
  "notify.testAlertSub": "Envia una a cadascun dels teus dispositius",
  "notify.testAlertOff": "Activa abans les alertes de dalt",
  "notify.testAlertSend": "Envia",
  "notify.testSent": "Alerta de prova enviada. Hauria d'arribar en pocs segons.",
  "notify.testNone": "Encara no hi ha cap dispositiu configurat per a les alertes.",
  "notify.testBody": "Les alertes funcionen en aquest dispositiu.",
  "privacy.messagesQuestion": "Qui pot enviar-li missatges",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Torna a la configuració",
  title: "Configuració",
  "section.account": "Compte",
  "section.privacy": "Privadesa",
  "section.devices": "Dispositius enllaçats",
  "section.chats": "Xats",
  "section.notifications": "Notificacions",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Qui pot veure la seva foto de perfil",
  "privacy.about": "Informació",
  "privacy.aboutQuestion": "Qui pot veure la seva línia d’informació",
  "privacy.groups": "Grups",
  "privacy.groupsQuestion": "Qui pot afegir-lo a grups",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Trucades",
  "privacy.silenceCalls": "Silencia les trucades de desconeguts",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arxiu",
  "chats.keepArchived": "Mantén els xats arxivats",
  "chats.keepArchivedOn": "Els missatges nous no els desarxiven",
  "chats.keepArchivedOff": "Els missatges nous els tornen a la llista",
  "chats.links": "Enllaços",
  "chats.linkPreviews": "Vistes prèvies d’enllaços",
  "chats.linkPreviewsOn": "Targetes per als enllaços web dels xats",
  "chats.linkPreviewsOff": "Sense targetes, i no es recupera res dels enllaços que envia",
  "chats.voiceTranscripts": "Transcripcions de missatges de veu",
  "chats.voiceTranscriptsOn": "Els missatges de veu tenen una versió escrita, que s’envia amb ells.",
  "chats.voiceTranscriptsOff": "Els missatges de veu s’envien sense versió escrita.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Bloquejat a la configuració del lloc del navegador",
  "notify.closedUnsupported": "Aquest navegador no pot mostrar alertes quan Parley està tancat",
  "notify.messages": "Missatges",
  "notify.messagesSub": "Missatges nous en xats d’una a una persona",
  "notify.groups": "Grups",
  "notify.groupsSub": "Missatges nous en grups i anuncis",
  "notify.calls": "Trucades",
  "notify.callsSub": "Trucades de veu i vídeo entrants",
  "notify.previews": "Mostra les vistes prèvies",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Un petit so ascendent",
  "tone.chime": "Campana",
  "tone.chimeHint": "Tres notes ascendents",
  "tone.drop": "Gota",
  "tone.dropHint": "Una gota d’aigua que cau",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Desat al seu compte",
  "storage.chats": "Xats",
  "storage.texts": "Missatges de text",
  "storage.media": "Fotos, notes de veu i adhesius",
  "storage.documents": "Documents",
  "storage.none": "Cap",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Estats",
  "storage.statusesValue": "{mine} seus · {others} d’altres",
  "storage.calls": "Entrades del registre de trucades",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Cerca, xat nou, arxivats, enviament",
  "help.questions": "Preguntes freqüents",
  "help.q1": "Com trobo algú?",
  "help.a1": "Toqui el botó de redacció a Xats i cerqui pel nom, el nom d’usuari o el número de telèfon. Algú només apareix si té un compte de Parley.",
  "help.q2": "Com començo un grup?",
  "help.a2": "Toqui el botó de redacció, triï Grup nou, triï les persones i després posi-li un nom.",
  "help.q3": "Què són les comunitats?",
  "help.a3": "Una comunitat té un canal d’anuncis en què només publiquen els seus administradors, i també els grups que començen els seus membres. Uneixi’s a una des de Comunitats.",
  "help.q4": "Com funcionen les trucades programades?",
  "help.q5": "Com funcionen les trucades de grup?",
  "help.q6": "Com amago un xat?",
  "help.a6": "Obri la seva pantalla d’informació i activi Bloqueig de xat. Es mou a Xats bloquejats, a la part superior de Xats, que s’obre amb el seu PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Triï una secció per veure i canviar-ne la configuració.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Tema del xat",
  "wallpaper.plain": "Llis",
  "wallpaper.photo": "La seva foto",
  "wallpaper.upload": "Puja una foto",
  "wallpaper.change": "Canvia la foto",
  "wallpaper.uploading": "Pujant la foto…",
  "wallpaper.photoSet": "Foto establerta com a tema del xat",
  "wallpaper.photoRemoved": "Foto eliminada",
  "wallpaper.remove": "Elimina la foto",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Què veuen els altres",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Qualsevol persona de Parley",
  "privacy.contactsSub": "Persones amb qui ha xatejat o trucat",
  "privacy.hiddenSub": "Amagat de tothom",
  "privacy.noAddSub": "Ningú no pot afegir-lo",
  "privacy.photoNote": "Les persones que no poden veure la seva foto veuen les seves inicials.",
  "privacy.blockedTitle": "Bloquejats",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Per bloquejar algú, obri la informació del seu xat.",
  "privacy.unblock": "Desbloqueja",
  "privacy.unblockName": "Desbloqueja {name}",
  "notify.style": "Estil de l’alerta",
  "notify.reactions": "Reaccions",
  "notify.reactionsSub": "Quan algú reacciona al vostre missatge",
  "chats.callLog": "Historial de trucades",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "L’historial de trucades es conserva fins que se suprimeixi",
  "chats.callLogOn": "Els registres de trucades se suprimeixen després de {length}",
  "chats.fullQuality": "Envia les fotos en qualitat completa",
  "chats.fullQualitySub": "Les fotos mantenen la mida i el detall",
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
  "clockOff": "El rellotge del dispositiu està desfasat {minutes} minuts, per la qual cosa les hores dels missatges que envieu poden ser incorrectes. Activi la data i l’hora automàtiques a la configuració del dispositiu.",
  "home.invite": "Convida un amic",
  "home.inviteSub": "Envia a algú l’enllaç de Parley",
  "home.inviteText": "Uneix-te a mi a Parley",
  "help.feedbackSub": "Explica a l’equip què funciona i què no",
  "help.privacy": "Política de privadesa",
  "help.privacySub": "Com tracta Parley les teves dades",
  "storage.sent": "Enviat",
  "storage.received": "Rebut",
  "storage.mediaSent": "Fotos, vídeos, notes de veu i fitxers enviats",
  "storage.mediaReceived": "Fotos, vídeos, notes de veu i fitxers rebuts",
  "storage.lessData": "Usa menys dades per a les trucades",
  "storage.lessDataOn": "Qualitat més baixa, menys dades",
  "storage.lessDataOff": "Qualitat completa",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Ús de la xarxa",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Protegeix l’adreça IP a les trucades",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Permet els efectes de càmera",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Trucades de persones desconegudes",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Sona com sempre",
  "privacy.filterNeverSub": "Les trucades de qualsevol persona que pugui trucar-lo sonen normalment.",
  "privacy.filterAsk": "Pregunta per què truquen",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "El seu nom i foto, els xats per importar i els avisos",
  "help.a4": "Obri Trucades i toqui Programa, o toqui Programa a la informació d’algú. Triï qui, un dia i una hora. Parley l’avisa cinc minuts abans, i la trucada comença des de la seva targeta a Pròximes.",
  "help.a5": "Toqui el botó de trucada en un grup. Una trucada de veu o una videotrucada fa sonar tothom del grup que estigui disponible; un xat de veu no fa sonar ningú i els altres s’hi uneixen quan volen. Qualsevol persona del grup es pot unir a una trucada en curs des del bàner de la part superior del xat. Fins a 16 persones.",
  "locked.note": "El bloqueig de xat manté els xats fora de la vista a les seves pantalles, i els seus avisos no mostren noms ni text. Els xats bloquejats estan xifrats d’extrem a extrem com qualsevol altre xat; el PIN només els amaga en aquest dispositiu.",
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
  "data.preparing": "Preparant la seva descàrrega",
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

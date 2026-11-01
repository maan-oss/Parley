import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const es: Translation<typeof en> = {
  "import.contacts.title": "Contactos desde un archivo",
  "import.contacts.text": "Usa un archivo de contactos (.vcf) de tu teléfono, de iCloud o de Google Contacts.",
  "import.contacts.choose": "Elige un archivo de contactos",
  "import.contacts.count_one": "{count} contacto con número",
  "import.contacts.count_other": "{count} contactos con número",
  "import.contacts.find": "Buscar en Parley",
  "import.contacts.error": "Este archivo no tiene contactos con número.",
  "import.row.title": "Importar chats",
  "import.row.sub": "Trae chats de WhatsApp o Telegram",
  "import.title": "Chats importados",
  "import.empty.title": "No hay chats importados",
  "import.empty.text": "Los chats que importas están cifrados de extremo a extremo. Se muestran en todos tus dispositivos y Parley no puede leerlos.",
  "import.count_one": "{count} mensaje",
  "import.count_other": "{count} mensajes",
  "import.files_one": "{count} archivo",
  "import.files_other": "{count} archivos",
  "import.choose": "Elige un archivo",
  "import.another": "Elige otro archivo",
  "import.reading": "Leyendo el archivo…",
  "import.review.title": "Elige qué importar",
  "import.review.text": "Marca los chats que quieras importar. Luego elige tu nombre en cada uno.",
  "import.review.me": "¿Cuál de estos nombres eres tú?",
  "import.review.notSure": "No estoy seguro",
  "import.review.import_one": "Importar {count} chat",
  "import.review.import_other": "Importar {count} chats",
  "import.review.none": "Elige un chat",
  "import.saving": "Importando… {done} de {total}",
  "import.done.title": "Chats importados",
  "import.done.text": "Ya están aquí y llegan a tus otros dispositivos a medida que se sincronizan.",
  "import.missing_one": "{count} archivo no estaba en la exportación, así que no se puede mostrar.",
  "import.missing_other": "{count} archivos no estaban en la exportación, así que no se pueden mostrar.",
  "import.error.notExport": "Esto no es una exportación de WhatsApp ni de Telegram.",
  "import.error.read": "Parley no pudo leer ese archivo.",
  "import.viewer.note": "Cifrado de extremo a extremo. Parley no puede leer estos chats, y se muestran en todos tus dispositivos.",
  "import.syncing": "Enviando a tus otros dispositivos…",
  "import.media.missing": "No está en la exportación",
  "import.media.open": "Abrir",
  "import.remove": "Quitar chat",
  "import.remove.title": "¿Quitar este chat?",
  "import.remove.text": "Se elimina de este dispositivo y de tus otros dispositivos. Tu archivo de exportación no cambia.",
  "import.remove.confirm": "Quitar",
  "import.how.title": "Cómo exportar",
  "import.how.whatsapp": "En WhatsApp, abre el chat y elige Exportar chat. Elige Incluir archivos multimedia para traer fotos y notas de voz, y luego guarda el archivo.",
  "import.how.telegram": "En Telegram Desktop, elige Exportar historial del chat y selecciona JSON. Luego elige ese archivo aquí.",
  "privacy.messagesQuestion": "Quién puede enviarte mensajes",
  "privacy.messagesNote": "Si alguien no puede enviarte mensajes, se le avisa cuando intenta empezar un chat.",
  "privacy.noMessagesSub": "Nadie puede empezar un chat contigo",
  "backup.sub": "Guarda tus mensajes en un archivo que solo abre tu frase de paso",
  "backup.saveTitle": "Guardar una copia",
  "backup.saveBody": "Parley escribe en un archivo los mensajes que este navegador ha leído y lo cifra con tu frase de paso. Parley no guarda el archivo. Si pierdes la frase de paso, la copia no se podrá abrir.",
  "backup.passphrase": "Frase de paso",
  "backup.again": "Escríbela otra vez",
  "backup.save": "Guardar copia",
  "backup.saving": "Creando la copia…",
  "backup.saved_one": "Se guardó una copia de {count} mensaje.",
  "backup.saved_other": "Se guardó una copia de {count} mensajes.",
  "backup.restoreTitle": "Restaurar una copia",
  "backup.restoreBody": "Elige un archivo de copia e introduce su frase de paso. Los mensajes volverán a este navegador y la página se recargará.",
  "backup.file": "Archivo de copia",
  "backup.restore": "Restaurar",
  "backup.restoring": "Restaurando…",
  "backup.restored_one": "Se restauró {count} mensaje. Recargando…",
  "backup.restored_other": "Se restauraron {count} mensajes. Recargando…",
  "section.chatBackup": "Copia de seguridad",
  "chatBackup.row": "Copia de seguridad",
  "chatBackup.rowOff": "Desactivada",
  "chatBackup.rowLast": "Última copia: {when}",
  "chatBackup.rowNone": "Activada; la primera copia aún no ha terminado",
  "chatBackup.offTitle": "Haz una copia de seguridad de tus chats",
  "chatBackup.offBody": "Recupera tus mensajes si pierdes o cambias de teléfono, sin necesitar otro dispositivo. Solo tu clave de recuperación o tu llave de acceso pueden abrir la copia. Parley no puede.",
  "chatBackup.turnOn": "Activar copia de seguridad",
  "chatBackup.onTitle": "Tus chats tienen copia de seguridad",
  "chatBackup.noneYetTitle": "La copia de seguridad está activada",
  "chatBackup.noneYet": "La primera copia aún no ha terminado.",
  "chatBackup.lastBackup": "Última copia",
  "chatBackup.size": "Tamaño",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Creada en este dispositivo",
  "chatBackup.madeOn": "Creada en {device}",
  "chatBackup.otherDevice": "{device} hace tus copias de seguridad. Haz una copia ahora para hacerlas desde este dispositivo.",
  "chatBackup.deviceGone": "El dispositivo que hacía tus copias cerró sesión. Haz una copia ahora para continuar desde este dispositivo.",
  "chatBackup.olderOnServer": "El servidor de Parley tiene una copia más antigua que la última que hizo este dispositivo, así que conviene hacer una nueva ahora.",
  "chatBackup.backUpNow": "Hacer copia ahora",
  "chatBackup.preparing": "Cifrando tus mensajes…",
  "chatBackup.backingUp": "Haciendo copia… {percent}",
  "chatBackup.sent": "{size} enviados, con cifrado de extremo a extremo",
  "chatBackup.finishing": "Terminando…",
  "chatBackup.doneToast": "Tus chats tienen copia de seguridad.",
  "chatBackup.settings": "Hacer copias",
  "chatBackup.frequency": "Copia automática",
  "chatBackup.daily": "Diaria",
  "chatBackup.dailySub": "Una vez al día, mientras Parley está abierto",
  "chatBackup.weekly": "Semanal",
  "chatBackup.weeklySub": "Una vez a la semana, mientras Parley está abierto",
  "chatBackup.monthly": "Mensual",
  "chatBackup.monthlySub": "Una vez al mes, mientras Parley está abierto",
  "chatBackup.off": "Desactivada",
  "chatBackup.offSub": "Solo cuando tocas Hacer copia ahora",
  "chatBackup.videos": "Incluir videos",
  "chatBackup.videosOn": "Los videos se reproducen en un teléfono nuevo",
  "chatBackup.videosOff": "Los videos quedan bloqueados en un teléfono nuevo",
  "chatBackup.wifi": "Copiar solo con Wi-Fi",
  "chatBackup.wifiOn": "Las copias automáticas esperan a tener Wi-Fi",
  "chatBackup.wifiOff": "Las copias automáticas también usan datos móviles",
  "chatBackup.settingsNote": "Una copia guarda el texto de tus mensajes y las claves de tus fotos, videos y documentos. Los archivos se quedan cifrados en el servidor de Parley, así que la copia ocupa poco.",
  "chatBackup.protection": "Cifrado de extremo a extremo",
  "chatBackup.byKey": "Protegida con una clave de recuperación",
  "chatBackup.byKeySub": "Se abre con tu clave de 64 dígitos",
  "chatBackup.byPasskey": "Protegida con una llave de acceso",
  "chatBackup.byPasskeySub": "Se abre con tu huella, tu cara o el bloqueo de pantalla",
  "chatBackup.protectionNote": "Parley no puede abrir tu copia ni restablecer su clave. Sin tu clave o tu llave de acceso, la copia no se puede restaurar.",
  "chatBackup.changeTitle": "Cambiar protección",
  "chatBackup.changeKey": "Cambiar clave de recuperación",
  "chatBackup.changeKeySub": "Obtén una clave nueva. La anterior deja de funcionar.",
  "chatBackup.usePasskey": "Usar una llave de acceso",
  "chatBackup.usePasskeySub": "Desbloquéala con tu huella, tu cara o el bloqueo de pantalla",
  "chatBackup.useKey": "Usar una clave de recuperación",
  "chatBackup.useKeySub": "Una clave de 64 dígitos que funciona en cualquier teléfono",
  "chatBackup.changeNote": "Tu copia se vuelve a cifrar al momento. La protección anterior deja de funcionar en cuanto termina.",
  "chatBackup.restoreRow": "Restaurar copia de seguridad",
  "chatBackup.restoreRowSub": "Recupera en este dispositivo los mensajes de tu copia",
  "chatBackup.fileGroup": "Archivo de copia",
  "chatBackup.fileRow": "Archivo de copia",
  "chatBackup.turnOff": "Desactivar copia de seguridad",
  "chatBackup.turnOffSub": "Elimina tu copia del servidor de Parley",
  "chatBackup.turnOffTitle": "¿Desactivar la copia de seguridad?",
  "chatBackup.turnOffBody": "Tu copia se eliminará ahora del servidor de Parley. Los mensajes de tus dispositivos se conservan.",
  "chatBackup.turnOffAction": "Desactivar",
  "chatBackup.turnedOff": "La copia de seguridad está desactivada. Se eliminó tu copia.",
  "chatBackup.protectTitle": "Protege tu copia de seguridad",
  "chatBackup.protectBody": "Elige con qué se abre tu copia. Parley no puede abrirla ni restablecerla por ti.",
  "chatBackup.passkeyOption": "Llave de acceso",
  "chatBackup.passkeyOptionSub": "Tu huella, tu cara o el bloqueo de pantalla. Ideal si tus llaves de acceso pasan contigo a un teléfono nuevo.",
  "chatBackup.passkeyNo": "Este navegador no puede proteger una copia con una llave de acceso.",
  "chatBackup.keyOption": "Clave de recuperación de 64 dígitos",
  "chatBackup.keyOptionSub": "Anótala o guárdala en un gestor de contraseñas. Funciona en cualquier teléfono.",
  "chatBackup.recommended": "Recomendado",
  "chatBackup.continue": "Continuar",
  "chatBackup.keyTitle": "Tu clave de recuperación",
  "chatBackup.keyBody": "Anótala o guárdala en un lugar seguro, fuera de este teléfono. La necesitarás para restaurar tus chats, y Parley no puede volver a mostrarla.",
  "chatBackup.keyAria": "Clave de recuperación, 16 grupos de 4 dígitos",
  "chatBackup.copy": "Copiar",
  "chatBackup.copied": "Clave copiada. Pégala en un lugar seguro.",
  "chatBackup.download": "Guardar como archivo",
  "chatBackup.saved": "Ya la guardé",
  "chatBackup.group": "Grupo {n}",
  "chatBackup.groupDigits": "Grupo {n}: {digits}",
  "chatBackup.confirmTitle": "Confirma tu clave",
  "chatBackup.confirmBody": "Escribe los grupos {a} y {b} de tu clave de recuperación para comprobar que la tienes.",
  "chatBackup.confirmWrong": "No coincide con tu clave. Revisa esos dos grupos y vuelve a intentarlo.",
  "chatBackup.showAgain": "Mostrar clave",
  "chatBackup.confirm": "Activar copia de seguridad",
  "chatBackup.confirmChange": "Usar la clave nueva",
  "chatBackup.passkeyWaiting": "Usa tu llave de acceso para proteger la copia…",
  "chatBackup.passkeyName": "Copia de seguridad de chats",
  "chatBackup.keyFileTitle": "Copia de seguridad de Parley: clave de recuperación de @{handle}",
  "chatBackup.keyFileNote": "Guárdala en un lugar seguro, fuera de tu teléfono. Abre tu copia de seguridad de chats, y Parley no puede restablecerla.",
  "chatBackup.restoreTitle": "Restaura tus chats",
  "chatBackup.restoreFrom": "Copia de {when}",
  "chatBackup.restoreSize": "{size}, creada en {device}",
  "chatBackup.restoreBody": "Introduce la clave de recuperación que guardaste al activar la copia de seguridad.",
  "chatBackup.restorePasskeyBody": "Esta copia está protegida con una llave de acceso. Úsala para restaurar tus chats.",
  "chatBackup.keyLabel": "Clave de recuperación",
  "chatBackup.keyPlaceholder": "64 dígitos",
  "chatBackup.keyCount": "{count} de 64 dígitos",
  "chatBackup.restore": "Restaurar",
  "chatBackup.restorePasskey": "Restaurar con llave de acceso",
  "chatBackup.notNow": "Ahora no",
  "chatBackup.checking": "Comprobando tu clave…",
  "chatBackup.downloading": "{got} de {total}",
  "chatBackup.restoring": "Restaurando… {percent}",
  "chatBackup.restoredTitle": "Chats restaurados",
  "chatBackup.restored_one": "Se recuperó {count} mensaje de tu copia de seguridad.",
  "chatBackup.restored_other": "Se recuperaron {count} mensajes de tu copia de seguridad.",
  "chatBackup.restoredNone": "Todo lo de tu copia ya estaba en este dispositivo.",
  "chatBackup.restoredNote": "Los mensajes que llegaron después de {when} muestran «Esperando este mensaje» hasta que toques Pedir de nuevo, para que el teléfono del remitente los vuelva a enviar.",
  "chatBackup.close": "Listo",
  "chatBackup.unlockTitle": "Hacer copias desde este dispositivo",
  "chatBackup.unlockBody": "Introduce tu clave de recuperación una vez para que este dispositivo pueda hacer tus copias.",
  "chatBackup.unlockPasskeyBody": "Usa tu llave de acceso una vez para que este dispositivo pueda hacer tus copias.",
  "chatBackup.unlock": "Continuar",
  "chatBackup.unlockPasskey": "Usar llave de acceso",
  "chatBackup.offerOther": "También puedes aprobar este dispositivo desde un teléfono o un ordenador con la sesión iniciada.",
  "back": "Volver a Ajustes",
  "title": "Ajustes",
  "section.account": "Cuenta",
  "section.privacy": "Privacidad",
  "section.devices": "Dispositivos vinculados",
  "section.chats": "Chats",
  "section.notifications": "Notificaciones",
  "section.appearance": "Apariencia",
  "section.accessibility": "Accesibilidad",
  "section.storage": "Tus datos",
  "section.help": "Ayuda e información",
  "section.notFound": "No encontrada",
  "section.missing": "Esa página de ajustes no existe.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Claro",
  "appearance.themeDark": "Oscuro",
  "appearance.languageHint": "Los menús y las etiquetas cambian al instante. Los mensajes se quedan en el idioma en que se escribieron.",
  "home.aboutEmpty": "Añade una info",
  "home.accountSub": "Perfil, usuario, contraseña",
  "home.privacySub": "Últ. vez, confirmaciones de lectura",
  "home.devicesSub": "Dónde has iniciado sesión",
  "home.chatsSub": "Copia de seguridad, historial, fotos",
  "home.notificationsSub": "Mensajes, grupos y llamadas",
  "home.accessibilitySub": "Tema, tamaño del texto, idioma",
  "home.helpSub": "Preguntas, errores, privacidad",
  "home.signOut": "Cerrar sesión",
  "home.signingOut": "Cerrando sesión…",
  "home.signOutTitle": "¿Cerrar sesión en Parley?",
  "home.signOutBody": "Este navegador olvidará tus chats y tus claves. Puedes volver a iniciar sesión cuando quieras.",
  "home.signOutAction": "Cerrar sesión",
  "home.signedInAs": "Sesión iniciada como {handle}",
  "account.photoUpdated": "Foto de perfil actualizada",
  "account.photoRemoved": "Foto de perfil eliminada",
  "account.name": "Nombre",
  "account.about": "Info",
  "account.saveProfile": "Guardar perfil",
  "account.profileSaved": "Perfil guardado",
  "account.saving": "Guardando…",
  "profile.editName": "Editar nombre",
  "profile.editAbout": "Editar info",
  "profile.addAbout": "Añade una línea sobre ti",
  "profile.hint": "Toca tu nombre, tu info o tu portada para cambiarlo.",
  "profile.bannerUpdated": "Imagen de portada actualizada",
  "profile.bannerRemoved": "Imagen de portada quitada",
  "qr.open": "Código QR",
  "qr.title": "Código QR",
  "qr.mine": "Mi código",
  "qr.scan": "Escanear código",
  "qr.contact": "Contacto de Parley",
  "qr.codeLabel": "Código QR para enviarle un mensaje a {name} en Parley",
  "qr.private": "Tu código QR es privado. Cualquier persona con quien lo compartas puede escanearlo para enviarte mensajes, aunque solo tus contactos puedan escribirte.",
  "qr.copyLink": "Copiar enlace",
  "qr.copied": "Enlace copiado",
  "qr.shareText": "Envíale un mensaje a {name} en Parley",
  "qr.reset": "Restablecer código QR",
  "qr.resetTitle": "¿Restablecer tu código QR?",
  "qr.resetBody": "Tu código QR y tu enlace actuales dejarán de funcionar. Quien los tenga necesitará tu nuevo código.",
  "qr.resetAction": "Restablecer",
  "qr.resetDone": "Código QR restablecido",
  "qr.pointCamera": "Apunta la cámara a un código QR de Parley",
  "qr.scanHint": "Escanea el código QR de Parley de alguien para ver quién es y enviarle un mensaje.",
  "qr.fromPhoto": "Escanear desde una foto",
  "qr.scanAgain": "Volver a escanear",
  "qr.reading": "Leyendo la foto…",
  "bump.open": "Juntar para compartir",
  "bump.title": "Juntar para compartir",
  "bump.listenTitle": "Junta los teléfonos",
  "bump.timeout": "Ningún teléfono se acercó lo suficiente",
  "bump.again": "Probar otra vez",
  "bump.noSound": "Este navegador no puede compartir por sonido",
  "bump.micOff": "Permite el micrófono para Parley y juntar",
  "bump.save": "Guardar contacto",
  "bump.notNow": "Ahora no",
  "bump.saved": "Guardado en tus contactos",
  "username.title": "Nombre de usuario",
  "username.changed": "Ahora tu usuario es {handle}",
  "username.wait": "Cambiaste tu usuario hace poco. Podrás volver a cambiarlo el {date}.",
  "username.invalid": "Usa de 3 a 24 letras minúsculas, números, puntos o guiones bajos.",
  "username.rules": "De 3 a 24 letras minúsculas, números, puntos o guiones bajos. Puedes cambiarlo una vez cada 14 días.",
  "username.change": "Cambiar usuario",
  "phone.title": "Número de teléfono",
  "phone.placeholder": "Opcional, p. ej. +34 600 000 000",
  "phone.hint": "Pueden encontrarte por tu número cuando buscan en Parley. Tu número nunca se muestra a nadie en los resultados.",
  "phone.save": "Guardar número",
  "phone.saved": "Número de teléfono guardado",
  "phone.removed": "Número de teléfono eliminado",
  "password.title": "Contraseña",
  "password.mismatch": "Las contraseñas nuevas no coinciden.",
  "password.changed": "Contraseña cambiada. Se cerró la sesión en los demás dispositivos.",
  "password.current": "Contraseña actual",
  "password.newPlaceholder": "Contraseña nueva ({min} caracteres o más)",
  "password.new": "Contraseña nueva",
  "password.againPlaceholder": "Escribe otra vez la contraseña nueva",
  "password.confirm": "Confirmar contraseña nueva",
  "password.changing": "Cambiando…",
  "password.change": "Cambiar contraseña",
  "twoStep.title": "Verificación en dos pasos",
  "passkeys.title": "Llaves de acceso",
  "passkeys.intro": "Inicia sesión con tu huella, tu rostro o el bloqueo de pantalla en lugar de tu contraseña.",
  "passkeys.none": "Aún no tienes llaves de acceso.",
  "passkeys.addedOn": "Añadida el {date}",
  "passkeys.lastUsed": "Último uso: {date}",
  "passkeys.neverUsed": "Aún sin usar",
  "passkeys.namePlaceholder": "Pon un nombre a esta llave",
  "passkeys.add": "Añadir una llave de acceso",
  "passkeys.remove": "Quitar",
  "passkeys.removeTitle": "¿Quitar esta llave de acceso?",
  "passkeys.removeText": "Ya no podrás iniciar sesión con ella.",
  "passkeys.removed": "Llave de acceso eliminada",
  "passkeys.added": "Llave de acceso añadida",
  "passkeys.unsupported": "Este navegador no puede usar llaves de acceso.",
  "passkeys.defaultName": "Llave de acceso",
  "twoStep.turnedOn": "La verificación en dos pasos está activada",
  "twoStep.turnedOff": "La verificación en dos pasos está desactivada",
  "twoStep.checking": "Comprobando…",
  "twoStep.onText": "Activada. Para iniciar sesión se necesita un código de tu app de autenticación.",
  "twoStep.yourPassword": "Tu contraseña",
  "twoStep.passwordLabel": "Contraseña para desactivar la verificación en dos pasos",
  "twoStep.turnOff": "Desactivar",
  "twoStep.turnOffButton": "Desactivar la verificación en dos pasos",
  "twoStep.setupText": "Añade esta clave a una app de autenticación y luego introduce el código de seis dígitos que muestre.",
  "twoStep.copyKey": "Copiar la clave de configuración",
  "twoStep.keyCopied": "Clave de configuración copiada",
  "twoStep.codePlaceholder": "Código de 6 dígitos",
  "twoStep.codeLabel": "Código de tu app",
  "twoStep.turnOn": "Activar",
  "twoStep.offText": "Desactivada. Añade un segundo paso para iniciar sesión desde un dispositivo nuevo.",
  "twoStep.setUp": "Configurar",
  "recovery.title": "Código de recuperación",
  "recovery.created": "Se creó un código de recuperación nuevo. El anterior ya no funciona.",
  "recovery.text": "Usa este código con tu usuario para restablecer una contraseña olvidada. Si creas uno nuevo, el anterior deja de funcionar.",
  "recovery.passwordLabel": "Contraseña para crear un código de recuperación nuevo",
  "recovery.createCode": "Crear código nuevo",
  "recovery.createNew": "Crear un código de recuperación nuevo",
  "recovery.sheetTitle": "Tu nuevo código de recuperación",
  "recovery.sheetText": "Anótalo y guárdalo en un lugar seguro. No se volverá a mostrar.",
  "recovery.saved": "Ya lo guardé",
  "data.download": "Descargar mis datos",
  "data.downloadSub": "Un ZIP con tus chats, llamadas, estados, ajustes y archivos",
  "deleteAccount.row": "Eliminar cuenta",
  "deleteAccount.rowSub": "Elimina tu perfil, los chats que iniciaste y tus datos",
  "deleteAccount.title": "¿Eliminar tu cuenta?",
  "deleteAccount.body": "No se puede deshacer. Sales de todos los grupos, tus mensajes se eliminan de tus chats y tus contactos verán «Cuenta eliminada» en tu lugar.",
  "deleteAccount.name": "Cuenta eliminada",
  "deleteAccount.passwordLabel": "Contraseña para eliminar la cuenta",
  "deleteAccount.keep": "Conservar cuenta",
  "deleteAccount.deleting": "Eliminando…",
  "visibility.everyone": "Todos",
  "visibility.contacts": "Mis contactos",
  "visibility.nobody": "Nadie",
  "privacy.lastSeen": "Últ. vez en línea",
  "privacy.lastSeenQuestion": "Quién puede ver cuándo estuviste en línea por última vez",
  "privacy.lastSeenNote": "Si eliges Nadie, tampoco verás cuándo estuvieron en línea los demás.",
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Quién puede ver tu foto de perfil",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Quién puede ver tu info",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quién puede añadirte a grupos",
  "privacy.groupsNote": "Quien no pueda añadirte puede enviarte un enlace para unirte.",
  "privacy.calls": "Llamadas",
  "privacy.callFiltering": "Llamadas de desconocidos",
  "privacy.callFilteringNote": "Las llamadas de tus contactos siempre suenan.",
  "privacy.filterNever": "Sonar como siempre",
  "privacy.filterNeverSub": "Suenan las llamadas de cualquiera que pueda llamarte.",
  "privacy.filterAsk": "Preguntar por qué llaman",
  "privacy.filterAskSub": "Dicen quiénes son y por qué llaman antes de que suene.",
  "privacy.silenceCalls": "Silenciar llamadas de desconocidos",
  "privacy.silenceCallsSub": "No suenan y aparecen como llamadas perdidas.",
  "privacy.protectIp": "Proteger la dirección IP en llamadas",
  "privacy.protectIpSub": "Las llamadas pasan por el servidor de retransmisión de Parley, así que tu dirección IP queda oculta.",
  "privacy.cameraEffects": "Permitir efectos de cámara",
  "privacy.cameraEffectsSub": "Filtros y fondos en las videollamadas.",
  "privacy.messages": "Mensajes",
  "privacy.readReceipts": "Confirmaciones de lectura",
  "privacy.readReceiptsSub": "Marcas azules cuando lees un mensaje",
  "privacy.typing": "Indicador de escritura",
  "privacy.typingSub": "Que vean cuando estás escribiendo",
  "privacy.blocked": "Bloqueados ({count})",
  "privacy.noneBlocked": "No has bloqueado a nadie",
  "privacy.unknownPerson": "Persona desconocida",
  "privacy.unblocked": "Desbloqueado",
  "devices.title": "Usa Parley en otro navegador",
  "devices.text": "Muestra un código aquí, escanéalo o escríbelo allí y luego permítelo. No hace falta la contraseña en el navegador nuevo.",
  "devices.signedIn": "Con sesión iniciada",
  "devices.thisDevice": "{device} · este dispositivo",
  "devices.activeNow": "Activo ahora · desde {since}",
  "devices.lastActive": "Últ. actividad: {when} · desde {since}",
  "devices.signOut": "Cerrar sesión en {device}",
  "devices.signedOut": "Se cerró la sesión en ese dispositivo",
  "devices.othersTitle": "¿Cerrar sesión en los demás dispositivos?",
  "devices.othersBody": "Tendrás que volver a iniciar sesión en todas partes menos en este dispositivo.",
  "devices.othersAction": "Cerrar las demás",
  "devices.othersDone": "Se cerró la sesión en los demás dispositivos",
  "devices.signOutAll": "Cerrar sesión en todos los demás dispositivos",
  "devices.label": "{browser} en {os}",
  "devices.browser": "Navegador",
  "devices.unknownOs": "dispositivo desconocido",
  "timer.off": "Desactivados",
  "timer.offSub": "Los mensajes se quedan hasta que alguien los elimine",
  "timer.24h": "24 horas",
  "timer.24hSub": "Los mensajes desaparecen al cabo de un día",
  "timer.7d": "7 días",
  "timer.7dSub": "Los mensajes desaparecen al cabo de una semana",
  "timer.90d": "90 días",
  "timer.90dSub": "Los mensajes desaparecen al cabo de tres meses",
  "chats.display": "Pantalla",
  "chats.enterSends": "Enviar con Intro",
  "chats.enterSendsSub": "En el ordenador: Intro envía y Mayús+Intro añade una línea",
  "chats.listOpensOn": "La lista de chats se abre en",
  "chats.newChats": "Chats nuevos",
  "chats.timer": "Mensajes temporales predeterminados",
  "chats.timerOffSub": "Desactivados. Los chats nuevos conservan sus mensajes",
  "chats.timerOn": "Chats nuevos: {length}",
  "chats.timerOff": "Los chats nuevos conservan sus mensajes",
  "chats.timerNote": "Cada chat puede cambiar su propio temporizador desde su pantalla de información.",
  "chats.archive": "Archivo",
  "chats.keepArchived": "Mantener chats archivados",
  "chats.keepArchivedOn": "Los mensajes nuevos no los desarchivan",
  "chats.keepArchivedOff": "Los mensajes nuevos los traen de vuelta",
  "chats.showUpdates": "Mostrar novedades",
  "chats.showUpdatesOn": "Las novedades aparecen en tu lista de chats",
  "chats.showUpdatesOff": "Las novedades están ocultas en tu lista de chats",
  "chats.links": "Enlaces",
  "chats.linkPreviews": "Vista previa de enlaces",
  "chats.linkPreviewsOn": "Tarjetas para los enlaces web en los chats",
  "chats.linkPreviewsOff": "Sin tarjetas, y no se consulta nada de los enlaces que envías",
  "chats.voiceTranscripts": "Transcripciones de mensajes de voz",
  "chats.voiceTranscriptsOn": "Los mensajes de voz se envían con una versión escrita.",
  "chats.voiceTranscriptsOff": "Los mensajes de voz se envían sin versión escrita.",
  "chats.voiceTranscriptsNote": "Chrome y Edge envían el audio a su servicio de reconocimiento de voz. Otros navegadores no envían texto.",
  "chats.linkPreviewsNote": "El servidor de Parley abre cada enlace una vez para crear su vista previa.",
  "chats.history": "Historial",
  "chats.clearAll": "Vaciar todos los chats",
  "chats.clearAllSub": "Vacía todos los chats. Los chats siguen en tu lista.",
  "chats.clearAllTitle": "¿Vaciar todos los chats?",
  "chats.clearAllBody": "Se eliminan todos los mensajes de tus chats. Los grupos y los contactos se quedan.",
  "chats.clearAllAction": "Vaciar todo",
  "chats.cleared": "Se vaciaron todos los chats",
  "locked.count_one": "{count} chat, se abre con tu PIN",
  "locked.count_other": "{count} chats, se abren con tu PIN",
  "locked.none": "Ninguno bloqueado por ahora",
  "locked.start": "Bloquea un chat desde su pantalla de info para empezar",
  "locked.show": "Mostrar en la lista de chats",
  "locked.showOn": "Una fila arriba de todo en Chats",
  "locked.showOff": "Ábrelos solo desde aquí",
  "locked.showLabel": "Mostrar los chats bloqueados en la lista de chats",
  "locked.changePin": "Cambiar PIN",
  "locked.changePinSub": "El PIN que abre todos los chats bloqueados",
  "locked.turnOff": "Desactivar el bloqueo de chats",
  "locked.turnOffSub": "Desbloquea todos los chats y olvida el PIN",
  "locked.note": "El bloqueo de chat mantiene los chats fuera de la vista en tus pantallas, y sus notificaciones no muestran nombres ni texto. Los chats bloqueados están cifrados de extremo a extremo como cualquier otro chat; el PIN solo los oculta en este dispositivo.",
  "locked.currentPin": "Escribe tu PIN actual",
  "locked.currentPinHint": "El que usas para abrir los chats bloqueados.",
  "locked.newPin": "Elige un PIN nuevo",
  "locked.newPinHint": "De 4 a 6 dígitos.",
  "locked.newPinAgain": "Escribe otra vez el PIN nuevo",
  "locked.pinChanged": "PIN cambiado",
  "locked.turnOffHint": "Todos los chats bloqueados vuelven a Chats y el PIN se olvida.",
  "locked.turnedOff": "El bloqueo de chats está desactivado. Los chats bloqueados volvieron a Chats.",
  "notify.desktopOn": "Las notificaciones de escritorio están activadas",
  "notify.stayOff": "Las notificaciones siguen desactivadas",
  "notify.pushOn": "Notificaciones activadas en este navegador",
  "notify.pushOff": "Notificaciones desactivadas en este navegador",
  "notify.closedOn": "Activadas en este navegador, incluso con Parley cerrado",
  "notify.closedOff": "Recibe mensajes y llamadas en este navegador con Parley cerrado",
  "notify.testAlert": "Enviar una alerta de prueba",
  "notify.testAlertSub": "Envía una a cada uno de tus dispositivos",
  "notify.testAlertOff": "Activa primero las alertas de arriba",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de prueba enviada. Debería llegar en unos segundos.",
  "notify.testNone": "Todavía no hay ningún dispositivo configurado para recibir alertas.",
  "notify.testBody": "Las alertas funcionan en este dispositivo.",
  "notify.blocked": "Bloqueadas en los ajustes del sitio de tu navegador",
  "notify.closedUnsupported": "Este navegador no puede mostrar notificaciones con Parley cerrado",
  "notify.messages": "Mensajes",
  "notify.messagesSub": "Mensajes nuevos en chats individuales",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Mensajes nuevos en grupos y anuncios",
  "notify.calls": "Llamadas",
  "notify.callsSub": "Llamadas de voz y video entrantes",
  "clockOff": "El reloj de tu dispositivo va {minutes} minutos desfasado, así que las horas de los mensajes que envías pueden ser incorrectas. Activa la fecha y la hora automáticas en los ajustes del dispositivo.",
  "appLock.title": "Bloqueo de la app",
  "appLock.note": "Pide un PIN para abrir Parley en este dispositivo. No es el bloqueo de tu teléfono. Se guarda solo en este dispositivo y bloquea la pantalla; los chats siguen igual.",
  "appLock.onSub": "Activado. Parley pide su PIN tras un rato fuera",
  "appLock.offSub": "Desactivado. Parley se abre sin PIN",
  "appLock.setTitle": "Activar bloqueo de la app",
  "appLock.turnOn": "Activar",
  "appLock.on": "El bloqueo de la app está activado",
  "appLock.off": "El bloqueo de la app está desactivado",
  "appLock.change": "Cambiar PIN",
  "appLock.changeSub": "Elige un nuevo PIN para el bloqueo de la app",
  "appLock.changed": "PIN del bloqueo de la app cambiado",
  "appLock.turnOff": "Desactivar bloqueo de la app",
  "appLock.offHint": "Escribe el PIN del bloqueo de la app para desactivarlo",
  "appLock.after": "Bloquear tras",
  "appLock.now": "Al instante",
  "appLock.oneMinute": "1 minuto fuera",
  "appLock.fiveMinutes": "5 minutos fuera",
  "appLock.newPin": "PIN nuevo",
  "appLock.newPinHint": "De 4 a 6 dígitos",
  "appLock.again": "Vuelve a escribirlo",
  "appLock.currentPin": "PIN actual",
  "appLock.currentPinHint": "El PIN que usas ahora",
  "appLock.enter": "Escribe tu PIN",
  "appLock.lockedHint": "De 4 a 6 dígitos",
  "appLock.lockedTitle": "Parley está bloqueado",
  "appLock.lockedSub": "Escribe el PIN del bloqueo de la app para abrirlo",
  "appLock.unlock": "Desbloquear",
  "appLock.biometric": "Desbloquear con huella o cara",
  "appLock.useBiometric": "Usar huella o cara",
  "appLock.biometricReason": "Desbloquear Parley",
  "import.media.clear": "Borrar multimedia",
  "import.media.clearTitle": "¿Borrar el contenido multimedia de todos tus dispositivos?",
  "import.media.clearText": "Las fotos, los vídeos y los archivos de este chat se eliminarán de todos tus dispositivos. Los mensajes se conservan.",
  "import.media.clearConfirm": "Borrar multimedia",
  "import.media.cleared": "Contenido multimedia borrado",
  "chats.callLog": "Historial de llamadas",
  "chats.fullQuality": "Enviar fotos en calidad completa",
  "chats.fullQualitySub": "Las fotos conservan su tamaño y su detalle",
  "chats.callLogOff": "El historial de llamadas se guarda hasta que lo borres",
  "chats.callLogOn": "Los registros de llamadas se borran después de {length}",
  "chats.callLogNote": "Las llamadas más antiguas se eliminan automáticamente.",
  "notify.reactions": "Reacciones",
  "notify.reactionsSub": "Cuando alguien reacciona a tu mensaje",
  "notify.previews": "Mostrar vista previa",
  "notify.previewsSub": "Mostrar el texto de los mensajes nuevos en el aviso",
  "notify.sounds": "Sonidos",
  "notify.soundsSub": "Un sonido con cada notificación",
  "notify.permGranted": "Activadas mientras Parley está abierto en otra pestaña",
  "notify.permUnsupported": "No es compatible con este navegador",
  "notify.permDefault": "Permite que aparezcan notificaciones cuando estés en otra parte",
  "notify.desktop": "Notificaciones de escritorio",
  "notify.allow": "Permitir",
  "notify.on": "Activadas",
  "notify.off": "Desactivadas",
  "notify.closed": "Notificaciones con Parley cerrado",
  "notify.sendFor": "Enviarme notificaciones de",
  "notify.tone": "Tono de mensaje",
  "notify.play": "Reproducir {tone}",
  "notify.toneOn": "Suena cuando llega un mensaje con Parley abierto, salvo que ese chat esté en pantalla o silenciado.",
  "notify.toneOff": "Los sonidos están desactivados, así que los mensajes llegan en silencio. Activa Sonidos arriba para oír este tono.",
  "notify.footer": "Las notificaciones de escritorio aparecen mientras Parley está abierto en una pestaña en segundo plano. Las notificaciones con Parley cerrado se configuran en cada navegador. En iPhone y iPad, primero añade Parley a tu pantalla de inicio y actívalas allí.",
  "tone.glass": "Cristal",
  "tone.glassHint": "Dos toques brillantes",
  "tone.pop": "Pop",
  "tone.popHint": "Un pitido rápido que sube",
  "tone.chime": "Campanilla",
  "tone.chimeHint": "Tres notas que suben",
  "tone.drop": "Gota",
  "tone.dropHint": "Una gota de agua que cae",
  "tone.silent": "Silencio",
  "tone.silentHint": "Sin sonido",
  "storage.saved": "Guardado en tu cuenta",
  "storage.chats": "Chats",
  "storage.texts": "Mensajes de texto",
  "storage.media": "Fotos, notas de voz y stickers",
  "storage.documents": "Documentos",
  "storage.none": "Ninguno",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Estados",
  "storage.statusesValue": "{mine} tuyos · {others} de otros",
  "storage.calls": "Entradas del registro de llamadas",
  "storage.note": "Los chats están en el servidor de Parley, así que aparecen en cada dispositivo en el que inicies sesión.",
  "storage.sent": "Enviado",
  "storage.received": "Recibido",
  "storage.mediaSent": "Fotos, vídeos, notas de voz y archivos enviados",
  "storage.mediaReceived": "Fotos, vídeos, notas de voz y archivos recibidos",
  "storage.lessData": "Usar menos datos en las llamadas",
  "storage.lessDataOn": "Menor calidad, menos datos",
  "storage.lessDataOff": "Calidad completa",
  "storage.lessDataNote": "Reduce la calidad de las llamadas para que usen menos datos móviles.",
  "storage.usage": "Uso de red",
  "storage.usageNote": "Contado desde el {date}. No incluye las llamadas.",
  "storage.resetUsage": "Restablecer estadísticas",
  "storage.power": "Ahorro de batería",
  "storage.powerOff": "Desactivado",
  "storage.powerOn": "On",
  "storage.powerAuto": "Automático",
  "storage.powerNote": "Detiene la mayoría de las animaciones e imágenes para que Parley gaste menos batería.",
  "storage.powerAutoNote": "Se activa solo cuando la batería está por debajo del {percent} y no se está cargando.",
  "storage.powerAutoNow": "Activado: la batería está al {percent}.",
  "storage.powerAutoUnknown": "Este navegador no indica cuánta batería queda, así que Automático no se activa aquí.",
  "a11y.motion": "Animaciones y contraste",
  "a11y.reduceMotion": "Reducir animaciones",
  "a11y.reduceMotionSub": "Desactiva la mayoría de las animaciones",
  "a11y.highContrast": "Contraste alto",
  "a11y.highContrastSub": "Bordes y texto más marcados",
  "a11y.textSize": "Tamaño del texto",
  "a11y.sizeDefault": "Normal",
  "a11y.sizeLarger": "Grande",
  "a11y.sizeLargest": "Muy grande",
  "a11y.textNote": "El texto se agranda en toda la app.",
  "help.setupSub": "Tu nombre y foto, los chats que quieres traer y los avisos",
  "help.shortcutsSub": "Buscar, chat nuevo, archivados, enviar",
  "help.questions": "Preguntas frecuentes",
  "help.q1": "¿Cómo encuentro a alguien?",
  "help.a1": "Toca el botón de redactar en Chats y busca por nombre, usuario o número de teléfono. Alguien aparece solo si tiene una cuenta de Parley.",
  "help.q2": "¿Cómo creo un grupo?",
  "help.a2": "Toca el botón de redactar, elige Nuevo grupo, selecciona a las personas y ponle un nombre.",
  "help.q3": "¿Qué son las comunidades?",
  "help.a3": "Una comunidad tiene un canal de anuncios en el que solo publican sus admins, y los grupos que crean sus miembros. Únete a una desde Comunidades.",
  "help.q4": "¿Cómo funcionan las llamadas programadas?",
  "help.a4": "Abre Llamadas y toca Programar, o toca Programar en la info de alguien. Elige con quién, un día y una hora. Parley te avisa cinco minutos antes, y la llamada empieza desde su tarjeta en Próximas.",
  "help.q5": "¿Cómo funcionan las llamadas grupales?",
  "help.a5": "Toca el botón de llamada en un grupo. Una llamada de voz o videollamada suena para todos los del grupo que estén disponibles; un chat de voz no le suena a nadie y los demás se unen cuando quieren. Cualquiera del grupo puede unirse a una llamada en curso desde el banner de la parte superior del chat. Hasta 64 personas.",
  "help.q6": "¿Cómo oculto un chat?",
  "help.a6": "Abre su pantalla de info y activa el bloqueo de chat. Pasa a Chats bloqueados, arriba de todo en Chats, que se abre con tu PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Elige una sección para ver y cambiar sus ajustes.",
  "chats.theme": "Tema del chat",
  "wallpaper.plain": "Liso",
  "wallpaper.photo": "Tu foto",
  "wallpaper.upload": "Subir foto",
  "wallpaper.change": "Cambiar foto",
  "wallpaper.uploading": "Subiendo la foto…",
  "wallpaper.photoSet": "Tu foto es ahora el tema del chat",
  "wallpaper.photoRemoved": "Foto quitada",
  "wallpaper.remove": "Quitar foto",
  "privacy.seen": "Lo que ven los demás",
  "privacy.seenNote": "Mis contactos son las personas con las que has chateado o hablado por llamada.",
  "privacy.everyoneSub": "Cualquiera en Parley",
  "privacy.contactsSub": "Personas con quienes chateaste o hablaste",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Nadie puede añadirte",
  "privacy.photoNote": "Quien no pueda ver tu foto verá tus iniciales.",
  "privacy.blockedTitle": "Bloqueados",
  "privacy.blockedNote": "Las personas bloqueadas no pueden enviarte mensajes, llamarte ni ver tu perfil.",
  "privacy.howToBlock": "Para bloquear a alguien, abre la info de su chat.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear a {name}",
  "notify.style": "Cómo se ven las notificaciones",
  "home.invite": "Invita a un amigo",
  "home.inviteSub": "Envía a alguien el enlace de Parley",
  "home.inviteText": "Únete a mí en Parley",
  "help.feedbackSub": "Cuéntale al equipo qué funciona y qué no",
  "help.privacy": "Política de privacidad",
  "help.privacySub": "Cómo Parley trata tus datos",
  "section.manageStorage": "Administrar almacenamiento",
  "home.storageMediaSub": "Almacenamiento, descargas",
  "chats.fullQualityHdNote": "Desactivado: las fotos se reducen antes de enviarlas.",
  "storage.device": "En este dispositivo",
  "storage.manage": "Administrar almacenamiento",
  "storage.manageSub": "{size} de multimedia en este dispositivo",
  "storage.manageSubNone": "Aún no hay multimedia guardada en este dispositivo",
  "storage.network": "Red",
  "autoDownload.title": "Descarga automática de multimedia",
  "autoDownload.mobile": "Con datos móviles",
  "autoDownload.wifi": "Con Wi-Fi",
  "autoDownload.none": "Ningún archivo",
  "autoDownload.all": "Todos los archivos",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Audio",
  "autoDownload.videos": "Videos",
  "autoDownload.documents": "Documentos",
  "autoDownload.audioSub": "Mensajes de voz y archivos de audio",
  "autoDownload.documentsSub": "Se guardan en este dispositivo para que se abran al instante",
  "autoDownload.note": "Tus propios archivos siempre se muestran. Los ordenadores siempre cuentan como Wi-Fi.",
  "autoDownload.sheetNote": "Lo que marques se descarga solo en esta red. Lo demás espera a que lo toques.",
  "quality.title": "Calidad al enviar multimedia",
  "quality.row": "Fotos y videos",
  "quality.standard": "Calidad estándar",
  "quality.standardSub": "Más ligera y rápida de enviar, ideal con datos móviles",
  "quality.hd": "Calidad HD",
  "quality.hdSub": "Más nítida y unas cuatro veces más pesada",
  "quality.note": "Cada foto y video se puede enviar con la otra calidad: toca HD antes de enviarlo.",
  "manage.onDevice": "Multimedia en este dispositivo",
  "manage.legendMedia": "Multimedia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Almacenamiento que este navegador le da a Parley: {media} de multimedia, {other} de otros datos, {free} libres",
  "manage.honest": "Eliminar aquí solo libera espacio en este dispositivo. Los archivos se vuelven a descargar cuando los abres.",
  "manage.review": "Revisar y eliminar elementos",
  "manage.large": "Más de 5 MB",
  "manage.chats": "Chats",
  "manage.statuses": "Estados",
  "manage.other": "Other media",
  "manage.otherSub": "De chats que este navegador no ha abierto últimamente",
  "manage.count_one": "{count} archivo · {size}",
  "manage.count_other": "{count} archivos · {size}",
  "manage.files_one": "{count} archivo",
  "manage.files_other": "{count} archivos",
  "manage.emptyTitle": "Aún no hay nada guardado aquí",
  "manage.emptyText": "Lo que abres se guarda en este dispositivo para no descargarlo dos veces.",
  "manage.sort": "Ordenar",
  "manage.largest": "Más grandes",
  "manage.newest": "Más recientes",
  "manage.selectAll": "Seleccionar todo",
  "manage.selectNone": "No seleccionar nada",
  "manage.selected_one": "{count} seleccionado · {size}",
  "manage.selected_other": "{count} seleccionados · {size}",
  "manage.delete": "Eliminar de este dispositivo",
  "manage.deleteTitle_one": "¿Eliminar {count} archivo de este dispositivo?",
  "manage.deleteTitle_other": "¿Eliminar {count} archivos de este dispositivo?",
  "manage.deleteBody": "Seguirán en el chat. Se volverán a descargar del servidor de Parley cuando los abras.",
  "manage.freeUp": "Liberar espacio",
  "manage.freeUpTitle": "¿Liberar {size}?",
  "manage.freeUpBody": "Los mensajes se conservan. Las fotos, los videos, los mensajes de voz y los documentos de este chat se quitan de este dispositivo y se vuelven a descargar cuando los abras.",
  "manage.freed": "Se liberaron {size}",
  "manage.pick": "Seleccionar {name}",
  "manage.chatEmpty": "No hay nada de este chat en este dispositivo",
  "manage.back": "Volver a Administrar almacenamiento",
  "manage.file": "Archivo",
  "section.payments": "Pagos",
  "home.paymentsSub": "Tu ID de UPI para solicitudes de pago",
  "payments.yourId": "Tu ID de UPI",
  "payments.idLabel": "ID de UPI",
  "payments.idPlaceholder": "tunombre@banco",
  "payments.idInvalid": "Introduce un ID de UPI como nombre@banco.",
  "payments.nameLabel": "Nombre que ven quienes te pagan",
  "payments.sealedNote": "Cifrado para tus dispositivos. Los demás solo lo ven en los mensajes de pago que les envías.",
  "payments.saved": "ID de UPI guardado",
  "payments.cantSave": "Este dispositivo aún no puede guardarlo. Abre Parley en otro de tus dispositivos y vuelve a intentarlo.",
  "payments.emptyTitle": "Añade tu ID de UPI",
  "payments.emptyBody": "Para que puedan pagarte desde una solicitud de pago, con su propia app de UPI. Está cifrado para tus dispositivos; los demás solo lo ven en los mensajes de pago que les envías.",
  "payments.add": "Añadir ID de UPI",
  "payments.change": "Cambiar ID de UPI",
  "payments.shownAs": "Se muestra como {name}",
  "payments.idNote": "Las solicitudes de pago que envías llevan este ID de UPI, cifrado dentro del mensaje.",
  "payments.showQr": "Mostrar mi QR de UPI",
  "payments.showQrSub": "Un código que cualquiera puede escanear para pagarte",
  "payments.qrLabel": "Código QR de UPI para pagar a {name}",
  "payments.qrScan": "Escanéalo con cualquier app de UPI para pagar",
  "payments.remove": "Quitar ID de UPI",
  "payments.removeTitle": "¿Quitar tu ID de UPI?",
  "payments.removeBody": "Se quitará de todos tus dispositivos. Los mensajes de pago que ya enviaste conservan el ID de UPI que llevan.",
  "payments.lockedTitle": "Guardado en tus otros dispositivos",
  "payments.lockedSub": "Cifrado para que solo tus dispositivos puedan leerlo",
  "payments.lockedNote": "Aparecerá aquí cuando uno de tus otros dispositivos con Parley abierto le envíe la clave a este.",
  "payments.lockedForm": "Tu ID de UPI guardado está cifrado para tus otros dispositivos y aún no se puede leer aquí. Abre Parley en uno de ellos o escríbelo aquí.",
  "payments.howTitle": "Cómo funcionan los pagos",
  "payments.how1": "Con Adjuntar → Pago en un chat puedes pedir que te paguen, dividir una cuenta en un grupo o pagar a alguien. Pagar con UPI abre la app de UPI de quien paga con el importe ya puesto; en un ordenador muestra un código QR de UPI para escanear.",
  "payments.how2": "Parley no mueve dinero ni puede ver los pagos. «Ya pagué» y «Recibido» son lo que la gente toca en el mensaje, así que revisa tu app de UPI o tu banco para asegurarte.",
  "payments.how3": "Los mensajes de pago están cifrados de extremo a extremo: el servidor nunca ve el importe, la nota ni el ID de UPI de nadie.",
  "import.auto": "Cada chat del archivo se importa de una vez. Parley encuentra tu nombre en cada uno.",
  "import.source.whatsapp": "Elige el .zip o .txt que exportaste",
  "import.source.telegram": "Elige el result.json que exportaste",
  "chatBackup.downloaded": "Descargado",
  "chats.callLogKeep": "Conservar hasta eliminarlas",
  "chats.callLogKeepSub": "Las llamadas se quedan hasta que las elimines.",
  "chats.callLogDay": "1 día",
  "chats.callLogDaySub": "Las llamadas se eliminan después de un día.",
  "chats.callLogWeek": "1 semana",
  "chats.callLogWeekSub": "Las llamadas se eliminan después de una semana.",
  "chats.callLogQuarter": "3 meses",
  "chats.callLogQuarterSub": "Las llamadas se eliminan después de tres meses.",
  "data.downloadAction": "Descargar",
  "data.started": "Descarga iniciada",
  "data.preparing": "Preparando tu descarga",
  "notify.status": "Estados",
  "notify.statusSub": "Avisos cuando alguien te menciona en un estado",
  "notify.outgoingSound": "Sonido de mensajes enviados",
  "notify.outgoingSoundSub": "Reproduce el tono del chat cuando envías un mensaje",
  "security.title": "Seguridad",
  "security.notify": "Notificaciones de seguridad",
  "appearance.themeAuto": "Automático",
  "appearance.themeNote": "Automático sigue el modo claro u oscuro de tu teléfono.",
  "security.notifyOn": "Recibe un aviso en tus otros dispositivos cuando se inicie sesión en tu cuenta desde un lugar nuevo.",
  "security.alertTitle": "Nuevo inicio de sesión en tu cuenta",
  "security.alertBody": "{device}. Si no fuiste tú, cierra esa sesión en Ajustes → Dispositivos vinculados.",
  "strict.group": "Modo estricto",
  "strict.title": "Modo estricto",
  "strict.sub": "Máxima privacidad y seguridad",
  "strict.onSub": "Solo tus contactos pueden contactarte",
  "strict.offNote": "Para quien pueda ser un objetivo: periodistas, activistas, figuras públicas o personas que sufren acoso.",
  "strict.onNote": "Los ajustes que cambió quedan fijos mientras esté activado. Al desactivarlo, vuelven a estar como antes.",
  "strict.held": "El modo estricto fija este ajuste. Desactívalo para cambiarlo.",
  "strict.heldShort": "Desactivado mientras el modo estricto esté activado",
  "strict.askTitle": "¿Activar el modo estricto?",
  "strict.askBody": "Cierra las vías que usan los desconocidos para estafas y programas espía.",
  "strict.lineMessages": "Solo tus contactos pueden escribirte",
  "strict.lineProfile": "Solo tus contactos ven tu última vez, foto e info",
  "strict.lineGroups": "Solo tus contactos pueden añadirte a grupos",
  "strict.lineCalls": "Las llamadas de desconocidos no suenan",
  "strict.lineIp": "Las llamadas pasan por el relé de Parley y ocultan tu IP",
  "strict.lineLinks": "Sin vistas previas de enlaces",
  "strict.lineAlerts": "Las notificaciones de seguridad siguen activadas",
  "strict.askNote": "Desactívalo cuando quieras para dejarlo todo como estaba.",
  "strict.turnOn": "Activar",
  "strict.turnedOn": "El modo estricto está activado",
  "strict.turnedOff": "El modo estricto está desactivado. Tus ajustes volvieron a estar como antes.",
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

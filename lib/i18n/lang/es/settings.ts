import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const es: Translation<typeof en> = {
  "appLock.biometric": "Desbloquear con huella o cara",
  "appLock.useBiometric": "Usar huella o cara",
  "appLock.biometricReason": "Desbloquear Parley",
  "import.media.clear": "Borrar multimedia",
  "import.media.clearTitle": "¿Borrar el contenido multimedia de todos tus dispositivos?",
  "import.media.clearText": "Las fotos, los vídeos y los archivos de este chat se eliminarán de todos tus dispositivos. Los mensajes se conservan.",
  "import.media.clearConfirm": "Borrar multimedia",
  "import.media.cleared": "Contenido multimedia borrado",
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
  "chats.showUpdates": "Mostrar novedades",
  "chats.showUpdatesOn": "Las novedades aparecen en tu lista de chats",
  "chats.showUpdatesOff": "Las novedades están ocultas en tu lista de chats",
  "notify.testAlert": "Enviar una alerta de prueba",
  "notify.testAlertSub": "Envía una a cada uno de tus dispositivos",
  "notify.testAlertOff": "Activa primero las alertas de arriba",
  "notify.testAlertSend": "Enviar",
  "notify.testSent": "Alerta de prueba enviada. Debería llegar en unos segundos.",
  "notify.testNone": "Todavía no hay ningún dispositivo configurado para recibir alertas.",
  "notify.testBody": "Las alertas funcionan en este dispositivo.",
  "privacy.messagesQuestion": "Quién puede enviarte mensajes",
  "privacy.messagesNote": "Quien no pueda escribirte se entera al intentar empezar un chat. Un chat que ya compartes sigue abierto.",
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
  back: "Volver a Ajustes",
  title: "Ajustes",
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
  "home.accountSub": "Foto, nombre, usuario, teléfono, contraseña, tus datos",
  "home.privacySub": "Últ. vez, foto, info, grupos, estados, confirmaciones de lectura, bloqueados",
  "home.devicesSub": "Dónde tienes la sesión iniciada, vincular un dispositivo",
  "home.chatsSub": "Chats nuevos, archivo, multimedia, chats bloqueados",
  "home.notificationsSub": "Mensajes, grupos, llamadas, tono de mensaje",
  "home.accessibilitySub": "Animaciones, tamaño del texto, contraste",
  "home.helpSub": "Preguntas, atajos de teclado, lo que Parley aún no hace",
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
  "bump.open": "Juntar para compartir",
  "bump.title": "Juntar para compartir",
  "bump.listenTitle": "Junta los teléfonos",
  "bump.timeout": "Ningún teléfono se acercó lo suficiente",
  "bump.again": "Probar otra vez",
  "bump.desktop": "Juntar funciona entre dos teléfonos, con Parley abierto en cada uno",
  "bump.noSound": "Este navegador no puede compartir por sonido",
  "bump.micOff": "Permite el micrófono para Parley y juntar",
  "bump.save": "Guardar contacto",
  "bump.notNow": "Ahora no",
  "bump.saved": "Guardado en tus contactos",
  "username.title": "Nombre de usuario",
  "username.changed": "Ahora tu usuario es {handle}",
  "username.wait": "Cambiaste tu usuario hace poco. Podrás volver a cambiarlo el {date}.",
  "username.invalid": "Usa de 3 a 24 letras minúsculas, números, puntos o guiones bajos.",
  "username.rules": "De 3 a 24 letras minúsculas, números, puntos o guiones bajos. Puedes cambiarlo una vez cada 14 días. Tu usuario anterior queda libre para cualquiera, y quienes te conocen ven el nuevo.",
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
  "twoStep.setupText": "Añade esta clave a una app de autenticación (Google Authenticator, 1Password, Authy) y escribe el código de seis dígitos que muestre.",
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
  "data.preparing": "Preparando tu descarga",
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
  "privacy.lastSeenNote": "Si eliges Nadie, tampoco podrás ver la última vez de los demás.",
  "privacy.photo": "Foto de perfil",
  "privacy.photoQuestion": "Quién puede ver tu foto de perfil",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Quién puede ver tu info",
  "privacy.groups": "Grupos",
  "privacy.groupsQuestion": "Quién puede añadirte a grupos",
  "privacy.groupsNote": "Quien no pueda añadirte lo sabrá, y podrá enviarte un enlace para unirte.",
  "privacy.calls": "Llamadas",
  "privacy.silenceCalls": "Silenciar llamadas de desconocidos",
  "privacy.silenceCallsSub": "Las llamadas de personas que no son tus contactos no suenan. Aparecen como perdidas en Llamadas.",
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
  "chats.timerNote": "Se aplica a los chats que llegan nuevos a tu lista. Cada chat puede cambiar su propio temporizador desde su pantalla de info.",
  "chats.archive": "Archivo",
  "chats.keepArchived": "Mantener chats archivados",
  "chats.keepArchivedOn": "Los mensajes nuevos no los desarchivan",
  "chats.keepArchivedOff": "Los mensajes nuevos los traen de vuelta",
  "chats.links": "Enlaces",
  "chats.linkPreviews": "Vista previa de enlaces",
  "chats.linkPreviewsOn": "Tarjetas para los enlaces web en los chats",
  "chats.linkPreviewsOff": "Sin tarjetas, y no se consulta nada de los enlaces que envías",
  "chats.voiceTranscripts": "Transcripciones de mensajes de voz",
  "chats.voiceTranscriptsOn": "Los mensajes de voz se envían con una versión escrita.",
  "chats.voiceTranscriptsOff": "Los mensajes de voz se envían sin versión escrita.",
  "chats.voiceTranscriptsNote": "Chrome y Edge envían el audio a su servicio de voz para escribirlo, así que el texto viene de ese servicio. Otros navegadores no envían texto.",
  "chats.linkPreviewsNote": "Cuando envías un enlace, el servidor de Parley abre la página una vez para crear su tarjeta, así que el sitio ve al servidor, no a ti. Si lo desactivas, no se consulta nada de los enlaces que envías.",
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
  "notify.blocked": "Bloqueadas en los ajustes del sitio de tu navegador",
  "notify.closedUnsupported": "Este navegador no puede mostrar notificaciones con Parley cerrado",
  "notify.messages": "Mensajes",
  "notify.messagesSub": "Mensajes nuevos en chats individuales",
  "notify.groups": "Grupos",
  "notify.groupsSub": "Mensajes nuevos en grupos y anuncios",
  "notify.calls": "Llamadas",
  "notify.callsSub": "Llamadas de voz y video entrantes",
  "notify.previews": "Mostrar vista previa",
  "notify.previewsSub": "El texto del mensaje en la notificación",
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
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
  "storage.note": "Tus chats están en el servidor de Parley, así que aparecen en todos los dispositivos donde inicias sesión. Los estados desaparecen a las 24 horas. Los mensajes temporales siguen el ajuste de cada chat.",
  "storage.zipNote": "El ZIP contiene un archivo JSON con todo lo de tu cuenta, y las fotos, videos, notas de voz y documentos que puedes ver. Para borrarlo todo, elimina tu cuenta desde Cuenta.",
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
  "help.shortcutsSub": "Buscar, chat nuevo, archivados, enviar",
  "help.questions": "Preguntas frecuentes",
  "help.q1": "¿Cómo encuentro a alguien?",
  "help.a1": "Toca el botón de redactar en Chats y busca por nombre, usuario o número de teléfono. Alguien aparece solo si tiene una cuenta de Parley.",
  "help.q2": "¿Cómo creo un grupo?",
  "help.a2": "Toca el botón de redactar, elige Nuevo grupo, selecciona a las personas y ponle un nombre.",
  "help.q3": "¿Qué son las comunidades?",
  "help.a3": "Una comunidad tiene un canal de anuncios en el que solo publican sus admins, y los grupos que crean sus miembros. Únete a una desde Comunidades.",
  "help.q4": "¿Cómo funcionan las llamadas programadas?",
  "help.q5": "¿Cómo funcionan las llamadas grupales?",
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
  "privacy.seenNote": "Mis contactos son las personas con quienes chateaste o hablaste por llamada. Las personas que bloqueas no ven nada de esto.",
  "privacy.everyoneSub": "Cualquiera en Parley",
  "privacy.contactsSub": "Personas con quienes chateaste o hablaste",
  "privacy.hiddenSub": "Oculto para todos",
  "privacy.noAddSub": "Nadie puede añadirte",
  "privacy.photoNote": "Quien no pueda ver tu foto verá tus iniciales.",
  "privacy.blockedTitle": "Bloqueados",
  "privacy.blockedNote": "Las personas bloqueadas no pueden escribirte ni llamarte, ni ver tu última vez, tu foto o tu info.",
  "privacy.howToBlock": "Para bloquear a alguien, abre la info de su chat.",
  "privacy.unblock": "Desbloquear",
  "privacy.unblockName": "Desbloquear a {name}",
  "notify.style": "Cómo se ven las notificaciones",
  "notify.reactions": "Reacciones",
  "notify.reactionsSub": "Cuando alguien reacciona a tu mensaje",
  "chats.callLog": "Historial de llamadas",
  "chats.callLogNote": "Los registros de llamadas más antiguos que esto se borran, igual que los mensajes temporales. Una llamada perdida sigue apareciendo en su chat hasta que desaparezcan sus mensajes.",
  "chats.callLogOff": "El historial de llamadas se guarda hasta que lo borres",
  "chats.callLogOn": "Los registros de llamadas se borran después de {length}",
  "chats.fullQuality": "Enviar fotos en calidad completa",
  "chats.fullQualitySub": "Las fotos conservan su tamaño y su detalle",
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
  "clockOff": "El reloj de tu dispositivo va {minutes} minutos desfasado, así que las horas de los mensajes que envías pueden ser incorrectas. Activa la fecha y la hora automáticas en los ajustes del dispositivo.",
  "home.invite": "Invita a un amigo",
  "home.inviteSub": "Envía a alguien el enlace de Parley",
  "home.inviteText": "Únete a mí en Parley",
  "help.feedbackSub": "Cuéntale al equipo qué funciona y qué no",
  "help.privacy": "Política de privacidad",
  "help.privacySub": "Cómo Parley trata tus datos",
  "storage.sent": "Enviado",
  "storage.received": "Recibido",
  "storage.mediaSent": "Fotos, vídeos, notas de voz y archivos enviados",
  "storage.mediaReceived": "Fotos, vídeos, notas de voz y archivos recibidos",
  "storage.lessData": "Usar menos datos en las llamadas",
  "storage.lessDataOn": "Menor calidad, menos datos",
  "storage.lessDataOff": "Calidad completa",
  "storage.lessDataNote": "Reduce la calidad de imagen y sonido de las llamadas para gastar menos datos móviles. Se aplica desde tu próxima llamada.",
  "storage.usage": "Uso de red",
  "storage.usageNote": "Lo que este navegador ha enviado y recibido desde el {date}. Las llamadas no se cuentan: su sonido e imagen van directamente entre dispositivos.",
  "storage.resetUsage": "Restablecer contadores",
  "privacy.protectIp": "Proteger la dirección IP en llamadas",
  "privacy.protectIpSub": "Tus llamadas pasan por el servidor de retransmisión de Parley, así que las personas a las que llamas no pueden ver tu dirección IP. La calidad de la llamada puede ser un poco menor.",
  "privacy.cameraEffects": "Permitir efectos de cámara",
  "privacy.cameraEffectsSub": "Filtros y fondos para tu cámara en las videollamadas. Si lo desactivas, se oculta el botón de efectos.",
  "privacy.callFiltering": "Llamadas de desconocidos",
  "privacy.callFilteringNote": "Los desconocidos son las personas que no están en tus contactos. Las llamadas de tus contactos siempre suenan.",
  "privacy.filterNever": "Sonar como siempre",
  "privacy.filterNeverSub": "Suenan las llamadas de cualquiera que pueda llamarte.",
  "privacy.filterAsk": "Preguntar por qué llaman",
  "privacy.filterAskSub": "Se les pide que digan quiénes son y por qué llaman. Verás sus palabras cuando suene y decidirás si respondes.",
  "help.setupSub": "Tu nombre y foto, los chats que quieres traer y los avisos",
  "help.a4": "Abre Llamadas y toca Programar, o toca Programar en la info de alguien. Elige con quién, un día y una hora. Parley te avisa cinco minutos antes, y la llamada empieza desde su tarjeta en Próximas.",
  "help.a5": "Toca el botón de llamada en un grupo. Una llamada de voz o videollamada suena para todos los del grupo que estén disponibles; un chat de voz no le suena a nadie y los demás se unen cuando quieren. Cualquiera del grupo puede unirse a una llamada en curso desde el banner de la parte superior del chat. Hasta 16 personas.",
  "locked.note": "El bloqueo de chat mantiene los chats fuera de la vista en tus pantallas, y sus notificaciones no muestran nombres ni texto. Los chats bloqueados están cifrados de extremo a extremo como cualquier otro chat; el PIN solo los oculta en este dispositivo.",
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

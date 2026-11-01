import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const es: Translation<typeof en> = {
  "scam.title": "Ten cuidado con este chat",
  "scam.body": "{name} no está en tus contactos, y algunos de sus mensajes parecen una estafa. No compartas códigos ni PIN, y no envíes dinero.",
  "scam.block": "Bloquear",
  "scam.report": "Reportar",
  "scam.trust": "Confiar en este chat",
  gone: "Este chat ya no está",
  "goneText": "Puede que se haya eliminado o que el enlace sea incorrecto. Tus otros chats están en la lista.",
  label: "Chat con {name}",
  blocked: "Bloqueado",
  tapForInfo: "Toca para ver la información",
  channelSubtitle_one: "{count} miembro · Avisos",
  channelSubtitle_other: "{count} miembros · Avisos",
  noLongerIn: "Ya no estás en este grupo",
  justYou: "Solo tú",
  typingNames_one: "{names} está escribiendo",
  typingNames_other: "{names} están escribiendo",
  typingNamed: "{name} está escribiendo",
  typingSomeone: "Alguien está escribiendo",
  recordingNames_one: "{names} está grabando audio",
  recordingNames_other: "{names} están grabando audio",
  moreOptions: "Más opciones",
  youBlocked: "Bloqueaste a {name}.",
  unblock: "Desbloquear",
  adminsOnlyChannel: "Solo los administradores pueden publicar en este canal.",
  adminsOnlySend: "Solo los administradores pueden enviar mensajes",
  clearBody: "Los mensajes se eliminan de tu copia de este chat. El chat sigue en tu lista.",
  edited: "Editado",
  forwarded: "Reenviado",
  someone: "Alguien",
  statusQuote: "{name} · Estado",
  unreadDivider_one: "{count} mensaje no leído",
  unreadDivider_other: "{count} mensajes no leídos",
  deleteMany_one: "¿Eliminar {count} mensaje?",
  deleteMany_other: "¿Eliminar {count} mensajes?",
  "call.video": "Videollamada",
  "call.voice": "Llamada de voz",
  "search.inChat": "Buscar en el chat",
  "search.placeholder": "Buscar en este chat",
  "search.found_one": "{count} resultado",
  "search.found_other": "{count} resultados",
  "search.close": "Cerrar búsqueda",
  "search.none": "Ningún mensaje coincide.",
  "select.cancel": "Cancelar selección",
  "pinned.go": "Ir al mensaje fijado",
  "pinned.one": "Mensaje fijado",
  "pinned.many_one": "Fijados · {count} mensaje",
  "pinned.many_other": "Fijados · {count} mensajes",
  "pinSheet.title": "Fijar mensaje",
  "pinSheet.day": "Durante 24 horas",
  "pinSheet.week": "Durante 7 días",
  "pinSheet.month": "Durante 30 días",
  "pinSheet.note": "Se mantiene arriba en el chat durante el tiempo que elijas.",
  "pinSheet.full": "Este chat ya tiene {count} mensajes fijados. Primero desfija uno.",
  "scheduled.edit": "Editar la llamada programada",
  "scheduled.today": "Llamada hoy a las {time}",
  "scheduled.tomorrow": "Llamada mañana a las {time}",
  "scheduled.on": "Llamada el {day} a las {time}",
  "scheduled.video": "video",
  "scheduled.voice": "voz",
  "intro.channel": "En este canal solo publican los administradores.",
  "intro.self": "Solo tú puedes leer lo que escribes aquí.",
  "intro.disappearing": "Desaparecen después de {length}",
  "export.deleted": "(eliminado)",
  "forward.title": "Reenviar a",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Reenviado",
  "forward.done_other": "{count} mensajes reenviados",
  "forward.partial_one": "{count} reenviado. Los mensajes de ver una vez y las ubicaciones en tiempo real no se pueden reenviar.",
  "forward.partial_other": "{count} reenviados. Los mensajes de ver una vez y las ubicaciones en tiempo real no se pueden reenviar.",
  "forward.none": "Los mensajes de ver una vez y las ubicaciones en tiempo real no se pueden reenviar.",
  "react.bar": "Reaccionar al mensaje",
  "react.with": "Reaccionar con {emoji}",
  "react.open": "Reaccionar",
  "msg.reply": "Responder",
  "msg.forward": "Reenviar",
  "msg.saveToFiles": "Guardar en mis archivos",
  "msg.star": "Destacar",
  "msg.unstar": "Quitar de destacados",
  "msg.pin": "Fijar",
  "msg.unpin": "Dejar de fijar",
  "msg.select": "Seleccionar",
  "msg.edit": "Editar",
  "msg.info": "Info. del mensaje",
  "msg.deleteForMe": "Eliminar para mí",
  "msg.deleteForEveryone": "Eliminar para todos",
  "msg.options": "Opciones del mensaje",
  "preview.deleted": "Se eliminó este mensaje",
  "preview.photo": "Foto",
  "preview.photos_one": "{count} foto",
  "preview.photos_other": "{count} fotos",
  "preview.video": "Video",
  "preview.document": "Documento",
  "preview.voice": "Mensaje de voz",
  "preview.voiceLength": "Mensaje de voz · {seconds} s",
  "preview.contact": "Contacto",
  "preview.contactNamed": "Contacto · {name}",
  "preview.poll": "Encuesta",
  "preview.event": "Evento",
  "preview.eventNamed": "Evento · {title}",
  "preview.pollNamed": "Encuesta · {question}",
  "preview.location": "Ubicación",
  "preview.live": "Ubicación en tiempo real",
  "preview.liveEnded": "Terminó la ubicación en tiempo real",
  "preview.sticker": "Sticker",
  "preview.message": "Mensaje",
  "waiting": "Esperando este mensaje. Puede tardar un poco.",
  "askAgain": "Pedir de nuevo",
  "askedAgain": "Pedido de nuevo. Llegará cuando su dispositivo esté en línea.",
  "askAgainFailed": "Este mensaje no se puede volver a pedir desde aquí.",
  "event.new": "Nuevo evento",
  "event.send": "Enviar evento",
  "event.title": "Nombre del evento",
  "event.place": "Lugar (opcional)",
  "event.going": "Asisto",
  "event.maybe": "Quizás",
  "event.cantGo": "No puedo",
  "event.goingNames": "Asisten: {names}",
  "doc.pages_one": "{count} página",
  "doc.pages_other": "{count} páginas",
  "doc.download": "Descargar",
  "contact.unavailable": "Contacto no disponible",
  "contact.message": "Enviar mensaje",
  "poll.single": "Elige una opción",
  "poll.multi": "Elige una o más",
  "poll.votes_one": "{count} voto",
  "poll.votes_other": "{count} votos",
  "poll.new": "Nueva encuesta",
  "poll.send": "Enviar encuesta",
  "schedule.menu": "Programar mensaje",
  "schedule.title": "Programar mensaje",
  "schedule.quickHour": "En una hora",
  "schedule.quickEvening": "Esta noche",
  "schedule.quickMorning": "Mañana por la mañana",
  "schedule.date": "Fecha",
  "schedule.time": "Hora",
  "schedule.note": "Parley lo enviará a la hora que elijas, aunque hayas cerrado la app.",
  "schedule.typeFirst": "Escribe tu mensaje primero y luego prográmalo.",
  "schedule.booked": "Se enviará el {when}.",
  "schedule.barTitle": "Programados",
  "schedule.sendsAt": "Se envía el {when}",
  "schedule.hidden": "Mensaje programado",
  "schedule.sendNow": "Enviar ahora",
  "schedule.cancel": "Cancelar",
  "poll.question": "Haz una pregunta",
  "poll.option": "Opción {n}",
  "poll.removeOption": "Quitar opción",
  "poll.addOption": "Añadir opción",
  "poll.multiple": "Permitir varias respuestas",
  "voice.play": "Reproducir mensaje de voz",
  "voice.pause": "Pausar mensaje de voz",
  "voice.yours": "Tu mensaje de voz",
  "voice.transcript": "Transcripción",
  "voice.theirs": "Un mensaje de voz",
  "voice.record": "Grabar un mensaje de voz",
  "voice.recording": "Grabando…",
  "voice.cancel": "Cancelar grabación",
  "voice.send": "Enviar mensaje de voz",
  "send.notSent": "No enviado",
  "send.retry": "Reintentar",
  "send.cancel": "Cancelar subida",
  "send.progress": "Enviando, {percent}",
  "voice.holdHint": "Mantén pulsado para grabar y suelta para enviar",
  "voice.slideCancel": "Desliza para cancelar",
  "voice.lockHint": "Desliza hacia arriba para bloquear",
  "voice.stop": "Detener y escuchar",
  "voice.delete": "Eliminar grabación",
  "voice.playRecording": "Reproducir grabación",
  "voice.pauseRecording": "Pausar grabación",
  "voice.locked": "Grabando. Envíalo cuando termines.",
  "voice.cancelled": "Grabación eliminada",
  "voice.level": "Nivel de sonido",
  "mention.message": "Enviar un mensaje a {name}",
  "mention.everyone": "Todos en este grupo",
  "mention.list": "Mencionar a alguien",
  "composer.placeholder": "Mensaje",
  "composer.editPlaceholder": "Editar mensaje",
  "composer.editing": "Editando mensaje",
  "composer.emoji": "Emojis y stickers",
  "composer.attach": "Adjuntar",
  "composer.closeAttach": "Cerrar adjuntos",
  "composer.send": "Enviar",
  "composer.saveEdit": "Guardar cambios",
  "composer.exited": "Ya no puedes enviar mensajes a este grupo.",
  "location.current": "Mi ubicación actual",
  "location.openMaps": "Abrir en Mapas",
  "location.liveUntil": "En tiempo real hasta las {time}",
  "location.updated": "Actualizada a las {time}",
  "location.lastUpdated": "Última actualización: {time}",
  "location.stop": "Dejar de compartir",
  "location.share": "Compartir ubicación",
  "location.blockedTitle": "El acceso a la ubicación está bloqueado",
  "location.unavailableTitle": "Tu ubicación no está disponible",
  "location.blockedBody": "Este navegador no deja que Parley vea dónde estás. Permite la ubicación para este sitio en los ajustes del navegador y vuelve a intentarlo.",
  "location.unavailableBody": "Este dispositivo no pudo averiguar dónde estás. Comprueba que la ubicación esté activada y vuelve a intentarlo.",
  "location.finding": "Buscando dónde estás…",
  "location.sendCurrent": "Enviar tu ubicación actual",
  "location.accuracy": "Precisión de {distance}",
  "location.waiting": "Esperando tu posición",
  "location.shareLive": "Compartir ubicación en tiempo real",
  "location.liveHint": "Se actualiza aquí cada 15 segundos más o menos mientras Parley esté abierto en este dispositivo.",
  "location.liveFor": "Compartir ubicación en tiempo real durante",
  "emoji.smileys": "Caritas",
  "emoji.gestures": "Gestos",
  "emoji.hearts": "Corazones",
  "emoji.food": "Comida",
  "emoji.nature": "Naturaleza",
  "emoji.travel": "Viajes",
  "emoji.gifs": "GIF",
  "emoji.stickers": "Stickers",
  "emoji.insert": "Insertar {emoji}",
  "emoji.tab": "Emojis",
  "emoji.search": "Buscar emojis",
  "emoji.recent": "Usados recientemente",
  "emoji.activities": "Actividades",
  "emoji.objects": "Objetos",
  "emoji.noResults": "Ningún emoji coincide con «{query}»",
  "emoji.searchNote": "Busca por los nombres en inglés",
  "emoji.skinTone": "Tono de piel",
  "emoji.tone0": "Predeterminado",
  "emoji.tone1": "Claro",
  "emoji.tone2": "Medio claro",
  "emoji.tone3": "Medio",
  "emoji.tone4": "Medio oscuro",
  "emoji.tone5": "Oscuro",
  "composer.keyboard": "Mostrar teclado",
  "gif.search": "Buscar GIF",
  "gif.none": "No se encontraron GIF.",
  "gif.send": "Enviar este GIF",
  "gif.powered": "Con la tecnología de GIPHY",
  "contactSheet.title": "Compartir contacto",
  "contactSheet.search": "Buscar por nombre, usuario o número",
  "contactSheet.contacts": "Contactos",
  "contactSheet.noMatch": "Todavía nadie coincide con eso.",
  "contactSheet.empty": "Tus contactos aparecen aquí cuando hayas chateado o hablado por teléfono con alguien.",
  "wallpaper.title": "Tema del chat",
  "wallpaper.applied": "Se aplicó el tema {name}",
  "wallpaper.chatOnly": "Los temas solo se aplican a este chat.",
  "wallpaper.defaultHint": "Se usa en los chats que no tienen un tema propio.",
  "wallpaper.default": "Predeterminado",
  "wallpaper.paper": "Papel",
  "wallpaper.dusk": "Ocaso",
  "wallpaper.ocean": "Océano",
  "wallpaper.ember": "Brasa",
  "wallpaper.moss": "Musgo",
  "background.label": "Fondo: {name}",
  "disappearing.title": "Mensajes temporales",
  "disappearing.off": "Desactivados",
  "disappearing.offHint": "Los mensajes se quedan hasta que los elimines",
  "disappearing.dayHint": "Los mensajes desaparecen después de un día",
  "disappearing.weekHint": "Los mensajes desaparecen después de una semana",
  "disappearing.monthsHint": "Los mensajes desaparecen después de tres meses",
  "disappearing.note": "Los mensajes nuevos siguen este ajuste. Los que ya existen no cambian.",
  "disappearing.offToast": "Mensajes temporales desactivados",
  "disappearing.onToast": "Los mensajes desaparecen después de {length}",
  "info.sent": "Enviado",
  "info.sending": "Enviando",
  "info.delivered": "Entregado",
  "info.notDelivered": "Aún no se entregó",
  "info.read": "Leído",
  "info.notRead": "Aún no se leyó",
  "info.sentToGroup_one": "Enviado a {count} persona más de este grupo.",
  "info.sentToGroup_other": "Enviado a {count} personas más de este grupo.",
  "info.sentToChannel_one": "Enviado a {count} persona más de este canal.",
  "info.sentToChannel_other": "Enviado a {count} personas más de este canal.",
  "preview.deletedYou": "Eliminaste este mensaje",
  deleteOne: "¿Eliminar mensaje?",
  scrollDown: "Ir al mensaje más reciente",
  "messages": "Mensajes",
  newBelow_one: "{count} mensaje nuevo",
  newBelow_other: "{count} mensajes nuevos",
  "react.more": "Más reacciones",
  "react.title": "Reacciones",
  "react.all": "Todas {count}",
  "react.tapToRemove": "Toca para quitarla",
  "react.summary_one": "{count} reacción. Ver quién reaccionó",
  "react.summary_other": "{count} reacciones. Ver quién reaccionó",
  "voice.speed": "Velocidad de reproducción {speed}",
  "voice.position": "Posición en el mensaje de voz",
  "doc.open": "Abrir {name}",
  "poll.viewVotes": "Ver votos",
  "poll.noVotes": "Sin votos",
  "reply.label": "En respuesta a {name}: {text}",
  "reply.labelYou": "En respuesta a tu mensaje: {text}",
  "contact.saveName": "Guardar a {name} en tus contactos",
  "pinned.of": "Mensaje fijado {index} de {total}",
  "pinned.all": "Mensajes fijados",
  "pinned.until": "Fijado hasta {when}",
  "tray.remove": "Quitar esta foto",
  "tray.photo": "Foto {index} de {total}",
  "tray.previous": "Foto anterior",
  "tray.next": "Foto siguiente",
  "tray.show": "Ver la foto {index} de {total}",
  "tray.add": "Añadir fotos",
  "tray.caption": "Añade un comentario",
  "contactSheet.unpick": "Quitar a {name}",
  "contactSheet.send_one": "Enviar contacto",
  "contactSheet.send_other": "Enviar {count} contactos",
  "contactSheet.pick": "Elige a quién compartir",
  "schedule.actionAt": "Programar para {when}",
  "schedule.prevMonth": "Mes anterior",
  "schedule.nextMonth": "Mes siguiente",
  "schedule.hour": "Hora",
  "schedule.minute": "Minuto",
  "schedule.period": "a. m. o p. m.",
  "info.noTime": "Hora no registrada",
  "msg.privately": "Enviar mensaje en privado",
  "recordingVideoNames_one": "{names} está grabando video",
  "recordingVideoNames_other": "{names} están grabando video",
  "preview.videoNote": "Mensaje de video",
  "videoNote.record": "Grabar un mensaje de video",
  "videoNote.holdHint": "Mantén pulsado para grabar video y suelta para enviar",
  "videoNote.switchToVideo": "Cambiar a mensaje de video",
  "videoNote.switchToVoice": "Cambiar a mensaje de voz",
  "videoNote.send": "Enviar mensaje de video",
  "videoNote.flip": "Cambiar cámara",
  "videoNote.camera": "Vista previa de la cámara",
  "videoNote.time": "Tiempo de grabación",
  "videoNote.locked": "Grabando un mensaje de video. Envíalo cuando termines.",
  "videoNote.hold": "Grabando un mensaje de video. Suelta para enviar.",
  "videoNote.limitSent": "Los mensajes de video pueden durar hasta 1 minuto, así que se envió el tuyo.",
  "videoNote.play": "Reproducir mensaje de video",
  "videoNote.pause": "Pausar mensaje de video",
  "videoNote.length": "Mensaje de video · {length}",
  "videoNote.load": "Cargar mensaje de video",
  "videoNote.muted": "Reproduciendo sin sonido",
  "videoNote.yours": "Tu mensaje de video",
  "videoNote.theirs": "Un mensaje de video",
  "intro.encrypted": "Los mensajes y las llamadas están cifrados de extremo a extremo. Solo las personas de este chat pueden leerlos, escucharlos o compartirlos.",
  "intro.learnMore": "Más información",
  "intro.encryptedGroup": "Los mensajes y las llamadas están cifrados de extremo a extremo. Solo las personas de este grupo pueden leerlos, escucharlos o compartirlos.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Elige una hora que aún no haya pasado.",
  "wallpaper.doodles": "Garabatos",
  "wallpaper.sage": "Salvia",
  "wallpaper.mint": "Menta",
  "wallpaper.sky": "Cielo",
  "wallpaper.iris": "Iris",
  "wallpaper.lavender": "Lavanda",
  "wallpaper.blush": "Rubor",
  "wallpaper.peach": "Durazno",
  "wallpaper.butter": "Mantequilla",
  "sticker.search": "Buscar stickers",
  "sticker.searchNote": "Busca por los nombres de los stickers",
  "sticker.noResults": "Ningún sticker coincide con «{query}»",
  "sticker.sections": "Paquetes de stickers",
  "sticker.recent": "Recientes",
  "sticker.favourites": "Favoritos",
  "sticker.yours": "Tus stickers",
  "sticker.create": "Crear",
  "sticker.createLabel": "Crear un sticker a partir de una foto",
  "sticker.sendNamed": "Enviar sticker: {name}",
  "sticker.addFavourite": "Añadir a favoritos",
  "sticker.removeFavourite": "Quitar de favoritos",
  "sticker.favourited": "Añadido a stickers favoritos",
  "sticker.unfavourited": "Quitado de stickers favoritos",
  "sticker.favouriteFailed": "No se pudo guardar ese sticker en este dispositivo.",
  "sticker.delete": "Eliminar sticker",
  "sticker.deleted": "Sticker eliminado",
  "sticker.credit": "Stickers animados de Noto Emoji de Google, con licencia CC BY 4.0",
  "stickerMaker.title": "Nuevo sticker",
  "stickerMaker.preview": "Así se verá tu sticker",
  "stickerMaker.hint": "Arrastra la foto para colocarla. Pellizca o usa el control deslizante para hacer zoom.",
  "stickerMaker.zoom": "Zoom",
  "stickerMaker.zoomIn": "Acercar",
  "stickerMaker.zoomOut": "Alejar",
  "stickerMaker.shape": "Forma del sticker",
  "stickerMaker.rounded": "Redondeado",
  "stickerMaker.cutOut": "Recortar persona",
  "stickerMaker.cutting": "Buscando a la persona…",
  "stickerMaker.noPerson": "No hay nadie que recortar en esta foto, así que el sticker queda redondeado.",
  "stickerMaker.cutFailed": "El recorte no está disponible en este dispositivo, así que el sticker queda redondeado.",
  "stickerMaker.outline": "Contorno blanco",
  "stickerMaker.send": "Enviar sticker",
  "sticker.sendPicture": "Enviar este sticker",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
};

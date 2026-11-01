import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const ca: Translation<typeof en> = {
  "scam.title": "Vagi amb aquest xat",
  "scam.body": "{name} no és als seus contactes, i alguns dels seus missatges semblen una estafa. No comparteixi codis ni PIN, i no enviï diners.",
  "scam.block": "Bloqueja",
  "scam.report": "Informa",
  "scam.trust": "Confia en aquest xat",
  gone: "Aquest xat ja no és aquí",
  "goneText": "Potser s’ha eliminat, o l’enllaç pot ser incorrecte. Els seus altres xats són a la llista.",
  label: "Xat amb {name}",
  blocked: "Bloquejat",
  tapForInfo: "Toqui per veure la informació",
  channelSubtitle_one: "{count} membre · Anuncis",
  channelSubtitle_other: "{count} membres · Anuncis",
  noLongerIn: "Ja no és en aquest grup",
  justYou: "Només vostè",
  typingNames_one: "{names} està escrivint",
  typingNames_other: "{names} estan escrivint",
  typingNamed: "{name} està escrivint",
  typingSomeone: "Algú està escrivint",
  recordingNames_one: "{names} està gravant àudio",
  recordingNames_other: "{names} estan gravant àudio",
  moreOptions: "Més opcions",
  youBlocked: "Ha bloquejat {name}.",
  unblock: "Desbloqueja",
  adminsOnlyChannel: "Només els administradors poden publicar en aquest canal.",
  adminsOnlySend: "Només els administradors poden enviar missatges",
  clearBody: "Els missatges s’eliminen de la seva còpia d’aquest xat. El xat es queda a la seva llista.",
  edited: "Editat",
  forwarded: "Reenviat",
  someone: "Algú",
  statusQuote: "{name} · Estat",
  unreadDivider_one: "{count} missatge no llegit",
  unreadDivider_other: "{count} missatges no llegits",
  deleteMany_one: "Vol eliminar {count} missatge?",
  deleteMany_other: "Vol eliminar {count} missatges?",
  "call.video": "Videotrucada",
  "call.voice": "Trucada de veu",
  "search.inChat": "Cerca al xat",
  "search.placeholder": "Cerca en aquest xat",
  "search.found_one": "{count} trobat",
  "search.found_other": "{count} trobats",
  "search.close": "Tanca la cerca",
  "search.none": "Cap missatge coincideix.",
  "select.cancel": "Cancel·la la selecció",
  "pinned.go": "Vés al missatge fixat",
  "pinned.one": "Missatge fixat",
  "pinned.many_one": "Fixat · {count} missatge",
  "pinned.many_other": "Fixat · {count} missatges",
  "pinSheet.title": "Fixa el missatge",
  "pinSheet.day": "Durant 24 hores",
  "pinSheet.week": "Durant 7 dies",
  "pinSheet.month": "Durant 30 dies",
  "pinSheet.note": "Es manté a la part superior del xat durant el temps que triï.",
  "pinSheet.full": "Aquest xat ja té {count} missatges fixats. Desfixi’n un primer.",
  "scheduled.edit": "Edita la trucada programada",
  "scheduled.today": "Trucada avui a les {time}",
  "scheduled.tomorrow": "Trucada demà a les {time}",
  "scheduled.on": "Trucada el {day} a les {time}",
  "scheduled.video": "vídeo",
  "scheduled.voice": "veu",
  "intro.channel": "Només els administradors publiquen en aquest canal.",
  "intro.self": "Només vostè pot llegir el que escriu aquí.",
  "intro.disappearing": "Desapareix després de {length}",
  "export.deleted": "(eliminat)",
  "forward.title": "Reenvia a",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Reenviat",
  "forward.done_other": "{count} missatges reenviats",
  "forward.partial_one": "S’ha reenviat {count}. Els missatges de visualització única i les ubicacions en directe no es poden reenviar.",
  "forward.partial_other": "S’han reenviat {count}. Els missatges de visualització única i les ubicacions en directe no es poden reenviar.",
  "forward.none": "Els missatges de visualització única i les ubicacions en directe no es poden reenviar.",
  "react.bar": "Reacciona al missatge",
  "react.with": "Reacciona amb {emoji}",
  "react.open": "Reacciona",
  "msg.reply": "Respon",
  "msg.forward": "Reenvia",
  "msg.saveToFiles": "Desar als meus fitxers",
  "msg.star": "Marca amb estrella",
  "msg.unstar": "Treu l’estrella",
  "msg.pin": "Fixa",
  "msg.unpin": "Desfixa",
  "msg.select": "Selecciona",
  "msg.edit": "Edita",
  "msg.info": "Informació del missatge",
  "msg.deleteForMe": "Elimina per a mi",
  "msg.deleteForEveryone": "Elimina per a tothom",
  "msg.options": "Opcions del missatge",
  "preview.deleted": "Aquest missatge s’ha eliminat",
  "preview.photo": "Foto",
  "preview.photos_one": "{count} foto",
  "preview.photos_other": "{count} fotos",
  "preview.video": "Vídeo",
  "preview.document": "Document",
  "preview.voice": "Missatge de veu",
  "preview.voiceLength": "Missatge de veu · {seconds} s",
  "preview.contact": "Contacte",
  "preview.contactNamed": "Contacte · {name}",
  "preview.poll": "Enquesta",
  "preview.event": "Esdeveniment",
  "preview.eventNamed": "Esdeveniment · {title}",
  "preview.pollNamed": "Enquesta · {question}",
  "preview.location": "Ubicació",
  "preview.live": "Ubicació en directe",
  "preview.liveEnded": "La ubicació en directe ha acabat",
  "preview.sticker": "Adhesiu",
  "preview.message": "Missatge",
  "waiting": "S’espera aquest missatge. Pot trigar una estona.",
  "askAgain": "Torna a demanar",
  "askedAgain": "S’ha tornat a demanar. Arribarà quan el seu dispositiu estigui en línia.",
  "askAgainFailed": "Aquest missatge no es pot tornar a demanar des d’aquí.",
  "event.new": "Esdeveniment nou",
  "event.send": "Envia l’esdeveniment",
  "event.title": "Nom de l’esdeveniment",
  "event.place": "Lloc (opcional)",
  "event.going": "Hi aniré",
  "event.maybe": "Potser",
  "event.cantGo": "No hi puc anar",
  "event.goingNames": "Hi van: {names}",
  "doc.pages_one": "{count} pàgina",
  "doc.pages_other": "{count} pàgines",
  "doc.download": "Descarrega",
  "contact.unavailable": "Contacte no disponible",
  "contact.message": "Missatge",
  "poll.single": "Triï-ne una",
  "poll.multi": "Triï-ne una o més",
  "poll.votes_one": "{count} vot",
  "poll.votes_other": "{count} vots",
  "poll.new": "Enquesta nova",
  "poll.send": "Envia l’enquesta",
  "schedule.menu": "Programa un missatge",
  "schedule.title": "Programa un missatge",
  "schedule.quickHour": "D’aquí a una hora",
  "schedule.quickEvening": "Aquesta tarda",
  "schedule.quickMorning": "Demà al matí",
  "schedule.date": "Data",
  "schedule.time": "Hora",
  "schedule.note": "Parley l’envia a l’hora que triï, encara que hagi tancat l’aplicació.",
  "schedule.typeFirst": "Primer escrigui el seu missatge, i després programi’l.",
  "schedule.booked": "S’enviarà {when}.",
  "schedule.barTitle": "Programat",
  "schedule.sendsAt": "S’envia {when}",
  "schedule.hidden": "Missatge programat",
  "schedule.sendNow": "Envia ara",
  "schedule.cancel": "Cancel·la",
  "poll.question": "Faci una pregunta",
  "poll.option": "Opció {n}",
  "poll.removeOption": "Elimina l’opció",
  "poll.addOption": "Afegeix una opció",
  "poll.multiple": "Permet diverses respostes",
  "voice.play": "Reprodueix el missatge de veu",
  "voice.pause": "Atura el missatge de veu",
  "voice.yours": "El seu missatge de veu",
  "voice.transcript": "Transcripció",
  "voice.theirs": "Un missatge de veu",
  "voice.record": "Grava un missatge de veu",
  "voice.recording": "Gravant…",
  "voice.cancel": "Cancel·la la gravació",
  "voice.send": "Envia el missatge de veu",
  "send.notSent": "No enviat",
  "send.retry": "Torna a provar",
  "send.cancel": "Cancel·la la pujada",
  "send.progress": "Enviant, {percent}",
  "voice.holdHint": "Mantingui premut per gravar, i deixi anar per enviar",
  "voice.slideCancel": "Llisqui per cancel·lar",
  "voice.lockHint": "Llisqui cap amunt per bloquejar",
  "voice.stop": "Atura i escolta",
  "voice.delete": "Elimina la gravació",
  "voice.playRecording": "Reprodueix la gravació",
  "voice.pauseRecording": "Atura la gravació",
  "voice.locked": "Gravant. Envii-la quan hagi acabat.",
  "voice.cancelled": "Gravació eliminada",
  "voice.level": "Nivell de so",
  "mention.message": "Envia un missatge a {name}",
  "mention.everyone": "Tothom d’aquest grup",
  "mention.list": "Menciona algú",
  "composer.placeholder": "Missatge",
  "composer.editPlaceholder": "Edita el missatge",
  "composer.editing": "Editant el missatge",
  "composer.emoji": "Emojis i adhesius",
  "composer.attach": "Adjunta",
  "composer.closeAttach": "Tanca els adjunts",
  "composer.send": "Envia",
  "composer.saveEdit": "Desa l’edició",
  "composer.exited": "Ja no pot enviar missatges a aquest grup.",
  "location.current": "La meva ubicació actual",
  "location.openMaps": "Obre a Mapes",
  "location.liveUntil": "En directe fins a les {time}",
  "location.updated": "Actualitzada a les {time}",
  "location.lastUpdated": "Última actualització a les {time}",
  "location.stop": "Atura la compartició",
  "location.share": "Comparteix la ubicació",
  "location.blockedTitle": "L’accés a la ubicació està bloquejat",
  "location.unavailableTitle": "La seva ubicació no està disponible",
  "location.blockedBody": "Aquest navegador no permet que Parley vegi on és. Permeti la ubicació per a aquest lloc a la configuració del navegador, i després torni-ho a provar.",
  "location.unavailableBody": "Aquest dispositiu no ha pogut saber on és. Comprovi que la ubicació estigui activada, i després torni-ho a provar.",
  "location.finding": "Cercant on és…",
  "location.sendCurrent": "Envia la seva ubicació actual",
  "location.accuracy": "Precisió de {distance}",
  "location.waiting": "Esperant la seva posició",
  "location.shareLive": "Comparteix la ubicació en directe",
  "location.liveHint": "S’actualitza aquí aproximadament cada 15 segons mentre Parley estigui obert en aquest dispositiu.",
  "location.liveFor": "Comparteix la ubicació en directe durant",
  "emoji.smileys": "Cares",
  "emoji.gestures": "Gestos",
  "emoji.hearts": "Cors",
  "emoji.food": "Menjar",
  "emoji.nature": "Natura",
  "emoji.travel": "Viatges",
  "emoji.gifs": "GIF",
  "emoji.stickers": "Adhesius",
  "emoji.insert": "Insereix {emoji}",
  "emoji.tab": "Emoji",
  "emoji.search": "Cerca emojis",
  "emoji.recent": "Usats recentment",
  "emoji.activities": "Activitats",
  "emoji.objects": "Objectes",
  "emoji.noResults": "Cap emoji coincideix amb “{query}”",
  "emoji.searchNote": "Cerca pels noms en anglès",
  "emoji.skinTone": "To de pell",
  "emoji.tone0": "Per defecte",
  "emoji.tone1": "Clar",
  "emoji.tone2": "Mig clar",
  "emoji.tone3": "Mitjà",
  "emoji.tone4": "Mig fosc",
  "emoji.tone5": "Fosc",
  "composer.keyboard": "Mostra el teclat",
  "gif.search": "Cerca GIF",
  "gif.none": "No s’ha trobat cap GIF.",
  "gif.send": "Envia aquest GIF",
  "gif.powered": "Amb tecnologia de GIPHY",
  "contactSheet.title": "Comparteix el contacte",
  "contactSheet.search": "Cerca pel nom, el nom d’usuari o el número",
  "contactSheet.contacts": "Contactes",
  "contactSheet.noMatch": "Encara no coincideix ningú.",
  "contactSheet.empty": "Els seus contactes apareixen aquí quan hagi xatejat o trucat a algú.",
  "wallpaper.title": "Tema del xat",
  "wallpaper.applied": "S’ha aplicat {name}",
  "wallpaper.chatOnly": "Els temes del xat només s’apliquen a aquest xat.",
  "wallpaper.defaultHint": "S’utilitza per als xats sense tema propi.",
  "wallpaper.default": "Per defecte",
  "wallpaper.paper": "Paper",
  "wallpaper.dusk": "Crepuscle",
  "wallpaper.ocean": "Oceà",
  "wallpaper.ember": "Brasa",
  "wallpaper.moss": "Molsa",
  "background.label": "Fons {name}",
  "disappearing.title": "Missatges que desapareixen",
  "disappearing.off": "Desactivat",
  "disappearing.offHint": "Els missatges es queden fins que els elimini",
  "disappearing.dayHint": "Els missatges desapareixen després d’un dia",
  "disappearing.weekHint": "Els missatges desapareixen després d’una setmana",
  "disappearing.monthsHint": "Els missatges desapareixen després de tres mesos",
  "disappearing.note": "Els missatges nous segueixen aquesta configuració. Els missatges existents no es veuen afectats.",
  "disappearing.offToast": "Missatges que desapareixen desactivats",
  "disappearing.onToast": "Els missatges desapareixen després de {length}",
  "info.sent": "Enviat",
  "info.sending": "Enviant",
  "info.delivered": "Lliurat",
  "info.notDelivered": "Encara no lliurat",
  "info.read": "Llegit",
  "info.notRead": "Encara no llegit",
  "info.sentToGroup_one": "Enviat a {count} altra persona d’aquest grup.",
  "info.sentToGroup_other": "Enviat a {count} altres persones d’aquest grup.",
  "info.sentToChannel_one": "Enviat a {count} altra persona d’aquest canal.",
  "info.sentToChannel_other": "Enviat a {count} altres persones d’aquest canal.",
  "preview.deletedYou": "Ha eliminat aquest missatge",
  deleteOne: "Vol eliminar el missatge?",
  scrollDown: "Vés al missatge més recent",
  "messages": "Missatges",
  newBelow_one: "{count} missatge nou",
  newBelow_other: "{count} missatges nous",
  "react.more": "Més reaccions",
  "react.title": "Reaccions",
  "react.all": "Totes {count}",
  "react.tapToRemove": "Toqui per eliminar",
  "react.summary_one": "{count} reacció. Mostra qui ha reaccionat",
  "react.summary_other": "{count} reaccions. Mostra qui ha reaccionat",
  "voice.speed": "Velocitat de reproducció {speed}",
  "voice.position": "Posició del missatge de veu",
  "doc.open": "Obre {name}",
  "poll.viewVotes": "Mostra els vots",
  "poll.noVotes": "Cap vot",
  "reply.label": "En resposta a {name}: {text}",
  "reply.labelYou": "En resposta al seu missatge: {text}",
  "contact.saveName": "Desa {name} als seus contactes",
  "pinned.of": "Missatge fixat {index} de {total}",
  "pinned.all": "Missatges fixats",
  "pinned.until": "Fixat fins a les {when}",
  "tray.remove": "Elimina aquesta foto",
  "tray.photo": "Foto {index} de {total}",
  "tray.previous": "Foto anterior",
  "tray.next": "Foto següent",
  "tray.show": "Mostra la foto {index} de {total}",
  "tray.add": "Afegeix fotos",
  "tray.caption": "Afegeix un peu de foto",
  "contactSheet.unpick": "Elimina {name}",
  "contactSheet.send_one": "Envia el contacte",
  "contactSheet.send_other": "Envia {count} contactes",
  "contactSheet.pick": "Triï a qui compartir",
  "schedule.actionAt": "Programa per a {when}",
  "schedule.prevMonth": "Mes anterior",
  "schedule.nextMonth": "Mes següent",
  "schedule.hour": "Hora",
  "schedule.minute": "Minut",
  "schedule.period": "AM o PM",
  "info.noTime": "Hora no registrada",
  "msg.privately": "Envia un missatge en privat",
  "recordingVideoNames_one": "{names} està gravant vídeo",
  "recordingVideoNames_other": "{names} estan gravant vídeo",
  "preview.videoNote": "Missatge de vídeo",
  "videoNote.record": "Grava un missatge de vídeo",
  "videoNote.holdHint": "Mantingui premut per gravar vídeo, i deixi anar per enviar",
  "videoNote.switchToVideo": "Canvia a missatge de vídeo",
  "videoNote.switchToVoice": "Canvia a missatge de veu",
  "videoNote.send": "Envia el missatge de vídeo",
  "videoNote.flip": "Canvia de càmera",
  "videoNote.camera": "Previsualització de la càmera",
  "videoNote.time": "Temps gravat",
  "videoNote.locked": "Gravant un missatge de vídeo. Enviï’l quan hagi acabat.",
  "videoNote.hold": "Gravant un missatge de vídeo. Deixi anar per enviar-lo.",
  "videoNote.limitSent": "Els missatges de vídeo poden durar fins a 1 minut, així que s’ha enviat el seu.",
  "videoNote.play": "Reprodueix el missatge de vídeo",
  "videoNote.pause": "Atura el missatge de vídeo",
  "videoNote.length": "Missatge de vídeo · {length}",
  "videoNote.load": "Carrega el missatge de vídeo",
  "videoNote.muted": "Es reprodueix sense so",
  "videoNote.yours": "El seu missatge de vídeo",
  "videoNote.theirs": "Un missatge de vídeo",
  "intro.encrypted": "Els missatges i les trucades estan xifrats d’extrem a extrem. Només les persones d’aquest xat els poden llegir, escoltar o compartir.",
  "intro.learnMore": "Més informació",
  "intro.encryptedGroup": "Els missatges i les trucades estan xifrats d’extrem a extrem. Només les persones d’aquest grup els poden llegir, escoltar o compartir.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Triï una hora que encara no hagi passat.",
  "wallpaper.doodles": "Gargots",
  "wallpaper.sage": "Sàlvia",
  "wallpaper.mint": "Menta",
  "wallpaper.sky": "Cel",
  "wallpaper.iris": "Iris",
  "wallpaper.lavender": "Lavanda",
  "wallpaper.blush": "Rosa pàl·lid",
  "wallpaper.peach": "Préssec",
  "wallpaper.butter": "Mantega",
  "sticker.search": "Cerca adhesius",
  "sticker.searchNote": "Cerca pels noms dels adhesius",
  "sticker.noResults": "Cap adhesiu coincideix amb “{query}”",
  "sticker.sections": "Paquets d’adhesius",
  "sticker.recent": "Recents",
  "sticker.favourites": "Preferits",
  "sticker.yours": "Els seus adhesius",
  "sticker.create": "Crea",
  "sticker.createLabel": "Crea un adhesiu a partir d’una foto",
  "sticker.sendNamed": "Envia l’adhesiu: {name}",
  "sticker.addFavourite": "Afegeix a preferits",
  "sticker.removeFavourite": "Treu de preferits",
  "sticker.favourited": "S’ha afegit als adhesius preferits",
  "sticker.unfavourited": "S’ha tret dels adhesius preferits",
  "sticker.favouriteFailed": "No s’ha pogut desar aquest adhesiu en aquest dispositiu.",
  "sticker.delete": "Elimina l’adhesiu",
  "sticker.deleted": "S’ha eliminat l’adhesiu",
  "sticker.credit": "Adhesius animats de Noto Emoji de Google, amb llicència CC BY 4.0",
  "stickerMaker.title": "Adhesiu nou",
  "stickerMaker.preview": "Així es veurà el seu adhesiu",
  "stickerMaker.hint": "Arrossegui la foto per col·locar-la. Pessigui o faci servir el control lliscant per ampliar.",
  "stickerMaker.zoom": "Zoom",
  "stickerMaker.zoomIn": "Apropa",
  "stickerMaker.zoomOut": "Allunya",
  "stickerMaker.shape": "Forma de l’adhesiu",
  "stickerMaker.rounded": "Arrodonit",
  "stickerMaker.cutOut": "Retalla la persona",
  "stickerMaker.cutting": "Cercant la persona…",
  "stickerMaker.noPerson": "En aquesta foto no hi ha ningú per retallar, així que l’adhesiu queda arrodonit.",
  "stickerMaker.cutFailed": "El retall no està disponible en aquest dispositiu, així que l’adhesiu queda arrodonit.",
  "stickerMaker.outline": "Contorn blanc",
  "stickerMaker.send": "Envia l’adhesiu",
  "sticker.sendPicture": "Envia aquest adhesiu",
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
  "pinSheet.always": "Until I unpin it", // en
  "pinned.noEnd": "Until someone unpins it", // en
  "poll.ends": "Voting closes", // en
  "poll.end.never": "Never", // en
  "poll.end.hour": "In 1 hour", // en
  "poll.end.day": "In 24 hours", // en
  "poll.end.threeDays": "In 3 days", // en
  "poll.end.week": "In 7 days", // en
  "poll.endsAt": "{choice} · Closes {when}", // en
  "poll.closed": "Voting closed", // en
  "keyChanged": "{name}’s safety number changed. Tap to check it.", // en
};

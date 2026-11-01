import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

// An open chat: header, messages, the composer, attach and emoji pickers, message menus, selection, pins,
// message info (thread.tsx, messages.tsx, composer.tsx, pickers.tsx, message-info.tsx). "preview.*" are the
// one-word stand-ins for a message (Photo, Voice message…) that the chat list, quotes and pins share.

export const sl: Translation<typeof en> = {
  "scam.title": "Bodite previdni s tem klepetom",
  "scam.body": "{name} ni med vašimi stiki, nekatera njihova sporočila pa so videti kot goljufija. Ne delite kod ali PIN-ov in ne pošiljajte denarja.",
  "scam.block": "Blokirati",
  "scam.report": "Prijaviti",
  "scam.trust": "Zaupati temu klepetu",
  gone: "Ta klepet ni več tukaj",
  "goneText": "Morda je bil izbrisan ali pa je povezava napačna. Vaši drugi klepeti so na seznamu.",
  label: "Klepet z {name}",
  blocked: "Blokirano",
  tapForInfo: "Dotaknite se za podatke",
  channelSubtitle_one: "{count} član · Objave",
  channelSubtitle_two: "{count} člana · Objave",
  channelSubtitle_few: "{count} člani · Objave",
  channelSubtitle_other: "{count} članov · Objave",
  noLongerIn: "Niste več v tej skupini",
  justYou: "Samo vi",
  typingNames_one: "{names} tipka",
  typingNames_two: "{names} tipkata",
  typingNames_few: "{names} tipkajo",
  typingNames_other: "{names} tipkajo",
  typingNamed: "{name} tipka",
  typingSomeone: "Nekdo tipka",
  recordingNames_one: "{names} snema zvok",
  recordingNames_two: "{names} snemata zvok",
  recordingNames_few: "{names} snemajo zvok",
  recordingNames_other: "{names} snemajo zvok",
  moreOptions: "Več možnosti",
  youBlocked: "Blokirali ste osebo {name}.",
  unblock: "Odblokirati",
  adminsOnlyChannel: "V tem kanalu lahko objavljajo le skrbniki.",
  adminsOnlySend: "Sporočila lahko pošiljajo le skrbniki",
  clearBody: "Sporočila bodo odstranjena iz vaše kopije tega klepeta. Klepet ostane na vašem seznamu.",
  edited: "Urejeno",
  forwarded: "Posredovano",
  someone: "Nekdo",
  statusQuote: "{name} · Stanje",
  unreadDivider_one: "{count} neprebrano sporočilo",
  unreadDivider_two: "{count} neprebrani sporočili",
  unreadDivider_few: "{count} neprebrana sporočila",
  unreadDivider_other: "{count} neprebranih sporočil",
  deleteMany_one: "Ali želite izbrisati {count} sporočilo?",
  deleteMany_two: "Ali želite izbrisati {count} sporočili?",
  deleteMany_few: "Ali želite izbrisati {count} sporočila?",
  deleteMany_other: "Ali želite izbrisati {count} sporočil?",
  "call.video": "Videoklic",
  "call.voice": "Glasovni klic",
  "search.inChat": "Iskanje v klepetu",
  "search.placeholder": "Iščite v tem klepetu",
  "search.found_one": "Najdeno: {count}",
  "search.found_two": "Najdeno: {count}",
  "search.found_few": "Najdeno: {count}",
  "search.found_other": "Najdeno: {count}",
  "search.close": "Zapri iskanje",
  "search.none": "Nobeno sporočilo se ne ujema.",
  "select.cancel": "Preklicati izbor",
  "pinned.go": "Pojdi na pripeto sporočilo",
  "pinned.one": "Pripeto sporočilo",
  "pinned.many_one": "Pripeto · {count} sporočilo",
  "pinned.many_two": "Pripeto · {count} sporočili",
  "pinned.many_few": "Pripeto · {count} sporočila",
  "pinned.many_other": "Pripeto · {count} sporočil",
  "pinSheet.title": "Pripeti sporočilo",
  "pinSheet.day": "Za 24 ur",
  "pinSheet.week": "Za 7 dni",
  "pinSheet.month": "Za 30 dni",
  "pinSheet.note": "Ostane na vrhu klepeta za izbrani čas.",
  "pinSheet.full": "Ta klepet že ima {count} pripeta sporočila. Najprej odpnite enega.",
  "scheduled.edit": "Uredite načrtovani klic",
  "scheduled.today": "Klic danes ob {time}",
  "scheduled.tomorrow": "Klic jutri ob {time}",
  "scheduled.on": "Klic v {day} ob {time}",
  "scheduled.video": "Videoklic",
  "scheduled.voice": "Glasovni klic",
  "intro.channel": "V tem kanalu objavljajo le skrbniki.",
  "intro.self": "Samo vi lahko berete, kar tukaj napišete.",
  "intro.disappearing": "Izginejo po {length}",
  "export.deleted": "(izbrisano)",
  "forward.title": "Posreduj v",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Posredovano",
  "forward.done_two": "Posredovali ste {count} sporočili.",
  "forward.done_few": "Posredovali ste {count} sporočila.",
  "forward.done_other": "Posredovali ste {count} sporočil.",
  "forward.partial_one": "Posredovano: {count}. Sporočil za pogled enkrat in živih lokacij ni mogoče posredovati.",
  "forward.partial_two": "Posredovano: {count}. Sporočil za pogled enkrat in živih lokacij ni mogoče posredovati.",
  "forward.partial_few": "Posredovano: {count}. Sporočil za pogled enkrat in živih lokacij ni mogoče posredovati.",
  "forward.partial_other": "Posredovano: {count}. Sporočil za pogled enkrat in živih lokacij ni mogoče posredovati.",
  "forward.none": "Sporočil za pogled enkrat in živih lokacij ni mogoče posredovati.",
  "react.bar": "Odzovi se na sporočilo",
  "react.with": "Odzovi se z {emoji}",
  "react.open": "Odziv",
  "msg.reply": "Odgovoriti",
  "msg.forward": "Posredovati",
  "msg.saveToFiles": "Shrani v moje datoteke",
  "msg.star": "Označiti z zvezdico",
  "msg.unstar": "Odstraniti zvezdico",
  "msg.pin": "Pripeti",
  "msg.unpin": "Odpeti",
  "msg.select": "Izbrati",
  "msg.edit": "Urediti",
  "msg.info": "Podatki o sporočilu",
  "msg.deleteForMe": "Izbrisati zame",
  "msg.deleteForEveryone": "Izbrisati za vse",
  "msg.options": "Možnosti sporočila",
  "preview.deleted": "To sporočilo je bilo izbrisano",
  "preview.photo": "Fotografija",
  "preview.photos_one": "{count} fotografija",
  "preview.photos_two": "{count} fotografiji",
  "preview.photos_few": "{count} fotografije",
  "preview.photos_other": "{count} fotografij",
  "preview.video": "Video",
  "preview.document": "Dokument",
  "preview.voice": "Glasovno sporočilo",
  "preview.voiceLength": "Glasovno sporočilo · {seconds} s",
  "preview.contact": "Stik",
  "preview.contactNamed": "Stik · {name}",
  "preview.poll": "Anketa",
  "preview.event": "Dogodek",
  "preview.eventNamed": "Dogodek · {title}",
  "preview.pollNamed": "Anketa · {question}",
  "preview.location": "Lokacija",
  "preview.live": "Živa lokacija",
  "preview.liveEnded": "Živa lokacija je končana",
  "preview.sticker": "Nalepka",
  "preview.message": "Sporočilo",
  waiting: "Čakam na to sporočilo. To lahko traja nekaj časa.",
  askAgain: "Ponovno zahtevati",
  askedAgain: "Ponovno zahtevano. Sporočilo prispe, ko je njihova naprava na spletu.",
  askAgainFailed: "Tega sporočila odtod ni mogoče ponovno zahtevati.",
  "event.new": "Nov dogodek",
  "event.send": "Poslati dogodek",
  "event.title": "Ime dogodka",
  "event.place": "Kraj (neobvezno)",
  "event.going": "Pridem",
  "event.maybe": "Morda",
  "event.cantGo": "Ne morem",
  "event.goingNames": "Pridejo: {names}",
  "doc.pages_one": "{count} stran",
  "doc.pages_two": "{count} strani",
  "doc.pages_few": "{count} strani",
  "doc.pages_other": "{count} strani",
  "doc.download": "Prenesti",
  "contact.unavailable": "Stik ni na voljo",
  "contact.message": "Sporočilo",
  "poll.single": "Izberite eno",
  "poll.multi": "Izberite eno ali več",
  "poll.votes_one": "{count} glas",
  "poll.votes_two": "{count} glasova",
  "poll.votes_few": "{count} glasovi",
  "poll.votes_other": "{count} glasov",
  "poll.new": "Nova anketa",
  "poll.send": "Poslati anketo",
  "schedule.menu": "Načrtuj sporočilo",
  "schedule.title": "Načrtuj sporočilo",
  "schedule.quickHour": "Čez eno uro",
  "schedule.quickEvening": "Zvečer",
  "schedule.quickMorning": "Jutri zjutraj",
  "schedule.date": "Datum",
  "schedule.time": "Čas",
  "schedule.note": "Parley ga pošlje ob izbranem času, tudi če ste aplikacijo zaprli.",
  "schedule.typeFirst": "Najprej vpišite sporočilo, nato ga načrtujte.",
  "schedule.booked": "Poslano bo {when}.",
  "schedule.barTitle": "Načrtovano",
  "schedule.sendsAt": "Pošlje se {when}",
  "schedule.hidden": "Načrtovano sporočilo",
  "schedule.sendNow": "Poslati zdaj",
  "schedule.cancel": "Preklicati",
  "poll.question": "Postavite vprašanje",
  "poll.option": "Možnost {n}",
  "poll.removeOption": "Odstraniti možnost",
  "poll.addOption": "Dodati možnost",
  "poll.multiple": "Dovoliti več odgovorov",
  "voice.play": "Predvajati glasovno sporočilo",
  "voice.pause": "Ustaviti glasovno sporočilo",
  "voice.yours": "Vaše glasovno sporočilo",
  "voice.transcript": "Prepis",
  "voice.theirs": "Glasovno sporočilo",
  "voice.record": "Posneti glasovno sporočilo",
  "voice.recording": "Snemanje…",
  "voice.cancel": "Preklicati snemanje",
  "voice.send": "Poslati glasovno sporočilo",
  "send.notSent": "Ni poslano",
  "send.retry": "Poskusiti znova",
  "send.cancel": "Preklicati nalaganje",
  "send.progress": "Pošiljanje, {percent}",
  "voice.holdHint": "Pridržite za snemanje, spustite za pošiljanje",
  "voice.slideCancel": "Povlecite za preklic",
  "voice.lockHint": "Povlecite navzgor za zaklepanje",
  "voice.stop": "Ustaviti in poslušati",
  "voice.delete": "Izbrisati posnetek",
  "voice.playRecording": "Predvajati posnetek",
  "voice.pauseRecording": "Ustaviti posnetek",
  "voice.locked": "Snemanje. Pošljite ga, ko končate.",
  "voice.cancelled": "Posnetek je izbrisan",
  "voice.level": "Glasnost zvoka",
  "mention.message": "Sporočilo osebi {name}",
  "mention.everyone": "Vsi v tej skupini",
  "mention.list": "Omenite nekoga",
  "composer.placeholder": "Sporočilo",
  "composer.editPlaceholder": "Uredite sporočilo",
  "composer.editing": "Urejanje sporočila",
  "composer.emoji": "Emotikoni in nalepke",
  "composer.attach": "Priložiti",
  "composer.closeAttach": "Zapri priloge",
  "composer.send": "Poslati",
  "composer.saveEdit": "Shraniti urejanje",
  "composer.exited": "V to skupino ne morete več pošiljati sporočil.",
  "location.current": "Moja trenutna lokacija",
  "location.openMaps": "Odpreti v Zemljevidih",
  "location.liveUntil": "Živo do {time}",
  "location.updated": "Posodobljeno {time}",
  "location.lastUpdated": "Zadnjič posodobljeno {time}",
  "location.stop": "Ustaviti deljenje",
  "location.share": "Deliti lokacijo",
  "location.blockedTitle": "Dostop do lokacije je blokiran",
  "location.unavailableTitle": "Vaša lokacija ni na voljo",
  "location.blockedBody": "Ta brskalnik Parleyju ne dovoli, da vidi, kje ste. Za to spletno mesto dovolite dostop do lokacije v nastavitvah brskalnika, nato poskusite znova.",
  "location.unavailableBody": "Ta naprava ni mogla ugotoviti, kje ste. Preverite, ali je lokacija vklopljena, nato poskusite znova.",
  "location.finding": "Iščem, kje ste…",
  "location.sendCurrent": "Poslati svojo trenutno lokacijo",
  "location.accuracy": "Natančno na {distance}",
  "location.waiting": "Čakam na vaš položaj",
  "location.shareLive": "Deliti živo lokacijo",
  "location.liveHint": "Tukaj se posodablja približno vsakih 15 sekund, medtem ko je Parley odprt na tej napravi.",
  "location.liveFor": "Deliti živo lokacijo za",
  "emoji.smileys": "Obrazi",
  "emoji.gestures": "Geste",
  "emoji.hearts": "Srca",
  "emoji.food": "Hrana",
  "emoji.nature": "Narava",
  "emoji.travel": "Potovanja",
  "emoji.gifs": "GIF-i",
  "emoji.stickers": "Nalepke",
  "emoji.insert": "Vstaviti {emoji}",
  "emoji.tab": "Emotikoni",
  "emoji.search": "Iščite emotikone",
  "emoji.recent": "Nedavno uporabljeni",
  "emoji.activities": "Dejavnosti",
  "emoji.objects": "Predmeti",
  "emoji.noResults": "Noben emotikon ne ustreza „{query}“",
  "emoji.searchNote": "Išče po angleških imenih",
  "emoji.skinTone": "Barva kože",
  "emoji.tone0": "Privzeta",
  "emoji.tone1": "Svetla",
  "emoji.tone2": "Srednje svetla",
  "emoji.tone3": "Srednja",
  "emoji.tone4": "Srednje temna",
  "emoji.tone5": "Temna",
  "composer.keyboard": "Pokazati tipkovnico",
  "gif.search": "Iščite GIF-e",
  "gif.none": "Ni najdenih GIF-ov.",
  "gif.send": "Poslati ta GIF",
  "gif.powered": "Omogoča GIPHY",
  "contactSheet.title": "Deli stik",
  "contactSheet.search": "Iščite po imenu, uporabniškem imenu ali številki",
  "contactSheet.contacts": "Stiki",
  "contactSheet.noMatch": "Nihče se še ne ujema.",
  "contactSheet.empty": "Vaši stiki se prikažejo tukaj, ko se pogovarjate ali pokličete nekoga.",
  "wallpaper.title": "Tema klepeta",
  "wallpaper.applied": "Uporabljena je tema: {name}",
  "wallpaper.chatOnly": "Teme klepeta veljajo samo za ta klepet.",
  "wallpaper.defaultHint": "Uporablja se za klepete brez lastne teme.",
  "wallpaper.default": "Privzeta",
  "wallpaper.paper": "Papir",
  "wallpaper.dusk": "Mrak",
  "wallpaper.ocean": "Morje",
  "wallpaper.ember": "Žerjavica",
  "wallpaper.moss": "Mah",
  "background.label": "Ozadje {name}",
  "disappearing.title": "Izginjajoča sporočila",
  "disappearing.off": "Izklopljeno",
  "disappearing.offHint": "Sporočila ostanejo, dokler jih ne izbrišete",
  "disappearing.dayHint": "Sporočila izginejo po enem dnevu",
  "disappearing.weekHint": "Sporočila izginejo po enem tednu",
  "disappearing.monthsHint": "Sporočila izginejo po treh mesecih",
  "disappearing.note": "Nova sporočila sledijo tej nastavitvi. Obstoječa sporočila se ne spremenijo.",
  "disappearing.offToast": "Izginjajoča sporočila so izklopljena",
  "disappearing.onToast": "Sporočila izginejo po {length}",
  "info.sent": "Poslano",
  "info.sending": "Pošiljanje",
  "info.delivered": "Dostavljeno",
  "info.notDelivered": "Še ni dostavljeno",
  "info.read": "Prebrano",
  "info.notRead": "Še ni prebrano",
  "info.sentToGroup_one": "Poslano {count} drugi osebi v tej skupini.",
  "info.sentToGroup_two": "Poslano {count} drugima osebama v tej skupini.",
  "info.sentToGroup_few": "Poslano {count} drugim osebam v tej skupini.",
  "info.sentToGroup_other": "Poslano {count} drugim osebam v tej skupini.",
  "info.sentToChannel_one": "Poslano {count} drugi osebi v tem kanalu.",
  "info.sentToChannel_two": "Poslano {count} drugima osebama v tem kanalu.",
  "info.sentToChannel_few": "Poslano {count} drugim osebam v tem kanalu.",
  "info.sentToChannel_other": "Poslano {count} drugim osebam v tem kanalu.",
  "preview.deletedYou": "Izbrisali ste to sporočilo",
  deleteOne: "Ali želite izbrisati sporočilo?",
  scrollDown: "Pojdi na najnovejše sporočilo",
  "messages": "Sporočila",
  newBelow_one: "{count} novo sporočilo",
  newBelow_two: "{count} novi sporočili",
  newBelow_few: "{count} nova sporočila",
  newBelow_other: "{count} novih sporočil",
  "react.more": "Več odzivov",
  "react.title": "Odzivi",
  "react.all": "Vsi ({count})",
  "react.tapToRemove": "Dotaknite se za odstranitev",
  "react.summary_one": "{count} odziv. Pokaži, kdo se je odzval",
  "react.summary_two": "{count} odziva. Pokaži, kdo se je odzval",
  "react.summary_few": "{count} odzivi. Pokaži, kdo se je odzval",
  "react.summary_other": "{count} odzivov. Pokaži, kdo se je odzval",
  "voice.speed": "Hitrost predvajanja {speed}",
  "voice.position": "Položaj glasovnega sporočila",
  "doc.open": "Odpreti {name}",
  "poll.viewVotes": "Oglejte si glasove",
  "poll.noVotes": "Brez glasov",
  "reply.label": "V odgovor osebi {name}: {text}",
  "reply.labelYou": "V odgovor na vaše sporočilo: {text}",
  "contact.saveName": "Shraniti {name} med stike",
  "pinned.of": "Pripeto sporočilo {index} od {total}",
  "pinned.all": "Pripeta sporočila",
  "pinned.until": "Pripeto do {when}",
  "tray.remove": "Odstraniti to fotografijo",
  "tray.photo": "Fotografija {index} od {total}",
  "tray.previous": "Prejšnja fotografija",
  "tray.next": "Naslednja fotografija",
  "tray.show": "Prikaz fotografije {index} od {total}",
  "tray.add": "Dodati fotografije",
  "tray.caption": "Dodajte napis",
  "contactSheet.unpick": "Odstraniti {name}",
  "contactSheet.send_one": "Poslati stik",
  "contactSheet.send_two": "Poslati {count} stika",
  "contactSheet.send_few": "Poslati {count} stike",
  "contactSheet.send_other": "Poslati {count} stikov",
  "contactSheet.pick": "Izberite, koga želite deliti",
  "schedule.actionAt": "Načrtuj za {when}",
  "schedule.prevMonth": "Prejšnji mesec",
  "schedule.nextMonth": "Naslednji mesec",
  "schedule.hour": "Ura",
  "schedule.minute": "Minuta",
  "schedule.period": "AM ali PM",
  "info.noTime": "Čas ni zabeležen",
  "msg.privately": "Pošlji zasebno sporočilo",
  "recordingVideoNames_one": "{names} snema video",
  "recordingVideoNames_other": "{names} snemajo video",
  "recordingVideoNames_few": "{names} snemajo video",
  "recordingVideoNames_two": "{names} snemata video",
  "preview.videoNote": "Videosporočilo",
  "videoNote.record": "Posneti videosporočilo",
  "videoNote.holdHint": "Pridržite za snemanje videa, spustite za pošiljanje",
  "videoNote.switchToVideo": "Preklopiti na videosporočilo",
  "videoNote.switchToVoice": "Preklopiti na glasovno sporočilo",
  "videoNote.send": "Poslati videosporočilo",
  "videoNote.flip": "Preklopiti kamero",
  "videoNote.camera": "Predogled kamere",
  "videoNote.time": "Čas snemanja",
  "videoNote.locked": "Snemanje videosporočila. Pošljite ga, ko končate.",
  "videoNote.hold": "Snemanje videosporočila. Spustite za pošiljanje.",
  "videoNote.limitSent": "Videosporočila so lahko dolga največ 1 minuto, zato je bilo vaše poslano.",
  "videoNote.play": "Predvajati videosporočilo",
  "videoNote.pause": "Ustaviti videosporočilo",
  "videoNote.length": "Videosporočilo · {length}",
  "videoNote.load": "Naložiti videosporočilo",
  "videoNote.muted": "Predvajanje brez zvoka",
  "videoNote.yours": "Vaše videosporočilo",
  "videoNote.theirs": "Videosporočilo",
  "intro.encrypted": "Sporočila in klici so šifrirani od konca do konca. Brati, poslušati ali deliti jih lahko samo osebe v tem klepetu.",
  "intro.learnMore": "Več o tem",
  "intro.encryptedGroup": "Sporočila in klici so šifrirani od konca do konca. Brati, poslušati ali deliti jih lahko samo osebe v tej skupini.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Izberite čas, ki še ni minil.",
  "wallpaper.doodles": "Čečkarije",
  "wallpaper.sage": "Žajbelj",
  "wallpaper.mint": "Meta",
  "wallpaper.sky": "Nebo",
  "wallpaper.iris": "Perunika",
  "wallpaper.lavender": "Sivka",
  "wallpaper.blush": "Rdečica",
  "wallpaper.peach": "Breskev",
  "wallpaper.butter": "Maslo",
  "sticker.search": "Iščite nalepke",
  "sticker.searchNote": "Išče po imenih nalepk",
  "sticker.noResults": "Nobena nalepka ne ustreza „{query}“",
  "sticker.sections": "Paketi nalepk",
  "sticker.recent": "Nedavne",
  "sticker.favourites": "Priljubljene",
  "sticker.yours": "Vaše nalepke",
  "sticker.create": "Ustvariti",
  "sticker.createLabel": "Narediti nalepko iz fotografije",
  "sticker.sendNamed": "Poslati nalepko: {name}",
  "sticker.addFavourite": "Dodati med priljubljene",
  "sticker.removeFavourite": "Odstraniti iz priljubljenih",
  "sticker.favourited": "Dodano med priljubljene nalepke",
  "sticker.unfavourited": "Odstranjeno iz priljubljenih nalepk",
  "sticker.favouriteFailed": "Te nalepke ni bilo mogoče shraniti v tej napravi.",
  "sticker.delete": "Izbrisati nalepko",
  "sticker.deleted": "Nalepka je izbrisana",
  "sticker.credit": "Animirane nalepke iz zbirke Noto Emoji podjetja Google, z licenco CC BY 4.0",
  "stickerMaker.title": "Nova nalepka",
  "stickerMaker.preview": "Tako bo videti vaša nalepka",
  "stickerMaker.hint": "Povlecite fotografijo, da jo postavite. Razmaknite ali stisnite prsta oziroma uporabite drsnik za povečavo.",
  "stickerMaker.zoom": "Povečava",
  "stickerMaker.zoomIn": "Povečati",
  "stickerMaker.zoomOut": "Pomanjšati",
  "stickerMaker.shape": "Oblika nalepke",
  "stickerMaker.rounded": "Zaobljena",
  "stickerMaker.cutOut": "Izrezati osebo",
  "stickerMaker.cutting": "Iščem osebo…",
  "stickerMaker.noPerson": "Na tej fotografiji ni nikogar za izrez, zato ostane zaobljena.",
  "stickerMaker.cutFailed": "Izrez v tej napravi ni na voljo, zato ostane zaobljena.",
  "stickerMaker.outline": "Bela obroba",
  "stickerMaker.send": "Poslati nalepko",
  "sticker.sendPicture": "Poslati to nalepko",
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

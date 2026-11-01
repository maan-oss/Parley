import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

// An open chat: header, messages, the composer, attach and emoji pickers, message menus, selection, pins,
// message info (thread.tsx, messages.tsx, composer.tsx, pickers.tsx, message-info.tsx). "preview.*" are the
// one-word stand-ins for a message (Photo, Voice message…) that the chat list, quotes and pins share.

export const hr: Translation<typeof en> = {
  "scam.title": "Budite oprezni s ovim razgovorom",
  "scam.body": "{name} nije među vašim kontaktima, a neke njihove poruke izgledaju kao prijevara. Nemojte dijeliti kodove ni PIN-ove i nemojte slati novac.",
  "scam.block": "Blokiraj",
  "scam.report": "Prijavi",
  "scam.trust": "Vjeruj ovom razgovoru",
  gone: "Ovaj razgovor više nije ovdje",
  goneText: "Možda je izbrisan ili je poveznica pogrešna. Vaši ostali razgovori su na popisu.",
  label: "Razgovor s {name}",
  blocked: "Blokirano",
  tapForInfo: "Dodirnite za informacije",
  channelSubtitle_one: "{count} član · Obavijesti",
  channelSubtitle_few: "{count} člana · Obavijesti",
  channelSubtitle_other: "{count} članova · Obavijesti",
  noLongerIn: "Više niste u ovoj grupi",
  justYou: "Samo vi",
  typingNames_one: "{names} tipka",
  typingNames_few: "{names} tipkaju",
  typingNames_other: "{names} tipkaju",
  typingNamed: "{name} tipka",
  typingSomeone: "Netko tipka",
  recordingNames_one: "{names} snima zvuk",
  recordingNames_few: "{names} snimaju zvuk",
  recordingNames_other: "{names} snimaju zvuk",
  moreOptions: "Više opcija",
  youBlocked: "Blokirali ste {name}.",
  unblock: "Deblokiraj",
  adminsOnlyChannel: "Samo administratori mogu objavljivati na ovom kanalu.",
  adminsOnlySend: "Samo administratori mogu slati poruke",
  clearBody: "Poruke se uklanjaju iz vaše kopije ovog razgovora. Razgovor ostaje na vašem popisu.",
  edited: "Uređeno",
  forwarded: "Proslijeđeno",
  someone: "Netko",
  statusQuote: "{name} · Status",
  unreadDivider_one: "{count} nepročitana poruka",
  unreadDivider_few: "{count} nepročitane poruke",
  unreadDivider_other: "{count} nepročitanih poruka",
  deleteMany_one: "Izbrisati {count} poruku?",
  deleteMany_few: "Izbrisati {count} poruke?",
  deleteMany_other: "Izbrisati {count} poruka?",
  "call.video": "Video poziv",
  "call.voice": "Glasovni poziv",
  "search.inChat": "Pretraži u razgovoru",
  "search.placeholder": "Pretraži ovaj razgovor",
  "search.found_one": "Pronađeno: {count}",
  "search.found_few": "Pronađeno: {count}",
  "search.found_other": "Pronađeno: {count}",
  "search.close": "Zatvori pretragu",
  "search.none": "Nema poruka koje odgovaraju.",
  "select.cancel": "Poništi odabir",
  "pinned.go": "Idi na prikvačenu poruku",
  "pinned.one": "Prikvačena poruka",
  "pinned.many_one": "Prikvačeno · {count} poruka",
  "pinned.many_few": "Prikvačeno · {count} poruke",
  "pinned.many_other": "Prikvačeno · {count} poruka",
  "pinSheet.title": "Prikvači poruku",
  "pinSheet.day": "24 sata",
  "pinSheet.week": "7 dana",
  "pinSheet.month": "30 dana",
  "pinSheet.note": "Ostaje na vrhu razgovora za vrijeme koje odaberete.",
  "pinSheet.full": "Ovaj razgovor već ima {count} prikvačene poruke. Prvo otkvačite jednu.",
  "scheduled.edit": "Uredi zakazani poziv",
  "scheduled.today": "Poziv danas u {time}",
  "scheduled.tomorrow": "Poziv sutra u {time}",
  "scheduled.on": "Poziv u {day} u {time}",
  "scheduled.video": "video",
  "scheduled.voice": "glasovni",
  "intro.channel": "Na ovom kanalu objavljuju samo administratori.",
  "intro.self": "Samo vi možete čitati što ovdje napišete.",
  "intro.disappearing": "Nestaje nakon {length}",
  "export.deleted": "(izbrisano)",
  "forward.title": "Proslijedi za",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Proslijeđeno",
  "forward.done_few": "Proslijeđeno {count} poruke",
  "forward.done_other": "Proslijeđeno {count} poruka",
  "forward.partial_one": "Proslijeđena je {count} poruka. Poruke za prikaz jednom i lokacije uživo ne mogu se proslijediti.",
  "forward.partial_few": "Proslijeđene su {count} poruke. Poruke za prikaz jednom i lokacije uživo ne mogu se proslijediti.",
  "forward.partial_other": "Proslijeđeno je {count} poruka. Poruke za prikaz jednom i lokacije uživo ne mogu se proslijediti.",
  "forward.none": "Poruke za prikaz jednom i lokacije uživo ne mogu se proslijediti.",
  "react.bar": "Reagiraj na poruku",
  "react.with": "Reagiraj s {emoji}",
  "react.open": "Reagiraj",
  "msg.reply": "Odgovori",
  "msg.forward": "Proslijedi",
  "msg.saveToFiles": "Spremi u moje datoteke",
  "msg.star": "Označi zvjezdicom",
  "msg.unstar": "Ukloni zvjezdicu",
  "msg.pin": "Prikvači",
  "msg.unpin": "Otkvači",
  "msg.select": "Odaberi",
  "msg.edit": "Uredi",
  "msg.info": "Podaci o poruci",
  "msg.deleteForMe": "Izbriši za mene",
  "msg.deleteForEveryone": "Izbriši za sve",
  "msg.options": "Opcije poruke",
  "preview.deleted": "Ova je poruka izbrisana",
  "preview.photo": "Fotografija",
  "preview.photos_one": "{count} fotografija",
  "preview.photos_few": "{count} fotografije",
  "preview.photos_other": "{count} fotografija",
  "preview.video": "Video",
  "preview.document": "Dokument",
  "preview.voice": "Glasovna poruka",
  "preview.voiceLength": "Glasovna poruka · {seconds} s",
  "preview.contact": "Kontakt",
  "preview.contactNamed": "Kontakt · {name}",
  "preview.poll": "Anketa",
  "preview.event": "Događaj",
  "preview.eventNamed": "Događaj · {title}",
  "preview.pollNamed": "Anketa · {question}",
  "preview.location": "Lokacija",
  "preview.live": "Lokacija uživo",
  "preview.liveEnded": "Lokacija uživo je završila",
  "preview.sticker": "Naljepnica",
  "preview.message": "Poruka",
  waiting: "Čeka se ova poruka. Može potrajati.",
  askAgain: "Zatraži ponovo",
  askedAgain: "Zatraženo ponovo. Stiže čim je njihov uređaj na mreži.",
  askAgainFailed: "Ta se poruka ne može ponovo zatražiti odavde.",
  "event.new": "Novi događaj",
  "event.send": "Pošalji događaj",
  "event.title": "Naziv događaja",
  "event.place": "Mjesto (nije obavezno)",
  "event.going": "Dolazim",
  "event.maybe": "Možda",
  "event.cantGo": "Ne mogu doći",
  "event.goingNames": "Dolaze: {names}",
  "doc.pages_one": "{count} stranica",
  "doc.pages_few": "{count} stranice",
  "doc.pages_other": "{count} stranica",
  "doc.download": "Preuzmi",
  "contact.unavailable": "Kontakt nije dostupan",
  "contact.message": "Poruka",
  "poll.single": "Odaberite jedan",
  "poll.multi": "Odaberite jedan ili više",
  "poll.votes_one": "{count} glas",
  "poll.votes_few": "{count} glasa",
  "poll.votes_other": "{count} glasova",
  "poll.new": "Nova anketa",
  "poll.send": "Pošalji anketu",
  "schedule.menu": "Zakaži poruku",
  "schedule.title": "Zakaži poruku",
  "schedule.quickHour": "Za sat vremena",
  "schedule.quickEvening": "Večeras",
  "schedule.quickMorning": "Sutra ujutro",
  "schedule.date": "Datum",
  "schedule.time": "Vrijeme",
  "schedule.note": "Parley je šalje u odabrano vrijeme, čak i ako ste zatvorili aplikaciju.",
  "schedule.typeFirst": "Prvo upišite poruku, zatim je zakažite.",
  "schedule.booked": "Bit će poslano {when}.",
  "schedule.barTitle": "Zakazano",
  "schedule.sendsAt": "Šalje se {when}",
  "schedule.hidden": "Zakazana poruka",
  "schedule.sendNow": "Pošalji odmah",
  "schedule.cancel": "Otkaži",
  "poll.question": "Postavite pitanje",
  "poll.option": "Opcija {n}",
  "poll.removeOption": "Ukloni opciju",
  "poll.addOption": "Dodaj opciju",
  "poll.multiple": "Dopusti više odgovora",
  "voice.play": "Pusti glasovnu poruku",
  "voice.pause": "Pauziraj glasovnu poruku",
  "voice.yours": "Vaša glasovna poruka",
  "voice.transcript": "Prijepis",
  "voice.theirs": "Glasovna poruka",
  "voice.record": "Snimi glasovnu poruku",
  "voice.recording": "Snimanje…",
  "voice.cancel": "Otkaži snimanje",
  "voice.send": "Pošalji glasovnu poruku",
  "send.notSent": "Nije poslano",
  "send.retry": "Pokušaj ponovo",
  "send.cancel": "Otkaži prijenos",
  "send.progress": "Slanje, {percent}",
  "voice.holdHint": "Držite za snimanje, otpustite za slanje",
  "voice.slideCancel": "Povucite za otkazivanje",
  "voice.lockHint": "Povucite gore za zaključavanje",
  "voice.stop": "Zaustavi i poslušaj",
  "voice.delete": "Izbriši snimku",
  "voice.playRecording": "Pusti snimku",
  "voice.pauseRecording": "Pauziraj snimku",
  "voice.locked": "Snimanje. Pošaljite je kad završite.",
  "voice.cancelled": "Snimka je izbrisana",
  "voice.level": "Razina zvuka",
  "mention.message": "Pošalji poruku: {name}",
  "mention.everyone": "Svi u ovoj grupi",
  "mention.list": "Spomeni nekoga",
  "composer.placeholder": "Poruka",
  "composer.editPlaceholder": "Uredi poruku",
  "composer.editing": "Uređivanje poruke",
  "composer.emoji": "Emoji i naljepnice",
  "composer.attach": "Priloži",
  "composer.closeAttach": "Zatvori priloge",
  "composer.send": "Pošalji",
  "composer.saveEdit": "Spremi uređivanje",
  "composer.exited": "Ne možete više slati poruke u ovu grupu.",
  "location.current": "Moja trenutna lokacija",
  "location.openMaps": "Otvori u Kartama",
  "location.liveUntil": "Uživo do {time}",
  "location.updated": "Ažurirano {time}",
  "location.lastUpdated": "Zadnje ažurirano {time}",
  "location.stop": "Prestani dijeliti",
  "location.share": "Podijeli lokaciju",
  "location.blockedTitle": "Pristup lokaciji je blokiran",
  "location.unavailableTitle": "Vaša lokacija nije dostupna",
  "location.blockedBody": "Ovaj preglednik ne dopušta Parleyju da vidi gdje ste. U postavkama preglednika dopustite lokaciju za ovu stranicu, zatim pokušajte ponovo.",
  "location.unavailableBody": "Ovaj uređaj nije mogao odrediti gdje ste. Provjerite je li lokacija uključena, zatim pokušajte ponovo.",
  "location.finding": "Traženje vaše lokacije…",
  "location.sendCurrent": "Pošalji svoju trenutnu lokaciju",
  "location.accuracy": "Točno na {distance}",
  "location.waiting": "Čeka se vaš položaj",
  "location.shareLive": "Podijeli lokaciju uživo",
  "location.liveHint": "Ažurira se ovdje otprilike svakih 15 sekundi dok je Parley otvoren na ovom uređaju.",
  "location.liveFor": "Podijeli lokaciju uživo na",
  "emoji.smileys": "Smajlići",
  "emoji.gestures": "Gestikulacije",
  "emoji.hearts": "Srca",
  "emoji.food": "Hrana",
  "emoji.nature": "Priroda",
  "emoji.travel": "Putovanja",
  "emoji.gifs": "GIF-ovi",
  "emoji.stickers": "Naljepnice",
  "emoji.insert": "Umetni {emoji}",
  "emoji.tab": "Emoji",
  "emoji.search": "Pretraži emoji",
  "emoji.recent": "Nedavno korišteni",
  "emoji.activities": "Aktivnosti",
  "emoji.objects": "Predmeti",
  "emoji.noResults": "Nema emojija za „{query}”",
  "emoji.searchNote": "Pretražuje engleske nazive",
  "emoji.skinTone": "Ton kože",
  "emoji.tone0": "Zadano",
  "emoji.tone1": "Svijetao",
  "emoji.tone2": "Srednje svijetao",
  "emoji.tone3": "Srednji",
  "emoji.tone4": "Srednje tamni",
  "emoji.tone5": "Taman",
  "composer.keyboard": "Prikaži tipkovnicu",
  "gif.search": "Pretraži GIF-ove",
  "gif.none": "Nema pronađenih GIF-ova.",
  "gif.send": "Pošalji ovaj GIF",
  "gif.powered": "Pokreće GIPHY",
  "contactSheet.title": "Podijeli kontakt",
  "contactSheet.search": "Pretraži po imenu, korisničkom imenu ili broju",
  "contactSheet.contacts": "Kontakti",
  "contactSheet.noMatch": "Još nitko ne odgovara.",
  "contactSheet.empty": "Vaši kontakti se pojavljuju ovdje čim s nekim razgovarate ili ga nazovete.",
  "wallpaper.title": "Tema razgovora",
  "wallpaper.applied": "Primijenjeno: {name}",
  "wallpaper.chatOnly": "Teme razgovora primjenjuju se samo na ovaj razgovor.",
  "wallpaper.defaultHint": "Koristi se za razgovore bez vlastite teme.",
  "wallpaper.default": "Zadano",
  "wallpaper.paper": "Papir",
  "wallpaper.dusk": "Sumrak",
  "wallpaper.ocean": "Ocean",
  "wallpaper.ember": "Žeravica",
  "wallpaper.moss": "Mahovina",
  "background.label": "Pozadina: {name}",
  "disappearing.title": "Nestajuće poruke",
  "disappearing.off": "Isključeno",
  "disappearing.offHint": "Poruke ostaju dok ih ne izbrišete",
  "disappearing.dayHint": "Poruke nestaju nakon jednog dana",
  "disappearing.weekHint": "Poruke nestaju nakon tjedan dana",
  "disappearing.monthsHint": "Poruke nestaju nakon tri mjeseca",
  "disappearing.note": "Nove poruke slijede ovu postavku. Postojeće poruke nisu zahvaćene.",
  "disappearing.offToast": "Nestajuće poruke su isključene",
  "disappearing.onToast": "Poruke nestaju nakon {length}",
  "info.sent": "Poslano",
  "info.sending": "Šalje se",
  "info.delivered": "Isporučeno",
  "info.notDelivered": "Još nije isporučeno",
  "info.read": "Pročitano",
  "info.notRead": "Još nije pročitano",
  "info.sentToGroup_one": "Poslano ostalima u ovoj grupi: {count}",
  "info.sentToGroup_other": "Poslano ostalima u ovoj grupi: {count}",
  "info.sentToChannel_one": "Poslano ostalima na ovom kanalu: {count}",
  "info.sentToChannel_other": "Poslano ostalima na ovom kanalu: {count}",
  "preview.deletedYou": "Izbrisali ste ovu poruku",
  deleteOne: "Izbrisati poruku?",
  scrollDown: "Idi na najnoviju poruku",
  messages: "Poruke",
  newBelow_one: "{count} nova poruka",
  newBelow_few: "{count} nove poruke",
  newBelow_other: "{count} novih poruka",
  "react.more": "Više reakcija",
  "react.title": "Reakcije",
  "react.all": "Sve {count}",
  "react.tapToRemove": "Dodirnite za uklanjanje",
  "react.summary_one": "{count} reakcija. Prikaži tko je reagirao",
  "react.summary_few": "{count} reakcije. Prikaži tko je reagirao",
  "react.summary_other": "{count} reakcija. Prikaži tko je reagirao",
  "voice.speed": "Brzina reprodukcije {speed}",
  "voice.position": "Položaj glasovne poruke",
  "doc.open": "Otvori {name}",
  "poll.viewVotes": "Pogledaj glasove",
  "poll.noVotes": "Nema glasova",
  "reply.label": "Kao odgovor za {name}: {text}",
  "reply.labelYou": "Kao odgovor na vašu poruku: {text}",
  "contact.saveName": "Spremi {name} u kontakte",
  "pinned.of": "Prikvačena poruka {index} od {total}",
  "pinned.all": "Prikvačene poruke",
  "pinned.until": "Prikvačeno do {when}",
  "tray.remove": "Ukloni ovu fotografiju",
  "tray.photo": "Fotografija {index} od {total}",
  "tray.previous": "Prethodna fotografija",
  "tray.next": "Sljedeća fotografija",
  "tray.show": "Prikaži fotografiju {index} od {total}",
  "tray.add": "Dodaj fotografije",
  "tray.caption": "Dodaj opis",
  "contactSheet.unpick": "Ukloni {name}",
  "contactSheet.send_one": "Pošalji kontakt",
  "contactSheet.send_few": "Pošalji {count} kontakta",
  "contactSheet.send_other": "Pošalji {count} kontakata",
  "contactSheet.pick": "Odaberite kome želite poslati",
  "schedule.actionAt": "Zakaži za {when}",
  "schedule.prevMonth": "Prethodni mjesec",
  "schedule.nextMonth": "Sljedeći mjesec",
  "schedule.hour": "Sat",
  "schedule.minute": "Minuta",
  "schedule.period": "AM ili PM",
  "info.noTime": "Vrijeme nije zabilježeno",
  "msg.privately": "Pošalji privatnu poruku",
  "recordingVideoNames_one": "{names} snima video",
  "recordingVideoNames_other": "{names} snimaju video",
  "recordingVideoNames_few": "{names} snimaju video",
  "preview.videoNote": "Video poruka",
  "videoNote.record": "Snimi video poruku",
  "videoNote.holdHint": "Držite za snimanje videa, otpustite za slanje",
  "videoNote.switchToVideo": "Prebaci na video poruku",
  "videoNote.switchToVoice": "Prebaci na glasovnu poruku",
  "videoNote.send": "Pošalji video poruku",
  "videoNote.flip": "Promijeni kameru",
  "videoNote.camera": "Pregled kamere",
  "videoNote.time": "Vrijeme snimanja",
  "videoNote.locked": "Snimanje video poruke. Pošaljite je kad završite.",
  "videoNote.hold": "Snimanje video poruke. Otpustite za slanje.",
  "videoNote.limitSent": "Video poruke mogu trajati najviše 1 minutu, pa je vaša poslana.",
  "videoNote.play": "Pusti video poruku",
  "videoNote.pause": "Pauziraj video poruku",
  "videoNote.length": "Video poruka · {length}",
  "videoNote.load": "Učitaj video poruku",
  "videoNote.muted": "Reprodukcija bez zvuka",
  "videoNote.yours": "Vaša video poruka",
  "videoNote.theirs": "Video poruka",
  "intro.encrypted": "Poruke i pozivi šifrirani su s kraja na kraj. Samo ih osobe u ovom razgovoru mogu čitati, slušati ili dijeliti.",
  "intro.learnMore": "Saznajte više",
  "intro.encryptedGroup": "Poruke i pozivi šifrirani su s kraja na kraj. Samo ih osobe u ovoj grupi mogu čitati, slušati ili dijeliti.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Odaberite vrijeme koje još nije prošlo.",
  "wallpaper.doodles": "Škrabotine",
  "wallpaper.sage": "Kadulja",
  "wallpaper.mint": "Menta",
  "wallpaper.sky": "Nebo",
  "wallpaper.iris": "Perunika",
  "wallpaper.lavender": "Lavanda",
  "wallpaper.blush": "Rumenilo",
  "wallpaper.peach": "Breskva",
  "wallpaper.butter": "Maslac",
  "sticker.search": "Pretraži naljepnice",
  "sticker.searchNote": "Pretražuje nazive naljepnica",
  "sticker.noResults": "Nema naljepnica za „{query}”",
  "sticker.sections": "Paketi naljepnica",
  "sticker.recent": "Nedavno",
  "sticker.favourites": "Favoriti",
  "sticker.yours": "Vaše naljepnice",
  "sticker.create": "Izradi",
  "sticker.createLabel": "Izradi naljepnicu od fotografije",
  "sticker.sendNamed": "Pošalji naljepnicu: {name}",
  "sticker.addFavourite": "Dodaj u favorite",
  "sticker.removeFavourite": "Ukloni iz favorita",
  "sticker.favourited": "Dodano u omiljene naljepnice",
  "sticker.unfavourited": "Uklonjeno iz omiljenih naljepnica",
  "sticker.favouriteFailed": "Ta se naljepnica nije mogla spremiti na ovom uređaju.",
  "sticker.delete": "Izbriši naljepnicu",
  "sticker.deleted": "Naljepnica je izbrisana",
  "sticker.credit": "Animirane naljepnice iz skupa Noto Emoji tvrtke Google, licenca CC BY 4.0",
  "stickerMaker.title": "Nova naljepnica",
  "stickerMaker.preview": "Ovako će izgledati vaša naljepnica",
  "stickerMaker.hint": "Povucite fotografiju da biste je smjestili. Za povećanje raširite prste ili upotrijebite klizač.",
  "stickerMaker.zoom": "Povećanje",
  "stickerMaker.zoomIn": "Povećaj",
  "stickerMaker.zoomOut": "Smanji",
  "stickerMaker.shape": "Oblik naljepnice",
  "stickerMaker.rounded": "Zaobljeno",
  "stickerMaker.cutOut": "Izreži osobu",
  "stickerMaker.cutting": "Traženje osobe…",
  "stickerMaker.noPerson": "Na ovoj fotografiji nema nikoga za izrezivanje pa naljepnica ostaje zaobljena.",
  "stickerMaker.cutFailed": "Izrezivanje nije dostupno na ovom uređaju pa naljepnica ostaje zaobljena.",
  "stickerMaker.outline": "Bijeli obrub",
  "stickerMaker.send": "Pošalji naljepnicu",
  "sticker.sendPicture": "Pošalji ovu naljepnicu",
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

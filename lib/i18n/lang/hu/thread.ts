import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const hu: Translation<typeof en> = {
  "scam.title": "Legyen óvatos ezzel a csevegéssel",
  "scam.body": "{name} nincs a névjegyei között, és néhány üzenete csalásnak tűnik. Ne ossza meg a kódjait vagy PIN-kódjait, és ne küldjön pénzt.",
  "scam.block": "Letiltás",
  "scam.report": "Jelentés",
  "scam.trust": "Csevegés megbízhatónak jelölése",
  gone: "Ez a csevegés már nincs itt",
  "goneText": "Lehet, hogy törölték, vagy a hivatkozás hibás. A többi csevegése a listában található.",
  label: "Csevegés: {name}",
  blocked: "Letiltva",
  tapForInfo: "Koppintson az adatokért",
  channelSubtitle_one: "{count} tag · Közlemények",
  channelSubtitle_other: "{count} tag · Közlemények",
  noLongerIn: "Már nem tagja ennek a csoportnak",
  justYou: "Csak Ön",
  typingNames_one: "{names} gépel",
  typingNames_other: "{names} gépelnek",
  typingNamed: "{name} gépel",
  typingSomeone: "Valaki gépel",
  recordingNames_one: "{names} hangot rögzít",
  recordingNames_other: "{names} hangot rögzítenek",
  moreOptions: "További lehetőségek",
  youBlocked: "Ön letiltotta: {name}.",
  unblock: "Letiltás feloldása",
  adminsOnlyChannel: "Ebbe a csatornába csak adminisztrátorok írhatnak.",
  adminsOnlySend: "Csak adminisztrátorok küldhetnek üzeneteket",
  clearBody: "Az üzenetek törlődnek a csevegés Ön által látható példányából. A csevegés megmarad a listájában.",
  edited: "Szerkesztve",
  forwarded: "Továbbítva",
  someone: "Valaki",
  statusQuote: "{name} · Állapot",
  unreadDivider_one: "{count} olvasatlan üzenet",
  unreadDivider_other: "{count} olvasatlan üzenet",
  deleteMany_one: "Törli a(z) {count} üzenetet?",
  deleteMany_other: "Törli a(z) {count} üzenetet?",
  "call.video": "Videóhívás",
  "call.voice": "Hanghívás",
  "search.inChat": "Keresés a csevegésben",
  "search.placeholder": "Keresés ebben a csevegésben",
  "search.found_one": "{count} találat",
  "search.found_other": "{count} találat",
  "search.close": "Keresés bezárása",
  "search.none": "Nincs egyező üzenet.",
  "select.cancel": "Kijelölés megszakítása",
  "pinned.go": "Ugrás a rögzített üzenethez",
  "pinned.one": "Rögzített üzenet",
  "pinned.many_one": "Rögzítve · {count} üzenet",
  "pinned.many_other": "Rögzítve · {count} üzenet",
  "pinSheet.title": "Üzenet rögzítése",
  "pinSheet.day": "24 órára",
  "pinSheet.week": "7 napra",
  "pinSheet.month": "30 napra",
  "pinSheet.note": "A kiválasztott ideig a csevegés tetején marad.",
  "pinSheet.full": "Ebben a csevegésben már {count} rögzített üzenet van. Előbb oldjon ki egyet.",
  "scheduled.edit": "Ütemezett hívás szerkesztése",
  "scheduled.today": "Hívás ma ekkor: {time}",
  "scheduled.tomorrow": "Hívás holnap ekkor: {time}",
  "scheduled.on": "Hívás ekkor: {day}, {time}",
  "scheduled.video": "videó",
  "scheduled.voice": "hang",
  "intro.channel": "Ebbe a csatornába csak adminisztrátorok írhatnak.",
  "intro.self": "Csak Ön olvashatja, amit itt ír.",
  "intro.disappearing": "{length} után eltűnik",
  "export.deleted": "(törölve)",
  "forward.title": "Továbbítás ide",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Továbbítva",
  "forward.done_other": "{count} üzenet továbbítva",
  "forward.partial_one": "{count} továbbítva. Az egyszeri megtekintésű üzenetek és az élő helyzetek nem továbbíthatók.",
  "forward.partial_other": "{count} továbbítva. Az egyszeri megtekintésű üzenetek és az élő helyzetek nem továbbíthatók.",
  "forward.none": "Az egyszeri megtekintésű üzenetek és az élő helyzetek nem továbbíthatók.",
  "react.bar": "Reagálás az üzenetre",
  "react.with": "Reagálás: {emoji}",
  "react.open": "Reagálás",
  "msg.reply": "Válasz",
  "msg.forward": "Továbbítás",
  "msg.saveToFiles": "Mentés a fájljaim közé",
  "msg.star": "Csillagozás",
  "msg.unstar": "Csillagozás megszüntetése",
  "msg.pin": "Rögzítés",
  "msg.unpin": "Rögzítés feloldása",
  "msg.select": "Kijelölés",
  "msg.edit": "Szerkesztés",
  "msg.info": "Üzenet adatai",
  "msg.deleteForMe": "Törlés nálam",
  "msg.deleteForEveryone": "Törlés mindenki számára",
  "msg.options": "Üzenet lehetőségei",
  "preview.deleted": "Ez az üzenet törölve lett",
  "preview.photo": "Fotó",
  "preview.photos_one": "{count} fotó",
  "preview.photos_other": "{count} fotó",
  "preview.video": "Videó",
  "preview.document": "Dokumentum",
  "preview.voice": "Hangüzenet",
  "preview.voiceLength": "Hangüzenet · {seconds} mp",
  "preview.contact": "Névjegy",
  "preview.contactNamed": "Névjegy · {name}",
  "preview.poll": "Szavazás",
  "preview.event": "Esemény",
  "preview.eventNamed": "Esemény · {title}",
  "preview.pollNamed": "Szavazás · {question}",
  "preview.location": "Helyzet",
  "preview.live": "Élő helyzet",
  "preview.liveEnded": "Az élő helyzetmegosztás véget ért",
  "preview.sticker": "Matrica",
  "preview.message": "Üzenet",
  waiting: "Erre az üzenetre várunk. Ez eltarthat egy ideig.",
  askAgain: "Kérés újra",
  askedAgain: "Újra kérve. Akkor érkezik meg, amikor az eszköze online lesz.",
  askAgainFailed: "Ezt az üzenetet innen nem lehet újra kérni.",
  "event.new": "Új esemény",
  "event.send": "Esemény küldése",
  "event.title": "Esemény neve",
  "event.place": "Helyszín (nem kötelező)",
  "event.going": "Részt veszek",
  "event.maybe": "Talán",
  "event.cantGo": "Nem tudok menni",
  "event.goingNames": "Részt vesz: {names}",
  "doc.pages_one": "{count} oldal",
  "doc.pages_other": "{count} oldal",
  "doc.download": "Letöltés",
  "contact.unavailable": "A névjegy nem érhető el",
  "contact.message": "Üzenet",
  "poll.single": "Válasszon egyet",
  "poll.multi": "Válasszon egyet vagy többet",
  "poll.votes_one": "{count} szavazat",
  "poll.votes_other": "{count} szavazat",
  "poll.new": "Új szavazás",
  "poll.send": "Szavazás küldése",
  "schedule.menu": "Üzenet ütemezése",
  "schedule.title": "Üzenet ütemezése",
  "schedule.quickHour": "Egy óra múlva",
  "schedule.quickEvening": "Ma este",
  "schedule.quickMorning": "Holnap reggel",
  "schedule.date": "Dátum",
  "schedule.time": "Időpont",
  "schedule.note": "A Parley a kiválasztott időpontban elküldi, akkor is, ha bezárta az alkalmazást.",
  "schedule.typeFirst": "Előbb írja meg az üzenetet, majd ütemezze.",
  "schedule.booked": "Elküldésre kerül: {when}.",
  "schedule.barTitle": "Ütemezve",
  "schedule.sendsAt": "Küldés: {when}",
  "schedule.hidden": "Ütemezett üzenet",
  "schedule.sendNow": "Küldés most",
  "schedule.cancel": "Mégse",
  "poll.question": "Tegyen fel kérdést",
  "poll.option": "{n}. lehetőség",
  "poll.removeOption": "Lehetőség eltávolítása",
  "poll.addOption": "Lehetőség hozzáadása",
  "poll.multiple": "Több válasz engedélyezése",
  "voice.play": "Hangüzenet lejátszása",
  "voice.pause": "Hangüzenet szüneteltetése",
  "voice.yours": "Az Ön hangüzenete",
  "voice.transcript": "Átirat",
  "voice.theirs": "Egy hangüzenet",
  "voice.record": "Hangüzenet rögzítése",
  "voice.recording": "Rögzítés…",
  "voice.cancel": "Rögzítés megszakítása",
  "voice.send": "Hangüzenet küldése",
  "send.notSent": "Nincs elküldve",
  "send.retry": "Újra",
  "send.cancel": "Feltöltés megszakítása",
  "send.progress": "Küldés, {percent}",
  "voice.holdHint": "Tartsa lenyomva a rögzítéshez, engedje el a küldéshez",
  "voice.slideCancel": "Csúsztassa a megszakításhoz",
  "voice.lockHint": "Csúsztassa felfelé a zároláshoz",
  "voice.stop": "Leállítás és meghallgatás",
  "voice.delete": "Felvétel törlése",
  "voice.playRecording": "Felvétel lejátszása",
  "voice.pauseRecording": "Felvétel szüneteltetése",
  "voice.locked": "Felvétel. Küldje el, ha végzett.",
  "voice.cancelled": "Felvétel törölve",
  "voice.level": "Hangerő",
  "mention.message": "Üzenetküldés: {name}",
  "mention.everyone": "Mindenki ebben a csoportban",
  "mention.list": "Említsen meg valakit",
  "composer.placeholder": "Üzenet",
  "composer.editPlaceholder": "Üzenet szerkesztése",
  "composer.editing": "Üzenet szerkesztése",
  "composer.emoji": "Emotikonok és matricák",
  "composer.attach": "Csatolás",
  "composer.closeAttach": "Csatolmányok bezárása",
  "composer.send": "Küldés",
  "composer.saveEdit": "Módosítás mentése",
  "composer.exited": "Ebbe a csoportba többé nem küldhet üzeneteket.",
  "location.current": "Jelenlegi helyzetem",
  "location.openMaps": "Megnyitás a Térképekben",
  "location.liveUntil": "Élő {time}-ig",
  "location.updated": "Frissítve: {time}",
  "location.lastUpdated": "Utoljára frissítve: {time}",
  "location.stop": "Megosztás leállítása",
  "location.share": "Helyzet megosztása",
  "location.blockedTitle": "A helymeghatározás le van tiltva",
  "location.unavailableTitle": "A helyzete nem érhető el",
  "location.blockedBody": "Ez a böngésző nem engedi, hogy a Parley lássa, hol van. A böngésző beállításaiban engedélyezze a helymeghatározást ehhez a webhelyhez, majd próbálja újra.",
  "location.unavailableBody": "Ez az eszköz nem tudta meghatározni, hol van. Ellenőrizze, hogy a helymeghatározás be van-e kapcsolva, majd próbálja újra.",
  "location.finding": "Helyzet meghatározása…",
  "location.sendCurrent": "Jelenlegi helyzet küldése",
  "location.accuracy": "Pontosság: {distance}",
  "location.waiting": "Helyzetének meghatározására várunk",
  "location.shareLive": "Élő helyzet megosztása",
  "location.liveHint": "Itt kb. 15 másodpercenként frissül, amíg a Parley nyitva van ezen az eszközön.",
  "location.liveFor": "Élő helyzet megosztása ideig:",
  "emoji.smileys": "Mosolygós arcok",
  "emoji.gestures": "Gesztusok",
  "emoji.hearts": "Szívek",
  "emoji.food": "Étel",
  "emoji.nature": "Természet",
  "emoji.travel": "Utazás",
  "emoji.gifs": "GIF-ek",
  "emoji.stickers": "Matricák",
  "emoji.insert": "Beszúrás: {emoji}",
  "emoji.tab": "Emotikon",
  "emoji.search": "Emotikon keresése",
  "emoji.recent": "Nemrég használt",
  "emoji.activities": "Tevékenységek",
  "emoji.objects": "Tárgyak",
  "emoji.noResults": "Nincs emotikon, amely illik ide: „{query}”",
  "emoji.searchNote": "Az angol neveket keresi",
  "emoji.skinTone": "Bőrszín",
  "emoji.tone0": "Alapértelmezett",
  "emoji.tone1": "Világos",
  "emoji.tone2": "Közepesen világos",
  "emoji.tone3": "Közepes",
  "emoji.tone4": "Közepesen sötét",
  "emoji.tone5": "Sötét",
  "composer.keyboard": "Billentyűzet megjelenítése",
  "gif.search": "GIF-ek keresése",
  "gif.none": "Nincs GIF-találat.",
  "gif.send": "GIF küldése",
  "gif.powered": "A GIPHY biztosítja",
  "contactSheet.title": "Névjegy megosztása",
  "contactSheet.search": "Keresés név, felhasználónév vagy szám alapján",
  "contactSheet.contacts": "Névjegyek",
  "contactSheet.noMatch": "Még senki sem illik erre.",
  "contactSheet.empty": "A névjegyei itt jelennek meg, miután csevegett vagy hívott valakit.",
  "wallpaper.title": "Csevegés témája",
  "wallpaper.applied": "{name} alkalmazva",
  "wallpaper.chatOnly": "A csevegés-témák csak ennél a csevegésnél érvényesek.",
  "wallpaper.defaultHint": "Azoknál a csevegéseknél használatos, amelyeknek nincs saját témájuk.",
  "wallpaper.default": "Alapértelmezett",
  "wallpaper.paper": "Papír",
  "wallpaper.dusk": "Alkony",
  "wallpaper.ocean": "Óceán",
  "wallpaper.ember": "Parázs",
  "wallpaper.moss": "Moha",
  "background.label": "{name} háttér",
  "disappearing.title": "Eltűnő üzenetek",
  "disappearing.off": "Ki",
  "disappearing.offHint": "Az üzenetek addig maradnak, amíg Ön nem törli őket",
  "disappearing.dayHint": "Az üzenetek egy nap után eltűnnek",
  "disappearing.weekHint": "Az üzenetek egy hét után eltűnnek",
  "disappearing.monthsHint": "Az üzenetek három hónap után eltűnnek",
  "disappearing.note": "Az új üzenetekre ez a beállítás vonatkozik. A meglévő üzenetekre nincs hatással.",
  "disappearing.offToast": "Az eltűnő üzenetek kikapcsolva",
  "disappearing.onToast": "Az üzenetek {length} után eltűnnek",
  "info.sent": "Elküldve",
  "info.sending": "Küldés",
  "info.delivered": "Kézbesítve",
  "info.notDelivered": "Még nincs kézbesítve",
  "info.read": "Elolvasva",
  "info.notRead": "Még nincs elolvasva",
  "info.sentToGroup_one": "A csoport {count} másik tagjának elküldve.",
  "info.sentToGroup_other": "A csoport {count} másik tagjának elküldve.",
  "info.sentToChannel_one": "A csatorna {count} másik tagjának elküldve.",
  "info.sentToChannel_other": "A csatorna {count} másik tagjának elküldve.",
  "preview.deletedYou": "Ön törölte ezt az üzenetet",
  deleteOne: "Törli az üzenetet?",
  scrollDown: "Ugrás a legújabb üzenethez",
  "messages": "Üzenetek",
  newBelow_one: "{count} új üzenet",
  newBelow_other: "{count} új üzenet",
  "react.more": "További reakciók",
  "react.title": "Reakciók",
  "react.all": "Mind {count}",
  "react.tapToRemove": "Koppintson az eltávolításhoz",
  "react.summary_one": "{count} reakció. Mutassa meg, ki reagált",
  "react.summary_other": "{count} reakció. Mutassa meg, ki reagált",
  "voice.speed": "Lejátszási sebesség: {speed}",
  "voice.position": "Hangüzenet pozíciója",
  "doc.open": "{name} megnyitása",
  "poll.viewVotes": "Szavazatok megtekintése",
  "poll.noVotes": "Nincs szavazat",
  "reply.label": "Válasz erre: {name}: {text}",
  "reply.labelYou": "Válasz az Ön üzenetére: {text}",
  "contact.saveName": "{name} mentése a névjegyei közé",
  "pinned.of": "Rögzített üzenet: {index}/{total}",
  "pinned.all": "Rögzített üzenetek",
  "pinned.until": "Rögzítve eddig: {when}",
  "tray.remove": "Fotó eltávolítása",
  "tray.photo": "{index}. fotó a(z) {total}-ból",
  "tray.previous": "Előző fotó",
  "tray.next": "Következő fotó",
  "tray.show": "{index}. fotó megjelenítése a(z) {total}-ból",
  "tray.add": "Fotók hozzáadása",
  "tray.caption": "Felirat hozzáadása",
  "contactSheet.unpick": "{name} eltávolítása",
  "contactSheet.send_one": "Névjegy küldése",
  "contactSheet.send_other": "{count} névjegy küldése",
  "contactSheet.pick": "Válassza ki, kivel osztja meg",
  "schedule.actionAt": "Ütemezés erre az időpontra: {when}",
  "schedule.prevMonth": "Előző hónap",
  "schedule.nextMonth": "Következő hónap",
  "schedule.hour": "Óra",
  "schedule.minute": "Perc",
  "schedule.period": "de. vagy du.",
  "info.noTime": "Az időpont nincs feljegyezve",
  "msg.privately": "Üzenet privátban",
  "recordingVideoNames_one": "{names} videót rögzít",
  "recordingVideoNames_other": "{names} videót rögzítenek",
  "preview.videoNote": "Videóüzenet",
  "videoNote.record": "Videóüzenet rögzítése",
  "videoNote.holdHint": "Tartsa lenyomva a videó rögzítéséhez, engedje el a küldéshez",
  "videoNote.switchToVideo": "Váltás videóüzenetre",
  "videoNote.switchToVoice": "Váltás hangüzenetre",
  "videoNote.send": "Videóüzenet küldése",
  "videoNote.flip": "Kamera váltása",
  "videoNote.camera": "Kamera előnézete",
  "videoNote.time": "Felvétel hossza",
  "videoNote.locked": "Videóüzenet rögzítése folyamatban. Küldje el, ha végzett.",
  "videoNote.hold": "Videóüzenet rögzítése folyamatban. Engedje el a küldéshez.",
  "videoNote.limitSent": "A videóüzenetek legfeljebb 1 percesek lehetnek, ezért az üzenetét elküldtük.",
  "videoNote.play": "Videóüzenet lejátszása",
  "videoNote.pause": "Videóüzenet szüneteltetése",
  "videoNote.length": "Videóüzenet · {length}",
  "videoNote.load": "Videóüzenet betöltése",
  "videoNote.muted": "Lejátszás hang nélkül",
  "videoNote.yours": "Az Ön videóüzenete",
  "videoNote.theirs": "Egy videóüzenet",
  "intro.encrypted": "Az üzenetek és hívások végpontok közötti titkosításúak. Csak a csevegés résztvevői olvashatják, hallgathatják meg vagy oszthatják meg őket.",
  "intro.learnMore": "További információ",
  "intro.encryptedGroup": "Az üzenetek és hívások végpontok közötti titkosításúak. Csak a csoport tagjai olvashatják, hallgathatják meg vagy oszthatják meg őket.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Olyan időpontot válasszon, amely még nem múlt el.",
  "wallpaper.doodles": "Firkák",
  "wallpaper.sage": "Zsálya",
  "wallpaper.mint": "Menta",
  "wallpaper.sky": "Égbolt",
  "wallpaper.iris": "Írisz",
  "wallpaper.lavender": "Levendula",
  "wallpaper.blush": "Pír",
  "wallpaper.peach": "Barack",
  "wallpaper.butter": "Vaj",
  "sticker.search": "Matricák keresése",
  "sticker.searchNote": "A matricák neveiben keres",
  "sticker.noResults": "Nincs matrica, amely illik ide: „{query}”",
  "sticker.sections": "Matricacsomagok",
  "sticker.recent": "Legutóbbiak",
  "sticker.favourites": "Kedvencek",
  "sticker.yours": "Saját matricák",
  "sticker.create": "Létrehozás",
  "sticker.createLabel": "Matrica készítése fotóból",
  "sticker.sendNamed": "Matrica küldése: {name}",
  "sticker.addFavourite": "Hozzáadás a kedvencekhez",
  "sticker.removeFavourite": "Eltávolítás a kedvencek közül",
  "sticker.favourited": "Hozzáadva a kedvenc matricákhoz",
  "sticker.unfavourited": "Eltávolítva a kedvenc matricák közül",
  "sticker.favouriteFailed": "Ezt a matricát nem sikerült menteni ezen az eszközön.",
  "sticker.delete": "Matrica törlése",
  "sticker.deleted": "Matrica törölve",
  "sticker.credit": "Animált matricák a Google Noto Emoji készletéből, CC BY 4.0 licenc alatt",
  "stickerMaker.title": "Új matrica",
  "stickerMaker.preview": "Így fog kinézni a matricája",
  "stickerMaker.hint": "Húzással helyezze el a fotót. Csippentsen vagy használja a csúszkát a nagyításhoz.",
  "stickerMaker.zoom": "Nagyítás",
  "stickerMaker.zoomIn": "Nagyítás",
  "stickerMaker.zoomOut": "Kicsinyítés",
  "stickerMaker.shape": "Matrica alakja",
  "stickerMaker.rounded": "Lekerekített",
  "stickerMaker.cutOut": "Személy kivágása",
  "stickerMaker.cutting": "Személy keresése…",
  "stickerMaker.noPerson": "Ezen a fotón nincs kivágható személy, ezért lekerekített marad.",
  "stickerMaker.cutFailed": "A kivágás ezen az eszközön nem érhető el, ezért lekerekített marad.",
  "stickerMaker.outline": "Fehér körvonal",
  "stickerMaker.send": "Matrica küldése",
  "sticker.sendPicture": "A matrica elküldése",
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

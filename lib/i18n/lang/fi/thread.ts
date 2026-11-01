import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const fi: Translation<typeof en> = {
  "scam.title": "Ole varovainen tämän keskustelun kanssa",
  "scam.body": "Henkilö {name} ei ole yhteystiedoissanne, ja osa hänen viesteistään näyttää huijaukselta. Älä jaa koodeja tai PIN-koodeja äläkä lähetä rahaa.",
  "scam.block": "Estä",
  "scam.report": "Ilmianna",
  "scam.trust": "Luota tähän keskusteluun",
  gone: "Tämä keskustelu ei ole enää täällä",
  "goneText": "Se on ehkä poistettu, tai linkki voi olla väärä. Muut keskustelunne ovat listalla.",
  label: "Keskustelu henkilön {name} kanssa",
  blocked: "Estetty",
  tapForInfo: "Napauta nähdäksenne tiedot",
  channelSubtitle_one: "{count} jäsen · Ilmoitukset",
  channelSubtitle_other: "{count} jäsentä · Ilmoitukset",
  noLongerIn: "Ette ole enää tässä ryhmässä",
  justYou: "Vain te",
  typingNames_one: "{names} kirjoittaa",
  typingNames_other: "{names} kirjoittavat",
  typingNamed: "{name} kirjoittaa",
  typingSomeone: "Joku kirjoittaa",
  recordingNames_one: "{names} nauhoittaa ääntä",
  recordingNames_other: "{names} nauhoittavat ääntä",
  moreOptions: "Lisää vaihtoehtoja",
  youBlocked: "Estitte henkilön {name}.",
  unblock: "Poista esto",
  adminsOnlyChannel: "Vain ylläpitäjät voivat julkaista tähän kanavaan.",
  adminsOnlySend: "Vain ylläpitäjät voivat lähettää viestejä",
  clearBody: "Viestit poistetaan omasta kopiostanne tästä keskustelusta. Keskustelu pysyy listallanne.",
  edited: "Muokattu",
  forwarded: "Edelleen lähetetty",
  someone: "Joku",
  statusQuote: "{name} · Tila",
  unreadDivider_one: "{count} lukematon viesti",
  unreadDivider_other: "{count} lukematonta viestiä",
  deleteMany_one: "Poistetaanko {count} viesti?",
  deleteMany_other: "Poistetaanko {count} viestiä?",
  "call.video": "Videopuhelu",
  "call.voice": "Äänipuhelu",
  "search.inChat": "Hae keskustelusta",
  "search.placeholder": "Hae tästä keskustelusta",
  "search.found_one": "{count} löytyi",
  "search.found_other": "{count} löytyi",
  "search.close": "Sulje haku",
  "search.none": "Ei viestejä, jotka täsmäävät.",
  "select.cancel": "Peru valinta",
  "pinned.go": "Siirry kiinnitettyyn viestiin",
  "pinned.one": "Kiinnitetty viesti",
  "pinned.many_one": "Kiinnitetty · {count} viesti",
  "pinned.many_other": "Kiinnitetty · {count} viestiä",
  "pinSheet.title": "Kiinnitä viesti",
  "pinSheet.day": "24 tunniksi",
  "pinSheet.week": "7 päiväksi",
  "pinSheet.month": "30 päiväksi",
  "pinSheet.note": "Viesti pysyy keskustelun yläosassa valitsemanne ajan.",
  "pinSheet.full": "Tässä keskustelussa on jo {count} kiinnitettyä viestiä. Irrota ensin yksi.",
  "scheduled.edit": "Muokkaa ajastettua puhelua",
  "scheduled.today": "Puhelu tänään klo {time}",
  "scheduled.tomorrow": "Puhelu huomenna klo {time}",
  "scheduled.on": "Puhelu {day} klo {time}",
  "scheduled.video": "video",
  "scheduled.voice": "ääni",
  "intro.channel": "Vain ylläpitäjät julkaisevat tähän kanavaan.",
  "intro.self": "Vain te voitte lukea tänne kirjoittamanne.",
  "intro.disappearing": "Katoaa {length} jälkeen",
  "export.deleted": "(poistettu)",
  "forward.title": "Lähetä eteenpäin",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Lähetetty eteenpäin",
  "forward.done_other": "Lähetetty eteenpäin: {count} viestiä",
  "forward.partial_one": "Lähetetty eteenpäin: {count}. Kerran katsottavia viestejä ja reaaliaikaisia sijainteja ei voi lähettää eteenpäin.",
  "forward.partial_other": "Lähetetty eteenpäin: {count}. Kerran katsottavia viestejä ja reaaliaikaisia sijainteja ei voi lähettää eteenpäin.",
  "forward.none": "Kerran katsottavia viestejä ja reaaliaikaisia sijainteja ei voi lähettää eteenpäin.",
  "react.bar": "Reagoi viestiin",
  "react.with": "Reagoi: {emoji}",
  "react.open": "Reagoi",
  "msg.reply": "Vastaa",
  "msg.forward": "Lähetä eteenpäin",
  "msg.saveToFiles": "Tallenna omiin tiedostoihin",
  "msg.star": "Merkitse tähdellä",
  "msg.unstar": "Poista tähti",
  "msg.pin": "Kiinnitä",
  "msg.unpin": "Poista kiinnitys",
  "msg.select": "Valitse",
  "msg.edit": "Muokkaa",
  "msg.info": "Viestin tiedot",
  "msg.deleteForMe": "Poista minulta",
  "msg.deleteForEveryone": "Poista kaikilta",
  "msg.options": "Viestin vaihtoehdot",
  "preview.deleted": "Tämä viesti poistettiin",
  "preview.photo": "Kuva",
  "preview.photos_one": "{count} kuva",
  "preview.photos_other": "{count} kuvaa",
  "preview.video": "Video",
  "preview.document": "Asiakirja",
  "preview.voice": "Ääniviesti",
  "preview.voiceLength": "Ääniviesti · {seconds} s",
  "preview.contact": "Yhteystieto",
  "preview.contactNamed": "Yhteystieto · {name}",
  "preview.poll": "Kysely",
  "preview.event": "Tapahtuma",
  "preview.eventNamed": "Tapahtuma · {title}",
  "preview.pollNamed": "Kysely · {question}",
  "preview.location": "Sijainti",
  "preview.live": "Reaaliaikainen sijainti",
  "preview.liveEnded": "Reaaliaikainen sijainti päättyi",
  "preview.sticker": "Tarra",
  "preview.message": "Viesti",
  "waiting": "Odotetaan tätä viestiä. Se voi kestää hetken.",
  "askAgain": "Pyydä uudelleen",
  "askedAgain": "Pyydetty uudelleen. Viesti saapuu, kun heidän laitteensa on verkossa.",
  "askAgainFailed": "Tätä viestiä ei voi pyytää uudelleen täältä.",
  "event.new": "Uusi tapahtuma",
  "event.send": "Lähetä tapahtuma",
  "event.title": "Tapahtuman nimi",
  "event.place": "Paikka (valinnainen)",
  "event.going": "Osallistun",
  "event.maybe": "Ehkä",
  "event.cantGo": "En pääse",
  "event.goingNames": "Osallistuu: {names}",
  "doc.pages_one": "{count} sivu",
  "doc.pages_other": "{count} sivua",
  "doc.download": "Lataa",
  "contact.unavailable": "Yhteystieto ei ole saatavilla",
  "contact.message": "Viesti",
  "poll.single": "Valitse yksi",
  "poll.multi": "Valitse yksi tai useampi",
  "poll.votes_one": "{count} ääni",
  "poll.votes_other": "{count} ääntä",
  "poll.new": "Uusi kysely",
  "poll.send": "Lähetä kysely",
  "schedule.menu": "Ajasta viesti",
  "schedule.title": "Ajasta viesti",
  "schedule.quickHour": "Tunnin kuluttua",
  "schedule.quickEvening": "Tänä iltana",
  "schedule.quickMorning": "Huomenna aamulla",
  "schedule.date": "Päivämäärä",
  "schedule.time": "Aika",
  "schedule.note": "Parley lähettää viestin valitsemaanne aikaan, vaikka sovellus olisi suljettu.",
  "schedule.typeFirst": "Kirjoita ensin viestinne ja ajasta se sitten.",
  "schedule.booked": "Lähetetään {when}.",
  "schedule.barTitle": "Ajastettu",
  "schedule.sendsAt": "Lähetetään {when}",
  "schedule.hidden": "Ajastettu viesti",
  "schedule.sendNow": "Lähetä nyt",
  "schedule.cancel": "Peru",
  "poll.question": "Kysy kysymys",
  "poll.option": "Vaihtoehto {n}",
  "poll.removeOption": "Poista vaihtoehto",
  "poll.addOption": "Lisää vaihtoehto",
  "poll.multiple": "Salli useampi vastaus",
  "voice.play": "Toista ääniviesti",
  "voice.pause": "Keskeytä ääniviesti",
  "voice.yours": "Oma ääniviestinne",
  "voice.transcript": "Litterointi",
  "voice.theirs": "Ääniviesti",
  "voice.record": "Nauhoita ääniviesti",
  "voice.recording": "Nauhoitetaan…",
  "voice.cancel": "Peru nauhoitus",
  "voice.send": "Lähetä ääniviesti",
  "send.notSent": "Ei lähetetty",
  "send.retry": "Yritä uudelleen",
  "send.cancel": "Peru lähetys",
  "send.progress": "Lähetetään, {percent}",
  "voice.holdHint": "Pidä painettuna nauhoittaaksenne, vapauta lähettääksenne",
  "voice.slideCancel": "Pyyhkäise peruaksenne",
  "voice.lockHint": "Pyyhkäise ylös lukitaksenne",
  "voice.stop": "Lopeta ja kuuntele",
  "voice.delete": "Poista nauhoitus",
  "voice.playRecording": "Toista nauhoitus",
  "voice.pauseRecording": "Keskeytä nauhoitus",
  "voice.locked": "Nauhoitetaan. Lähetä se, kun olette valmis.",
  "voice.cancelled": "Nauhoitus poistettu",
  "voice.level": "Äänenvoimakkuus",
  "mention.message": "Viesti: {name}",
  "mention.everyone": "Kaikki tämän ryhmän jäsenet",
  "mention.list": "Mainitse joku",
  "composer.placeholder": "Viesti",
  "composer.editPlaceholder": "Muokkaa viestiä",
  "composer.editing": "Muokataan viestiä",
  "composer.emoji": "Emojit ja tarrat",
  "composer.attach": "Liitä",
  "composer.closeAttach": "Sulje liitteet",
  "composer.send": "Lähetä",
  "composer.saveEdit": "Tallenna muutos",
  "composer.exited": "Ette voi enää lähettää viestejä tähän ryhmään.",
  "location.current": "Nykyinen sijaintini",
  "location.openMaps": "Avaa Kartoissa",
  "location.liveUntil": "Reaaliaikainen asti {time}",
  "location.updated": "Päivitetty {time}",
  "location.lastUpdated": "Viimeksi päivitetty {time}",
  "location.stop": "Lopeta jakaminen",
  "location.share": "Jaa sijainti",
  "location.blockedTitle": "Sijaintitiedon käyttö on estetty",
  "location.unavailableTitle": "Sijaintinne ei ole saatavilla",
  "location.blockedBody": "Tämä selain ei anna Parleyn nähdä sijaintianne. Salli sijainti tälle sivustolle selaimen asetuksista ja yritä uudelleen.",
  "location.unavailableBody": "Tämä laite ei saanut selville sijaintianne. Tarkista, että sijainti on päällä, ja yritä uudelleen.",
  "location.finding": "Haetaan sijaintianne…",
  "location.sendCurrent": "Lähetä nykyinen sijaintinne",
  "location.accuracy": "Tarkka {distance} säteellä",
  "location.waiting": "Odotetaan sijaintianne",
  "location.shareLive": "Jaa reaaliaikainen sijainti",
  "location.liveHint": "Päivittyy täällä noin 15 sekunnin välein, kun Parley on auki tällä laitteella.",
  "location.liveFor": "Jaa reaaliaikainen sijainti ajaksi",
  "emoji.smileys": "Hymiöt",
  "emoji.gestures": "Eleet",
  "emoji.hearts": "Sydämet",
  "emoji.food": "Ruoka",
  "emoji.nature": "Luonto",
  "emoji.travel": "Matkat",
  "emoji.gifs": "GIF-kuvat",
  "emoji.stickers": "Tarrat",
  "emoji.insert": "Lisää {emoji}",
  "emoji.tab": "Emoji",
  "emoji.search": "Hae emojia",
  "emoji.recent": "Viimeksi käytetyt",
  "emoji.activities": "Toiminta",
  "emoji.objects": "Esineet",
  "emoji.noResults": "Ei emojia haulle ”{query}”",
  "emoji.searchNote": "Hakee englanninkielisistä nimistä",
  "emoji.skinTone": "Ihonväri",
  "emoji.tone0": "Oletus",
  "emoji.tone1": "Vaalea",
  "emoji.tone2": "Keskivaalea",
  "emoji.tone3": "Keskitumma",
  "emoji.tone4": "Keskitumma",
  "emoji.tone5": "Tumma",
  "composer.keyboard": "Näytä näppäimistö",
  "gif.search": "Hae GIF-kuvia",
  "gif.none": "GIF-kuvia ei löytynyt.",
  "gif.send": "Lähetä tämä GIF",
  "gif.powered": "GIPHY tarjoaa",
  "contactSheet.title": "Jaa yhteystieto",
  "contactSheet.search": "Hae nimellä, käyttäjätunnuksella tai numerolla",
  "contactSheet.contacts": "Yhteystiedot",
  "contactSheet.noMatch": "Kukaan ei vastaa vielä hakua.",
  "contactSheet.empty": "Yhteystietonne näkyvät täällä, kun olette keskustelleet tai soittaneet jollekulle.",
  "wallpaper.title": "Keskustelun teema",
  "wallpaper.applied": "{name} otettu käyttöön",
  "wallpaper.chatOnly": "Keskustelun teemat koskevat vain tätä keskustelua.",
  "wallpaper.defaultHint": "Käytössä keskusteluissa, joilla ei ole omaa teemaa.",
  "wallpaper.default": "Oletus",
  "wallpaper.paper": "Paperi",
  "wallpaper.dusk": "Hämärä",
  "wallpaper.ocean": "Meri",
  "wallpaper.ember": "Hehku",
  "wallpaper.moss": "Sammal",
  "background.label": "Tausta: {name}",
  "disappearing.title": "Katoavat viestit",
  "disappearing.off": "Pois",
  "disappearing.offHint": "Viestit säilyvät, kunnes poistatte ne",
  "disappearing.dayHint": "Viestit katoavat päivän kuluttua",
  "disappearing.weekHint": "Viestit katoavat viikon kuluttua",
  "disappearing.monthsHint": "Viestit katoavat kolmen kuukauden kuluttua",
  "disappearing.note": "Uudet viestit noudattavat tätä asetusta. Olemassa olevat viestit eivät muutu.",
  "disappearing.offToast": "Katoavat viestit pois päältä",
  "disappearing.onToast": "Viestit katoavat {length} jälkeen",
  "info.sent": "Lähetetty",
  "info.sending": "Lähetetään",
  "info.delivered": "Toimitettu",
  "info.notDelivered": "Ei vielä toimitettu",
  "info.read": "Luettu",
  "info.notRead": "Ei vielä luettu",
  "info.sentToGroup_one": "Lähetetty {count} muulle henkilölle tässä ryhmässä.",
  "info.sentToGroup_other": "Lähetetty {count} muulle henkilölle tässä ryhmässä.",
  "info.sentToChannel_one": "Lähetetty {count} muulle henkilölle tässä kanavassa.",
  "info.sentToChannel_other": "Lähetetty {count} muulle henkilölle tässä kanavassa.",
  "preview.deletedYou": "Poistitte tämän viestin",
  deleteOne: "Poistetaanko viesti?",
  scrollDown: "Siirry uusimpaan viestiin",
  "messages": "Viestit",
  newBelow_one: "{count} uusi viesti",
  newBelow_other: "{count} uutta viestiä",
  "react.more": "Lisää reaktioita",
  "react.title": "Reaktiot",
  "react.all": "Kaikki {count}",
  "react.tapToRemove": "Poista napauttamalla",
  "react.summary_one": "{count} reaktio. Näytä, ketkä reagoivat",
  "react.summary_other": "{count} reaktiota. Näytä, ketkä reagoivat",
  "voice.speed": "Toistonopeus {speed}",
  "voice.position": "Ääniviestin kohta",
  "doc.open": "Avaa {name}",
  "poll.viewVotes": "Näytä äänet",
  "poll.noVotes": "Ei ääniä",
  "reply.label": "Vastaus henkilölle {name}: {text}",
  "reply.labelYou": "Vastaus viestiinne: {text}",
  "contact.saveName": "Tallenna {name} yhteystietoihinne",
  "pinned.of": "Kiinnitetty viesti {index} / {total}",
  "pinned.all": "Kiinnitetyt viestit",
  "pinned.until": "Kiinnitetty asti {when}",
  "tray.remove": "Poista tämä kuva",
  "tray.photo": "Kuva {index} / {total}",
  "tray.previous": "Edellinen kuva",
  "tray.next": "Seuraava kuva",
  "tray.show": "Näytä kuva {index} / {total}",
  "tray.add": "Lisää kuvia",
  "tray.caption": "Lisää kuvateksti",
  "contactSheet.unpick": "Poista {name}",
  "contactSheet.send_one": "Lähetä yhteystieto",
  "contactSheet.send_other": "Lähetä {count} yhteystietoa",
  "contactSheet.pick": "Valitse, kenelle jaetaan",
  "schedule.actionAt": "Ajasta: {when}",
  "schedule.prevMonth": "Edellinen kuukausi",
  "schedule.nextMonth": "Seuraava kuukausi",
  "schedule.hour": "Tunti",
  "schedule.minute": "Minuutti",
  "schedule.period": "AM tai PM",
  "info.noTime": "Aikaa ei ole tallennettu",
  "msg.privately": "Lähetä yksityisviesti",
  "recordingVideoNames_one": "{names} nauhoittaa videota",
  "recordingVideoNames_other": "{names} nauhoittavat videota",
  "preview.videoNote": "Videoviesti",
  "videoNote.record": "Nauhoita videoviesti",
  "videoNote.holdHint": "Pidä painettuna nauhoittaaksenne videota, vapauta lähettääksenne",
  "videoNote.switchToVideo": "Vaihda videoviestiin",
  "videoNote.switchToVoice": "Vaihda ääniviestiin",
  "videoNote.send": "Lähetä videoviesti",
  "videoNote.flip": "Vaihda kameraa",
  "videoNote.camera": "Kameran esikatselu",
  "videoNote.time": "Nauhoituksen kesto",
  "videoNote.locked": "Nauhoitetaan videoviestiä. Lähetä se, kun olette valmis.",
  "videoNote.hold": "Nauhoitetaan videoviestiä. Vapauta lähettääksenne.",
  "videoNote.limitSent": "Videoviestit voivat olla enintään 1 minuutin pituisia, joten viestinne lähetettiin.",
  "videoNote.play": "Toista videoviesti",
  "videoNote.pause": "Keskeytä videoviesti",
  "videoNote.length": "Videoviesti · {length}",
  "videoNote.load": "Lataa videoviesti",
  "videoNote.muted": "Toistetaan ilman ääntä",
  "videoNote.yours": "Oma videoviestinne",
  "videoNote.theirs": "Videoviesti",
  "intro.encrypted": "Viestit ja puhelut on salattu päästä päähän. Vain tämän keskustelun osallistujat voivat lukea, kuunnella tai jakaa niitä.",
  "intro.learnMore": "Lue lisää",
  "intro.encryptedGroup": "Viestit ja puhelut on salattu päästä päähän. Vain tämän ryhmän jäsenet voivat lukea, kuunnella tai jakaa niitä.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Valitse aika, joka ei ole vielä mennyt.",
  "wallpaper.doodles": "Piirrokset",
  "wallpaper.sage": "Salvia",
  "wallpaper.mint": "Minttu",
  "wallpaper.sky": "Taivas",
  "wallpaper.iris": "Iiris",
  "wallpaper.lavender": "Laventeli",
  "wallpaper.blush": "Puuteri",
  "wallpaper.peach": "Persikka",
  "wallpaper.butter": "Voinkeltainen",
  "sticker.search": "Hae tarroja",
  "sticker.searchNote": "Hakee tarrojen nimistä",
  "sticker.noResults": "Ei tarroja haulle ”{query}”",
  "sticker.sections": "Tarrapaketit",
  "sticker.recent": "Viimeaikaiset",
  "sticker.favourites": "Suosikit",
  "sticker.yours": "Omat tarrat",
  "sticker.create": "Luo",
  "sticker.createLabel": "Tee tarra kuvasta",
  "sticker.sendNamed": "Lähetä tarra: {name}",
  "sticker.addFavourite": "Lisää suosikkeihin",
  "sticker.removeFavourite": "Poista suosikeista",
  "sticker.favourited": "Lisätty suosikkitarroihin",
  "sticker.unfavourited": "Poistettu suosikkitarroista",
  "sticker.favouriteFailed": "Tarraa ei voitu tallentaa tälle laitteelle.",
  "sticker.delete": "Poista tarra",
  "sticker.deleted": "Tarra poistettu",
  "sticker.credit": "Animoidut tarrat: Googlen Noto Emoji, lisenssi CC BY 4.0",
  "stickerMaker.title": "Uusi tarra",
  "stickerMaker.preview": "Tältä tarranne näyttää",
  "stickerMaker.hint": "Vedä kuvaa asettaaksenne sen paikalleen. Zoomaa nipistämällä tai liukusäätimellä.",
  "stickerMaker.zoom": "Zoomaus",
  "stickerMaker.zoomIn": "Lähennä",
  "stickerMaker.zoomOut": "Loitonna",
  "stickerMaker.shape": "Tarran muoto",
  "stickerMaker.rounded": "Pyöristetty",
  "stickerMaker.cutOut": "Irrota henkilö",
  "stickerMaker.cutting": "Etsitään henkilöä…",
  "stickerMaker.noPerson": "Tässä kuvassa ei ole ketään irrotettavaa, joten tarra jää pyöristetyksi.",
  "stickerMaker.cutFailed": "Henkilön irrotus ei ole käytettävissä tällä laitteella, joten tarra jää pyöristetyksi.",
  "stickerMaker.outline": "Valkoinen reunus",
  "stickerMaker.send": "Lähetä tarra",
  "sticker.sendPicture": "Lähetä tämä tarra",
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

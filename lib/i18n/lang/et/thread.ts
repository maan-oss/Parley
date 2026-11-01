import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const et: Translation<typeof en> = {
  "scam.title": "Olge selle vestlusega ettevaatlik",
  "scam.body": "{name} ei ole teie kontaktide hulgas ja mõned tema sõnumid näevad välja nagu pettus. Ärge jagage koode ega PIN-e ning ärge saatke raha.",
  "scam.block": "Blokeeri",
  "scam.report": "Teata",
  "scam.trust": "Usalda seda vestlust",
  gone: "See vestlus ei ole enam siin",
  "goneText": "See võidi kustutada või võib link olla vale. Teised teie vestlused on loendis.",
  label: "Vestlus: {name}",
  blocked: "Blokeeritud",
  tapForInfo: "Puudutage teabe nägemiseks",
  channelSubtitle_one: "{count} liige · Teadaanded",
  channelSubtitle_other: "{count} liiget · Teadaanded",
  noLongerIn: "Te ei ole enam selles grupis",
  justYou: "Ainult teie",
  typingNames_one: "{names} kirjutab",
  typingNames_other: "{names} kirjutavad",
  typingNamed: "{name} kirjutab",
  typingSomeone: "Keegi kirjutab",
  recordingNames_one: "{names} salvestab heli",
  recordingNames_other: "{names} salvestavad heli",
  moreOptions: "Rohkem valikuid",
  youBlocked: "Blokeerisite kontakti {name}.",
  unblock: "Eemalda blokeering",
  adminsOnlyChannel: "Sellesse kanalisse saavad postitada ainult adminid.",
  adminsOnlySend: "Sõnumeid saavad saata ainult adminid",
  clearBody: "Sõnumid eemaldatakse teie koopiast sellest vestlusest. Vestlus jääb teie nimekirja.",
  edited: "Muudetud",
  forwarded: "Edastatud",
  someone: "Keegi",
  statusQuote: "{name} · Olek",
  unreadDivider_one: "{count} lugemata sõnum",
  unreadDivider_other: "{count} lugemata sõnumit",
  deleteMany_one: "Kas kustutada {count} sõnum?",
  deleteMany_other: "Kas kustutada {count} sõnumit?",
  "call.video": "Videokõne",
  "call.voice": "Häälkõne",
  "search.inChat": "Otsi vestlusest",
  "search.placeholder": "Otsi seda vestlust",
  "search.found_one": "Leitud {count}",
  "search.found_other": "Leitud {count}",
  "search.close": "Sulge otsing",
  "search.none": "Ükski sõnum ei vasta.",
  "select.cancel": "Tühista valik",
  "pinned.go": "Mine kinnitatud sõnumi juurde",
  "pinned.one": "Kinnitatud sõnum",
  "pinned.many_one": "Kinnitatud · {count} sõnum",
  "pinned.many_other": "Kinnitatud · {count} sõnumit",
  "pinSheet.title": "Kinnita sõnum",
  "pinSheet.day": "24 tunniks",
  "pinSheet.week": "7 päevaks",
  "pinSheet.month": "30 päevaks",
  "pinSheet.note": "See jääb vestluse ülaossa valitud ajaks.",
  "pinSheet.full": "Selles vestluses on juba {count} kinnitatud sõnumit. Eemaldage enne üks kinnitus.",
  "scheduled.edit": "Muuda plaanitud kõnet",
  "scheduled.today": "Kõne täna kell {time}",
  "scheduled.tomorrow": "Kõne homme kell {time}",
  "scheduled.on": "Kõne {day} kell {time}",
  "scheduled.video": "video",
  "scheduled.voice": "hääl",
  "intro.channel": "Sellesse kanalisse postitavad ainult adminid.",
  "intro.self": "Ainult teie saate siin kirjutatut lugeda.",
  "intro.disappearing": "Kaob pärast {length}",
  "export.deleted": "(kustutatud)",
  "forward.title": "Edasta",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "Edastatud",
  "forward.done_other": "Edastatud {count} sõnumit",
  "forward.partial_one": "Edastatud {count}. Ühekordselt vaadatavaid sõnumeid ja reaalajas asukohti ei saa edastada.",
  "forward.partial_other": "Edastatud {count}. Ühekordselt vaadatavaid sõnumeid ja reaalajas asukohti ei saa edastada.",
  "forward.none": "Ühekordselt vaadatavaid sõnumeid ja reaalajas asukohti ei saa edastada.",
  "react.bar": "Reageeri sõnumile",
  "react.with": "Reageeri: {emoji}",
  "react.open": "Reageeri",
  "msg.reply": "Vasta",
  "msg.forward": "Edasta",
  "msg.saveToFiles": "Salvesta minu failidesse",
  "msg.star": "Märgi tähega",
  "msg.unstar": "Eemalda täht",
  "msg.pin": "Kinnita",
  "msg.unpin": "Eemalda kinnitus",
  "msg.select": "Vali",
  "msg.edit": "Muuda",
  "msg.info": "Sõnumi teave",
  "msg.deleteForMe": "Kustuta minu jaoks",
  "msg.deleteForEveryone": "Kustuta kõigi jaoks",
  "msg.options": "Sõnumi valikud",
  "preview.deleted": "See sõnum kustutati",
  "preview.photo": "Foto",
  "preview.photos_one": "{count} foto",
  "preview.photos_other": "{count} fotot",
  "preview.video": "Video",
  "preview.document": "Dokument",
  "preview.voice": "Häälsõnum",
  "preview.voiceLength": "Häälsõnum · {seconds} s",
  "preview.contact": "Kontakt",
  "preview.contactNamed": "Kontakt · {name}",
  "preview.poll": "Küsitlus",
  "preview.event": "Sündmus",
  "preview.eventNamed": "Sündmus · {title}",
  "preview.pollNamed": "Küsitlus · {question}",
  "preview.location": "Asukoht",
  "preview.live": "Reaalajas asukoht",
  "preview.liveEnded": "Reaalajas asukoht lõppes",
  "preview.sticker": "Kleeps",
  "preview.message": "Sõnum",
  waiting: "Ootan seda sõnumit. See võib veidi aega võtta.",
  askAgain: "Küsi uuesti",
  askedAgain: "Küsiti uuesti. See saabub, kui nende seade on võrgus.",
  askAgainFailed: "Seda sõnumit ei saa siit uuesti küsida.",
  "event.new": "Uus sündmus",
  "event.send": "Saada sündmus",
  "event.title": "Sündmuse nimi",
  "event.place": "Koht (valikuline)",
  "event.going": "Tulen",
  "event.maybe": "Võib-olla",
  "event.cantGo": "Ei saa tulla",
  "event.goingNames": "Tulevad: {names}",
  "doc.pages_one": "{count} lehekülg",
  "doc.pages_other": "{count} lehekülge",
  "doc.download": "Laadi alla",
  "contact.unavailable": "Kontakt pole saadaval",
  "contact.message": "Sõnum",
  "poll.single": "Vali üks",
  "poll.multi": "Vali üks või mitu",
  "poll.votes_one": "{count} hääl",
  "poll.votes_other": "{count} häält",
  "poll.new": "Uus küsitlus",
  "poll.send": "Saada küsitlus",
  "schedule.menu": "Plaanida sõnum",
  "schedule.title": "Plaanida sõnum",
  "schedule.quickHour": "Tunni pärast",
  "schedule.quickEvening": "Täna õhtul",
  "schedule.quickMorning": "Homme hommikul",
  "schedule.date": "Kuupäev",
  "schedule.time": "Kellaaeg",
  "schedule.note": "Parley saadab sõnumi valitud ajal ka siis, kui olete rakenduse sulgenud.",
  "schedule.typeFirst": "Kirjutage kõigepealt sõnum, seejärel plaanige see.",
  "schedule.booked": "Saadetakse {when}.",
  "schedule.barTitle": "Plaanitud",
  "schedule.sendsAt": "Saadetakse {when}",
  "schedule.hidden": "Plaanitud sõnum",
  "schedule.sendNow": "Saada kohe",
  "schedule.cancel": "Tühista",
  "poll.question": "Esitage küsimus",
  "poll.option": "Valik {n}",
  "poll.removeOption": "Eemalda valik",
  "poll.addOption": "Lisa valik",
  "poll.multiple": "Luba mitu vastust",
  "voice.play": "Esita häälsõnum",
  "voice.pause": "Peata häälsõnum",
  "voice.yours": "Teie häälsõnum",
  "voice.transcript": "Tekstiversioon",
  "voice.theirs": "Häälsõnum",
  "voice.record": "Salvesta häälsõnum",
  "voice.recording": "Salvestan…",
  "voice.cancel": "Tühista salvestamine",
  "voice.send": "Saada häälsõnum",
  "send.notSent": "Ei saadetud",
  "send.retry": "Proovi uuesti",
  "send.cancel": "Tühista üleslaadimine",
  "send.progress": "Saadan, {percent}",
  "voice.holdHint": "Hoidke salvestamiseks all, vabastage saatmiseks",
  "voice.slideCancel": "Libistage tühistamiseks",
  "voice.lockHint": "Libistage üles lukustamiseks",
  "voice.stop": "Peata ja kuula",
  "voice.delete": "Kustuta salvestis",
  "voice.playRecording": "Esita salvestis",
  "voice.pauseRecording": "Peata salvestis",
  "voice.locked": "Salvestan. Saatke see, kui olete lõpetanud.",
  "voice.cancelled": "Salvestis kustutati",
  "voice.level": "Helitase",
  "mention.message": "Saada sõnum: {name}",
  "mention.everyone": "Kõik selles grupis",
  "mention.list": "Maini kedagi",
  "composer.placeholder": "Sõnum",
  "composer.editPlaceholder": "Muuda sõnumit",
  "composer.editing": "Sõnumi muutmine",
  "composer.emoji": "Emoji ja kleepsud",
  "composer.attach": "Lisa manus",
  "composer.closeAttach": "Sulge manused",
  "composer.send": "Saada",
  "composer.saveEdit": "Salvesta muudatus",
  "composer.exited": "Selle grupi sõnumeid ei saa enam saata.",
  "location.current": "Minu praegune asukoht",
  "location.openMaps": "Ava kaartides",
  "location.liveUntil": "Reaalajas kuni {time}",
  "location.updated": "Uuendatud {time}",
  "location.lastUpdated": "Viimati uuendatud {time}",
  "location.stop": "Lõpeta jagamine",
  "location.share": "Jaga asukohta",
  "location.blockedTitle": "Asukohale juurdepääs on blokeeritud",
  "location.unavailableTitle": "Teie asukoht ei ole saadaval",
  "location.blockedBody": "See brauser ei luba Parleyl näha, kus te asute. Lubage selle saidi jaoks asukoht brauseri seadetes ja proovige uuesti.",
  "location.unavailableBody": "See seade ei suutnud kindlaks teha, kus te asute. Kontrollige, et asukoht oleks sisse lülitatud, ja proovige uuesti.",
  "location.finding": "Otsin, kus te asute…",
  "location.sendCurrent": "Saada oma praegune asukoht",
  "location.accuracy": "Täpsus {distance}",
  "location.waiting": "Ootan teie asukohta",
  "location.shareLive": "Jaga reaalajas asukohta",
  "location.liveHint": "Uuendub siin umbes iga 15 sekundi järel, kui Parley on selles seadmes avatud.",
  "location.liveFor": "Jaga reaalajas asukohta kestusega",
  "emoji.smileys": "Naeratused",
  "emoji.gestures": "Žestid",
  "emoji.hearts": "Südamed",
  "emoji.food": "Toit",
  "emoji.nature": "Loodus",
  "emoji.travel": "Reisimine",
  "emoji.gifs": "GIF-id",
  "emoji.stickers": "Kleepsud",
  "emoji.insert": "Lisa {emoji}",
  "emoji.tab": "Emoji",
  "emoji.search": "Otsi emojit",
  "emoji.recent": "Hiljuti kasutatud",
  "emoji.activities": "Tegevused",
  "emoji.objects": "Esemed",
  "emoji.noResults": "Ükski emoji ei vasta päringule „{query}“",
  "emoji.searchNote": "Otsib inglisekeelsete nimede järgi",
  "emoji.skinTone": "Nahatoon",
  "emoji.tone0": "Vaikimisi",
  "emoji.tone1": "Hele",
  "emoji.tone2": "Keskmiselt hele",
  "emoji.tone3": "Keskmine",
  "emoji.tone4": "Keskmiselt tume",
  "emoji.tone5": "Tume",
  "composer.keyboard": "Kuva klaviatuur",
  "gif.search": "Otsi GIF-e",
  "gif.none": "GIF-e ei leitud.",
  "gif.send": "Saada see GIF",
  "gif.powered": "Toimib GIPHY abil",
  "contactSheet.title": "Jaga kontakti",
  "contactSheet.search": "Otsi nime, kasutajanime või numbri järgi",
  "contactSheet.contacts": "Kontaktid",
  "contactSheet.noMatch": "Keegi ei vasta veel sellele.",
  "contactSheet.empty": "Teie kontaktid ilmuvad siia, kui olete kellegagi vestelnud või helistanud.",
  "wallpaper.title": "Vestluse teema",
  "wallpaper.applied": "{name} rakendatud",
  "wallpaper.chatOnly": "Vestluste teemad kehtivad ainult sellele vestlusele.",
  "wallpaper.defaultHint": "Kasutatakse vestlustele, millel pole oma teemat.",
  "wallpaper.default": "Vaikimisi",
  "wallpaper.paper": "Paber",
  "wallpaper.dusk": "Hämarik",
  "wallpaper.ocean": "Ookean",
  "wallpaper.ember": "Hõõgüsi",
  "wallpaper.moss": "Sammal",
  "background.label": "Taust: {name}",
  "disappearing.title": "Kaduvad sõnumid",
  "disappearing.off": "Väljas",
  "disappearing.offHint": "Sõnumid jäävad alles, kuni need kustutate",
  "disappearing.dayHint": "Sõnumid kaovad ühe päeva pärast",
  "disappearing.weekHint": "Sõnumid kaovad ühe nädala pärast",
  "disappearing.monthsHint": "Sõnumid kaovad kolme kuu pärast",
  "disappearing.note": "Uued sõnumid järgivad seda seadet. Olemasolevaid sõnumeid see ei mõjuta.",
  "disappearing.offToast": "Kaduvad sõnumid on välja lülitatud",
  "disappearing.onToast": "Sõnumid kaovad pärast {length}",
  "info.sent": "Saadetud",
  "info.sending": "Saadan",
  "info.delivered": "Kohale toimetatud",
  "info.notDelivered": "Pole veel kohale toimetatud",
  "info.read": "Loetud",
  "info.notRead": "Pole veel loetud",
  "info.sentToGroup_one": "Saadetud veel {count} inimesele selles grupis.",
  "info.sentToGroup_other": "Saadetud veel {count} inimesele selles grupis.",
  "info.sentToChannel_one": "Saadetud veel {count} inimesele selles kanalis.",
  "info.sentToChannel_other": "Saadetud veel {count} inimesele selles kanalis.",
  "preview.deletedYou": "Te kustutasite selle sõnumi",
  deleteOne: "Kas kustutada sõnum?",
  scrollDown: "Mine uusimale sõnumile",
  "messages": "Sõnumid",
  newBelow_one: "{count} uus sõnum",
  newBelow_other: "{count} uut sõnumit",
  "react.more": "Rohkem reaktsioone",
  "react.title": "Reaktsioonid",
  "react.all": "Kõik {count}",
  "react.tapToRemove": "Puudutage eemaldamiseks",
  "react.summary_one": "{count} reaktsioon. Näita, kes reageeris",
  "react.summary_other": "{count} reaktsiooni. Näita, kes reageeris",
  "voice.speed": "Esitamise kiirus {speed}",
  "voice.position": "Häälsõnumi asukoht",
  "doc.open": "Ava {name}",
  "poll.viewVotes": "Vaata hääli",
  "poll.noVotes": "Hääli pole",
  "reply.label": "Vastus: {name}: {text}",
  "reply.labelYou": "Vastus teie sõnumile: {text}",
  "contact.saveName": "Salvesta {name} kontaktidesse",
  "pinned.of": "Kinnitatud sõnum {index} / {total}",
  "pinned.all": "Kinnitatud sõnumid",
  "pinned.until": "Kinnitatud kuni {when}",
  "tray.remove": "Eemalda see foto",
  "tray.photo": "Foto {index} / {total}",
  "tray.previous": "Eelmine foto",
  "tray.next": "Järgmine foto",
  "tray.show": "Näita fotot {index} / {total}",
  "tray.add": "Lisa fotosid",
  "tray.caption": "Lisa pealkiri",
  "contactSheet.unpick": "Eemalda {name}",
  "contactSheet.send_one": "Saada kontakt",
  "contactSheet.send_other": "Saada {count} kontakti",
  "contactSheet.pick": "Valige, kellega jagada",
  "schedule.actionAt": "Plaanida {when}",
  "schedule.prevMonth": "Eelmine kuu",
  "schedule.nextMonth": "Järgmine kuu",
  "schedule.hour": "Tund",
  "schedule.minute": "Minut",
  "schedule.period": "AM või PM",
  "info.noTime": "Aega pole salvestatud",
  "msg.privately": "Saada eraviisiliselt sõnum",
  "recordingVideoNames_one": "{names} salvestab videot",
  "recordingVideoNames_other": "{names} salvestavad videot",
  "preview.videoNote": "Videosõnum",
  "videoNote.record": "Salvesta videosõnum",
  "videoNote.holdHint": "Hoidke video salvestamiseks all, vabastage saatmiseks",
  "videoNote.switchToVideo": "Lülitu videosõnumile",
  "videoNote.switchToVoice": "Lülitu häälsõnumile",
  "videoNote.send": "Saada videosõnum",
  "videoNote.flip": "Vaheta kaamerat",
  "videoNote.camera": "Kaamera eelvaade",
  "videoNote.time": "Salvestuse kestus",
  "videoNote.locked": "Salvestan videosõnumit. Saatke see, kui olete lõpetanud.",
  "videoNote.hold": "Salvestan videosõnumit. Saatmiseks laske lahti.",
  "videoNote.limitSent": "Videosõnumid võivad olla kuni 1 minuti pikkused, seega teie oma saadeti.",
  "videoNote.play": "Esita videosõnum",
  "videoNote.pause": "Peata videosõnum",
  "videoNote.length": "Videosõnum · {length}",
  "videoNote.load": "Laadi videosõnum",
  "videoNote.muted": "Esitatakse ilma helita",
  "videoNote.yours": "Teie videosõnum",
  "videoNote.theirs": "Videosõnum",
  "intro.encrypted": "Sõnumid ja kõned on otsast-lõpuni krüptitud. Ainult selle vestluse inimesed saavad neid lugeda, kuulata või jagada.",
  "intro.learnMore": "Lisateave",
  "intro.encryptedGroup": "Sõnumid ja kõned on otsast-lõpuni krüptitud. Ainult selle grupi inimesed saavad neid lugeda, kuulata või jagada.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "Valige aeg, mis pole veel möödunud.",
  "wallpaper.doodles": "Kritseldused",
  "wallpaper.sage": "Salvei",
  "wallpaper.mint": "Piparmünt",
  "wallpaper.sky": "Taevas",
  "wallpaper.iris": "Iiris",
  "wallpaper.lavender": "Lavendel",
  "wallpaper.blush": "Õrnroosa",
  "wallpaper.peach": "Virsik",
  "wallpaper.butter": "Võikollane",
  "sticker.search": "Otsi kleepse",
  "sticker.searchNote": "Otsib kleepsude nimede järgi",
  "sticker.noResults": "Ükski kleeps ei vasta päringule „{query}“",
  "sticker.sections": "Kleepsupakid",
  "sticker.recent": "Hiljutised",
  "sticker.favourites": "Lemmikud",
  "sticker.yours": "Teie kleepsud",
  "sticker.create": "Loo",
  "sticker.createLabel": "Loo fotost kleeps",
  "sticker.sendNamed": "Saada kleeps: {name}",
  "sticker.addFavourite": "Lisa lemmikutesse",
  "sticker.removeFavourite": "Eemalda lemmikutest",
  "sticker.favourited": "Lisatud lemmikkleepsude hulka",
  "sticker.unfavourited": "Eemaldatud lemmikkleepsude hulgast",
  "sticker.favouriteFailed": "Seda kleepsu ei saanud selles seadmes salvestada.",
  "sticker.delete": "Kustuta kleeps",
  "sticker.deleted": "Kleeps kustutati",
  "sticker.credit": "Animeeritud kleepsud: Google’i Noto Emoji, litsents CC BY 4.0",
  "stickerMaker.title": "Uus kleeps",
  "stickerMaker.preview": "Nii näeb teie kleeps välja",
  "stickerMaker.hint": "Lohistage fotot, et see paika panna. Suumimiseks sõrmitsege või kasutage liugurit.",
  "stickerMaker.zoom": "Suum",
  "stickerMaker.zoomIn": "Suumi sisse",
  "stickerMaker.zoomOut": "Suumi välja",
  "stickerMaker.shape": "Kleepsu kuju",
  "stickerMaker.rounded": "Ümardatud",
  "stickerMaker.cutOut": "Lõika inimene välja",
  "stickerMaker.cutting": "Inimese otsimine…",
  "stickerMaker.noPerson": "Sellel fotol pole kedagi välja lõigata, seega jääb kleeps ümardatuks.",
  "stickerMaker.cutFailed": "Väljalõikamine pole selles seadmes saadaval, seega jääb kleeps ümardatuks.",
  "stickerMaker.outline": "Valge kontuur",
  "stickerMaker.send": "Saada kleeps",
  "sticker.sendPicture": "Saada see kleeps",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const sl: Translation<typeof en> = {
  "appLock.biometric": "Odkleni s prstnim odtisom ali obrazom",
  "appLock.useBiometric": "Uporabi prstni odtis ali obraz",
  "appLock.biometricReason": "Odkleni Parley",
  "import.media.clear": "Počisti predstavnosti",
  "import.media.clearTitle": "Želite odstraniti predstavnostne vsebine z vseh svojih naprav?",
  "import.media.clearText": "Slike, videoposnetki in datoteke v tem pogovoru bodo odstranjeni z vseh vaših naprav. Sporočila ostanejo.",
  "import.media.clearConfirm": "Počisti predstavnosti",
  "import.media.cleared": "Predstavnostne vsebine odstranjene",
  "import.contacts.title": "Stiki iz datoteke",
  "import.contacts.text": "Uporabite datoteko stikov (.vcf) iz telefona, iCloud ali Google Contacts.",
  "import.contacts.choose": "Izberite datoteko stikov",
  "import.contacts.count_one": "{count} stik s številko",
  "import.contacts.count_two": "{count} stika s številko",
  "import.contacts.count_few": "{count} stiki s številko",
  "import.contacts.count_other": "{count} stikov s številko",
  "import.contacts.find": "Poišči v Parleyju",
  "import.contacts.error": "Ta datoteka nima stikov s številko.",
  "import.row.title": "Uvozi klepete",
  "import.row.sub": "Uvozite klepete iz WhatsAppa ali Telegrama",
  "import.title": "Uvoženi klepeti",
  "import.empty.title": "Ni uvoženih klepetov",
  "import.empty.text": "Pogovori, ki jih uvažate, so šifrirani od konca do konca. Prikazani so na vseh vaših napravah, Parley pa jih ne more brati.",
  "import.count_one": "{count} sporočilo",
  "import.count_two": "{count} sporočili",
  "import.count_few": "{count} sporočila",
  "import.count_other": "{count} sporočil",
  "import.files_one": "{count} datoteka",
  "import.files_two": "{count} datoteki",
  "import.files_few": "{count} datoteke",
  "import.files_other": "{count} datotek",
  "import.choose": "Izberite datoteko",
  "import.another": "Izberite drugo datoteko",
  "import.reading": "Branje datoteke…",
  "import.review.title": "Izberite, kaj uvoziti",
  "import.review.text": "Označite klepete za uvoz. Nato v vsakem izberite svoje ime.",
  "import.review.me": "Katero ime ste vi?",
  "import.review.notSure": "Ne vem",
  "import.review.import_one": "Uvozi {count} klepet",
  "import.review.import_two": "Uvozi {count} klepeta",
  "import.review.import_few": "Uvozi {count} klepete",
  "import.review.import_other": "Uvozi {count} klepetov",
  "import.review.none": "Izberite klepet",
  "import.saving": "Uvažanje… {done} od {total}",
  "import.done.title": "Klepeti uvoženi",
  "import.done.text": "Zdaj so tukaj in ob sinhronizaciji pridejo na vaše druge naprave.",
  "import.missing_one": "{count} datoteka ni bila v izvozu, zato je ni mogoče prikazati.",
  "import.missing_two": "{count} datoteki nista bili v izvozu, zato ju ni mogoče prikazati.",
  "import.missing_few": "{count} datoteke niso bile v izvozu, zato jih ni mogoče prikazati.",
  "import.missing_other": "{count} datotek ni bilo v izvozu, zato jih ni mogoče prikazati.",
  "import.error.notExport": "To ni izvoz iz WhatsAppa ali Telegrama.",
  "import.error.read": "Parley ne more prebrati te datoteke.",
  "import.viewer.note": "Šifrirano od konca do konca. Parley teh pogovorov ne more brati, prikazani pa so na vseh vaših napravah.",
  "import.syncing": "Pošiljanje na vaše druge naprave…",
  "import.media.missing": "Ni v izvozu",
  "import.media.open": "Odpri",
  "import.remove": "Odstrani klepet",
  "import.remove.title": "Želite odstraniti ta klepet?",
  "import.remove.text": "Odstranjen bo s te naprave in z vaših drugih naprav. Vaša izvožena datoteka se ne spremeni.",
  "import.remove.confirm": "Odstrani",
  "import.how.title": "Kako izvoziti",
  "import.how.whatsapp": "V WhatsAppu odprite klepet in izberite Izvozi klepet. Izberite Vključi medije, da uvozite fotografije in glasovna sporočila, nato datoteko shranite.",
  "import.how.telegram": "V Telegram Desktop izberite Izvozi zgodovino klepeta in izberite JSON. Nato tukaj izberite to datoteko.",
  "chats.showUpdates": "Prikaži posodobitve",
  "chats.showUpdatesOn": "Posodobitve se prikazujejo na seznamu klepetov",
  "chats.showUpdatesOff": "Posodobitve so skrite na seznamu klepetov",
  "notify.testAlert": "Pošlji testno obvestilo",
  "notify.testAlertSub": "Pošlje eno na vsako vašo napravo",
  "notify.testAlertOff": "Najprej vklopite obvestila zgoraj",
  "notify.testAlertSend": "Pošlji",
  "notify.testSent": "Testno obvestilo je poslano. Prispeti bi moralo v nekaj sekundah.",
  "notify.testNone": "Še nobena naprava ni nastavljena za obvestila.",
  "notify.testBody": "Obvestila delujejo na tej napravi.",
  "privacy.messagesQuestion": "Kdo vam lahko piše",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Nihče ne more začeti klepeta z vami",
  "backup.sub": "Sporočila hranite v datoteki, ki jo odpre samo vaša geslna fraza",
  "backup.saveTitle": "Shranjevanje varnostne kopije",
  "backup.saveBody": "Parley zapiše sporočila, ki jih je ta brskalnik prebral, v eno datoteko in jo šifrira z vašo geslno fraze. Parley datoteke ne hrani. Če izgubite geslno frazo, varnostne kopije ni mogoče odpreti.",
  "backup.passphrase": "Geslna fraza",
  "backup.again": "Ponovno vnesite geslno frazo",
  "backup.save": "Shraniti varnostno kopijo",
  "backup.saving": "Ustvarjam varnostno kopijo…",
  "backup.saved_one": "Shranjena je varnostna kopija z {count} sporočilom.",
  "backup.saved_two": "Shranjena je varnostna kopija z {count} sporočiloma.",
  "backup.saved_few": "Shranjena je varnostna kopija z {count} sporočili.",
  "backup.saved_other": "Shranjena je varnostna kopija z {count} sporočili.",
  "backup.restoreTitle": "Obnovitev varnostne kopije",
  "backup.restoreBody": "Izberite datoteko varnostne kopije in vnesite njeno geslno frazo. Sporočila se vrnejo v ta brskalnik, stran pa se ponovno naloži.",
  "backup.file": "Datoteka varnostne kopije",
  "backup.restore": "Obnoviti",
  "backup.restoring": "Obnavljam…",
  "backup.restored_one": "Obnovljeno je {count} sporočilo. Ponovno nalaganje…",
  "backup.restored_two": "Obnovljeni sta {count} sporočili. Ponovno nalaganje…",
  "backup.restored_few": "Obnovljena so {count} sporočila. Ponovno nalaganje…",
  "backup.restored_other": "Obnovljenih je {count} sporočil. Ponovno nalaganje…",
  back: "Nazaj na nastavitve",
  title: "Nastavitve",
  "section.account": "Račun",
  "section.privacy": "Zasebnost",
  "section.devices": "Povezane naprave",
  "section.chats": "Klepeti",
  "section.notifications": "Obvestila",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Dostopnost",
  "section.storage": "Vaši podatki",
  "section.help": "Pomoč in o aplikaciji",
  "section.notFound": "Ni najdeno",
  "section.missing": "Ta stran z nastavitvami ne obstaja.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Svetla",
  "appearance.themeDark": "Temna",
  "appearance.languageHint": "Meniji in oznake se spremenijo takoj. Sporočila ostanejo v jeziku, v katerem so bila napisana.",
  "home.aboutEmpty": "Dodajte vrstico o sebi",
  "home.accountSub": "Fotografija, ime, uporabniško ime, telefonska številka, geslo, vaši podatki",
  "home.privacySub": "Zadnja aktivnost, fotografija, opis, skupine, stanje, potrditve branja, blokirane osebe",
  "home.devicesSub": "Kje ste prijavljeni, povežite novo napravo",
  "home.chatsSub": "Novi klepeti, arhiv, predstavnosti, zaklenjeni klepeti",
  "home.notificationsSub": "Sporočila, skupine, klici, ton sporočil",
  "home.accessibilitySub": "Gibanje, velikost besedila, kontrast",
  "home.helpSub": "Vprašanja, bližnjice na tipkovnici, kaj Parley še ne počne",
  "home.signOut": "Odjava",
  "home.signingOut": "Odjavljam…",
  "home.signOutTitle": "Ali se želite odjaviti iz Parleyja?",
  "home.signOutBody": "Ta brskalnik bo pozabil vaše klepete in ključe. Ponovno se lahko prijavite kadar koli.",
  "home.signOutAction": "Odjaviti se",
  "home.signedInAs": "Prijavljeni ste kot {handle}",
  "account.photoUpdated": "Profilna fotografija je posodobljena",
  "account.photoRemoved": "Profilna fotografija je odstranjena",
  "account.name": "Ime",
  "account.about": "O meni",
  "account.saveProfile": "Shraniti profil",
  "account.profileSaved": "Profil je shranjen",
  "account.saving": "Shranjujem…",
  "profile.editName": "Urediti ime",
  "profile.editAbout": "Urediti opis",
  "profile.addAbout": "Dodajte vrstico o sebi",
  "profile.hint": "Dotaknite se imena, vrstice ali naslovne slike, da jo spremenite.",
  "profile.bannerUpdated": "Naslovna slika je posodobljena",
  "profile.bannerRemoved": "Naslovna slika je odstranjena",
  "bump.open": "Deljenje s trkom",
  "bump.title": "Deljenje s trkom",
  "bump.listenTitle": "Dotaknite se telefonov skupaj",
  "bump.timeout": "Noben telefon ni bil dovolj blizu",
  "bump.again": "Poskusite znova",
  "bump.noSound": "Ta brskalnik ne more deliti z zvokom",
  "bump.micOff": "Za trkanje dovolite Parleyju dostop do mikrofona",
  "bump.save": "Shraniti stik",
  "bump.notNow": "Ne zdaj",
  "bump.saved": "Shranjeno med stike",
  "username.title": "Uporabniško ime",
  "username.changed": "Vaše uporabniško ime je zdaj {handle}",
  "username.wait": "Uporabniško ime ste nedavno spremenili. Znova ga lahko spremenite {date}.",
  "username.invalid": "Uporabite od 3 do 24 malih črk, številk, pik ali podčrtajev.",
  "username.rules": "Od 3 do 24 malih črk, številk, pik ali podčrtajev. Uporabniško ime lahko spremenite enkrat na 14 dni.",
  "username.change": "Spremeniti uporabniško ime",
  "phone.title": "Telefonska številka",
  "phone.placeholder": "Neobvezno, npr. +61 400 000 000",
  "phone.hint": "Ljudje vas lahko najdejo po številki, ko iščejo na Parleyju. Vaša številka nikoli ni prikazana v rezultatih iskanja.",
  "phone.save": "Shraniti številko",
  "phone.saved": "Telefonska številka je shranjena",
  "phone.removed": "Telefonska številka je odstranjena",
  "password.title": "Geslo",
  "password.mismatch": "Novi gesli se ne ujemata.",
  "password.changed": "Geslo je spremenjeno. Druge naprave so odjavljene.",
  "password.current": "Trenutno geslo",
  "password.newPlaceholder": "Novo geslo ({min} ali več znakov)",
  "password.new": "Novo geslo",
  "password.againPlaceholder": "Ponovno vnesite novo geslo",
  "password.confirm": "Potrdite novo geslo",
  "password.changing": "Spreminjam…",
  "password.change": "Spremeniti geslo",
  "twoStep.title": "Dvostopenjsko preverjanje",
  "passkeys.title": "Ključi za dostop",
  "passkeys.intro": "Prijavite se s prstnim odtisom, obrazom ali zaklepanjem zaslona namesto z geslom.",
  "passkeys.none": "Še ni ključev za dostop.",
  "passkeys.addedOn": "Dodano {date}",
  "passkeys.lastUsed": "Nazadnje uporabljeno {date}",
  "passkeys.neverUsed": "Še ni uporabljeno",
  "passkeys.namePlaceholder": "Poimenujte ta ključ za dostop",
  "passkeys.add": "Dodati ključ za dostop",
  "passkeys.remove": "Odstraniti",
  "passkeys.removeTitle": "Ali želite odstraniti ta ključ za dostop?",
  "passkeys.removeText": "Z njim se ne boste mogli več prijaviti.",
  "passkeys.removed": "Ključ za dostop je odstranjen",
  "passkeys.added": "Ključ za dostop je dodan",
  "passkeys.unsupported": "Ta brskalnik ne more uporabljati ključev za dostop.",
  "passkeys.defaultName": "Ključ za dostop",
  "twoStep.turnedOn": "Dvostopenjsko preverjanje je vklopljeno",
  "twoStep.turnedOff": "Dvostopenjsko preverjanje je izklopljeno",
  "twoStep.checking": "Preverjam…",
  "twoStep.onText": "Vklopljeno. Za prijavo potrebujete kodo iz aplikacije za overjanje.",
  "twoStep.yourPassword": "Vaše geslo",
  "twoStep.passwordLabel": "Geslo za izklop dvostopenjskega preverjanja",
  "twoStep.turnOff": "Izklopiti",
  "twoStep.turnOffButton": "Izklopiti dvostopenjsko preverjanje",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopirati nastavitveni ključ",
  "twoStep.keyCopied": "Nastavitveni ključ je kopiran",
  "twoStep.codePlaceholder": "Šestmestna koda",
  "twoStep.codeLabel": "Koda iz vaše aplikacije",
  "twoStep.turnOn": "Vklopiti",
  "twoStep.offText": "Izklopljeno. Dodajte drugi korak za prijavo z nove naprave.",
  "twoStep.setUp": "Nastaviti",
  "recovery.title": "Obnovitvena koda",
  "recovery.created": "Nova obnovitvena koda je ustvarjena. Stara ne deluje več.",
  "recovery.text": "To kodo uporabite z uporabniškim imenom za ponastavitev pozabljenega gesla. Z ustvarjanjem nove kode preneha delovati stara.",
  "recovery.passwordLabel": "Geslo za ustvarjanje nove obnovitvene kode",
  "recovery.createCode": "Ustvariti novo kodo",
  "recovery.createNew": "Ustvariti novo obnovitveno kodo",
  "recovery.sheetTitle": "Vaša nova obnovitvena koda",
  "recovery.sheetText": "Zapišite jo in shranite na varno. Ne bo je mogoče znova prikazati.",
  "recovery.saved": "Shranjeno",
  "data.download": "Prenesti moje podatke",
  "data.downloadSub": "ZIP z vašimi klepeti, klici, stanji, nastavitvami in predstavnostmi",
  "deleteAccount.row": "Izbrisati račun",
  "deleteAccount.rowSub": "Odstranite vaš profil, klepete, ki ste jih začeli, in vaše podatke",
  "deleteAccount.title": "Ali želite izbrisati svoj račun?",
  "deleteAccount.body": "Tega ni mogoče razveljaviti. Zapustili boste vsako skupino, vaša sporočila bodo odstranjena iz klepetov, vaši stiki pa bodo tam, kjer ste bili, videli „Izbrisan račun“.",
  "deleteAccount.name": "Izbrisan račun",
  "deleteAccount.passwordLabel": "Geslo za izbris računa",
  "deleteAccount.keep": "Ohraniti račun",
  "deleteAccount.deleting": "Brišem…",
  "visibility.everyone": "Vsi",
  "visibility.contacts": "Moji stiki",
  "visibility.nobody": "Nihče",
  "privacy.lastSeen": "Zadnja aktivnost na spletu",
  "privacy.lastSeenQuestion": "Kdo lahko vidi, kdaj ste bili nazadnje na spletu",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilna fotografija",
  "privacy.photoQuestion": "Kdo lahko vidi vašo profilno fotografijo",
  "privacy.about": "O meni",
  "privacy.aboutQuestion": "Kdo lahko vidi vašo vrstico o meni",
  "privacy.groups": "Skupine",
  "privacy.groupsQuestion": "Kdo vas lahko doda v skupine",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Klici",
  "privacy.silenceCalls": "Utišanje neznanih klicateljev",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Sporočila",
  "privacy.readReceipts": "Potrditve branja",
  "privacy.readReceiptsSub": "Modri kljukici, ko ste prebrali sporočilo",
  "privacy.typing": "Kazalnik tipkanja",
  "privacy.typingSub": "Dovolite ljudem, da vidijo, ko tipkate",
  "privacy.blocked": "Blokirani ({count})",
  "privacy.noneBlocked": "Nihče ni blokiran",
  "privacy.unknownPerson": "Neznana oseba",
  "privacy.unblocked": "Odblokirano",
  "devices.title": "Uporaba Parleyja v drugem brskalniku",
  "devices.text": "Tukaj prikažite kodo, jo na drugi napravi optično preberite ali vnesite, nato pa jo dovolite. Na novem brskalniku geslo ni potrebno.",
  "devices.signedIn": "Prijavljeno",
  "devices.thisDevice": "{device} · ta naprava",
  "devices.activeNow": "Zdaj aktivno · od {since}",
  "devices.lastActive": "Nazadnje aktivno {when} · od {since}",
  "devices.signOut": "Odjaviti {device}",
  "devices.signedOut": "Ta naprava je odjavljena",
  "devices.othersTitle": "Ali želite odjaviti druge naprave?",
  "devices.othersBody": "Povsod, razen na tej napravi, se boste morali znova prijaviti.",
  "devices.othersAction": "Odjaviti druge",
  "devices.othersDone": "Druge naprave so odjavljene",
  "devices.signOutAll": "Odjaviti se z vseh drugih naprav",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Brskalnik",
  "devices.unknownOs": "Neznana naprava",
  "timer.off": "Izklopljeno",
  "timer.offSub": "Sporočila ostanejo, dokler jih kdo ne izbriše",
  "timer.24h": "24 ur",
  "timer.24hSub": "Sporočila izginejo po enem dnevu",
  "timer.7d": "7 dni",
  "timer.7dSub": "Sporočila izginejo po enem tednu",
  "timer.90d": "90 dni",
  "timer.90dSub": "Sporočila izginejo po treh mesecih",
  "chats.display": "Prikaz",
  "chats.enterSends": "Enter pošlje",
  "chats.enterSendsSub": "Na računalniku: Enter pošlje, Shift+Enter doda vrstico",
  "chats.listOpensOn": "Seznam klepetov se odpre na",
  "chats.newChats": "Novi klepeti",
  "chats.timer": "Privzeta izginjajoča sporočila",
  "chats.timerOffSub": "Izklopljeno. Novi klepeti ohranijo svoja sporočila",
  "chats.timerOn": "Novi klepeti se začnejo z {length}",
  "chats.timerOff": "Novi klepeti ohranijo svoja sporočila",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arhiv",
  "chats.keepArchived": "Ohrani klepete v arhivu",
  "chats.keepArchivedOn": "Nova sporočila jih ne odarhivirajo",
  "chats.keepArchivedOff": "Nova sporočila jih vrnejo",
  "chats.links": "Povezave",
  "chats.linkPreviews": "Predogledi povezav",
  "chats.linkPreviewsOn": "Kartice za spletne povezave v klepetih",
  "chats.linkPreviewsOff": "Brez kartic in brez prenosa povezav, ki jih pošljete",
  "chats.voiceTranscripts": "Prepisi glasovnih sporočil",
  "chats.voiceTranscriptsOn": "Glasovna sporočila dobijo pisno različico, poslano skupaj z njimi.",
  "chats.voiceTranscriptsOff": "Glasovna sporočila se pošljejo brez pisne različice.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Zgodovina",
  "chats.clearAll": "Počistiti vse klepete",
  "chats.clearAllSub": "Izprazni vse klepete. Klepeti ostanejo na vašem seznamu.",
  "chats.clearAllTitle": "Ali želite počistiti vse klepete?",
  "chats.clearAllBody": "Vsa sporočila bodo odstranjena iz vaših klepetov. Skupine in stiki ostanejo.",
  "chats.clearAllAction": "Počistiti vse",
  "chats.cleared": "Vsi klepeti so počiščeni",
  "locked.count_one": "{count} klepet, odprt z vašim PIN-om",
  "locked.count_two": "{count} klepeta, odprta z vašim PIN-om",
  "locked.count_few": "{count} klepeti, odprti z vašim PIN-om",
  "locked.count_other": "{count} klepetov, odprtih z vašim PIN-om",
  "locked.none": "Trenutno ni nobenega zaklenjenega",
  "locked.start": "Za začetek zaklenite klepet na njegovem zaslonu z informacijami",
  "locked.show": "Prikaži na seznamu klepetov",
  "locked.showOn": "Vrstica na vrhu Klepetov",
  "locked.showOff": "Odprite jih samo tukaj",
  "locked.showLabel": "Prikaži zaklenjene klepete na seznamu klepetov",
  "locked.changePin": "Spremeniti PIN",
  "locked.changePinSub": "PIN, ki odpre vse zaklenjene klepete",
  "locked.turnOff": "Izklopiti zaklep klepeta",
  "locked.turnOffSub": "Odklene vse klepete in pozabi PIN",
  "locked.currentPin": "Vnesite trenutni PIN",
  "locked.currentPinHint": "Tistega, ki ga uporabljate za odpiranje zaklenjenih klepetov.",
  "locked.newPin": "Izberite nov PIN",
  "locked.newPinHint": "Od 4 do 6 števk.",
  "locked.newPinAgain": "Ponovno vnesite nov PIN",
  "locked.pinChanged": "PIN je spremenjen",
  "locked.turnOffHint": "Vsak zaklenjen klepet se vrne med Klepete, PIN pa bo pozabljen.",
  "locked.turnedOff": "Zaklep klepeta je izklopljen. Zaklenjeni klepeti so spet med Klepeti.",
  "notify.desktopOn": "Namizna obvestila so vklopljena",
  "notify.stayOff": "Obvestila ostanejo izklopljena",
  "notify.pushOn": "Obvestila so vklopljena za ta brskalnik",
  "notify.pushOff": "Obvestila so izklopljena za ta brskalnik",
  "notify.closedOn": "Vklopljeno za ta brskalnik, tudi ko je Parley zaprt",
  "notify.closedOff": "Prejemajte sporočila in klice v tem brskalniku, ko je Parley zaprt",
  "notify.blocked": "Blokirano v nastavitvah spletnega mesta v vašem brskalniku",
  "notify.closedUnsupported": "Ta brskalnik ne more prikazovati obvestil, ko je Parley zaprt",
  "notify.messages": "Sporočila",
  "notify.messagesSub": "Nova sporočila v pogovorih z eno osebo",
  "notify.groups": "Skupine",
  "notify.groupsSub": "Nova sporočila v skupinah in objavah",
  "notify.calls": "Klici",
  "notify.callsSub": "Dohodni glasovni klici in videoklici",
  "notify.previews": "Prikaži predoglede",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Zvoki",
  "notify.soundsSub": "Zvok ob vsakem obvestilu",
  "notify.permGranted": "Vklopljeno, ko je Parley odprt v drugem zavihku",
  "notify.permUnsupported": "Ni podprto v tem brskalniku",
  "notify.permDefault": "Dovolite, da se obvestila prikažejo, ko ste drugje",
  "notify.desktop": "Namizna obvestila",
  "notify.allow": "Dovoliti",
  "notify.on": "Vklopljeno",
  "notify.off": "Izklopljeno",
  "notify.closed": "Obvestila, ko je Parley zaprt",
  "notify.sendFor": "Obvestila za",
  "notify.tone": "Ton sporočil",
  "notify.play": "Predvajanje: {tone}",
  "notify.toneOn": "Predvaja se, ko prispe sporočilo, medtem ko je Parley odprt, razen če je ta klepet na zaslonu ali utišan.",
  "notify.toneOff": "Zvoki so izklopljeni, zato sporočila prihajajo tiho. Za slišanje tega tona vklopite zvoke zgoraj.",
  "notify.footer": "Namizna obvestila se prikažejo, ko je Parley odprt v zavihku v ozadju. Obvestila, ko je Parley zaprt, se nastavijo za vsak brskalnik posebej. Na iPhonu in iPadu najprej dodajte Parley na začetni zaslon, nato ga tam vklopite.",
  "tone.glass": "Steklo",
  "tone.glassHint": "Dva svetla dotika",
  "tone.pop": "Pop",
  "tone.popHint": "Hiter dvigajoč se zvok",
  "tone.chime": "Zvonec",
  "tone.chimeHint": "Tri naraščajoče note",
  "tone.drop": "Kapljica",
  "tone.dropHint": "Padajoča vodna kapljica",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Shranjeno za vaš račun",
  "storage.chats": "Klepeti",
  "storage.texts": "Besedilna sporočila",
  "storage.media": "Fotografije, glasovna sporočila in nalepke",
  "storage.documents": "Dokumenti",
  "storage.none": "Nič",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stanja",
  "storage.statusesValue": "{mine} vaših · {others} od drugih",
  "storage.calls": "Vnosi v dnevniku klicev",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Gibanje in kontrast",
  "a11y.reduceMotion": "Zmanjšati gibanje",
  "a11y.reduceMotionSub": "Izklopite večino animacij",
  "a11y.highContrast": "Visok kontrast",
  "a11y.highContrastSub": "Močnejši robovi in besedilo",
  "a11y.textSize": "Velikost besedila",
  "a11y.sizeDefault": "Privzeto",
  "a11y.sizeLarger": "Večje",
  "a11y.sizeLargest": "Največje",
  "a11y.textNote": "Besedilo se poveča po vsej aplikaciji.",
  "help.shortcutsSub": "Iskanje, nov klepet, arhiv, pošiljanje",
  "help.questions": "Pogosta vprašanja",
  "help.q1": "Kako najdem nekoga?",
  "help.a1": "Dotaknite se gumba za pisanje v Klepetih in iščite po imenu, uporabniškem imenu ali telefonski številki. Oseba se prikaže le, če ima račun na Parleyju.",
  "help.q2": "Kako začnem skupino?",
  "help.a2": "Dotaknite se gumba za pisanje, izberite Nova skupina, izberite osebe in nato skupini dajte ime.",
  "help.q3": "Kaj so skupnosti?",
  "help.a3": "Skupnost ima kanal z objavami, v katerem objavljajo samo njeni skrbniki, in vse skupine, ki jih začnejo njeni člani. Pridružite se jim v razdelku Skupnosti.",
  "help.q4": "Kako delujejo načrtovani klici?",
  "help.q5": "Kako delujejo skupinski klici?",
  "help.q6": "Kako skrijem klepet?",
  "help.a6": "Odprite njegov zaslon z informacijami in vklopite Zaklep klepeta. Premakne se med Zaklenjene klepete na vrhu Klepetov, ki se odprejo s PIN-om.",
  "help.version": "Parley {version}",
  "home.pick": "Izberite razdelek, da vidite in spremenite njegove nastavitve.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Tema klepeta",
  "wallpaper.plain": "Enobarvno",
  "wallpaper.photo": "Vaša fotografija",
  "wallpaper.upload": "Naložiti fotografijo",
  "wallpaper.change": "Spremeniti fotografijo",
  "wallpaper.uploading": "Nalagam fotografijo…",
  "wallpaper.photoSet": "Fotografija je nastavljena kot tema klepeta",
  "wallpaper.photoRemoved": "Fotografija je odstranjena",
  "wallpaper.remove": "Odstraniti fotografijo",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Kaj vidijo drugi",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Vsak na Parleyju",
  "privacy.contactsSub": "Osebe, s katerimi ste klepetali ali klicali",
  "privacy.hiddenSub": "Skrito pred vsemi",
  "privacy.noAddSub": "Nihče vas ne more dodati",
  "privacy.photoNote": "Osebe, ki ne vidijo vaše fotografije, vidijo vaše začetnice.",
  "privacy.blockedTitle": "Blokirani",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Če želite nekoga blokirati, odprite podatke o njegovem klepetu.",
  "privacy.unblock": "Odblokirati",
  "privacy.unblockName": "Odblokirati {name}",
  "notify.style": "Slog obvestil",
  "notify.reactions": "Odzivi",
  "notify.reactionsSub": "Ko se nekdo odzove na vaše sporočilo",
  "chats.callLog": "Zgodovina klicev",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Zgodovina klicev se hrani, dokler je ne izbrišete",
  "chats.callLogOn": "Dnevniki klicev se izbrišejo po {length}",
  "chats.fullQuality": "Pošiljaj fotografije v polni kakovosti",
  "chats.fullQualitySub": "Fotografije ohranijo velikost in podrobnosti",
  "appLock.title": "Zaklep aplikacije",
  "appLock.note": "Zahteva PIN za odpiranje Parley v tej napravi. To ni zaklep vašega telefona. Shranjen je samo v tej napravi in zaklene zaslon; klepeti ostanejo takšni, kot so.",
  "appLock.onSub": "Vklopljeno. Parley po nekaj časa odsotnosti zahteva svoj PIN",
  "appLock.offSub": "Izklopljeno. Parley se odpre brez PIN-a",
  "appLock.setTitle": "Vklopi zaklep aplikacije",
  "appLock.turnOn": "Vklopi",
  "appLock.on": "Zaklep aplikacije je vklopljen",
  "appLock.off": "Zaklep aplikacije je izklopljen",
  "appLock.change": "Spremeni PIN",
  "appLock.changeSub": "Izberite nov PIN za zaklep aplikacije",
  "appLock.changed": "PIN zaklepa aplikacije je spremenjen",
  "appLock.turnOff": "Izklopi zaklep aplikacije",
  "appLock.offHint": "Za izklop vnesite PIN zaklepa aplikacije",
  "appLock.after": "Zakleni po",
  "appLock.now": "Takoj",
  "appLock.oneMinute": "1 minuta odsotnosti",
  "appLock.fiveMinutes": "5 minut odsotnosti",
  "appLock.newPin": "Nov PIN",
  "appLock.newPinHint": "4 do 6 številk",
  "appLock.again": "Vnesite ponovno",
  "appLock.currentPin": "Trenutni PIN",
  "appLock.currentPinHint": "PIN, ki ga trenutno uporabljate",
  "appLock.enter": "Vnesite svoj PIN",
  "appLock.lockedHint": "4 do 6 številk",
  "appLock.lockedTitle": "Parley je zaklenjen",
  "appLock.lockedSub": "Za odpiranje vnesite PIN zaklepa aplikacije",
  "appLock.unlock": "Odkleni",
  "clockOff": "Ura v vaši napravi je za {minutes} minut narobe, zato so časi na sporočilih, ki jih pošiljate, lahko napačni. V nastavitvah naprave vklopite samodejni datum in čas.",
  "home.invite": "Povabi prijatelja",
  "home.inviteSub": "Pošlji nekomu povezavo do Parleyja",
  "home.inviteText": "Pridruži se mi v Parleyju",
  "help.feedbackSub": "Povej ekipi, kaj deluje in kaj ne",
  "help.privacy": "Politika zasebnosti",
  "help.privacySub": "Kako Parley ravna s tvojimi podatki",
  "storage.sent": "Poslano",
  "storage.received": "Prejeto",
  "storage.mediaSent": "Poslane fotografije, videoposnetki, glasovna sporočila in datoteke",
  "storage.mediaReceived": "Prejete fotografije, videoposnetki, glasovna sporočila in datoteke",
  "storage.lessData": "Za klice porabi manj podatkov",
  "storage.lessDataOn": "Nižja kakovost, manj podatkov",
  "storage.lessDataOff": "Polna kakovost",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Poraba omrežja",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Zaščita naslova IP v klicih",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Dovoli učinke kamere",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Klici neznanih oseb",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Zvoni kot običajno",
  "privacy.filterNeverSub": "Klici vseh, ki vas lahko pokličejo, zvonijo kot običajno.",
  "privacy.filterAsk": "Vprašaj, zakaj kličejo",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Vaše ime in fotografija, klepeti za uvoz in obvestila",
  "help.a4": "Odprite Klice in se dotaknite možnosti Načrtovati ali pa se dotaknite možnosti Načrtovati v podatkih o osebi. Izberite koga, dan in uro. Parley vas opomni pet minut prej, klic pa se začne z njegove kartice v razdelku Prihajajoči.",
  "help.a5": "Dotaknite se gumba za klic v skupini. Glasovni klic ali videoklic pozvoni vsem v skupini, ki so prosti; glasovni klepet ne pozvoni nikomur, drugi pa se pridružijo, ko želijo. Vsak v skupini se lahko klicu, ki poteka, pridruži prek pasice na vrhu klepeta. Do 16 oseb.",
  "locked.note": "Zaklep klepeta skrije klepete z vaših zaslonov, njihova obvestila pa ne prikazujejo imen ali besedila. Zaklenjeni klepeti so šifrirani od konca do konca kot vsi drugi klepeti; PIN jih le skrije v tej napravi.",
  "qr.open": "QR koda",
  "qr.title": "QR koda",
  "qr.mine": "Moja koda",
  "qr.scan": "Skeniraj kodo",
  "qr.contact": "Stik v Parleyju",
  "qr.codeLabel": "QR koda za pošiljanje sporočil osebi {name} na Parleyju",
  "qr.private": "Vaša QR koda je zasebna. Vsak, s komer jo delite, jo lahko skenira in vam pošlje sporočilo, tudi če vam lahko pišejo samo vaši stiki.",
  "qr.copyLink": "Kopirati povezavo",
  "qr.copied": "Povezava je kopirana",
  "qr.shareText": "Pošljite sporočilo osebi {name} na Parleyju",
  "qr.reset": "Ponastaviti QR kodo",
  "qr.resetTitle": "Želite ponastaviti QR kodo?",
  "qr.resetBody": "Vaša trenutna QR koda in povezava ne bosta več delovali. Kdor ju ima, bo potreboval vašo novo kodo.",
  "qr.resetAction": "Ponastaviti",
  "qr.resetDone": "QR koda je ponastavljena",
  "qr.pointCamera": "Usmerite kamero v QR kodo Parleyja",
  "qr.scanHint": "Skenirajte QR kodo Parleyja druge osebe, da vidite, kdo je, in ji pošljete sporočilo.",
  "qr.fromPhoto": "Skenirati s fotografije",
  "qr.scanAgain": "Skenirati znova",
  "qr.reading": "Berem fotografijo…",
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
  "data.preparing": "Pripravljam vaš prenos",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const hu: Translation<typeof en> = {
  "appLock.biometric": "Feloldás ujjlenyomattal vagy arccal",
  "appLock.useBiometric": "Ujjlenyomat vagy arc használata",
  "appLock.biometricReason": "A Parley feloldása",
  "import.media.clear": "Médiatartalmak törlése",
  "import.media.clearTitle": "Törölje a médiát az összes eszközéről?",
  "import.media.clearText": "A beszélgetés fényképei, videói és fájljai törlődnek az összes eszközéről. Az üzenetek megmaradnak.",
  "import.media.clearConfirm": "Médiatartalmak törlése",
  "import.media.cleared": "A média törölve",
  "import.contacts.title": "Névjegyek fájlból",
  "import.contacts.text": "Használjon névjegyfájlt (.vcf) telefonjáról, iCloudról vagy Google Contacts-ból.",
  "import.contacts.choose": "Válasszon névjegyfájlt",
  "import.contacts.count_one": "{count} névjegy számmal",
  "import.contacts.count_other": "{count} névjegy számmal",
  "import.contacts.find": "Keresés a Parleyben",
  "import.contacts.error": "Ez a fájl nem tartalmaz számmal rendelkező névjegyet.",
  "import.row.title": "Csevegések importálása",
  "import.row.sub": "Csevegések behozása WhatsAppból vagy Telegramból",
  "import.title": "Importált csevegések",
  "import.empty.title": "Nincsenek importált csevegések",
  "import.empty.text": "Az importált beszélgetések végpontok közötti titkosítással készülnek. Minden eszközén megjelennek, a Parley pedig nem tudja elolvasni őket.",
  "import.count_one": "{count} üzenet",
  "import.count_other": "{count} üzenet",
  "import.files_one": "{count} fájl",
  "import.files_other": "{count} fájl",
  "import.choose": "Fájl kiválasztása",
  "import.another": "Másik fájl kiválasztása",
  "import.reading": "Fájl olvasása…",
  "import.review.title": "Válaszd ki, mit importálj",
  "import.review.text": "Jelöld be az importálandó csevegéseket. Utána válaszd ki a neved mindegyikben.",
  "import.review.me": "Melyik név a tiéd?",
  "import.review.notSure": "Nem tudom",
  "import.review.import_one": "{count} csevegés importálása",
  "import.review.import_other": "{count} csevegés importálása",
  "import.review.none": "Válassz egy csevegést",
  "import.saving": "Importálás… {done} / {total}",
  "import.done.title": "A csevegések importálva",
  "import.done.text": "Most már itt vannak, és szinkronizáláskor eljutnak a többi eszközére.",
  "import.missing_one": "{count} fájl nincs benne az exportban, ezért nem jeleníthető meg.",
  "import.missing_other": "{count} fájl nincs benne az exportban, ezért nem jeleníthető meg.",
  "import.error.notExport": "Ez nem WhatsApp vagy Telegram exportfájl.",
  "import.error.read": "A Parley nem tudta beolvasni ezt a fájlt.",
  "import.viewer.note": "Végpontok közötti titkosítás. A Parley nem olvashatja ezeket a beszélgetéseket, és minden eszközén megjelennek.",
  "import.syncing": "Küldés a többi eszközére…",
  "import.media.missing": "Nincs az exportban",
  "import.media.open": "Megnyitás",
  "import.remove": "Csevegés eltávolítása",
  "import.remove.title": "Eltávolítod ezt a csevegést?",
  "import.remove.text": "Eltávolításra kerül erről az eszközről és a többi eszközéről. Az exportfájl nem változik.",
  "import.remove.confirm": "Eltávolítás",
  "import.how.title": "Exportálás módja",
  "import.how.whatsapp": "A WhatsAppban nyisd meg a csevegést, és válaszd a Csevegés exportálása lehetőséget. Fotók és hangüzenetek importálásához válaszd a Média hozzáadása lehetőséget, majd mentsd a fájlt.",
  "import.how.telegram": "A Telegram Desktopban válaszd a Csevegési előzmények exportálása lehetőséget, majd a JSON formátumot. Utána itt válaszd ki ezt a fájlt.",
  "chats.showUpdates": "Frissítések megjelenítése",
  "chats.showUpdatesOn": "A frissítések megjelennek a csevegéslistádban",
  "chats.showUpdatesOff": "A frissítések el vannak rejtve a csevegéslistádból",
  "notify.testAlert": "Teszt-értesítés küldése",
  "notify.testAlertSub": "Minden eszközödre küld egyet",
  "notify.testAlertOff": "Előbb kapcsold be fent az értesítéseket",
  "notify.testAlertSend": "Küldés",
  "notify.testSent": "A teszt-értesítés elküldve. Néhány másodpercen belül meg kell érkeznie.",
  "notify.testNone": "Még nincs értesítésekre beállított eszköz.",
  "notify.testBody": "Az értesítések működnek ezen az eszközön.",
  "privacy.messagesQuestion": "Ki üzenhet Önnek",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Senki sem indíthat csevegést Önnel",
  "backup.sub": "Az üzeneteit olyan fájlban tartja, amelyet csak a jelmondata nyit meg",
  "backup.saveTitle": "Biztonsági mentés mentése",
  "backup.saveBody": "A Parley egy fájlba írja azokat az üzeneteket, amelyeket ez a böngésző beolvasott, és a fájlt az Ön jelmondatával titkosítja. A Parley nem őrzi meg a fájlt. Ha elveszíti a jelmondatot, a biztonsági mentés nem nyitható meg.",
  "backup.passphrase": "Jelmondat",
  "backup.again": "Írja be újra",
  "backup.save": "Biztonsági mentés mentése",
  "backup.saving": "Biztonsági mentés készítése…",
  "backup.saved_one": "{count} üzenet biztonsági mentése elmentve.",
  "backup.saved_other": "{count} üzenet biztonsági mentése elmentve.",
  "backup.restoreTitle": "Biztonsági mentés visszaállítása",
  "backup.restoreBody": "Válasszon biztonsági mentési fájlt, és adja meg a jelmondatát. Az üzenetek visszakerülnek erre a böngészőre, az oldal pedig újratöltődik.",
  "backup.file": "Biztonsági mentési fájl",
  "backup.restore": "Visszaállítás",
  "backup.restoring": "Visszaállítás…",
  "backup.restored_one": "{count} üzenet visszaállítva. Újratöltés…",
  "backup.restored_other": "{count} üzenet visszaállítva. Újratöltés…",
  back: "Vissza a beállításokhoz",
  title: "Beállítások",
  "section.account": "Fiók",
  "section.privacy": "Adatvédelem",
  "section.devices": "Összekapcsolt eszközök",
  "section.chats": "Csevegések",
  "section.notifications": "Értesítések",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Akadálymentesítés",
  "section.storage": "Saját adatok",
  "section.help": "Súgó és információk",
  "section.notFound": "Nem található",
  "section.missing": "Ez a beállítási oldal nem létezik.",
  "appearance.theme": "Téma",
  "appearance.themeLight": "Világos",
  "appearance.themeDark": "Sötét",
  "appearance.languageHint": "A menük és feliratok azonnal változnak. Az üzenetek azon a nyelven maradnak, amelyen írták őket.",
  "home.aboutEmpty": "Adjon hozzá egy rövid bemutatkozást",
  "home.accountSub": "Fotó, név, felhasználónév, telefonszám, jelszó, saját adatok",
  "home.privacySub": "Utoljára látva, fotó, bemutatkozás, csoportok, állapot, olvasási visszajelzés, letiltott személyek",
  "home.devicesSub": "Hol van bejelentkezve, új eszköz összekapcsolása",
  "home.chatsSub": "Új csevegések, archívum, média, zárolt csevegések",
  "home.notificationsSub": "Üzenetek, csoportok, hívások, üzenethang",
  "home.accessibilitySub": "Mozgás, szövegméret, kontraszt",
  "home.helpSub": "Kérdések, billentyűparancsok, amit a Parley még nem tud",
  "home.signOut": "Kijelentkezés",
  "home.signingOut": "Kijelentkezés…",
  "home.signOutTitle": "Kijelentkezik a Parleyból?",
  "home.signOutBody": "Ez a böngésző elfelejti a csevegéseit és kulcsait. Bármikor újra bejelentkezhet.",
  "home.signOutAction": "Kijelentkezés",
  "home.signedInAs": "Bejelentkezve mint: {handle}",
  "account.photoUpdated": "Profilfotó frissítve",
  "account.photoRemoved": "Profilfotó eltávolítva",
  "account.name": "Név",
  "account.about": "Bemutatkozás",
  "account.saveProfile": "Profil mentése",
  "account.profileSaved": "Profil mentve",
  "account.saving": "Mentés…",
  "profile.editName": "Név szerkesztése",
  "profile.editAbout": "Bemutatkozás szerkesztése",
  "profile.addAbout": "Írjon egy sort magáról",
  "profile.hint": "A módosításhoz koppintson a nevére, a bemutatkozására vagy a borítóképére.",
  "profile.bannerUpdated": "Borítókép frissítve",
  "profile.bannerRemoved": "Borítókép eltávolítva",
  "bump.open": "Koppintás a megosztáshoz",
  "bump.title": "Koppintás a megosztáshoz",
  "bump.listenTitle": "Érintse össze a telefonokat",
  "bump.timeout": "Nem volt elég közel másik telefon",
  "bump.again": "Próbálja újra",
  "bump.noSound": "Ez a böngésző nem tud hang alapján megosztani",
  "bump.micOff": "Engedélyezze a mikrofont, hogy a Parley koppintással működhessen",
  "bump.save": "Névjegy mentése",
  "bump.notNow": "Most nem",
  "bump.saved": "Mentve a névjegyei közé",
  "username.title": "Felhasználónév",
  "username.changed": "A felhasználóneve most: {handle}",
  "username.wait": "Nemrég módosította a felhasználónevét. {date} után ismét módosíthatja.",
  "username.invalid": "3–24 kisbetű, szám, pont vagy aláhúzásjel használható.",
  "username.rules": "3–24 kisbetű, szám, pont vagy aláhúzásjel. 14 naponként egyszer módosíthatja.",
  "username.change": "Felhasználónév módosítása",
  "phone.title": "Telefonszám",
  "phone.placeholder": "Nem kötelező, pl. +36 30 000 0000",
  "phone.hint": "Keresés során az emberek telefonszám alapján is megtalálhatják a Parleyon. A telefonszámát a keresési találatokban soha nem mutatjuk meg senkinek.",
  "phone.save": "Telefonszám mentése",
  "phone.saved": "Telefonszám mentve",
  "phone.removed": "Telefonszám eltávolítva",
  "password.title": "Jelszó",
  "password.mismatch": "Az új jelszavak nem egyeznek.",
  "password.changed": "A jelszó módosítva. A többi eszközről kijelentkeztettük.",
  "password.current": "Jelenlegi jelszó",
  "password.newPlaceholder": "Új jelszó ({min} vagy több karakter)",
  "password.new": "Új jelszó",
  "password.againPlaceholder": "Írja be újra az új jelszót",
  "password.confirm": "Új jelszó megerősítése",
  "password.changing": "Módosítás…",
  "password.change": "Jelszó módosítása",
  "twoStep.title": "Kétlépcsős ellenőrzés",
  "passkeys.title": "Jelszókulcsok",
  "passkeys.intro": "Jelentkezzen be ujjlenyomatával, arcával vagy képernyőzárával a jelszava helyett.",
  "passkeys.none": "Még nincs jelszókulcsa.",
  "passkeys.addedOn": "Hozzáadva: {date}",
  "passkeys.lastUsed": "Utoljára használva: {date}",
  "passkeys.neverUsed": "Még nem használta",
  "passkeys.namePlaceholder": "Nevezze el ezt a jelszókulcsot",
  "passkeys.add": "Jelszókulcs hozzáadása",
  "passkeys.remove": "Eltávolítás",
  "passkeys.removeTitle": "Eltávolítja ezt a jelszókulcsot?",
  "passkeys.removeText": "Ezzel többé nem tud bejelentkezni.",
  "passkeys.removed": "Jelszókulcs eltávolítva",
  "passkeys.added": "Jelszókulcs hozzáadva",
  "passkeys.unsupported": "Ez a böngésző nem tud jelszókulcsot használni.",
  "passkeys.defaultName": "Jelszókulcs",
  "twoStep.turnedOn": "A kétlépcsős ellenőrzés be van kapcsolva",
  "twoStep.turnedOff": "A kétlépcsős ellenőrzés ki van kapcsolva",
  "twoStep.checking": "Ellenőrzés…",
  "twoStep.onText": "Be van kapcsolva. A bejelentkezéshez kód kell a hitelesítő alkalmazásából.",
  "twoStep.yourPassword": "Az Ön jelszava",
  "twoStep.passwordLabel": "Jelszó a kétlépcsős ellenőrzés kikapcsolásához",
  "twoStep.turnOff": "Kikapcsolás",
  "twoStep.turnOffButton": "Kétlépcsős ellenőrzés kikapcsolása",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Beállítókulcs másolása",
  "twoStep.keyCopied": "Beállítókulcs másolva",
  "twoStep.codePlaceholder": "6 számjegyű kód",
  "twoStep.codeLabel": "Kód az alkalmazásából",
  "twoStep.turnOn": "Bekapcsolás",
  "twoStep.offText": "Ki van kapcsolva. Adjon hozzá egy második lépést, hogy új eszközről is be lehessen jelentkezni.",
  "twoStep.setUp": "Beállítás",
  "recovery.title": "Helyreállítási kód",
  "recovery.created": "Új helyreállítási kód létrehozva. A régi már nem működik.",
  "recovery.text": "Ezt a kódot a felhasználónevével együtt használja, ha elfelejtett jelszót kell visszaállítania. Új kód létrehozása a régit érvénytelenné teszi.",
  "recovery.passwordLabel": "Jelszó új helyreállítási kód létrehozásához",
  "recovery.createCode": "Új kód létrehozása",
  "recovery.createNew": "Új helyreállítási kód létrehozása",
  "recovery.sheetTitle": "Az Ön új helyreállítási kódja",
  "recovery.sheetText": "Írja le, és őrizze biztonságos helyen. Később nem jelenik meg újra.",
  "recovery.saved": "Elmentettem",
  "data.download": "Saját adatok letöltése",
  "data.downloadSub": "ZIP-fájl a csevegéseiről, hívásairól, állapotairól, beállításairól és médiájáról",
  "deleteAccount.row": "Fiók törlése",
  "deleteAccount.rowSub": "Eltávolítja a profilját, az Ön által indított csevegéseket és az adatait",
  "deleteAccount.title": "Törli a fiókját?",
  "deleteAccount.body": "Ez nem vonható vissza. Kilép minden csoportból, az üzenetei eltávolításra kerülnek a csevegéseiből, a névjegyei pedig a „Törölt fiók” feliratot látják az Ön helyén.",
  "deleteAccount.name": "Törölt fiók",
  "deleteAccount.passwordLabel": "Jelszó a fiók törléséhez",
  "deleteAccount.keep": "Fiók megtartása",
  "deleteAccount.deleting": "Törlés…",
  "visibility.everyone": "Mindenki",
  "visibility.contacts": "Névjegyeim",
  "visibility.nobody": "Senki",
  "privacy.lastSeen": "Utolsó online időpont",
  "privacy.lastSeenQuestion": "Ki láthatja, mikor volt utoljára online",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilfotó",
  "privacy.photoQuestion": "Ki láthatja a profilfotóját",
  "privacy.about": "Bemutatkozás",
  "privacy.aboutQuestion": "Ki láthatja a bemutatkozását",
  "privacy.groups": "Csoportok",
  "privacy.groupsQuestion": "Ki adhatja hozzá csoportokhoz",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Hívások",
  "privacy.silenceCalls": "Ismeretlen hívók elnémítása",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Üzenetek",
  "privacy.readReceipts": "Olvasási visszajelzés",
  "privacy.readReceiptsSub": "Kék pipák, ha elolvasott egy üzenetet",
  "privacy.typing": "Gépelést jelző üzenet",
  "privacy.typingSub": "Mások lássák, amikor gépel",
  "privacy.blocked": "Letiltva ({count})",
  "privacy.noneBlocked": "Senkit sem tiltott le",
  "privacy.unknownPerson": "Ismeretlen személy",
  "privacy.unblocked": "Letiltás feloldva",
  "devices.title": "Parley használata másik böngészőben",
  "devices.text": "Itt jelenítsen meg egy kódot, a másik eszközön olvassa be vagy írja be, majd engedélyezze. Az új böngészőhöz nincs szükség jelszóra.",
  "devices.signedIn": "Bejelentkezve",
  "devices.thisDevice": "{device} · ez az eszköz",
  "devices.activeNow": "Most aktív · {since} óta",
  "devices.lastActive": "Utoljára aktív: {when} · {since} óta",
  "devices.signOut": "{device} kijelentkeztetése",
  "devices.signedOut": "Ez az eszköz kijelentkezett",
  "devices.othersTitle": "Kijelentkezteti a többi eszközt?",
  "devices.othersBody": "Az összes többi helyen, az ezen az eszközön kívül, újra be kell jelentkeznie.",
  "devices.othersAction": "Többi eszköz kijelentkeztetése",
  "devices.othersDone": "A többi eszközről kijelentkeztünk",
  "devices.signOutAll": "Kijelentkezés minden más eszközről",
  "devices.label": "{browser}, {os}",
  "devices.browser": "Böngésző",
  "devices.unknownOs": "Ismeretlen eszköz",
  "timer.off": "Ki",
  "timer.offSub": "Az üzenetek addig maradnak, amíg valaki nem törli őket",
  "timer.24h": "24 óra",
  "timer.24hSub": "Az üzenetek egy nap után eltűnnek",
  "timer.7d": "7 nap",
  "timer.7dSub": "Az üzenetek egy hét után eltűnnek",
  "timer.90d": "90 nap",
  "timer.90dSub": "Az üzenetek három hónap után eltűnnek",
  "chats.display": "Megjelenítés",
  "chats.enterSends": "Az Enter küld",
  "chats.enterSendsSub": "Asztali gépen: az Enter küld, a Shift+Enter új sort ad",
  "chats.listOpensOn": "A csevegéslista ezzel nyílik meg",
  "chats.newChats": "Új csevegések",
  "chats.timer": "Alapértelmezett eltűnő üzenetek",
  "chats.timerOffSub": "Ki. Az új csevegések megtartják az üzeneteiket",
  "chats.timerOn": "Az új csevegések ezzel indulnak: {length}",
  "chats.timerOff": "Az új csevegések megtartják az üzeneteiket",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Archívum",
  "chats.keepArchived": "Archivált csevegések megtartása",
  "chats.keepArchivedOn": "Az új üzenetek nem veszik ki őket az archívumból",
  "chats.keepArchivedOff": "Az új üzenetek visszahozzák őket",
  "chats.links": "Hivatkozások",
  "chats.linkPreviews": "Hivatkozás-előnézetek",
  "chats.linkPreviewsOn": "Kártyák a webes hivatkozásokhoz a csevegésekben",
  "chats.linkPreviewsOff": "Nincsenek kártyák, és az Ön által küldött hivatkozásokhoz semmit nem töltünk le",
  "chats.voiceTranscripts": "Hangüzenetek átiratai",
  "chats.voiceTranscriptsOn": "A hangüzenetekhez írott változat is készül, és együtt küldjük el.",
  "chats.voiceTranscriptsOff": "A hangüzeneteket írott változat nélkül küldjük.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Előzmények",
  "chats.clearAll": "Összes csevegés ürítése",
  "chats.clearAllSub": "Kiüríti az összes csevegést. A csevegések megmaradnak a listájában.",
  "chats.clearAllTitle": "Kiüríti az összes csevegést?",
  "chats.clearAllBody": "Minden üzenet eltávolításra kerül a csevegéseiből. A csoportok és a névjegyek megmaradnak.",
  "chats.clearAllAction": "Összes ürítése",
  "chats.cleared": "Az összes csevegés kiürítve",
  "locked.count_one": "{count} csevegés, a PIN-kódjával nyitható meg",
  "locked.count_other": "{count} csevegés, a PIN-kódjával nyitható meg",
  "locked.none": "Jelenleg nincs zárolt csevegés",
  "locked.start": "A kezdéshez zároljon egy csevegést az adatai képernyőjéről",
  "locked.show": "Megjelenítés a csevegéslistában",
  "locked.showOn": "Egy sor a Csevegések tetején",
  "locked.showOff": "Csak innen nyithatók meg",
  "locked.showLabel": "Zárolt csevegések megjelenítése a csevegéslistában",
  "locked.changePin": "PIN-kód módosítása",
  "locked.changePinSub": "Az a PIN-kód, amely minden zárolt csevegést megnyit",
  "locked.turnOff": "Csevegés zárolásának kikapcsolása",
  "locked.turnOffSub": "Feloldja az összes csevegést, és elfelejti a PIN-kódot",
  "locked.currentPin": "Adja meg a jelenlegi PIN-kódját",
  "locked.currentPinHint": "Az, amellyel a zárolt csevegéseket nyitja meg.",
  "locked.newPin": "Válasszon új PIN-kódot",
  "locked.newPinHint": "4–6 számjegy.",
  "locked.newPinAgain": "Írja be újra az új PIN-kódot",
  "locked.pinChanged": "A PIN-kód módosítva",
  "locked.turnOffHint": "Minden zárolt csevegés visszakerül a Csevegések közé, a PIN-kód pedig törlődik.",
  "locked.turnedOff": "A csevegés zárolása ki van kapcsolva. A zárolt csevegések visszakerültek a Csevegésekbe.",
  "notify.desktopOn": "Asztali értesítések be vannak kapcsolva",
  "notify.stayOff": "Az értesítések ki vannak kapcsolva",
  "notify.pushOn": "Az értesítések be vannak kapcsolva ebben a böngészőben",
  "notify.pushOff": "Az értesítések ki vannak kapcsolva ebben a böngészőben",
  "notify.closedOn": "Be van kapcsolva ebben a böngészőben, akkor is, ha a Parley be van zárva",
  "notify.closedOff": "Üzenetek és hívások fogadása ebben a böngészőben, ha a Parley be van zárva",
  "notify.blocked": "A böngésző webhelybeállításaiban le van tiltva",
  "notify.closedUnsupported": "Ez a böngésző nem tud értesítéseket mutatni, ha a Parley be van zárva",
  "notify.messages": "Üzenetek",
  "notify.messagesSub": "Új üzenetek az egy az egyben csevegésekben",
  "notify.groups": "Csoportok",
  "notify.groupsSub": "Új üzenetek a csoportokban és a közleményekben",
  "notify.calls": "Hívások",
  "notify.callsSub": "Bejövő hang- és videóhívások",
  "notify.previews": "Előnézet megjelenítése",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Hangok",
  "notify.soundsSub": "Hang minden értesítésnél",
  "notify.permGranted": "Be van kapcsolva, amíg a Parley nyitva van egy másik lapon",
  "notify.permUnsupported": "Ez a böngésző nem támogatja",
  "notify.permDefault": "Engedélyezze, hogy az értesítések megjelenjenek, ha máshol van",
  "notify.desktop": "Asztali értesítések",
  "notify.allow": "Engedélyezés",
  "notify.on": "Be",
  "notify.off": "Ki",
  "notify.closed": "Értesítések, ha a Parley be van zárva",
  "notify.sendFor": "Értesítések küldése ezekhez",
  "notify.tone": "Üzenethang",
  "notify.play": "Lejátszás: {tone}",
  "notify.toneOn": "Lejátszódik, amikor üzenet érkezik, miközben a Parley nyitva van, hacsak az a csevegés nincs a képernyőn vagy nincs némítva.",
  "notify.toneOff": "A hangok ki vannak kapcsolva, ezért az üzenetek csendben érkeznek. A hangjelzés meghallásához kapcsolja be fent a Hangokat.",
  "notify.footer": "Az asztali értesítések akkor jelennek meg, ha a Parley nyitva van egy háttérlapon. A bezárt Parley értesítéseit böngészőnként állítja be. iPhone-on és iPaden először adja hozzá a Parleyt a kezdőképernyőhöz, majd ott kapcsolja be őket.",
  "tone.glass": "Üveg",
  "tone.glassHint": "Két éles koppanás",
  "tone.pop": "Pop",
  "tone.popHint": "Gyors, emelkedő hang",
  "tone.chime": "Csengő",
  "tone.chimeHint": "Három emelkedő hang",
  "tone.drop": "Csepp",
  "tone.dropHint": "Lehulló vízcsepp hangja",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Az Ön fiókjában mentve",
  "storage.chats": "Csevegések",
  "storage.texts": "Szöveges üzenetek",
  "storage.media": "Fotók, hangüzenetek és matricák",
  "storage.documents": "Dokumentumok",
  "storage.none": "Nincs",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Állapotok",
  "storage.statusesValue": "{mine} az Öné · {others} másoktól",
  "storage.calls": "Hívásnapló-bejegyzések",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Mozgás és kontraszt",
  "a11y.reduceMotion": "Mozgás csökkentése",
  "a11y.reduceMotionSub": "A legtöbb animáció kikapcsolása",
  "a11y.highContrast": "Nagy kontraszt",
  "a11y.highContrastSub": "Erősebb keretek és szöveg",
  "a11y.textSize": "Szövegméret",
  "a11y.sizeDefault": "Alapértelmezett",
  "a11y.sizeLarger": "Nagyobb",
  "a11y.sizeLargest": "Legnagyobb",
  "a11y.textNote": "A szöveg az egész alkalmazásban nagyobb lesz.",
  "help.shortcutsSub": "Keresés, új csevegés, archívum, küldés",
  "help.questions": "Gyakori kérdések",
  "help.q1": "Hogyan találok meg valakit?",
  "help.a1": "A Csevegések között koppintson az írás gombra, és keressen név, felhasználónév vagy telefonszám alapján. Csak akkor jelenik meg valaki, ha van Parley-fiókja.",
  "help.q2": "Hogyan indítok csoportot?",
  "help.a2": "Koppintson az írás gombra, válassza az Új csoport lehetőséget, válasszon személyeket, majd adjon nevet a csoportnak.",
  "help.q3": "Mik a közösségek?",
  "help.a3": "A közösség egy közlemény-csatornát tartalmaz, amelybe csak az adminisztrátorok írhatnak, valamint a tagjai által indított csoportokat. Közösséghez a Közösségek részből csatlakozhat.",
  "help.q4": "Hogyan működnek az ütemezett hívások?",
  "help.q5": "Hogyan működnek a csoporthívások?",
  "help.q6": "Hogyan rejthetek el egy csevegést?",
  "help.a6": "Nyissa meg az adatai képernyőjét, és kapcsolja be a Csevegés zárolása lehetőséget. A csevegés a Csevegések tetején lévő Zárolt csevegésekbe kerül, amelyek a PIN-kódjával nyithatók meg.",
  "help.version": "Parley {version}",
  "home.pick": "Válasszon egy szakaszt a beállításainak megtekintéséhez és módosításához.",
  "chats.theme": "Csevegés témája",
  "wallpaper.plain": "Egyszerű",
  "wallpaper.photo": "Saját fotó",
  "wallpaper.upload": "Fotó feltöltése",
  "wallpaper.change": "Fotó cseréje",
  "wallpaper.uploading": "Fotó feltöltése…",
  "wallpaper.photoSet": "A fotó csevegés-témaként beállítva",
  "wallpaper.photoRemoved": "Fotó eltávolítva",
  "wallpaper.remove": "Fotó eltávolítása",
  "privacy.seen": "Mit látnak mások",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Bárki a Parleyon",
  "privacy.contactsSub": "Akikkel csevegett vagy akiket hívott",
  "privacy.hiddenSub": "Mindenki elől rejtve",
  "privacy.noAddSub": "Senki sem adhatja Önt hozzá",
  "privacy.photoNote": "Akik nem láthatják a fotóját, a kezdőbetűit látják.",
  "privacy.blockedTitle": "Letiltva",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Valaki letiltásához nyissa meg a csevegése adatait.",
  "privacy.unblock": "Letiltás feloldása",
  "privacy.unblockName": "{name} letiltásának feloldása",
  "notify.style": "Értesítés stílusa",
  "notify.reactions": "Reakciók",
  "notify.reactionsSub": "Amikor valaki reagál az üzenetére",
  "chats.callLog": "Hívástörténet",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "A hívástörténet törlésig megmarad",
  "chats.callLogOn": "A hívásnaplók {length} után törlődnek",
  "chats.fullQuality": "Fényképek küldése teljes minőségben",
  "chats.fullQualitySub": "A fényképek megtartják méretüket és részletességüket",
  "appLock.title": "Alkalmazászár",
  "appLock.note": "PIN-kódot kér a Parley megnyitásához ezen az eszközön. Ez nem a telefon zárja. Csak ezen az eszközön tárolódik, és lezárja a képernyőt; a csevegések változatlanok maradnak.",
  "appLock.onSub": "Be. A Parley a távollét után kéri a PIN-kódját",
  "appLock.offSub": "Ki. A Parley PIN-kód nélkül nyílik meg",
  "appLock.setTitle": "Alkalmazászár bekapcsolása",
  "appLock.turnOn": "Bekapcsolás",
  "appLock.on": "Az alkalmazászár be van kapcsolva",
  "appLock.off": "Az alkalmazászár ki van kapcsolva",
  "appLock.change": "PIN-kód módosítása",
  "appLock.changeSub": "Válasszon új alkalmazászár PIN-kódot",
  "appLock.changed": "Az alkalmazászár PIN-kódja módosítva",
  "appLock.turnOff": "Alkalmazászár kikapcsolása",
  "appLock.offHint": "Az alkalmazászár kikapcsolásához adja meg a PIN-kódját",
  "appLock.after": "Zárolás ennyi távollét után",
  "appLock.now": "Azonnal",
  "appLock.oneMinute": "1 perc távollét",
  "appLock.fiveMinutes": "5 perc távollét",
  "appLock.newPin": "Új PIN-kód",
  "appLock.newPinHint": "4–6 számjegy",
  "appLock.again": "Adja meg újra",
  "appLock.currentPin": "Jelenlegi PIN-kód",
  "appLock.currentPinHint": "Az a PIN-kód, amelyet most használ",
  "appLock.enter": "Adja meg a PIN-kódját",
  "appLock.lockedHint": "4–6 számjegy",
  "appLock.lockedTitle": "A Parley zárolva van",
  "appLock.lockedSub": "A megnyitáshoz adja meg az alkalmazászár PIN-kódját",
  "appLock.unlock": "Feloldás",
  "clockOff": "Az eszköze órája {minutes} perccel téved, ezért az Ön által küldött üzenetek időpontjai hibásak lehetnek. Kapcsolja be az automatikus dátumot és időt az eszköz beállításaiban.",
  "home.invite": "Barát meghívása",
  "home.inviteSub": "Küldj valakinek egy Parley-linket",
  "home.inviteText": "Csatlakozz hozzám a Parleyn",
  "help.feedbackSub": "Mondd meg a csapatnak, mi működik és mi nem",
  "help.privacy": "Adatvédelmi szabályzat",
  "help.privacySub": "Hogyan kezeli a Parley az adataidat",
  "storage.sent": "Elküldve",
  "storage.received": "Fogadva",
  "storage.mediaSent": "Elküldött fotók, videók, hangüzenetek és fájlok",
  "storage.mediaReceived": "Fogadott fotók, videók, hangüzenetek és fájlok",
  "storage.lessData": "Kevesebb adat a hívásokhoz",
  "storage.lessDataOn": "Alacsonyabb minőség, kevesebb adat",
  "storage.lessDataOff": "Teljes minőség",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Hálózathasználat",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "IP-cím védelme hívásokban",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Kameraeffektusok engedélyezése",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Ismeretlenek hívásai",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Csengetés a szokásos módon",
  "privacy.filterNeverSub": "Mindenki hívása kicseng, aki felhívhatja Önt.",
  "privacy.filterAsk": "A hívás okának megkérdezése",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "A neve és fényképe, az importálandó csevegések és az értesítések",
  "help.a4": "Nyissa meg a Hívások lapot, és koppintson az Ütemezés gombra, vagy koppintson az Ütemezés gombra valakinek az adatainál. Válassza ki, kivel, melyik napon és hánykor. A Parley öt perccel előtte emlékezteti, és a hívás a Közelgő alatt lévő kártyájáról indul.",
  "help.a5": "Koppintson a hívás gombra egy csoportban. A hang- vagy videóhívás a csoport minden ráérő tagját kicsengeti; a hangcsevegés senkit sem csenget ki, a többiek akkor csatlakoznak, amikor szeretnének. A csoport bármely tagja csatlakozhat egy folyamatban lévő híváshoz a csevegés tetején lévő sávról. Legfeljebb 16 fő.",
  "locked.note": "A Csevegés zárolása elrejti a csevegéseket a képernyőiről, és az értesítéseik nem mutatnak nevet vagy szöveget. A zárolt csevegések ugyanúgy végpontok közötti titkosításúak, mint bármely más csevegés; a PIN-kód csak ezen az eszközön rejti el őket.",
  "qr.open": "QR-kód",
  "qr.title": "QR-kód",
  "qr.mine": "Saját kód",
  "qr.scan": "Kód beolvasása",
  "qr.contact": "Parley-névjegy",
  "qr.codeLabel": "QR-kód üzenetküldéshez a Parleyon: {name}",
  "qr.private": "A QR-kódja privát. Bárki, akivel megosztja, beolvashatja, és üzenetet küldhet Önnek, még akkor is, ha egyébként csak a névjegyei küldhetnek Önnek üzenetet.",
  "qr.copyLink": "Hivatkozás másolása",
  "qr.copied": "Hivatkozás másolva",
  "qr.shareText": "Üzenet küldése {name} részére a Parleyon",
  "qr.reset": "QR-kód visszaállítása",
  "qr.resetTitle": "Visszaállítja a QR-kódját?",
  "qr.resetBody": "A jelenlegi QR-kódja és hivatkozása nem fog tovább működni. Akinél megvannak, annak az új kódjára lesz szüksége.",
  "qr.resetAction": "Visszaállítás",
  "qr.resetDone": "QR-kód visszaállítva",
  "qr.pointCamera": "Irányítsa a kamerát egy Parley QR-kódra",
  "qr.scanHint": "Olvassa be valakinek a Parley QR-kódját, hogy lássa, ki az, és üzenetet küldhessen neki.",
  "qr.fromPhoto": "Beolvasás fényképről",
  "qr.scanAgain": "Újbóli beolvasás",
  "qr.reading": "A fénykép beolvasása…",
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
  "data.preparing": "Letöltés előkészítése",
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

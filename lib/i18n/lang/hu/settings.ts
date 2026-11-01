import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const hu: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Ki üzenhet Önnek",
  "privacy.messagesNote": "Aki nem küldhet Önnek üzenetet, értesítést kap erről, amikor csevegést próbál indítani.",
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
  "section.chatBackup": "Csevegések biztonsági mentése",
  "chatBackup.row": "Csevegések biztonsági mentése",
  "chatBackup.rowOff": "Ki",
  "chatBackup.rowLast": "Utolsó mentés: {when}",
  "chatBackup.rowNone": "Bekapcsolva, az első mentés még nem fejeződött be",
  "chatBackup.offTitle": "Készítsen biztonsági mentést a csevegéseiről",
  "chatBackup.offBody": "Szerezze vissza az üzeneteit, ha elveszíti vagy lecseréli a telefonját, másik eszköz nélkül is. A biztonsági mentést csak a helyreállítási kulcs vagy a jelszókulcs nyithatja meg. A Parley nem.",
  "chatBackup.turnOn": "Biztonsági mentés bekapcsolása",
  "chatBackup.onTitle": "A csevegései mentve vannak",
  "chatBackup.noneYetTitle": "A biztonsági mentés be van kapcsolva",
  "chatBackup.noneYet": "Az első biztonsági mentés még nem fejeződött be.",
  "chatBackup.lastBackup": "Utolsó biztonsági mentés",
  "chatBackup.size": "Méret",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Ezen az eszközön készült",
  "chatBackup.madeOn": "Ezen készült: {device}",
  "chatBackup.otherDevice": "A biztonsági mentéseit a(z) {device} készíti. Készítsen most mentést, hogy ezentúl ezen az eszközön készüljenek.",
  "chatBackup.deviceGone": "A biztonsági mentéseit készítő eszköz kijelentkezett. Készítsen most mentést, hogy ezen az eszközön folytathassa.",
  "chatBackup.olderOnServer": "A Parley szervere régebbi biztonsági mentést jelez, mint az utolsó, amelyet ez az eszköz készített, ezért most új mentés esedékes.",
  "chatBackup.backUpNow": "Mentés most",
  "chatBackup.preparing": "Az üzenetek lezárása…",
  "chatBackup.backingUp": "Biztonsági mentés… {percent}",
  "chatBackup.sent": "{size} elküldve, végpontok közötti titkosítással",
  "chatBackup.finishing": "Befejezés…",
  "chatBackup.doneToast": "A csevegéseiről elkészült a biztonsági mentés.",
  "chatBackup.settings": "Biztonsági mentés",
  "chatBackup.frequency": "Automatikus biztonsági mentés",
  "chatBackup.daily": "Naponta",
  "chatBackup.dailySub": "Naponta egyszer, amíg a Parley nyitva van",
  "chatBackup.weekly": "Hetente",
  "chatBackup.weeklySub": "Hetente egyszer, amíg a Parley nyitva van",
  "chatBackup.monthly": "Havonta",
  "chatBackup.monthlySub": "Havonta egyszer, amíg a Parley nyitva van",
  "chatBackup.off": "Ki",
  "chatBackup.offSub": "Csak ha a Mentés most gombra koppint",
  "chatBackup.videos": "Videók belefoglalása",
  "chatBackup.videosOn": "A videók lejátszhatók lesznek az új telefonon",
  "chatBackup.videosOff": "A videók zárolva maradnak az új telefonon",
  "chatBackup.wifi": "Mentés csak Wi-Fi-n",
  "chatBackup.wifiOn": "Az automatikus mentések Wi-Fi-re várnak",
  "chatBackup.wifiOff": "Az automatikus mentések mobiladatot is használnak",
  "chatBackup.settingsNote": "A biztonsági mentés az üzenetek szövegét, valamint a fényképek, videók és dokumentumok kulcsait tartalmazza. Maguk a fájlok lezárva a Parley szerverén maradnak, így a mentés kicsi marad.",
  "chatBackup.protection": "Végpontok közötti titkosítás",
  "chatBackup.byKey": "Helyreállítási kulccsal védve",
  "chatBackup.byKeySub": "A 64 számjegyű kulcsa nyitja meg",
  "chatBackup.byPasskey": "Jelszókulccsal védve",
  "chatBackup.byPasskeySub": "Az ujjlenyomata, arca vagy képernyőzára nyitja meg",
  "chatBackup.protectionNote": "A Parley nem tudja megnyitni a biztonsági mentést, és a kulcsát sem tudja visszaállítani. A kulcs vagy a jelszókulcs nélkül a mentés nem állítható vissza.",
  "chatBackup.changeTitle": "Védelem módosítása",
  "chatBackup.changeKey": "Helyreállítási kulcs cseréje",
  "chatBackup.changeKeySub": "Új kulcsot kap. A régi nem fog működni.",
  "chatBackup.usePasskey": "Jelszókulcs használata helyette",
  "chatBackup.usePasskeySub": "Oldja fel ujjlenyomattal, arccal vagy képernyőzárral",
  "chatBackup.useKey": "Helyreállítási kulcs használata helyette",
  "chatBackup.useKeySub": "64 számjegyű kulcs, amely bármely telefonon működik",
  "chatBackup.changeNote": "A biztonsági mentés azonnal újra le lesz zárva. A régi védelem ezután megszűnik.",
  "chatBackup.restoreRow": "Visszaállítás biztonsági mentésből",
  "chatBackup.restoreRowSub": "Üzenetek visszahozása a biztonsági mentésből erre az eszközre",
  "chatBackup.fileGroup": "Biztonsági mentési fájl",
  "chatBackup.fileRow": "Biztonsági mentési fájl",
  "chatBackup.turnOff": "Biztonsági mentés kikapcsolása",
  "chatBackup.turnOffSub": "Törli a biztonsági mentést a Parley szerveréről",
  "chatBackup.turnOffTitle": "Kikapcsolja a csevegések biztonsági mentését?",
  "chatBackup.turnOffBody": "A biztonsági mentés most törlődik a Parley szerveréről. Az eszközein lévő üzenetek megmaradnak.",
  "chatBackup.turnOffAction": "Kikapcsolás",
  "chatBackup.turnedOff": "A csevegések biztonsági mentése ki van kapcsolva. A mentés törölve lett.",
  "chatBackup.protectTitle": "Védje a biztonsági mentését",
  "chatBackup.protectBody": "Válassza ki, mi nyissa meg a biztonsági mentést. A Parley nem tudja megnyitni, és nem tudja helyette visszaállítani.",
  "chatBackup.passkeyOption": "Jelszókulcs",
  "chatBackup.passkeyOptionSub": "Az ujjlenyomata, arca vagy képernyőzára. Akkor a legjobb, ha a jelszókulcsai követik Önt az új telefonra.",
  "chatBackup.passkeyNo": "Ez a böngésző nem tudja jelszókulccsal lezárni a biztonsági mentést.",
  "chatBackup.keyOption": "64 számjegyű helyreállítási kulcs",
  "chatBackup.keyOptionSub": "Írja le, vagy tárolja jelszókezelőben. Bármely telefonon működik.",
  "chatBackup.recommended": "Ajánlott",
  "chatBackup.continue": "Tovább",
  "chatBackup.keyTitle": "Az Ön helyreállítási kulcsa",
  "chatBackup.keyBody": "Írja le, vagy mentse biztonságos helyre, ettől a telefontól távol. A csevegései visszaállításához szüksége lesz rá, és a Parley nem tudja újra megmutatni.",
  "chatBackup.keyAria": "Helyreállítási kulcs, 16 csoport, egyenként 4 számjeggyel",
  "chatBackup.copy": "Másolás",
  "chatBackup.copied": "A kulcs átmásolva. Illessze be egy biztonságos helyre.",
  "chatBackup.download": "Mentés fájlként",
  "chatBackup.saved": "Elmentettem",
  "chatBackup.group": "{n}. csoport",
  "chatBackup.groupDigits": "{n}. csoport: {digits}",
  "chatBackup.confirmTitle": "Erősítse meg a kulcsát",
  "chatBackup.confirmBody": "Írja be a helyreállítási kulcs {a}. és {b}. csoportját, hogy biztosan meglegyen Önnél.",
  "chatBackup.confirmWrong": "Ez nem egyezik a kulcsával. Ellenőrizze a két csoportot, és próbálja újra.",
  "chatBackup.showAgain": "Kulcs megjelenítése",
  "chatBackup.confirm": "Biztonsági mentés bekapcsolása",
  "chatBackup.confirmChange": "Az új kulcs használata",
  "chatBackup.passkeyWaiting": "Használja a jelszókulcsát a biztonsági mentés lezárásához…",
  "chatBackup.passkeyName": "Csevegések biztonsági mentése",
  "chatBackup.keyFileTitle": "Parley csevegések biztonsági mentése: helyreállítási kulcs ehhez: @{handle}",
  "chatBackup.keyFileNote": "Tartsa biztonságos helyen, a telefonjától távol. Ez nyitja meg a csevegései biztonsági mentését, és a Parley nem tudja visszaállítani.",
  "chatBackup.restoreTitle": "Csevegések visszaállítása",
  "chatBackup.restoreFrom": "Biztonsági mentés ekkorról: {when}",
  "chatBackup.restoreSize": "{size}, ezen készült: {device}",
  "chatBackup.restoreBody": "Adja meg a helyreállítási kulcsot, amelyet a biztonsági mentés bekapcsolásakor mentett.",
  "chatBackup.restorePasskeyBody": "Ezt a biztonsági mentést jelszókulcs zárja. Használja a csevegései visszaállításához.",
  "chatBackup.keyLabel": "Helyreállítási kulcs",
  "chatBackup.keyPlaceholder": "64 számjegy",
  "chatBackup.keyCount": "{count} / 64 számjegy",
  "chatBackup.restore": "Visszaállítás",
  "chatBackup.restorePasskey": "Visszaállítás jelszókulccsal",
  "chatBackup.notNow": "Most nem",
  "chatBackup.checking": "A kulcs ellenőrzése…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "Visszaállítás… {percent}",
  "chatBackup.restoredTitle": "Csevegések visszaállítva",
  "chatBackup.restored_one": "{count} üzenet visszakerült a biztonsági mentésből.",
  "chatBackup.restored_other": "{count} üzenet visszakerült a biztonsági mentésből.",
  "chatBackup.restoredNone": "A biztonsági mentés minden eleme már megvolt ezen az eszközön.",
  "chatBackup.restoredNote": "A(z) {when} után érkezett üzenet addig az „Erre az üzenetre várunk” szöveget mutatja, amíg a Kérés újra gombra nem koppint, hogy a küldő telefonja újra elküldje.",
  "chatBackup.close": "Kész",
  "chatBackup.unlockTitle": "Mentés erről az eszközről",
  "chatBackup.unlockBody": "Adja meg egyszer a helyreállítási kulcsot, hogy ez az eszköz készíthessen biztonsági mentést.",
  "chatBackup.unlockPasskeyBody": "Használja egyszer a jelszókulcsát, hogy ez az eszköz készíthessen biztonsági mentést.",
  "chatBackup.unlock": "Tovább",
  "chatBackup.unlockPasskey": "Jelszókulcs használata",
  "chatBackup.offerOther": "Jóváhagyhatja ezt az eszközt egy bejelentkezett telefonon vagy számítógépen is.",
  "back": "Vissza a beállításokhoz",
  "title": "Beállítások",
  "section.account": "Fiók",
  "section.privacy": "Adatvédelem",
  "section.devices": "Összekapcsolt eszközök",
  "section.chats": "Csevegések",
  "section.notifications": "Értesítések",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Adja hozzá ezt a kulcsot egy hitelesítő alkalmazáshoz, majd írja be az általa megjelenített hatjegyű kódot.",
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
  "privacy.lastSeenNote": "Ha a Senki lehetőséget választja, Ön sem látja mások utolsó látogatási idejét.",
  "privacy.photo": "Profilfotó",
  "privacy.photoQuestion": "Ki láthatja a profilfotóját",
  "privacy.about": "Bemutatkozás",
  "privacy.aboutQuestion": "Ki láthatja a bemutatkozását",
  "privacy.groups": "Csoportok",
  "privacy.groupsQuestion": "Ki adhatja hozzá csoportokhoz",
  "privacy.groupsNote": "Aki nem adhatja hozzá Önt, az helyette küldhet Önnek egy csatlakozási hivatkozást.",
  "privacy.calls": "Hívások",
  "privacy.callFiltering": "Ismeretlenek hívásai",
  "privacy.callFilteringNote": "A névjegyei hívásai mindig csörögnek.",
  "privacy.filterNever": "Csengetés a szokásos módon",
  "privacy.filterNeverSub": "Mindenki hívása kicseng, aki felhívhatja Önt.",
  "privacy.filterAsk": "A hívás okának megkérdezése",
  "privacy.filterAskSub": "Csörgés előtt megmondják, kik ők, és miért hívnak.",
  "privacy.silenceCalls": "Ismeretlen hívók elnémítása",
  "privacy.silenceCallsSub": "Nem csörögnek, és nem fogadott hívásként jelennek meg.",
  "privacy.protectIp": "IP-cím védelme hívásokban",
  "privacy.protectIpSub": "A hívások a Parley közvetítő szerverén mennek át, így az IP-címe rejtve marad.",
  "privacy.cameraEffects": "Kameraeffektusok engedélyezése",
  "privacy.cameraEffectsSub": "Szűrők és hátterek videóhívásokban.",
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
  "chats.timerNote": "Minden csevegés a saját adatlapjáról módosíthatja a saját időzítőjét.",
  "chats.archive": "Archívum",
  "chats.keepArchived": "Archivált csevegések megtartása",
  "chats.keepArchivedOn": "Az új üzenetek nem veszik ki őket az archívumból",
  "chats.keepArchivedOff": "Az új üzenetek visszahozzák őket",
  "chats.showUpdates": "Frissítések megjelenítése",
  "chats.showUpdatesOn": "A frissítések megjelennek a csevegéslistádban",
  "chats.showUpdatesOff": "A frissítések el vannak rejtve a csevegéslistádból",
  "chats.links": "Hivatkozások",
  "chats.linkPreviews": "Hivatkozás-előnézetek",
  "chats.linkPreviewsOn": "Kártyák a webes hivatkozásokhoz a csevegésekben",
  "chats.linkPreviewsOff": "Nincsenek kártyák, és az Ön által küldött hivatkozásokhoz semmit nem töltünk le",
  "chats.voiceTranscripts": "Hangüzenetek átiratai",
  "chats.voiceTranscriptsOn": "A hangüzenetekhez írott változat is készül, és együtt küldjük el.",
  "chats.voiceTranscriptsOff": "A hangüzeneteket írott változat nélkül küldjük.",
  "chats.voiceTranscriptsNote": "A Chrome és az Edge elküldi a hangot a saját beszédszolgáltatásának. Más böngészők nem küldenek szöveget.",
  "chats.linkPreviewsNote": "A Parley szervere minden hivatkozást egyszer tölt le, hogy elkészítse a kártyáját.",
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
  "locked.note": "A Csevegés zárolása elrejti a csevegéseket a képernyőiről, és az értesítéseik nem mutatnak nevet vagy szöveget. A zárolt csevegések ugyanúgy végpontok közötti titkosításúak, mint bármely más csevegés; a PIN-kód csak ezen az eszközön rejti el őket.",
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
  "notify.testAlert": "Teszt-értesítés küldése",
  "notify.testAlertSub": "Minden eszközödre küld egyet",
  "notify.testAlertOff": "Előbb kapcsold be fent az értesítéseket",
  "notify.testAlertSend": "Küldés",
  "notify.testSent": "A teszt-értesítés elküldve. Néhány másodpercen belül meg kell érkeznie.",
  "notify.testNone": "Még nincs értesítésekre beállított eszköz.",
  "notify.testBody": "Az értesítések működnek ezen az eszközön.",
  "notify.blocked": "A böngésző webhelybeállításaiban le van tiltva",
  "notify.closedUnsupported": "Ez a böngésző nem tud értesítéseket mutatni, ha a Parley be van zárva",
  "notify.messages": "Üzenetek",
  "notify.messagesSub": "Új üzenetek az egy az egyben csevegésekben",
  "notify.groups": "Csoportok",
  "notify.groupsSub": "Új üzenetek a csoportokban és a közleményekben",
  "notify.calls": "Hívások",
  "notify.callsSub": "Bejövő hang- és videóhívások",
  "clockOff": "Az eszköze órája {minutes} perccel téved, ezért az Ön által küldött üzenetek időpontjai hibásak lehetnek. Kapcsolja be az automatikus dátumot és időt az eszköz beállításaiban.",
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
  "appLock.biometric": "Feloldás ujjlenyomattal vagy arccal",
  "appLock.useBiometric": "Ujjlenyomat vagy arc használata",
  "appLock.biometricReason": "A Parley feloldása",
  "import.media.clear": "Médiatartalmak törlése",
  "import.media.clearTitle": "Törölje a médiát az összes eszközéről?",
  "import.media.clearText": "A beszélgetés fényképei, videói és fájljai törlődnek az összes eszközéről. Az üzenetek megmaradnak.",
  "import.media.clearConfirm": "Médiatartalmak törlése",
  "import.media.cleared": "A média törölve",
  "chats.callLog": "Hívástörténet",
  "chats.fullQuality": "Fényképek küldése teljes minőségben",
  "chats.fullQualitySub": "A fényképek megtartják méretüket és részletességüket",
  "chats.callLogOff": "A hívástörténet törlésig megmarad",
  "chats.callLogOn": "A hívásnaplók {length} után törlődnek",
  "chats.callLogNote": "A régebbi hívások automatikusan törlődnek.",
  "notify.reactions": "Reakciók",
  "notify.reactionsSub": "Amikor valaki reagál az üzenetére",
  "notify.previews": "Előnézet megjelenítése",
  "notify.previewsSub": "Az új üzenetek szövegének megjelenítése az értesítésben",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Gyors, emelkedő hang",
  "tone.chime": "Csengő",
  "tone.chimeHint": "Három emelkedő hang",
  "tone.drop": "Csepp",
  "tone.dropHint": "Lehulló vízcsepp hangja",
  "tone.silent": "Néma",
  "tone.silentHint": "Nincs hang",
  "storage.saved": "Az Ön fiókjában mentve",
  "storage.chats": "Csevegések",
  "storage.texts": "Szöveges üzenetek",
  "storage.media": "Fotók, hangüzenetek és matricák",
  "storage.documents": "Dokumentumok",
  "storage.none": "Nincs",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Állapotok",
  "storage.statusesValue": "{mine} az Öné · {others} másoktól",
  "storage.calls": "Hívásnapló-bejegyzések",
  "storage.note": "A csevegések a Parley szerverén vannak, ezért minden eszköz, amelyre bejelentkezik, megjeleníti őket.",
  "storage.sent": "Elküldve",
  "storage.received": "Fogadva",
  "storage.mediaSent": "Elküldött fotók, videók, hangüzenetek és fájlok",
  "storage.mediaReceived": "Fogadott fotók, videók, hangüzenetek és fájlok",
  "storage.lessData": "Kevesebb adat a hívásokhoz",
  "storage.lessDataOn": "Alacsonyabb minőség, kevesebb adat",
  "storage.lessDataOff": "Teljes minőség",
  "storage.lessDataNote": "Csökkenti a hívás minőségét, így a hívások kevesebb mobiladatot használnak.",
  "storage.usage": "Hálózathasználat",
  "storage.usageNote": "{date} óta számolva. A hívások nincsenek benne.",
  "storage.resetUsage": "Statisztika nullázása",
  "storage.power": "Energiatakarékos mód",
  "storage.powerOff": "Ki",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatikus",
  "storage.powerNote": "Leállítja a legtöbb mozgást és képet, hogy a Parley kevesebb akkumulátort használjon.",
  "storage.powerAutoNote": "Magától bekapcsol, amikor az akkumulátor {percent} alatt van, és nem töltődik.",
  "storage.powerAutoNow": "Most be van kapcsolva: az akkumulátor szintje {percent}.",
  "storage.powerAutoUnknown": "Ez a böngésző nem adja meg az akkumulátor töltöttségét, ezért az Automatikus mód itt ki marad kapcsolva.",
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
  "help.setupSub": "A neve és fényképe, az importálandó csevegések és az értesítések",
  "help.shortcutsSub": "Keresés, új csevegés, archívum, küldés",
  "help.questions": "Gyakori kérdések",
  "help.q1": "Hogyan találok meg valakit?",
  "help.a1": "A Csevegések között koppintson az írás gombra, és keressen név, felhasználónév vagy telefonszám alapján. Csak akkor jelenik meg valaki, ha van Parley-fiókja.",
  "help.q2": "Hogyan indítok csoportot?",
  "help.a2": "Koppintson az írás gombra, válassza az Új csoport lehetőséget, válasszon személyeket, majd adjon nevet a csoportnak.",
  "help.q3": "Mik a közösségek?",
  "help.a3": "A közösség egy közlemény-csatornát tartalmaz, amelybe csak az adminisztrátorok írhatnak, valamint a tagjai által indított csoportokat. Közösséghez a Közösségek részből csatlakozhat.",
  "help.q4": "Hogyan működnek az ütemezett hívások?",
  "help.a4": "Nyissa meg a Hívások lapot, és koppintson az Ütemezés gombra, vagy koppintson az Ütemezés gombra valakinek az adatainál. Válassza ki, kivel, melyik napon és hánykor. A Parley öt perccel előtte emlékezteti, és a hívás a Közelgő alatt lévő kártyájáról indul.",
  "help.q5": "Hogyan működnek a csoporthívások?",
  "help.a5": "Koppintson a hívás gombra egy csoportban. A hang- vagy videóhívás a csoport minden ráérő tagját kicsengeti; a hangcsevegés senkit sem csenget ki, a többiek akkor csatlakoznak, amikor szeretnének. A csoport bármely tagja csatlakozhat egy folyamatban lévő híváshoz a csevegés tetején lévő sávról. Legfeljebb 64 fő.",
  "help.q6": "Hogyan rejthetek el egy csevegést?",
  "help.a6": "Nyissa meg az adatai képernyőjét, és kapcsolja be a Csevegés zárolása lehetőséget. A csevegés a Csevegések tetején lévő Zárolt csevegésekbe kerül, amelyek a PIN-kódjával nyithatók meg.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "A Névjegyeim azok a személyek, akikkel csevegett vagy hívásban volt.",
  "privacy.everyoneSub": "Bárki a Parleyon",
  "privacy.contactsSub": "Akikkel csevegett vagy akiket hívott",
  "privacy.hiddenSub": "Mindenki elől rejtve",
  "privacy.noAddSub": "Senki sem adhatja Önt hozzá",
  "privacy.photoNote": "Akik nem láthatják a fotóját, a kezdőbetűit látják.",
  "privacy.blockedTitle": "Letiltva",
  "privacy.blockedNote": "A letiltott személyek nem küldhetnek üzenetet, nem hívhatják Önt, és nem láthatják a profilját.",
  "privacy.howToBlock": "Valaki letiltásához nyissa meg a csevegése adatait.",
  "privacy.unblock": "Letiltás feloldása",
  "privacy.unblockName": "{name} letiltásának feloldása",
  "notify.style": "Értesítés stílusa",
  "home.invite": "Barát meghívása",
  "home.inviteSub": "Küldj valakinek egy Parley-linket",
  "home.inviteText": "Csatlakozz hozzám a Parleyn",
  "help.feedbackSub": "Mondd meg a csapatnak, mi működik és mi nem",
  "help.privacy": "Adatvédelmi szabályzat",
  "help.privacySub": "Hogyan kezeli a Parley az adataidat",
  "section.manageStorage": "Tárhely kezelése",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Ha ki van kapcsolva, a fényképek kisebbre tömörítve kerülnek elküldésre.",
  "storage.device": "Ezen az eszközön",
  "storage.manage": "Tárhely kezelése",
  "storage.manageSub": "{size} média ezen az eszközön",
  "storage.manageSubNone": "Még nincs média ezen az eszközön",
  "storage.network": "Hálózat",
  "autoDownload.title": "Média automatikus letöltése",
  "autoDownload.mobile": "Mobiladat használatakor",
  "autoDownload.wifi": "Wi-Fi-re csatlakozva",
  "autoDownload.none": "Nincs média",
  "autoDownload.all": "Minden média",
  "autoDownload.photos": "Fényképek",
  "autoDownload.audio": "Hang",
  "autoDownload.videos": "Videók",
  "autoDownload.documents": "Dokumentumok",
  "autoDownload.audioSub": "Hangüzenetek és hangfájlok",
  "autoDownload.documentsSub": "Ezen az eszközön tárolva, így azonnal megnyílnak",
  "autoDownload.note": "A saját médiája mindig megjelenik. A számítógépek mindig Wi-Fi-nek számítanak.",
  "autoDownload.sheetNote": "Ami be van jelölve, magától letöltődik ezen a hálózaton. A többi koppintásra vár.",
  "quality.title": "Médiafeltöltés minősége",
  "quality.row": "Fényképek és videók",
  "quality.standard": "Normál minőség",
  "quality.standardSub": "Kisebb és gyorsabban elküldhető, mobiladathoz a legjobb",
  "quality.hd": "HD minőség",
  "quality.hdSub": "Élesebb, és körülbelül négyszer nagyobb",
  "quality.note": "Egyes fényképeket és videókat továbbra is küldhet a másik minőségben: koppintson a HD-re, mielőtt elküldi.",
  "manage.onDevice": "Média ezen az eszközön",
  "manage.legendMedia": "Média",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "A böngésző által a Parleynek biztosított tárhely: {media} média, {other} egyéb adat, {free} szabad",
  "manage.honest": "A törlés itt csak ezen az eszközön szabadít fel helyet. A fájlok újra letöltődnek, amikor megnyitja őket.",
  "manage.review": "Elemek áttekintése és törlése",
  "manage.large": "5 MB-nál nagyobb",
  "manage.chats": "Csevegések",
  "manage.statuses": "Állapotfrissítések",
  "manage.other": "Other media",
  "manage.otherSub": "Olyan csevegésekből, amelyeket ez a böngésző mostanában nem nyitott meg",
  "manage.count_one": "{count} fájl · {size}",
  "manage.count_other": "{count} fájl · {size}",
  "manage.files_one": "{count} fájl",
  "manage.files_other": "{count} fájl",
  "manage.emptyTitle": "Itt még nincs semmi tárolva",
  "manage.emptyText": "A megnyitott média ezen az eszközön marad, így soha nem töltődik le kétszer.",
  "manage.sort": "Rendezés",
  "manage.largest": "Legnagyobb",
  "manage.newest": "Legújabb",
  "manage.selectAll": "Összes kijelölése",
  "manage.selectNone": "Kijelölés törlése",
  "manage.selected_one": "{count} kijelölve · {size}",
  "manage.selected_other": "{count} kijelölve · {size}",
  "manage.delete": "Törlés erről az eszközről",
  "manage.deleteTitle_one": "Törli a(z) {count} fájlt erről az eszközről?",
  "manage.deleteTitle_other": "Törli a(z) {count} fájlt erről az eszközről?",
  "manage.deleteBody": "A csevegésben megmaradnak. A Parley szerveréről újra letöltődnek, amikor megnyitja őket.",
  "manage.freeUp": "Hely felszabadítása",
  "manage.freeUpTitle": "Felszabadít {size} helyet?",
  "manage.freeUpBody": "Az üzenetek megmaradnak. A csevegés fényképei, videói, hangüzenetei és dokumentumai lekerülnek erről az eszközről, és újra letöltődnek, amikor megnyitja őket.",
  "manage.freed": "{size} felszabadítva",
  "manage.pick": "{name} kijelölése",
  "manage.chatEmpty": "Ebből a csevegésből nincs semmi ezen az eszközön",
  "manage.back": "Vissza a Tárhely kezeléséhez",
  "manage.file": "Fájl",
  "section.payments": "Fizetések",
  "home.paymentsSub": "Az Ön UPI-azonosítója a fizetési kérésekhez",
  "payments.yourId": "Az Ön UPI-azonosítója",
  "payments.idLabel": "UPI-azonosító",
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Adjon meg egy UPI-azonosítót, például nev@bank.",
  "payments.nameLabel": "A fizetőknek megjelenített név",
  "payments.sealedNote": "Csak az Ön eszközeihez van lezárva. Mások csak a nekik küldött fizetési kártyákon látják.",
  "payments.saved": "UPI-azonosító mentve",
  "payments.cantSave": "Ez az eszköz még nem tudja menteni. Nyissa meg a Parleyt egy másik eszközén, majd próbálja újra.",
  "payments.emptyTitle": "Adja hozzá az UPI-azonosítóját",
  "payments.emptyBody": "Hogy az emberek fizetési kérésből, a saját UPI-alkalmazásukban fizethessenek Önnek. Az Ön eszközeihez van lezárva; mások csak a nekik küldött kártyákon látják.",
  "payments.add": "UPI-azonosító hozzáadása",
  "payments.change": "UPI-azonosító módosítása",
  "payments.shownAs": "Megjelenített név: {name}",
  "payments.idNote": "Az Ön által küldött fizetési kérések tartalmazzák ezt az UPI-azonosítót, a kártyába zárva.",
  "payments.showQr": "Az UPI QR-kódom megjelenítése",
  "payments.showQrSub": "Olyan kód, amelyet bárki beolvashat, hogy fizessen Önnek",
  "payments.qrLabel": "UPI QR-kód {name} fizetéséhez",
  "payments.qrScan": "Olvassa be bármely UPI-alkalmazással a fizetéshez",
  "payments.remove": "UPI-azonosító eltávolítása",
  "payments.removeTitle": "Eltávolítja az UPI-azonosítóját?",
  "payments.removeBody": "Az összes eszközéről eltávolításra kerül. A már elküldött kártyák megtartják a bennük lévő UPI-azonosítót.",
  "payments.lockedTitle": "Elmentve a többi eszközén",
  "payments.lockedSub": "Lezárva, hogy csak az Ön eszközei olvashassák",
  "payments.lockedNote": "Itt akkor jelenik meg, amint egy másik, nyitott Parleyvel rendelkező eszköze elküldte ennek a kulcsot.",
  "payments.lockedForm": "A mentett UPI-azonosítója a többi eszközéhez van lezárva, és itt még nem olvasható. Nyissa meg a Parleyt az egyiken, vagy írja be itt.",
  "payments.howTitle": "Hogyan működnek a fizetések",
  "payments.how1": "A csevegésben a Csatolás → Fizetés lehetőséggel fizetést kérhet valakitől, feloszthat egy számlát egy csoportban, vagy fizethet valakinek. A Fizetés UPI-val megnyitja a fizető saját UPI-alkalmazását a kitöltött összeggel; számítógépen beolvasható UPI QR-kódot mutat.",
  "payments.how2": "A Parley nem mozgat pénzt, és nem látja a fizetéseket. A „Kifizettem” és a „Megkapva” azt jelzi, amire az emberek a kártyán koppintanak, ezért a biztonság kedvéért ellenőrizze az UPI-alkalmazását vagy a bankját.",
  "payments.how3": "A kártyák végpontok közötti titkosítással védettek: a szerver soha nem látja az összeget, a megjegyzést vagy bárki UPI-azonosítóját.",
  "import.auto": "A fájlban lévő összes csevegés egyszerre érkezik be. A Parley minden csevegésben megkeresi az Ön nevét.",
  "import.source.whatsapp": "Válassza ki az exportált .zip vagy .txt fájlt",
  "import.source.telegram": "Válassza ki az exportált result.json fájlt",
  "chatBackup.downloaded": "Letöltve",
  "chats.callLogKeep": "Megtartás törlésig",
  "chats.callLogKeepSub": "A hívások megmaradnak, amíg nem törli őket.",
  "chats.callLogDay": "1 nap",
  "chats.callLogDaySub": "A hívások egy nap után törlődnek.",
  "chats.callLogWeek": "1 hét",
  "chats.callLogWeekSub": "A hívások egy hét után törlődnek.",
  "chats.callLogQuarter": "3 hónap",
  "chats.callLogQuarterSub": "A hívások három hónap után törlődnek.",
  "data.downloadAction": "Letöltés",
  "data.started": "A letöltés elindult",
  "data.preparing": "Letöltés előkészítése",
  "notify.status": "Állapot",
  "notify.statusSub": "Értesítés, ha valaki megemlíti Önt egy állapotfrissítésben",
  "notify.outgoingSound": "Hang elküldött üzenetekhez",
  "notify.outgoingSoundSub": "Üzenet küldésekor lejátssza a csevegés hangját",
  "security.title": "Biztonság",
  "security.notify": "Biztonsági értesítések",
  "appearance.themeAuto": "Automatikus",
  "appearance.themeNote": "Az Automatikus a telefon világos vagy sötét beállítását követi.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Értesítést kap a többi eszközén, ha a fiókjába valahol új helyről bejelentkeznek.",
  "security.alertTitle": "Új bejelentkezés a fiókjába",
  "security.alertBody": "{device}. Ha nem Ön volt, jelentkeztesse ki a Beállítások → Összekapcsolt eszközök menüpontban.",
  "strict.group": "Szigorú mód",
  "strict.title": "Szigorú mód",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Mindenkinek, akit célba vehetnek: újságíróknak, aktivistáknak, közszereplőknek vagy zaklatott személyeknek.",
  "strict.onNote": "Az általa módosított beállítások addig rögzítettek, amíg be van kapcsolva. Kikapcsolva visszaáll az eredeti állapot.",
  "strict.held": "Ezt a szigorú mód állítja be. Kapcsolja ki a módosításhoz.",
  "strict.heldShort": "Ki van kapcsolva, amíg a szigorú mód be van kapcsolva",
  "strict.askTitle": "Bekapcsolja a szigorú módot?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "A biztonsági értesítések bekapcsolva maradnak",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Bekapcsolás",
  "strict.turnedOn": "A szigorú mód be van kapcsolva",
  "strict.turnedOff": "A szigorú mód ki van kapcsolva. A beállításai visszaálltak az eredeti állapotba.",
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};

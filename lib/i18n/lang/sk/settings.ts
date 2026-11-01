import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sk: Translation<typeof en> = {
  "import.contacts.title": "Kontakty zo súboru",
  "import.contacts.text": "Použite súbor kontaktov (.vcf) z telefónu, iCloud alebo Google Contacts.",
  "import.contacts.choose": "Vyberte súbor kontaktov",
  "import.contacts.count_one": "{count} kontakt s číslom",
  "import.contacts.count_other": "{count} kontaktov s číslom",
  "import.contacts.count_few": "{count} kontakty s číslom",
  "import.contacts.find": "Nájsť v Parley",
  "import.contacts.error": "Tento súbor nemá kontakty s číslom.",
  "import.row.title": "Importovať konverzácie",
  "import.row.sub": "Preneste konverzácie z WhatsApp alebo Telegramu",
  "import.title": "Importované konverzácie",
  "import.empty.title": "Žiadne importované konverzácie",
  "import.empty.text": "Importované chaty sú šifrované end-to-end. Zobrazujú sa na všetkých vašich zariadeniach a Parley ich nemôže čítať.",
  "import.count_one": "{count} správa",
  "import.count_other": "{count} správ",
  "import.count_few": "{count} správy",
  "import.files_one": "{count} súbor",
  "import.files_other": "{count} súborov",
  "import.files_few": "{count} súbory",
  "import.choose": "Vybrať súbor",
  "import.another": "Vybrať iný súbor",
  "import.reading": "Čítanie súboru…",
  "import.review.title": "Vyberte, čo importovať",
  "import.review.text": "Označte konverzácie, ktoré chcete importovať. Potom vyberte svoje meno v každej z nich.",
  "import.review.me": "Ktoré meno ste vy?",
  "import.review.notSure": "Neviem",
  "import.review.import_one": "Importovať {count} konverzáciu",
  "import.review.import_other": "Importovať {count} konverzácií",
  "import.review.import_few": "Importovať {count} konverzácie",
  "import.review.none": "Vyberte konverzáciu",
  "import.saving": "Importovanie… {done} z {total}",
  "import.done.title": "Konverzácie importované",
  "import.done.text": "Sú tu a pri synchronizácii sa dostanú na vaše ďalšie zariadenia.",
  "import.missing_one": "{count} súbor nebol v exporte, preto ho nie je možné zobraziť.",
  "import.missing_other": "{count} súborov nebolo v exporte, preto ich nie je možné zobraziť.",
  "import.missing_few": "{count} súbory neboli v exporte, preto ich nie je možné zobraziť.",
  "import.error.notExport": "Toto nie je export z WhatsApp ani Telegramu.",
  "import.error.read": "Parley nedokázal prečítať tento súbor.",
  "import.viewer.note": "Šifrované end-to-end. Parley tieto chaty nemôže čítať a zobrazujú sa na všetkých vašich zariadeniach.",
  "import.syncing": "Odosielanie na vaše ďalšie zariadenia…",
  "import.media.missing": "Nie je v exporte",
  "import.media.open": "Otvoriť",
  "import.remove": "Odstrániť konverzáciu",
  "import.remove.title": "Odstrániť túto konverzáciu?",
  "import.remove.text": "Odstráni sa z tohto zariadenia a z vašich ďalších zariadení. Váš exportovaný súbor sa nezmení.",
  "import.remove.confirm": "Odstrániť",
  "import.how.title": "Ako exportovať",
  "import.how.whatsapp": "Vo WhatsApp otvorte konverzáciu a vyberte Exportovať konverzáciu. Vyberte Zahrnúť médiá, aby sa importovali fotky a hlasové správy, potom súbor uložte.",
  "import.how.telegram": "V Telegram Desktop vyberte Exportovať históriu konverzácie a zvoľte JSON. Potom tu vyberte tento súbor.",
  "privacy.messagesQuestion": "Kto vám môže písať",
  "privacy.messagesNote": "Ten, kto vám nemôže písať, sa to dozvie, keď sa pokúsi začať konverzáciu.",
  "privacy.noMessagesSub": "Nikto nemôže začať konverzáciu s vami",
  "backup.sub": "Uchovávajte si správy v súbore, ktorý otvorí len váš prístupový výraz",
  "backup.saveTitle": "Uložiť zálohu",
  "backup.saveBody": "Parley zapíše správy, ktoré tento prehliadač načítal, do jedného súboru a zašifruje ho vaším prístupovým výrazom. Parley tento súbor neuchováva. Ak prístupový výraz stratíte, zálohu nebude možné otvoriť.",
  "backup.passphrase": "Prístupový výraz",
  "backup.again": "Zadajte ho znova",
  "backup.save": "Uložiť zálohu",
  "backup.saving": "Vytvára sa záloha…",
  "backup.saved_one": "Záloha bola uložená. Obsahuje {count} správu.",
  "backup.saved_other": "Záloha bola uložená. Obsahuje {count} správ.",
  "backup.saved_few": "Záloha bola uložená. Obsahuje {count} správy.",
  "backup.restoreTitle": "Obnoviť zálohu",
  "backup.restoreBody": "Vyberte súbor zálohy a zadajte jeho prístupový výraz. Správy sa vrátia do tohto prehliadača a stránka sa znova načíta.",
  "backup.file": "Súbor zálohy",
  "backup.restore": "Obnoviť",
  "backup.restoring": "Obnovuje sa…",
  "backup.restored_one": "Obnovená {count} správa. Načítava sa znova…",
  "backup.restored_other": "Obnovených {count} správ. Načítava sa znova…",
  "backup.restored_few": "Obnovené {count} správy. Načítava sa znova…",
  "section.chatBackup": "Záloha konverzácií",
  "chatBackup.row": "Záloha konverzácií",
  "chatBackup.rowOff": "Vypnuté",
  "chatBackup.rowLast": "Posledná záloha: {when}",
  "chatBackup.rowNone": "Zapnuté, prvá záloha ešte neskončila",
  "chatBackup.offTitle": "Zálohujte svoje konverzácie",
  "chatBackup.offBody": "Získajte svoje správy späť, keď stratíte alebo vymeníte telefón, bez potreby ďalšieho zariadenia. Zálohu otvorí iba váš obnovovací kľúč alebo prístupový kľúč. Parley ju otvoriť nedokáže.",
  "chatBackup.turnOn": "Zapnúť zálohovanie",
  "chatBackup.onTitle": "Vaše konverzácie sú zálohované",
  "chatBackup.noneYetTitle": "Zálohovanie je zapnuté",
  "chatBackup.noneYet": "Prvá záloha ešte neskončila.",
  "chatBackup.lastBackup": "Posledná záloha",
  "chatBackup.size": "Veľkosť",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Vytvorené na tomto zariadení",
  "chatBackup.madeOn": "Vytvorené na zariadení {device}",
  "chatBackup.otherDevice": "Vaše zálohy vytvára zariadenie {device}. Zálohujte teraz a budú sa vytvárať na tomto zariadení.",
  "chatBackup.deviceGone": "Zariadenie, ktoré vytváralo vaše zálohy, sa odhlásilo. Zálohujte teraz a pokračujte z tohto zariadenia.",
  "chatBackup.olderOnServer": "Server Parley eviduje staršiu zálohu, než je posledná z tohto zariadenia, preto je teraz na rade nová.",
  "chatBackup.backUpNow": "Zálohovať teraz",
  "chatBackup.preparing": "Šifrujú sa vaše správy…",
  "chatBackup.backingUp": "Zálohuje sa… {percent}",
  "chatBackup.sent": "Odoslané: {size}, šifrované end-to-end",
  "chatBackup.finishing": "Dokončuje sa…",
  "chatBackup.doneToast": "Vaše konverzácie sú zálohované.",
  "chatBackup.settings": "Zálohovanie",
  "chatBackup.frequency": "Zálohovať automaticky",
  "chatBackup.daily": "Denne",
  "chatBackup.dailySub": "Raz denne, keď je Parley otvorený",
  "chatBackup.weekly": "Týždenne",
  "chatBackup.weeklySub": "Raz týždenne, keď je Parley otvorený",
  "chatBackup.monthly": "Mesačne",
  "chatBackup.monthlySub": "Raz mesačne, keď je Parley otvorený",
  "chatBackup.off": "Vypnuté",
  "chatBackup.offSub": "Iba keď ťuknete na Zálohovať teraz",
  "chatBackup.videos": "Zahrnúť videá",
  "chatBackup.videosOn": "Videá sa prehrajú na novom telefóne",
  "chatBackup.videosOff": "Videá zostanú na novom telefóne zamknuté",
  "chatBackup.wifi": "Zálohovať iba cez Wi-Fi",
  "chatBackup.wifiOn": "Automatické zálohy počkajú na Wi-Fi",
  "chatBackup.wifiOff": "Automatické zálohy využijú aj mobilné dáta",
  "chatBackup.settingsNote": "Záloha obsahuje text vašich správ a kľúče k fotografiám, videám a dokumentom. Samotné súbory zostávajú zašifrované na serveri Parley, takže záloha zostáva malá.",
  "chatBackup.protection": "Šifrovanie end-to-end",
  "chatBackup.byKey": "Chránené obnovovacím kľúčom",
  "chatBackup.byKeySub": "Otvorí ju váš 64-miestny kľúč",
  "chatBackup.byPasskey": "Chránené prístupovým kľúčom",
  "chatBackup.byPasskeySub": "Otvorí ju odtlačok prsta, tvár alebo zámka obrazovky",
  "chatBackup.protectionNote": "Parley vašu zálohu otvoriť ani resetovať jej kľúč nedokáže. Bez vášho kľúča alebo prístupového kľúča sa záloha nedá obnoviť.",
  "chatBackup.changeTitle": "Zmeniť ochranu",
  "chatBackup.changeKey": "Zmeniť obnovovací kľúč",
  "chatBackup.changeKeySub": "Získajte nový kľúč. Starý prestane fungovať.",
  "chatBackup.usePasskey": "Namiesto toho použiť prístupový kľúč",
  "chatBackup.usePasskeySub": "Odomknite ju odtlačkom prsta, tvárou alebo zámkou obrazovky",
  "chatBackup.useKey": "Namiesto toho použiť obnovovací kľúč",
  "chatBackup.useKeySub": "64-miestny kľúč, ktorý funguje na akomkoľvek telefóne",
  "chatBackup.changeNote": "Vaša záloha sa hneď znova zašifruje. Stará ochrana po dokončení prestane fungovať.",
  "chatBackup.restoreRow": "Obnoviť zo zálohy",
  "chatBackup.restoreRowSub": "Vrátiť na tomto zariadení správy zo zálohy",
  "chatBackup.fileGroup": "Súbor zálohy",
  "chatBackup.fileRow": "Súbor zálohy",
  "chatBackup.turnOff": "Vypnúť zálohovanie",
  "chatBackup.turnOffSub": "Vymaže vašu zálohu zo servera Parley",
  "chatBackup.turnOffTitle": "Vypnúť zálohovanie konverzácií?",
  "chatBackup.turnOffBody": "Vaša záloha sa hneď vymaže zo servera Parley. Správy na vašich zariadeniach zostanú.",
  "chatBackup.turnOffAction": "Vypnúť",
  "chatBackup.turnedOff": "Zálohovanie konverzácií je vypnuté. Vaša záloha bola vymazaná.",
  "chatBackup.protectTitle": "Chráňte svoju zálohu",
  "chatBackup.protectBody": "Vyberte, čo zálohu otvorí. Parley ju otvoriť nedokáže a nemôže ju za vás resetovať.",
  "chatBackup.passkeyOption": "Prístupový kľúč",
  "chatBackup.passkeyOptionSub": "Odtlačok prsta, tvár alebo zámka obrazovky. Najlepšie, keď sa vaše prístupové kľúče prenášajú na nový telefón.",
  "chatBackup.passkeyNo": "Tento prehliadač nemôže zálohu zamknúť prístupovým kľúčom.",
  "chatBackup.keyOption": "64-miestny obnovovací kľúč",
  "chatBackup.keyOptionSub": "Zapíšte si ho alebo ho uložte v správcovi hesiel. Funguje na akomkoľvek telefóne.",
  "chatBackup.recommended": "Odporúčané",
  "chatBackup.continue": "Pokračovať",
  "chatBackup.keyTitle": "Váš obnovovací kľúč",
  "chatBackup.keyBody": "Zapíšte si ho alebo ho uložte na bezpečné miesto mimo tohto telefónu. Budete ho potrebovať na obnovenie konverzácií a Parley ho nemôže znova zobraziť.",
  "chatBackup.keyAria": "Obnovovací kľúč, 16 skupín po 4 číslice",
  "chatBackup.copy": "Kopírovať",
  "chatBackup.copied": "Kľúč skopírovaný. Vložte ho na bezpečné miesto.",
  "chatBackup.download": "Uložiť ako súbor",
  "chatBackup.saved": "Mám uložené",
  "chatBackup.group": "Skupina {n}",
  "chatBackup.groupDigits": "Skupina {n}: {digits}",
  "chatBackup.confirmTitle": "Potvrďte svoj kľúč",
  "chatBackup.confirmBody": "Zadajte skupiny {a} a {b} svojho obnovovacieho kľúča, aby ste mali istotu, že ho máte.",
  "chatBackup.confirmWrong": "To nezodpovedá vášmu kľúču. Skontrolujte tie dve skupiny a skúste to znova.",
  "chatBackup.showAgain": "Zobraziť kľúč",
  "chatBackup.confirm": "Zapnúť zálohovanie",
  "chatBackup.confirmChange": "Použiť nový kľúč",
  "chatBackup.passkeyWaiting": "Zamknite zálohu prístupovým kľúčom…",
  "chatBackup.passkeyName": "Záloha konverzácií",
  "chatBackup.keyFileTitle": "Záloha konverzácií Parley: obnovovací kľúč pre @{handle}",
  "chatBackup.keyFileNote": "Uschovajte to na bezpečnom mieste mimo telefónu. Otvorí vašu zálohu konverzácií a Parley ho nemôže resetovať.",
  "chatBackup.restoreTitle": "Obnoviť svoje konverzácie",
  "chatBackup.restoreFrom": "Záloha z {when}",
  "chatBackup.restoreSize": "{size}, vytvorené na zariadení {device}",
  "chatBackup.restoreBody": "Zadajte obnovovací kľúč, ktorý ste si uložili pri zapnutí zálohovania.",
  "chatBackup.restorePasskeyBody": "Táto záloha je zamknutá prístupovým kľúčom. Použite ho na obnovenie konverzácií.",
  "chatBackup.keyLabel": "Obnovovací kľúč",
  "chatBackup.keyPlaceholder": "64 číslic",
  "chatBackup.keyCount": "{count} zo 64 číslic",
  "chatBackup.restore": "Obnoviť",
  "chatBackup.restorePasskey": "Obnoviť prístupovým kľúčom",
  "chatBackup.notNow": "Teraz nie",
  "chatBackup.checking": "Kontroluje sa kľúč…",
  "chatBackup.downloading": "{got} z {total}",
  "chatBackup.restoring": "Obnovuje sa… {percent}",
  "chatBackup.restoredTitle": "Konverzácie obnovené",
  "chatBackup.restored_one": "Zo zálohy sa vrátila {count} správa.",
  "chatBackup.restored_other": "Zo zálohy sa vrátilo {count} správ.",
  "chatBackup.restored_few": "Zo zálohy sa vrátili {count} správy.",
  "chatBackup.restored_many": "Zo zálohy sa vrátilo {count} správy.",
  "chatBackup.restoredNone": "Všetko zo zálohy už na tomto zariadení bolo.",
  "chatBackup.restoredNote": "Správa, ktorá dorazila po {when}, zobrazuje „Čaká sa na túto správu“, kým neťuknete na Požiadať znova, aby ju telefón odosielateľa poslal znova.",
  "chatBackup.close": "Hotovo",
  "chatBackup.unlockTitle": "Zálohovať z tohto zariadenia",
  "chatBackup.unlockBody": "Zadajte raz svoj obnovovací kľúč, aby toto zariadenie mohlo vytvárať vaše zálohy.",
  "chatBackup.unlockPasskeyBody": "Použite raz svoj prístupový kľúč, aby toto zariadenie mohlo vytvárať vaše zálohy.",
  "chatBackup.unlock": "Pokračovať",
  "chatBackup.unlockPasskey": "Použiť prístupový kľúč",
  "chatBackup.offerOther": "Toto zariadenie môžete tiež schváliť na prihlásenom telefóne alebo počítači.",
  "back": "Späť do nastavení",
  "title": "Nastavenia",
  "section.account": "Účet",
  "section.privacy": "Súkromie",
  "section.devices": "Prepojené zariadenia",
  "section.chats": "Konverzácie",
  "section.notifications": "Upozornenia",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Prístupnosť",
  "section.storage": "Vaše údaje",
  "section.help": "Pomoc a informácie",
  "section.notFound": "Nenájdené",
  "section.missing": "Táto stránka nastavení neexistuje.",
  "appearance.theme": "Téma",
  "appearance.themeLight": "Svetlá",
  "appearance.themeDark": "Tmavá",
  "appearance.languageHint": "Ponuky a popisky sa zmenia okamžite. Správy zostanú v jazyku, v ktorom boli napísané.",
  "home.aboutEmpty": "Pridajte riadok o sebe",
  "home.accountSub": "Fotka, meno, používateľské meno, telefón, heslo, vaše údaje",
  "home.privacySub": "Naposledy online, fotka, o mne, skupiny, stavy, potvrdenia o prečítaní, blokované osoby",
  "home.devicesSub": "Kde ste prihlásení, prepojiť nové zariadenie",
  "home.chatsSub": "Nové konverzácie, archív, médiá, uzamknuté konverzácie",
  "home.notificationsSub": "Správy, skupiny, hovory, tón správ",
  "home.accessibilitySub": "Pohyb, veľkosť textu, kontrast",
  "home.helpSub": "Otázky, klávesové skratky, čo Parley ešte nerobí",
  "home.signOut": "Odhlásiť sa",
  "home.signingOut": "Odhlasuje sa…",
  "home.signOutTitle": "Odhlásiť sa z Parley?",
  "home.signOutBody": "Tento prehliadač zabudne vaše konverzácie a kľúče. Kedykoľvek sa môžete znova prihlásiť.",
  "home.signOutAction": "Odhlásiť sa",
  "home.signedInAs": "Prihlásený ako {handle}",
  "account.photoUpdated": "Profilová fotka bola zmenená",
  "account.photoRemoved": "Profilová fotka bola odstránená",
  "account.name": "Meno",
  "account.about": "O mne",
  "account.saveProfile": "Uložiť profil",
  "account.profileSaved": "Profil bol uložený",
  "account.saving": "Ukladá sa…",
  "profile.editName": "Upraviť meno",
  "profile.editAbout": "Upraviť údaj O mne",
  "profile.addAbout": "Pridajte riadok o sebe",
  "profile.hint": "Ak chcete niečo zmeniť, ťuknite na svoje meno, riadok alebo banner.",
  "profile.bannerUpdated": "Banner bol zmenený",
  "profile.bannerRemoved": "Banner bol odstránený",
  "qr.open": "QR kód",
  "qr.title": "QR kód",
  "qr.mine": "Môj kód",
  "qr.scan": "Skenovať kód",
  "qr.contact": "Kontakt na Parley",
  "qr.codeLabel": "QR kód na písanie s {name} na Parley",
  "qr.private": "Váš QR kód je súkromný. Ktokoľvek, s kým ho zdieľate, ho môže naskenovať a napísať vám, aj keď vám môžu písať iba vaše kontakty.",
  "qr.copyLink": "Kopírovať odkaz",
  "qr.copied": "Odkaz bol skopírovaný",
  "qr.shareText": "Píšte si s {name} na Parley",
  "qr.reset": "Resetovať QR kód",
  "qr.resetTitle": "Resetovať váš QR kód?",
  "qr.resetBody": "Váš aktuálny QR kód a odkaz prestanú fungovať. Každý, kto ich má, bude potrebovať váš nový kód.",
  "qr.resetAction": "Resetovať",
  "qr.resetDone": "QR kód bol resetovaný",
  "qr.pointCamera": "Namierte kameru na QR kód Parley",
  "qr.scanHint": "Naskenujte niečí QR kód Parley a uvidíte, kto to je, a môžete mu napísať.",
  "qr.fromPhoto": "Skenovať z fotky",
  "qr.scanAgain": "Skenovať znova",
  "qr.reading": "Načítava sa fotka…",
  "bump.open": "Zdieľať ťuknutím",
  "bump.title": "Zdieľať ťuknutím",
  "bump.listenTitle": "Pritlačte telefóny k sebe",
  "bump.timeout": "Žiadny telefón nebol dosť blízko",
  "bump.again": "Skúsiť znova",
  "bump.noSound": "Tento prehliadač nedokáže zdieľať zvukom",
  "bump.micOff": "Povoľte Parley prístup k mikrofónu na ťuknutie",
  "bump.save": "Uložiť kontakt",
  "bump.notNow": "Teraz nie",
  "bump.saved": "Uložené medzi kontakty",
  "username.title": "Používateľské meno",
  "username.changed": "Vaše používateľské meno je teraz {handle}",
  "username.wait": "Nedávno ste zmenili svoje používateľské meno. Môžete ho znova zmeniť {date}.",
  "username.invalid": "Použite 3 až 24 malých písmen, číslic, bodiek alebo podčiarknikov.",
  "username.rules": "3 až 24 malých písmen, číslic, bodiek alebo podčiarknikov. Používateľské meno môžete zmeniť raz za 14 dní.",
  "username.change": "Zmeniť používateľské meno",
  "phone.title": "Telefónne číslo",
  "phone.placeholder": "Nepovinné, napr. +421 900 000 000",
  "phone.hint": "Ľudia vás môžu nájsť podľa čísla, keď hľadajú na Parley. Vaše číslo sa vo výsledkoch vyhľadávania nikdy nikomu nezobrazí.",
  "phone.save": "Uložiť číslo",
  "phone.saved": "Telefónne číslo bolo uložené",
  "phone.removed": "Telefónne číslo bolo odstránené",
  "password.title": "Heslo",
  "password.mismatch": "Nové heslá sa nezhodujú.",
  "password.changed": "Heslo bolo zmenené. Ostatné zariadenia boli odhlásené.",
  "password.current": "Aktuálne heslo",
  "password.newPlaceholder": "Nové heslo (aspoň {min} znakov)",
  "password.new": "Nové heslo",
  "password.againPlaceholder": "Zadajte nové heslo znova",
  "password.confirm": "Potvrdiť nové heslo",
  "password.changing": "Mení sa…",
  "password.change": "Zmeniť heslo",
  "twoStep.title": "Dvojstupňové overenie",
  "passkeys.title": "Prístupové kľúče",
  "passkeys.intro": "Prihláste sa odtlačkom prsta, tvárou alebo zámkou obrazovky namiesto hesla.",
  "passkeys.none": "Zatiaľ žiadne prístupové kľúče.",
  "passkeys.addedOn": "Pridané {date}",
  "passkeys.lastUsed": "Naposledy použité {date}",
  "passkeys.neverUsed": "Zatiaľ nepoužité",
  "passkeys.namePlaceholder": "Pomenujte tento prístupový kľúč",
  "passkeys.add": "Pridať prístupový kľúč",
  "passkeys.remove": "Odstrániť",
  "passkeys.removeTitle": "Odstrániť tento prístupový kľúč?",
  "passkeys.removeText": "Už sa s ním nebudete môcť prihlásiť.",
  "passkeys.removed": "Prístupový kľúč bol odstránený",
  "passkeys.added": "Prístupový kľúč bol pridaný",
  "passkeys.unsupported": "Tento prehliadač nedokáže používať prístupové kľúče.",
  "passkeys.defaultName": "Prístupový kľúč",
  "twoStep.turnedOn": "Dvojstupňové overenie je zapnuté",
  "twoStep.turnedOff": "Dvojstupňové overenie je vypnuté",
  "twoStep.checking": "Kontroluje sa…",
  "twoStep.onText": "Zapnuté. Na prihlásenie je potrebný kód z overovacej aplikácie.",
  "twoStep.yourPassword": "Vaše heslo",
  "twoStep.passwordLabel": "Heslo na vypnutie dvojstupňového overenia",
  "twoStep.turnOff": "Vypnúť",
  "twoStep.turnOffButton": "Vypnúť dvojstupňové overenie",
  "twoStep.setupText": "Pridajte tento kľúč do overovacej aplikácie a potom zadajte šesťmiestny kód, ktorý zobrazí.",
  "twoStep.copyKey": "Kopírovať nastavovací kľúč",
  "twoStep.keyCopied": "Nastavovací kľúč bol skopírovaný",
  "twoStep.codePlaceholder": "6-miestny kód",
  "twoStep.codeLabel": "Kód z vašej aplikácie",
  "twoStep.turnOn": "Zapnúť",
  "twoStep.offText": "Vypnuté. Pridajte druhý krok na prihlásenie z nového zariadenia.",
  "twoStep.setUp": "Nastaviť",
  "recovery.title": "Obnovovací kód",
  "recovery.created": "Bol vytvorený nový obnovovací kód. Starý už nefunguje.",
  "recovery.text": "Tento kód použite spolu s používateľským menom na obnovenie zabudnutého hesla. Vytvorenie nového kódu zastaví fungovanie starého.",
  "recovery.passwordLabel": "Heslo na vytvorenie nového obnovovacieho kódu",
  "recovery.createCode": "Vytvoriť nový kód",
  "recovery.createNew": "Vytvoriť nový obnovovací kód",
  "recovery.sheetTitle": "Váš nový obnovovací kód",
  "recovery.sheetText": "Zapíšte si ho a uložte na bezpečné miesto. Znova sa nezobrazí.",
  "recovery.saved": "Uložil som si ho",
  "data.download": "Stiahnuť moje údaje",
  "data.downloadSub": "ZIP so svojimi konverzáciami, hovormi, stavmi, nastaveniami a médiami",
  "deleteAccount.row": "Vymazať účet",
  "deleteAccount.rowSub": "Odstráni váš profil, konverzácie, ktoré ste začali, a vaše údaje",
  "deleteAccount.title": "Vymazať svoj účet?",
  "deleteAccount.body": "Túto akciu nie je možné vrátiť späť. Opustíte každú skupinu, vaše správy sa odstránia z konverzácií a vaše kontakty uvidia na vašom mieste „Vymazaný účet“.",
  "deleteAccount.name": "Vymazaný účet",
  "deleteAccount.passwordLabel": "Heslo na vymazanie účtu",
  "deleteAccount.keep": "Ponechať účet",
  "deleteAccount.deleting": "Vymazáva sa…",
  "visibility.everyone": "Všetci",
  "visibility.contacts": "Moje kontakty",
  "visibility.nobody": "Nikto",
  "privacy.lastSeen": "Naposledy online",
  "privacy.lastSeenQuestion": "Kto môže vidieť, kedy ste boli naposledy online",
  "privacy.lastSeenNote": "Voľba Nikto pred vami skryje aj časy, kedy boli naposledy online ostatní.",
  "privacy.photo": "Profilová fotka",
  "privacy.photoQuestion": "Kto môže vidieť vašu profilovú fotku",
  "privacy.about": "O mne",
  "privacy.aboutQuestion": "Kto môže vidieť váš riadok O mne",
  "privacy.groups": "Skupiny",
  "privacy.groupsQuestion": "Kto vás môže pridať do skupín",
  "privacy.groupsNote": "Ten, kto vás nemôže pridať, vám namiesto toho môže poslať odkaz na pripojenie.",
  "privacy.calls": "Hovory",
  "privacy.callFiltering": "Hovory od neznámych ľudí",
  "privacy.callFilteringNote": "Hovory od vašich kontaktov vždy zvonia.",
  "privacy.filterNever": "Zvoniť ako zvyčajne",
  "privacy.filterNeverSub": "Hovory od všetkých, ktorí vám môžu volať, zvonia normálne.",
  "privacy.filterAsk": "Opýtať sa, prečo volajú",
  "privacy.filterAskSub": "Skôr než zazvoní, povedia, kto sú a prečo volajú.",
  "privacy.silenceCalls": "Stíšiť neznámych volajúcich",
  "privacy.silenceCallsSub": "Nezvonia a zobrazia sa ako zmeškané hovory.",
  "privacy.protectIp": "Chrániť IP adresu v hovoroch",
  "privacy.protectIpSub": "Hovory prechádzajú cez relay server Parley, takže vaša IP adresa zostáva skrytá.",
  "privacy.cameraEffects": "Povoliť efekty kamery",
  "privacy.cameraEffectsSub": "Filtre a pozadia vo video hovoroch.",
  "privacy.messages": "Správy",
  "privacy.readReceipts": "Potvrdenia o prečítaní",
  "privacy.readReceiptsSub": "Modré fajky, keď si prečítate správu",
  "privacy.typing": "Indikátor písania",
  "privacy.typingSub": "Umožnite ľuďom vidieť, keď píšete",
  "privacy.blocked": "Blokované ({count})",
  "privacy.noneBlocked": "Nikto nie je zablokovaný",
  "privacy.unknownPerson": "Neznáma osoba",
  "privacy.unblocked": "Odblokované",
  "devices.title": "Používať Parley v inom prehliadači",
  "devices.text": "Tu zobrazte kód, tam ho naskenujte alebo zadajte a potom ho povoľte. Na novom prehliadači heslo nie je potrebné.",
  "devices.signedIn": "Prihlásené",
  "devices.thisDevice": "{device} · toto zariadenie",
  "devices.activeNow": "Aktívne teraz · od {since}",
  "devices.lastActive": "Naposledy aktívne {when} · od {since}",
  "devices.signOut": "Odhlásiť {device}",
  "devices.signedOut": "Z tohto zariadenia ste boli odhlásení",
  "devices.othersTitle": "Odhlásiť ostatné zariadenia?",
  "devices.othersBody": "Všade okrem tohto zariadenia sa budete musieť znova prihlásiť.",
  "devices.othersAction": "Odhlásiť ostatné",
  "devices.othersDone": "Ostatné zariadenia boli odhlásené",
  "devices.signOutAll": "Odhlásiť všetky ostatné zariadenia",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Prehliadač",
  "devices.unknownOs": "Neznáme zariadenie",
  "timer.off": "Vypnuté",
  "timer.offSub": "Správy zostanú, kým ich niekto nevymaže",
  "timer.24h": "24 hodín",
  "timer.24hSub": "Správy zmiznú po dni",
  "timer.7d": "7 dní",
  "timer.7dSub": "Správy zmiznú po týždni",
  "timer.90d": "90 dní",
  "timer.90dSub": "Správy zmiznú po troch mesiacoch",
  "chats.display": "Zobrazenie",
  "chats.enterSends": "Enter odosiela",
  "chats.enterSendsSub": "Na počítači: Enter odošle, Shift+Enter pridá riadok",
  "chats.listOpensOn": "Zoznam konverzácií sa otvára na",
  "chats.newChats": "Nové konverzácie",
  "chats.timer": "Predvolené miznúce správy",
  "chats.timerOffSub": "Vypnuté. Nové konverzácie si zachovajú správy",
  "chats.timerOn": "Nové konverzácie začínajú s {length}",
  "chats.timerOff": "Nové konverzácie si zachovajú správy",
  "chats.timerNote": "Každá konverzácia si môže zmeniť vlastný časovač na obrazovke s informáciami.",
  "chats.archive": "Archív",
  "chats.keepArchived": "Ponechať konverzácie v archíve",
  "chats.keepArchivedOn": "Nové správy ich z archívu nevrátia",
  "chats.keepArchivedOff": "Nové správy ich vrátia späť",
  "chats.showUpdates": "Zobraziť aktualizácie",
  "chats.showUpdatesOn": "Aktualizácie sa zobrazujú v zozname konverzácií",
  "chats.showUpdatesOff": "Aktualizácie sú skryté zo zoznamu konverzácií",
  "chats.links": "Odkazy",
  "chats.linkPreviews": "Náhľady odkazov",
  "chats.linkPreviewsOn": "Karty webových odkazov v konverzáciách",
  "chats.linkPreviewsOff": "Žiadne karty a nič sa nesťahuje pre odkazy, ktoré odosielate",
  "chats.voiceTranscripts": "Prepisy hlasových správ",
  "chats.voiceTranscriptsOn": "Hlasové správy dostanú písomnú verziu, odoslanú spolu s nimi.",
  "chats.voiceTranscriptsOff": "Hlasové správy sa odosielajú bez písomnej verzie.",
  "chats.voiceTranscriptsNote": "Chrome a Edge posielajú zvuk svojej službe na rozpoznávanie reči. Ostatné prehliadače žiadny text neposielajú.",
  "chats.linkPreviewsNote": "Server Parley načíta každý odkaz raz, aby z neho vytvoril kartu.",
  "chats.history": "História",
  "chats.clearAll": "Vymazať všetky konverzácie",
  "chats.clearAllSub": "Vyprázdni všetky konverzácie. Konverzácie zostanú vo vašom zozname.",
  "chats.clearAllTitle": "Vymazať všetky konverzácie?",
  "chats.clearAllBody": "Z vašich konverzácií sa odstráni každá správa. Skupiny a kontakty zostanú.",
  "chats.clearAllAction": "Vymazať všetko",
  "chats.cleared": "Všetky konverzácie boli vymazané",
  "locked.count_one": "{count} konverzácia, otvára sa vaším PIN-om",
  "locked.count_other": "{count} konverzácií, otvárajú sa vaším PIN-om",
  "locked.count_few": "{count} konverzácie, otvárajú sa vaším PIN-om",
  "locked.none": "Momentálne nie je nič uzamknuté",
  "locked.start": "Ak chcete začať, uzamknite konverzáciu na jej informačnej obrazovke",
  "locked.show": "Zobraziť v zozname konverzácií",
  "locked.showOn": "Riadok na začiatku Konverzácií",
  "locked.showOff": "Otvárať ich iba odtiaľto",
  "locked.showLabel": "Zobrazovať uzamknuté konverzácie v zozname",
  "locked.changePin": "Zmeniť PIN",
  "locked.changePinSub": "PIN, ktorým sa otvárajú všetky uzamknuté konverzácie",
  "locked.turnOff": "Vypnúť zámok konverzácií",
  "locked.turnOffSub": "Odomkne všetky konverzácie a zabudne PIN",
  "locked.note": "Zámok konverzácií skryje konverzácie z vašich obrazoviek a ich upozornenia nezobrazujú mená ani text. Uzamknuté konverzácie sú end-to-end šifrované ako všetky ostatné; PIN ich iba skrýva na tomto zariadení.",
  "locked.currentPin": "Zadajte aktuálny PIN",
  "locked.currentPinHint": "PIN, ktorým otvárate uzamknuté konverzácie.",
  "locked.newPin": "Zvoľte nový PIN",
  "locked.newPinHint": "4 až 6 číslic.",
  "locked.newPinAgain": "Zadajte nový PIN znova",
  "locked.pinChanged": "PIN bol zmenený",
  "locked.turnOffHint": "Každá uzamknutá konverzácia sa vráti do Konverzácií a PIN sa zabudne.",
  "locked.turnedOff": "Zámok konverzácií je vypnutý. Uzamknuté konverzácie sú späť v Konverzáciách.",
  "notify.desktopOn": "Upozornenia na ploche sú zapnuté",
  "notify.stayOff": "Upozornenia zostávajú vypnuté",
  "notify.pushOn": "Upozornenia sú zapnuté pre tento prehliadač",
  "notify.pushOff": "Upozornenia sú vypnuté pre tento prehliadač",
  "notify.closedOn": "Zapnuté pre tento prehliadač, aj keď je Parley zatvorený",
  "notify.closedOff": "Dostávajte správy a hovory v tomto prehliadači, keď je Parley zatvorený",
  "notify.testAlert": "Odoslať testovacie upozornenie",
  "notify.testAlertSub": "Odošle jedno do každého vášho zariadenia",
  "notify.testAlertOff": "Najprv zapnite upozornenia vyššie",
  "notify.testAlertSend": "Odoslať",
  "notify.testSent": "Testovacie upozornenie bolo odoslané. Malo by dorazit za niekoľko sekúnd.",
  "notify.testNone": "Zatiaľ nie je nastavené žiadne zariadenie na upozornenia.",
  "notify.testBody": "Upozornenia fungujú na tomto zariadení.",
  "notify.blocked": "Zablokované v nastaveniach stránok vo vašom prehliadači",
  "notify.closedUnsupported": "Tento prehliadač nedokáže zobrazovať upozornenia, keď je Parley zatvorený",
  "notify.messages": "Správy",
  "notify.messagesSub": "Nové správy v súkromných konverzáciách",
  "notify.groups": "Skupiny",
  "notify.groupsSub": "Nové správy v skupinách a oznámeniach",
  "notify.calls": "Hovory",
  "notify.callsSub": "Prichádzajúce hlasové a video hovory",
  "clockOff": "Hodiny vášho zariadenia sa líšia o {minutes} minút, takže časy na správach, ktoré odosielate, môžu byť nesprávne. Zapnite v nastaveniach zariadenia automatický dátum a čas.",
  "appLock.title": "Zámok aplikácie",
  "appLock.note": "Pri otváraní Parley na tomto zariadení vyžaduje PIN. Nejde o zámok vášho telefónu. Ukladá sa iba na tomto zariadení a zamyká obrazovku; konverzácie zostávajú, ako sú.",
  "appLock.onSub": "Zapnuté. Parley po chvíli neaktivity žiada svoj PIN",
  "appLock.offSub": "Vypnuté. Parley sa otvorí bez PIN",
  "appLock.setTitle": "Zapnúť zámok aplikácie",
  "appLock.turnOn": "Zapnúť",
  "appLock.on": "Zámok aplikácie je zapnutý",
  "appLock.off": "Zámok aplikácie je vypnutý",
  "appLock.change": "Zmeniť PIN",
  "appLock.changeSub": "Zvoľte nový PIN zámku aplikácie",
  "appLock.changed": "PIN zámku aplikácie bol zmenený",
  "appLock.turnOff": "Vypnúť zámok aplikácie",
  "appLock.offHint": "Na vypnutie zadajte PIN zámku aplikácie",
  "appLock.after": "Zamknúť po",
  "appLock.now": "Ihneď",
  "appLock.oneMinute": "1 minúta neprítomnosti",
  "appLock.fiveMinutes": "5 minút neprítomnosti",
  "appLock.newPin": "Nový PIN",
  "appLock.newPinHint": "4 až 6 číslic",
  "appLock.again": "Zadajte znova",
  "appLock.currentPin": "Aktuálny PIN",
  "appLock.currentPinHint": "PIN, ktorý teraz používate",
  "appLock.enter": "Zadajte svoj PIN",
  "appLock.lockedHint": "4 až 6 číslic",
  "appLock.lockedTitle": "Parley je zamknutý",
  "appLock.lockedSub": "Na otvorenie zadajte PIN zámku aplikácie",
  "appLock.unlock": "Odomknúť",
  "appLock.biometric": "Odomknúť odtlačkom prsta alebo tvárou",
  "appLock.useBiometric": "Použiť odtlačok prsta alebo tvár",
  "appLock.biometricReason": "Odomknúť Parley",
  "import.media.clear": "Vymazať médiá",
  "import.media.clearTitle": "Odstrániť médiá zo všetkých vašich zariadení?",
  "import.media.clearText": "Fotky, videá a súbory v tomto chate sa odstránia zo všetkých vašich zariadení. Správy zostanú.",
  "import.media.clearConfirm": "Vymazať médiá",
  "import.media.cleared": "Médiá odstránené",
  "chats.callLog": "História hovorov",
  "chats.fullQuality": "Odosielať fotky v plnej kvalite",
  "chats.fullQualitySub": "Fotky si zachovávajú veľkosť aj detaily",
  "chats.callLogOff": "História hovorov sa uchováva, kým sa nevymaže",
  "chats.callLogOn": "Záznamy hovorov sa mažú po {length}",
  "chats.callLogNote": "Staršie hovory sa automaticky mažú.",
  "notify.reactions": "Reakcie",
  "notify.reactionsSub": "Keď niekto zareaguje na vašu správu",
  "notify.previews": "Zobrazovať náhľady",
  "notify.previewsSub": "Zobraziť v upozornení text nových správ",
  "notify.sounds": "Zvuky",
  "notify.soundsSub": "Zvuk pri každom upozornení",
  "notify.permGranted": "Zapnuté, keď je Parley otvorený na inej karte",
  "notify.permUnsupported": "V tomto prehliadači nie je podporované",
  "notify.permDefault": "Povoľte zobrazovanie upozornení, keď ste inde",
  "notify.desktop": "Upozornenia na ploche",
  "notify.allow": "Povoliť",
  "notify.on": "Zapnuté",
  "notify.off": "Vypnuté",
  "notify.closed": "Upozornenia, keď je Parley zatvorený",
  "notify.sendFor": "Posielať mi upozornenia na",
  "notify.tone": "Tón správ",
  "notify.play": "Prehrať {tone}",
  "notify.toneOn": "Zahrá sa, keď príde správa a Parley je otvorený, pokiaľ konverzácia nie je na obrazovke alebo stlmená.",
  "notify.toneOff": "Zvuky sú vypnuté, takže správy prichádzajú potichu. Ak chcete počuť tento tón, zapnite vyššie Zvuky.",
  "notify.footer": "Upozornenia na ploche sa zobrazia, keď je Parley otvorený na karte na pozadí. Upozornenia pri zatvorenom Parley sa nastavujú pre každý prehliadač. Na iPhone a iPad najskôr pridajte Parley na plochu a potom ich tam zapnite.",
  "tone.glass": "Sklo",
  "tone.glassHint": "Dve jasné klepnutia",
  "tone.pop": "Pop", // en
  "tone.popHint": "Rýchly stúpajúci zvuk",
  "tone.chime": "Zvonček",
  "tone.chimeHint": "Tri stúpajúce tóny",
  "tone.drop": "Kvapka",
  "tone.dropHint": "Padajúca vodná kvapka",
  "tone.silent": "Tichý",
  "tone.silentHint": "Bez zvuku",
  "storage.saved": "Uložené pre váš účet",
  "storage.chats": "Konverzácie",
  "storage.texts": "Textové správy",
  "storage.media": "Fotky, hlasové správy a nálepky",
  "storage.documents": "Dokumenty",
  "storage.none": "Žiadne",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Stavy",
  "storage.statusesValue": "{mine} vaše · {others} od ostatných",
  "storage.calls": "Záznamy v histórii hovorov",
  "storage.note": "Konverzácie sú uložené na serveri Parley, takže ich zobrazí každé zariadenie, na ktoré sa prihlásite.",
  "storage.sent": "Odoslané",
  "storage.received": "Prijaté",
  "storage.mediaSent": "Odoslané fotky, videá, hlasové správy a súbory",
  "storage.mediaReceived": "Prijaté fotky, videá, hlasové správy a súbory",
  "storage.lessData": "Používať pri hovoroch menej dát",
  "storage.lessDataOn": "Nižšia kvalita, menej dát",
  "storage.lessDataOff": "Plná kvalita",
  "storage.lessDataNote": "Zníži kvalitu hovorov, aby spotrebovali menej mobilných dát.",
  "storage.usage": "Využitie siete",
  "storage.usageNote": "Počíta sa od {date}. Hovory nie sú zahrnuté.",
  "storage.resetUsage": "Vynulovať štatistiky",
  "storage.power": "Úspora energie",
  "storage.powerOff": "Vypnuté",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automaticky",
  "storage.powerNote": "Zastaví väčšinu pohybu a obrázkov, aby Parley menej vybíjal batériu.",
  "storage.powerAutoNote": "Zapne sa samo, keď je batéria pod {percent} a nenabíja sa.",
  "storage.powerAutoNow": "Teraz zapnuté: batéria je na {percent}.",
  "storage.powerAutoUnknown": "Tento prehliadač nehovorí, ako je batéria nabitá, takže Automaticky tu zostáva vypnuté.",
  "a11y.motion": "Pohyb a kontrast",
  "a11y.reduceMotion": "Obmedziť pohyb",
  "a11y.reduceMotionSub": "Vypnúť väčšinu animácií",
  "a11y.highContrast": "Vysoký kontrast",
  "a11y.highContrastSub": "Výraznejšie okraje a text",
  "a11y.textSize": "Veľkosť textu",
  "a11y.sizeDefault": "Predvolená",
  "a11y.sizeLarger": "Väčšia",
  "a11y.sizeLargest": "Najväčšia",
  "a11y.textNote": "Text sa zväčšuje v celej aplikácii.",
  "help.setupSub": "Vaše meno a fotka, konverzácie, ktoré chcete preniesť, a upozornenia",
  "help.shortcutsSub": "Hľadanie, nová konverzácia, archív, odosielanie",
  "help.questions": "Časté otázky",
  "help.q1": "Ako nájdem niekoho?",
  "help.a1": "Ťuknite na tlačidlo novej správy v Konverzáciách a hľadajte podľa mena, používateľského mena alebo telefónneho čísla. Niekto sa zobrazí, iba ak má účet na Parley.",
  "help.q2": "Ako založím skupinu?",
  "help.a2": "Ťuknite na tlačidlo novej správy, vyberte Nová skupina, zvoľte ľudí a potom skupinu pomenujte.",
  "help.q3": "Čo sú komunity?",
  "help.a3": "Komunita obsahuje kanál oznámení, do ktorého píšu iba jej správcovia, a skupiny, ktoré založia jej členovia. Pripojte sa k nej v časti Komunity.",
  "help.q4": "Ako fungujú naplánované hovory?",
  "help.a4": "Otvorte Hovory a ťuknite na Naplánovať alebo ťuknite na Naplánovať v informáciách o niekom. Vyberte, komu, deň a čas. Parley vám to pripomenie päť minút vopred a hovor začne z jeho karty v časti Nadchádzajúce.",
  "help.q5": "Ako fungujú skupinové hovory?",
  "help.a5": "Ťuknite na tlačidlo hovoru v skupine. Hlasový alebo videohovor zazvoní všetkým v skupine, ktorí majú čas; hlasový chat nezvoní nikomu a ostatní sa pripoja, kedy chcú. Ktokoľvek zo skupiny sa môže k prebiehajúcemu hovoru pripojiť z bannera v hornej časti konverzácie. Až 64 ľudí.",
  "help.q6": "Ako skryjem konverzáciu?",
  "help.a6": "Otvorte jej informačnú obrazovku a zapnite Zámok konverzácie. Presunie sa do Uzamknutých konverzácií na začiatku Konverzácií, ktoré sa otvárajú vaším PIN-om.",
  "help.version": "Parley {version}", // en
  "home.pick": "Vyberte sekciu, aby ste videli a zmenili jej nastavenia.",
  "chats.theme": "Téma konverzácie",
  "wallpaper.plain": "Jednofarebná",
  "wallpaper.photo": "Vaša fotka",
  "wallpaper.upload": "Nahrať fotku",
  "wallpaper.change": "Zmeniť fotku",
  "wallpaper.uploading": "Fotka sa nahráva…",
  "wallpaper.photoSet": "Fotka bola nastavená ako téma konverzácie",
  "wallpaper.photoRemoved": "Fotka bola odstránená",
  "wallpaper.remove": "Odstrániť fotku",
  "privacy.seen": "Čo vidia ostatní",
  "privacy.seenNote": "Moje kontakty sú ľudia, s ktorými ste si písali alebo volali.",
  "privacy.everyoneSub": "Ktokoľvek na Parley",
  "privacy.contactsSub": "Ľudia, s ktorými ste písali alebo volali",
  "privacy.hiddenSub": "Skryté pred všetkými",
  "privacy.noAddSub": "Nikto vás nemôže pridať",
  "privacy.photoNote": "Ľudia, ktorí nemôžu vidieť vašu fotku, vidia vaše iniciály.",
  "privacy.blockedTitle": "Blokované",
  "privacy.blockedNote": "Zablokovaní ľudia vám nemôžu písať, volať ani vidieť váš profil.",
  "privacy.howToBlock": "Ak chcete niekoho zablokovať, otvorte informácie o jeho konverzácii.",
  "privacy.unblock": "Odblokovať",
  "privacy.unblockName": "Odblokovať {name}",
  "notify.style": "Štýl upozornení",
  "home.invite": "Pozvať priateľa",
  "home.inviteSub": "Poslať niekomu odkaz na Parley",
  "home.inviteText": "Pridaj sa ku mne v Parley",
  "help.feedbackSub": "Povedzte tímu, čo funguje a čo nie",
  "help.privacy": "Zásady ochrany osobných údajov",
  "help.privacySub": "Ako Parley narába s vašimi údajmi",
  "section.manageStorage": "Správa úložiska",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Keď je vypnuté, fotografie sa pred odoslaním zmenšia.",
  "storage.device": "V tomto zariadení",
  "storage.manage": "Správa úložiska",
  "storage.manageSub": "{size} médií v tomto zariadení",
  "storage.manageSubNone": "V tomto zariadení zatiaľ nie sú uložené žiadne médiá",
  "storage.network": "Sieť",
  "autoDownload.title": "Automatické sťahovanie médií",
  "autoDownload.mobile": "Pri používaní mobilných dát",
  "autoDownload.wifi": "Pri pripojení cez Wi-Fi",
  "autoDownload.none": "Žiadne médiá",
  "autoDownload.all": "Všetky médiá",
  "autoDownload.photos": "Fotografie",
  "autoDownload.audio": "Zvuk",
  "autoDownload.videos": "Videá",
  "autoDownload.documents": "Dokumenty",
  "autoDownload.audioSub": "Hlasové správy a zvukové súbory",
  "autoDownload.documentsSub": "Uchovávajú sa v tomto zariadení, takže sa otvoria hneď",
  "autoDownload.note": "Vaše vlastné médiá sa zobrazia vždy. Počítače sa vždy počítajú ako Wi-Fi.",
  "autoDownload.sheetNote": "Čo je zaškrtnuté, sa v tejto sieti stiahne samo. Všetko ostatné čaká na ťuknutie.",
  "quality.title": "Kvalita nahrávaných médií",
  "quality.row": "Fotografie a videá",
  "quality.standard": "Štandardná kvalita",
  "quality.standardSub": "Menšie a rýchlejšie na odoslanie, najlepšie pri mobilných dátach",
  "quality.hd": "Kvalita HD",
  "quality.hdSub": "Ostrejšie a približne štyrikrát väčšie",
  "quality.note": "Každú fotografiu a video môžete napriek tomu poslať opačne: pred odoslaním ťuknite na HD.",
  "manage.onDevice": "Médiá v tomto zariadení",
  "manage.legendMedia": "Médiá",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Úložisko, ktoré tento prehliadač poskytuje Parley: médiá {media}, ostatné dáta {other}, voľné {free}",
  "manage.honest": "Vymazaním tu uvoľníte miesto iba v tomto zariadení. Súbory sa stiahnu znova, keď ich otvoríte.",
  "manage.review": "Skontrolovať a vymazať položky",
  "manage.large": "Väčšie ako 5 MB",
  "manage.chats": "Konverzácie",
  "manage.statuses": "Aktualizácie",
  "manage.other": "Other media",
  "manage.otherSub": "Z konverzácií, ktoré tento prehliadač v poslednom čase neotvoril",
  "manage.count_one": "{count} súbor · {size}",
  "manage.count_other": "{count} súborov · {size}",
  "manage.count_few": "{count} súbory · {size}",
  "manage.count_many": "{count} súboru · {size}",
  "manage.files_one": "{count} súbor",
  "manage.files_other": "{count} súborov",
  "manage.files_few": "{count} súbory",
  "manage.files_many": "{count} súboru",
  "manage.emptyTitle": "Zatiaľ tu nič nie je",
  "manage.emptyText": "Médiá, ktoré otvoríte, sa uchovávajú v tomto zariadení, takže sa nikdy nesťahujú dvakrát.",
  "manage.sort": "Zoradiť",
  "manage.largest": "Najväčšie",
  "manage.newest": "Najnovšie",
  "manage.selectAll": "Vybrať všetko",
  "manage.selectNone": "Zrušiť výber",
  "manage.selected_one": "Vybrané: {count} · {size}",
  "manage.selected_other": "Vybrané: {count} · {size}",
  "manage.selected_few": "Vybrané: {count} · {size}",
  "manage.selected_many": "Vybrané: {count} · {size}",
  "manage.delete": "Vymazať z tohto zariadenia",
  "manage.deleteTitle_one": "Vymazať {count} súbor z tohto zariadenia?",
  "manage.deleteTitle_other": "Vymazať {count} súborov z tohto zariadenia?",
  "manage.deleteTitle_few": "Vymazať {count} súbory z tohto zariadenia?",
  "manage.deleteTitle_many": "Vymazať {count} súboru z tohto zariadenia?",
  "manage.deleteBody": "V konverzácii zostanú. Keď ich otvoríte, znova sa stiahnu zo servera Parley.",
  "manage.freeUp": "Uvoľniť miesto",
  "manage.freeUpTitle": "Uvoľniť {size}?",
  "manage.freeUpBody": "Správy zostanú. Fotografie, videá, hlasové správy a dokumenty z tejto konverzácie opustia toto zariadenie a po otvorení sa stiahnu znova.",
  "manage.freed": "Uvoľnené: {size}",
  "manage.pick": "Vybrať: {name}",
  "manage.chatEmpty": "Z tejto konverzácie nie je v tomto zariadení nič",
  "manage.back": "Späť na Správu úložiska",
  "manage.file": "Súbor",
  "section.payments": "Platby",
  "home.paymentsSub": "Vaše UPI ID pre žiadosti o platbu",
  "payments.yourId": "Vaše UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Zadajte UPI ID v tvare name@bank.",
  "payments.nameLabel": "Meno zobrazené platiteľom",
  "payments.sealedNote": "Zašifrované pre vaše vlastné zariadenia. Ostatní ho uvidia iba na platobných kartách, ktoré im pošlete.",
  "payments.saved": "UPI ID uložené",
  "payments.cantSave": "Toto zariadenie ho zatiaľ nemôže uložiť. Otvorte Parley na jednom z vašich ďalších zariadení a skúste to znova.",
  "payments.emptyTitle": "Pridajte svoje UPI ID",
  "payments.emptyBody": "Aby vám ľudia mohli zaplatiť zo žiadosti o platbu vo svojej vlastnej aplikácii UPI. Je zašifrované pre vaše zariadenia; ostatní ho uvidia iba na kartách, ktoré im pošlete.",
  "payments.add": "Pridať UPI ID",
  "payments.change": "Zmeniť UPI ID",
  "payments.shownAs": "Zobrazuje sa ako {name}",
  "payments.idNote": "Žiadosti o platbu, ktoré odošlete, nesú toto UPI ID zašifrované v karte.",
  "payments.showQr": "Zobraziť môj UPI QR",
  "payments.showQrSub": "Kód, ktorý môže ktokoľvek naskenovať a zaplatiť vám",
  "payments.qrLabel": "UPI QR kód na platbu používateľovi {name}",
  "payments.qrScan": "Naskenujte v ľubovoľnej aplikácii UPI a zaplaťte",
  "payments.remove": "Odstrániť UPI ID",
  "payments.removeTitle": "Odstrániť vaše UPI ID?",
  "payments.removeBody": "Odstráni sa zo všetkých vašich zariadení. Karty, ktoré ste už odoslali, si UPI ID, ktoré nesú, ponechajú.",
  "payments.lockedTitle": "Uložené na vašich ďalších zariadeniach",
  "payments.lockedSub": "Zašifrované tak, aby ho prečítali iba vaše zariadenia",
  "payments.lockedNote": "Zobrazí sa tu, len čo mu niektoré z vašich ďalších zariadení s otvoreným Parley pošle kľúč.",
  "payments.lockedForm": "Vaše uložené UPI ID je zašifrované pre vaše ďalšie zariadenia a tu sa zatiaľ nedá prečítať. Otvorte na niektorom z nich Parley alebo ho zadajte tu.",
  "payments.howTitle": "Ako fungujú platby",
  "payments.how1": "Príloha → Platba v konverzácii požiada niekoho o zaplatenie, rozúčtuje účet v skupine alebo niekomu zaplatí. Zaplatiť cez UPI otvorí vlastnú aplikáciu UPI platiteľa s vyplnenou sumou; na počítači zobrazí UPI QR kód na naskenovanie.",
  "payments.how2": "Parley nepresúva peniaze a platby nevidí. „Zaplatil(a) som“ a „Prijaté“ sú tlačidlá, na ktoré ľudia na karte ťukajú, takže si istotu overte v aplikácii UPI alebo v banke.",
  "payments.how3": "Karty sú šifrované end-to-end: server nikdy neuvidí sumu, poznámku ani ničie UPI ID.",
  "import.auto": "Každá konverzácia v súbore sa importuje naraz. Parley v každej nájde vaše meno.",
  "import.source.whatsapp": "Vyberte exportovaný súbor .zip alebo .txt",
  "import.source.telegram": "Vyberte exportovaný súbor result.json",
  "chatBackup.downloaded": "Stiahnuté",
  "chats.callLogKeep": "Ponechať, kým nevymažem",
  "chats.callLogKeepSub": "Hovory zostanú, kým ich nevymažete.",
  "chats.callLogDay": "1 deň",
  "chats.callLogDaySub": "Hovory sa vymažú po jednom dni.",
  "chats.callLogWeek": "1 týždeň",
  "chats.callLogWeekSub": "Hovory sa vymažú po týždni.",
  "chats.callLogQuarter": "3 mesiace",
  "chats.callLogQuarterSub": "Hovory sa vymažú po troch mesiacoch.",
  "data.downloadAction": "Stiahnuť",
  "data.started": "Sťahovanie sa začalo",
  "data.preparing": "Pripravuje sa vaše stiahnutie",
  "notify.status": "Stav",
  "notify.statusSub": "Upozornenia, keď vás niekto označí v aktualizácii",
  "notify.outgoingSound": "Zvuk odoslaných správ",
  "notify.outgoingSoundSub": "Pri odoslaní správy prehrá tón konverzácie",
  "security.title": "Zabezpečenie",
  "security.notify": "Bezpečnostné upozornenia",
  "appearance.themeAuto": "Automaticky",
  "appearance.themeNote": "Automaticky sa riadi svetlým alebo tmavým nastavením vášho telefónu.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Keď sa váš účet prihlási na novom mieste, dostanete upozornenie na svojich ďalších zariadeniach.",
  "security.alertTitle": "Nové prihlásenie do vášho účtu",
  "security.alertBody": "{device}. Ak ste to neboli vy, odhláste toto zariadenie v Nastavenia → Prepojené zariadenia.",
  "strict.group": "Prísny režim",
  "strict.title": "Prísny režim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Pre každého, kto môže byť terčom: novinárov, aktivistov, verejne známe osoby alebo niekoho, kto je obťažovaný.",
  "strict.onNote": "Nastavenia, ktoré zmenil, sú po dobu jeho zapnutia zadržané. Po vypnutí sa vrátia tak, ako boli.",
  "strict.held": "Toto nastavuje prísny režim. Ak to chcete zmeniť, vypnite ho.",
  "strict.heldShort": "Vypnuté, kým je prísny režim zapnutý",
  "strict.askTitle": "Zapnúť prísny režim?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Bezpečnostné upozornenia zostanú zapnuté",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Zapnúť",
  "strict.turnedOn": "Prísny režim je zapnutý",
  "strict.turnedOff": "Prísny režim je vypnutý. Vaše nastavenia sú späť tak, ako boli.",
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

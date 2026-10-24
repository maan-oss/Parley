import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const sk: Translation<typeof en> = {
  "appLock.biometric": "Odomknúť odtlačkom prsta alebo tvárou",
  "appLock.useBiometric": "Použiť odtlačok prsta alebo tvár",
  "appLock.biometricReason": "Odomknúť Parley",
  "import.media.clear": "Vymazať médiá",
  "import.media.clearTitle": "Odstrániť médiá zo všetkých vašich zariadení?",
  "import.media.clearText": "Fotky, videá a súbory v tomto chate sa odstránia zo všetkých vašich zariadení. Správy zostanú.",
  "import.media.clearConfirm": "Vymazať médiá",
  "import.media.cleared": "Médiá odstránené",
  "import.contacts.title": "Kontakty zo súboru",
  "import.contacts.text": "Použite súbor kontaktov (.vcf) z telefónu, iCloud alebo Google Contacts.",
  "import.contacts.choose": "Vyberte súbor kontaktov",
  "import.contacts.count_one": "{count} kontakt s číslom",
  "import.contacts.count_few": "{count} kontakty s číslom",
  "import.contacts.count_other": "{count} kontaktov s číslom",
  "import.contacts.find": "Nájsť v Parley",
  "import.contacts.error": "Tento súbor nemá kontakty s číslom.",
  "import.row.title": "Importovať konverzácie",
  "import.row.sub": "Preneste konverzácie z WhatsApp alebo Telegramu",
  "import.title": "Importované konverzácie",
  "import.empty.title": "Žiadne importované konverzácie",
  "import.empty.text": "Importované chaty sú šifrované end-to-end. Zobrazujú sa na všetkých vašich zariadeniach a Parley ich nemôže čítať.",
  "import.count_one": "{count} správa",
  "import.count_few": "{count} správy",
  "import.count_other": "{count} správ",
  "import.files_one": "{count} súbor",
  "import.files_few": "{count} súbory",
  "import.files_other": "{count} súborov",
  "import.choose": "Vybrať súbor",
  "import.another": "Vybrať iný súbor",
  "import.reading": "Čítanie súboru…",
  "import.review.title": "Vyberte, čo importovať",
  "import.review.text": "Označte konverzácie, ktoré chcete importovať. Potom vyberte svoje meno v každej z nich.",
  "import.review.me": "Ktoré meno ste vy?",
  "import.review.notSure": "Neviem",
  "import.review.import_one": "Importovať {count} konverzáciu",
  "import.review.import_few": "Importovať {count} konverzácie",
  "import.review.import_other": "Importovať {count} konverzácií",
  "import.review.none": "Vyberte konverzáciu",
  "import.saving": "Importovanie… {done} z {total}",
  "import.done.title": "Konverzácie importované",
  "import.done.text": "Sú tu a pri synchronizácii sa dostanú na vaše ďalšie zariadenia.",
  "import.missing_one": "{count} súbor nebol v exporte, preto ho nie je možné zobraziť.",
  "import.missing_few": "{count} súbory neboli v exporte, preto ich nie je možné zobraziť.",
  "import.missing_other": "{count} súborov nebolo v exporte, preto ich nie je možné zobraziť.",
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
  "chats.showUpdates": "Zobraziť aktualizácie",
  "chats.showUpdatesOn": "Aktualizácie sa zobrazujú v zozname konverzácií",
  "chats.showUpdatesOff": "Aktualizácie sú skryté zo zoznamu konverzácií",
  "notify.testAlert": "Odoslať testovacie upozornenie",
  "notify.testAlertSub": "Odošle jedno do každého vášho zariadenia",
  "notify.testAlertOff": "Najprv zapnite upozornenia vyššie",
  "notify.testAlertSend": "Odoslať",
  "notify.testSent": "Testovacie upozornenie bolo odoslané. Malo by dorazit za niekoľko sekúnd.",
  "notify.testNone": "Zatiaľ nie je nastavené žiadne zariadenie na upozornenia.",
  "notify.testBody": "Upozornenia fungujú na tomto zariadení.",
  "privacy.messagesQuestion": "Kto vám môže písať",
  "privacy.messagesNote": "Ten, kto vám nemôže písať, sa to dozvie, keď sa pokúsi začať konverzáciu. Konverzácia, ktorú už zdieľate, zostane otvorená.",
  "privacy.noMessagesSub": "Nikto nemôže začať konverzáciu s vami",
  "backup.sub": "Uchovávajte si správy v súbore, ktorý otvorí len váš prístupový výraz",
  "backup.saveTitle": "Uložiť zálohu",
  "backup.saveBody": "Parley zapíše správy, ktoré tento prehliadač načítal, do jedného súboru a zašifruje ho vaším prístupovým výrazom. Parley tento súbor neuchováva. Ak prístupový výraz stratíte, zálohu nebude možné otvoriť.",
  "backup.passphrase": "Prístupový výraz",
  "backup.again": "Zadajte ho znova",
  "backup.save": "Uložiť zálohu",
  "backup.saving": "Vytvára sa záloha…",
  "backup.saved_one": "Záloha bola uložená. Obsahuje {count} správu.",
  "backup.saved_few": "Záloha bola uložená. Obsahuje {count} správy.",
  "backup.saved_other": "Záloha bola uložená. Obsahuje {count} správ.",
  "backup.restoreTitle": "Obnoviť zálohu",
  "backup.restoreBody": "Vyberte súbor zálohy a zadajte jeho prístupový výraz. Správy sa vrátia do tohto prehliadača a stránka sa znova načíta.",
  "backup.file": "Súbor zálohy",
  "backup.restore": "Obnoviť",
  "backup.restoring": "Obnovuje sa…",
  "backup.restored_one": "Obnovená {count} správa. Načítava sa znova…",
  "backup.restored_few": "Obnovené {count} správy. Načítava sa znova…",
  "backup.restored_other": "Obnovených {count} správ. Načítava sa znova…",
  back: "Späť do nastavení",
  title: "Nastavenia",
  "section.account": "Účet",
  "section.privacy": "Súkromie",
  "section.devices": "Prepojené zariadenia",
  "section.chats": "Konverzácie",
  "section.notifications": "Upozornenia",
  "section.appearance": "Vzhľad",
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
  "bump.open": "Zdieľať ťuknutím",
  "bump.title": "Zdieľať ťuknutím",
  "bump.listenTitle": "Pritlačte telefóny k sebe",
  "bump.timeout": "Žiadny telefón nebol dosť blízko",
  "bump.again": "Skúsiť znova",
  "bump.desktop": "Ťuknutie funguje medzi dvoma telefónmi, na každom musí byť otvorený Parley",
  "bump.noSound": "Tento prehliadač nedokáže zdieľať zvukom",
  "bump.micOff": "Povoľte Parley prístup k mikrofónu na ťuknutie",
  "bump.save": "Uložiť kontakt",
  "bump.notNow": "Teraz nie",
  "bump.saved": "Uložené medzi kontakty",
  "username.title": "Používateľské meno",
  "username.changed": "Vaše používateľské meno je teraz {handle}",
  "username.wait": "Nedávno ste zmenili svoje používateľské meno. Môžete ho znova zmeniť {date}.",
  "username.invalid": "Použite 3 až 24 malých písmen, číslic, bodiek alebo podčiarknikov.",
  "username.rules": "3 až 24 malých písmen, číslic, bodiek alebo podčiarknikov. Používateľské meno môžete zmeniť raz za 14 dní. Vaše staré meno sa uvoľní a môže si ho vziať ktokoľvek, a ľudia, ktorí vás poznajú, uvidia nové.",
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
  "twoStep.setupText": "Pridajte tento kľúč do overovacej aplikácie (Google Authenticator, 1Password, Authy) a potom zadajte šesťmiestny kód, ktorý zobrazí.",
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
  "data.preparing": "Pripravuje sa vaše stiahnutie",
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
  "privacy.lastSeenNote": "Ak zvolíte Nikto, neuvidíte ani časy naposledy online u iných ľudí.",
  "privacy.photo": "Profilová fotka",
  "privacy.photoQuestion": "Kto môže vidieť vašu profilovú fotku",
  "privacy.about": "O mne",
  "privacy.aboutQuestion": "Kto môže vidieť váš riadok O mne",
  "privacy.groups": "Skupiny",
  "privacy.groupsQuestion": "Kto vás môže pridať do skupín",
  "privacy.groupsNote": "Ten, kto vás nemôže pridať, sa to dozvie a môže vám poslať odkaz na pripojenie.",
  "privacy.calls": "Hovory",
  "privacy.silenceCalls": "Stíšiť neznámych volajúcich",
  "privacy.silenceCallsSub": "Hovory od ľudí, ktorí nie sú vo vašich kontaktoch, nezvonia. V Hovoroch sa zobrazia ako zmeškané.",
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
  "chats.timerNote": "Platí pre konverzácie, ktoré sú pre váš zoznam nové. Každá konverzácia môže svoj časovač zmeniť aj na svojej informačnej obrazovke.",
  "chats.archive": "Archív",
  "chats.keepArchived": "Ponechať konverzácie v archíve",
  "chats.keepArchivedOn": "Nové správy ich z archívu nevrátia",
  "chats.keepArchivedOff": "Nové správy ich vrátia späť",
  "chats.links": "Odkazy",
  "chats.linkPreviews": "Náhľady odkazov",
  "chats.linkPreviewsOn": "Karty webových odkazov v konverzáciách",
  "chats.linkPreviewsOff": "Žiadne karty a nič sa nesťahuje pre odkazy, ktoré odosielate",
  "chats.voiceTranscripts": "Prepisy hlasových správ",
  "chats.voiceTranscriptsOn": "Hlasové správy dostanú písomnú verziu, odoslanú spolu s nimi.",
  "chats.voiceTranscriptsOff": "Hlasové správy sa odosielajú bez písomnej verzie.",
  "chats.voiceTranscriptsNote": "Chrome a Edge posielajú zvuk svojej rečovej službe, aby ho zapísala, takže text pochádza od tejto služby. Ostatné prehliadače neposielajú žiadny text.",
  "chats.linkPreviewsNote": "Keď odošlete odkaz, server Parley raz načíta stránku, aby vytvoril jej kartu, takže stránka vidí server, nie vás. Ak to vypnete, pre odkazy, ktoré odosielate, sa nič nenačíta.",
  "chats.history": "História",
  "chats.clearAll": "Vymazať všetky konverzácie",
  "chats.clearAllSub": "Vyprázdni všetky konverzácie. Konverzácie zostanú vo vašom zozname.",
  "chats.clearAllTitle": "Vymazať všetky konverzácie?",
  "chats.clearAllBody": "Z vašich konverzácií sa odstráni každá správa. Skupiny a kontakty zostanú.",
  "chats.clearAllAction": "Vymazať všetko",
  "chats.cleared": "Všetky konverzácie boli vymazané",
  "locked.count_one": "{count} konverzácia, otvára sa vaším PIN-om",
  "locked.count_few": "{count} konverzácie, otvárajú sa vaším PIN-om",
  "locked.count_other": "{count} konverzácií, otvárajú sa vaším PIN-om",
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
  "notify.blocked": "Zablokované v nastaveniach stránok vo vašom prehliadači",
  "notify.closedUnsupported": "Tento prehliadač nedokáže zobrazovať upozornenia, keď je Parley zatvorený",
  "notify.messages": "Správy",
  "notify.messagesSub": "Nové správy v súkromných konverzáciách",
  "notify.groups": "Skupiny",
  "notify.groupsSub": "Nové správy v skupinách a oznámeniach",
  "notify.calls": "Hovory",
  "notify.callsSub": "Prichádzajúce hlasové a video hovory",
  "notify.previews": "Zobrazovať náhľady",
  "notify.previewsSub": "Text správy v upozornení",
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
  "tone.pop": "Pop",
  "tone.popHint": "Rýchly stúpajúci zvuk",
  "tone.chime": "Zvonček",
  "tone.chimeHint": "Tri stúpajúce tóny",
  "tone.drop": "Kvapka",
  "tone.dropHint": "Padajúca vodná kvapka",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Uložené pre váš účet",
  "storage.chats": "Konverzácie",
  "storage.texts": "Textové správy",
  "storage.media": "Fotky, hlasové správy a nálepky",
  "storage.documents": "Dokumenty",
  "storage.none": "Žiadne",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stavy",
  "storage.statusesValue": "{mine} vaše · {others} od ostatných",
  "storage.calls": "Záznamy v histórii hovorov",
  "storage.note": "Vaše konverzácie sú na serveri Parley, takže sa zobrazia na každom zariadení, na ktorom sa prihlásite. Stavy po 24 hodinách zmiznú. Miznúce správy sa riadia nastavením každej konverzácie.",
  "storage.zipNote": "ZIP obsahuje súbor JSON so všetkým z vášho účtu a fotky, videá, hlasové správy a dokumenty, ktoré vidíte. Ak chcete odstrániť všetko, vymažte účet v sekcii Účet.",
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
  "help.shortcutsSub": "Hľadanie, nová konverzácia, archív, odosielanie",
  "help.questions": "Časté otázky",
  "help.q1": "Ako nájdem niekoho?",
  "help.a1": "Ťuknite na tlačidlo novej správy v Konverzáciách a hľadajte podľa mena, používateľského mena alebo telefónneho čísla. Niekto sa zobrazí, iba ak má účet na Parley.",
  "help.q2": "Ako založím skupinu?",
  "help.a2": "Ťuknite na tlačidlo novej správy, vyberte Nová skupina, zvoľte ľudí a potom skupinu pomenujte.",
  "help.q3": "Čo sú komunity?",
  "help.a3": "Komunita obsahuje kanál oznámení, do ktorého píšu iba jej správcovia, a skupiny, ktoré založia jej členovia. Pripojte sa k nej v časti Komunity.",
  "help.q4": "Ako fungujú naplánované hovory?",
  "help.q5": "Ako fungujú skupinové hovory?",
  "help.q6": "Ako skryjem konverzáciu?",
  "help.a6": "Otvorte jej informačnú obrazovku a zapnite Zámok konverzácie. Presunie sa do Uzamknutých konverzácií na začiatku Konverzácií, ktoré sa otvárajú vaším PIN-om.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "Moje kontakty sú ľudia, s ktorými ste písali alebo volali. Ľudia, ktorých blokujete, nevidia nič z toho.",
  "privacy.everyoneSub": "Ktokoľvek na Parley",
  "privacy.contactsSub": "Ľudia, s ktorými ste písali alebo volali",
  "privacy.hiddenSub": "Skryté pred všetkými",
  "privacy.noAddSub": "Nikto vás nemôže pridať",
  "privacy.photoNote": "Ľudia, ktorí nemôžu vidieť vašu fotku, vidia vaše iniciály.",
  "privacy.blockedTitle": "Blokované",
  "privacy.blockedNote": "Blokované osoby vám nemôžu písať ani volať a nemôžu vidieť, kedy ste boli naposledy online, vašu fotku ani údaj O mne.",
  "privacy.howToBlock": "Ak chcete niekoho zablokovať, otvorte informácie o jeho konverzácii.",
  "privacy.unblock": "Odblokovať",
  "privacy.unblockName": "Odblokovať {name}",
  "notify.style": "Štýl upozornení",
  "notify.reactions": "Reakcie",
  "notify.reactionsSub": "Keď niekto zareaguje na vašu správu",
  "chats.callLog": "História hovorov",
  "chats.callLogNote": "Záznamy hovorov staršie ako toto sa mažú, rovnako ako miznúce správy. Zmeškaný hovor sa v konverzácii zobrazuje, kým nezmiznú jeho správy.",
  "chats.callLogOff": "História hovorov sa uchováva, kým sa nevymaže",
  "chats.callLogOn": "Záznamy hovorov sa mažú po {length}",
  "chats.fullQuality": "Odosielať fotky v plnej kvalite",
  "chats.fullQualitySub": "Fotky si zachovávajú veľkosť aj detaily",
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
  "clockOff": "Hodiny vášho zariadenia sa líšia o {minutes} minút, takže časy na správach, ktoré odosielate, môžu byť nesprávne. Zapnite v nastaveniach zariadenia automatický dátum a čas.",
  "home.invite": "Pozvať priateľa",
  "home.inviteSub": "Poslať niekomu odkaz na Parley",
  "home.inviteText": "Pridaj sa ku mne v Parley",
  "help.feedbackSub": "Povedzte tímu, čo funguje a čo nie",
  "help.privacy": "Zásady ochrany osobných údajov",
  "help.privacySub": "Ako Parley narába s vašimi údajmi",
  "storage.sent": "Odoslané",
  "storage.received": "Prijaté",
  "storage.mediaSent": "Odoslané fotky, videá, hlasové správy a súbory",
  "storage.mediaReceived": "Prijaté fotky, videá, hlasové správy a súbory",
  "storage.lessData": "Používať pri hovoroch menej dát",
  "storage.lessDataOn": "Nižšia kvalita, menej dát",
  "storage.lessDataOff": "Plná kvalita",
  "storage.lessDataNote": "Znižuje kvalitu obrazu a zvuku hovorov, aby spotrebovali menej mobilných dát. Platí od ďalšieho hovoru.",
  "storage.usage": "Využitie siete",
  "storage.usageNote": "Čo tento prehliadač odoslal a prijal od {date}. Hovory sa nepočítajú: ich zvuk a obraz idú priamo medzi zariadeniami.",
  "storage.resetUsage": "Vynulovať počítadlá",
  "privacy.protectIp": "Chrániť IP adresu v hovoroch",
  "privacy.protectIpSub": "Vaše hovory prechádzajú cez prenosový server Parley, takže ľudia, ktorým voláte, nevidia vašu IP adresu. Kvalita hovoru môže byť o niečo nižšia.",
  "privacy.cameraEffects": "Povoliť efekty kamery",
  "privacy.cameraEffectsSub": "Filtre a pozadia pre kameru vo video hovoroch. Ak je vypnuté, tlačidlo efektov sa skryje.",
  "privacy.callFiltering": "Hovory od neznámych ľudí",
  "privacy.callFilteringNote": "Neznámi ľudia sú tí, ktorí nie sú vo vašich kontaktoch. Hovory od vašich kontaktov zvonia vždy.",
  "privacy.filterNever": "Zvoniť ako zvyčajne",
  "privacy.filterNeverSub": "Hovory od všetkých, ktorí vám môžu volať, zvonia normálne.",
  "privacy.filterAsk": "Opýtať sa, prečo volajú",
  "privacy.filterAskSub": "Volajúci je vyzvaný, aby povedal, kto je a prečo volá. Keď zazvoní, uvidíte jeho slová a rozhodnete sa, či hovor prijmete.",
  "help.setupSub": "Vaše meno a fotka, konverzácie, ktoré chcete preniesť, a upozornenia",
  "help.a4": "Otvorte Hovory a ťuknite na Naplánovať alebo ťuknite na Naplánovať v informáciách o niekom. Vyberte, komu, deň a čas. Parley vám to pripomenie päť minút vopred a hovor začne z jeho karty v časti Nadchádzajúce.",
  "help.a5": "Ťuknite na tlačidlo hovoru v skupine. Hlasový alebo videohovor zazvoní všetkým v skupine, ktorí majú čas; hlasový chat nezvoní nikomu a ostatní sa pripoja, kedy chcú. Ktokoľvek zo skupiny sa môže k prebiehajúcemu hovoru pripojiť z bannera v hornej časti konverzácie. Až 16 ľudí.",
  "locked.note": "Zámok konverzácií skryje konverzácie z vašich obrazoviek a ich upozornenia nezobrazujú mená ani text. Uzamknuté konverzácie sú end-to-end šifrované ako všetky ostatné; PIN ich iba skrýva na tomto zariadení.",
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
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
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
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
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
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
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
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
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
};

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const cs: Translation<typeof en> = {
  "appLock.biometric": "Odemknout otiskem prstu nebo obličejem",
  "appLock.useBiometric": "Použít otisk prstu nebo obličej",
  "appLock.biometricReason": "Odemknout Parley",
  "import.media.clear": "Smazat média",
  "import.media.clearTitle": "Odstranit média ze všech vašich zařízení?",
  "import.media.clearText": "Fotky, videa a soubory v tomto chatu budou odstraněny ze všech vašich zařízení. Zprávy zůstanou.",
  "import.media.clearConfirm": "Smazat média",
  "import.media.cleared": "Média odstraněna",
  "import.contacts.title": "Kontakty ze souboru",
  "import.contacts.text": "Použijte soubor kontaktů (.vcf) z telefonu, z iCloud nebo z Google Contacts.",
  "import.contacts.choose": "Vyberte soubor kontaktů",
  "import.contacts.count_one": "{count} kontakt s číslem",
  "import.contacts.count_few": "{count} kontakty s číslem",
  "import.contacts.count_other": "{count} kontaktů s číslem",
  "import.contacts.find": "Najít v Parley",
  "import.contacts.error": "Tento soubor neobsahuje žádné kontakty s číslem.",
  "import.row.title": "Importovat chaty",
  "import.row.sub": "Přeneste chaty z WhatsAppu nebo Telegramu",
  "import.title": "Importované chaty",
  "import.empty.title": "Žádné importované chaty",
  "import.empty.text": "Importované chaty jsou šifrované end-to-end. Zobrazují se na všech vašich zařízeních a Parley je nemůže číst.",
  "import.count_one": "{count} zpráva",
  "import.count_few": "{count} zprávy",
  "import.count_other": "{count} zpráv",
  "import.files_one": "{count} soubor",
  "import.files_few": "{count} soubory",
  "import.files_other": "{count} souborů",
  "import.choose": "Vyberte soubor",
  "import.another": "Vyberte jiný soubor",
  "import.reading": "Čtení souboru…",
  "import.review.title": "Vyberte, co importovat",
  "import.review.text": "Zaškrtněte chaty, které chcete importovat. Potom u každého vyberte své jméno.",
  "import.review.me": "Které jméno jste vy?",
  "import.review.notSure": "Nevím",
  "import.review.import_one": "Importovat {count} chat",
  "import.review.import_few": "Importovat {count} chaty",
  "import.review.import_other": "Importovat {count} chatů",
  "import.review.none": "Vyberte chat",
  "import.saving": "Importování… {done} z {total}",
  "import.done.title": "Chaty importovány",
  "import.done.text": "Jsou tu a při synchronizaci se dostanou na vaše další zařízení.",
  "import.missing_one": "{count} soubor nebyl v exportu, takže ho nelze zobrazit.",
  "import.missing_few": "{count} soubory nebyly v exportu, takže je nelze zobrazit.",
  "import.missing_other": "{count} souborů nebylo v exportu, takže je nelze zobrazit.",
  "import.error.notExport": "Toto není export z WhatsAppu nebo Telegramu.",
  "import.error.read": "Parley nemohl tento soubor přečíst.",
  "import.viewer.note": "Šifrováno end-to-end. Parley tyto chaty nemůže číst a zobrazují se na všech vašich zařízeních.",
  "import.syncing": "Odesílání do vašich dalších zařízení…",
  "import.media.missing": "Není v exportu",
  "import.media.open": "Otevřít",
  "import.remove": "Odebrat chat",
  "import.remove.title": "Odebrat tento chat?",
  "import.remove.text": "Odstraní se z tohoto zařízení i z vašich dalších zařízení. Váš exportovaný soubor se nezmění.",
  "import.remove.confirm": "Odebrat",
  "import.how.title": "Jak exportovat",
  "import.how.whatsapp": "Ve WhatsAppu otevřete chat a vyberte Exportovat chat. Vyberte Zahrnout média, abyste importovali fotky a hlasové zprávy, a soubor uložte.",
  "import.how.telegram": "V Telegram Desktopu vyberte Exportovat historii chatu a zvolte JSON. Potom tento soubor vyberte zde.",
  "chats.showUpdates": "Zobrazit aktualizace",
  "chats.showUpdatesOn": "Aktualizace se zobrazují v seznamu chatů",
  "chats.showUpdatesOff": "Aktualizace jsou v seznamu chatů skryté",
  "notify.testAlert": "Odeslat testovací upozornění",
  "notify.testAlertSub": "Odešle jedno do každého vašeho zařízení",
  "notify.testAlertOff": "Nejdřív zapněte upozornění nahoře",
  "notify.testAlertSend": "Odeslat",
  "notify.testSent": "Testovací upozornění odesláno. Mělo by dorazit během několika sekund.",
  "notify.testNone": "Zatím není nastaveno žádné zařízení pro upozornění.",
  "notify.testBody": "Upozornění na tomto zařízení fungují.",
  "privacy.messagesQuestion": "Kdo vám může psát",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Nikdo nemůže začít chat s vámi",
  "backup.sub": "Uchovávejte své zprávy v souboru, který otevře jen vaše heslová fráze",
  "backup.saveTitle": "Uložit zálohu",
  "backup.saveBody": "Parley zapíše zprávy, které tento prohlížeč přečetl, do jednoho souboru a zašifruje ho vaší heslovou frází. Parley soubor neuchovává. Pokud heslovou frázi ztratíte, zálohu nelze otevřít.",
  "backup.passphrase": "Heslová fráze",
  "backup.again": "Zadejte ji znovu",
  "backup.save": "Uložit zálohu",
  "backup.saving": "Vytváření zálohy…",
  "backup.saved_one": "Uložena záloha s {count} zprávou.",
  "backup.saved_few": "Uložena záloha s {count} zprávami.",
  "backup.saved_other": "Uložena záloha s {count} zprávami.",
  "backup.restoreTitle": "Obnovit zálohu",
  "backup.restoreBody": "Vyberte soubor zálohy a zadejte jeho heslovou frázi. Zprávy se vrátí do tohoto prohlížeče a stránka se znovu načte.",
  "backup.file": "Soubor zálohy",
  "backup.restore": "Obnovit",
  "backup.restoring": "Obnovování…",
  "backup.restored_one": "Obnovena {count} zpráva. Stránka se znovu načítá…",
  "backup.restored_few": "Obnoveny {count} zprávy. Stránka se znovu načítá…",
  "backup.restored_other": "Obnoveno {count} zpráv. Stránka se znovu načítá…",
  back: "Zpět do nastavení",
  title: "Nastavení",
  "section.account": "Účet",
  "section.privacy": "Soukromí",
  "section.devices": "Propojená zařízení",
  "section.chats": "Chaty",
  "section.notifications": "Oznámení",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Přístupnost",
  "section.storage": "Vaše data",
  "section.help": "Nápověda a o aplikaci",
  "section.notFound": "Nenalezeno",
  "section.missing": "Tato stránka nastavení neexistuje.",
  "appearance.theme": "Motiv",
  "appearance.themeLight": "Světlý",
  "appearance.themeDark": "Tmavý",
  "appearance.languageHint": "Nabídky a popisky se změní hned. Zprávy zůstanou v jazyce, ve kterém byly napsány.",
  "home.aboutEmpty": "Přidat řádek o sobě",
  "home.accountSub": "Fotka, jméno, uživatelské jméno, telefon, heslo, vaše data",
  "home.privacySub": "Naposledy online, fotka, o mně, skupiny, stav, potvrzení o přečtení, zablokované osoby",
  "home.devicesSub": "Kde jste přihlášeni, propojit nové zařízení",
  "home.chatsSub": "Nové chaty, archiv, média, zamčené chaty",
  "home.notificationsSub": "Zprávy, skupiny, hovory, tón zpráv",
  "home.accessibilitySub": "Pohyb, velikost textu, kontrast",
  "home.helpSub": "Otázky, klávesové zkratky, co Parley zatím neumí",
  "home.signOut": "Odhlásit se",
  "home.signingOut": "Odhlašování…",
  "home.signOutTitle": "Odhlásit se z Parley?",
  "home.signOutBody": "Tento prohlížeč zapomene vaše chaty a klíče. Kdykoli se můžete znovu přihlásit.",
  "home.signOutAction": "Odhlásit se",
  "home.signedInAs": "Přihlášen jako {handle}",
  "account.photoUpdated": "Profilová fotka aktualizována",
  "account.photoRemoved": "Profilová fotka odebrána",
  "account.name": "Jméno",
  "account.about": "O mně",
  "account.saveProfile": "Uložit profil",
  "account.profileSaved": "Profil uložen",
  "account.saving": "Ukládání…",
  "profile.editName": "Upravit jméno",
  "profile.editAbout": "Upravit řádek O mně",
  "profile.addAbout": "Přidat řádek o sobě",
  "profile.hint": "Klepnutím na jméno, řádek nebo banner ho změníte.",
  "profile.bannerUpdated": "Banner aktualizován",
  "profile.bannerRemoved": "Banner odebrán",
  "bump.open": "Klepnout pro sdílení",
  "bump.title": "Klepnutí pro sdílení",
  "bump.listenTitle": "Přiložte telefony k sobě",
  "bump.timeout": "Žádný telefon nebyl dost blízko",
  "bump.again": "Zkusit znovu",
  "bump.noSound": "Tento prohlížeč neumí sdílet zvukem",
  "bump.micOff": "Povolte mikrofon, aby Parley mohl využít klepnutí",
  "bump.save": "Uložit kontakt",
  "bump.notNow": "Teď ne",
  "bump.saved": "Uloženo do kontaktů",
  "username.title": "Uživatelské jméno",
  "username.changed": "Vaše uživatelské jméno je nyní {handle}",
  "username.wait": "Uživatelské jméno jste nedávno měnili. Můžete ho změnit znovu {date}.",
  "username.invalid": "Použijte 3 až 24 malých písmen, číslic, teček nebo podtržítek.",
  "username.rules": "3 až 24 malých písmen, číslic, teček nebo podtržítek. Změnit ho můžete jednou za 14 dní.",
  "username.change": "Změnit uživatelské jméno",
  "phone.title": "Telefonní číslo",
  "phone.placeholder": "Nepovinné, např. +61 400 000 000",
  "phone.hint": "Lidé vás mohou najít podle čísla, když hledají na Parley. Vaše číslo se ve výsledcích hledání nikdy nezobrazí.",
  "phone.save": "Uložit číslo",
  "phone.saved": "Telefonní číslo uloženo",
  "phone.removed": "Telefonní číslo odebráno",
  "password.title": "Heslo",
  "password.mismatch": "Nová hesla se neshodují.",
  "password.changed": "Heslo změněno. Ostatní zařízení byla odhlášena.",
  "password.current": "Současné heslo",
  "password.newPlaceholder": "Nové heslo (alespoň {min} znaků)",
  "password.new": "Nové heslo",
  "password.againPlaceholder": "Zadejte nové heslo znovu",
  "password.confirm": "Potvrdit nové heslo",
  "password.changing": "Probíhá změna…",
  "password.change": "Změnit heslo",
  "twoStep.title": "Dvoufázové ověření",
  "passkeys.title": "Přístupové klíče",
  "passkeys.intro": "Přihlaste se otiskem prstu, obličejem nebo zámkem obrazovky místo hesla.",
  "passkeys.none": "Zatím žádné přístupové klíče.",
  "passkeys.addedOn": "Přidáno {date}",
  "passkeys.lastUsed": "Naposledy použito {date}",
  "passkeys.neverUsed": "Zatím nepoužito",
  "passkeys.namePlaceholder": "Pojmenujte tento přístupový klíč",
  "passkeys.add": "Přidat přístupový klíč",
  "passkeys.remove": "Odebrat",
  "passkeys.removeTitle": "Odebrat tento přístupový klíč?",
  "passkeys.removeText": "Už se s ním nebudete moci přihlásit.",
  "passkeys.removed": "Přístupový klíč odebrán",
  "passkeys.added": "Přístupový klíč přidán",
  "passkeys.unsupported": "Tento prohlížeč nepodporuje přístupové klíče.",
  "passkeys.defaultName": "Přístupový klíč",
  "twoStep.turnedOn": "Dvoufázové ověření je zapnuto",
  "twoStep.turnedOff": "Dvoufázové ověření je vypnuto",
  "twoStep.checking": "Ověřování…",
  "twoStep.onText": "Zapnuto. Přihlášení vyžaduje kód z vaší aplikace pro ověřování.",
  "twoStep.yourPassword": "Vaše heslo",
  "twoStep.passwordLabel": "Heslo pro vypnutí dvoufázového ověření",
  "twoStep.turnOff": "Vypnout",
  "twoStep.turnOffButton": "Vypnout dvoufázové ověření",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopírovat nastavovací klíč",
  "twoStep.keyCopied": "Nastavovací klíč zkopírován",
  "twoStep.codePlaceholder": "Šestimístný kód",
  "twoStep.codeLabel": "Kód z vaší aplikace",
  "twoStep.turnOn": "Zapnout",
  "twoStep.offText": "Vypnuto. Přidejte druhý krok pro přihlášení z nového zařízení.",
  "twoStep.setUp": "Nastavit",
  "recovery.title": "Obnovovací kód",
  "recovery.created": "Nový obnovovací kód byl vytvořen. Starý už nefunguje.",
  "recovery.text": "Tento kód použijte se svým uživatelským jménem k obnovení zapomenutého hesla. Vytvořením nového kódu přestane fungovat starý.",
  "recovery.passwordLabel": "Heslo pro vytvoření nového obnovovacího kódu",
  "recovery.createCode": "Vytvořit nový kód",
  "recovery.createNew": "Vytvořit nový obnovovací kód",
  "recovery.sheetTitle": "Váš nový obnovovací kód",
  "recovery.sheetText": "Zapište si ho a uložte na bezpečné místo. Znovu se nezobrazí.",
  "recovery.saved": "Uloženo",
  "data.download": "Stáhnout moje data",
  "data.downloadSub": "ZIP vašich chatů, hovorů, stavů, nastavení a médií",
  "deleteAccount.row": "Smazat účet",
  "deleteAccount.rowSub": "Odstraní váš profil, chaty, které jste založili, a vaše data",
  "deleteAccount.title": "Smazat váš účet?",
  "deleteAccount.body": "Tohle nelze vrátit zpět. Opustíte každou skupinu, vaše zprávy se odeberou z chatů a vaše kontakty na vašem místě uvidí „Smazaný účet“.",
  "deleteAccount.name": "Smazaný účet",
  "deleteAccount.passwordLabel": "Heslo pro smazání účtu",
  "deleteAccount.keep": "Ponechat účet",
  "deleteAccount.deleting": "Mazání…",
  "visibility.everyone": "Všichni",
  "visibility.contacts": "Moje kontakty",
  "visibility.nobody": "Nikdo",
  "privacy.lastSeen": "Naposledy online",
  "privacy.lastSeenQuestion": "Kdo může vidět, kdy jste byli naposledy online",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profilová fotka",
  "privacy.photoQuestion": "Kdo může vidět vaši profilovou fotku",
  "privacy.about": "O mně",
  "privacy.aboutQuestion": "Kdo může vidět váš řádek O mně",
  "privacy.groups": "Skupiny",
  "privacy.groupsQuestion": "Kdo vás může přidat do skupin",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Hovory",
  "privacy.silenceCalls": "Ztlumit neznámé volající",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Zprávy",
  "privacy.readReceipts": "Potvrzení o přečtení",
  "privacy.readReceiptsSub": "Modré fajfky, když jste zprávu přečetli",
  "privacy.typing": "Indikátor psaní",
  "privacy.typingSub": "Ukázat lidem, když píšete",
  "privacy.blocked": "Zablokované ({count})",
  "privacy.noneBlocked": "Nikdo není zablokován",
  "privacy.unknownPerson": "Neznámá osoba",
  "privacy.unblocked": "Odblokováno",
  "devices.title": "Používat Parley v jiném prohlížeči",
  "devices.text": "Zde zobrazíte kód, tam ho naskenujete nebo zadáte a pak ho povolíte. V novém prohlížeči není potřeba heslo.",
  "devices.signedIn": "Přihlášeno",
  "devices.thisDevice": "{device} · toto zařízení",
  "devices.activeNow": "Aktivní teď · od {since}",
  "devices.lastActive": "Naposledy aktivní {when} · od {since}",
  "devices.signOut": "Odhlásit {device}",
  "devices.signedOut": "Z tohoto zařízení jste odhlášeni",
  "devices.othersTitle": "Odhlásit ostatní zařízení?",
  "devices.othersBody": "Na všech ostatních zařízeních, kromě tohoto, se budete muset znovu přihlásit.",
  "devices.othersAction": "Odhlásit ostatní",
  "devices.othersDone": "Ostatní zařízení odhlášena",
  "devices.signOutAll": "Odhlásit všechna ostatní zařízení",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Prohlížeč",
  "devices.unknownOs": "Neznámé zařízení",
  "timer.off": "Vypnuto",
  "timer.offSub": "Zprávy zůstanou, dokud je někdo nesmaže",
  "timer.24h": "24 hodin",
  "timer.24hSub": "Zprávy zmizí po jednom dni",
  "timer.7d": "7 dní",
  "timer.7dSub": "Zprávy zmizí po jednom týdnu",
  "timer.90d": "90 dní",
  "timer.90dSub": "Zprávy zmizí po třech měsících",
  "chats.display": "Zobrazení",
  "chats.enterSends": "Enter odesílá",
  "chats.enterSendsSub": "Na počítači: Enter odesílá, Shift+Enter přidá řádek",
  "chats.listOpensOn": "Seznam chatů se otevírá na",
  "chats.newChats": "Nové chaty",
  "chats.timer": "Výchozí mizející zprávy",
  "chats.timerOffSub": "Vypnuto. Nové chaty si zachovají své zprávy",
  "chats.timerOn": "Nové chaty začínají s {length}",
  "chats.timerOff": "Nové chaty si zachovají své zprávy",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Archiv",
  "chats.keepArchived": "Ponechat chaty v archivu",
  "chats.keepArchivedOn": "Nové zprávy je z archivu nevrátí",
  "chats.keepArchivedOff": "Nové zprávy je vrátí zpět",
  "chats.links": "Odkazy",
  "chats.linkPreviews": "Náhledy odkazů",
  "chats.linkPreviewsOn": "Karty pro webové odkazy v chatech",
  "chats.linkPreviewsOff": "Žádné karty a nic se nenačítá pro odkazy, které odešlete",
  "chats.voiceTranscripts": "Přepisy hlasových zpráv",
  "chats.voiceTranscriptsOn": "Hlasové zprávy se odešlou i s písemnou verzí.",
  "chats.voiceTranscriptsOff": "Hlasové zprávy se odesílají bez písemné verze.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Historie",
  "chats.clearAll": "Vymazat všechny chaty",
  "chats.clearAllSub": "Vyprázdní každý chat. Chaty zůstanou ve vašem seznamu.",
  "chats.clearAllTitle": "Vymazat všechny chaty?",
  "chats.clearAllBody": "Všechny zprávy se odeberou z vašich chatů. Skupiny a kontakty zůstanou.",
  "chats.clearAllAction": "Vymazat vše",
  "chats.cleared": "Všechny chaty vymazány",
  "locked.count_one": "{count} chat, otevíraný vaším PINem",
  "locked.count_few": "{count} chaty, otevírané vaším PINem",
  "locked.count_other": "{count} chatů, otevíraných vaším PINem",
  "locked.none": "Teď nejsou zamčené žádné chaty",
  "locked.start": "Začněte zamknutím chatu z jeho informační obrazovky",
  "locked.show": "Zobrazit v seznamu chatů",
  "locked.showOn": "Řádek nahoře v Chatech",
  "locked.showOff": "Otevírat je jen odsud",
  "locked.showLabel": "Zobrazit zamčené chaty v seznamu chatů",
  "locked.changePin": "Změnit PIN",
  "locked.changePinSub": "PIN, kterým se otevírá každý zamčený chat",
  "locked.turnOff": "Vypnout zámek chatů",
  "locked.turnOffSub": "Odemkne každý chat a zapomene PIN",
  "locked.currentPin": "Zadejte svůj současný PIN",
  "locked.currentPinHint": "Ten, kterým otevíráte zamčené chaty.",
  "locked.newPin": "Zvolte nový PIN",
  "locked.newPinHint": "4 až 6 číslic.",
  "locked.newPinAgain": "Zadejte nový PIN znovu",
  "locked.pinChanged": "PIN změněn",
  "locked.turnOffHint": "Každý zamčený chat se vrátí do Chatů a PIN se zapomene.",
  "locked.turnedOff": "Zámek chatů je vypnutý. Zamčené chaty jsou zpět v Chatech.",
  "notify.desktopOn": "Upozornění na ploše jsou zapnutá",
  "notify.stayOff": "Upozornění zůstávají vypnutá",
  "notify.pushOn": "Upozornění jsou pro tento prohlížeč zapnutá",
  "notify.pushOff": "Upozornění jsou pro tento prohlížeč vypnutá",
  "notify.closedOn": "Zapnuto pro tento prohlížeč, i když je Parley zavřený",
  "notify.closedOff": "Dostávat zprávy a hovory v tomto prohlížeči, i když je Parley zavřený",
  "notify.blocked": "Zablokováno v nastavení webu v prohlížeči",
  "notify.closedUnsupported": "Tento prohlížeč nemůže zobrazovat upozornění, když je Parley zavřený",
  "notify.messages": "Zprávy",
  "notify.messagesSub": "Nové zprávy v chatech jeden na jednoho",
  "notify.groups": "Skupiny",
  "notify.groupsSub": "Nové zprávy ve skupinách a oznámeních",
  "notify.calls": "Hovory",
  "notify.callsSub": "Příchozí hlasové a video hovory",
  "notify.previews": "Zobrazovat náhledy",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Zvuky",
  "notify.soundsSub": "Zvuk u každého upozornění",
  "notify.permGranted": "Zapnuto, když je Parley otevřen v jiné kartě",
  "notify.permUnsupported": "V tomto prohlížeči nepodporováno",
  "notify.permDefault": "Povolte upozornění, aby se zobrazovala, když jste jinde",
  "notify.desktop": "Upozornění na ploše",
  "notify.allow": "Povolit",
  "notify.on": "Zapnuto",
  "notify.off": "Vypnuto",
  "notify.closed": "Upozornění, když je Parley zavřený",
  "notify.sendFor": "Posílat mi upozornění na",
  "notify.tone": "Tón zpráv",
  "notify.play": "Přehrát {tone}",
  "notify.toneOn": "Přehraje se, když přijde zpráva, zatímco je Parley otevřený, pokud zrovna není vidět daný chat nebo pokud není ztlumen.",
  "notify.toneOff": "Zvuky jsou vypnuté, takže zprávy přicházejí potichu. Pro slyšení tohoto tónu zapněte výše Zvuky.",
  "notify.footer": "Upozornění na ploše se zobrazují, když je Parley otevřen v jiné kartě na pozadí. Upozornění, když je Parley zavřený, se nastavují pro každý prohlížeč zvlášť. Na iPhonu a iPadu nejdřív přidejte Parley na plochu a pak je tam zapněte.",
  "tone.glass": "Sklo",
  "tone.glassHint": "Dvě jasná klepnutí",
  "tone.pop": "Pop",
  "tone.popHint": "Rychlý vzestupný tón",
  "tone.chime": "Zvonek",
  "tone.chimeHint": "Tři vzestupné tóny",
  "tone.drop": "Kapka",
  "tone.dropHint": "Padající vodní kapka",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Uloženo pro váš účet",
  "storage.chats": "Chaty",
  "storage.texts": "Textové zprávy",
  "storage.media": "Fotky, hlasové zprávy a samolepky",
  "storage.documents": "Dokumenty",
  "storage.none": "Žádné",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stavy",
  "storage.statusesValue": "{mine} vašich · {others} od ostatních",
  "storage.calls": "Záznamy v seznamu hovorů",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Pohyb a kontrast",
  "a11y.reduceMotion": "Omezit pohyb",
  "a11y.reduceMotionSub": "Vypne většinu animací",
  "a11y.highContrast": "Vysoký kontrast",
  "a11y.highContrastSub": "Silnější okraje a text",
  "a11y.textSize": "Velikost textu",
  "a11y.sizeDefault": "Výchozí",
  "a11y.sizeLarger": "Větší",
  "a11y.sizeLargest": "Největší",
  "a11y.textNote": "Text se zvětšuje v celé aplikaci.",
  "help.shortcutsSub": "Hledání, nový chat, archiv, odesílání",
  "help.questions": "Časté otázky",
  "help.q1": "Jak někoho najdu?",
  "help.a1": "Klepněte na tlačítko pro psaní v Chatech a hledejte podle jména, uživatelského jména nebo telefonního čísla. Někdo se zobrazí, jen pokud má účet na Parley.",
  "help.q2": "Jak založím skupinu?",
  "help.a2": "Klepněte na tlačítko pro psaní, zvolte Nová skupina, vyberte lidi a pak ji pojmenujte.",
  "help.q3": "Co jsou komunity?",
  "help.a3": "Komunita obsahuje kanál oznámení, do kterého píší jen její správci, a skupiny, které založí její členové. Připojte se v sekci Komunity.",
  "help.q4": "Jak fungují naplánované hovory?",
  "help.q5": "Jak fungují skupinové hovory?",
  "help.q6": "Jak skryju chat?",
  "help.a6": "Otevřete jeho informační obrazovku a zapněte Zámek chatu. Přesune se do Zamčených chatů nahoře v Chatech, které se otevírají vaším PINem.",
  "help.version": "Parley {version}",
  "home.pick": "Vyberte sekci, abyste viděli a změnili její nastavení.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Motiv chatu",
  "wallpaper.plain": "Jednobarevný",
  "wallpaper.photo": "Vaše fotka",
  "wallpaper.upload": "Nahrát fotku",
  "wallpaper.change": "Změnit fotku",
  "wallpaper.uploading": "Nahrávání fotky…",
  "wallpaper.photoSet": "Fotka nastavena jako motiv chatu",
  "wallpaper.photoRemoved": "Fotka odebrána",
  "wallpaper.remove": "Odebrat fotku",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Co ostatní vidí",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Kdokoli na Parley",
  "privacy.contactsSub": "Lidé, se kterými jste si psali nebo volali",
  "privacy.hiddenSub": "Skryto před všemi",
  "privacy.noAddSub": "Nikdo vás nemůže přidat",
  "privacy.photoNote": "Lidé, kteří nemohou vidět vaši fotku, vidí vaše iniciály.",
  "privacy.blockedTitle": "Zablokované",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Chcete-li někoho zablokovat, otevřete informace o jeho chatu.",
  "privacy.unblock": "Odblokovat",
  "privacy.unblockName": "Odblokovat {name}",
  "notify.style": "Styl upozornění",
  "notify.reactions": "Reakce",
  "notify.reactionsSub": "Když někdo zareaguje na vaši zprávu",
  "chats.callLog": "Historie hovorů",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Historie hovorů se uchovává, dokud ji nesmažete",
  "chats.callLogOn": "Záznamy hovorů se mažou po {length}",
  "chats.fullQuality": "Odesílat fotky v plné kvalitě",
  "chats.fullQualitySub": "Fotky si zachovají velikost i detaily",
  "appLock.title": "Zámek aplikace",
  "appLock.note": "Vyžaduje PIN pro otevření Parley na tomto zařízení. Nejde o zámek telefonu. PIN se ukládá jen na tomto zařízení a zamyká obrazovku; chaty zůstávají beze změny.",
  "appLock.onSub": "Zapnuto. Parley po nečinnosti žádá svůj PIN",
  "appLock.offSub": "Vypnuto. Parley se otevře bez PIN",
  "appLock.setTitle": "Zapnout zámek aplikace",
  "appLock.turnOn": "Zapnout",
  "appLock.on": "Zámek aplikace je zapnutý",
  "appLock.off": "Zámek aplikace je vypnutý",
  "appLock.change": "Změnit PIN",
  "appLock.changeSub": "Zvolte nový PIN zámku aplikace",
  "appLock.changed": "PIN zámku aplikace byl změněn",
  "appLock.turnOff": "Vypnout zámek aplikace",
  "appLock.offHint": "Pro vypnutí zadejte PIN zámku aplikace",
  "appLock.after": "Zamknout po",
  "appLock.now": "Ihned",
  "appLock.oneMinute": "1 minuta nečinnosti",
  "appLock.fiveMinutes": "5 minut nečinnosti",
  "appLock.newPin": "Nový PIN",
  "appLock.newPinHint": "4 až 6 číslic",
  "appLock.again": "Zadejte znovu",
  "appLock.currentPin": "Současný PIN",
  "appLock.currentPinHint": "PIN, který nyní používáte",
  "appLock.enter": "Zadejte svůj PIN",
  "appLock.lockedHint": "4 až 6 číslic",
  "appLock.lockedTitle": "Parley je zamčený",
  "appLock.lockedSub": "Pro otevření zadejte PIN zámku aplikace",
  "appLock.unlock": "Odemknout",
  "clockOff": "Hodiny zařízení se liší o {minutes} minut, takže časy u odesílaných zpráv mohou být nesprávné. Zapněte v nastavení zařízení automatické datum a čas.",
  "home.invite": "Pozvat přítele",
  "home.inviteSub": "Pošlete někomu odkaz na Parley",
  "home.inviteText": "Připoj se ke mně na Parley",
  "help.feedbackSub": "Řekněte týmu, co funguje a co ne",
  "help.privacy": "Zásady ochrany osobních údajů",
  "help.privacySub": "Jak Parley nakládá s vašimi údaji",
  "storage.sent": "Odesláno",
  "storage.received": "Přijato",
  "storage.mediaSent": "Odeslané fotky, videa, hlasové zprávy a soubory",
  "storage.mediaReceived": "Přijaté fotky, videa, hlasové zprávy a soubory",
  "storage.lessData": "Používat při hovorech méně dat",
  "storage.lessDataOn": "Nižší kvalita, méně dat",
  "storage.lessDataOff": "Plná kvalita",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Využití sítě",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Chránit IP adresu při hovorech",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Povolit efekty kamery",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Hovory od neznámých lidí",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Zvonit jako obvykle",
  "privacy.filterNeverSub": "Hovory od kohokoli, kdo vám může volat, zvoní normálně.",
  "privacy.filterAsk": "Zeptat se, proč volají",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Vaše jméno a fotka, chaty k importu a upozornění",
  "help.a4": "Otevřete Hovory a klepněte na Naplánovat, nebo klepněte na Naplánovat v informacích o kontaktu. Vyberte, s kým, den a čas. Parley vám to pět minut předem připomene a hovor se spustí z jeho karty v sekci Nadcházející.",
  "help.a5": "Klepněte na tlačítko hovoru ve skupině. Hlasový hovor nebo videohovor zazvoní všem ve skupině, kdo jsou volní; hlasový chat nezvoní nikomu a ostatní se připojí, kdy chtějí. Kdokoli ve skupině se může k probíhajícímu hovoru připojit z pruhu nahoře v chatu. Až 16 lidí.",
  "locked.note": "Zámek chatu skryje chaty z vašich obrazovek a jejich upozornění neukazují jména ani text. Zamčené chaty jsou šifrované end-to-end jako každý jiný chat; PIN je jen skrývá na tomto zařízení.",
  "qr.open": "QR kód",
  "qr.title": "QR kód",
  "qr.mine": "Můj kód",
  "qr.scan": "Skenovat kód",
  "qr.contact": "Kontakt na Parley",
  "qr.codeLabel": "QR kód pro napsání {name} na Parley",
  "qr.private": "Váš QR kód je soukromý. Kdokoli, s kým ho sdílíte, ho může naskenovat a napsat vám, i když vám jinak mohou psát jen vaše kontakty.",
  "qr.copyLink": "Kopírovat odkaz",
  "qr.copied": "Odkaz zkopírován",
  "qr.shareText": "Napište {name} na Parley",
  "qr.reset": "Resetovat QR kód",
  "qr.resetTitle": "Resetovat váš QR kód?",
  "qr.resetBody": "Váš současný QR kód a odkaz přestanou fungovat. Kdo je má, bude potřebovat váš nový kód.",
  "qr.resetAction": "Resetovat",
  "qr.resetDone": "QR kód byl resetován",
  "qr.pointCamera": "Namiřte kameru na QR kód Parley",
  "qr.scanHint": "Naskenujte něčí QR kód Parley, abyste viděli, kdo to je, a mohli mu napsat.",
  "qr.fromPhoto": "Skenovat z fotky",
  "qr.scanAgain": "Skenovat znovu",
  "qr.reading": "Čtení fotky…",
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
  "data.preparing": "Příprava stahování",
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

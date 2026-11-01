import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const cs: Translation<typeof en> = {
  "import.contacts.title": "Kontakty ze souboru",
  "import.contacts.text": "Použijte soubor kontaktů (.vcf) z telefonu, z iCloud nebo z Google Contacts.",
  "import.contacts.choose": "Vyberte soubor kontaktů",
  "import.contacts.count_one": "{count} kontakt s číslem",
  "import.contacts.count_other": "{count} kontaktů s číslem",
  "import.contacts.count_few": "{count} kontakty s číslem",
  "import.contacts.find": "Najít v Parley",
  "import.contacts.error": "Tento soubor neobsahuje žádné kontakty s číslem.",
  "import.row.title": "Importovat chaty",
  "import.row.sub": "Přeneste chaty z WhatsAppu nebo Telegramu",
  "import.title": "Importované chaty",
  "import.empty.title": "Žádné importované chaty",
  "import.empty.text": "Importované chaty jsou šifrované end-to-end. Zobrazují se na všech vašich zařízeních a Parley je nemůže číst.",
  "import.count_one": "{count} zpráva",
  "import.count_other": "{count} zpráv",
  "import.count_few": "{count} zprávy",
  "import.files_one": "{count} soubor",
  "import.files_other": "{count} souborů",
  "import.files_few": "{count} soubory",
  "import.choose": "Vyberte soubor",
  "import.another": "Vyberte jiný soubor",
  "import.reading": "Čtení souboru…",
  "import.review.title": "Vyberte, co importovat",
  "import.review.text": "Zaškrtněte chaty, které chcete importovat. Potom u každého vyberte své jméno.",
  "import.review.me": "Které jméno jste vy?",
  "import.review.notSure": "Nevím",
  "import.review.import_one": "Importovat {count} chat",
  "import.review.import_other": "Importovat {count} chatů",
  "import.review.import_few": "Importovat {count} chaty",
  "import.review.none": "Vyberte chat",
  "import.saving": "Importování… {done} z {total}",
  "import.done.title": "Chaty importovány",
  "import.done.text": "Jsou tu a při synchronizaci se dostanou na vaše další zařízení.",
  "import.missing_one": "{count} soubor nebyl v exportu, takže ho nelze zobrazit.",
  "import.missing_other": "{count} souborů nebylo v exportu, takže je nelze zobrazit.",
  "import.missing_few": "{count} soubory nebyly v exportu, takže je nelze zobrazit.",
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
  "privacy.messagesQuestion": "Kdo vám může psát",
  "privacy.messagesNote": "Kdo vám nemůže psát, dozví se to, když se pokusí začít chat.",
  "privacy.noMessagesSub": "Nikdo nemůže začít chat s vámi",
  "backup.sub": "Uchovávejte své zprávy v souboru, který otevře jen vaše heslová fráze",
  "backup.saveTitle": "Uložit zálohu",
  "backup.saveBody": "Parley zapíše zprávy, které tento prohlížeč přečetl, do jednoho souboru a zašifruje ho vaší heslovou frází. Parley soubor neuchovává. Pokud heslovou frázi ztratíte, zálohu nelze otevřít.",
  "backup.passphrase": "Heslová fráze",
  "backup.again": "Zadejte ji znovu",
  "backup.save": "Uložit zálohu",
  "backup.saving": "Vytváření zálohy…",
  "backup.saved_one": "Uložena záloha s {count} zprávou.",
  "backup.saved_other": "Uložena záloha s {count} zprávami.",
  "backup.saved_few": "Uložena záloha s {count} zprávami.",
  "backup.restoreTitle": "Obnovit zálohu",
  "backup.restoreBody": "Vyberte soubor zálohy a zadejte jeho heslovou frázi. Zprávy se vrátí do tohoto prohlížeče a stránka se znovu načte.",
  "backup.file": "Soubor zálohy",
  "backup.restore": "Obnovit",
  "backup.restoring": "Obnovování…",
  "backup.restored_one": "Obnovena {count} zpráva. Stránka se znovu načítá…",
  "backup.restored_other": "Obnoveno {count} zpráv. Stránka se znovu načítá…",
  "backup.restored_few": "Obnoveny {count} zprávy. Stránka se znovu načítá…",
  "section.chatBackup": "Záloha chatů",
  "chatBackup.row": "Záloha chatů",
  "chatBackup.rowOff": "Vypnuto",
  "chatBackup.rowLast": "Poslední záloha: {when}",
  "chatBackup.rowNone": "Zapnuto, první záloha ještě neskončila",
  "chatBackup.offTitle": "Zálohujte své chaty",
  "chatBackup.offBody": "Získejte své zprávy zpět, když ztratíte nebo vyměníte telefon, a to bez potřeby dalšího zařízení. Zálohu otevře jen váš obnovovací klíč nebo přístupový klíč. Parley ji otevřít nedokáže.",
  "chatBackup.turnOn": "Zapnout zálohování",
  "chatBackup.onTitle": "Vaše chaty jsou zálohované",
  "chatBackup.noneYetTitle": "Zálohování je zapnuté",
  "chatBackup.noneYet": "První záloha ještě neskončila.",
  "chatBackup.lastBackup": "Poslední záloha",
  "chatBackup.size": "Velikost",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Vytvořeno na tomto zařízení",
  "chatBackup.madeOn": "Vytvořeno na zařízení {device}",
  "chatBackup.otherDevice": "Vaše zálohy vytváří zařízení {device}. Zálohujte nyní a budou se vytvářet na tomto zařízení.",
  "chatBackup.deviceGone": "Zařízení, které vytvářelo vaše zálohy, se odhlásilo. Zálohujte nyní a pokračujte z tohoto zařízení.",
  "chatBackup.olderOnServer": "Server Parley eviduje starší zálohu než poslední, kterou toto zařízení vytvořilo, proto je teď na řadě nová.",
  "chatBackup.backUpNow": "Zálohovat nyní",
  "chatBackup.preparing": "Šifrování zpráv…",
  "chatBackup.backingUp": "Zálohování… {percent}",
  "chatBackup.sent": "Odesláno {size}, šifrováno end-to-end",
  "chatBackup.finishing": "Dokončování…",
  "chatBackup.doneToast": "Vaše chaty jsou zálohované.",
  "chatBackup.settings": "Zálohování",
  "chatBackup.frequency": "Zálohovat automaticky",
  "chatBackup.daily": "Denně",
  "chatBackup.dailySub": "Jednou denně, když je Parley otevřený",
  "chatBackup.weekly": "Týdně",
  "chatBackup.weeklySub": "Jednou týdně, když je Parley otevřený",
  "chatBackup.monthly": "Měsíčně",
  "chatBackup.monthlySub": "Jednou měsíčně, když je Parley otevřený",
  "chatBackup.off": "Vypnuto",
  "chatBackup.offSub": "Jen když klepnete na Zálohovat nyní",
  "chatBackup.videos": "Zahrnout videa",
  "chatBackup.videosOn": "Videa se přehrají na novém telefonu",
  "chatBackup.videosOff": "Videa zůstanou na novém telefonu zamčená",
  "chatBackup.wifi": "Zálohovat jen přes Wi-Fi",
  "chatBackup.wifiOn": "Automatické zálohy počkají na Wi-Fi",
  "chatBackup.wifiOff": "Automatické zálohy využijí i mobilní data",
  "chatBackup.settingsNote": "Záloha obsahuje text vašich zpráv a klíče k fotografiím, videím a dokumentům. Samotné soubory zůstávají zašifrované na serveru Parley, takže záloha zůstává malá.",
  "chatBackup.protection": "Šifrování end-to-end",
  "chatBackup.byKey": "Chráněno obnovovacím klíčem",
  "chatBackup.byKeySub": "Otevře ji váš 64místný klíč",
  "chatBackup.byPasskey": "Chráněno přístupovým klíčem",
  "chatBackup.byPasskeySub": "Otevře ji otisk prstu, obličej nebo zámek obrazovky",
  "chatBackup.protectionNote": "Parley vaši zálohu otevřít ani resetovat její klíč nedokáže. Bez vašeho klíče nebo přístupového klíče nelze zálohu obnovit.",
  "chatBackup.changeTitle": "Změnit ochranu",
  "chatBackup.changeKey": "Změnit obnovovací klíč",
  "chatBackup.changeKeySub": "Získejte nový klíč. Starý přestane fungovat.",
  "chatBackup.usePasskey": "Místo toho použít přístupový klíč",
  "chatBackup.usePasskeySub": "Odemkněte ji otiskem prstu, obličejem nebo zámkem obrazovky",
  "chatBackup.useKey": "Místo toho použít obnovovací klíč",
  "chatBackup.useKeySub": "64místný klíč, který funguje na jakémkoli telefonu",
  "chatBackup.changeNote": "Vaše záloha se hned znovu zašifruje. Stará ochrana po dokončení přestane fungovat.",
  "chatBackup.restoreRow": "Obnovit ze zálohy",
  "chatBackup.restoreRowSub": "Vrátit na tomto zařízení zprávy ze zálohy",
  "chatBackup.fileGroup": "Soubor zálohy",
  "chatBackup.fileRow": "Soubor zálohy",
  "chatBackup.turnOff": "Vypnout zálohování",
  "chatBackup.turnOffSub": "Smaže vaši zálohu ze serveru Parley",
  "chatBackup.turnOffTitle": "Vypnout zálohování chatů?",
  "chatBackup.turnOffBody": "Vaše záloha se hned smaže ze serveru Parley. Zprávy na vašich zařízeních zůstanou.",
  "chatBackup.turnOffAction": "Vypnout",
  "chatBackup.turnedOff": "Zálohování chatů je vypnuté. Vaše záloha byla smazána.",
  "chatBackup.protectTitle": "Chraňte svou zálohu",
  "chatBackup.protectBody": "Vyberte, co zálohu otevře. Parley ji otevřít nedokáže a nemůže ji za vás resetovat.",
  "chatBackup.passkeyOption": "Přístupový klíč",
  "chatBackup.passkeyOptionSub": "Otisk prstu, obličej nebo zámek obrazovky. Nejlepší, když se vaše přístupové klíče přenášejí na nový telefon.",
  "chatBackup.passkeyNo": "Tento prohlížeč nemůže zálohu zamknout přístupovým klíčem.",
  "chatBackup.keyOption": "64místný obnovovací klíč",
  "chatBackup.keyOptionSub": "Zapište si ho nebo ho uložte ve správci hesel. Funguje na jakémkoli telefonu.",
  "chatBackup.recommended": "Doporučeno",
  "chatBackup.continue": "Pokračovat",
  "chatBackup.keyTitle": "Váš obnovovací klíč",
  "chatBackup.keyBody": "Zapište si ho nebo ho uložte na bezpečné místo mimo tento telefon. Budete ho potřebovat k obnovení chatů a Parley ho nemůže znovu zobrazit.",
  "chatBackup.keyAria": "Obnovovací klíč, 16 skupin po 4 číslicích",
  "chatBackup.copy": "Kopírovat",
  "chatBackup.copied": "Klíč zkopírován. Vložte ho na bezpečné místo.",
  "chatBackup.download": "Uložit jako soubor",
  "chatBackup.saved": "Mám uloženo",
  "chatBackup.group": "Skupina {n}",
  "chatBackup.groupDigits": "Skupina {n}: {digits}",
  "chatBackup.confirmTitle": "Potvrďte svůj klíč",
  "chatBackup.confirmBody": "Zadejte skupiny {a} a {b} svého obnovovacího klíče, abyste měli jistotu, že ho máte.",
  "chatBackup.confirmWrong": "To neodpovídá vašemu klíči. Zkontrolujte ty dvě skupiny a zkuste to znovu.",
  "chatBackup.showAgain": "Zobrazit klíč",
  "chatBackup.confirm": "Zapnout zálohování",
  "chatBackup.confirmChange": "Použít nový klíč",
  "chatBackup.passkeyWaiting": "Zamkněte zálohu přístupovým klíčem…",
  "chatBackup.passkeyName": "Záloha chatů",
  "chatBackup.keyFileTitle": "Záloha chatů Parley: obnovovací klíč pro @{handle}",
  "chatBackup.keyFileNote": "Uschovejte to na bezpečném místě mimo telefon. Otevře vaši zálohu chatů a Parley ho nemůže resetovat.",
  "chatBackup.restoreTitle": "Obnovit své chaty",
  "chatBackup.restoreFrom": "Záloha z {when}",
  "chatBackup.restoreSize": "{size}, vytvořeno na zařízení {device}",
  "chatBackup.restoreBody": "Zadejte obnovovací klíč, který jste si uložili při zapnutí zálohování.",
  "chatBackup.restorePasskeyBody": "Tato záloha je zamčená přístupovým klíčem. Použijte ho k obnovení chatů.",
  "chatBackup.keyLabel": "Obnovovací klíč",
  "chatBackup.keyPlaceholder": "64 číslic",
  "chatBackup.keyCount": "{count} z 64 číslic",
  "chatBackup.restore": "Obnovit",
  "chatBackup.restorePasskey": "Obnovit přístupovým klíčem",
  "chatBackup.notNow": "Teď ne",
  "chatBackup.checking": "Kontrola klíče…",
  "chatBackup.downloading": "{got} z {total}",
  "chatBackup.restoring": "Obnovování… {percent}",
  "chatBackup.restoredTitle": "Chaty obnoveny",
  "chatBackup.restored_one": "Ze zálohy se vrátila {count} zpráva.",
  "chatBackup.restored_other": "Ze zálohy se vrátilo {count} zpráv.",
  "chatBackup.restored_few": "Ze zálohy se vrátily {count} zprávy.",
  "chatBackup.restored_many": "Ze zálohy se vrátilo {count} zprávy.",
  "chatBackup.restoredNone": "Všechno ze zálohy už na tomto zařízení bylo.",
  "chatBackup.restoredNote": "Zpráva, která dorazila po {when}, zobrazuje „Čeká se na tuto zprávu“, dokud neklepnete na Požádat znovu, aby ji telefon odesílatele poslal znovu.",
  "chatBackup.close": "Hotovo",
  "chatBackup.unlockTitle": "Zálohovat z tohoto zařízení",
  "chatBackup.unlockBody": "Zadejte jednou svůj obnovovací klíč, aby toto zařízení mohlo vytvářet vaše zálohy.",
  "chatBackup.unlockPasskeyBody": "Použijte jednou svůj přístupový klíč, aby toto zařízení mohlo vytvářet vaše zálohy.",
  "chatBackup.unlock": "Pokračovat",
  "chatBackup.unlockPasskey": "Použít přístupový klíč",
  "chatBackup.offerOther": "Toto zařízení můžete také schválit na přihlášeném telefonu nebo počítači.",
  "back": "Zpět do nastavení",
  "title": "Nastavení",
  "section.account": "Účet",
  "section.privacy": "Soukromí",
  "section.devices": "Propojená zařízení",
  "section.chats": "Chaty",
  "section.notifications": "Oznámení",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Přidejte tento klíč do ověřovací aplikace a potom zadejte šestimístný kód, který zobrazí.",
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
  "privacy.lastSeenNote": "Volba Nikdo před vámi skryje také časy, kdy byli naposledy online ostatní.",
  "privacy.photo": "Profilová fotka",
  "privacy.photoQuestion": "Kdo může vidět vaši profilovou fotku",
  "privacy.about": "O mně",
  "privacy.aboutQuestion": "Kdo může vidět váš řádek O mně",
  "privacy.groups": "Skupiny",
  "privacy.groupsQuestion": "Kdo vás může přidat do skupin",
  "privacy.groupsNote": "Kdokoli, kdo vás nemůže přidat, vám místo toho může poslat odkaz k připojení.",
  "privacy.calls": "Hovory",
  "privacy.callFiltering": "Hovory od neznámých lidí",
  "privacy.callFilteringNote": "Hovory od vašich kontaktů vždy zvoní.",
  "privacy.filterNever": "Zvonit jako obvykle",
  "privacy.filterNeverSub": "Hovory od kohokoli, kdo vám může volat, zvoní normálně.",
  "privacy.filterAsk": "Zeptat se, proč volají",
  "privacy.filterAskSub": "Než zazvoní, řeknou, kdo jsou a proč volají.",
  "privacy.silenceCalls": "Ztlumit neznámé volající",
  "privacy.silenceCallsSub": "Nezvoní a zobrazí se jako zmeškané hovory.",
  "privacy.protectIp": "Chránit IP adresu při hovorech",
  "privacy.protectIpSub": "Hovory procházejí přes relay server Parley, takže vaše IP adresa zůstává skrytá.",
  "privacy.cameraEffects": "Povolit efekty kamery",
  "privacy.cameraEffectsSub": "Filtry a pozadí ve videohovorech.",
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
  "chats.timerNote": "Každý chat si může změnit vlastní časovač na obrazovce s informacemi.",
  "chats.archive": "Archiv",
  "chats.keepArchived": "Ponechat chaty v archivu",
  "chats.keepArchivedOn": "Nové zprávy je z archivu nevrátí",
  "chats.keepArchivedOff": "Nové zprávy je vrátí zpět",
  "chats.showUpdates": "Zobrazit aktualizace",
  "chats.showUpdatesOn": "Aktualizace se zobrazují v seznamu chatů",
  "chats.showUpdatesOff": "Aktualizace jsou v seznamu chatů skryté",
  "chats.links": "Odkazy",
  "chats.linkPreviews": "Náhledy odkazů",
  "chats.linkPreviewsOn": "Karty pro webové odkazy v chatech",
  "chats.linkPreviewsOff": "Žádné karty a nic se nenačítá pro odkazy, které odešlete",
  "chats.voiceTranscripts": "Přepisy hlasových zpráv",
  "chats.voiceTranscriptsOn": "Hlasové zprávy se odešlou i s písemnou verzí.",
  "chats.voiceTranscriptsOff": "Hlasové zprávy se odesílají bez písemné verze.",
  "chats.voiceTranscriptsNote": "Chrome a Edge posílají zvuk své službě pro rozpoznávání řeči. Ostatní prohlížeče žádný text neposílají.",
  "chats.linkPreviewsNote": "Server Parley načte každý odkaz jednou, aby z něj vytvořil kartu.",
  "chats.history": "Historie",
  "chats.clearAll": "Vymazat všechny chaty",
  "chats.clearAllSub": "Vyprázdní každý chat. Chaty zůstanou ve vašem seznamu.",
  "chats.clearAllTitle": "Vymazat všechny chaty?",
  "chats.clearAllBody": "Všechny zprávy se odeberou z vašich chatů. Skupiny a kontakty zůstanou.",
  "chats.clearAllAction": "Vymazat vše",
  "chats.cleared": "Všechny chaty vymazány",
  "locked.count_one": "{count} chat, otevíraný vaším PINem",
  "locked.count_other": "{count} chatů, otevíraných vaším PINem",
  "locked.count_few": "{count} chaty, otevírané vaším PINem",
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
  "locked.note": "Zámek chatu skryje chaty z vašich obrazovek a jejich upozornění neukazují jména ani text. Zamčené chaty jsou šifrované end-to-end jako každý jiný chat; PIN je jen skrývá na tomto zařízení.",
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
  "notify.testAlert": "Odeslat testovací upozornění",
  "notify.testAlertSub": "Odešle jedno do každého vašeho zařízení",
  "notify.testAlertOff": "Nejdřív zapněte upozornění nahoře",
  "notify.testAlertSend": "Odeslat",
  "notify.testSent": "Testovací upozornění odesláno. Mělo by dorazit během několika sekund.",
  "notify.testNone": "Zatím není nastaveno žádné zařízení pro upozornění.",
  "notify.testBody": "Upozornění na tomto zařízení fungují.",
  "notify.blocked": "Zablokováno v nastavení webu v prohlížeči",
  "notify.closedUnsupported": "Tento prohlížeč nemůže zobrazovat upozornění, když je Parley zavřený",
  "notify.messages": "Zprávy",
  "notify.messagesSub": "Nové zprávy v chatech jeden na jednoho",
  "notify.groups": "Skupiny",
  "notify.groupsSub": "Nové zprávy ve skupinách a oznámeních",
  "notify.calls": "Hovory",
  "notify.callsSub": "Příchozí hlasové a video hovory",
  "clockOff": "Hodiny zařízení se liší o {minutes} minut, takže časy u odesílaných zpráv mohou být nesprávné. Zapněte v nastavení zařízení automatické datum a čas.",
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
  "appLock.biometric": "Odemknout otiskem prstu nebo obličejem",
  "appLock.useBiometric": "Použít otisk prstu nebo obličej",
  "appLock.biometricReason": "Odemknout Parley",
  "import.media.clear": "Smazat média",
  "import.media.clearTitle": "Odstranit média ze všech vašich zařízení?",
  "import.media.clearText": "Fotky, videa a soubory v tomto chatu budou odstraněny ze všech vašich zařízení. Zprávy zůstanou.",
  "import.media.clearConfirm": "Smazat média",
  "import.media.cleared": "Média odstraněna",
  "chats.callLog": "Historie hovorů",
  "chats.fullQuality": "Odesílat fotky v plné kvalitě",
  "chats.fullQualitySub": "Fotky si zachovají velikost i detaily",
  "chats.callLogOff": "Historie hovorů se uchovává, dokud ji nesmažete",
  "chats.callLogOn": "Záznamy hovorů se mažou po {length}",
  "chats.callLogNote": "Starší hovory se automaticky mažou.",
  "notify.reactions": "Reakce",
  "notify.reactionsSub": "Když někdo zareaguje na vaši zprávu",
  "notify.previews": "Zobrazovat náhledy",
  "notify.previewsSub": "Zobrazit v upozornění text nových zpráv",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Rychlý vzestupný tón",
  "tone.chime": "Zvonek",
  "tone.chimeHint": "Tři vzestupné tóny",
  "tone.drop": "Kapka",
  "tone.dropHint": "Padající vodní kapka",
  "tone.silent": "Tichý",
  "tone.silentHint": "Bez zvuku",
  "storage.saved": "Uloženo pro váš účet",
  "storage.chats": "Chaty",
  "storage.texts": "Textové zprávy",
  "storage.media": "Fotky, hlasové zprávy a samolepky",
  "storage.documents": "Dokumenty",
  "storage.none": "Žádné",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Stavy",
  "storage.statusesValue": "{mine} vašich · {others} od ostatních",
  "storage.calls": "Záznamy v seznamu hovorů",
  "storage.note": "Chaty jsou uložené na serveru Parley, takže je zobrazí každé zařízení, na které se přihlásíte.",
  "storage.sent": "Odesláno",
  "storage.received": "Přijato",
  "storage.mediaSent": "Odeslané fotky, videa, hlasové zprávy a soubory",
  "storage.mediaReceived": "Přijaté fotky, videa, hlasové zprávy a soubory",
  "storage.lessData": "Používat při hovorech méně dat",
  "storage.lessDataOn": "Nižší kvalita, méně dat",
  "storage.lessDataOff": "Plná kvalita",
  "storage.lessDataNote": "Sníží kvalitu hovorů, aby spotřebovaly méně mobilních dat.",
  "storage.usage": "Využití sítě",
  "storage.usageNote": "Počítá se od {date}. Hovory nejsou zahrnuty.",
  "storage.resetUsage": "Vynulovat statistiky",
  "storage.power": "Úspora energie",
  "storage.powerOff": "Vypnuto",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automaticky",
  "storage.powerNote": "Zastaví většinu pohybu a obrázků, aby Parley méně vybíjel baterii.",
  "storage.powerAutoNote": "Zapne se samo, když je baterie pod {percent} a nenabíjí se.",
  "storage.powerAutoNow": "Nyní zapnuto: baterie je na {percent}.",
  "storage.powerAutoUnknown": "Tento prohlížeč neříká, jak je baterie nabitá, takže Automaticky tu zůstává vypnuté.",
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
  "help.setupSub": "Vaše jméno a fotka, chaty k importu a upozornění",
  "help.shortcutsSub": "Hledání, nový chat, archiv, odesílání",
  "help.questions": "Časté otázky",
  "help.q1": "Jak někoho najdu?",
  "help.a1": "Klepněte na tlačítko pro psaní v Chatech a hledejte podle jména, uživatelského jména nebo telefonního čísla. Někdo se zobrazí, jen pokud má účet na Parley.",
  "help.q2": "Jak založím skupinu?",
  "help.a2": "Klepněte na tlačítko pro psaní, zvolte Nová skupina, vyberte lidi a pak ji pojmenujte.",
  "help.q3": "Co jsou komunity?",
  "help.a3": "Komunita obsahuje kanál oznámení, do kterého píší jen její správci, a skupiny, které založí její členové. Připojte se v sekci Komunity.",
  "help.q4": "Jak fungují naplánované hovory?",
  "help.a4": "Otevřete Hovory a klepněte na Naplánovat, nebo klepněte na Naplánovat v informacích o kontaktu. Vyberte, s kým, den a čas. Parley vám to pět minut předem připomene a hovor se spustí z jeho karty v sekci Nadcházející.",
  "help.q5": "Jak fungují skupinové hovory?",
  "help.a5": "Klepněte na tlačítko hovoru ve skupině. Hlasový hovor nebo videohovor zazvoní všem ve skupině, kdo jsou volní; hlasový chat nezvoní nikomu a ostatní se připojí, kdy chtějí. Kdokoli ve skupině se může k probíhajícímu hovoru připojit z pruhu nahoře v chatu. Až 64 lidí.",
  "help.q6": "Jak skryju chat?",
  "help.a6": "Otevřete jeho informační obrazovku a zapněte Zámek chatu. Přesune se do Zamčených chatů nahoře v Chatech, které se otevírají vaším PINem.",
  "help.version": "Parley {version}", // en
  "home.pick": "Vyberte sekci, abyste viděli a změnili její nastavení.",
  "chats.theme": "Motiv chatu",
  "wallpaper.plain": "Jednobarevný",
  "wallpaper.photo": "Vaše fotka",
  "wallpaper.upload": "Nahrát fotku",
  "wallpaper.change": "Změnit fotku",
  "wallpaper.uploading": "Nahrávání fotky…",
  "wallpaper.photoSet": "Fotka nastavena jako motiv chatu",
  "wallpaper.photoRemoved": "Fotka odebrána",
  "wallpaper.remove": "Odebrat fotku",
  "privacy.seen": "Co ostatní vidí",
  "privacy.seenNote": "Moje kontakty jsou lidé, se kterými jste si psali nebo volali.",
  "privacy.everyoneSub": "Kdokoli na Parley",
  "privacy.contactsSub": "Lidé, se kterými jste si psali nebo volali",
  "privacy.hiddenSub": "Skryto před všemi",
  "privacy.noAddSub": "Nikdo vás nemůže přidat",
  "privacy.photoNote": "Lidé, kteří nemohou vidět vaši fotku, vidí vaše iniciály.",
  "privacy.blockedTitle": "Zablokované",
  "privacy.blockedNote": "Zablokovaní lidé vám nemohou psát, volat ani vidět váš profil.",
  "privacy.howToBlock": "Chcete-li někoho zablokovat, otevřete informace o jeho chatu.",
  "privacy.unblock": "Odblokovat",
  "privacy.unblockName": "Odblokovat {name}",
  "notify.style": "Styl upozornění",
  "home.invite": "Pozvat přítele",
  "home.inviteSub": "Pošlete někomu odkaz na Parley",
  "home.inviteText": "Připoj se ke mně na Parley",
  "help.feedbackSub": "Řekněte týmu, co funguje a co ne",
  "help.privacy": "Zásady ochrany osobních údajů",
  "help.privacySub": "Jak Parley nakládá s vašimi údaji",
  "section.manageStorage": "Správa úložiště",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Když je vypnuto, fotografie se před odesláním zmenší.",
  "storage.device": "V tomto zařízení",
  "storage.manage": "Správa úložiště",
  "storage.manageSub": "{size} médií v tomto zařízení",
  "storage.manageSubNone": "V tomto zařízení zatím nejsou uložena žádná média",
  "storage.network": "Síť",
  "autoDownload.title": "Automatické stahování médií",
  "autoDownload.mobile": "Při použití mobilních dat",
  "autoDownload.wifi": "Při připojení přes Wi-Fi",
  "autoDownload.none": "Žádná média",
  "autoDownload.all": "Všechna média",
  "autoDownload.photos": "Fotografie",
  "autoDownload.audio": "Zvuk",
  "autoDownload.videos": "Videa",
  "autoDownload.documents": "Dokumenty",
  "autoDownload.audioSub": "Hlasové zprávy a zvukové soubory",
  "autoDownload.documentsSub": "Uchovávají se v tomto zařízení, takže se otevřou hned",
  "autoDownload.note": "Vaše vlastní média se zobrazí vždy. Počítače se vždy počítají jako Wi-Fi.",
  "autoDownload.sheetNote": "Co je zaškrtnuté, se v této síti stáhne samo. Vše ostatní čeká na klepnutí.",
  "quality.title": "Kvalita nahrávaných médií",
  "quality.row": "Fotografie a videa",
  "quality.standard": "Standardní kvalita",
  "quality.standardSub": "Menší a rychlejší k odeslání, nejlepší při mobilních datech",
  "quality.hd": "Kvalita HD",
  "quality.hdSub": "Ostřejší a asi čtyřikrát větší",
  "quality.note": "Každou fotografii a video můžete přesto poslat opačně: před odesláním klepněte na HD.",
  "manage.onDevice": "Média v tomto zařízení",
  "manage.legendMedia": "Média",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Úložiště, které tento prohlížeč poskytuje Parley: média {media}, ostatní data {other}, volné {free}",
  "manage.honest": "Smazáním tady uvolníte místo jen v tomto zařízení. Soubory se stáhnou znovu, když je otevřete.",
  "manage.review": "Zkontrolovat a smazat položky",
  "manage.large": "Větší než 5 MB",
  "manage.chats": "Chaty",
  "manage.statuses": "Aktualizace stavu",
  "manage.other": "Other media",
  "manage.otherSub": "Z chatů, které tento prohlížeč v poslední době neotevřel",
  "manage.count_one": "{count} soubor · {size}",
  "manage.count_other": "{count} souborů · {size}",
  "manage.count_few": "{count} soubory · {size}",
  "manage.count_many": "{count} souboru · {size}",
  "manage.files_one": "{count} soubor",
  "manage.files_other": "{count} souborů",
  "manage.files_few": "{count} soubory",
  "manage.files_many": "{count} souboru",
  "manage.emptyTitle": "Zatím tu nic není",
  "manage.emptyText": "Média, která otevřete, se uchovávají v tomto zařízení, takže se nikdy nestahují dvakrát.",
  "manage.sort": "Řazení",
  "manage.largest": "Největší",
  "manage.newest": "Nejnovější",
  "manage.selectAll": "Vybrat vše",
  "manage.selectNone": "Zrušit výběr",
  "manage.selected_one": "Vybráno: {count} · {size}",
  "manage.selected_other": "Vybráno: {count} · {size}",
  "manage.selected_few": "Vybráno: {count} · {size}",
  "manage.selected_many": "Vybráno: {count} · {size}",
  "manage.delete": "Smazat z tohoto zařízení",
  "manage.deleteTitle_one": "Smazat {count} soubor z tohoto zařízení?",
  "manage.deleteTitle_other": "Smazat {count} souborů z tohoto zařízení?",
  "manage.deleteTitle_few": "Smazat {count} soubory z tohoto zařízení?",
  "manage.deleteTitle_many": "Smazat {count} souboru z tohoto zařízení?",
  "manage.deleteBody": "V chatu zůstanou. Když je otevřete, znovu se stáhnou ze serveru Parley.",
  "manage.freeUp": "Uvolnit místo",
  "manage.freeUpTitle": "Uvolnit {size}?",
  "manage.freeUpBody": "Zprávy zůstanou. Fotografie, videa, hlasové zprávy a dokumenty z tohoto chatu opustí toto zařízení a po otevření se stáhnou znovu.",
  "manage.freed": "Uvolněno {size}",
  "manage.pick": "Vybrat: {name}",
  "manage.chatEmpty": "Z tohoto chatu nic v tomto zařízení není",
  "manage.back": "Zpět na Správu úložiště",
  "manage.file": "Soubor",
  "section.payments": "Platby",
  "home.paymentsSub": "Vaše UPI ID pro žádosti o platbu",
  "payments.yourId": "Vaše UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Zadejte UPI ID ve tvaru name@bank.",
  "payments.nameLabel": "Jméno zobrazené plátcům",
  "payments.sealedNote": "Zašifrováno pro vaše vlastní zařízení. Ostatní ho uvidí jen na platebních kartách, které jim pošlete.",
  "payments.saved": "UPI ID uloženo",
  "payments.cantSave": "Toto zařízení ho zatím nemůže uložit. Otevřete Parley na jednom z jiných svých zařízení a zkuste to znovu.",
  "payments.emptyTitle": "Přidejte své UPI ID",
  "payments.emptyBody": "Aby vám lidé mohli zaplatit ze žádosti o platbu ve své vlastní aplikaci UPI. Je zašifrované pro vaše zařízení; ostatní ho uvidí jen na kartách, které jim pošlete.",
  "payments.add": "Přidat UPI ID",
  "payments.change": "Změnit UPI ID",
  "payments.shownAs": "Zobrazuje se jako {name}",
  "payments.idNote": "Žádosti o platbu, které odešlete, nesou toto UPI ID zašifrované v kartě.",
  "payments.showQr": "Zobrazit můj UPI QR",
  "payments.showQrSub": "Kód, který může kdokoli naskenovat a zaplatit vám",
  "payments.qrLabel": "UPI QR kód pro platbu uživateli {name}",
  "payments.qrScan": "Naskenujte v jakékoli aplikaci UPI a zaplaťte",
  "payments.remove": "Odebrat UPI ID",
  "payments.removeTitle": "Odebrat vaše UPI ID?",
  "payments.removeBody": "Odebere se ze všech vašich zařízení. Karty, které jste už odeslali, si UPI ID, které nesou, ponechají.",
  "payments.lockedTitle": "Uloženo na vašich dalších zařízeních",
  "payments.lockedSub": "Zašifrováno tak, aby ho přečetla jen vaše zařízení",
  "payments.lockedNote": "Zobrazí se tady, jakmile mu některé z vašich dalších zařízení s otevřeným Parley pošle klíč.",
  "payments.lockedForm": "Vaše uložené UPI ID je zašifrované pro vaše další zařízení a tady ho zatím nelze přečíst. Otevřete na některém z nich Parley, nebo ho zadejte tady.",
  "payments.howTitle": "Jak platby fungují",
  "payments.how1": "Příloha → Platba v chatu požádá někoho o zaplacení, rozúčtuje účet ve skupině nebo někomu zaplatí. Zaplatit přes UPI otevře vlastní aplikaci UPI plátce s vyplněnou částkou; na počítači zobrazí UPI QR kód k naskenování.",
  "payments.how2": "Parley nepřesouvá peníze a platby nevidí. „Zaplatil(a) jsem“ a „Přijato“ jsou tlačítka, na která lidé na kartě klepnou, takže si jistotu ověřte v aplikaci UPI nebo v bance.",
  "payments.how3": "Karty jsou šifrované end-to-end: server nikdy neuvidí částku, poznámku ani ničí UPI ID.",
  "import.auto": "Každý chat v souboru se importuje najednou. Parley v každém najde vaše jméno.",
  "import.source.whatsapp": "Vyberte exportovaný soubor .zip nebo .txt",
  "import.source.telegram": "Vyberte exportovaný soubor result.json",
  "chatBackup.downloaded": "Staženo",
  "chats.callLogKeep": "Ponechat, dokud nesmažu",
  "chats.callLogKeepSub": "Hovory zůstanou, dokud je nesmažete.",
  "chats.callLogDay": "1 den",
  "chats.callLogDaySub": "Hovory se smažou po jednom dni.",
  "chats.callLogWeek": "1 týden",
  "chats.callLogWeekSub": "Hovory se smažou po týdnu.",
  "chats.callLogQuarter": "3 měsíce",
  "chats.callLogQuarterSub": "Hovory se smažou po třech měsících.",
  "data.downloadAction": "Stáhnout",
  "data.started": "Stahování zahájeno",
  "data.preparing": "Příprava stahování",
  "notify.status": "Stav",
  "notify.statusSub": "Upozornění, když vás někdo zmíní v aktualizaci stavu",
  "notify.outgoingSound": "Zvuk odeslaných zpráv",
  "notify.outgoingSoundSub": "Při odeslání zprávy přehraje tón chatu",
  "security.title": "Zabezpečení",
  "security.notify": "Bezpečnostní upozornění",
  "appearance.themeAuto": "Automaticky",
  "appearance.themeNote": "Automaticky se řídí světlým nebo tmavým nastavením vašeho telefonu.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Když se váš účet přihlásí na novém místě, dostanete upozornění na svých dalších zařízeních.",
  "security.alertTitle": "Nové přihlášení k vašemu účtu",
  "security.alertBody": "{device}. Pokud jste to nebyli vy, odhlaste toto zařízení v Nastavení → Propojená zařízení.",
  "strict.group": "Přísný režim",
  "strict.title": "Přísný režim",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Pro každého, kdo může být terčem: novináře, aktivisty, veřejně známé osoby nebo někoho, kdo je obtěžován.",
  "strict.onNote": "Nastavení, která změnil, jsou po dobu jeho zapnutí zadržena. Po vypnutí se vrátí tak, jak byla.",
  "strict.held": "Toto nastavuje přísný režim. Chcete-li to změnit, vypněte ho.",
  "strict.heldShort": "Vypnuto, dokud je přísný režim zapnutý",
  "strict.askTitle": "Zapnout přísný režim?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Bezpečnostní upozornění zůstanou zapnutá",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Zapnout",
  "strict.turnedOn": "Přísný režim je zapnutý",
  "strict.turnedOff": "Přísný režim je vypnutý. Vaše nastavení jsou zpět tak, jak byla.",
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

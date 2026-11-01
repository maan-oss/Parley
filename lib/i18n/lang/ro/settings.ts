import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ro: Translation<typeof en> = {
  "import.contacts.title": "Contacte dintr-un fișier",
  "import.contacts.text": "Folosește un fișier de contacte (.vcf) de pe telefon, din iCloud sau din Google Contacts.",
  "import.contacts.choose": "Alege un fișier de contacte",
  "import.contacts.count_one": "{count} contact cu număr",
  "import.contacts.count_other": "{count} de contacte cu număr",
  "import.contacts.count_few": "{count} contacte cu număr",
  "import.contacts.find": "Găsește în Parley",
  "import.contacts.error": "Acest fișier nu are contacte cu număr.",
  "import.row.title": "Importă conversații",
  "import.row.sub": "Adu conversații din WhatsApp sau Telegram",
  "import.title": "Conversații importate",
  "import.empty.title": "Nicio conversație importată",
  "import.empty.text": "Conversațiile pe care le imporți sunt criptate integral. Apar pe toate dispozitivele tale, iar Parley nu le poate citi.",
  "import.count_one": "{count} mesaj",
  "import.count_other": "{count} de mesaje",
  "import.count_few": "{count} mesaje",
  "import.files_one": "{count} fișier",
  "import.files_other": "{count} de fișiere",
  "import.files_few": "{count} fișiere",
  "import.choose": "Alege un fișier",
  "import.another": "Alege alt fișier",
  "import.reading": "Se citește fișierul…",
  "import.review.title": "Alege ce să imporți",
  "import.review.text": "Bifează conversațiile pe care vrei să le imporți. Apoi alege-ți numele în fiecare.",
  "import.review.me": "Care nume ești tu?",
  "import.review.notSure": "Nu sunt sigur",
  "import.review.import_one": "Importă {count} conversație",
  "import.review.import_other": "Importă {count} de conversații",
  "import.review.import_few": "Importă {count} conversații",
  "import.review.none": "Alege o conversație",
  "import.saving": "Se importă… {done} din {total}",
  "import.done.title": "Conversații importate",
  "import.done.text": "Sunt aici acum și ajung pe celelalte dispozitive pe măsură ce se sincronizează.",
  "import.missing_one": "{count} fișier nu era în export, așa că nu poate fi afișat.",
  "import.missing_other": "{count} de fișiere nu erau în export, așa că nu pot fi afișate.",
  "import.missing_few": "{count} fișiere nu erau în export, așa că nu pot fi afișate.",
  "import.error.notExport": "Acesta nu este un export din WhatsApp sau Telegram.",
  "import.error.read": "Parley nu a putut citi fișierul.",
  "import.viewer.note": "Criptate integral. Parley nu poate citi aceste conversații, iar ele apar pe toate dispozitivele tale.",
  "import.syncing": "Se trimite pe celelalte dispozitive…",
  "import.media.missing": "Nu este în export",
  "import.media.open": "Deschide",
  "import.remove": "Elimină conversația",
  "import.remove.title": "Elimini această conversație?",
  "import.remove.text": "Se șterge de pe acest dispozitiv și de pe celelalte dispozitive. Fișierul tău de export nu se modifică.",
  "import.remove.confirm": "Elimină",
  "import.how.title": "Cum să exporți",
  "import.how.whatsapp": "În WhatsApp, deschide conversația și alege Exportă conversația. Alege Include fișiere media ca să aduci fotografiile și mesajele vocale, apoi salvează fișierul.",
  "import.how.telegram": "În Telegram Desktop, alege Exportă istoricul conversației și selectează JSON. Apoi alege aici fișierul respectiv.",
  "privacy.messagesQuestion": "Cine vă poate scrie",
  "privacy.messagesNote": "Cei care nu vă pot trimite mesaje sunt informați atunci când încearcă să înceapă o conversație.",
  "privacy.noMessagesSub": "Nimeni nu poate începe o conversație cu dumneavoastră",
  "backup.sub": "Păstrați mesajele într-un fișier pe care îl deschide doar fraza de acces",
  "backup.saveTitle": "Salvați o copie de rezervă",
  "backup.saveBody": "Parley scrie mesajele citite de acest browser într-un singur fișier și îl criptează cu fraza dumneavoastră de acces. Parley nu păstrează fișierul. Dacă pierdeți fraza de acces, copia de rezervă nu mai poate fi deschisă.",
  "backup.passphrase": "Frază de acces",
  "backup.again": "Scrieți-o din nou",
  "backup.save": "Salvați copia de rezervă",
  "backup.saving": "Se creează copia de rezervă…",
  "backup.saved_one": "Am salvat o copie de rezervă pentru {count} mesaj.",
  "backup.saved_other": "Am salvat o copie de rezervă pentru {count} de mesaje.",
  "backup.saved_few": "Am salvat o copie de rezervă pentru {count} mesaje.",
  "backup.restoreTitle": "Restaurați o copie de rezervă",
  "backup.restoreBody": "Alegeți un fișier de copie de rezervă și introduceți fraza de acces. Mesajele revin în acest browser, iar pagina se reîncarcă.",
  "backup.file": "Fișier de copie de rezervă",
  "backup.restore": "Restaurați",
  "backup.restoring": "Se restaurează…",
  "backup.restored_one": "{count} mesaj a fost restaurat. Se reîncarcă…",
  "backup.restored_other": "{count} de mesaje au fost restaurate. Se reîncarcă…",
  "backup.restored_few": "{count} mesaje au fost restaurate. Se reîncarcă…",
  "section.chatBackup": "Copia de rezervă a conversațiilor",
  "chatBackup.row": "Copia de rezervă a conversațiilor",
  "chatBackup.rowOff": "Dezactivată",
  "chatBackup.rowLast": "Ultima copie: {when}",
  "chatBackup.rowNone": "Activată, prima copie nu s-a finalizat",
  "chatBackup.offTitle": "Faceți o copie de rezervă a conversațiilor",
  "chatBackup.offBody": "Recuperați-vă mesajele dacă pierdeți sau schimbați telefonul, fără să aveți nevoie de alt dispozitiv. Doar cheia dumneavoastră de recuperare sau cheia de acces poate deschide copia de rezervă. Parley nu poate.",
  "chatBackup.turnOn": "Activați copia de rezervă",
  "chatBackup.onTitle": "Conversațiile dumneavoastră au copie de rezervă",
  "chatBackup.noneYetTitle": "Copia de rezervă este activată",
  "chatBackup.noneYet": "Prima copie de rezervă nu s-a finalizat încă.",
  "chatBackup.lastBackup": "Ultima copie de rezervă",
  "chatBackup.size": "Dimensiune",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Creată pe acest dispozitiv",
  "chatBackup.madeOn": "Creată pe {device}",
  "chatBackup.otherDevice": "{device} creează copiile dumneavoastră de rezervă. Faceți o copie acum pentru ca ele să se creeze pe acest dispozitiv.",
  "chatBackup.deviceGone": "Dispozitivul care crea copiile de rezervă s-a deconectat. Faceți o copie acum pentru a continua de pe acest dispozitiv.",
  "chatBackup.olderOnServer": "Serverul Parley indică o copie mai veche decât ultima creată de acest dispozitiv, așa că acum este necesară una nouă.",
  "chatBackup.backUpNow": "Faceți copie acum",
  "chatBackup.preparing": "Se criptează mesajele dumneavoastră…",
  "chatBackup.backingUp": "Se creează copia… {percent}",
  "chatBackup.sent": "{size} trimiși, criptați cap-coadă",
  "chatBackup.finishing": "Se finalizează…",
  "chatBackup.doneToast": "Conversațiile dumneavoastră au fost salvate în copia de rezervă.",
  "chatBackup.settings": "Copie de rezervă",
  "chatBackup.frequency": "Copie de rezervă automată",
  "chatBackup.daily": "Zilnic",
  "chatBackup.dailySub": "O dată pe zi, cât timp Parley este deschis",
  "chatBackup.weekly": "Săptămânal",
  "chatBackup.weeklySub": "O dată pe săptămână, cât timp Parley este deschis",
  "chatBackup.monthly": "Lunar",
  "chatBackup.monthlySub": "O dată pe lună, cât timp Parley este deschis",
  "chatBackup.off": "Dezactivată",
  "chatBackup.offSub": "Doar când atingeți Faceți copie acum",
  "chatBackup.videos": "Includeți videoclipurile",
  "chatBackup.videosOn": "Videoclipurile se redau pe un telefon nou",
  "chatBackup.videosOff": "Videoclipurile rămân blocate pe un telefon nou",
  "chatBackup.wifi": "Copie de rezervă doar prin Wi-Fi",
  "chatBackup.wifiOn": "Copiile automate așteaptă conexiunea Wi-Fi",
  "chatBackup.wifiOff": "Copiile automate folosesc și datele mobile",
  "chatBackup.settingsNote": "O copie de rezervă conține textul mesajelor și cheile pentru fotografii, videoclipuri și documente. Fișierele în sine rămân criptate pe serverul Parley, așa că o copie rămâne mică.",
  "chatBackup.protection": "Criptare cap-coadă",
  "chatBackup.byKey": "Protejată cu o cheie de recuperare",
  "chatBackup.byKeySub": "Se deschide cu cheia dumneavoastră de 64 de cifre",
  "chatBackup.byPasskey": "Protejată cu o cheie de acces",
  "chatBackup.byPasskeySub": "Se deschide cu amprenta, fața sau blocarea ecranului",
  "chatBackup.protectionNote": "Parley nu poate deschide copia de rezervă și nu îi poate reseta cheia. Fără cheia sau cheia de acces, copia nu poate fi restaurată.",
  "chatBackup.changeTitle": "Schimbați protecția",
  "chatBackup.changeKey": "Schimbați cheia de recuperare",
  "chatBackup.changeKeySub": "Primiți o cheie nouă. Cea veche nu va mai funcționa.",
  "chatBackup.usePasskey": "Folosiți în schimb o cheie de acces",
  "chatBackup.usePasskeySub": "Deblocați-o cu amprenta, fața sau blocarea ecranului",
  "chatBackup.useKey": "Folosiți în schimb o cheie de recuperare",
  "chatBackup.useKeySub": "O cheie de 64 de cifre care funcționează pe orice telefon",
  "chatBackup.changeNote": "Copia de rezervă este criptată din nou imediat. Vechea protecție încetează să funcționeze după aceea.",
  "chatBackup.restoreRow": "Restaurați din copia de rezervă",
  "chatBackup.restoreRowSub": "Aduceți pe acest dispozitiv mesajele din copia de rezervă",
  "chatBackup.fileGroup": "Fișier de copie de rezervă",
  "chatBackup.fileRow": "Fișier de copie de rezervă",
  "chatBackup.turnOff": "Dezactivați copia de rezervă",
  "chatBackup.turnOffSub": "Șterge copia de rezervă de pe serverul Parley",
  "chatBackup.turnOffTitle": "Dezactivați copia de rezervă a conversațiilor?",
  "chatBackup.turnOffBody": "Copia de rezervă este ștearsă acum de pe serverul Parley. Mesajele de pe dispozitivele dumneavoastră rămân.",
  "chatBackup.turnOffAction": "Dezactivați",
  "chatBackup.turnedOff": "Copia de rezervă a conversațiilor este dezactivată. Copia a fost ștearsă.",
  "chatBackup.protectTitle": "Protejați copia de rezervă",
  "chatBackup.protectBody": "Alegeți ce deschide copia de rezervă. Parley nu o poate deschide și nu o poate reseta pentru dumneavoastră.",
  "chatBackup.passkeyOption": "Cheie de acces",
  "chatBackup.passkeyOptionSub": "Amprenta, fața sau blocarea ecranului. Ideal când cheile de acces vă urmează pe un telefon nou.",
  "chatBackup.passkeyNo": "Acest browser nu poate bloca o copie de rezervă cu o cheie de acces.",
  "chatBackup.keyOption": "Cheie de recuperare de 64 de cifre",
  "chatBackup.keyOptionSub": "Notați-o sau păstrați-o într-un manager de parole. Funcționează pe orice telefon.",
  "chatBackup.recommended": "Recomandat",
  "chatBackup.continue": "Continuați",
  "chatBackup.keyTitle": "Cheia dumneavoastră de recuperare",
  "chatBackup.keyBody": "Notați-o sau salvați-o într-un loc sigur, departe de acest telefon. Veți avea nevoie de ea pentru a restaura conversațiile, iar Parley nu o poate afișa din nou.",
  "chatBackup.keyAria": "Cheie de recuperare, 16 grupuri de câte 4 cifre",
  "chatBackup.copy": "Copiați",
  "chatBackup.copied": "Cheie copiată. Lipiți-o într-un loc sigur.",
  "chatBackup.download": "Salvați ca fișier",
  "chatBackup.saved": "Am salvat-o",
  "chatBackup.group": "Grupul {n}",
  "chatBackup.groupDigits": "Grupul {n}: {digits}",
  "chatBackup.confirmTitle": "Confirmați cheia",
  "chatBackup.confirmBody": "Introduceți grupurile {a} și {b} din cheia de recuperare, ca să fiți sigur că o aveți.",
  "chatBackup.confirmWrong": "Nu se potrivește cu cheia dumneavoastră. Verificați cele două grupuri și încercați din nou.",
  "chatBackup.showAgain": "Afișați cheia",
  "chatBackup.confirm": "Activați copia de rezervă",
  "chatBackup.confirmChange": "Folosiți cheia nouă",
  "chatBackup.passkeyWaiting": "Folosiți cheia de acces pentru a bloca copia de rezervă…",
  "chatBackup.passkeyName": "Copia de rezervă a conversațiilor",
  "chatBackup.keyFileTitle": "Copia de rezervă a conversațiilor Parley: cheia de recuperare pentru @{handle}",
  "chatBackup.keyFileNote": "Păstrați acest lucru într-un loc sigur, departe de telefon. Deschide copia de rezervă a conversațiilor, iar Parley nu o poate reseta.",
  "chatBackup.restoreTitle": "Restaurați conversațiile",
  "chatBackup.restoreFrom": "Copie de rezervă din {when}",
  "chatBackup.restoreSize": "{size}, creată pe {device}",
  "chatBackup.restoreBody": "Introduceți cheia de recuperare pe care ați salvat-o când ați activat copia de rezervă.",
  "chatBackup.restorePasskeyBody": "Această copie de rezervă este blocată cu o cheie de acces. Folosiți-o pentru a restaura conversațiile.",
  "chatBackup.keyLabel": "Cheie de recuperare",
  "chatBackup.keyPlaceholder": "64 de cifre",
  "chatBackup.keyCount": "{count} din 64 de cifre",
  "chatBackup.restore": "Restaurați",
  "chatBackup.restorePasskey": "Restaurați cu cheie de acces",
  "chatBackup.notNow": "Nu acum",
  "chatBackup.checking": "Se verifică cheia…",
  "chatBackup.downloading": "{got} din {total}",
  "chatBackup.restoring": "Se restaurează… {percent}",
  "chatBackup.restoredTitle": "Conversații restaurate",
  "chatBackup.restored_one": "{count} mesaj a revenit din copia de rezervă.",
  "chatBackup.restored_other": "{count} de mesaje au revenit din copia de rezervă.",
  "chatBackup.restored_few": "{count} mesaje au revenit din copia de rezervă.",
  "chatBackup.restoredNone": "Tot ce se afla în copia de rezervă era deja pe acest dispozitiv.",
  "chatBackup.restoredNote": "Un mesaj sosit după {when} afișează „Se așteaptă acest mesaj” până când atingeți Cereți din nou, astfel încât telefonul expeditorului să îl trimită din nou.",
  "chatBackup.close": "Gata",
  "chatBackup.unlockTitle": "Creați copia de pe acest dispozitiv",
  "chatBackup.unlockBody": "Introduceți cheia de recuperare o singură dată, pentru ca acest dispozitiv să poată crea copiile de rezervă.",
  "chatBackup.unlockPasskeyBody": "Folosiți cheia de acces o singură dată, pentru ca acest dispozitiv să poată crea copiile de rezervă.",
  "chatBackup.unlock": "Continuați",
  "chatBackup.unlockPasskey": "Folosiți cheia de acces",
  "chatBackup.offerOther": "Puteți aproba acest dispozitiv și de pe un telefon sau computer conectat.",
  "back": "Înapoi la setări",
  "title": "Setări",
  "section.account": "Cont",
  "section.privacy": "Confidențialitate",
  "section.devices": "Dispozitive conectate",
  "section.chats": "Conversații",
  "section.notifications": "Notificări",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Accesibilitate",
  "section.storage": "Datele dumneavoastră",
  "section.help": "Ajutor și despre",
  "section.notFound": "Negăsit",
  "section.missing": "Această pagină de setări nu există.",
  "appearance.theme": "Temă",
  "appearance.themeLight": "Luminoasă",
  "appearance.themeDark": "Întunecată",
  "appearance.languageHint": "Meniurile și etichetele se schimbă imediat. Mesajele rămân în limba în care au fost scrise.",
  "home.aboutEmpty": "Adăugați o linie despre dumneavoastră",
  "home.accountSub": "Fotografie, nume, nume de utilizator, telefon, parolă, datele dumneavoastră",
  "home.privacySub": "Ultima conectare, fotografia, despre, grupuri, stări, confirmările de citire, persoanele blocate",
  "home.devicesSub": "Unde sunteți conectat, conectați un dispozitiv nou",
  "home.chatsSub": "Conversații noi, arhivă, fișiere media, conversații blocate",
  "home.notificationsSub": "Mesaje, grupuri, apeluri, tonul mesajelor",
  "home.accessibilitySub": "Animații, mărimea textului, contrast",
  "home.helpSub": "Întrebări, comenzi rapide de la tastatură, ce nu face încă Parley",
  "home.signOut": "Deconectați-vă",
  "home.signingOut": "Se deconectează…",
  "home.signOutTitle": "Vă deconectați de la Parley?",
  "home.signOutBody": "Acest browser va uita conversațiile și cheile dumneavoastră. Vă puteți conecta din nou oricând.",
  "home.signOutAction": "Deconectați-vă",
  "home.signedInAs": "Conectat ca {handle}",
  "account.photoUpdated": "Fotografia de profil a fost actualizată",
  "account.photoRemoved": "Fotografia de profil a fost eliminată",
  "account.name": "Nume",
  "account.about": "Despre",
  "account.saveProfile": "Salvați profilul",
  "account.profileSaved": "Profilul a fost salvat",
  "account.saving": "Se salvează…",
  "profile.editName": "Editați numele",
  "profile.editAbout": "Editați rubrica Despre",
  "profile.addAbout": "Adăugați o linie despre dumneavoastră",
  "profile.hint": "Atingeți numele, linia sau bannerul pentru a le schimba.",
  "profile.bannerUpdated": "Bannerul a fost actualizat",
  "profile.bannerRemoved": "Bannerul a fost eliminat",
  "qr.open": "Cod QR",
  "qr.title": "Cod QR",
  "qr.mine": "Codul meu",
  "qr.scan": "Scanați codul",
  "qr.contact": "Contact Parley",
  "qr.codeLabel": "Cod QR pentru a-i trimite un mesaj lui {name} pe Parley",
  "qr.private": "Codul dumneavoastră QR este privat. Oricine cu care îl distribuiți îl poate scana ca să vă trimită mesaje, chiar dacă doar contactele dumneavoastră vă pot scrie.",
  "qr.copyLink": "Copiați linkul",
  "qr.copied": "Linkul a fost copiat",
  "qr.shareText": "Trimiteți-i un mesaj lui {name} pe Parley",
  "qr.reset": "Resetați codul QR",
  "qr.resetTitle": "Resetați codul QR?",
  "qr.resetBody": "Codul QR și linkul actuale nu vor mai funcționa. Oricine le are va avea nevoie de noul dumneavoastră cod.",
  "qr.resetAction": "Resetați",
  "qr.resetDone": "Codul QR a fost resetat",
  "qr.pointCamera": "Îndreptați camera spre un cod QR Parley",
  "qr.scanHint": "Scanați codul QR Parley al cuiva ca să vedeți cine este și să-i trimiteți un mesaj.",
  "qr.fromPhoto": "Scanați dintr-o fotografie",
  "qr.scanAgain": "Scanați din nou",
  "qr.reading": "Se citește fotografia…",
  "bump.open": "Atingere pentru a partaja",
  "bump.title": "Atingere pentru a partaja",
  "bump.listenTitle": "Atingeți telefoanele unul de altul",
  "bump.timeout": "Niciun telefon nu s-a apropiat suficient",
  "bump.again": "Încercați din nou",
  "bump.noSound": "Acest browser nu poate partaja prin sunet",
  "bump.micOff": "Permiteți accesul la microfon ca Parley să funcționeze la atingere",
  "bump.save": "Salvați contactul",
  "bump.notNow": "Nu acum",
  "bump.saved": "Salvat în contactele dumneavoastră",
  "username.title": "Nume de utilizator",
  "username.changed": "Numele dumneavoastră de utilizator este acum {handle}",
  "username.wait": "V-ați schimbat recent numele de utilizator. Îl puteți schimba din nou pe {date}.",
  "username.invalid": "Folosiți între 3 și 24 de litere mici, cifre, puncte sau liniuțe de subliniere.",
  "username.rules": "Între 3 și 24 de litere mici, cifre, puncte sau liniuțe de subliniere. Îl puteți schimba o dată la 14 zile.",
  "username.change": "Schimbați numele de utilizator",
  "phone.title": "Număr de telefon",
  "phone.placeholder": "Opțional, de ex. +40 712 345 678",
  "phone.hint": "Persoanele vă pot găsi după număr când caută pe Parley. Numărul dumneavoastră nu este arătat niciodată în rezultatele căutării.",
  "phone.save": "Salvați numărul",
  "phone.saved": "Numărul de telefon a fost salvat",
  "phone.removed": "Numărul de telefon a fost eliminat",
  "password.title": "Parolă",
  "password.mismatch": "Parolele noi nu coincid.",
  "password.changed": "Parola a fost schimbată. Celelalte dispozitive au fost deconectate.",
  "password.current": "Parola actuală",
  "password.newPlaceholder": "Parola nouă ({min} sau mai multe caractere)",
  "password.new": "Parolă nouă",
  "password.againPlaceholder": "Scrieți din nou parola nouă",
  "password.confirm": "Confirmați parola nouă",
  "password.changing": "Se schimbă…",
  "password.change": "Schimbați parola",
  "twoStep.title": "Verificare în doi pași",
  "passkeys.title": "Chei de acces",
  "passkeys.intro": "Conectați-vă cu amprenta, fața sau blocarea ecranului, în loc de parolă.",
  "passkeys.none": "Încă nu există chei de acces.",
  "passkeys.addedOn": "Adăugată la {date}",
  "passkeys.lastUsed": "Folosită ultima dată la {date}",
  "passkeys.neverUsed": "Nefolosită încă",
  "passkeys.namePlaceholder": "Dați un nume acestei chei de acces",
  "passkeys.add": "Adăugați o cheie de acces",
  "passkeys.remove": "Eliminați",
  "passkeys.removeTitle": "Eliminați această cheie de acces?",
  "passkeys.removeText": "Nu vă mai puteți conecta cu ea.",
  "passkeys.removed": "Cheia de acces a fost eliminată",
  "passkeys.added": "Cheia de acces a fost adăugată",
  "passkeys.unsupported": "Acest browser nu poate folosi chei de acces.",
  "passkeys.defaultName": "Cheie de acces",
  "twoStep.turnedOn": "Verificarea în doi pași este activată",
  "twoStep.turnedOff": "Verificarea în doi pași este dezactivată",
  "twoStep.checking": "Se verifică…",
  "twoStep.onText": "Activată. Conectarea necesită un cod din aplicația de autentificare.",
  "twoStep.yourPassword": "Parola dumneavoastră",
  "twoStep.passwordLabel": "Parola pentru dezactivarea verificării în doi pași",
  "twoStep.turnOff": "Dezactivați",
  "twoStep.turnOffButton": "Dezactivați verificarea în doi pași",
  "twoStep.setupText": "Adăugați această cheie într-o aplicație de autentificare, apoi introduceți codul din șase cifre afișat.",
  "twoStep.copyKey": "Copiați cheia de configurare",
  "twoStep.keyCopied": "Cheia de configurare a fost copiată",
  "twoStep.codePlaceholder": "Cod de 6 cifre",
  "twoStep.codeLabel": "Cod din aplicație",
  "twoStep.turnOn": "Activați",
  "twoStep.offText": "Dezactivată. Adăugați un al doilea pas ca să vă conectați de pe un dispozitiv nou.",
  "twoStep.setUp": "Configurați",
  "recovery.title": "Cod de recuperare",
  "recovery.created": "A fost creat un cod nou de recuperare. Cel vechi nu mai funcționează.",
  "recovery.text": "Folosiți acest cod împreună cu numele de utilizator ca să resetați o parolă uitată. Crearea unui cod nou face ca cel vechi să nu mai funcționeze.",
  "recovery.passwordLabel": "Parola pentru crearea unui cod nou de recuperare",
  "recovery.createCode": "Creați un cod nou",
  "recovery.createNew": "Creați un cod nou de recuperare",
  "recovery.sheetTitle": "Noul dumneavoastră cod de recuperare",
  "recovery.sheetText": "Notați-l și păstrați-l într-un loc sigur. Nu va mai fi afișat.",
  "recovery.saved": "L-am salvat",
  "data.download": "Descărcați datele",
  "data.downloadSub": "Un fișier ZIP cu conversațiile, apelurile, stările, setările și fișierele media",
  "deleteAccount.row": "Ștergeți contul",
  "deleteAccount.rowSub": "Elimină profilul, conversațiile începute și datele dumneavoastră",
  "deleteAccount.title": "Ștergeți contul?",
  "deleteAccount.body": "Nu se poate anula. Părăsiți fiecare grup, mesajele dumneavoastră sunt eliminate din conversații, iar contactele dumneavoastră văd „Cont șters” în locul dumneavoastră.",
  "deleteAccount.name": "Cont șters",
  "deleteAccount.passwordLabel": "Parola pentru ștergerea contului",
  "deleteAccount.keep": "Păstrați contul",
  "deleteAccount.deleting": "Se șterge…",
  "visibility.everyone": "Toată lumea",
  "visibility.contacts": "Contactele mele",
  "visibility.nobody": "Nimeni",
  "privacy.lastSeen": "Ultima dată online",
  "privacy.lastSeenQuestion": "Cine poate vedea când ați fost online ultima dată",
  "privacy.lastSeenNote": "Dacă alegeți Nimeni, nici dumneavoastră nu veți vedea ultima dată online a celorlalți.",
  "privacy.photo": "Fotografia de profil",
  "privacy.photoQuestion": "Cine vă poate vedea fotografia de profil",
  "privacy.about": "Despre",
  "privacy.aboutQuestion": "Cine vă poate vedea rubrica Despre",
  "privacy.groups": "Grupuri",
  "privacy.groupsQuestion": "Cine vă poate adăuga în grupuri",
  "privacy.groupsNote": "Cei care nu vă pot adăuga vă pot trimite în schimb un link pentru a se alătura.",
  "privacy.calls": "Apeluri",
  "privacy.callFiltering": "Apeluri de la persoane necunoscute",
  "privacy.callFilteringNote": "Apelurile de la contactele dumneavoastră sună întotdeauna.",
  "privacy.filterNever": "Sună ca de obicei",
  "privacy.filterNeverSub": "Apelurile de la oricine vă poate suna sună normal.",
  "privacy.filterAsk": "Întrebați de ce sună",
  "privacy.filterAskSub": "Aceștia spun cine sunt și de ce sună înainte ca apelul să sune.",
  "privacy.silenceCalls": "Dezactivați sunetul apelurilor necunoscute",
  "privacy.silenceCallsSub": "Nu sună și apar ca apeluri pierdute.",
  "privacy.protectIp": "Protejați adresa IP în apeluri",
  "privacy.protectIpSub": "Apelurile trec prin releul Parley, așa că adresa dumneavoastră IP rămâne ascunsă.",
  "privacy.cameraEffects": "Permiteți efectele camerei",
  "privacy.cameraEffectsSub": "Filtre și fundaluri în apelurile video.",
  "privacy.messages": "Mesaje",
  "privacy.readReceipts": "Confirmări de citire",
  "privacy.readReceiptsSub": "Bife albastre când ați citit un mesaj",
  "privacy.typing": "Indicator de scriere",
  "privacy.typingSub": "Lăsați persoanele să vadă când scrieți",
  "privacy.blocked": "Blocate ({count})",
  "privacy.noneBlocked": "Nu este blocat nimeni",
  "privacy.unknownPerson": "Persoană necunoscută",
  "privacy.unblocked": "Deblocat",
  "devices.title": "Folosiți Parley pe alt browser",
  "devices.text": "Afișați un cod aici, scanați-l sau scrieți-l acolo, apoi permiteți. Nu este nevoie de parolă pe noul browser.",
  "devices.signedIn": "Conectat",
  "devices.thisDevice": "{device} · acest dispozitiv",
  "devices.activeNow": "Activ acum · din {since}",
  "devices.lastActive": "Ultima activitate {when} · din {since}",
  "devices.signOut": "Deconectați {device}",
  "devices.signedOut": "Ați fost deconectat de pe acel dispozitiv",
  "devices.othersTitle": "Deconectați celelalte dispozitive?",
  "devices.othersBody": "Peste tot, în afară de acest dispozitiv, va trebui să vă conectați din nou.",
  "devices.othersAction": "Deconectați celelalte",
  "devices.othersDone": "Celelalte dispozitive au fost deconectate",
  "devices.signOutAll": "Deconectați-vă de pe toate celelalte dispozitive",
  "devices.label": "{browser} pe {os}",
  "devices.browser": "Browser", // en
  "devices.unknownOs": "Dispozitiv necunoscut",
  "timer.off": "Dezactivat",
  "timer.offSub": "Mesajele rămân până le șterge cineva",
  "timer.24h": "24 de ore",
  "timer.24hSub": "Mesajele dispar după o zi",
  "timer.7d": "7 zile",
  "timer.7dSub": "Mesajele dispar după o săptămână",
  "timer.90d": "90 de zile",
  "timer.90dSub": "Mesajele dispar după trei luni",
  "chats.display": "Afișare",
  "chats.enterSends": "Enter trimite",
  "chats.enterSendsSub": "Pe desktop: Enter trimite, Shift+Enter adaugă o linie",
  "chats.listOpensOn": "Lista de conversații se deschide la",
  "chats.newChats": "Conversații noi",
  "chats.timer": "Mesaje cu dispariție implicită",
  "chats.timerOffSub": "Dezactivat. Conversațiile noi își păstrează mesajele",
  "chats.timerOn": "Conversațiile noi încep cu {length}",
  "chats.timerOff": "Conversațiile noi își păstrează mesajele",
  "chats.timerNote": "Fiecare conversație își poate schimba propriul temporizator din ecranul de informații.",
  "chats.archive": "Arhivă",
  "chats.keepArchived": "Păstrați conversațiile arhivate",
  "chats.keepArchivedOn": "Mesajele noi nu le dezarhivează",
  "chats.keepArchivedOff": "Mesajele noi le aduc înapoi",
  "chats.showUpdates": "Afișează actualizările",
  "chats.showUpdatesOn": "Actualizările apar în lista ta de conversații",
  "chats.showUpdatesOff": "Actualizările sunt ascunse din lista ta de conversații",
  "chats.links": "Linkuri",
  "chats.linkPreviews": "Previzualizări de linkuri",
  "chats.linkPreviewsOn": "Carduri pentru linkurile web din conversații",
  "chats.linkPreviewsOff": "Fără carduri, iar pentru linkurile pe care le trimiteți nu se preia nimic",
  "chats.voiceTranscripts": "Transcrierile mesajelor vocale",
  "chats.voiceTranscriptsOn": "Mesajele vocale primesc o versiune scrisă, trimisă împreună cu ele.",
  "chats.voiceTranscriptsOff": "Mesajele vocale sunt trimise fără o versiune scrisă.",
  "chats.voiceTranscriptsNote": "Chrome și Edge trimit sunetul către serviciul lor de recunoaștere vocală. Alte browsere nu trimit text.",
  "chats.linkPreviewsNote": "Serverul Parley preia o singură dată fiecare link pentru a crea cardul.",
  "chats.history": "Istoric",
  "chats.clearAll": "Goliți toate conversațiile",
  "chats.clearAllSub": "Goliți fiecare conversație. Conversațiile rămân în lista dumneavoastră.",
  "chats.clearAllTitle": "Goliți toate conversațiile?",
  "chats.clearAllBody": "Fiecare mesaj este eliminat din conversațiile dumneavoastră. Grupurile și contactele rămân.",
  "chats.clearAllAction": "Goliți tot",
  "chats.cleared": "Toate conversațiile au fost golite",
  "locked.count_one": "{count} conversație, deschisă cu PIN-ul dumneavoastră",
  "locked.count_other": "{count} de conversații, deschise cu PIN-ul dumneavoastră",
  "locked.count_few": "{count} conversații, deschise cu PIN-ul dumneavoastră",
  "locked.none": "Nicio conversație blocată momentan",
  "locked.start": "Blocați o conversație din ecranul ei de informații ca să începeți",
  "locked.show": "Afișare în lista de conversații",
  "locked.showOn": "Un rând în partea de sus a Conversațiilor",
  "locked.showOff": "Deschideți-le doar de aici",
  "locked.showLabel": "Afișați conversațiile blocate în lista de conversații",
  "locked.changePin": "Schimbați PIN-ul",
  "locked.changePinSub": "PIN-ul care deschide fiecare conversație blocată",
  "locked.turnOff": "Dezactivați blocarea conversațiilor",
  "locked.turnOffSub": "Deblocați fiecare conversație și uitați PIN-ul",
  "locked.note": "Blocarea conversațiilor ascunde conversațiile de pe ecranele dumneavoastră, iar notificările lor nu afișează nume sau text. Conversațiile blocate sunt criptate cap-coadă ca orice altă conversație; PIN-ul doar le ascunde pe acest dispozitiv.",
  "locked.currentPin": "Introduceți PIN-ul actual",
  "locked.currentPinHint": "Cel pe care îl folosiți pentru a deschide conversațiile blocate.",
  "locked.newPin": "Alegeți un PIN nou",
  "locked.newPinHint": "Între 4 și 6 cifre.",
  "locked.newPinAgain": "Scrieți din nou PIN-ul nou",
  "locked.pinChanged": "PIN-ul a fost schimbat",
  "locked.turnOffHint": "Fiecare conversație blocată revine în Conversații, iar PIN-ul este uitat.",
  "locked.turnedOff": "Blocarea conversațiilor este dezactivată. Conversațiile blocate au revenit în Conversații.",
  "notify.desktopOn": "Alertele de pe desktop sunt active",
  "notify.stayOff": "Alertele rămân dezactivate",
  "notify.pushOn": "Notificările sunt active pentru acest browser",
  "notify.pushOff": "Notificările sunt dezactivate pentru acest browser",
  "notify.closedOn": "Active pentru acest browser, chiar și când Parley este închis",
  "notify.closedOff": "Primiți mesaje și apeluri pe acest browser când Parley este închis",
  "notify.testAlert": "Trimite o alertă de test",
  "notify.testAlertSub": "Trimite câte una pe fiecare dintre dispozitivele tale",
  "notify.testAlertOff": "Activează mai întâi alertele de mai sus",
  "notify.testAlertSend": "Trimite",
  "notify.testSent": "Alerta de test a fost trimisă. Ar trebui să ajungă în câteva secunde.",
  "notify.testNone": "Niciun dispozitiv nu este configurat pentru alerte încă.",
  "notify.testBody": "Alertele funcționează pe acest dispozitiv.",
  "notify.blocked": "Blocate în setările site-urilor din browser",
  "notify.closedUnsupported": "Acest browser nu poate afișa alerte când Parley este închis",
  "notify.messages": "Mesaje",
  "notify.messagesSub": "Mesaje noi în conversațiile private",
  "notify.groups": "Grupuri",
  "notify.groupsSub": "Mesaje noi în grupuri și în anunțuri",
  "notify.calls": "Apeluri",
  "notify.callsSub": "Apeluri vocale și video primite",
  "clockOff": "Ceasul dispozitivului dvs. are o diferență de {minutes} minute, așa că orele mesajelor pe care le trimiteți pot fi greșite. Activați data și ora automate din setările dispozitivului.",
  "appLock.title": "Blocarea aplicației",
  "appLock.note": "Cere un PIN pentru a deschide Parley pe acest dispozitiv. Nu este blocarea telefonului dvs. Se păstrează doar pe acest dispozitiv și blochează ecranul; conversațiile rămân neschimbate.",
  "appLock.onSub": "Activat. Parley cere PIN-ul după ce ați fost plecat un timp",
  "appLock.offSub": "Dezactivat. Parley se deschide fără PIN",
  "appLock.setTitle": "Activați blocarea aplicației",
  "appLock.turnOn": "Activați",
  "appLock.on": "Blocarea aplicației este activată",
  "appLock.off": "Blocarea aplicației este dezactivată",
  "appLock.change": "Schimbați PIN-ul",
  "appLock.changeSub": "Alegeți un nou PIN pentru blocarea aplicației",
  "appLock.changed": "PIN-ul blocării aplicației a fost schimbat",
  "appLock.turnOff": "Dezactivați blocarea aplicației",
  "appLock.offHint": "Introduceți PIN-ul blocării aplicației pentru a o dezactiva",
  "appLock.after": "Blocați după",
  "appLock.now": "Imediat",
  "appLock.oneMinute": "1 minut de absență",
  "appLock.fiveMinutes": "5 minute de absență",
  "appLock.newPin": "PIN nou",
  "appLock.newPinHint": "4 până la 6 cifre",
  "appLock.again": "Introduceți-l din nou",
  "appLock.currentPin": "PIN-ul actual",
  "appLock.currentPinHint": "PIN-ul pe care îl folosiți acum",
  "appLock.enter": "Introduceți PIN-ul",
  "appLock.lockedHint": "4 până la 6 cifre",
  "appLock.lockedTitle": "Parley este blocat",
  "appLock.lockedSub": "Introduceți PIN-ul blocării aplicației pentru a-l deschide",
  "appLock.unlock": "Deblocați",
  "appLock.biometric": "Deblocați cu amprenta sau fața",
  "appLock.useBiometric": "Folosiți amprenta sau fața",
  "appLock.biometricReason": "Deblocați Parley",
  "import.media.clear": "Goliți fișierele media",
  "import.media.clearTitle": "Ștergi fișierele media de pe toate dispozitivele tale?",
  "import.media.clearText": "Fotografiile, videoclipurile și fișierele din această conversație vor fi șterse de pe toate dispozitivele tale. Mesajele rămân.",
  "import.media.clearConfirm": "Goliți fișierele media",
  "import.media.cleared": "Fișiere media șterse",
  "chats.callLog": "Istoric apeluri",
  "chats.fullQuality": "Trimite fotografiile în calitate maximă",
  "chats.fullQualitySub": "Fotografiile își păstrează dimensiunea și detaliile",
  "chats.callLogOff": "Istoricul apelurilor se păstrează până când este șters",
  "chats.callLogOn": "Jurnalele de apeluri se șterg după {length}",
  "chats.callLogNote": "Apelurile mai vechi sunt șterse automat.",
  "notify.reactions": "Reacții",
  "notify.reactionsSub": "Când cineva reacționează la mesajul dvs.",
  "notify.previews": "Afișați previzualizările",
  "notify.previewsSub": "Afișați textul mesajelor noi în alertă",
  "notify.sounds": "Sunete",
  "notify.soundsSub": "Un sunet la fiecare alertă",
  "notify.permGranted": "Active cât timp Parley este deschis într-o altă filă",
  "notify.permUnsupported": "Nu este acceptat în acest browser",
  "notify.permDefault": "Permiteți ca alertele să apară când sunteți în altă parte",
  "notify.desktop": "Alerte pe desktop",
  "notify.allow": "Permiteți",
  "notify.on": "Activat",
  "notify.off": "Dezactivat",
  "notify.closed": "Alerte când Parley este închis",
  "notify.sendFor": "Trimiteți-mi alerte pentru",
  "notify.tone": "Tonul mesajelor",
  "notify.play": "Redați {tone}",
  "notify.toneOn": "Se redă când sosește un mesaj cât timp Parley este deschis, dacă conversația nu este pe ecran sau silențioasă.",
  "notify.toneOff": "Sunetele sunt dezactivate, așa că mesajele sosesc în liniște. Activați Sunetele mai sus ca să auziți acest ton.",
  "notify.footer": "Alertele de pe desktop apar cât timp Parley este deschis într-o filă din fundal. Alertele când Parley este închis se setează pentru fiecare browser. Pe iPhone și iPad, adăugați mai întâi Parley pe ecranul de pornire, apoi activați-le acolo.",
  "tone.glass": "Sticlă",
  "tone.glassHint": "Două atingeri luminoase",
  "tone.pop": "Pop", // en
  "tone.popHint": "Un bip scurt, ascendent",
  "tone.chime": "Clopoțel",
  "tone.chimeHint": "Trei note ascendente",
  "tone.drop": "Picătură",
  "tone.dropHint": "O picătură de apă care cade",
  "tone.silent": "Silențios",
  "tone.silentHint": "Fără sunet",
  "storage.saved": "Salvat pentru contul dumneavoastră",
  "storage.chats": "Conversații",
  "storage.texts": "Mesaje text",
  "storage.media": "Fotografii, mesaje vocale și autocolante",
  "storage.documents": "Documente",
  "storage.none": "Niciunul",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Stări",
  "storage.statusesValue": "{mine} ale dumneavoastră · {others} de la alții",
  "storage.calls": "Intrări în jurnalul de apeluri",
  "storage.note": "Conversațiile se află pe serverul Parley, așa că fiecare dispozitiv pe care vă conectați le afișează.",
  "storage.sent": "Trimise",
  "storage.received": "Primite",
  "storage.mediaSent": "Fotografii, videoclipuri, mesaje vocale și fișiere trimise",
  "storage.mediaReceived": "Fotografii, videoclipuri, mesaje vocale și fișiere primite",
  "storage.lessData": "Folosește mai puține date pentru apeluri",
  "storage.lessDataOn": "Calitate mai mică, mai puține date",
  "storage.lessDataOff": "Calitate maximă",
  "storage.lessDataNote": "Reduce calitatea apelurilor pentru ca acestea să folosească mai puține date mobile.",
  "storage.usage": "Utilizarea rețelei",
  "storage.usageNote": "Contorizat din {date}. Apelurile nu sunt incluse.",
  "storage.resetUsage": "Resetați statisticile",
  "storage.power": "Economisire energie",
  "storage.powerOff": "Dezactivat",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automat",
  "storage.powerNote": "Oprește majoritatea animațiilor și a imaginilor pentru ca Parley să consume mai puțină baterie.",
  "storage.powerAutoNote": "Se activează singur cât timp bateria este sub {percent} și nu se încarcă.",
  "storage.powerAutoNow": "Activat acum: bateria este la {percent}.",
  "storage.powerAutoUnknown": "Acest browser nu indică nivelul bateriei, așa că opțiunea Automat rămâne dezactivată aici.",
  "a11y.motion": "Animații și contrast",
  "a11y.reduceMotion": "Reduceți animațiile",
  "a11y.reduceMotionSub": "Dezactivează majoritatea animațiilor",
  "a11y.highContrast": "Contrast ridicat",
  "a11y.highContrastSub": "Margini și text mai accentuate",
  "a11y.textSize": "Mărimea textului",
  "a11y.sizeDefault": "Implicită",
  "a11y.sizeLarger": "Mai mare",
  "a11y.sizeLargest": "Cea mai mare",
  "a11y.textNote": "Textul crește în toată aplicația.",
  "help.setupSub": "Numele și fotografia dumneavoastră, conversațiile de adus și notificările",
  "help.shortcutsSub": "Căutare, conversație nouă, arhivate, trimitere",
  "help.questions": "Întrebări frecvente",
  "help.q1": "Cum găsesc pe cineva?",
  "help.a1": "Atingeți butonul de scriere din Conversații și căutați după nume, nume de utilizator sau număr de telefon. Cineva apare doar dacă are un cont Parley.",
  "help.q2": "Cum încep un grup?",
  "help.a2": "Atingeți butonul de scriere, alegeți Grup nou, selectați persoanele, apoi dați-i un nume.",
  "help.q3": "Ce sunt comunitățile?",
  "help.a3": "O comunitate are un canal de anunțuri în care postează doar administratorii ei, plus orice grupuri pornite de membrii săi. Alăturați-vă uneia din secțiunea Comunități.",
  "help.q4": "Cum funcționează apelurile programate?",
  "help.a4": "Deschideți Apeluri și atingeți Programați sau atingeți Programați în informațiile unei persoane. Alegeți cu cine, ziua și ora. Parley vă amintește cu cinci minute înainte, iar apelul începe de pe cardul lui din secțiunea Programate.",
  "help.q5": "Cum funcționează apelurile de grup?",
  "help.a5": "Atingeți butonul de apel într-un grup. Un apel vocal sau video îi sună pe toți cei din grup care sunt disponibili; un chat vocal nu sună pe nimeni, iar ceilalți intră când doresc. Oricine din grup poate intra într-un apel în desfășurare din bannerul din partea de sus a conversației. Până la 64 persoane.",
  "help.q6": "Cum ascund o conversație?",
  "help.a6": "Deschideți ecranul ei de informații și activați Blocarea conversației. Conversația trece în Conversații blocate, din partea de sus a Conversațiilor, care se deschide cu PIN-ul dumneavoastră.",
  "help.version": "Parley {version}", // en
  "home.pick": "Alegeți o secțiune ca să vedeți și să modificați setările ei.",
  "chats.theme": "Tema conversației",
  "wallpaper.plain": "Simplă",
  "wallpaper.photo": "Fotografia dumneavoastră",
  "wallpaper.upload": "Încărcați o fotografie",
  "wallpaper.change": "Schimbați fotografia",
  "wallpaper.uploading": "Se încarcă fotografia…",
  "wallpaper.photoSet": "Fotografia a fost setată ca temă a conversației",
  "wallpaper.photoRemoved": "Fotografia a fost eliminată",
  "wallpaper.remove": "Eliminați fotografia",
  "privacy.seen": "Ce văd ceilalți",
  "privacy.seenNote": "Contactele mele sunt persoanele cu care ați conversat sau pe care le-ați sunat.",
  "privacy.everyoneSub": "Oricine este pe Parley",
  "privacy.contactsSub": "Persoane cu care ați vorbit sau ați sunat",
  "privacy.hiddenSub": "Ascuns pentru toată lumea",
  "privacy.noAddSub": "Nimeni nu vă poate adăuga",
  "privacy.photoNote": "Persoanele care nu vă pot vedea fotografia văd inițialele dumneavoastră.",
  "privacy.blockedTitle": "Blocate",
  "privacy.blockedNote": "Persoanele blocate nu vă pot trimite mesaje, nu vă pot suna și nu vă pot vedea profilul.",
  "privacy.howToBlock": "Pentru a bloca pe cineva, deschideți informațiile conversației cu acea persoană.",
  "privacy.unblock": "Deblocați",
  "privacy.unblockName": "Deblocați pe {name}",
  "notify.style": "Stilul alertelor",
  "home.invite": "Invită un prieten",
  "home.inviteSub": "Trimite cuiva linkul către Parley",
  "home.inviteText": "Alătură-te mie pe Parley",
  "help.feedbackSub": "Spune echipei ce funcționează și ce nu",
  "help.privacy": "Politica de confidențialitate",
  "help.privacySub": "Cum tratează Parley datele tale",
  "section.manageStorage": "Gestionați spațiul de stocare",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Dacă este dezactivat, fotografiile sunt micșorate înainte de a fi trimise.",
  "storage.device": "Pe acest dispozitiv",
  "storage.manage": "Gestionați spațiul de stocare",
  "storage.manageSub": "{size} de fișiere media pe acest dispozitiv",
  "storage.manageSubNone": "Încă nu există fișiere media păstrate pe acest dispozitiv",
  "storage.network": "Rețea",
  "autoDownload.title": "Descărcare automată a fișierelor media",
  "autoDownload.mobile": "Când folosiți date mobile",
  "autoDownload.wifi": "Când sunteți conectat la Wi-Fi",
  "autoDownload.none": "Niciun fișier media",
  "autoDownload.all": "Toate fișierele media",
  "autoDownload.photos": "Fotografii",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videoclipuri",
  "autoDownload.documents": "Documente",
  "autoDownload.audioSub": "Mesaje vocale și fișiere audio",
  "autoDownload.documentsSub": "Sunt păstrate pe acest dispozitiv, așa că se deschid imediat",
  "autoDownload.note": "Fișierele dumneavoastră media se afișează întotdeauna. Computerele sunt considerate întotdeauna Wi-Fi.",
  "autoDownload.sheetNote": "Ce este bifat se descarcă singur pe această rețea. Restul așteaptă o atingere.",
  "quality.title": "Calitatea încărcării fișierelor media",
  "quality.row": "Fotografii și videoclipuri",
  "quality.standard": "Calitate standard",
  "quality.standardSub": "Mai mic și mai rapid de trimis, ideal pe date mobile",
  "quality.hd": "Calitate HD",
  "quality.hdSub": "Mai clar și de aproximativ patru ori mai mare",
  "quality.note": "Fiecare fotografie și videoclip poate fi totuși trimis altfel: atingeți HD înainte de trimitere.",
  "manage.onDevice": "Fișiere media de pe acest dispozitiv",
  "manage.legendMedia": "Fișiere media",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Spațiul de stocare pe care acest browser îl oferă Parley: {media} de fișiere media, {other} de alte date, {free} spațiu liber",
  "manage.honest": "Ștergerea de aici eliberează spațiu doar pe acest dispozitiv. Fișierele se descarcă din nou când le deschideți.",
  "manage.review": "Revizuiți și ștergeți elemente",
  "manage.large": "Mai mari de 5 MB",
  "manage.chats": "Conversații",
  "manage.statuses": "Actualizări de stare",
  "manage.other": "Other media",
  "manage.otherSub": "Din conversații pe care acest browser nu le-a deschis recent",
  "manage.count_one": "{count} fișier · {size}",
  "manage.count_other": "{count} de fișiere · {size}",
  "manage.count_few": "{count} fișiere · {size}",
  "manage.files_one": "{count} fișier",
  "manage.files_other": "{count} de fișiere",
  "manage.files_few": "{count} fișiere",
  "manage.emptyTitle": "Încă nu este păstrat nimic aici",
  "manage.emptyText": "Fișierele media pe care le deschideți sunt păstrate pe acest dispozitiv, așa că nu se descarcă de două ori.",
  "manage.sort": "Sortare",
  "manage.largest": "Cele mai mari",
  "manage.newest": "Cele mai noi",
  "manage.selectAll": "Selectați tot",
  "manage.selectNone": "Nu selectați nimic",
  "manage.selected_one": "{count} selectat · {size}",
  "manage.selected_other": "{count} selectate · {size}",
  "manage.selected_few": "{count} selectate · {size}",
  "manage.delete": "Ștergeți de pe acest dispozitiv",
  "manage.deleteTitle_one": "Ștergeți {count} fișier de pe acest dispozitiv?",
  "manage.deleteTitle_other": "Ștergeți {count} de fișiere de pe acest dispozitiv?",
  "manage.deleteTitle_few": "Ștergeți {count} fișiere de pe acest dispozitiv?",
  "manage.deleteBody": "Rămân în conversație. Se descarcă din nou de pe serverul Parley când le deschideți.",
  "manage.freeUp": "Eliberați spațiu",
  "manage.freeUpTitle": "Eliberați {size}?",
  "manage.freeUpBody": "Mesajele rămân. Fotografiile, videoclipurile, mesajele vocale și documentele din această conversație părăsesc acest dispozitiv și se descarcă din nou când le deschideți.",
  "manage.freed": "Au fost eliberați {size}",
  "manage.pick": "Selectați {name}",
  "manage.chatEmpty": "Nimic din această conversație nu se află pe acest dispozitiv",
  "manage.back": "Înapoi la Gestionați spațiul de stocare",
  "manage.file": "Fișier",
  "section.payments": "Plăți",
  "home.paymentsSub": "ID-ul dumneavoastră UPI pentru cereri de plată",
  "payments.yourId": "ID-ul dumneavoastră UPI",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "numeledvs@banca",
  "payments.idInvalid": "Introduceți un ID UPI de forma nume@banca.",
  "payments.nameLabel": "Numele afișat plătitorilor",
  "payments.sealedNote": "Sigilat pentru propriile dumneavoastră dispozitive. Ceilalți îl văd doar pe cardurile de plată pe care le trimiteți.",
  "payments.saved": "ID UPI salvat",
  "payments.cantSave": "Acest dispozitiv nu îl poate salva încă. Deschideți Parley pe unul dintre celelalte dispozitive ale dumneavoastră, apoi încercați din nou.",
  "payments.emptyTitle": "Adăugați ID-ul dumneavoastră UPI",
  "payments.emptyBody": "Astfel, oamenii vă pot plăti dintr-o cerere de plată, în propria aplicație UPI. Este sigilat pentru dispozitivele dumneavoastră; ceilalți îl văd doar pe cardurile pe care le trimiteți.",
  "payments.add": "Adăugați ID UPI",
  "payments.change": "Schimbați ID-ul UPI",
  "payments.shownAs": "Afișat ca {name}",
  "payments.idNote": "Cererile de plată pe care le trimiteți conțin acest ID UPI, sigilat în card.",
  "payments.showQr": "Afișați codul meu QR UPI",
  "payments.showQrSub": "Un cod pe care oricine îl poate scana pentru a vă plăti",
  "payments.qrLabel": "Cod QR UPI pentru a plăti {name}",
  "payments.qrScan": "Scanați cu orice aplicație UPI pentru a plăti",
  "payments.remove": "Eliminați ID-ul UPI",
  "payments.removeTitle": "Eliminați ID-ul dumneavoastră UPI?",
  "payments.removeBody": "Este eliminat de pe toate dispozitivele dumneavoastră. Cardurile pe care le-ați trimis deja păstrează ID-ul UPI pe care îl conțin.",
  "payments.lockedTitle": "Salvat pe celelalte dispozitive ale dumneavoastră",
  "payments.lockedSub": "Sigilat astfel încât doar dispozitivele dumneavoastră să îl poată citi",
  "payments.lockedNote": "Apare aici după ce unul dintre celelalte dispozitive ale dumneavoastră, cu Parley deschis, trimite cheia către acesta.",
  "payments.lockedForm": "ID-ul UPI salvat este sigilat pentru celelalte dispozitive ale dumneavoastră și nu poate fi citit încă aici. Deschideți Parley pe unul dintre ele sau scrieți-l aici.",
  "payments.howTitle": "Cum funcționează plățile",
  "payments.how1": "Atașați → Plată într-o conversație cere cuiva să vă plătească, împarte o notă de plată într-un grup sau plătește pe cineva. Plătiți cu UPI deschide propria aplicație UPI a plătitorului, cu suma completată; pe computer afișează un cod QR UPI de scanat.",
  "payments.how2": "Parley nu mută bani și nu poate vedea plățile. „Am plătit” și „Primit” sunt ceea ce apasă oamenii pe card, așa că verificați aplicația UPI sau banca pentru a fi sigur.",
  "payments.how3": "Cardurile sunt criptate cap-coadă: serverul nu vede niciodată suma, nota sau ID-ul UPI al cuiva.",
  "import.auto": "Fiecare conversație din fișier este importată imediat. Parley vă găsește numele în fiecare.",
  "import.source.whatsapp": "Alegeți fișierul .zip sau .txt exportat",
  "import.source.telegram": "Alegeți fișierul result.json exportat",
  "chatBackup.downloaded": "Descărcat",
  "chats.callLogKeep": "Păstrați până la ștergere",
  "chats.callLogKeepSub": "Apelurile rămân până când le ștergeți.",
  "chats.callLogDay": "1 zi",
  "chats.callLogDaySub": "Apelurile sunt șterse după o zi.",
  "chats.callLogWeek": "1 săptămână",
  "chats.callLogWeekSub": "Apelurile sunt șterse după o săptămână.",
  "chats.callLogQuarter": "3 luni",
  "chats.callLogQuarterSub": "Apelurile sunt șterse după trei luni.",
  "data.downloadAction": "Descărcați",
  "data.started": "Descărcarea a început",
  "data.preparing": "Se pregătește descărcarea",
  "notify.status": "Stare",
  "notify.statusSub": "Alerte atunci când cineva vă menționează într-o actualizare de stare",
  "notify.outgoingSound": "Sunet pentru mesajele trimise",
  "notify.outgoingSoundSub": "Redă tonul conversației atunci când trimiteți un mesaj",
  "security.title": "Securitate",
  "security.notify": "Notificări de securitate",
  "appearance.themeAuto": "Automată",
  "appearance.themeNote": "Opțiunea Automată urmează setarea de temă luminoasă sau întunecată a telefonului.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Primiți o alertă pe celelalte dispozitive atunci când contul dumneavoastră se conectează dintr-un loc nou.",
  "security.alertTitle": "Conectare nouă la contul dumneavoastră",
  "security.alertBody": "{device}. Dacă nu ați fost dumneavoastră, deconectați-l din Setări → Dispozitive conectate.",
  "strict.group": "Mod strict",
  "strict.title": "Mod strict",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Pentru oricine poate fi vizat: jurnaliști, activiști, personalități publice sau cineva care este hărțuit.",
  "strict.onNote": "Setările pe care le-a modificat rămân blocate cât timp este activ. Dezactivarea modului le readuce la cum erau.",
  "strict.held": "Modul strict stabilește această setare. Dezactivați-l pentru a o schimba.",
  "strict.heldShort": "Dezactivat cât timp modul strict este activ",
  "strict.askTitle": "Activați modul strict?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Notificările de securitate rămân active",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Activați",
  "strict.turnedOn": "Modul strict este activ",
  "strict.turnedOff": "Modul strict este dezactivat. Setările dumneavoastră au revenit la cum erau.",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fi: Translation<typeof en> = {
  "import.contacts.title": "Yhteystiedot tiedostosta",
  "import.contacts.text": "Käytä yhteystiedostoa (.vcf) puhelimestasi, iCloudista tai Google Contactsista.",
  "import.contacts.choose": "Valitse yhteystiedosto",
  "import.contacts.count_one": "{count} yhteystieto, jolla on numero",
  "import.contacts.count_other": "{count} yhteystietoa, joilla on numero",
  "import.contacts.find": "Etsi Parleysta",
  "import.contacts.error": "Tässä tiedostossa ei ole yhteystietoja, joilla on numero.",
  "import.row.title": "Tuo keskusteluja",
  "import.row.sub": "Tuo keskusteluja WhatsAppista tai Telegramista",
  "import.title": "Tuodut keskustelut",
  "import.empty.title": "Ei tuotuja keskusteluja",
  "import.empty.text": "Tuomasi keskustelut on salattu päästä päähän. Ne näkyvät kaikilla laitteillasi, eikä Parley voi lukea niitä.",
  "import.count_one": "{count} viesti",
  "import.count_other": "{count} viestiä",
  "import.files_one": "{count} tiedosto",
  "import.files_other": "{count} tiedostoa",
  "import.choose": "Valitse tiedosto",
  "import.another": "Valitse toinen tiedosto",
  "import.reading": "Luetaan tiedostoa…",
  "import.review.title": "Valitse, mitä tuodaan",
  "import.review.text": "Valitse keskustelut, jotka haluat tuoda. Valitse sitten omat nimesi kustakin.",
  "import.review.me": "Mikä nimistä on sinun?",
  "import.review.notSure": "En ole varma",
  "import.review.import_one": "Tuo {count} keskustelu",
  "import.review.import_other": "Tuo {count} keskustelua",
  "import.review.none": "Valitse keskustelu",
  "import.saving": "Tuodaan… {done} / {total}",
  "import.done.title": "Keskustelut tuotu",
  "import.done.text": "Ne ovat nyt täällä, ja ne siirtyvät muille laitteillesi synkronoinnin myötä.",
  "import.missing_one": "{count} tiedostoa ei ollut viennissä, joten sitä ei voi näyttää.",
  "import.missing_other": "{count} tiedostoa ei ollut viennissä, joten niitä ei voi näyttää.",
  "import.error.notExport": "Tämä ei ole WhatsAppin tai Telegramin vienti.",
  "import.error.read": "Parley ei pystynyt lukemaan tätä tiedostoa.",
  "import.viewer.note": "Salattu päästä päähän. Parley ei voi lukea näitä keskusteluja, ja ne näkyvät kaikilla laitteillasi.",
  "import.syncing": "Lähetetään muille laitteillesi…",
  "import.media.missing": "Ei viennissä",
  "import.media.open": "Avaa",
  "import.remove": "Poista keskustelu",
  "import.remove.title": "Poistetaanko tämä keskustelu?",
  "import.remove.text": "Se poistetaan tältä laitteelta ja muilta laitteiltasi. Vientitiedostosi ei muutu.",
  "import.remove.confirm": "Poista",
  "import.how.title": "Näin viet",
  "import.how.whatsapp": "Avaa keskustelu WhatsAppissa ja valitse Vie keskustelu. Valitse Sisällytä media tuodaksesi kuvat ja ääniviestit, ja tallenna tiedosto.",
  "import.how.telegram": "Valitse Telegram Desktopissa Vie keskusteluhistoria ja valitse JSON. Valitse sitten tämä tiedosto täältä.",
  "privacy.messagesQuestion": "Kuka voi lähettää teille viestejä",
  "privacy.messagesNote": "Henkilölle, joka ei voi lähettää teille viestejä, kerrotaan siitä, kun hän yrittää aloittaa keskustelun.",
  "privacy.noMessagesSub": "Kukaan ei voi aloittaa keskustelua kanssanne",
  "backup.sub": "Säilytä viestinne tiedostossa, jonka vain salalauseenne avaa",
  "backup.saveTitle": "Tallenna varmuuskopio",
  "backup.saveBody": "Parley kirjoittaa tähän selaimeen luetut viestit yhteen tiedostoon ja salaa sen salalauseellanne. Parley ei säilytä tiedostoa. Jos unohdatte salalauseen, varmuuskopiota ei voi avata.",
  "backup.passphrase": "Salalause",
  "backup.again": "Kirjoita uudelleen",
  "backup.save": "Tallenna varmuuskopio",
  "backup.saving": "Luodaan varmuuskopiota…",
  "backup.saved_one": "Varmuuskopio tallennettu: {count} viesti.",
  "backup.saved_other": "Varmuuskopio tallennettu: {count} viestiä.",
  "backup.restoreTitle": "Palauta varmuuskopio",
  "backup.restoreBody": "Valitse varmuuskopiotiedosto ja kirjoita sen salalause. Viestit palautuvat tähän selaimeen, ja sivu latautuu uudelleen.",
  "backup.file": "Varmuuskopiotiedosto",
  "backup.restore": "Palauta",
  "backup.restoring": "Palautetaan…",
  "backup.restored_one": "Palautettu {count} viesti. Ladataan uudelleen…",
  "backup.restored_other": "Palautettu {count} viestiä. Ladataan uudelleen…",
  "section.chatBackup": "Keskustelujen varmuuskopio",
  "chatBackup.row": "Keskustelujen varmuuskopio",
  "chatBackup.rowOff": "Pois",
  "chatBackup.rowLast": "Viimeisin varmuuskopio: {when}",
  "chatBackup.rowNone": "Päällä, ensimmäinen varmuuskopio ei ole valmis",
  "chatBackup.offTitle": "Varmuuskopioi keskustelunne",
  "chatBackup.offBody": "Saatte viestinne takaisin, jos hukkaatte tai vaihdatte puhelimen, eikä toista laitetta tarvita. Vain palautusavaimenne tai pääsyavaimenne voi avata varmuuskopion. Parley ei voi.",
  "chatBackup.turnOn": "Ota varmuuskopiointi käyttöön",
  "chatBackup.onTitle": "Keskustelunne on varmuuskopioitu",
  "chatBackup.noneYetTitle": "Varmuuskopiointi on päällä",
  "chatBackup.noneYet": "Ensimmäinen varmuuskopio ei ole vielä valmis.",
  "chatBackup.lastBackup": "Viimeisin varmuuskopio",
  "chatBackup.size": "Koko",
  "chatBackup.when": "{day} klo {time}",
  "chatBackup.madeHere": "Tehty tällä laitteella",
  "chatBackup.madeOn": "Tehty laitteella {device}",
  "chatBackup.otherDevice": "Laite {device} tekee varmuuskopionne. Varmuuskopioi nyt, jos haluatte tehdä ne tällä laitteella.",
  "chatBackup.deviceGone": "Varmuuskopionne tehnyt laite on kirjautunut ulos. Varmuuskopioi nyt jatkaaksenne tältä laitteelta.",
  "chatBackup.olderOnServer": "Parleyn palvelimella on vanhempi varmuuskopio kuin tämän laitteen viimeisin, joten uusi on nyt tarpeen.",
  "chatBackup.backUpNow": "Varmuuskopioi nyt",
  "chatBackup.preparing": "Salataan viestejänne…",
  "chatBackup.backingUp": "Varmuuskopioidaan… {percent}",
  "chatBackup.sent": "{size} lähetetty, salattu päästä päähän",
  "chatBackup.finishing": "Viimeistellään…",
  "chatBackup.doneToast": "Keskustelunne on varmuuskopioitu.",
  "chatBackup.settings": "Varmuuskopiointi",
  "chatBackup.frequency": "Varmuuskopioi automaattisesti",
  "chatBackup.daily": "Päivittäin",
  "chatBackup.dailySub": "Kerran päivässä Parleyn ollessa auki",
  "chatBackup.weekly": "Viikoittain",
  "chatBackup.weeklySub": "Kerran viikossa Parleyn ollessa auki",
  "chatBackup.monthly": "Kuukausittain",
  "chatBackup.monthlySub": "Kerran kuukaudessa Parleyn ollessa auki",
  "chatBackup.off": "Pois",
  "chatBackup.offSub": "Vain kun napautatte Varmuuskopioi nyt",
  "chatBackup.videos": "Sisällytä videot",
  "chatBackup.videosOn": "Videot toistuvat uudella puhelimella",
  "chatBackup.videosOff": "Videot pysyvät lukittuina uudella puhelimella",
  "chatBackup.wifi": "Varmuuskopioi vain Wi-Fillä",
  "chatBackup.wifiOn": "Automaattiset varmuuskopiot odottavat Wi-Fi-yhteyttä",
  "chatBackup.wifiOff": "Automaattiset varmuuskopiot käyttävät myös mobiilidataa",
  "chatBackup.settingsNote": "Varmuuskopio sisältää viestienne tekstit sekä kuvienne, videoidenne ja asiakirjojenne avaimet. Itse tiedostot pysyvät salattuina Parleyn palvelimella, joten varmuuskopio pysyy pienenä.",
  "chatBackup.protection": "Päästä päähän -salaus",
  "chatBackup.byKey": "Suojattu palautusavaimella",
  "chatBackup.byKeySub": "64-numeroinen avaimenne avaa sen",
  "chatBackup.byPasskey": "Suojattu pääsyavaimella",
  "chatBackup.byPasskeySub": "Sormenjälkenne, kasvonne tai näytön lukitus avaa sen",
  "chatBackup.protectionNote": "Parley ei voi avata varmuuskopiotanne eikä nollata sen avainta. Ilman avaintanne tai pääsyavaintanne varmuuskopiota ei voi palauttaa.",
  "chatBackup.changeTitle": "Muuta suojausta",
  "chatBackup.changeKey": "Vaihda palautusavain",
  "chatBackup.changeKeySub": "Hanki uusi avain. Vanha lakkaa toimimasta.",
  "chatBackup.usePasskey": "Käytä sen sijaan pääsyavainta",
  "chatBackup.usePasskeySub": "Avaa se sormenjäljellä, kasvoilla tai näytön lukituksella",
  "chatBackup.useKey": "Käytä sen sijaan palautusavainta",
  "chatBackup.useKeySub": "64-numeroinen avain, joka toimii millä tahansa puhelimella",
  "chatBackup.changeNote": "Varmuuskopionne salataan heti uudelleen. Vanha suojaus lakkaa toimimasta, kun se on tehty.",
  "chatBackup.restoreRow": "Palauta varmuuskopiosta",
  "chatBackup.restoreRowSub": "Tuo viestit varmuuskopiostanne takaisin tälle laitteelle",
  "chatBackup.fileGroup": "Varmuuskopiotiedosto",
  "chatBackup.fileRow": "Varmuuskopiotiedosto",
  "chatBackup.turnOff": "Poista varmuuskopiointi käytöstä",
  "chatBackup.turnOffSub": "Poistaa varmuuskopionne Parleyn palvelimelta",
  "chatBackup.turnOffTitle": "Poistetaanko keskustelujen varmuuskopiointi käytöstä?",
  "chatBackup.turnOffBody": "Varmuuskopionne poistetaan Parleyn palvelimelta nyt. Laitteillanne olevat viestit säilyvät.",
  "chatBackup.turnOffAction": "Poista käytöstä",
  "chatBackup.turnedOff": "Keskustelujen varmuuskopiointi on pois päältä. Varmuuskopionne poistettiin.",
  "chatBackup.protectTitle": "Suojaa varmuuskopionne",
  "chatBackup.protectBody": "Valitse, mikä avaa varmuuskopionne. Parley ei voi avata sitä eikä nollata sitä teidän puolestanne.",
  "chatBackup.passkeyOption": "Pääsyavain",
  "chatBackup.passkeyOptionSub": "Sormenjälkenne, kasvonne tai näytön lukitus. Paras, kun pääsyavaimenne siirtyvät mukananne uuteen puhelimeen.",
  "chatBackup.passkeyNo": "Tämä selain ei voi lukita varmuuskopiota pääsyavaimella.",
  "chatBackup.keyOption": "64-numeroinen palautusavain",
  "chatBackup.keyOptionSub": "Kirjoita se muistiin tai säilytä salasanahallinnassa. Toimii millä tahansa puhelimella.",
  "chatBackup.recommended": "Suositeltu",
  "chatBackup.continue": "Jatka",
  "chatBackup.keyTitle": "Palautusavaimenne",
  "chatBackup.keyBody": "Kirjoita se muistiin tai tallenna turvalliseen paikkaan kauas tästä puhelimesta. Tarvitsette sitä keskustelujenne palauttamiseen, eikä Parley voi näyttää sitä uudelleen.",
  "chatBackup.keyAria": "Palautusavain, 16 ryhmää, joissa kussakin 4 numeroa",
  "chatBackup.copy": "Kopioi",
  "chatBackup.copied": "Avain kopioitu. Liitä se turvalliseen paikkaan.",
  "chatBackup.download": "Tallenna tiedostona",
  "chatBackup.saved": "Olen tallentanut sen",
  "chatBackup.group": "Ryhmä {n}",
  "chatBackup.groupDigits": "Ryhmä {n}: {digits}",
  "chatBackup.confirmTitle": "Vahvista avaimenne",
  "chatBackup.confirmBody": "Kirjoita palautusavaimenne ryhmät {a} ja {b}, jotta tiedämme teillä olevan sen.",
  "chatBackup.confirmWrong": "Se ei vastaa avaintanne. Tarkista nämä kaksi ryhmää ja yritä uudelleen.",
  "chatBackup.showAgain": "Näytä avain",
  "chatBackup.confirm": "Ota varmuuskopiointi käyttöön",
  "chatBackup.confirmChange": "Käytä uutta avainta",
  "chatBackup.passkeyWaiting": "Lukitse varmuuskopio pääsyavaimellanne…",
  "chatBackup.passkeyName": "Keskustelujen varmuuskopio",
  "chatBackup.keyFileTitle": "Parleyn keskustelujen varmuuskopio: palautusavain käyttäjälle @{handle}",
  "chatBackup.keyFileNote": "Säilytä tätä turvallisessa paikassa kaukana puhelimestanne. Se avaa keskustelujenne varmuuskopion, eikä Parley voi nollata sitä.",
  "chatBackup.restoreTitle": "Palauta keskustelunne",
  "chatBackup.restoreFrom": "Varmuuskopio ajalta {when}",
  "chatBackup.restoreSize": "{size}, tehty laitteella {device}",
  "chatBackup.restoreBody": "Syötä palautusavain, jonka tallensitte ottaessanne varmuuskopioinnin käyttöön.",
  "chatBackup.restorePasskeyBody": "Tämä varmuuskopio on lukittu pääsyavaimella. Palauta keskustelunne sillä.",
  "chatBackup.keyLabel": "Palautusavain",
  "chatBackup.keyPlaceholder": "64 numeroa",
  "chatBackup.keyCount": "{count}/64 numeroa",
  "chatBackup.restore": "Palauta",
  "chatBackup.restorePasskey": "Palauta pääsyavaimella",
  "chatBackup.notNow": "Ei nyt",
  "chatBackup.checking": "Tarkistetaan avaintanne…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "Palautetaan… {percent}",
  "chatBackup.restoredTitle": "Keskustelut palautettu",
  "chatBackup.restored_one": "{count} viesti palautui varmuuskopiostanne.",
  "chatBackup.restored_other": "{count} viestiä palautui varmuuskopiostanne.",
  "chatBackup.restoredNone": "Kaikki varmuuskopiossanne oleva oli jo tällä laitteella.",
  "chatBackup.restoredNote": "Viesti, joka saapui {when} jälkeen, näyttää tekstin ”Odotetaan tätä viestiä”, kunnes napautatte Pyydä uudelleen, jolloin lähettäjän puhelin lähettää sen uudelleen.",
  "chatBackup.close": "Valmis",
  "chatBackup.unlockTitle": "Varmuuskopioi tältä laitteelta",
  "chatBackup.unlockBody": "Syötä palautusavaimenne kerran, jotta tämä laite voi tehdä varmuuskopionne.",
  "chatBackup.unlockPasskeyBody": "Käytä pääsyavaintanne kerran, jotta tämä laite voi tehdä varmuuskopionne.",
  "chatBackup.unlock": "Jatka",
  "chatBackup.unlockPasskey": "Käytä pääsyavainta",
  "chatBackup.offerOther": "Voitte myös hyväksyä tämän laitteen puhelimella tai tietokoneella, jolla olette kirjautuneena sisään.",
  "back": "Takaisin asetuksiin",
  "title": "Asetukset",
  "section.account": "Tili",
  "section.privacy": "Tietosuoja",
  "section.devices": "Linkitetyt laitteet",
  "section.chats": "Keskustelut",
  "section.notifications": "Ilmoitukset",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Saavutettavuus",
  "section.storage": "Tietonne",
  "section.help": "Ohje ja tietoja",
  "section.notFound": "Ei löytynyt",
  "section.missing": "Tätä asetussivua ei ole olemassa.",
  "appearance.theme": "Teema",
  "appearance.themeLight": "Vaalea",
  "appearance.themeDark": "Tumma",
  "appearance.languageHint": "Valikot ja tekstit vaihtuvat heti. Viestit säilyvät kielellä, jolla ne kirjoitettiin.",
  "home.aboutEmpty": "Lisää tietoja itsestänne",
  "home.accountSub": "Kuva, nimi, käyttäjätunnus, puhelinnumero, salasana, tietonne",
  "home.privacySub": "Viimeksi nähty, kuva, tiedot, ryhmät, tila, lukukuittaukset, estetyt henkilöt",
  "home.devicesSub": "Missä olette kirjautuneet sisään, linkitä uusi laite",
  "home.chatsSub": "Uudet keskustelut, arkisto, media, lukitut keskustelut",
  "home.notificationsSub": "Viestit, ryhmät, puhelut, viestiääni",
  "home.accessibilitySub": "Liike, tekstin koko, kontrasti",
  "home.helpSub": "Kysymyksiä, pikanäppäimiä, mitä Parley ei vielä tee",
  "home.signOut": "Kirjaudu ulos",
  "home.signingOut": "Kirjaudutaan ulos…",
  "home.signOutTitle": "Kirjaudutaanko Parleysta ulos?",
  "home.signOutBody": "Tämä selain unohtaa keskustelunne ja avaimenne. Voitte kirjautua uudelleen milloin tahansa.",
  "home.signOutAction": "Kirjaudu ulos",
  "home.signedInAs": "Kirjautunut nimellä {handle}",
  "account.photoUpdated": "Profiilikuva päivitetty",
  "account.photoRemoved": "Profiilikuva poistettu",
  "account.name": "Nimi",
  "account.about": "Tietoja",
  "account.saveProfile": "Tallenna profiili",
  "account.profileSaved": "Profiili tallennettu",
  "account.saving": "Tallennetaan…",
  "profile.editName": "Muokkaa nimeä",
  "profile.editAbout": "Muokkaa tietoja",
  "profile.addAbout": "Lisää rivi itsestänne",
  "profile.hint": "Napauta nimeänne, riviänne tai bannerinne muuttaaksenne sitä.",
  "profile.bannerUpdated": "Banneri päivitetty",
  "profile.bannerRemoved": "Banneri poistettu",
  "qr.open": "QR-koodi",
  "qr.title": "QR-koodi",
  "qr.mine": "Oma koodi",
  "qr.scan": "Skannaa koodi",
  "qr.contact": "Parley-yhteystieto",
  "qr.codeLabel": "QR-koodi, jolla voi lähettää viestin henkilölle {name} Parleyssa",
  "qr.private": "QR-koodinne on yksityinen. Kuka tahansa, jolle jaatte sen, voi skannata sen ja lähettää teille viestin, vaikka muuten vain yhteystietonne voisivat lähettää teille viestejä.",
  "qr.copyLink": "Kopioi linkki",
  "qr.copied": "Linkki kopioitu",
  "qr.shareText": "Lähetä viesti henkilölle {name} Parleyssa",
  "qr.reset": "Nollaa QR-koodi",
  "qr.resetTitle": "Nollataanko QR-koodinne?",
  "qr.resetBody": "Nykyinen QR-koodinne ja linkkinne lakkaavat toimimasta. Kaikki, joilla ne ovat, tarvitsevat uuden koodinne.",
  "qr.resetAction": "Nollaa",
  "qr.resetDone": "QR-koodi nollattu",
  "qr.pointCamera": "Osoita kamera Parleyn QR-koodiin",
  "qr.scanHint": "Skannatkaa jonkun Parley-QR-koodi nähdäksenne, kuka hän on, ja lähettääksenne hänelle viestin.",
  "qr.fromPhoto": "Skannaa kuvasta",
  "qr.scanAgain": "Skannaa uudelleen",
  "qr.reading": "Luetaan kuvaa…",
  "bump.open": "Törmäytä jakaaksenne",
  "bump.title": "Törmäytä jakaaksenne",
  "bump.listenTitle": "Kosketa puhelimia toisiinsa",
  "bump.timeout": "Mikään puhelin ei tullut tarpeeksi lähelle",
  "bump.again": "Yritä uudelleen",
  "bump.noSound": "Tämä selain ei voi jakaa äänen avulla",
  "bump.micOff": "Salli mikrofonin käyttö, jotta Parley voi käyttää törmäytystä",
  "bump.save": "Tallenna yhteystieto",
  "bump.notNow": "Ei nyt",
  "bump.saved": "Tallennettu yhteystietoihinne",
  "username.title": "Käyttäjätunnus",
  "username.changed": "Käyttäjätunnuksenne on nyt {handle}",
  "username.wait": "Vaihditte käyttäjätunnustanne äskettäin. Voitte vaihtaa sen uudelleen {date}.",
  "username.invalid": "Käytä 3–24 pienaakkosta, numeroa, pistettä tai alaviivaa.",
  "username.rules": "3–24 pienaakkosta, numeroa, pistettä tai alaviivaa. Voitte vaihtaa käyttäjätunnuksen kerran 14 päivässä.",
  "username.change": "Vaihda käyttäjätunnus",
  "phone.title": "Puhelinnumero",
  "phone.placeholder": "Valinnainen, esim. +358 40 000 0000",
  "phone.hint": "Ihmiset voivat löytää teidät numerollanne, kun he hakevat Parleysta. Numeronne ei näy kenellekään hakutuloksissa.",
  "phone.save": "Tallenna numero",
  "phone.saved": "Puhelinnumero tallennettu",
  "phone.removed": "Puhelinnumero poistettu",
  "password.title": "Salasana",
  "password.mismatch": "Uudet salasanat eivät täsmää.",
  "password.changed": "Salasana vaihdettu. Muut laitteet kirjattiin ulos.",
  "password.current": "Nykyinen salasana",
  "password.newPlaceholder": "Uusi salasana (vähintään {min} merkkiä)",
  "password.new": "Uusi salasana",
  "password.againPlaceholder": "Kirjoita uusi salasana uudelleen",
  "password.confirm": "Vahvista uusi salasana",
  "password.changing": "Vaihdetaan…",
  "password.change": "Vaihda salasana",
  "twoStep.title": "Kaksivaiheinen vahvistus",
  "passkeys.title": "Pääsyavaimet",
  "passkeys.intro": "Kirjaudu sisään sormenjäljellä, kasvoilla tai näytön lukituksella salasanan sijaan.",
  "passkeys.none": "Ei vielä pääsyavaimia.",
  "passkeys.addedOn": "Lisätty {date}",
  "passkeys.lastUsed": "Viimeksi käytetty {date}",
  "passkeys.neverUsed": "Ei vielä käytetty",
  "passkeys.namePlaceholder": "Nimeä tämä pääsyavain",
  "passkeys.add": "Lisää pääsyavain",
  "passkeys.remove": "Poista",
  "passkeys.removeTitle": "Poistetaanko tämä pääsyavain?",
  "passkeys.removeText": "Ette voi enää kirjautua sisään sillä.",
  "passkeys.removed": "Pääsyavain poistettu",
  "passkeys.added": "Pääsyavain lisätty",
  "passkeys.unsupported": "Tämä selain ei voi käyttää pääsyavaimia.",
  "passkeys.defaultName": "Pääsyavain",
  "twoStep.turnedOn": "Kaksivaiheinen vahvistus on päällä",
  "twoStep.turnedOff": "Kaksivaiheinen vahvistus on pois päältä",
  "twoStep.checking": "Tarkistetaan…",
  "twoStep.onText": "Päällä. Sisäänkirjautuminen vaatii koodin todennussovelluksestanne.",
  "twoStep.yourPassword": "Salasananne",
  "twoStep.passwordLabel": "Salasana kaksivaiheisen vahvistuksen poistamiseen",
  "twoStep.turnOff": "Poista käytöstä",
  "twoStep.turnOffButton": "Poista kaksivaiheinen vahvistus käytöstä",
  "twoStep.setupText": "Lisää tämä avain todennussovellukseen ja kirjoita sitten sen näyttämä kuusinumeroinen koodi.",
  "twoStep.copyKey": "Kopioi asetusavain",
  "twoStep.keyCopied": "Asetusavain kopioitu",
  "twoStep.codePlaceholder": "6-numeroinen koodi",
  "twoStep.codeLabel": "Koodi sovelluksestanne",
  "twoStep.turnOn": "Ota käyttöön",
  "twoStep.offText": "Pois päältä. Lisää toinen vaihe, jotta voitte kirjautua sisään uudelta laitteelta.",
  "twoStep.setUp": "Ota käyttöön",
  "recovery.title": "Palautuskoodi",
  "recovery.created": "Uusi palautuskoodi luotu. Vanha ei enää toimi.",
  "recovery.text": "Käytä tätä koodia käyttäjätunnuksenne kanssa palauttaaksenne unohtuneen salasanan. Uuden koodin luominen tekee vanhasta koodista käyttökelvottoman.",
  "recovery.passwordLabel": "Salasana uuden palautuskoodin luomiseen",
  "recovery.createCode": "Luo uusi koodi",
  "recovery.createNew": "Luo uusi palautuskoodi",
  "recovery.sheetTitle": "Uusi palautuskoodinne",
  "recovery.sheetText": "Kirjoita tämä muistiin ja säilytä se turvallisessa paikassa. Sitä ei näytetä uudelleen.",
  "recovery.saved": "Olen tallentanut sen",
  "data.download": "Lataa tietoni",
  "data.downloadSub": "ZIP-tiedosto keskusteluistanne, puheluistanne, tiloistanne, asetuksistanne ja mediastanne",
  "deleteAccount.row": "Poista tili",
  "deleteAccount.rowSub": "Poistaa profiilinne, aloittamanne keskustelut ja tietonne",
  "deleteAccount.title": "Poistetaanko tilinne?",
  "deleteAccount.body": "Tätä ei voi perua. Poistutte jokaisesta ryhmästä, viestinne poistetaan keskusteluista, ja yhteystietonne näkevät teidän paikallanne ”Poistettu tili”.",
  "deleteAccount.name": "Poistettu tili",
  "deleteAccount.passwordLabel": "Salasana tilin poistamiseen",
  "deleteAccount.keep": "Säilytä tili",
  "deleteAccount.deleting": "Poistetaan…",
  "visibility.everyone": "Kaikki",
  "visibility.contacts": "Omat yhteystiedot",
  "visibility.nobody": "Ei kukaan",
  "privacy.lastSeen": "Viimeksi verkossa",
  "privacy.lastSeenQuestion": "Kuka voi nähdä, milloin olitte viimeksi verkossa",
  "privacy.lastSeenNote": "Jos valitsette Ei kukaan, ette myöskään näe muiden viimeksi nähty -aikoja.",
  "privacy.photo": "Profiilikuva",
  "privacy.photoQuestion": "Kuka voi nähdä profiilikuvanne",
  "privacy.about": "Tietoja",
  "privacy.aboutQuestion": "Kuka voi nähdä tietoriviänne",
  "privacy.groups": "Ryhmät",
  "privacy.groupsQuestion": "Kuka voi lisätä teidät ryhmiin",
  "privacy.groupsNote": "Ne, jotka eivät voi lisätä teitä, voivat lähettää teille sen sijaan liittymislinkin.",
  "privacy.calls": "Puhelut",
  "privacy.callFiltering": "Puhelut tuntemattomilta",
  "privacy.callFilteringNote": "Yhteystietojenne puhelut soivat aina.",
  "privacy.filterNever": "Soi tavalliseen tapaan",
  "privacy.filterNeverSub": "Kaikkien, jotka voivat soittaa teille, puhelut soivat.",
  "privacy.filterAsk": "Kysy, miksi he soittavat",
  "privacy.filterAskSub": "He kertovat, keitä ovat ja miksi soittavat, ennen kuin puhelu soi.",
  "privacy.silenceCalls": "Hiljennä tuntemattomat soittajat",
  "privacy.silenceCallsSub": "Ne eivät soi, ja ne näkyvät vastaamattomina puheluina.",
  "privacy.protectIp": "Suojaa IP-osoite puheluissa",
  "privacy.protectIpSub": "Puhelut kulkevat Parleyn välityspalvelimen kautta, joten IP-osoitteenne pysyy piilossa.",
  "privacy.cameraEffects": "Salli kameratehosteet",
  "privacy.cameraEffectsSub": "Suodattimet ja taustat videopuheluissa.",
  "privacy.messages": "Viestit",
  "privacy.readReceipts": "Lukukuittaukset",
  "privacy.readReceiptsSub": "Siniset raksit, kun olette lukeneet viestin",
  "privacy.typing": "Kirjoitusilmaisin",
  "privacy.typingSub": "Anna ihmisten nähdä, kun kirjoitatte",
  "privacy.blocked": "Estetyt ({count})",
  "privacy.noneBlocked": "Ketään ei ole estetty",
  "privacy.unknownPerson": "Tuntematon henkilö",
  "privacy.unblocked": "Esto poistettu",
  "devices.title": "Käytä Parleyä toisessa selaimessa",
  "devices.text": "Näytä koodi tässä, skannaa tai kirjoita se siellä ja salli se. Uudessa selaimessa ei tarvita salasanaa.",
  "devices.signedIn": "Kirjautunut sisään",
  "devices.thisDevice": "{device} · tämä laite",
  "devices.activeNow": "Aktiivinen nyt · kirjautunut {since}",
  "devices.lastActive": "Viimeksi aktiivinen {when} · kirjautunut {since}",
  "devices.signOut": "Kirjaa ulos: {device}",
  "devices.signedOut": "Laite kirjattu ulos",
  "devices.othersTitle": "Kirjataanko muut laitteet ulos?",
  "devices.othersBody": "Kaikki muut paitsi tämä laite joutuvat kirjautumaan uudelleen sisään.",
  "devices.othersAction": "Kirjaa muut ulos",
  "devices.othersDone": "Muut laitteet kirjattu ulos",
  "devices.signOutAll": "Kirjaa kaikki muut laitteet ulos",
  "devices.label": "{browser}, {os}",
  "devices.browser": "Selain",
  "devices.unknownOs": "Tuntematon laite",
  "timer.off": "Pois",
  "timer.offSub": "Viestit säilyvät, kunnes joku poistaa ne",
  "timer.24h": "24 tuntia",
  "timer.24hSub": "Viestit katoavat päivän kuluttua",
  "timer.7d": "7 päivää",
  "timer.7dSub": "Viestit katoavat viikon kuluttua",
  "timer.90d": "90 päivää",
  "timer.90dSub": "Viestit katoavat kolmen kuukauden kuluttua",
  "chats.display": "Näyttö",
  "chats.enterSends": "Enter lähettää",
  "chats.enterSendsSub": "Tietokoneella: Enter lähettää, Shift+Enter lisää rivin",
  "chats.listOpensOn": "Keskustelulista avautuu",
  "chats.newChats": "Uudet keskustelut",
  "chats.timer": "Oletusarvoiset katoavat viestit",
  "chats.timerOffSub": "Pois. Uudet keskustelut säilyttävät viestinsä",
  "chats.timerOn": "Uudet keskustelut alkavat: {length}",
  "chats.timerOff": "Uudet keskustelut säilyttävät viestinsä",
  "chats.timerNote": "Jokainen keskustelu voi muuttaa oman ajastimensa tietonäkymästä.",
  "chats.archive": "Arkisto",
  "chats.keepArchived": "Pidä keskustelut arkistoituina",
  "chats.keepArchivedOn": "Uudet viestit eivät palauta niitä",
  "chats.keepArchivedOff": "Uudet viestit palauttavat ne",
  "chats.showUpdates": "Näytä päivitykset",
  "chats.showUpdatesOn": "Päivitykset näkyvät keskusteluluettelossa",
  "chats.showUpdatesOff": "Päivitykset on piilotettu keskusteluluettelosta",
  "chats.links": "Linkit",
  "chats.linkPreviews": "Linkkien esikatselut",
  "chats.linkPreviewsOn": "Kortit verkkolinkeille keskusteluissa",
  "chats.linkPreviewsOff": "Ei kortteja, eikä lähettämillenne linkeille haeta mitään",
  "chats.voiceTranscripts": "Ääniviestien litteroinnit",
  "chats.voiceTranscriptsOn": "Ääniviesteihin lisätään kirjoitettu versio, joka lähetetään niiden mukana.",
  "chats.voiceTranscriptsOff": "Ääniviestit lähetetään ilman kirjoitettua versiota.",
  "chats.voiceTranscriptsNote": "Chrome ja Edge lähettävät äänen omaan puhepalveluunsa. Muut selaimet eivät lähetä tekstiä.",
  "chats.linkPreviewsNote": "Parleyn palvelin hakee kunkin linkin kerran luodakseen sen kortin.",
  "chats.history": "Historia",
  "chats.clearAll": "Tyhjennä kaikki keskustelut",
  "chats.clearAllSub": "Tyhjentää jokaisen keskustelun. Keskustelut pysyvät listallanne.",
  "chats.clearAllTitle": "Tyhjennetäänkö kaikki keskustelut?",
  "chats.clearAllBody": "Jokainen viesti poistetaan keskusteluistanne. Ryhmät ja yhteystiedot pysyvät.",
  "chats.clearAllAction": "Tyhjennä kaikki",
  "chats.cleared": "Kaikki keskustelut tyhjennetty",
  "locked.count_one": "{count} keskustelu, avataan PIN-koodilla",
  "locked.count_other": "{count} keskustelua, avataan PIN-koodilla",
  "locked.none": "Ei lukittuja keskusteluja juuri nyt",
  "locked.start": "Aloita lukitsemalla keskustelu sen tietonäkymästä",
  "locked.show": "Näytä keskusteluluettelossa",
  "locked.showOn": "Rivi Keskustelujen yläosassa",
  "locked.showOff": "Avaa ne vain täältä",
  "locked.showLabel": "Näytä lukitut keskustelut keskusteluluettelossa",
  "locked.changePin": "Vaihda PIN-koodi",
  "locked.changePinSub": "PIN-koodi, joka avaa kaikki lukitut keskustelut",
  "locked.turnOff": "Poista keskustelujen lukitus käytöstä",
  "locked.turnOffSub": "Avaa kaikki keskustelut ja unohtaa PIN-koodin",
  "locked.note": "Keskustelun lukitus pitää keskustelut piilossa näytöiltänne, eikä niiden ilmoituksissa näy nimiä eikä tekstiä. Lukitut keskustelut on salattu päästä päähän kuten kaikki muutkin keskustelut; PIN-koodi vain piilottaa ne tällä laitteella.",
  "locked.currentPin": "Kirjoita nykyinen PIN-koodinne",
  "locked.currentPinHint": "Se, jolla avaatte lukitut keskustelut.",
  "locked.newPin": "Valitse uusi PIN-koodi",
  "locked.newPinHint": "4–6 numeroa.",
  "locked.newPinAgain": "Kirjoita uusi PIN-koodi uudelleen",
  "locked.pinChanged": "PIN-koodi vaihdettu",
  "locked.turnOffHint": "Jokainen lukittu keskustelu palaa Keskusteluihin, ja PIN-koodi unohtuu.",
  "locked.turnedOff": "Keskustelujen lukitus on pois päältä. Lukitut keskustelut ovat takaisin Keskusteluissa.",
  "notify.desktopOn": "Työpöydän hälytykset ovat päällä",
  "notify.stayOff": "Hälytykset pysyvät pois päältä",
  "notify.pushOn": "Hälytykset ovat päällä tälle selaimelle",
  "notify.pushOff": "Hälytykset ovat pois päältä tälle selaimelle",
  "notify.closedOn": "Päällä tälle selaimelle, vaikka Parley on suljettu",
  "notify.closedOff": "Saa viestit ja puhelut tälle selaimelle, kun Parley on suljettu",
  "notify.testAlert": "Lähetä testihälytys",
  "notify.testAlertSub": "Lähettää yhden jokaiseen laitteeseesi",
  "notify.testAlertOff": "Ota ensin hälytykset käyttöön yllä",
  "notify.testAlertSend": "Lähetä",
  "notify.testSent": "Testihälytys lähetetty. Sen pitäisi saapua muutamassa sekunnissa.",
  "notify.testNone": "Yhtään laitetta ei ole vielä asetettu hälytyksille.",
  "notify.testBody": "Hälytykset toimivat tällä laitteella.",
  "notify.blocked": "Estetty selaimenne sivustoasetuksissa",
  "notify.closedUnsupported": "Tämä selain ei voi näyttää hälytyksiä, kun Parley on suljettu",
  "notify.messages": "Viestit",
  "notify.messagesSub": "Uudet viestit kahden hengen keskusteluissa",
  "notify.groups": "Ryhmät",
  "notify.groupsSub": "Uudet viestit ryhmissä ja ilmoituskanavilla",
  "notify.calls": "Puhelut",
  "notify.callsSub": "Saapuvat ääni- ja videopuhelut",
  "clockOff": "Laitteesi kello on {minutes} minuuttia väärässä, joten lähettämiesi viestien ajat voivat olla vääriä. Ota laitteen asetuksista automaattinen päivämäärä ja kellonaika käyttöön.",
  "appLock.title": "Sovelluslukko",
  "appLock.note": "Pyytää PIN-koodin Parleyn avaamiseen tällä laitteella. Se ei ole puhelimesi lukitus. Se tallennetaan vain tälle laitteelle ja lukitsee näytön; keskustelut pysyvät ennallaan.",
  "appLock.onSub": "Päällä. Parley pyytää PIN-koodinsa, kun olet ollut poissa",
  "appLock.offSub": "Pois päältä. Parley avautuu ilman PIN-koodia",
  "appLock.setTitle": "Ota sovelluslukko käyttöön",
  "appLock.turnOn": "Ota käyttöön",
  "appLock.on": "Sovelluslukko on päällä",
  "appLock.off": "Sovelluslukko on pois päältä",
  "appLock.change": "Vaihda PIN-koodi",
  "appLock.changeSub": "Valitse uusi sovelluslukon PIN-koodi",
  "appLock.changed": "Sovelluslukon PIN-koodi vaihdettiin",
  "appLock.turnOff": "Poista sovelluslukko käytöstä",
  "appLock.offHint": "Poista sovelluslukko käytöstä antamalla sen PIN-koodi",
  "appLock.after": "Lukitse poissaolon jälkeen",
  "appLock.now": "Heti",
  "appLock.oneMinute": "1 minuutti poissa",
  "appLock.fiveMinutes": "5 minuuttia poissa",
  "appLock.newPin": "Uusi PIN-koodi",
  "appLock.newPinHint": "4–6 numeroa",
  "appLock.again": "Kirjoita uudelleen",
  "appLock.currentPin": "Nykyinen PIN-koodi",
  "appLock.currentPinHint": "PIN-koodi, jota käytät nyt",
  "appLock.enter": "Kirjoita PIN-koodisi",
  "appLock.lockedHint": "4–6 numeroa",
  "appLock.lockedTitle": "Parley on lukittu",
  "appLock.lockedSub": "Avaa Parley kirjoittamalla sovelluslukon PIN-koodi",
  "appLock.unlock": "Avaa lukitus",
  "appLock.biometric": "Avaa sormenjäljellä tai kasvoilla",
  "appLock.useBiometric": "Käytä sormenjälkeä tai kasvoja",
  "appLock.biometricReason": "Avaa Parley",
  "import.media.clear": "Tyhjennä media",
  "import.media.clearTitle": "Poistetaanko media kaikilta laitteiltasi?",
  "import.media.clearText": "Tämän keskustelun kuvat, videot ja tiedostot poistetaan kaikilta laitteiltasi. Viestit säilyvät.",
  "import.media.clearConfirm": "Tyhjennä media",
  "import.media.cleared": "Media poistettu",
  "chats.callLog": "Puheluhistoria",
  "chats.fullQuality": "Lähetä kuvat täydellä laadulla",
  "chats.fullQualitySub": "Kuvat säilyttävät kokonsa ja yksityiskohtansa",
  "chats.callLogOff": "Puheluhistoria säilytetään, kunnes se poistetaan",
  "chats.callLogOn": "Puhelulokit poistetaan {length} kuluttua",
  "chats.callLogNote": "Vanhemmat puhelut poistetaan automaattisesti.",
  "notify.reactions": "Reaktiot",
  "notify.reactionsSub": "Kun joku reagoi viestiisi",
  "notify.previews": "Näytä esikatselut",
  "notify.previewsSub": "Näytä uusien viestien teksti hälytyksessä",
  "notify.sounds": "Äänet",
  "notify.soundsSub": "Ääni jokaisen hälytyksen kanssa",
  "notify.permGranted": "Päällä, kun Parley on auki toisessa välilehdessä",
  "notify.permUnsupported": "Ei tuettu tässä selaimessa",
  "notify.permDefault": "Salli hälytykset näkyviksi, kun olette muualla",
  "notify.desktop": "Työpöydän hälytykset",
  "notify.allow": "Salli",
  "notify.on": "Päällä",
  "notify.off": "Pois",
  "notify.closed": "Hälytykset, kun Parley on suljettu",
  "notify.sendFor": "Lähetä minulle hälytykset",
  "notify.tone": "Viestiääni",
  "notify.play": "Toista {tone}",
  "notify.toneOn": "Soi, kun viesti saapuu Parleyn ollessa auki, ellei kyseinen keskustelu ole näkyvissä tai mykistetty.",
  "notify.toneOff": "Äänet ovat pois päältä, joten viestit saapuvat hiljaa. Kytke Äänet päälle yllä kuullaksenne tämän äänen.",
  "notify.footer": "Työpöydän hälytykset näkyvät, kun Parley on auki taustavälilehdessä. Hälytykset, kun Parley on suljettu, asetetaan selaimittain. iPhonella ja iPadilla lisää Parley ensin aloitusnäyttöön ja kytke ne sitten päälle siellä.",
  "tone.glass": "Lasi",
  "tone.glassHint": "Kaksi kirkasta napautusta",
  "tone.pop": "Pop", // en
  "tone.popHint": "Nopea nouseva ääni",
  "tone.chime": "Kello",
  "tone.chimeHint": "Kolme nousevaa säveltä",
  "tone.drop": "Pisara",
  "tone.dropHint": "Putoava vesipisara",
  "tone.silent": "Äänetön",
  "tone.silentHint": "Ei ääntä",
  "storage.saved": "Tallennettu tilillenne",
  "storage.chats": "Keskustelut",
  "storage.texts": "Tekstiviestit",
  "storage.media": "Kuvat, ääniviestit ja tarrat",
  "storage.documents": "Asiakirjat",
  "storage.none": "Ei mitään",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Tilat",
  "storage.statusesValue": "{mine} omia · {others} muilta",
  "storage.calls": "Puhelulokin merkinnät",
  "storage.note": "Keskustelut sijaitsevat Parleyn palvelimella, joten jokainen laite, johon kirjaudutte, näyttää ne.",
  "storage.sent": "Lähetetty",
  "storage.received": "Vastaanotettu",
  "storage.mediaSent": "Lähetetyt kuvat, videot, ääniviestit ja tiedostot",
  "storage.mediaReceived": "Vastaanotetut kuvat, videot, ääniviestit ja tiedostot",
  "storage.lessData": "Käytä puheluissa vähemmän dataa",
  "storage.lessDataOn": "Alhaisempi laatu, vähemmän dataa",
  "storage.lessDataOff": "Täysi laatu",
  "storage.lessDataNote": "Heikentää puhelun laatua, jotta puhelut kuluttavat vähemmän mobiilidataa.",
  "storage.usage": "Verkon käyttö",
  "storage.usageNote": "Laskettu {date} alkaen. Puheluita ei ole mukana.",
  "storage.resetUsage": "Nollaa tilastot",
  "storage.power": "Virransäästö",
  "storage.powerOff": "Pois",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automaattinen",
  "storage.powerNote": "Pysäyttää suurimman osan liikkeestä ja kuvista, jotta Parley kuluttaa vähemmän akkua.",
  "storage.powerAutoNote": "Käynnistyy itsestään, kun akun varaus on alle {percent} eikä akkua ladata.",
  "storage.powerAutoNow": "Päällä nyt: akun varaus on {percent}.",
  "storage.powerAutoUnknown": "Tämä selain ei kerro akun varauksesta, joten Automaattinen pysyy täällä pois päältä.",
  "a11y.motion": "Liike ja kontrasti",
  "a11y.reduceMotion": "Vähennä liikettä",
  "a11y.reduceMotionSub": "Kytkee pois suurimman osan animaatioista",
  "a11y.highContrast": "Suuri kontrasti",
  "a11y.highContrastSub": "Vahvemmat reunat ja teksti",
  "a11y.textSize": "Tekstin koko",
  "a11y.sizeDefault": "Oletus",
  "a11y.sizeLarger": "Suurempi",
  "a11y.sizeLargest": "Suurin",
  "a11y.textNote": "Teksti kasvaa koko sovelluksessa.",
  "help.setupSub": "Nimenne ja kuvanne, tuotavat keskustelut ja ilmoitukset",
  "help.shortcutsSub": "Haku, uusi keskustelu, arkisto, lähettäminen",
  "help.questions": "Usein kysyttyjä kysymyksiä",
  "help.q1": "Miten löydän jonkun?",
  "help.a1": "Napauta Keskusteluissa kirjoitusnappia ja hae nimellä, käyttäjätunnuksella tai puhelinnumerolla. Henkilö näkyy vain, jos hänellä on Parley-tili.",
  "help.q2": "Miten aloitan ryhmän?",
  "help.a2": "Napauta kirjoitusnappia, valitse Uusi ryhmä, valitse henkilöt ja anna ryhmälle nimi.",
  "help.q3": "Mitä yhteisöt ovat?",
  "help.a3": "Yhteisöön kuuluu ilmoituskanava, johon vain sen ylläpitäjät kirjoittavat, sekä kaikki ryhmät, jotka jäsenet ovat perustaneet. Liity yhteisöön Yhteisöt-välilehdeltä.",
  "help.q4": "Miten ajastetut puhelut toimivat?",
  "help.a4": "Avaa Puhelut ja napauta Ajasta tai napauta Ajasta jonkun tiedoissa. Valitse kenen kanssa, päivä ja aika. Parley muistuttaa teitä viisi minuuttia ennen, ja puhelu alkaa sen kortista kohdassa Tulevat.",
  "help.q5": "Miten ryhmäpuhelut toimivat?",
  "help.a5": "Napauta ryhmässä soittopainiketta. Ääni- tai videopuhelu soi kaikille ryhmän jäsenille, joilla on aikaa; äänikeskustelu ei soi kenellekään, ja muut liittyvät, kun haluavat. Kuka tahansa ryhmän jäsen voi liittyä käynnissä olevaan puheluun keskustelun yläreunan palkista. Enintään 64 henkilöä.",
  "help.q6": "Miten piilotan keskustelun?",
  "help.a6": "Avaa sen tietonäkymä ja kytke päälle Keskustelun lukitus. Keskustelu siirtyy Keskustelujen yläosassa oleviin lukittuihin keskusteluihin, jotka avautuvat PIN-koodillanne.",
  "help.version": "Parley {version}", // en
  "home.pick": "Valitse osio, jonka asetuksia haluatte nähdä ja muuttaa.",
  "chats.theme": "Keskustelun teema",
  "wallpaper.plain": "Yksivärinen",
  "wallpaper.photo": "Oma kuva",
  "wallpaper.upload": "Lataa kuva",
  "wallpaper.change": "Vaihda kuva",
  "wallpaper.uploading": "Ladataan kuvaa…",
  "wallpaper.photoSet": "Kuva asetettu keskustelun teemaksi",
  "wallpaper.photoRemoved": "Kuva poistettu",
  "wallpaper.remove": "Poista kuva",
  "privacy.seen": "Mitä muut näkevät",
  "privacy.seenNote": "Omat yhteystiedot ovat henkilöitä, joiden kanssa olette keskustelleet tai soittaneet.",
  "privacy.everyoneSub": "Kuka tahansa Parleyssä",
  "privacy.contactsSub": "Ihmiset, joiden kanssa olette keskustelleet tai soittaneet",
  "privacy.hiddenSub": "Piilotettu kaikilta",
  "privacy.noAddSub": "Kukaan ei voi lisätä teitä",
  "privacy.photoNote": "Ihmiset, jotka eivät näe kuvaanne, näkevät nimenne alkukirjaimet.",
  "privacy.blockedTitle": "Estetyt",
  "privacy.blockedNote": "Estetyt henkilöt eivät voi lähettää viestejä, soittaa tai nähdä profiiliänne.",
  "privacy.howToBlock": "Estääksenne jonkun, avaa hänen keskustelunsa tietonäkymä.",
  "privacy.unblock": "Poista esto",
  "privacy.unblockName": "Poista henkilön {name} esto",
  "notify.style": "Hälytystyyli",
  "home.invite": "Kutsu ystävä",
  "home.inviteSub": "Lähetä jollekulle linkki Parleyyn",
  "home.inviteText": "Liity minun kanssani Parleyyn",
  "help.feedbackSub": "Kerro tiimille, mikä toimii ja mikä ei",
  "help.privacy": "Tietosuojakäytäntö",
  "help.privacySub": "Miten Parley käsittelee tietojasi",
  "section.manageStorage": "Hallitse tallennustilaa",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kun tämä on pois päältä, kuvat pienennetään ennen lähettämistä.",
  "storage.device": "Tällä laitteella",
  "storage.manage": "Hallitse tallennustilaa",
  "storage.manageSub": "{size} mediaa tällä laitteella",
  "storage.manageSubNone": "Tälle laitteelle ei ole vielä tallennettu mediaa",
  "storage.network": "Verkko",
  "autoDownload.title": "Median automaattinen lataus",
  "autoDownload.mobile": "Käytettäessä mobiilidataa",
  "autoDownload.wifi": "Wi-Fi-yhteydessä",
  "autoDownload.none": "Ei mediaa",
  "autoDownload.all": "Kaikki media",
  "autoDownload.photos": "Kuvat",
  "autoDownload.audio": "Ääni",
  "autoDownload.videos": "Videot",
  "autoDownload.documents": "Asiakirjat",
  "autoDownload.audioSub": "Ääniviestit ja äänitiedostot",
  "autoDownload.documentsSub": "Säilytetään tällä laitteella, joten ne aukeavat heti",
  "autoDownload.note": "Oma medianne näkyy aina. Tietokoneet lasketaan aina Wi-Fi-yhteydeksi.",
  "autoDownload.sheetNote": "Valitut ladataan itsestään tässä verkossa. Muut odottavat napautusta.",
  "quality.title": "Median lähetyslaatu",
  "quality.row": "Kuvat ja videot",
  "quality.standard": "Normaalilaatu",
  "quality.standardSub": "Pienempi ja nopeampi lähettää, paras mobiilidatalla",
  "quality.hd": "HD-laatu",
  "quality.hdSub": "Terävämpi ja noin nelinkertaisen kokoinen",
  "quality.note": "Jokaisen kuvan ja videon voi silti lähettää toisella tavalla: napauta HD ennen lähettämistä.",
  "manage.onDevice": "Media tällä laitteella",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Tämän selaimen Parleylle antama tallennustila: {media} mediaa, {other} muuta dataa, {free} vapaana",
  "manage.honest": "Poistaminen täällä vapauttaa tilaa vain tältä laitteelta. Tiedostot latautuvat uudelleen, kun avaatte ne.",
  "manage.review": "Tarkista ja poista kohteita",
  "manage.large": "Yli 5 MB",
  "manage.chats": "Keskustelut",
  "manage.statuses": "Tilapäivitykset",
  "manage.other": "Other media",
  "manage.otherSub": "Keskusteluista, joita tämä selain ei ole avannut viime aikoina",
  "manage.count_one": "{count} tiedosto · {size}",
  "manage.count_other": "{count} tiedostoa · {size}",
  "manage.files_one": "{count} tiedosto",
  "manage.files_other": "{count} tiedostoa",
  "manage.emptyTitle": "Täällä ei ole vielä mitään",
  "manage.emptyText": "Avaamanne media säilytetään tällä laitteella, joten sitä ei ladata kahdesti.",
  "manage.sort": "Lajittele",
  "manage.largest": "Suurin",
  "manage.newest": "Uusin",
  "manage.selectAll": "Valitse kaikki",
  "manage.selectNone": "Poista valinnat",
  "manage.selected_one": "{count} valittu · {size}",
  "manage.selected_other": "{count} valittua · {size}",
  "manage.delete": "Poista tältä laitteelta",
  "manage.deleteTitle_one": "Poistetaanko {count} tiedosto tältä laitteelta?",
  "manage.deleteTitle_other": "Poistetaanko {count} tiedostoa tältä laitteelta?",
  "manage.deleteBody": "Ne säilyvät keskustelussa. Ne latautuvat uudelleen Parleyn palvelimelta, kun avaatte ne.",
  "manage.freeUp": "Vapauta tilaa",
  "manage.freeUpTitle": "Vapautetaanko {size}?",
  "manage.freeUpBody": "Viestit säilyvät. Tämän keskustelun kuvat, videot, ääniviestit ja asiakirjat poistuvat tältä laitteelta ja latautuvat uudelleen, kun avaatte ne.",
  "manage.freed": "Vapautettiin {size}",
  "manage.pick": "Valitse {name}",
  "manage.chatEmpty": "Tältä keskustelulta ei ole mitään tällä laitteella",
  "manage.back": "Takaisin kohtaan Hallitse tallennustilaa",
  "manage.file": "Tiedosto",
  "section.payments": "Maksut",
  "home.paymentsSub": "UPI-tunnuksenne maksupyyntöjä varten",
  "payments.yourId": "UPI-tunnuksenne",
  "payments.idLabel": "UPI-tunnus",
  "payments.idPlaceholder": "nimenne@pankki",
  "payments.idInvalid": "Kirjoita UPI-tunnus muodossa nimi@pankki.",
  "payments.nameLabel": "Maksajille näytettävä nimi",
  "payments.sealedNote": "Salattu vain omille laitteillenne. Muut näkevät sen vain maksukorteissa, jotka lähetätte heille.",
  "payments.saved": "UPI-tunnus tallennettu",
  "payments.cantSave": "Tämä laite ei voi vielä tallentaa sitä. Avaa Parley toisella laitteellanne ja yritä sitten uudelleen.",
  "payments.emptyTitle": "Lisää UPI-tunnuksenne",
  "payments.emptyBody": "Jotta ihmiset voivat maksaa teille maksupyynnöstä omalla UPI-sovelluksellaan. Se on salattu laitteillenne; muut näkevät sen vain korteissa, jotka lähetätte heille.",
  "payments.add": "Lisää UPI-tunnus",
  "payments.change": "Vaihda UPI-tunnus",
  "payments.shownAs": "Näytetään nimellä {name}",
  "payments.idNote": "Lähettämänne maksupyynnöt sisältävät tämän UPI-tunnuksen salattuna kortissa.",
  "payments.showQr": "Näytä oma UPI-QR-koodini",
  "payments.showQrSub": "Koodi, jonka kuka tahansa voi skannata maksaakseen teille",
  "payments.qrLabel": "UPI-QR-koodi maksuun: {name}",
  "payments.qrScan": "Skannaa millä tahansa UPI-sovelluksella maksaaksesi",
  "payments.remove": "Poista UPI-tunnus",
  "payments.removeTitle": "Poistetaanko UPI-tunnuksenne?",
  "payments.removeBody": "Se poistetaan kaikilta laitteiltanne. Jo lähettämänne kortit säilyttävät niissä olevan UPI-tunnuksen.",
  "payments.lockedTitle": "Tallennettu muille laitteillenne",
  "payments.lockedSub": "Salattu niin, että vain laitteenne voivat lukea sen",
  "payments.lockedNote": "Se näkyy tässä, kun jokin muu Parley-laitteenne on avoinna ja on lähettänyt tälle avaimen.",
  "payments.lockedForm": "Tallennettu UPI-tunnuksenne on salattu muille laitteillenne, eikä sitä voi vielä lukea täällä. Avaa Parley jollakin niistä tai kirjoita tunnus tähän.",
  "payments.howTitle": "Näin maksut toimivat",
  "payments.how1": "Liitä → Maksu keskustelussa pyytää jotakuta maksamaan teille, jakaa laskun ryhmässä tai maksaa jollekulle. Maksa UPI:lla avaa maksajan oman UPI-sovelluksen summa valmiiksi täytettynä; tietokoneella näytetään skannattava UPI-QR-koodi.",
  "payments.how2": "Parley ei siirrä rahaa eikä näe maksuja. ”Olen maksanut” ja ”Vastaanotettu” ovat painikkeita, joita ihmiset napauttavat kortissa, joten varmista asia UPI-sovelluksestanne tai pankistanne.",
  "payments.how3": "Kortit on salattu päästä päähän: palvelin ei koskaan näe summaa, viestiä eikä kenenkään UPI-tunnusta.",
  "import.auto": "Tiedoston jokainen keskustelu tuodaan kerralla. Parley löytää nimenne jokaisesta.",
  "import.source.whatsapp": "Valitse viemänne .zip- tai .txt-tiedosto",
  "import.source.telegram": "Valitse viemänne result.json-tiedosto",
  "chatBackup.downloaded": "Ladattu",
  "chats.callLogKeep": "Säilytä, kunnes poistan",
  "chats.callLogKeepSub": "Puhelut säilyvät, kunnes poistatte ne.",
  "chats.callLogDay": "1 päivä",
  "chats.callLogDaySub": "Puhelut poistetaan päivän kuluttua.",
  "chats.callLogWeek": "1 viikko",
  "chats.callLogWeekSub": "Puhelut poistetaan viikon kuluttua.",
  "chats.callLogQuarter": "3 kuukautta",
  "chats.callLogQuarterSub": "Puhelut poistetaan kolmen kuukauden kuluttua.",
  "data.downloadAction": "Lataa",
  "data.started": "Lataus alkoi",
  "data.preparing": "Valmistellaan latausta",
  "notify.status": "Tila",
  "notify.statusSub": "Hälytykset, kun joku mainitsee teidät tilapäivityksessä",
  "notify.outgoingSound": "Lähtevien viestien ääni",
  "notify.outgoingSoundSub": "Toistaa keskustelun äänen, kun lähetätte viestin",
  "security.title": "Turvallisuus",
  "security.notify": "Turvallisuusilmoitukset",
  "appearance.themeAuto": "Automaattinen",
  "appearance.themeNote": "Automaattinen seuraa puhelimenne vaaleaa tai tummaa asetusta.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Saatte hälytyksen muille laitteillenne, kun tilillenne kirjaudutaan uudessa paikassa.",
  "security.alertTitle": "Uusi kirjautuminen tilillenne",
  "security.alertBody": "{device}. Jos tämä ei ollut te, kirjaa se ulos kohdassa Asetukset → Linkitetyt laitteet.",
  "strict.group": "Tiukka tila",
  "strict.title": "Tiukka tila",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Kaikille, jotka voivat joutua kohteeksi: toimittajille, aktivisteille, julkisuuden henkilöille tai ahdistelun kohteeksi joutuneille.",
  "strict.onNote": "Sen muuttamat asetukset pidetään lukittuina, kun tila on päällä. Kun sen sammutatte, ne palautuvat entiselleen.",
  "strict.held": "Tiukka tila määrittää tämän. Sammuta se muuttaaksenne tätä.",
  "strict.heldShort": "Pois päältä, kun tiukka tila on päällä",
  "strict.askTitle": "Otetaanko tiukka tila käyttöön?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Turvallisuusilmoitukset pysyvät päällä",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Ota käyttöön",
  "strict.turnedOn": "Tiukka tila on päällä",
  "strict.turnedOff": "Tiukka tila on pois päältä. Asetuksenne ovat palanneet entiselleen.",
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

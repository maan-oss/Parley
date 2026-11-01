import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fi: Translation<typeof en> = {
  "appLock.biometric": "Avaa sormenjäljellä tai kasvoilla",
  "appLock.useBiometric": "Käytä sormenjälkeä tai kasvoja",
  "appLock.biometricReason": "Avaa Parley",
  "import.media.clear": "Tyhjennä media",
  "import.media.clearTitle": "Poistetaanko media kaikilta laitteiltasi?",
  "import.media.clearText": "Tämän keskustelun kuvat, videot ja tiedostot poistetaan kaikilta laitteiltasi. Viestit säilyvät.",
  "import.media.clearConfirm": "Tyhjennä media",
  "import.media.cleared": "Media poistettu",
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
  "chats.showUpdates": "Näytä päivitykset",
  "chats.showUpdatesOn": "Päivitykset näkyvät keskusteluluettelossa",
  "chats.showUpdatesOff": "Päivitykset on piilotettu keskusteluluettelosta",
  "notify.testAlert": "Lähetä testihälytys",
  "notify.testAlertSub": "Lähettää yhden jokaiseen laitteeseesi",
  "notify.testAlertOff": "Ota ensin hälytykset käyttöön yllä",
  "notify.testAlertSend": "Lähetä",
  "notify.testSent": "Testihälytys lähetetty. Sen pitäisi saapua muutamassa sekunnissa.",
  "notify.testNone": "Yhtään laitetta ei ole vielä asetettu hälytyksille.",
  "notify.testBody": "Hälytykset toimivat tällä laitteella.",
  "privacy.messagesQuestion": "Kuka voi lähettää teille viestejä",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "Takaisin asetuksiin",
  title: "Asetukset",
  "section.account": "Tili",
  "section.privacy": "Tietosuoja",
  "section.devices": "Linkitetyt laitteet",
  "section.chats": "Keskustelut",
  "section.notifications": "Ilmoitukset",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Profiilikuva",
  "privacy.photoQuestion": "Kuka voi nähdä profiilikuvanne",
  "privacy.about": "Tietoja",
  "privacy.aboutQuestion": "Kuka voi nähdä tietoriviänne",
  "privacy.groups": "Ryhmät",
  "privacy.groupsQuestion": "Kuka voi lisätä teidät ryhmiin",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Puhelut",
  "privacy.silenceCalls": "Hiljennä tuntemattomat soittajat",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Arkisto",
  "chats.keepArchived": "Pidä keskustelut arkistoituina",
  "chats.keepArchivedOn": "Uudet viestit eivät palauta niitä",
  "chats.keepArchivedOff": "Uudet viestit palauttavat ne",
  "chats.links": "Linkit",
  "chats.linkPreviews": "Linkkien esikatselut",
  "chats.linkPreviewsOn": "Kortit verkkolinkeille keskusteluissa",
  "chats.linkPreviewsOff": "Ei kortteja, eikä lähettämillenne linkeille haeta mitään",
  "chats.voiceTranscripts": "Ääniviestien litteroinnit",
  "chats.voiceTranscriptsOn": "Ääniviesteihin lisätään kirjoitettu versio, joka lähetetään niiden mukana.",
  "chats.voiceTranscriptsOff": "Ääniviestit lähetetään ilman kirjoitettua versiota.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "Estetty selaimenne sivustoasetuksissa",
  "notify.closedUnsupported": "Tämä selain ei voi näyttää hälytyksiä, kun Parley on suljettu",
  "notify.messages": "Viestit",
  "notify.messagesSub": "Uudet viestit kahden hengen keskusteluissa",
  "notify.groups": "Ryhmät",
  "notify.groupsSub": "Uudet viestit ryhmissä ja ilmoituskanavilla",
  "notify.calls": "Puhelut",
  "notify.callsSub": "Saapuvat ääni- ja videopuhelut",
  "notify.previews": "Näytä esikatselut",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Nopea nouseva ääni",
  "tone.chime": "Kello",
  "tone.chimeHint": "Kolme nousevaa säveltä",
  "tone.drop": "Pisara",
  "tone.dropHint": "Putoava vesipisara",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Tallennettu tilillenne",
  "storage.chats": "Keskustelut",
  "storage.texts": "Tekstiviestit",
  "storage.media": "Kuvat, ääniviestit ja tarrat",
  "storage.documents": "Asiakirjat",
  "storage.none": "Ei mitään",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Tilat",
  "storage.statusesValue": "{mine} omia · {others} muilta",
  "storage.calls": "Puhelulokin merkinnät",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Haku, uusi keskustelu, arkisto, lähettäminen",
  "help.questions": "Usein kysyttyjä kysymyksiä",
  "help.q1": "Miten löydän jonkun?",
  "help.a1": "Napauta Keskusteluissa kirjoitusnappia ja hae nimellä, käyttäjätunnuksella tai puhelinnumerolla. Henkilö näkyy vain, jos hänellä on Parley-tili.",
  "help.q2": "Miten aloitan ryhmän?",
  "help.a2": "Napauta kirjoitusnappia, valitse Uusi ryhmä, valitse henkilöt ja anna ryhmälle nimi.",
  "help.q3": "Mitä yhteisöt ovat?",
  "help.a3": "Yhteisöön kuuluu ilmoituskanava, johon vain sen ylläpitäjät kirjoittavat, sekä kaikki ryhmät, jotka jäsenet ovat perustaneet. Liity yhteisöön Yhteisöt-välilehdeltä.",
  "help.q4": "Miten ajastetut puhelut toimivat?",
  "help.q5": "Miten ryhmäpuhelut toimivat?",
  "help.q6": "Miten piilotan keskustelun?",
  "help.a6": "Avaa sen tietonäkymä ja kytke päälle Keskustelun lukitus. Keskustelu siirtyy Keskustelujen yläosassa oleviin lukittuihin keskusteluihin, jotka avautuvat PIN-koodillanne.",
  "help.version": "Parley {version}",
  "home.pick": "Valitse osio, jonka asetuksia haluatte nähdä ja muuttaa.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "Keskustelun teema",
  "wallpaper.plain": "Yksivärinen",
  "wallpaper.photo": "Oma kuva",
  "wallpaper.upload": "Lataa kuva",
  "wallpaper.change": "Vaihda kuva",
  "wallpaper.uploading": "Ladataan kuvaa…",
  "wallpaper.photoSet": "Kuva asetettu keskustelun teemaksi",
  "wallpaper.photoRemoved": "Kuva poistettu",
  "wallpaper.remove": "Poista kuva",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "Mitä muut näkevät",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Kuka tahansa Parleyssä",
  "privacy.contactsSub": "Ihmiset, joiden kanssa olette keskustelleet tai soittaneet",
  "privacy.hiddenSub": "Piilotettu kaikilta",
  "privacy.noAddSub": "Kukaan ei voi lisätä teitä",
  "privacy.photoNote": "Ihmiset, jotka eivät näe kuvaanne, näkevät nimenne alkukirjaimet.",
  "privacy.blockedTitle": "Estetyt",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Estääksenne jonkun, avaa hänen keskustelunsa tietonäkymä.",
  "privacy.unblock": "Poista esto",
  "privacy.unblockName": "Poista henkilön {name} esto",
  "notify.style": "Hälytystyyli",
  "notify.reactions": "Reaktiot",
  "notify.reactionsSub": "Kun joku reagoi viestiisi",
  "chats.callLog": "Puheluhistoria",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Puheluhistoria säilytetään, kunnes se poistetaan",
  "chats.callLogOn": "Puhelulokit poistetaan {length} kuluttua",
  "chats.fullQuality": "Lähetä kuvat täydellä laadulla",
  "chats.fullQualitySub": "Kuvat säilyttävät kokonsa ja yksityiskohtansa",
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
  "clockOff": "Laitteesi kello on {minutes} minuuttia väärässä, joten lähettämiesi viestien ajat voivat olla vääriä. Ota laitteen asetuksista automaattinen päivämäärä ja kellonaika käyttöön.",
  "home.invite": "Kutsu ystävä",
  "home.inviteSub": "Lähetä jollekulle linkki Parleyyn",
  "home.inviteText": "Liity minun kanssani Parleyyn",
  "help.feedbackSub": "Kerro tiimille, mikä toimii ja mikä ei",
  "help.privacy": "Tietosuojakäytäntö",
  "help.privacySub": "Miten Parley käsittelee tietojasi",
  "storage.sent": "Lähetetty",
  "storage.received": "Vastaanotettu",
  "storage.mediaSent": "Lähetetyt kuvat, videot, ääniviestit ja tiedostot",
  "storage.mediaReceived": "Vastaanotetut kuvat, videot, ääniviestit ja tiedostot",
  "storage.lessData": "Käytä puheluissa vähemmän dataa",
  "storage.lessDataOn": "Alhaisempi laatu, vähemmän dataa",
  "storage.lessDataOff": "Täysi laatu",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Verkon käyttö",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Suojaa IP-osoite puheluissa",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Salli kameratehosteet",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Puhelut tuntemattomilta",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Soi tavalliseen tapaan",
  "privacy.filterNeverSub": "Kaikkien, jotka voivat soittaa teille, puhelut soivat.",
  "privacy.filterAsk": "Kysy, miksi he soittavat",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Nimenne ja kuvanne, tuotavat keskustelut ja ilmoitukset",
  "help.a4": "Avaa Puhelut ja napauta Ajasta tai napauta Ajasta jonkun tiedoissa. Valitse kenen kanssa, päivä ja aika. Parley muistuttaa teitä viisi minuuttia ennen, ja puhelu alkaa sen kortista kohdassa Tulevat.",
  "help.a5": "Napauta ryhmässä soittopainiketta. Ääni- tai videopuhelu soi kaikille ryhmän jäsenille, joilla on aikaa; äänikeskustelu ei soi kenellekään, ja muut liittyvät, kun haluavat. Kuka tahansa ryhmän jäsen voi liittyä käynnissä olevaan puheluun keskustelun yläreunan palkista. Enintään 16 henkilöä.",
  "locked.note": "Keskustelun lukitus pitää keskustelut piilossa näytöiltänne, eikä niiden ilmoituksissa näy nimiä eikä tekstiä. Lukitut keskustelut on salattu päästä päähän kuten kaikki muutkin keskustelut; PIN-koodi vain piilottaa ne tällä laitteella.",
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
  "data.preparing": "Valmistellaan latausta",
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

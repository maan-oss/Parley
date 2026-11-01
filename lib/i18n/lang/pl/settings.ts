import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const pl: Translation<typeof en> = {
  "import.contacts.title": "Kontakty z pliku",
  "import.contacts.text": "Użyj pliku kontaktów (.vcf) z telefonu, iCloud lub Google Contacts.",
  "import.contacts.choose": "Wybierz plik kontaktów",
  "import.contacts.count_one": "{count} kontakt z numerem",
  "import.contacts.count_other": "{count} kontaktu z numerem",
  "import.contacts.count_few": "{count} kontakty z numerem",
  "import.contacts.count_many": "{count} kontaktów z numerem",
  "import.contacts.find": "Znajdź w Parley",
  "import.contacts.error": "Ten plik nie ma kontaktów z numerem.",
  "import.row.title": "Importuj czaty",
  "import.row.sub": "Zaimportuj czaty z WhatsApp lub Telegram",
  "import.title": "Zaimportowane czaty",
  "import.empty.title": "Brak zaimportowanych czatów",
  "import.empty.text": "Importowane czaty są szyfrowane end-to-end. Pojawiają się na wszystkich Twoich urządzeniach, a Parley nie może ich odczytać.",
  "import.count_one": "{count} wiadomość",
  "import.count_other": "{count} wiadomości",
  "import.count_few": "{count} wiadomości",
  "import.count_many": "{count} wiadomości",
  "import.files_one": "{count} plik",
  "import.files_other": "{count} pliku",
  "import.files_few": "{count} pliki",
  "import.files_many": "{count} plików",
  "import.choose": "Wybierz plik",
  "import.another": "Wybierz inny plik",
  "import.reading": "Czytanie pliku…",
  "import.review.title": "Wybierz, co zaimportować",
  "import.review.text": "Zaznacz czaty do importu. Następnie wybierz swoje imię w każdym z nich.",
  "import.review.me": "Które imię to Ty?",
  "import.review.notSure": "Nie wiem",
  "import.review.import_one": "Importuj {count} czat",
  "import.review.import_other": "Importuj {count} czatu",
  "import.review.import_few": "Importuj {count} czaty",
  "import.review.import_many": "Importuj {count} czatów",
  "import.review.none": "Wybierz czat",
  "import.saving": "Importowanie… {done} z {total}",
  "import.done.title": "Czaty zaimportowane",
  "import.done.text": "Są już tutaj i trafią na Twoje pozostałe urządzenia podczas synchronizacji.",
  "import.missing_one": "{count} plik nie był w eksporcie, więc nie można go pokazać.",
  "import.missing_other": "{count} pliku nie było w eksporcie, więc nie można go pokazać.",
  "import.missing_few": "{count} pliki nie były w eksporcie, więc nie można ich pokazać.",
  "import.missing_many": "{count} plików nie było w eksporcie, więc nie można ich pokazać.",
  "import.error.notExport": "To nie jest eksport z WhatsApp ani Telegram.",
  "import.error.read": "Parley nie może odczytać tego pliku.",
  "import.viewer.note": "Szyfrowanie end-to-end. Parley nie może odczytać tych czatów, a pojawiają się na wszystkich Twoich urządzeniach.",
  "import.syncing": "Wysyłanie na Twoje pozostałe urządzenia…",
  "import.media.missing": "Brak w eksporcie",
  "import.media.open": "Otwórz",
  "import.remove": "Usuń czat",
  "import.remove.title": "Usunąć ten czat?",
  "import.remove.text": "Zostanie usunięty z tego urządzenia i z Twoich pozostałych urządzeń. Plik eksportu się nie zmienia.",
  "import.remove.confirm": "Usuń",
  "import.how.title": "Jak wyeksportować",
  "import.how.whatsapp": "W WhatsApp otwórz czat i wybierz Eksportuj czat. Wybierz Dołącz multimedia, aby zaimportować zdjęcia i wiadomości głosowe, a potem zapisz plik.",
  "import.how.telegram": "W Telegram Desktop wybierz Eksportuj historię czatu i wybierz JSON. Następnie wybierz ten plik tutaj.",
  "privacy.messagesQuestion": "Kto może do Ciebie pisać",
  "privacy.messagesNote": "Osoba, która nie może do Ciebie pisać, dowie się o tym, gdy spróbuje rozpocząć czat.",
  "privacy.noMessagesSub": "Nikt nie może rozpocząć z Tobą czatu",
  "backup.sub": "Zachowaj swoje wiadomości w pliku, który otworzy tylko Twoje hasło",
  "backup.saveTitle": "Zapisz kopię zapasową",
  "backup.saveBody": "Parley zapisuje wiadomości odczytane w tej przeglądarce do jednego pliku i szyfruje go Twoim hasłem. Parley nie przechowuje tego pliku. Jeśli zgubisz hasło, kopii nie da się otworzyć.",
  "backup.passphrase": "Hasło",
  "backup.again": "Wpisz ponownie",
  "backup.save": "Zapisz kopię",
  "backup.saving": "Tworzenie kopii zapasowej…",
  "backup.saved_one": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_other": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_few": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_many": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.restoreTitle": "Przywróć kopię zapasową",
  "backup.restoreBody": "Wybierz plik kopii zapasowej i wpisz jego hasło. Wiadomości wrócą do tej przeglądarki, a strona zostanie przeładowana.",
  "backup.file": "Plik kopii zapasowej",
  "backup.restore": "Przywróć",
  "backup.restoring": "Przywracanie…",
  "backup.restored_one": "Przywrócono {count} wiadomość. Ponowne ładowanie…",
  "backup.restored_other": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  "backup.restored_few": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  "backup.restored_many": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  "section.chatBackup": "Kopia zapasowa czatów",
  "chatBackup.row": "Kopia zapasowa czatów",
  "chatBackup.rowOff": "Wyłączona",
  "chatBackup.rowLast": "Ostatnia kopia: {when}",
  "chatBackup.rowNone": "Włączona, pierwsza kopia jeszcze się nie zakończyła",
  "chatBackup.offTitle": "Utwórz kopię zapasową czatów",
  "chatBackup.offBody": "Odzyskaj swoje wiadomości, gdy zgubisz lub zmienisz telefon, bez potrzeby użycia innego urządzenia. Kopię otworzy tylko Twój klucz odzyskiwania lub klucz dostępu. Parley nie może jej otworzyć.",
  "chatBackup.turnOn": "Włącz kopię zapasową",
  "chatBackup.onTitle": "Twoje czaty mają kopię zapasową",
  "chatBackup.noneYetTitle": "Kopia zapasowa jest włączona",
  "chatBackup.noneYet": "Pierwsza kopia zapasowa jeszcze się nie zakończyła.",
  "chatBackup.lastBackup": "Ostatnia kopia zapasowa",
  "chatBackup.size": "Rozmiar",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Utworzona na tym urządzeniu",
  "chatBackup.madeOn": "Utworzona na urządzeniu {device}",
  "chatBackup.otherDevice": "Kopie zapasowe tworzy urządzenie {device}. Utwórz kopię teraz, aby tworzyć je na tym urządzeniu.",
  "chatBackup.deviceGone": "Urządzenie, które tworzyło Twoje kopie zapasowe, zostało wylogowane. Utwórz kopię teraz, aby kontynuować z tego urządzenia.",
  "chatBackup.olderOnServer": "Serwer Parley pokazuje starszą kopię niż ostatnia utworzona na tym urządzeniu, więc czas na nową.",
  "chatBackup.backUpNow": "Utwórz kopię teraz",
  "chatBackup.preparing": "Szyfrowanie wiadomości…",
  "chatBackup.backingUp": "Tworzenie kopii… {percent}",
  "chatBackup.sent": "Wysłano {size}, szyfrowane end-to-end",
  "chatBackup.finishing": "Kończenie…",
  "chatBackup.doneToast": "Kopia zapasowa czatów gotowa.",
  "chatBackup.settings": "Kopia zapasowa",
  "chatBackup.frequency": "Twórz kopię automatycznie",
  "chatBackup.daily": "Codziennie",
  "chatBackup.dailySub": "Raz dziennie, gdy Parley jest otwarty",
  "chatBackup.weekly": "Co tydzień",
  "chatBackup.weeklySub": "Raz w tygodniu, gdy Parley jest otwarty",
  "chatBackup.monthly": "Co miesiąc",
  "chatBackup.monthlySub": "Raz w miesiącu, gdy Parley jest otwarty",
  "chatBackup.off": "Wyłączona",
  "chatBackup.offSub": "Tylko po stuknięciu Utwórz kopię teraz",
  "chatBackup.videos": "Uwzględnij filmy",
  "chatBackup.videosOn": "Filmy będą się odtwarzać na nowym telefonie",
  "chatBackup.videosOff": "Filmy pozostaną zablokowane na nowym telefonie",
  "chatBackup.wifi": "Kopia tylko przez Wi-Fi",
  "chatBackup.wifiOn": "Automatyczne kopie poczekają na Wi-Fi",
  "chatBackup.wifiOff": "Automatyczne kopie użyją także danych komórkowych",
  "chatBackup.settingsNote": "Kopia zapasowa zawiera tekst Twoich wiadomości i klucze do zdjęć, filmów i dokumentów. Same pliki zostają na serwerze Parley, zaszyfrowane, dzięki czemu kopia pozostaje niewielka.",
  "chatBackup.protection": "Szyfrowanie end-to-end",
  "chatBackup.byKey": "Chroniona kluczem odzyskiwania",
  "chatBackup.byKeySub": "Otwiera ją Twój 64-cyfrowy klucz",
  "chatBackup.byPasskey": "Chroniona kluczem dostępu",
  "chatBackup.byPasskeySub": "Otwiera ją odcisk palca, twarz lub blokada ekranu",
  "chatBackup.protectionNote": "Parley nie może otworzyć Twojej kopii zapasowej ani zresetować jej klucza. Bez Twojego klucza lub klucza dostępu kopii nie można przywrócić.",
  "chatBackup.changeTitle": "Zmień ochronę",
  "chatBackup.changeKey": "Zmień klucz odzyskiwania",
  "chatBackup.changeKeySub": "Uzyskaj nowy klucz. Stary przestanie działać.",
  "chatBackup.usePasskey": "Użyj zamiast tego klucza dostępu",
  "chatBackup.usePasskeySub": "Odblokowuj ją odciskiem palca, twarzą lub blokadą ekranu",
  "chatBackup.useKey": "Użyj zamiast tego klucza odzyskiwania",
  "chatBackup.useKeySub": "64-cyfrowy klucz, który działa na każdym telefonie",
  "chatBackup.changeNote": "Twoja kopia zapasowa zostanie od razu zaszyfrowana ponownie. Stara ochrona przestanie działać po zakończeniu.",
  "chatBackup.restoreRow": "Przywróć z kopii zapasowej",
  "chatBackup.restoreRowSub": "Przywróć wiadomości z kopii zapasowej na tym urządzeniu",
  "chatBackup.fileGroup": "Plik kopii zapasowej",
  "chatBackup.fileRow": "Plik kopii zapasowej",
  "chatBackup.turnOff": "Wyłącz kopię zapasową",
  "chatBackup.turnOffSub": "Usuwa Twoją kopię z serwera Parley",
  "chatBackup.turnOffTitle": "Wyłączyć kopię zapasową czatów?",
  "chatBackup.turnOffBody": "Twoja kopia zapasowa zostanie teraz usunięta z serwera Parley. Wiadomości na Twoich urządzeniach pozostaną.",
  "chatBackup.turnOffAction": "Wyłącz",
  "chatBackup.turnedOff": "Kopia zapasowa czatów jest wyłączona. Twoja kopia została usunięta.",
  "chatBackup.protectTitle": "Zabezpiecz kopię zapasową",
  "chatBackup.protectBody": "Wybierz, co otwiera Twoją kopię zapasową. Parley nie może jej otworzyć ani zresetować za Ciebie.",
  "chatBackup.passkeyOption": "Klucz dostępu",
  "chatBackup.passkeyOptionSub": "Odcisk palca, twarz lub blokada ekranu. Najlepszy, gdy Twoje klucze dostępu przenoszą się na nowy telefon.",
  "chatBackup.passkeyNo": "Ta przeglądarka nie może zablokować kopii zapasowej kluczem dostępu.",
  "chatBackup.keyOption": "64-cyfrowy klucz odzyskiwania",
  "chatBackup.keyOptionSub": "Zapisz go lub przechowuj w menedżerze haseł. Działa na każdym telefonie.",
  "chatBackup.recommended": "Zalecane",
  "chatBackup.continue": "Kontynuuj",
  "chatBackup.keyTitle": "Twój klucz odzyskiwania",
  "chatBackup.keyBody": "Zapisz go lub zachowaj w bezpiecznym miejscu, z dala od tego telefonu. Będzie potrzebny do przywrócenia czatów, a Parley nie może go pokazać ponownie.",
  "chatBackup.keyAria": "Klucz odzyskiwania, 16 grup po 4 cyfry",
  "chatBackup.copy": "Kopiuj",
  "chatBackup.copied": "Klucz skopiowany. Wklej go w bezpiecznym miejscu.",
  "chatBackup.download": "Zapisz jako plik",
  "chatBackup.saved": "Zapisano",
  "chatBackup.group": "Grupa {n}",
  "chatBackup.groupDigits": "Grupa {n}: {digits}",
  "chatBackup.confirmTitle": "Potwierdź swój klucz",
  "chatBackup.confirmBody": "Wpisz grupy {a} i {b} swojego klucza odzyskiwania, aby mieć pewność, że go masz.",
  "chatBackup.confirmWrong": "To nie pasuje do Twojego klucza. Sprawdź te dwie grupy i spróbuj ponownie.",
  "chatBackup.showAgain": "Pokaż klucz",
  "chatBackup.confirm": "Włącz kopię zapasową",
  "chatBackup.confirmChange": "Użyj nowego klucza",
  "chatBackup.passkeyWaiting": "Zablokuj kopię zapasową kluczem dostępu…",
  "chatBackup.passkeyName": "Kopia zapasowa czatów",
  "chatBackup.keyFileTitle": "Kopia zapasowa czatów Parley: klucz odzyskiwania dla @{handle}",
  "chatBackup.keyFileNote": "Przechowuj to w bezpiecznym miejscu, z dala od telefonu. Otwiera kopię zapasową czatów, a Parley nie może go zresetować.",
  "chatBackup.restoreTitle": "Przywróć swoje czaty",
  "chatBackup.restoreFrom": "Kopia z {when}",
  "chatBackup.restoreSize": "{size}, utworzona na urządzeniu {device}",
  "chatBackup.restoreBody": "Wpisz klucz odzyskiwania zapisany przy włączaniu kopii zapasowej.",
  "chatBackup.restorePasskeyBody": "Ta kopia zapasowa jest zablokowana kluczem dostępu. Użyj go, aby przywrócić czaty.",
  "chatBackup.keyLabel": "Klucz odzyskiwania",
  "chatBackup.keyPlaceholder": "64 cyfry",
  "chatBackup.keyCount": "{count} z 64 cyfr",
  "chatBackup.restore": "Przywróć",
  "chatBackup.restorePasskey": "Przywróć kluczem dostępu",
  "chatBackup.notNow": "Nie teraz",
  "chatBackup.checking": "Sprawdzanie klucza…",
  "chatBackup.downloading": "{got} z {total}",
  "chatBackup.restoring": "Przywracanie… {percent}",
  "chatBackup.restoredTitle": "Czaty przywrócone",
  "chatBackup.restored_one": "Z kopii zapasowej wróciła {count} wiadomość.",
  "chatBackup.restored_other": "Z kopii zapasowej wróciło {count} wiadomości.",
  "chatBackup.restored_few": "Z kopii zapasowej wróciły {count} wiadomości.",
  "chatBackup.restored_many": "Z kopii zapasowej wróciło {count} wiadomości.",
  "chatBackup.restoredNone": "Wszystko z kopii zapasowej było już na tym urządzeniu.",
  "chatBackup.restoredNote": "Wiadomość, która dotarła po {when}, pokazuje „Czekamy na tę wiadomość”, dopóki nie stukniesz Poproś ponownie, aby telefon nadawcy wysłał ją jeszcze raz.",
  "chatBackup.close": "Gotowe",
  "chatBackup.unlockTitle": "Twórz kopie z tego urządzenia",
  "chatBackup.unlockBody": "Wpisz raz swój klucz odzyskiwania, aby to urządzenie mogło tworzyć Twoje kopie zapasowe.",
  "chatBackup.unlockPasskeyBody": "Użyj raz swojego klucza dostępu, aby to urządzenie mogło tworzyć Twoje kopie zapasowe.",
  "chatBackup.unlock": "Kontynuuj",
  "chatBackup.unlockPasskey": "Użyj klucza dostępu",
  "chatBackup.offerOther": "Możesz też zatwierdzić to urządzenie na zalogowanym telefonie lub komputerze.",
  "back": "Wróć do ustawień",
  "title": "Ustawienia",
  "section.account": "Konto",
  "section.privacy": "Prywatność",
  "section.devices": "Połączone urządzenia",
  "section.chats": "Czaty",
  "section.notifications": "Powiadomienia",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Dostępność",
  "section.storage": "Twoje dane",
  "section.help": "Pomoc i informacje",
  "section.notFound": "Nie znaleziono",
  "section.missing": "Ta strona ustawień nie istnieje.",
  "appearance.theme": "Motyw",
  "appearance.themeLight": "Jasny",
  "appearance.themeDark": "Ciemny",
  "appearance.languageHint": "Menu i etykiety zmieniają się od razu. Wiadomości pozostają w języku, w którym zostały napisane.",
  "home.aboutEmpty": "Dodaj linijkę o sobie",
  "home.accountSub": "Zdjęcie, imię, nazwa użytkownika, telefon, hasło, Twoje dane",
  "home.privacySub": "Ostatnia aktywność, zdjęcie, opis, grupy, status, potwierdzenia odczytu, zablokowane osoby",
  "home.devicesSub": "Gdzie jesteś zalogowany, połącz nowe urządzenie",
  "home.chatsSub": "Nowe czaty, archiwum, multimedia, zablokowane czaty",
  "home.notificationsSub": "Wiadomości, grupy, połączenia, dźwięk wiadomości",
  "home.accessibilitySub": "Ruch, rozmiar tekstu, kontrast",
  "home.helpSub": "Pytania, skróty klawiszowe, czego Parley jeszcze nie robi",
  "home.signOut": "Wyloguj się",
  "home.signingOut": "Wylogowywanie…",
  "home.signOutTitle": "Wylogować się z Parley?",
  "home.signOutBody": "Ta przeglądarka zapomni Twoje czaty i klucze. Możesz zalogować się ponownie w dowolnym momencie.",
  "home.signOutAction": "Wyloguj się",
  "home.signedInAs": "Zalogowano jako {handle}",
  "account.photoUpdated": "Zaktualizowano zdjęcie profilowe",
  "account.photoRemoved": "Usunięto zdjęcie profilowe",
  "account.name": "Imię",
  "account.about": "O mnie",
  "account.saveProfile": "Zapisz profil",
  "account.profileSaved": "Zapisano profil",
  "account.saving": "Zapisywanie…",
  "profile.editName": "Edytuj imię",
  "profile.editAbout": "Edytuj opis",
  "profile.addAbout": "Dodaj linijkę o sobie",
  "profile.hint": "Stuknij swoje imię, opis lub baner, aby je zmienić.",
  "profile.bannerUpdated": "Zaktualizowano baner",
  "profile.bannerRemoved": "Usunięto baner",
  "qr.open": "Kod QR",
  "qr.title": "Kod QR",
  "qr.mine": "Mój kod",
  "qr.scan": "Skanuj kod",
  "qr.contact": "Kontakt w Parley",
  "qr.codeLabel": "Kod QR, aby napisać do {name} w Parley",
  "qr.private": "Twój kod QR jest prywatny. Każdy, komu go udostępnisz, może go zeskanować, aby do Ciebie napisać, nawet jeśli pisać do Ciebie mogą tylko Twoje kontakty.",
  "qr.copyLink": "Kopiuj link",
  "qr.copied": "Skopiowano link",
  "qr.shareText": "Napisz do {name} w Parley",
  "qr.reset": "Zresetuj kod QR",
  "qr.resetTitle": "Zresetować kod QR?",
  "qr.resetBody": "Twój obecny kod QR i link przestaną działać. Każdy, kto je ma, będzie potrzebować Twojego nowego kodu.",
  "qr.resetAction": "Zresetuj",
  "qr.resetDone": "Zresetowano kod QR",
  "qr.pointCamera": "Skieruj aparat na kod QR Parley",
  "qr.scanHint": "Zeskanuj czyjś kod QR Parley, aby zobaczyć, kto to jest, i do niego napisać.",
  "qr.fromPhoto": "Zeskanuj ze zdjęcia",
  "qr.scanAgain": "Skanuj ponownie",
  "qr.reading": "Odczytywanie zdjęcia…",
  "bump.open": "Stuknij, aby udostępnić",
  "bump.title": "Stuknij, aby udostępnić",
  "bump.listenTitle": "Dotknij telefony razem",
  "bump.timeout": "Żaden telefon nie znalazł się wystarczająco blisko",
  "bump.again": "Spróbuj ponownie",
  "bump.noSound": "Ta przeglądarka nie może udostępniać dźwiękiem",
  "bump.micOff": "Zezwól Parley na dostęp do mikrofonu, aby mogło działać stukanie",
  "bump.save": "Zapisz kontakt",
  "bump.notNow": "Nie teraz",
  "bump.saved": "Zapisano w kontaktach",
  "username.title": "Nazwa użytkownika",
  "username.changed": "Twoja nazwa użytkownika to teraz {handle}",
  "username.wait": "Niedawno zmieniałeś nazwę użytkownika. Możesz ją zmienić ponownie {date}.",
  "username.invalid": "Użyj od 3 do 24 małych liter, cyfr, kropek lub podkreśleń.",
  "username.rules": "Od 3 do 24 małych liter, cyfr, kropek lub podkreśleń. Nazwę użytkownika możesz zmieniać raz na 14 dni.",
  "username.change": "Zmień nazwę użytkownika",
  "phone.title": "Numer telefonu",
  "phone.placeholder": "Opcjonalnie, np. +48 400 000 000",
  "phone.hint": "Ludzie mogą Cię znaleźć po numerze, gdy szukają w Parley. Twój numer nigdy nie jest pokazywany w wynikach wyszukiwania.",
  "phone.save": "Zapisz numer",
  "phone.saved": "Zapisano numer telefonu",
  "phone.removed": "Usunięto numer telefonu",
  "password.title": "Hasło",
  "password.mismatch": "Nowe hasła się nie zgadzają.",
  "password.changed": "Hasło zmienione. Inne urządzenia zostały wylogowane.",
  "password.current": "Obecne hasło",
  "password.newPlaceholder": "Nowe hasło (co najmniej {min} znaków)",
  "password.new": "Nowe hasło",
  "password.againPlaceholder": "Wpisz nowe hasło ponownie",
  "password.confirm": "Potwierdź nowe hasło",
  "password.changing": "Zmienianie…",
  "password.change": "Zmień hasło",
  "twoStep.title": "Weryfikacja dwuetapowa",
  "passkeys.title": "Klucze dostępu",
  "passkeys.intro": "Loguj się odciskiem palca, twarzą lub blokadą ekranu zamiast hasłem.",
  "passkeys.none": "Brak kluczy dostępu.",
  "passkeys.addedOn": "Dodano: {date}",
  "passkeys.lastUsed": "Ostatnio użyto: {date}",
  "passkeys.neverUsed": "Jeszcze nie użyto",
  "passkeys.namePlaceholder": "Nazwij ten klucz dostępu",
  "passkeys.add": "Dodaj klucz dostępu",
  "passkeys.remove": "Usuń",
  "passkeys.removeTitle": "Usunąć ten klucz dostępu?",
  "passkeys.removeText": "Nie będziesz mógł się nim już logować.",
  "passkeys.removed": "Usunięto klucz dostępu",
  "passkeys.added": "Dodano klucz dostępu",
  "passkeys.unsupported": "Ta przeglądarka nie obsługuje kluczy dostępu.",
  "passkeys.defaultName": "Klucz dostępu",
  "twoStep.turnedOn": "Weryfikacja dwuetapowa jest włączona",
  "twoStep.turnedOff": "Weryfikacja dwuetapowa jest wyłączona",
  "twoStep.checking": "Sprawdzanie…",
  "twoStep.onText": "Włączona. Logowanie wymaga kodu z aplikacji uwierzytelniającej.",
  "twoStep.yourPassword": "Twoje hasło",
  "twoStep.passwordLabel": "Hasło do wyłączenia weryfikacji dwuetapowej",
  "twoStep.turnOff": "Wyłącz",
  "twoStep.turnOffButton": "Wyłącz weryfikację dwuetapową",
  "twoStep.setupText": "Dodaj ten klucz do aplikacji uwierzytelniającej, a potem wpisz sześciocyfrowy kod, który pokaże.",
  "twoStep.copyKey": "Kopiuj klucz konfiguracji",
  "twoStep.keyCopied": "Skopiowano klucz konfiguracji",
  "twoStep.codePlaceholder": "Kod sześciocyfrowy",
  "twoStep.codeLabel": "Kod z aplikacji",
  "twoStep.turnOn": "Włącz",
  "twoStep.offText": "Wyłączona. Dodaj drugi etap, aby logować się z nowego urządzenia.",
  "twoStep.setUp": "Skonfiguruj",
  "recovery.title": "Kod odzyskiwania",
  "recovery.created": "Utworzono nowy kod odzyskiwania. Stary przestał działać.",
  "recovery.text": "Użyj tego kodu razem z nazwą użytkownika, aby zresetować zapomniane hasło. Utworzenie nowego kodu sprawia, że stary przestaje działać.",
  "recovery.passwordLabel": "Hasło do utworzenia nowego kodu odzyskiwania",
  "recovery.createCode": "Utwórz nowy kod",
  "recovery.createNew": "Utwórz nowy kod odzyskiwania",
  "recovery.sheetTitle": "Twój nowy kod odzyskiwania",
  "recovery.sheetText": "Zapisz go i przechowuj w bezpiecznym miejscu. Nie zostanie pokazany ponownie.",
  "recovery.saved": "Zapisałem go",
  "data.download": "Pobierz moje dane",
  "data.downloadSub": "Plik ZIP z Twoimi czatami, połączeniami, statusami, ustawieniami i multimediami",
  "deleteAccount.row": "Usuń konto",
  "deleteAccount.rowSub": "Usuwa Twój profil, rozpoczęte przez Ciebie czaty i Twoje dane",
  "deleteAccount.title": "Usunąć swoje konto?",
  "deleteAccount.body": "Tej operacji nie można cofnąć. Opuścisz każdą grupę, Twoje wiadomości zostaną usunięte z czatów, a Twoje kontakty zobaczą w tym miejscu „Konto usunięte”.",
  "deleteAccount.name": "Konto usunięte",
  "deleteAccount.passwordLabel": "Hasło do usunięcia konta",
  "deleteAccount.keep": "Zachowaj konto",
  "deleteAccount.deleting": "Usuwanie…",
  "visibility.everyone": "Wszyscy",
  "visibility.contacts": "Moje kontakty",
  "visibility.nobody": "Nikt",
  "privacy.lastSeen": "Ostatnia aktywność",
  "privacy.lastSeenQuestion": "Kto może zobaczyć, kiedy byłeś ostatnio online",
  "privacy.lastSeenNote": "Wybranie opcji Nikt ukrywa też przed Tobą czas ostatniej aktywności innych osób.",
  "privacy.photo": "Zdjęcie profilowe",
  "privacy.photoQuestion": "Kto może zobaczyć Twoje zdjęcie profilowe",
  "privacy.about": "O mnie",
  "privacy.aboutQuestion": "Kto może zobaczyć Twoją linijkę o sobie",
  "privacy.groups": "Grupy",
  "privacy.groupsQuestion": "Kto może dodawać Cię do grup",
  "privacy.groupsNote": "Osoby, które nie mogą Cię dodać, mogą zamiast tego wysłać Ci link do dołączenia.",
  "privacy.calls": "Połączenia",
  "privacy.callFiltering": "Połączenia od nieznajomych",
  "privacy.callFilteringNote": "Połączenia od Twoich kontaktów zawsze dzwonią.",
  "privacy.filterNever": "Dzwoń jak zwykle",
  "privacy.filterNeverSub": "Każdy, kto może do Ciebie dzwonić, dodzwoni się normalnie.",
  "privacy.filterAsk": "Pytaj, dlaczego dzwonią",
  "privacy.filterAskSub": "Zanim zadzwoni, mówią, kim są i dlaczego dzwonią.",
  "privacy.silenceCalls": "Wycisz nieznajomych",
  "privacy.silenceCallsSub": "Nie dzwonią i pojawiają się jako nieodebrane połączenia.",
  "privacy.protectIp": "Chroń adres IP w połączeniach",
  "privacy.protectIpSub": "Połączenia przechodzą przez przekaźnik Parley, więc Twój adres IP pozostaje ukryty.",
  "privacy.cameraEffects": "Zezwalaj na efekty kamery",
  "privacy.cameraEffectsSub": "Filtry i tła w połączeniach wideo.",
  "privacy.messages": "Wiadomości",
  "privacy.readReceipts": "Potwierdzenia odczytu",
  "privacy.readReceiptsSub": "Niebieskie znaczniki, gdy przeczytasz wiadomość",
  "privacy.typing": "Wskaźnik pisania",
  "privacy.typingSub": "Pozwól innym widzieć, gdy piszesz",
  "privacy.blocked": "Zablokowani ({count})",
  "privacy.noneBlocked": "Nikt nie jest zablokowany",
  "privacy.unknownPerson": "Nieznana osoba",
  "privacy.unblocked": "Odblokowano",
  "devices.title": "Używaj Parley w innej przeglądarce",
  "devices.text": "Pokaż tutaj kod, zeskanuj go lub wpisz tam, a potem go zatwierdź. Na nowej przeglądarce nie potrzeba hasła.",
  "devices.signedIn": "Zalogowane",
  "devices.thisDevice": "{device} · to urządzenie",
  "devices.activeNow": "Aktywne teraz · od {since}",
  "devices.lastActive": "Ostatnio aktywne {when} · od {since}",
  "devices.signOut": "Wyloguj {device}",
  "devices.signedOut": "Wylogowano z tego urządzenia",
  "devices.othersTitle": "Wylogować inne urządzenia?",
  "devices.othersBody": "Wszędzie poza tym urządzeniem trzeba będzie zalogować się ponownie.",
  "devices.othersAction": "Wyloguj inne",
  "devices.othersDone": "Wylogowano inne urządzenia",
  "devices.signOutAll": "Wyloguj wszystkie inne urządzenia",
  "devices.label": "{browser} na {os}",
  "devices.browser": "Przeglądarka",
  "devices.unknownOs": "Nieznane urządzenie",
  "timer.off": "Wyłączone",
  "timer.offSub": "Wiadomości zostają, dopóki ktoś ich nie usunie",
  "timer.24h": "24 godziny",
  "timer.24hSub": "Wiadomości znikają po dobie",
  "timer.7d": "7 dni",
  "timer.7dSub": "Wiadomości znikają po tygodniu",
  "timer.90d": "90 dni",
  "timer.90dSub": "Wiadomości znikają po trzech miesiącach",
  "chats.display": "Wyświetlanie",
  "chats.enterSends": "Enter wysyła",
  "chats.enterSendsSub": "Na komputerze: Enter wysyła, Shift+Enter dodaje nowy wiersz",
  "chats.listOpensOn": "Lista czatów otwiera się na",
  "chats.newChats": "Nowe czaty",
  "chats.timer": "Domyślne znikające wiadomości",
  "chats.timerOffSub": "Wyłączone. Nowe czaty zachowują wiadomości",
  "chats.timerOn": "Nowe czaty zaczynają się od: {length}",
  "chats.timerOff": "Nowe czaty zachowują wiadomości",
  "chats.timerNote": "Każdy czat może zmienić własny licznik na ekranie informacji.",
  "chats.archive": "Archiwum",
  "chats.keepArchived": "Zachowuj zarchiwizowane czaty",
  "chats.keepArchivedOn": "Nowe wiadomości ich nie odarchiwizują",
  "chats.keepArchivedOff": "Nowe wiadomości przywracają je na listę",
  "chats.showUpdates": "Pokaż aktualizacje",
  "chats.showUpdatesOn": "Aktualizacje pojawiają się na liście czatów",
  "chats.showUpdatesOff": "Aktualizacje są ukryte na liście czatów",
  "chats.links": "Linki",
  "chats.linkPreviews": "Podglądy linków",
  "chats.linkPreviewsOn": "Karty dla linków internetowych w czatach",
  "chats.linkPreviewsOff": "Bez kart i bez pobierania czegokolwiek dla wysyłanych linków",
  "chats.voiceTranscripts": "Transkrypcje wiadomości głosowych",
  "chats.voiceTranscriptsOn": "Wiadomości głosowe dostają wersję pisemną, wysyłaną razem z nimi.",
  "chats.voiceTranscriptsOff": "Wiadomości głosowe są wysyłane bez wersji pisemnej.",
  "chats.voiceTranscriptsNote": "Chrome i Edge wysyłają dźwięk do swojej usługi rozpoznawania mowy. Inne przeglądarki nie wysyłają tekstu.",
  "chats.linkPreviewsNote": "Serwer Parley pobiera każdy link raz, aby utworzyć jego kartę.",
  "chats.history": "Historia",
  "chats.clearAll": "Wyczyść wszystkie czaty",
  "chats.clearAllSub": "Opróżnia każdy czat. Czaty pozostają na liście.",
  "chats.clearAllTitle": "Wyczyścić wszystkie czaty?",
  "chats.clearAllBody": "Każda wiadomość zostanie usunięta z Twoich czatów. Grupy i kontakty pozostają.",
  "chats.clearAllAction": "Wyczyść wszystko",
  "chats.cleared": "Wyczyszczono wszystkie czaty",
  "locked.count_one": "{count} czat, otwierany PIN-em",
  "locked.count_other": "{count} czatów, otwieranych PIN-em",
  "locked.count_few": "{count} czaty, otwierane PIN-em",
  "locked.count_many": "{count} czatów, otwieranych PIN-em",
  "locked.none": "Obecnie nie ma zablokowanych czatów",
  "locked.start": "Aby zacząć, zablokuj czat na jego ekranie informacji",
  "locked.show": "Pokaż na liście czatów",
  "locked.showOn": "Wiersz na górze Czatów",
  "locked.showOff": "Otwieraj je tylko stąd",
  "locked.showLabel": "Pokaż zablokowane czaty na liście czatów",
  "locked.changePin": "Zmień PIN",
  "locked.changePinSub": "PIN, który otwiera każdy zablokowany czat",
  "locked.turnOff": "Wyłącz blokadę czatów",
  "locked.turnOffSub": "Odblokowuje każdy czat i zapomina PIN",
  "locked.note": "Blokada czatu ukrywa czaty na Twoich ekranach, a ich powiadomienia nie pokazują imion ani treści. Zablokowane czaty są szyfrowane od końca do końca jak każdy inny czat; PIN tylko ukrywa je na tym urządzeniu.",
  "locked.currentPin": "Wpisz obecny PIN",
  "locked.currentPinHint": "Ten, którego używasz do otwierania zablokowanych czatów.",
  "locked.newPin": "Wybierz nowy PIN",
  "locked.newPinHint": "Od 4 do 6 cyfr.",
  "locked.newPinAgain": "Wpisz nowy PIN ponownie",
  "locked.pinChanged": "Zmieniono PIN",
  "locked.turnOffHint": "Każdy zablokowany czat wróci do Czatów, a PIN zostanie zapomniany.",
  "locked.turnedOff": "Blokada czatów jest wyłączona. Zablokowane czaty wróciły do Czatów.",
  "notify.desktopOn": "Alerty na komputerze są włączone",
  "notify.stayOff": "Alerty pozostają wyłączone",
  "notify.pushOn": "Alerty są włączone w tej przeglądarce",
  "notify.pushOff": "Alerty są wyłączone w tej przeglądarce",
  "notify.closedOn": "Włączone w tej przeglądarce, nawet gdy Parley jest zamknięte",
  "notify.closedOff": "Otrzymuj wiadomości i połączenia w tej przeglądarce, gdy Parley jest zamknięte",
  "notify.testAlert": "Wyślij testowe powiadomienie",
  "notify.testAlertSub": "Wysyła po jednym na każde z Twoich urządzeń",
  "notify.testAlertOff": "Najpierw włącz powiadomienia powyżej",
  "notify.testAlertSend": "Wyślij",
  "notify.testSent": "Testowe powiadomienie wysłane. Powinno dotrzeć w ciągu kilku sekund.",
  "notify.testNone": "Żadne urządzenie nie jest jeszcze skonfigurowane do powiadomień.",
  "notify.testBody": "Powiadomienia działają na tym urządzeniu.",
  "notify.blocked": "Zablokowane w ustawieniach witryn przeglądarki",
  "notify.closedUnsupported": "Ta przeglądarka nie może pokazywać alertów, gdy Parley jest zamknięte",
  "notify.messages": "Wiadomości",
  "notify.messagesSub": "Nowe wiadomości w czatach jeden na jeden",
  "notify.groups": "Grupy",
  "notify.groupsSub": "Nowe wiadomości w grupach i ogłoszeniach",
  "notify.calls": "Połączenia",
  "notify.callsSub": "Przychodzące połączenia głosowe i wideo",
  "clockOff": "Zegar na urządzeniu różni się o {minutes} min, więc czasy wysyłanych wiadomości mogą być błędne. Włącz automatyczną datę i godzinę w ustawieniach urządzenia.",
  "appLock.title": "Blokada aplikacji",
  "appLock.note": "Wymaga PIN-u, aby otworzyć Parley na tym urządzeniu. To nie jest blokada telefonu. PIN jest zapisywany tylko na tym urządzeniu i blokuje ekran; czaty pozostają bez zmian.",
  "appLock.onSub": "Włączona. Parley prosi o swój PIN po chwili nieobecności",
  "appLock.offSub": "Wyłączona. Parley otwiera się bez PIN-u",
  "appLock.setTitle": "Włącz blokadę aplikacji",
  "appLock.turnOn": "Włącz",
  "appLock.on": "Blokada aplikacji jest włączona",
  "appLock.off": "Blokada aplikacji jest wyłączona",
  "appLock.change": "Zmień PIN",
  "appLock.changeSub": "Wybierz nowy PIN blokady aplikacji",
  "appLock.changed": "Zmieniono PIN blokady aplikacji",
  "appLock.turnOff": "Wyłącz blokadę aplikacji",
  "appLock.offHint": "Wpisz PIN blokady aplikacji, aby ją wyłączyć",
  "appLock.after": "Zablokuj po",
  "appLock.now": "Od razu",
  "appLock.oneMinute": "1 minuta nieobecności",
  "appLock.fiveMinutes": "5 minut nieobecności",
  "appLock.newPin": "Nowy PIN",
  "appLock.newPinHint": "4 do 6 cyfr",
  "appLock.again": "Wpisz ponownie",
  "appLock.currentPin": "Obecny PIN",
  "appLock.currentPinHint": "PIN, którego używasz teraz",
  "appLock.enter": "Wpisz PIN",
  "appLock.lockedHint": "4 do 6 cyfr",
  "appLock.lockedTitle": "Parley jest zablokowany",
  "appLock.lockedSub": "Wpisz PIN blokady aplikacji, aby go otworzyć",
  "appLock.unlock": "Odblokuj",
  "appLock.biometric": "Odblokuj odciskiem palca lub twarzą",
  "appLock.useBiometric": "Użyj odcisku palca lub twarzy",
  "appLock.biometricReason": "Odblokuj Parley",
  "import.media.clear": "Wyczyść media",
  "import.media.clearTitle": "Usunąć multimedia ze wszystkich Twoich urządzeń?",
  "import.media.clearText": "Zdjęcia, filmy i pliki z tego czatu zostaną usunięte ze wszystkich Twoich urządzeń. Wiadomości pozostaną.",
  "import.media.clearConfirm": "Wyczyść media",
  "import.media.cleared": "Multimedia usunięte",
  "chats.callLog": "Historia połączeń",
  "chats.fullQuality": "Wysyłaj zdjęcia w pełnej jakości",
  "chats.fullQualitySub": "Zdjęcia zachowują rozmiar i szczegóły",
  "chats.callLogOff": "Historia połączeń jest zachowywana, dopóki jej nie usuniesz",
  "chats.callLogOn": "Dzienniki połączeń są usuwane po {length}",
  "chats.callLogNote": "Starsze połączenia są usuwane automatycznie.",
  "notify.reactions": "Reakcje",
  "notify.reactionsSub": "Gdy ktoś zareaguje na Twoją wiadomość",
  "notify.previews": "Pokazuj podglądy",
  "notify.previewsSub": "Pokazuj w powiadomieniu treść nowych wiadomości",
  "notify.sounds": "Dźwięki",
  "notify.soundsSub": "Dźwięk przy każdym alercie",
  "notify.permGranted": "Włączone, gdy Parley jest otwarte w innej karcie",
  "notify.permUnsupported": "Nieobsługiwane w tej przeglądarce",
  "notify.permDefault": "Zezwól na alerty, gdy jesteś w innym miejscu",
  "notify.desktop": "Alerty na komputerze",
  "notify.allow": "Zezwól",
  "notify.on": "Włączone",
  "notify.off": "Wyłączone",
  "notify.closed": "Alerty, gdy Parley jest zamknięte",
  "notify.sendFor": "Wysyłaj mi alerty dla",
  "notify.tone": "Dźwięk wiadomości",
  "notify.play": "Odtwórz: {tone}",
  "notify.toneOn": "Odtwarza się, gdy przychodzi wiadomość, a Parley jest otwarte, chyba że czat jest na ekranie lub wyciszony.",
  "notify.toneOff": "Dźwięki są wyłączone, więc wiadomości przychodzą po cichu. Włącz Dźwięki powyżej, aby usłyszeć ten dźwięk.",
  "notify.footer": "Alerty na komputerze pokazują się, gdy Parley jest otwarte w tle. Alerty, gdy Parley jest zamknięte, ustawia się osobno dla każdej przeglądarki. Na iPhonie i iPadzie najpierw dodaj Parley do ekranu początkowego, a potem włącz je tam.",
  "tone.glass": "Szkło",
  "tone.glassHint": "Dwa jasne stuknięcia",
  "tone.pop": "Pop", // en
  "tone.popHint": "Krótki, rosnący dźwięk",
  "tone.chime": "Dzwonek",
  "tone.chimeHint": "Trzy rosnące dźwięki",
  "tone.drop": "Kropla",
  "tone.dropHint": "Opadająca kropla wody",
  "tone.silent": "Cichy",
  "tone.silentHint": "Bez dźwięku",
  "storage.saved": "Zapisane na Twoim koncie",
  "storage.chats": "Czaty",
  "storage.texts": "Wiadomości tekstowe",
  "storage.media": "Zdjęcia, wiadomości głosowe i naklejki",
  "storage.documents": "Dokumenty",
  "storage.none": "Brak",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Statusy",
  "storage.statusesValue": "{mine} Twoich · {others} od innych",
  "storage.calls": "Wpisy w dzienniku połączeń",
  "storage.note": "Czaty znajdują się na serwerze Parley, więc widać je na każdym urządzeniu, na którym się zalogujesz.",
  "storage.sent": "Wysłano",
  "storage.received": "Odebrano",
  "storage.mediaSent": "Wysłane zdjęcia, filmy, wiadomości głosowe i pliki",
  "storage.mediaReceived": "Odebrane zdjęcia, filmy, wiadomości głosowe i pliki",
  "storage.lessData": "Używaj mniej danych w połączeniach",
  "storage.lessDataOn": "Niższa jakość, mniej danych",
  "storage.lessDataOff": "Pełna jakość",
  "storage.lessDataNote": "Obniża jakość połączeń, aby zużywały mniej danych komórkowych.",
  "storage.usage": "Użycie sieci",
  "storage.usageNote": "Liczone od {date}. Połączenia nie są wliczone.",
  "storage.resetUsage": "Zresetuj statystyki",
  "storage.power": "Oszczędzanie energii",
  "storage.powerOff": "Wyłączone",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatycznie",
  "storage.powerNote": "Zatrzymuje większość ruchu i obrazów, aby Parley zużywał mniej baterii.",
  "storage.powerAutoNote": "Włącza się samo, gdy poziom baterii spadnie poniżej {percent} i nie jest ładowana.",
  "storage.powerAutoNow": "Teraz włączone: bateria ma {percent}.",
  "storage.powerAutoUnknown": "Ta przeglądarka nie podaje poziomu naładowania baterii, więc tryb Automatycznie pozostaje tu wyłączony.",
  "a11y.motion": "Ruch i kontrast",
  "a11y.reduceMotion": "Ogranicz ruch",
  "a11y.reduceMotionSub": "Wyłącza większość animacji",
  "a11y.highContrast": "Wysoki kontrast",
  "a11y.highContrastSub": "Mocniejsze obramowania i tekst",
  "a11y.textSize": "Rozmiar tekstu",
  "a11y.sizeDefault": "Domyślny",
  "a11y.sizeLarger": "Większy",
  "a11y.sizeLargest": "Największy",
  "a11y.textNote": "Tekst powiększa się w całej aplikacji.",
  "help.setupSub": "Twoje imię i zdjęcie, czaty do przeniesienia i powiadomienia",
  "help.shortcutsSub": "Szukanie, nowy czat, archiwum, wysyłanie",
  "help.questions": "Częste pytania",
  "help.q1": "Jak kogoś znaleźć?",
  "help.a1": "Stuknij przycisk nowej wiadomości w Czatach i szukaj po imieniu, nazwie użytkownika lub numerze telefonu. Ktoś pojawi się tylko wtedy, gdy ma konto w Parley.",
  "help.q2": "Jak założyć grupę?",
  "help.a2": "Stuknij przycisk nowej wiadomości, wybierz Nowa grupa, wybierz osoby, a potem nadaj jej nazwę.",
  "help.q3": "Czym są społeczności?",
  "help.a3": "Społeczność zawiera kanał ogłoszeń, na którym publikują tylko jej administratorzy, oraz grupy, które założą jej członkowie. Dołącz do społeczności w sekcji Społeczności.",
  "help.q4": "Jak działają zaplanowane połączenia?",
  "help.a4": "Otwórz Połączenia i stuknij Zaplanuj albo stuknij Zaplanuj w informacjach o kimś. Wybierz osobę, dzień i godzinę. Parley przypomni Ci o tym pięć minut wcześniej, a połączenie rozpoczniesz z jego karty w sekcji Nadchodzące.",
  "help.q5": "Jak działają połączenia grupowe?",
  "help.a5": "Stuknij przycisk połączenia w grupie. Połączenie głosowe lub wideo dzwoni do wszystkich w grupie, którzy są dostępni; czat głosowy do nikogo nie dzwoni, a inni dołączają, kiedy chcą. Każdy w grupie może dołączyć do trwającego połączenia z banera u góry czatu. Do 64 osób.",
  "help.q6": "Jak ukryć czat?",
  "help.a6": "Otwórz jego ekran informacji i włącz Blokadę czatu. Czat trafi do Zablokowanych czatów na górze listy Czatów, które otwiera się PIN-em.",
  "help.version": "Parley {version}", // en
  "home.pick": "Wybierz sekcję, aby zobaczyć i zmienić jej ustawienia.",
  "chats.theme": "Motyw czatu",
  "wallpaper.plain": "Jednolity",
  "wallpaper.photo": "Twoje zdjęcie",
  "wallpaper.upload": "Wyślij zdjęcie",
  "wallpaper.change": "Zmień zdjęcie",
  "wallpaper.uploading": "Wysyłanie zdjęcia…",
  "wallpaper.photoSet": "Zdjęcie ustawiono jako motyw czatu",
  "wallpaper.photoRemoved": "Usunięto zdjęcie",
  "wallpaper.remove": "Usuń zdjęcie",
  "privacy.seen": "Co widzą inni",
  "privacy.seenNote": "Moje kontakty to osoby, z którymi masz za sobą czat lub połączenie.",
  "privacy.everyoneSub": "Każdy w Parley",
  "privacy.contactsSub": "Osoby, z którymi pisałeś lub rozmawiałeś",
  "privacy.hiddenSub": "Ukryte przed wszystkimi",
  "privacy.noAddSub": "Nikt nie może Cię dodać",
  "privacy.photoNote": "Osoby, które nie widzą Twojego zdjęcia, widzą Twoje inicjały.",
  "privacy.blockedTitle": "Zablokowani",
  "privacy.blockedNote": "Zablokowane osoby nie mogą do Ciebie pisać, dzwonić ani widzieć Twojego profilu.",
  "privacy.howToBlock": "Aby kogoś zablokować, otwórz informacje o jego czacie.",
  "privacy.unblock": "Odblokuj",
  "privacy.unblockName": "Odblokuj {name}",
  "notify.style": "Styl alertów",
  "home.invite": "Zaproś znajomego",
  "home.inviteSub": "Wyślij komuś link do Parley",
  "home.inviteText": "Dołącz do mnie na Parley",
  "help.feedbackSub": "Napisz zespołowi, co działa, a co nie",
  "help.privacy": "Polityka prywatności",
  "help.privacySub": "Jak Parley obchodzi się z Twoimi danymi",
  "section.manageStorage": "Zarządzanie pamięcią",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Gdy wyłączone, zdjęcia są pomniejszane przed wysłaniem.",
  "storage.device": "Na tym urządzeniu",
  "storage.manage": "Zarządzanie pamięcią",
  "storage.manageSub": "{size} multimediów na tym urządzeniu",
  "storage.manageSubNone": "Na tym urządzeniu nie ma jeszcze żadnych multimediów",
  "storage.network": "Sieć",
  "autoDownload.title": "Automatyczne pobieranie multimediów",
  "autoDownload.mobile": "Przy użyciu danych komórkowych",
  "autoDownload.wifi": "Po połączeniu z Wi-Fi",
  "autoDownload.none": "Brak multimediów",
  "autoDownload.all": "Wszystkie multimedia",
  "autoDownload.photos": "Zdjęcia",
  "autoDownload.audio": "Dźwięk",
  "autoDownload.videos": "Filmy",
  "autoDownload.documents": "Dokumenty",
  "autoDownload.audioSub": "Wiadomości głosowe i pliki audio",
  "autoDownload.documentsSub": "Przechowywane na tym urządzeniu, więc otwierają się od razu",
  "autoDownload.note": "Twoje własne multimedia zawsze się pokazują. Komputery zawsze liczą się jako Wi-Fi.",
  "autoDownload.sheetNote": "Zaznaczone elementy pobierają się same w tej sieci. Wszystko inne czeka na stuknięcie.",
  "quality.title": "Jakość przesyłanych multimediów",
  "quality.row": "Zdjęcia i filmy",
  "quality.standard": "Jakość standardowa",
  "quality.standardSub": "Mniejsze i szybsze do wysłania, najlepsze przy danych komórkowych",
  "quality.hd": "Jakość HD",
  "quality.hdSub": "Ostrzejsze i około cztery razy większe",
  "quality.note": "Każde zdjęcie i film możesz nadal wysłać inaczej: stuknij HD przed wysłaniem.",
  "manage.onDevice": "Multimedia na tym urządzeniu",
  "manage.legendMedia": "Multimedia",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Pamięć, którą ta przeglądarka daje Parley: multimedia {media}, inne dane {other}, wolne {free}",
  "manage.honest": "Usunięcie tutaj zwalnia miejsce tylko na tym urządzeniu. Pliki pobierają się ponownie po otwarciu.",
  "manage.review": "Przejrzyj i usuń elementy",
  "manage.large": "Większe niż 5 MB",
  "manage.chats": "Czaty",
  "manage.statuses": "Aktualizacje statusu",
  "manage.other": "Other media",
  "manage.otherSub": "Z czatów, których ta przeglądarka ostatnio nie otwierała",
  "manage.count_one": "{count} plik · {size}",
  "manage.count_other": "{count} pliku · {size}",
  "manage.count_few": "{count} pliki · {size}",
  "manage.count_many": "{count} plików · {size}",
  "manage.files_one": "{count} plik",
  "manage.files_other": "{count} pliku",
  "manage.files_few": "{count} pliki",
  "manage.files_many": "{count} plików",
  "manage.emptyTitle": "Nic tu jeszcze nie ma",
  "manage.emptyText": "Multimedia, które otwierasz, są przechowywane na tym urządzeniu, więc nigdy nie pobierają się dwa razy.",
  "manage.sort": "Sortuj",
  "manage.largest": "Największe",
  "manage.newest": "Najnowsze",
  "manage.selectAll": "Zaznacz wszystko",
  "manage.selectNone": "Odznacz wszystko",
  "manage.selected_one": "Zaznaczono: {count} · {size}",
  "manage.selected_other": "Zaznaczono: {count} · {size}",
  "manage.selected_few": "Zaznaczono: {count} · {size}",
  "manage.selected_many": "Zaznaczono: {count} · {size}",
  "manage.delete": "Usuń z tego urządzenia",
  "manage.deleteTitle_one": "Usunąć {count} plik z tego urządzenia?",
  "manage.deleteTitle_other": "Usunąć {count} pliku z tego urządzenia?",
  "manage.deleteTitle_few": "Usunąć {count} pliki z tego urządzenia?",
  "manage.deleteTitle_many": "Usunąć {count} plików z tego urządzenia?",
  "manage.deleteBody": "Pozostaną w czacie. Pobiorą się ponownie z serwera Parley po otwarciu.",
  "manage.freeUp": "Zwolnij miejsce",
  "manage.freeUpTitle": "Zwolnić {size}?",
  "manage.freeUpBody": "Wiadomości pozostaną. Zdjęcia, filmy, wiadomości głosowe i dokumenty z tego czatu znikną z tego urządzenia i pobiorą się ponownie po otwarciu.",
  "manage.freed": "Zwolniono {size}",
  "manage.pick": "Zaznacz: {name}",
  "manage.chatEmpty": "Nic z tego czatu nie ma na tym urządzeniu",
  "manage.back": "Wróć do Zarządzania pamięcią",
  "manage.file": "Plik",
  "section.payments": "Płatności",
  "home.paymentsSub": "Twoje UPI ID do próśb o płatność",
  "payments.yourId": "Twoje UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Wpisz UPI ID w formacie name@bank.",
  "payments.nameLabel": "Nazwa widoczna dla płacących",
  "payments.sealedNote": "Zaszyfrowane dla Twoich własnych urządzeń. Inni widzą je tylko na kartach płatności, które im wyślesz.",
  "payments.saved": "UPI ID zapisane",
  "payments.cantSave": "To urządzenie nie może jeszcze go zapisać. Otwórz Parley na innym swoim urządzeniu i spróbuj ponownie.",
  "payments.emptyTitle": "Dodaj swoje UPI ID",
  "payments.emptyBody": "Aby inni mogli zapłacić Ci z prośby o płatność w swojej aplikacji UPI. Jest zaszyfrowane dla Twoich urządzeń; inni widzą je tylko na kartach, które im wyślesz.",
  "payments.add": "Dodaj UPI ID",
  "payments.change": "Zmień UPI ID",
  "payments.shownAs": "Widoczne jako {name}",
  "payments.idNote": "Wysyłane przez Ciebie prośby o płatność zawierają to UPI ID, zaszyfrowane w karcie.",
  "payments.showQr": "Pokaż mój kod QR UPI",
  "payments.showQrSub": "Kod, który każdy może zeskanować, aby Ci zapłacić",
  "payments.qrLabel": "Kod QR UPI do zapłaty użytkownikowi {name}",
  "payments.qrScan": "Zeskanuj w dowolnej aplikacji UPI, aby zapłacić",
  "payments.remove": "Usuń UPI ID",
  "payments.removeTitle": "Usunąć Twoje UPI ID?",
  "payments.removeBody": "Zostanie usunięte ze wszystkich Twoich urządzeń. Karty, które już wysłano, zachowują UPI ID, które zawierają.",
  "payments.lockedTitle": "Zapisane na Twoich innych urządzeniach",
  "payments.lockedSub": "Zaszyfrowane tak, że mogą je odczytać tylko Twoje urządzenia",
  "payments.lockedNote": "Pojawi się tutaj, gdy jedno z Twoich innych urządzeń z otwartym Parley wyśle temu urządzeniu klucz.",
  "payments.lockedForm": "Twoje zapisane UPI ID jest zaszyfrowane dla Twoich innych urządzeń i nie można go tu jeszcze odczytać. Otwórz na jednym z nich Parley albo wpisz je tutaj.",
  "payments.howTitle": "Jak działają płatności",
  "payments.how1": "Załącznik → Płatność w czacie prosi kogoś o zapłatę, dzieli rachunek w grupie albo płaci komuś. Zapłać przez UPI otwiera aplikację UPI płacącego z wpisaną kwotą; na komputerze pokazuje kod QR UPI do zeskanowania.",
  "payments.how2": "Parley nie przekazuje pieniędzy i nie widzi płatności. „Zapłacono” i „Otrzymano” to przyciski, które ludzie stukają na karcie, więc dla pewności sprawdź aplikację UPI lub bank.",
  "payments.how3": "Karty są szyfrowane end-to-end: serwer nigdy nie widzi kwoty, notatki ani niczyjego UPI ID.",
  "import.auto": "Każdy czat z pliku jest importowany od razu. Parley znajduje Twoje imię w każdym z nich.",
  "import.source.whatsapp": "Wybierz wyeksportowany plik .zip lub .txt",
  "import.source.telegram": "Wybierz wyeksportowany plik result.json",
  "chatBackup.downloaded": "Pobrano",
  "chats.callLogKeep": "Zachowaj do usunięcia",
  "chats.callLogKeepSub": "Połączenia zostają, dopóki ich nie usuniesz.",
  "chats.callLogDay": "1 dzień",
  "chats.callLogDaySub": "Połączenia są usuwane po jednym dniu.",
  "chats.callLogWeek": "1 tydzień",
  "chats.callLogWeekSub": "Połączenia są usuwane po tygodniu.",
  "chats.callLogQuarter": "3 miesiące",
  "chats.callLogQuarterSub": "Połączenia są usuwane po trzech miesiącach.",
  "data.downloadAction": "Pobierz",
  "data.started": "Rozpoczęto pobieranie",
  "data.preparing": "Przygotowywanie pobierania",
  "notify.status": "Status", // en
  "notify.statusSub": "Powiadomienia, gdy ktoś wspomni o Tobie w aktualizacji statusu",
  "notify.outgoingSound": "Dźwięk wysyłanych wiadomości",
  "notify.outgoingSoundSub": "Odtwarza dźwięk czatu, gdy wysyłasz wiadomość",
  "security.title": "Bezpieczeństwo",
  "security.notify": "Powiadomienia o bezpieczeństwie",
  "appearance.themeAuto": "Automatyczny",
  "appearance.themeNote": "Automatyczny podąża za jasnym lub ciemnym ustawieniem telefonu.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Otrzymasz powiadomienie na swoich innych urządzeniach, gdy Twoje konto zaloguje się w nowym miejscu.",
  "security.alertTitle": "Nowe logowanie na Twoje konto",
  "security.alertBody": "{device}. Jeśli to nie Ty, wyloguj to urządzenie w Ustawienia → Połączone urządzenia.",
  "strict.group": "Tryb ścisły",
  "strict.title": "Tryb ścisły",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Dla każdego, kto może być celem: dziennikarzy, aktywistów, osób publicznych albo kogoś nękanego.",
  "strict.onNote": "Ustawienia, które zmienił, są wstrzymane, dopóki jest włączony. Po wyłączeniu wracają do poprzedniego stanu.",
  "strict.held": "To ustawienie wymusza tryb ścisły. Wyłącz go, aby to zmienić.",
  "strict.heldShort": "Wyłączone, gdy tryb ścisły jest włączony",
  "strict.askTitle": "Włączyć tryb ścisły?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Powiadomienia o bezpieczeństwie pozostają włączone",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Włącz",
  "strict.turnedOn": "Tryb ścisły jest włączony",
  "strict.turnedOff": "Tryb ścisły jest wyłączony. Twoje ustawienia wróciły do poprzedniego stanu.",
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

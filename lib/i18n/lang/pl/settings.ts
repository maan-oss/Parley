import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const pl: Translation<typeof en> = {
  "appLock.biometric": "Odblokuj odciskiem palca lub twarzą",
  "appLock.useBiometric": "Użyj odcisku palca lub twarzy",
  "appLock.biometricReason": "Odblokuj Parley",
  "import.media.clear": "Wyczyść media",
  "import.media.clearTitle": "Usunąć multimedia ze wszystkich Twoich urządzeń?",
  "import.media.clearText": "Zdjęcia, filmy i pliki z tego czatu zostaną usunięte ze wszystkich Twoich urządzeń. Wiadomości pozostaną.",
  "import.media.clearConfirm": "Wyczyść media",
  "import.media.cleared": "Multimedia usunięte",
  "import.contacts.title": "Kontakty z pliku",
  "import.contacts.text": "Użyj pliku kontaktów (.vcf) z telefonu, iCloud lub Google Contacts.",
  "import.contacts.choose": "Wybierz plik kontaktów",
  "import.contacts.count_one": "{count} kontakt z numerem",
  "import.contacts.count_few": "{count} kontakty z numerem",
  "import.contacts.count_many": "{count} kontaktów z numerem",
  "import.contacts.count_other": "{count} kontaktu z numerem",
  "import.contacts.find": "Znajdź w Parley",
  "import.contacts.error": "Ten plik nie ma kontaktów z numerem.",
  "import.row.title": "Importuj czaty",
  "import.row.sub": "Zaimportuj czaty z WhatsApp lub Telegram",
  "import.title": "Zaimportowane czaty",
  "import.empty.title": "Brak zaimportowanych czatów",
  "import.empty.text": "Importowane czaty są szyfrowane end-to-end. Pojawiają się na wszystkich Twoich urządzeniach, a Parley nie może ich odczytać.",
  "import.count_one": "{count} wiadomość",
  "import.count_few": "{count} wiadomości",
  "import.count_many": "{count} wiadomości",
  "import.count_other": "{count} wiadomości",
  "import.files_one": "{count} plik",
  "import.files_few": "{count} pliki",
  "import.files_many": "{count} plików",
  "import.files_other": "{count} pliku",
  "import.choose": "Wybierz plik",
  "import.another": "Wybierz inny plik",
  "import.reading": "Czytanie pliku…",
  "import.review.title": "Wybierz, co zaimportować",
  "import.review.text": "Zaznacz czaty do importu. Następnie wybierz swoje imię w każdym z nich.",
  "import.review.me": "Które imię to Ty?",
  "import.review.notSure": "Nie wiem",
  "import.review.import_one": "Importuj {count} czat",
  "import.review.import_few": "Importuj {count} czaty",
  "import.review.import_many": "Importuj {count} czatów",
  "import.review.import_other": "Importuj {count} czatu",
  "import.review.none": "Wybierz czat",
  "import.saving": "Importowanie… {done} z {total}",
  "import.done.title": "Czaty zaimportowane",
  "import.done.text": "Są już tutaj i trafią na Twoje pozostałe urządzenia podczas synchronizacji.",
  "import.missing_one": "{count} plik nie był w eksporcie, więc nie można go pokazać.",
  "import.missing_few": "{count} pliki nie były w eksporcie, więc nie można ich pokazać.",
  "import.missing_many": "{count} plików nie było w eksporcie, więc nie można ich pokazać.",
  "import.missing_other": "{count} pliku nie było w eksporcie, więc nie można go pokazać.",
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
  "chats.showUpdates": "Pokaż aktualizacje",
  "chats.showUpdatesOn": "Aktualizacje pojawiają się na liście czatów",
  "chats.showUpdatesOff": "Aktualizacje są ukryte na liście czatów",
  "notify.testAlert": "Wyślij testowe powiadomienie",
  "notify.testAlertSub": "Wysyła po jednym na każde z Twoich urządzeń",
  "notify.testAlertOff": "Najpierw włącz powiadomienia powyżej",
  "notify.testAlertSend": "Wyślij",
  "notify.testSent": "Testowe powiadomienie wysłane. Powinno dotrzeć w ciągu kilku sekund.",
  "notify.testNone": "Żadne urządzenie nie jest jeszcze skonfigurowane do powiadomień.",
  "notify.testBody": "Powiadomienia działają na tym urządzeniu.",
  "privacy.messagesQuestion": "Kto może do Ciebie pisać",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Nikt nie może rozpocząć z Tobą czatu",
  "backup.sub": "Zachowaj swoje wiadomości w pliku, który otworzy tylko Twoje hasło",
  "backup.saveTitle": "Zapisz kopię zapasową",
  "backup.saveBody": "Parley zapisuje wiadomości odczytane w tej przeglądarce do jednego pliku i szyfruje go Twoim hasłem. Parley nie przechowuje tego pliku. Jeśli zgubisz hasło, kopii nie da się otworzyć.",
  "backup.passphrase": "Hasło",
  "backup.again": "Wpisz ponownie",
  "backup.save": "Zapisz kopię",
  "backup.saving": "Tworzenie kopii zapasowej…",
  "backup.saved_one": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_few": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_many": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.saved_other": "Zapisano kopię zapasową {count} wiadomości.",
  "backup.restoreTitle": "Przywróć kopię zapasową",
  "backup.restoreBody": "Wybierz plik kopii zapasowej i wpisz jego hasło. Wiadomości wrócą do tej przeglądarki, a strona zostanie przeładowana.",
  "backup.file": "Plik kopii zapasowej",
  "backup.restore": "Przywróć",
  "backup.restoring": "Przywracanie…",
  "backup.restored_one": "Przywrócono {count} wiadomość. Ponowne ładowanie…",
  "backup.restored_few": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  "backup.restored_many": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  "backup.restored_other": "Przywrócono {count} wiadomości. Ponowne ładowanie…",
  back: "Wróć do ustawień",
  title: "Ustawienia",
  "section.account": "Konto",
  "section.privacy": "Prywatność",
  "section.devices": "Połączone urządzenia",
  "section.chats": "Czaty",
  "section.notifications": "Powiadomienia",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Zdjęcie profilowe",
  "privacy.photoQuestion": "Kto może zobaczyć Twoje zdjęcie profilowe",
  "privacy.about": "O mnie",
  "privacy.aboutQuestion": "Kto może zobaczyć Twoją linijkę o sobie",
  "privacy.groups": "Grupy",
  "privacy.groupsQuestion": "Kto może dodawać Cię do grup",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Połączenia",
  "privacy.silenceCalls": "Wycisz nieznajomych",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Archiwum",
  "chats.keepArchived": "Zachowuj zarchiwizowane czaty",
  "chats.keepArchivedOn": "Nowe wiadomości ich nie odarchiwizują",
  "chats.keepArchivedOff": "Nowe wiadomości przywracają je na listę",
  "chats.links": "Linki",
  "chats.linkPreviews": "Podglądy linków",
  "chats.linkPreviewsOn": "Karty dla linków internetowych w czatach",
  "chats.linkPreviewsOff": "Bez kart i bez pobierania czegokolwiek dla wysyłanych linków",
  "chats.voiceTranscripts": "Transkrypcje wiadomości głosowych",
  "chats.voiceTranscriptsOn": "Wiadomości głosowe dostają wersję pisemną, wysyłaną razem z nimi.",
  "chats.voiceTranscriptsOff": "Wiadomości głosowe są wysyłane bez wersji pisemnej.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Historia",
  "chats.clearAll": "Wyczyść wszystkie czaty",
  "chats.clearAllSub": "Opróżnia każdy czat. Czaty pozostają na liście.",
  "chats.clearAllTitle": "Wyczyścić wszystkie czaty?",
  "chats.clearAllBody": "Każda wiadomość zostanie usunięta z Twoich czatów. Grupy i kontakty pozostają.",
  "chats.clearAllAction": "Wyczyść wszystko",
  "chats.cleared": "Wyczyszczono wszystkie czaty",
  "locked.count_one": "{count} czat, otwierany PIN-em",
  "locked.count_few": "{count} czaty, otwierane PIN-em",
  "locked.count_many": "{count} czatów, otwieranych PIN-em",
  "locked.count_other": "{count} czatów, otwieranych PIN-em",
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
  "notify.blocked": "Zablokowane w ustawieniach witryn przeglądarki",
  "notify.closedUnsupported": "Ta przeglądarka nie może pokazywać alertów, gdy Parley jest zamknięte",
  "notify.messages": "Wiadomości",
  "notify.messagesSub": "Nowe wiadomości w czatach jeden na jeden",
  "notify.groups": "Grupy",
  "notify.groupsSub": "Nowe wiadomości w grupach i ogłoszeniach",
  "notify.calls": "Połączenia",
  "notify.callsSub": "Przychodzące połączenia głosowe i wideo",
  "notify.previews": "Pokazuj podglądy",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.pop": "Pop",
  "tone.popHint": "Krótki, rosnący dźwięk",
  "tone.chime": "Dzwonek",
  "tone.chimeHint": "Trzy rosnące dźwięki",
  "tone.drop": "Kropla",
  "tone.dropHint": "Opadająca kropla wody",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Zapisane na Twoim koncie",
  "storage.chats": "Czaty",
  "storage.texts": "Wiadomości tekstowe",
  "storage.media": "Zdjęcia, wiadomości głosowe i naklejki",
  "storage.documents": "Dokumenty",
  "storage.none": "Brak",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statusy",
  "storage.statusesValue": "{mine} Twoich · {others} od innych",
  "storage.calls": "Wpisy w dzienniku połączeń",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "Szukanie, nowy czat, archiwum, wysyłanie",
  "help.questions": "Częste pytania",
  "help.q1": "Jak kogoś znaleźć?",
  "help.a1": "Stuknij przycisk nowej wiadomości w Czatach i szukaj po imieniu, nazwie użytkownika lub numerze telefonu. Ktoś pojawi się tylko wtedy, gdy ma konto w Parley.",
  "help.q2": "Jak założyć grupę?",
  "help.a2": "Stuknij przycisk nowej wiadomości, wybierz Nowa grupa, wybierz osoby, a potem nadaj jej nazwę.",
  "help.q3": "Czym są społeczności?",
  "help.a3": "Społeczność zawiera kanał ogłoszeń, na którym publikują tylko jej administratorzy, oraz grupy, które założą jej członkowie. Dołącz do społeczności w sekcji Społeczności.",
  "help.q4": "Jak działają zaplanowane połączenia?",
  "help.q5": "Jak działają połączenia grupowe?",
  "help.q6": "Jak ukryć czat?",
  "help.a6": "Otwórz jego ekran informacji i włącz Blokadę czatu. Czat trafi do Zablokowanych czatów na górze listy Czatów, które otwiera się PIN-em.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Każdy w Parley",
  "privacy.contactsSub": "Osoby, z którymi pisałeś lub rozmawiałeś",
  "privacy.hiddenSub": "Ukryte przed wszystkimi",
  "privacy.noAddSub": "Nikt nie może Cię dodać",
  "privacy.photoNote": "Osoby, które nie widzą Twojego zdjęcia, widzą Twoje inicjały.",
  "privacy.blockedTitle": "Zablokowani",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Aby kogoś zablokować, otwórz informacje o jego czacie.",
  "privacy.unblock": "Odblokuj",
  "privacy.unblockName": "Odblokuj {name}",
  "notify.style": "Styl alertów",
  "notify.reactions": "Reakcje",
  "notify.reactionsSub": "Gdy ktoś zareaguje na Twoją wiadomość",
  "chats.callLog": "Historia połączeń",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Historia połączeń jest zachowywana, dopóki jej nie usuniesz",
  "chats.callLogOn": "Dzienniki połączeń są usuwane po {length}",
  "chats.fullQuality": "Wysyłaj zdjęcia w pełnej jakości",
  "chats.fullQualitySub": "Zdjęcia zachowują rozmiar i szczegóły",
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
  "clockOff": "Zegar na urządzeniu różni się o {minutes} min, więc czasy wysyłanych wiadomości mogą być błędne. Włącz automatyczną datę i godzinę w ustawieniach urządzenia.",
  "home.invite": "Zaproś znajomego",
  "home.inviteSub": "Wyślij komuś link do Parley",
  "home.inviteText": "Dołącz do mnie na Parley",
  "help.feedbackSub": "Napisz zespołowi, co działa, a co nie",
  "help.privacy": "Polityka prywatności",
  "help.privacySub": "Jak Parley obchodzi się z Twoimi danymi",
  "storage.sent": "Wysłano",
  "storage.received": "Odebrano",
  "storage.mediaSent": "Wysłane zdjęcia, filmy, wiadomości głosowe i pliki",
  "storage.mediaReceived": "Odebrane zdjęcia, filmy, wiadomości głosowe i pliki",
  "storage.lessData": "Używaj mniej danych w połączeniach",
  "storage.lessDataOn": "Niższa jakość, mniej danych",
  "storage.lessDataOff": "Pełna jakość",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Użycie sieci",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Chroń adres IP w połączeniach",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Zezwalaj na efekty kamery",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Połączenia od nieznajomych",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Dzwoń jak zwykle",
  "privacy.filterNeverSub": "Każdy, kto może do Ciebie dzwonić, dodzwoni się normalnie.",
  "privacy.filterAsk": "Pytaj, dlaczego dzwonią",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Twoje imię i zdjęcie, czaty do przeniesienia i powiadomienia",
  "help.a4": "Otwórz Połączenia i stuknij Zaplanuj albo stuknij Zaplanuj w informacjach o kimś. Wybierz osobę, dzień i godzinę. Parley przypomni Ci o tym pięć minut wcześniej, a połączenie rozpoczniesz z jego karty w sekcji Nadchodzące.",
  "help.a5": "Stuknij przycisk połączenia w grupie. Połączenie głosowe lub wideo dzwoni do wszystkich w grupie, którzy są dostępni; czat głosowy do nikogo nie dzwoni, a inni dołączają, kiedy chcą. Każdy w grupie może dołączyć do trwającego połączenia z banera u góry czatu. Do 16 osób.",
  "locked.note": "Blokada czatu ukrywa czaty na Twoich ekranach, a ich powiadomienia nie pokazują imion ani treści. Zablokowane czaty są szyfrowane od końca do końca jak każdy inny czat; PIN tylko ukrywa je na tym urządzeniu.",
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
  "data.preparing": "Przygotowywanie pobierania",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const de: Translation<typeof en> = {
  "import.contacts.title": "Kontakte aus einer Datei",
  "import.contacts.text": "Verwende eine Kontaktdatei (.vcf) von deinem Telefon, aus iCloud oder Google Contacts.",
  "import.contacts.choose": "Kontaktdatei auswählen",
  "import.contacts.count_one": "{count} Kontakt mit Nummer",
  "import.contacts.count_other": "{count} Kontakte mit Nummer",
  "import.contacts.find": "Auf Parley suchen",
  "import.contacts.error": "Diese Datei enthält keine Kontakte mit Nummer.",
  "import.row.title": "Chats importieren",
  "import.row.sub": "Chats aus WhatsApp oder Telegram übernehmen",
  "import.title": "Importierte Chats",
  "import.empty.title": "Keine importierten Chats",
  "import.empty.text": "Importierte Chats sind Ende-zu-Ende-verschlüsselt. Sie erscheinen auf allen deinen Geräten, und Parley kann sie nicht lesen.",
  "import.count_one": "{count} Nachricht",
  "import.count_other": "{count} Nachrichten",
  "import.files_one": "{count} Datei",
  "import.files_other": "{count} Dateien",
  "import.choose": "Datei auswählen",
  "import.another": "Andere Datei auswählen",
  "import.reading": "Datei wird gelesen…",
  "import.review.title": "Auswählen, was importiert werden soll",
  "import.review.text": "Markiere die Chats, die du übernehmen möchtest. Wähle dann in jedem deinen Namen aus.",
  "import.review.me": "Welcher Name bist du?",
  "import.review.notSure": "Nicht sicher",
  "import.review.import_one": "{count} Chat importieren",
  "import.review.import_other": "{count} Chats importieren",
  "import.review.none": "Chat auswählen",
  "import.saving": "Importieren… {done} von {total}",
  "import.done.title": "Chats importiert",
  "import.done.text": "Sie sind jetzt da und gelangen beim Synchronisieren auf deine anderen Geräte.",
  "import.missing_one": "{count} Datei war nicht im Export enthalten und kann daher nicht angezeigt werden.",
  "import.missing_other": "{count} Dateien waren nicht im Export enthalten und können daher nicht angezeigt werden.",
  "import.error.notExport": "Das ist kein Export aus WhatsApp oder Telegram.",
  "import.error.read": "Parley konnte diese Datei nicht lesen.",
  "import.viewer.note": "Ende-zu-Ende-verschlüsselt. Parley kann diese Chats nicht lesen, und sie erscheinen auf allen deinen Geräten.",
  "import.syncing": "Wird an deine anderen Geräte gesendet…",
  "import.media.missing": "Nicht im Export enthalten",
  "import.media.open": "Öffnen",
  "import.remove": "Chat entfernen",
  "import.remove.title": "Diesen Chat entfernen?",
  "import.remove.text": "Er wird von diesem Gerät und von deinen anderen Geräten entfernt. Deine Exportdatei bleibt unverändert.",
  "import.remove.confirm": "Entfernen",
  "import.how.title": "So exportierst du",
  "import.how.whatsapp": "Öffne in WhatsApp den Chat und wähle Chat exportieren. Wähle Medien einschließen, um Fotos und Sprachnachrichten zu übernehmen, und speichere dann die Datei.",
  "import.how.telegram": "Wähle in Telegram Desktop Chatverlauf exportieren und JSON aus. Wähle dann diese Datei hier aus.",
  "privacy.messagesQuestion": "Wer Ihnen Nachrichten schreiben kann",
  "privacy.messagesNote": "Wer Ihnen keine Nachrichten senden darf, erfährt das, wenn er versucht, einen Chat zu beginnen.",
  "privacy.noMessagesSub": "Niemand kann einen Chat mit Ihnen beginnen",
  "backup.sub": "Bewahren Sie Ihre Nachrichten in einer Datei auf, die nur Ihre Passphrase öffnet",
  "backup.saveTitle": "Backup speichern",
  "backup.saveBody": "Parley schreibt die Nachrichten, die dieser Browser gelesen hat, in eine Datei und verschlüsselt sie mit Ihrer Passphrase. Parley bewahrt die Datei nicht auf. Wenn Sie die Passphrase verlieren, lässt sich das Backup nicht mehr öffnen.",
  "backup.passphrase": "Passphrase",
  "backup.again": "Erneut eingeben",
  "backup.save": "Backup speichern",
  "backup.saving": "Backup wird erstellt…",
  "backup.saved_one": "Backup von {count} Nachricht gespeichert.",
  "backup.saved_other": "Backup von {count} Nachrichten gespeichert.",
  "backup.restoreTitle": "Backup wiederherstellen",
  "backup.restoreBody": "Wählen Sie eine Backup-Datei aus und geben Sie ihre Passphrase ein. Die Nachrichten kommen auf diesen Browser zurück, und die Seite wird neu geladen.",
  "backup.file": "Backup-Datei",
  "backup.restore": "Wiederherstellen",
  "backup.restoring": "Wird wiederhergestellt…",
  "backup.restored_one": "{count} Nachricht wiederhergestellt. Wird neu geladen…",
  "backup.restored_other": "{count} Nachrichten wiederhergestellt. Wird neu geladen…",
  "section.chatBackup": "Chat-Backup",
  "chatBackup.row": "Chat-Backup",
  "chatBackup.rowOff": "Aus",
  "chatBackup.rowLast": "Letztes Backup: {when}",
  "chatBackup.rowNone": "An, das erste Backup ist noch nicht fertig",
  "chatBackup.offTitle": "Sichern Sie Ihre Chats",
  "chatBackup.offBody": "Holen Sie Ihre Nachrichten zurück, wenn Sie Ihr Telefon verlieren oder wechseln – ganz ohne weiteres Gerät. Nur Ihr Wiederherstellungsschlüssel oder Ihr Passkey kann das Backup öffnen. Parley kann es nicht.",
  "chatBackup.turnOn": "Backup aktivieren",
  "chatBackup.onTitle": "Ihre Chats sind gesichert",
  "chatBackup.noneYetTitle": "Backup ist aktiviert",
  "chatBackup.noneYet": "Das erste Backup ist noch nicht fertig.",
  "chatBackup.lastBackup": "Letztes Backup",
  "chatBackup.size": "Größe",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Auf diesem Gerät erstellt",
  "chatBackup.madeOn": "Erstellt auf {device}",
  "chatBackup.otherDevice": "{device} erstellt Ihre Backups. Sichern Sie jetzt, um sie stattdessen auf diesem Gerät zu erstellen.",
  "chatBackup.deviceGone": "Das Gerät, das Ihre Backups erstellt hat, wurde abgemeldet. Sichern Sie jetzt, um auf diesem Gerät weiterzumachen.",
  "chatBackup.olderOnServer": "Auf dem Parley-Server liegt ein älteres Backup als das letzte, das dieses Gerät erstellt hat. Deshalb ist jetzt ein neues fällig.",
  "chatBackup.backUpNow": "Jetzt sichern",
  "chatBackup.preparing": "Nachrichten werden verschlüsselt…",
  "chatBackup.backingUp": "Wird gesichert… {percent}",
  "chatBackup.sent": "{size} gesendet, Ende-zu-Ende-verschlüsselt",
  "chatBackup.finishing": "Wird abgeschlossen…",
  "chatBackup.doneToast": "Ihre Chats sind gesichert.",
  "chatBackup.settings": "Sichern",
  "chatBackup.frequency": "Automatisch sichern",
  "chatBackup.daily": "Täglich",
  "chatBackup.dailySub": "Einmal am Tag, während Parley geöffnet ist",
  "chatBackup.weekly": "Wöchentlich",
  "chatBackup.weeklySub": "Einmal pro Woche, während Parley geöffnet ist",
  "chatBackup.monthly": "Monatlich",
  "chatBackup.monthlySub": "Einmal im Monat, während Parley geöffnet ist",
  "chatBackup.off": "Aus",
  "chatBackup.offSub": "Nur wenn Sie auf „Jetzt sichern“ tippen",
  "chatBackup.videos": "Videos einschließen",
  "chatBackup.videosOn": "Videos lassen sich auf einem neuen Telefon abspielen",
  "chatBackup.videosOff": "Videos bleiben auf einem neuen Telefon gesperrt",
  "chatBackup.wifi": "Nur über WLAN sichern",
  "chatBackup.wifiOn": "Automatische Backups warten auf WLAN",
  "chatBackup.wifiOff": "Automatische Backups nutzen auch mobile Daten",
  "chatBackup.settingsNote": "Ein Backup enthält den Text Ihrer Nachrichten und die Schlüssel zu Ihren Fotos, Videos und Dokumenten. Die Dateien selbst bleiben verschlüsselt auf dem Parley-Server, deshalb bleibt ein Backup klein.",
  "chatBackup.protection": "Ende-zu-Ende-Verschlüsselung",
  "chatBackup.byKey": "Mit einem Wiederherstellungsschlüssel geschützt",
  "chatBackup.byKeySub": "Ihr 64-stelliger Schlüssel öffnet es",
  "chatBackup.byPasskey": "Mit einem Passkey geschützt",
  "chatBackup.byPasskeySub": "Ihr Fingerabdruck, Ihr Gesicht oder Ihre Displaysperre öffnet es",
  "chatBackup.protectionNote": "Parley kann Ihr Backup nicht öffnen und seinen Schlüssel nicht zurücksetzen. Ohne Ihren Schlüssel oder Passkey lässt sich das Backup nicht wiederherstellen.",
  "chatBackup.changeTitle": "Schutz ändern",
  "chatBackup.changeKey": "Wiederherstellungsschlüssel ändern",
  "chatBackup.changeKeySub": "Neuen Schlüssel erhalten. Der alte funktioniert dann nicht mehr.",
  "chatBackup.usePasskey": "Stattdessen Passkey verwenden",
  "chatBackup.usePasskeySub": "Mit Fingerabdruck, Gesicht oder Displaysperre entsperren",
  "chatBackup.useKey": "Stattdessen Wiederherstellungsschlüssel verwenden",
  "chatBackup.useKeySub": "Ein 64-stelliger Schlüssel, der auf jedem Telefon funktioniert",
  "chatBackup.changeNote": "Ihr Backup wird sofort neu verschlüsselt. Der alte Schutz funktioniert danach nicht mehr.",
  "chatBackup.restoreRow": "Aus Backup wiederherstellen",
  "chatBackup.restoreRowSub": "Nachrichten aus Ihrem Backup auf dieses Gerät zurückholen",
  "chatBackup.fileGroup": "Backup-Datei",
  "chatBackup.fileRow": "Backup-Datei",
  "chatBackup.turnOff": "Backup deaktivieren",
  "chatBackup.turnOffSub": "Löscht Ihr Backup vom Parley-Server",
  "chatBackup.turnOffTitle": "Chat-Backup deaktivieren?",
  "chatBackup.turnOffBody": "Ihr Backup wird jetzt vom Parley-Server gelöscht. Die Nachrichten auf Ihren Geräten bleiben erhalten.",
  "chatBackup.turnOffAction": "Deaktivieren",
  "chatBackup.turnedOff": "Chat-Backup ist deaktiviert. Ihr Backup wurde gelöscht.",
  "chatBackup.protectTitle": "Backup schützen",
  "chatBackup.protectBody": "Wählen Sie, womit Ihr Backup geöffnet wird. Parley kann es weder öffnen noch für Sie zurücksetzen.",
  "chatBackup.passkeyOption": "Passkey",
  "chatBackup.passkeyOptionSub": "Ihr Fingerabdruck, Ihr Gesicht oder Ihre Displaysperre. Ideal, wenn Ihre Passkeys mit Ihnen auf ein neues Telefon umziehen.",
  "chatBackup.passkeyNo": "Dieser Browser kann ein Backup nicht mit einem Passkey schützen.",
  "chatBackup.keyOption": "64-stelliger Wiederherstellungsschlüssel",
  "chatBackup.keyOptionSub": "Notieren Sie ihn oder speichern Sie ihn in einem Passwort-Manager. Funktioniert auf jedem Telefon.",
  "chatBackup.recommended": "Empfohlen",
  "chatBackup.continue": "Weiter",
  "chatBackup.keyTitle": "Ihr Wiederherstellungsschlüssel",
  "chatBackup.keyBody": "Notieren Sie ihn oder bewahren Sie ihn an einem sicheren Ort auf, nicht auf diesem Telefon. Sie brauchen ihn, um Ihre Chats wiederherzustellen, und Parley kann ihn nicht erneut anzeigen.",
  "chatBackup.keyAria": "Wiederherstellungsschlüssel, 16 Gruppen mit je 4 Ziffern",
  "chatBackup.copy": "Kopieren",
  "chatBackup.copied": "Schlüssel kopiert. Fügen Sie ihn an einem sicheren Ort ein.",
  "chatBackup.download": "Als Datei speichern",
  "chatBackup.saved": "Ich habe ihn gespeichert",
  "chatBackup.group": "Gruppe {n}",
  "chatBackup.groupDigits": "Gruppe {n}: {digits}",
  "chatBackup.confirmTitle": "Schlüssel bestätigen",
  "chatBackup.confirmBody": "Geben Sie die Gruppen {a} und {b} Ihres Wiederherstellungsschlüssels ein, damit Sie sicher sind, dass Sie ihn haben.",
  "chatBackup.confirmWrong": "Das passt nicht zu Ihrem Schlüssel. Prüfen Sie diese beiden Gruppen und versuchen Sie es erneut.",
  "chatBackup.showAgain": "Schlüssel anzeigen",
  "chatBackup.confirm": "Backup aktivieren",
  "chatBackup.confirmChange": "Neuen Schlüssel verwenden",
  "chatBackup.passkeyWaiting": "Verwenden Sie Ihren Passkey, um das Backup zu schützen…",
  "chatBackup.passkeyName": "Chat-Backup",
  "chatBackup.keyFileTitle": "Parley-Chat-Backup: Wiederherstellungsschlüssel für @{handle}",
  "chatBackup.keyFileNote": "Bewahren Sie dies an einem sicheren Ort auf, nicht auf Ihrem Telefon. Es öffnet Ihr Chat-Backup, und Parley kann es nicht zurücksetzen.",
  "chatBackup.restoreTitle": "Chats wiederherstellen",
  "chatBackup.restoreFrom": "Backup: {when}",
  "chatBackup.restoreSize": "{size}, erstellt auf {device}",
  "chatBackup.restoreBody": "Geben Sie den Wiederherstellungsschlüssel ein, den Sie beim Aktivieren des Backups gespeichert haben.",
  "chatBackup.restorePasskeyBody": "Dieses Backup ist mit einem Passkey geschützt. Verwenden Sie ihn, um Ihre Chats wiederherzustellen.",
  "chatBackup.keyLabel": "Wiederherstellungsschlüssel",
  "chatBackup.keyPlaceholder": "64 Ziffern",
  "chatBackup.keyCount": "{count} von 64 Ziffern",
  "chatBackup.restore": "Wiederherstellen",
  "chatBackup.restorePasskey": "Mit Passkey wiederherstellen",
  "chatBackup.notNow": "Nicht jetzt",
  "chatBackup.checking": "Schlüssel wird geprüft…",
  "chatBackup.downloading": "{got} von {total}",
  "chatBackup.restoring": "Wird wiederhergestellt… {percent}",
  "chatBackup.restoredTitle": "Chats wiederhergestellt",
  "chatBackup.restored_one": "{count} Nachricht wurde aus Ihrem Backup wiederhergestellt.",
  "chatBackup.restored_other": "{count} Nachrichten wurden aus Ihrem Backup wiederhergestellt.",
  "chatBackup.restoredNone": "Alles aus Ihrem Backup war bereits auf diesem Gerät.",
  "chatBackup.restoredNote": "Eine Nachricht, die nach {when} eingegangen ist, zeigt „Warten auf diese Nachricht“, bis Sie auf „Erneut anfordern“ tippen, damit das Telefon des Absenders sie erneut sendet.",
  "chatBackup.close": "Fertig",
  "chatBackup.unlockTitle": "Von diesem Gerät sichern",
  "chatBackup.unlockBody": "Geben Sie Ihren Wiederherstellungsschlüssel einmal ein, damit dieses Gerät Ihre Backups erstellen kann.",
  "chatBackup.unlockPasskeyBody": "Verwenden Sie Ihren Passkey einmal, damit dieses Gerät Ihre Backups erstellen kann.",
  "chatBackup.unlock": "Weiter",
  "chatBackup.unlockPasskey": "Passkey verwenden",
  "chatBackup.offerOther": "Sie können dieses Gerät auch auf einem angemeldeten Telefon oder Computer bestätigen.",
  "back": "Zurück zu den Einstellungen",
  "title": "Einstellungen",
  "section.account": "Konto",
  "section.privacy": "Datenschutz",
  "section.devices": "Verknüpfte Geräte",
  "section.chats": "Chats",
  "section.notifications": "Benachrichtigungen",
  "section.appearance": "Darstellung",
  "section.accessibility": "Barrierefreiheit",
  "section.storage": "Ihre Daten",
  "section.help": "Hilfe und Info",
  "section.notFound": "Nicht gefunden",
  "section.missing": "Diese Einstellungsseite gibt es nicht.",
  "appearance.theme": "Design",
  "appearance.themeLight": "Hell",
  "appearance.themeDark": "Dunkel",
  "appearance.languageHint": "Menüs und Bezeichnungen ändern sich sofort. Nachrichten bleiben in der Sprache, in der sie geschrieben wurden.",
  "home.aboutEmpty": "Eine Info-Zeile hinzufügen",
  "home.accountSub": "Profil, Benutzername, Passwort",
  "home.privacySub": "Zuletzt online, Lesebestätigungen",
  "home.devicesSub": "Wo Sie angemeldet sind",
  "home.chatsSub": "Backup, Verlauf, Fotoqualität",
  "home.notificationsSub": "Nachrichten, Gruppen und Anrufe",
  "home.accessibilitySub": "Design, Textgröße, Sprache",
  "home.helpSub": "Fragen, Fehler melden, Datenschutz",
  "home.signOut": "Abmelden",
  "home.signingOut": "Wird abgemeldet…",
  "home.signOutTitle": "Von Parley abmelden?",
  "home.signOutBody": "Dieser Browser vergisst Ihre Chats und Schlüssel. Sie können sich jederzeit wieder anmelden.",
  "home.signOutAction": "Abmelden",
  "home.signedInAs": "Angemeldet als {handle}",
  "account.photoUpdated": "Profilfoto aktualisiert",
  "account.photoRemoved": "Profilfoto entfernt",
  "account.name": "Name",
  "account.about": "Info",
  "account.saveProfile": "Profil speichern",
  "account.profileSaved": "Profil gespeichert",
  "account.saving": "Wird gespeichert…",
  "profile.editName": "Namen bearbeiten",
  "profile.editAbout": "Info bearbeiten",
  "profile.addAbout": "Schreiben Sie eine Zeile über sich",
  "profile.hint": "Tippen Sie auf Ihren Namen, Ihre Zeile oder Ihr Banner, um es zu ändern.",
  "profile.bannerUpdated": "Banner aktualisiert",
  "profile.bannerRemoved": "Banner entfernt",
  "qr.open": "QR-Code",
  "qr.title": "QR-Code",
  "qr.mine": "Mein Code",
  "qr.scan": "Code scannen",
  "qr.contact": "Parley-Kontakt",
  "qr.codeLabel": "QR-Code, um {name} auf Parley zu schreiben",
  "qr.private": "Ihr QR-Code ist privat. Alle, mit denen Sie ihn teilen, können ihn scannen und Ihnen schreiben, auch wenn Ihnen sonst nur Ihre Kontakte schreiben können.",
  "qr.copyLink": "Link kopieren",
  "qr.copied": "Link kopiert",
  "qr.shareText": "Schreiben Sie {name} auf Parley",
  "qr.reset": "QR-Code zurücksetzen",
  "qr.resetTitle": "QR-Code zurücksetzen?",
  "qr.resetBody": "Ihr aktueller QR-Code und Link funktionieren dann nicht mehr. Wer sie hat, braucht Ihren neuen Code.",
  "qr.resetAction": "Zurücksetzen",
  "qr.resetDone": "QR-Code zurückgesetzt",
  "qr.pointCamera": "Richten Sie die Kamera auf einen Parley-QR-Code",
  "qr.scanHint": "Scannen Sie den Parley-QR-Code einer Person, um zu sehen, wer es ist, und ihr zu schreiben.",
  "qr.fromPhoto": "Aus einem Foto scannen",
  "qr.scanAgain": "Erneut scannen",
  "qr.reading": "Foto wird gelesen…",
  "bump.open": "Zum Teilen aneinanderstoßen",
  "bump.title": "Zum Teilen aneinanderstoßen",
  "bump.listenTitle": "Halten Sie die Telefone aneinander",
  "bump.timeout": "Kein Telefon war nah genug",
  "bump.again": "Erneut versuchen",
  "bump.noSound": "Dieser Browser kann nicht über Ton teilen",
  "bump.micOff": "Erlauben Sie Parley den Zugriff auf das Mikrofon, um aneinanderzustoßen",
  "bump.save": "Kontakt speichern",
  "bump.notNow": "Nicht jetzt",
  "bump.saved": "In Ihren Kontakten gespeichert",
  "username.title": "Benutzername",
  "username.changed": "Ihr Benutzername ist jetzt {handle}",
  "username.wait": "Sie haben Ihren Benutzernamen kürzlich geändert. Sie können ihn am {date} wieder ändern.",
  "username.invalid": "Verwenden Sie 3 bis 24 Kleinbuchstaben, Zahlen, Punkte oder Unterstriche.",
  "username.rules": "3 bis 24 Kleinbuchstaben, Zahlen, Punkte oder Unterstriche. Sie können ihn alle 14 Tage ändern.",
  "username.change": "Benutzernamen ändern",
  "phone.title": "Telefonnummer",
  "phone.placeholder": "Optional, z. B. +49 170 1234567",
  "phone.hint": "Personen können Sie über Ihre Nummer finden, wenn sie auf Parley suchen. Ihre Nummer wird in den Suchergebnissen nie angezeigt.",
  "phone.save": "Nummer speichern",
  "phone.saved": "Telefonnummer gespeichert",
  "phone.removed": "Telefonnummer entfernt",
  "password.title": "Passwort",
  "password.mismatch": "Die neuen Passwörter stimmen nicht überein.",
  "password.changed": "Passwort geändert. Andere Geräte wurden abgemeldet.",
  "password.current": "Aktuelles Passwort",
  "password.newPlaceholder": "Neues Passwort ({min} oder mehr Zeichen)",
  "password.new": "Neues Passwort",
  "password.againPlaceholder": "Geben Sie das neue Passwort erneut ein",
  "password.confirm": "Neues Passwort bestätigen",
  "password.changing": "Wird geändert…",
  "password.change": "Passwort ändern",
  "twoStep.title": "Zwei-Schritt-Bestätigung",
  "passkeys.title": "Passkeys",
  "passkeys.intro": "Melden Sie sich mit Ihrem Fingerabdruck, Gesicht oder Bildschirmsperre statt mit Ihrem Passwort an.",
  "passkeys.none": "Noch keine Passkeys.",
  "passkeys.addedOn": "Hinzugefügt am {date}",
  "passkeys.lastUsed": "Zuletzt verwendet am {date}",
  "passkeys.neverUsed": "Noch nicht verwendet",
  "passkeys.namePlaceholder": "Diesen Passkey benennen",
  "passkeys.add": "Passkey hinzufügen",
  "passkeys.remove": "Entfernen",
  "passkeys.removeTitle": "Diesen Passkey entfernen?",
  "passkeys.removeText": "Sie können sich damit nicht mehr anmelden.",
  "passkeys.removed": "Passkey entfernt",
  "passkeys.added": "Passkey hinzugefügt",
  "passkeys.unsupported": "Dieser Browser kann keine Passkeys verwenden.",
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Zwei-Schritt-Bestätigung ist aktiv",
  "twoStep.turnedOff": "Zwei-Schritt-Bestätigung ist deaktiviert",
  "twoStep.checking": "Wird geprüft…",
  "twoStep.onText": "Aktiv. Zum Anmelden ist ein Code aus Ihrer Authenticator-App nötig.",
  "twoStep.yourPassword": "Ihr Passwort",
  "twoStep.passwordLabel": "Passwort zum Deaktivieren der Zwei-Schritt-Bestätigung",
  "twoStep.turnOff": "Deaktivieren",
  "twoStep.turnOffButton": "Zwei-Schritt-Bestätigung deaktivieren",
  "twoStep.setupText": "Fügen Sie diesen Schlüssel einer Authenticator-App hinzu und geben Sie dann den sechsstelligen Code ein, den sie anzeigt.",
  "twoStep.copyKey": "Einrichtungsschlüssel kopieren",
  "twoStep.keyCopied": "Einrichtungsschlüssel kopiert",
  "twoStep.codePlaceholder": "6-stelliger Code",
  "twoStep.codeLabel": "Code aus Ihrer App",
  "twoStep.turnOn": "Aktivieren",
  "twoStep.offText": "Deaktiviert. Fügen Sie einen zweiten Schritt hinzu, um sich von einem neuen Gerät aus anzumelden.",
  "twoStep.setUp": "Einrichten",
  "recovery.title": "Wiederherstellungscode",
  "recovery.created": "Neuer Wiederherstellungscode erstellt. Der alte funktioniert nicht mehr.",
  "recovery.text": "Verwenden Sie diesen Code mit Ihrem Benutzernamen, um ein vergessenes Passwort zurückzusetzen. Wenn Sie einen neuen Code erstellen, funktioniert der alte nicht mehr.",
  "recovery.passwordLabel": "Passwort zum Erstellen eines neuen Wiederherstellungscodes",
  "recovery.createCode": "Neuen Code erstellen",
  "recovery.createNew": "Neuen Wiederherstellungscode erstellen",
  "recovery.sheetTitle": "Ihr neuer Wiederherstellungscode",
  "recovery.sheetText": "Schreiben Sie ihn auf und bewahren Sie ihn sicher auf. Er wird nicht noch einmal angezeigt.",
  "recovery.saved": "Ich habe ihn gespeichert",
  "data.download": "Meine Daten herunterladen",
  "data.downloadSub": "Eine ZIP-Datei mit Ihren Chats, Anrufen, Status-Updates, Einstellungen und Medien",
  "deleteAccount.row": "Konto löschen",
  "deleteAccount.rowSub": "Entfernt Ihr Profil, die von Ihnen begonnenen Chats und Ihre Daten",
  "deleteAccount.title": "Ihr Konto löschen?",
  "deleteAccount.body": "Das kann nicht rückgängig gemacht werden. Sie verlassen jede Gruppe, Ihre Nachrichten werden aus den Chats entfernt, und Ihre Kontakte sehen dort, wo Sie waren, „Gelöschtes Konto“.",
  "deleteAccount.name": "Gelöschtes Konto",
  "deleteAccount.passwordLabel": "Passwort zum Löschen des Kontos",
  "deleteAccount.keep": "Konto behalten",
  "deleteAccount.deleting": "Wird gelöscht…",
  "visibility.everyone": "Alle",
  "visibility.contacts": "Meine Kontakte",
  "visibility.nobody": "Niemand",
  "privacy.lastSeen": "Zuletzt online",
  "privacy.lastSeenQuestion": "Wer sehen kann, wann Sie zuletzt online waren",
  "privacy.lastSeenNote": "Wenn Sie „Niemand“ wählen, sehen Sie auch nicht mehr, wann andere zuletzt online waren.",
  "privacy.photo": "Profilfoto",
  "privacy.photoQuestion": "Wer Ihr Profilfoto sehen kann",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Wer Ihre Info-Zeile sehen kann",
  "privacy.groups": "Gruppen",
  "privacy.groupsQuestion": "Wer Sie zu Gruppen hinzufügen kann",
  "privacy.groupsNote": "Wer Sie nicht hinzufügen darf, kann Ihnen stattdessen einen Link zum Beitreten senden.",
  "privacy.calls": "Anrufe",
  "privacy.callFiltering": "Anrufe von unbekannten Personen",
  "privacy.callFilteringNote": "Anrufe von Ihren Kontakten klingeln immer.",
  "privacy.filterNever": "Wie gewohnt klingeln",
  "privacy.filterNeverSub": "Alle, die Sie anrufen können, kommen durch.",
  "privacy.filterAsk": "Nach dem Grund des Anrufs fragen",
  "privacy.filterAskSub": "Anrufer sagen, wer sie sind und warum sie anrufen, bevor es klingelt.",
  "privacy.silenceCalls": "Unbekannte Anrufer stummschalten",
  "privacy.silenceCallsSub": "Sie klingeln nicht und erscheinen als verpasste Anrufe.",
  "privacy.protectIp": "IP-Adresse in Anrufen schützen",
  "privacy.protectIpSub": "Anrufe laufen über den Relay-Server von Parley, sodass Ihre IP-Adresse verborgen bleibt.",
  "privacy.cameraEffects": "Kameraeffekte erlauben",
  "privacy.cameraEffectsSub": "Filter und Hintergründe in Videoanrufen.",
  "privacy.messages": "Nachrichten",
  "privacy.readReceipts": "Lesebestätigungen",
  "privacy.readReceiptsSub": "Blaue Häkchen, wenn Sie eine Nachricht gelesen haben",
  "privacy.typing": "Tipp-Anzeige",
  "privacy.typingSub": "Andere sehen, wenn Sie schreiben",
  "privacy.blocked": "Blockiert ({count})",
  "privacy.noneBlocked": "Niemand ist blockiert",
  "privacy.unknownPerson": "Unbekannte Person",
  "privacy.unblocked": "Blockierung aufgehoben",
  "devices.title": "Parley in einem anderen Browser verwenden",
  "devices.text": "Zeigen Sie hier einen Code an, scannen oder geben Sie ihn dort ein und erlauben Sie es dann. Auf dem neuen Browser ist kein Passwort nötig.",
  "devices.signedIn": "Angemeldet",
  "devices.thisDevice": "{device} · dieses Gerät",
  "devices.activeNow": "Jetzt aktiv · seit {since}",
  "devices.lastActive": "Zuletzt aktiv {when} · seit {since}",
  "devices.signOut": "{device} abmelden",
  "devices.signedOut": "Von diesem Gerät abgemeldet",
  "devices.othersTitle": "Andere Geräte abmelden?",
  "devices.othersBody": "Überall außer auf diesem Gerät müssen Sie sich erneut anmelden.",
  "devices.othersAction": "Andere abmelden",
  "devices.othersDone": "Andere Geräte abgemeldet",
  "devices.signOutAll": "Von allen anderen Geräten abmelden",
  "devices.label": "{browser} auf {os}",
  "devices.browser": "Browser",
  "devices.unknownOs": "Unbekanntes Gerät",
  "timer.off": "Aus",
  "timer.offSub": "Nachrichten bleiben, bis sie jemand löscht",
  "timer.24h": "24 Stunden",
  "timer.24hSub": "Nachrichten verschwinden nach einem Tag",
  "timer.7d": "7 Tage",
  "timer.7dSub": "Nachrichten verschwinden nach einer Woche",
  "timer.90d": "90 Tage",
  "timer.90dSub": "Nachrichten verschwinden nach drei Monaten",
  "chats.display": "Anzeige",
  "chats.enterSends": "Enter sendet",
  "chats.enterSendsSub": "Am Computer: Enter sendet, Umschalt+Enter fügt eine Zeile hinzu",
  "chats.listOpensOn": "Chatliste öffnet sich bei",
  "chats.newChats": "Neue Chats",
  "chats.timer": "Standard für verschwindende Nachrichten",
  "chats.timerOffSub": "Aus. Neue Chats behalten ihre Nachrichten",
  "chats.timerOn": "Neue Chats beginnen mit {length}",
  "chats.timerOff": "Neue Chats behalten ihre Nachrichten",
  "chats.timerNote": "Jeder Chat kann seinen eigenen Timer in seiner Chatinfo ändern.",
  "chats.archive": "Archiv",
  "chats.keepArchived": "Chats im Archiv lassen",
  "chats.keepArchivedOn": "Neue Nachrichten holen sie nicht aus dem Archiv",
  "chats.keepArchivedOff": "Neue Nachrichten holen sie zurück",
  "chats.showUpdates": "Updates anzeigen",
  "chats.showUpdatesOn": "Updates erscheinen in deiner Chatliste",
  "chats.showUpdatesOff": "Updates sind in deiner Chatliste ausgeblendet",
  "chats.links": "Links",
  "chats.linkPreviews": "Link-Vorschauen",
  "chats.linkPreviewsOn": "Karten für Weblinks in Chats",
  "chats.linkPreviewsOff": "Keine Karten, und für gesendete Links wird nichts abgerufen",
  "chats.voiceTranscripts": "Transkripte von Sprachnachrichten",
  "chats.voiceTranscriptsOn": "Sprachnachrichten werden mit einer schriftlichen Fassung gesendet.",
  "chats.voiceTranscriptsOff": "Sprachnachrichten werden ohne schriftliche Fassung gesendet.",
  "chats.voiceTranscriptsNote": "Chrome und Edge senden die Audiodaten an ihren Spracherkennungsdienst. Andere Browser senden keinen Text.",
  "chats.linkPreviewsNote": "Der Parley-Server ruft jeden Link einmal ab, um seine Vorschau zu erstellen.",
  "chats.history": "Verlauf",
  "chats.clearAll": "Alle Chats leeren",
  "chats.clearAllSub": "Leert jeden Chat. Die Chats bleiben in Ihrer Liste.",
  "chats.clearAllTitle": "Alle Chats leeren?",
  "chats.clearAllBody": "Jede Nachricht wird aus Ihren Chats entfernt. Gruppen und Kontakte bleiben.",
  "chats.clearAllAction": "Alle leeren",
  "chats.cleared": "Alle Chats geleert",
  "locked.count_one": "{count} Chat, geöffnet mit Ihrer PIN",
  "locked.count_other": "{count} Chats, geöffnet mit Ihrer PIN",
  "locked.none": "Derzeit ist nichts gesperrt",
  "locked.start": "Sperren Sie einen Chat über seinen Info-Bildschirm, um zu beginnen",
  "locked.show": "In der Chatliste anzeigen",
  "locked.showOn": "Eine Zeile oben in Chats",
  "locked.showOff": "Nur von hier aus öffnen",
  "locked.showLabel": "Gesperrte Chats in der Chatliste anzeigen",
  "locked.changePin": "PIN ändern",
  "locked.changePinSub": "Die PIN, die jeden gesperrten Chat öffnet",
  "locked.turnOff": "Chat-Sperre ausschalten",
  "locked.turnOffSub": "Entsperrt jeden Chat und vergisst die PIN",
  "locked.note": "Die Chat-Sperre hält Chats auf Ihren Bildschirmen verborgen, und ihre Benachrichtigungen zeigen weder Namen noch Text. Gesperrte Chats sind wie jeder andere Chat Ende-zu-Ende-verschlüsselt; die PIN blendet sie nur auf diesem Gerät aus.",
  "locked.currentPin": "Geben Sie Ihre aktuelle PIN ein",
  "locked.currentPinHint": "Die PIN, mit der Sie gesperrte Chats öffnen.",
  "locked.newPin": "Neue PIN auswählen",
  "locked.newPinHint": "4 bis 6 Ziffern.",
  "locked.newPinAgain": "Neue PIN erneut eingeben",
  "locked.pinChanged": "PIN geändert",
  "locked.turnOffHint": "Jeder gesperrte Chat kehrt zu Chats zurück, und die PIN wird vergessen.",
  "locked.turnedOff": "Chat-Sperre ist aus. Gesperrte Chats sind wieder in Chats.",
  "notify.desktopOn": "Desktop-Benachrichtigungen sind an",
  "notify.stayOff": "Benachrichtigungen bleiben aus",
  "notify.pushOn": "Benachrichtigungen sind für diesen Browser an",
  "notify.pushOff": "Benachrichtigungen sind für diesen Browser aus",
  "notify.closedOn": "Für diesen Browser an, auch wenn Parley geschlossen ist",
  "notify.closedOff": "Nachrichten und Anrufe auf diesem Browser erhalten, wenn Parley geschlossen ist",
  "notify.testAlert": "Test-Benachrichtigung senden",
  "notify.testAlertSub": "Wird an jedes deiner Geräte gesendet",
  "notify.testAlertOff": "Schalte zuerst Benachrichtigungen oben ein",
  "notify.testAlertSend": "Senden",
  "notify.testSent": "Test-Benachrichtigung gesendet. Sie sollte in wenigen Sekunden ankommen.",
  "notify.testNone": "Auf noch keinem Gerät sind Benachrichtigungen eingerichtet.",
  "notify.testBody": "Benachrichtigungen funktionieren auf diesem Gerät.",
  "notify.blocked": "In den Website-Einstellungen Ihres Browsers blockiert",
  "notify.closedUnsupported": "Dieser Browser kann keine Benachrichtigungen anzeigen, während Parley geschlossen ist",
  "notify.messages": "Nachrichten",
  "notify.messagesSub": "Neue Nachrichten in Einzelchats",
  "notify.groups": "Gruppen",
  "notify.groupsSub": "Neue Nachrichten in Gruppen und Ankündigungen",
  "notify.calls": "Anrufe",
  "notify.callsSub": "Eingehende Sprach- und Videoanrufe",
  "clockOff": "Die Uhr Ihres Geräts weicht um {minutes} Minuten ab, daher können die Zeiten Ihrer gesendeten Nachrichten falsch sein. Aktivieren Sie in den Geräteeinstellungen die automatische Datums- und Uhrzeiteinstellung.",
  "appLock.title": "App-Sperre",
  "appLock.note": "Fragt nach einer PIN, um Parley auf diesem Gerät zu öffnen. Es ist nicht die Sperre Ihres Telefons. Sie wird nur auf diesem Gerät gespeichert und sperrt den Bildschirm; die Chats bleiben unverändert.",
  "appLock.onSub": "An. Parley fragt nach seiner PIN, wenn Sie eine Weile weg waren",
  "appLock.offSub": "Aus. Parley öffnet sich ohne PIN",
  "appLock.setTitle": "App-Sperre einschalten",
  "appLock.turnOn": "Einschalten",
  "appLock.on": "App-Sperre ist an",
  "appLock.off": "App-Sperre ist aus",
  "appLock.change": "PIN ändern",
  "appLock.changeSub": "Wählen Sie eine neue PIN für die App-Sperre",
  "appLock.changed": "PIN der App-Sperre geändert",
  "appLock.turnOff": "App-Sperre ausschalten",
  "appLock.offHint": "Geben Sie die PIN der App-Sperre ein, um sie auszuschalten",
  "appLock.after": "Sperren nach",
  "appLock.now": "Sofort",
  "appLock.oneMinute": "1 Minute weg",
  "appLock.fiveMinutes": "5 Minuten weg",
  "appLock.newPin": "Neue PIN",
  "appLock.newPinHint": "4 bis 6 Ziffern",
  "appLock.again": "Noch einmal eingeben",
  "appLock.currentPin": "Aktuelle PIN",
  "appLock.currentPinHint": "Die PIN, die Sie jetzt verwenden",
  "appLock.enter": "Geben Sie Ihre PIN ein",
  "appLock.lockedHint": "4 bis 6 Ziffern",
  "appLock.lockedTitle": "Parley ist gesperrt",
  "appLock.lockedSub": "Geben Sie die PIN der App-Sperre ein, um Parley zu öffnen",
  "appLock.unlock": "Entsperren",
  "appLock.biometric": "Mit Fingerabdruck oder Gesicht entsperren",
  "appLock.useBiometric": "Fingerabdruck oder Gesicht verwenden",
  "appLock.biometricReason": "Parley entsperren",
  "import.media.clear": "Medien löschen",
  "import.media.clearTitle": "Medien auf allen deinen Geräten löschen?",
  "import.media.clearText": "Die Fotos, Videos und Dateien in diesem Chat werden auf all deinen Geräten entfernt. Die Nachrichten bleiben erhalten.",
  "import.media.clearConfirm": "Medien löschen",
  "import.media.cleared": "Medien gelöscht",
  "chats.callLog": "Anrufverlauf",
  "chats.fullQuality": "Fotos in voller Qualität senden",
  "chats.fullQualitySub": "Fotos behalten ihre Größe und Details",
  "chats.callLogOff": "Der Anrufverlauf bleibt erhalten, bis er gelöscht wird",
  "chats.callLogOn": "Anrufprotokolle werden nach {length} gelöscht",
  "chats.callLogNote": "Ältere Anrufe werden automatisch gelöscht.",
  "notify.reactions": "Reaktionen",
  "notify.reactionsSub": "Wenn jemand auf Ihre Nachricht reagiert",
  "notify.previews": "Vorschau anzeigen",
  "notify.previewsSub": "Text neuer Nachrichten in der Benachrichtigung anzeigen",
  "notify.sounds": "Töne",
  "notify.soundsSub": "Ein Ton bei jeder Benachrichtigung",
  "notify.permGranted": "An, während Parley in einem anderen Tab geöffnet ist",
  "notify.permUnsupported": "In diesem Browser nicht unterstützt",
  "notify.permDefault": "Benachrichtigungen erlauben, damit sie erscheinen, wenn Sie woanders sind",
  "notify.desktop": "Desktop-Benachrichtigungen",
  "notify.allow": "Erlauben",
  "notify.on": "An",
  "notify.off": "Aus",
  "notify.closed": "Benachrichtigungen, wenn Parley geschlossen ist",
  "notify.sendFor": "Benachrichtigungen senden für",
  "notify.tone": "Nachrichtenton",
  "notify.play": "{tone} abspielen",
  "notify.toneOn": "Wird abgespielt, wenn eine Nachricht eintrifft, während Parley geöffnet ist, außer der Chat ist auf dem Bildschirm oder stummgeschaltet.",
  "notify.toneOff": "Töne sind aus, daher kommen Nachrichten lautlos an. Schalten Sie oben Töne ein, um diesen Ton zu hören.",
  "notify.footer": "Desktop-Benachrichtigungen erscheinen, während Parley in einem Hintergrund-Tab geöffnet ist. Benachrichtigungen bei geschlossenem Parley werden pro Browser eingestellt. Auf iPhone und iPad fügen Sie Parley zuerst Ihrem Home-Bildschirm hinzu und schalten sie dort dann ein.",
  "tone.glass": "Glas",
  "tone.glassHint": "Zwei helle Töne",
  "tone.pop": "Pop",
  "tone.popHint": "Ein kurzer, ansteigender Ton",
  "tone.chime": "Glockenspiel",
  "tone.chimeHint": "Drei ansteigende Töne",
  "tone.drop": "Tropfen",
  "tone.dropHint": "Ein fallender Wassertropfen",
  "tone.silent": "Lautlos",
  "tone.silentHint": "Kein Ton",
  "storage.saved": "Für Ihr Konto gespeichert",
  "storage.chats": "Chats",
  "storage.texts": "Textnachrichten",
  "storage.media": "Fotos, Sprachnachrichten und Sticker",
  "storage.documents": "Dokumente",
  "storage.none": "Keine",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Status-Updates",
  "storage.statusesValue": "{mine} von Ihnen · {others} von anderen",
  "storage.calls": "Einträge in der Anrufliste",
  "storage.note": "Chats liegen auf dem Parley-Server, deshalb erscheinen sie auf jedem Gerät, auf dem Sie sich anmelden.",
  "storage.sent": "Gesendet",
  "storage.received": "Empfangen",
  "storage.mediaSent": "Gesendete Fotos, Videos, Sprachnachrichten und Dateien",
  "storage.mediaReceived": "Empfangene Fotos, Videos, Sprachnachrichten und Dateien",
  "storage.lessData": "Weniger Daten für Anrufe nutzen",
  "storage.lessDataOn": "Niedrigere Qualität, weniger Daten",
  "storage.lessDataOff": "Volle Qualität",
  "storage.lessDataNote": "Senkt die Anrufqualität, damit Anrufe weniger mobile Daten verbrauchen.",
  "storage.usage": "Netzwerknutzung",
  "storage.usageNote": "Gezählt seit {date}. Anrufe sind nicht enthalten.",
  "storage.resetUsage": "Statistik zurücksetzen",
  "storage.power": "Energiesparmodus",
  "storage.powerOff": "Aus",
  "storage.powerOn": "On",
  "storage.powerAuto": "Automatisch",
  "storage.powerNote": "Stoppt die meisten Animationen und Bilder, damit Parley weniger Akku verbraucht.",
  "storage.powerAutoNote": "Schaltet sich ein, solange der Akku unter {percent} liegt und nicht lädt.",
  "storage.powerAutoNow": "Jetzt an: Der Akku steht bei {percent}.",
  "storage.powerAutoUnknown": "Dieser Browser zeigt den Akkustand nicht an, daher bleibt „Automatisch“ hier aus.",
  "a11y.motion": "Bewegung und Kontrast",
  "a11y.reduceMotion": "Bewegung reduzieren",
  "a11y.reduceMotionSub": "Die meisten Animationen ausschalten",
  "a11y.highContrast": "Hoher Kontrast",
  "a11y.highContrastSub": "Kräftigere Rahmen und Text",
  "a11y.textSize": "Textgröße",
  "a11y.sizeDefault": "Standard",
  "a11y.sizeLarger": "Größer",
  "a11y.sizeLargest": "Am größten",
  "a11y.textNote": "Der Text wird in der ganzen App größer.",
  "help.setupSub": "Ihr Name und Foto, zu importierende Chats und Benachrichtigungen",
  "help.shortcutsSub": "Suche, neuer Chat, Archiv, Senden",
  "help.questions": "Häufige Fragen",
  "help.q1": "Wie finde ich jemanden?",
  "help.a1": "Tippen Sie in Chats auf die Schaltfläche zum Verfassen und suchen Sie nach Name, Benutzername oder Telefonnummer. Jemand erscheint nur, wenn er ein Parley-Konto hat.",
  "help.q2": "Wie starte ich eine Gruppe?",
  "help.a2": "Tippen Sie auf die Schaltfläche zum Verfassen, wählen Sie Neue Gruppe, wählen Sie Personen aus und geben Sie dann einen Namen ein.",
  "help.q3": "Was sind Communities?",
  "help.a3": "Eine Community enthält einen Ankündigungskanal, in dem nur ihre Administratoren posten, sowie alle Gruppen, die ihre Mitglieder gründen. Treten Sie unter Communities einer bei.",
  "help.q4": "Wie funktionieren geplante Anrufe?",
  "help.a4": "Öffnen Sie Anrufe und tippen Sie auf Planen oder tippen Sie in den Infos einer Person auf Planen. Wählen Sie die Person, einen Tag und eine Uhrzeit. Parley erinnert Sie fünf Minuten vorher, und der Anruf startet über seine Karte unter Anstehend.",
  "help.q5": "Wie funktionieren Gruppenanrufe?",
  "help.a5": "Tippen Sie in einer Gruppe auf die Anruftaste. Ein Sprach- oder Videoanruf klingelt bei allen in der Gruppe, die gerade Zeit haben; ein Sprachchat klingelt bei niemandem, und andere treten bei, wann sie möchten. Jede Person in der Gruppe kann einem laufenden Anruf über das Banner oben im Chat beitreten. Bis zu 64 Personen.",
  "help.q6": "Wie blende ich einen Chat aus?",
  "help.a6": "Öffnen Sie seinen Info-Bildschirm und schalten Sie Chat-Sperre ein. Er wird oben in Chats zu „Gesperrte Chats“ verschoben, die sich mit Ihrer PIN öffnen.",
  "help.version": "Parley {version}",
  "home.pick": "Wählen Sie einen Bereich, um seine Einstellungen zu sehen und zu ändern.",
  "chats.theme": "Chat-Design",
  "wallpaper.plain": "Einfarbig",
  "wallpaper.photo": "Ihr Foto",
  "wallpaper.upload": "Foto hochladen",
  "wallpaper.change": "Foto ändern",
  "wallpaper.uploading": "Foto wird hochgeladen…",
  "wallpaper.photoSet": "Foto als Chat-Design festgelegt",
  "wallpaper.photoRemoved": "Foto entfernt",
  "wallpaper.remove": "Foto entfernen",
  "privacy.seen": "Was andere sehen",
  "privacy.seenNote": "Meine Kontakte sind Personen, mit denen Sie gechattet oder telefoniert haben.",
  "privacy.everyoneSub": "Jeder auf Parley",
  "privacy.contactsSub": "Personen, mit denen Sie gechattet oder telefoniert haben",
  "privacy.hiddenSub": "Vor allen verborgen",
  "privacy.noAddSub": "Niemand kann Sie hinzufügen",
  "privacy.photoNote": "Personen, die Ihr Foto nicht sehen können, sehen Ihre Initialen.",
  "privacy.blockedTitle": "Blockiert",
  "privacy.blockedNote": "Blockierte Personen können Ihnen keine Nachrichten senden, Sie nicht anrufen und Ihr Profil nicht sehen.",
  "privacy.howToBlock": "Um jemanden zu blockieren, öffnen Sie seine Chat-Info.",
  "privacy.unblock": "Entsperren",
  "privacy.unblockName": "{name} entsperren",
  "notify.style": "Benachrichtigungsstil",
  "home.invite": "Freund einladen",
  "home.inviteSub": "Jemandem den Link zu Parley schicken",
  "home.inviteText": "Komm auf Parley, dann chatten wir dort",
  "help.feedbackSub": "Sag dem Team, was gut funktioniert und was nicht",
  "help.privacy": "Datenschutzerklärung",
  "help.privacySub": "Wie Parley mit deinen Daten umgeht",
  "section.manageStorage": "Speicher verwalten",
  "home.storageMediaSub": "Speicher, Downloads",
  "chats.fullQualityHdNote": "Aus: Fotos werden vor dem Senden verkleinert.",
  "storage.device": "Auf diesem Gerät",
  "storage.manage": "Speicher verwalten",
  "storage.manageSub": "{size} Medien auf diesem Gerät",
  "storage.manageSubNone": "Noch keine Medien auf diesem Gerät gespeichert",
  "storage.network": "Netzwerk",
  "autoDownload.title": "Automatischer Mediendownload",
  "autoDownload.mobile": "Bei mobilen Daten",
  "autoDownload.wifi": "Bei WLAN-Verbindung",
  "autoDownload.none": "Keine Medien",
  "autoDownload.all": "Alle Medien",
  "autoDownload.photos": "Fotos",
  "autoDownload.audio": "Audio",
  "autoDownload.videos": "Videos",
  "autoDownload.documents": "Dokumente",
  "autoDownload.audioSub": "Sprachnachrichten und Audiodateien",
  "autoDownload.documentsSub": "Werden auf diesem Gerät gespeichert, damit sie sofort öffnen",
  "autoDownload.note": "Ihre eigenen Medien werden immer angezeigt. Computer gelten immer als WLAN.",
  "autoDownload.sheetNote": "Was angehakt ist, wird in diesem Netzwerk automatisch heruntergeladen. Alles andere wartet auf ein Tippen.",
  "quality.title": "Upload-Qualität für Medien",
  "quality.row": "Fotos und Videos",
  "quality.standard": "Standardqualität",
  "quality.standardSub": "Kleiner und schneller gesendet, am besten bei mobilen Daten",
  "quality.hd": "HD-Qualität",
  "quality.hdSub": "Schärfer und etwa viermal so groß",
  "quality.note": "Jedes Foto und Video kann trotzdem in der anderen Qualität gesendet werden: Tippen Sie vor dem Senden auf HD.",
  "manage.onDevice": "Medien auf diesem Gerät",
  "manage.legendMedia": "Medien",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Speicher, den dieser Browser Parley gibt: {media} Medien, {other} andere Daten, {free} frei",
  "manage.honest": "Löschen gibt hier nur Speicher auf diesem Gerät frei. Dateien werden beim Öffnen erneut heruntergeladen.",
  "manage.review": "Elemente prüfen und löschen",
  "manage.large": "Größer als 5 MB",
  "manage.chats": "Chats",
  "manage.statuses": "Status-Updates",
  "manage.other": "Other media",
  "manage.otherSub": "Aus Chats, die dieser Browser länger nicht geöffnet hat",
  "manage.count_one": "{count} Datei · {size}",
  "manage.count_other": "{count} Dateien · {size}",
  "manage.files_one": "{count} Datei",
  "manage.files_other": "{count} Dateien",
  "manage.emptyTitle": "Hier ist noch nichts gespeichert",
  "manage.emptyText": "Medien, die Sie öffnen, werden auf diesem Gerät gespeichert und daher nie doppelt heruntergeladen.",
  "manage.sort": "Sortieren",
  "manage.largest": "Größte",
  "manage.newest": "Neueste",
  "manage.selectAll": "Alle auswählen",
  "manage.selectNone": "Auswahl aufheben",
  "manage.selected_one": "{count} ausgewählt · {size}",
  "manage.selected_other": "{count} ausgewählt · {size}",
  "manage.delete": "Von diesem Gerät löschen",
  "manage.deleteTitle_one": "{count} Datei von diesem Gerät löschen?",
  "manage.deleteTitle_other": "{count} Dateien von diesem Gerät löschen?",
  "manage.deleteBody": "Sie bleiben im Chat. Beim Öffnen werden sie erneut vom Parley-Server heruntergeladen.",
  "manage.freeUp": "Speicher freigeben",
  "manage.freeUpTitle": "{size} freigeben?",
  "manage.freeUpBody": "Die Nachrichten bleiben. Fotos, Videos, Sprachnachrichten und Dokumente dieses Chats werden von diesem Gerät entfernt und beim Öffnen erneut heruntergeladen.",
  "manage.freed": "{size} freigegeben",
  "manage.pick": "{name} auswählen",
  "manage.chatEmpty": "Aus diesem Chat ist nichts auf diesem Gerät",
  "manage.back": "Zurück zu „Speicher verwalten“",
  "manage.file": "Datei",
  "section.payments": "Zahlungen",
  "home.paymentsSub": "Ihre UPI-ID für Zahlungsanforderungen",
  "payments.yourId": "Ihre UPI-ID",
  "payments.idLabel": "UPI-ID",
  "payments.idPlaceholder": "ihrname@bank",
  "payments.idInvalid": "Geben Sie eine UPI-ID im Format name@bank ein.",
  "payments.nameLabel": "Name, den Zahlende sehen",
  "payments.sealedNote": "Für Ihre eigenen Geräte verschlüsselt. Andere sehen sie nur in Zahlungsnachrichten, die Sie ihnen senden.",
  "payments.saved": "UPI-ID gespeichert",
  "payments.cantSave": "Dieses Gerät kann sie noch nicht speichern. Öffnen Sie Parley auf einem Ihrer anderen Geräte und versuchen Sie es dann erneut.",
  "payments.emptyTitle": "UPI-ID hinzufügen",
  "payments.emptyBody": "Damit andere Sie über eine Zahlungsanforderung in ihrer eigenen UPI-App bezahlen können. Sie ist für Ihre Geräte verschlüsselt; andere sehen sie nur in Zahlungsnachrichten, die Sie ihnen senden.",
  "payments.add": "UPI-ID hinzufügen",
  "payments.change": "UPI-ID ändern",
  "payments.shownAs": "Angezeigt als {name}",
  "payments.idNote": "Zahlungsanforderungen, die Sie senden, enthalten diese UPI-ID, verschlüsselt in der Nachricht.",
  "payments.showQr": "Meinen UPI-QR-Code anzeigen",
  "payments.showQrSub": "Ein Code, den jeder scannen kann, um Sie zu bezahlen",
  "payments.qrLabel": "UPI-QR-Code, um {name} zu bezahlen",
  "payments.qrScan": "Zum Bezahlen mit einer beliebigen UPI-App scannen",
  "payments.remove": "UPI-ID entfernen",
  "payments.removeTitle": "UPI-ID entfernen?",
  "payments.removeBody": "Sie wird von allen Ihren Geräten entfernt. Bereits gesendete Zahlungsnachrichten behalten die UPI-ID, die sie enthalten.",
  "payments.lockedTitle": "Auf Ihren anderen Geräten gespeichert",
  "payments.lockedSub": "Verschlüsselt, sodass nur Ihre Geräte sie lesen können",
  "payments.lockedNote": "Sie erscheint hier, sobald eines Ihrer anderen Geräte mit geöffnetem Parley diesem Gerät den Schlüssel gesendet hat.",
  "payments.lockedForm": "Ihre gespeicherte UPI-ID ist für Ihre anderen Geräte verschlüsselt und kann hier noch nicht gelesen werden. Öffnen Sie Parley auf einem davon oder geben Sie sie hier ein.",
  "payments.howTitle": "So funktionieren Zahlungen",
  "payments.how1": "Mit Anhängen → Zahlung in einem Chat bitten Sie jemanden, Sie zu bezahlen, teilen eine Rechnung in einer Gruppe oder bezahlen jemanden. „Mit UPI bezahlen“ öffnet die UPI-App der zahlenden Person mit bereits eingetragenem Betrag; am Computer wird ein UPI-QR-Code zum Scannen angezeigt.",
  "payments.how2": "Parley bewegt kein Geld und kann Zahlungen nicht sehen. „Ich habe bezahlt“ und „Erhalten“ tippen Personen selbst in der Nachricht an. Prüfen Sie deshalb zur Sicherheit Ihre UPI-App oder Ihre Bank.",
  "payments.how3": "Zahlungsnachrichten sind Ende-zu-Ende-verschlüsselt: Der Server sieht nie den Betrag, die Notiz oder die UPI-ID von irgendjemandem.",
  "import.auto": "Jeder Chat in der Datei wird sofort übernommen. Parley findet Ihren Namen in jedem davon.",
  "import.source.whatsapp": "Wählen Sie die exportierte .zip- oder .txt-Datei",
  "import.source.telegram": "Wählen Sie die exportierte result.json",
  "chatBackup.downloaded": "Heruntergeladen",
  "chats.callLogKeep": "Behalten, bis gelöscht",
  "chats.callLogKeepSub": "Anrufe bleiben, bis Sie sie löschen.",
  "chats.callLogDay": "1 Tag",
  "chats.callLogDaySub": "Anrufe werden nach einem Tag gelöscht.",
  "chats.callLogWeek": "1 Woche",
  "chats.callLogWeekSub": "Anrufe werden nach einer Woche gelöscht.",
  "chats.callLogQuarter": "3 Monate",
  "chats.callLogQuarterSub": "Anrufe werden nach drei Monaten gelöscht.",
  "data.downloadAction": "Herunterladen",
  "data.started": "Download gestartet",
  "data.preparing": "Ihr Download wird vorbereitet",
  "notify.status": "Status",
  "notify.statusSub": "Benachrichtigungen, wenn Sie jemand in einem Status-Update erwähnt",
  "notify.outgoingSound": "Ton für gesendete Nachrichten",
  "notify.outgoingSoundSub": "Spielt den Ton des Chats ab, wenn Sie eine Nachricht senden",
  "security.title": "Sicherheit",
  "security.notify": "Sicherheitsbenachrichtigungen",
  "appearance.themeAuto": "Automatisch",
  "appearance.themeNote": "„Automatisch“ folgt der hellen oder dunklen Einstellung Ihres Telefons.",
  "security.notifyOn": "Erhalten Sie eine Benachrichtigung auf Ihren anderen Geräten, wenn Ihr Konto irgendwo neu angemeldet wird.",
  "security.alertTitle": "Neue Anmeldung bei Ihrem Konto",
  "security.alertBody": "{device}. Wenn Sie das nicht waren, melden Sie das Gerät unter Einstellungen → Verknüpfte Geräte ab.",
  "strict.group": "Strenger Modus",
  "strict.title": "Strenger Modus",
  "strict.sub": "Maximale Privatsphäre und Sicherheit",
  "strict.onSub": "Nur Kontakte können dich erreichen",
  "strict.offNote": "Für alle, die zur Zielscheibe werden könnten: Journalisten, Aktivisten, Personen des öffentlichen Lebens oder Menschen, die belästigt werden.",
  "strict.onNote": "Die geänderten Einstellungen bleiben gesperrt, solange er aktiv ist. Wenn Sie ihn ausschalten, werden sie wiederhergestellt.",
  "strict.held": "Vom strengen Modus festgelegt. Schalten Sie ihn aus, um dies zu ändern.",
  "strict.heldShort": "Aus, solange der strenge Modus aktiv ist",
  "strict.askTitle": "Strengen Modus aktivieren?",
  "strict.askBody": "Schließt die Wege, über die Fremde Betrug und Spyware verbreiten.",
  "strict.lineMessages": "Nur Kontakte können dir schreiben",
  "strict.lineProfile": "Nur Kontakte sehen „Zuletzt online“, Foto und Info",
  "strict.lineGroups": "Nur Kontakte können dich zu Gruppen hinzufügen",
  "strict.lineCalls": "Anrufe von Fremden klingeln nicht",
  "strict.lineIp": "Anrufe laufen über Parleys Relay und verbergen deine IP",
  "strict.lineLinks": "Keine Linkvorschauen",
  "strict.lineAlerts": "Sicherheitsbenachrichtigungen bleiben an",
  "strict.askNote": "Jederzeit ausschalten, um alles zurückzusetzen.",
  "strict.turnOn": "Aktivieren",
  "strict.turnedOn": "Der strenge Modus ist an",
  "strict.turnedOff": "Der strenge Modus ist aus. Ihre Einstellungen sind wieder wie vorher.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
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

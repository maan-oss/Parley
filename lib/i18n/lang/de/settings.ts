import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const de: Translation<typeof en> = {
  "appLock.biometric": "Mit Fingerabdruck oder Gesicht entsperren",
  "appLock.useBiometric": "Fingerabdruck oder Gesicht verwenden",
  "appLock.biometricReason": "Parley entsperren",
  "import.media.clear": "Medien löschen",
  "import.media.clearTitle": "Medien auf allen deinen Geräten löschen?",
  "import.media.clearText": "Die Fotos, Videos und Dateien in diesem Chat werden auf all deinen Geräten entfernt. Die Nachrichten bleiben erhalten.",
  "import.media.clearConfirm": "Medien löschen",
  "import.media.cleared": "Medien gelöscht",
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
  "chats.showUpdates": "Updates anzeigen",
  "chats.showUpdatesOn": "Updates erscheinen in deiner Chatliste",
  "chats.showUpdatesOff": "Updates sind in deiner Chatliste ausgeblendet",
  "notify.testAlert": "Test-Benachrichtigung senden",
  "notify.testAlertSub": "Wird an jedes deiner Geräte gesendet",
  "notify.testAlertOff": "Schalte zuerst Benachrichtigungen oben ein",
  "notify.testAlertSend": "Senden",
  "notify.testSent": "Test-Benachrichtigung gesendet. Sie sollte in wenigen Sekunden ankommen.",
  "notify.testNone": "Auf noch keinem Gerät sind Benachrichtigungen eingerichtet.",
  "notify.testBody": "Benachrichtigungen funktionieren auf diesem Gerät.",
  "privacy.messagesQuestion": "Wer Ihnen Nachrichten schreiben kann",
  "privacy.messagesNote": "Wer Ihnen keine Nachrichten schreiben kann, erfährt das, wenn er versucht, einen Chat zu beginnen. Ein Chat, den Sie bereits teilen, bleibt geöffnet.",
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
  back: "Zurück zu den Einstellungen",
  title: "Einstellungen",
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
  "home.accountSub": "Foto, Name, Benutzername, Telefon, Passwort, Ihre Daten",
  "home.privacySub": "Zuletzt online, Foto, Info, Gruppen, Status, Lesebestätigungen, blockierte Personen",
  "home.devicesSub": "Wo Sie angemeldet sind, neues Gerät verknüpfen",
  "home.chatsSub": "Neue Chats, Archiv, Medien, gesperrte Chats",
  "home.notificationsSub": "Nachrichten, Gruppen, Anrufe, Nachrichtenton",
  "home.accessibilitySub": "Bewegung, Textgröße, Kontrast",
  "home.helpSub": "Fragen, Tastenkürzel, was Parley noch nicht kann",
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
  "bump.open": "Zum Teilen aneinanderstoßen",
  "bump.title": "Zum Teilen aneinanderstoßen",
  "bump.listenTitle": "Halten Sie die Telefone aneinander",
  "bump.timeout": "Kein Telefon war nah genug",
  "bump.again": "Erneut versuchen",
  "bump.desktop": "Aneinanderstoßen funktioniert zwischen zwei Telefonen, auf denen Parley geöffnet ist",
  "bump.noSound": "Dieser Browser kann nicht über Ton teilen",
  "bump.micOff": "Erlauben Sie Parley den Zugriff auf das Mikrofon, um aneinanderzustoßen",
  "bump.save": "Kontakt speichern",
  "bump.notNow": "Nicht jetzt",
  "bump.saved": "In Ihren Kontakten gespeichert",
  "username.title": "Benutzername",
  "username.changed": "Ihr Benutzername ist jetzt {handle}",
  "username.wait": "Sie haben Ihren Benutzernamen kürzlich geändert. Sie können ihn am {date} wieder ändern.",
  "username.invalid": "Verwenden Sie 3 bis 24 Kleinbuchstaben, Zahlen, Punkte oder Unterstriche.",
  "username.rules": "3 bis 24 Kleinbuchstaben, Zahlen, Punkte oder Unterstriche. Sie können ihn alle 14 Tage ändern. Ihr alter Benutzername wird für alle frei, die ihn nehmen möchten, und Personen, die Sie kennen, sehen den neuen.",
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
  "twoStep.setupText": "Fügen Sie diesen Schlüssel einer Authenticator-App hinzu (Google Authenticator, 1Password, Authy) und geben Sie dann den sechsstelligen Code ein, den sie anzeigt.",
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
  "data.preparing": "Ihr Download wird vorbereitet",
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
  "privacy.lastSeenNote": "Wenn Sie „Niemand“ wählen, können Sie auch die Zeiten des letzten Online-Status anderer Personen nicht sehen.",
  "privacy.photo": "Profilfoto",
  "privacy.photoQuestion": "Wer Ihr Profilfoto sehen kann",
  "privacy.about": "Info",
  "privacy.aboutQuestion": "Wer Ihre Info-Zeile sehen kann",
  "privacy.groups": "Gruppen",
  "privacy.groupsQuestion": "Wer Sie zu Gruppen hinzufügen kann",
  "privacy.groupsNote": "Wer Sie nicht hinzufügen kann, wird darüber informiert und kann Ihnen stattdessen einen Link zum Beitreten schicken.",
  "privacy.calls": "Anrufe",
  "privacy.silenceCalls": "Unbekannte Anrufer stummschalten",
  "privacy.silenceCallsSub": "Anrufe von Personen, die nicht Ihre Kontakte sind, klingeln nicht. Sie erscheinen unter Anrufe als verpasst.",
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
  "chats.timerNote": "Gilt für Chats, die neu in Ihrer Liste sind. Jeder Chat kann seinen Timer weiterhin über seinen Info-Bildschirm ändern.",
  "chats.archive": "Archiv",
  "chats.keepArchived": "Chats im Archiv lassen",
  "chats.keepArchivedOn": "Neue Nachrichten holen sie nicht aus dem Archiv",
  "chats.keepArchivedOff": "Neue Nachrichten holen sie zurück",
  "chats.links": "Links",
  "chats.linkPreviews": "Link-Vorschauen",
  "chats.linkPreviewsOn": "Karten für Weblinks in Chats",
  "chats.linkPreviewsOff": "Keine Karten, und für gesendete Links wird nichts abgerufen",
  "chats.voiceTranscripts": "Transkripte von Sprachnachrichten",
  "chats.voiceTranscriptsOn": "Sprachnachrichten werden mit einer schriftlichen Fassung gesendet.",
  "chats.voiceTranscriptsOff": "Sprachnachrichten werden ohne schriftliche Fassung gesendet.",
  "chats.voiceTranscriptsNote": "Chrome und Edge senden das Audio zum Schreiben an ihren Spracherkennungsdienst, daher stammt der Text von diesem Dienst. Andere Browser senden keinen Text.",
  "chats.linkPreviewsNote": "Wenn Sie einen Link senden, ruft der Parley-Server die Seite einmal ab, um die Karte zu erstellen. Die Website sieht daher den Server, nicht Sie. Wenn Sie dies ausschalten, wird für gesendete Links nichts abgerufen.",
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
  "notify.blocked": "In den Website-Einstellungen Ihres Browsers blockiert",
  "notify.closedUnsupported": "Dieser Browser kann keine Benachrichtigungen anzeigen, während Parley geschlossen ist",
  "notify.messages": "Nachrichten",
  "notify.messagesSub": "Neue Nachrichten in Einzelchats",
  "notify.groups": "Gruppen",
  "notify.groupsSub": "Neue Nachrichten in Gruppen und Ankündigungen",
  "notify.calls": "Anrufe",
  "notify.callsSub": "Eingehende Sprach- und Videoanrufe",
  "notify.previews": "Vorschau anzeigen",
  "notify.previewsSub": "Nachrichtentext in der Benachrichtigung",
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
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
  "storage.note": "Ihre Chats liegen auf dem Parley-Server, daher erscheinen sie auf jedem Gerät, auf dem Sie angemeldet sind. Status-Updates verschwinden nach 24 Stunden. Verschwindende Nachrichten richten sich nach der Einstellung jedes Chats.",
  "storage.zipNote": "Die ZIP-Datei enthält eine JSON-Datei mit allem aus Ihrem Konto sowie die Fotos, Videos, Sprachnachrichten und Dokumente, die Sie sehen können. Löschen Sie Ihr Konto unter Konto, um alles zu entfernen.",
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
  "help.shortcutsSub": "Suche, neuer Chat, Archiv, Senden",
  "help.questions": "Häufige Fragen",
  "help.q1": "Wie finde ich jemanden?",
  "help.a1": "Tippen Sie in Chats auf die Schaltfläche zum Verfassen und suchen Sie nach Name, Benutzername oder Telefonnummer. Jemand erscheint nur, wenn er ein Parley-Konto hat.",
  "help.q2": "Wie starte ich eine Gruppe?",
  "help.a2": "Tippen Sie auf die Schaltfläche zum Verfassen, wählen Sie Neue Gruppe, wählen Sie Personen aus und geben Sie dann einen Namen ein.",
  "help.q3": "Was sind Communities?",
  "help.a3": "Eine Community enthält einen Ankündigungskanal, in dem nur ihre Administratoren posten, sowie alle Gruppen, die ihre Mitglieder gründen. Treten Sie unter Communities einer bei.",
  "help.q4": "Wie funktionieren geplante Anrufe?",
  "help.q5": "Wie funktionieren Gruppenanrufe?",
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
  "privacy.seenNote": "Meine Kontakte sind Personen, mit denen Sie gechattet oder telefoniert haben. Personen, die Sie blockieren, sehen davon nichts.",
  "privacy.everyoneSub": "Jeder auf Parley",
  "privacy.contactsSub": "Personen, mit denen Sie gechattet oder telefoniert haben",
  "privacy.hiddenSub": "Vor allen verborgen",
  "privacy.noAddSub": "Niemand kann Sie hinzufügen",
  "privacy.photoNote": "Personen, die Ihr Foto nicht sehen können, sehen Ihre Initialen.",
  "privacy.blockedTitle": "Blockiert",
  "privacy.blockedNote": "Blockierte Personen können Ihnen nicht schreiben oder Sie anrufen und sehen weder Ihren Online-Status, Ihr Foto noch Ihre Info.",
  "privacy.howToBlock": "Um jemanden zu blockieren, öffnen Sie seine Chat-Info.",
  "privacy.unblock": "Entsperren",
  "privacy.unblockName": "{name} entsperren",
  "notify.style": "Benachrichtigungsstil",
  "notify.reactions": "Reaktionen",
  "notify.reactionsSub": "Wenn jemand auf Ihre Nachricht reagiert",
  "chats.callLog": "Anrufverlauf",
  "chats.callLogNote": "Anrufprotokolle, die älter sind als dieser Zeitraum, werden wie verschwindende Nachrichten gelöscht. Ein verpasster Anruf bleibt im Chat, bis seine Nachrichten verschwinden.",
  "chats.callLogOff": "Der Anrufverlauf bleibt erhalten, bis er gelöscht wird",
  "chats.callLogOn": "Anrufprotokolle werden nach {length} gelöscht",
  "chats.fullQuality": "Fotos in voller Qualität senden",
  "chats.fullQualitySub": "Fotos behalten ihre Größe und Details",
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
  "clockOff": "Die Uhr Ihres Geräts weicht um {minutes} Minuten ab, daher können die Zeiten Ihrer gesendeten Nachrichten falsch sein. Aktivieren Sie in den Geräteeinstellungen die automatische Datums- und Uhrzeiteinstellung.",
  "home.invite": "Freund einladen",
  "home.inviteSub": "Jemandem den Link zu Parley schicken",
  "home.inviteText": "Komm auf Parley, dann chatten wir dort",
  "help.feedbackSub": "Sag dem Team, was gut funktioniert und was nicht",
  "help.privacy": "Datenschutzerklärung",
  "help.privacySub": "Wie Parley mit deinen Daten umgeht",
  "storage.sent": "Gesendet",
  "storage.received": "Empfangen",
  "storage.mediaSent": "Gesendete Fotos, Videos, Sprachnachrichten und Dateien",
  "storage.mediaReceived": "Empfangene Fotos, Videos, Sprachnachrichten und Dateien",
  "storage.lessData": "Weniger Daten für Anrufe nutzen",
  "storage.lessDataOn": "Niedrigere Qualität, weniger Daten",
  "storage.lessDataOff": "Volle Qualität",
  "storage.lessDataNote": "Senkt Bild- und Tonqualität bei Anrufen, damit weniger mobile Daten verbraucht werden. Gilt ab dem nächsten Anruf.",
  "storage.usage": "Netzwerknutzung",
  "storage.usageNote": "Was dieser Browser seit dem {date} gesendet und empfangen hat. Anrufe werden nicht gezählt, denn Ton und Bild gehen direkt zwischen den Geräten.",
  "storage.resetUsage": "Zähler zurücksetzen",
  "privacy.protectIp": "IP-Adresse in Anrufen schützen",
  "privacy.protectIpSub": "Ihre Anrufe laufen über den Relay-Server von Parley, sodass die Personen, die Sie anrufen, Ihre IP-Adresse nicht sehen können. Die Anrufqualität kann etwas geringer sein.",
  "privacy.cameraEffects": "Kameraeffekte erlauben",
  "privacy.cameraEffectsSub": "Filter und Hintergründe für Ihre Kamera in Videoanrufen. Wenn ausgeschaltet, wird die Effekte-Schaltfläche ausgeblendet.",
  "privacy.callFiltering": "Anrufe von unbekannten Personen",
  "privacy.callFilteringNote": "Unbekannte Personen sind Personen, die nicht in Ihren Kontakten sind. Anrufe von Ihren Kontakten klingeln immer.",
  "privacy.filterNever": "Wie gewohnt klingeln",
  "privacy.filterNeverSub": "Alle, die Sie anrufen können, kommen durch.",
  "privacy.filterAsk": "Nach dem Grund des Anrufs fragen",
  "privacy.filterAskSub": "Anrufende werden gebeten zu sagen, wer sie sind und warum sie anrufen. Sie sehen ihre Worte, wenn es klingelt, und entscheiden, ob Sie annehmen.",
  "help.setupSub": "Ihr Name und Foto, zu importierende Chats und Benachrichtigungen",
  "help.a4": "Öffnen Sie Anrufe und tippen Sie auf Planen oder tippen Sie in den Infos einer Person auf Planen. Wählen Sie die Person, einen Tag und eine Uhrzeit. Parley erinnert Sie fünf Minuten vorher, und der Anruf startet über seine Karte unter Anstehend.",
  "help.a5": "Tippen Sie in einer Gruppe auf die Anruftaste. Ein Sprach- oder Videoanruf klingelt bei allen in der Gruppe, die gerade Zeit haben; ein Sprachchat klingelt bei niemandem, und andere treten bei, wann sie möchten. Jede Person in der Gruppe kann einem laufenden Anruf über das Banner oben im Chat beitreten. Bis zu 16 Personen.",
  "locked.note": "Die Chat-Sperre hält Chats auf Ihren Bildschirmen verborgen, und ihre Benachrichtigungen zeigen weder Namen noch Text. Gesperrte Chats sind wie jeder andere Chat Ende-zu-Ende-verschlüsselt; die PIN blendet sie nur auf diesem Gerät aus.",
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

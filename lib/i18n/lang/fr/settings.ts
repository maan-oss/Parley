import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fr: Translation<typeof en> = {
  "appLock.biometric": "Déverrouiller avec l’empreinte ou le visage",
  "appLock.useBiometric": "Utiliser l’empreinte ou le visage",
  "appLock.biometricReason": "Déverrouiller Parley",
  "import.media.clear": "Vider les médias",
  "import.media.clearTitle": "Supprimer les médias de tous vos appareils ?",
  "import.media.clearText": "Les photos, vidéos et fichiers de cette conversation seront supprimés de tous vos appareils. Les messages restent.",
  "import.media.clearConfirm": "Vider les médias",
  "import.media.cleared": "Médias supprimés",
  "import.contacts.title": "Contacts depuis un fichier",
  "import.contacts.text": "Utilisez un fichier de contacts (.vcf) de votre téléphone, d'iCloud ou de Google Contacts.",
  "import.contacts.choose": "Choisir un fichier de contacts",
  "import.contacts.count_one": "{count} contact avec un numéro",
  "import.contacts.count_other": "{count} contacts avec un numéro",
  "import.contacts.find": "Rechercher sur Parley",
  "import.contacts.error": "Ce fichier ne contient aucun contact avec un numéro.",
  "import.row.title": "Importer des discussions",
  "import.row.sub": "Importez des discussions depuis WhatsApp ou Telegram",
  "import.title": "Discussions importées",
  "import.empty.title": "Aucune discussion importée",
  "import.empty.text": "Les conversations que vous importez sont chiffrées de bout en bout. Elles apparaissent sur tous vos appareils, et Parley ne peut pas les lire.",
  "import.count_one": "{count} message",
  "import.count_other": "{count} messages",
  "import.files_one": "{count} fichier",
  "import.files_other": "{count} fichiers",
  "import.choose": "Choisir un fichier",
  "import.another": "Choisir un autre fichier",
  "import.reading": "Lecture du fichier…",
  "import.review.title": "Choisir ce qu'il faut importer",
  "import.review.text": "Cochez les discussions à importer. Choisissez ensuite votre nom dans chacune.",
  "import.review.me": "Quel nom êtes-vous ?",
  "import.review.notSure": "Je ne sais pas",
  "import.review.import_one": "Importer {count} discussion",
  "import.review.import_other": "Importer {count} discussions",
  "import.review.none": "Choisir une discussion",
  "import.saving": "Importation… {done} sur {total}",
  "import.done.title": "Discussions importées",
  "import.done.text": "Elles sont là maintenant et atteignent vos autres appareils au fil de la synchronisation.",
  "import.missing_one": "{count} fichier n'était pas dans l'export, il ne peut donc pas être affiché.",
  "import.missing_other": "{count} fichiers n'étaient pas dans l'export, ils ne peuvent donc pas être affichés.",
  "import.error.notExport": "Ce n'est pas un export WhatsApp ou Telegram.",
  "import.error.read": "Parley n'a pas pu lire ce fichier.",
  "import.viewer.note": "Chiffré de bout en bout. Parley ne peut pas lire ces conversations, et elles apparaissent sur tous vos appareils.",
  "import.syncing": "Envoi vers vos autres appareils…",
  "import.media.missing": "Absent de l'export",
  "import.media.open": "Ouvrir",
  "import.remove": "Supprimer la discussion",
  "import.remove.title": "Supprimer cette discussion ?",
  "import.remove.text": "Elle est supprimée de cet appareil et de vos autres appareils. Votre fichier d'export ne change pas.",
  "import.remove.confirm": "Supprimer",
  "import.how.title": "Comment exporter",
  "import.how.whatsapp": "Dans WhatsApp, ouvrez la discussion et choisissez Exporter le chat. Choisissez Joindre les médias pour importer les photos et messages vocaux, puis enregistrez le fichier.",
  "import.how.telegram": "Dans Telegram Desktop, choisissez Exporter l'historique du chat et sélectionnez JSON. Choisissez ensuite ce fichier ici.",
  "chats.showUpdates": "Afficher les mises à jour",
  "chats.showUpdatesOn": "Les mises à jour apparaissent dans votre liste de discussions",
  "chats.showUpdatesOff": "Les mises à jour sont masquées de votre liste de discussions",
  "notify.testAlert": "Envoyer une alerte de test",
  "notify.testAlertSub": "Envoie une alerte sur chacun de vos appareils",
  "notify.testAlertOff": "Activez d'abord les alertes ci-dessus",
  "notify.testAlertSend": "Envoyer",
  "notify.testSent": "Alerte de test envoyée. Elle devrait arriver dans quelques secondes.",
  "notify.testNone": "Aucun appareil n'est encore configuré pour les alertes.",
  "notify.testBody": "Les alertes fonctionnent sur cet appareil.",
  "privacy.messagesQuestion": "Qui peut vous écrire",
  "privacy.messagesNote": "Une personne qui ne peut pas vous écrire est prévenue lorsqu’elle essaie de démarrer une discussion. Une discussion déjà partagée reste ouverte.",
  "privacy.noMessagesSub": "Personne ne peut démarrer une discussion avec vous",
  "backup.sub": "Gardez vos messages dans un fichier que seule votre phrase secrète peut ouvrir",
  "backup.saveTitle": "Enregistrer une sauvegarde",
  "backup.saveBody": "Parley écrit les messages lus par ce navigateur dans un fichier et le chiffre avec votre phrase secrète. Parley ne conserve pas le fichier. Si vous perdez la phrase secrète, la sauvegarde ne pourra pas être ouverte.",
  "backup.passphrase": "Phrase secrète",
  "backup.again": "Retapez-la",
  "backup.save": "Enregistrer la sauvegarde",
  "backup.saving": "Création de la sauvegarde…",
  "backup.saved_one": "Sauvegarde de {count} message enregistrée.",
  "backup.saved_other": "Sauvegarde de {count} messages enregistrée.",
  "backup.restoreTitle": "Restaurer une sauvegarde",
  "backup.restoreBody": "Choisissez un fichier de sauvegarde et saisissez sa phrase secrète. Les messages reviendront sur ce navigateur, et la page se rechargera.",
  "backup.file": "Fichier de sauvegarde",
  "backup.restore": "Restaurer",
  "backup.restoring": "Restauration…",
  "backup.restored_one": "{count} message restauré. Rechargement…",
  "backup.restored_other": "{count} messages restaurés. Rechargement…",
  back: "Retour aux paramètres",
  title: "Paramètres",
  "section.account": "Compte",
  "section.privacy": "Confidentialité",
  "section.devices": "Appareils connectés",
  "section.chats": "Discussions",
  "section.notifications": "Notifications",
  "section.appearance": "Apparence",
  "section.accessibility": "Accessibilité",
  "section.storage": "Vos données",
  "section.help": "Aide et informations",
  "section.notFound": "Page introuvable",
  "section.missing": "Cette page de paramètres n’existe pas.",
  "appearance.theme": "Thème",
  "appearance.themeLight": "Clair",
  "appearance.themeDark": "Sombre",
  "appearance.languageHint": "Les menus et les libellés changent tout de suite. Les messages restent dans la langue où ils ont été écrits.",
  "home.aboutEmpty": "Ajoutez une info",
  "home.accountSub": "Photo, nom, nom d’utilisateur, téléphone, mot de passe, vos données",
  "home.privacySub": "Vu à, photo, infos, groupes, statut, confirmations de lecture, contacts bloqués",
  "home.devicesSub": "Où vous êtes connecté(e), associer un nouvel appareil",
  "home.chatsSub": "Nouvelles discussions, archives, médias, discussions verrouillées",
  "home.notificationsSub": "Messages, groupes, appels, son des messages",
  "home.accessibilitySub": "Animations, taille du texte, contraste",
  "home.helpSub": "Questions, raccourcis clavier, ce que Parley ne fait pas encore",
  "home.signOut": "Se déconnecter",
  "home.signingOut": "Déconnexion…",
  "home.signOutTitle": "Se déconnecter de Parley ?",
  "home.signOutBody": "Ce navigateur oubliera vos conversations et vos clés. Vous pourrez vous reconnecter à tout moment.",
  "home.signOutAction": "Se déconnecter",
  "home.signedInAs": "Connecté(e) en tant que {handle}",
  "account.photoUpdated": "Photo de profil mise à jour",
  "account.photoRemoved": "Photo de profil supprimée",
  "account.name": "Nom",
  "account.about": "Infos",
  "account.saveProfile": "Enregistrer le profil",
  "account.profileSaved": "Profil enregistré",
  "account.saving": "Enregistrement…",
  "profile.editName": "Modifier le nom",
  "profile.editAbout": "Modifier les infos",
  "profile.addAbout": "Ajoutez une phrase sur vous",
  "profile.hint": "Touchez votre nom, vos infos ou votre bannière pour les modifier.",
  "profile.bannerUpdated": "Bannière mise à jour",
  "profile.bannerRemoved": "Bannière supprimée",
  "bump.open": "Cogner pour partager",
  "bump.title": "Cogner pour partager",
  "bump.listenTitle": "Rapprochez les téléphones",
  "bump.timeout": "Aucun téléphone n’est venu assez près",
  "bump.again": "Réessayer",
  "bump.desktop": "Cogner se fait entre deux téléphones, avec Parley ouvert sur chacun",
  "bump.noSound": "Ce navigateur ne peut pas partager par le son",
  "bump.micOff": "Autorisez le micro pour Parley pour cogner",
  "bump.save": "Enregistrer le contact",
  "bump.notNow": "Pas maintenant",
  "bump.saved": "Enregistré dans vos contacts",
  "username.title": "Nom d’utilisateur",
  "username.changed": "Votre nom d’utilisateur est maintenant {handle}",
  "username.wait": "Vous avez changé de nom d’utilisateur récemment. Vous pourrez le changer à nouveau le {date}.",
  "username.invalid": "Utilisez de 3 à 24 lettres minuscules, chiffres, points ou tirets bas.",
  "username.rules": "De 3 à 24 lettres minuscules, chiffres, points ou tirets bas. Vous pouvez le changer une fois tous les 14 jours. L’ancien redevient libre pour tout le monde, et les personnes qui vous connaissent voient le nouveau.",
  "username.change": "Changer de nom d’utilisateur",
  "phone.title": "Numéro de téléphone",
  "phone.placeholder": "Facultatif, par ex. +33 6 00 00 00 00",
  "phone.hint": "On peut vous trouver par votre numéro en cherchant sur Parley. Votre numéro n’est jamais affiché dans les résultats de recherche.",
  "phone.save": "Enregistrer le numéro",
  "phone.saved": "Numéro de téléphone enregistré",
  "phone.removed": "Numéro de téléphone supprimé",
  "password.title": "Mot de passe",
  "password.mismatch": "Les nouveaux mots de passe ne correspondent pas.",
  "password.changed": "Mot de passe modifié. Vos autres appareils ont été déconnectés.",
  "password.current": "Mot de passe actuel",
  "password.newPlaceholder": "Nouveau mot de passe ({min} caractères ou plus)",
  "password.new": "Nouveau mot de passe",
  "password.againPlaceholder": "Retapez le nouveau mot de passe",
  "password.confirm": "Confirmer le nouveau mot de passe",
  "password.changing": "Modification…",
  "password.change": "Changer de mot de passe",
  "twoStep.title": "Validation en deux étapes",
  "passkeys.title": "Clés d’accès",
  "passkeys.intro": "Connectez-vous avec votre empreinte, votre visage ou le verrou de l’écran au lieu de votre mot de passe.",
  "passkeys.none": "Aucune clé d’accès pour le moment.",
  "passkeys.addedOn": "Ajoutée le {date}",
  "passkeys.lastUsed": "Dernière utilisation : {date}",
  "passkeys.neverUsed": "Pas encore utilisée",
  "passkeys.namePlaceholder": "Nommez cette clé",
  "passkeys.add": "Ajouter une clé d’accès",
  "passkeys.remove": "Supprimer",
  "passkeys.removeTitle": "Supprimer cette clé d’accès ?",
  "passkeys.removeText": "Vous ne pourrez plus vous connecter avec elle.",
  "passkeys.removed": "Clé d’accès supprimée",
  "passkeys.added": "Clé d’accès ajoutée",
  "passkeys.unsupported": "Ce navigateur ne peut pas utiliser de clés d’accès.",
  "passkeys.defaultName": "Clé d’accès",
  "twoStep.turnedOn": "La validation en deux étapes est activée",
  "twoStep.turnedOff": "La validation en deux étapes est désactivée",
  "twoStep.checking": "Vérification…",
  "twoStep.onText": "Activée. Pour vous connecter, il faut un code de votre application d’authentification.",
  "twoStep.yourPassword": "Votre mot de passe",
  "twoStep.passwordLabel": "Mot de passe pour désactiver la validation en deux étapes",
  "twoStep.turnOff": "Désactiver",
  "twoStep.turnOffButton": "Désactiver la validation en deux étapes",
  "twoStep.setupText": "Ajoutez cette clé à une application d’authentification (Google Authenticator, 1Password, Authy), puis saisissez le code à six chiffres qu’elle affiche.",
  "twoStep.copyKey": "Copier la clé de configuration",
  "twoStep.keyCopied": "Clé de configuration copiée",
  "twoStep.codePlaceholder": "Code à 6 chiffres",
  "twoStep.codeLabel": "Code de votre application",
  "twoStep.turnOn": "Activer",
  "twoStep.offText": "Désactivée. Ajoutez une deuxième étape pour vous connecter depuis un nouvel appareil.",
  "twoStep.setUp": "Configurer",
  "recovery.title": "Code de récupération",
  "recovery.created": "Nouveau code de récupération créé. L’ancien ne fonctionne plus.",
  "recovery.text": "Utilisez ce code avec votre nom d’utilisateur pour réinitialiser un mot de passe oublié. Créer un nouveau code désactive l’ancien.",
  "recovery.passwordLabel": "Mot de passe pour créer un nouveau code de récupération",
  "recovery.createCode": "Créer un code",
  "recovery.createNew": "Créer un nouveau code de récupération",
  "recovery.sheetTitle": "Votre nouveau code de récupération",
  "recovery.sheetText": "Notez-le et gardez-le en lieu sûr. Il ne sera plus affiché.",
  "recovery.saved": "Je l’ai noté",
  "data.download": "Télécharger mes données",
  "data.downloadSub": "Un ZIP de vos discussions, appels, statuts, paramètres et médias",
  "data.preparing": "Préparation de votre téléchargement",
  "deleteAccount.row": "Supprimer le compte",
  "deleteAccount.rowSub": "Supprime votre profil, les discussions que vous avez lancées et vos données",
  "deleteAccount.title": "Supprimer votre compte ?",
  "deleteAccount.body": "C’est définitif. Vous quittez tous vos groupes, vos messages sont retirés de vos discussions, et vos contacts voient « Compte supprimé » à votre place.",
  "deleteAccount.name": "Compte supprimé",
  "deleteAccount.passwordLabel": "Mot de passe pour supprimer le compte",
  "deleteAccount.keep": "Garder le compte",
  "deleteAccount.deleting": "Suppression…",
  "visibility.everyone": "Tout le monde",
  "visibility.contacts": "Mes contacts",
  "visibility.nobody": "Personne",
  "privacy.lastSeen": "Dernière connexion",
  "privacy.lastSeenQuestion": "Qui peut voir quand vous étiez en ligne pour la dernière fois",
  "privacy.lastSeenNote": "Si vous choisissez Personne, vous ne verrez pas non plus quand les autres étaient en ligne.",
  "privacy.photo": "Photo de profil",
  "privacy.photoQuestion": "Qui peut voir votre photo de profil",
  "privacy.about": "Infos",
  "privacy.aboutQuestion": "Qui peut voir vos infos",
  "privacy.groups": "Groupes",
  "privacy.groupsQuestion": "Qui peut vous ajouter à des groupes",
  "privacy.groupsNote": "Une personne qui ne peut pas vous ajouter en est informée, et peut vous envoyer un lien pour rejoindre le groupe.",
  "privacy.calls": "Appels",
  "privacy.silenceCalls": "Mettre en sourdine les appels inconnus",
  "privacy.silenceCallsSub": "Les appels de personnes qui ne sont pas dans vos contacts ne sonnent pas. Ils apparaissent comme manqués dans Appels.",
  "privacy.messages": "Messages",
  "privacy.readReceipts": "Confirmations de lecture",
  "privacy.readReceiptsSub": "Coches bleues quand vous avez lu un message",
  "privacy.typing": "Indicateur de saisie",
  "privacy.typingSub": "Montrer quand vous écrivez",
  "privacy.blocked": "Bloqués ({count})",
  "privacy.noneBlocked": "Personne n’est bloqué",
  "privacy.unknownPerson": "Personne inconnue",
  "privacy.unblocked": "Débloqué",
  "devices.title": "Utiliser Parley dans un autre navigateur",
  "devices.text": "Affichez un code ici, scannez-le ou tapez-le là-bas, puis autorisez-le. Aucun mot de passe n’est demandé dans le nouveau navigateur.",
  "devices.signedIn": "Connectés",
  "devices.thisDevice": "{device} · cet appareil",
  "devices.activeNow": "Actif maintenant · depuis {since}",
  "devices.lastActive": "Dernière activité\u00a0: {when} · depuis {since}",
  "devices.signOut": "Déconnecter {device}",
  "devices.signedOut": "Cet appareil a été déconnecté",
  "devices.othersTitle": "Déconnecter les autres appareils ?",
  "devices.othersBody": "Partout sauf sur cet appareil, il faudra vous reconnecter.",
  "devices.othersAction": "Déconnecter les autres",
  "devices.othersDone": "Autres appareils déconnectés",
  "devices.signOutAll": "Déconnecter tous les autres appareils",
  "devices.label": "{browser} sur {os}",
  "devices.browser": "Navigateur",
  "devices.unknownOs": "appareil inconnu",
  "timer.off": "Désactivés",
  "timer.offSub": "Les messages restent jusqu’à ce que quelqu’un les supprime",
  "timer.24h": "24 heures",
  "timer.24hSub": "Les messages disparaissent au bout d’un jour",
  "timer.7d": "7 jours",
  "timer.7dSub": "Les messages disparaissent au bout d’une semaine",
  "timer.90d": "90 jours",
  "timer.90dSub": "Les messages disparaissent au bout de trois mois",
  "chats.display": "Affichage",
  "chats.enterSends": "Entrée pour envoyer",
  "chats.enterSendsSub": "Sur ordinateur : Entrée envoie, Maj+Entrée ajoute une ligne",
  "chats.listOpensOn": "La liste des discussions s’ouvre sur",
  "chats.newChats": "Nouvelles discussions",
  "chats.timer": "Messages éphémères par défaut",
  "chats.timerOffSub": "Désactivés. Les nouvelles discussions gardent leurs messages",
  "chats.timerOn": "Nouvelles discussions : {length}",
  "chats.timerOff": "Les nouvelles discussions gardent leurs messages",
  "chats.timerNote": "S’applique aux discussions qui arrivent dans votre liste. Chaque discussion peut toujours changer sa propre durée depuis son écran d’infos.",
  "chats.archive": "Archives",
  "chats.keepArchived": "Garder les discussions archivées",
  "chats.keepArchivedOn": "Les nouveaux messages ne les désarchivent pas",
  "chats.keepArchivedOff": "Les nouveaux messages les font revenir",
  "chats.links": "Liens",
  "chats.linkPreviews": "Aperçus des liens",
  "chats.linkPreviewsOn": "Des cartes pour les liens web dans les discussions",
  "chats.linkPreviewsOff": "Pas de carte, et rien n’est récupéré pour les liens que vous envoyez",
  "chats.voiceTranscripts": "Transcriptions des messages vocaux",
  "chats.voiceTranscriptsOn": "Les messages vocaux sont envoyés avec une version écrite.",
  "chats.voiceTranscriptsOff": "Les messages vocaux sont envoyés sans version écrite.",
  "chats.voiceTranscriptsNote": "Chrome et Edge envoient l’audio à leur service de reconnaissance vocale pour l’écrire, le texte vient donc de ce service. Les autres navigateurs n’envoient pas de texte.",
  "chats.linkPreviewsNote": "Quand vous envoyez un lien, le serveur Parley ouvre la page une fois pour créer sa carte : le site voit le serveur, pas vous. Désactivez cette option et rien n’est récupéré pour les liens que vous envoyez.",
  "chats.history": "Historique",
  "chats.clearAll": "Vider toutes les discussions",
  "chats.clearAllSub": "Vide chaque discussion. Elles restent dans votre liste.",
  "chats.clearAllTitle": "Vider toutes les discussions ?",
  "chats.clearAllBody": "Tous les messages sont retirés de vos discussions. Les groupes et les contacts restent.",
  "chats.clearAllAction": "Tout vider",
  "chats.cleared": "Toutes les discussions ont été vidées",
  "locked.count_one": "{count} discussion, ouverte avec votre code PIN",
  "locked.count_other": "{count} discussions, ouvertes avec votre code PIN",
  "locked.none": "Aucune verrouillée pour l’instant",
  "locked.start": "Verrouillez une discussion depuis son écran d’infos pour commencer",
  "locked.show": "Afficher dans la liste",
  "locked.showOn": "Une ligne en haut de Discussions",
  "locked.showOff": "Ouvrez-les seulement d’ici",
  "locked.showLabel": "Afficher les discussions verrouillées dans la liste",
  "locked.changePin": "Changer de code PIN",
  "locked.changePinSub": "Le code PIN qui ouvre toutes les discussions verrouillées",
  "locked.turnOff": "Désactiver le verrouillage",
  "locked.turnOffSub": "Déverrouille toutes les discussions et oublie le code PIN",
  "locked.currentPin": "Saisissez votre code PIN actuel",
  "locked.currentPinHint": "Celui qui ouvre vos discussions verrouillées.",
  "locked.newPin": "Choisissez un nouveau code PIN",
  "locked.newPinHint": "De 4 à 6 chiffres.",
  "locked.newPinAgain": "Retapez le nouveau code PIN",
  "locked.pinChanged": "Code PIN modifié",
  "locked.turnOffHint": "Toutes les discussions verrouillées reviennent dans Discussions, et le code PIN est oublié.",
  "locked.turnedOff": "Le verrouillage est désactivé. Les discussions verrouillées sont de retour dans Discussions.",
  "notify.desktopOn": "Les alertes sur ordinateur sont activées",
  "notify.stayOff": "Les alertes restent désactivées",
  "notify.pushOn": "Alertes activées pour ce navigateur",
  "notify.pushOff": "Alertes désactivées pour ce navigateur",
  "notify.closedOn": "Activées pour ce navigateur, même quand Parley est fermé",
  "notify.closedOff": "Recevez messages et appels sur ce navigateur quand Parley est fermé",
  "notify.blocked": "Bloquées dans les paramètres du site de votre navigateur",
  "notify.closedUnsupported": "Ce navigateur ne peut pas afficher d’alertes quand Parley est fermé",
  "notify.messages": "Messages",
  "notify.messagesSub": "Nouveaux messages des discussions individuelles",
  "notify.groups": "Groupes",
  "notify.groupsSub": "Nouveaux messages des groupes et des annonces",
  "notify.calls": "Appels",
  "notify.callsSub": "Appels vocaux et vidéo entrants",
  "notify.previews": "Afficher les aperçus",
  "notify.previewsSub": "Le texte du message dans l’alerte",
  "notify.sounds": "Sons",
  "notify.soundsSub": "Un son à chaque alerte",
  "notify.permGranted": "Activées quand Parley est ouvert dans un autre onglet",
  "notify.permUnsupported": "Non pris en charge par ce navigateur",
  "notify.permDefault": "Autorisez les alertes à s’afficher quand vous êtes ailleurs",
  "notify.desktop": "Alertes sur ordinateur",
  "notify.allow": "Autoriser",
  "notify.on": "Activées",
  "notify.off": "Désactivées",
  "notify.closed": "Alertes quand Parley est fermé",
  "notify.sendFor": "M’alerter pour",
  "notify.tone": "Son des messages",
  "notify.play": "Écouter {tone}",
  "notify.toneOn": "Retentit à l’arrivée d’un message quand Parley est ouvert, sauf si cette discussion est à l’écran ou en sourdine.",
  "notify.toneOff": "Les sons sont désactivés, les messages arrivent donc en silence. Activez Sons plus haut pour entendre ce son.",
  "notify.footer": "Les alertes sur ordinateur s’affichent quand Parley est ouvert dans un onglet en arrière-plan. Les alertes quand Parley est fermé se règlent pour chaque navigateur. Sur iPhone et iPad, ajoutez d’abord Parley à l’écran d’accueil, puis activez-les depuis là.",
  "tone.glass": "Cristal",
  "tone.glassHint": "Deux petits tintements clairs",
  "tone.pop": "Pop",
  "tone.popHint": "Un bip bref qui monte",
  "tone.chime": "Carillon",
  "tone.chimeHint": "Trois notes ascendantes",
  "tone.drop": "Goutte",
  "tone.dropHint": "Une goutte d’eau qui tombe",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Enregistré pour votre compte",
  "storage.chats": "Discussions",
  "storage.texts": "Messages texte",
  "storage.media": "Photos, messages vocaux et autocollants",
  "storage.documents": "Documents",
  "storage.none": "Aucun",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Statuts",
  "storage.statusesValue": "{mine} à vous · {others} des autres",
  "storage.calls": "Entrées du journal d’appels",
  "storage.note": "Vos discussions sont sur le serveur Parley : elles apparaissent sur chaque appareil où vous vous connectez. Les statuts disparaissent au bout de 24 heures. Les messages éphémères suivent le réglage de chaque discussion.",
  "storage.zipNote": "Le ZIP contient un fichier JSON de tout votre compte, ainsi que les photos, vidéos, messages vocaux et documents que vous pouvez voir. Pour tout effacer, supprimez votre compte depuis Compte.",
  "a11y.motion": "Animations et contraste",
  "a11y.reduceMotion": "Réduire les animations",
  "a11y.reduceMotionSub": "Désactive la plupart des animations",
  "a11y.highContrast": "Contraste élevé",
  "a11y.highContrastSub": "Bordures et texte plus marqués",
  "a11y.textSize": "Taille du texte",
  "a11y.sizeDefault": "Normale",
  "a11y.sizeLarger": "Grande",
  "a11y.sizeLargest": "Très grande",
  "a11y.textNote": "Le texte s’agrandit dans toute l’application.",
  "help.shortcutsSub": "Recherche, nouvelle discussion, archives, envoi",
  "help.questions": "Questions fréquentes",
  "help.q1": "Comment trouver quelqu’un ?",
  "help.a1": "Touchez le bouton de rédaction dans Discussions et cherchez par nom, nom d’utilisateur ou numéro de téléphone. Une personne n’apparaît que si elle a un compte Parley.",
  "help.q2": "Comment créer un groupe ?",
  "help.a2": "Touchez le bouton de rédaction, choisissez Nouveau groupe, sélectionnez des personnes, puis donnez-lui un nom.",
  "help.q3": "Qu’est-ce qu’une communauté ?",
  "help.a3": "Une communauté réunit un canal d’annonces où seuls ses admins publient, et les groupes créés par ses membres. Rejoignez-en une depuis Communautés.",
  "help.q4": "Comment fonctionnent les appels programmés ?",
  "help.q5": "Comment fonctionnent les appels de groupe ?",
  "help.q6": "Comment masquer une discussion ?",
  "help.a6": "Ouvrez son écran d’infos et activez le verrouillage. Elle passe dans Discussions verrouillées, en haut de Discussions, qui s’ouvre avec votre code PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Choisissez une section pour voir et modifier ses réglages.",
  "chats.theme": "Thème des discussions",
  "wallpaper.plain": "Uni",
  "wallpaper.photo": "Votre photo",
  "wallpaper.upload": "Importer une photo",
  "wallpaper.change": "Changer de photo",
  "wallpaper.uploading": "Envoi de la photo…",
  "wallpaper.photoSet": "Votre photo est maintenant le thème",
  "wallpaper.photoRemoved": "Photo supprimée",
  "wallpaper.remove": "Supprimer la photo",
  "privacy.seen": "Ce que voient les autres",
  "privacy.seenNote": "Vos contacts sont les personnes avec qui vous avez discuté ou que vous avez appelées. Les personnes que vous bloquez ne voient rien de tout cela.",
  "privacy.everyoneSub": "Tout le monde sur Parley",
  "privacy.contactsSub": "Les personnes avec qui vous avez discuté ou que vous avez appelées",
  "privacy.hiddenSub": "Masqué pour tout le monde",
  "privacy.noAddSub": "Personne ne peut vous ajouter",
  "privacy.photoNote": "Les personnes qui ne voient pas votre photo voient vos initiales.",
  "privacy.blockedTitle": "Bloqués",
  "privacy.blockedNote": "Les personnes bloquées ne peuvent ni vous écrire ni vous appeler, ni voir votre dernière connexion, votre photo ou vos infos.",
  "privacy.howToBlock": "Pour bloquer quelqu’un, ouvrez les infos de sa discussion.",
  "privacy.unblock": "Débloquer",
  "privacy.unblockName": "Débloquer {name}",
  "notify.style": "Apparence des alertes",
  "notify.reactions": "Réactions",
  "notify.reactionsSub": "Lorsqu’une personne réagit à votre message",
  "chats.callLog": "Historique des appels",
  "chats.callLogNote": "Les journaux d’appels plus anciens que ce délai sont supprimés, comme les messages éphémères. Un appel manqué reste affiché dans sa discussion jusqu’à la disparition de ses messages.",
  "chats.callLogOff": "L’historique des appels est conservé jusqu’à sa suppression",
  "chats.callLogOn": "Les journaux d’appels sont supprimés après {length}",
  "chats.fullQuality": "Envoyer les photos en qualité originale",
  "chats.fullQualitySub": "Les photos gardent leur taille et leurs détails",
  "appLock.title": "Verrouillage de l’application",
  "appLock.note": "Demande un code PIN pour ouvrir Parley sur cet appareil. Ce n’est pas le verrouillage de votre téléphone. Il n’est conservé que sur cet appareil et verrouille l’écran ; les discussions restent telles quelles.",
  "appLock.onSub": "Activé. Parley demande son code PIN après une absence",
  "appLock.offSub": "Désactivé. Parley s’ouvre sans code PIN",
  "appLock.setTitle": "Activer le verrouillage de l’application",
  "appLock.turnOn": "Activer",
  "appLock.on": "Le verrouillage de l’application est activé",
  "appLock.off": "Le verrouillage de l’application est désactivé",
  "appLock.change": "Changer de code PIN",
  "appLock.changeSub": "Choisissez un nouveau code PIN de verrouillage",
  "appLock.changed": "Code PIN de verrouillage modifié",
  "appLock.turnOff": "Désactiver le verrouillage de l’application",
  "appLock.offHint": "Saisissez le code PIN de verrouillage pour le désactiver",
  "appLock.after": "Verrouiller après",
  "appLock.now": "Immédiatement",
  "appLock.oneMinute": "1 minute d’absence",
  "appLock.fiveMinutes": "5 minutes d’absence",
  "appLock.newPin": "Nouveau code PIN",
  "appLock.newPinHint": "De 4 à 6 chiffres",
  "appLock.again": "Saisissez-le à nouveau",
  "appLock.currentPin": "Code PIN actuel",
  "appLock.currentPinHint": "Le code PIN que vous utilisez actuellement",
  "appLock.enter": "Saisissez votre code PIN",
  "appLock.lockedHint": "De 4 à 6 chiffres",
  "appLock.lockedTitle": "Parley est verrouillé",
  "appLock.lockedSub": "Saisissez votre code PIN de verrouillage pour l’ouvrir",
  "appLock.unlock": "Déverrouiller",
  "clockOff": "L’horloge de votre appareil est décalée de {minutes} minutes, les heures de vos messages peuvent donc être fausses. Activez la date et l’heure automatiques dans les réglages de votre appareil.",
  "home.invite": "Inviter un ami",
  "home.inviteSub": "Envoyez à quelqu’un le lien vers Parley",
  "home.inviteText": "Rejoins-moi sur Parley",
  "help.feedbackSub": "Dites à l’équipe ce qui marche et ce qui ne marche pas",
  "help.privacy": "Politique de confidentialité",
  "help.privacySub": "Comment Parley traite vos données",
  "storage.sent": "Envoyé",
  "storage.received": "Reçu",
  "storage.mediaSent": "Photos, vidéos, messages vocaux et fichiers envoyés",
  "storage.mediaReceived": "Photos, vidéos, messages vocaux et fichiers reçus",
  "storage.lessData": "Consommer moins de données pour les appels",
  "storage.lessDataOn": "Qualité inférieure, moins de données",
  "storage.lessDataOff": "Qualité maximale",
  "storage.lessDataNote": "Réduit la qualité de l’image et du son des appels pour consommer moins de données mobiles. S’applique dès votre prochain appel.",
  "storage.usage": "Utilisation du réseau",
  "storage.usageNote": "Ce que ce navigateur a envoyé et reçu depuis le {date}. Les appels ne sont pas comptés : leur son et leur image passent directement entre les appareils.",
  "storage.resetUsage": "Réinitialiser les compteurs",
  "privacy.protectIp": "Protéger l’adresse IP dans les appels",
  "privacy.protectIpSub": "Vos appels passent par le relais de Parley, pour que les personnes que vous appelez ne puissent pas voir votre adresse IP. La qualité des appels peut être légèrement inférieure.",
  "privacy.cameraEffects": "Autoriser les effets de caméra",
  "privacy.cameraEffectsSub": "Filtres et arrière-plans pour votre caméra pendant les appels vidéo. Si l’option est désactivée, le bouton des effets est masqué.",
  "privacy.callFiltering": "Appels de personnes inconnues",
  "privacy.callFilteringNote": "Les personnes inconnues sont celles qui ne sont pas dans vos contacts. Les appels de vos contacts sonnent toujours.",
  "privacy.filterNever": "Sonner normalement",
  "privacy.filterNeverSub": "Les appels de toute personne pouvant vous appeler sonnent.",
  "privacy.filterAsk": "Demander la raison de l’appel",
  "privacy.filterAskSub": "On leur demande de dire qui elles sont et pourquoi elles appellent. Vous voyez leurs mots quand votre téléphone sonne et décidez de répondre ou non.",
  "help.setupSub": "Votre nom et votre photo, les discussions à importer et les alertes",
  "help.a4": "Ouvrez Appels et touchez Programmer, ou touchez Programmer dans les infos d’une personne. Choisissez qui, un jour et une heure. Parley vous le rappelle cinq minutes avant, et l’appel démarre depuis sa carte dans À venir.",
  "help.a5": "Touchez le bouton d’appel dans un groupe. Un appel vocal ou vidéo fait sonner tous les membres disponibles ; une discussion vocale ne fait sonner personne, et les autres la rejoignent quand ils veulent. Tout membre du groupe peut rejoindre un appel en cours depuis la bannière en haut de la discussion. Jusqu’à 16 personnes.",
  "locked.note": "Le verrouillage cache les discussions sur vos écrans, et leurs alertes n’affichent ni nom ni texte. Les discussions verrouillées sont chiffrées de bout en bout comme toutes les autres ; le code PIN les masque seulement sur cet appareil.",
  "qr.open": "Code QR",
  "qr.title": "Code QR",
  "qr.mine": "Mon code",
  "qr.scan": "Scanner un code",
  "qr.contact": "Contact Parley",
  "qr.codeLabel": "Code QR pour écrire à {name} sur Parley",
  "qr.private": "Votre code QR est privé. Toute personne avec qui vous le partagez peut le scanner pour vous écrire, même si seuls vos contacts peuvent vous écrire.",
  "qr.copyLink": "Copier le lien",
  "qr.copied": "Lien copié",
  "qr.shareText": "Écrivez à {name} sur Parley",
  "qr.reset": "Réinitialiser le code QR",
  "qr.resetTitle": "Réinitialiser votre code QR ?",
  "qr.resetBody": "Votre code QR et votre lien actuels cesseront de fonctionner. Les personnes qui les ont auront besoin de votre nouveau code.",
  "qr.resetAction": "Réinitialiser",
  "qr.resetDone": "Code QR réinitialisé",
  "qr.pointCamera": "Dirigez la caméra vers un code QR Parley",
  "qr.scanHint": "Scannez le code QR Parley de quelqu’un pour voir de qui il s’agit et lui écrire.",
  "qr.fromPhoto": "Scanner depuis une photo",
  "qr.scanAgain": "Scanner à nouveau",
  "qr.reading": "Lecture de la photo…",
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

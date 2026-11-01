import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fr: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "Qui peut vous écrire",
  "privacy.messagesNote": "Une personne qui ne peut pas vous écrire est prévenue quand elle essaie de démarrer une discussion.",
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
  "section.chatBackup": "Sauvegarde des discussions",
  "chatBackup.row": "Sauvegarde des discussions",
  "chatBackup.rowOff": "Désactivée",
  "chatBackup.rowLast": "Dernière sauvegarde : {when}",
  "chatBackup.rowNone": "Activée, la première sauvegarde n’est pas terminée",
  "chatBackup.offTitle": "Sauvegardez vos discussions",
  "chatBackup.offBody": "Retrouvez vos messages si vous perdez ou changez de téléphone, sans autre appareil. Seuls votre clé de récupération ou votre clé d’accès peuvent ouvrir la sauvegarde. Parley ne le peut pas.",
  "chatBackup.turnOn": "Activer la sauvegarde",
  "chatBackup.onTitle": "Vos discussions sont sauvegardées",
  "chatBackup.noneYetTitle": "La sauvegarde est activée",
  "chatBackup.noneYet": "La première sauvegarde n’est pas encore terminée.",
  "chatBackup.lastBackup": "Dernière sauvegarde",
  "chatBackup.size": "Taille",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "Créée sur cet appareil",
  "chatBackup.madeOn": "Créée sur {device}",
  "chatBackup.otherDevice": "{device} crée vos sauvegardes. Sauvegardez maintenant pour les créer plutôt sur cet appareil.",
  "chatBackup.deviceGone": "L’appareil qui créait vos sauvegardes s’est déconnecté. Sauvegardez maintenant pour continuer depuis cet appareil.",
  "chatBackup.olderOnServer": "Le serveur de Parley indique une sauvegarde plus ancienne que la dernière créée par cet appareil : une nouvelle est donc à faire maintenant.",
  "chatBackup.backUpNow": "Sauvegarder maintenant",
  "chatBackup.preparing": "Scellement de vos messages…",
  "chatBackup.backingUp": "Sauvegarde… {percent}",
  "chatBackup.sent": "{size} envoyés, chiffrés de bout en bout",
  "chatBackup.finishing": "Finalisation…",
  "chatBackup.doneToast": "Vos discussions sont sauvegardées.",
  "chatBackup.settings": "Sauvegarder",
  "chatBackup.frequency": "Sauvegarder automatiquement",
  "chatBackup.daily": "Chaque jour",
  "chatBackup.dailySub": "Une fois par jour, pendant que Parley est ouvert",
  "chatBackup.weekly": "Chaque semaine",
  "chatBackup.weeklySub": "Une fois par semaine, pendant que Parley est ouvert",
  "chatBackup.monthly": "Chaque mois",
  "chatBackup.monthlySub": "Une fois par mois, pendant que Parley est ouvert",
  "chatBackup.off": "Désactivée",
  "chatBackup.offSub": "Uniquement quand vous touchez Sauvegarder maintenant",
  "chatBackup.videos": "Inclure les vidéos",
  "chatBackup.videosOn": "Les vidéos se lisent sur un nouveau téléphone",
  "chatBackup.videosOff": "Les vidéos restent verrouillées sur un nouveau téléphone",
  "chatBackup.wifi": "Sauvegarder en Wi-Fi uniquement",
  "chatBackup.wifiOn": "Les sauvegardes automatiques attendent le Wi-Fi",
  "chatBackup.wifiOff": "Les sauvegardes automatiques utilisent aussi les données mobiles",
  "chatBackup.settingsNote": "Une sauvegarde contient le texte de vos messages et les clés de vos photos, vidéos et documents. Les fichiers eux-mêmes restent scellés sur le serveur de Parley, ce qui garde une sauvegarde légère.",
  "chatBackup.protection": "Chiffrement de bout en bout",
  "chatBackup.byKey": "Protégée par une clé de récupération",
  "chatBackup.byKeySub": "Votre clé à 64 chiffres l’ouvre",
  "chatBackup.byPasskey": "Protégée par une clé d’accès",
  "chatBackup.byPasskeySub": "Votre empreinte, votre visage ou le verrou de l’écran l’ouvre",
  "chatBackup.protectionNote": "Parley ne peut ni ouvrir votre sauvegarde ni réinitialiser sa clé. Sans votre clé ou votre clé d’accès, la sauvegarde ne peut pas être restaurée.",
  "chatBackup.changeTitle": "Modifier la protection",
  "chatBackup.changeKey": "Modifier la clé de récupération",
  "chatBackup.changeKeySub": "Obtenez une nouvelle clé. L’ancienne cesse de fonctionner.",
  "chatBackup.usePasskey": "Utiliser une clé d’accès à la place",
  "chatBackup.usePasskeySub": "Déverrouillez-la avec votre empreinte, votre visage ou le verrou de l’écran",
  "chatBackup.useKey": "Utiliser une clé de récupération à la place",
  "chatBackup.useKeySub": "Une clé à 64 chiffres qui fonctionne sur tous les téléphones",
  "chatBackup.changeNote": "Votre sauvegarde est scellée à nouveau aussitôt. L’ancienne protection cesse de fonctionner une fois cela fait.",
  "chatBackup.restoreRow": "Restaurer depuis une sauvegarde",
  "chatBackup.restoreRowSub": "Récupérer les messages de votre sauvegarde sur cet appareil",
  "chatBackup.fileGroup": "Fichier de sauvegarde",
  "chatBackup.fileRow": "Fichier de sauvegarde",
  "chatBackup.turnOff": "Désactiver la sauvegarde",
  "chatBackup.turnOffSub": "Supprime votre sauvegarde du serveur de Parley",
  "chatBackup.turnOffTitle": "Désactiver la sauvegarde des discussions ?",
  "chatBackup.turnOffBody": "Votre sauvegarde est supprimée du serveur de Parley maintenant. Les messages sur vos appareils restent.",
  "chatBackup.turnOffAction": "Désactiver",
  "chatBackup.turnedOff": "La sauvegarde des discussions est désactivée. Votre sauvegarde a été supprimée.",
  "chatBackup.protectTitle": "Protéger votre sauvegarde",
  "chatBackup.protectBody": "Choisissez ce qui ouvre votre sauvegarde. Parley ne peut ni l’ouvrir, ni la réinitialiser pour vous.",
  "chatBackup.passkeyOption": "Clé d’accès",
  "chatBackup.passkeyOptionSub": "Votre empreinte, votre visage ou le verrou de l’écran. Idéal si vos clés d’accès vous suivent sur un nouveau téléphone.",
  "chatBackup.passkeyNo": "Ce navigateur ne peut pas verrouiller une sauvegarde avec une clé d’accès.",
  "chatBackup.keyOption": "Clé de récupération à 64 chiffres",
  "chatBackup.keyOptionSub": "Notez-la ou gardez-la dans un gestionnaire de mots de passe. Fonctionne sur tous les téléphones.",
  "chatBackup.recommended": "Recommandé",
  "chatBackup.continue": "Continuer",
  "chatBackup.keyTitle": "Votre clé de récupération",
  "chatBackup.keyBody": "Notez-la ou conservez-la en lieu sûr, loin de ce téléphone. Vous en aurez besoin pour restaurer vos discussions, et Parley ne pourra pas la réafficher.",
  "chatBackup.keyAria": "Clé de récupération, 16 groupes de 4 chiffres",
  "chatBackup.copy": "Copier",
  "chatBackup.copied": "Clé copiée. Collez-la en lieu sûr.",
  "chatBackup.download": "Enregistrer dans un fichier",
  "chatBackup.saved": "Je l’ai enregistrée",
  "chatBackup.group": "Groupe {n}",
  "chatBackup.groupDigits": "Groupe {n} : {digits}",
  "chatBackup.confirmTitle": "Confirmez votre clé",
  "chatBackup.confirmBody": "Saisissez les groupes {a} et {b} de votre clé de récupération, pour être sûr de l’avoir.",
  "chatBackup.confirmWrong": "Cela ne correspond pas à votre clé. Vérifiez ces deux groupes et réessayez.",
  "chatBackup.showAgain": "Afficher la clé",
  "chatBackup.confirm": "Activer la sauvegarde",
  "chatBackup.confirmChange": "Utiliser la nouvelle clé",
  "chatBackup.passkeyWaiting": "Utilisez votre clé d’accès pour verrouiller la sauvegarde…",
  "chatBackup.passkeyName": "Sauvegarde des discussions",
  "chatBackup.keyFileTitle": "Sauvegarde des discussions Parley : clé de récupération de @{handle}",
  "chatBackup.keyFileNote": "Gardez-la en lieu sûr, loin de votre téléphone. Elle ouvre votre sauvegarde des discussions, et Parley ne peut pas la réinitialiser.",
  "chatBackup.restoreTitle": "Restaurer vos discussions",
  "chatBackup.restoreFrom": "Sauvegarde du {when}",
  "chatBackup.restoreSize": "{size}, créée sur {device}",
  "chatBackup.restoreBody": "Saisissez la clé de récupération que vous avez enregistrée lors de l’activation de la sauvegarde.",
  "chatBackup.restorePasskeyBody": "Cette sauvegarde est verrouillée par une clé d’accès. Utilisez-la pour restaurer vos discussions.",
  "chatBackup.keyLabel": "Clé de récupération",
  "chatBackup.keyPlaceholder": "64 chiffres",
  "chatBackup.keyCount": "{count} chiffres sur 64",
  "chatBackup.restore": "Restaurer",
  "chatBackup.restorePasskey": "Restaurer avec une clé d’accès",
  "chatBackup.notNow": "Pas maintenant",
  "chatBackup.checking": "Vérification de votre clé…",
  "chatBackup.downloading": "{got} sur {total}",
  "chatBackup.restoring": "Restauration… {percent}",
  "chatBackup.restoredTitle": "Discussions restaurées",
  "chatBackup.restored_one": "{count} message est revenu depuis votre sauvegarde.",
  "chatBackup.restored_other": "{count} messages sont revenus depuis votre sauvegarde.",
  "chatBackup.restoredNone": "Tout ce qui se trouve dans votre sauvegarde était déjà sur cet appareil.",
  "chatBackup.restoredNote": "Un message arrivé après {when} affiche « En attente de ce message » jusqu’à ce que vous touchiez Demander à nouveau, pour que le téléphone de l’expéditeur le renvoie.",
  "chatBackup.close": "Terminé",
  "chatBackup.unlockTitle": "Sauvegarder depuis cet appareil",
  "chatBackup.unlockBody": "Saisissez une fois votre clé de récupération, pour que cet appareil puisse créer vos sauvegardes.",
  "chatBackup.unlockPasskeyBody": "Utilisez une fois votre clé d’accès, pour que cet appareil puisse créer vos sauvegardes.",
  "chatBackup.unlock": "Continuer",
  "chatBackup.unlockPasskey": "Utiliser la clé d’accès",
  "chatBackup.offerOther": "Vous pouvez aussi approuver cet appareil depuis un téléphone ou un ordinateur connecté.",
  "back": "Retour aux paramètres",
  "title": "Paramètres",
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
  "home.accountSub": "Profil, nom d’utilisateur, mot de passe",
  "home.privacySub": "Vu à, confirmations de lecture",
  "home.devicesSub": "Où vous êtes connecté",
  "home.chatsSub": "Sauvegarde, historique, qualité photo",
  "home.notificationsSub": "Messages, groupes et appels",
  "home.accessibilitySub": "Thème, taille du texte, langue",
  "home.helpSub": "Questions, bugs, confidentialité",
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
  "bump.open": "Cogner pour partager",
  "bump.title": "Cogner pour partager",
  "bump.listenTitle": "Rapprochez les téléphones",
  "bump.timeout": "Aucun téléphone n’est venu assez près",
  "bump.again": "Réessayer",
  "bump.noSound": "Ce navigateur ne peut pas partager par le son",
  "bump.micOff": "Autorisez le micro pour Parley pour cogner",
  "bump.save": "Enregistrer le contact",
  "bump.notNow": "Pas maintenant",
  "bump.saved": "Enregistré dans vos contacts",
  "username.title": "Nom d’utilisateur",
  "username.changed": "Votre nom d’utilisateur est maintenant {handle}",
  "username.wait": "Vous avez changé de nom d’utilisateur récemment. Vous pourrez le changer à nouveau le {date}.",
  "username.invalid": "Utilisez de 3 à 24 lettres minuscules, chiffres, points ou tirets bas.",
  "username.rules": "De 3 à 24 lettres minuscules, chiffres, points ou tirets bas. Vous pouvez le changer une fois tous les 14 jours.",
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
  "twoStep.setupText": "Ajoutez cette clé à une application d’authentification, puis saisissez le code à six chiffres qu’elle affiche.",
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
  "privacy.lastSeenNote": "Choisir Personne vous empêche aussi de voir les heures de dernière connexion des autres.",
  "privacy.photo": "Photo de profil",
  "privacy.photoQuestion": "Qui peut voir votre photo de profil",
  "privacy.about": "Infos",
  "privacy.aboutQuestion": "Qui peut voir vos infos",
  "privacy.groups": "Groupes",
  "privacy.groupsQuestion": "Qui peut vous ajouter à des groupes",
  "privacy.groupsNote": "Les personnes qui ne peuvent pas vous ajouter peuvent vous envoyer un lien d’invitation à la place.",
  "privacy.calls": "Appels",
  "privacy.callFiltering": "Appels de personnes inconnues",
  "privacy.callFilteringNote": "Les appels de vos contacts sonnent toujours.",
  "privacy.filterNever": "Sonner normalement",
  "privacy.filterNeverSub": "Les appels de toute personne pouvant vous appeler sonnent.",
  "privacy.filterAsk": "Demander la raison de l’appel",
  "privacy.filterAskSub": "La personne indique qui elle est et pourquoi elle appelle avant que l’appel ne sonne.",
  "privacy.silenceCalls": "Mettre en sourdine les appels inconnus",
  "privacy.silenceCallsSub": "Ils ne sonnent pas et apparaissent comme des appels manqués.",
  "privacy.protectIp": "Protéger l’adresse IP dans les appels",
  "privacy.protectIpSub": "Les appels passent par le relais de Parley, si bien que votre adresse IP reste masquée.",
  "privacy.cameraEffects": "Autoriser les effets de caméra",
  "privacy.cameraEffectsSub": "Filtres et arrière-plans dans les appels vidéo.",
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
  "devices.lastActive": "Dernière activité : {when} · depuis {since}",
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
  "chats.timerNote": "Chaque discussion peut modifier sa durée depuis son écran d’infos.",
  "chats.archive": "Archives",
  "chats.keepArchived": "Garder les discussions archivées",
  "chats.keepArchivedOn": "Les nouveaux messages ne les désarchivent pas",
  "chats.keepArchivedOff": "Les nouveaux messages les font revenir",
  "chats.showUpdates": "Afficher les mises à jour",
  "chats.showUpdatesOn": "Les mises à jour apparaissent dans votre liste de discussions",
  "chats.showUpdatesOff": "Les mises à jour sont masquées de votre liste de discussions",
  "chats.links": "Liens",
  "chats.linkPreviews": "Aperçus des liens",
  "chats.linkPreviewsOn": "Des cartes pour les liens web dans les discussions",
  "chats.linkPreviewsOff": "Pas de carte, et rien n’est récupéré pour les liens que vous envoyez",
  "chats.voiceTranscripts": "Transcriptions des messages vocaux",
  "chats.voiceTranscriptsOn": "Les messages vocaux sont envoyés avec une version écrite.",
  "chats.voiceTranscriptsOff": "Les messages vocaux sont envoyés sans version écrite.",
  "chats.voiceTranscriptsNote": "Chrome et Edge envoient l’audio à leur service de reconnaissance vocale. Les autres navigateurs n’envoient aucun texte.",
  "chats.linkPreviewsNote": "Le serveur de Parley récupère chaque lien une seule fois pour créer sa carte.",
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
  "locked.note": "Le verrouillage cache les discussions sur vos écrans, et leurs alertes n’affichent ni nom ni texte. Les discussions verrouillées sont chiffrées de bout en bout comme toutes les autres ; le code PIN les masque seulement sur cet appareil.",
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
  "notify.testAlert": "Envoyer une alerte de test",
  "notify.testAlertSub": "Envoie une alerte sur chacun de vos appareils",
  "notify.testAlertOff": "Activez d'abord les alertes ci-dessus",
  "notify.testAlertSend": "Envoyer",
  "notify.testSent": "Alerte de test envoyée. Elle devrait arriver dans quelques secondes.",
  "notify.testNone": "Aucun appareil n'est encore configuré pour les alertes.",
  "notify.testBody": "Les alertes fonctionnent sur cet appareil.",
  "notify.blocked": "Bloquées dans les paramètres du site de votre navigateur",
  "notify.closedUnsupported": "Ce navigateur ne peut pas afficher d’alertes quand Parley est fermé",
  "notify.messages": "Messages",
  "notify.messagesSub": "Nouveaux messages des discussions individuelles",
  "notify.groups": "Groupes",
  "notify.groupsSub": "Nouveaux messages des groupes et des annonces",
  "notify.calls": "Appels",
  "notify.callsSub": "Appels vocaux et vidéo entrants",
  "clockOff": "L’horloge de votre appareil est décalée de {minutes} minutes, les heures de vos messages peuvent donc être fausses. Activez la date et l’heure automatiques dans les réglages de votre appareil.",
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
  "appLock.biometric": "Déverrouiller avec l’empreinte ou le visage",
  "appLock.useBiometric": "Utiliser l’empreinte ou le visage",
  "appLock.biometricReason": "Déverrouiller Parley",
  "import.media.clear": "Vider les médias",
  "import.media.clearTitle": "Supprimer les médias de tous vos appareils ?",
  "import.media.clearText": "Les photos, vidéos et fichiers de cette conversation seront supprimés de tous vos appareils. Les messages restent.",
  "import.media.clearConfirm": "Vider les médias",
  "import.media.cleared": "Médias supprimés",
  "chats.callLog": "Historique des appels",
  "chats.fullQuality": "Envoyer les photos en qualité originale",
  "chats.fullQualitySub": "Les photos gardent leur taille et leurs détails",
  "chats.callLogOff": "L’historique des appels est conservé jusqu’à sa suppression",
  "chats.callLogOn": "Les journaux d’appels sont supprimés après {length}",
  "chats.callLogNote": "Les appels plus anciens sont supprimés automatiquement.",
  "notify.reactions": "Réactions",
  "notify.reactionsSub": "Lorsqu’une personne réagit à votre message",
  "notify.previews": "Afficher les aperçus",
  "notify.previewsSub": "Afficher le texte des nouveaux messages dans l’alerte",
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
  "tone.silent": "Silencieux",
  "tone.silentHint": "Aucun son",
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
  "storage.note": "Les discussions sont sur le serveur de Parley, donc chaque appareil où vous êtes connecté les affiche.",
  "storage.sent": "Envoyé",
  "storage.received": "Reçu",
  "storage.mediaSent": "Photos, vidéos, messages vocaux et fichiers envoyés",
  "storage.mediaReceived": "Photos, vidéos, messages vocaux et fichiers reçus",
  "storage.lessData": "Consommer moins de données pour les appels",
  "storage.lessDataOn": "Qualité inférieure, moins de données",
  "storage.lessDataOff": "Qualité maximale",
  "storage.lessDataNote": "Réduit la qualité des appels pour qu’ils consomment moins de données mobiles.",
  "storage.usage": "Utilisation du réseau",
  "storage.usageNote": "Compté depuis le {date}. Les appels ne sont pas inclus.",
  "storage.resetUsage": "Réinitialiser les statistiques",
  "storage.power": "Économie d’énergie",
  "storage.powerOff": "Désactivée",
  "storage.powerOn": "Activée",
  "storage.powerAuto": "Automatique",
  "storage.powerNote": "Arrête la plupart des animations et images pour que Parley consomme moins de batterie.",
  "storage.powerAutoNote": "S’active tout seul quand la batterie est sous {percent} et ne charge pas.",
  "storage.powerAutoNow": "Activée maintenant, la batterie est à {percent}.",
  "storage.powerAutoUnknown": "Ce navigateur n’indique pas le niveau de la batterie, si bien que le mode automatique reste désactivé ici.",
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
  "help.setupSub": "Votre nom et votre photo, les discussions à importer et les alertes",
  "help.shortcutsSub": "Recherche, nouvelle discussion, archives, envoi",
  "help.questions": "Questions fréquentes",
  "help.q1": "Comment trouver quelqu’un ?",
  "help.a1": "Touchez le bouton de rédaction dans Discussions et cherchez par nom, nom d’utilisateur ou numéro de téléphone. Une personne n’apparaît que si elle a un compte Parley.",
  "help.q2": "Comment créer un groupe ?",
  "help.a2": "Touchez le bouton de rédaction, choisissez Nouveau groupe, sélectionnez des personnes, puis donnez-lui un nom.",
  "help.q3": "Qu’est-ce qu’une communauté ?",
  "help.a3": "Une communauté réunit un canal d’annonces où seuls ses admins publient, et les groupes créés par ses membres. Rejoignez-en une depuis Communautés.",
  "help.q4": "Comment fonctionnent les appels programmés ?",
  "help.a4": "Ouvrez Appels et touchez Programmer, ou touchez Programmer dans les infos d’une personne. Choisissez qui, un jour et une heure. Parley vous le rappelle cinq minutes avant, et l’appel démarre depuis sa carte dans À venir.",
  "help.q5": "Comment fonctionnent les appels de groupe ?",
  "help.a5": "Touchez le bouton d’appel dans un groupe. Un appel vocal ou vidéo fait sonner tous les membres disponibles ; une discussion vocale ne fait sonner personne, et les autres la rejoignent quand ils veulent. Tout membre du groupe peut rejoindre un appel en cours depuis la bannière en haut de la discussion. Jusqu’à 64 personnes.",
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
  "privacy.seenNote": "Mes contacts sont les personnes avec qui vous avez discuté ou que vous avez appelées.",
  "privacy.everyoneSub": "Tout le monde sur Parley",
  "privacy.contactsSub": "Les personnes avec qui vous avez discuté ou que vous avez appelées",
  "privacy.hiddenSub": "Masqué pour tout le monde",
  "privacy.noAddSub": "Personne ne peut vous ajouter",
  "privacy.photoNote": "Les personnes qui ne voient pas votre photo voient vos initiales.",
  "privacy.blockedTitle": "Bloqués",
  "privacy.blockedNote": "Les personnes bloquées ne peuvent pas vous écrire, vous appeler ni voir votre profil.",
  "privacy.howToBlock": "Pour bloquer quelqu’un, ouvrez les infos de sa discussion.",
  "privacy.unblock": "Débloquer",
  "privacy.unblockName": "Débloquer {name}",
  "notify.style": "Apparence des alertes",
  "home.invite": "Inviter un ami",
  "home.inviteSub": "Envoyez à quelqu’un le lien vers Parley",
  "home.inviteText": "Rejoins-moi sur Parley",
  "help.feedbackSub": "Dites à l’équipe ce qui marche et ce qui ne marche pas",
  "help.privacy": "Politique de confidentialité",
  "help.privacySub": "Comment Parley traite vos données",
  "section.manageStorage": "Gérer le stockage",
  "home.storageMediaSub": "Stockage, téléchargements",
  "chats.fullQualityHdNote": "Désactivé : les photos sont réduites avant d’être envoyées.",
  "storage.device": "Sur cet appareil",
  "storage.manage": "Gérer le stockage",
  "storage.manageSub": "{size} de médias sur cet appareil",
  "storage.manageSubNone": "Aucun média conservé sur cet appareil pour l’instant",
  "storage.network": "Réseau",
  "autoDownload.title": "Téléchargement automatique des médias",
  "autoDownload.mobile": "Avec les données mobiles",
  "autoDownload.wifi": "En Wi-Fi",
  "autoDownload.none": "Aucun média",
  "autoDownload.all": "Tous les médias",
  "autoDownload.photos": "Photos",
  "autoDownload.audio": "Audio",
  "autoDownload.videos": "Vidéos",
  "autoDownload.documents": "Documents",
  "autoDownload.audioSub": "Messages vocaux et fichiers audio",
  "autoDownload.documentsSub": "Conservés sur cet appareil, pour s’ouvrir immédiatement",
  "autoDownload.note": "Vos propres médias s’affichent toujours. Les ordinateurs sont toujours considérés comme en Wi-Fi.",
  "autoDownload.sheetNote": "Ce qui est coché se télécharge tout seul sur ce réseau. Le reste attend un appui.",
  "quality.title": "Qualité d’envoi des médias",
  "quality.row": "Photos et vidéos",
  "quality.standard": "Qualité standard",
  "quality.standardSub": "Plus légère et plus rapide à envoyer, idéale avec les données mobiles",
  "quality.hd": "Qualité HD",
  "quality.hdSub": "Plus nette, et environ quatre fois plus lourde",
  "quality.note": "Chaque photo et vidéo peut être envoyée dans l’autre qualité, en touchant HD avant l’envoi.",
  "manage.onDevice": "Médias sur cet appareil",
  "manage.legendMedia": "Médias",
  "manage.legendOther": "Autres données Parley",
  "manage.legendFree": "Libre pour Parley",
  "manage.barLabel": "Stockage accordé à Parley par ce navigateur, {media} de médias, {other} d’autres données et {free} disponibles",
  "manage.honest": "Supprimer ici ne libère de la place que sur cet appareil. Les fichiers se téléchargent à nouveau quand vous les ouvrez.",
  "manage.review": "Examiner et supprimer des éléments",
  "manage.large": "Plus de 5 Mo",
  "manage.chats": "Discussions",
  "manage.statuses": "Statuts",
  "manage.other": "Autres médias",
  "manage.otherSub": "Issus de discussions que ce navigateur n’a pas ouvertes récemment",
  "manage.count_one": "{count} fichier · {size}",
  "manage.count_other": "{count} fichiers · {size}",
  "manage.files_one": "{count} fichier",
  "manage.files_other": "{count} fichiers",
  "manage.emptyTitle": "Rien de conservé ici pour l’instant",
  "manage.emptyText": "Les médias que vous ouvrez sont conservés sur cet appareil, et ne sont donc jamais téléchargés deux fois.",
  "manage.sort": "Trier",
  "manage.largest": "Les plus lourds",
  "manage.newest": "Les plus récents",
  "manage.selectAll": "Tout sélectionner",
  "manage.selectNone": "Tout désélectionner",
  "manage.selected_one": "{count} sélectionné · {size}",
  "manage.selected_other": "{count} sélectionnés · {size}",
  "manage.delete": "Supprimer de cet appareil",
  "manage.deleteTitle_one": "Supprimer {count} fichier de cet appareil ?",
  "manage.deleteTitle_other": "Supprimer {count} fichiers de cet appareil ?",
  "manage.deleteBody": "Ils restent dans la discussion. Ils se téléchargent à nouveau depuis le serveur de Parley quand vous les ouvrez.",
  "manage.freeUp": "Libérer de la place",
  "manage.freeUpTitle": "Libérer {size} ?",
  "manage.freeUpBody": "Les messages restent. Les photos, vidéos, messages vocaux et documents de cette discussion quittent cet appareil, et se téléchargent à nouveau quand vous les ouvrez.",
  "manage.freed": "{size} libérés",
  "manage.pick": "Sélectionner {name}",
  "manage.chatEmpty": "Rien de cette discussion n’est sur cet appareil",
  "manage.back": "Retour à Gérer le stockage",
  "manage.file": "Fichier",
  "section.payments": "Paiements",
  "home.paymentsSub": "Votre identifiant UPI pour les demandes de paiement",
  "payments.yourId": "Votre identifiant UPI",
  "payments.idLabel": "Identifiant UPI",
  "payments.idPlaceholder": "votrenom@banque",
  "payments.idInvalid": "Saisissez un identifiant UPI du type nom@banque.",
  "payments.nameLabel": "Nom affiché aux payeurs",
  "payments.sealedNote": "Scellé pour vos propres appareils. Les autres ne le voient que sur les cartes de paiement que vous leur envoyez.",
  "payments.saved": "Identifiant UPI enregistré",
  "payments.cantSave": "Cet appareil ne peut pas encore l’enregistrer. Ouvrez Parley sur l’un de vos autres appareils, puis réessayez.",
  "payments.emptyTitle": "Ajoutez votre identifiant UPI",
  "payments.emptyBody": "Ainsi, les personnes peuvent vous payer depuis une demande de paiement, dans leur propre application UPI. Il est scellé pour vos appareils ; les autres ne le voient que sur les cartes que vous leur envoyez.",
  "payments.add": "Ajouter un identifiant UPI",
  "payments.change": "Modifier l’identifiant UPI",
  "payments.shownAs": "Affiché sous le nom {name}",
  "payments.idNote": "Les demandes de paiement que vous envoyez portent cet identifiant UPI, scellé dans la carte.",
  "payments.showQr": "Afficher mon QR code UPI",
  "payments.showQrSub": "Un code que n’importe qui peut scanner pour vous payer",
  "payments.qrLabel": "QR code UPI pour payer {name}",
  "payments.qrScan": "Scannez avec n’importe quelle application UPI pour payer",
  "payments.remove": "Supprimer l’identifiant UPI",
  "payments.removeTitle": "Supprimer votre identifiant UPI ?",
  "payments.removeBody": "Il est supprimé de tous vos appareils. Les cartes déjà envoyées gardent l’identifiant UPI qu’elles contiennent.",
  "payments.lockedTitle": "Enregistré sur vos autres appareils",
  "payments.lockedSub": "Scellé, pour que seuls vos appareils puissent le lire",
  "payments.lockedNote": "Il s’affichera ici dès qu’un de vos autres appareils, avec Parley ouvert, aura envoyé la clé à celui-ci.",
  "payments.lockedForm": "Votre identifiant UPI enregistré est scellé pour vos autres appareils et ne peut pas encore être lu ici. Ouvrez Parley sur l’un d’eux, ou saisissez-le ici.",
  "payments.howTitle": "Fonctionnement des paiements",
  "payments.how1": "Joindre → Paiement dans une discussion permet de demander à quelqu’un de vous payer, de partager une addition dans un groupe ou de payer quelqu’un. Payer avec UPI ouvre l’application UPI du payeur avec le montant déjà rempli ; sur ordinateur, un QR code UPI s’affiche à scanner.",
  "payments.how2": "Parley ne transfère pas d’argent et ne voit pas les paiements. « J’ai payé » et « Reçu » sont ce que les personnes touchent sur la carte : vérifiez votre application UPI ou votre banque pour en être certain.",
  "payments.how3": "Les cartes sont chiffrées de bout en bout. Le serveur ne voit jamais le montant, la note ni l’identifiant UPI de personne.",
  "import.auto": "Chaque discussion du fichier est importée d’un coup. Parley retrouve votre nom dans chacune.",
  "import.source.whatsapp": "Choisissez le fichier .zip ou .txt exporté",
  "import.source.telegram": "Choisissez le fichier result.json exporté",
  "chatBackup.downloaded": "Téléchargée",
  "chats.callLogKeep": "Conserver jusqu’à suppression",
  "chats.callLogKeepSub": "Les appels restent jusqu’à ce que vous les supprimiez.",
  "chats.callLogDay": "1 jour",
  "chats.callLogDaySub": "Les appels sont supprimés au bout d’un jour.",
  "chats.callLogWeek": "1 semaine",
  "chats.callLogWeekSub": "Les appels sont supprimés au bout d’une semaine.",
  "chats.callLogQuarter": "3 mois",
  "chats.callLogQuarterSub": "Les appels sont supprimés au bout de trois mois.",
  "data.downloadAction": "Télécharger",
  "data.started": "Téléchargement lancé",
  "data.preparing": "Préparation de votre téléchargement",
  "notify.status": "Statuts",
  "notify.statusSub": "Alertes quand quelqu’un vous mentionne dans un statut",
  "notify.outgoingSound": "Son pour les messages envoyés",
  "notify.outgoingSoundSub": "Joue le ton de la discussion quand vous envoyez un message",
  "security.title": "Sécurité",
  "security.notify": "Notifications de sécurité",
  "appearance.themeAuto": "Automatique",
  "appearance.themeNote": "Automatique suit le réglage clair ou sombre de votre téléphone.",
  "security.notifyOn": "Recevez une alerte sur vos autres appareils quand votre compte se connecte ailleurs.",
  "security.alertTitle": "Nouvelle connexion à votre compte",
  "security.alertBody": "{device}. Si ce n’était pas vous, déconnectez-le dans Réglages → Appareils connectés.",
  "strict.group": "Mode strict",
  "strict.title": "Mode strict",
  "strict.sub": "Confidentialité et sécurité maximales",
  "strict.onSub": "Seuls vos contacts peuvent vous joindre",
  "strict.offNote": "Pour qui peut être ciblé : journalistes, militants, personnalités publiques ou personnes harcelées.",
  "strict.onNote": "Les réglages qu’il a modifiés restent figés tant qu’il est activé. Le désactiver les remet comme avant.",
  "strict.held": "Le mode strict définit ce réglage. Désactivez-le pour le changer.",
  "strict.heldShort": "Désactivé tant que le mode strict est activé",
  "strict.askTitle": "Activer le mode strict ?",
  "strict.askBody": "Ferme les accès que les inconnus utilisent pour les arnaques et les logiciels espions.",
  "strict.lineMessages": "Seuls vos contacts peuvent vous écrire",
  "strict.lineProfile": "Seuls vos contacts voient votre dernière connexion, votre photo et vos infos",
  "strict.lineGroups": "Seuls vos contacts peuvent vous ajouter à des groupes",
  "strict.lineCalls": "Les appels d’inconnus ne sonnent pas",
  "strict.lineIp": "Les appels passent par le relais de Parley, qui masque votre IP",
  "strict.lineLinks": "Pas d’aperçus de liens",
  "strict.lineAlerts": "Les notifications de sécurité restent activées",
  "strict.askNote": "Désactivez-le à tout moment pour tout remettre comme avant.",
  "strict.turnOn": "Activer",
  "strict.turnedOn": "Mode strict activé",
  "strict.turnedOff": "Mode strict désactivé. Vos réglages sont revenus comme avant.",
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

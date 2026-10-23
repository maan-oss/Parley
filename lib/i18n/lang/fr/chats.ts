import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const fr: Translation<typeof en> = {
  "new.chooseContacts": "Choisir des contacts",
  "new.checkContacts_one": "Vérifier {count} contact",
  "new.checkContacts_other": "Vérifier {count} contacts",
  "new.noNumbers": "Aucun de vos contacts n’a de numéro.",
  "new.contactsDenied": "Parley a besoin d’accéder à vos contacts. Autorisez-le dans les paramètres de votre téléphone.",
  "imported": "Discussions importées",
  "new.fromContacts": "Depuis les contacts de votre téléphone",
  "new.fromContactsHint": "Vérifier les numéros de vos contacts",
  "new.importing": "Vérification…",
  "new.importNote": "Parley vérifie ces numéros une seule fois et n’en conserve aucun.",
  "new.importNone": "Aucun de ces numéros n’est sur Parley.",
  title: "Discussions",
  backToChats: "Retour aux discussions",
  archived: "Archivées",
  locked: "Discussions verrouillées",
  starred: "Messages favoris",
  newChat: "Nouvelle discussion",
  messageYourself: "Message à moi-même",
  messageYourselfHint: "Notes et rappels pour vous",
  hideList: "Masquer les discussions",
  showList: "Afficher les discussions",
  lockAgain: "Reverrouiller les discussions",
  lockedHidden: "Les discussions verrouillées sont de nouveau masquées",
  lockedNote: "Elles n’apparaissent ni dans Discussions ni dans la recherche tant que vous ne les ouvrez pas avec votre code PIN. Leurs notifications n’affichent ni nom ni texte.",
  lockedNew: "Discussions verrouillées, nouveaux messages",
  typing: "en train d’écrire",
  typingNames_one: "{names} est en train d’écrire",
  typingNames_other: "{names} sont en train d’écrire",
  recording: "en train d’enregistrer un audio",
  recordingNames_one: "{names} est en train d’enregistrer un audio",
  recordingNames_other: "{names} sont en train d’enregistrer un audio",
  mentionYou: "@vous",
  mentioned: "Vous êtes mentionné(e)",
  unread_one: "{count} non lu",
  unread_other: "{count} non lus",
  unreadMuted_one: "{count} non lu, en sourdine",
  unreadMuted_other: "{count} non lus, en sourdine",
  selected_one: "{count} sélectionné",
  selected_other: "{count} sélectionnés",
  "filter.label": "Filtrer les discussions",
  "filter.all": "Toutes",
  "filter.unread": "Non lues",
  "filter.groups": "Groupes",
  "filter.personal": "Personnelles",
  "folders.new": "Nouveau dossier",
  "folders.edit": "Modifier le dossier",
  "folders.name": "Nom du dossier",
  "folders.chats": "Discussions dans ce dossier",
  "folders.hint": "Choisissez les discussions qui apparaissent dans ce dossier, dans votre liste.",
  "folders.delete": "Supprimer le dossier",
  "folders.deleteTitle": "Supprimer ce dossier ?",
  "folders.deleteBody": "Ses discussions restent dans votre liste. Seul le dossier est supprimé.",
  "folders.deleteAction": "Supprimer",
  "folders.noChats": "Commencez d’abord une discussion, puis ajoutez-la à un dossier.",
  "folders.limit": "Vous avez atteint la limite de dossiers. Supprimez-en un pour en créer un autre.",
  "search.placeholder": "Rechercher ou démarrer une discussion",
  "search.locked": "Rechercher dans les discussions verrouillées",
  "search.label": "Rechercher des discussions",
  "search.clear": "Effacer la recherche",
  "menu.newGroup": "Nouveau groupe",
  "menu.newBroadcast": "Nouvelle liste de diffusion",
  "menu.refresh": "Actualiser",
  "menu.markAllRead": "Tout marquer comme lu",
  "menu.settings": "Paramètres des discussions",
  "menu.keyboard": "Raccourcis clavier",
  "shortcut.add": "Ajouter un raccourci",
  "shortcut.remove": "Retirer le raccourci",
  "shortcut.added": "Raccourci ajouté",
  "shortcut.removed": "Raccourci retiré",
  "shortcut.list": "Raccourcis",
  "shortcut.open": "Ouvrir {name}",
  "row.pin": "Épingler la discussion",
  "row.unpin": "Désépingler la discussion",
  "row.markRead": "Marquer comme lue",
  "row.markUnread": "Marquer comme non lue",
  "row.archive": "Archiver la discussion",
  "row.unarchive": "Désarchiver la discussion",
  "row.delete": "Supprimer la discussion",
  "row.options": "Options pour {name}",
  "swipe.pin": "Épingler",
  "swipe.unpin": "Désépingler",
  "swipe.archive": "Archiver",
  "swipe.restore": "Restaurer",
  "empty.title": "Aucune discussion pour l’instant",
  "empty.text": "Trouvez quelqu’un sur Parley par son nom, son nom d’utilisateur ou son numéro de téléphone pour démarrer une discussion.",
  "empty.action": "Trouver quelqu’un",
  "empty.noMatch": "Aucune discussion ne correspond à « {query} ».",
  "empty.archived": "Aucune discussion archivée.",
  "empty.locked": "Aucune discussion verrouillée.",
  "empty.filter": "Aucune discussion pour ce filtre.",
  "desktop.title": "Parley pour ordinateur",
  "desktop.hint": "Choisissez une discussion pour commencer. Utilisez {keys} pour rechercher dans toutes les discussions et tous les messages.",
  "desktop.signedIn": "Connecté(e) en tant que {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Maj",
  "keys.enter": "Entrée",
  "keys.esc": "Échap",
  "keys.space": "Espace",
  "new.search": "Nom, nom d’utilisateur ou téléphone",
  "new.broadcastHint": "Un même message, envoyé à chaque personne séparément",
  "new.contacts": "Vos contacts",
  "new.opening": "Ouverture…",
  "new.onParley": "Sur Parley",
  "new.noMatch": "Personne sur Parley ne correspond. Vérifiez l’orthographe ou demandez-lui son nom d’utilisateur.",
  "new.emptyText": "Recherchez par nom, nom d’utilisateur ou numéro de téléphone. La personne doit avoir un compte Parley pour discuter.",
  "group.search": "Rechercher des personnes",
  "group.selected": "Sélection",
  "group.hint": "Recherchez des personnes sur Parley pour les ajouter. Vous ne pouvez ajouter que des personnes qui ont un compte.",
  "group.choose": "Choisissez au moins une personne",
  "group.name": "Nom du groupe",
  "group.description": "Description (facultative)",
  "group.inCommunity": "Ce groupe fera partie de {name}.",
  "group.members_one": "Membres · {count}",
  "group.members_other": "Membres · {count}",
  "group.creating": "Création…",
  "group.create": "Créer le groupe",
  "group.created": "Groupe « {name} » créé",
  "starredEmpty.title": "Aucun message favori",
  "starredEmpty.text": "Appuyez longuement sur un message, puis choisissez «\u00a0Ajouter aux favoris\u00a0». Il apparaîtra ici.",
  starredUnstar: "Retirer des favoris",
  "nav.label": "Navigation principale",
  "nav.chats": "Discussions",
  "nav.people": "Personnes",
  "nav.updates": "Actualités",
  "nav.groups": "Groupes",
  "nav.calls": "Appels",
  "nav.settings": "Paramètres",
  "nav.updatesNew": "{label}, nouvelles actualités",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Votre profil",
  "nav.search": "Rechercher (Ctrl K)",
  "nav.themeLight": "Thème : clair",
  "nav.themeDark": "Thème : sombre",
  "nav.newChat": "Démarrer une discussion",
  "connection.connecting": "Connexion…",
  "connection.waiting": "En attente du réseau",
  "connection.back": "Connecté",
  "nav.unread_one": "{label}, {count} message non lu",
  "nav.unread_other": "{label}, {count} messages non lus",
  "palette.placeholder": "Rechercher dans les discussions et les messages",
  "palette.noMessages": "Aucun message pour l’instant",
  "palette.fromYou": "Vous : {text}",
  "palette.contact": "Contact",
  "palette.group": "Groupe",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "Aucun résultat pour « {query} ».",
  "palette.move": "se déplacer",
  "palette.open": "ouvrir",
  "palette.toggle": "afficher ou masquer",
  "alert.locked": "Nouveau message dans une discussion verrouillée",
  "alert.newMessage": "Nouveau message",
  "alert.mentioned": "{name} vous a mentionné(e) dans {chat}",
  "alert.fromSender": "{name} : {text}",
  "refreshed": "À jour",
  "search.archived": "Rechercher dans les discussions archivées",
  "search.messages": "Messages",
  "swipe.mute": "Sourdine",
  "swipe.unmute": "Réactiver",
  "swipe.read": "Lue",
  "swipe.unread": "Non lue",
  archivedKeep: "Ces discussions restent archivées quand de nouveaux messages arrivent.",
  archivedReturn: "Une discussion revient dans Discussions quand un nouveau message arrive.",
  "palette.recent": "Discussions récentes",
  resizeList: "Redimensionner la liste des discussions",
  "empty.showAll": "Voir toutes les discussions",
  "feedback.title": "Signaler un bug",
  "feedback.intro": "Dites-nous ce qui n’a pas marché",
  "feedback.category": "De quoi s’agit-il ?",
  "feedback.optional": "Facultatif",
  "feedback.label": "Que s’est-il passé ?",
  "feedback.placeholder": "Par exemple : après avoir archivé une discussion, la liste ne défilait plus.",
  "feedback.tooShort": "Ajoutez quelques mots sur ce qui s’est passé.",
  "feedback.limit": "Vous avez envoyé plusieurs signalements dans l’heure. Réessayez un peu plus tard.",
  "feedback.note": "Envoyé avec l’écran où vous étiez et votre navigateur, jamais vos messages.",
  "feedback.send": "Envoyer",
  "feedback.sending": "Envoi…",
  "feedback.thanksTitle": "Merci de nous l’avoir dit",
  "feedback.thanksText": "Votre signalement est arrivé à l’équipe Parley. Nous les lisons tous.",
  "feedback.cat.messages": "Messages",
  "feedback.cat.chats": "Liste des discussions",
  "feedback.cat.calls": "Appels",
  "feedback.cat.groups": "Groupes",
  "feedback.cat.looks": "Affichage incorrect",
  "feedback.cat.slow": "Lent ou bloqué",
  "feedback.cat.other": "Autre chose",
  "nav.feedback": "Avis",
  "nav.themeCurrent": "Actuel",
  "menu.archive": "Discussions archivées",
  "menu.allReadDone": "Toutes les discussions sont marquées comme lues",
  "menu.allReadAlready": "Vous êtes à jour",
  "nav.theme": "Thème",
  "nav.themeLightShort": "Clair",
  "nav.themeDarkShort": "Sombre",
  "recordingVideo": "en train d’enregistrer une vidéo",
  "recordingVideoNames_one": "{names} est en train d’enregistrer une vidéo",
  "recordingVideoNames_other": "{names} sont en train d’enregistrer une vidéo",
  "new.scanQr": "Scanner un code QR",
  "new.scanQrHint": "Écrivez à quelqu’un en scannant son code",
  "contactLink.message": "Envoyer un message",
  "contactLink.opening": "Ouverture…",
  "contactLink.notNow": "Pas maintenant",
  "contactLink.self": "C’est votre propre code QR. Les autres le scannent pour vous écrire.",
  "contactLink.signedOut": "Connectez-vous à Parley pour écrire à {name}.",
  "contactLink.invalidTitle": "Ce code QR n’est plus valide",
  "contactLink.invalidText": "Il a peut-être été réinitialisé. Demandez à la personne son code ou son lien actuel.",
  "contactLink.openParley": "Ouvrir Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shows under Favourites in Chats", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
};

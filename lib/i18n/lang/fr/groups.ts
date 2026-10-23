import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const fr: Translation<typeof en> = {
  "invite.title": "Inviter via un lien",
  "invite.subtitle": "Toute personne ayant le lien peut rejoindre le groupe",
  "invite.body": "Toute personne ayant ce lien peut rejoindre {name} sans attendre d’être ajoutée. Réinitialisez le lien pour désactiver l’ancien.",
  "invite.copy": "Copier le lien",
  "invite.copied": "Lien copié",
  "invite.shareText": "Rejoignez {name} sur Parley",
  "invite.reset": "Réinitialiser le lien",
  "invite.resetDone": "Nouveau lien créé. L’ancien ne fonctionne plus.",
  "invite.message": "Ouvrez ce lien pour rejoindre mon groupe Parley «\u00a0{name}\u00a0»\u00a0: {url}",
  "invite.linkMessage": "Ouvrez ce lien pour rejoindre mon groupe Parley\u00a0: {url}",
  "join.invalidTitle": "Ce lien d’invitation n’est plus valide",
  "join.invalidText": "Demandez-en un nouveau à un membre du groupe.",
  "join.members_one": "{count} membre",
  "join.members_other": "{count} membres",
  "join.already": "Vous faites déjà partie de ce groupe.",
  "join.note": "Vous rejoindrez le groupe sous votre nom, pour que ses membres voient que vous êtes là.",
  "join.open": "Ouvrir le groupe",
  "join.joining": "Ajout en cours…",
  "join.join": "Rejoindre le groupe",
  "join.request": "Demander à rejoindre",
  "join.requestNote": "Ce groupe approuve les nouveaux membres. Un administrateur décidera de votre admission.",
  "join.requested": "Demande envoyée. Un administrateur va l’examiner.",
  "join.requestedNote": "Vous serez admis dès qu’un administrateur vous approuvera. Vous pouvez fermer cette page.",
  "community.title": "Communautés",
  "community.new": "Nouvelle communauté",
  "community.name": "Nom de la communauté",
  "community.about": "De quoi s’agit-il ? (facultatif)",
  "community.description": "Description",
  "community.note": "Vous en devenez l’admin. Seuls les admins peuvent publier dans sa chaîne d’annonces.",
  "community.create": "Créer la communauté",
  "community.ready": "{name} est prête",
  "community.yours": "Vos communautés",
  "community.noDescription": "Aucune description",
  "community.discover": "Découvrir",
  "community.members_one": "{count} membre",
  "community.members_other": "{count} membres",
  "community.joinButton": "Rejoindre",
  "community.joined": "Vous avez rejoint {name}",
  "community.empty": "Aucune communauté pour l’instant. Créez-en une pour réunir plusieurs groupes, avec une chaîne d’annonces.",
  "community.notFound": "Communauté introuvable.",
  "community.heading": "Communauté",
  "community.groups_one": "{count} groupe",
  "community.groups_other": "{count} groupes",
  "community.groupsTitle": "Groupes",
  "community.announcements": "Annonces · seuls les admins publient",
  "community.tapToJoin_one": "{count} membre · touchez pour rejoindre",
  "community.tapToJoin_other": "{count} membres · touchez pour rejoindre",
  "community.noGroups": "Aucun groupe pour l’instant.",
  "community.newGroup": "Nouveau groupe dans cette communauté",
  "community.leaveConfirm": "Quitter {name} ? Vous quitterez aussi ses groupes.",
  "community.keep": "Rester",
  "community.leave": "Quitter",
  "community.leaveTitle": "Quitter la communauté",
  "community.join": "Rejoindre la communauté",
  "admin.nameRequired": "Un groupe doit avoir un nom.",
  "admin.editInfo": "Modifier les infos du groupe",
  "admin.editInfoText": "Changer le nom, la description et la photo du groupe.",
  "admin.send": "Envoyer des messages",
  "admin.sendText": "Écrire dans le groupe. Tout le monde peut toujours le lire.",
  "admin.addMembers": "Ajouter des membres",
  "admin.addMembersText": "Ajouter des personnes et partager le lien d’invitation du groupe.",
  "admin.everyone": "Tout le monde",
  "admin.onlyAdmins": "Admins seulement",
  "admin.note": "Les admins peuvent toujours faire tout cela. Les changements s’affichent dans le groupe pour tout le monde.",
  "summary.none": "Tout le monde peut modifier les infos, écrire et ajouter des personnes",
  "summary.e": "Seuls les admins peuvent modifier les infos",
  "summary.s": "Seuls les admins peuvent écrire",
  "summary.a": "Seuls les admins peuvent ajouter des personnes",
  "summary.es": "Seuls les admins peuvent modifier les infos et écrire",
  "summary.ea": "Seuls les admins peuvent modifier les infos et ajouter des personnes",
  "summary.sa": "Seuls les admins peuvent écrire et ajouter des personnes",
  "summary.esa": "Seuls les admins peuvent modifier les infos, écrire et ajouter des personnes",
  "refused.titleOne": "Impossible d’ajouter {name}",
  "refused.titleMany_one": "Impossible d’ajouter {count} personne",
  "refused.titleMany_other": "Impossible d’ajouter {count} personnes",
  "refused.list": "Personnes qui n’ont pas pu être ajoutées",
  "refused.text_one": "{names} ne peut pas être ajouté(e) en raison de ses paramètres de confidentialité.",
  "refused.text_other": "{names} ne peuvent pas être ajoutés en raison de leurs paramètres de confidentialité.",
  "refused.invite": "Vous pouvez plutôt leur envoyer un lien privé pour rejoindre le groupe.",
  "refused.notNow": "Plus tard",
  "refused.sending": "Envoi…",
  "refused.send": "Envoyer le lien d’invitation",
  "refused.sent": "Lien d’invitation envoyé",
  "refused.sentTo_one": "Lien d’invitation envoyé à {count} personne",
  "refused.sentTo_other": "Lien d’invitation envoyé à {count} personnes",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} destinataire",
  "broadcast.recipients_other": "{count} destinataires",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} et {count} autres",
  "broadcast.chosen": "Sélectionnés",
  "broadcast.remove": "Retirer {name}",
  "broadcast.search": "Rechercher dans vos contacts",
  "broadcast.loading": "Chargement de vos contacts…",
  "broadcast.noMatch": "Aucun contact ne correspond à « {query} ».",
  "broadcast.pickedOf": "{count} sur {max} sélectionnés",
  "broadcast.noContacts": "Pas encore de contacts",
  "broadcast.noContactsText": "Vos contacts sont les personnes avec qui vous discutez, partagez un groupe ou que vous appelez. Dès que vous en avez, vous pouvez leur envoyer des diffusions.",
  "broadcast.intro": "Chaque personne reçoit votre message dans sa propre discussion avec vous. Personne ne voit qui d’autre est dans la liste, et les réponses n’arrivent qu’à vous.",
  "broadcast.listName": "Nom de la liste",
  "broadcast.recipientsHeading": "Destinataires · {count}",
  "broadcast.create": "Créer la liste de diffusion",
  "broadcast.editRecipients": "Modifier les destinataires",
  "broadcast.countOf": "{count} sur {max}",
  "broadcast.updated": "Destinataires mis à jour",
  "broadcast.deleteTitle": "Supprimer « {name} » ?",
  "broadcast.deleteBody": "La liste et sa conversation sont supprimées. Les messages déjà envoyés restent dans la discussion de chaque personne avec vous.",
  "broadcast.deleteList": "Supprimer la liste",
  "broadcast.deleted": "Liste de diffusion supprimée",
  "broadcast.gone": "Cette liste de diffusion n’existe plus",
  "broadcast.goneText": "Cette liste de diffusion n’existe plus.",
  "broadcast.kinds": "Les listes de diffusion peuvent envoyer du texte, des photos et des messages vocaux.",
  "broadcast.noViewOnce": "Les photos à vue unique ne peuvent pas être envoyées à une liste de diffusion.",
  "broadcast.info": "Infos de la liste de diffusion",
  "broadcast.rename": "Renommer la liste",
  "broadcast.delete": "Supprimer la liste de diffusion",
  "broadcast.label": "Liste de diffusion {name}",
  "broadcast.sendingTo": "Vous envoyez à {recipients}. Chacun reçoit votre message dans sa propre discussion avec vous, et personne ne voit qui d’autre est dans la liste.",
  "broadcast.emptyTitle": "Rien d’envoyé pour l’instant",
  "broadcast.emptyText": "Écrivez ci-dessous pour envoyer un message, une photo ou un message vocal à toute la liste d’un coup.",
  "broadcast.readBy": "Lu par",
  "broadcast.deliveredTo": "Distribué à",
  "broadcast.notDelivered": "Pas encore distribué",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Envoi à {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Retour à la liste",
  "broadcast.subtitle": "Liste de diffusion · {recipients}",
  "broadcast.created": "Créée {when}",
  "broadcast.infoNote": "Les messages envoyés à cette liste arrivent à chaque personne dans sa propre discussion avec vous. Personne ne voit qui d’autre en fait partie, et leurs réponses n’arrivent qu’à vous.",
  "broadcast.lists": "Listes de diffusion",
  "broadcast.newList": "Nouvelle liste",
  "invite.qr": "QR code pour rejoindre {name}",
  "invite.scan": "Scannez-le avec l’appareil photo d’un téléphone pour rejoindre {name}.",
  "invite.sendTitle": "Envoyer l’invitation à…",
  "invite.sent": "Invitation envoyée à {chat}",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};

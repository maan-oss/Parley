import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const de: Translation<typeof en> = {
  "invite.title": "Per Link einladen",
  "invite.subtitle": "Jeder mit dem Link kann beitreten",
  "invite.body": "Jede Person mit diesem Link kann {name} beitreten, ohne hinzugefügt zu werden. Setzen Sie den Link zurück, damit der alte nicht mehr funktioniert.",
  "invite.copy": "Link kopieren",
  "invite.copied": "Link kopiert",
  "invite.shareText": "Treten Sie {name} bei Parley bei",
  "invite.reset": "Link zurücksetzen",
  "invite.resetDone": "Neuer Link erstellt. Der alte funktioniert nicht mehr.",
  "invite.message": "Öffnen Sie diesen Link, um meiner Parley-Gruppe „{name}“ beizutreten: {url}",
  "invite.linkMessage": "Öffnen Sie diesen Link, um meiner Parley-Gruppe beizutreten: {url}",
  "join.invalidTitle": "Dieser Einladungslink ist nicht mehr gültig",
  "join.invalidText": "Bitten Sie jemanden aus der Gruppe um einen neuen Link.",
  "join.members_one": "{count} Mitglied",
  "join.members_other": "{count} Mitglieder",
  "join.already": "Sie sind bereits in dieser Gruppe.",
  "join.note": "Sie treten mit Ihrem Namen bei, damit die Gruppe sieht, dass Sie da sind.",
  "join.open": "Gruppe öffnen",
  "join.joining": "Wird beigetreten…",
  "join.join": "Gruppe beitreten",
  "join.request": "Beitritt anfragen",
  "join.requestNote": "In dieser Gruppe werden neue Mitglieder erst von einem Admin freigegeben. Der Admin entscheidet, ob Sie hineinkommen.",
  "join.requested": "Anfrage gesendet. Ein Admin prüft sie.",
  "join.requestedNote": "Sie werden hineingelassen, sobald ein Admin Sie freigibt. Sie können diese Seite schließen.",
  "community.title": "Communities",
  "community.new": "Neue Community",
  "community.name": "Name der Community",
  "community.about": "Worum geht es? (optional)",
  "community.description": "Beschreibung",
  "community.note": "Sie werden ihr Admin. Nur Admins können im Ankündigungskanal schreiben.",
  "community.create": "Community erstellen",
  "community.ready": "{name} ist bereit",
  "community.yours": "Ihre Communities",
  "community.noDescription": "Keine Beschreibung",
  "community.discover": "Entdecken",
  "community.members_one": "{count} Mitglied",
  "community.members_other": "{count} Mitglieder",
  "community.joinButton": "Beitreten",
  "community.joined": "{name} beigetreten",
  "community.empty": "Noch keine Communities. Starten Sie eine für mehrere Gruppen, mit einem Ankündigungskanal.",
  "community.notFound": "Community nicht gefunden.",
  "community.heading": "Community",
  "community.groups_one": "{count} Gruppe",
  "community.groups_other": "{count} Gruppen",
  "community.groupsTitle": "Gruppen",
  "community.announcements": "Ankündigungen · nur Admins schreiben",
  "community.tapToJoin_one": "{count} Mitglied · zum Beitreten tippen",
  "community.tapToJoin_other": "{count} Mitglieder · zum Beitreten tippen",
  "community.noGroups": "Noch keine Gruppen.",
  "community.newGroup": "Neue Gruppe in dieser Community",
  "community.leaveConfirm": "{name} verlassen? Sie verlassen auch die Gruppen darin.",
  "community.keep": "Behalten",
  "community.leave": "Verlassen",
  "community.leaveTitle": "Community verlassen",
  "community.join": "Community beitreten",
  "admin.nameRequired": "Eine Gruppe braucht einen Namen.",
  "admin.editInfo": "Gruppeninfo bearbeiten",
  "admin.editInfoText": "Ändern Sie den Namen, die Beschreibung und das Foto der Gruppe.",
  "admin.send": "Nachrichten senden",
  "admin.sendText": "Nachrichten in der Gruppe schreiben. Alle können weiterhin mitlesen.",
  "admin.addMembers": "Mitglieder hinzufügen",
  "admin.addMembersText": "Personen hinzufügen und den Einladungslink der Gruppe teilen.",
  "admin.everyone": "Alle",
  "admin.onlyAdmins": "Nur Admins",
  "admin.note": "Admins dürfen das immer. Änderungen erscheinen für alle in der Gruppe.",
  "summary.none": "Alle können Infos bearbeiten, senden und Personen hinzufügen",
  "summary.e": "Nur Admins können Infos bearbeiten",
  "summary.s": "Nur Admins können senden",
  "summary.a": "Nur Admins können Personen hinzufügen",
  "summary.es": "Nur Admins können Infos bearbeiten und senden",
  "summary.ea": "Nur Admins können Infos bearbeiten und Personen hinzufügen",
  "summary.sa": "Nur Admins können senden und Personen hinzufügen",
  "summary.esa": "Nur Admins können Infos bearbeiten, senden und Personen hinzufügen",
  "refused.titleOne": "{name} konnte nicht hinzugefügt werden",
  "refused.titleMany_one": "{count} Person konnte nicht hinzugefügt werden",
  "refused.titleMany_other": "{count} Personen konnten nicht hinzugefügt werden",
  "refused.list": "Personen, die nicht hinzugefügt werden konnten",
  "refused.text_one": "{names} kann wegen der Datenschutzeinstellungen nicht hinzugefügt werden.",
  "refused.text_other": "{names} können wegen der Datenschutzeinstellungen nicht hinzugefügt werden.",
  "refused.invite": "Sie können ihnen stattdessen einen privaten Link zum Beitreten senden.",
  "refused.notNow": "Nicht jetzt",
  "refused.sending": "Wird gesendet…",
  "refused.send": "Einladungslink senden",
  "refused.sent": "Einladungslink gesendet",
  "refused.sentTo_one": "Einladungslink an {count} Person gesendet",
  "refused.sentTo_other": "Einladungslink an {count} Personen gesendet",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} Empfänger",
  "broadcast.recipients_other": "{count} Empfänger",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} und {count} weitere",
  "broadcast.chosen": "Ausgewählt",
  "broadcast.remove": "{name} entfernen",
  "broadcast.search": "Kontakte durchsuchen",
  "broadcast.loading": "Ihre Kontakte werden geladen…",
  "broadcast.noMatch": "Keine Kontakte passen zu „{query}“.",
  "broadcast.pickedOf": "{count} von {max} ausgewählt",
  "broadcast.noContacts": "Noch keine Kontakte",
  "broadcast.noContactsText": "Personen, mit denen Sie chatten, eine Gruppe teilen oder telefonieren, werden zu Ihren Kontakten. Sobald Sie welche haben, können Sie an sie senden.",
  "broadcast.intro": "Jede Person erhält Ihre Nachricht in ihrem eigenen Chat mit Ihnen. Niemand sieht, wer sonst auf der Liste steht, und Antworten kommen nur bei Ihnen an.",
  "broadcast.listName": "Name der Liste",
  "broadcast.recipientsHeading": "Empfänger · {count}",
  "broadcast.create": "Rundsendeliste erstellen",
  "broadcast.editRecipients": "Empfänger bearbeiten",
  "broadcast.countOf": "{count} von {max}",
  "broadcast.updated": "Empfänger aktualisiert",
  "broadcast.deleteTitle": "„{name}“ löschen?",
  "broadcast.deleteBody": "Die Liste und ihr Verlauf werden entfernt. Bereits gesendete Nachrichten bleiben im Chat jeder Person mit Ihnen.",
  "broadcast.deleteList": "Liste löschen",
  "broadcast.deleted": "Rundsendeliste gelöscht",
  "broadcast.gone": "Diese Rundsendeliste gibt es nicht mehr",
  "broadcast.goneText": "Diese Rundsendeliste gibt es nicht mehr.",
  "broadcast.kinds": "Rundsendelisten können Text, Fotos und Sprachnachrichten senden.",
  "broadcast.noViewOnce": "Fotos zum einmaligen Ansehen können nicht an eine Rundsendeliste gesendet werden.",
  "broadcast.info": "Infos zur Rundsendeliste",
  "broadcast.rename": "Liste umbenennen",
  "broadcast.delete": "Rundsendeliste löschen",
  "broadcast.label": "Rundsendeliste {name}",
  "broadcast.sendingTo": "Sie senden an {recipients}. Jede Person erhält Ihre Nachricht in ihrem eigenen Chat mit Ihnen, und niemand sieht, wer sonst auf der Liste steht.",
  "broadcast.emptyTitle": "Noch nichts gesendet",
  "broadcast.emptyText": "Schreiben Sie unten, um eine Nachricht, ein Foto oder eine Sprachnachricht gleichzeitig an alle auf dieser Liste zu senden.",
  "broadcast.readBy": "Gelesen von",
  "broadcast.deliveredTo": "Zugestellt an",
  "broadcast.notDelivered": "Noch nicht zugestellt",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Wird an {recipients} gesendet…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Zurück zur Liste",
  "broadcast.subtitle": "Rundsendeliste · {recipients}",
  "broadcast.created": "Erstellt {when}",
  "broadcast.infoNote": "Nachrichten an diese Liste gehen an jede Person in ihrem eigenen Chat mit Ihnen. Niemand sieht, wer sonst darauf steht, und Antworten kommen nur bei Ihnen an.",
  "broadcast.lists": "Rundsendelisten",
  "broadcast.newList": "Neue Liste",
  "invite.qr": "QR-Code, um {name} beizutreten",
  "invite.scan": "Scannen Sie mit der Kamera eines Telefons, um {name} beizutreten.",
  "invite.sendTitle": "Einladung senden an…",
  "invite.sent": "Einladung an {chat} gesendet",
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

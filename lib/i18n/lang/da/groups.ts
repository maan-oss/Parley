import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const da: Translation<typeof en> = {
  "invite.title": "Inviter via link",
  "invite.subtitle": "Alle med linket kan deltage",
  "invite.body": "Alle med dette link kan deltage i {name} uden at blive tilføjet. Nulstil linket for at stoppe det gamle i at virke.",
  "invite.copy": "Kopiér link",
  "invite.copied": "Link kopieret",
  "invite.shareText": "Deltag i {name} på Parley",
  "invite.reset": "Nulstil link",
  "invite.resetDone": "Nyt link er oprettet. Det gamle virker ikke længere.",
  "invite.message": "Følg dette link for at deltage i min Parley-gruppe „{name}“: {url}",
  "invite.linkMessage": "Følg dette link for at deltage i min Parley-gruppe: {url}",
  "join.invalidTitle": "Dette invitationslink er ikke gyldigt længere",
  "join.invalidText": "Bed en i gruppen om et nyt.",
  "join.members_one": "{count} medlem",
  "join.members_other": "{count} medlemmer",
  "join.already": "Du er allerede med i denne gruppe.",
  "join.note": "Du deltager med dit navn, så gruppen kan se, at du er her.",
  "join.open": "Åbn gruppe",
  "join.joining": "Deltager…",
  "join.join": "Deltag i gruppe",
  "join.request": "Anmod om at deltage",
  "join.requestNote": "Denne gruppe godkender nye medlemmer. En admin afgør, om du kan komme med.",
  "join.requested": "Anmodningen er sendt. En admin gennemgår den.",
  "join.requestedNote": "Du kommer med, når en admin har godkendt dig. Du kan lukke denne side.",
  "community.title": "Fællesskaber",
  "community.new": "Nyt fællesskab",
  "community.name": "Fællesskabets navn",
  "community.about": "Hvad handler det om? (valgfrit)",
  "community.description": "Beskrivelse",
  "community.note": "Du bliver dets admin. Kun admins kan skrive i dets kanal til meddelelser.",
  "community.create": "Opret fællesskab",
  "community.ready": "{name} er klar",
  "community.yours": "Dine fællesskaber",
  "community.noDescription": "Ingen beskrivelse",
  "community.discover": "Udforsk",
  "community.members_one": "{count} medlem",
  "community.members_other": "{count} medlemmer",
  "community.joinButton": "Deltag",
  "community.joined": "Du er nu med i {name}",
  "community.empty": "Ingen fællesskaber endnu. Start et for en gruppe af grupper med en kanal til meddelelser.",
  "community.notFound": "Fællesskabet blev ikke fundet.",
  "community.heading": "Fællesskab",
  "community.groups_one": "{count} gruppe",
  "community.groups_other": "{count} grupper",
  "community.groupsTitle": "Grupper",
  "community.announcements": "Meddelelser · kun admins skriver",
  "community.tapToJoin_one": "{count} medlem · tryk for at deltage",
  "community.tapToJoin_other": "{count} medlemmer · tryk for at deltage",
  "community.noGroups": "Ingen grupper endnu.",
  "community.newGroup": "Ny gruppe i dette fællesskab",
  "community.leaveConfirm": "Forlad {name}? Du forlader også dens grupper.",
  "community.keep": "Bliv",
  "community.leave": "Forlad",
  "community.leaveTitle": "Forlad fællesskab",
  "community.join": "Deltag i fællesskab",
  "admin.nameRequired": "En gruppe skal have et navn.",
  "admin.editInfo": "Redigér gruppeoplysninger",
  "admin.editInfoText": "Skift gruppens navn, beskrivelse og foto.",
  "admin.send": "Send beskeder",
  "admin.sendText": "Skriv i gruppen. Alle kan stadig læse den.",
  "admin.addMembers": "Tilføj medlemmer",
  "admin.addMembersText": "Tilføj personer, og del gruppens invitationslink.",
  "admin.everyone": "Alle",
  "admin.onlyAdmins": "Kun admins",
  "admin.note": "Admins kan altid gøre alt dette. Ændringer vises i gruppen for alle.",
  "summary.none": "Alle kan redigere oplysninger, sende og tilføje personer",
  "summary.e": "Kun admins kan redigere oplysninger",
  "summary.s": "Kun admins kan sende",
  "summary.a": "Kun admins kan tilføje personer",
  "summary.es": "Kun admins kan redigere oplysninger og sende",
  "summary.ea": "Kun admins kan redigere oplysninger og tilføje personer",
  "summary.sa": "Kun admins kan sende og tilføje personer",
  "summary.esa": "Kun admins kan redigere oplysninger, sende og tilføje personer",
  "refused.titleOne": "Kunne ikke tilføje {name}",
  "refused.titleMany_one": "Kunne ikke tilføje {count} person",
  "refused.titleMany_other": "Kunne ikke tilføje {count} personer",
  "refused.list": "Personer, der ikke kunne tilføjes",
  "refused.text_one": "{names} kan ikke tilføjes på grund af deres privatindstillinger.",
  "refused.text_other": "{names} kan ikke tilføjes på grund af deres privatindstillinger.",
  "refused.invite": "Du kan i stedet sende dem et privat link, så de kan deltage.",
  "refused.notNow": "Ikke nu",
  "refused.sending": "Sender…",
  "refused.send": "Send invitationslink",
  "refused.sent": "Invitationslink sendt",
  "refused.sentTo_one": "Invitationslink sendt til {count} person",
  "refused.sentTo_other": "Invitationslink sendt til {count} personer",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} modtager",
  "broadcast.recipients_other": "{count} modtagere",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} og {count} flere",
  "broadcast.chosen": "Valgt",
  "broadcast.remove": "Fjern {name}",
  "broadcast.search": "Søg i dine kontakter",
  "broadcast.loading": "Indlæser dine kontakter…",
  "broadcast.noMatch": "Ingen kontakter matcher „{query}“.",
  "broadcast.pickedOf": "{count} af {max} valgt",
  "broadcast.noContacts": "Ingen kontakter endnu",
  "broadcast.noContactsText": "Personer, du chatter med, deler en gruppe med eller ringer til, er dine kontakter. Når du har nogle, kan du sende en udsendelse til dem.",
  "broadcast.intro": "Hver person får din besked i sin egen chat med dig. Ingen ser, hvem der ellers står på listen, og svar kommer kun til dig.",
  "broadcast.listName": "Listens navn",
  "broadcast.recipientsHeading": "Modtagere · {count}",
  "broadcast.create": "Opret udsendelsesliste",
  "broadcast.editRecipients": "Redigér modtagere",
  "broadcast.countOf": "{count} af {max}",
  "broadcast.updated": "Modtagerne er opdateret",
  "broadcast.deleteTitle": "Slet „{name}“?",
  "broadcast.deleteBody": "Listen og dens tråd fjernes. Beskeder, der allerede er sendt, bliver i hver persons chat med dig.",
  "broadcast.deleteList": "Slet liste",
  "broadcast.deleted": "Udsendelseslisten er slettet",
  "broadcast.gone": "Denne udsendelsesliste findes ikke længere",
  "broadcast.goneText": "Denne udsendelsesliste findes ikke længere.",
  "broadcast.kinds": "Udsendelseslister kan sende tekst, fotos og stemmebeskeder.",
  "broadcast.noViewOnce": "Fotos, der kun kan ses én gang, kan ikke sendes til en udsendelsesliste.",
  "broadcast.info": "Oplysninger om udsendelsesliste",
  "broadcast.rename": "Omdøb liste",
  "broadcast.delete": "Slet udsendelsesliste",
  "broadcast.label": "Udsendelsesliste {name}",
  "broadcast.sendingTo": "Du sender til {recipients}. Hver får din besked i sin egen chat med dig, og ingen ser, hvem der ellers er på listen.",
  "broadcast.emptyTitle": "Intet sendt endnu",
  "broadcast.emptyText": "Skriv herunder for at sende en besked, et foto eller en stemmebesked til alle på denne liste samtidig.",
  "broadcast.readBy": "Læst af",
  "broadcast.deliveredTo": "Leveret til",
  "broadcast.notDelivered": "Ikke leveret endnu",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Sender til {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Tilbage til listen",
  "broadcast.subtitle": "Udsendelsesliste · {recipients}",
  "broadcast.created": "Oprettet {when}",
  "broadcast.infoNote": "Beskeder til denne liste går til hver person i deres egen chat med dig. Ingen ser, hvem der ellers er på den, og deres svar kommer kun til dig.",
  "broadcast.lists": "Udsendelseslister",
  "broadcast.newList": "Ny liste",
  "invite.qr": "QR-kode til at deltage i {name}",
  "invite.scan": "Scan med et telefonkamera for at deltage i {name}.",
  "invite.sendTitle": "Send invitationen til…",
  "invite.sent": "Invitation sendt til {chat}",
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

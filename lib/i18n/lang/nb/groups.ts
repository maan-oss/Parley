import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const nb: Translation<typeof en> = {
  "invite.title": "Inviter via lenke",
  "invite.subtitle": "Alle med lenken kan bli med",
  "invite.body": "Alle med denne lenken kan bli med i {name} uten å måtte bli lagt til. Tilbakestill lenken for å stoppe den gamle.",
  "invite.copy": "Kopier lenke",
  "invite.copied": "Lenke kopiert",
  "invite.shareText": "Bli med i {name} på Parley",
  "invite.reset": "Tilbakestill lenke",
  "invite.resetDone": "Ny lenke laget. Den gamle fungerer ikke lenger.",
  "invite.message": "Følg denne lenken for å bli med i gruppen min «{name}» på Parley: {url}",
  "invite.linkMessage": "Følg denne lenken for å bli med i gruppen min på Parley: {url}",
  "join.invalidTitle": "Denne invitasjonslenken er ikke gyldig lenger",
  "join.invalidText": "Be noen i gruppen om en ny.",
  "join.members_one": "{count} medlem",
  "join.members_other": "{count} medlemmer",
  "join.already": "Du er allerede med i denne gruppen.",
  "join.note": "Du blir med under navnet ditt, slik at gruppen kan se at du er her.",
  "join.open": "Åpne gruppen",
  "join.joining": "Blir med…",
  "join.join": "Bli med i gruppen",
  "join.request": "Be om å bli med",
  "join.requestNote": "Denne gruppen godkjenner nye medlemmer. En administrator avgjør om du får komme inn.",
  "join.requested": "Forespørselen er sendt. En administrator vil se på den.",
  "join.requestedNote": "Du slipper inn når en administrator godkjenner deg. Du kan lukke denne siden.",
  "community.title": "Fellesskap",
  "community.new": "Nytt fellesskap",
  "community.name": "Navn på fellesskapet",
  "community.about": "Hva handler det om? (valgfritt)",
  "community.description": "Beskrivelse",
  "community.note": "Du blir administrator for det. Bare administratorer kan skrive i kanalen for kunngjøringer.",
  "community.create": "Opprett fellesskap",
  "community.ready": "{name} er klart",
  "community.yours": "Dine fellesskap",
  "community.noDescription": "Ingen beskrivelse",
  "community.discover": "Utforsk",
  "community.members_one": "{count} medlem",
  "community.members_other": "{count} medlemmer",
  "community.joinButton": "Bli med",
  "community.joined": "Ble med i {name}",
  "community.empty": "Ingen fellesskap ennå. Start ett for en gruppe av grupper, med en kanal for kunngjøringer.",
  "community.notFound": "Fant ikke fellesskapet.",
  "community.heading": "Fellesskap",
  "community.groups_one": "{count} gruppe",
  "community.groups_other": "{count} grupper",
  "community.groupsTitle": "Grupper",
  "community.announcements": "Kunngjøringer · bare administratorer skriver",
  "community.tapToJoin_one": "{count} medlem · trykk for å bli med",
  "community.tapToJoin_other": "{count} medlemmer · trykk for å bli med",
  "community.noGroups": "Ingen grupper ennå.",
  "community.newGroup": "Ny gruppe i dette fellesskapet",
  "community.leaveConfirm": "Forlate {name}? Du forlater også gruppene i det.",
  "community.keep": "Behold",
  "community.leave": "Forlat",
  "community.leaveTitle": "Forlat fellesskapet",
  "community.join": "Bli med i fellesskapet",
  "admin.nameRequired": "En gruppe trenger et navn.",
  "admin.editInfo": "Rediger gruppeinformasjon",
  "admin.editInfoText": "Endre gruppens navn, beskrivelse og bilde.",
  "admin.send": "Send meldinger",
  "admin.sendText": "Skriv i gruppen. Alle kan fortsatt lese den.",
  "admin.addMembers": "Legg til medlemmer",
  "admin.addMembersText": "Legg til folk og del gruppens invitasjonslenke.",
  "admin.everyone": "Alle",
  "admin.onlyAdmins": "Bare administratorer",
  "admin.note": "Administratorer kan alltid gjøre alt dette. Endringer vises i gruppen for alle.",
  "summary.none": "Alle kan redigere info, sende og legge til folk",
  "summary.e": "Bare administratorer kan redigere info",
  "summary.s": "Bare administratorer kan sende",
  "summary.a": "Bare administratorer kan legge til folk",
  "summary.es": "Bare administratorer kan redigere info og sende",
  "summary.ea": "Bare administratorer kan redigere info og legge til folk",
  "summary.sa": "Bare administratorer kan sende og legge til folk",
  "summary.esa": "Bare administratorer kan redigere info, sende og legge til folk",
  "refused.titleOne": "Kunne ikke legge til {name}",
  "refused.titleMany_one": "Kunne ikke legge til {count} person",
  "refused.titleMany_other": "Kunne ikke legge til {count} personer",
  "refused.list": "Personer som ikke kunne legges til",
  "refused.text_one": "{names} kan ikke legges til på grunn av personverninnstillingene deres.",
  "refused.text_other": "{names} kan ikke legges til på grunn av personverninnstillingene deres.",
  "refused.invite": "Du kan sende dem en privat lenke for å bli med i stedet.",
  "refused.notNow": "Ikke nå",
  "refused.sending": "Sender…",
  "refused.send": "Send invitasjonslenke",
  "refused.sent": "Invitasjonslenke sendt",
  "refused.sentTo_one": "Invitasjonslenke sendt til {count} person",
  "refused.sentTo_other": "Invitasjonslenke sendt til {count} personer",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} mottaker",
  "broadcast.recipients_other": "{count} mottakere",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} og {count} til",
  "broadcast.chosen": "Valgt",
  "broadcast.remove": "Fjern {name}",
  "broadcast.search": "Søk i kontaktene dine",
  "broadcast.loading": "Laster kontaktene dine…",
  "broadcast.noMatch": "Ingen kontakter samsvarer med «{query}».",
  "broadcast.pickedOf": "{count} av {max} valgt",
  "broadcast.noContacts": "Ingen kontakter ennå",
  "broadcast.noContactsText": "Folk du chatter med, deler en gruppe med eller ringer, er kontaktene dine. Når du har noen, kan du sende til dem.",
  "broadcast.intro": "Hver person får meldingen din i sin egen chat med deg. Ingen ser hvem andre som står på listen, og svar kommer bare til deg.",
  "broadcast.listName": "Navn på listen",
  "broadcast.recipientsHeading": "Mottakere · {count}",
  "broadcast.create": "Opprett kringkastingsliste",
  "broadcast.editRecipients": "Rediger mottakere",
  "broadcast.countOf": "{count} av {max}",
  "broadcast.updated": "Mottakerne er oppdatert",
  "broadcast.deleteTitle": "Slette «{name}»?",
  "broadcast.deleteBody": "Listen og tråden blir fjernet. Meldinger som allerede er sendt, blir i hver persons chat med deg.",
  "broadcast.deleteList": "Slett listen",
  "broadcast.deleted": "Kringkastingslisten er slettet",
  "broadcast.gone": "Denne kringkastingslisten finnes ikke lenger",
  "broadcast.goneText": "Denne kringkastingslisten finnes ikke lenger.",
  "broadcast.kinds": "Kringkastingslister kan sende tekst, bilder og talemeldinger.",
  "broadcast.noViewOnce": "Bilder for å vise én gang kan ikke sendes til en kringkastingsliste.",
  "broadcast.info": "Info om kringkastingslisten",
  "broadcast.rename": "Gi listen nytt navn",
  "broadcast.delete": "Slett kringkastingslisten",
  "broadcast.label": "Kringkastingsliste {name}",
  "broadcast.sendingTo": "Du sender til {recipients}. Hver får meldingen din i sin egen chat med deg, og ingen ser hvem andre som står på listen.",
  "broadcast.emptyTitle": "Ingen sendt ennå",
  "broadcast.emptyText": "Skriv nedenfor for å sende en melding, et bilde eller en talemelding til alle på listen samtidig.",
  "broadcast.readBy": "Lest av",
  "broadcast.deliveredTo": "Levert til",
  "broadcast.notDelivered": "Ikke levert ennå",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Sender til {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Tilbake til listen",
  "broadcast.subtitle": "Kringkastingsliste · {recipients}",
  "broadcast.created": "Opprettet {when}",
  "broadcast.infoNote": "Meldinger til denne listen går til hver person i sin egen chat med deg. Ingen ser hvem andre som står på den, og svarene deres kommer bare til deg.",
  "broadcast.lists": "Kringkastingslister",
  "broadcast.newList": "Ny liste",
  "invite.qr": "QR-kode for å bli med i {name}",
  "invite.scan": "Skann med kameraet på en telefon for å bli med i {name}.",
  "invite.sendTitle": "Send invitasjonen til…",
  "invite.sent": "Invitasjon sendt til {chat}",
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

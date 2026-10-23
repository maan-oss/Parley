import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const fi: Translation<typeof en> = {
  "invite.title": "Kutsu linkillä",
  "invite.subtitle": "Kuka tahansa linkin kanssa voi liittyä",
  "invite.body": "Kuka tahansa tällä linkillä voi liittyä ryhmään {name} ilman lisäämistä. Nollaa linkki, niin vanha linkki lakkaa toimimasta.",
  "invite.copy": "Kopioi linkki",
  "invite.copied": "Linkki kopioitu",
  "invite.shareText": "Liity ryhmään {name} Parleyssa",
  "invite.reset": "Nollaa linkki",
  "invite.resetDone": "Uusi linkki luotu. Vanha linkki ei enää toimi.",
  "invite.message": "Avaa tämä linkki liittyäksenne ryhmääni Parleyssa ”{name}”: {url}",
  "invite.linkMessage": "Avaa tämä linkki liittyäksenne ryhmääni Parleyssa: {url}",
  "join.invalidTitle": "Tämä kutsulinkki ei ole enää voimassa",
  "join.invalidText": "Pyydä ryhmän jäseneltä uusi linkki.",
  "join.members_one": "{count} jäsen",
  "join.members_other": "{count} jäsentä",
  "join.already": "Olette jo tässä ryhmässä.",
  "join.note": "Liitytte nimellänne, jotta ryhmän jäsenet näkevät, että olette mukana.",
  "join.open": "Avaa ryhmä",
  "join.joining": "Liitytään…",
  "join.join": "Liity ryhmään",
  "join.request": "Pyydä liittymistä",
  "join.requestNote": "Tämä ryhmä hyväksyy uudet jäsenet. Ylläpitäjä päättää, päästetäänkö teidät mukaan.",
  "join.requested": "Pyyntö lähetetty. Ylläpitäjä käsittelee sen.",
  "join.requestedNote": "Pääsette mukaan, kun ylläpitäjä hyväksyy teidät. Voitte sulkea tämän sivun.",
  "community.title": "Yhteisöt",
  "community.new": "Uusi yhteisö",
  "community.name": "Yhteisön nimi",
  "community.about": "Mistä yhteisössä on kyse? (valinnainen)",
  "community.description": "Kuvaus",
  "community.note": "Teistä tulee yhteisön ylläpitäjä. Vain ylläpitäjät voivat kirjoittaa ilmoituskanavalle.",
  "community.create": "Luo yhteisö",
  "community.ready": "{name} on valmis",
  "community.yours": "Omat yhteisönne",
  "community.noDescription": "Ei kuvausta",
  "community.discover": "Selaa",
  "community.members_one": "{count} jäsen",
  "community.members_other": "{count} jäsentä",
  "community.joinButton": "Liity",
  "community.joined": "Liityitte yhteisöön {name}",
  "community.empty": "Ei vielä yhteisöjä. Luo yhteisö, johon voi kuulua useita ryhmiä ja ilmoituskanava.",
  "community.notFound": "Yhteisöä ei löytynyt.",
  "community.heading": "Yhteisö",
  "community.groups_one": "{count} ryhmä",
  "community.groups_other": "{count} ryhmää",
  "community.groupsTitle": "Ryhmät",
  "community.announcements": "Ilmoitukset · vain ylläpitäjät kirjoittavat",
  "community.tapToJoin_one": "{count} jäsen · liity napauttamalla",
  "community.tapToJoin_other": "{count} jäsentä · liity napauttamalla",
  "community.noGroups": "Ei vielä ryhmiä.",
  "community.newGroup": "Uusi ryhmä tässä yhteisössä",
  "community.leaveConfirm": "Poistutaanko yhteisöstä {name}? Poistutte myös sen ryhmistä.",
  "community.keep": "Pysy",
  "community.leave": "Poistu",
  "community.leaveTitle": "Poistu yhteisöstä",
  "community.join": "Liity yhteisöön",
  "admin.nameRequired": "Ryhmällä on oltava nimi.",
  "admin.editInfo": "Muokkaa ryhmän tietoja",
  "admin.editInfoText": "Vaihda ryhmän nimi, kuvaus ja kuva.",
  "admin.send": "Lähetä viestejä",
  "admin.sendText": "Kirjoita ryhmään. Kaikki voivat silti lukea viestit.",
  "admin.addMembers": "Lisää jäseniä",
  "admin.addMembersText": "Lisää ihmisiä ja jaa ryhmän kutsulinkki.",
  "admin.everyone": "Kaikki",
  "admin.onlyAdmins": "Vain ylläpitäjät",
  "admin.note": "Ylläpitäjät voivat aina tehdä kaikkea tätä. Muutokset näkyvät ryhmässä kaikille.",
  "summary.none": "Kaikki voivat muokata tietoja, lähettää viestejä ja lisätä ihmisiä",
  "summary.e": "Vain ylläpitäjät voivat muokata tietoja",
  "summary.s": "Vain ylläpitäjät voivat lähettää viestejä",
  "summary.a": "Vain ylläpitäjät voivat lisätä ihmisiä",
  "summary.es": "Vain ylläpitäjät voivat muokata tietoja ja lähettää viestejä",
  "summary.ea": "Vain ylläpitäjät voivat muokata tietoja ja lisätä ihmisiä",
  "summary.sa": "Vain ylläpitäjät voivat lähettää viestejä ja lisätä ihmisiä",
  "summary.esa": "Vain ylläpitäjät voivat muokata tietoja, lähettää viestejä ja lisätä ihmisiä",
  "refused.titleOne": "Ei voitu lisätä: {name}",
  "refused.titleMany_one": "Ei voitu lisätä {count} henkilö",
  "refused.titleMany_other": "Ei voitu lisätä {count} henkilöä",
  "refused.list": "Henkilöt, joita ei voitu lisätä",
  "refused.text_one": "{names} ei voida lisätä yksityisyysasetusten vuoksi.",
  "refused.text_other": "{names} ei voida lisätä yksityisyysasetusten vuoksi.",
  "refused.invite": "Voitte lähettää heille yksityisen linkin, jolla he voivat liittyä.",
  "refused.notNow": "Ei nyt",
  "refused.sending": "Lähetetään…",
  "refused.send": "Lähetä kutsulinkki",
  "refused.sent": "Kutsulinkki lähetetty",
  "refused.sentTo_one": "Kutsulinkki lähetetty {count} henkilölle",
  "refused.sentTo_other": "Kutsulinkki lähetetty {count} henkilölle",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} vastaanottaja",
  "broadcast.recipients_other": "{count} vastaanottajaa",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} ja {count} muuta",
  "broadcast.chosen": "Valitut",
  "broadcast.remove": "Poista {name}",
  "broadcast.search": "Hae yhteystietojanne",
  "broadcast.loading": "Ladataan yhteystietojanne…",
  "broadcast.noMatch": "Yhteystiedot eivät vastaa hakua ”{query}”.",
  "broadcast.pickedOf": "{count}/{max} valittu",
  "broadcast.noContacts": "Ei vielä yhteystietoja",
  "broadcast.noContactsText": "Yhteystietoihinne kuuluvat ihmiset, joiden kanssa keskustelette, jaatte ryhmän tai soitatte. Kun niitä on, voitte lähettää heille viestin.",
  "broadcast.intro": "Jokainen saa viestinne omassa keskustelussaan kanssanne. Kukaan ei näe, kuka muu on listalla, ja vastaukset tulevat vain teille.",
  "broadcast.listName": "Listan nimi",
  "broadcast.recipientsHeading": "Vastaanottajat · {count}",
  "broadcast.create": "Luo lähetyslista",
  "broadcast.editRecipients": "Muokkaa vastaanottajia",
  "broadcast.countOf": "{count}/{max}",
  "broadcast.updated": "Vastaanottajat päivitetty",
  "broadcast.deleteTitle": "Poistetaanko ”{name}”?",
  "broadcast.deleteBody": "Lista ja sen keskustelu poistetaan. Jo lähetetyt viestit säilyvät kunkin henkilön keskustelussa kanssanne.",
  "broadcast.deleteList": "Poista lista",
  "broadcast.deleted": "Lähetyslista poistettu",
  "broadcast.gone": "Tätä lähetyslistaa ei ole enää",
  "broadcast.goneText": "Tätä lähetyslistaa ei ole enää.",
  "broadcast.kinds": "Lähetyslistoilla voi lähettää tekstiä, kuvia ja ääniviestejä.",
  "broadcast.noViewOnce": "Kerran katsottavia kuvia ei voi lähettää lähetyslistalle.",
  "broadcast.info": "Lähetyslistan tiedot",
  "broadcast.rename": "Nimeä lista uudelleen",
  "broadcast.delete": "Poista lähetyslista",
  "broadcast.label": "Lähetyslista {name}",
  "broadcast.sendingTo": "Lähetätte viestin: {recipients}. Jokainen saa viestinne omassa keskustelussaan kanssanne, eikä kukaan näe, kuka muu on listalla.",
  "broadcast.emptyTitle": "Ei vielä lähetettyjä viestejä",
  "broadcast.emptyText": "Kirjoita alle, jos haluatte lähettää viestin, kuvan tai ääniviestin kaikille tämän listan henkilöille kerralla.",
  "broadcast.readBy": "Lukenut",
  "broadcast.deliveredTo": "Toimitettu",
  "broadcast.notDelivered": "Ei vielä toimitettu",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Lähetetään: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Takaisin listaan",
  "broadcast.subtitle": "Lähetyslista · {recipients}",
  "broadcast.created": "Luotu {when}",
  "broadcast.infoNote": "Tämän listan viestit menevät jokaiselle henkilölle hänen omaan keskusteluunsa kanssanne. Kukaan ei näe, kuka muu on listalla, ja heidän vastauksensa tulevat vain teille.",
  "broadcast.lists": "Lähetyslistat",
  "broadcast.newList": "Uusi lista",
  "invite.qr": "QR-koodi, jolla liitytte ryhmään {name}",
  "invite.scan": "Liity ryhmään {name} skannaamalla koodi puhelimen kameralla.",
  "invite.sendTitle": "Lähetä kutsu…",
  "invite.sent": "Kutsu lähetetty keskusteluun {chat}",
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

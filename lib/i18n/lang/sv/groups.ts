import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const sv: Translation<typeof en> = {
  "invite.title": "Bjud in via länk",
  "invite.subtitle": "Den som har länken kan gå med",
  "invite.body": "Den som har den här länken kan gå med i {name} utan att bli tillagd. Återställ länken för att den gamla ska sluta fungera.",
  "invite.copy": "Kopiera länk",
  "invite.copied": "Länken är kopierad",
  "invite.shareText": "Gå med i {name} på Parley",
  "invite.reset": "Återställ länk",
  "invite.resetDone": "Ny länk skapad. Den gamla fungerar inte längre.",
  "invite.message": "Följ den här länken för att gå med i min Parley-grupp ”{name}”: {url}",
  "invite.linkMessage": "Följ den här länken för att gå med i min Parley-grupp: {url}",
  "join.invalidTitle": "Den här inbjudningslänken gäller inte längre",
  "join.invalidText": "Be någon i gruppen om en ny.",
  "join.members_one": "{count} medlem",
  "join.members_other": "{count} medlemmar",
  "join.already": "Ni är redan med i den här gruppen.",
  "join.note": "Ni går med under ert namn, så att gruppen kan se att ni är här.",
  "join.open": "Öppna grupp",
  "join.joining": "Går med…",
  "join.join": "Gå med i gruppen",
  "join.request": "Begär att få gå med",
  "join.requestNote": "Den här gruppen godkänner nya medlemmar. En admin avgör om ni får komma in.",
  "join.requested": "Begäran är skickad. En admin granskar den.",
  "join.requestedNote": "Ni släpps in när en admin har godkänt er. Ni kan stänga den här sidan.",
  "community.title": "Gemenskaper",
  "community.new": "Ny gemenskap",
  "community.name": "Gemenskapens namn",
  "community.about": "Vad handlar den om? (valfritt)",
  "community.description": "Beskrivning",
  "community.note": "Ni blir dess admin. Bara admins kan skriva i annonskanalen.",
  "community.create": "Skapa gemenskap",
  "community.ready": "{name} är klar",
  "community.yours": "Era gemenskaper",
  "community.noDescription": "Ingen beskrivning",
  "community.discover": "Upptäck",
  "community.members_one": "{count} medlem",
  "community.members_other": "{count} medlemmar",
  "community.joinButton": "Gå med",
  "community.joined": "Gick med i {name}",
  "community.empty": "Inga gemenskaper än. Starta en för en grupp av grupper, med en annonskanal.",
  "community.notFound": "Gemenskapen hittades inte.",
  "community.heading": "Gemenskap",
  "community.groups_one": "{count} grupp",
  "community.groups_other": "{count} grupper",
  "community.groupsTitle": "Grupper",
  "community.announcements": "Annonser · bara admins skriver",
  "community.tapToJoin_one": "{count} medlem · tryck för att gå med",
  "community.tapToJoin_other": "{count} medlemmar · tryck för att gå med",
  "community.noGroups": "Inga grupper än.",
  "community.newGroup": "Ny grupp i den här gemenskapen",
  "community.leaveConfirm": "Lämna {name}? Ni lämnar även dess grupper.",
  "community.keep": "Behåll",
  "community.leave": "Lämna",
  "community.leaveTitle": "Lämna gemenskapen",
  "community.join": "Gå med i gemenskapen",
  "admin.nameRequired": "En grupp behöver ett namn.",
  "admin.editInfo": "Redigera gruppinfo",
  "admin.editInfoText": "Ändra gruppens namn, beskrivning och bild.",
  "admin.send": "Skicka meddelanden",
  "admin.sendText": "Skriv i gruppen. Alla kan fortfarande läsa.",
  "admin.addMembers": "Lägg till medlemmar",
  "admin.addMembersText": "Lägg till personer och dela gruppens inbjudningslänk.",
  "admin.everyone": "Alla",
  "admin.onlyAdmins": "Bara admins",
  "admin.note": "Admins kan alltid göra allt det här. Ändringar syns i gruppen för alla.",
  "summary.none": "Alla kan redigera info, skicka meddelanden och lägga till personer",
  "summary.e": "Bara admins kan redigera info",
  "summary.s": "Bara admins kan skicka meddelanden",
  "summary.a": "Bara admins kan lägga till personer",
  "summary.es": "Bara admins kan redigera info och skicka meddelanden",
  "summary.ea": "Bara admins kan redigera info och lägga till personer",
  "summary.sa": "Bara admins kan skicka meddelanden och lägga till personer",
  "summary.esa": "Bara admins kan redigera info, skicka meddelanden och lägga till personer",
  "refused.titleOne": "Kunde inte lägga till {name}",
  "refused.titleMany_one": "Kunde inte lägga till {count} person",
  "refused.titleMany_other": "Kunde inte lägga till {count} personer",
  "refused.list": "Personer som inte kunde läggas till",
  "refused.text_one": "{names} kan inte läggas till på grund av deras sekretessinställningar.",
  "refused.text_other": "{names} kan inte läggas till på grund av deras sekretessinställningar.",
  "refused.invite": "Ni kan i stället skicka en privat länk så att de kan gå med.",
  "refused.notNow": "Inte nu",
  "refused.sending": "Skickar…",
  "refused.send": "Skicka inbjudningslänk",
  "refused.sent": "Inbjudningslänken är skickad",
  "refused.sentTo_one": "Inbjudningslänken är skickad till {count} person",
  "refused.sentTo_other": "Inbjudningslänken är skickad till {count} personer",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} mottagare",
  "broadcast.recipients_other": "{count} mottagare",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} och {count} till",
  "broadcast.chosen": "Valda",
  "broadcast.remove": "Ta bort {name}",
  "broadcast.search": "Sök bland era kontakter",
  "broadcast.loading": "Laddar era kontakter…",
  "broadcast.noMatch": "Inga kontakter matchar ”{query}”.",
  "broadcast.pickedOf": "{count} av {max} valda",
  "broadcast.noContacts": "Inga kontakter än",
  "broadcast.noContactsText": "Personer ni chattar med, delar en grupp med eller ringer är era kontakter. När ni har några kan ni skicka meddelanden till dem via en sändlista.",
  "broadcast.intro": "Var och en får ert meddelande i sin egen chatt med er. Ingen ser vilka andra som står på listan, och svar kommer bara till er.",
  "broadcast.listName": "Listans namn",
  "broadcast.recipientsHeading": "Mottagare · {count}",
  "broadcast.create": "Skapa sändlista",
  "broadcast.editRecipients": "Redigera mottagare",
  "broadcast.countOf": "{count} av {max}",
  "broadcast.updated": "Mottagarna är uppdaterade",
  "broadcast.deleteTitle": "Ta bort ”{name}”?",
  "broadcast.deleteBody": "Listan och dess tråd tas bort. Meddelanden som redan skickats finns kvar i varje persons chatt med er.",
  "broadcast.deleteList": "Ta bort lista",
  "broadcast.deleted": "Sändlistan är borttagen",
  "broadcast.gone": "Den här sändlistan finns inte längre",
  "broadcast.goneText": "Den här sändlistan finns inte längre.",
  "broadcast.kinds": "Sändlistor kan skicka text, foton och röstmeddelanden.",
  "broadcast.noViewOnce": "Foton som visas en gång kan inte skickas till en sändlista.",
  "broadcast.info": "Information om sändlistan",
  "broadcast.rename": "Byt namn på listan",
  "broadcast.delete": "Ta bort sändlista",
  "broadcast.label": "Sändlista {name}",
  "broadcast.sendingTo": "Ni skickar till {recipients}. Var och en får ert meddelande i sin egen chatt med er, och ingen ser vilka andra som står på listan.",
  "broadcast.emptyTitle": "Inget skickat än",
  "broadcast.emptyText": "Skriv nedan för att skicka ett meddelande, foto eller röstmeddelande till alla på listan samtidigt.",
  "broadcast.readBy": "Läst av",
  "broadcast.deliveredTo": "Levererat till",
  "broadcast.notDelivered": "Inte levererat än",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Skickar till {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Tillbaka till listan",
  "broadcast.subtitle": "Sändlista · {recipients}",
  "broadcast.created": "Skapad {when}",
  "broadcast.infoNote": "Meddelanden till listan går till var och en i sin egen chatt med er. Ingen ser vilka andra som finns på den, och svar kommer bara till er.",
  "broadcast.lists": "Sändlistor",
  "broadcast.newList": "Ny lista",
  "invite.qr": "QR-kod för att gå med i {name}",
  "invite.scan": "Skanna med en telefonkamera för att gå med i {name}.",
  "invite.sendTitle": "Skicka inbjudan till…",
  "invite.sent": "Inbjudan skickad till {chat}",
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

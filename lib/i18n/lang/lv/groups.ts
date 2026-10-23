import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const lv: Translation<typeof en> = {
  "invite.title": "Uzaicināt ar saiti",
  "invite.subtitle": "Ikviens ar saiti var pievienoties",
  "invite.body": "Ikviens ar šo saiti var pievienoties grupai „{name}“ bez uzaicinājuma. Atiestatiet saiti, lai vecā vairs nedarbotos.",
  "invite.copy": "Kopēt saiti",
  "invite.copied": "Saite nokopēta",
  "invite.shareText": "Pievienojieties grupai „{name}“ Parley",
  "invite.reset": "Atiestatīt saiti",
  "invite.resetDone": "Izveidota jauna saite. Vecā vairs nedarbojas.",
  "invite.message": "Atveriet šo saiti, lai pievienotos manai Parley grupai „{name}“: {url}",
  "invite.linkMessage": "Atveriet šo saiti, lai pievienotos manai Parley grupai: {url}",
  "join.invalidTitle": "Šī uzaicinājuma saite vairs nav derīga",
  "join.invalidText": "Lūdziet kādam no grupas jaunu saiti.",
  "join.members_one": "{count} dalībnieks",
  "join.members_zero": "{count} dalībnieku",
  "join.members_other": "{count} dalībnieki",
  "join.already": "Jūs jau esat šajā grupā.",
  "join.note": "Jūs pievienosieties ar savu vārdu, lai grupa redzētu, ka esat šeit.",
  "join.open": "Atvērt grupu",
  "join.joining": "Pievienojas…",
  "join.join": "Pievienoties grupai",
  "join.request": "Pieprasīt pievienošanos",
  "join.requestNote": "Šajā grupā jaunus dalībniekus apstiprina. Administrators izlems, vai jūs var ielaist.",
  "join.requested": "Pieprasījums nosūtīts. Administrators to izskatīs.",
  "join.requestedNote": "Jūs tiksiet ielaists, tiklīdz administrators jūs apstiprinās. Šo lapu varat aizvērt.",
  "community.title": "Kopienas",
  "community.new": "Jauna kopiena",
  "community.name": "Kopienas nosaukums",
  "community.about": "Par ko tā ir? (neobligāti)",
  "community.description": "Apraksts",
  "community.note": "Jūs kļūstat par tās administratoru. Tikai administratori var rakstīt paziņojumu kanālā.",
  "community.create": "Izveidot kopienu",
  "community.ready": "Kopiena „{name}“ ir gatava",
  "community.yours": "Jūsu kopienas",
  "community.noDescription": "Nav apraksta",
  "community.discover": "Atklāt",
  "community.members_one": "{count} dalībnieks",
  "community.members_zero": "{count} dalībnieku",
  "community.members_other": "{count} dalībnieki",
  "community.joinButton": "Pievienoties",
  "community.joined": "Jūs pievienojāties kopienai „{name}“",
  "community.empty": "Vēl nav kopienu. Izveidojiet jaunu kopienu grupām ar paziņojumu kanālu.",
  "community.notFound": "Kopiena nav atrasta.",
  "community.heading": "Kopiena",
  "community.groups_one": "{count} grupa",
  "community.groups_zero": "{count} grupu",
  "community.groups_other": "{count} grupas",
  "community.groupsTitle": "Grupas",
  "community.announcements": "Paziņojumi · publicē tikai administratori",
  "community.tapToJoin_one": "{count} dalībnieks · pieskarieties, lai pievienotos",
  "community.tapToJoin_zero": "{count} dalībnieku · pieskarieties, lai pievienotos",
  "community.tapToJoin_other": "{count} dalībnieki · pieskarieties, lai pievienotos",
  "community.noGroups": "Vēl nav grupu.",
  "community.newGroup": "Jauna grupa šajā kopienā",
  "community.leaveConfirm": "Vai atstāt kopienu „{name}“? Jūs atstāsiet arī tās grupas.",
  "community.keep": "Paturēt",
  "community.leave": "Atstāt",
  "community.leaveTitle": "Atstāt kopienu",
  "community.join": "Pievienoties kopienai",
  "admin.nameRequired": "Grupai nepieciešams nosaukums.",
  "admin.editInfo": "Rediģēt grupas informāciju",
  "admin.editInfoText": "Mainīt grupas nosaukumu, aprakstu un fotoattēlu.",
  "admin.send": "Sūtīt ziņas",
  "admin.sendText": "Rakstīt grupā. Visi joprojām var to lasīt.",
  "admin.addMembers": "Pievienot dalībniekus",
  "admin.addMembersText": "Pievienot cilvēkus un kopīgot grupas uzaicinājuma saiti.",
  "admin.everyone": "Visi",
  "admin.onlyAdmins": "Tikai administratori",
  "admin.note": "Administratori vienmēr var visu to darīt. Izmaiņas grupā redz visi.",
  "summary.none": "Ikviens var rediģēt informāciju, sūtīt ziņas un pievienot cilvēkus",
  "summary.e": "Tikai administratori var rediģēt informāciju",
  "summary.s": "Tikai administratori var sūtīt ziņas",
  "summary.a": "Tikai administratori var pievienot cilvēkus",
  "summary.es": "Tikai administratori var rediģēt informāciju un sūtīt ziņas",
  "summary.ea": "Tikai administratori var rediģēt informāciju un pievienot cilvēkus",
  "summary.sa": "Tikai administratori var sūtīt ziņas un pievienot cilvēkus",
  "summary.esa": "Tikai administratori var rediģēt informāciju, sūtīt ziņas un pievienot cilvēkus",
  "refused.titleOne": "Nevarēja pievienot: {name}",
  "refused.titleMany_one": "Nevarēja pievienot {count} cilvēku",
  "refused.titleMany_zero": "Nevarēja pievienot {count} cilvēku",
  "refused.titleMany_other": "Nevarēja pievienot {count} cilvēkus",
  "refused.list": "Cilvēki, kurus nevarēja pievienot",
  "refused.text_one": "Privātuma iestatījumu dēļ nevar pievienot: {names}.",
  "refused.text_other": "Privātuma iestatījumu dēļ nevar pievienot: {names}.",
  "refused.invite": "Varat nosūtīt privātu saiti, lai viņi varētu pievienoties.",
  "refused.notNow": "Ne tagad",
  "refused.sending": "Sūta…",
  "refused.send": "Nosūtīt uzaicinājuma saiti",
  "refused.sent": "Uzaicinājuma saite nosūtīta",
  "refused.sentTo_one": "Uzaicinājuma saite nosūtīta {count} cilvēkam",
  "refused.sentTo_zero": "Uzaicinājuma saite nosūtīta {count} cilvēkiem",
  "refused.sentTo_other": "Uzaicinājuma saite nosūtīta {count} cilvēkiem",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} saņēmējs",
  "broadcast.recipients_zero": "{count} saņēmēju",
  "broadcast.recipients_other": "{count} saņēmēji",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} un vēl {count}",
  "broadcast.chosen": "Izvēlētie",
  "broadcast.remove": "Noņemt: {name}",
  "broadcast.search": "Meklēt kontaktos",
  "broadcast.loading": "Ielādē jūsu kontaktus…",
  "broadcast.noMatch": "Neviens kontakts neatbilst vaicājumam „{query}“.",
  "broadcast.pickedOf": "Atlasīti {count} no {max}",
  "broadcast.noContacts": "Vēl nav kontaktu",
  "broadcast.noContactsText": "Kontakti ir cilvēki, ar kuriem jūs tērzējat, kopā ar kuriem esat grupā vai kuriem zvanāt. Kad tādi būs, varēsiet sūtīt ziņas visiem viņiem.",
  "broadcast.intro": "Katrs saņem jūsu ziņu savā tērzēšanā ar jums. Neviens neredz, kas vēl ir sarakstā, un atbildes nonāk tikai pie jums.",
  "broadcast.listName": "Saraksta nosaukums",
  "broadcast.recipientsHeading": "Saņēmēji · {count}",
  "broadcast.create": "Izveidot izplatīšanas sarakstu",
  "broadcast.editRecipients": "Rediģēt saņēmējus",
  "broadcast.countOf": "{count} no {max}",
  "broadcast.updated": "Saņēmēji atjaunināti",
  "broadcast.deleteTitle": "Vai dzēst „{name}“?",
  "broadcast.deleteBody": "Saraksts un tā pavediens tiks dzēsti. Jau nosūtītās ziņas paliks katra cilvēka tērzēšanā ar jums.",
  "broadcast.deleteList": "Dzēst sarakstu",
  "broadcast.deleted": "Izplatīšanas saraksts dzēsts",
  "broadcast.gone": "Šā izplatīšanas saraksta vairs nav",
  "broadcast.goneText": "Šā izplatīšanas saraksta vairs nav.",
  "broadcast.kinds": "Izplatīšanas sarakstos var sūtīt tekstu, fotoattēlus un balss ziņas.",
  "broadcast.noViewOnce": "Fotoattēlus, ko skatīt vienreiz, nevar sūtīt izplatīšanas sarakstam.",
  "broadcast.info": "Izplatīšanas saraksta informācija",
  "broadcast.rename": "Pārdēvēt sarakstu",
  "broadcast.delete": "Dzēst izplatīšanas sarakstu",
  "broadcast.label": "Izplatīšanas saraksts: {name}",
  "broadcast.sendingTo": "Jūs sūtāt ziņu: {recipients}. Katrs saņem jūsu ziņu savā tērzēšanā ar jums, un neviens neredz, kas vēl ir sarakstā.",
  "broadcast.emptyTitle": "Vēl nekas nav nosūtīts",
  "broadcast.emptyText": "Rakstiet zemāk, lai vienlaikus nosūtītu ziņu, fotoattēlu vai balss ziņu visiem šā saraksta dalībniekiem.",
  "broadcast.readBy": "Lasījuši",
  "broadcast.deliveredTo": "Piegādāts",
  "broadcast.notDelivered": "Vēl nav piegādāts",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Sūta: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Atpakaļ uz sarakstu",
  "broadcast.subtitle": "Izplatīšanas saraksts · {recipients}",
  "broadcast.created": "Izveidots {when}",
  "broadcast.infoNote": "Ziņas šim sarakstam tiek sūtītas katram cilvēkam savā tērzēšanā ar jums. Neviens neredz, kas vēl ir sarakstā, un atbildes nonāk tikai pie jums.",
  "broadcast.lists": "Izplatīšanas saraksti",
  "broadcast.newList": "Jauns saraksts",
  "invite.qr": "QR kods, lai pievienotos grupai „{name}“",
  "invite.scan": "Skenējiet ar tālruņa kameru, lai pievienotos grupai „{name}“.",
  "invite.sendTitle": "Nosūtīt uzaicinājumu…",
  "invite.sent": "Uzaicinājums nosūtīts: {chat}",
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

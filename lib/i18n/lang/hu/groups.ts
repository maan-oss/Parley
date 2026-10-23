import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const hu: Translation<typeof en> = {
  "invite.title": "Meghívás hivatkozással",
  "invite.subtitle": "Bárki csatlakozhat a hivatkozással",
  "invite.body": "Bárki, akinek ez a hivatkozása van, várakozás nélkül csatlakozhat a(z) {name} csoporthoz. A régi hivatkozás működésének megszüntetéséhez állítsa vissza a hivatkozást.",
  "invite.copy": "Hivatkozás másolása",
  "invite.copied": "Hivatkozás másolva",
  "invite.shareText": "Csatlakozzon a(z) {name} csoporthoz a Parleyon",
  "invite.reset": "Hivatkozás visszaállítása",
  "invite.resetDone": "Új hivatkozás készült. A régi már nem működik.",
  "invite.message": "Ezt a hivatkozást követve csatlakozhat a Parley „{name}” csoportomhoz: {url}",
  "invite.linkMessage": "Ezt a hivatkozást követve csatlakozhat a Parley csoportomhoz: {url}",
  "join.invalidTitle": "Ez a meghívó-hivatkozás már nem érvényes",
  "join.invalidText": "Kérjen a csoport valamelyik tagjától újat.",
  "join.members_one": "{count} tag",
  "join.members_other": "{count} tag",
  "join.already": "Ön már tagja ennek a csoportnak.",
  "join.note": "A nevével csatlakozik, így a csoport láthatja, hogy ott van.",
  "join.open": "Csoport megnyitása",
  "join.joining": "Csatlakozás…",
  "join.join": "Csatlakozás a csoporthoz",
  "join.request": "Csatlakozási kérelem",
  "join.requestNote": "Ez a csoport jóváhagyja az új tagokat. Egy adminisztrátor dönt arról, beengedik-e.",
  "join.requested": "A kérelem elküldve. Egy adminisztrátor megvizsgálja.",
  "join.requestedNote": "Akkor léphet be, amikor egy adminisztrátor jóváhagyja. Ezt az oldalt bezárhatja.",
  "community.title": "Közösségek",
  "community.new": "Új közösség",
  "community.name": "Közösség neve",
  "community.about": "Miről szól? (nem kötelező)",
  "community.description": "Leírás",
  "community.note": "Ön lesz az adminisztrátora. Csak az adminisztrátorok küldhetnek üzenetet a közlemények csatornáján.",
  "community.create": "Közösség létrehozása",
  "community.ready": "A(z) {name} elkészült",
  "community.yours": "Az Ön közösségei",
  "community.noDescription": "Nincs leírás",
  "community.discover": "Felfedezés",
  "community.members_one": "{count} tag",
  "community.members_other": "{count} tag",
  "community.joinButton": "Csatlakozás",
  "community.joined": "Csatlakozott: {name}",
  "community.empty": "Még nincsenek közösségek. Hozzon létre egyet csoportok összefogására, közlemények csatornájával.",
  "community.notFound": "A közösség nem található.",
  "community.heading": "Közösség",
  "community.groups_one": "{count} csoport",
  "community.groups_other": "{count} csoport",
  "community.groupsTitle": "Csoportok",
  "community.announcements": "Közlemények · csak az adminisztrátorok írhatnak",
  "community.tapToJoin_one": "{count} tag · koppintson a csatlakozáshoz",
  "community.tapToJoin_other": "{count} tag · koppintson a csatlakozáshoz",
  "community.noGroups": "Még nincsenek csoportok.",
  "community.newGroup": "Új csoport ebben a közösségben",
  "community.leaveConfirm": "Kilép a(z) {name} közösségből? A csoportjaiból is kilép.",
  "community.keep": "Maradok",
  "community.leave": "Kilépés",
  "community.leaveTitle": "Kilépés a közösségből",
  "community.join": "Csatlakozás a közösséghez",
  "admin.nameRequired": "A csoportnak nevet kell adni.",
  "admin.editInfo": "Csoportadatok szerkesztése",
  "admin.editInfoText": "A csoport nevének, leírásának és fényképének módosítása.",
  "admin.send": "Üzenetküldés",
  "admin.sendText": "Írhat a csoportba. Mindenki továbbra is olvashatja.",
  "admin.addMembers": "Tagok hozzáadása",
  "admin.addMembersText": "Emberek hozzáadása, és a csoport meghívó-hivatkozásának megosztása.",
  "admin.everyone": "Mindenki",
  "admin.onlyAdmins": "Csak az adminisztrátorok",
  "admin.note": "Az adminisztrátorok mindezt mindig megtehetik. A módosítások mindenki számára megjelennek a csoportban.",
  "summary.none": "Mindenki szerkesztheti az adatokat, üzenhet és adhat hozzá embereket",
  "summary.e": "Csak az adminisztrátorok szerkeszthetik az adatokat",
  "summary.s": "Csak az adminisztrátorok küldhetnek üzenetet",
  "summary.a": "Csak az adminisztrátorok adhatnak hozzá embereket",
  "summary.es": "Csak az adminisztrátorok szerkeszthetik az adatokat, és küldhetnek üzenetet",
  "summary.ea": "Csak az adminisztrátorok szerkeszthetik az adatokat, és adhatnak hozzá embereket",
  "summary.sa": "Csak az adminisztrátorok küldhetnek üzenetet, és adhatnak hozzá embereket",
  "summary.esa": "Csak az adminisztrátorok szerkeszthetik az adatokat, küldhetnek üzenetet és adhatnak hozzá embereket",
  "refused.titleOne": "Nem sikerült hozzáadni: {name}",
  "refused.titleMany_one": "{count} személyt nem sikerült hozzáadni",
  "refused.titleMany_other": "{count} személyt nem sikerült hozzáadni",
  "refused.list": "Akiket nem sikerült hozzáadni",
  "refused.text_one": "{names} adatvédelmi beállításai miatt nem adhatók hozzá.",
  "refused.text_other": "{names} adatvédelmi beállításai miatt nem adhatók hozzá.",
  "refused.invite": "Helyette küldhet nekik egy privát meghívó-hivatkozást, amellyel csatlakozhatnak.",
  "refused.notNow": "Most nem",
  "refused.sending": "Küldés…",
  "refused.send": "Meghívó-hivatkozás küldése",
  "refused.sent": "Meghívó-hivatkozás elküldve",
  "refused.sentTo_one": "Meghívó-hivatkozás elküldve {count} személynek",
  "refused.sentTo_other": "Meghívó-hivatkozás elküldve {count} személynek",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} címzett",
  "broadcast.recipients_other": "{count} címzett",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} és még {count} személy",
  "broadcast.chosen": "Kiválasztva",
  "broadcast.remove": "{name} eltávolítása",
  "broadcast.search": "Névjegyei keresése",
  "broadcast.loading": "Névjegyei betöltése…",
  "broadcast.noMatch": "Nincs olyan névjegy, amely megfelel ennek: „{query}”.",
  "broadcast.pickedOf": "{count} / {max} kiválasztva",
  "broadcast.noContacts": "Még nincsenek névjegyei",
  "broadcast.noContactsText": "Az Önnel csevegő, Önnel csoportban lévő vagy Önt hívó emberek a névjegyei. Ha lesznek ilyenek, üzenetet küldhet nekik.",
  "broadcast.intro": "Mindenki külön csevegésben kapja meg az üzenetét Önnel. Senki sem látja, kik vannak még a listán, a válaszok pedig csak Önhöz érkeznek.",
  "broadcast.listName": "Lista neve",
  "broadcast.recipientsHeading": "Címzettek · {count}",
  "broadcast.create": "Szórólista létrehozása",
  "broadcast.editRecipients": "Címzettek szerkesztése",
  "broadcast.countOf": "{count} / {max}",
  "broadcast.updated": "A címzettek frissítve",
  "broadcast.deleteTitle": "Törli ezt: „{name}”?",
  "broadcast.deleteBody": "A lista és a hozzá tartozó szál törlődik. A már elküldött üzenetek megmaradnak mindenki csevegésében Önnel.",
  "broadcast.deleteList": "Lista törlése",
  "broadcast.deleted": "A szórólista törölve",
  "broadcast.gone": "Ez a szórólista már nincs itt",
  "broadcast.goneText": "Ez a szórólista már nincs itt.",
  "broadcast.kinds": "A szórólistákra szöveges üzenetek, fényképek és hangüzenetek küldhetők.",
  "broadcast.noViewOnce": "Egyszeri megtekintésű fénykép nem küldhető szórólistára.",
  "broadcast.info": "Szórólista adatai",
  "broadcast.rename": "Lista átnevezése",
  "broadcast.delete": "Szórólista törlése",
  "broadcast.label": "{name} szórólista",
  "broadcast.sendingTo": "Ezeknek küld: {recipients}. Mindenki külön csevegésben kapja meg az üzenetét Önnel, és senki sem látja, kik vannak még a listán.",
  "broadcast.emptyTitle": "Még nincs elküldött üzenet",
  "broadcast.emptyText": "Írjon lentebb, hogy egyszerre küldjön szöveget, fényképet vagy hangüzenetet a lista összes tagjának.",
  "broadcast.readBy": "Elolvasta",
  "broadcast.deliveredTo": "Kézbesítve",
  "broadcast.notDelivered": "Még nincs kézbesítve",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Küldés ide: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Vissza a listához",
  "broadcast.subtitle": "Szórólista · {recipients}",
  "broadcast.created": "Létrehozva: {when}",
  "broadcast.infoNote": "A listának küldött üzenetek mindenkihez külön csevegésben jutnak el Önnel. Senki sem látja, kik vannak rajta, a válaszok pedig csak Önhöz érkeznek.",
  "broadcast.lists": "Szórólisták",
  "broadcast.newList": "Új lista",
  "invite.qr": "QR-kód a(z) {name} csoporthoz való csatlakozáshoz",
  "invite.scan": "A csatlakozáshoz olvassa be a(z) {name} csoport kódját a telefon kamerájával.",
  "invite.sendTitle": "Meghívó küldése ide…",
  "invite.sent": "Meghívó elküldve ide: {chat}",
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

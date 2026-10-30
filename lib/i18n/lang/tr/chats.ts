import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const tr: Translation<typeof en> = {
  "new.chooseContacts": "Kişileri seçin",
  "new.checkContacts_one": "{count} kişiyi kontrol et",
  "new.checkContacts_other": "{count} kişiyi kontrol et",
  "new.noNumbers": "Kişilerinizin hiçbirinin numarası yok.",
  "new.contactsDenied": "Parley’in kişilerinize erişmesi gerekiyor. Telefonunuzun ayarlarından izin verin.",
  "imported": "İçe aktarılan sohbetler",
  "new.fromContacts": "Telefonunuzdaki kişilerden",
  "new.fromContactsHint": "Kişilerinizdeki numaraları kontrol edin",
  "new.importing": "Kontrol ediliyor…",
  "new.importNote": "Parley bu numaraları bir kez kontrol eder ve hiçbirini saklamaz.",
  "new.importNone": "Bu numaraların hiçbiri Parley’de değil.",
  title: "Sohbetler",
  backToChats: "Sohbetlere dön",
  archived: "Arşivlenmiş",
  locked: "Kilitli sohbetler",
  starred: "Yıldızlı mesajlar",
  newChat: "Yeni sohbet",
  messageYourself: "Kendinize mesaj yazın",
  messageYourselfHint: "Kendiniz için notlar ve hatırlatıcılar",
  hideList: "Sohbetleri gizle",
  showList: "Sohbetleri göster",
  lockAgain: "Sohbetleri yeniden kilitle",
  lockedHidden: "Kilitli sohbetler yeniden gizlendi",
  lockedNote: "PIN’inizle açana kadar Sohbetler ve aramada gizli kalır. Bunlardan gelen bildirimlerde ad ya da metin görünmez.",
  lockedNew: "Kilitli sohbetler, yeni mesajlar",
  typing: "yazıyor",
  typingNames_one: "{names} yazıyor",
  typingNames_other: "{names} yazıyor",
  recording: "ses kaydediyor",
  recordingNames_one: "{names} ses kaydediyor",
  recordingNames_other: "{names} ses kaydediyor",
  mentionYou: "@siz",
  mentioned: "Sizden bahsetti",
  unread_one: "{count} okunmamış",
  unread_other: "{count} okunmamış",
  unreadMuted_one: "{count} okunmamış, sessize alındı",
  unreadMuted_other: "{count} okunmamış, sessize alındı",
  selected_one: "{count} seçili",
  selected_other: "{count} seçili",
  "filter.label": "Sohbetleri filtrele",
  "filter.all": "Tümü",
  "filter.unread": "Okunmamış",
  "filter.groups": "Gruplar",
  "filter.personal": "Kişisel",
  "folders.new": "Yeni klasör",
  "folders.edit": "Klasörü düzenle",
  "folders.name": "Klasör adı",
  "folders.chats": "Bu klasördeki sohbetler",
  "folders.hint": "Sohbetler listenizde bu klasörün altında görünecek sohbetleri seçin.",
  "folders.delete": "Klasörü sil",
  "folders.deleteTitle": "Bu klasör silinsin mi?",
  "folders.deleteBody": "Sohbetleri Sohbetler listenizde kalır. Yalnızca klasör silinir.",
  "folders.deleteAction": "Sil",
  "folders.noChats": "Önce bir sohbet başlatın, sonra bunu bir klasöre ekleyin.",
  "folders.limit": "Klasör sınırına ulaştınız. Yeni bir klasör oluşturmak için birini silin.",
  "search.placeholder": "Ara veya yeni sohbet başlat",
  "search.locked": "Kilitli sohbetlerde ara",
  "search.label": "Sohbetlerde ara",
  "search.clear": "Aramayı temizle",
  "menu.newGroup": "Yeni grup",
  "menu.newBroadcast": "Yeni yayın listesi",
  "menu.refresh": "Yenile",
  "menu.markAllRead": "Tümünü okundu olarak işaretle",
  "menu.settings": "Sohbet ayarları",
  "menu.keyboard": "Klavye kısayolları",
  "shortcut.add": "Kısayol ekle",
  "shortcut.remove": "Kısayolu kaldır",
  "shortcut.added": "Kısayol eklendi",
  "shortcut.removed": "Kısayol kaldırıldı",
  "shortcut.list": "Kısayollar",
  "shortcut.open": "{name} sohbetini aç",
  "row.pin": "Sohbeti sabitle",
  "row.unpin": "Sohbetin sabitlemesini kaldır",
  "row.markRead": "Okundu olarak işaretle",
  "row.markUnread": "Okunmadı olarak işaretle",
  "row.archive": "Sohbeti arşivle",
  "row.unarchive": "Sohbeti arşivden çıkar",
  "row.delete": "Sohbeti sil",
  "row.options": "{name} için seçenekler",
  "swipe.pin": "Sabitle",
  "swipe.unpin": "Sabitlemeyi kaldır",
  "swipe.archive": "Arşivle",
  "swipe.restore": "Geri yükle",
  "empty.title": "Henüz sohbet yok",
  "empty.text": "Sohbet başlatmak için Parley’de adını, kullanıcı adını veya telefon numarasını girerek birini bulun.",
  "empty.action": "Birini bul",
  "empty.noMatch": "“{query}” ile eşleşen sohbet yok.",
  "empty.archived": "Arşivlenmiş sohbet yok.",
  "empty.locked": "Kilitli sohbet yok.",
  "empty.filter": "Bu filtrede sohbet yok.",
  "desktop.title": "Parley masaüstü",
  "desktop.hint": "Başlamak için bir sohbet seçin. Tüm sohbet ve mesajlarda arama yapmak için {keys} kullanın.",
  "desktop.signedIn": "{name} olarak giriş yapıldı",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Boşluk",
  "new.search": "Ad, kullanıcı adı veya telefon",
  "new.broadcastHint": "Tek mesaj, herkese ayrı ayrı gönderilir",
  "new.contacts": "Kişileriniz",
  "new.opening": "Açılıyor…",
  "new.onParley": "Parley’de",
  "new.noMatch": "Parley’de bu isme uyan kimse yok. Yazımını kontrol edin ya da kullanıcı adını isteyin.",
  "new.emptyText": "Ad, kullanıcı adı veya telefon numarasıyla arayın. Sohbet için Parley’de hesabı olması gerekir.",
  "group.search": "Kişi ara",
  "group.selected": "Seçilenler",
  "group.hint": "Eklemek için Parley’de kişi arayın. Yalnızca hesabı olan kişileri ekleyebilirsiniz.",
  "group.choose": "En az bir kişi seçin",
  "group.name": "Grup adı",
  "group.description": "Açıklama (isteğe bağlı)",
  "group.inCommunity": "Bu grup, {name} topluluğunun içinde yer alacak.",
  "group.members_one": "Üyeler · {count}",
  "group.members_other": "Üyeler · {count}",
  "group.creating": "Oluşturuluyor…",
  "group.create": "Grup oluştur",
  "group.created": "“{name}” grubu oluşturuldu",
  "starredEmpty.title": "Yıldızlı mesaj yok",
  "starredEmpty.text": "Bir mesaja basılı tutun, ardından Yıldızla’yı seçin. Mesaj burada görünür.",
  starredUnstar: "Yıldızı kaldır",
  "nav.label": "Ana gezinme",
  "nav.chats": "Sohbetler",
  "nav.people": "Kişiler",
  "nav.updates": "Güncellemeler",
  "nav.groups": "Gruplar",
  "nav.calls": "Aramalar",
  "nav.settings": "Ayarlar",
  "nav.updatesNew": "{label}, yeni güncellemeler",
  "nav.badgeMax": "{count}+",
  "nav.profile": "Profiliniz",
  "nav.search": "Ara (Ctrl K)",
  "nav.themeLight": "Tema: açık",
  "nav.themeDark": "Tema: koyu",
  "nav.newChat": "Yeni sohbet başlat",
  "connection.connecting": "Bağlanılıyor…",
  "connection.waiting": "Ağ bekleniyor",
  "connection.back": "Bağlandı",
  "nav.unread_one": "{label}, {count} okunmamış mesaj",
  "nav.unread_other": "{label}, {count} okunmamış mesaj",
  "palette.placeholder": "Sohbet ve mesajlarda ara",
  "palette.noMessages": "Henüz mesaj yok",
  "palette.fromYou": "Siz: {text}",
  "palette.contact": "Kişi",
  "palette.group": "Grup",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "“{query}” ile eşleşen bir şey yok.",
  "palette.move": "taşı",
  "palette.open": "aç",
  "palette.toggle": "değiştir",
  "alert.locked": "Kilitli bir sohbette yeni mesaj",
  "alert.newMessage": "Yeni mesaj",
  "alert.mentioned": "{name}, {chat} sohbetinde sizden bahsetti",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "Güncel",
  "search.archived": "Arşivlenmiş sohbetlerde ara",
  "search.messages": "Mesajlar",
  "swipe.mute": "Sessize al",
  "swipe.unmute": "Sesi aç",
  "swipe.read": "Okundu",
  "swipe.unread": "Okunmadı",
  archivedKeep: "Yeni mesaj geldiğinde bu sohbetler arşivde kalır.",
  archivedReturn: "Yeni mesaj geldiğinde sohbet Sohbetler’e geri döner.",
  "palette.recent": "Son sohbetler",
  resizeList: "Sohbet listesinin boyutunu değiştir",
  "empty.showAll": "Tüm sohbetleri göster",
  "feedback.title": "Hata bildir",
  "feedback.intro": "Neyin ters gittiğini bize anlatın",
  "feedback.category": "Konu nedir?",
  "feedback.optional": "İsteğe bağlı",
  "feedback.label": "Ne oldu?",
  "feedback.placeholder": "Örneğin: bir sohbeti arşivledikten sonra liste kaydırılmaz oldu.",
  "feedback.tooShort": "Ne olduğunu birkaç kelimeyle yazın.",
  "feedback.limit": "Son bir saatte birkaç rapor gönderdiniz. Biraz sonra tekrar deneyin.",
  "feedback.note": "Açık olan ekran ve tarayıcınızla birlikte gönderilir. Mesajlarınız hiçbir zaman gönderilmez.",
  "feedback.send": "Raporu gönder",
  "feedback.sending": "Gönderiliyor…",
  "feedback.thanksTitle": "Bize bildirdiğiniz için teşekkürler",
  "feedback.thanksText": "Raporunuz Parley ekibine ulaştı. Her birini okuyoruz.",
  "feedback.cat.messages": "Mesajlar",
  "feedback.cat.chats": "Sohbet listesi",
  "feedback.cat.calls": "Aramalar",
  "feedback.cat.groups": "Gruplar",
  "feedback.cat.looks": "Görünüm yanlış",
  "feedback.cat.slow": "Yavaş veya takılıyor",
  "feedback.cat.other": "Başka bir şey",
  "nav.feedback": "Geri bildirim",
  "nav.themeCurrent": "Geçerli",
  "menu.archive": "Arşivlenmiş sohbetler",
  "menu.allReadDone": "Tüm sohbetler okundu olarak işaretlendi",
  "menu.allReadAlready": "Hepsi okundu",
  "nav.theme": "Tema",
  "nav.themeLightShort": "Açık",
  "nav.themeDarkShort": "Koyu",
  "recordingVideo": "video kaydediyor",
  "recordingVideoNames_one": "{names} video kaydediyor",
  "recordingVideoNames_other": "{names} video kaydediyor",
  "new.scanQr": "QR kodu tara",
  "new.scanQrHint": "Birinin kodunu tarayarak ona mesaj gönderin",
  "contactLink.message": "Mesaj",
  "contactLink.opening": "Açılıyor…",
  "contactLink.notNow": "Şimdi değil",
  "contactLink.self": "Bu sizin QR kodunuz. Başkaları size mesaj göndermek için bunu tarar.",
  "contactLink.signedOut": "{name} kişisine mesaj göndermek için Parley’e giriş yapın.",
  "contactLink.invalidTitle": "Bu QR kodu artık geçerli değil",
  "contactLink.invalidText": "Sıfırlanmış olabilir. Kişiden güncel kodunu veya bağlantısını isteyin.",
  "contactLink.openParley": "Parley’i aç",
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
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Show this chat under one of your folders", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
};

import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const tr: Translation<typeof en> = {
  "invite.title": "Bağlantıyla davet et",
  "invite.subtitle": "Bağlantısı olan herkes katılabilir",
  "invite.body": "Bu bağlantısı olan herkes, eklenmeyi beklemeden {name} grubuna katılabilir. Eski bağlantının çalışmasını durdurmak için bağlantıyı sıfırlayın.",
  "invite.copy": "Bağlantıyı kopyala",
  "invite.copied": "Bağlantı kopyalandı",
  "invite.shareText": "Parley’de {name} grubuna katılın",
  "invite.reset": "Bağlantıyı sıfırla",
  "invite.resetDone": "Yeni bağlantı oluşturuldu. Eski bağlantı artık çalışmıyor.",
  "invite.message": "Parley’deki “{name}” grubuma katılmak için şu bağlantıyı açın: {url}",
  "invite.linkMessage": "Parley’deki grubuma katılmak için şu bağlantıyı açın: {url}",
  "join.invalidTitle": "Bu davet bağlantısı artık geçerli değil",
  "join.invalidText": "Gruptaki birinden yeni bir bağlantı isteyin.",
  "join.members_one": "{count} üye",
  "join.members_other": "{count} üye",
  "join.already": "Zaten bu grubun üyesisiniz.",
  "join.note": "Adınızla katılacaksınız, böylece grup burada olduğunuzu görebilir.",
  "join.open": "Grubu aç",
  "join.joining": "Katılınıyor…",
  "join.join": "Gruba katıl",
  "join.request": "Katılma isteği gönder",
  "join.requestNote": "Bu grup yeni üyeleri onaylar. Sizi kabul etmek için bir yönetici karar verecek.",
  "join.requested": "İstek gönderildi. Bir yönetici inceleyecek.",
  "join.requestedNote": "Bir yönetici sizi onayladığında gruba alınacaksınız. Bu sayfayı kapatabilirsiniz.",
  "community.title": "Topluluklar",
  "community.new": "Yeni topluluk",
  "community.name": "Topluluk adı",
  "community.about": "Konusu ne? (isteğe bağlı)",
  "community.description": "Açıklama",
  "community.note": "Topluluğun yöneticisi olursunuz. Duyurular kanalına yalnızca yöneticiler yazabilir.",
  "community.create": "Topluluk oluştur",
  "community.ready": "{name} hazır",
  "community.yours": "Topluluklarınız",
  "community.noDescription": "Açıklama yok",
  "community.discover": "Keşfet",
  "community.members_one": "{count} üye",
  "community.members_other": "{count} üye",
  "community.joinButton": "Katıl",
  "community.joined": "{name} topluluğuna katıldınız",
  "community.empty": "Henüz topluluk yok. Gruplarınızı ve duyurular kanalınızı bir araya getirmek için bir topluluk başlatın.",
  "community.notFound": "Topluluk bulunamadı.",
  "community.heading": "Topluluk",
  "community.groups_one": "{count} grup",
  "community.groups_other": "{count} grup",
  "community.groupsTitle": "Gruplar",
  "community.announcements": "Duyurular · yalnızca yöneticiler yazar",
  "community.tapToJoin_one": "{count} üye · katılmak için dokunun",
  "community.tapToJoin_other": "{count} üye · katılmak için dokunun",
  "community.noGroups": "Henüz grup yok.",
  "community.newGroup": "Bu toplulukta yeni grup",
  "community.leaveConfirm": "{name} topluluğundan ayrılmak istiyor musunuz? Gruplarından da ayrılmış olacaksınız.",
  "community.keep": "Kal",
  "community.leave": "Ayrıl",
  "community.leaveTitle": "Topluluktan ayrıl",
  "community.join": "Topluluğa katıl",
  "admin.nameRequired": "Bir grubun adı olmalı.",
  "admin.editInfo": "Grup bilgilerini düzenle",
  "admin.editInfoText": "Grubun adını, açıklamasını ve fotoğrafını değiştirin.",
  "admin.send": "Mesaj gönderme",
  "admin.sendText": "Grupta yazın. Herkes yine de okuyabilir.",
  "admin.addMembers": "Üye ekle",
  "admin.addMembersText": "Kişi ekleyin ve grubun davet bağlantısını paylaşın.",
  "admin.everyone": "Herkes",
  "admin.onlyAdmins": "Yalnızca yöneticiler",
  "admin.note": "Yöneticiler bunların hepsini her zaman yapabilir. Değişiklikler herkes için grupta görünür.",
  "summary.none": "Herkes bilgileri düzenleyebilir, mesaj gönderebilir ve kişi ekleyebilir",
  "summary.e": "Yalnızca yöneticiler bilgileri düzenleyebilir",
  "summary.s": "Yalnızca yöneticiler mesaj gönderebilir",
  "summary.a": "Yalnızca yöneticiler kişi ekleyebilir",
  "summary.es": "Yalnızca yöneticiler bilgileri düzenleyebilir ve mesaj gönderebilir",
  "summary.ea": "Yalnızca yöneticiler bilgileri düzenleyebilir ve kişi ekleyebilir",
  "summary.sa": "Yalnızca yöneticiler mesaj gönderebilir ve kişi ekleyebilir",
  "summary.esa": "Yalnızca yöneticiler bilgileri düzenleyebilir, mesaj gönderebilir ve kişi ekleyebilir",
  "refused.titleOne": "{name} eklenemedi",
  "refused.titleMany_one": "{count} kişi eklenemedi",
  "refused.titleMany_other": "{count} kişi eklenemedi",
  "refused.list": "Eklenemeyen kişiler",
  "refused.text_one": "{names}, gizlilik ayarları nedeniyle eklenemez.",
  "refused.text_other": "{names}, gizlilik ayarları nedeniyle eklenemez.",
  "refused.invite": "Bunun yerine onlara katılmaları için özel bir bağlantı gönderebilirsiniz.",
  "refused.notNow": "Şimdi değil",
  "refused.sending": "Gönderiliyor…",
  "refused.send": "Davet bağlantısı gönder",
  "refused.sent": "Davet bağlantısı gönderildi",
  "refused.sentTo_one": "Davet bağlantısı {count} kişiye gönderildi",
  "refused.sentTo_other": "Davet bağlantısı {count} kişiye gönderildi",
  "refused.ok": "Tamam",
  "broadcast.recipients_one": "{count} alıcı",
  "broadcast.recipients_other": "{count} alıcı",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} ve {count} kişi daha",
  "broadcast.chosen": "Seçilenler",
  "broadcast.remove": "{name} kişisini kaldır",
  "broadcast.search": "Kişilerinizde arayın",
  "broadcast.loading": "Kişileriniz yükleniyor…",
  "broadcast.noMatch": "“{query}” ile eşleşen kişi yok.",
  "broadcast.pickedOf": "{max} içinden {count} seçildi",
  "broadcast.noContacts": "Henüz kişi yok",
  "broadcast.noContactsText": "Sohbet ettiğiniz, bir grubu paylaştığınız veya aradığınız kişiler kişileriniz olur. Birkaç kişi olduğunda onlara yayın gönderebilirsiniz.",
  "broadcast.intro": "Her kişi mesajınızı sizinle olan kendi sohbetinde alır. Listedeki diğer kişileri kimse görmez, yanıtlar yalnızca size gelir.",
  "broadcast.listName": "Liste adı",
  "broadcast.recipientsHeading": "Alıcılar · {count}",
  "broadcast.create": "Yayın listesi oluştur",
  "broadcast.editRecipients": "Alıcıları düzenle",
  "broadcast.countOf": "{max} içinden {count}",
  "broadcast.updated": "Alıcılar güncellendi",
  "broadcast.deleteTitle": "“{name}” silinsin mi?",
  "broadcast.deleteBody": "Liste ve sohbeti silinir. Daha önce gönderilen mesajlar, herkesin sizinle olan sohbetinde kalır.",
  "broadcast.deleteList": "Listeyi sil",
  "broadcast.deleted": "Yayın listesi silindi",
  "broadcast.gone": "Bu yayın listesi artık burada değil",
  "broadcast.goneText": "Bu yayın listesi artık burada değil.",
  "broadcast.kinds": "Yayın listeleri metin, fotoğraf ve sesli mesaj gönderebilir.",
  "broadcast.noViewOnce": "Tek seferlik görüntülenen fotoğraflar yayın listesine gönderilemez.",
  "broadcast.info": "Yayın listesi bilgisi",
  "broadcast.rename": "Listeyi yeniden adlandır",
  "broadcast.delete": "Yayın listesini sil",
  "broadcast.label": "{name} yayın listesi",
  "broadcast.sendingTo": "Mesajlar şunlara gönderiliyor: {recipients}. Her kişi mesajınızı sizinle olan kendi sohbetinde alır ve listedeki diğer kişileri kimse görmez.",
  "broadcast.emptyTitle": "Henüz bir şey gönderilmedi",
  "broadcast.emptyText": "Bu listedeki herkese aynı anda mesaj, fotoğraf veya sesli mesaj göndermek için aşağıya yazın.",
  "broadcast.readBy": "Okuyan",
  "broadcast.deliveredTo": "İletildi",
  "broadcast.notDelivered": "Henüz iletilmedi",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "Gönderiliyor: {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "Listeye dön",
  "broadcast.subtitle": "Yayın listesi · {recipients}",
  "broadcast.created": "Oluşturulma: {when}",
  "broadcast.infoNote": "Bu listeye gönderilen mesajlar, her kişiye sizinle olan kendi sohbetinde iletilir. Listedeki diğer kişileri kimse görmez ve yanıtları yalnızca size gelir.",
  "broadcast.lists": "Yayın listeleri",
  "broadcast.newList": "Yeni liste",
  "invite.qr": "{name} grubuna katılmak için QR kodu",
  "invite.scan": "{name} grubuna katılmak için bir telefon kamerasıyla tarayın.",
  "invite.sendTitle": "Daveti şuraya gönderin…",
  "invite.sent": "Davet {chat} sohbetine gönderildi",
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

import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const tr: Translation<typeof en> = {
  privacyButton: "Durum gizliliği",
  newText: "Yeni metin güncellemesi",
  "mine.title": "Durumum",
  "mine.label_one": "Durumum, {count} güncelleme",
  "mine.label_other": "Durumum, {count} güncelleme",
  "mine.add": "Durumum: durum güncellemesi ekle",
  "mine.summary_one": "{count} güncelleme · {time}",
  "mine.summary_other": "{count} güncelleme · {time}",
  "mine.tapToAdd": "Durum güncellemesi eklemek için dokunun",
  "mine.addMore": "Durumuma ekle",
  recent: "Son güncellemeler",
  viewed: "Görülen güncellemeler",
  muted: "Sessize alınan güncellemeler",
  "empty.title": "Kişilerinizden henüz güncelleme yok.",
  "empty.text": "Başlamak için bir düşünce, fotoğraf ya da kısa video paylaşın.",
  mute: "Güncellemeleri sessize al",
  unmute: "Güncellemelerin sesini aç",
  mutedToast: "{name} kişisinin güncellemeleri sessize alındı",
  unmutedToast: "{name} kişisinin güncellemelerinin sesi açıldı",
  newUpdate: "Yeni güncelleme",
  "tile.photo": "fotoğraf güncellemesi",
  "tile.video": "video güncellemesi",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} güncelleme",
  "tile.labelMany_other": "{name}: {what}, {count} güncelleme",
  "tile.more": "{name} için diğerleri",
  "audience.contacts": "Kişileriniz",
  "audience.except_one": "{count} kişi hariç kişileriniz",
  "audience.except_other": "{count} kişi hariç kişileriniz",
  "audience.only_one": "Yalnızca {count} kişi",
  "audience.only_other": "Yalnızca {count} kişi",
  "audience.noOne": "Henüz kimse yok",
  "audience.change": "Değiştir",
  "compose.videoType": "MP4, WebM veya QuickTime videosu paylaşın.",
  "compose.videoSize": "Video güncellemeleri en fazla {size} olabilir.",
  "compose.lengthUnknown": "Bu videonun uzunluğu okunamadı.",
  "compose.tooLong": "Video güncellemeleri en fazla {max} saniye olabilir. Bu video {length} uzunluğunda.",
  "compose.unreadable": "Bu dosya okunamadı.",
  "compose.failed": "Bu güncelleme paylaşılamadı. Tekrar deneyin.",
  "compose.photoAlt": "Paylaşılacak fotoğraf",
  "compose.videoAlt": "Paylaşılacak video",
  "compose.captionPlaceholder": "Altyazı ekleyin",
  "compose.caption": "Altyazı",
  "compose.sharing": "Paylaşılıyor…",
  "compose.shareVideo": "Videoyu paylaş",
  "compose.sharePhoto": "Fotoğrafı paylaş",
  "compose.placeholder": "Bir durum yazın",
  "compose.textLabel": "Durum metni",
  "compose.share": "Güncellemeyi paylaş",
  "compose.photoOrVideo": "Fotoğraf veya video",
  "story.label": "{name} kişisinin güncellemesi",
  "story.reacted": "{name} kişisinin güncellemesine {emoji} tepkisi verdiniz",
  "story.replySent": "{name} kişisine yanıt gönderildi",
  "story.paused": "Duraklatıldı",
  "story.play": "Oynat",
  "story.pause": "Duraklat",
  "story.mute": "Sesi kapat",
  "story.unmute": "Sesi aç",
  "story.delete": "Güncellemeyi sil",
  "story.close": "Güncellemeleri kapat",
  "story.photoFrom": "{name} kişisinden fotoğraf",
  "story.videoFrom": "{name} kişisinden video",
  "story.playVideo": "Videoyu oynat",
  "story.previous": "Önceki güncelleme",
  "story.next": "Sonraki güncelleme",
  "story.noViews": "Henüz görüntüleme yok",
  "story.views_one": "{count} görüntüleme",
  "story.views_other": "{count} görüntüleme",
  "story.reactions_one": "{count} tepki",
  "story.reactions_other": "{count} tepki",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Hızlı tepkiler",
  "story.reactWith": "{emoji} ile tepki ver",
  "story.moreReactions": "Daha fazla tepki",
  "story.reactTo": "Güncellemeye tepki ver",
  "story.reactToMine": "Güncellemeye tepki ver ({emoji} tepkisi verdiniz)",
  "story.replyTo": "{name} kişisine yanıt ver",
  "story.replyLabel": "Güncellemeye yanıt ver",
  "story.sendReply": "Yanıt gönder",
  "story.deleteTitle": "Bu güncelleme silinsin mi?",
  "story.deleteBody": "Görebilen herkes için hemen kaybolur. Daha önce gönderilen yanıtlar sohbetlerinde kalır.",
  "story.deleted": "Güncelleme silindi",
  "viewers.title_one": "{count} kişi gördü",
  "viewers.title_other": "{count} kişi gördü",
  "viewers.views": "Görüntülemeler",
  "viewers.reactions": "Tepkiler",
  "viewers.none": "Bu güncellemeyi henüz kimse görmedi.",
  "viewers.reacted": "{emoji} tepkisi verdi",
  "privacy.title": "Durum",
  "privacy.question": "Durum güncellemelerimi kim görebilir",
  "privacy.contactsSub": "Sohbet ettiğiniz ya da aradığınız herkes",
  "privacy.except": "Kişilerim, şunlar hariç…",
  "privacy.exceptSub": "{who} için gizli",
  "privacy.exceptEmpty": "Güncellemelerinizi kimin görmeyeceğini seçin",
  "privacy.only": "Yalnızca şunlarla paylaş…",
  "privacy.onlySub": "{who} ile paylaşıldı",
  "privacy.onlyEmpty": "Güncellemelerinizi kimin göreceğini seçin",
  "privacy.people_one": "{count} kişi",
  "privacy.people_other": "{count} kişi",
  "privacy.sharedAll": "Durum tüm kişilerinizle paylaşılıyor",
  "privacy.hiddenFrom": "Durum {who} için gizli",
  "privacy.sharedOnly": "Durum yalnızca {who} ile paylaşılıyor",
  "privacy.sharedNone": "Durum kimseyle paylaşılmıyor",
  "privacy.note": "Değişiklikler daha önce paylaştığınız güncellemeler için de geçerlidir. Dışarıda bırakılan kişi, bunları hemen görmeyi bırakır.",
  "privacy.exceptAll": "Tüm kişileriniz güncellemelerinizi görecek",
  "privacy.exceptCount_one": "{count} kişi güncellemelerinizi görmeyecek",
  "privacy.exceptCount_other": "{count} kişi güncellemelerinizi görmeyecek",
  "privacy.onlyNone": "Güncellemelerinizi kimse görmeyecek",
  "privacy.onlyCount_one": "{count} kişi güncellemelerinizi görecek",
  "privacy.onlyCount_other": "{count} kişi güncellemelerinizi görecek",
  "privacy.hideFrom": "Durumu şundan gizle…",
  "privacy.shareWith": "Durumu şununla paylaş…",
  "privacy.search": "Kişilerinizde arayın",
  "privacy.loading": "Kişileriniz yükleniyor…",
  "privacy.noContacts": "Henüz kişi yok. Biriyle bir sohbeti ya da grubu paylaştığınızda veya onu aradığınızda kişileriniz olur.",
  "privacy.noMatch": "Bu adla eşleşen kişi yok.",
  "mine.sending": "Gönderiliyor… {percent}",
  "mine.failed": "Gönderilemedi. Tekrar denemek için dokunun",
  "mine.retryLabel": "Durumum: bir güncelleme gönderilemedi. Tekrar deneyin",
  "mine.discard": "Gönderilemeyen güncellemeyi sil",
  "time.justNow": "Az önce",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Paylaşmadan kapat",
  "compose.emoji": "Emoji",
  "compose.font": "Yazı tipi: {name}",
  "compose.backgrounds": "Arka planlar",
  "compose.audience": "Bunu kimler görebilir: {audience}",
  "compose.tooLongTitle": "Bu video {length} uzunluğunda",
  "compose.tooLongText": "Video güncellemeleri en fazla {max} saniye olabilir. Daha kısa bir klip seçin.",
  "compose.chooseAnother": "Başka bir video seçin",
  "font.sans": "Sade",
  "font.serif": "Serif",
  "font.hand": "El yazısı",
  "font.condensed": "Dar",
  "font.mono": "Daktilo",
  "story.more": "Diğer seçenekler",
  "story.message": "{name} kişisine mesaj gönder",
  "bg.teal": "Petrol mavisi",
  "bg.green": "Yeşil",
  "bg.blue": "Mavi",
  "bg.indigo": "Çivit",
  "bg.violet": "Menekşe",
  "bg.magenta": "Macenta",
  "bg.rose": "Gül pembesi",
  "bg.coral": "Mercan",
  "bg.orange": "Turuncu",
  "bg.amber": "Kehribar",
  "bg.slate": "Arduvaz grisi",
  "bg.midnight": "Gece mavisi",
  "bg.cream": "Krem",
  "story.collageFrom_one": "Collage of {count} photo from {name}", // en
  "story.collageFrom_other": "Collage of {count} photos from {name}", // en
  "tile.voice": "voice update", // en
  "tile.collage": "collage update", // en
  "compose.removeLink": "Remove the link’s preview", // en
  "compose.videoSmaller": "About {size} once made smaller", // en
  "mention.list": "People to mention", // en
  "mention.add": "Mention someone", // en
  "mention.you": "Mentioned you", // en
  "mention.alert": "{name} mentioned you in their status", // en
  "mention.alertBody": "Status update", // en
  "reshare.from": "Reshared from {name}", // en
  "reshare.button": "Reshare", // en
  "reshare.failed": "That update couldn’t be opened to reshare.", // en
  "reshare.gone": "That update isn’t available any more.", // en
  "sticker.add": "Add a question or poll", // en
  "sticker.title": "Add a sticker", // en
  "sticker.editTitle": "Change the sticker", // en
  "sticker.remove": "Remove the sticker", // en
  "sticker.kind": "Sticker", // en
  "sticker.question": "Question", // en
  "sticker.poll": "Poll", // en
  "sticker.questionDefault": "Ask me anything", // en
  "sticker.questionLabel": "Your question", // en
  "sticker.questionNote": "Answers come to you as private replies in your chats. Nobody else sees them.", // en
  "sticker.pollQuestion": "Ask a question", // en
  "sticker.pollNote": "Only you see the results and who voted for what. Votes are end-to-end encrypted.", // en
  "sticker.answerPlaceholder": "Type something…", // en
  "sticker.answerLabel": "Answer {name}’s question", // en
  "sticker.answerSend": "Send answer", // en
  "sticker.answerSent": "Sent to {name}", // en
  "sticker.answersToChats": "Answers come to your chats", // en
  "sticker.votes_one": "{count} vote", // en
  "sticker.votes_other": "{count} votes", // en
  "sticker.votesFor_one": "{count} vote", // en
  "sticker.votesFor_other": "{count} votes", // en
  "sticker.noVotes": "No votes yet", // en
  "sticker.onlyOwner": "Only {name} sees the results", // en
  "sticker.results": "Poll results", // en
  "sticker.votersFor": "Who voted for {option}", // en
  "sticker.voted": "You voted for {option}", // en
  "voice.title": "New voice update", // en
  "voice.record": "Record a voice update", // en
  "voice.prompt": "Say something", // en
  "voice.hint": "Up to {max} seconds", // en
  "voice.start": "Start recording", // en
  "voice.stop": "Stop recording", // en
  "voice.recording": "Recording…", // en
  "voice.ready": "Listen back, then share", // en
  "voice.again": "Record again", // en
  "voice.play": "Play", // en
  "voice.pause": "Pause", // en
  "voice.share": "Share voice update", // en
  "collage.open": "Make a collage", // en
  "collage.title": "New collage", // en
  "collage.layouts": "Layouts", // en
  "collage.layout.2-cols": "Side by side", // en
  "collage.layout.2-rows": "One above the other", // en
  "collage.layout.3-top": "One big, two below", // en
  "collage.layout.3-rows": "Three rows", // en
  "collage.layout.3-side": "One tall, two beside it", // en
  "collage.layout.4-grid": "Grid of four", // en
  "collage.layout.4-top": "One big, three below", // en
  "collage.layout.4-rows": "Four rows", // en
  "collage.layout.5-split": "Two above, three below", // en
  "collage.layout.5-top": "One big, four below", // en
  "collage.layout.6-grid": "Two across, three down", // en
  "collage.layout.6-tall": "Three across, two down", // en
  "collage.photo": "Photo {n} of {count}", // en
  "collage.swap": "Swap with the next photo", // en
  "collage.remove": "Take this photo out", // en
  "collage.add": "Add photos", // en
  "collage.share": "Share collage", // en
  "collage.tooMany": "A collage can have up to {max} photos.", // en
  "collage.needTwo": "Pick {min} to {max} photos for a collage.", // en
  "sticker.onlyYou": "Only you will see the results", // en
  "strip.yourStory": "Hikayen",
  "empty.addStory": "Hikaye ekle",
  "story.replyPill": "Mesaj gönder",
  "story.seenBy": "Görenler",
  "compose.tools": "Hikaye araçları",
};

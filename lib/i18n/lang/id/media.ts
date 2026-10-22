import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const id: Translation<typeof en> = {
  "attach.photos": "Foto",
  "attach.camera": "Kamera",
  "attach.audio": "Audio",
  "sending.photo": "Mengirim foto",
  "sending.photos_one": "Mengirim {count} foto",
  "sending.photos_other": "Mengirim {count} foto",
  "sending.video": "Mengirim video",
  "sending.viewOncePhoto": "Mengirim foto sekali lihat",
  "sending.viewOnceVideo": "Mengirim video sekali lihat",
  openPhoto: "Buka foto",
  openPhotoOf: "Buka foto {index} dari {count}",
  photoUnavailable: "Foto tidak tersedia",
  playVideo: "Putar video",
  videoLength: "Video · {length}",
  tapToLoad: "Ketuk untuk memuat",
  loadPhoto: "Muat foto",
  loadPhotos_one: "Muat {count} foto",
  loadPhotos_other: "Muat {count} foto",
  loadVideo: "Muat video",
  "viewOnce.title": "Sekali lihat",
  "viewOnce.photoTitle": "Foto sekali lihat",
  "viewOnce.videoTitle": "Video sekali lihat",
  "viewOnce.notOpened": "Belum dibuka",
  "viewOnce.opened": "Sudah dibuka",
  "viewOnce.openedBy_one": "Dibuka oleh {count}",
  "viewOnce.openedBy_other": "Dibuka oleh {count}",
  "viewOnce.openPhoto": "Buka foto sekali lihat",
  "viewOnce.openVideo": "Buka video sekali lihat",

  "editor.label": "Edit foto",
  "editor.close": "Tutup editor",
  "editor.crop": "Potong",
  "editor.cropZoom": "Potong dan perbesar",
  "editor.rotate": "Putar 90°",
  "editor.cropArea": "Area potong, {width} × {height}. Tombol panah memindahkannya; Shift dengan tombol panah mengubah ukurannya; Enter untuk selesai.",
  "editor.caption": "Tambahkan keterangan",
  "editor.captionLabel": "Keterangan",
  "editor.noCaption": "Foto sekali lihat dikirim tanpa keterangan",
  "editor.viewOnceOn": "Sekali lihat aktif",
  "editor.send": "Kirim foto",
  "viewer.label": "Foto {index} dari {count}",
  "viewer.position": "{index} dari {count}",
  "viewer.close": "Tutup foto",
  "viewer.save": "Simpan foto",
  "viewer.photo": "Foto {index}",
  "viewer.previous": "Foto sebelumnya",
  "viewer.next": "Foto berikutnya",
  "viewer.closeOncePhoto": "Tutup foto sekali lihat",
  "viewer.closeOnceVideo": "Tutup video sekali lihat",
  "viewer.oncePhoto": "Foto ini hanya bisa dilihat sekali",
  "viewer.onceVideo": "Video ini hanya bisa dilihat sekali",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Video",
  "viewer.saveVideo": "Simpan video",
  "viewer.fullscreen": "Layar penuh",
  "viewer.exitFullscreen": "Keluar dari layar penuh",
  "viewer.play": "Putar",
  "viewer.pause": "Jeda",
  "viewer.seek": "Posisi pemutaran",
  "viewer.mute": "Bisukan",
  "viewer.unmute": "Aktifkan suara",
  "location.naming": "Mencari nama tempat…",
  "location.accuracy": "Akurat sekitar {distance}",
  "location.relocate": "Cari lokasi saya lagi",
  "photo.profile": "Foto profil",
  "photo.group": "Foto grup",
  "photo.channel": "Foto saluran",
  "photo.viewProfile": "Lihat foto profil",
  "photo.viewGroup": "Lihat foto grup",
  "photo.viewChannel": "Lihat foto saluran",
  "photo.addProfile": "Tambahkan foto profil",
  "photo.addGroup": "Tambahkan foto grup",
  "photo.addChannel": "Tambahkan foto saluran",
  "photo.changeProfile": "Ganti foto profil",
  "photo.changeGroup": "Ganti foto grup",
  "photo.changeChannel": "Ganti foto saluran",
  "photo.removeProfile": "Hapus foto profil?",
  "photo.removeGroup": "Hapus foto grup?",
  "photo.removeChannel": "Hapus foto saluran?",
  "photo.removeBodyProfile": "Orang lain akan melihat inisial Anda sebagai gantinya.",
  "photo.removeBodyOther": "Semua orang di dalamnya akan melihat inisialnya sebagai gantinya.",
  "photo.uploadNew": "Unggah foto baru",
  "photo.upload": "Unggah foto",
  "photo.take": "Ambil foto",
  "photo.gallery": "Pilih dari galeri",
  "photo.view": "Lihat foto",
  "photo.remove": "Hapus foto",
  "photo.removeAction": "Hapus",
  "banner.title": "Spanduk",
  "banner.add": "Tambahkan spanduk",
  "banner.change": "Ganti spanduk",
  "banner.upload": "Pilih spanduk",
  "banner.uploadNew": "Pilih spanduk baru",
  "banner.view": "Lihat spanduk",
  "banner.remove": "Hapus spanduk",
  "banner.removeBody": "Spanduk dihapus untuk semua orang yang bisa melihat profil Anda.",
  "banner.removeAction": "Hapus",
  "photo.cropLabel": "{title}: pindahkan dan perbesar",
  "photo.hintDesktop": "Seret untuk memindahkan. Gulir atau geser untuk memperbesar.",
  "photo.hintPhone": "Seret untuk memindahkan. Cubit atau geser untuk memperbesar.",
  "photo.stage": "Potong foto. Tombol panah memindahkan foto, plus dan minus memperbesar, 0 mengatur ulang.",
  "photo.stageRole": "area potong",
  "photo.zoomOut": "Perkecil",
  "photo.zoomIn": "Perbesar",
  "photo.zoom": "Perbesaran",
  "photo.saving": "Menyimpan…",
  "photo.save": "Simpan foto",
  "files.title": "File",
  "files.add": "Tambah file",
  "files.empty": "Belum ada file yang disimpan",
  "files.emptyText": "Simpan foto, video, pesan suara, dan dokumen dari chat mana pun dengan “Simpan ke file saya”, atau tambahkan file di sini. Hanya Anda yang dapat melihatnya.",
  "files.total_one": "{count} file · {size}",
  "files.total_other": "{count} file · {size}",
  "files.saved": "Disimpan ke file saya",
  "files.uploading": "Mengunggah…",
  "sendOriginal": "Kirim asli",
  "sendOriginalOn": "Mengirim file asli, seperti saat diambil",
  "attach.gallery": "Galeri",
  "attach.event": "Acara",
  "videoSend.label": "Kirim video",
  "videoSend.preview": "Video yang akan Anda kirim",
  "videoSend.close": "Jangan kirim video ini",
  "editor.undoStep": "Urungkan",
  "editor.reset": "Atur ulang",
  "editor.originalNoEdits": "Kirim asli mengirim foto seperti saat diambil, tanpa hasil edit Anda.",
  "editor.addText": "Tambahkan teks",
  "editor.draw": "Gambar",
  "editor.penSize": "Ukuran pena",
  "editor.textSize": "Ukuran teks",
  "editor.colour": "Warna",
  "editor.color.white": "Putih",
  "editor.color.black": "Hitam",
  "editor.color.red": "Merah",
  "editor.color.orange": "Oranye",
  "editor.color.yellow": "Kuning",
  "editor.color.green": "Hijau",
  "editor.color.blue": "Biru",
  "editor.color.purple": "Ungu",
  "editor.textBox": "Teks di kotak berwarna",
  "editor.textField": "Teks",
  "editor.textPlaceholder": "Ketik sesuatu",
  "editor.textItem": "Teks: {text}",
  "editor.textHint": "Seret untuk memindahkan, cubit untuk mengubah ukuran atau memutarnya, ketuk untuk mengubahnya. Dengan keyboard, tombol panah memindahkannya, plus dan minus mengubah ukurannya, Enter mengubahnya, dan Delete menghapusnya.",
  "editor.releaseToDelete": "Lepaskan untuk menghapus teks",
  "sticker.pack.reactions": "Reactions", // en
  "sticker.pack.love": "Love", // en
  "sticker.pack.celebrate": "Celebrate", // en
  "sticker.pack.feelings": "Feelings", // en
  "sticker.pack.daily": "Greetings & daily", // en
  "sticker.pack.animals": "Animals & food", // en
  "sticker.name.laughing": "Laughing", // en
  "sticker.name.rofl": "Rolling on the floor", // en
  "sticker.name.heartEyes": "Heart eyes", // en
  "sticker.name.thumbsUp": "Thumbs up", // en
  "sticker.name.clapping": "Clapping", // en
  "sticker.name.thankYou": "Thank you", // en
  "sticker.name.mindBlown": "Mind blown", // en
  "sticker.name.shocked": "Shocked", // en
  "sticker.name.eyeRoll": "Eye roll", // en
  "sticker.name.awkward": "Awkward", // en
  "sticker.name.peeking": "Peeking", // en
  "sticker.name.cool": "Cool", // en
  "sticker.name.fire": "Fire", // en
  "sticker.name.hundred": "Hundred", // en
  "sticker.name.eyes": "Eyes", // en
  "sticker.name.hooray": "Hooray", // en
  "sticker.name.ok": "OK", // en
  "sticker.name.salute": "Salute", // en
  "sticker.name.redHeart": "Red heart", // en
  "sticker.name.inLove": "In love", // en
  "sticker.name.blowingKiss": "Blowing a kiss", // en
  "sticker.name.heartHands": "Heart hands", // en
  "sticker.name.twoHearts": "Two hearts", // en
  "sticker.name.sparklingHeart": "Sparkling heart", // en
  "sticker.name.beatingHeart": "Beating heart", // en
  "sticker.name.revolvingHearts": "Hearts going round", // en
  "sticker.name.cupid": "Cupid", // en
  "sticker.name.loveLetter": "Love letter", // en
  "sticker.name.heartOnFire": "Heart on fire", // en
  "sticker.name.hug": "Hug", // en
  "sticker.name.bigHug": "Big hug", // en
  "sticker.name.heartEyesCat": "Cat in love", // en
  "sticker.name.rose": "Rose", // en
  "sticker.name.bouquet": "Bouquet", // en
  "sticker.name.kiss": "Kiss", // en
  "sticker.name.brokenHeart": "Broken heart", // en
  "sticker.name.partyPopper": "Party popper", // en
  "sticker.name.partyFace": "Party face", // en
  "sticker.name.birthdayCake": "Birthday cake", // en
  "sticker.name.balloon": "Balloon", // en
  "sticker.name.gift": "Gift", // en
  "sticker.name.confetti": "Confetti", // en
  "sticker.name.pinata": "Piñata", // en
  "sticker.name.discoBall": "Disco ball", // en
  "sticker.name.champagne": "Champagne", // en
  "sticker.name.cheers": "Cheers", // en
  "sticker.name.trophy": "Trophy", // en
  "sticker.name.goldMedal": "Gold medal", // en
  "sticker.name.sparkles": "Sparkles", // en
  "sticker.name.diya": "Diya", // en
  "sticker.name.dancing": "Dancing", // en
  "sticker.name.starStruck": "Star-struck", // en
  "sticker.name.graduation": "Graduation", // en
  "sticker.name.blushing": "Blushing", // en
  "sticker.name.wink": "Wink", // en
  "sticker.name.innocent": "Innocent", // en
  "sticker.name.silly": "Silly", // en
  "sticker.name.sad": "Sad", // en
  "sticker.name.crying": "Crying", // en
  "sticker.name.pleading": "Pleading", // en
  "sticker.name.touched": "Touched", // en
  "sticker.name.pensive": "Pensive", // en
  "sticker.name.angry": "Angry", // en
  "sticker.name.cursing": "Cursing", // en
  "sticker.name.huffing": "Huffing", // en
  "sticker.name.sleeping": "Sleeping", // en
  "sticker.name.yawning": "Yawning", // en
  "sticker.name.thinking": "Thinking", // en
  "sticker.name.nervous": "Nervous", // en
  "sticker.name.phew": "Phew", // en
  "sticker.name.embarrassed": "Embarrassed", // en
  "sticker.name.melting": "Melting", // en
  "sticker.name.sick": "Sick", // en
  "sticker.name.hi": "Hi", // en
  "sticker.name.goodMorning": "Good morning", // en
  "sticker.name.goodNight": "Good night", // en
  "sticker.name.coffee": "Coffee", // en
  "sticker.name.chai": "Chai", // en
  "sticker.name.callMe": "Call me", // en
  "sticker.name.peace": "Peace", // en
  "sticker.name.fingersCrossed": "Fingers crossed", // en
  "sticker.name.wakeUp": "Wake up", // en
  "sticker.name.wait": "Wait", // en
  "sticker.name.onMyWay": "On my way", // en
  "sticker.name.flying": "Flying", // en
  "sticker.name.home": "Home", // en
  "sticker.name.working": "Working", // en
  "sticker.name.studying": "Studying", // en
  "sticker.name.foodTime": "Food time", // en
  "sticker.name.letsTalk": "Let’s talk", // en
  "sticker.name.rainy": "Rainy day", // en
  "sticker.name.rainbow": "Rainbow", // en
  "sticker.name.onIt": "On it", // en
  "sticker.name.seeNoEvil": "See no evil", // en
  "sticker.name.dog": "Dog", // en
  "sticker.name.laughingCat": "Laughing cat", // en
  "sticker.name.panda": "Panda", // en
  "sticker.name.fox": "Fox", // en
  "sticker.name.bear": "Bear", // en
  "sticker.name.lion": "Lion", // en
  "sticker.name.frog": "Frog", // en
  "sticker.name.penguin": "Penguin", // en
  "sticker.name.unicorn": "Unicorn", // en
  "sticker.name.butterfly": "Butterfly", // en
  "sticker.name.sloth": "Sloth", // en
  "sticker.name.pizza": "Pizza", // en
  "sticker.name.burger": "Burger", // en
  "sticker.name.doughnut": "Doughnut", // en
  "sticker.name.iceCream": "Ice cream", // en
  "sticker.name.bubbleTea": "Bubble tea", // en
  "sticker.name.mango": "Mango", // en
  "sticker.name.watermelon": "Watermelon", // en
  "sticker.name.popcorn": "Popcorn", // en
  "sticker.name.deal": "Deal", // en
  "sticker.name.thumbsDown": "Thumbs down", // en
  "sticker.name.crown": "Crown", // en
};

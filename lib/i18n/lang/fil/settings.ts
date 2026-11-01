import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fil: Translation<typeof en> = {
  "import.contacts.title": "Mga contact mula sa file",
  "import.contacts.text": "Gamitin ang contacts file (.vcf) mula sa iyong telepono, iCloud, o Google Contacts.",
  "import.contacts.choose": "Pumili ng contacts file",
  "import.contacts.count_one": "{count} contact na may numero",
  "import.contacts.count_other": "{count} contact na may numero",
  "import.contacts.find": "Hanapin sa Parley",
  "import.contacts.error": "Walang contact na may numero sa file na ito.",
  "import.row.title": "Mag-import ng mga chat",
  "import.row.sub": "Dalhin ang mga chat mula sa WhatsApp o Telegram",
  "import.title": "Mga na-import na chat",
  "import.empty.title": "Walang na-import na chat",
  "import.empty.text": "Naka-end-to-end encrypt ang mga chat na iimport mo. Lumalabas ang mga ito sa lahat ng iyong device, at hindi ito mababasa ng Parley.",
  "import.count_one": "{count} mensahe",
  "import.count_other": "{count} na mensahe",
  "import.files_one": "{count} file", // en
  "import.files_other": "{count} na file",
  "import.choose": "Pumili ng file",
  "import.another": "Pumili ng ibang file",
  "import.reading": "Binabasa ang file…",
  "import.review.title": "Piliin kung ano ang ii-import",
  "import.review.text": "Lagyan ng tsek ang mga chat na ii-import. Pagkatapos, piliin ang pangalan mo sa bawat isa.",
  "import.review.me": "Alin ang pangalan mo?",
  "import.review.notSure": "Hindi sigurado",
  "import.review.import_one": "I-import ang {count} chat",
  "import.review.import_other": "I-import ang {count} na chat",
  "import.review.none": "Pumili ng chat",
  "import.saving": "Ini-import… {done} sa {total}",
  "import.done.title": "Na-import ang mga chat",
  "import.done.text": "Nandito na sila ngayon, at makakarating sila sa iba mo pang device habang nagsi-sync.",
  "import.missing_one": "Wala sa export ang {count} file, kaya hindi ito maipakita.",
  "import.missing_other": "Wala sa export ang {count} na file, kaya hindi ang mga ito maipakita.",
  "import.error.notExport": "Hindi ito export mula sa WhatsApp o Telegram.",
  "import.error.read": "Hindi mabasa ng Parley ang file na iyon.",
  "import.viewer.note": "Naka-end-to-end encrypt. Hindi mababasa ng Parley ang mga chat na ito, at lumalabas ang mga ito sa lahat ng iyong device.",
  "import.syncing": "Ipinapadala sa iba mo pang device…",
  "import.media.missing": "Wala sa export",
  "import.media.open": "Buksan",
  "import.remove": "Alisin ang chat",
  "import.remove.title": "Alisin ang chat na ito?",
  "import.remove.text": "Aalisin ito sa device na ito at sa iba mo pang device. Hindi mababago ang iyong export file.",
  "import.remove.confirm": "Alisin",
  "import.how.title": "Paano mag-export",
  "import.how.whatsapp": "Sa WhatsApp, buksan ang chat at piliin ang I-export ang chat. Piliin ang Isama ang media para maidala ang mga larawan at voice note, saka i-save ang file.",
  "import.how.telegram": "Sa Telegram Desktop, piliin ang I-export ang kasaysayan ng chat at piliin ang JSON. Pagkatapos, piliin ang file na iyon dito.",
  "privacy.messagesQuestion": "Sino ang maaaring mag-message sa iyo",
  "privacy.messagesNote": "Sasabihan ang taong hindi makapag-message sa iyo kapag sinubukan nilang magsimula ng chat.",
  "privacy.noMessagesSub": "Walang makakapagsimula ng chat sa iyo",
  "backup.sub": "Itago ang iyong mga mensahe sa file na ang passphrase mo lang ang makakabukas",
  "backup.saveTitle": "I-save ang backup",
  "backup.saveBody": "Isusulat ng Parley ang mga mensaheng nabasa na ng browser na ito sa isang file, at ie-encrypt ito gamit ang iyong passphrase. Hindi itinatago ng Parley ang file. Kapag nawala ang passphrase, hindi na mabubuksan ang backup.",
  "backup.passphrase": "Passphrase", // en
  "backup.again": "I-type ulit",
  "backup.save": "I-save ang backup",
  "backup.saving": "Ginagawa ang backup…",
  "backup.saved_one": "Na-save ang backup ng {count} mensahe.",
  "backup.saved_other": "Na-save ang backup ng {count} mensahe.",
  "backup.restoreTitle": "Ibalik ang backup",
  "backup.restoreBody": "Pumili ng backup file at ilagay ang passphrase nito. Babalik ang mga mensahe sa browser na ito, at mag-re-reload ang pahina.",
  "backup.file": "Backup file", // en
  "backup.restore": "Ibalik",
  "backup.restoring": "Ibinabalik…",
  "backup.restored_one": "Naibalik ang {count} mensahe. Nagre-reload…",
  "backup.restored_other": "Naibalik ang {count} mensahe. Nagre-reload…",
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Naka-off",
  "chatBackup.rowLast": "Huling backup: {when}",
  "chatBackup.rowNone": "Naka-on, hindi pa tapos ang unang backup",
  "chatBackup.offTitle": "I-back up ang iyong mga chat",
  "chatBackup.offBody": "Maibalik ang mga mensahe mo kung mawala o magpalit ka ng telepono, nang hindi kailangan ng ibang device. Ang recovery key o passkey mo lang ang makakabukas ng backup. Hindi ito mabubuksan ng Parley.",
  "chatBackup.turnOn": "I-on ang backup",
  "chatBackup.onTitle": "Naka-back up ang mga chat mo",
  "chatBackup.noneYetTitle": "Naka-on ang backup",
  "chatBackup.noneYet": "Hindi pa tapos ang unang backup.",
  "chatBackup.lastBackup": "Huling backup",
  "chatBackup.size": "Laki",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Ginawa sa device na ito",
  "chatBackup.madeOn": "Ginawa sa {device}",
  "chatBackup.otherDevice": "Ang {device} ang gumagawa ng mga backup mo. Mag-back up ngayon para sa device na ito na lang gawin ang mga ito.",
  "chatBackup.deviceGone": "Nag-sign out na ang device na gumagawa ng mga backup mo. Mag-back up ngayon para magpatuloy mula sa device na ito.",
  "chatBackup.olderOnServer": "Mas luma ang backup na nakalista sa server ng Parley kaysa sa huling ginawa ng device na ito, kaya kailangan nang gumawa ng bago ngayon.",
  "chatBackup.backUpNow": "Mag-back up ngayon",
  "chatBackup.preparing": "Isinasara ang iyong mga mensahe…",
  "chatBackup.backingUp": "Nagba-back up… {percent}",
  "chatBackup.sent": "{size} ang naipadala, end-to-end encrypted",
  "chatBackup.finishing": "Tinatapos…",
  "chatBackup.doneToast": "Na-back up na ang mga chat mo.",
  "chatBackup.settings": "Backup",
  "chatBackup.frequency": "Awtomatikong mag-back up",
  "chatBackup.daily": "Araw-araw",
  "chatBackup.dailySub": "Minsan isang araw, habang bukas ang Parley",
  "chatBackup.weekly": "Lingguhan",
  "chatBackup.weeklySub": "Minsan isang linggo, habang bukas ang Parley",
  "chatBackup.monthly": "Buwanan",
  "chatBackup.monthlySub": "Minsan isang buwan, habang bukas ang Parley",
  "chatBackup.off": "Naka-off",
  "chatBackup.offSub": "Kapag tinap mo lang ang Mag-back up ngayon",
  "chatBackup.videos": "Isama ang mga video",
  "chatBackup.videosOn": "Mape-play ang mga video sa bagong telepono",
  "chatBackup.videosOff": "Mananatiling naka-lock ang mga video sa bagong telepono",
  "chatBackup.wifi": "Mag-back up sa Wi-Fi lang",
  "chatBackup.wifiOn": "Naghihintay ng Wi-Fi ang mga awtomatikong backup",
  "chatBackup.wifiOff": "Gumagamit din ng mobile data ang mga awtomatikong backup",
  "chatBackup.settingsNote": "Naglalaman ang backup ng teksto ng mga mensahe mo at ng mga key sa iyong mga larawan, video at dokumento. Ang mga file mismo ay nananatili sa server ng Parley, nakasara, kaya nananatiling maliit ang backup.",
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protektado ng recovery key",
  "chatBackup.byKeySub": "Mabubuksan ito ng iyong 64-digit na key",
  "chatBackup.byPasskey": "Protektado ng passkey",
  "chatBackup.byPasskeySub": "Mabubuksan ito ng fingerprint, mukha o screen lock mo",
  "chatBackup.protectionNote": "Hindi mabubuksan ng Parley ang backup mo o mai-reset ang key nito. Kung walang key o passkey mo, hindi maibabalik ang backup.",
  "chatBackup.changeTitle": "Palitan ang proteksyon",
  "chatBackup.changeKey": "Palitan ang recovery key",
  "chatBackup.changeKeySub": "Kumuha ng bagong key. Hindi na gagana ang luma.",
  "chatBackup.usePasskey": "Gumamit na lang ng passkey",
  "chatBackup.usePasskeySub": "I-unlock ito gamit ang fingerprint, mukha o screen lock mo",
  "chatBackup.useKey": "Gumamit na lang ng recovery key",
  "chatBackup.useKeySub": "64-digit na key na gumagana sa kahit anong telepono",
  "chatBackup.changeNote": "Agad na isasara ulit ang backup mo. Hindi na gagana ang lumang proteksyon kapag natapos na ito.",
  "chatBackup.restoreRow": "Ibalik mula sa backup",
  "chatBackup.restoreRowSub": "Ibalik ang mga mensahe mula sa backup mo sa device na ito",
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "I-off ang backup",
  "chatBackup.turnOffSub": "Buburahin ang backup mo sa server ng Parley",
  "chatBackup.turnOffTitle": "I-off ang chat backup?",
  "chatBackup.turnOffBody": "Buburahin na ngayon ang backup mo sa server ng Parley. Mananatili ang mga mensahe sa mga device mo.",
  "chatBackup.turnOffAction": "I-off",
  "chatBackup.turnedOff": "Naka-off ang chat backup. Binura ang backup mo.",
  "chatBackup.protectTitle": "Protektahan ang backup mo",
  "chatBackup.protectBody": "Piliin kung ano ang magbubukas sa backup mo. Hindi ito mabubuksan ng Parley, at hindi rin nito ma-reset para sa iyo.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Ang fingerprint, mukha o screen lock mo. Pinakamainam kapag sumasama sa iyo ang mga passkey mo sa bagong telepono.",
  "chatBackup.passkeyNo": "Hindi ma-lock ng browser na ito ang backup gamit ang passkey.",
  "chatBackup.keyOption": "64-digit na recovery key",
  "chatBackup.keyOptionSub": "Isulat ito o itago sa password manager. Gumagana sa kahit anong telepono.",
  "chatBackup.recommended": "Inirerekomenda",
  "chatBackup.continue": "Magpatuloy",
  "chatBackup.keyTitle": "Ang recovery key mo",
  "chatBackup.keyBody": "Isulat ito o i-save sa ligtas na lugar, malayo sa telepono na ito. Kakailanganin mo ito para maibalik ang mga chat mo, at hindi na ito maipapakita ulit ng Parley.",
  "chatBackup.keyAria": "Recovery key, 16 grupo ng 4 na digit",
  "chatBackup.copy": "Kopyahin",
  "chatBackup.copied": "Nakopya ang key. I-paste ito sa ligtas na lugar.",
  "chatBackup.download": "I-save bilang file",
  "chatBackup.saved": "Na-save ko na",
  "chatBackup.group": "Grupo {n}",
  "chatBackup.groupDigits": "Grupo {n}: {digits}",
  "chatBackup.confirmTitle": "Kumpirmahin ang key mo",
  "chatBackup.confirmBody": "I-type ang grupo {a} at {b} ng recovery key mo, para matiyak mong nasa iyo ito.",
  "chatBackup.confirmWrong": "Hindi iyan tugma sa key mo. Tingnan ang dalawang grupong iyon at subukan ulit.",
  "chatBackup.showAgain": "Ipakita ang key",
  "chatBackup.confirm": "I-on ang backup",
  "chatBackup.confirmChange": "Gamitin ang bagong key",
  "chatBackup.passkeyWaiting": "Gamitin ang passkey mo para i-lock ang backup…",
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Chat backup ng Parley: recovery key para sa @{handle}",
  "chatBackup.keyFileNote": "Itago ito sa ligtas na lugar, malayo sa telepono mo. Ito ang nagbubukas ng chat backup mo, at hindi ito ma-reset ng Parley.",
  "chatBackup.restoreTitle": "Ibalik ang mga chat mo",
  "chatBackup.restoreFrom": "Backup mula {when}",
  "chatBackup.restoreSize": "{size}, ginawa sa {device}",
  "chatBackup.restoreBody": "Ilagay ang recovery key na na-save mo noong in-on mo ang backup.",
  "chatBackup.restorePasskeyBody": "Naka-lock ang backup na ito gamit ang passkey. Gamitin ito para maibalik ang mga chat mo.",
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 na digit",
  "chatBackup.keyCount": "{count} sa 64 na digit",
  "chatBackup.restore": "Ibalik",
  "chatBackup.restorePasskey": "Ibalik gamit ang passkey",
  "chatBackup.notNow": "Hindi muna",
  "chatBackup.checking": "Sinusuri ang key mo…",
  "chatBackup.downloading": "{got} sa {total}",
  "chatBackup.restoring": "Ibinabalik… {percent}",
  "chatBackup.restoredTitle": "Naibalik ang mga chat",
  "chatBackup.restored_one": "{count} mensahe ang naibalik mula sa backup mo.",
  "chatBackup.restored_other": "{count} mensahe ang naibalik mula sa backup mo.",
  "chatBackup.restoredNone": "Nasa device na ito na ang lahat ng nasa backup mo.",
  "chatBackup.restoredNote": "Ang mensaheng dumating pagkatapos ng {when} ay magpapakita ng “Naghihintay sa mensaheng ito” hanggang i-tap mo ang Humiling ulit, para ipadala itong muli ng telepono ng nagpadala.",
  "chatBackup.close": "Tapos na",
  "chatBackup.unlockTitle": "Mag-back up mula sa device na ito",
  "chatBackup.unlockBody": "Ilagay nang isang beses ang recovery key mo, para magawa ng device na ito ang mga backup mo.",
  "chatBackup.unlockPasskeyBody": "Gamitin nang isang beses ang passkey mo, para magawa ng device na ito ang mga backup mo.",
  "chatBackup.unlock": "Magpatuloy",
  "chatBackup.unlockPasskey": "Gamitin ang passkey",
  "chatBackup.offerOther": "Puwede mo ring aprubahan ang device na ito sa telepono o computer na naka-sign in.",
  "back": "Bumalik sa mga setting",
  "title": "Mga setting",
  "section.account": "Account", // en
  "section.privacy": "Privacy", // en
  "section.devices": "Mga naka-link na device",
  "section.chats": "Mga chat",
  "section.notifications": "Mga notification",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Accessibility", // en
  "section.storage": "Iyong data",
  "section.help": "Tulong at tungkol",
  "section.notFound": "Hindi nakita",
  "section.missing": "Wala ang pahina ng mga setting na iyon.",
  "appearance.theme": "Tema",
  "appearance.themeLight": "Maliwanag",
  "appearance.themeDark": "Madilim",
  "appearance.languageHint": "Agad na magbabago ang mga menu at label. Mananatili sa wikang isinulat ang mga mensahe.",
  "home.aboutEmpty": "Magdagdag ng linya tungkol sa iyo",
  "home.accountSub": "Larawan, pangalan, username, telepono, password, iyong data",
  "home.privacySub": "Huling nakita, larawan, about, grupo, status, read receipt, mga na-block na tao",
  "home.devicesSub": "Kung saan ka naka-sign in, mag-link ng bagong device",
  "home.chatsSub": "Mga bagong chat, archive, media, mga naka-lock na chat",
  "home.notificationsSub": "Mga mensahe, grupo, tawag, tono ng mensahe",
  "home.accessibilitySub": "Galaw, laki ng teksto, contrast",
  "home.helpSub": "Mga tanong, keyboard shortcut, ano ang hindi pa kayang gawin ng Parley",
  "home.signOut": "Mag-sign out",
  "home.signingOut": "Nagsa-sign out…",
  "home.signOutTitle": "Mag-sign out sa Parley?",
  "home.signOutBody": "Kalilimutan ng browser na ito ang iyong mga chat at key. Maaari kang mag-sign in ulit anumang oras.",
  "home.signOutAction": "Mag-sign out",
  "home.signedInAs": "Naka-sign in bilang {handle}",
  "account.photoUpdated": "Na-update ang larawan sa profile",
  "account.photoRemoved": "Inalis ang larawan sa profile",
  "account.name": "Pangalan",
  "account.about": "Tungkol",
  "account.saveProfile": "I-save ang profile",
  "account.profileSaved": "Na-save ang profile",
  "account.saving": "Sine-save…",
  "profile.editName": "I-edit ang pangalan",
  "profile.editAbout": "I-edit ang tungkol",
  "profile.addAbout": "Magdagdag ng linya tungkol sa sarili",
  "profile.hint": "I-tap ang iyong pangalan, linya o banner para palitan ito.",
  "profile.bannerUpdated": "Na-update ang banner",
  "profile.bannerRemoved": "Inalis ang banner",
  "qr.open": "QR code", // en
  "qr.title": "QR code", // en
  "qr.mine": "Aking code",
  "qr.scan": "I-scan ang code",
  "qr.contact": "Contact sa Parley",
  "qr.codeLabel": "QR code para i-message si {name} sa Parley",
  "qr.private": "Pribado ang iyong QR code. Ang sinumang pagbahagian mo nito ay maaaring i-scan ito para i-message ka, kahit ang mga contact mo lang ang puwedeng mag-message sa iyo.",
  "qr.copyLink": "Kopyahin ang link",
  "qr.copied": "Nakopya na ang link",
  "qr.shareText": "I-message si {name} sa Parley",
  "qr.reset": "I-reset ang QR code",
  "qr.resetTitle": "I-reset ang iyong QR code?",
  "qr.resetBody": "Hihinto sa paggana ang iyong kasalukuyang QR code at link. Kakailanganin ng sinumang may hawak nito ang iyong bagong code.",
  "qr.resetAction": "I-reset",
  "qr.resetDone": "Na-reset ang QR code",
  "qr.pointCamera": "Itutok ang camera sa isang Parley QR code",
  "qr.scanHint": "I-scan ang Parley QR code ng isang tao para makita kung sino siya at ma-message siya.",
  "qr.fromPhoto": "Mag-scan mula sa larawan",
  "qr.scanAgain": "I-scan ulit",
  "qr.reading": "Binabasa ang larawan…",
  "bump.open": "I-bump para magbahagi",
  "bump.title": "I-bump para magbahagi",
  "bump.listenTitle": "Pagdikitin ang mga telepono",
  "bump.timeout": "Walang telepono ang lumapit nang sapat",
  "bump.again": "Subukan ulit",
  "bump.noSound": "Hindi kayang magbahagi sa pamamagitan ng tunog ang browser na ito",
  "bump.micOff": "Payagan ang mikropono para makapag-bump ang Parley",
  "bump.save": "I-save ang contact",
  "bump.notNow": "Hindi muna",
  "bump.saved": "Na-save sa iyong mga contact",
  "username.title": "Username", // en
  "username.changed": "Ang iyong username ay {handle} na ngayon.",
  "username.wait": "Kamakailan ninyong pinalitan ang username. Maaari ninyo itong palitan ulit sa {date}.",
  "username.invalid": "Gumamit ng 3 hanggang 24 na maliliit na letra, numero, tuldok o underscore.",
  "username.rules": "3 hanggang 24 na maliliit na letra, numero, tuldok o underscore. Maaari ninyong palitan ito minsan kada 14 na araw.",
  "username.change": "Palitan ang username",
  "phone.title": "Numero ng telepono",
  "phone.placeholder": "Opsyonal, hal. +61 400 000 000",
  "phone.hint": "Matatagpuan kayo ng mga tao sa pamamagitan ng numero kapag naghanap sila sa Parley. Hindi kailanman ipinapakita ang inyong numero sa resulta ng paghahanap.",
  "phone.save": "I-save ang numero",
  "phone.saved": "Na-save ang numero ng telepono",
  "phone.removed": "Inalis ang numero ng telepono",
  "password.title": "Password", // en
  "password.mismatch": "Hindi magkatugma ang mga bagong password.",
  "password.changed": "Napalitan na ang password. Na-sign out ang ibang device.",
  "password.current": "Kasalukuyang password",
  "password.newPlaceholder": "Bagong password ({min} karakter o higit pa)",
  "password.new": "Bagong password",
  "password.againPlaceholder": "I-type ulit ang bagong password",
  "password.confirm": "Kumpirmahin ang bagong password",
  "password.changing": "Pinapalitan…",
  "password.change": "Palitan ang password",
  "twoStep.title": "Two-step verification", // en
  "passkeys.title": "Mga passkey",
  "passkeys.intro": "Mag-sign in gamit ang iyong fingerprint, mukha o screen lock sa halip na password.",
  "passkeys.none": "Wala pang passkey.",
  "passkeys.addedOn": "Idinagdag noong {date}",
  "passkeys.lastUsed": "Huling ginamit noong {date}",
  "passkeys.neverUsed": "Hindi pa nagagamit",
  "passkeys.namePlaceholder": "Pangalanan ang passkey na ito",
  "passkeys.add": "Magdagdag ng passkey",
  "passkeys.remove": "Alisin",
  "passkeys.removeTitle": "Alisin ang passkey na ito?",
  "passkeys.removeText": "Hindi na kayo makakapag-sign in gamit ito.",
  "passkeys.removed": "Naalis ang passkey",
  "passkeys.added": "Naidagdag ang passkey",
  "passkeys.unsupported": "Hindi kayang gumamit ng passkey ang browser na ito.",
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Naka-on ang two-step verification",
  "twoStep.turnedOff": "Naka-off ang two-step verification",
  "twoStep.checking": "Sinusuri…",
  "twoStep.onText": "Naka-on. Kailangan ng code mula sa iyong authenticator app para mag-sign in.",
  "twoStep.yourPassword": "Iyong password",
  "twoStep.passwordLabel": "Password para i-off ang two-step",
  "twoStep.turnOff": "I-off",
  "twoStep.turnOffButton": "I-off ang two-step",
  "twoStep.setupText": "Idagdag ang key na ito sa isang authenticator app, saka ilagay ang anim na digit na code na ipapakita nito.",
  "twoStep.copyKey": "Kopyahin ang setup key",
  "twoStep.keyCopied": "Nakopya na ang setup key",
  "twoStep.codePlaceholder": "6-digit na code",
  "twoStep.codeLabel": "Code mula sa iyong app",
  "twoStep.turnOn": "I-on",
  "twoStep.offText": "Naka-off. Magdagdag ng ikalawang hakbang para mag-sign in mula sa bagong device.",
  "twoStep.setUp": "I-set up",
  "recovery.title": "Recovery code", // en
  "recovery.created": "Nagawa na ang bagong recovery code. Hindi na gagana ang luma.",
  "recovery.text": "Gamitin ang code na ito kasama ang iyong username para i-reset ang nakalimutang password. Kapag gumawa ng bagong code, titigil sa paggana ang luma.",
  "recovery.passwordLabel": "Password para gumawa ng bagong recovery code",
  "recovery.createCode": "Gumawa ng bagong code",
  "recovery.createNew": "Gumawa ng bagong recovery code",
  "recovery.sheetTitle": "Ang iyong bagong recovery code",
  "recovery.sheetText": "Isulat ito at itago sa ligtas na lugar. Hindi na ito muling ipapakita.",
  "recovery.saved": "Na-save ko na",
  "data.download": "I-download ang aking data",
  "data.downloadSub": "ZIP ng iyong mga chat, tawag, status, setting at media",
  "deleteAccount.row": "Burahin ang account",
  "deleteAccount.rowSub": "Aalisin ang iyong profile, mga chat na sinimulan mo, at ang iyong data",
  "deleteAccount.title": "Burahin ang iyong account?",
  "deleteAccount.body": "Hindi na ito mababawi. Aalis kayo sa bawat grupo, mabubura ang mga mensahe ninyo sa mga chat, at makikita ng inyong mga contact ang “Deleted account” sa lugar ninyo.",
  "deleteAccount.name": "Naburang account",
  "deleteAccount.passwordLabel": "Password para burahin ang account",
  "deleteAccount.keep": "Panatilihin ang account",
  "deleteAccount.deleting": "Binubura…",
  "visibility.everyone": "Lahat",
  "visibility.contacts": "Aking mga contact",
  "visibility.nobody": "Walang sinuman",
  "privacy.lastSeen": "Huling online",
  "privacy.lastSeenQuestion": "Sino ang makakakita kung kailan ka huling online",
  "privacy.lastSeenNote": "Kapag pinili ang Walang sinuman, itatago rin sa iyo ang oras ng huling online ng ibang tao.",
  "privacy.photo": "Larawan sa profile",
  "privacy.photoQuestion": "Sino ang makakakita ng iyong larawan sa profile",
  "privacy.about": "Tungkol",
  "privacy.aboutQuestion": "Sino ang makakakita ng iyong linyang tungkol",
  "privacy.groups": "Mga grupo",
  "privacy.groupsQuestion": "Sino ang makakapagdagdag sa iyo sa mga grupo",
  "privacy.groupsNote": "Ang sinumang hindi ka maidagdag ay puwedeng magpadala sa iyo ng link para sumali.",
  "privacy.calls": "Mga tawag",
  "privacy.callFiltering": "Mga tawag mula sa hindi kilalang tao",
  "privacy.callFilteringNote": "Laging nagri-ring ang mga tawag mula sa iyong mga contact.",
  "privacy.filterNever": "Mag-ring gaya ng dati",
  "privacy.filterNeverSub": "Tutunog ang tawag ng sinumang maaaring tumawag sa iyo.",
  "privacy.filterAsk": "Itanong kung bakit sila tumatawag",
  "privacy.filterAskSub": "Sasabihin nila kung sino sila at bakit sila tumatawag bago mag-ring.",
  "privacy.silenceCalls": "Patahimikin ang hindi kilalang tumatawag",
  "privacy.silenceCallsSub": "Hindi nagri-ring ang mga ito at lumalabas bilang hindi nasagot na tawag.",
  "privacy.protectIp": "Protektahan ang IP address sa mga tawag",
  "privacy.protectIpSub": "Dumadaan ang mga tawag sa relay ng Parley, kaya nananatiling nakatago ang IP address mo.",
  "privacy.cameraEffects": "Payagan ang mga effect ng camera",
  "privacy.cameraEffectsSub": "Mga filter at background sa mga video call.",
  "privacy.messages": "Mga mensahe",
  "privacy.readReceipts": "Read receipt",
  "privacy.readReceiptsSub": "Asul na tsek kapag nabasa mo na ang mensahe",
  "privacy.typing": "Indicator ng pag-type",
  "privacy.typingSub": "Ipakita sa mga tao kapag nagta-type ka",
  "privacy.blocked": "Naka-block ({count})",
  "privacy.noneBlocked": "Walang naka-block",
  "privacy.unknownPerson": "Hindi kilalang tao",
  "privacy.unblocked": "Na-unblock",
  "devices.title": "Gamitin ang Parley sa ibang browser",
  "devices.text": "Magpakita ng code dito, i-scan o i-type ito roon, saka payagan. Hindi kailangan ng password sa bagong browser.",
  "devices.signedIn": "Naka-sign in",
  "devices.thisDevice": "{device} · device na ito",
  "devices.activeNow": "Aktibo ngayon · mula {since}",
  "devices.lastActive": "Huling aktibo {when} · mula {since}",
  "devices.signOut": "Mag-sign out sa {device}",
  "devices.signedOut": "Naka-sign out na sa device na iyon",
  "devices.othersTitle": "Mag-sign out sa ibang device?",
  "devices.othersBody": "Sa lahat ng lugar maliban sa device na ito, kailangan ninyong mag-sign in ulit.",
  "devices.othersAction": "Mag-sign out sa iba",
  "devices.othersDone": "Naka-sign out na ang ibang device",
  "devices.signOutAll": "Mag-sign out sa lahat ng ibang device",
  "devices.label": "{browser} sa {os}",
  "devices.browser": "Browser", // en
  "devices.unknownOs": "Hindi kilalang device",
  "timer.off": "Naka-off",
  "timer.offSub": "Mananatili ang mga mensahe hanggang may magbura nito",
  "timer.24h": "24 na oras",
  "timer.24hSub": "Mawawala ang mga mensahe pagkalipas ng isang araw",
  "timer.7d": "7 araw",
  "timer.7dSub": "Mawawala ang mga mensahe pagkalipas ng isang linggo",
  "timer.90d": "90 araw",
  "timer.90dSub": "Mawawala ang mga mensahe pagkalipas ng tatlong buwan",
  "chats.display": "Display", // en
  "chats.enterSends": "Nagpapadala ang Enter",
  "chats.enterSendsSub": "Sa desktop: nagpapadala ang Enter, nagdadagdag ng linya ang Shift+Enter",
  "chats.listOpensOn": "Bumubukas ang listahan ng chat sa",
  "chats.newChats": "Mga bagong chat",
  "chats.timer": "Default na mga mensaheng nawawala",
  "chats.timerOffSub": "Naka-off. Pinananatili ng mga bagong chat ang kanilang mga mensahe",
  "chats.timerOn": "Nagsisimula ang mga bagong chat sa {length}",
  "chats.timerOff": "Pinananatili ng mga bagong chat ang kanilang mga mensahe",
  "chats.timerNote": "Puwedeng palitan ng bawat chat ang sarili nitong timer mula sa info screen nito.",
  "chats.archive": "Archive", // en
  "chats.keepArchived": "Panatilihing naka-archive ang mga chat",
  "chats.keepArchivedOn": "Hindi sila ibinabalik ng mga bagong mensahe",
  "chats.keepArchivedOff": "Ibinabalik sila ng mga bagong mensahe",
  "chats.showUpdates": "Ipakita ang mga Update",
  "chats.showUpdatesOn": "Lumalabas ang mga update sa iyong listahan ng chat",
  "chats.showUpdatesOff": "Nakatago ang mga update sa iyong listahan ng chat",
  "chats.links": "Mga link",
  "chats.linkPreviews": "Preview ng link",
  "chats.linkPreviewsOn": "Mga card para sa web link sa mga chat",
  "chats.linkPreviewsOff": "Walang card, at walang kinukuha para sa mga link na ipinapadala ninyo",
  "chats.voiceTranscripts": "Transcript ng voice message",
  "chats.voiceTranscriptsOn": "Makakakuha ng nakasulat na bersyon ang mga voice message, kasama nila itong ipapadala.",
  "chats.voiceTranscriptsOff": "Ipinapadala ang mga voice message nang walang nakasulat na bersyon.",
  "chats.voiceTranscriptsNote": "Ipinapadala ng Chrome at Edge ang audio sa kanilang speech service. Walang ipinapadalang teksto ang ibang browser.",
  "chats.linkPreviewsNote": "Kinukuha ng server ng Parley ang bawat link nang isang beses para gawin ang card nito.",
  "chats.history": "Kasaysayan",
  "chats.clearAll": "Burahin ang lahat ng chat",
  "chats.clearAllSub": "Walang lamang ang bawat chat. Mananatili ang mga chat sa iyong listahan.",
  "chats.clearAllTitle": "Burahin ang lahat ng chat?",
  "chats.clearAllBody": "Aalisin ang bawat mensahe sa iyong mga chat. Mananatili ang mga grupo at contact.",
  "chats.clearAllAction": "Burahin lahat",
  "chats.cleared": "Nabura na ang lahat ng chat",
  "locked.count_one": "{count} chat, binubuksan gamit ang iyong PIN",
  "locked.count_other": "{count} chat, binubuksan gamit ang iyong PIN",
  "locked.none": "Walang naka-lock sa ngayon",
  "locked.start": "I-lock ang chat mula sa screen ng impormasyon nito para magsimula",
  "locked.show": "Ipakita sa listahan ng chat",
  "locked.showOn": "Isang hilera sa itaas ng Chats",
  "locked.showOff": "Buksan lang ang mga ito mula rito",
  "locked.showLabel": "Ipakita ang mga naka-lock na chat sa listahan ng chat",
  "locked.changePin": "Palitan ang PIN",
  "locked.changePinSub": "Ang PIN na nagbubukas ng bawat naka-lock na chat",
  "locked.turnOff": "I-off ang chat lock",
  "locked.turnOffSub": "Ia-unlock ang bawat chat at kakalimutan ang PIN",
  "locked.note": "Itinatago ng Chat lock ang mga chat sa iyong mga screen, at walang pangalan o teksto ang mga alerto nito. Naka-end-to-end encrypt ang mga naka-lock na chat gaya ng iba pang chat; itinatago lang sila ng PIN sa device na ito.",
  "locked.currentPin": "Ilagay ang kasalukuyan mong PIN",
  "locked.currentPinHint": "Ang ginagamit mo para buksan ang mga naka-lock na chat.",
  "locked.newPin": "Pumili ng bagong PIN",
  "locked.newPinHint": "4 hanggang 6 na digit.",
  "locked.newPinAgain": "I-type ulit ang bagong PIN",
  "locked.pinChanged": "Napalitan na ang PIN",
  "locked.turnOffHint": "Babalik sa Chats ang bawat naka-lock na chat, at kakalimutan ang PIN.",
  "locked.turnedOff": "Naka-off na ang chat lock. Bumalik na sa Chats ang mga naka-lock na chat.",
  "notify.desktopOn": "Naka-on ang desktop alerts",
  "notify.stayOff": "Mananatiling naka-off ang mga alerto",
  "notify.pushOn": "Naka-on ang mga alerto para sa browser na ito",
  "notify.pushOff": "Naka-off ang mga alerto para sa browser na ito",
  "notify.closedOn": "Naka-on para sa browser na ito, kahit sarado ang Parley",
  "notify.closedOff": "Makakatanggap ng mensahe at tawag sa browser na ito kapag sarado ang Parley",
  "notify.testAlert": "Magpadala ng test alert",
  "notify.testAlertSub": "Magpapadala ng isa sa bawat isa sa iyong mga device",
  "notify.testAlertOff": "I-on muna ang mga alerto sa itaas",
  "notify.testAlertSend": "Ipadala",
  "notify.testSent": "Naipadala na ang test alert. Dapat itong dumating sa loob ng ilang segundo.",
  "notify.testNone": "Wala pang device na naka-set up para sa mga alerto.",
  "notify.testBody": "Gumagana ang mga alerto sa device na ito.",
  "notify.blocked": "Naka-block sa site settings ng browser",
  "notify.closedUnsupported": "Hindi kayang magpakita ng alerto ng browser na ito kapag sarado ang Parley",
  "notify.messages": "Mga mensahe",
  "notify.messagesSub": "Mga bagong mensahe sa one-to-one na chat",
  "notify.groups": "Mga grupo",
  "notify.groupsSub": "Mga bagong mensahe sa mga grupo at announcement",
  "notify.calls": "Mga tawag",
  "notify.callsSub": "Mga papasok na voice at video call",
  "clockOff": "{minutes} minuto ang mali ng orasan ng device mo, kaya maaaring mali ang mga oras sa mga mensaheng ipinapadala mo. I-on ang awtomatikong petsa at oras sa mga setting ng device mo.",
  "appLock.title": "App lock", // en
  "appLock.note": "Humihingi ng PIN para mabuksan ang Parley sa device na ito. Hindi ito lock ng iyong telepono. Nakatago lang ito sa device na ito at nila-lock nito ang screen; mananatili ang mga chat gaya ng dati.",
  "appLock.onSub": "Naka-on. Hihingi ang Parley ng PIN nito pagkatapos mong mawala nang ilang sandali",
  "appLock.offSub": "Naka-off. Bumubukas ang Parley nang walang PIN",
  "appLock.setTitle": "I-on ang app lock",
  "appLock.turnOn": "I-on",
  "appLock.on": "Naka-on ang app lock",
  "appLock.off": "Naka-off ang app lock",
  "appLock.change": "Palitan ang PIN",
  "appLock.changeSub": "Pumili ng bagong PIN para sa app lock",
  "appLock.changed": "Napalitan na ang PIN ng app lock",
  "appLock.turnOff": "I-off ang app lock",
  "appLock.offHint": "Ilagay ang PIN ng app lock para i-off ito",
  "appLock.after": "I-lock pagkatapos",
  "appLock.now": "Agad-agad",
  "appLock.oneMinute": "1 minuto nang wala",
  "appLock.fiveMinutes": "5 minuto nang wala",
  "appLock.newPin": "Bagong PIN",
  "appLock.newPinHint": "4 hanggang 6 na digit",
  "appLock.again": "Ilagay ulit",
  "appLock.currentPin": "Kasalukuyang PIN",
  "appLock.currentPinHint": "Ang PIN na ginagamit mo ngayon",
  "appLock.enter": "Ilagay ang iyong PIN",
  "appLock.lockedHint": "4 hanggang 6 na digit",
  "appLock.lockedTitle": "Naka-lock ang Parley",
  "appLock.lockedSub": "Ilagay ang PIN ng app lock para buksan ito",
  "appLock.unlock": "I-unlock",
  "appLock.biometric": "I-unlock gamit ang fingerprint o mukha",
  "appLock.useBiometric": "Gamitin ang fingerprint o mukha",
  "appLock.biometricReason": "I-unlock ang Parley",
  "import.media.clear": "Burahin ang media",
  "import.media.clearTitle": "Burahin ang media sa lahat ng iyong device?",
  "import.media.clearText": "Mabubura sa lahat ng iyong device ang mga larawan, video, at file sa chat na ito. Mananatili ang mga mensahe.",
  "import.media.clearConfirm": "Burahin ang media",
  "import.media.cleared": "Nabura ang media",
  "chats.callLog": "Kasaysayan ng tawag",
  "chats.fullQuality": "Magpadala ng mga larawan sa buong kalidad",
  "chats.fullQualitySub": "Pinananatili ng mga larawan ang laki at detalye nila",
  "chats.callLogOff": "Itinatago ang kasaysayan ng tawag hanggang burahin ito",
  "chats.callLogOn": "Nabubura ang mga log ng tawag pagkalipas ng {length}",
  "chats.callLogNote": "Awtomatikong binubura ang mga lumang tawag.",
  "notify.reactions": "Mga reaksyon",
  "notify.reactionsSub": "Kapag may nag-react sa mensahe mo",
  "notify.previews": "Ipakita ang preview",
  "notify.previewsSub": "Ipakita ang teksto ng mga bagong mensahe sa alerto",
  "notify.sounds": "Mga tunog",
  "notify.soundsSub": "Isang tunog sa bawat alerto",
  "notify.permGranted": "Naka-on habang bukas ang Parley sa ibang tab",
  "notify.permUnsupported": "Hindi suportado sa browser na ito",
  "notify.permDefault": "Payagan ang alerto na lumitaw kapag nasa ibang lugar ka",
  "notify.desktop": "Mga alerto sa desktop",
  "notify.allow": "Payagan",
  "notify.on": "Naka-on",
  "notify.off": "Naka-off",
  "notify.closed": "Mga alerto kapag sarado ang Parley",
  "notify.sendFor": "Magpadala sa akin ng alerto para sa",
  "notify.tone": "Tono ng mensahe",
  "notify.play": "I-play ang {tone}",
  "notify.toneOn": "Tumutunog kapag may dumating na mensahe habang bukas ang Parley, maliban kung nakikita sa screen ang chat na iyon o naka-mute.",
  "notify.toneOff": "Naka-off ang mga tunog, kaya tahimik na dumarating ang mga mensahe. I-on ang Mga tunog sa itaas para marinig ang tonong ito.",
  "notify.footer": "Lumalabas ang desktop alerts habang bukas ang Parley sa background tab. Ang mga alerto kapag sarado ang Parley ay itinatakda sa bawat browser. Sa iPhone at iPad, idagdag muna ang Parley sa Home Screen, saka i-on doon.",
  "tone.glass": "Glass",
  "tone.glassHint": "Dalawang maliwanag na tap",
  "tone.pop": "Pop", // en
  "tone.popHint": "Mabilis na tumataas na tunog",
  "tone.chime": "Chime", // en
  "tone.chimeHint": "Tatlong tumataas na nota",
  "tone.drop": "Drop", // en
  "tone.dropHint": "Bumababang patak ng tubig",
  "tone.silent": "Tahimik",
  "tone.silentHint": "Walang tunog",
  "storage.saved": "Naka-save para sa iyong account",
  "storage.chats": "Mga chat",
  "storage.texts": "Mga text message",
  "storage.media": "Mga larawan, voice note at sticker",
  "storage.documents": "Mga dokumento",
  "storage.none": "Wala",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Mga status",
  "storage.statusesValue": "{mine} sa iyo · {others} mula sa iba",
  "storage.calls": "Mga entry sa talaan ng tawag",
  "storage.note": "Nasa server ng Parley ang mga chat, kaya makikita ang mga ito sa bawat device na sina-sign in mo.",
  "storage.sent": "Naipadala",
  "storage.received": "Natanggap",
  "storage.mediaSent": "Mga larawan, video, voice note, at file na naipadala",
  "storage.mediaReceived": "Mga larawan, video, voice note, at file na natanggap",
  "storage.lessData": "Gumamit ng mas kaunting data sa mga tawag",
  "storage.lessDataOn": "Mas mababang kalidad, mas kaunting data",
  "storage.lessDataOff": "Buong kalidad",
  "storage.lessDataNote": "Binabawasan ang kalidad ng tawag para mas kaunting mobile data ang magamit.",
  "storage.usage": "Paggamit ng network",
  "storage.usageNote": "Binibilang mula {date}. Hindi kasama ang mga tawag.",
  "storage.resetUsage": "I-reset ang mga istatistika",
  "storage.power": "Power saving", // en
  "storage.powerOff": "Naka-off",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Awtomatiko",
  "storage.powerNote": "Pinipigilan ang karamihan sa galaw at larawan para mas kaunting baterya ang magamit ng Parley.",
  "storage.powerAutoNote": "Kusang mag-o-on kapag mababa sa {percent} ang baterya at hindi nagcha-charge.",
  "storage.powerAutoNow": "Naka-on na ngayon: {percent} na lang ang baterya.",
  "storage.powerAutoUnknown": "Hindi sinasabi ng browser na ito kung gaano na kapuno ang baterya, kaya nananatiling naka-off ang Awtomatiko rito.",
  "a11y.motion": "Galaw at contrast",
  "a11y.reduceMotion": "Bawasan ang galaw",
  "a11y.reduceMotionSub": "I-off ang karamihan ng animation",
  "a11y.highContrast": "Mataas na contrast",
  "a11y.highContrastSub": "Mas matibay na border at teksto",
  "a11y.textSize": "Laki ng teksto",
  "a11y.sizeDefault": "Default", // en
  "a11y.sizeLarger": "Mas malaki",
  "a11y.sizeLargest": "Pinakamalaki",
  "a11y.textNote": "Lumalaki ang teksto sa buong app.",
  "help.setupSub": "Ang iyong pangalan at larawan, mga chat na ii-import, at mga alerto",
  "help.shortcutsSub": "Paghahanap, bagong chat, naka-archive, pagpapadala",
  "help.questions": "Mga karaniwang tanong",
  "help.q1": "Paano ko mahahanap ang isang tao?",
  "help.a1": "I-tap ang compose button sa Chats at maghanap gamit ang pangalan, username o numero ng telepono. Lalabas lang ang isang tao kung may Parley account siya.",
  "help.q2": "Paano ako gagawa ng grupo?",
  "help.a2": "I-tap ang compose button, piliin ang New group, pumili ng mga tao, saka bigyan ng pangalan.",
  "help.q3": "Ano ang mga community?",
  "help.a3": "May hawak na announcements channel ang isang community na ang mga admin lang ang nagpo-post, at anumang grupong sinimulan ng mga miyembro nito. Sumali sa isa mula sa Communities.",
  "help.q4": "Paano gumagana ang mga naka-schedule na tawag?",
  "help.a4": "Buksan ang Mga Tawag at i-tap ang Mag-iskedyul, o i-tap ang Mag-iskedyul sa impormasyon ng isang tao. Pumili kung sino, araw at oras. Ipapaalala ito sa iyo ng Parley limang minuto bago, at magsisimula ang tawag mula sa card nito sa ilalim ng Paparating.",
  "help.q5": "Paano gumagana ang group call?",
  "help.a5": "I-tap ang call button sa isang grupo. Nagri-ring ang voice o video call sa lahat ng nasa grupo na libre; walang nire-ring ang voice chat at sasali ang iba kung kailan nila gusto. Puwedeng sumali ang sinuman sa grupo sa kasalukuyang tawag mula sa banner sa itaas ng chat. Hanggang 64 na tao.",
  "help.q6": "Paano ko itatago ang isang chat?",
  "help.a6": "Buksan ang screen ng impormasyon nito at i-on ang Chat lock. Mapupunta ito sa Mga naka-lock na chat sa itaas ng Chats, na bumubukas gamit ang iyong PIN.",
  "help.version": "Parley {version}", // en
  "home.pick": "Pumili ng seksyon para makita at mabago ang mga setting nito.",
  "chats.theme": "Tema ng chat",
  "wallpaper.plain": "Simple",
  "wallpaper.photo": "Iyong larawan",
  "wallpaper.upload": "Mag-upload ng larawan",
  "wallpaper.change": "Palitan ang larawan",
  "wallpaper.uploading": "Ina-upload ang larawan…",
  "wallpaper.photoSet": "Naitakda na ang larawan bilang tema ng chat",
  "wallpaper.photoRemoved": "Inalis ang larawan",
  "wallpaper.remove": "Alisin ang larawan",
  "privacy.seen": "Ano ang nakikita ng iba",
  "privacy.seenNote": "Ang aking mga contact ay mga taong nakachat o natawagan mo na.",
  "privacy.everyoneSub": "Sinuman sa Parley",
  "privacy.contactsSub": "Mga taong nakausap o natawagan ninyo",
  "privacy.hiddenSub": "Nakatago sa lahat",
  "privacy.noAddSub": "Walang makakapagdagdag sa inyo",
  "privacy.photoNote": "Ang mga hindi makakakita ng inyong larawan ay makikita ang inyong inisyal.",
  "privacy.blockedTitle": "Naka-block",
  "privacy.blockedNote": "Hindi makakapag-message, makakatawag o makakakita ng profile mo ang mga na-block.",
  "privacy.howToBlock": "Para i-block ang isang tao, buksan ang impormasyon ng kanilang chat.",
  "privacy.unblock": "I-unblock",
  "privacy.unblockName": "I-unblock si {name}",
  "notify.style": "Estilo ng alerto",
  "home.invite": "Mag-imbita ng kaibigan",
  "home.inviteSub": "Ipadala sa isang tao ang link ng Parley",
  "home.inviteText": "Sumali ka sa akin sa Parley",
  "help.feedbackSub": "Sabihin sa team kung ano ang gumagana at ano ang hindi",
  "help.privacy": "Patakaran sa privacy",
  "help.privacySub": "Paano hinahawakan ng Parley ang iyong data",
  "section.manageStorage": "Pamahalaan ang storage",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Kapag naka-off, pinaliliit ang mga larawan bago ipadala.",
  "storage.device": "Sa device na ito",
  "storage.manage": "Pamahalaan ang storage",
  "storage.manageSub": "{size} ng media sa device na ito",
  "storage.manageSubNone": "Wala pang media na nakaimbak sa device na ito",
  "storage.network": "Network", // en
  "autoDownload.title": "Awtomatikong pag-download ng media",
  "autoDownload.mobile": "Kapag gumagamit ng mobile data",
  "autoDownload.wifi": "Kapag nakakonekta sa Wi-Fi",
  "autoDownload.none": "Walang media",
  "autoDownload.all": "Lahat ng media",
  "autoDownload.photos": "Mga larawan",
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Mga video",
  "autoDownload.documents": "Mga dokumento",
  "autoDownload.audioSub": "Mga voice message at audio file",
  "autoDownload.documentsSub": "Nakaimbak sa device na ito, kaya agad na nabubuksan",
  "autoDownload.note": "Laging ipinapakita ang sarili mong media. Laging itinuturing na Wi-Fi ang mga computer.",
  "autoDownload.sheetNote": "Kusang dina-download sa network na ito ang may tsek. Naghihintay ng tap ang iba.",
  "quality.title": "Kalidad ng pag-upload ng media",
  "quality.row": "Mga larawan at video",
  "quality.standard": "Karaniwang kalidad",
  "quality.standardSub": "Mas maliit at mas mabilis ipadala, pinakamainam sa mobile data",
  "quality.hd": "Kalidad ng HD",
  "quality.hdSub": "Mas malinaw, at humigit-kumulang apat na beses na mas malaki",
  "quality.note": "Puwede pa ring baligtarin ang bawat larawan at video: i-tap ang HD bago mo ito ipadala.",
  "manage.onDevice": "Media sa device na ito",
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Storage na ibinibigay ng browser na ito sa Parley: {media} ng media, {other} ng ibang data, {free} ang libre",
  "manage.honest": "Ang pagbura rito ay nagbibigay lang ng espasyo sa device na ito. Dina-download ulit ang mga file kapag binuksan mo ang mga ito.",
  "manage.review": "Suriin at burahin ang mga item",
  "manage.large": "Mas malaki sa 5 MB",
  "manage.chats": "Mga chat",
  "manage.statuses": "Mga update ng status",
  "manage.other": "Other media",
  "manage.otherSub": "Mula sa mga chat na hindi pa nabubuksan ng browser na ito kamakailan",
  "manage.count_one": "{count} na file · {size}",
  "manage.count_other": "{count} na file · {size}",
  "manage.files_one": "{count} na file",
  "manage.files_other": "{count} na file",
  "manage.emptyTitle": "Wala pang nakaimbak dito",
  "manage.emptyText": "Ang media na binuksan mo ay nakaimbak sa device na ito, kaya hindi ito dina-download nang dalawang beses.",
  "manage.sort": "Ayusin",
  "manage.largest": "Pinakamalaki",
  "manage.newest": "Pinakabago",
  "manage.selectAll": "Piliin lahat",
  "manage.selectNone": "Huwag pumili ng kahit ano",
  "manage.selected_one": "{count} ang napili · {size}",
  "manage.selected_other": "{count} ang napili · {size}",
  "manage.delete": "Burahin sa device na ito",
  "manage.deleteTitle_one": "Burahin ang {count} file sa device na ito?",
  "manage.deleteTitle_other": "Burahin ang {count} file sa device na ito?",
  "manage.deleteBody": "Mananatili ang mga ito sa chat. Dina-download ulit ang mga ito mula sa server ng Parley kapag binuksan mo.",
  "manage.freeUp": "Magbakante ng espasyo",
  "manage.freeUpTitle": "Magbakante ng {size}?",
  "manage.freeUpBody": "Mananatili ang mga mensahe. Aalis sa device na ito ang mga larawan, video, voice message at dokumento ng chat na ito, at dina-download ulit kapag binuksan mo.",
  "manage.freed": "Nabakante ang {size}",
  "manage.pick": "Piliin ang {name}",
  "manage.chatEmpty": "Walang mula sa chat na ito sa device na ito",
  "manage.back": "Bumalik sa Pamahalaan ang storage",
  "manage.file": "File", // en
  "section.payments": "Mga bayad",
  "home.paymentsSub": "Ang UPI ID mo para sa mga hiling ng bayad",
  "payments.yourId": "Ang UPI ID mo",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Maglagay ng UPI ID gaya ng name@bank.",
  "payments.nameLabel": "Pangalang ipinapakita sa mga magbabayad",
  "payments.sealedNote": "Nakasara para sa sarili mong mga device. Makikita lang ito ng iba sa mga payment card na ipinapadala mo sa kanila.",
  "payments.saved": "Na-save ang UPI ID",
  "payments.cantSave": "Hindi pa ito ma-save ng device na ito. Buksan ang Parley sa isa sa iba mong device, saka subukan ulit.",
  "payments.emptyTitle": "Idagdag ang UPI ID mo",
  "payments.emptyBody": "Para makapagbayad sa iyo ang mga tao mula sa hiling ng bayad, sa sarili nilang UPI app. Nakasara ito para sa mga device mo; makikita lang ito ng iba sa mga card na ipinapadala mo sa kanila.",
  "payments.add": "Magdagdag ng UPI ID",
  "payments.change": "Palitan ang UPI ID",
  "payments.shownAs": "Ipinapakita bilang {name}",
  "payments.idNote": "Dala ng mga hiling ng bayad na ipinapadala mo ang UPI ID na ito, nakasara sa card.",
  "payments.showQr": "Ipakita ang UPI QR ko",
  "payments.showQrSub": "Isang code na maaaring i-scan ninuman para magbayad sa iyo",
  "payments.qrLabel": "UPI QR code para magbayad kay {name}",
  "payments.qrScan": "I-scan gamit ang kahit anong UPI app para magbayad",
  "payments.remove": "Alisin ang UPI ID",
  "payments.removeTitle": "Alisin ang UPI ID mo?",
  "payments.removeBody": "Aalisin ito sa lahat ng device mo. Nananatili sa mga card na naipadala mo na ang UPI ID na dala nila.",
  "payments.lockedTitle": "Naka-save sa iba mong device",
  "payments.lockedSub": "Nakasara para ang mga device mo lang ang makabasa",
  "payments.lockedNote": "Lalabas ito rito kapag naipadala na sa device na ito ang key ng isa sa iba mong device na bukas ang Parley.",
  "payments.lockedForm": "Nakasara para sa iba mong device ang naka-save mong UPI ID at hindi pa ito mabasa rito. Buksan ang Parley sa isa sa mga iyon, o i-type ito rito.",
  "payments.howTitle": "Paano gumagana ang mga bayad",
  "payments.how1": "Ang I-attach → Bayad sa isang chat ay humihiling sa isang tao na magbayad sa iyo, naghahati ng bill sa grupo, o nagbabayad sa isang tao. Binubuksan ng Magbayad gamit ang UPI ang sariling UPI app ng magbabayad na may nakalagay nang halaga; sa computer, nagpapakita ito ng UPI QR code na i-scan.",
  "payments.how2": "Hindi naglilipat ng pera ang Parley at hindi nito nakikita ang mga bayad. Ang “Nabayaran ko na” at “Natanggap” ay tina-tap lang ng mga tao sa card, kaya tingnan ang UPI app o bangko mo para makatiyak.",
  "payments.how3": "End-to-end encrypted ang mga card: hindi kailanman nakikita ng server ang halaga, ang note o ang UPI ID ninuman.",
  "import.auto": "Sabay-sabay na ii-import ang bawat chat sa file. Hinahanap ng Parley ang pangalan mo sa bawat isa.",
  "import.source.whatsapp": "Piliin ang .zip o .txt na na-export mo",
  "import.source.telegram": "Piliin ang result.json na na-export mo",
  "chatBackup.downloaded": "Na-download",
  "chats.callLogKeep": "Panatilihin hanggang mabura",
  "chats.callLogKeepSub": "Mananatili ang mga tawag hanggang burahin mo ang mga ito.",
  "chats.callLogDay": "1 araw",
  "chats.callLogDaySub": "Binubura ang mga tawag pagkalipas ng isang araw.",
  "chats.callLogWeek": "1 linggo",
  "chats.callLogWeekSub": "Binubura ang mga tawag pagkalipas ng isang linggo.",
  "chats.callLogQuarter": "3 buwan",
  "chats.callLogQuarterSub": "Binubura ang mga tawag pagkalipas ng tatlong buwan.",
  "data.downloadAction": "I-download",
  "data.started": "Nagsimula ang pag-download",
  "data.preparing": "Inihahanda ang iyong download",
  "notify.status": "Status", // en
  "notify.statusSub": "Mga alerto kapag may bumanggit sa iyo sa status update",
  "notify.outgoingSound": "Tunog para sa mga papalabas na mensahe",
  "notify.outgoingSoundSub": "Pine-play ang tunog ng chat kapag nagpadala ka ng mensahe",
  "security.title": "Seguridad",
  "security.notify": "Mga notification sa seguridad",
  "appearance.themeAuto": "Awtomatiko",
  "appearance.themeNote": "Sinusunod ng Awtomatiko ang light o dark na setting ng telepono mo.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Makatanggap ng alerto sa iba mong device kapag nag-sign in ang account mo sa bagong lugar.",
  "security.alertTitle": "Bagong pag-sign in sa account mo",
  "security.alertBody": "{device}. Kung hindi ikaw ito, i-sign out ito sa Mga setting → Mga naka-link na device.",
  "strict.group": "Mahigpit na mode",
  "strict.title": "Mahigpit na mode",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Para sa sinumang maaaring targetin: mga mamamahayag, aktibista, pampublikong personalidad, o taong ginigipit.",
  "strict.onNote": "Hawak ang mga setting na binago nito habang naka-on ito. Ibabalik ang mga ito sa dati kapag in-off ito.",
  "strict.held": "Mahigpit na mode ang nagtatakda nito. I-off ito para mabago.",
  "strict.heldShort": "Naka-off habang naka-on ang mahigpit na mode",
  "strict.askTitle": "I-on ang mahigpit na mode?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Mananatiling naka-on ang mga notification sa seguridad",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "I-on",
  "strict.turnedOn": "Naka-on ang mahigpit na mode",
  "strict.turnedOff": "Naka-off ang mahigpit na mode. Naibalik ang mga setting mo sa dati.",
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};

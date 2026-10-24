import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fil: Translation<typeof en> = {
  "appLock.biometric": "I-unlock gamit ang fingerprint o mukha",
  "appLock.useBiometric": "Gamitin ang fingerprint o mukha",
  "appLock.biometricReason": "I-unlock ang Parley",
  "import.media.clear": "Burahin ang media",
  "import.media.clearTitle": "Burahin ang media sa lahat ng iyong device?",
  "import.media.clearText": "Mabubura sa lahat ng iyong device ang mga larawan, video, at file sa chat na ito. Mananatili ang mga mensahe.",
  "import.media.clearConfirm": "Burahin ang media",
  "import.media.cleared": "Nabura ang media",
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
  "import.files_one": "{count} file",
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
  "chats.showUpdates": "Ipakita ang mga Update",
  "chats.showUpdatesOn": "Lumalabas ang mga update sa iyong listahan ng chat",
  "chats.showUpdatesOff": "Nakatago ang mga update sa iyong listahan ng chat",
  "notify.testAlert": "Magpadala ng test alert",
  "notify.testAlertSub": "Magpapadala ng isa sa bawat isa sa iyong mga device",
  "notify.testAlertOff": "I-on muna ang mga alerto sa itaas",
  "notify.testAlertSend": "Ipadala",
  "notify.testSent": "Naipadala na ang test alert. Dapat itong dumating sa loob ng ilang segundo.",
  "notify.testNone": "Wala pang device na naka-set up para sa mga alerto.",
  "notify.testBody": "Gumagana ang mga alerto sa device na ito.",
  "privacy.messagesQuestion": "Sino ang maaaring mag-message sa iyo",
  "privacy.messagesNote": "Malalaman ng sinumang hindi ka maaaring i-message kapag sumubok siyang magsimula ng chat. Mananatiling bukas ang chat na ibinabahagi na ninyo.",
  "privacy.noMessagesSub": "Walang makakapagsimula ng chat sa iyo",
  "backup.sub": "Itago ang iyong mga mensahe sa file na ang passphrase mo lang ang makakabukas",
  "backup.saveTitle": "I-save ang backup",
  "backup.saveBody": "Isusulat ng Parley ang mga mensaheng nabasa na ng browser na ito sa isang file, at ie-encrypt ito gamit ang iyong passphrase. Hindi itinatago ng Parley ang file. Kapag nawala ang passphrase, hindi na mabubuksan ang backup.",
  "backup.passphrase": "Passphrase",
  "backup.again": "I-type ulit",
  "backup.save": "I-save ang backup",
  "backup.saving": "Ginagawa ang backup…",
  "backup.saved_one": "Na-save ang backup ng {count} mensahe.",
  "backup.saved_other": "Na-save ang backup ng {count} mensahe.",
  "backup.restoreTitle": "Ibalik ang backup",
  "backup.restoreBody": "Pumili ng backup file at ilagay ang passphrase nito. Babalik ang mga mensahe sa browser na ito, at mag-re-reload ang pahina.",
  "backup.file": "Backup file",
  "backup.restore": "Ibalik",
  "backup.restoring": "Ibinabalik…",
  "backup.restored_one": "Naibalik ang {count} mensahe. Nagre-reload…",
  "backup.restored_other": "Naibalik ang {count} mensahe. Nagre-reload…",
  back: "Bumalik sa mga setting",
  title: "Mga setting",
  "section.account": "Account",
  "section.privacy": "Privacy",
  "section.devices": "Mga naka-link na device",
  "section.chats": "Mga chat",
  "section.notifications": "Mga notification",
  "section.appearance": "Itsura",
  "section.accessibility": "Accessibility",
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
  "bump.open": "I-bump para magbahagi",
  "bump.title": "I-bump para magbahagi",
  "bump.listenTitle": "Pagdikitin ang mga telepono",
  "bump.timeout": "Walang telepono ang lumapit nang sapat",
  "bump.again": "Subukan ulit",
  "bump.desktop": "Gumagana ang bump sa pagitan ng dalawang telepono, na bukas ang Parley sa bawat isa",
  "bump.noSound": "Hindi kayang magbahagi sa pamamagitan ng tunog ang browser na ito",
  "bump.micOff": "Payagan ang mikropono para makapag-bump ang Parley",
  "bump.save": "I-save ang contact",
  "bump.notNow": "Hindi muna",
  "bump.saved": "Na-save sa iyong mga contact",
  "username.title": "Username",
  "username.changed": "Ang iyong username ay {handle} na ngayon.",
  "username.wait": "Kamakailan ninyong pinalitan ang username. Maaari ninyo itong palitan ulit sa {date}.",
  "username.invalid": "Gumamit ng 3 hanggang 24 na maliliit na letra, numero, tuldok o underscore.",
  "username.rules": "3 hanggang 24 na maliliit na letra, numero, tuldok o underscore. Maaari ninyong palitan ito minsan kada 14 na araw. Maaaring kunin ng sinuman ang dati ninyong username, at makikita ng mga nakakakilala sa inyo ang bago.",
  "username.change": "Palitan ang username",
  "phone.title": "Numero ng telepono",
  "phone.placeholder": "Opsyonal, hal. +61 400 000 000",
  "phone.hint": "Matatagpuan kayo ng mga tao sa pamamagitan ng numero kapag naghanap sila sa Parley. Hindi kailanman ipinapakita ang inyong numero sa resulta ng paghahanap.",
  "phone.save": "I-save ang numero",
  "phone.saved": "Na-save ang numero ng telepono",
  "phone.removed": "Inalis ang numero ng telepono",
  "password.title": "Password",
  "password.mismatch": "Hindi magkatugma ang mga bagong password.",
  "password.changed": "Napalitan na ang password. Na-sign out ang ibang device.",
  "password.current": "Kasalukuyang password",
  "password.newPlaceholder": "Bagong password ({min} karakter o higit pa)",
  "password.new": "Bagong password",
  "password.againPlaceholder": "I-type ulit ang bagong password",
  "password.confirm": "Kumpirmahin ang bagong password",
  "password.changing": "Pinapalitan…",
  "password.change": "Palitan ang password",
  "twoStep.title": "Two-step verification",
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
  "passkeys.defaultName": "Passkey",
  "twoStep.turnedOn": "Naka-on ang two-step verification",
  "twoStep.turnedOff": "Naka-off ang two-step verification",
  "twoStep.checking": "Sinusuri…",
  "twoStep.onText": "Naka-on. Kailangan ng code mula sa iyong authenticator app para mag-sign in.",
  "twoStep.yourPassword": "Iyong password",
  "twoStep.passwordLabel": "Password para i-off ang two-step",
  "twoStep.turnOff": "I-off",
  "twoStep.turnOffButton": "I-off ang two-step",
  "twoStep.setupText": "Idagdag ang key na ito sa authenticator app (Google Authenticator, 1Password, Authy), saka i-type ang anim na digit na code na lalabas.",
  "twoStep.copyKey": "Kopyahin ang setup key",
  "twoStep.keyCopied": "Nakopya na ang setup key",
  "twoStep.codePlaceholder": "6-digit na code",
  "twoStep.codeLabel": "Code mula sa iyong app",
  "twoStep.turnOn": "I-on",
  "twoStep.offText": "Naka-off. Magdagdag ng ikalawang hakbang para mag-sign in mula sa bagong device.",
  "twoStep.setUp": "I-set up",
  "recovery.title": "Recovery code",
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
  "data.preparing": "Inihahanda ang iyong download",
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
  "privacy.lastSeenNote": "Kapag pinili ninyo ang Walang sinuman, hindi rin ninyo makikita ang huling online ng ibang tao.",
  "privacy.photo": "Larawan sa profile",
  "privacy.photoQuestion": "Sino ang makakakita ng iyong larawan sa profile",
  "privacy.about": "Tungkol",
  "privacy.aboutQuestion": "Sino ang makakakita ng iyong linyang tungkol",
  "privacy.groups": "Mga grupo",
  "privacy.groupsQuestion": "Sino ang makakapagdagdag sa iyo sa mga grupo",
  "privacy.groupsNote": "Malalaman ng sinumang hindi ka maaaring idagdag, at maaari silang magpadala ng link para makasali.",
  "privacy.calls": "Mga tawag",
  "privacy.silenceCalls": "Patahimikin ang hindi kilalang tumatawag",
  "privacy.silenceCallsSub": "Hindi tutunog ang mga tawag mula sa mga taong wala sa iyong contact. Lalabas sila sa Mga Tawag bilang hindi nasagot.",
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
  "devices.browser": "Browser",
  "devices.unknownOs": "Hindi kilalang device",
  "timer.off": "Naka-off",
  "timer.offSub": "Mananatili ang mga mensahe hanggang may magbura nito",
  "timer.24h": "24 na oras",
  "timer.24hSub": "Mawawala ang mga mensahe pagkalipas ng isang araw",
  "timer.7d": "7 araw",
  "timer.7dSub": "Mawawala ang mga mensahe pagkalipas ng isang linggo",
  "timer.90d": "90 araw",
  "timer.90dSub": "Mawawala ang mga mensahe pagkalipas ng tatlong buwan",
  "chats.display": "Display",
  "chats.enterSends": "Nagpapadala ang Enter",
  "chats.enterSendsSub": "Sa desktop: nagpapadala ang Enter, nagdadagdag ng linya ang Shift+Enter",
  "chats.listOpensOn": "Bumubukas ang listahan ng chat sa",
  "chats.newChats": "Mga bagong chat",
  "chats.timer": "Default na mga mensaheng nawawala",
  "chats.timerOffSub": "Naka-off. Pinananatili ng mga bagong chat ang kanilang mga mensahe",
  "chats.timerOn": "Nagsisimula ang mga bagong chat sa {length}",
  "chats.timerOff": "Pinananatili ng mga bagong chat ang kanilang mga mensahe",
  "chats.timerNote": "Nalalapat sa mga chat na bago sa iyong listahan. Maaari pa ring baguhin ng bawat chat ang sarili nitong timer mula sa screen ng impormasyon nito.",
  "chats.archive": "Archive",
  "chats.keepArchived": "Panatilihing naka-archive ang mga chat",
  "chats.keepArchivedOn": "Hindi sila ibinabalik ng mga bagong mensahe",
  "chats.keepArchivedOff": "Ibinabalik sila ng mga bagong mensahe",
  "chats.links": "Mga link",
  "chats.linkPreviews": "Preview ng link",
  "chats.linkPreviewsOn": "Mga card para sa web link sa mga chat",
  "chats.linkPreviewsOff": "Walang card, at walang kinukuha para sa mga link na ipinapadala ninyo",
  "chats.voiceTranscripts": "Transcript ng voice message",
  "chats.voiceTranscriptsOn": "Makakakuha ng nakasulat na bersyon ang mga voice message, kasama nila itong ipapadala.",
  "chats.voiceTranscriptsOff": "Ipinapadala ang mga voice message nang walang nakasulat na bersyon.",
  "chats.voiceTranscriptsNote": "Ipinapadala ng Chrome at Edge ang audio sa kanilang speech service para isulat ito, kaya galing sa serbisyong iyon ang teksto. Walang ipinapadalang teksto ang ibang browser.",
  "chats.linkPreviewsNote": "Kapag nagpadala kayo ng link, kinukuha ng server ng Parley ang pahina nang isang beses para gawin ang card nito, kaya ang server ang nakikita ng site, hindi kayo. I-off ito at walang kukunin para sa mga link na ipinapadala ninyo.",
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
  "notify.blocked": "Naka-block sa site settings ng browser",
  "notify.closedUnsupported": "Hindi kayang magpakita ng alerto ng browser na ito kapag sarado ang Parley",
  "notify.messages": "Mga mensahe",
  "notify.messagesSub": "Mga bagong mensahe sa one-to-one na chat",
  "notify.groups": "Mga grupo",
  "notify.groupsSub": "Mga bagong mensahe sa mga grupo at announcement",
  "notify.calls": "Mga tawag",
  "notify.callsSub": "Mga papasok na voice at video call",
  "notify.previews": "Ipakita ang preview",
  "notify.previewsSub": "Teksto ng mensahe sa alerto",
  "notify.sounds": "Mga tunog",
  "notify.soundsSub": "Isang tunog sa bawat alerto",
  "notify.permGranted": "Naka-on habang bukas ang Parley sa ibang tab",
  "notify.permUnsupported": "Hindi suportado sa browser na ito",
  "notify.permDefault": "Payagan ang alerto na lumitaw kapag nasa ibang lugar ka",
  "notify.desktop": "Desktop alerts",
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
  "tone.pop": "Pop",
  "tone.popHint": "Mabilis na tumataas na tunog",
  "tone.chime": "Chime",
  "tone.chimeHint": "Tatlong tumataas na nota",
  "tone.drop": "Drop",
  "tone.dropHint": "Bumababang patak ng tubig",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Naka-save para sa iyong account",
  "storage.chats": "Mga chat",
  "storage.texts": "Mga text message",
  "storage.media": "Mga larawan, voice note at sticker",
  "storage.documents": "Mga dokumento",
  "storage.none": "Wala",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Mga status",
  "storage.statusesValue": "{mine} sa iyo · {others} mula sa iba",
  "storage.calls": "Mga entry sa talaan ng tawag",
  "storage.note": "Nasa server ng Parley ang iyong mga chat, kaya lumalabas ang mga ito sa bawat device na pinapasukan mo. Nawawala ang mga status pagkalipas ng 24 na oras. Sumusunod ang mga mensaheng nawawala sa setting ng bawat chat.",
  "storage.zipNote": "Ang ZIP ay naglalaman ng JSON file ng lahat ng nasa iyong account, at ang mga larawan, video, voice note at dokumentong nakikita mo. Burahin ang iyong account mula sa Account para alisin ang lahat.",
  "a11y.motion": "Galaw at contrast",
  "a11y.reduceMotion": "Bawasan ang galaw",
  "a11y.reduceMotionSub": "I-off ang karamihan ng animation",
  "a11y.highContrast": "Mataas na contrast",
  "a11y.highContrastSub": "Mas matibay na border at teksto",
  "a11y.textSize": "Laki ng teksto",
  "a11y.sizeDefault": "Default",
  "a11y.sizeLarger": "Mas malaki",
  "a11y.sizeLargest": "Pinakamalaki",
  "a11y.textNote": "Lumalaki ang teksto sa buong app.",
  "help.shortcutsSub": "Paghahanap, bagong chat, naka-archive, pagpapadala",
  "help.questions": "Mga karaniwang tanong",
  "help.q1": "Paano ko mahahanap ang isang tao?",
  "help.a1": "I-tap ang compose button sa Chats at maghanap gamit ang pangalan, username o numero ng telepono. Lalabas lang ang isang tao kung may Parley account siya.",
  "help.q2": "Paano ako gagawa ng grupo?",
  "help.a2": "I-tap ang compose button, piliin ang New group, pumili ng mga tao, saka bigyan ng pangalan.",
  "help.q3": "Ano ang mga community?",
  "help.a3": "May hawak na announcements channel ang isang community na ang mga admin lang ang nagpo-post, at anumang grupong sinimulan ng mga miyembro nito. Sumali sa isa mula sa Communities.",
  "help.q4": "Paano gumagana ang mga naka-schedule na tawag?",
  "help.q5": "Paano gumagana ang group call?",
  "help.q6": "Paano ko itatago ang isang chat?",
  "help.a6": "Buksan ang screen ng impormasyon nito at i-on ang Chat lock. Mapupunta ito sa Mga naka-lock na chat sa itaas ng Chats, na bumubukas gamit ang iyong PIN.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "Ang aking mga contact ay mga taong nakausap o natawagan ninyo. Walang makakakita nito ang mga taong na-block ninyo.",
  "privacy.everyoneSub": "Sinuman sa Parley",
  "privacy.contactsSub": "Mga taong nakausap o natawagan ninyo",
  "privacy.hiddenSub": "Nakatago sa lahat",
  "privacy.noAddSub": "Walang makakapagdagdag sa inyo",
  "privacy.photoNote": "Ang mga hindi makakakita ng inyong larawan ay makikita ang inyong inisyal.",
  "privacy.blockedTitle": "Naka-block",
  "privacy.blockedNote": "Hindi maaaring i-message o tawagan ninyo ng mga na-block na tao, at hindi nila makikita ang inyong huling online, larawan o tungkol.",
  "privacy.howToBlock": "Para i-block ang isang tao, buksan ang impormasyon ng kanilang chat.",
  "privacy.unblock": "I-unblock",
  "privacy.unblockName": "I-unblock si {name}",
  "notify.style": "Estilo ng alerto",
  "notify.reactions": "Mga reaksyon",
  "notify.reactionsSub": "Kapag may nag-react sa mensahe mo",
  "chats.callLog": "Kasaysayan ng tawag",
  "chats.callLogNote": "Nabubura ang mga log ng tawag na mas luma pa rito, gaya ng mga nawawalang mensahe. Nananatili ang missed call sa chat hanggang mawala ang mga mensahe nito.",
  "chats.callLogOff": "Itinatago ang kasaysayan ng tawag hanggang burahin ito",
  "chats.callLogOn": "Nabubura ang mga log ng tawag pagkalipas ng {length}",
  "chats.fullQuality": "Magpadala ng mga larawan sa buong kalidad",
  "chats.fullQualitySub": "Pinananatili ng mga larawan ang laki at detalye nila",
  "appLock.title": "App lock",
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
  "clockOff": "{minutes} minuto ang mali ng orasan ng device mo, kaya maaaring mali ang mga oras sa mga mensaheng ipinapadala mo. I-on ang awtomatikong petsa at oras sa mga setting ng device mo.",
  "home.invite": "Mag-imbita ng kaibigan",
  "home.inviteSub": "Ipadala sa isang tao ang link ng Parley",
  "home.inviteText": "Sumali ka sa akin sa Parley",
  "help.feedbackSub": "Sabihin sa team kung ano ang gumagana at ano ang hindi",
  "help.privacy": "Patakaran sa privacy",
  "help.privacySub": "Paano hinahawakan ng Parley ang iyong data",
  "storage.sent": "Naipadala",
  "storage.received": "Natanggap",
  "storage.mediaSent": "Mga larawan, video, voice note, at file na naipadala",
  "storage.mediaReceived": "Mga larawan, video, voice note, at file na natanggap",
  "storage.lessData": "Gumamit ng mas kaunting data sa mga tawag",
  "storage.lessDataOn": "Mas mababang kalidad, mas kaunting data",
  "storage.lessDataOff": "Buong kalidad",
  "storage.lessDataNote": "Binabawasan ang kalidad ng larawan at tunog ng mga tawag para gumamit ng mas kaunting mobile data. Magsisimula sa susunod mong tawag.",
  "storage.usage": "Paggamit ng network",
  "storage.usageNote": "Ang naipadala at natanggap ng browser na ito mula {date}. Hindi kasama sa bilang ang mga tawag: direktang dumadaan sa pagitan ng mga device ang tunog at larawan nito.",
  "storage.resetUsage": "I-reset ang bilang",
  "privacy.protectIp": "Protektahan ang IP address sa mga tawag",
  "privacy.protectIpSub": "Dumadaan ang iyong mga tawag sa relay ng Parley, kaya hindi makikita ng mga tinatawagan mo ang iyong IP address. Maaaring bahagyang bumaba ang kalidad ng tawag.",
  "privacy.cameraEffects": "Payagan ang mga effect ng camera",
  "privacy.cameraEffectsSub": "Mga filter at background para sa iyong camera sa mga video call. Kapag naka-off, nakatago ang button ng mga effect.",
  "privacy.callFiltering": "Mga tawag mula sa hindi kilalang tao",
  "privacy.callFilteringNote": "Ang hindi kilalang tao ay mga taong wala sa iyong mga contact. Laging tumutunog ang mga tawag mula sa iyong mga contact.",
  "privacy.filterNever": "Mag-ring gaya ng dati",
  "privacy.filterNeverSub": "Tutunog ang tawag ng sinumang maaaring tumawag sa iyo.",
  "privacy.filterAsk": "Itanong kung bakit sila tumatawag",
  "privacy.filterAskSub": "Hihilingin sa kanilang sabihin kung sino sila at bakit sila tumatawag. Makikita mo ang kanilang mga salita habang nagri-ring, at ikaw ang magpapasya kung sasagutin.",
  "help.setupSub": "Ang iyong pangalan at larawan, mga chat na ii-import, at mga alerto",
  "help.a4": "Buksan ang Mga Tawag at i-tap ang Mag-iskedyul, o i-tap ang Mag-iskedyul sa impormasyon ng isang tao. Pumili kung sino, araw at oras. Ipapaalala ito sa iyo ng Parley limang minuto bago, at magsisimula ang tawag mula sa card nito sa ilalim ng Paparating.",
  "help.a5": "I-tap ang call button sa isang grupo. Nagri-ring ang voice o video call sa lahat ng nasa grupo na libre; walang nire-ring ang voice chat at sasali ang iba kung kailan nila gusto. Puwedeng sumali ang sinuman sa grupo sa kasalukuyang tawag mula sa banner sa itaas ng chat. Hanggang 16 na tao.",
  "locked.note": "Itinatago ng Chat lock ang mga chat sa iyong mga screen, at walang pangalan o teksto ang mga alerto nito. Naka-end-to-end encrypt ang mga naka-lock na chat gaya ng iba pang chat; itinatago lang sila ng PIN sa device na ito.",
  "qr.open": "QR code",
  "qr.title": "QR code",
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
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they go: standard or HD, as Your data → Media upload quality says. On, they go up as they were taken, which takes more data. Documents always go up as they are.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Media that waits shows a small blurred picture and its size; tap it to download. Most computers don’t tell the browser which network they’re on, so Parley counts them as Wi-Fi, and no browser can tell when a phone is roaming.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Your chats and their files stay on Parley’s server, sealed so only the people in each chat can open them. Deleting here frees space on this device only: a file downloads again when you open it.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Photos, videos, voice messages and documents you open are kept on this device, so they never download twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stickers and GIFs show a still picture, video messages don’t play by themselves, most motion stops and surfaces are drawn solid instead of blurred, so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
};

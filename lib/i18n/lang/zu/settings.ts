import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const zu: Translation<typeof en> = {
  "appLock.biometric": "Vula ngesigxivizo somunwe noma ngobuso",
  "appLock.useBiometric": "Sebenzisa isigxivizo somunwe noma ubuso",
  "appLock.biometricReason": "Vula i-Parley",
  "import.media.clear": "Sula imidiya",
  "import.media.clearTitle": "Sula imidiya kuzo zonke izinsiza zakho?",
  "import.media.clearText": "Izithombe, amavidiyo namafayela alolu xhumano zizosuswa kuzo zonke izinsiza zakho. Imiyalezo izohlala.",
  "import.media.clearConfirm": "Sula imidiya",
  "import.media.cleared": "Imidiya isusiwe",
  "import.contacts.title": "Oxhumana ngefayela",
  "import.contacts.text": "Sebenzisa ifayela loxhumana (.vcf) elivela efonini yakho, ku-iCloud noma ku-Google Contacts.",
  "import.contacts.choose": "Khetha ifayela loxhumana",
  "import.contacts.count_one": "{count} uxhumana onenombolo",
  "import.contacts.count_other": "{count} oxhumana abanenombolo",
  "import.contacts.find": "Thola ku-Parley",
  "import.contacts.error": "Kulelifayela alikho oxhumana abanenombolo.",
  "import.row.title": "Ngenisa izingxoxo",
  "import.row.sub": "Letha izingxoxo ezivela ku-WhatsApp noma ku-Telegram",
  "import.title": "Izingxoxo ezingeniswe",
  "import.empty.title": "Azikho izingxoxo ezingeniswe",
  "import.empty.text": "Izingxoxo ozilethayo zifihliwe ngokuphela kuya kokuphela. Zibonakala kuzo zonke izinsiza zakho, futhi i-Parley ayikwazi ukuzifunda.",
  "import.count_one": "umlayezo {count}",
  "import.count_other": "imilayezo {count}",
  "import.files_one": "ifayela {count}",
  "import.files_other": "amafayela {count}",
  "import.choose": "Khetha ifayela",
  "import.another": "Khetha elinye ifayela",
  "import.reading": "Ifayela liyafundwa…",
  "import.review.title": "Khetha okuzongeniswa",
  "import.review.text": "Phawula izingxoxo ofuna ukuzingenisa. Bese ukhetha igama lakho kwingxoxo ngayinye.",
  "import.review.me": "Yiliphi igama elingelakho?",
  "import.review.notSure": "Angiqinisekile",
  "import.review.import_one": "Ngenisa ingxoxo engu-{count}",
  "import.review.import_other": "Ngenisa izingxoxo ezingu-{count}",
  "import.review.none": "Khetha ingxoxo",
  "import.saving": "Iyangenisa… {done} kwangu-{total}",
  "import.done.title": "Izingxoxo zingeniswe",
  "import.done.text": "Zisekhona manje, futhi ziyafika kwezinye izinsiza zakho uma zivumelanisa.",
  "import.missing_one": "Ifayela elingu-{count} alikho ekuthumeleni, ngakho alikwazi ukuboniswa.",
  "import.missing_other": "Amafayela angu-{count} awekho ekuthumeleni, ngakho awakwazi ukuboniswa.",
  "import.error.notExport": "Lokhu akusikho ukuthumela okuvela ku-WhatsApp noma ku-Telegram.",
  "import.error.read": "I-Parley ayikwazanga ukufunda leli fayela.",
  "import.viewer.note": "Zifihliwe ngokuphela kuya kokuphela. I-Parley ayikwazi ukufunda lezi zingxoxo, futhi zibonakala kuzo zonke izinsiza zakho.",
  "import.syncing": "Iyathunyelwa kwezinye izinsiza zakho…",
  "import.media.missing": "Akukho ekuthumeleni",
  "import.media.open": "Vula",
  "import.remove": "Susa ingxoxo",
  "import.remove.title": "Susa lengxoxo?",
  "import.remove.text": "Izosuswa kule nsiza nakwezinye izinsiza zakho. Ifayela lakho lokuthumela angashintshi.",
  "import.remove.confirm": "Susa",
  "import.how.title": "Indlela yokuthumela",
  "import.how.whatsapp": "Ku-WhatsApp, vula ingxoxo bese ukhetha Export chat. Khetha Include media ukuze uletha izithombe namanothi omsindo, bese ulondoloza ifayela.",
  "import.how.telegram": "Ku-Telegram Desktop, khetha Export chat history bese ukhetha JSON. Bese ukhetha leli fayela lapha.",
  "chats.showUpdates": "Bonisa izibuyekezo",
  "chats.showUpdatesOn": "Izibuyekezo zivela ohlwini lwakho lwezingxoxo",
  "chats.showUpdatesOff": "Izibuyekezo zifihliwe ohlwini lwakho lwezingxoxo",
  "notify.testAlert": "Thumela isexwayiso sokuhlola",
  "notify.testAlertSub": "Ithunyelwa eyodwa kwidivayisi ngayinye yakho",
  "notify.testAlertOff": "Vula kuqala izexwayiso ezingenhla",
  "notify.testAlertSend": "Thumela",
  "notify.testSent": "Isexwayiso sokuhlola sithunyelwe. Kufanele sifike emasekhondeni ambalwa.",
  "notify.testNone": "Asikho idivayisi esethelwe izexwayiso okwamanje.",
  "notify.testBody": "Izexwayiso ziyasebenza kule divayisi.",
  "privacy.messagesQuestion": "Ubani ongakuthumelela imilayezo",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Akekho ongaqala ingxoxo nawe",
  "backup.sub": "Gcina imilayezo yakho kwifayela elivulwa iphasiphrezi yakho kuphela",
  "backup.saveTitle": "Gcina ikhophi yokugcina",
  "backup.saveBody": "I-Parley ibhala imilayezo esiphequluli sale sisebenzi esiyifundile ibe yifayela elilodwa, bese iyibetha ngephasiphrezi yakho. I-Parley ayigcini leli fayela. Uma ulahlekelwa yiphasiphrezi, ikhophi ayikwazi ukuvulwa.",
  "backup.passphrase": "Iphasiphrezi",
  "backup.again": "Yithayipha futhi",
  "backup.save": "Gcina ikhophi",
  "backup.saving": "Iyenza ikhophi…",
  "backup.saved_one": "Igcinwe ikhophi yomlayezo ongu-{count}.",
  "backup.saved_other": "Igcinwe ikhophi yemilayezo engu-{count}.",
  "backup.restoreTitle": "Buyisela ikhophi yokugcina",
  "backup.restoreBody": "Khetha ifayela lekhophi bese ufaka iphasiphrezi yalo. Imilayezo ibuya kulesi siphequluli, nekhasi liyalayisha kabusha.",
  "backup.file": "Ifayela lekhophi",
  "backup.restore": "Buyisela",
  "backup.restoring": "Iyabuyisela…",
  "backup.restored_one": "Ibuyisele umlayezo ongu-{count}. Iyalayisha kabusha…",
  "backup.restored_other": "Ibuyisele imilayezo engu-{count}. Iyalayisha kabusha…",
  back: "Buyela kuzilungiselelo",
  title: "Izilungiselelo",
  "section.account": "I-akhawunti",
  "section.privacy": "Ubumfihlo",
  "section.devices": "Amadivayisi axhunyiwe",
  "section.chats": "Izingxoxo",
  "section.notifications": "Izaziso",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Ukufinyeleleka",
  "section.storage": "Idatha yakho",
  "section.help": "Usizo nolwazi",
  "section.notFound": "Akutholakali",
  "section.missing": "Leli khasi lezilungiselelo alikho.",
  "appearance.theme": "Itimu",
  "appearance.themeLight": "Ukukhanya",
  "appearance.themeDark": "Ubumnyama",
  "appearance.languageHint": "Imenyu namalebula kushintsha ngesikhashana. Imilayezo ihlala ngolimi obhalwe ngalo.",
  "home.aboutEmpty": "Engeza umugqa wemayelana",
  "home.accountSub": "Isithombe, igama, igama lomsebenzisi, inombolo yefoni, iphasiwedi, idatha yakho",
  "home.privacySub": "Ukubonwa kokugcina, isithombe, okuthi mayelana, amaqembu, isimo, izinkomba zokufunda, abantu abavinjiwe",
  "home.devicesSub": "Lapho usungene khona, xhuma idivayisi entsha",
  "home.chatsSub": "Izingxoxo ezintsha, ukugcina, imidiya, izingxoxo ezikhiyiwe",
  "home.notificationsSub": "Imilayezo, amaqembu, amakholi, ithoni yomlayezo",
  "home.accessibilitySub": "Ukunyakaza, usayizi wombhalo, ukuqhathanisa",
  "home.helpSub": "Imibuzo, izinqamuleli zekhibhodi, okungakenziwa yi-Parley okwamanje",
  "home.signOut": "Phuma",
  "home.signingOut": "Iyaphuma…",
  "home.signOutTitle": "Phuma ku-Parley?",
  "home.signOutBody": "Lesi siphequluli sizokhohlwa izingxoxo zakho nokhiye. Ungangena futhi noma nini.",
  "home.signOutAction": "Phuma",
  "home.signedInAs": "Ungene njenge-{handle}",
  "account.photoUpdated": "Isithombe sephrofayili sibuyekeziwe",
  "account.photoRemoved": "Isithombe sephrofayili sisusiwe",
  "account.name": "Igama",
  "account.about": "Mayelana",
  "account.saveProfile": "Gcina iphrofayili",
  "account.profileSaved": "Iphrofayili igciniwe",
  "account.saving": "Iyagcina…",
  "profile.editName": "Hlela igama",
  "profile.editAbout": "Hlela okuthi mayelana",
  "profile.addAbout": "Engeza umugqa ngawe",
  "profile.hint": "Thepha igama lakho, umugqa wakho noma ibhena lakho ukuze uyishintshe.",
  "profile.bannerUpdated": "Ibhena libuyekeziwe",
  "profile.bannerRemoved": "Ibhena lisusiwe",
  "bump.open": "Shaya ukuze wabelane",
  "bump.title": "Shaya ukuze wabelane",
  "bump.listenTitle": "Thinta amafoni ndawonye",
  "bump.timeout": "Akekho ufoni osondele ngokwanele",
  "bump.again": "Zama futhi",
  "bump.noSound": "Lesi siphequluli asikwazi ukwabelana ngomsindo",
  "bump.micOff": "Vumela imakrofoni ukuze i-Parley ishaye",
  "bump.save": "Gcina oxhumana naye",
  "bump.notNow": "Hhayi manje",
  "bump.saved": "Kugcinwe kuoxhumana nabo",
  "username.title": "Igama lomsebenzisi",
  "username.changed": "Igama lakho lomsebenzisi manje ngu-{handle}",
  "username.wait": "Ushintshe igama lakho lomsebenzisi kamuva nje. Ungalishintsha futhi ngomhla ka-{date}.",
  "username.invalid": "Sebenzisa izinhlamvu ezincane ezingu-3 kuya kwezingu-24, izinombolo, amachashazi noma amabha aphansi.",
  "username.rules": "Izinhlamvu ezincane ezingu-3 kuya kwezingu-24, izinombolo, amachashazi noma amabha aphansi. Ungalishintsha kanye kuzo zonke izinsuku ezingu-14.",
  "username.change": "Shintsha igama lomsebenzisi",
  "phone.title": "Inombolo yefoni",
  "phone.placeholder": "Ayidingekile, isb. +61 400 000 000",
  "phone.hint": "Abantu bangakuthola ngenombolo uma besesha ku-Parley. Inombolo yakho ayikaze iboniswe muntu emiphumeleni yokusesha.",
  "phone.save": "Gcina inombolo",
  "phone.saved": "Inombolo yefoni igciniwe",
  "phone.removed": "Inombolo yefoni isusiwe",
  "password.title": "Iphasiwedi",
  "password.mismatch": "Amaphasiwedi amasha awafani.",
  "password.changed": "Iphasiwedi ishintshiwe. Amanye amadivayisi aphumile.",
  "password.current": "Iphasiwedi yamanje",
  "password.newPlaceholder": "Iphasiwedi entsha (izinhlamvu ezingu-{min} noma ngaphezulu)",
  "password.new": "Iphasiwedi entsha",
  "password.againPlaceholder": "Thayipha iphasiwedi entsha futhi",
  "password.confirm": "Qinisekisa iphasiwedi entsha",
  "password.changing": "Iyashintsha…",
  "password.change": "Shintsha iphasiwedi",
  "twoStep.title": "Ukuqinisekisa ngezinyathelo ezimbili",
  "passkeys.title": "Ama-passkey",
  "passkeys.intro": "Ngena ngesigxivizo somunwe wakho, ubuso noma ukukhiya kwesikrini esikhundleni sephasiwedi yakho.",
  "passkeys.none": "Azikho ama-passkey okwamanje.",
  "passkeys.addedOn": "Yengezwe ngo-{date}",
  "passkeys.lastUsed": "Isisetshenziswe ekugcineni ngo-{date}",
  "passkeys.neverUsed": "Akukasetshenziswa",
  "passkeys.namePlaceholder": "Qamba le passkey",
  "passkeys.add": "Engeza i-passkey",
  "passkeys.remove": "Susa",
  "passkeys.removeTitle": "Susa le passkey?",
  "passkeys.removeText": "Ngeke usakwazi ukungena ngayo.",
  "passkeys.removed": "I-passkey isusiwe",
  "passkeys.added": "I-passkey yengeziwe",
  "passkeys.unsupported": "Lesi siphequluli asikwazi ukusebenzisa ama-passkey.",
  "passkeys.defaultName": "I-passkey",
  "twoStep.turnedOn": "Ukuqinisekisa ngezinyathelo ezimbili kuvuliwe",
  "twoStep.turnedOff": "Ukuqinisekisa ngezinyathelo ezimbili kuvaliwe",
  "twoStep.checking": "Iyahlola…",
  "twoStep.onText": "Kuvuliwe. Ukungena kudinga ikhodi evela ku-app yakho ye-authenticator.",
  "twoStep.yourPassword": "Iphasiwedi yakho",
  "twoStep.passwordLabel": "Iphasiwedi ukuvala ukuqinisekisa ngezinyathelo ezimbili",
  "twoStep.turnOff": "Vala",
  "twoStep.turnOffButton": "Vala ukuqinisekisa ngezinyathelo ezimbili",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Kopisha ukhiye wokusetha",
  "twoStep.keyCopied": "Ukhiye wokusetha ukopishiwe",
  "twoStep.codePlaceholder": "Ikhodi yamadijithi ayisithupha",
  "twoStep.codeLabel": "Ikhodi evela ku-app yakho",
  "twoStep.turnOn": "Vula",
  "twoStep.offText": "Kuvaliwe. Engeza isinyathelo besibili ukuze ungene kusuka kwidivayisi entsha.",
  "twoStep.setUp": "Setha",
  "recovery.title": "Ikhodi yokubuyisa",
  "recovery.created": "Kwenziwe ikhodi entsha yokubuyisa. Eyakudala ayiseyasebenza.",
  "recovery.text": "Sebenzisa le khodi negama lakho lomsebenzisi ukusetha kabusha iphasiwedi elibaliwe. Ukwenza ikhodi entsha kwenza eyakudala iyeke ukusebenza.",
  "recovery.passwordLabel": "Iphasiwedi yokwenza ikhodi entsha yokubuyisa",
  "recovery.createCode": "Yenza ikhodi entsha",
  "recovery.createNew": "Yenza ikhodi entsha yokubuyisa",
  "recovery.sheetTitle": "Ikhodi yakho entsha yokubuyisa",
  "recovery.sheetText": "Ibhale phansi bese uyigcina endaweni ephephile. Ngeke iphinde iboniswe.",
  "recovery.saved": "Sekuyigcinile",
  "data.download": "Landa idatha yami",
  "data.downloadSub": "I-ZIP yezingxoxo zakho, amakholi, izimo, izilungiselelo nemidiya",
  "deleteAccount.row": "Susa i-akhawunti",
  "deleteAccount.rowSub": "Isusa iphrofayili yakho, izingxoxo oqale zona nedatha yakho",
  "deleteAccount.title": "Susa i-akhawunti yakho?",
  "deleteAccount.body": "Lokhu akukwazi ukuhlehliswa. Uyashiya wonke amaqembu, imilayezo yakho isuswa ezingxoxweni zakho, nabakwaziyo babona “I-akhawunti esusiwe” lapho ubukhona khona.",
  "deleteAccount.name": "I-akhawunti esusiwe",
  "deleteAccount.passwordLabel": "Iphasiwedi yokususa i-akhawunti",
  "deleteAccount.keep": "Gcina i-akhawunti",
  "deleteAccount.deleting": "Iyasusa…",
  "visibility.everyone": "Wonke umuntu",
  "visibility.contacts": "Oxhumana nabo",
  "visibility.nobody": "Akekho",
  "privacy.lastSeen": "Ukubonwa ku-inthanethi ekugcineni",
  "privacy.lastSeenQuestion": "Ubani ongabona ukuthi ubonwe nini ku-inthanethi ekugcineni",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Isithombe sephrofayili",
  "privacy.photoQuestion": "Ubani ongabona isithombe sephrofayili yakho",
  "privacy.about": "Mayelana",
  "privacy.aboutQuestion": "Ubani ongabona umugqa wakho wemayelana",
  "privacy.groups": "Amaqembu",
  "privacy.groupsQuestion": "Ubani ongakwengeza emaqenjini",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Amakholi",
  "privacy.silenceCalls": "Thulisa abashayeli abangaziwa",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Imilayezo",
  "privacy.readReceipts": "Izinkomba zokufunda",
  "privacy.readReceiptsSub": "Amatiki aluhlaza lapho ufundile umlayezo",
  "privacy.typing": "Isikhombisi sokubhala",
  "privacy.typingSub": "Vumela abantu bakubone lapho ubhala khona",
  "privacy.blocked": "Ovinjiwe ({count})",
  "privacy.noneBlocked": "Akekho ovinjiwe",
  "privacy.unknownPerson": "Umuntu ongaziwa",
  "privacy.unblocked": "Ukuvinjelwa kususiwe",
  "devices.title": "Sebenzisa i-Parley kwesinye isiphequluli",
  "devices.text": "Bonisa ikhodi lapha, bese uyiskena noma uyithayipha lapho, bese uyivumela. Akudingeki iphasiwedi kwisiphequluli esisha.",
  "devices.signedIn": "Ungene ngemvume",
  "devices.thisDevice": "{device} · le divayisi",
  "devices.activeNow": "Isebenza manje · kusukela ngo-{since}",
  "devices.lastActive": "Isebenze ekugcineni {when} · kusukela ngo-{since}",
  "devices.signOut": "Phuma ku-{device}",
  "devices.signedOut": "Uphume kuleyo divayisi",
  "devices.othersTitle": "Phuma kwamanye amadivayisi?",
  "devices.othersBody": "Kuyo yonke indawo ngaphandle kwale divayisi, kuzodingeka ungene futhi.",
  "devices.othersAction": "Phuma kwabanye",
  "devices.othersDone": "Amanye amadivayisi aphume",
  "devices.signOutAll": "Phuma kuwo wonke amanye amadivayisi",
  "devices.label": "{browser} ku-{os}",
  "devices.browser": "Isiphequluli",
  "devices.unknownOs": "Idivayisi engaziwa",
  "timer.off": "Kuvaliwe",
  "timer.offSub": "Imilayezo ihlala uze umuntu ayisuse",
  "timer.24h": "Amahora angu-24",
  "timer.24hSub": "Imilayezo inyamalala ngemva kosuku",
  "timer.7d": "Izinsuku ezingu-7",
  "timer.7dSub": "Imilayezo inyamalala ngemva kwesonto",
  "timer.90d": "Izinsuku ezingu-90",
  "timer.90dSub": "Imilayezo inyamalala ngemva kwezinyanga ezintathu",
  "chats.display": "Ukubonisa",
  "chats.enterSends": "Enter ithumela",
  "chats.enterSendsSub": "Ekhompyutheni: Enter ithumela, Shift+Enter yengeza umugqa",
  "chats.listOpensOn": "Uhlu lwezingxoxo luvula ku",
  "chats.newChats": "Izingxoxo ezintsha",
  "chats.timer": "Imilayezo enyamalalayo ezenzakalelayo",
  "chats.timerOffSub": "Kuvaliwe. Izingxoxo ezintsha zigcina imilayezo yazo",
  "chats.timerOn": "Izingxoxo ezintsha ziqala ngo-{length}",
  "chats.timerOff": "Izingxoxo ezintsha zigcina imilayezo yazo",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Ukugcina",
  "chats.keepArchived": "Gcina izingxoxo zigciniwe",
  "chats.keepArchivedOn": "Imilayezo emisha ayiziveli",
  "chats.keepArchivedOff": "Imilayezo emisha iyazibuyisela",
  "chats.links": "Amaxhumanisi",
  "chats.linkPreviews": "Ukubukwa kwamaxhumanisi",
  "chats.linkPreviewsOn": "Amakhadi amaxhumanisi ewebhu engxoxweni",
  "chats.linkPreviewsOff": "Akukho makhadi, nalutho oluthathwa kumaxhumanisi othumela",
  "chats.voiceTranscripts": "Imibhalo yemilayezo yezwi",
  "chats.voiceTranscriptsOn": "Imilayezo yezwi ithola inguqulo ebhaliwe, ithunyelwa nayo.",
  "chats.voiceTranscriptsOff": "Imilayezo yezwi ithunyelwa ngaphandle kwenguqulo ebhaliwe.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Umlando",
  "chats.clearAll": "Sula zonke izingxoxo",
  "chats.clearAllSub": "Ihlanza zonke izingxoxo. Izingxoxo zihlala ohlwini lwakho.",
  "chats.clearAllTitle": "Sula zonke izingxoxo?",
  "chats.clearAllBody": "Yonke imilayezo isuswa ezingxoxweni zakho. Amaqembu nooxhumana nabo bayahlala.",
  "chats.clearAllAction": "Sula konke",
  "chats.cleared": "Zonke izingxoxo zisuliwe",
  "locked.count_one": "Ingxoxo engu-{count}, ivulwa nge-PIN yakho",
  "locked.count_other": "Izingxoxo ezingu-{count}, zivulwa nge-PIN yakho",
  "locked.none": "Akukho ekhiyiwe manje",
  "locked.start": "Khiya ingxoxo kusuka kuskrini solwazi lwayo ukuze uqale",
  "locked.show": "Bonisa ohlwini lwezingxoxo",
  "locked.showOn": "Umugqa ophezulu wezingxoxo",
  "locked.showOff": "Zivule kusuka lapha kuphela",
  "locked.showLabel": "Bonisa izingxoxo ezikhiyiwe ohlwini lwezingxoxo",
  "locked.changePin": "Shintsha i-PIN",
  "locked.changePinSub": "I-PIN evula zonke izingxoxo ezikhiyiwe",
  "locked.turnOff": "Vala ukukhiya kwengxoxo",
  "locked.turnOffSub": "Ivula zonke izingxoxo futhi ikhohlwe i-PIN",
  "locked.currentPin": "Faka i-PIN yakho yamanje",
  "locked.currentPinHint": "Leyo oyisebenzisayo ukuvula izingxoxo ezikhiyiwe.",
  "locked.newPin": "Khetha i-PIN entsha",
  "locked.newPinHint": "Amadijithi angu-4 kuya kwangu-6.",
  "locked.newPinAgain": "Thayipha i-PIN entsha futhi",
  "locked.pinChanged": "I-PIN ishintshiwe",
  "locked.turnOffHint": "Zonke izingxoxo ezikhiyiwe ziyabuya ohlwini lwezingxoxo, futhi i-PIN iyakhohlwa.",
  "locked.turnedOff": "Ukukhiya kwengxoxo kuvaliwe. Izingxoxo ezikhiyiwe sezibuyile ohlwini lwezingxoxo.",
  "notify.desktopOn": "Izaziso zekhompyutha ziyavulwa",
  "notify.stayOff": "Izaziso zihlala zivaliwe",
  "notify.pushOn": "Izaziso ziyavulwa kulesi siphequluli",
  "notify.pushOff": "Izaziso zivaliwe kulesi siphequluli",
  "notify.closedOn": "Kuvuliwe kulesi siphequluli, nangesikhathi i-Parley ivaliwe",
  "notify.closedOff": "Thola imilayezo namakholi kulesi siphequluli lapho i-Parley ivaliwe",
  "notify.blocked": "Ivinjelwe ezilungiselelweni zesayithi lesiphequluli sakho",
  "notify.closedUnsupported": "Lesi siphequluli asikwazi ukukhombisa izaziso ngenkathi i-Parley ivaliwe",
  "notify.messages": "Imilayezo",
  "notify.messagesSub": "Imilayezo emisha engxoxweni yabantu ababili",
  "notify.groups": "Amaqembu",
  "notify.groupsSub": "Imilayezo emisha emaqenjini nasezimemezelweni",
  "notify.calls": "Amakholi",
  "notify.callsSub": "Amakholi ezwi namavidiyo angenayo",
  "notify.previews": "Bonisa okubukwayo",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Imisindo",
  "notify.soundsSub": "Umsindo ngesexwayiso ngasinye",
  "notify.permGranted": "Kuvuliwe ngenkathi i-Parley ivulekile kwenye ithebhu",
  "notify.permUnsupported": "Akusekelwa kulesi siphequluli",
  "notify.permDefault": "Vumela izexwayiso zivele uma usekwenye indawo",
  "notify.desktop": "Izaziso zekhompyutha",
  "notify.allow": "Vumela",
  "notify.on": "Kuvuliwe",
  "notify.off": "Kuvaliwe",
  "notify.closed": "Izaziso lapho i-Parley ivaliwe",
  "notify.sendFor": "Ngithumelele izaziso ngalokhu",
  "notify.tone": "Ithoni yomlayezo",
  "notify.play": "Dlala {tone}",
  "notify.toneOn": "Idlala lapho umlayezo ufika ngenkathi i-Parley ivulekile, ngaphandle uma leyo ngxoxo ikhona esikrinini noma ithuliswe.",
  "notify.toneOff": "Imisindo ivaliwe, ngakho imilayezo ifika ngokuthula. Vula Imisindo ngenhla ukuze uzwe le thoni.",
  "notify.footer": "Izaziso zekhompyutha zivela ngenkathi i-Parley ivulekile ethebhini engemuva. Izaziso lapho i-Parley ivaliwe zisethwa ngesiphequluli ngasinye. Ku-iPhone ne-iPad, engeza i-Parley kusikrini sakho sokuqala kuqala, bese uyivula khona.",
  "tone.glass": "Ingilazi",
  "tone.glassHint": "Ukushaya okubili okukhanyayo",
  "tone.pop": "Pop",
  "tone.popHint": "Umsindo osheshayo ophakamayo",
  "tone.chime": "Ichime",
  "tone.chimeHint": "Amanothi amathathu akhuphukayo",
  "tone.drop": "Iconsi",
  "tone.dropHint": "Iconsi lamanzi elehlayo",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Kugcinelwe i-akhawunti yakho",
  "storage.chats": "Izingxoxo",
  "storage.texts": "Imilayezo yombhalo",
  "storage.media": "Izithombe, amanothi ezwi nezitika",
  "storage.documents": "Amadokhumenti",
  "storage.none": "Lutho",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Izimo",
  "storage.statusesValue": "{mine} zakho · {others} zabanye",
  "storage.calls": "Okungeniswe kulogu yamakholi",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Ukunyakaza nokuqhathanisa",
  "a11y.reduceMotion": "Nciphisa ukunyakaza",
  "a11y.reduceMotionSub": "Vala izithombe eziningi ezinyakazayo",
  "a11y.highContrast": "Ukuqhathanisa okuphezulu",
  "a11y.highContrastSub": "Imingcele nombhalo okuqinile",
  "a11y.textSize": "Usayizi wombhalo",
  "a11y.sizeDefault": "Okuzenzakalelayo",
  "a11y.sizeLarger": "Okukhulu",
  "a11y.sizeLargest": "Okukhulu kakhulu",
  "a11y.textNote": "Umbhalo ukhula kuyo yonke i-app.",
  "help.shortcutsSub": "Ukusesha, ingxoxo entsha, egcinwe, nokuthumela",
  "help.questions": "Imibuzo ejwayelekile",
  "help.q1": "Ngithola kanjani umuntu?",
  "help.a1": "Thepha inkinobho yokubhala ezingxoxweni bese usesha ngegama, igama lomsebenzisi noma inombolo yefoni. Umuntu uvela kuphela uma enawo i-akhawunti ye-Parley.",
  "help.q2": "Ngiqala kanjani iqembu?",
  "help.a2": "Thepha inkinobho yokubhala, khetha Iqembu elisha, khetha abantu, bese uliqamba.",
  "help.q3": "Imiphakathi iyini?",
  "help.a3": "Umphakathi unechaneli yezimemezelo abaphathi bawo kuphela ababhala kuyo, namanoma yiphi amaqembu amalungu awo aqala. Joyina enye kusuka ku-Imiphakathi.",
  "help.q4": "Amakholi ahlelwe asebenza kanjani?",
  "help.q5": "Amakholi eqembu asebenza kanjani?",
  "help.q6": "Ngifihla kanjani ingxoxo?",
  "help.a6": "Vula iskrini solwazi lwayo bese uvula Ukukhiya kwengxoxo. Iya ku-Izingxoxo ezikhiyiwe phezulu kohlu lwezingxoxo, ivulwa nge-PIN yakho.",
  "help.version": "I-Parley {version}",
  "home.pick": "Khetha isigaba ukuze ubone futhi ushintshe izilungiselelo zaso.",
  "chats.theme": "Itimu yengxoxo",
  "wallpaper.plain": "Okulula",
  "wallpaper.photo": "Isithombe sakho",
  "wallpaper.upload": "Layisha isithombe",
  "wallpaper.change": "Shintsha isithombe",
  "wallpaper.uploading": "Iyalayisha isithombe…",
  "wallpaper.photoSet": "Isithombe sisethwe njengetimu yengxoxo",
  "wallpaper.photoRemoved": "Isithombe sisusiwe",
  "wallpaper.remove": "Susa isithombe",
  "privacy.seen": "Okubonwa abanye",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Noma ngubani ku-Parley",
  "privacy.contactsSub": "Abantu osoxoxe nabo noma obashayele",
  "privacy.hiddenSub": "Kufihliwe kwabawonke",
  "privacy.noAddSub": "Akekho ongakwengeza",
  "privacy.photoNote": "Abantu abangakwazi ukubona isithombe sakho babona izinhlamvu zakho zokuqala.",
  "privacy.blockedTitle": "Ovinjiwe",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Ukuze uvinjele umuntu, vula ulwazi lwengxoxo yakhe.",
  "privacy.unblock": "Susa ukuvinjelwa",
  "privacy.unblockName": "Susa ukuvinjelwa kuka-{name}",
  "notify.style": "Isitayela sesexwayiso",
  "notify.reactions": "Izimpendulo",
  "notify.reactionsSub": "Lapho umuntu esabela emlayezweni wakho",
  "chats.callLog": "Umlando wamakholi",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Umlando wamakholi ugcinwa kuze kususwe",
  "chats.callLogOn": "Amarekhodi amakholi asuswa ngemva kwe-{length}",
  "chats.fullQuality": "Thumela izithombe ngekhwalithi ephelele",
  "chats.fullQualitySub": "Izithombe zigcina usayizi nemininingwane yazo",
  "appLock.title": "Ukukhiya uhlelo lokusebenza",
  "appLock.note": "Icela i-PIN ukuze kuvulwe i-Parley kule divayisi. Akuyona ukukhiya kwefoni yakho. Igcinwa kule divayisi kuphela futhi ikhiya isikrini; izingxoxo zihlala njengoba zinjalo.",
  "appLock.onSub": "Kuvuliwe. I-Parley icela i-PIN yayo ngemva kokuba ungekho isikhathi esithile",
  "appLock.offSub": "Kuvaliwe. I-Parley ivuleka ngaphandle kwe-PIN",
  "appLock.setTitle": "Vula ukukhiya kohlelo lokusebenza",
  "appLock.turnOn": "Vula",
  "appLock.on": "Ukukhiya kohlelo lokusebenza kuvuliwe",
  "appLock.off": "Ukukhiya kohlelo lokusebenza kuvaliwe",
  "appLock.change": "Shintsha i-PIN",
  "appLock.changeSub": "Khetha i-PIN entsha yokukhiya uhlelo lokusebenza",
  "appLock.changed": "I-PIN yokukhiya uhlelo lokusebenza ishintshiwe",
  "appLock.turnOff": "Vala ukukhiya kohlelo lokusebenza",
  "appLock.offHint": "Faka i-PIN yokukhiya uhlelo lokusebenza ukuze uyivale",
  "appLock.after": "Khiya ngemva",
  "appLock.now": "Ngokushesha",
  "appLock.oneMinute": "Umzuzu o-1 ungekho",
  "appLock.fiveMinutes": "Imizuzu engu-5 ungekho",
  "appLock.newPin": "I-PIN entsha",
  "appLock.newPinHint": "Izinombolo ezi-4 kuya kwezi-6",
  "appLock.again": "Yifake futhi",
  "appLock.currentPin": "I-PIN yamanje",
  "appLock.currentPinHint": "I-PIN osebenzisa manje",
  "appLock.enter": "Faka i-PIN yakho",
  "appLock.lockedHint": "Izinombolo ezi-4 kuya kwezi-6",
  "appLock.lockedTitle": "I-Parley ikhiyiwe",
  "appLock.lockedSub": "Faka i-PIN yokukhiya uhlelo lokusebenza ukuze uyivule",
  "appLock.unlock": "Vula ukukhiya",
  "clockOff": "Iwashi ledivayisi yakho lilahlekile ngemizuzu engu-{minutes}, ngakho isikhathi emilayezweni oyithumelayo singase singabi yiso. Vula usuku nesikhathi ngokuzenzakalelayo kuzilungiselelo zedivayisi yakho.",
  "home.invite": "Mema umngane",
  "home.inviteSub": "Thumela umuntu isixhumanisi se-Parley",
  "home.inviteText": "Joyina mina ku-Parley",
  "help.feedbackSub": "Tshela ithimba okusebenza nokungasebenzi",
  "help.privacy": "Inqubomgomo yobumfihlo",
  "help.privacySub": "Indlela i-Parley ephatha ngayo idatha yakho",
  "storage.sent": "Okuthunyelwe",
  "storage.received": "Okutholiwe",
  "storage.mediaSent": "Izithombe, amavidiyo, amanothi omsindo namafayela okuthunyelwe",
  "storage.mediaReceived": "Izithombe, amavidiyo, amanothi omsindo namafayela okutholiwe",
  "storage.lessData": "Sebenzisa idatha encane ocingweni",
  "storage.lessDataOn": "Ikhwalithi ephansi, idatha encane",
  "storage.lessDataOff": "Ikhwalithi ephelele",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Ukusetshenziswa kwenethiwekhi",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Vikela ikheli le-IP kumakholi",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Vumela imiphumela yekhamera",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Amakholi avela kubantu abangaziwa",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Klinga njengokujwayelekile",
  "privacy.filterNeverSub": "Noma ubani ongakushayela, ikholi yakhe iyaklinga.",
  "privacy.filterAsk": "Buza ukuthi kungani beshayela",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "Igama nesithombe sakho, izingxoxo ozozingenisa, nezaziso",
  "help.a4": "Vula Amakholi bese uthepha Hlela, noma uthephe Hlela olwazini lomuntu. Khetha ubani, usuku nesikhathi. I-Parley izokukhumbuza imizuzu emihlanu ngaphambili, futhi ikholi iqala ekhadini layo ngaphansi kokuthi Azayo.",
  "help.a5": "Thepha inkinobho yekholi eqenjini. Ikholi yezwi noma yevidiyo ikhalela wonke umuntu oseqenjini ongaxakekile; ingxoxo yezwi ayikhaleli muntu futhi abanye bajoyina uma befuna. Noma ubani oseqenjini angajoyina ikholi eqhubekayo esuka kusibhengezo esiphezulu sengxoxo. Kufika kubantu abangu-16.",
  "locked.note": "Ukukhiya kwengxoxo kufihla izingxoxo ezikrinini zakho, futhi izaziso zazo azikhombisi amagama noma umbhalo. Izingxoxo ezikhiyiwe zibethelwe ukusukela esandleni kuya esandleni njengazo zonke ezinye izingxoxo; i-PIN izifihla kule divayisi kuphela.",
  "qr.open": "Ikhodi ye-QR",
  "qr.title": "Ikhodi ye-QR",
  "qr.mine": "Ikhodi yami",
  "qr.scan": "Skena ikhodi",
  "qr.contact": "Oxhumana naye ku-Parley",
  "qr.codeLabel": "Ikhodi ye-QR yokuthumelela u-{name} umlayezo ku-Parley",
  "qr.private": "Ikhodi yakho ye-QR iyimfihlo. Noma ubani owabelana naye ngayo angayiskena ukuze akuthumelele umlayezo, ngisho noma oxhumana nabo kuphela abangakuthumelela.",
  "qr.copyLink": "Kopisha ixhumanisi",
  "qr.copied": "Ixhumanisi likopishiwe",
  "qr.shareText": "Thumelela u-{name} umlayezo ku-Parley",
  "qr.reset": "Setha kabusha ikhodi ye-QR",
  "qr.resetTitle": "Setha kabusha ikhodi yakho ye-QR?",
  "qr.resetBody": "Ikhodi yakho ye-QR yamanje nexhumanisi kuzoyeka ukusebenza. Noma ubani onakho uzodinga ikhodi yakho entsha.",
  "qr.resetAction": "Setha kabusha",
  "qr.resetDone": "Ikhodi ye-QR isethwe kabusha",
  "qr.pointCamera": "Khombisa ikhamera kukhodi ye-QR ye-Parley",
  "qr.scanHint": "Skena ikhodi ye-QR ye-Parley yomuntu ukuze ubone ukuthi ungubani futhi umthumelele umlayezo.",
  "qr.fromPhoto": "Skena esithombeni",
  "qr.scanAgain": "Skena futhi",
  "qr.reading": "Kufundwa isithombe…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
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
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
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
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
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
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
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
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "Silungiselela ukulanda kwakho",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};

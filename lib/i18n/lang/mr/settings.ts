import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const mr: Translation<typeof en> = {
  "import.contacts.title": "फाईलमधून संपर्क",
  "import.contacts.text": "तुमचा फोन, iCloud किंवा Google Contacts मधील संपर्कांची फाईल (.vcf) वापरा.",
  "import.contacts.choose": "संपर्कांची फाईल निवडा",
  "import.contacts.count_one": "नंबर असलेला {count} संपर्क",
  "import.contacts.count_other": "नंबर असलेले {count} संपर्क",
  "import.contacts.find": "Parley वर शोधा",
  "import.contacts.error": "या फाईलमध्ये नंबर असलेले एकही संपर्क नाहीत.",
  "import.row.title": "चॅट इंपोर्ट करा",
  "import.row.sub": "WhatsApp किंवा Telegram वरून चॅट आणा",
  "import.title": "इंपोर्ट केलेल्या चॅट",
  "import.empty.title": "इंपोर्ट केलेल्या चॅट नाहीत",
  "import.empty.text": "तुम्ही आयात केलेले चॅट एंड-टू-एंड एन्क्रिप्टेड आहेत. ते तुमच्या सर्व उपकरणांवर दिसतात, आणि Parley ते वाचू शकत नाही.",
  "import.count_one": "{count} संदेश",
  "import.count_other": "{count} संदेश",
  "import.files_one": "{count} फाइल",
  "import.files_other": "{count} फाइल्स",
  "import.choose": "फाइल निवडा",
  "import.another": "दुसरी फाइल निवडा",
  "import.reading": "फाइल वाचत आहे…",
  "import.review.title": "काय इंपोर्ट करायचे ते निवडा",
  "import.review.text": "इंपोर्ट करायच्या चॅटवर खूण करा. मग प्रत्येक चॅटमध्ये तुमचे नाव निवडा.",
  "import.review.me": "यापैकी कोणते नाव तुमचे आहे?",
  "import.review.notSure": "माहीत नाही",
  "import.review.import_one": "{count} चॅट इंपोर्ट करा",
  "import.review.import_other": "{count} चॅट इंपोर्ट करा",
  "import.review.none": "एक चॅट निवडा",
  "import.saving": "इंपोर्ट होत आहे… {done} / {total}",
  "import.done.title": "चॅट इंपोर्ट झाल्या",
  "import.done.text": "ते आता इथे आहेत, आणि सिंक होताना तुमच्या इतर उपकरणांपर्यंत पोहोचतील.",
  "import.missing_one": "{count} फाइल एक्सपोर्टमध्ये नव्हती, त्यामुळे ती दाखवता येणार नाही.",
  "import.missing_other": "{count} फाइल्स एक्सपोर्टमध्ये नव्हत्या, त्यामुळे त्या दाखवता येणार नाहीत.",
  "import.error.notExport": "ही WhatsApp किंवा Telegram एक्सपोर्ट फाइल नाही.",
  "import.error.read": "Parley ला ती फाइल वाचता आली नाही.",
  "import.viewer.note": "एंड-टू-एंड एन्क्रिप्टेड. Parley हे चॅट वाचू शकत नाही, आणि ते तुमच्या सर्व उपकरणांवर दिसतात.",
  "import.syncing": "तुमच्या इतर उपकरणांवर पाठवत आहे…",
  "import.media.missing": "एक्सपोर्टमध्ये नाही",
  "import.media.open": "उघडा",
  "import.remove": "चॅट काढा",
  "import.remove.title": "ही चॅट काढायची?",
  "import.remove.text": "ते या उपकरणावरून आणि तुमच्या इतर उपकरणांवरून काढले जाईल. तुमची एक्सपोर्ट फाइल बदलत नाही.",
  "import.remove.confirm": "काढा",
  "import.how.title": "एक्सपोर्ट कसे करायचे",
  "import.how.whatsapp": "WhatsApp मध्ये चॅट उघडा आणि चॅट एक्सपोर्ट करा निवडा. फोटो आणि व्हॉइस नोट्स आणण्यासाठी मीडिया समाविष्ट करा निवडा, मग फाइल सेव्ह करा.",
  "import.how.telegram": "Telegram Desktop मध्ये चॅट इतिहास एक्सपोर्ट करा निवडा आणि JSON निवडा. मग ती फाइल येथे निवडा.",
  "privacy.messagesQuestion": "तुम्हाला कोण संदेश पाठवू शकते",
  "privacy.messagesNote": "जो तुम्हाला संदेश पाठवू शकत नाही, त्याने चॅट सुरू करण्याचा प्रयत्न केल्यास त्याला तसे सांगितले जाते.",
  "privacy.noMessagesSub": "कोणीही तुमच्याशी चॅट सुरू करू शकत नाही",
  "backup.sub": "तुमचे संदेश अशा फाइलमध्ये ठेवा जी फक्त तुमचा पासफ्रेज उघडू शकतो",
  "backup.saveTitle": "बॅकअप सेव्ह करा",
  "backup.saveBody": "Parley या ब्राउझरने वाचलेले संदेश एका फाइलमध्ये लिहिते, आणि ती तुमच्या पासफ्रेजने एन्क्रिप्ट करते. Parley ती फाइल ठेवत नाही. पासफ्रेज हरवला तर बॅकअप उघडता येणार नाही.",
  "backup.passphrase": "पासफ्रेज",
  "backup.again": "पुन्हा टाइप करा",
  "backup.save": "बॅकअप सेव्ह करा",
  "backup.saving": "बॅकअप तयार होत आहे…",
  "backup.saved_one": "{count} संदेशाचा बॅकअप सेव्ह केला.",
  "backup.saved_other": "{count} संदेशांचा बॅकअप सेव्ह केला.",
  "backup.restoreTitle": "बॅकअप पुनर्संचयित करा",
  "backup.restoreBody": "बॅकअप फाइल निवडा आणि तिचा पासफ्रेज टाका. संदेश या ब्राउझरवर परत येतील, आणि पान रीलोड होईल.",
  "backup.file": "बॅकअप फाइल",
  "backup.restore": "पुनर्संचयित करा",
  "backup.restoring": "पुनर्संचयित होत आहे…",
  "backup.restored_one": "{count} संदेश पुनर्संचयित केला. रीलोड होत आहे…",
  "backup.restored_other": "{count} संदेश पुनर्संचयित केले. रीलोड होत आहे…",
  "section.chatBackup": "चॅट बॅकअप",
  "chatBackup.row": "चॅट बॅकअप",
  "chatBackup.rowOff": "बंद",
  "chatBackup.rowLast": "शेवटचा बॅकअप: {when}",
  "chatBackup.rowNone": "चालू, पहिला बॅकअप अजून पूर्ण झालेला नाही",
  "chatBackup.offTitle": "तुमच्या चॅटचा बॅकअप घ्या",
  "chatBackup.offBody": "फोन हरवला किंवा बदलला तरी, दुसऱ्या कोणत्याही डिव्हाइसशिवाय तुमचे संदेश परत मिळवा. बॅकअप फक्त तुमच्या रिकव्हरी कीने किंवा पासकीनेच उघडतो. Parley तो उघडू शकत नाही.",
  "chatBackup.turnOn": "बॅकअप चालू करा",
  "chatBackup.onTitle": "तुमच्या चॅटचा बॅकअप घेतला आहे",
  "chatBackup.noneYetTitle": "बॅकअप चालू आहे",
  "chatBackup.noneYet": "पहिला बॅकअप अजून पूर्ण झालेला नाही.",
  "chatBackup.lastBackup": "शेवटचा बॅकअप",
  "chatBackup.size": "आकार",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "या डिव्हाइसवर बनवला",
  "chatBackup.madeOn": "{device} वर बनवला",
  "chatBackup.otherDevice": "{device} तुमचे बॅकअप बनवते. त्याऐवजी या डिव्हाइसवर बनवण्यासाठी आत्ताच बॅकअप घ्या.",
  "chatBackup.deviceGone": "तुमचे बॅकअप बनवणारे डिव्हाइस साइन आउट झाले आहे. या डिव्हाइसवरून पुढे सुरू ठेवण्यासाठी आत्ताच बॅकअप घ्या.",
  "chatBackup.olderOnServer": "या डिव्हाइसने शेवटी बनवलेल्या बॅकअपपेक्षा जुना बॅकअप Parley च्या सर्व्हरवर दिसत आहे, त्यामुळे आता नवीन बॅकअप घ्यायला हवा.",
  "chatBackup.backUpNow": "आत्ताच बॅकअप घ्या",
  "chatBackup.preparing": "तुमचे संदेश सीलबंद करत आहे…",
  "chatBackup.backingUp": "बॅकअप होत आहे… {percent}",
  "chatBackup.sent": "{size} पाठवले, एंड-टू-एंड एन्क्रिप्टेड",
  "chatBackup.finishing": "पूर्ण करत आहे…",
  "chatBackup.doneToast": "तुमच्या चॅटचा बॅकअप झाला.",
  "chatBackup.settings": "बॅकअप",
  "chatBackup.frequency": "आपोआप बॅकअप घ्या",
  "chatBackup.daily": "रोज",
  "chatBackup.dailySub": "दिवसातून एकदा, Parley उघडे असताना",
  "chatBackup.weekly": "दर आठवड्याला",
  "chatBackup.weeklySub": "आठवड्यातून एकदा, Parley उघडे असताना",
  "chatBackup.monthly": "दर महिन्याला",
  "chatBackup.monthlySub": "महिन्यातून एकदा, Parley उघडे असताना",
  "chatBackup.off": "बंद",
  "chatBackup.offSub": "फक्त ‘आत्ताच बॅकअप घ्या’ वर टॅप केल्यावर",
  "chatBackup.videos": "व्हिडिओ समाविष्ट करा",
  "chatBackup.videosOn": "नवीन फोनवर व्हिडिओ प्ले होतात",
  "chatBackup.videosOff": "नवीन फोनवर व्हिडिओ लॉकच राहतात",
  "chatBackup.wifi": "फक्त Wi-Fi वर बॅकअप घ्या",
  "chatBackup.wifiOn": "आपोआप होणारे बॅकअप Wi-Fi ची वाट पाहतात",
  "chatBackup.wifiOff": "आपोआप होणारे बॅकअप मोबाइल डेटाही वापरतात",
  "chatBackup.settingsNote": "बॅकअपमध्ये तुमच्या संदेशांचा मजकूर आणि तुमचे फोटो, व्हिडिओ आणि दस्तऐवजांच्या की असतात. फाइल्स स्वतः सीलबंद स्वरूपात Parley च्या सर्व्हरवरच राहतात, त्यामुळे बॅकअप लहान राहतो.",
  "chatBackup.protection": "एंड-टू-एंड एन्क्रिप्शन",
  "chatBackup.byKey": "रिकव्हरी कीने सुरक्षित",
  "chatBackup.byKeySub": "तुमची 64 अंकी की तो उघडते",
  "chatBackup.byPasskey": "पासकीने सुरक्षित",
  "chatBackup.byPasskeySub": "तुमचे फिंगरप्रिंट, चेहरा किंवा स्क्रीन लॉक तो उघडते",
  "chatBackup.protectionNote": "Parley तुमचा बॅकअप उघडू शकत नाही किंवा त्याची की रीसेट करू शकत नाही. तुमच्या कीशिवाय किंवा पासकीशिवाय बॅकअप पुनर्संचयित करता येत नाही.",
  "chatBackup.changeTitle": "सुरक्षा बदला",
  "chatBackup.changeKey": "रिकव्हरी की बदला",
  "chatBackup.changeKeySub": "नवीन की मिळवा. जुनी की चालणे बंद होते.",
  "chatBackup.usePasskey": "त्याऐवजी पासकी वापरा",
  "chatBackup.usePasskeySub": "तुमचे फिंगरप्रिंट, चेहरा किंवा स्क्रीन लॉक वापरून अनलॉक करा",
  "chatBackup.useKey": "त्याऐवजी रिकव्हरी की वापरा",
  "chatBackup.useKeySub": "कोणत्याही फोनवर चालणारी 64 अंकी की",
  "chatBackup.changeNote": "तुमचा बॅकअप लगेच पुन्हा सीलबंद केला जातो. ते झाल्यावर जुनी सुरक्षा चालणे बंद होते.",
  "chatBackup.restoreRow": "बॅकअपमधून पुनर्संचयित करा",
  "chatBackup.restoreRowSub": "तुमच्या बॅकअपमधील संदेश या डिव्हाइसवर परत आणा",
  "chatBackup.fileGroup": "बॅकअप फाइल",
  "chatBackup.fileRow": "बॅकअप फाइल",
  "chatBackup.turnOff": "बॅकअप बंद करा",
  "chatBackup.turnOffSub": "Parley च्या सर्व्हरवरून तुमचा बॅकअप हटवतो",
  "chatBackup.turnOffTitle": "चॅट बॅकअप बंद करायचा?",
  "chatBackup.turnOffBody": "तुमचा बॅकअप आत्ताच Parley च्या सर्व्हरवरून हटवला जाईल. तुमच्या डिव्हाइसवरील संदेश तसेच राहतील.",
  "chatBackup.turnOffAction": "बंद करा",
  "chatBackup.turnedOff": "चॅट बॅकअप बंद आहे. तुमचा बॅकअप हटवला.",
  "chatBackup.protectTitle": "तुमचा बॅकअप सुरक्षित करा",
  "chatBackup.protectBody": "तुमचा बॅकअप कशाने उघडेल ते निवडा. Parley तो उघडू शकत नाही, आणि तुमच्यासाठी रीसेटही करू शकत नाही.",
  "chatBackup.passkeyOption": "पासकी",
  "chatBackup.passkeyOptionSub": "तुमचे फिंगरप्रिंट, चेहरा किंवा स्क्रीन लॉक. तुमच्या पासकी नवीन फोनवर तुमच्यासोबत येत असतील तर हे सर्वोत्तम.",
  "chatBackup.passkeyNo": "हा ब्राउझर पासकीने बॅकअप लॉक करू शकत नाही.",
  "chatBackup.keyOption": "64 अंकी रिकव्हरी की",
  "chatBackup.keyOptionSub": "ती लिहून ठेवा किंवा पासवर्ड मॅनेजरमध्ये ठेवा. कोणत्याही फोनवर चालते.",
  "chatBackup.recommended": "शिफारस केलेले",
  "chatBackup.continue": "पुढे चला",
  "chatBackup.keyTitle": "तुमची रिकव्हरी की",
  "chatBackup.keyBody": "ती लिहून ठेवा किंवा या फोनपासून वेगळ्या, सुरक्षित ठिकाणी सेव्ह करा. तुमच्या चॅट पुनर्संचयित करण्यासाठी ती लागेल, आणि Parley ती पुन्हा दाखवू शकत नाही.",
  "chatBackup.keyAria": "रिकव्हरी की, 4 अंकांचे 16 गट",
  "chatBackup.copy": "कॉपी करा",
  "chatBackup.copied": "की कॉपी झाली. ती सुरक्षित ठिकाणी पेस्ट करा.",
  "chatBackup.download": "फाइल म्हणून सेव्ह करा",
  "chatBackup.saved": "मी सेव्ह केली आहे",
  "chatBackup.group": "गट {n}",
  "chatBackup.groupDigits": "गट {n}: {digits}",
  "chatBackup.confirmTitle": "तुमची की निश्चित करा",
  "chatBackup.confirmBody": "तुमच्या रिकव्हरी कीमधील {a} आणि {b} क्रमांकाचे गट टाइप करा, म्हणजे की तुमच्याकडे आहे याची खात्री होईल.",
  "chatBackup.confirmWrong": "हे तुमच्या कीशी जुळत नाही. ते दोन गट तपासा आणि पुन्हा प्रयत्न करा.",
  "chatBackup.showAgain": "की दाखवा",
  "chatBackup.confirm": "बॅकअप चालू करा",
  "chatBackup.confirmChange": "नवीन की वापरा",
  "chatBackup.passkeyWaiting": "बॅकअप लॉक करण्यासाठी तुमची पासकी वापरा…",
  "chatBackup.passkeyName": "चॅट बॅकअप",
  "chatBackup.keyFileTitle": "Parley चॅट बॅकअप: @{handle} साठी रिकव्हरी की",
  "chatBackup.keyFileNote": "ही तुमच्या फोनपासून वेगळ्या, सुरक्षित ठिकाणी ठेवा. ही तुमचा चॅट बॅकअप उघडते, आणि Parley ती रीसेट करू शकत नाही.",
  "chatBackup.restoreTitle": "तुमच्या चॅट पुनर्संचयित करा",
  "chatBackup.restoreFrom": "{when} चा बॅकअप",
  "chatBackup.restoreSize": "{size}, {device} वर बनवलेला",
  "chatBackup.restoreBody": "बॅकअप चालू करताना तुम्ही सेव्ह केलेली रिकव्हरी की टाका.",
  "chatBackup.restorePasskeyBody": "हा बॅकअप पासकीने लॉक केलेला आहे. तुमच्या चॅट पुनर्संचयित करण्यासाठी ती वापरा.",
  "chatBackup.keyLabel": "रिकव्हरी की",
  "chatBackup.keyPlaceholder": "64 अंक",
  "chatBackup.keyCount": "64 पैकी {count} अंक",
  "chatBackup.restore": "पुनर्संचयित करा",
  "chatBackup.restorePasskey": "पासकीने पुनर्संचयित करा",
  "chatBackup.notNow": "आत्ता नको",
  "chatBackup.checking": "तुमची की तपासत आहे…",
  "chatBackup.downloading": "{total} पैकी {got}",
  "chatBackup.restoring": "पुनर्संचयित होत आहे… {percent}",
  "chatBackup.restoredTitle": "चॅट पुनर्संचयित झाल्या",
  "chatBackup.restored_one": "तुमच्या बॅकअपमधून {count} संदेश परत आला.",
  "chatBackup.restored_other": "तुमच्या बॅकअपमधून {count} संदेश परत आले.",
  "chatBackup.restoredNone": "तुमच्या बॅकअपमधील सर्व काही आधीच या डिव्हाइसवर होते.",
  "chatBackup.restoredNote": "{when} नंतर आलेल्या संदेशावर, तुम्ही ‘पुन्हा विचारा’ वर टॅप करेपर्यंत “या संदेशाची वाट पाहत आहे” दिसते; मग पाठवणाऱ्याचा फोन तो पुन्हा पाठवतो.",
  "chatBackup.close": "झाले",
  "chatBackup.unlockTitle": "या डिव्हाइसवरून बॅकअप घ्या",
  "chatBackup.unlockBody": "हे डिव्हाइस तुमचे बॅकअप बनवू शकेल म्हणून तुमची रिकव्हरी की एकदा टाका.",
  "chatBackup.unlockPasskeyBody": "हे डिव्हाइस तुमचे बॅकअप बनवू शकेल म्हणून तुमची पासकी एकदा वापरा.",
  "chatBackup.unlock": "पुढे चला",
  "chatBackup.unlockPasskey": "पासकी वापरा",
  "chatBackup.offerOther": "साइन इन केलेल्या फोन किंवा कॉम्प्युटरवरूनही तुम्ही या डिव्हाइसला मंजुरी देऊ शकता.",
  "back": "सेटिंग्जवर परत जा",
  "title": "सेटिंग्ज",
  "section.account": "खाते",
  "section.privacy": "गोपनीयता",
  "section.devices": "लिंक केलेली डिव्हाइस",
  "section.chats": "चॅट",
  "section.notifications": "सूचना",
  "section.appearance": "दिसणे",
  "section.accessibility": "सुलभता",
  "section.storage": "तुमचा डेटा",
  "section.help": "मदत आणि माहिती",
  "section.notFound": "सापडले नाही",
  "section.missing": "ते सेटिंग्ज पान अस्तित्वात नाही.",
  "appearance.theme": "थीम",
  "appearance.themeLight": "लाइट",
  "appearance.themeDark": "डार्क",
  "appearance.languageHint": "मेनू आणि लेबल लगेच बदलतात. संदेश ज्या भाषेत लिहिले होते त्याच भाषेत राहतात.",
  "home.aboutEmpty": "माहितीची ओळ जोडा",
  "home.accountSub": "प्रोफाइल, यूजरनेम, पासवर्ड",
  "home.privacySub": "शेवटचे पाहिलेले, वाचल्याची पावती",
  "home.devicesSub": "तुम्ही कुठे साइन इन आहात",
  "home.chatsSub": "बॅकअप, इतिहास, फोटोची गुणवत्ता",
  "home.notificationsSub": "मेसेज, ग्रुप आणि कॉल",
  "home.accessibilitySub": "थीम, मजकुराचा आकार, भाषा",
  "home.helpSub": "प्रश्न, बग रिपोर्ट, प्रायव्हसी",
  "home.signOut": "साइन आउट करा",
  "home.signingOut": "साइन आउट होत आहे…",
  "home.signOutTitle": "Parley मधून साइन आउट करायचे?",
  "home.signOutBody": "हा ब्राउझर तुमच्या चॅट आणि की विसरेल. तुम्ही कधीही पुन्हा साइन इन करू शकता.",
  "home.signOutAction": "साइन आउट करा",
  "home.signedInAs": "{handle} म्हणून साइन इन आहात",
  "account.photoUpdated": "प्रोफाइल फोटो अपडेट झाला",
  "account.photoRemoved": "प्रोफाइल फोटो काढला",
  "account.name": "नाव",
  "account.about": "माहिती",
  "account.saveProfile": "प्रोफाइल सेव्ह करा",
  "account.profileSaved": "प्रोफाइल सेव्ह झाले",
  "account.saving": "सेव्ह होत आहे…",
  "profile.editName": "नाव बदला",
  "profile.editAbout": "माहिती बदला",
  "profile.addAbout": "स्वतःबद्दल एक ओळ लिहा",
  "profile.hint": "बदलण्यासाठी तुमचे नाव, ओळ किंवा बॅनर टॅप करा.",
  "profile.bannerUpdated": "बॅनर अपडेट झाला",
  "profile.bannerRemoved": "बॅनर काढला",
  "qr.open": "QR कोड",
  "qr.title": "QR कोड",
  "qr.mine": "माझा कोड",
  "qr.scan": "कोड स्कॅन करा",
  "qr.contact": "Parley संपर्क",
  "qr.codeLabel": "Parley वर {name} ला संदेश पाठवण्यासाठी QR कोड",
  "qr.private": "तुमचा QR कोड खाजगी आहे. तुम्ही ज्यांच्यासोबत तो शेअर करता ते कोणीही तो स्कॅन करून तुम्हाला संदेश पाठवू शकतात, जरी फक्त तुमचे संपर्कच तुम्हाला संदेश पाठवू शकत असले तरी.",
  "qr.copyLink": "लिंक कॉपी करा",
  "qr.copied": "लिंक कॉपी झाली",
  "qr.shareText": "Parley वर {name} ला संदेश पाठवा",
  "qr.reset": "QR कोड रीसेट करा",
  "qr.resetTitle": "तुमचा QR कोड रीसेट करायचा?",
  "qr.resetBody": "तुमचा सध्याचा QR कोड आणि लिंक काम करणे थांबवतील. ज्यांच्याकडे ते आहेत त्यांना तुमचा नवीन कोड लागेल.",
  "qr.resetAction": "रीसेट करा",
  "qr.resetDone": "QR कोड रीसेट झाला",
  "qr.pointCamera": "कॅमेरा Parley QR कोडकडे धरा",
  "qr.scanHint": "एखाद्याचा Parley QR कोड स्कॅन करून ते कोण आहेत ते पाहा आणि त्यांना संदेश पाठवा.",
  "qr.fromPhoto": "फोटोमधून स्कॅन करा",
  "qr.scanAgain": "पुन्हा स्कॅन करा",
  "qr.reading": "फोटो वाचत आहे…",
  "bump.open": "शेअर करण्यासाठी बंप करा",
  "bump.title": "शेअर करण्यासाठी बंप करा",
  "bump.listenTitle": "फोन एकमेकांना टेकवा",
  "bump.timeout": "पुरेसा जवळ कोणताही फोन आला नाही",
  "bump.again": "पुन्हा प्रयत्न करा",
  "bump.noSound": "हा ब्राउझर आवाजाद्वारे शेअर करू शकत नाही",
  "bump.micOff": "Parley ला बंप करण्यासाठी मायक्रोफोनला परवानगी द्या",
  "bump.save": "संपर्क सेव्ह करा",
  "bump.notNow": "आत्ता नको",
  "bump.saved": "तुमच्या संपर्कांमध्ये सेव्ह झाले",
  "username.title": "यूजरनेम",
  "username.changed": "तुमचा यूजरनेम आता {handle} आहे",
  "username.wait": "तुम्ही अलीकडेच तुमचा यूजरनेम बदलला होता. तुम्ही तो {date} रोजी पुन्हा बदलू शकता.",
  "username.invalid": "3 ते 24 लहान अक्षरे, अंक, ठिपके किंवा अंडरस्कोअर वापरा.",
  "username.rules": "3 ते 24 लहान अक्षरे, अंक, ठिपके किंवा अंडरस्कोअर. तुम्ही दर 14 दिवसांनी एकदाच बदलू शकता.",
  "username.change": "यूजरनेम बदला",
  "phone.title": "फोन नंबर",
  "phone.placeholder": "ऐच्छिक, उदा. +61 400 000 000",
  "phone.hint": "लोक Parley वर शोधताना नंबरने तुम्हाला शोधू शकतात. तुमचा नंबर शोध निकालांमध्ये कोणालाही कधीच दिसत नाही.",
  "phone.save": "नंबर सेव्ह करा",
  "phone.saved": "फोन नंबर सेव्ह झाला",
  "phone.removed": "फोन नंबर काढला",
  "password.title": "पासवर्ड",
  "password.mismatch": "नवीन पासवर्ड जुळत नाहीत.",
  "password.changed": "पासवर्ड बदलला. इतर डिव्हाइसेस साइन आउट झाली.",
  "password.current": "सध्याचा पासवर्ड",
  "password.newPlaceholder": "नवीन पासवर्ड ({min} किंवा अधिक अक्षरे)",
  "password.new": "नवीन पासवर्ड",
  "password.againPlaceholder": "नवीन पासवर्ड पुन्हा टाइप करा",
  "password.confirm": "नवीन पासवर्डची पुष्टी करा",
  "password.changing": "बदलत आहे…",
  "password.change": "पासवर्ड बदला",
  "twoStep.title": "टू-स्टेप पडताळणी",
  "passkeys.title": "पासकी",
  "passkeys.intro": "पासवर्डऐवजी तुमच्या फिंगरप्रिंट, चेहरा किंवा स्क्रीन लॉकने साइन इन करा.",
  "passkeys.none": "अजून कोणतीही पासकी नाही.",
  "passkeys.addedOn": "{date} रोजी जोडली",
  "passkeys.lastUsed": "शेवटचा वापर {date}",
  "passkeys.neverUsed": "अजून वापरली नाही",
  "passkeys.namePlaceholder": "या पासकीला नाव द्या",
  "passkeys.add": "पासकी जोडा",
  "passkeys.remove": "काढा",
  "passkeys.removeTitle": "ही पासकी काढायची?",
  "passkeys.removeText": "तुम्ही तिने यापुढे साइन इन करू शकणार नाही.",
  "passkeys.removed": "पासकी काढली",
  "passkeys.added": "पासकी जोडली",
  "passkeys.unsupported": "हा ब्राउझर पासकी वापरू शकत नाही.",
  "passkeys.defaultName": "पासकी",
  "twoStep.turnedOn": "टू-स्टेप पडताळणी चालू आहे",
  "twoStep.turnedOff": "टू-स्टेप पडताळणी बंद आहे",
  "twoStep.checking": "तपासत आहे…",
  "twoStep.onText": "चालू. साइन इन करण्यासाठी तुमच्या ऑथेंटिकेटर ॲपमधील कोड लागतो.",
  "twoStep.yourPassword": "तुमचा पासवर्ड",
  "twoStep.passwordLabel": "टू-स्टेप बंद करण्यासाठी पासवर्ड",
  "twoStep.turnOff": "बंद करा",
  "twoStep.turnOffButton": "टू-स्टेप बंद करा",
  "twoStep.setupText": "ही की ऑथेंटिकेटर ॲपमध्ये जोडा, मग ते दाखवत असलेला सहा अंकी कोड टाका.",
  "twoStep.copyKey": "सेटअप की कॉपी करा",
  "twoStep.keyCopied": "सेटअप की कॉपी झाली",
  "twoStep.codePlaceholder": "6 अंकी कोड",
  "twoStep.codeLabel": "तुमच्या ॲपमधील कोड",
  "twoStep.turnOn": "चालू करा",
  "twoStep.offText": "बंद. नवीन डिव्हाइसवरून साइन इन करण्यासाठी दुसरी पायरी जोडा.",
  "twoStep.setUp": "सेट करा",
  "recovery.title": "रिकव्हरी कोड",
  "recovery.created": "नवीन रिकव्हरी कोड तयार झाला. जुना आता चालत नाही.",
  "recovery.text": "विसरलेला पासवर्ड रीसेट करण्यासाठी हा कोड तुमच्या यूजरनेमसह वापरा. नवीन कोड तयार केल्यास जुना बंद होतो.",
  "recovery.passwordLabel": "नवीन रिकव्हरी कोड तयार करण्यासाठी पासवर्ड",
  "recovery.createCode": "नवीन कोड तयार करा",
  "recovery.createNew": "नवीन रिकव्हरी कोड तयार करा",
  "recovery.sheetTitle": "तुमचा नवीन रिकव्हरी कोड",
  "recovery.sheetText": "हे लिहून ठेवा आणि सुरक्षित ठिकाणी ठेवा. ते पुन्हा दाखवले जाणार नाही.",
  "recovery.saved": "मी सेव्ह केला आहे",
  "data.download": "माझा डेटा डाउनलोड करा",
  "data.downloadSub": "तुमच्या चॅट, कॉल, स्टेटस, सेटिंग्ज आणि मीडियाची ZIP",
  "deleteAccount.row": "खाते हटवा",
  "deleteAccount.rowSub": "तुमची प्रोफाइल, तुम्ही सुरू केलेल्या चॅट आणि तुमचा डेटा काढला जातो",
  "deleteAccount.title": "तुमचे खाते हटवायचे?",
  "deleteAccount.body": "हे पूर्ववत करता येणार नाही. तुम्ही प्रत्येक ग्रुप सोडता, तुमचे संदेश चॅटमधून काढले जातात, आणि तुमच्या संपर्कांना तुमच्या जागी “हटवलेले खाते” दिसते.",
  "deleteAccount.name": "हटवलेले खाते",
  "deleteAccount.passwordLabel": "खाते हटवण्यासाठी पासवर्ड",
  "deleteAccount.keep": "खाते ठेवा",
  "deleteAccount.deleting": "हटवत आहे…",
  "visibility.everyone": "सर्वजण",
  "visibility.contacts": "माझे संपर्क",
  "visibility.nobody": "कोणीही नाही",
  "privacy.lastSeen": "शेवटचे ऑनलाइन पाहिले",
  "privacy.lastSeenQuestion": "तुम्ही शेवटचे ऑनलाइन कधी होता ते कोण पाहू शकते",
  "privacy.lastSeenNote": "‘कोणीही नाही’ निवडल्यास इतर लोक शेवटचे कधी ऑनलाइन होते हेही तुम्हाला दिसत नाही.",
  "privacy.photo": "प्रोफाइल फोटो",
  "privacy.photoQuestion": "तुमचा प्रोफाइल फोटो कोण पाहू शकते",
  "privacy.about": "माहिती",
  "privacy.aboutQuestion": "तुमची माहितीची ओळ कोण पाहू शकते",
  "privacy.groups": "ग्रुप",
  "privacy.groupsQuestion": "तुम्हाला ग्रुपमध्ये कोण जोडू शकते",
  "privacy.groupsNote": "जे तुम्हाला जोडू शकत नाहीत, ते त्याऐवजी सामील होण्यासाठी लिंक पाठवू शकतात.",
  "privacy.calls": "कॉल",
  "privacy.callFiltering": "अनोळखी लोकांचे कॉल",
  "privacy.callFilteringNote": "तुमच्या संपर्कांचे कॉल नेहमी वाजतात.",
  "privacy.filterNever": "नेहमीप्रमाणे वाजू द्या",
  "privacy.filterNeverSub": "तुम्हाला कॉल करू शकणाऱ्या प्रत्येकाचा कॉल वाजतो.",
  "privacy.filterAsk": "ते का कॉल करत आहेत ते विचारा",
  "privacy.filterAskSub": "फोन वाजण्यापूर्वी ते कोण आहेत आणि का कॉल करत आहेत हे सांगतात.",
  "privacy.silenceCalls": "अनोळखी कॉलर शांत करा",
  "privacy.silenceCallsSub": "ते वाजत नाहीत आणि मिस्ड कॉल म्हणून दिसतात.",
  "privacy.protectIp": "कॉलमध्ये IP पत्ता सुरक्षित ठेवा",
  "privacy.protectIpSub": "कॉल Parley च्या रिलेमधून जातात, त्यामुळे तुमचा IP ॲड्रेस लपलेला राहतो.",
  "privacy.cameraEffects": "कॅमेरा इफेक्टना परवानगी द्या",
  "privacy.cameraEffectsSub": "व्हिडिओ कॉलमधील फिल्टर आणि बॅकग्राउंड.",
  "privacy.messages": "संदेश",
  "privacy.readReceipts": "वाचल्याच्या पावत्या",
  "privacy.readReceiptsSub": "तुम्ही संदेश वाचल्यावर निळी खूण",
  "privacy.typing": "टाइप करत असल्याचे दर्शवा",
  "privacy.typingSub": "तुम्ही टाइप करत असताना लोकांना दिसू द्या",
  "privacy.blocked": "ब्लॉक केलेले ({count})",
  "privacy.noneBlocked": "कोणीही ब्लॉक नाही",
  "privacy.unknownPerson": "अनोळखी व्यक्ती",
  "privacy.unblocked": "अनब्लॉक केले",
  "devices.title": "दुसऱ्या ब्राउझरवर Parley वापरा",
  "devices.text": "इथे कोड दाखवा, तिथे स्कॅन करा किंवा टाइप करा, मग परवानगी द्या. नवीन ब्राउझरवर पासवर्डची गरज नाही.",
  "devices.signedIn": "साइन इन आहे",
  "devices.thisDevice": "{device} · हे डिव्हाइस",
  "devices.activeNow": "आत्ता सक्रिय · {since} पासून",
  "devices.lastActive": "शेवटचे सक्रिय {when} · {since} पासून",
  "devices.signOut": "{device} मधून साइन आउट करा",
  "devices.signedOut": "ते डिव्हाइस साइन आउट झाले",
  "devices.othersTitle": "इतर डिव्हाइसेस साइन आउट करायची?",
  "devices.othersBody": "हे डिव्हाइस सोडून सर्वत्र तुम्हाला पुन्हा साइन इन करावे लागेल.",
  "devices.othersAction": "इतरांना साइन आउट करा",
  "devices.othersDone": "इतर डिव्हाइसेस साइन आउट झाली",
  "devices.signOutAll": "इतर सर्व डिव्हाइसेसमधून साइन आउट करा",
  "devices.label": "{os} वर {browser}",
  "devices.browser": "ब्राउझर",
  "devices.unknownOs": "अज्ञात डिव्हाइस",
  "timer.off": "बंद",
  "timer.offSub": "कोणी हटवेपर्यंत संदेश राहतात",
  "timer.24h": "24 तास",
  "timer.24hSub": "एका दिवसानंतर संदेश गायब होतात",
  "timer.7d": "7 दिवस",
  "timer.7dSub": "एका आठवड्यानंतर संदेश गायब होतात",
  "timer.90d": "90 दिवस",
  "timer.90dSub": "तीन महिन्यांनंतर संदेश गायब होतात",
  "chats.display": "दृश्य",
  "chats.enterSends": "Enter ने पाठवा",
  "chats.enterSendsSub": "डेस्कटॉपवर: Enter पाठवते, Shift+Enter नवीन ओळ जोडते",
  "chats.listOpensOn": "चॅट यादी यावर उघडते",
  "chats.newChats": "नवीन चॅट",
  "chats.timer": "डिफॉल्ट गायब होणारे संदेश",
  "chats.timerOffSub": "बंद. नवीन चॅटमध्ये संदेश राहतात",
  "chats.timerOn": "नवीन चॅट {length} पासून सुरू होतात",
  "chats.timerOff": "नवीन चॅटमध्ये संदेश राहतात",
  "chats.timerNote": "प्रत्येक चॅट तिच्या माहिती स्क्रीनवरून स्वतःचा टायमर बदलू शकते.",
  "chats.archive": "आर्काइव्ह",
  "chats.keepArchived": "चॅट आर्काइव्हमध्ये ठेवा",
  "chats.keepArchivedOn": "नवीन संदेश त्या आर्काइव्हमधून काढत नाहीत",
  "chats.keepArchivedOff": "नवीन संदेश त्या परत आणतात",
  "chats.showUpdates": "अपडेट्स दाखवा",
  "chats.showUpdatesOn": "तुमच्या चॅट यादीत अपडेट्स दिसतील",
  "chats.showUpdatesOff": "तुमच्या चॅट यादीतून अपडेट्स लपवले आहेत",
  "chats.links": "लिंक",
  "chats.linkPreviews": "लिंकचे पूर्वावलोकन",
  "chats.linkPreviewsOn": "चॅटमधील वेब लिंकसाठी कार्ड",
  "chats.linkPreviewsOff": "कार्ड नाही, आणि तुम्ही पाठवलेल्या लिंकसाठी काहीही आणले जात नाही",
  "chats.voiceTranscripts": "व्हॉइस संदेशाचे मजकूर स्वरूप",
  "chats.voiceTranscriptsOn": "व्हॉइस संदेशांसोबत त्याचे लिखित स्वरूपही पाठवले जाते.",
  "chats.voiceTranscriptsOff": "व्हॉइस संदेश लिखित स्वरूपाशिवाय पाठवले जातात.",
  "chats.voiceTranscriptsNote": "Chrome आणि Edge ऑडिओ त्यांच्या स्पीच सेवेकडे पाठवतात. इतर ब्राउझर कोणताही मजकूर देत नाहीत.",
  "chats.linkPreviewsNote": "कार्ड बनवण्यासाठी Parley चा सर्व्हर प्रत्येक लिंक एकदा उघडतो.",
  "chats.history": "इतिहास",
  "chats.clearAll": "सर्व चॅट साफ करा",
  "chats.clearAllSub": "प्रत्येक चॅट रिकामी करते. चॅट तुमच्या यादीतच राहतात.",
  "chats.clearAllTitle": "सर्व चॅट साफ करायच्या?",
  "chats.clearAllBody": "तुमच्या चॅटमधील प्रत्येक संदेश काढला जातो. ग्रुप आणि संपर्क राहतात.",
  "chats.clearAllAction": "सर्व साफ करा",
  "chats.cleared": "सर्व चॅट साफ झाल्या",
  "locked.count_one": "{count} चॅट, तुमच्या PIN ने उघडते",
  "locked.count_other": "{count} चॅट, तुमच्या PIN ने उघडतात",
  "locked.none": "आत्ता कोणतीही चॅट लॉक नाही",
  "locked.start": "सुरू करण्यासाठी चॅटच्या माहिती स्क्रीनवरून एक चॅट लॉक करा",
  "locked.show": "चॅट यादीत दाखवा",
  "locked.showOn": "चॅटच्या वर एक ओळ",
  "locked.showOff": "फक्त इथूनच उघडा",
  "locked.showLabel": "चॅट यादीत लॉक केलेल्या चॅट दाखवा",
  "locked.changePin": "PIN बदला",
  "locked.changePinSub": "प्रत्येक लॉक केलेली चॅट उघडणारा PIN",
  "locked.turnOff": "चॅट लॉक बंद करा",
  "locked.turnOffSub": "प्रत्येक चॅट अनलॉक करते आणि PIN विसरते",
  "locked.note": "चॅट लॉक तुमच्या स्क्रीनवरून चॅट नजरेआड ठेवते, आणि त्यांच्या सूचनांमध्ये नावे किंवा मजकूर दिसत नाही. लॉक केलेल्या चॅट इतर प्रत्येक चॅटप्रमाणेच एंड-टू-एंड एन्क्रिप्टेड असतात; PIN त्यांना फक्त या डिव्हाइसवर लपवतो.",
  "locked.currentPin": "तुमचा सध्याचा PIN टाका",
  "locked.currentPinHint": "लॉक केलेल्या चॅट उघडण्यासाठी तुम्ही वापरता तो.",
  "locked.newPin": "नवीन PIN निवडा",
  "locked.newPinHint": "4 ते 6 अंक.",
  "locked.newPinAgain": "नवीन PIN पुन्हा टाइप करा",
  "locked.pinChanged": "PIN बदलला",
  "locked.turnOffHint": "प्रत्येक लॉक केलेली चॅट चॅटमध्ये परत जाते, आणि PIN विसरला जातो.",
  "locked.turnedOff": "चॅट लॉक बंद आहे. लॉक केलेल्या चॅट पुन्हा चॅटमध्ये आहेत.",
  "notify.desktopOn": "डेस्कटॉप अलर्ट चालू आहेत",
  "notify.stayOff": "अलर्ट बंदच राहतील",
  "notify.pushOn": "या ब्राउझरसाठी अलर्ट चालू आहेत",
  "notify.pushOff": "या ब्राउझरसाठी अलर्ट बंद आहेत",
  "notify.closedOn": "या ब्राउझरसाठी चालू, Parley बंद असतानाही",
  "notify.closedOff": "Parley बंद असतानाही या ब्राउझरवर संदेश आणि कॉल मिळवा",
  "notify.testAlert": "चाचणी सूचना पाठवा",
  "notify.testAlertSub": "तुमच्या प्रत्येक डिव्हाइसवर एक सूचना पाठवली जाईल",
  "notify.testAlertOff": "आधी वरील सूचना सुरू करा",
  "notify.testAlertSend": "पाठवा",
  "notify.testSent": "चाचणी सूचना पाठवली. काही सेकंदात ती पोहोचायला हवी.",
  "notify.testNone": "सूचनांसाठी अद्याप एकही डिव्हाइस सेट केलेले नाही.",
  "notify.testBody": "या डिव्हाइसवर सूचना काम करत आहेत.",
  "notify.blocked": "तुमच्या ब्राउझरच्या साइट सेटिंगमध्ये ब्लॉक केले आहे",
  "notify.closedUnsupported": "Parley बंद असताना हा ब्राउझर अलर्ट दाखवू शकत नाही",
  "notify.messages": "संदेश",
  "notify.messagesSub": "एकास एक चॅटमधील नवीन संदेश",
  "notify.groups": "ग्रुप",
  "notify.groupsSub": "ग्रुप आणि घोषणांमधील नवीन संदेश",
  "notify.calls": "कॉल",
  "notify.callsSub": "येणारे व्हॉइस आणि व्हिडिओ कॉल",
  "clockOff": "तुमच्या डिव्हाइसचे घड्याळ {minutes} मिनिटे चुकीचे आहे, त्यामुळे तुम्ही पाठवलेल्या मेसेजवरील वेळ चुकीची असू शकते. डिव्हाइसच्या सेटिंग्जमध्ये स्वयंचलित तारीख आणि वेळ चालू करा.",
  "appLock.title": "अ‍ॅप लॉक",
  "appLock.note": "या डिव्हाइसवर Parley उघडण्यासाठी PIN मागतो. हे तुमच्या फोनचे लॉक नाही. हा PIN फक्त या डिव्हाइसवर राहतो आणि स्क्रीन लॉक करतो; चॅट जसे आहेत तसेच राहतात.",
  "appLock.onSub": "चालू. थोडा वेळ दूर गेल्यानंतर Parley स्वतःचा PIN मागतो",
  "appLock.offSub": "बंद. Parley PIN शिवाय उघडतो",
  "appLock.setTitle": "अ‍ॅप लॉक चालू करा",
  "appLock.turnOn": "चालू करा",
  "appLock.on": "अ‍ॅप लॉक चालू आहे",
  "appLock.off": "अ‍ॅप लॉक बंद आहे",
  "appLock.change": "PIN बदला",
  "appLock.changeSub": "नवीन अ‍ॅप लॉक PIN निवडा",
  "appLock.changed": "अ‍ॅप लॉक PIN बदलला",
  "appLock.turnOff": "अ‍ॅप लॉक बंद करा",
  "appLock.offHint": "बंद करण्यासाठी अ‍ॅप लॉक PIN टाका",
  "appLock.after": "यानंतर लॉक करा",
  "appLock.now": "लगेच",
  "appLock.oneMinute": "1 मिनिट दूर असल्यास",
  "appLock.fiveMinutes": "5 मिनिटे दूर असल्यास",
  "appLock.newPin": "नवीन PIN",
  "appLock.newPinHint": "4 ते 6 अंक",
  "appLock.again": "पुन्हा टाका",
  "appLock.currentPin": "सध्याचा PIN",
  "appLock.currentPinHint": "तुम्ही सध्या वापरत असलेला PIN",
  "appLock.enter": "तुमचा PIN टाका",
  "appLock.lockedHint": "4 ते 6 अंक",
  "appLock.lockedTitle": "Parley लॉक आहे",
  "appLock.lockedSub": "उघडण्यासाठी अ‍ॅप लॉक PIN टाका",
  "appLock.unlock": "अनलॉक करा",
  "appLock.biometric": "फिंगरप्रिंट किंवा चेहऱ्याने अनलॉक करा",
  "appLock.useBiometric": "फिंगरप्रिंट किंवा चेहरा वापरा",
  "appLock.biometricReason": "Parley अनलॉक करा",
  "import.media.clear": "मीडिया साफ करा",
  "import.media.clearTitle": "तुमच्या सर्व उपकरणांवरून मीडिया काढायचा?",
  "import.media.clearText": "या चॅटमधील फोटो, व्हिडिओ आणि फाइल्स तुमच्या सर्व उपकरणांवरून काढल्या जातील. संदेश राहतील.",
  "import.media.clearConfirm": "मीडिया साफ करा",
  "import.media.cleared": "मीडिया काढला",
  "chats.callLog": "कॉल इतिहास",
  "chats.fullQuality": "फोटो पूर्ण दर्जात पाठवा",
  "chats.fullQualitySub": "फोटोंचा आकार आणि तपशील कायम राहतो",
  "chats.callLogOff": "कॉल इतिहास हटवेपर्यंत ठेवला जातो",
  "chats.callLogOn": "{length} नंतर कॉल लॉग हटवले जातील",
  "chats.callLogNote": "जुने कॉल आपोआप हटवले जातात.",
  "notify.reactions": "प्रतिक्रिया",
  "notify.reactionsSub": "कोणी तुमच्या मेसेजवर प्रतिक्रिया दिल्यावर",
  "notify.previews": "पूर्वावलोकन दाखवा",
  "notify.previewsSub": "अलर्टमध्ये नवीन संदेशांचा मजकूर दाखवा",
  "notify.sounds": "आवाज",
  "notify.soundsSub": "प्रत्येक अलर्टसोबत एक आवाज",
  "notify.permGranted": "Parley दुसऱ्या टॅबमध्ये उघडे असताना चालू",
  "notify.permUnsupported": "या ब्राउझरमध्ये समर्थित नाही",
  "notify.permDefault": "तुम्ही दुसरीकडे असताना अलर्ट दिसू द्यायला परवानगी द्या",
  "notify.desktop": "डेस्कटॉप अलर्ट",
  "notify.allow": "परवानगी द्या",
  "notify.on": "चालू",
  "notify.off": "बंद",
  "notify.closed": "Parley बंद असताना अलर्ट",
  "notify.sendFor": "यांसाठी मला अलर्ट पाठवा",
  "notify.tone": "संदेशाचा आवाज",
  "notify.play": "{tone} वाजवा",
  "notify.toneOn": "Parley उघडे असताना संदेश येतो तेव्हा वाजते, जोपर्यंत ती चॅट स्क्रीनवर नाही किंवा म्यूट नाही.",
  "notify.toneOff": "आवाज बंद आहेत, त्यामुळे संदेश शांतपणे येतात. हा टोन ऐकण्यासाठी वरील आवाज चालू करा.",
  "notify.footer": "Parley दुसऱ्या टॅबमध्ये उघडे असताना डेस्कटॉप अलर्ट दिसतात. Parley बंद असताना येणारे अलर्ट प्रत्येक ब्राउझरसाठी सेट होतात. iPhone आणि iPad वर, आधी Parley ला तुमच्या होम स्क्रीनवर जोडा, मग तिथे ते चालू करा.",
  "tone.glass": "ग्लास",
  "tone.glassHint": "दोन तेजस्वी टॅप",
  "tone.pop": "पॉप",
  "tone.popHint": "एक झटकन वर जाणारा आवाज",
  "tone.chime": "चाइम",
  "tone.chimeHint": "तीन वर जाणाऱ्या स्वरांचे",
  "tone.drop": "ड्रॉप",
  "tone.dropHint": "खाली पडणाऱ्या पाण्याच्या थेंबाचा",
  "tone.silent": "सायलेंट",
  "tone.silentHint": "आवाज नाही",
  "storage.saved": "तुमच्या खात्यासाठी सेव्ह केलेले",
  "storage.chats": "चॅट",
  "storage.texts": "मजकूर संदेश",
  "storage.media": "फोटो, व्हॉइस नोट्स आणि स्टिकर",
  "storage.documents": "दस्तऐवज",
  "storage.none": "काहीही नाही",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "स्टेटस",
  "storage.statusesValue": "{mine} तुमचे · {others} इतरांकडून",
  "storage.calls": "कॉल लॉगमधील नोंदी",
  "storage.note": "चॅट Parley च्या सर्व्हरवर असतात, त्यामुळे तुम्ही ज्या ज्या डिव्हाइसवर साइन इन करता तिथे त्या दिसतात.",
  "storage.sent": "पाठवले",
  "storage.received": "मिळाले",
  "storage.mediaSent": "पाठवलेले फोटो, व्हिडिओ, व्हॉइस नोट्स आणि फाइल्स",
  "storage.mediaReceived": "मिळालेले फोटो, व्हिडिओ, व्हॉइस नोट्स आणि फाइल्स",
  "storage.lessData": "कॉलसाठी कमी डेटा वापरा",
  "storage.lessDataOn": "कमी दर्जा, कमी डेटा",
  "storage.lessDataOff": "पूर्ण दर्जा",
  "storage.lessDataNote": "कॉलसाठी कमी मोबाइल डेटा लागावा म्हणून कॉलची क्वालिटी कमी करते.",
  "storage.usage": "नेटवर्क वापर",
  "storage.usageNote": "{date} पासून मोजले आहे. कॉल यात समाविष्ट नाहीत.",
  "storage.resetUsage": "आकडेवारी रीसेट करा",
  "storage.power": "पॉवर सेव्हिंग",
  "storage.powerOff": "बंद",
  "storage.powerOn": "On",
  "storage.powerAuto": "आपोआप",
  "storage.powerNote": "Parley ने कमी बॅटरी वापरावी म्हणून बहुतेक ॲनिमेशन आणि इमेज थांबवते.",
  "storage.powerAutoNote": "बॅटरी {percent} च्या खाली असताना आणि चार्ज होत नसताना आपोआप चालू होते.",
  "storage.powerAutoNow": "आत्ता चालू: बॅटरी {percent} वर आहे.",
  "storage.powerAutoUnknown": "बॅटरी किती चार्ज आहे हे हा ब्राउझर सांगत नाही, त्यामुळे इथे ‘आपोआप’ बंदच राहते.",
  "a11y.motion": "हालचाल आणि कॉन्ट्रास्ट",
  "a11y.reduceMotion": "हालचाल कमी करा",
  "a11y.reduceMotionSub": "बहुतेक ॲनिमेशन बंद करा",
  "a11y.highContrast": "हाय कॉन्ट्रास्ट",
  "a11y.highContrastSub": "ठळक बॉर्डर आणि मजकूर",
  "a11y.textSize": "मजकुराचा आकार",
  "a11y.sizeDefault": "मूळ",
  "a11y.sizeLarger": "मोठा",
  "a11y.sizeLargest": "सर्वात मोठा",
  "a11y.textNote": "संपूर्ण ॲपमध्ये मजकूर मोठा होतो.",
  "help.setupSub": "तुमचे नाव आणि फोटो, आणायच्या चॅट आणि सूचना",
  "help.shortcutsSub": "शोध, नवीन चॅट, आर्काइव्ह, पाठवणे",
  "help.questions": "सामान्य प्रश्न",
  "help.q1": "एखाद्याला कसे शोधायचे?",
  "help.a1": "चॅटमधील लिहिण्याच्या बटणावर टॅप करा, आणि नाव, यूजरनेम किंवा फोन नंबरने शोधा. ज्याचे Parley वर खाते आहे तोच दिसतो.",
  "help.q2": "ग्रुप कसा सुरू करायचा?",
  "help.a2": "लिहिण्याच्या बटणावर टॅप करा, नवीन ग्रुप निवडा, लोक निवडा, मग त्याला नाव द्या.",
  "help.q3": "समुदाय म्हणजे काय?",
  "help.a3": "समुदायात एक घोषणा चॅनेल असतो, ज्यात फक्त त्याचे ॲडमिन पोस्ट करतात, आणि त्याच्या सदस्यांनी सुरू केलेले कोणतेही ग्रुप. समुदायांमधून एकात सामील व्हा.",
  "help.q4": "शेड्यूल केलेले कॉल कसे चालतात?",
  "help.a4": "कॉल उघडा आणि शेड्यूल करा वर टॅप करा, किंवा एखाद्याच्या माहितीमध्ये शेड्यूल करा वर टॅप करा. कोणाला, दिवस आणि वेळ निवडा. Parley तुम्हाला पाच मिनिटे आधी आठवण करून देते, आणि कॉल येणारे खाली असलेल्या त्याच्या कार्डवरून सुरू होतो.",
  "help.q5": "ग्रुप कॉल कसे चालतात?",
  "help.a5": "ग्रुपमधील कॉल बटणावर टॅप करा. व्हॉइस किंवा व्हिडिओ कॉल ग्रुपमधील मोकळ्या असलेल्या प्रत्येकाला रिंग करतो; व्हॉइस चॅट कोणालाही रिंग करत नाही आणि इतर लोक हवे तेव्हा सामील होतात. ग्रुपमधील कोणीही चॅटच्या वरच्या बॅनरवरून सुरू असलेल्या कॉलमध्ये सामील होऊ शकतो. 64 लोकांपर्यंत.",
  "help.q6": "चॅट कशी लपवायची?",
  "help.a6": "तिची माहिती स्क्रीन उघडा आणि चॅट लॉक चालू करा. ती चॅटच्या वर लॉक केलेल्या चॅटमध्ये जाते, जी तुमच्या PIN ने उघडते.",
  "help.version": "Parley {version}",
  "home.pick": "त्याची सेटिंग्ज पाहण्यासाठी आणि बदलण्यासाठी एक विभाग निवडा.",
  "chats.theme": "चॅटची थीम",
  "wallpaper.plain": "साधी",
  "wallpaper.photo": "तुमचा फोटो",
  "wallpaper.upload": "फोटो अपलोड करा",
  "wallpaper.change": "फोटो बदला",
  "wallpaper.uploading": "फोटो अपलोड होत आहे…",
  "wallpaper.photoSet": "फोटो चॅटची थीम म्हणून सेट झाला",
  "wallpaper.photoRemoved": "फोटो काढला",
  "wallpaper.remove": "फोटो काढा",
  "privacy.seen": "इतरांना काय दिसते",
  "privacy.seenNote": "‘माझे संपर्क’ म्हणजे ज्यांच्याशी तुम्ही चॅट केले आहे किंवा कॉल केला आहे ते लोक.",
  "privacy.everyoneSub": "Parley वरील कोणीही",
  "privacy.contactsSub": "ज्यांच्याशी तुम्ही चॅट किंवा कॉल केला आहे ते लोक",
  "privacy.hiddenSub": "सर्वांपासून लपवले",
  "privacy.noAddSub": "कोणीही तुम्हाला जोडू शकत नाही",
  "privacy.photoNote": "ज्यांना तुमचा फोटो दिसत नाही त्यांना तुमची आद्याक्षरे दिसतात.",
  "privacy.blockedTitle": "ब्लॉक केलेले",
  "privacy.blockedNote": "ब्लॉक केलेले लोक तुम्हाला संदेश पाठवू, कॉल करू किंवा तुमची प्रोफाइल पाहू शकत नाहीत.",
  "privacy.howToBlock": "एखाद्याला ब्लॉक करण्यासाठी, त्याच्या चॅटची माहिती उघडा.",
  "privacy.unblock": "अनब्लॉक करा",
  "privacy.unblockName": "{name} ला अनब्लॉक करा",
  "notify.style": "अलर्टची शैली",
  "home.invite": "मित्राला आमंत्रित करा",
  "home.inviteSub": "कोणाला तरी Parley ची लिंक पाठवा",
  "home.inviteText": "Parley वर माझ्यासोबत या",
  "help.feedbackSub": "काय चांगले चालते आणि काय चालत नाही ते टीमला सांगा",
  "help.privacy": "गोपनीयता धोरण",
  "help.privacySub": "Parley तुमच्या डेटाची हाताळणी कशी करते",
  "section.manageStorage": "स्टोरेज व्यवस्थापित करा",
  "home.storageMediaSub": "स्टोरेज, डाउनलोड",
  "chats.fullQualityHdNote": "बंद असल्यास, पाठवण्यापूर्वी फोटो लहान केले जातात.",
  "storage.device": "या डिव्हाइसवर",
  "storage.manage": "स्टोरेज व्यवस्थापित करा",
  "storage.manageSub": "या डिव्हाइसवर {size} मीडिया",
  "storage.manageSubNone": "या डिव्हाइसवर अजून कोणतेही मीडिया ठेवलेले नाही",
  "storage.network": "नेटवर्क",
  "autoDownload.title": "मीडिया ऑटो-डाउनलोड",
  "autoDownload.mobile": "मोबाइल डेटा वापरताना",
  "autoDownload.wifi": "Wi-Fi शी कनेक्ट असताना",
  "autoDownload.none": "कोणतेही मीडिया नाही",
  "autoDownload.all": "सर्व मीडिया",
  "autoDownload.photos": "फोटो",
  "autoDownload.audio": "ऑडिओ",
  "autoDownload.videos": "व्हिडिओ",
  "autoDownload.documents": "दस्तऐवज",
  "autoDownload.audioSub": "व्हॉइस संदेश आणि ऑडिओ फाइल्स",
  "autoDownload.documentsSub": "या डिव्हाइसवर ठेवले जातात, त्यामुळे लगेच उघडतात",
  "autoDownload.note": "तुमचे स्वतःचे मीडिया नेहमी दिसते. कॉम्प्युटर नेहमी Wi-Fi म्हणूनच मोजले जातात.",
  "autoDownload.sheetNote": "ज्यांवर टिक केली आहे ते या नेटवर्कवर आपोआप डाउनलोड होतात. बाकीचे टॅपची वाट पाहतात.",
  "quality.title": "मीडिया अपलोड क्वालिटी",
  "quality.row": "फोटो आणि व्हिडिओ",
  "quality.standard": "स्टँडर्ड क्वालिटी",
  "quality.standardSub": "लहान आणि लवकर जाते, मोबाइल डेटावर सर्वोत्तम",
  "quality.hd": "HD क्वालिटी",
  "quality.hdSub": "जास्त स्पष्ट, आणि साधारण चारपट मोठे",
  "quality.note": "प्रत्येक फोटो आणि व्हिडिओ तरीही दुसऱ्या पद्धतीने पाठवता येतो: पाठवण्यापूर्वी HD वर टॅप करा.",
  "manage.onDevice": "या डिव्हाइसवरील मीडिया",
  "manage.legendMedia": "मीडिया",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "हा ब्राउझर Parley ला देत असलेले स्टोरेज: {media} मीडिया, {other} इतर डेटा, {free} रिकामे",
  "manage.honest": "इथे हटवल्याने फक्त या डिव्हाइसवरची जागा मोकळी होते. फाइल्स उघडल्यावर पुन्हा डाउनलोड होतात.",
  "manage.review": "आयटम पाहून हटवा",
  "manage.large": "5 MB पेक्षा मोठे",
  "manage.chats": "चॅट",
  "manage.statuses": "स्टेटस अपडेट",
  "manage.other": "Other media",
  "manage.otherSub": "या ब्राउझरने अलीकडे न उघडलेल्या चॅटमधून",
  "manage.count_one": "{count} फाइल · {size}",
  "manage.count_other": "{count} फाइल्स · {size}",
  "manage.files_one": "{count} फाइल",
  "manage.files_other": "{count} फाइल्स",
  "manage.emptyTitle": "इथे अजून काहीही ठेवलेले नाही",
  "manage.emptyText": "तुम्ही उघडता ते मीडिया या डिव्हाइसवर ठेवले जाते, त्यामुळे ते कधीही दोनदा डाउनलोड होत नाही.",
  "manage.sort": "क्रम लावा",
  "manage.largest": "सर्वात मोठे",
  "manage.newest": "सर्वात नवीन",
  "manage.selectAll": "सर्व निवडा",
  "manage.selectNone": "काहीही निवडू नका",
  "manage.selected_one": "{count} निवडले · {size}",
  "manage.selected_other": "{count} निवडले · {size}",
  "manage.delete": "या डिव्हाइसवरून हटवा",
  "manage.deleteTitle_one": "या डिव्हाइसवरून {count} फाइल हटवायची?",
  "manage.deleteTitle_other": "या डिव्हाइसवरून {count} फाइल्स हटवायच्या?",
  "manage.deleteBody": "त्या चॅटमध्ये तशाच राहतात. तुम्ही उघडल्यावर Parley च्या सर्व्हरवरून पुन्हा डाउनलोड होतात.",
  "manage.freeUp": "जागा मोकळी करा",
  "manage.freeUpTitle": "{size} मोकळे करायचे?",
  "manage.freeUpBody": "संदेश तसेच राहतात. या चॅटचे फोटो, व्हिडिओ, व्हॉइस संदेश आणि दस्तऐवज या डिव्हाइसवरून काढले जातात, आणि तुम्ही उघडल्यावर पुन्हा डाउनलोड होतात.",
  "manage.freed": "{size} मोकळे केले",
  "manage.pick": "{name} निवडा",
  "manage.chatEmpty": "या चॅटमधील काहीही या डिव्हाइसवर नाही",
  "manage.back": "‘स्टोरेज व्यवस्थापित करा’ वर परत जा",
  "manage.file": "फाइल",
  "section.payments": "पेमेंट",
  "home.paymentsSub": "पेमेंट विनंत्यांसाठी तुमचा UPI ID",
  "payments.yourId": "तुमचा UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "name@bank सारखा UPI ID टाका.",
  "payments.nameLabel": "पैसे देणाऱ्यांना दिसणारे नाव",
  "payments.sealedNote": "तुमच्या स्वतःच्या डिव्हाइससाठी सीलबंद. तुम्ही पाठवलेल्या पेमेंट कार्डवरच इतरांना तो दिसतो.",
  "payments.saved": "UPI ID सेव्ह झाला",
  "payments.cantSave": "हे डिव्हाइस अजून तो सेव्ह करू शकत नाही. तुमच्या दुसऱ्या एखाद्या डिव्हाइसवर Parley उघडा, मग पुन्हा प्रयत्न करा.",
  "payments.emptyTitle": "तुमचा UPI ID जोडा",
  "payments.emptyBody": "म्हणजे लोक पेमेंट विनंतीवरून त्यांच्या स्वतःच्या UPI ॲपमध्ये तुम्हाला पैसे देऊ शकतील. तो तुमच्या डिव्हाइससाठी सीलबंद आहे; तुम्ही पाठवलेल्या कार्डवरच इतरांना तो दिसतो.",
  "payments.add": "UPI ID जोडा",
  "payments.change": "UPI ID बदला",
  "payments.shownAs": "{name} म्हणून दिसते",
  "payments.idNote": "तुम्ही पाठवलेल्या पेमेंट विनंत्यांमध्ये हा UPI ID कार्डमध्ये सीलबंद असतो.",
  "payments.showQr": "माझा UPI QR दाखवा",
  "payments.showQrSub": "कोणीही स्कॅन करून तुम्हाला पैसे देऊ शकेल असा कोड",
  "payments.qrLabel": "{name} यांना पैसे देण्यासाठी UPI QR कोड",
  "payments.qrScan": "पैसे देण्यासाठी कोणत्याही UPI ॲपने स्कॅन करा",
  "payments.remove": "UPI ID काढा",
  "payments.removeTitle": "तुमचा UPI ID काढायचा?",
  "payments.removeBody": "तो तुमच्या सर्व डिव्हाइसवरून काढला जातो. आधीच पाठवलेल्या कार्डमध्ये असलेला UPI ID तसाच राहतो.",
  "payments.lockedTitle": "तुमच्या इतर डिव्हाइसवर सेव्ह केलेला",
  "payments.lockedSub": "फक्त तुमची डिव्हाइसच वाचू शकतील असा सीलबंद",
  "payments.lockedNote": "Parley उघडे असलेल्या तुमच्या दुसऱ्या एखाद्या डिव्हाइसने या डिव्हाइसला की पाठवली की तो इथे दिसेल.",
  "payments.lockedForm": "तुमचा सेव्ह केलेला UPI ID तुमच्या इतर डिव्हाइससाठी सीलबंद आहे आणि इथे अजून वाचता येत नाही. त्यांपैकी एकावर Parley उघडा, किंवा इथे टाइप करा.",
  "payments.howTitle": "पेमेंट कसे काम करतात",
  "payments.how1": "चॅटमध्ये जोडा → पेमेंट वापरून तुम्ही कोणाकडे पैसे मागू शकता, ग्रुपमध्ये बिल वाटू शकता, किंवा कोणाला पैसे देऊ शकता. ‘UPI ने पैसे द्या’ पैसे देणाऱ्याचे स्वतःचे UPI ॲप रक्कम भरून उघडते; कॉम्प्युटरवर स्कॅन करण्यासाठी UPI QR कोड दाखवते.",
  "payments.how2": "Parley पैसे पाठवत नाही आणि पेमेंट पाहू शकत नाही. “मी पैसे दिले” आणि “मिळाले” हे लोक कार्डवर स्वतः टॅप करतात, त्यामुळे खात्री करण्यासाठी तुमचे UPI ॲप किंवा बँक तपासा.",
  "payments.how3": "कार्ड एंड-टू-एंड एन्क्रिप्टेड असतात: रक्कम, नोट किंवा कोणाचाही UPI ID सर्व्हरला कधीच दिसत नाही.",
  "import.auto": "फाइलमधील प्रत्येक चॅट एकाच वेळी येते. Parley प्रत्येकीत तुमचे नाव शोधते.",
  "import.source.whatsapp": "तुम्ही एक्सपोर्ट केलेली .zip किंवा .txt निवडा",
  "import.source.telegram": "तुम्ही एक्सपोर्ट केलेली result.json निवडा",
  "chatBackup.downloaded": "डाउनलोड झाले",
  "chats.callLogKeep": "हटवेपर्यंत ठेवा",
  "chats.callLogKeepSub": "तुम्ही हटवेपर्यंत कॉल राहतात.",
  "chats.callLogDay": "1 दिवस",
  "chats.callLogDaySub": "एका दिवसानंतर कॉल हटवले जातात.",
  "chats.callLogWeek": "1 आठवडा",
  "chats.callLogWeekSub": "एका आठवड्यानंतर कॉल हटवले जातात.",
  "chats.callLogQuarter": "3 महिने",
  "chats.callLogQuarterSub": "तीन महिन्यांनंतर कॉल हटवले जातात.",
  "data.downloadAction": "डाउनलोड करा",
  "data.started": "डाउनलोड सुरू झाले",
  "data.preparing": "तुमचे डाउनलोड तयार होत आहे",
  "notify.status": "स्टेटस",
  "notify.statusSub": "कोणी स्टेटस अपडेटमध्ये तुमचा उल्लेख केल्यावर अलर्ट",
  "notify.outgoingSound": "पाठवलेल्या संदेशांचा आवाज",
  "notify.outgoingSoundSub": "तुम्ही संदेश पाठवल्यावर चॅटचा आवाज वाजतो",
  "security.title": "सुरक्षा",
  "security.notify": "सुरक्षा सूचना",
  "appearance.themeAuto": "आपोआप",
  "appearance.themeNote": "‘आपोआप’ तुमच्या फोनची लाइट किंवा डार्क सेटिंग पाळते.",
  "security.notifyOn": "तुमचे खाते नवीन ठिकाणी साइन इन झाल्यावर तुमच्या इतर डिव्हाइसवर सूचना मिळवा.",
  "security.alertTitle": "तुमच्या खात्यात नवीन साइन-इन",
  "security.alertBody": "{device}. हे तुम्ही नसाल, तर सेटिंग्ज → लिंक केलेली डिव्हाइस मध्ये जाऊन ते साइन आउट करा.",
  "strict.group": "कडक मोड",
  "strict.title": "कडक मोड",
  "strict.sub": "सर्वात कडक प्रायव्हसी आणि सुरक्षा",
  "strict.onSub": "फक्त संपर्कच तुमच्यापर्यंत पोहोचू शकतात",
  "strict.offNote": "ज्यांना लक्ष्य केले जाऊ शकते त्यांच्यासाठी: पत्रकार, कार्यकर्ते, सार्वजनिक व्यक्ती, किंवा ज्यांना त्रास दिला जात आहे.",
  "strict.onNote": "हा चालू असताना याने बदललेल्या सेटिंग्ज तशाच राहतात. बंद केल्यावर त्या पूर्वीसारख्या होतात.",
  "strict.held": "हे कडक मोडने सेट केले आहे. बदलण्यासाठी कडक मोड बंद करा.",
  "strict.heldShort": "कडक मोड चालू असल्यामुळे बंद",
  "strict.askTitle": "कडक मोड चालू करायचा?",
  "strict.askBody": "अनोळखी लोक स्कॅम आणि स्पायवेअरसाठी वापरतात ते मार्ग बंद करते.",
  "strict.lineMessages": "फक्त संपर्कच तुम्हाला मेसेज करू शकतात",
  "strict.lineProfile": "फक्त संपर्कांना तुमचे लास्ट सीन, फोटो आणि अबाउट दिसते",
  "strict.lineGroups": "फक्त संपर्कच तुम्हाला ग्रुपमध्ये जोडू शकतात",
  "strict.lineCalls": "अनोळखी लोकांचे कॉल वाजत नाहीत",
  "strict.lineIp": "कॉल Parley च्या रिलेमधून जातात, तुमचा IP लपवून",
  "strict.lineLinks": "लिंक प्रिव्ह्यू नाहीत",
  "strict.lineAlerts": "सुरक्षा सूचना चालू राहतात",
  "strict.askNote": "कधीही बंद करा, सर्व पूर्वीसारखे होईल.",
  "strict.turnOn": "चालू करा",
  "strict.turnedOn": "कडक मोड चालू आहे",
  "strict.turnedOff": "कडक मोड बंद आहे. तुमच्या सेटिंग्ज पूर्वीसारख्या झाल्या आहेत.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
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

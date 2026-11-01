import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const hi: Translation<typeof en> = {
  "import.contacts.title": "फ़ाइल से संपर्क",
  "import.contacts.text": "अपने फ़ोन, iCloud या Google Contacts से संपर्कों की फ़ाइल (.vcf) इस्तेमाल करें।",
  "import.contacts.choose": "संपर्कों वाली फ़ाइल चुनें",
  "import.contacts.count_one": "नंबर वाला {count} संपर्क",
  "import.contacts.count_other": "नंबर वाले {count} संपर्क",
  "import.contacts.find": "Parley पर खोजें",
  "import.contacts.error": "इस फ़ाइल में नंबर वाला कोई संपर्क नहीं है।",
  "import.row.title": "चैट इंपोर्ट करें",
  "import.row.sub": "WhatsApp या Telegram से चैट लाएं",
  "import.title": "इंपोर्ट की गई चैट",
  "import.empty.title": "कोई इंपोर्ट की गई चैट नहीं है",
  "import.empty.text": "आप जो चैट इंपोर्ट करते हैं वे एंड-टू-एंड एन्क्रिप्टेड होती हैं। वे आपके सभी डिवाइस पर दिखती हैं, और Parley उन्हें पढ़ नहीं सकता।",
  "import.count_one": "{count} संदेश",
  "import.count_other": "{count} संदेश",
  "import.files_one": "{count} फ़ाइल",
  "import.files_other": "{count} फ़ाइलें",
  "import.choose": "फ़ाइल चुनें",
  "import.another": "दूसरी फ़ाइल चुनें",
  "import.reading": "फ़ाइल पढ़ी जा रही है…",
  "import.review.title": "चुनें कि क्या लाना है",
  "import.review.text": "जो चैट लानी हैं उन पर टिक करें। फिर हर चैट में अपना नाम चुनें।",
  "import.review.me": "इनमें से आप कौन हैं?",
  "import.review.notSure": "पता नहीं",
  "import.review.import_one": "{count} चैट इंपोर्ट करें",
  "import.review.import_other": "{count} चैट इंपोर्ट करें",
  "import.review.none": "एक चैट चुनें",
  "import.saving": "इंपोर्ट हो रहा है… {done} / {total}",
  "import.done.title": "चैट इंपोर्ट हो गईं",
  "import.done.text": "ये अब यहाँ हैं, और सिंक होते ही आपके बाकी डिवाइस तक पहुँच जाएँगी।",
  "import.missing_one": "{count} फ़ाइल एक्सपोर्ट में नहीं थी, इसलिए दिखाई नहीं जा सकती।",
  "import.missing_other": "{count} फ़ाइलें एक्सपोर्ट में नहीं थीं, इसलिए दिखाई नहीं जा सकतीं।",
  "import.error.notExport": "यह WhatsApp या Telegram का एक्सपोर्ट नहीं है।",
  "import.error.read": "Parley यह फ़ाइल नहीं पढ़ पाया।",
  "import.viewer.note": "एंड-टू-एंड एन्क्रिप्टेड। Parley ये चैट नहीं पढ़ सकता, और ये आपके सभी डिवाइस पर दिखती हैं।",
  "import.syncing": "आपके बाकी डिवाइस पर भेजा जा रहा है…",
  "import.media.missing": "एक्सपोर्ट में नहीं है",
  "import.media.open": "खोलें",
  "import.remove": "चैट हटाएं",
  "import.remove.title": "यह चैट हटाएं?",
  "import.remove.text": "यह इस डिवाइस और आपके बाकी डिवाइस से हटा दी जाएगी। आपकी एक्सपोर्ट फ़ाइल नहीं बदलेगी।",
  "import.remove.confirm": "हटाएं",
  "import.how.title": "एक्सपोर्ट कैसे करें",
  "import.how.whatsapp": "WhatsApp में चैट खोलें, फिर चैट निर्यात करें चुनें। फ़ोटो और वॉइस नोट लाने के लिए मीडिया शामिल करें चुनें, फिर फ़ाइल सेव करें।",
  "import.how.telegram": "Telegram Desktop में चैट इतिहास निर्यात करें चुनें और JSON चुनें। फिर वह फ़ाइल यहां चुनें।",
  "privacy.messagesQuestion": "आपको संदेश कौन भेज सकता है",
  "privacy.messagesNote": "जो आपको मैसेज नहीं कर सकता, उसे चैट शुरू करने की कोशिश करने पर बता दिया जाता है।",
  "privacy.noMessagesSub": "आपसे कोई नई चैट शुरू नहीं कर सकता",
  "backup.sub": "अपने संदेश ऐसी फ़ाइल में रखें जिसे सिर्फ़ आपका पासफ़्रेज़ खोल सके",
  "backup.saveTitle": "बैकअप सेव करें",
  "backup.saveBody": "Parley इस ब्राउज़र पर पढ़े गए संदेश एक फ़ाइल में लिखता है और उसे आपके पासफ़्रेज़ से एन्क्रिप्ट करता है। Parley यह फ़ाइल नहीं रखता। अगर पासफ़्रेज़ खो गया, तो बैकअप नहीं खुलेगा।",
  "backup.passphrase": "पासफ़्रेज़",
  "backup.again": "फिर से लिखें",
  "backup.save": "बैकअप सेव करें",
  "backup.saving": "बैकअप बन रहा है…",
  "backup.saved_one": "{count} संदेश का बैकअप सेव हुआ।",
  "backup.saved_other": "{count} संदेशों का बैकअप सेव हुआ।",
  "backup.restoreTitle": "बैकअप वापस लाएँ",
  "backup.restoreBody": "बैकअप फ़ाइल चुनें और उसका पासफ़्रेज़ लिखें। संदेश इस ब्राउज़र पर वापस आ जाएँगे, और पेज दोबारा लोड होगा।",
  "backup.file": "बैकअप फ़ाइल",
  "backup.restore": "वापस लाएँ",
  "backup.restoring": "वापस लाया जा रहा है…",
  "backup.restored_one": "{count} संदेश वापस आया। पेज दोबारा लोड हो रहा है…",
  "backup.restored_other": "{count} संदेश वापस आए। पेज दोबारा लोड हो रहा है…",
  "section.chatBackup": "चैट बैकअप",
  "chatBackup.row": "चैट बैकअप",
  "chatBackup.rowOff": "बंद",
  "chatBackup.rowLast": "आखिरी बैकअप: {when}",
  "chatBackup.rowNone": "चालू है, पहला बैकअप अभी पूरा नहीं हुआ",
  "chatBackup.offTitle": "अपनी चैट का बैकअप लें",
  "chatBackup.offBody": "फ़ोन खो जाने या बदलने पर अपने मैसेज वापस पाएँ, किसी और डिवाइस की ज़रूरत के बिना। बैकअप सिर्फ़ आपकी रिकवरी कोड या पासकी से खुल सकता है। Parley इसे नहीं खोल सकता।",
  "chatBackup.turnOn": "बैकअप चालू करें",
  "chatBackup.onTitle": "आपकी चैट का बैकअप ले लिया गया है",
  "chatBackup.noneYetTitle": "बैकअप चालू है",
  "chatBackup.noneYet": "पहला बैकअप अभी पूरा नहीं हुआ है।",
  "chatBackup.lastBackup": "आखिरी बैकअप",
  "chatBackup.size": "साइज़",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "इस डिवाइस पर बनाया गया",
  "chatBackup.madeOn": "{device} पर बनाया गया",
  "chatBackup.otherDevice": "आपके बैकअप {device} बनाता है। इस डिवाइस पर बनाने के लिए अभी बैकअप लें।",
  "chatBackup.deviceGone": "जिस डिवाइस ने आपके बैकअप बनाए थे, वह साइन आउट हो चुका है। इस डिवाइस से जारी रखने के लिए अभी बैकअप लें।",
  "chatBackup.olderOnServer": "Parley के सर्वर पर इस डिवाइस के आखिरी बैकअप से पुराना बैकअप दर्ज है, इसलिए अब नया बैकअप ज़रूरी है।",
  "chatBackup.backUpNow": "अभी बैकअप लें",
  "chatBackup.preparing": "आपके मैसेज सील किए जा रहे हैं…",
  "chatBackup.backingUp": "बैकअप हो रहा है… {percent}",
  "chatBackup.sent": "{size} भेजा गया, एंड-टू-एंड एन्क्रिप्टेड",
  "chatBackup.finishing": "पूरा किया जा रहा है…",
  "chatBackup.doneToast": "आपकी चैट का बैकअप ले लिया गया है।",
  "chatBackup.settings": "बैकअप",
  "chatBackup.frequency": "अपने-आप बैकअप लें",
  "chatBackup.daily": "रोज़",
  "chatBackup.dailySub": "दिन में एक बार, जब Parley खुला हो",
  "chatBackup.weekly": "हर हफ़्ते",
  "chatBackup.weeklySub": "हफ़्ते में एक बार, जब Parley खुला हो",
  "chatBackup.monthly": "हर महीने",
  "chatBackup.monthlySub": "महीने में एक बार, जब Parley खुला हो",
  "chatBackup.off": "बंद",
  "chatBackup.offSub": "सिर्फ़ तब जब आप “अभी बैकअप लें” पर टैप करें",
  "chatBackup.videos": "वीडियो शामिल करें",
  "chatBackup.videosOn": "नए फ़ोन पर वीडियो चलेंगे",
  "chatBackup.videosOff": "नए फ़ोन पर वीडियो लॉक रहेंगे",
  "chatBackup.wifi": "सिर्फ़ वाई-फ़ाई पर बैकअप लें",
  "chatBackup.wifiOn": "अपने-आप होने वाले बैकअप वाई-फ़ाई का इंतज़ार करते हैं",
  "chatBackup.wifiOff": "अपने-आप होने वाले बैकअप मोबाइल डेटा का भी इस्तेमाल करते हैं",
  "chatBackup.settingsNote": "बैकअप में आपके मैसेज का टेक्स्ट और आपकी फ़ोटो, वीडियो और डॉक्यूमेंट की कुंजियाँ होती हैं। फ़ाइलें खुद Parley के सर्वर पर सील होकर रहती हैं, इसलिए बैकअप छोटा रहता है।",
  "chatBackup.protection": "एंड-टू-एंड एन्क्रिप्शन",
  "chatBackup.byKey": "रिकवरी कोड से सुरक्षित",
  "chatBackup.byKeySub": "आपका 64 अंकों वाला कोड इसे खोलता है",
  "chatBackup.byPasskey": "पासकी से सुरक्षित",
  "chatBackup.byPasskeySub": "आपका फ़िंगरप्रिंट, चेहरा या स्क्रीन लॉक इसे खोलता है",
  "chatBackup.protectionNote": "Parley आपका बैकअप नहीं खोल सकता, न उसकी कुंजी रीसेट कर सकता है। आपके कोड या पासकी के बिना बैकअप वापस नहीं लाया जा सकता।",
  "chatBackup.changeTitle": "सुरक्षा बदलें",
  "chatBackup.changeKey": "रिकवरी कोड बदलें",
  "chatBackup.changeKeySub": "नया कोड लें। पुराना काम करना बंद कर देगा।",
  "chatBackup.usePasskey": "इसकी जगह पासकी इस्तेमाल करें",
  "chatBackup.usePasskeySub": "अपने फ़िंगरप्रिंट, चेहरे या स्क्रीन लॉक से इसे अनलॉक करें",
  "chatBackup.useKey": "इसकी जगह रिकवरी कोड इस्तेमाल करें",
  "chatBackup.useKeySub": "64 अंकों का कोड जो किसी भी फ़ोन पर काम करता है",
  "chatBackup.changeNote": "आपका बैकअप तुरंत फिर से सील हो जाता है। ऐसा होते ही पुरानी सुरक्षा काम करना बंद कर देती है।",
  "chatBackup.restoreRow": "बैकअप से वापस लाएँ",
  "chatBackup.restoreRowSub": "इस डिवाइस पर अपने बैकअप से मैसेज वापस लाएँ",
  "chatBackup.fileGroup": "बैकअप फ़ाइल",
  "chatBackup.fileRow": "बैकअप फ़ाइल",
  "chatBackup.turnOff": "बैकअप बंद करें",
  "chatBackup.turnOffSub": "Parley के सर्वर से आपका बैकअप डिलीट करता है",
  "chatBackup.turnOffTitle": "चैट बैकअप बंद करें?",
  "chatBackup.turnOffBody": "आपका बैकअप अभी Parley के सर्वर से डिलीट हो जाएगा। आपके डिवाइस पर मौजूद मैसेज बने रहेंगे।",
  "chatBackup.turnOffAction": "बंद करें",
  "chatBackup.turnedOff": "चैट बैकअप बंद है। आपका बैकअप डिलीट कर दिया गया।",
  "chatBackup.protectTitle": "अपने बैकअप को सुरक्षित करें",
  "chatBackup.protectBody": "चुनें कि आपका बैकअप कैसे खुले। Parley इसे न खोल सकता है, न आपके लिए रीसेट कर सकता है।",
  "chatBackup.passkeyOption": "पासकी",
  "chatBackup.passkeyOptionSub": "आपका फ़िंगरप्रिंट, चेहरा या स्क्रीन लॉक। सबसे अच्छा तब जब आपकी पासकी आपके साथ नए फ़ोन पर जाती हों।",
  "chatBackup.passkeyNo": "यह ब्राउज़र पासकी से बैकअप लॉक नहीं कर सकता।",
  "chatBackup.keyOption": "64 अंकों वाला रिकवरी कोड",
  "chatBackup.keyOptionSub": "इसे लिख लें या पासवर्ड मैनेजर में रखें। किसी भी फ़ोन पर काम करता है।",
  "chatBackup.recommended": "सुझाया गया",
  "chatBackup.continue": "जारी रखें",
  "chatBackup.keyTitle": "आपका रिकवरी कोड",
  "chatBackup.keyBody": "इसे लिख लें या किसी सुरक्षित जगह सेव करें, इस फ़ोन से दूर। चैट वापस लाने के लिए इसकी ज़रूरत होगी, और Parley इसे दोबारा नहीं दिखा सकता।",
  "chatBackup.keyAria": "रिकवरी कोड, 4-4 अंकों के 16 समूह",
  "chatBackup.copy": "कॉपी करें",
  "chatBackup.copied": "कोड कॉपी हो गया। इसे किसी सुरक्षित जगह पेस्ट करें।",
  "chatBackup.download": "फ़ाइल के रूप में सेव करें",
  "chatBackup.saved": "मैंने सेव कर लिया",
  "chatBackup.group": "समूह {n}",
  "chatBackup.groupDigits": "समूह {n}: {digits}",
  "chatBackup.confirmTitle": "अपना कोड पक्का करें",
  "chatBackup.confirmBody": "अपने रिकवरी कोड के समूह {a} और {b} टाइप करें, ताकि पक्का हो कि आपके पास यह है।",
  "chatBackup.confirmWrong": "यह आपके कोड से मेल नहीं खाता। उन दोनों समूहों को देखें और फिर से कोशिश करें।",
  "chatBackup.showAgain": "कोड दिखाएँ",
  "chatBackup.confirm": "बैकअप चालू करें",
  "chatBackup.confirmChange": "नया कोड इस्तेमाल करें",
  "chatBackup.passkeyWaiting": "बैकअप लॉक करने के लिए अपनी पासकी इस्तेमाल करें…",
  "chatBackup.passkeyName": "चैट बैकअप",
  "chatBackup.keyFileTitle": "Parley चैट बैकअप: @{handle} का रिकवरी कोड",
  "chatBackup.keyFileNote": "इसे अपने फ़ोन से दूर किसी सुरक्षित जगह रखें। यह आपका चैट बैकअप खोलता है, और Parley इसे रीसेट नहीं कर सकता।",
  "chatBackup.restoreTitle": "अपनी चैट वापस लाएँ",
  "chatBackup.restoreFrom": "{when} का बैकअप",
  "chatBackup.restoreSize": "{size}, {device} पर बनाया गया",
  "chatBackup.restoreBody": "बैकअप चालू करते समय आपने जो रिकवरी कोड सेव किया था, उसे डालें।",
  "chatBackup.restorePasskeyBody": "यह बैकअप पासकी से लॉक है। चैट वापस लाने के लिए इसे इस्तेमाल करें।",
  "chatBackup.keyLabel": "रिकवरी कोड",
  "chatBackup.keyPlaceholder": "64 अंक",
  "chatBackup.keyCount": "64 में से {count} अंक",
  "chatBackup.restore": "वापस लाएँ",
  "chatBackup.restorePasskey": "पासकी से वापस लाएँ",
  "chatBackup.notNow": "अभी नहीं",
  "chatBackup.checking": "आपका कोड जाँचा जा रहा है…",
  "chatBackup.downloading": "{total} में से {got}",
  "chatBackup.restoring": "वापस लाया जा रहा है… {percent}",
  "chatBackup.restoredTitle": "चैट वापस आ गईं",
  "chatBackup.restored_one": "आपके बैकअप से {count} मैसेज वापस आया।",
  "chatBackup.restored_other": "आपके बैकअप से {count} मैसेज वापस आए।",
  "chatBackup.restoredNone": "आपके बैकअप में जो कुछ था, वह पहले से इस डिवाइस पर था।",
  "chatBackup.restoredNote": "{when} के बाद आया कोई मैसेज तब तक “इस मैसेज का इंतज़ार” दिखाता है जब तक आप “फिर से माँगें” पर टैप न करें, ताकि भेजने वाले का फ़ोन उसे फिर से भेज दे।",
  "chatBackup.close": "हो गया",
  "chatBackup.unlockTitle": "इस डिवाइस से बैकअप लें",
  "chatBackup.unlockBody": "अपना रिकवरी कोड एक बार डालें, ताकि यह डिवाइस आपके बैकअप बना सके।",
  "chatBackup.unlockPasskeyBody": "अपनी पासकी एक बार इस्तेमाल करें, ताकि यह डिवाइस आपके बैकअप बना सके।",
  "chatBackup.unlock": "जारी रखें",
  "chatBackup.unlockPasskey": "पासकी इस्तेमाल करें",
  "chatBackup.offerOther": "आप साइन इन किए हुए किसी फ़ोन या कंप्यूटर से इस डिवाइस को मंज़ूरी भी दे सकते हैं।",
  "back": "सेटिंग्स पर वापस जाएँ",
  "title": "सेटिंग्स",
  "section.account": "खाता",
  "section.privacy": "प्राइवेसी",
  "section.devices": "लिंक किए गए डिवाइस",
  "section.chats": "चैट",
  "section.notifications": "नोटिफ़िकेशन",
  "section.appearance": "दिखावट",
  "section.accessibility": "सुलभता",
  "section.storage": "आपका डेटा",
  "section.help": "मदद और जानकारी",
  "section.notFound": "नहीं मिला",
  "section.missing": "सेटिंग्स का यह पेज मौजूद नहीं है।",
  "appearance.theme": "थीम",
  "appearance.themeLight": "लाइट",
  "appearance.themeDark": "डार्क",
  "appearance.languageHint": "मेन्यू और लेबल तुरंत बदल जाते हैं। मैसेज उसी भाषा में रहते हैं जिसमें वे लिखे गए थे।",
  "home.aboutEmpty": "अपना परिचय जोड़ें",
  "home.accountSub": "प्रोफ़ाइल, यूज़रनेम, पासवर्ड",
  "home.privacySub": "आख़िरी बार देखा गया, पढ़ने की रसीद",
  "home.devicesSub": "आप कहाँ साइन इन हैं",
  "home.chatsSub": "बैकअप, इतिहास, फ़ोटो क्वालिटी",
  "home.notificationsSub": "मैसेज, ग्रुप और कॉल",
  "home.accessibilitySub": "थीम, टेक्स्ट का आकार, भाषा",
  "home.helpSub": "सवाल, बग रिपोर्ट, प्राइवेसी",
  "home.signOut": "साइन आउट करें",
  "home.signingOut": "साइन आउट हो रहा है…",
  "home.signOutTitle": "क्या आप Parley से साइन आउट करना चाहते हैं?",
  "home.signOutBody": "यह ब्राउज़र आपकी चैट और कुंजियाँ भूल जाएगा। आप कभी भी फिर से साइन इन कर सकते हैं।",
  "home.signOutAction": "साइन आउट करें",
  "home.signedInAs": "{handle} के रूप में साइन इन",
  "account.photoUpdated": "प्रोफ़ाइल फ़ोटो बदल दी गई",
  "account.photoRemoved": "प्रोफ़ाइल फ़ोटो हटा दी गई",
  "account.name": "नाम",
  "account.about": "परिचय",
  "account.saveProfile": "प्रोफ़ाइल सेव करें",
  "account.profileSaved": "प्रोफ़ाइल सेव हो गई",
  "account.saving": "सेव हो रहा है…",
  "profile.editName": "नाम बदलें",
  "profile.editAbout": "परिचय बदलें",
  "profile.addAbout": "अपने बारे में एक पंक्ति लिखें",
  "profile.hint": "अपना नाम, परिचय या बैनर छूकर बदलें।",
  "profile.bannerUpdated": "बैनर बदल दिया गया",
  "profile.bannerRemoved": "बैनर हटा दिया गया",
  "qr.open": "QR कोड",
  "qr.title": "QR कोड",
  "qr.mine": "मेरा कोड",
  "qr.scan": "कोड स्कैन करें",
  "qr.contact": "Parley कॉन्टैक्ट",
  "qr.codeLabel": "Parley पर {name} को मैसेज करने के लिए QR कोड",
  "qr.private": "आपका QR कोड निजी है। आप इसे जिसके साथ भी शेयर करते हैं, वह इसे स्कैन करके आपको मैसेज कर सकता है, भले ही आपको सिर्फ़ आपके कॉन्टैक्ट मैसेज कर सकते हों।",
  "qr.copyLink": "लिंक कॉपी करें",
  "qr.copied": "लिंक कॉपी हो गया",
  "qr.shareText": "Parley पर {name} को मैसेज करें",
  "qr.reset": "QR कोड रीसेट करें",
  "qr.resetTitle": "अपना QR कोड रीसेट करें?",
  "qr.resetBody": "आपका मौजूदा QR कोड और लिंक काम करना बंद कर देंगे। जिनके पास ये हैं, उन्हें आपका नया कोड चाहिए होगा।",
  "qr.resetAction": "रीसेट करें",
  "qr.resetDone": "QR कोड रीसेट हो गया",
  "qr.pointCamera": "कैमरे को किसी Parley QR कोड की ओर करें",
  "qr.scanHint": "किसी का Parley QR कोड स्कैन करें, ताकि पता चले कि वह कौन है और आप उन्हें मैसेज कर सकें।",
  "qr.fromPhoto": "फ़ोटो से स्कैन करें",
  "qr.scanAgain": "फिर से स्कैन करें",
  "qr.reading": "फ़ोटो पढ़ी जा रही है…",
  "bump.open": "बंप करके साझा करें",
  "bump.title": "बंप करके साझा करें",
  "bump.listenTitle": "फ़ोनों को एक-दूसरे से छुआएँ",
  "bump.timeout": "कोई फ़ोन पास नहीं आया",
  "bump.again": "फिर से कोशिश करें",
  "bump.noSound": "यह ब्राउज़र आवाज़ से साझा नहीं कर सकता",
  "bump.micOff": "बंप के लिए Parley को माइक्रोफ़ोन की अनुमति दें",
  "bump.save": "कॉन्टैक्ट सेव करें",
  "bump.notNow": "अभी नहीं",
  "bump.saved": "आपके कॉन्टैक्ट में सेव हो गया",
  "username.title": "यूज़रनेम",
  "username.changed": "अब आपका यूज़रनेम {handle} है",
  "username.wait": "आपने हाल ही में अपना यूज़रनेम बदला है। आप इसे {date} को फिर से बदल सकेंगे।",
  "username.invalid": "3 से 24 तक छोटे अंग्रेज़ी अक्षर, अंक, बिंदु या अंडरस्कोर इस्तेमाल करें।",
  "username.rules": "3 से 24 तक छोटे अंग्रेज़ी अक्षर, अंक, बिंदु या अंडरस्कोर। आप इसे 14 दिन में एक बार बदल सकते हैं।",
  "username.change": "यूज़रनेम बदलें",
  "phone.title": "फ़ोन नंबर",
  "phone.placeholder": "ज़रूरी नहीं, जैसे +91 98765 43210",
  "phone.hint": "Parley पर खोजते समय लोग आपको नंबर से ढूँढ सकते हैं। खोज के नतीजों में आपका नंबर किसी को कभी नहीं दिखता।",
  "phone.save": "नंबर सेव करें",
  "phone.saved": "फ़ोन नंबर सेव हो गया",
  "phone.removed": "फ़ोन नंबर हटा दिया गया",
  "password.title": "पासवर्ड",
  "password.mismatch": "नए पासवर्ड मेल नहीं खाते।",
  "password.changed": "पासवर्ड बदल गया। बाकी डिवाइस साइन आउट कर दिए गए।",
  "password.current": "मौजूदा पासवर्ड",
  "password.newPlaceholder": "नया पासवर्ड ({min} या ज़्यादा अक्षर)",
  "password.new": "नया पासवर्ड",
  "password.againPlaceholder": "नया पासवर्ड फिर से लिखें",
  "password.confirm": "नए पासवर्ड की पुष्टि करें",
  "password.changing": "बदला जा रहा है…",
  "password.change": "पासवर्ड बदलें",
  "twoStep.title": "दो-चरण वेरिफ़िकेशन",
  "passkeys.title": "पासकी",
  "passkeys.intro": "पासवर्ड की जगह अपनी फ़िंगरप्रिंट, चेहरे या स्क्रीन लॉक से साइन इन करें।",
  "passkeys.none": "अभी कोई पासकी नहीं।",
  "passkeys.addedOn": "जोड़ी गई {date}",
  "passkeys.lastUsed": "आखिरी बार इस्तेमाल {date}",
  "passkeys.neverUsed": "अभी इस्तेमाल नहीं हुई",
  "passkeys.namePlaceholder": "इस पासकी का नाम रखें",
  "passkeys.add": "पासकी जोड़ें",
  "passkeys.remove": "हटाएँ",
  "passkeys.removeTitle": "यह पासकी हटाएँ?",
  "passkeys.removeText": "इससे फिर साइन इन नहीं कर पाएँगे।",
  "passkeys.removed": "पासकी हटा दी गई",
  "passkeys.added": "पासकी जोड़ दी गई",
  "passkeys.unsupported": "यह ब्राउज़र पासकी इस्तेमाल नहीं कर सकता।",
  "passkeys.defaultName": "पासकी",
  "twoStep.turnedOn": "दो-चरण वेरिफ़िकेशन चालू है",
  "twoStep.turnedOff": "दो-चरण वेरिफ़िकेशन बंद है",
  "twoStep.checking": "जाँच हो रही है…",
  "twoStep.onText": "चालू है। साइन इन करने के लिए आपके ऑथेंटिकेटर ऐप का कोड चाहिए।",
  "twoStep.yourPassword": "आपका पासवर्ड",
  "twoStep.passwordLabel": "दो-चरण वेरिफ़िकेशन बंद करने के लिए पासवर्ड",
  "twoStep.turnOff": "बंद करें",
  "twoStep.turnOffButton": "दो-चरण वेरिफ़िकेशन बंद करें",
  "twoStep.setupText": "यह कुंजी किसी ऑथेंटिकेटर ऐप में जोड़ें, फिर वह जो छह अंकों का कोड दिखाए उसे नीचे डालें।",
  "twoStep.copyKey": "सेटअप की कॉपी करें",
  "twoStep.keyCopied": "सेटअप की कॉपी हो गई",
  "twoStep.codePlaceholder": "6 अंकों का कोड",
  "twoStep.codeLabel": "आपके ऐप का कोड",
  "twoStep.turnOn": "चालू करें",
  "twoStep.offText": "बंद है। नए डिवाइस से साइन इन के लिए एक दूसरा चरण जोड़ें।",
  "twoStep.setUp": "सेट अप करें",
  "recovery.title": "रिकवरी कोड",
  "recovery.created": "नया रिकवरी कोड बन गया। पुराना अब काम नहीं करता।",
  "recovery.text": "भूला हुआ पासवर्ड रीसेट करने के लिए यह कोड अपने यूज़रनेम के साथ इस्तेमाल करें। नया कोड बनाने पर पुराना काम करना बंद कर देता है।",
  "recovery.passwordLabel": "नया रिकवरी कोड बनाने के लिए पासवर्ड",
  "recovery.createCode": "नया कोड बनाएँ",
  "recovery.createNew": "नया रिकवरी कोड बनाएँ",
  "recovery.sheetTitle": "आपका नया रिकवरी कोड",
  "recovery.sheetText": "इसे लिखकर किसी सुरक्षित जगह रखें। यह दोबारा नहीं दिखाया जाएगा।",
  "recovery.saved": "मैंने इसे सेव कर लिया",
  "data.download": "मेरा डेटा डाउनलोड करें",
  "data.downloadSub": "आपकी चैट, कॉल, स्टेटस, सेटिंग्स और मीडिया की एक ZIP फ़ाइल",
  "deleteAccount.row": "खाता डिलीट करें",
  "deleteAccount.rowSub": "आपकी प्रोफ़ाइल, आपकी शुरू की गई चैट और आपका डेटा हटा देता है",
  "deleteAccount.title": "अपना खाता डिलीट करें?",
  "deleteAccount.body": "इसे वापस नहीं किया जा सकता। आप हर ग्रुप से निकल जाएँगे, आपके मैसेज आपकी चैट से हटा दिए जाएँगे, और आपके कॉन्टैक्ट को आपकी जगह “डिलीट किया गया खाता” दिखेगा।",
  "deleteAccount.name": "डिलीट किया गया खाता",
  "deleteAccount.passwordLabel": "खाता डिलीट करने के लिए पासवर्ड",
  "deleteAccount.keep": "खाता रखें",
  "deleteAccount.deleting": "डिलीट हो रहा है…",
  "visibility.everyone": "सभी",
  "visibility.contacts": "मेरे कॉन्टैक्ट",
  "visibility.nobody": "कोई नहीं",
  "privacy.lastSeen": "आख़िरी बार ऑनलाइन",
  "privacy.lastSeenQuestion": "आप आख़िरी बार कब ऑनलाइन थे, यह कौन देख सकता है",
  "privacy.lastSeenNote": "“कोई नहीं” चुनने पर आपको भी दूसरों का आख़िरी बार देखा गया समय दिखना बंद हो जाता है।",
  "privacy.photo": "प्रोफ़ाइल फ़ोटो",
  "privacy.photoQuestion": "आपकी प्रोफ़ाइल फ़ोटो कौन देख सकता है",
  "privacy.about": "परिचय",
  "privacy.aboutQuestion": "आपका परिचय कौन देख सकता है",
  "privacy.groups": "ग्रुप",
  "privacy.groupsQuestion": "आपको ग्रुप में कौन जोड़ सकता है",
  "privacy.groupsNote": "जो आपको ग्रुप में नहीं जोड़ सकता, वह इसकी जगह आपको शामिल होने का लिंक भेज सकता है।",
  "privacy.calls": "कॉल",
  "privacy.callFiltering": "अनजान लोगों की कॉल",
  "privacy.callFilteringNote": "आपके कॉन्टैक्ट की कॉल हमेशा बजती हैं।",
  "privacy.filterNever": "हमेशा की तरह बजे",
  "privacy.filterNeverSub": "जो भी आपको कॉल कर सकता है, उसकी कॉल बजेगी।",
  "privacy.filterAsk": "पूछें कि वे क्यों कॉल कर रहे हैं",
  "privacy.filterAskSub": "घंटी बजने से पहले वे बताते हैं कि वे कौन हैं और क्यों कॉल कर रहे हैं।",
  "privacy.silenceCalls": "अनजान लोगों की कॉल चुप रखें",
  "privacy.silenceCallsSub": "इनकी घंटी नहीं बजती, और ये मिस्ड कॉल के रूप में दिखती हैं।",
  "privacy.protectIp": "कॉल में IP पता सुरक्षित रखें",
  "privacy.protectIpSub": "कॉल Parley के रिले से होकर जाती हैं, इसलिए आपका IP पता छिपा रहता है।",
  "privacy.cameraEffects": "कैमरा इफ़ेक्ट की अनुमति दें",
  "privacy.cameraEffectsSub": "वीडियो कॉल में फ़िल्टर और बैकग्राउंड।",
  "privacy.messages": "मैसेज",
  "privacy.readReceipts": "पढ़ने की रसीद",
  "privacy.readReceiptsSub": "मैसेज पढ़ लेने पर नीले टिक",
  "privacy.typing": "टाइपिंग इंडिकेटर",
  "privacy.typingSub": "लोग देख सकें कि आप टाइप कर रहे हैं",
  "privacy.blocked": "ब्लॉक किए गए ({count})",
  "privacy.noneBlocked": "किसी को ब्लॉक नहीं किया गया है",
  "privacy.unknownPerson": "अज्ञात व्यक्ति",
  "privacy.unblocked": "अनब्लॉक कर दिया गया",
  "devices.title": "किसी दूसरे ब्राउज़र पर Parley इस्तेमाल करें",
  "devices.text": "यहाँ कोड दिखाएँ, वहाँ उसे स्कैन करें या टाइप करें, फिर अनुमति दें। नए ब्राउज़र पर पासवर्ड की ज़रूरत नहीं।",
  "devices.signedIn": "साइन इन",
  "devices.thisDevice": "{device} · यह डिवाइस",
  "devices.activeNow": "अभी सक्रिय · {since} से",
  "devices.lastActive": "आख़िरी बार सक्रिय {when} · {since} से",
  "devices.signOut": "{device} से साइन आउट करें",
  "devices.signedOut": "उस डिवाइस से साइन आउट कर दिया गया",
  "devices.othersTitle": "बाकी डिवाइस से साइन आउट करें?",
  "devices.othersBody": "इस डिवाइस को छोड़कर हर जगह आपको फिर से साइन इन करना होगा।",
  "devices.othersAction": "बाकी से साइन आउट करें",
  "devices.othersDone": "बाकी डिवाइस साइन आउट कर दिए गए",
  "devices.signOutAll": "बाकी सभी डिवाइस से साइन आउट करें",
  "devices.label": "{os} पर {browser}",
  "devices.browser": "ब्राउज़र",
  "devices.unknownOs": "अज्ञात डिवाइस",
  "timer.off": "बंद",
  "timer.offSub": "मैसेज तब तक रहते हैं जब तक कोई उन्हें डिलीट न करे",
  "timer.24h": "24 घंटे",
  "timer.24hSub": "मैसेज एक दिन बाद गायब हो जाते हैं",
  "timer.7d": "7 दिन",
  "timer.7dSub": "मैसेज एक हफ़्ते बाद गायब हो जाते हैं",
  "timer.90d": "90 दिन",
  "timer.90dSub": "मैसेज तीन महीने बाद गायब हो जाते हैं",
  "chats.display": "डिस्प्ले",
  "chats.enterSends": "Enter से भेजें",
  "chats.enterSendsSub": "डेस्कटॉप पर: Enter से मैसेज जाता है, Shift+Enter से नई लाइन",
  "chats.listOpensOn": "चैट सूची इस पर खुले",
  "chats.newChats": "नई चैट",
  "chats.timer": "डिफ़ॉल्ट गायब होने वाले मैसेज",
  "chats.timerOffSub": "बंद। नई चैट में मैसेज बने रहते हैं",
  "chats.timerOn": "नई चैट में टाइमर: {length}",
  "chats.timerOff": "नई चैट में मैसेज बने रहेंगे",
  "chats.timerNote": "हर चैट अपनी जानकारी वाली स्क्रीन से अपना टाइमर बदल सकती है।",
  "chats.archive": "आर्काइव",
  "chats.keepArchived": "चैट आर्काइव में ही रखें",
  "chats.keepArchivedOn": "नए मैसेज आने पर भी वे आर्काइव में रहती हैं",
  "chats.keepArchivedOff": "नए मैसेज आने पर वे वापस आ जाती हैं",
  "chats.showUpdates": "अपडेट दिखाएं",
  "chats.showUpdatesOn": "अपडेट आपकी चैट सूची में दिखेंगे",
  "chats.showUpdatesOff": "अपडेट आपकी चैट सूची से छिपे रहेंगे",
  "chats.links": "लिंक",
  "chats.linkPreviews": "लिंक प्रीव्यू",
  "chats.linkPreviewsOn": "चैट में वेब लिंक के लिए कार्ड",
  "chats.linkPreviewsOff": "कोई कार्ड नहीं, और आपके भेजे लिंक के लिए कुछ भी फ़ेच नहीं होता",
  "chats.voiceTranscripts": "वॉइस मैसेज का लिखा हुआ रूप",
  "chats.voiceTranscriptsOn": "वॉइस मैसेज के साथ उसका लिखा हुआ रूप भी जाएगा।",
  "chats.voiceTranscriptsOff": "वॉइस मैसेज बिना लिखे हुए रूप के जाएँगे।",
  "chats.voiceTranscriptsNote": "Chrome और Edge ऑडियो को अपनी स्पीच सर्विस पर भेजते हैं। दूसरे ब्राउज़र कोई टेक्स्ट नहीं भेजते।",
  "chats.linkPreviewsNote": "कार्ड बनाने के लिए Parley का सर्वर हर लिंक एक बार खोलता है।",
  "chats.history": "हिस्ट्री",
  "chats.clearAll": "सभी चैट खाली करें",
  "chats.clearAllSub": "हर चैट खाली कर देता है। चैट आपकी सूची में बनी रहती हैं।",
  "chats.clearAllTitle": "सभी चैट खाली करें?",
  "chats.clearAllBody": "आपकी चैट से हर मैसेज हटा दिया जाएगा। ग्रुप और कॉन्टैक्ट बने रहेंगे।",
  "chats.clearAllAction": "सब खाली करें",
  "chats.cleared": "सभी चैट खाली कर दी गईं",
  "locked.count_one": "{count} चैट, आपके PIN से खुलती है",
  "locked.count_other": "{count} चैट, आपके PIN से खुलती हैं",
  "locked.none": "अभी कोई चैट लॉक नहीं है",
  "locked.start": "शुरू करने के लिए किसी चैट को उसकी जानकारी वाली स्क्रीन से लॉक करें",
  "locked.show": "चैट सूची में दिखाएँ",
  "locked.showOn": "चैट सूची में सबसे ऊपर एक लाइन",
  "locked.showOff": "इन्हें सिर्फ़ यहीं से खोलें",
  "locked.showLabel": "लॉक की गई चैट को चैट सूची में दिखाएँ",
  "locked.changePin": "PIN बदलें",
  "locked.changePinSub": "वह PIN जिससे हर लॉक की गई चैट खुलती है",
  "locked.turnOff": "चैट लॉक बंद करें",
  "locked.turnOffSub": "हर चैट अनलॉक करता है और PIN भूल जाता है",
  "locked.note": "चैट लॉक चैट को आपकी स्क्रीन पर नज़रों से दूर रखता है, और उनके नोटिफ़िकेशन में न कोई नाम दिखता है, न टेक्स्ट। लॉक की गई चैट बाकी सभी चैट की तरह एंड-टू-एंड एन्क्रिप्टेड होती हैं; PIN उन्हें सिर्फ़ इस डिवाइस पर छिपाता है।",
  "locked.currentPin": "अपना मौजूदा PIN डालें",
  "locked.currentPinHint": "वही जिससे आप लॉक की गई चैट खोलते हैं।",
  "locked.newPin": "नया PIN चुनें",
  "locked.newPinHint": "4 से 6 अंक।",
  "locked.newPinAgain": "नया PIN फिर से डालें",
  "locked.pinChanged": "PIN बदल गया",
  "locked.turnOffHint": "हर लॉक की गई चैट वापस चैट सूची में चली जाएगी, और PIN भुला दिया जाएगा।",
  "locked.turnedOff": "चैट लॉक बंद है। लॉक की गई चैट वापस चैट सूची में हैं।",
  "notify.desktopOn": "डेस्कटॉप नोटिफ़िकेशन चालू हैं",
  "notify.stayOff": "नोटिफ़िकेशन बंद ही रहेंगे",
  "notify.pushOn": "इस ब्राउज़र के लिए नोटिफ़िकेशन चालू हैं",
  "notify.pushOff": "इस ब्राउज़र के लिए नोटिफ़िकेशन बंद हैं",
  "notify.closedOn": "इस ब्राउज़र पर चालू, Parley बंद होने पर भी",
  "notify.closedOff": "Parley बंद होने पर भी इस ब्राउज़र पर मैसेज और कॉल की ख़बर पाएँ",
  "notify.testAlert": "टेस्ट सूचना भेजें",
  "notify.testAlertSub": "आपके हर डिवाइस पर एक-एक सूचना भेजी जाती है",
  "notify.testAlertOff": "पहले ऊपर की सूचनाएं चालू करें",
  "notify.testAlertSend": "भेजें",
  "notify.testSent": "टेस्ट सूचना भेज दी गई है। कुछ सेकंड में पहुंच जानी चाहिए।",
  "notify.testNone": "अभी तक सूचनाओं के लिए कोई डिवाइस सेट नहीं है।",
  "notify.testBody": "इस डिवाइस पर सूचनाएं काम कर रही हैं।",
  "notify.blocked": "आपके ब्राउज़र की साइट सेटिंग्स में ब्लॉक है",
  "notify.closedUnsupported": "यह ब्राउज़र Parley बंद होने पर नोटिफ़िकेशन नहीं दिखा सकता",
  "notify.messages": "मैसेज",
  "notify.messagesSub": "निजी चैट में नए मैसेज",
  "notify.groups": "ग्रुप",
  "notify.groupsSub": "ग्रुप और घोषणाओं में नए मैसेज",
  "notify.calls": "कॉल",
  "notify.callsSub": "आने वाली वॉइस और वीडियो कॉल",
  "clockOff": "आपके डिवाइस की घड़ी {minutes} मिनट गलत है, इसलिए आपके भेजे मैसेज का समय गलत हो सकता है। डिवाइस की सेटिंग में ऑटोमैटिक तारीख और समय चालू करें।",
  "appLock.title": "ऐप लॉक",
  "appLock.note": "इस डिवाइस पर Parley खोलने के लिए PIN माँगता है। यह आपके फ़ोन का लॉक नहीं है। यह सिर्फ़ इसी डिवाइस पर रहता है और स्क्रीन लॉक करता है; चैट जैसी हैं वैसी ही रहती हैं।",
  "appLock.onSub": "चालू। कुछ देर दूर रहने के बाद Parley अपना PIN माँगता है",
  "appLock.offSub": "बंद। Parley बिना PIN के खुलता है",
  "appLock.setTitle": "ऐप लॉक चालू करें",
  "appLock.turnOn": "चालू करें",
  "appLock.on": "ऐप लॉक चालू है",
  "appLock.off": "ऐप लॉक बंद है",
  "appLock.change": "PIN बदलें",
  "appLock.changeSub": "ऐप लॉक के लिए नया PIN चुनें",
  "appLock.changed": "ऐप लॉक का PIN बदल गया",
  "appLock.turnOff": "ऐप लॉक बंद करें",
  "appLock.offHint": "बंद करने के लिए ऐप लॉक का PIN डालें",
  "appLock.after": "इसके बाद लॉक करें",
  "appLock.now": "तुरंत",
  "appLock.oneMinute": "1 मिनट दूर",
  "appLock.fiveMinutes": "5 मिनट दूर",
  "appLock.newPin": "नया PIN",
  "appLock.newPinHint": "4 से 6 अंक",
  "appLock.again": "फिर से डालें",
  "appLock.currentPin": "मौजूदा PIN",
  "appLock.currentPinHint": "जो PIN आप अभी इस्तेमाल करते हैं",
  "appLock.enter": "अपना PIN डालें",
  "appLock.lockedHint": "4 से 6 अंक",
  "appLock.lockedTitle": "Parley लॉक है",
  "appLock.lockedSub": "खोलने के लिए ऐप लॉक का PIN डालें",
  "appLock.unlock": "अनलॉक करें",
  "appLock.biometric": "फ़िंगरप्रिंट या चेहरे से अनलॉक करें",
  "appLock.useBiometric": "फ़िंगरप्रिंट या चेहरा इस्तेमाल करें",
  "appLock.biometricReason": "Parley अनलॉक करें",
  "import.media.clear": "मीडिया हटाएँ",
  "import.media.clearTitle": "अपने सभी डिवाइस से मीडिया हटाएँ?",
  "import.media.clearText": "इस चैट की तस्वीरें, वीडियो और फ़ाइलें आपके सभी डिवाइस से हटा दी जाएँगी। संदेश बने रहेंगे।",
  "import.media.clearConfirm": "मीडिया हटाएँ",
  "import.media.cleared": "मीडिया हटाया गया",
  "chats.callLog": "कॉल हिस्ट्री",
  "chats.fullQuality": "फ़ोटो फ़ुल क्वालिटी में भेजें",
  "chats.fullQualitySub": "फ़ोटो का साइज़ और डिटेल बना रहता है",
  "chats.callLogOff": "कॉल हिस्ट्री तब तक रखी जाती है जब तक उसे डिलीट न किया जाए",
  "chats.callLogOn": "कॉल लॉग {length} बाद डिलीट हो जाएँगे",
  "chats.callLogNote": "पुरानी कॉल अपने-आप डिलीट हो जाती हैं।",
  "notify.reactions": "रिएक्शन",
  "notify.reactionsSub": "जब कोई आपके मैसेज पर रिएक्ट करे",
  "notify.previews": "प्रीव्यू दिखाएँ",
  "notify.previewsSub": "अलर्ट में नए मैसेज का टेक्स्ट दिखाएँ",
  "notify.sounds": "आवाज़",
  "notify.soundsSub": "हर नोटिफ़िकेशन के साथ आवाज़",
  "notify.permGranted": "Parley दूसरे टैब में खुला हो, तब चालू",
  "notify.permUnsupported": "यह ब्राउज़र इसे सपोर्ट नहीं करता",
  "notify.permDefault": "आप कहीं और हों, तब भी नोटिफ़िकेशन दिखाने की अनुमति दें",
  "notify.desktop": "डेस्कटॉप नोटिफ़िकेशन",
  "notify.allow": "अनुमति दें",
  "notify.on": "चालू",
  "notify.off": "बंद",
  "notify.closed": "Parley बंद होने पर नोटिफ़िकेशन",
  "notify.sendFor": "मुझे इनके नोटिफ़िकेशन भेजें",
  "notify.tone": "मैसेज टोन",
  "notify.play": "{tone} चलाएँ",
  "notify.toneOn": "Parley खुला होने पर मैसेज आते ही बजती है, जब तक वह चैट स्क्रीन पर खुली न हो या म्यूट न हो।",
  "notify.toneOff": "आवाज़ बंद है, इसलिए मैसेज चुपचाप आते हैं। यह टोन सुनने के लिए ऊपर “आवाज़” चालू करें।",
  "notify.footer": "Parley किसी बैकग्राउंड टैब में खुला हो, तब डेस्कटॉप नोटिफ़िकेशन दिखते हैं। Parley बंद होने पर मिलने वाले नोटिफ़िकेशन हर ब्राउज़र के लिए अलग से सेट होते हैं। iPhone और iPad पर पहले Parley को होम स्क्रीन पर जोड़ें, फिर वहाँ इन्हें चालू करें।",
  "tone.glass": "ग्लास",
  "tone.glassHint": "दो खनकती थपकियाँ",
  "tone.pop": "पॉप",
  "tone.popHint": "एक छोटी चढ़ती आवाज़",
  "tone.chime": "घंटी",
  "tone.chimeHint": "तीन चढ़ते सुर",
  "tone.drop": "बूँद",
  "tone.dropHint": "गिरती पानी की बूँद",
  "tone.silent": "साइलेंट",
  "tone.silentHint": "कोई आवाज़ नहीं",
  "storage.saved": "आपके खाते में सेव",
  "storage.chats": "चैट",
  "storage.texts": "टेक्स्ट मैसेज",
  "storage.media": "फ़ोटो, वॉइस नोट और स्टिकर",
  "storage.documents": "डॉक्यूमेंट",
  "storage.none": "कोई नहीं",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "स्टेटस",
  "storage.statusesValue": "आपके {mine} · दूसरों के {others}",
  "storage.calls": "कॉल लॉग की एंट्री",
  "storage.note": "चैट Parley के सर्वर पर रहती हैं, इसलिए आप जिस भी डिवाइस पर साइन इन करते हैं, वहाँ ये दिखती हैं।",
  "storage.sent": "भेजा गया",
  "storage.received": "मिला",
  "storage.mediaSent": "भेजी गई फ़ोटो, वीडियो, वॉइस नोट और फ़ाइलें",
  "storage.mediaReceived": "मिली हुई फ़ोटो, वीडियो, वॉइस नोट और फ़ाइलें",
  "storage.lessData": "कॉल में कम डेटा इस्तेमाल करें",
  "storage.lessDataOn": "कम क्वालिटी, कम डेटा",
  "storage.lessDataOff": "पूरी क्वालिटी",
  "storage.lessDataNote": "कॉल की क्वालिटी कम करता है, ताकि कॉल में कम मोबाइल डेटा लगे।",
  "storage.usage": "नेटवर्क उपयोग",
  "storage.usageNote": "{date} से गिना जा रहा है। कॉल इसमें शामिल नहीं हैं।",
  "storage.resetUsage": "आँकड़े रीसेट करें",
  "storage.power": "पावर सेविंग",
  "storage.powerOff": "बंद",
  "storage.powerOn": "चालू",
  "storage.powerAuto": "अपने-आप",
  "storage.powerNote": "ज़्यादातर मूवमेंट और इमेज रोकता है, ताकि Parley कम बैटरी इस्तेमाल करे।",
  "storage.powerAutoNote": "जब बैटरी {percent} से कम हो और चार्ज न हो रही हो, तब यह अपने-आप चालू हो जाता है।",
  "storage.powerAutoNow": "अभी चालू है: बैटरी {percent} पर है।",
  "storage.powerAutoUnknown": "यह ब्राउज़र नहीं बताता कि बैटरी कितनी चार्ज है, इसलिए यहाँ अपने-आप वाला विकल्प बंद रहता है।",
  "a11y.motion": "एनिमेशन और कंट्रास्ट",
  "a11y.reduceMotion": "एनिमेशन कम करें",
  "a11y.reduceMotionSub": "ज़्यादातर एनिमेशन बंद करें",
  "a11y.highContrast": "हाई कंट्रास्ट",
  "a11y.highContrastSub": "ज़्यादा गहरी किनारियाँ और टेक्स्ट",
  "a11y.textSize": "टेक्स्ट का साइज़",
  "a11y.sizeDefault": "डिफ़ॉल्ट",
  "a11y.sizeLarger": "बड़ा",
  "a11y.sizeLargest": "सबसे बड़ा",
  "a11y.textNote": "पूरे ऐप में टेक्स्ट बड़ा हो जाता है।",
  "help.setupSub": "आपका नाम और फ़ोटो, इंपोर्ट करने के लिए चैट, और नोटिफ़िकेशन",
  "help.shortcutsSub": "खोज, नई चैट, आर्काइव, मैसेज भेजना",
  "help.questions": "आम सवाल",
  "help.q1": "मैं किसी को कैसे ढूँढूँ?",
  "help.a1": "चैट में नई चैट वाला बटन टैप करें और नाम, यूज़रनेम या फ़ोन नंबर से खोजें। कोई तभी दिखता है जब उसका Parley खाता हो।",
  "help.q2": "मैं ग्रुप कैसे बनाऊँ?",
  "help.a2": "नई चैट वाला बटन टैप करें, “नया ग्रुप” चुनें, लोगों को चुनें, फिर ग्रुप का नाम रखें।",
  "help.q3": "कम्युनिटी क्या हैं?",
  "help.a3": "कम्युनिटी में एक घोषणा चैनल होता है जिसमें सिर्फ़ उसके एडमिन पोस्ट करते हैं, और वे ग्रुप होते हैं जो उसके सदस्य बनाते हैं। “कम्युनिटी” से किसी में जुड़ें।",
  "help.q4": "शेड्यूल की गई कॉल कैसे काम करती हैं?",
  "help.a4": "“कॉल” खोलें और “शेड्यूल करें” पर टैप करें, या किसी की जानकारी में “शेड्यूल करें” पर टैप करें। किसके साथ, कौन सा दिन और समय, चुनें। Parley आपको पाँच मिनट पहले याद दिलाता है, और कॉल “आने वाली” में उसके कार्ड से शुरू होती है।",
  "help.q5": "ग्रुप कॉल कैसे काम करती हैं?",
  "help.a5": "किसी ग्रुप में कॉल बटन पर टैप करें। वॉइस या वीडियो कॉल ग्रुप के हर उस व्यक्ति को रिंग करती है जो खाली है; वॉइस चैट किसी को रिंग नहीं करती और लोग जब चाहें शामिल हो जाते हैं। ग्रुप का कोई भी व्यक्ति चैट के ऊपर दिख रहे बैनर से चल रही कॉल में शामिल हो सकता है। ज़्यादा से ज़्यादा 64 लोग।",
  "help.q6": "मैं किसी चैट को कैसे छिपाऊँ?",
  "help.a6": "उसकी जानकारी वाली स्क्रीन खोलें और “चैट लॉक” चालू करें। वह चैट सूची में सबसे ऊपर “लॉक की गई चैट” में चली जाती है, जो आपके PIN से खुलती है।",
  "help.version": "Parley {version}",
  "home.pick": "किसी सेक्शन को चुनें, उसकी सेटिंग देखने और बदलने के लिए।",
  "chats.theme": "चैट थीम",
  "wallpaper.plain": "सादा",
  "wallpaper.photo": "आपकी फ़ोटो",
  "wallpaper.upload": "फ़ोटो अपलोड करें",
  "wallpaper.change": "फ़ोटो बदलें",
  "wallpaper.uploading": "फ़ोटो अपलोड हो रही है…",
  "wallpaper.photoSet": "फ़ोटो को चैट थीम बना दिया गया",
  "wallpaper.photoRemoved": "फ़ोटो हटा दी गई",
  "wallpaper.remove": "फ़ोटो हटाएँ",
  "privacy.seen": "दूसरों को क्या दिखता है",
  "privacy.seenNote": "मेरे कॉन्टैक्ट वे लोग हैं जिनसे आपने चैट या कॉल की है।",
  "privacy.everyoneSub": "Parley पर कोई भी",
  "privacy.contactsSub": "जिनसे आपने चैट या कॉल की है",
  "privacy.hiddenSub": "किसी को नहीं दिखता",
  "privacy.noAddSub": "कोई आपको नहीं जोड़ सकता",
  "privacy.photoNote": "जिन्हें आपकी फ़ोटो नहीं दिखती, उन्हें आपके नाम के पहले अक्षर दिखते हैं।",
  "privacy.blockedTitle": "ब्लॉक किए गए",
  "privacy.blockedNote": "ब्लॉक किए गए लोग न मैसेज कर सकते हैं, न कॉल कर सकते हैं, न आपकी प्रोफ़ाइल देख सकते हैं।",
  "privacy.howToBlock": "किसी को ब्लॉक करने के लिए उसकी चैट की जानकारी खोलें।",
  "privacy.unblock": "अनब्लॉक करें",
  "privacy.unblockName": "{name} को अनब्लॉक करें",
  "notify.style": "नोटिफ़िकेशन कैसे दिखें",
  "home.invite": "किसी दोस्त को आमंत्रित करें",
  "home.inviteSub": "किसी को Parley का लिंक भेजें",
  "home.inviteText": "मेरे साथ Parley पर जुड़ें",
  "help.feedbackSub": "टीम को बताएं कि क्या अच्छा है और क्या नहीं",
  "help.privacy": "गोपनीयता नीति",
  "help.privacySub": "Parley आपके डेटा को कैसे संभालता है",
  "section.manageStorage": "स्टोरेज मैनेज करें",
  "home.storageMediaSub": "स्टोरेज, डाउनलोड",
  "chats.fullQualityHdNote": "बंद होने पर, फ़ोटो भेजने से पहले छोटी कर दी जाती हैं।",
  "storage.device": "इस डिवाइस पर",
  "storage.manage": "स्टोरेज मैनेज करें",
  "storage.manageSub": "इस डिवाइस पर {size} मीडिया",
  "storage.manageSubNone": "इस डिवाइस पर अभी कोई मीडिया नहीं रखा गया है",
  "storage.network": "नेटवर्क",
  "autoDownload.title": "मीडिया अपने-आप डाउनलोड",
  "autoDownload.mobile": "मोबाइल डेटा इस्तेमाल करते समय",
  "autoDownload.wifi": "वाई-फ़ाई से कनेक्ट होने पर",
  "autoDownload.none": "कोई मीडिया नहीं",
  "autoDownload.all": "सारा मीडिया",
  "autoDownload.photos": "फ़ोटो",
  "autoDownload.audio": "ऑडियो",
  "autoDownload.videos": "वीडियो",
  "autoDownload.documents": "डॉक्यूमेंट",
  "autoDownload.audioSub": "वॉइस मैसेज और ऑडियो फ़ाइलें",
  "autoDownload.documentsSub": "इस डिवाइस पर रखे जाते हैं, ताकि तुरंत खुल जाएँ",
  "autoDownload.note": "आपका अपना मीडिया हमेशा दिखता है। कंप्यूटर हमेशा वाई-फ़ाई माने जाते हैं।",
  "autoDownload.sheetNote": "जो चीज़ें टिक की गई हैं, वे इस नेटवर्क पर अपने-आप डाउनलोड होती हैं। बाकी सबके लिए टैप का इंतज़ार होता है।",
  "quality.title": "मीडिया अपलोड की क्वालिटी",
  "quality.row": "फ़ोटो और वीडियो",
  "quality.standard": "स्टैंडर्ड क्वालिटी",
  "quality.standardSub": "छोटा और जल्दी भेजा जाने वाला, मोबाइल डेटा के लिए सबसे अच्छा",
  "quality.hd": "HD क्वालिटी",
  "quality.hdSub": "ज़्यादा साफ़, और लगभग चार गुना बड़ा",
  "quality.note": "फिर भी हर फ़ोटो और वीडियो को अलग से बदला जा सकता है: भेजने से पहले HD पर टैप करें।",
  "manage.onDevice": "इस डिवाइस पर मीडिया",
  "manage.legendMedia": "मीडिया",
  "manage.legendOther": "बाकी डेटा",
  "manage.legendFree": "खाली जगह",
  "manage.barLabel": "यह ब्राउज़र Parley को जो स्टोरेज देता है: {media} मीडिया, {other} बाकी डेटा, {free} खाली",
  "manage.honest": "यहाँ हटाने से सिर्फ़ इस डिवाइस पर जगह खाली होती है। फ़ाइलें खोलने पर फिर से डाउनलोड हो जाती हैं।",
  "manage.review": "चीज़ें देखें और हटाएँ",
  "manage.large": "5 MB से बड़ी",
  "manage.chats": "चैट",
  "manage.statuses": "स्टेटस अपडेट",
  "manage.other": "बाकी फ़ाइलें",
  "manage.otherSub": "उन चैट की जो इस ब्राउज़र ने हाल में नहीं खोलीं",
  "manage.count_one": "{count} फ़ाइल · {size}",
  "manage.count_other": "{count} फ़ाइलें · {size}",
  "manage.files_one": "{count} फ़ाइल",
  "manage.files_other": "{count} फ़ाइलें",
  "manage.emptyTitle": "यहाँ अभी कुछ नहीं रखा है",
  "manage.emptyText": "आप जो मीडिया खोलते हैं वह इस डिवाइस पर रखा जाता है, इसलिए वह दो बार डाउनलोड नहीं होता।",
  "manage.sort": "क्रम से लगाएँ",
  "manage.largest": "सबसे बड़ी",
  "manage.newest": "सबसे नई",
  "manage.selectAll": "सभी चुनें",
  "manage.selectNone": "कोई नहीं चुनें",
  "manage.selected_one": "{count} चुना गया · {size}",
  "manage.selected_other": "{count} चुने गए · {size}",
  "manage.delete": "इस डिवाइस से हटाएँ",
  "manage.deleteTitle_one": "इस डिवाइस से {count} फ़ाइल हटाएँ?",
  "manage.deleteTitle_other": "इस डिवाइस से {count} फ़ाइलें हटाएँ?",
  "manage.deleteBody": "ये चैट में बनी रहेंगी। खोलने पर ये Parley के सर्वर से फिर डाउनलोड हो जाएँगी।",
  "manage.freeUp": "जगह खाली करें",
  "manage.freeUpTitle": "{size} जगह खाली करें?",
  "manage.freeUpBody": "मैसेज बने रहेंगे। इस चैट की फ़ोटो, वीडियो, वॉइस मैसेज और डॉक्यूमेंट इस डिवाइस से हट जाएँगे, और खोलने पर फिर से डाउनलोड हो जाएँगे।",
  "manage.freed": "{size} जगह खाली हुई",
  "manage.pick": "{name} को चुनें",
  "manage.chatEmpty": "इस चैट का कुछ भी इस डिवाइस पर नहीं है",
  "manage.back": "स्टोरेज मैनेज करने पर वापस जाएँ",
  "manage.file": "फ़ाइल",
  "section.payments": "पेमेंट",
  "home.paymentsSub": "पेमेंट के अनुरोधों के लिए आपकी UPI ID",
  "payments.yourId": "आपकी UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "name@bank जैसी UPI ID डालें।",
  "payments.nameLabel": "पैसे भेजने वालों को दिखने वाला नाम",
  "payments.sealedNote": "आपके अपने डिवाइस के लिए सील किया गया। बाकी लोग इसे सिर्फ़ उन पेमेंट कार्ड पर देखते हैं जो आप उन्हें भेजते हैं।",
  "payments.saved": "UPI ID सेव हो गई",
  "payments.cantSave": "यह डिवाइस इसे अभी सेव नहीं कर सकता। अपने किसी दूसरे डिवाइस पर Parley खोलें, फिर से कोशिश करें।",
  "payments.emptyTitle": "अपनी UPI ID जोड़ें",
  "payments.emptyBody": "ताकि लोग पेमेंट के अनुरोध से अपने UPI ऐप में आपको पैसे भेज सकें। यह आपके डिवाइस के लिए सील है; बाकी लोग इसे सिर्फ़ उन कार्ड पर देखते हैं जो आप भेजते हैं।",
  "payments.add": "UPI ID जोड़ें",
  "payments.change": "UPI ID बदलें",
  "payments.shownAs": "{name} के नाम से दिखेगा",
  "payments.idNote": "आप जो पेमेंट अनुरोध भेजते हैं, उनमें यही UPI ID कार्ड में सील होकर जाती है।",
  "payments.showQr": "मेरा UPI QR दिखाएँ",
  "payments.showQrSub": "एक कोड जिसे कोई भी स्कैन करके आपको पैसे भेज सकता है",
  "payments.qrLabel": "{name} को पैसे भेजने के लिए UPI QR कोड",
  "payments.qrScan": "पैसे भेजने के लिए किसी भी UPI ऐप से स्कैन करें",
  "payments.remove": "UPI ID हटाएँ",
  "payments.removeTitle": "अपनी UPI ID हटाएँ?",
  "payments.removeBody": "यह आपके सभी डिवाइस से हट जाएगी। जो कार्ड आप पहले भेज चुके हैं, उनमें वही UPI ID रहेगी जो उनमें थी।",
  "payments.lockedTitle": "आपके बाकी डिवाइस पर सेव है",
  "payments.lockedSub": "सील किया गया, ताकि इसे सिर्फ़ आपके डिवाइस पढ़ सकें",
  "payments.lockedNote": "यह यहाँ तब दिखेगा जब Parley खुला हुआ आपका कोई दूसरा डिवाइस इस डिवाइस को कुंजी भेज देगा।",
  "payments.lockedForm": "आपकी सेव की गई UPI ID आपके बाकी डिवाइस के लिए सील है और अभी यहाँ पढ़ी नहीं जा सकती। उनमें से किसी पर Parley खोलें, या इसे यहाँ टाइप करें।",
  "payments.howTitle": "पेमेंट कैसे काम करते हैं",
  "payments.how1": "चैट में अटैच → पेमेंट से आप किसी से अपने लिए पैसे माँग सकते हैं, ग्रुप में बिल बाँट सकते हैं, या किसी को पैसे भेज सकते हैं। “UPI से पेमेंट करें” भेजने वाले के अपने UPI ऐप को रकम भरकर खोलता है; कंप्यूटर पर यह स्कैन करने के लिए UPI QR कोड दिखाता है।",
  "payments.how2": "Parley पैसे नहीं भेजता और पेमेंट नहीं देख सकता। “मैंने पेमेंट कर दिया” और “मिल गया” वे बटन हैं जिन्हें लोग कार्ड पर टैप करते हैं, इसलिए पक्का करने के लिए अपना UPI ऐप या बैंक देखें।",
  "payments.how3": "कार्ड एंड-टू-एंड एन्क्रिप्टेड हैं: सर्वर कभी रकम, नोट या किसी की UPI ID नहीं देखता।",
  "import.auto": "फ़ाइल की हर चैट एक साथ आ जाती है। Parley हर चैट में आपका नाम खोज लेता है।",
  "import.source.whatsapp": "निर्यात की गई .zip या .txt फ़ाइल चुनें",
  "import.source.telegram": "निर्यात की गई result.json फ़ाइल चुनें",
  "chatBackup.downloaded": "डाउनलोड हो गया",
  "chats.callLogKeep": "डिलीट करने तक रखें",
  "chats.callLogKeepSub": "कॉल तब तक रहेंगी जब तक आप उन्हें डिलीट न करें।",
  "chats.callLogDay": "1 दिन",
  "chats.callLogDaySub": "कॉल एक दिन बाद डिलीट हो जाती हैं।",
  "chats.callLogWeek": "1 हफ़्ता",
  "chats.callLogWeekSub": "कॉल एक हफ़्ते बाद डिलीट हो जाती हैं।",
  "chats.callLogQuarter": "3 महीने",
  "chats.callLogQuarterSub": "कॉल तीन महीने बाद डिलीट हो जाती हैं।",
  "data.downloadAction": "डाउनलोड करें",
  "data.started": "डाउनलोड शुरू हुआ",
  "data.preparing": "आपका डाउनलोड तैयार हो रहा है",
  "notify.status": "स्टेटस",
  "notify.statusSub": "जब कोई अपने स्टेटस अपडेट में आपका ज़िक्र करे, तब अलर्ट",
  "notify.outgoingSound": "भेजे गए संदेशों की आवाज़",
  "notify.outgoingSoundSub": "संदेश भेजने पर चैट की टोन बजती है",
  "security.title": "सुरक्षा",
  "security.notify": "सुरक्षा सूचनाएँ",
  "appearance.themeAuto": "अपने-आप",
  "appearance.themeNote": "अपने-आप चुनने पर Parley आपके फ़ोन की लाइट या डार्क सेटिंग के साथ चलता है।",
  "security.notifyOn": "जब आपका अकाउंट किसी नई जगह साइन इन हो, तो अपने दूसरे डिवाइस पर अलर्ट पाएँ।",
  "security.alertTitle": "आपके अकाउंट में नया साइन-इन",
  "security.alertBody": "{device}। अगर यह आप नहीं थे, तो सेटिंग्स → लिंक किए गए डिवाइस में इसे साइन आउट करें।",
  "strict.group": "स्ट्रिक्ट मोड",
  "strict.title": "स्ट्रिक्ट मोड",
  "strict.sub": "सबसे कड़ी प्राइवेसी और सुरक्षा",
  "strict.onSub": "सिर्फ़ संपर्क आप तक पहुँच सकते हैं",
  "strict.offNote": "उन लोगों के लिए जिन्हें निशाना बनाया जा सकता है: पत्रकार, कार्यकर्ता, जानी-मानी हस्तियाँ, या कोई जिसे परेशान किया जा रहा हो।",
  "strict.onNote": "जब तक यह चालू है, इसके बदले हुए सेटिंग्स वैसे ही रहेंगे। इसे बंद करने पर वे पहले जैसे हो जाएँगे।",
  "strict.held": "इसे स्ट्रिक्ट मोड सेट करता है। बदलने के लिए उसे बंद करें।",
  "strict.heldShort": "स्ट्रिक्ट मोड चालू रहने तक बंद",
  "strict.askTitle": "स्ट्रिक्ट मोड चालू करें?",
  "strict.askBody": "अजनबी जिन रास्तों से स्कैम और स्पाइवेयर भेजते हैं, उन्हें बंद करता है।",
  "strict.lineMessages": "सिर्फ़ संपर्क आपको मैसेज कर सकते हैं",
  "strict.lineProfile": "सिर्फ़ संपर्क आपका लास्ट सीन, फ़ोटो और अबाउट देखते हैं",
  "strict.lineGroups": "सिर्फ़ संपर्क आपको ग्रुप में जोड़ सकते हैं",
  "strict.lineCalls": "अजनबियों की कॉल की घंटी नहीं बजती",
  "strict.lineIp": "कॉल Parley के रिले से जाती हैं, जिससे आपका IP छिपा रहता है",
  "strict.lineLinks": "लिंक प्रीव्यू नहीं",
  "strict.lineAlerts": "सुरक्षा सूचनाएँ चालू रहती हैं",
  "strict.askNote": "इसे कभी भी बंद करके सब पहले जैसा कर सकते हैं।",
  "strict.turnOn": "चालू करें",
  "strict.turnedOn": "स्ट्रिक्ट मोड चालू है",
  "strict.turnedOff": "स्ट्रिक्ट मोड बंद है। आपकी सेटिंग्स पहले जैसी हो गई हैं।",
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

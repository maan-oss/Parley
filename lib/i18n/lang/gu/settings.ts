import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen and the sheets it opens. Keys are grouped by section, as in the English file.
export const gu: Translation<typeof en> = {
  "import.contacts.title": "ફાઇલમાંથી સંપર્કો",
  "import.contacts.text": "તમારા ફોન, iCloud અથવા Google Contacts માંથી સંપર્ક ફાઇલ (.vcf) વાપરો.",
  "import.contacts.choose": "સંપર્ક ફાઇલ પસંદ કરો",
  "import.contacts.count_one": "નંબર સાથેનો {count} સંપર્ક",
  "import.contacts.count_other": "નંબર સાથેના {count} સંપર્કો",
  "import.contacts.find": "Parley પર શોધો",
  "import.contacts.error": "આ ફાઇલમાં નંબર સાથેનો કોઈ સંપર્ક નથી.",
  "import.row.title": "ચેટ આયાત કરો",
  "import.row.sub": "WhatsApp અથવા Telegram માંથી ચેટ લાવો",
  "import.title": "આયાત કરેલી ચેટ",
  "import.empty.title": "કોઈ આયાત કરેલી ચેટ નથી",
  "import.empty.text": "તમે આયાત કરેલી ચેટ એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ છે. તે તમારા બધા ઉપકરણો પર દેખાય છે, અને Parley તેને વાંચી શકતું નથી.",
  "import.count_one": "{count} સંદેશ",
  "import.count_other": "{count} સંદેશ",
  "import.files_one": "{count} ફાઇલ",
  "import.files_other": "{count} ફાઇલ",
  "import.choose": "ફાઇલ પસંદ કરો",
  "import.another": "બીજી ફાઇલ પસંદ કરો",
  "import.reading": "ફાઇલ વાંચી રહ્યા છીએ…",
  "import.review.title": "શું આયાત કરવું તે પસંદ કરો",
  "import.review.text": "આયાત કરવાની ચેટ પર ટિક કરો. પછી દરેકમાં તમારું નામ પસંદ કરો.",
  "import.review.me": "કયું નામ તમારું છે?",
  "import.review.notSure": "ખાતરી નથી",
  "import.review.import_one": "{count} ચેટ આયાત કરો",
  "import.review.import_other": "{count} ચેટ આયાત કરો",
  "import.review.none": "ચેટ પસંદ કરો",
  "import.saving": "આયાત થઈ રહ્યું છે… {done} / {total}",
  "import.done.title": "ચેટ આયાત થઈ",
  "import.done.text": "તે હવે અહીં છે, અને સિંક થતાં તમારા બીજા ઉપકરણો પર પહોંચે છે.",
  "import.missing_one": "{count} ફાઇલ એક્સપોર્ટમાં નહોતી, તેથી તે બતાવી શકાતી નથી.",
  "import.missing_other": "{count} ફાઇલો એક્સપોર્ટમાં નહોતી, તેથી તે બતાવી શકાતી નથી.",
  "import.error.notExport": "આ WhatsApp અથવા Telegram નો એક્સપોર્ટ નથી.",
  "import.error.read": "Parley તે ફાઇલ વાંચી શક્યું નહીં.",
  "import.viewer.note": "એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ. Parley આ ચેટ વાંચી શકતું નથી, અને તે તમારા બધા ઉપકરણો પર દેખાય છે.",
  "import.syncing": "તમારા બીજા ઉપકરણો પર મોકલાઈ રહ્યું છે…",
  "import.media.missing": "એક્સપોર્ટમાં નથી",
  "import.media.open": "ખોલો",
  "import.remove": "ચેટ દૂર કરો",
  "import.remove.title": "આ ચેટ દૂર કરીએ?",
  "import.remove.text": "તે આ ઉપકરણ અને તમારા બીજા ઉપકરણોમાંથી કાઢી નાખવામાં આવશે. તમારી એક્સપોર્ટ ફાઇલ બદલાતી નથી.",
  "import.remove.confirm": "દૂર કરો",
  "import.how.title": "કેવી રીતે એક્સપોર્ટ કરવું",
  "import.how.whatsapp": "WhatsApp માં ચેટ ખોલો અને ચેટ એક્સપોર્ટ કરો પસંદ કરો. ફોટો અને વૉઇસ નોટ લાવવા માટે મીડિયા સામેલ કરો પસંદ કરો, પછી ફાઇલ સાચવો.",
  "import.how.telegram": "Telegram Desktop માં ચેટ ઇતિહાસ એક્સપોર્ટ કરો પસંદ કરો અને JSON પસંદ કરો. પછી આ ફાઇલ અહીં પસંદ કરો.",
  "privacy.messagesQuestion": "તમને કોણ મેસેજ કરી શકે",
  "privacy.messagesNote": "તમને મેસેજ કરી ન શકે એવી વ્યક્તિ ચૅટ શરૂ કરવાનો પ્રયાસ કરે ત્યારે તેને જણાવવામાં આવે છે.",
  "privacy.noMessagesSub": "કોઈ પણ તમારી સાથે ચૅટ શરૂ કરી શકશે નહીં",
  "backup.sub": "તમારા મેસેજ એવી ફાઇલમાં રાખો જે ફક્ત તમારો પાસફ્રેઝ ખોલે",
  "backup.saveTitle": "બેકઅપ સેવ કરો",
  "backup.saveBody": "આ બ્રાઉઝરે વાંચેલા મેસેજ Parley એક ફાઇલમાં લખે છે, અને તેને તમારા પાસફ્રેઝથી એન્ક્રિપ્ટ કરે છે. Parley ફાઇલ રાખતું નથી. જો તમે પાસફ્રેઝ ગુમાવો, તો બેકઅપ ખોલી શકાશે નહીં.",
  "backup.passphrase": "પાસફ્રેઝ",
  "backup.again": "ફરી લખો",
  "backup.save": "બેકઅપ સેવ કરો",
  "backup.saving": "બેકઅપ બનાવી રહ્યા છીએ…",
  "backup.saved_one": "{count} મેસેજનો બેકઅપ સેવ થયો.",
  "backup.saved_other": "{count} મેસેજનો બેકઅપ સેવ થયો.",
  "backup.restoreTitle": "બેકઅપ રીસ્ટોર કરો",
  "backup.restoreBody": "બેકઅપ ફાઇલ પસંદ કરો અને તેનો પાસફ્રેઝ લખો. મેસેજ આ બ્રાઉઝર પર પાછા આવશે, અને પેજ રીલોડ થશે.",
  "backup.file": "બેકઅપ ફાઇલ",
  "backup.restore": "રીસ્ટોર કરો",
  "backup.restoring": "રીસ્ટોર થઈ રહ્યું છે…",
  "backup.restored_one": "{count} મેસેજ રીસ્ટોર થયો. રીલોડ થઈ રહ્યું છે…",
  "backup.restored_other": "{count} મેસેજ રીસ્ટોર થયા. રીલોડ થઈ રહ્યું છે…",
  "section.chatBackup": "ચૅટ બેકઅપ",
  "chatBackup.row": "ચૅટ બેકઅપ",
  "chatBackup.rowOff": "બંધ",
  "chatBackup.rowLast": "છેલ્લો બેકઅપ: {when}",
  "chatBackup.rowNone": "ચાલુ છે, પહેલો બેકઅપ હજી પૂરો થયો નથી",
  "chatBackup.offTitle": "તમારી ચૅટનો બેકઅપ લો",
  "chatBackup.offBody": "ફોન ખોવાઈ જાય કે બદલો ત્યારે તમારા મેસેજ પાછા મેળવો, બીજા કોઈ ડિવાઇસની જરૂર નથી. બેકઅપ ફક્ત તમારી રિકવરી કી અથવા પાસકી ખોલી શકે છે. Parley ખોલી શકતું નથી.",
  "chatBackup.turnOn": "બેકઅપ ચાલુ કરો",
  "chatBackup.onTitle": "તમારી ચૅટનો બેકઅપ લેવાઈ ગયો છે",
  "chatBackup.noneYetTitle": "બેકઅપ ચાલુ છે",
  "chatBackup.noneYet": "પહેલો બેકઅપ હજી પૂરો થયો નથી.",
  "chatBackup.lastBackup": "છેલ્લો બેકઅપ",
  "chatBackup.size": "કદ",
  "chatBackup.when": "{day}, {time}",
  "chatBackup.madeHere": "આ ડિવાઇસ પર બનાવેલું",
  "chatBackup.madeOn": "{device} પર બનાવેલું",
  "chatBackup.otherDevice": "તમારા બેકઅપ {device} બનાવે છે. તેના બદલે આ ડિવાઇસ પર બનાવવા માટે હમણાં બેકઅપ લો.",
  "chatBackup.deviceGone": "જે ડિવાઇસે તમારા બેકઅપ બનાવ્યા હતા તેણે સાઇન આઉટ કર્યું છે. આ ડિવાઇસથી આગળ વધવા માટે હમણાં બેકઅપ લો.",
  "chatBackup.olderOnServer": "Parley ના સર્વર પર આ ડિવાઇસે બનાવેલા છેલ્લા બેકઅપ કરતાં જૂનો બેકઅપ દેખાય છે, એટલે હમણાં નવો બેકઅપ લેવાનો છે.",
  "chatBackup.backUpNow": "હમણાં બેકઅપ લો",
  "chatBackup.preparing": "તમારા મેસેજ સીલ થઈ રહ્યા છે…",
  "chatBackup.backingUp": "બેકઅપ લેવાઈ રહ્યો છે… {percent}",
  "chatBackup.sent": "{size} મોકલાયું, એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ",
  "chatBackup.finishing": "પૂરું થઈ રહ્યું છે…",
  "chatBackup.doneToast": "તમારી ચૅટનો બેકઅપ લેવાઈ ગયો છે.",
  "chatBackup.settings": "બેકઅપ",
  "chatBackup.frequency": "આપમેળે બેકઅપ લો",
  "chatBackup.daily": "દરરોજ",
  "chatBackup.dailySub": "દિવસમાં એક વાર, Parley ખુલ્લું હોય ત્યારે",
  "chatBackup.weekly": "સાપ્તાહિક",
  "chatBackup.weeklySub": "અઠવાડિયામાં એક વાર, Parley ખુલ્લું હોય ત્યારે",
  "chatBackup.monthly": "માસિક",
  "chatBackup.monthlySub": "મહિનામાં એક વાર, Parley ખુલ્લું હોય ત્યારે",
  "chatBackup.off": "બંધ",
  "chatBackup.offSub": "ફક્ત જ્યારે તમે હમણાં બેકઅપ લો પર ટૅપ કરો",
  "chatBackup.videos": "વિડિયો સામેલ કરો",
  "chatBackup.videosOn": "નવા ફોન પર વિડિયો ચાલે છે",
  "chatBackup.videosOff": "નવા ફોન પર વિડિયો લૉક રહે છે",
  "chatBackup.wifi": "ફક્ત Wi-Fi પર બેકઅપ લો",
  "chatBackup.wifiOn": "આપમેળેના બેકઅપ Wi-Fi ની રાહ જુએ છે",
  "chatBackup.wifiOff": "આપમેળેના બેકઅપ મોબાઇલ ડેટા પણ વાપરે છે",
  "chatBackup.settingsNote": "બેકઅપમાં તમારા મેસેજનું લખાણ અને તમારા ફોટો, વિડિયો તથા દસ્તાવેજની કી હોય છે. ફાઇલો પોતે સીલ કરેલી રીતે Parley ના સર્વર પર રહે છે, એટલે બેકઅપ નાનો રહે છે.",
  "chatBackup.protection": "એન્ડ-ટુ-એન્ડ એન્ક્રિપ્શન",
  "chatBackup.byKey": "રિકવરી કીથી સુરક્ષિત",
  "chatBackup.byKeySub": "તમારી 64 આંકડાની કી તેને ખોલે છે",
  "chatBackup.byPasskey": "પાસકીથી સુરક્ષિત",
  "chatBackup.byPasskeySub": "તમારી ફિંગરપ્રિન્ટ, ચહેરો કે સ્ક્રીન લૉક તેને ખોલે છે",
  "chatBackup.protectionNote": "Parley તમારો બેકઅપ ખોલી શકતું નથી કે તેની કી રીસેટ કરી શકતું નથી. તમારી કી કે પાસકી વિના બેકઅપ રીસ્ટોર થઈ શકતો નથી.",
  "chatBackup.changeTitle": "સુરક્ષા બદલો",
  "chatBackup.changeKey": "રિકવરી કી બદલો",
  "chatBackup.changeKeySub": "નવી કી મેળવો. જૂની કી કામ કરવાનું બંધ કરે છે.",
  "chatBackup.usePasskey": "તેના બદલે પાસકી વાપરો",
  "chatBackup.usePasskeySub": "તમારી ફિંગરપ્રિન્ટ, ચહેરો કે સ્ક્રીન લૉકથી તેને અનલૉક કરો",
  "chatBackup.useKey": "તેના બદલે રિકવરી કી વાપરો",
  "chatBackup.useKeySub": "64 આંકડાની કી, જે કોઈ પણ ફોન પર કામ કરે છે",
  "chatBackup.changeNote": "તમારો બેકઅપ તરત ફરી સીલ થાય છે. તે થઈ જાય પછી જૂની સુરક્ષા કામ કરવાનું બંધ કરે છે.",
  "chatBackup.restoreRow": "બેકઅપમાંથી રીસ્ટોર કરો",
  "chatBackup.restoreRowSub": "આ ડિવાઇસ પર તમારા બેકઅપમાંથી મેસેજ પાછા લાવો",
  "chatBackup.fileGroup": "બેકઅપ ફાઇલ",
  "chatBackup.fileRow": "બેકઅપ ફાઇલ",
  "chatBackup.turnOff": "બેકઅપ બંધ કરો",
  "chatBackup.turnOffSub": "Parley ના સર્વર પરથી તમારો બેકઅપ ડિલીટ કરે છે",
  "chatBackup.turnOffTitle": "ચૅટ બેકઅપ બંધ કરીએ?",
  "chatBackup.turnOffBody": "તમારો બેકઅપ હમણાં Parley ના સર્વર પરથી ડિલીટ થાય છે. તમારા ડિવાઇસ પરના મેસેજ રહે છે.",
  "chatBackup.turnOffAction": "બંધ કરો",
  "chatBackup.turnedOff": "ચૅટ બેકઅપ બંધ છે. તમારો બેકઅપ ડિલીટ થયો.",
  "chatBackup.protectTitle": "તમારા બેકઅપનું રક્ષણ કરો",
  "chatBackup.protectBody": "તમારો બેકઅપ શું ખોલશે તે પસંદ કરો. Parley તેને ખોલી શકતું નથી, અને તમારા માટે રીસેટ પણ કરી શકતું નથી.",
  "chatBackup.passkeyOption": "પાસકી",
  "chatBackup.passkeyOptionSub": "તમારી ફિંગરપ્રિન્ટ, ચહેરો કે સ્ક્રીન લૉક. જ્યારે તમારી પાસકી નવા ફોન પર તમારી સાથે આવે ત્યારે સૌથી સારું.",
  "chatBackup.passkeyNo": "આ બ્રાઉઝર પાસકીથી બેકઅપ લૉક કરી શકતું નથી.",
  "chatBackup.keyOption": "64 આંકડાની રિકવરી કી",
  "chatBackup.keyOptionSub": "લખી લો અથવા પાસવર્ડ મેનેજરમાં રાખો. કોઈ પણ ફોન પર કામ કરે છે.",
  "chatBackup.recommended": "ભલામણ કરેલું",
  "chatBackup.continue": "આગળ વધો",
  "chatBackup.keyTitle": "તમારી રિકવરી કી",
  "chatBackup.keyBody": "તેને લખી લો અથવા આ ફોનથી દૂર કોઈ સુરક્ષિત જગ્યાએ સેવ કરો. ચૅટ રીસ્ટોર કરવા માટે તેની જરૂર પડશે, અને Parley તેને ફરી બતાવી શકતું નથી.",
  "chatBackup.keyAria": "રિકવરી કી, 4 આંકડાના 16 ભાગ",
  "chatBackup.copy": "કૉપી કરો",
  "chatBackup.copied": "કી કૉપી થઈ. તેને કોઈ સુરક્ષિત જગ્યાએ પેસ્ટ કરો.",
  "chatBackup.download": "ફાઇલ તરીકે સેવ કરો",
  "chatBackup.saved": "મેં સેવ કરી લીધી છે",
  "chatBackup.group": "ભાગ {n}",
  "chatBackup.groupDigits": "ભાગ {n}: {digits}",
  "chatBackup.confirmTitle": "તમારી કીની પુષ્ટિ કરો",
  "chatBackup.confirmBody": "તમારી રિકવરી કીના ભાગ {a} અને {b} લખો, જેથી ખાતરી થાય કે તમારી પાસે તે છે.",
  "chatBackup.confirmWrong": "એ તમારી કી સાથે મેળ ખાતું નથી. એ બે ભાગ તપાસો અને ફરી પ્રયાસ કરો.",
  "chatBackup.showAgain": "કી બતાવો",
  "chatBackup.confirm": "બેકઅપ ચાલુ કરો",
  "chatBackup.confirmChange": "નવી કી વાપરો",
  "chatBackup.passkeyWaiting": "બેકઅપ લૉક કરવા માટે તમારી પાસકી વાપરો…",
  "chatBackup.passkeyName": "ચૅટ બેકઅપ",
  "chatBackup.keyFileTitle": "Parley ચૅટ બેકઅપ: @{handle} ની રિકવરી કી",
  "chatBackup.keyFileNote": "આ ફોનથી દૂર કોઈ સુરક્ષિત જગ્યાએ રાખો. તે તમારો ચૅટ બેકઅપ ખોલે છે, અને Parley તેને રીસેટ કરી શકતું નથી.",
  "chatBackup.restoreTitle": "તમારી ચૅટ રીસ્ટોર કરો",
  "chatBackup.restoreFrom": "{when} નો બેકઅપ",
  "chatBackup.restoreSize": "{size}, {device} પર બનાવેલું",
  "chatBackup.restoreBody": "બેકઅપ ચાલુ કર્યો ત્યારે તમે સેવ કરેલી રિકવરી કી લખો.",
  "chatBackup.restorePasskeyBody": "આ બેકઅપ પાસકીથી લૉક છે. તમારી ચૅટ રીસ્ટોર કરવા તેનો ઉપયોગ કરો.",
  "chatBackup.keyLabel": "રિકવરી કી",
  "chatBackup.keyPlaceholder": "64 આંકડા",
  "chatBackup.keyCount": "64 માંથી {count} આંકડા",
  "chatBackup.restore": "રીસ્ટોર કરો",
  "chatBackup.restorePasskey": "પાસકીથી રીસ્ટોર કરો",
  "chatBackup.notNow": "અત્યારે નહીં",
  "chatBackup.checking": "તમારી કી ચકાસી રહ્યા છીએ…",
  "chatBackup.downloading": "{total} માંથી {got}",
  "chatBackup.restoring": "રીસ્ટોર થઈ રહ્યું છે… {percent}",
  "chatBackup.restoredTitle": "ચૅટ રીસ્ટોર થઈ",
  "chatBackup.restored_one": "તમારા બેકઅપમાંથી {count} મેસેજ પાછો આવ્યો.",
  "chatBackup.restored_other": "તમારા બેકઅપમાંથી {count} મેસેજ પાછા આવ્યા.",
  "chatBackup.restoredNone": "તમારા બેકઅપમાંની બધી વસ્તુ આ ડિવાઇસ પર પહેલેથી હતી.",
  "chatBackup.restoredNote": "{when} પછી આવેલો મેસેજ, તમે “ફરી પૂછો” પર ટૅપ ન કરો ત્યાં સુધી “આ મેસેજની રાહ જોઈ રહ્યા છીએ” બતાવે છે, જેથી મોકલનારનો ફોન તેને ફરી મોકલે.",
  "chatBackup.close": "થઈ ગયું",
  "chatBackup.unlockTitle": "આ ડિવાઇસ પરથી બેકઅપ લો",
  "chatBackup.unlockBody": "એક વાર તમારી રિકવરી કી લખો, જેથી આ ડિવાઇસ તમારા બેકઅપ બનાવી શકે.",
  "chatBackup.unlockPasskeyBody": "એક વાર તમારી પાસકી વાપરો, જેથી આ ડિવાઇસ તમારા બેકઅપ બનાવી શકે.",
  "chatBackup.unlock": "આગળ વધો",
  "chatBackup.unlockPasskey": "પાસકી વાપરો",
  "chatBackup.offerOther": "તમે સાઇન ઇન થયેલા ફોન કે કમ્પ્યુટર પર આ ડિવાઇસને મંજૂરી પણ આપી શકો છો.",
  "back": "સેટિંગ્સ પર પાછા જાઓ",
  "title": "સેટિંગ્સ",
  "section.account": "ખાતું",
  "section.privacy": "પ્રાઇવસી",
  "section.devices": "લિંક કરેલાં ડિવાઇસ",
  "section.chats": "ચૅટ્સ",
  "section.notifications": "નોટિફિકેશન",
  "section.appearance": "દેખાવ",
  "section.accessibility": "ઍક્સેસિબિલિટી",
  "section.storage": "તમારો ડેટા",
  "section.help": "મદદ અને વિશે",
  "section.notFound": "મળ્યું નથી",
  "section.missing": "એ સેટિંગ્સ પેજ અસ્તિત્વમાં નથી.",
  "appearance.theme": "થીમ",
  "appearance.themeLight": "લાઇટ",
  "appearance.themeDark": "ડાર્ક",
  "appearance.languageHint": "મેનૂ અને લેબલ એકસાથે બદલાઈ જાય છે. મેસેજ જે ભાષામાં લખાયા હોય તે ભાષામાં જ રહે છે.",
  "home.aboutEmpty": "તમારા વિશે એક લાઇન ઉમેરો",
  "home.accountSub": "પ્રોફાઇલ, યુઝરનેમ, પાસવર્ડ",
  "home.privacySub": "છેલ્લે જોયાનો સમય, વાંચ્યાની રસીદ",
  "home.devicesSub": "તમે ક્યાં સાઇન ઇન છો",
  "home.chatsSub": "બેકઅપ, ઇતિહાસ, ફોટો ગુણવત્તા",
  "home.notificationsSub": "મેસેજ, ગ્રુપ અને કૉલ",
  "home.accessibilitySub": "થીમ, ટેક્સ્ટનું કદ, ભાષા",
  "home.helpSub": "પ્રશ્નો, બગ રિપોર્ટ, પ્રાઇવસી",
  "home.signOut": "સાઇન આઉટ કરો",
  "home.signingOut": "સાઇન આઉટ થઈ રહ્યું છે…",
  "home.signOutTitle": "Parley માંથી સાઇન આઉટ કરીએ?",
  "home.signOutBody": "આ બ્રાઉઝર તમારી ચૅટ અને કી ભૂલી જશે. તમે ગમે ત્યારે ફરી સાઇન ઇન કરી શકો છો.",
  "home.signOutAction": "સાઇન આઉટ કરો",
  "home.signedInAs": "{handle} તરીકે સાઇન ઇન છો",
  "account.photoUpdated": "પ્રોફાઇલ ફોટો અપડેટ થયો",
  "account.photoRemoved": "પ્રોફાઇલ ફોટો દૂર કર્યો",
  "account.name": "નામ",
  "account.about": "વિશે",
  "account.saveProfile": "પ્રોફાઇલ સેવ કરો",
  "account.profileSaved": "પ્રોફાઇલ સેવ થઈ",
  "account.saving": "સેવ થઈ રહ્યું છે…",
  "profile.editName": "નામ બદલો",
  "profile.editAbout": "વિશે બદલો",
  "profile.addAbout": "તમારા વિશે એક લાઇન ઉમેરો",
  "profile.hint": "બદલવા માટે તમારા નામ, લાઇન અથવા બૅનર પર ટૅપ કરો.",
  "profile.bannerUpdated": "બૅનર અપડેટ થયું",
  "profile.bannerRemoved": "બૅનર દૂર કર્યું",
  "qr.open": "QR કોડ",
  "qr.title": "QR કોડ",
  "qr.mine": "મારો કોડ",
  "qr.scan": "કોડ સ્કૅન કરો",
  "qr.contact": "Parley સંપર્ક",
  "qr.codeLabel": "Parley પર {name}ને મેસેજ કરવા માટે QR કોડ",
  "qr.private": "તમારો QR કોડ ખાનગી છે. તમે જેની સાથે તે શેર કરો છો તે કોઈ પણ તેને સ્કૅન કરીને તમને મેસેજ કરી શકે છે, ભલે તમને ફક્ત તમારા સંપર્કો જ મેસેજ કરી શકતા હોય.",
  "qr.copyLink": "લિંક કૉપી કરો",
  "qr.copied": "લિંક કૉપી થઈ ગઈ",
  "qr.shareText": "Parley પર {name}ને મેસેજ કરો",
  "qr.reset": "QR કોડ રીસેટ કરો",
  "qr.resetTitle": "તમારો QR કોડ રીસેટ કરશો?",
  "qr.resetBody": "તમારો હાલનો QR કોડ અને લિંક કામ કરતાં બંધ થઈ જશે. જેમની પાસે તે છે તેમને તમારા નવા કોડની જરૂર પડશે.",
  "qr.resetAction": "રીસેટ કરો",
  "qr.resetDone": "QR કોડ રીસેટ થયો",
  "qr.pointCamera": "કૅમેરાને Parley QR કોડ તરફ રાખો",
  "qr.scanHint": "કોઈનો Parley QR કોડ સ્કૅન કરીને જુઓ કે તે કોણ છે અને તેમને મેસેજ કરો.",
  "qr.fromPhoto": "ફોટામાંથી સ્કૅન કરો",
  "qr.scanAgain": "ફરી સ્કૅન કરો",
  "qr.reading": "ફોટો વાંચી રહ્યા છીએ…",
  "bump.open": "શેર કરવા માટે બમ્પ કરો",
  "bump.title": "શેર કરવા માટે બમ્પ કરો",
  "bump.listenTitle": "ફોનને એકબીજા સાથે અડાડો",
  "bump.timeout": "કોઈ ફોન પૂરતો નજીક આવ્યો નહીં",
  "bump.again": "ફરી પ્રયાસ કરો",
  "bump.noSound": "આ બ્રાઉઝર અવાજ દ્વારા શેર કરી શકતું નથી",
  "bump.micOff": "બમ્પ કરવા માટે Parley ને માઇક્રોફોનની મંજૂરી આપો",
  "bump.save": "સંપર્ક સેવ કરો",
  "bump.notNow": "અત્યારે નહીં",
  "bump.saved": "તમારા સંપર્કોમાં સેવ થયું",
  "username.title": "યુઝરનેમ",
  "username.changed": "તમારો યુઝરનેમ હવે {handle} છે",
  "username.wait": "તમે તાજેતરમાં તમારો યુઝરનેમ બદલ્યો છે. તમે {date} પર ફરી બદલી શકશો.",
  "username.invalid": "3થી 24 નાના અક્ષરો, આંકડા, ડોટ કે અન્ડરસ્કોર વાપરો.",
  "username.rules": "3થી 24 નાના અક્ષરો, આંકડા, ડોટ કે અન્ડરસ્કોર. તમે દર 14 દિવસે એક વાર તે બદલી શકો છો.",
  "username.change": "યુઝરનેમ બદલો",
  "phone.title": "ફોન નંબર",
  "phone.placeholder": "વૈકલ્પિક, દા.ત. +61 400 000 000",
  "phone.hint": "Parley પર શોધ કરતી વખતે લોકો નંબર વડે તમને શોધી શકે છે. શોધ પરિણામોમાં તમારો નંબર કોઈને પણ બતાવવામાં આવતો નથી.",
  "phone.save": "નંબર સેવ કરો",
  "phone.saved": "ફોન નંબર સેવ થયો",
  "phone.removed": "ફોન નંબર દૂર કર્યો",
  "password.title": "પાસવર્ડ",
  "password.mismatch": "નવા પાસવર્ડ મેળ ખાતા નથી.",
  "password.changed": "પાસવર્ડ બદલાયો. બીજાં ડિવાઇસ સાઇન આઉટ થયાં.",
  "password.current": "હાલનો પાસવર્ડ",
  "password.newPlaceholder": "નવો પાસવર્ડ ({min} કે તેથી વધુ અક્ષરો)",
  "password.new": "નવો પાસવર્ડ",
  "password.againPlaceholder": "નવો પાસવર્ડ ફરી લખો",
  "password.confirm": "નવા પાસવર્ડની પુષ્ટિ કરો",
  "password.changing": "બદલાઈ રહ્યું છે…",
  "password.change": "પાસવર્ડ બદલો",
  "twoStep.title": "ટુ-સ્ટેપ વેરિફિકેશન",
  "passkeys.title": "પાસકી",
  "passkeys.intro": "પાસવર્ડને બદલે તમારી ફિંગરપ્રિન્ટ, ચહેરો કે સ્ક્રીન લૉક વડે સાઇન ઇન કરો.",
  "passkeys.none": "હજી કોઈ પાસકી નથી.",
  "passkeys.addedOn": "{date} ના રોજ ઉમેરાઈ",
  "passkeys.lastUsed": "છેલ્લે {date} પર વપરાઈ",
  "passkeys.neverUsed": "હજી વપરાઈ નથી",
  "passkeys.namePlaceholder": "આ પાસકીને નામ આપો",
  "passkeys.add": "પાસકી ઉમેરો",
  "passkeys.remove": "દૂર કરો",
  "passkeys.removeTitle": "આ પાસકી દૂર કરીએ?",
  "passkeys.removeText": "હવે તમે તેનાથી સાઇન ઇન કરી શકશો નહીં.",
  "passkeys.removed": "પાસકી દૂર કરી",
  "passkeys.added": "પાસકી ઉમેરાઈ",
  "passkeys.unsupported": "આ બ્રાઉઝર પાસકી વાપરી શકતું નથી.",
  "passkeys.defaultName": "પાસકી",
  "twoStep.turnedOn": "ટુ-સ્ટેપ વેરિફિકેશન ચાલુ છે",
  "twoStep.turnedOff": "ટુ-સ્ટેપ વેરિફિકેશન બંધ છે",
  "twoStep.checking": "ચકાસી રહ્યા છીએ…",
  "twoStep.onText": "ચાલુ છે. સાઇન ઇન કરવા માટે તમારી ઓથેન્ટિકેટર ઍપનો કોડ જોઈએ.",
  "twoStep.yourPassword": "તમારો પાસવર્ડ",
  "twoStep.passwordLabel": "ટુ-સ્ટેપ બંધ કરવા માટેનો પાસવર્ડ",
  "twoStep.turnOff": "બંધ કરો",
  "twoStep.turnOffButton": "ટુ-સ્ટેપ બંધ કરો",
  "twoStep.setupText": "આ કી તમારી ઓથેન્ટિકેટર ઍપમાં ઉમેરો, પછી તે બતાવે છે તે 6 આંકડાનો કોડ લખો.",
  "twoStep.copyKey": "સેટઅપ કી કૉપી કરો",
  "twoStep.keyCopied": "સેટઅપ કી કૉપી થઈ",
  "twoStep.codePlaceholder": "6 આંકડાનો કોડ",
  "twoStep.codeLabel": "તમારી ઍપમાંથી કોડ",
  "twoStep.turnOn": "ચાલુ કરો",
  "twoStep.offText": "બંધ છે. નવા ડિવાઇસ પરથી સાઇન ઇન કરવા માટે બીજું પગલું ઉમેરો.",
  "twoStep.setUp": "સેટ કરો",
  "recovery.title": "રિકવરી કોડ",
  "recovery.created": "નવો રિકવરી કોડ બન્યો. જૂનો કોડ હવે કામ કરશે નહીં.",
  "recovery.text": "ભૂલી ગયેલો પાસવર્ડ રીસેટ કરવા માટે આ કોડ તમારા યુઝરનેમ સાથે વાપરો. નવો કોડ બનાવવાથી જૂનો કોડ કામ કરવાનો બંધ થઈ જાય છે.",
  "recovery.passwordLabel": "નવો રિકવરી કોડ બનાવવા માટેનો પાસવર્ડ",
  "recovery.createCode": "નવો કોડ બનાવો",
  "recovery.createNew": "નવો રિકવરી કોડ બનાવો",
  "recovery.sheetTitle": "તમારો નવો રિકવરી કોડ",
  "recovery.sheetText": "આ લખી લો અને કોઈ સુરક્ષિત જગ્યાએ રાખો. તે ફરી બતાવવામાં આવશે નહીં.",
  "recovery.saved": "મેં સેવ કરી લીધો છે",
  "data.download": "મારો ડેટા ડાઉનલોડ કરો",
  "data.downloadSub": "તમારી ચૅટ, કૉલ, સ્ટેટસ, સેટિંગ્સ અને મીડિયાની ZIP ફાઇલ",
  "deleteAccount.row": "ખાતું ડિલીટ કરો",
  "deleteAccount.rowSub": "તમારી પ્રોફાઇલ, તમે શરૂ કરેલી ચૅટ અને તમારો ડેટા દૂર કરે છે",
  "deleteAccount.title": "તમારું ખાતું ડિલીટ કરીએ?",
  "deleteAccount.body": "આ પાછું લઈ શકાશે નહીં. તમે દરેક ગ્રુપ છોડી દેશો, તમારા મેસેજ ચૅટમાંથી દૂર થશે, અને તમારા સંપર્કો તમારી જગ્યાએ “ડિલીટ થયેલું ખાતું” જુએ છે.",
  "deleteAccount.name": "ડિલીટ થયેલું ખાતું",
  "deleteAccount.passwordLabel": "ખાતું ડિલીટ કરવા માટેનો પાસવર્ડ",
  "deleteAccount.keep": "ખાતું રાખો",
  "deleteAccount.deleting": "ડિલીટ થઈ રહ્યું છે…",
  "visibility.everyone": "બધા",
  "visibility.contacts": "મારા સંપર્કો",
  "visibility.nobody": "કોઈ નહીં",
  "privacy.lastSeen": "છેલ્લે ઓનલાઇન જોયાનો સમય",
  "privacy.lastSeenQuestion": "તમે છેલ્લે ઓનલાઇન ક્યારે હતા તે કોણ જોઈ શકે",
  "privacy.lastSeenNote": "“કોઈ નહીં” પસંદ કરવાથી બીજા લોકોનો છેલ્લે ઓનલાઇન જોયાનો સમય પણ તમારાથી છુપાઈ જાય છે.",
  "privacy.photo": "પ્રોફાઇલ ફોટો",
  "privacy.photoQuestion": "તમારો પ્રોફાઇલ ફોટો કોણ જોઈ શકે",
  "privacy.about": "વિશે",
  "privacy.aboutQuestion": "તમારી વિશેની લાઇન કોણ જોઈ શકે",
  "privacy.groups": "ગ્રુપ",
  "privacy.groupsQuestion": "તમને ગ્રુપમાં કોણ ઉમેરી શકે",
  "privacy.groupsNote": "જે કોઈ તમને ઉમેરી ન શકે, તે તેના બદલે તમને જોડાવા માટે લિંક મોકલી શકે છે.",
  "privacy.calls": "કૉલ",
  "privacy.callFiltering": "અજાણ્યા લોકોના કૉલ",
  "privacy.callFilteringNote": "તમારા સંપર્કોના કૉલ હંમેશા વાગે છે.",
  "privacy.filterNever": "હંમેશની જેમ રિંગ વાગે",
  "privacy.filterNeverSub": "જે કોઈ તમને કૉલ કરી શકે છે તેમના કૉલ વાગે છે.",
  "privacy.filterAsk": "તેઓ શા માટે કૉલ કરે છે તે પૂછો",
  "privacy.filterAskSub": "ફોન વાગે તે પહેલાં તેઓ કહે છે કે તેઓ કોણ છે અને શા માટે કૉલ કરી રહ્યા છે.",
  "privacy.silenceCalls": "અજાણ્યા કૉલર્સને શાંત કરો",
  "privacy.silenceCallsSub": "તેમના કૉલ વાગતા નથી અને ચૂકી ગયેલા કૉલ તરીકે દેખાય છે.",
  "privacy.protectIp": "કૉલમાં IP સરનામું સુરક્ષિત રાખો",
  "privacy.protectIpSub": "કૉલ Parley ના રીલે મારફતે જાય છે, એટલે તમારું IP સરનામું છુપું રહે છે.",
  "privacy.cameraEffects": "કૅમેરા ઇફેક્ટ્સની મંજૂરી આપો",
  "privacy.cameraEffectsSub": "વિડિયો કૉલમાં ફિલ્ટર અને બૅકગ્રાઉન્ડ.",
  "privacy.messages": "મેસેજ",
  "privacy.readReceipts": "વાંચ્યાની રસીદ",
  "privacy.readReceiptsSub": "મેસેજ વાંચ્યા પછી વાદળી ટિક",
  "privacy.typing": "ટાઇપિંગ સૂચક",
  "privacy.typingSub": "તમે ટાઇપ કરી રહ્યા હો ત્યારે લોકોને જોવા દો",
  "privacy.blocked": "બ્લૉક કરેલા ({count})",
  "privacy.noneBlocked": "કોઈ બ્લૉક નથી",
  "privacy.unknownPerson": "અજાણી વ્યક્તિ",
  "privacy.unblocked": "અનબ્લૉક કર્યું",
  "devices.title": "બીજા બ્રાઉઝર પર Parley વાપરો",
  "devices.text": "અહીં કોડ બતાવો, ત્યાં સ્કેન કરો કે લખો, પછી મંજૂરી આપો. નવા બ્રાઉઝર પર પાસવર્ડની જરૂર નથી.",
  "devices.signedIn": "સાઇન ઇન",
  "devices.thisDevice": "{device} · આ ડિવાઇસ",
  "devices.activeNow": "અત્યારે સક્રિય · {since} થી",
  "devices.lastActive": "છેલ્લે સક્રિય {when} · {since} થી",
  "devices.signOut": "{device} માંથી સાઇન આઉટ કરો",
  "devices.signedOut": "એ ડિવાઇસ પરથી સાઇન આઉટ થયું",
  "devices.othersTitle": "બીજા ડિવાઇસ સાઇન આઉટ કરીએ?",
  "devices.othersBody": "આ ડિવાઇસ સિવાય દરેક જગ્યાએ, તમારે ફરી સાઇન ઇન કરવું પડશે.",
  "devices.othersAction": "બીજાને સાઇન આઉટ કરો",
  "devices.othersDone": "બીજા ડિવાઇસ સાઇન આઉટ થયા",
  "devices.signOutAll": "બીજા બધા ડિવાઇસમાંથી સાઇન આઉટ કરો",
  "devices.label": "{browser} · {os}",
  "devices.browser": "બ્રાઉઝર",
  "devices.unknownOs": "અજાણ્યું ડિવાઇસ",
  "timer.off": "બંધ",
  "timer.offSub": "કોઈ ડિલીટ ન કરે ત્યાં સુધી મેસેજ રહે છે",
  "timer.24h": "24 કલાક",
  "timer.24hSub": "એક દિવસ પછી મેસેજ ગાયબ થઈ જાય છે",
  "timer.7d": "7 દિવસ",
  "timer.7dSub": "એક અઠવાડિયા પછી મેસેજ ગાયબ થઈ જાય છે",
  "timer.90d": "90 દિવસ",
  "timer.90dSub": "ત્રણ મહિના પછી મેસેજ ગાયબ થઈ જાય છે",
  "chats.display": "ડિસ્પ્લે",
  "chats.enterSends": "Enter થી મોકલો",
  "chats.enterSendsSub": "ડેસ્કટૉપ પર: Enter મોકલે છે, Shift+Enter નવી લાઇન ઉમેરે છે",
  "chats.listOpensOn": "ચૅટ લિસ્ટ આ પર ખુલે છે",
  "chats.newChats": "નવી ચૅટ",
  "chats.timer": "ડિફૉલ્ટ ગાયબ થતા મેસેજ",
  "chats.timerOffSub": "બંધ. નવી ચૅટમાં મેસેજ રહે છે",
  "chats.timerOn": "નવી ચૅટ {length}ના ટાઇમર સાથે શરૂ થાય છે",
  "chats.timerOff": "નવી ચૅટમાં મેસેજ રહે છે",
  "chats.timerNote": "દરેક ચૅટ તેની માહિતી સ્ક્રીન પરથી પોતાનો ટાઇમર બદલી શકે છે.",
  "chats.archive": "આર્કાઇવ",
  "chats.keepArchived": "ચૅટ આર્કાઇવ રાખો",
  "chats.keepArchivedOn": "નવા મેસેજ તેમને આર્કાઇવમાંથી બહાર લાવતા નથી",
  "chats.keepArchivedOff": "નવા મેસેજ તેમને પાછી લાવે છે",
  "chats.showUpdates": "અપડેટ્સ બતાવો",
  "chats.showUpdatesOn": "તમારી ચેટ યાદીમાં અપડેટ્સ દેખાશે",
  "chats.showUpdatesOff": "તમારી ચેટ યાદીમાંથી અપડેટ્સ છુપાવેલા છે",
  "chats.links": "લિંક",
  "chats.linkPreviews": "લિંક પ્રીવ્યૂ",
  "chats.linkPreviewsOn": "ચૅટમાં વેબ લિંક માટે કાર્ડ",
  "chats.linkPreviewsOff": "કોઈ કાર્ડ નહીં, અને તમે મોકલેલી લિંક માટે કંઈ લાવવામાં આવતું નથી",
  "chats.voiceTranscripts": "વૉઇસ મેસેજનું લખાણ",
  "chats.voiceTranscriptsOn": "વૉઇસ મેસેજ સાથે તેનું લખાયેલું વર્ઝન પણ મોકલાય છે.",
  "chats.voiceTranscriptsOff": "વૉઇસ મેસેજ લખાયેલા વર્ઝન વિના મોકલાય છે.",
  "chats.voiceTranscriptsNote": "Chrome અને Edge ઑડિયો તેમની સ્પીચ સેવાને મોકલે છે. બીજા બ્રાઉઝર કોઈ લખાણ મોકલતા નથી.",
  "chats.linkPreviewsNote": "Parley નો સર્વર કાર્ડ બનાવવા માટે દરેક લિંક એક વાર મેળવે છે.",
  "chats.history": "ઇતિહાસ",
  "chats.clearAll": "બધી ચૅટ સાફ કરો",
  "chats.clearAllSub": "દરેક ચૅટ ખાલી કરે છે. ચૅટ તમારી લિસ્ટમાં રહે છે.",
  "chats.clearAllTitle": "બધી ચૅટ સાફ કરીએ?",
  "chats.clearAllBody": "તમારી ચૅટમાંથી દરેક મેસેજ દૂર થશે. ગ્રુપ અને સંપર્કો રહેશે.",
  "chats.clearAllAction": "બધું સાફ કરો",
  "chats.cleared": "બધી ચૅટ સાફ થઈ",
  "locked.count_one": "{count} ચૅટ, તમારા PIN વડે ખૂલે છે",
  "locked.count_other": "{count} ચૅટ, તમારા PIN વડે ખૂલે છે",
  "locked.none": "અત્યારે કોઈ લૉક નથી",
  "locked.start": "શરૂ કરવા માટે ચૅટની માહિતી સ્ક્રીનમાંથી ચૅટ લૉક કરો",
  "locked.show": "ચૅટ લિસ્ટમાં બતાવો",
  "locked.showOn": "ચૅટની ટોચ પર એક લાઇન",
  "locked.showOff": "ફક્ત અહીંથી તેમને ખોલો",
  "locked.showLabel": "લૉક કરેલી ચૅટ ચૅટ લિસ્ટમાં બતાવો",
  "locked.changePin": "PIN બદલો",
  "locked.changePinSub": "દરેક લૉક કરેલી ચૅટ ખોલતો PIN",
  "locked.turnOff": "ચૅટ લૉક બંધ કરો",
  "locked.turnOffSub": "દરેક ચૅટ અનલૉક કરે છે અને PIN ભૂલી જાય છે",
  "locked.note": "ચૅટ લૉક ચૅટને તમારી સ્ક્રીન પર નજરથી દૂર રાખે છે, અને તેમના નોટિફિકેશનમાં કોઈ નામ કે લખાણ દેખાતું નથી. લૉક કરેલી ચૅટ બીજી બધી ચૅટની જેમ એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ છે; PIN તેમને ફક્ત આ ડિવાઇસ પર છુપાવે છે.",
  "locked.currentPin": "તમારો હાલનો PIN લખો",
  "locked.currentPinHint": "લૉક કરેલી ચૅટ ખોલવા તમે જે વાપરો છો તે.",
  "locked.newPin": "નવો PIN પસંદ કરો",
  "locked.newPinHint": "4થી 6 આંકડા.",
  "locked.newPinAgain": "નવો PIN ફરી લખો",
  "locked.pinChanged": "PIN બદલાયો",
  "locked.turnOffHint": "દરેક લૉક કરેલી ચૅટ ફરી ચૅટમાં જાય છે, અને PIN ભૂલી જવાય છે.",
  "locked.turnedOff": "ચૅટ લૉક બંધ છે. લૉક કરેલી ચૅટ ફરી ચૅટમાં આવી ગઈ છે.",
  "notify.desktopOn": "ડેસ્કટૉપ નોટિફિકેશન ચાલુ છે",
  "notify.stayOff": "નોટિફિકેશન બંધ રહે છે",
  "notify.pushOn": "આ બ્રાઉઝર માટે નોટિફિકેશન ચાલુ છે",
  "notify.pushOff": "આ બ્રાઉઝર માટે નોટિફિકેશન બંધ છે",
  "notify.closedOn": "Parley બંધ હોય ત્યારે પણ, આ બ્રાઉઝર માટે ચાલુ",
  "notify.closedOff": "Parley બંધ હોય ત્યારે આ બ્રાઉઝર પર મેસેજ અને કૉલ મેળવો",
  "notify.testAlert": "ટેસ્ટ ચેતવણી મોકલો",
  "notify.testAlertSub": "તમારા દરેક ઉપકરણ પર એક-એક મોકલાશે",
  "notify.testAlertOff": "પહેલા ઉપરની ચેતવણીઓ ચાલુ કરો",
  "notify.testAlertSend": "મોકલો",
  "notify.testSent": "ટેસ્ટ ચેતવણી મોકલાઈ ગઈ. થોડી સેકન્ડોમાં પહોંચી જવી જોઈએ.",
  "notify.testNone": "હજી સુધી કોઈ ઉપકરણ ચેતવણીઓ માટે સેટ કરેલું નથી.",
  "notify.testBody": "આ ઉપકરણ પર ચેતવણીઓ કામ કરી રહી છે.",
  "notify.blocked": "તમારા બ્રાઉઝરની સાઇટ સેટિંગ્સમાં બ્લૉક છે",
  "notify.closedUnsupported": "Parley બંધ હોય ત્યારે આ બ્રાઉઝર નોટિફિકેશન બતાવી શકતું નથી",
  "notify.messages": "મેસેજ",
  "notify.messagesSub": "એક-એક ચૅટમાં નવા મેસેજ",
  "notify.groups": "ગ્રુપ",
  "notify.groupsSub": "ગ્રુપ અને જાહેરાતોમાં નવા મેસેજ",
  "notify.calls": "કૉલ",
  "notify.callsSub": "આવતા વૉઇસ અને વીડિયો કૉલ",
  "clockOff": "તમારા ડિવાઇસની ઘડિયાળ {minutes} મિનિટ ખોટી છે, તેથી તમે મોકલેલા મેસેજના સમય ખોટા હોઈ શકે છે. ડિવાઇસની સેટિંગમાં આપમેળે તારીખ અને સમય ચાલુ કરો.",
  "appLock.title": "ઍપ લૉક",
  "appLock.note": "આ ડિવાઇસ પર Parley ખોલવા માટે PIN માગે છે. આ તમારા ફોનનું લૉક નથી. તે ફક્ત આ ડિવાઇસ પર રહે છે અને સ્ક્રીન લૉક કરે છે; ચૅટ જેમ છે તેમ રહે છે.",
  "appLock.onSub": "ચાલુ. થોડો સમય દૂર રહ્યા પછી Parley તેનો PIN માગે છે",
  "appLock.offSub": "બંધ. Parley PIN વગર ખૂલે છે",
  "appLock.setTitle": "ઍપ લૉક ચાલુ કરો",
  "appLock.turnOn": "ચાલુ કરો",
  "appLock.on": "ઍપ લૉક ચાલુ છે",
  "appLock.off": "ઍપ લૉક બંધ છે",
  "appLock.change": "PIN બદલો",
  "appLock.changeSub": "નવો ઍપ લૉક PIN પસંદ કરો",
  "appLock.changed": "ઍપ લૉકનો PIN બદલાયો",
  "appLock.turnOff": "ઍપ લૉક બંધ કરો",
  "appLock.offHint": "બંધ કરવા માટે ઍપ લૉકનો PIN લખો",
  "appLock.after": "આ પછી લૉક કરો",
  "appLock.now": "તરત જ",
  "appLock.oneMinute": "1 મિનિટ દૂર",
  "appLock.fiveMinutes": "5 મિનિટ દૂર",
  "appLock.newPin": "નવો PIN",
  "appLock.newPinHint": "4 થી 6 અંક",
  "appLock.again": "ફરી લખો",
  "appLock.currentPin": "હાલનો PIN",
  "appLock.currentPinHint": "જે PIN તમે અત્યારે વાપરો છો",
  "appLock.enter": "તમારો PIN લખો",
  "appLock.lockedHint": "4 થી 6 અંક",
  "appLock.lockedTitle": "Parley લૉક છે",
  "appLock.lockedSub": "ખોલવા માટે ઍપ લૉકનો PIN લખો",
  "appLock.unlock": "અનલૉક કરો",
  "appLock.biometric": "ફિંગરપ્રિન્ટ અથવા ચહેરાથી અનલૉક કરો",
  "appLock.useBiometric": "ફિંગરપ્રિન્ટ અથવા ચહેરો વાપરો",
  "appLock.biometricReason": "Parley અનલૉક કરો",
  "import.media.clear": "મીડિયા સાફ કરો",
  "import.media.clearTitle": "તમારા બધા ઉપકરણોમાંથી મીડિયા કાઢી નાખવું?",
  "import.media.clearText": "આ ચેટના ફોટા, વિડિઓ અને ફાઇલો તમારા બધા ઉપકરણોમાંથી કાઢી નાખવામાં આવશે. સંદેશાઓ રહેશે.",
  "import.media.clearConfirm": "મીડિયા સાફ કરો",
  "import.media.cleared": "મીડિયા કાઢી નાખ્યું",
  "chats.callLog": "કૉલ ઇતિહાસ",
  "chats.fullQuality": "ફુલ ક્વૉલિટીમાં ફોટો મોકલો",
  "chats.fullQualitySub": "ફોટો તેનું કદ અને વિગત જાળવી રાખે છે",
  "chats.callLogOff": "કૉલ ઇતિહાસ ડિલીટ ન થાય ત્યાં સુધી રાખવામાં આવે છે",
  "chats.callLogOn": "કૉલ લૉગ {length} પછી ડિલીટ થઈ જશે",
  "chats.callLogNote": "જૂના કૉલ આપમેળે ડિલીટ થઈ જાય છે.",
  "notify.reactions": "રિએક્શન",
  "notify.reactionsSub": "જ્યારે કોઈ તમારા મેસેજ પર રિએક્ટ કરે",
  "notify.previews": "પ્રીવ્યૂ બતાવો",
  "notify.previewsSub": "નોટિફિકેશનમાં નવા મેસેજનું લખાણ બતાવો",
  "notify.sounds": "અવાજ",
  "notify.soundsSub": "દરેક નોટિફિકેશન સાથે અવાજ",
  "notify.permGranted": "Parley બીજા ટૅબમાં ખુલ્લું હોય ત્યારે ચાલુ",
  "notify.permUnsupported": "આ બ્રાઉઝરમાં સમર્થિત નથી",
  "notify.permDefault": "તમે બીજે હો ત્યારે નોટિફિકેશન બતાવવાની મંજૂરી આપો",
  "notify.desktop": "ડેસ્કટૉપ નોટિફિકેશન",
  "notify.allow": "મંજૂરી આપો",
  "notify.on": "ચાલુ",
  "notify.off": "બંધ",
  "notify.closed": "Parley બંધ હોય ત્યારે નોટિફિકેશન",
  "notify.sendFor": "આના માટે મને નોટિફિકેશન મોકલો",
  "notify.tone": "મેસેજની ટોન",
  "notify.play": "{tone} વગાડો",
  "notify.toneOn": "Parley ખુલ્લું હોય ત્યારે મેસેજ આવે ત્યારે વાગે છે, સિવાય કે તે ચૅટ સ્ક્રીન પર હોય અથવા મ્યૂટ હોય.",
  "notify.toneOff": "અવાજ બંધ છે, એટલે મેસેજ શાંતિથી આવે છે. આ ટોન સાંભળવા ઉપર અવાજ ચાલુ કરો.",
  "notify.footer": "ડેસ્કટૉપ નોટિફિકેશન, Parley બૅકગ્રાઉન્ડ ટૅબમાં ખુલ્લું હોય ત્યારે બતાવાય છે. Parley બંધ હોય ત્યારેના નોટિફિકેશન દરેક બ્રાઉઝર માટે સેટ થાય છે. iPhone અને iPad પર, પહેલાં Parley ને હોમ સ્ક્રીન પર ઉમેરો, પછી ત્યાં નોટિફિકેશન ચાલુ કરો.",
  "tone.glass": "ગ્લાસ",
  "tone.glassHint": "બે તેજસ્વી ટકોરા",
  "tone.pop": "પૉપ",
  "tone.popHint": "ઝડપી ઊંચે જતો ટીંકો",
  "tone.chime": "ચાઇમ",
  "tone.chimeHint": "ત્રણ ઊંચે જતા સૂર",
  "tone.drop": "ડ્રૉપ",
  "tone.dropHint": "નીચે પડતા પાણીનું ટીપું",
  "tone.silent": "સાયલન્ટ",
  "tone.silentHint": "કોઈ અવાજ નહીં",
  "storage.saved": "તમારા ખાતા માટે સેવ થયેલું",
  "storage.chats": "ચૅટ",
  "storage.texts": "લખાણવાળા મેસેજ",
  "storage.media": "ફોટો, વૉઇસ નોટ અને સ્ટિકર",
  "storage.documents": "દસ્તાવેજ",
  "storage.none": "કંઈ નહીં",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "સ્ટેટસ",
  "storage.statusesValue": "તમારા {mine} · બીજાના {others}",
  "storage.calls": "કૉલ લૉગ",
  "storage.note": "ચૅટ Parley ના સર્વર પર રહે છે, એટલે તમે સાઇન ઇન કરો તે દરેક ડિવાઇસ તેમને બતાવે છે.",
  "storage.sent": "મોકલ્યું",
  "storage.received": "મળ્યું",
  "storage.mediaSent": "મોકલેલા ફોટો, વિડિયો, વૉઇસ નોટ્સ અને ફાઇલો",
  "storage.mediaReceived": "મળેલા ફોટો, વિડિયો, વૉઇસ નોટ્સ અને ફાઇલો",
  "storage.lessData": "કૉલમાં ઓછો ડેટા વાપરો",
  "storage.lessDataOn": "ઓછી ગુણવત્તા, ઓછો ડેટા",
  "storage.lessDataOff": "સંપૂર્ણ ગુણવત્તા",
  "storage.lessDataNote": "કૉલની ગુણવત્તા ઘટાડે છે, જેથી કૉલ ઓછો મોબાઇલ ડેટા વાપરે.",
  "storage.usage": "નેટવર્ક વપરાશ",
  "storage.usageNote": "{date} થી ગણતરી. કૉલ તેમાં સામેલ નથી.",
  "storage.resetUsage": "આંકડા રીસેટ કરો",
  "storage.power": "પાવર સેવિંગ",
  "storage.powerOff": "બંધ",
  "storage.powerOn": "ચાલુ",
  "storage.powerAuto": "આપમેળે",
  "storage.powerNote": "Parley ઓછી બૅટરી વાપરે એ માટે મોટાભાગની હલનચલન અને ઇમેજ બંધ કરે છે.",
  "storage.powerAutoNote": "બૅટરી {percent} થી નીચે હોય અને ચાર્જ ન થતી હોય ત્યારે તે આપમેળે ચાલુ થાય છે.",
  "storage.powerAutoNow": "હમણાં ચાલુ છે: બૅટરી {percent} પર છે.",
  "storage.powerAutoUnknown": "આ બ્રાઉઝર બૅટરી કેટલી ચાર્જ છે તે જણાવતું નથી, એટલે અહીં આપમેળે બંધ રહે છે.",
  "a11y.motion": "ગતિ અને કોન્ટ્રાસ્ટ",
  "a11y.reduceMotion": "ગતિ ઓછી કરો",
  "a11y.reduceMotionSub": "મોટાભાગના એનિમેશન બંધ કરો",
  "a11y.highContrast": "ઊંચો કોન્ટ્રાસ્ટ",
  "a11y.highContrastSub": "વધુ ઘટ્ટ બોર્ડર અને લખાણ",
  "a11y.textSize": "ટેક્સ્ટનું કદ",
  "a11y.sizeDefault": "ડિફૉલ્ટ",
  "a11y.sizeLarger": "મોટું",
  "a11y.sizeLargest": "સૌથી મોટું",
  "a11y.textNote": "ટેક્સ્ટ આખી ઍપમાં મોટું થાય છે.",
  "help.setupSub": "તમારું નામ અને ફોટો, આયાત કરવાની ચૅટ, અને નોટિફિકેશન",
  "help.shortcutsSub": "શોધ, નવી ચૅટ, આર્કાઇવ, મોકલવું",
  "help.questions": "સામાન્ય પ્રશ્નો",
  "help.q1": "કોઈને કેવી રીતે શોધું?",
  "help.a1": "ચૅટમાં નવી ચૅટના બટન પર ટૅપ કરો અને નામ, યુઝરનેમ કે ફોન નંબરથી શોધો. કોઈ Parley ખાતું ધરાવે તો જ તે દેખાય છે.",
  "help.q2": "ગ્રુપ કેવી રીતે શરૂ કરું?",
  "help.a2": "નવી ચૅટના બટન પર ટૅપ કરો, નવું ગ્રુપ પસંદ કરો, લોકો પસંદ કરો, પછી તેનું નામ આપો.",
  "help.q3": "કમ્યુનિટી શું છે?",
  "help.a3": "કમ્યુનિટીમાં એક જાહેરાત ચૅનલ હોય છે, જેમાં ફક્ત તેના એડમિન પોસ્ટ કરે છે, અને તેના સભ્યો શરૂ કરે તે કોઈ પણ ગ્રુપ હોય છે. કમ્યુનિટીમાંથી કોઈમાં જોડાઓ.",
  "help.q4": "શેડ્યૂલ કરેલા કૉલ કેવી રીતે કામ કરે છે?",
  "help.a4": "કૉલ ખોલો અને “શેડ્યૂલ કરો” પર ટૅપ કરો, અથવા કોઈની માહિતીમાં “શેડ્યૂલ કરો” પર ટૅપ કરો. કોની સાથે, કયો દિવસ અને કયો સમય પસંદ કરો. Parley તમને પાંચ મિનિટ પહેલાં યાદ અપાવે છે, અને કૉલ “આવનારા” હેઠળ તેના કાર્ડમાંથી શરૂ થાય છે.",
  "help.q5": "ગ્રુપ કૉલ કેવી રીતે કામ કરે છે?",
  "help.a5": "ગ્રુપમાં કૉલ બટન પર ટૅપ કરો. વૉઇસ કે વિડિયો કૉલ ગ્રુપમાંના જે લોકો ફ્રી હોય તે બધાને રિંગ કરે છે; વૉઇસ ચૅટ કોઈને રિંગ કરતી નથી અને બીજા લોકો ઇચ્છે ત્યારે જોડાય છે. ગ્રુપમાંની કોઈ પણ વ્યક્તિ ચૅટની ટોચ પરના બૅનરમાંથી ચાલુ કૉલમાં જોડાઈ શકે છે. વધુમાં વધુ 64 લોકો.",
  "help.q6": "ચૅટ કેવી રીતે છુપાવું?",
  "help.a6": "તેની માહિતી સ્ક્રીન ખોલો અને ચૅટ લૉક ચાલુ કરો. તે ચૅટની ટોચ પર લૉક કરેલી ચૅટમાં જાય છે, જે તમારા PIN થી ખૂલે છે.",
  "help.version": "Parley {version}",
  "home.pick": "તેની સેટિંગ્સ જોવા અને બદલવા માટે એક વિભાગ પસંદ કરો.",
  "chats.theme": "ચૅટ થીમ",
  "wallpaper.plain": "સાદું",
  "wallpaper.photo": "તમારો ફોટો",
  "wallpaper.upload": "ફોટો અપલોડ કરો",
  "wallpaper.change": "ફોટો બદલો",
  "wallpaper.uploading": "ફોટો અપલોડ થઈ રહ્યો છે…",
  "wallpaper.photoSet": "ફોટો ચૅટ થીમ તરીકે સેટ થયો",
  "wallpaper.photoRemoved": "ફોટો દૂર કર્યો",
  "wallpaper.remove": "ફોટો દૂર કરો",
  "privacy.seen": "બીજા શું જુએ છે",
  "privacy.seenNote": "મારા સંપર્કો એવા લોકો છે જેમની સાથે તમે ચૅટ કે કૉલ કર્યો હોય.",
  "privacy.everyoneSub": "Parley પર કોઈ પણ",
  "privacy.contactsSub": "જેમની સાથે તમે ચૅટ કે કૉલ કર્યો છે તે લોકો",
  "privacy.hiddenSub": "બધાથી છુપાયેલું",
  "privacy.noAddSub": "તમને કોઈ ઉમેરી શકતું નથી",
  "privacy.photoNote": "જે લોકો તમારો ફોટો જોઈ શકતા નથી, તેમને તમારા પ્રારંભિક અક્ષરો દેખાય છે.",
  "privacy.blockedTitle": "બ્લૉક કરેલા",
  "privacy.blockedNote": "બ્લૉક કરેલા લોકો મેસેજ, કૉલ કરી શકતા નથી કે તમારી પ્રોફાઇલ જોઈ શકતા નથી.",
  "privacy.howToBlock": "કોઈને બ્લૉક કરવા, તેની ચૅટની માહિતી ખોલો.",
  "privacy.unblock": "અનબ્લૉક કરો",
  "privacy.unblockName": "{name} ને અનબ્લૉક કરો",
  "notify.style": "નોટિફિકેશનની શૈલી",
  "home.invite": "મિત્રને આમંત્રણ આપો",
  "home.inviteSub": "કોઈને Parley ની લિંક મોકલો",
  "home.inviteText": "Parley પર મારી સાથે જોડાઓ",
  "help.feedbackSub": "ટીમને જણાવો કે શું સારું ચાલે છે અને શું નથી",
  "help.privacy": "ગોપનીયતા નીતિ",
  "help.privacySub": "Parley તમારા ડેટાને કેવી રીતે સંભાળે છે",
  "section.manageStorage": "સ્ટોરેજ મેનેજ કરો",
  "home.storageMediaSub": "સ્ટોરેજ, ડાઉનલોડ",
  "chats.fullQualityHdNote": "બંધ હોય તો, મોકલતા પહેલાં ફોટો નાના કરવામાં આવે છે.",
  "storage.device": "આ ડિવાઇસ પર",
  "storage.manage": "સ્ટોરેજ મેનેજ કરો",
  "storage.manageSub": "આ ડિવાઇસ પર {size} મીડિયા",
  "storage.manageSubNone": "આ ડિવાઇસ પર હજી કોઈ મીડિયા રાખેલું નથી",
  "storage.network": "નેટવર્ક",
  "autoDownload.title": "મીડિયાનું ઑટો-ડાઉનલોડ",
  "autoDownload.mobile": "મોબાઇલ ડેટા વાપરતી વખતે",
  "autoDownload.wifi": "Wi-Fi પર જોડાયેલા હોય ત્યારે",
  "autoDownload.none": "કોઈ મીડિયા નહીં",
  "autoDownload.all": "બધું મીડિયા",
  "autoDownload.photos": "ફોટો",
  "autoDownload.audio": "ઑડિયો",
  "autoDownload.videos": "વિડિયો",
  "autoDownload.documents": "દસ્તાવેજ",
  "autoDownload.audioSub": "વૉઇસ મેસેજ અને ઑડિયો ફાઇલ",
  "autoDownload.documentsSub": "આ ડિવાઇસ પર રાખવામાં આવે છે, જેથી તે તરત ખૂલે",
  "autoDownload.note": "તમારું પોતાનું મીડિયા હંમેશા દેખાય છે. કમ્પ્યુટર હંમેશા Wi-Fi ગણાય છે.",
  "autoDownload.sheetNote": "જે ટિક કરેલું હોય તે આ નેટવર્ક પર આપમેળે ડાઉનલોડ થાય છે. બાકીનું બધું ટૅપની રાહ જુએ છે.",
  "quality.title": "મીડિયા અપલોડની ગુણવત્તા",
  "quality.row": "ફોટો અને વિડિયો",
  "quality.standard": "સામાન્ય ગુણવત્તા",
  "quality.standardSub": "નાના અને ઝડપથી મોકલાય છે, મોબાઇલ ડેટા માટે શ્રેષ્ઠ",
  "quality.hd": "HD ગુણવત્તા",
  "quality.hdSub": "વધુ સ્પષ્ટ, અને લગભગ ચાર ગણું મોટું",
  "quality.note": "દરેક ફોટો અને વિડિયો હજી પણ બીજી રીતે મોકલી શકાય છે: મોકલતા પહેલાં HD પર ટૅપ કરો.",
  "manage.onDevice": "આ ડિવાઇસ પર મીડિયા",
  "manage.legendMedia": "મીડિયા",
  "manage.legendOther": "બીજો ડેટા",
  "manage.legendFree": "ખાલી જગ્યા",
  "manage.barLabel": "આ બ્રાઉઝર Parley ને આપેલો સ્ટોરેજ: {media} મીડિયા, {other} બીજો ડેટા, {free} ખાલી",
  "manage.honest": "અહીં ડિલીટ કરવાથી ફક્ત આ ડિવાઇસ પરની જગ્યા ખાલી થાય છે. ફાઇલ ખોલો ત્યારે તે ફરી ડાઉનલોડ થાય છે.",
  "manage.review": "વસ્તુઓ તપાસો અને ડિલીટ કરો",
  "manage.large": "5 MB થી મોટી",
  "manage.chats": "ચૅટ",
  "manage.statuses": "સ્ટેટસ અપડેટ્સ",
  "manage.other": "બીજી ફાઇલો",
  "manage.otherSub": "આ બ્રાઉઝરે તાજેતરમાં ન ખોલેલી ચૅટમાંથી",
  "manage.count_one": "{count} ફાઇલ · {size}",
  "manage.count_other": "{count} ફાઇલો · {size}",
  "manage.files_one": "{count} ફાઇલ",
  "manage.files_other": "{count} ફાઇલો",
  "manage.emptyTitle": "અહીં હજી કંઈ રાખેલું નથી",
  "manage.emptyText": "તમે ખોલો તે મીડિયા આ ડિવાઇસ પર રાખવામાં આવે છે, એટલે તે ક્યારેય બે વાર ડાઉનલોડ થતું નથી.",
  "manage.sort": "ક્રમ ગોઠવો",
  "manage.largest": "સૌથી મોટી",
  "manage.newest": "સૌથી નવી",
  "manage.selectAll": "બધું પસંદ કરો",
  "manage.selectNone": "બધાની પસંદગી દૂર કરો",
  "manage.selected_one": "{count} પસંદ · {size}",
  "manage.selected_other": "{count} પસંદ · {size}",
  "manage.delete": "આ ડિવાઇસ પરથી ડિલીટ કરો",
  "manage.deleteTitle_one": "આ ડિવાઇસ પરથી {count} ફાઇલ ડિલીટ કરીએ?",
  "manage.deleteTitle_other": "આ ડિવાઇસ પરથી {count} ફાઇલો ડિલીટ કરીએ?",
  "manage.deleteBody": "તે ચૅટમાં રહે છે. તમે ખોલો ત્યારે તે Parley ના સર્વર પરથી ફરી ડાઉનલોડ થાય છે.",
  "manage.freeUp": "જગ્યા ખાલી કરો",
  "manage.freeUpTitle": "{size} ખાલી કરીએ?",
  "manage.freeUpBody": "મેસેજ રહે છે. આ ચૅટના ફોટો, વિડિયો, વૉઇસ મેસેજ અને દસ્તાવેજ આ ડિવાઇસ પરથી જાય છે, અને તમે ખોલો ત્યારે ફરી ડાઉનલોડ થાય છે.",
  "manage.freed": "{size} ખાલી થયું",
  "manage.pick": "{name} પસંદ કરો",
  "manage.chatEmpty": "આ ચૅટમાંથી કંઈ આ ડિવાઇસ પર નથી",
  "manage.back": "સ્ટોરેજ મેનેજ કરવા પર પાછા જાઓ",
  "manage.file": "ફાઇલ",
  "section.payments": "પેમેન્ટ",
  "home.paymentsSub": "પેમેન્ટની વિનંતી માટે તમારું UPI ID",
  "payments.yourId": "તમારું UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "name@bank જેવું UPI ID લખો.",
  "payments.nameLabel": "ચૂકવનારને બતાવેલું નામ",
  "payments.sealedNote": "તમારા પોતાના ડિવાઇસ માટે સીલ કરેલું. બીજા લોકો તે ફક્ત તમે મોકલેલા પેમેન્ટ કાર્ડ પર જુએ છે.",
  "payments.saved": "UPI ID સેવ થયું",
  "payments.cantSave": "આ ડિવાઇસ હજી તે સેવ કરી શકતું નથી. તમારા બીજા કોઈ ડિવાઇસ પર Parley ખોલો, પછી ફરી પ્રયાસ કરો.",
  "payments.emptyTitle": "તમારું UPI ID ઉમેરો",
  "payments.emptyBody": "જેથી લોકો પેમેન્ટની વિનંતીથી, પોતાની UPI ઍપમાં તમને ચૂકવણી કરી શકે. તે તમારા ડિવાઇસ માટે સીલ કરેલું છે; બીજા લોકો તે ફક્ત તમે મોકલેલા કાર્ડ પર જુએ છે.",
  "payments.add": "UPI ID ઉમેરો",
  "payments.change": "UPI ID બદલો",
  "payments.shownAs": "{name} તરીકે બતાવેલું",
  "payments.idNote": "તમે મોકલો તે પેમેન્ટ વિનંતીમાં આ UPI ID કાર્ડમાં સીલ કરેલું જાય છે.",
  "payments.showQr": "મારો UPI QR બતાવો",
  "payments.showQrSub": "કોઈ પણ વ્યક્તિ તમને ચૂકવણી કરવા સ્કૅન કરી શકે તેવો કોડ",
  "payments.qrLabel": "{name} ને ચૂકવણી કરવા માટેનો UPI QR કોડ",
  "payments.qrScan": "ચૂકવણી કરવા કોઈ પણ UPI ઍપથી સ્કૅન કરો",
  "payments.remove": "UPI ID દૂર કરો",
  "payments.removeTitle": "તમારું UPI ID દૂર કરીએ?",
  "payments.removeBody": "તે તમારા બધા ડિવાઇસ પરથી દૂર થાય છે. જે કાર્ડ તમે પહેલેથી મોકલ્યા છે તેમાં તેમનું UPI ID જળવાયેલું રહે છે.",
  "payments.lockedTitle": "તમારા બીજા ડિવાઇસ પર સેવ થયેલું",
  "payments.lockedSub": "ફક્ત તમારા ડિવાઇસ તે વાંચી શકે તે માટે સીલ કરેલું",
  "payments.lockedNote": "Parley ખુલ્લું હોય તેવા તમારા કોઈ બીજા ડિવાઇસે આ ડિવાઇસને કી મોકલે પછી તે અહીં દેખાય છે.",
  "payments.lockedForm": "તમારું સેવ થયેલું UPI ID તમારા બીજા ડિવાઇસ માટે સીલ કરેલું છે, અને અહીં હજી વાંચી શકાતું નથી. તેમાંથી કોઈ એક પર Parley ખોલો, અથવા અહીં લખો.",
  "payments.howTitle": "પેમેન્ટ કેવી રીતે કામ કરે છે",
  "payments.how1": "ચૅટમાં જોડાણ → પેમેન્ટ કોઈને તમને ચૂકવણી કરવાનું કહે છે, ગ્રુપમાં બિલ વહેંચે છે, અથવા કોઈને ચૂકવે છે. “UPI થી ચૂકવો” ચૂકવનારની પોતાની UPI ઍપ રકમ ભરેલી ખોલે છે; કમ્પ્યુટર પર તે સ્કૅન કરવા માટે UPI QR કોડ બતાવે છે.",
  "payments.how2": "Parley પૈસા ખસેડતું નથી અને પેમેન્ટ જોઈ શકતું નથી. “મેં ચૂકવ્યું” અને “મળ્યું” એ કાર્ડ પર લોકો ટૅપ કરે છે, એટલે ખાતરી કરવા માટે તમારી UPI ઍપ અથવા બૅન્ક તપાસો.",
  "payments.how3": "કાર્ડ એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ છે: સર્વર ક્યારેય રકમ, નોંધ કે કોઈનું UPI ID જોતું નથી.",
  "import.auto": "ફાઇલની દરેક ચૅટ એકસાથે આવે છે. Parley દરેકમાં તમારું નામ શોધે છે.",
  "import.source.whatsapp": "તમે એક્સપોર્ટ કરેલી .zip કે .txt ફાઇલ પસંદ કરો",
  "import.source.telegram": "તમે એક્સપોર્ટ કરેલી result.json ફાઇલ પસંદ કરો",
  "chatBackup.downloaded": "ડાઉનલોડ થયું",
  "chats.callLogKeep": "ડિલીટ ન થાય ત્યાં સુધી રાખો",
  "chats.callLogKeepSub": "તમે ડિલીટ કરો ત્યાં સુધી કૉલ રહે છે.",
  "chats.callLogDay": "1 દિવસ",
  "chats.callLogDaySub": "એક દિવસ પછી કૉલ ડિલીટ થાય છે.",
  "chats.callLogWeek": "1 અઠવાડિયું",
  "chats.callLogWeekSub": "એક અઠવાડિયા પછી કૉલ ડિલીટ થાય છે.",
  "chats.callLogQuarter": "3 મહિના",
  "chats.callLogQuarterSub": "ત્રણ મહિના પછી કૉલ ડિલીટ થાય છે.",
  "data.downloadAction": "ડાઉનલોડ કરો",
  "data.started": "ડાઉનલોડ શરૂ થયું",
  "data.preparing": "તમારું ડાઉનલોડ તૈયાર થઈ રહ્યું છે",
  "notify.status": "સ્ટેટસ",
  "notify.statusSub": "કોઈ તેના સ્ટેટસ અપડેટમાં તમારો ઉલ્લેખ કરે ત્યારે ઍલર્ટ",
  "notify.outgoingSound": "મોકલેલા સંદેશનો અવાજ",
  "notify.outgoingSoundSub": "સંદેશ મોકલો ત્યારે ચેટનો ટોન વાગે છે",
  "security.title": "સુરક્ષા",
  "security.notify": "સુરક્ષા સૂચનાઓ",
  "appearance.themeAuto": "આપમેળે",
  "appearance.themeNote": "આપમેળે પસંદ કરવાથી Parley તમારા ફોનના લાઇટ કે ડાર્ક સેટિંગ પ્રમાણે ચાલે છે.",
  "security.notifyOn": "જ્યારે તમારું એકાઉન્ટ કોઈ નવી જગ્યાએ સાઇન ઇન થાય, ત્યારે તમારા બીજા ડિવાઇસ પર અલર્ટ મેળવો.",
  "security.alertTitle": "તમારા એકાઉન્ટમાં નવું સાઇન-ઇન",
  "security.alertBody": "{device}. જો આ તમે ન હતા, તો સેટિંગ્સ → લિંક કરેલા ડિવાઇસમાં તેને સાઇન આઉટ કરો.",
  "strict.group": "સ્ટ્રિક્ટ મોડ",
  "strict.title": "સ્ટ્રિક્ટ મોડ",
  "strict.sub": "સૌથી કડક પ્રાઇવસી અને સુરક્ષા",
  "strict.onSub": "ફક્ત સંપર્કો તમારો સંપર્ક કરી શકે",
  "strict.offNote": "જેમને નિશાન બનાવી શકાય તેવા લોકો માટે: પત્રકારો, કાર્યકરો, જાણીતી વ્યક્તિઓ, અથવા જેમને હેરાન કરવામાં આવે છે.",
  "strict.onNote": "તે ચાલુ હોય ત્યાં સુધી તેણે બદલેલા સેટિંગ્સ એમ જ રહેશે. બંધ કરવાથી તે પહેલાં જેવા થઈ જશે.",
  "strict.held": "આ સ્ટ્રિક્ટ મોડ સેટ કરે છે. બદલવા માટે તેને બંધ કરો.",
  "strict.heldShort": "સ્ટ્રિક્ટ મોડ ચાલુ હોય ત્યાં સુધી બંધ",
  "strict.askTitle": "સ્ટ્રિક્ટ મોડ ચાલુ કરવો છે?",
  "strict.askBody": "અજાણ્યા લોકો જે રસ્તે સ્કેમ અને સ્પાયવેર મોકલે છે તે બંધ કરે છે.",
  "strict.lineMessages": "ફક્ત સંપર્કો તમને મેસેજ કરી શકે",
  "strict.lineProfile": "ફક્ત સંપર્કો તમારું લાસ્ટ સીન, ફોટો અને અબાઉટ જુએ",
  "strict.lineGroups": "ફક્ત સંપર્કો તમને ગ્રુપમાં ઉમેરી શકે",
  "strict.lineCalls": "અજાણ્યાના કૉલની રિંગ વાગતી નથી",
  "strict.lineIp": "કૉલ Parley ના રિલે દ્વારા જાય છે, તમારું IP છુપાવીને",
  "strict.lineLinks": "લિંક પ્રીવ્યૂ નહીં",
  "strict.lineAlerts": "સુરક્ષા સૂચનાઓ ચાલુ રહે છે",
  "strict.askNote": "ગમે ત્યારે બંધ કરીને બધું પહેલાં જેવું કરી શકો.",
  "strict.turnOn": "ચાલુ કરો",
  "strict.turnedOn": "સ્ટ્રિક્ટ મોડ ચાલુ છે",
  "strict.turnedOff": "સ્ટ્રિક્ટ મોડ બંધ છે. તમારા સેટિંગ્સ પહેલાં જેવા થઈ ગયા છે.",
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

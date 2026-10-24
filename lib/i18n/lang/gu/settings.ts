import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen and the sheets it opens. Keys are grouped by section, as in the English file.
export const gu: Translation<typeof en> = {
  "appLock.biometric": "ફિંગરપ્રિન્ટ અથવા ચહેરાથી અનલૉક કરો",
  "appLock.useBiometric": "ફિંગરપ્રિન્ટ અથવા ચહેરો વાપરો",
  "appLock.biometricReason": "Parley અનલૉક કરો",
  "import.media.clear": "મીડિયા સાફ કરો",
  "import.media.clearTitle": "તમારા બધા ઉપકરણોમાંથી મીડિયા કાઢી નાખવું?",
  "import.media.clearText": "આ ચેટના ફોટા, વિડિઓ અને ફાઇલો તમારા બધા ઉપકરણોમાંથી કાઢી નાખવામાં આવશે. સંદેશાઓ રહેશે.",
  "import.media.clearConfirm": "મીડિયા સાફ કરો",
  "import.media.cleared": "મીડિયા કાઢી નાખ્યું",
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
  "chats.showUpdates": "અપડેટ્સ બતાવો",
  "chats.showUpdatesOn": "તમારી ચેટ યાદીમાં અપડેટ્સ દેખાશે",
  "chats.showUpdatesOff": "તમારી ચેટ યાદીમાંથી અપડેટ્સ છુપાવેલા છે",
  "notify.testAlert": "ટેસ્ટ ચેતવણી મોકલો",
  "notify.testAlertSub": "તમારા દરેક ઉપકરણ પર એક-એક મોકલાશે",
  "notify.testAlertOff": "પહેલા ઉપરની ચેતવણીઓ ચાલુ કરો",
  "notify.testAlertSend": "મોકલો",
  "notify.testSent": "ટેસ્ટ ચેતવણી મોકલાઈ ગઈ. થોડી સેકન્ડોમાં પહોંચી જવી જોઈએ.",
  "notify.testNone": "હજી સુધી કોઈ ઉપકરણ ચેતવણીઓ માટે સેટ કરેલું નથી.",
  "notify.testBody": "આ ઉપકરણ પર ચેતવણીઓ કામ કરી રહી છે.",
  "privacy.messagesQuestion": "તમને કોણ મેસેજ કરી શકે",
  "privacy.messagesNote": "જે તમને મેસેજ નથી કરી શકતા, તેમને ચૅટ શરૂ કરવાનો પ્રયાસ કરતી વખતે એ જણાવવામાં આવે છે. તમે પહેલાંથી જેની સાથે ચૅટ શેર કરો છો તે ખુલ્લી રહે છે.",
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
  back: "સેટિંગ્સ પર પાછા જાઓ",
  title: "સેટિંગ્સ",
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
  "home.accountSub": "ફોટો, નામ, યુઝરનેમ, ફોન, પાસવર્ડ, તમારો ડેટા",
  "home.privacySub": "છેલ્લે જોયાનો સમય, ફોટો, વિશે, ગ્રુપ, સ્ટેટસ, વાંચ્યાની રસીદ, બ્લૉક કરેલા લોકો",
  "home.devicesSub": "ક્યાં સાઇન ઇન છો, નવું ડિવાઇસ લિંક કરો",
  "home.chatsSub": "નવી ચૅટ, આર્કાઇવ, મીડિયા, લૉક કરેલી ચૅટ",
  "home.notificationsSub": "મેસેજ, ગ્રુપ, કૉલ, મેસેજની ટોન",
  "home.accessibilitySub": "ગતિ, ટેક્સ્ટનું કદ, કોન્ટ્રાસ્ટ",
  "home.helpSub": "પ્રશ્નો, કીબોર્ડ શૉર્ટકટ, Parley હજી શું નથી કરતું",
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
  "bump.open": "શેર કરવા માટે બમ્પ કરો",
  "bump.title": "શેર કરવા માટે બમ્પ કરો",
  "bump.listenTitle": "ફોનને એકબીજા સાથે અડાડો",
  "bump.timeout": "કોઈ ફોન પૂરતો નજીક આવ્યો નહીં",
  "bump.again": "ફરી પ્રયાસ કરો",
  "bump.desktop": "બમ્પ ફક્ત બે ફોન વચ્ચે કામ કરે છે, દરેકમાં Parley ખુલ્લું હોય ત્યારે",
  "bump.noSound": "આ બ્રાઉઝર અવાજ દ્વારા શેર કરી શકતું નથી",
  "bump.micOff": "બમ્પ કરવા માટે Parley ને માઇક્રોફોનની મંજૂરી આપો",
  "bump.save": "સંપર્ક સેવ કરો",
  "bump.notNow": "અત્યારે નહીં",
  "bump.saved": "તમારા સંપર્કોમાં સેવ થયું",
  "username.title": "યુઝરનેમ",
  "username.changed": "તમારો યુઝરનેમ હવે {handle} છે",
  "username.wait": "તમે તાજેતરમાં તમારો યુઝરનેમ બદલ્યો છે. તમે {date} પર ફરી બદલી શકશો.",
  "username.invalid": "3થી 24 નાના અક્ષરો, આંકડા, ડોટ કે અન્ડરસ્કોર વાપરો.",
  "username.rules": "3થી 24 નાના અક્ષરો, આંકડા, ડોટ કે અન્ડરસ્કોર. તમે દર 14 દિવસે એક વાર તે બદલી શકો છો. તમારો જૂનો યુઝરનેમ કોઈ પણ લઈ શકે એ માટે ખાલી થઈ જાય છે, અને તમને ઓળખતા લોકો નવો યુઝરનેમ જુએ છે.",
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
  "twoStep.setupText": "આ કી કોઈ ઓથેન્ટિકેટર ઍપ (Google Authenticator, 1Password, Authy)માં ઉમેરો, પછી તે બતાવે તે છ આંકડાનો કોડ લખો.",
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
  "data.preparing": "તમારું ડાઉનલોડ તૈયાર થઈ રહ્યું છે",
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
  "privacy.lastSeenNote": "જો તમે કોઈ નહીં પસંદ કરો, તો તમે પણ બીજા લોકોનો છેલ્લો સમય જોઈ શકશો નહીં.",
  "privacy.photo": "પ્રોફાઇલ ફોટો",
  "privacy.photoQuestion": "તમારો પ્રોફાઇલ ફોટો કોણ જોઈ શકે",
  "privacy.about": "વિશે",
  "privacy.aboutQuestion": "તમારી વિશેની લાઇન કોણ જોઈ શકે",
  "privacy.groups": "ગ્રુપ",
  "privacy.groupsQuestion": "તમને ગ્રુપમાં કોણ ઉમેરી શકે",
  "privacy.groupsNote": "જે તમને ઉમેરી શકતા નથી, તેમને એ જણાવવામાં આવે છે, અને તેઓ તેના બદલે જોડાવા માટે તમને લિંક મોકલી શકે છે.",
  "privacy.calls": "કૉલ",
  "privacy.silenceCalls": "અજાણ્યા કૉલર્સને શાંત કરો",
  "privacy.silenceCallsSub": "તમારા સંપર્કો ન હોય એવા લોકોના કૉલ વાગતા નથી. તે કૉલમાં ન ઉપાડેલા તરીકે બતાવાય છે.",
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
  "chats.timerNote": "તમારી લિસ્ટમાં નવી હોય એવી ચૅટ પર લાગુ થાય છે. દરેક ચૅટ હજી પણ તેની માહિતી સ્ક્રીનમાંથી પોતાનો ટાઇમર બદલી શકે છે.",
  "chats.archive": "આર્કાઇવ",
  "chats.keepArchived": "ચૅટ આર્કાઇવ રાખો",
  "chats.keepArchivedOn": "નવા મેસેજ તેમને આર્કાઇવમાંથી બહાર લાવતા નથી",
  "chats.keepArchivedOff": "નવા મેસેજ તેમને પાછી લાવે છે",
  "chats.links": "લિંક",
  "chats.linkPreviews": "લિંક પ્રીવ્યૂ",
  "chats.linkPreviewsOn": "ચૅટમાં વેબ લિંક માટે કાર્ડ",
  "chats.linkPreviewsOff": "કોઈ કાર્ડ નહીં, અને તમે મોકલેલી લિંક માટે કંઈ લાવવામાં આવતું નથી",
  "chats.voiceTranscripts": "વૉઇસ મેસેજનું લખાણ",
  "chats.voiceTranscriptsOn": "વૉઇસ મેસેજ સાથે તેનું લખાયેલું વર્ઝન પણ મોકલાય છે.",
  "chats.voiceTranscriptsOff": "વૉઇસ મેસેજ લખાયેલા વર્ઝન વિના મોકલાય છે.",
  "chats.voiceTranscriptsNote": "Chrome અને Edge લખવા માટે ઑડિયો તેમની સ્પીચ સર્વિસને મોકલે છે, એટલે લખાણ એ સર્વિસ પરથી આવે છે. બીજા બ્રાઉઝર કોઈ લખાણ મોકલતા નથી.",
  "chats.linkPreviewsNote": "જ્યારે તમે લિંક મોકલો, ત્યારે તેનું કાર્ડ બનાવવા Parley સર્વર પેજ એક વાર લાવે છે, એટલે સાઇટ તમને નહીં, સર્વરને જુએ છે. આ બંધ કરો તો તમે મોકલેલી લિંક માટે કંઈ લાવવામાં આવતું નથી.",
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
  "notify.blocked": "તમારા બ્રાઉઝરની સાઇટ સેટિંગ્સમાં બ્લૉક છે",
  "notify.closedUnsupported": "Parley બંધ હોય ત્યારે આ બ્રાઉઝર નોટિફિકેશન બતાવી શકતું નથી",
  "notify.messages": "મેસેજ",
  "notify.messagesSub": "એક-એક ચૅટમાં નવા મેસેજ",
  "notify.groups": "ગ્રુપ",
  "notify.groupsSub": "ગ્રુપ અને જાહેરાતોમાં નવા મેસેજ",
  "notify.calls": "કૉલ",
  "notify.callsSub": "આવતા વૉઇસ અને વીડિયો કૉલ",
  "notify.previews": "પ્રીવ્યૂ બતાવો",
  "notify.previewsSub": "નોટિફિકેશનમાં મેસેજનું લખાણ",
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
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
  "storage.note": "તમારી ચૅટ Parley સર્વર પર રહે છે, એટલે તમે જેમાં સાઇન ઇન કરો એ દરેક ડિવાઇસ પર દેખાય છે. સ્ટેટસ 24 કલાક પછી ગાયબ થાય છે. ગાયબ થતા મેસેજ દરેક ચૅટની સેટિંગ્સ પ્રમાણે ચાલે છે.",
  "storage.zipNote": "ZIP માં તમારા ખાતાની બધી માહિતીની JSON ફાઇલ છે, અને તમે જોઈ શકો એવા ફોટો, વીડિયો, વૉઇસ નોટ અને દસ્તાવેજ છે. બધું દૂર કરવા ખાતા વિભાગમાંથી તમારું ખાતું ડિલીટ કરો.",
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
  "help.shortcutsSub": "શોધ, નવી ચૅટ, આર્કાઇવ, મોકલવું",
  "help.questions": "સામાન્ય પ્રશ્નો",
  "help.q1": "કોઈને કેવી રીતે શોધું?",
  "help.a1": "ચૅટમાં નવી ચૅટના બટન પર ટૅપ કરો અને નામ, યુઝરનેમ કે ફોન નંબરથી શોધો. કોઈ Parley ખાતું ધરાવે તો જ તે દેખાય છે.",
  "help.q2": "ગ્રુપ કેવી રીતે શરૂ કરું?",
  "help.a2": "નવી ચૅટના બટન પર ટૅપ કરો, નવું ગ્રુપ પસંદ કરો, લોકો પસંદ કરો, પછી તેનું નામ આપો.",
  "help.q3": "કમ્યુનિટી શું છે?",
  "help.a3": "કમ્યુનિટીમાં એક જાહેરાત ચૅનલ હોય છે, જેમાં ફક્ત તેના એડમિન પોસ્ટ કરે છે, અને તેના સભ્યો શરૂ કરે તે કોઈ પણ ગ્રુપ હોય છે. કમ્યુનિટીમાંથી કોઈમાં જોડાઓ.",
  "help.q4": "શેડ્યૂલ કરેલા કૉલ કેવી રીતે કામ કરે છે?",
  "help.q5": "ગ્રુપ કૉલ કેવી રીતે કામ કરે છે?",
  "help.q6": "ચૅટ કેવી રીતે છુપાવું?",
  "help.a6": "તેની માહિતી સ્ક્રીન ખોલો અને ચૅટ લૉક ચાલુ કરો. તે ચૅટની ટોચ પર લૉક કરેલી ચૅટમાં જાય છે, જે તમારા PIN થી ખૂલે છે.",
  "help.version": "Parley {version}",
  "home.pick": "તેની સેટિંગ્સ જોવા અને બદલવા માટે એક વિભાગ પસંદ કરો.",
  // Settings → Chats and the chat-theme sheet (pickers.tsx): the theme row, and a photo of your own as a theme.
  "chats.theme": "ચૅટ થીમ",
  "wallpaper.plain": "સાદું",
  "wallpaper.photo": "તમારો ફોટો",
  "wallpaper.upload": "ફોટો અપલોડ કરો",
  "wallpaper.change": "ફોટો બદલો",
  "wallpaper.uploading": "ફોટો અપલોડ થઈ રહ્યો છે…",
  "wallpaper.photoSet": "ફોટો ચૅટ થીમ તરીકે સેટ થયો",
  "wallpaper.photoRemoved": "ફોટો દૂર કર્યો",
  "wallpaper.remove": "ફોટો દૂર કરો",
  // Settings → Privacy: who sees what (each row opens its choices), and the people you’ve blocked.
  "privacy.seen": "બીજા શું જુએ છે",
  "privacy.seenNote": "મારા સંપર્કો એ લોકો છે જેમની સાથે તમે ચૅટ કે કૉલ કર્યો છે. તમે બ્લૉક કરેલા લોકો આમાંથી કંઈ જોતા નથી.",
  "privacy.everyoneSub": "Parley પર કોઈ પણ",
  "privacy.contactsSub": "જેમની સાથે તમે ચૅટ કે કૉલ કર્યો છે તે લોકો",
  "privacy.hiddenSub": "બધાથી છુપાયેલું",
  "privacy.noAddSub": "તમને કોઈ ઉમેરી શકતું નથી",
  "privacy.photoNote": "જે લોકો તમારો ફોટો જોઈ શકતા નથી, તેમને તમારા પ્રારંભિક અક્ષરો દેખાય છે.",
  "privacy.blockedTitle": "બ્લૉક કરેલા",
  "privacy.blockedNote": "બ્લૉક કરેલા લોકો તમને મેસેજ કે કૉલ કરી શકતા નથી, અને તમારો છેલ્લો સમય, ફોટો કે વિશે જોઈ શકતા નથી.",
  "privacy.howToBlock": "કોઈને બ્લૉક કરવા, તેની ચૅટની માહિતી ખોલો.",
  "privacy.unblock": "અનબ્લૉક કરો",
  "privacy.unblockName": "{name} ને અનબ્લૉક કરો",
  "notify.style": "નોટિફિકેશનની શૈલી",
  "notify.reactions": "રિએક્શન",
  "notify.reactionsSub": "જ્યારે કોઈ તમારા મેસેજ પર રિએક્ટ કરે",
  "chats.callLog": "કૉલ ઇતિહાસ",
  "chats.callLogNote": "આના કરતાં જૂના કૉલ લૉગ, ગાયબ થતા મેસેજની જેમ, ડિલીટ થઈ જાય છે. ચૂકી ગયેલો કૉલ તેની ચૅટમાં ત્યાં સુધી દેખાય છે જ્યાં સુધી તેના મેસેજ ગાયબ ન થાય.",
  "chats.callLogOff": "કૉલ ઇતિહાસ ડિલીટ ન થાય ત્યાં સુધી રાખવામાં આવે છે",
  "chats.callLogOn": "કૉલ લૉગ {length} પછી ડિલીટ થઈ જશે",
  "chats.fullQuality": "ફુલ ક્વૉલિટીમાં ફોટો મોકલો",
  "chats.fullQualitySub": "ફોટો તેનું કદ અને વિગત જાળવી રાખે છે",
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
  "clockOff": "તમારા ડિવાઇસની ઘડિયાળ {minutes} મિનિટ ખોટી છે, તેથી તમે મોકલેલા મેસેજના સમય ખોટા હોઈ શકે છે. ડિવાઇસની સેટિંગમાં આપમેળે તારીખ અને સમય ચાલુ કરો.",
  "home.invite": "મિત્રને આમંત્રણ આપો",
  "home.inviteSub": "કોઈને Parley ની લિંક મોકલો",
  "home.inviteText": "Parley પર મારી સાથે જોડાઓ",
  "help.feedbackSub": "ટીમને જણાવો કે શું સારું ચાલે છે અને શું નથી",
  "help.privacy": "ગોપનીયતા નીતિ",
  "help.privacySub": "Parley તમારા ડેટાને કેવી રીતે સંભાળે છે",
  "storage.sent": "મોકલ્યું",
  "storage.received": "મળ્યું",
  "storage.mediaSent": "મોકલેલા ફોટો, વિડિયો, વૉઇસ નોટ્સ અને ફાઇલો",
  "storage.mediaReceived": "મળેલા ફોટો, વિડિયો, વૉઇસ નોટ્સ અને ફાઇલો",
  "storage.lessData": "કૉલમાં ઓછો ડેટા વાપરો",
  "storage.lessDataOn": "ઓછી ગુણવત્તા, ઓછો ડેટા",
  "storage.lessDataOff": "સંપૂર્ણ ગુણવત્તા",
  "storage.lessDataNote": "કૉલની ચિત્ર અને અવાજની ગુણવત્તા ઘટાડે છે, જેથી ઓછો મોબાઇલ ડેટા વપરાય. આગલા કૉલથી લાગુ થશે.",
  "storage.usage": "નેટવર્ક વપરાશ",
  "storage.usageNote": "{date} થી આ બ્રાઉઝરે જે મોકલ્યું અને મેળવ્યું છે. કૉલ ગણાતા નથી: તેનો અવાજ અને ચિત્ર સીધા ઉપકરણો વચ્ચે જાય છે.",
  "storage.resetUsage": "ગણતરી ફરી સેટ કરો",
  "privacy.protectIp": "કૉલમાં IP સરનામું સુરક્ષિત રાખો",
  "privacy.protectIpSub": "તમારા કૉલ Parley ના રિલે દ્વારા જાય છે, તેથી તમે જેમને કૉલ કરો છો તેઓ તમારું IP સરનામું જોઈ શકતા નથી. કૉલની ક્વૉલિટી થોડી ઓછી હોઈ શકે છે.",
  "privacy.cameraEffects": "કૅમેરા ઇફેક્ટ્સની મંજૂરી આપો",
  "privacy.cameraEffectsSub": "વિડિયો કૉલમાં તમારા કૅમેરા માટે ફિલ્ટર અને બૅકગ્રાઉન્ડ. બંધ હોય ત્યારે ઇફેક્ટ્સ બટન છુપાઈ જાય છે.",
  "privacy.callFiltering": "અજાણ્યા લોકોના કૉલ",
  "privacy.callFilteringNote": "અજાણ્યા લોકો એટલે જે તમારા સંપર્કોમાં નથી. તમારા સંપર્કોના કૉલ હંમેશાં વાગે છે.",
  "privacy.filterNever": "હંમેશની જેમ રિંગ વાગે",
  "privacy.filterNeverSub": "જે કોઈ તમને કૉલ કરી શકે છે તેમના કૉલ વાગે છે.",
  "privacy.filterAsk": "તેઓ શા માટે કૉલ કરે છે તે પૂછો",
  "privacy.filterAskSub": "તેમને પોતે કોણ છે અને શા માટે કૉલ કરી રહ્યા છે તે કહેવાનું કહેવામાં આવે છે. રિંગ વાગે ત્યારે તમે તેમના શબ્દો જુઓ છો, અને જવાબ આપવો કે નહીં તે નક્કી કરો છો.",
  "help.setupSub": "તમારું નામ અને ફોટો, આયાત કરવાની ચૅટ, અને નોટિફિકેશન",
  "help.a4": "કૉલ ખોલો અને “શેડ્યૂલ કરો” પર ટૅપ કરો, અથવા કોઈની માહિતીમાં “શેડ્યૂલ કરો” પર ટૅપ કરો. કોની સાથે, કયો દિવસ અને કયો સમય પસંદ કરો. Parley તમને પાંચ મિનિટ પહેલાં યાદ અપાવે છે, અને કૉલ “આવનારા” હેઠળ તેના કાર્ડમાંથી શરૂ થાય છે.",
  "help.a5": "ગ્રુપમાં કૉલ બટન પર ટૅપ કરો. વૉઇસ કે વિડિયો કૉલ ગ્રુપમાંના જે લોકો ફ્રી હોય તે બધાને રિંગ કરે છે; વૉઇસ ચૅટ કોઈને રિંગ કરતી નથી અને બીજા લોકો ઇચ્છે ત્યારે જોડાય છે. ગ્રુપમાંની કોઈ પણ વ્યક્તિ ચૅટની ટોચ પરના બૅનરમાંથી ચાલુ કૉલમાં જોડાઈ શકે છે. વધુમાં વધુ 16 લોકો.",
  "locked.note": "ચૅટ લૉક ચૅટને તમારી સ્ક્રીન પર નજરથી દૂર રાખે છે, અને તેમના નોટિફિકેશનમાં કોઈ નામ કે લખાણ દેખાતું નથી. લૉક કરેલી ચૅટ બીજી બધી ચૅટની જેમ એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ છે; PIN તેમને ફક્ત આ ડિવાઇસ પર છુપાવે છે.",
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

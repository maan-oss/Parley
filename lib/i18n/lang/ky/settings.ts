import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ky: Translation<typeof en> = {
  "import.contacts.title": "Файлдан байланыштар",
  "import.contacts.text": "Телефонуңуздан, iCloud-дан же Google Contacts'тан байланыштар файлын (.vcf) колдонуңуз.",
  "import.contacts.choose": "Байланыштар файлын тандаңыз",
  "import.contacts.count_one": "Номери бар {count} байланыш",
  "import.contacts.count_other": "Номери бар {count} байланыш",
  "import.contacts.find": "Parley'де издөө",
  "import.contacts.error": "Бул файлда номери бар байланыш жок.",
  "import.row.title": "Чаттарды импорттоо",
  "import.row.sub": "WhatsApp же Telegram'дан чаттарды алып келүү",
  "import.title": "Импорттолгон чаттар",
  "import.empty.title": "Импорттолгон чаттар жок",
  "import.empty.text": "Сиз импорттогон чаттар башынан аягына чейин шифрленет. Алар бардык түзмөктөрүңүздө көрүнөт, ал эми Parley аларды окуй албайт.",
  "import.count_one": "{count} билдирүү",
  "import.count_other": "{count} билдирүү",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файл",
  "import.choose": "Файл тандоо",
  "import.another": "Башка файл тандоо",
  "import.reading": "Файл окулууда…",
  "import.review.title": "Эмнени киргизүү керектигин тандаңыз",
  "import.review.text": "Киргизгиңиз келген чаттарды белгилеңиз. Андан соң ар бир чатта өз атыңызды тандаңыз.",
  "import.review.me": "Кайсы ат сиздики?",
  "import.review.notSure": "Билбейм",
  "import.review.import_one": "{count} чатты импорттоо",
  "import.review.import_other": "{count} чатты импорттоо",
  "import.review.none": "Чатты тандаңыз",
  "import.saving": "Импорттолууда… {done} / {total}",
  "import.done.title": "Чаттар импорттолду",
  "import.done.text": "Алар азыр бул жерде, жана шайкештирилгенде башка түзмөктөрүңүзгө жетет.",
  "import.missing_one": "{count} файл экспортто жок болгондуктан, көрсөтүлө албайт.",
  "import.missing_other": "{count} файл экспортто жок болгондуктан, көрсөтүлө албайт.",
  "import.error.notExport": "Бул WhatsApp же Telegram экспорту эмес.",
  "import.error.read": "Parley ал файлды окуй алган жок.",
  "import.viewer.note": "Башынан аягына чейин шифрленген. Parley бул чаттарды окуй албайт, алар бардык түзмөктөрүңүздө көрүнөт.",
  "import.syncing": "Башка түзмөктөрүңүзгө жөнөтүлүүдө…",
  "import.media.missing": "Экспортто жок",
  "import.media.open": "Ачуу",
  "import.remove": "Чатты алып салуу",
  "import.remove.title": "Бул чатты алып салгыңыз келеби?",
  "import.remove.text": "Ал бул түзмөктөн жана башка түзмөктөрүңүздөн өчүрүлөт. Экспорт файлыңыз өзгөрбөйт.",
  "import.remove.confirm": "Алып салуу",
  "import.how.title": "Экспорттоо жолу",
  "import.how.whatsapp": "WhatsApp'та чатты ачып, Чатты экспорттоо тандаңыз. Сүрөттөр менен үн билдирүүлөрүн киргизүү үчүн Медианы кошуу тандап, файлды сактаңыз.",
  "import.how.telegram": "Telegram Desktop'та Чат тарыхын экспорттоо тандап, JSON тандаңыз. Андан кийин ушул жерде ошол файлды тандаңыз.",
  "privacy.messagesQuestion": "Сизге ким билдирүү жаза алат",
  "privacy.messagesNote": "Сизге жаза албаган адам чат баштоого аракет кылганда, ага бул тууралуу айтылат.",
  "privacy.noMessagesSub": "Сиз менен эч ким чат баштай албайт",
  "backup.sub": "Билдирүүлөрүңүздү болгону сырсөз сөзүңүз ачкан файлда сактаңыз",
  "backup.saveTitle": "Резервдик көчүрмөнү сактоо",
  "backup.saveBody": "Parley бул браузер окуган билдирүүлөрдү бир файлга жазып, аны сырсөз сөзүңүз менен шифрлейт. Parley файлды сактабайт. Сырсөз сөздү унутсаңыз, резервдик көчүрмөнү ачуу мүмкүн болбойт.",
  "backup.passphrase": "Сырсөз сөз",
  "backup.again": "Кайра жазыңыз",
  "backup.save": "Резервдик көчүрмөнү сактоо",
  "backup.saving": "Резервдик көчүрмө жасалууда…",
  "backup.saved_one": "{count} билдирүүнүн резервдик көчүрмөсү сакталды.",
  "backup.saved_other": "{count} билдирүүнүн резервдик көчүрмөсү сакталды.",
  "backup.restoreTitle": "Резервдик көчүрмөнү калыбына келтирүү",
  "backup.restoreBody": "Резервдик көчүрмө файлын тандап, анын сырсөз сөзүн киргизиңиз. Билдирүүлөр бул браузерге кайтат, ал эми барак кайра жүктөлөт.",
  "backup.file": "Резервдик көчүрмө файлы",
  "backup.restore": "Калыбына келтирүү",
  "backup.restoring": "Калыбына келтирилүүдө…",
  "backup.restored_one": "{count} билдирүү калыбына келтирилди. Кайра жүктөлүүдө…",
  "backup.restored_other": "{count} билдирүү калыбына келтирилди. Кайра жүктөлүүдө…",
  "section.chatBackup": "Чаттардын резервдик көчүрмөсү",
  "chatBackup.row": "Чаттардын резервдик көчүрмөсү",
  "chatBackup.rowOff": "Өчүк",
  "chatBackup.rowLast": "Акыркы көчүрмө: {when}",
  "chatBackup.rowNone": "Күйгүзүлгөн, биринчи көчүрмө али бүткөн жок",
  "chatBackup.offTitle": "Чаттарыңыздын көчүрмөсүн жасаңыз",
  "chatBackup.offBody": "Телефонуңузду жоготсоңуз же алмаштырсаңыз, башка түзмөксүз эле билдирүүлөрүңүздү кайтарып алыңыз. Резервдик көчүрмөнү болгону калыбына келтирүү ачкычыңыз же passkey ача алат. Parley аны ача албайт.",
  "chatBackup.turnOn": "Резервдик көчүрмөнү күйгүзүү",
  "chatBackup.onTitle": "Чаттарыңыздын көчүрмөсү жасалды",
  "chatBackup.noneYetTitle": "Көчүрмө жасоо күйгүзүлгөн",
  "chatBackup.noneYet": "Биринчи көчүрмө али бүтө элек.",
  "chatBackup.lastBackup": "Акыркы көчүрмө",
  "chatBackup.size": "Өлчөмү",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Ушул түзмөктө жасалган",
  "chatBackup.madeOn": "{device} түзмөгүндө жасалган",
  "chatBackup.otherDevice": "Көчүрмөлөрүңүздү {device} жасайт. Аларды ушул түзмөктө жасоо үчүн азыр көчүрмө жасаңыз.",
  "chatBackup.deviceGone": "Көчүрмөлөрүңүздү жасаган түзмөк аккаунттан чыкты. Ушул түзмөктөн улантуу үчүн азыр көчүрмө жасаңыз.",
  "chatBackup.olderOnServer": "Parley сервери ушул түзмөк жасаган акыркы көчүрмөдөн эскирээк көчүрмөнү көрсөтүп жатат, ошондуктан азыр жаңысын жасоо керек.",
  "chatBackup.backUpNow": "Азыр көчүрмө жасоо",
  "chatBackup.preparing": "Билдирүүлөрүңүз шифрленүүдө…",
  "chatBackup.backingUp": "Көчүрмө жасалууда… {percent}",
  "chatBackup.sent": "{size} жөнөтүлдү, башынан аягына чейин шифрленген",
  "chatBackup.finishing": "Аякталууда…",
  "chatBackup.doneToast": "Чаттарыңыздын көчүрмөсү жасалды.",
  "chatBackup.settings": "Резервдик көчүрүү",
  "chatBackup.frequency": "Автоматтык түрдө көчүрүү",
  "chatBackup.daily": "Күн сайын",
  "chatBackup.dailySub": "Parley ачык турганда, күнүнө бир жолу",
  "chatBackup.weekly": "Жума сайын",
  "chatBackup.weeklySub": "Parley ачык турганда, жумасына бир жолу",
  "chatBackup.monthly": "Ай сайын",
  "chatBackup.monthlySub": "Parley ачык турганда, айына бир жолу",
  "chatBackup.off": "Өчүк",
  "chatBackup.offSub": "Болгону «Азыр көчүрмө жасоо» баскычын басканда",
  "chatBackup.videos": "Видеолорду кошуу",
  "chatBackup.videosOn": "Видеолор жаңы телефондо ойнотулат",
  "chatBackup.videosOff": "Видеолор жаңы телефондо кулпуланып калат",
  "chatBackup.wifi": "Wi-Fi аркылуу гана көчүрүү",
  "chatBackup.wifiOn": "Автоматтык көчүрмөлөр Wi-Fi'ды күтөт",
  "chatBackup.wifiOff": "Автоматтык көчүрмөлөр мобилдик интернетти да колдонот",
  "chatBackup.settingsNote": "Көчүрмөдө билдирүүлөрүңүздүн тексти жана сүрөттөр, видеолор менен документтердин ачкычтары сакталат. Файлдардын өзү Parley серверинде шифрленген бойдон калат, ошондуктан көчүрмө кичине болот.",
  "chatBackup.protection": "Башынан аягына чейин шифрлөө",
  "chatBackup.byKey": "Калыбына келтирүү ачкычы менен корголгон",
  "chatBackup.byKeySub": "Аны 64 сандан турган ачкычыңыз ачат",
  "chatBackup.byPasskey": "Passkey менен корголгон",
  "chatBackup.byPasskeySub": "Аны манжа изиңиз, жүзүңүз же экран кулпуңуз ачат",
  "chatBackup.protectionNote": "Parley көчүрмөңүздү ача албайт жана анын ачкычын калыбына келтире албайт. Ачкычсыз же passkey'сиз көчүрмөнү калыбына келтирүүгө болбойт.",
  "chatBackup.changeTitle": "Коргоону өзгөртүү",
  "chatBackup.changeKey": "Калыбына келтирүү ачкычын өзгөртүү",
  "chatBackup.changeKeySub": "Жаңы ачкыч алыңыз. Эскиси иштебей калат.",
  "chatBackup.usePasskey": "Анын ордуна passkey колдонуу",
  "chatBackup.usePasskeySub": "Аны манжа изи, жүз же экран кулпусу менен ачыңыз",
  "chatBackup.useKey": "Анын ордуна калыбына келтирүү ачкычын колдонуу",
  "chatBackup.useKeySub": "Каалаган телефондо иштеген 64 сандан турган ачкыч",
  "chatBackup.changeNote": "Көчүрмөңүз дароо кайра шифрленет. Ал бүткөндөн кийин эски коргоо иштебей калат.",
  "chatBackup.restoreRow": "Көчүрмөдөн калыбына келтирүү",
  "chatBackup.restoreRowSub": "Көчүрмөңүздөгү билдирүүлөрдү ушул түзмөккө кайтаруу",
  "chatBackup.fileGroup": "Көчүрмө файлы",
  "chatBackup.fileRow": "Көчүрмө файлы",
  "chatBackup.turnOff": "Резервдик көчүрмөнү өчүрүү",
  "chatBackup.turnOffSub": "Көчүрмөңүздү Parley серверинен өчүрөт",
  "chatBackup.turnOffTitle": "Чаттардын көчүрмөсүн өчүрөсүзбү?",
  "chatBackup.turnOffBody": "Көчүрмөңүз Parley серверинен азыр өчүрүлөт. Түзмөктөрүңүздөгү билдирүүлөр калат.",
  "chatBackup.turnOffAction": "Өчүрүү",
  "chatBackup.turnedOff": "Чаттардын көчүрмөсү өчүк. Көчүрмөңүз өчүрүлдү.",
  "chatBackup.protectTitle": "Көчүрмөңүздү коргоңуз",
  "chatBackup.protectBody": "Көчүрмөңүздү эмне ачарын тандаңыз. Parley аны ача албайт жана сиздин ордуңузга калыбына келтире албайт.",
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Манжа изиңиз, жүзүңүз же экран кулпуңуз. Passkey'лериңиз жаңы телефонго сиз менен кошо өтсө, эң ыңгайлуусу ушул.",
  "chatBackup.passkeyNo": "Бул браузер көчүрмөнү passkey менен кулпулай албайт.",
  "chatBackup.keyOption": "64 сандуу калыбына келтирүү ачкычы",
  "chatBackup.keyOptionSub": "Аны жазып коюңуз же сырсөз менеджеринде сактаңыз. Каалаган телефондо иштейт.",
  "chatBackup.recommended": "Сунушталат",
  "chatBackup.continue": "Улантуу",
  "chatBackup.keyTitle": "Калыбына келтирүү ачкычыңыз",
  "chatBackup.keyBody": "Аны жазып коюңуз же ушул телефондон бөлөк коопсуз жерде сактаңыз. Чаттарыңызды калыбына келтирүү үчүн ал керек болот, ал эми Parley аны кайра көрсөтө албайт.",
  "chatBackup.keyAria": "Калыбына келтирүү ачкычы, 4 сандан турган 16 топ",
  "chatBackup.copy": "Көчүрүү",
  "chatBackup.copied": "Ачкыч көчүрүлдү. Аны коопсуз жерге коюңуз.",
  "chatBackup.download": "Файл катары сактоо",
  "chatBackup.saved": "Сактадым",
  "chatBackup.group": "{n}-топ",
  "chatBackup.groupDigits": "{n}-топ: {digits}",
  "chatBackup.confirmTitle": "Ачкычты ырастаңыз",
  "chatBackup.confirmBody": "Ачкычыңыз бар экенин текшерүү үчүн калыбына келтирүү ачкычынын {a}- жана {b}-топторун териңиз.",
  "chatBackup.confirmWrong": "Бул ачкычыңызга дал келбейт. Ал эки топту текшерип, кайра аракет кылыңыз.",
  "chatBackup.showAgain": "Ачкычты көрсөтүү",
  "chatBackup.confirm": "Көчүрмөнү күйгүзүү",
  "chatBackup.confirmChange": "Жаңы ачкычты колдонуу",
  "chatBackup.passkeyWaiting": "Көчүрмөнү кулпулоо үчүн passkey колдонуңуз…",
  "chatBackup.passkeyName": "Чаттардын көчүрмөсү",
  "chatBackup.keyFileTitle": "Parley чаттарынын көчүрмөсү: @{handle} үчүн калыбына келтирүү ачкычы",
  "chatBackup.keyFileNote": "Муну телефонуңуздан бөлөк коопсуз жерде сактаңыз. Ал чаттарыңыздын көчүрмөсүн ачат, ал эми Parley аны калыбына келтире албайт.",
  "chatBackup.restoreTitle": "Чаттарды калыбына келтирүү",
  "chatBackup.restoreFrom": "{when} көчүрмөсү",
  "chatBackup.restoreSize": "{size}, {device} түзмөгүндө жасалган",
  "chatBackup.restoreBody": "Көчүрмөнү күйгүзгөндө сактаган калыбына келтирүү ачкычыңызды киргизиңиз.",
  "chatBackup.restorePasskeyBody": "Бул көчүрмө passkey менен кулпуланган. Чаттарыңызды калыбына келтирүү үчүн аны колдонуңуз.",
  "chatBackup.keyLabel": "Калыбына келтирүү ачкычы",
  "chatBackup.keyPlaceholder": "64 сан",
  "chatBackup.keyCount": "64 сандын {count}",
  "chatBackup.restore": "Калыбына келтирүү",
  "chatBackup.restorePasskey": "Passkey менен калыбына келтирүү",
  "chatBackup.notNow": "Азыр эмес",
  "chatBackup.checking": "Ачкычыңыз текшерилүүдө…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "Калыбына келтирилүүдө… {percent}",
  "chatBackup.restoredTitle": "Чаттар калыбына келтирилди",
  "chatBackup.restored_one": "Көчүрмөңүздөн {count} билдирүү кайтарылды.",
  "chatBackup.restored_other": "Көчүрмөңүздөн {count} билдирүү кайтарылды.",
  "chatBackup.restoredNone": "Көчүрмөңүздөгүнүн баары ушул түзмөктө мурунтан эле бар болчу.",
  "chatBackup.restoredNote": "{when} кийин келген билдирүү, сиз «Кайра суроо» баскычын басмайынча, «Бул билдирүү күтүлүүдө» деп көрсөтүлөт, ошондо жөнөтүүчүнүн телефону аны кайра жөнөтөт.",
  "chatBackup.close": "Даяр",
  "chatBackup.unlockTitle": "Ушул түзмөктөн көчүрмө жасоо",
  "chatBackup.unlockBody": "Ушул түзмөк көчүрмөлөрүңүздү жасай алышы үчүн калыбына келтирүү ачкычын бир жолу киргизиңиз.",
  "chatBackup.unlockPasskeyBody": "Ушул түзмөк көчүрмөлөрүңүздү жасай алышы үчүн passkey'ди бир жолу колдонуңуз.",
  "chatBackup.unlock": "Улантуу",
  "chatBackup.unlockPasskey": "Passkey колдонуу",
  "chatBackup.offerOther": "Ошондой эле ушул түзмөктү аккаунтка кирген телефондон же компьютерден беките аласыз.",
  "back": "Жөндөөлөргө кайтуу",
  "title": "Жөндөөлөр",
  "section.account": "Аккаунт",
  "section.privacy": "Купуялык",
  "section.devices": "Байланышкан түзмөктөр",
  "section.chats": "Чаттар",
  "section.notifications": "Билдирмелер",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Жеткиликтүүлүк",
  "section.storage": "Сиздин маалыматтар",
  "section.help": "Жардам жана маалымат",
  "section.notFound": "Табылган жок",
  "section.missing": "Бул жөндөөлөр барагы жок.",
  "appearance.theme": "Тема",
  "appearance.themeLight": "Жарык",
  "appearance.themeDark": "Караңгы",
  "appearance.languageHint": "Менюлар жана жазуулар дароо өзгөрөт. Билдирүүлөр жазылган тилинде калат.",
  "home.aboutEmpty": "Жөнүндө сап кошуңуз",
  "home.accountSub": "Сүрөт, аты, колдонуучу аты, телефон, сырсөз, маалыматтарыңыз",
  "home.privacySub": "Акыркы жолу көрүлгөнү, сүрөт, жөнүндө, топтор, статус, окулду белгилери, бөгөттөлгөн адамдар",
  "home.devicesSub": "Кайда кирилгенин көрүү, жаңы түзмөктү байланыштыруу",
  "home.chatsSub": "Жаңы чаттар, архив, медиа, кулпуланган чаттар",
  "home.notificationsSub": "Билдирүүлөр, топтор, чалуулар, билдирүү үнү",
  "home.accessibilitySub": "Кыймыл, текст өлчөмү, контраст",
  "home.helpSub": "Суроолор, клавиатуранын кыска жолдору, Parley али эмнени кыла албаганы",
  "home.signOut": "Чыгуу",
  "home.signingOut": "Чыгууда…",
  "home.signOutTitle": "Parley'ден чыгасызбы?",
  "home.signOutBody": "Бул браузер сиздин чаттарыңызды жана ачкычтарыңызды унутат. Каалаган убакта кайра кирсеңиз болот.",
  "home.signOutAction": "Чыгуу",
  "home.signedInAs": "{handle} катары кирилген",
  "account.photoUpdated": "Профиль сүрөтү жаңыланды",
  "account.photoRemoved": "Профиль сүрөтү алынып салынды",
  "account.name": "Аты",
  "account.about": "Жөнүндө",
  "account.saveProfile": "Профилди сактоо",
  "account.profileSaved": "Профиль сакталды",
  "account.saving": "Сакталууда…",
  "profile.editName": "Атты түзөтүү",
  "profile.editAbout": "Жөнүндөнү түзөтүү",
  "profile.addAbout": "Өзүңүз жөнүндө сап кошуңуз",
  "profile.hint": "Өзгөртүү үчүн атыңызды, сапыңызды же баннериңизди басыңыз.",
  "profile.bannerUpdated": "Баннер жаңыланды",
  "profile.bannerRemoved": "Баннер алынып салынды",
  "qr.open": "QR код",
  "qr.title": "QR код",
  "qr.mine": "Менин кодум",
  "qr.scan": "Кодду сканерлөө",
  "qr.contact": "Parley байланышы",
  "qr.codeLabel": "Parley'де {name} адамга жазуу үчүн QR код",
  "qr.private": "QR кодуңуз жеке. Аны ким менен бөлүшсөңүз да, ал аны сканерлеп, сизге жаза алат, сизге байланыштарыңыз гана жаза алса да.",
  "qr.copyLink": "Шилтемени көчүрүү",
  "qr.copied": "Шилтеме көчүрүлдү",
  "qr.shareText": "Parley'де {name} адамга жазыңыз",
  "qr.reset": "QR кодду кайра орнотуу",
  "qr.resetTitle": "QR кодуңузду кайра орнотосузбу?",
  "qr.resetBody": "Учурдагы QR кодуңуз жана шилтемеңиз иштебей калат. Алар бар адамдарга жаңы кодуңуз керек болот.",
  "qr.resetAction": "Кайра орнотуу",
  "qr.resetDone": "QR код кайра орнотулду",
  "qr.pointCamera": "Камераны Parley QR кодуна багыттаңыз",
  "qr.scanHint": "Бирөөнүн Parley QR кодун сканерлеп, ал ким экенин көрүп, ага жазыңыз.",
  "qr.fromPhoto": "Сүрөттөн сканерлөө",
  "qr.scanAgain": "Кайра сканерлөө",
  "qr.reading": "Сүрөт окулууда…",
  "bump.open": "Тийгизип бөлүшүү",
  "bump.title": "Тийгизип бөлүшүү",
  "bump.listenTitle": "Телефондорду бири-бирине тийгизиңиз",
  "bump.timeout": "Жетиштүү жакын телефон табылган жок",
  "bump.again": "Кайра аракет кылуу",
  "bump.noSound": "Бул браузер үн аркылуу бөлүшө албайт",
  "bump.micOff": "Тийгизүү үчүн Parley'ге микрофонго уруксат бериңиз",
  "bump.save": "Байланышты сактоо",
  "bump.notNow": "Азыр эмес",
  "bump.saved": "Байланыштарыңызга сакталды",
  "username.title": "Колдонуучу аты",
  "username.changed": "Сиздин колдонуучу атыңыз эми {handle}",
  "username.wait": "Жакында колдонуучу атыңызды өзгөрттүңүз. {date} күнү аны кайра өзгөртсөңүз болот.",
  "username.invalid": "3–24 кичине тамга, сан, чекит же астын сызык колдонуңуз.",
  "username.rules": "3–24 кичине тамга, сан, чекит же астын сызык. Аны 14 күндө бир жолу өзгөртсөңүз болот.",
  "username.change": "Колдонуучу атын өзгөртүү",
  "phone.title": "Телефон номери",
  "phone.placeholder": "Милдеттүү эмес, мисалы, +61 400 000 000",
  "phone.hint": "Parley'де издегенде адамдар сизди номер боюнча таба алат. Номериңиз издөө натыйжаларында эч кимге көрсөтүлбөйт.",
  "phone.save": "Номерди сактоо",
  "phone.saved": "Телефон номери сакталды",
  "phone.removed": "Телефон номери алынып салынды",
  "password.title": "Сырсөз",
  "password.mismatch": "Жаңы сырсөздөр дал келбейт.",
  "password.changed": "Сырсөз өзгөртүлдү. Башка түзмөктөрдөн чыгарылды.",
  "password.current": "Учурдагы сырсөз",
  "password.newPlaceholder": "Жаңы сырсөз ({min} же андан көп белги)",
  "password.new": "Жаңы сырсөз",
  "password.againPlaceholder": "Жаңы сырсөздү кайра жазыңыз",
  "password.confirm": "Жаңы сырсөздү ырастоо",
  "password.changing": "Өзгөртүлүүдө…",
  "password.change": "Сырсөздү өзгөртүү",
  "twoStep.title": "Эки баскычтуу текшерүү",
  "passkeys.title": "Passkey'лер",
  "passkeys.intro": "Сырсөзүңүздүн ордуна манжа изиңиз, жүзүңүз же экран кулпуңуз менен кириңиз.",
  "passkeys.none": "Азырынча passkey жок.",
  "passkeys.addedOn": "Кошулган күнү: {date}",
  "passkeys.lastUsed": "Акыркы жолу колдонулган: {date}",
  "passkeys.neverUsed": "Али колдонулган эмес",
  "passkeys.namePlaceholder": "Бул passkey'ге ат коюңуз",
  "passkeys.add": "Passkey кошуу",
  "passkeys.remove": "Алып салуу",
  "passkeys.removeTitle": "Бул passkey алынып салынсынбы?",
  "passkeys.removeText": "Аны менен мындан ары кире албайсыз.",
  "passkeys.removed": "Passkey алынып салынды",
  "passkeys.added": "Passkey кошулду",
  "passkeys.unsupported": "Бул браузер passkey'лерди колдоно албайт.",
  "passkeys.defaultName": "Passkey", // en
  "twoStep.turnedOn": "Эки баскычтуу текшерүү күйгүзүлгөн",
  "twoStep.turnedOff": "Эки баскычтуу текшерүү өчүрүлгөн",
  "twoStep.checking": "Текшерилүүдө…",
  "twoStep.onText": "Күйгүзүлгөн. Кирүү үчүн аутентификатор колдонмодогу код керек.",
  "twoStep.yourPassword": "Сырсөзүңүз",
  "twoStep.passwordLabel": "Эки баскычтуу текшерүүнү өчүрүү үчүн сырсөз",
  "twoStep.turnOff": "Өчүрүү",
  "twoStep.turnOffButton": "Эки баскычтуу текшерүүнү өчүрүү",
  "twoStep.setupText": "Бул ачкычты аутентификатор колдонмосуна кошуп, анан ал көрсөткөн алты сандуу кодду киргизиңиз.",
  "twoStep.copyKey": "Орнотуу ачкычын көчүрүү",
  "twoStep.keyCopied": "Орнотуу ачкычы көчүрүлдү",
  "twoStep.codePlaceholder": "6 цифралуу код",
  "twoStep.codeLabel": "Колдонмодогу код",
  "twoStep.turnOn": "Күйгүзүү",
  "twoStep.offText": "Өчүк. Жаңы түзмөктөн кирүү үчүн экинчи кадам кошуңуз.",
  "twoStep.setUp": "Орнотуу",
  "recovery.title": "Калыбына келтирүү коду",
  "recovery.created": "Жаңы калыбына келтирүү коду түзүлдү. Эскиси мындан ары иштебейт.",
  "recovery.text": "Унутулган сырсөздү калыбына келтирүү үчүн бул кодду колдонуучу атыңыз менен колдонуңуз. Жаңы код түзсөңүз, эскиси иштебей калат.",
  "recovery.passwordLabel": "Жаңы калыбына келтирүү кодун түзүү үчүн сырсөз",
  "recovery.createCode": "Жаңы код түзүү",
  "recovery.createNew": "Жаңы калыбына келтирүү кодун түзүү",
  "recovery.sheetTitle": "Сиздин жаңы калыбына келтирүү коду",
  "recovery.sheetText": "Муну жазып алып, коопсуз жерде сактаңыз. Ал кайра көрсөтүлбөйт.",
  "recovery.saved": "Сактадым",
  "data.download": "Маалыматтарымды жүктөө",
  "data.downloadSub": "Чаттарыңыздын, чалууларыңыздын, статустарыңыздын, жөндөөлөрүңүздүн жана медианын ZIP архиви",
  "deleteAccount.row": "Аккаунтту өчүрүү",
  "deleteAccount.rowSub": "Профилиңизди, баштаган чаттарыңызды жана маалыматтарыңызды өчүрөт",
  "deleteAccount.title": "Аккаунтуңузду өчүрөсүзбү?",
  "deleteAccount.body": "Муну кайтарууга болбойт. Сиз ар бир топтон чыгасыз, билдирүүлөрүңүз чаттарыңыздан өчөт, ал эми байланыштарыңыз сиз турган жерде «Өчүрүлгөн аккаунт» деп көрүшөт.",
  "deleteAccount.name": "Өчүрүлгөн аккаунт",
  "deleteAccount.passwordLabel": "Аккаунтту өчүрүү үчүн сырсөз",
  "deleteAccount.keep": "Аккаунтту калтыруу",
  "deleteAccount.deleting": "Өчүрүлүүдө…",
  "visibility.everyone": "Баары",
  "visibility.contacts": "Менин байланыштарым",
  "visibility.nobody": "Эч ким",
  "privacy.lastSeen": "Акыркы жолу онлайн болгону",
  "privacy.lastSeenQuestion": "Сиз акыркы жолу онлайн болгонуңузду ким көрө алат",
  "privacy.lastSeenNote": "«Эч ким» тандасаңыз, башка адамдардын акыркы жолу онлайн болгон убактысы да сизден жашырылат.",
  "privacy.photo": "Профиль сүрөтү",
  "privacy.photoQuestion": "Профиль сүрөтүңүздү ким көрө алат",
  "privacy.about": "Жөнүндө",
  "privacy.aboutQuestion": "Жөнүндө сабыңызды ким көрө алат",
  "privacy.groups": "Топтор",
  "privacy.groupsQuestion": "Сизди топторго кимдер кошо алат",
  "privacy.groupsNote": "Сизди кошо албаган адам анын ордуна кошулуу шилтемесин жөнөтө алат.",
  "privacy.calls": "Чалуулар",
  "privacy.callFiltering": "Белгисиз адамдардын чалуулары",
  "privacy.callFilteringNote": "Байланыштарыңыздын чалуулары ар дайым шыңгырайт.",
  "privacy.filterNever": "Кадимкидей шыңгыроо",
  "privacy.filterNeverSub": "Сизге чала алган ар кимдин чалуусу шыңгырайт.",
  "privacy.filterAsk": "Эмне үчүн чалып жатканын суроо",
  "privacy.filterAskSub": "Чалуу шыңгыраганга чейин алар кимдигин жана эмне үчүн чалып жатканын айтышат.",
  "privacy.silenceCalls": "Белгисиз чалуучуларды үнсүз кылуу",
  "privacy.silenceCallsSub": "Алар шыңгырабайт жана өткөрүлүп жиберилген чалуулар катары көрсөтүлөт.",
  "privacy.protectIp": "Чалууларда IP дарегин коргоо",
  "privacy.protectIpSub": "Чалуулар Parley релеси аркылуу өтөт, ошондуктан IP дарегиңиз жашыруун калат.",
  "privacy.cameraEffects": "Камера эффекттерине уруксат берүү",
  "privacy.cameraEffectsSub": "Видеочалуулардагы чыпкалар жана фондор.",
  "privacy.messages": "Билдирүүлөр",
  "privacy.readReceipts": "Окулду белгилери",
  "privacy.readReceiptsSub": "Билдирүүнү окуганыңызда көк белгилер",
  "privacy.typing": "Жазып жатканды көрсөтүү",
  "privacy.typingSub": "Адамдар сиз жазып жатканыңызды көрсүн",
  "privacy.blocked": "Бөгөттөлгөндөр ({count})",
  "privacy.noneBlocked": "Эч ким бөгөттөлгөн эмес",
  "privacy.unknownPerson": "Белгисиз адам",
  "privacy.unblocked": "Бөгөттөн чыгарылды",
  "devices.title": "Parley'ди башка браузерде колдонуу",
  "devices.text": "Бул жерден код көрсөтүп, ал жакта сканерлеп же терип, андан кийин уруксат бериңиз. Жаңы браузерде сырсөз керек эмес.",
  "devices.signedIn": "Кирилген",
  "devices.thisDevice": "{device} · бул түзмөк",
  "devices.activeNow": "Азыр активдүү · {since} боюнча",
  "devices.lastActive": "Акыркы активдүүлүк: {when} · {since} боюнча",
  "devices.signOut": "{device} түзмөгүнөн чыгуу",
  "devices.signedOut": "Ал түзмөктөн чыгылды",
  "devices.othersTitle": "Башка түзмөктөрдөн чыгасызбы?",
  "devices.othersBody": "Бул түзмөктөн тышкары баардан кайра кирүүгө туура келет.",
  "devices.othersAction": "Башкалардан чыгуу",
  "devices.othersDone": "Башка түзмөктөрдөн чыгылды",
  "devices.signOutAll": "Бардык башка түзмөктөрдөн чыгуу",
  "devices.label": "{os} системасындагы {browser}",
  "devices.browser": "Браузер",
  "devices.unknownOs": "Белгисиз түзмөк",
  "timer.off": "Өчүк",
  "timer.offSub": "Билдирүүлөр бирөө жок кылмайынча сакталат",
  "timer.24h": "24 саат",
  "timer.24hSub": "Билдирүүлөр бир күндөн кийин жоголот",
  "timer.7d": "7 күн",
  "timer.7dSub": "Билдирүүлөр бир жумадан кийин жоголот",
  "timer.90d": "90 күн",
  "timer.90dSub": "Билдирүүлөр үч айдан кийин жоголот",
  "chats.display": "Көрсөтүү",
  "chats.enterSends": "Enter жөнөтөт",
  "chats.enterSendsSub": "Компьютерде: Enter жөнөтөт, Shift+Enter жаңы сап кошот",
  "chats.listOpensOn": "Чаттар тизмеси ачылат",
  "chats.newChats": "Жаңы чаттар",
  "chats.timer": "Билдирүүлөр жоголуусунун демейки убактысы",
  "chats.timerOffSub": "Өчүк. Жаңы чаттар билдирүүлөрүн сактайт",
  "chats.timerOn": "Жаңы чаттар {length} менен башталат",
  "chats.timerOff": "Жаңы чаттар билдирүүлөрүн сактайт",
  "chats.timerNote": "Ар бир чат өз таймерин маалымат экранынан өзгөртө алат.",
  "chats.archive": "Архив",
  "chats.keepArchived": "Чаттарды архивде калтыруу",
  "chats.keepArchivedOn": "Жаңы билдирүүлөр аларды архивден чыгарбайт",
  "chats.keepArchivedOff": "Жаңы билдирүүлөр аларды кайра алып келет",
  "chats.showUpdates": "Жаңылыктарды көрсөтүү",
  "chats.showUpdatesOn": "Жаңылыктар чаттардын тизмесинде көрүнөт",
  "chats.showUpdatesOff": "Жаңылыктар чаттардын тизмесинде жашырылган",
  "chats.links": "Шилтемелер",
  "chats.linkPreviews": "Шилтемелердин алдын ала көрүнүшү",
  "chats.linkPreviewsOn": "Чаттагы веб-шилтемелер үчүн карталар",
  "chats.linkPreviewsOff": "Карталар жок, сиз жөнөткөн шилтемелер үчүн эч нерсе алынбайт",
  "chats.voiceTranscripts": "Үн билдирүүлөрүнүн транскрипциясы",
  "chats.voiceTranscriptsOn": "Үн билдирүүлөрү жазылган варианты менен бирге жөнөтүлөт.",
  "chats.voiceTranscriptsOff": "Үн билдирүүлөрү жазылган варианты жок жөнөтүлөт.",
  "chats.voiceTranscriptsNote": "Chrome жана Edge аудионы өздөрүнүн сүйлөөнү таануу кызматына жөнөтөт. Башка браузерлер текст жөнөтпөйт.",
  "chats.linkPreviewsNote": "Parley сервери ар бир шилтемени бир жолу жүктөп, анын карточкасын жасайт.",
  "chats.history": "Тарых",
  "chats.clearAll": "Бардык чаттарды тазалоо",
  "chats.clearAllSub": "Ар бир чатты бошотот. Чаттар тизмеңизде калат.",
  "chats.clearAllTitle": "Бардык чаттар тазаланабы?",
  "chats.clearAllBody": "Ар бир билдирүү сиздин чаттарыңыздан өчөт. Топтор жана байланыштар калат.",
  "chats.clearAllAction": "Баарын тазалоо",
  "chats.cleared": "Бардык чаттар тазаланды",
  "locked.count_one": "{count} чат, PIN кодуңуз менен ачылат",
  "locked.count_other": "{count} чат, PIN кодуңуз менен ачылат",
  "locked.none": "Азыр бир да кулпуланган эмес",
  "locked.start": "Баштоо үчүн маалымат экранынан чатты кулпулаңыз",
  "locked.show": "Чаттар тизмесинде көрсөтүү",
  "locked.showOn": "Чаттардын үстүндө сап",
  "locked.showOff": "Аларды болгону ушул жерден ачуу",
  "locked.showLabel": "Кулпуланган чаттарды чаттар тизмесинде көрсөтүү",
  "locked.changePin": "PIN кодун өзгөртүү",
  "locked.changePinSub": "Бардык кулпуланган чаттарды ачкан PIN код",
  "locked.turnOff": "Чат кулпусун өчүрүү",
  "locked.turnOffSub": "Бардык чаттарды ачат жана PIN кодун унутат",
  "locked.note": "Чат кулпусу чаттарды экрандарыңызда көздөн далда кармайт, ал эми алардын билдирмелеринде аты же текст көрсөтүлбөйт. Кулпуланган чаттар башка бардык чаттар сыяктуу эле башынан аягына чейин шифрленген; PIN код аларды ушул түзмөктө гана жашырат.",
  "locked.currentPin": "Учурдагы PIN кодуңузду киргизиңиз",
  "locked.currentPinHint": "Кулпуланган чаттарды ачуу үчүн колдонгон коду.",
  "locked.newPin": "Жаңы PIN код тандаңыз",
  "locked.newPinHint": "4–6 цифра.",
  "locked.newPinAgain": "Жаңы PIN кодду кайра жазыңыз",
  "locked.pinChanged": "PIN код өзгөртүлдү",
  "locked.turnOffHint": "Ар бир кулпуланган чат Чаттарга кайтат, ал эми PIN код унутулат.",
  "locked.turnedOff": "Чат кулпусу өчүк. Кулпуланган чаттар Чаттарга кайтты.",
  "notify.desktopOn": "Компьютердеги билдирмелер күйгүзүлгөн",
  "notify.stayOff": "Билдирмелер өчүк бойдон калат",
  "notify.pushOn": "Бул браузер үчүн билдирмелер күйгүзүлгөн",
  "notify.pushOff": "Бул браузер үчүн билдирмелер өчүк",
  "notify.closedOn": "Бул браузер үчүн күйгүзүлгөн, Parley жабык турганда да",
  "notify.closedOff": "Parley жабык турганда бул браузерде билдирүүлөр жана чалуулар келсин",
  "notify.testAlert": "Сынак билдирмесин жөнөтүү",
  "notify.testAlertSub": "Ар бир түзмөгүңүзгө бирден жөнөтүлөт",
  "notify.testAlertOff": "Адегенде жогорудагы билдирмелерди иштетиңиз",
  "notify.testAlertSend": "Жөнөтүү",
  "notify.testSent": "Сынак билдирмеси жөнөтүлдү. Бир нече секундда келиши керек.",
  "notify.testNone": "Билдирмелер үчүн али эч бир түзмөк жөндөлгөн эмес.",
  "notify.testBody": "Билдирмелер бул түзмөктө иштеп жатат.",
  "notify.blocked": "Браузериңиздин сайт жөндөөлөрүндө бөгөттөлгөн",
  "notify.closedUnsupported": "Бул браузер Parley жабык турганда билдирмелерди көрсөтө албайт",
  "notify.messages": "Билдирүүлөр",
  "notify.messagesSub": "Жеке чаттардагы жаңы билдирүүлөр",
  "notify.groups": "Топтор",
  "notify.groupsSub": "Топтордогу жана жарыялардагы жаңы билдирүүлөр",
  "notify.calls": "Чалуулар",
  "notify.callsSub": "Кирүүчү үн жана видео чалуулар",
  "clockOff": "Түзмөгүңүздүн саатынын убактысы {minutes} мүнөткө жаңылат, ошондуктан жөнөткөн билдирүүлөрүңүздүн убактысы туура эмес болушу мүмкүн. Түзмөктүн жөндөөлөрүндө датаны жана убакытты автоматтык түрдө иштетиңиз.",
  "appLock.title": "Колдонмо кулпусу",
  "appLock.note": "Бул түзмөктө Parley ачуу үчүн PIN сурайт. Бул телефондун кулпусу эмес. Ал бул түзмөктө гана сакталат жана экранды кулпулайт; чаттар мурункудай калат.",
  "appLock.onSub": "Күйүк. Parley бир аз убакыт жок болгондон кийин өзүнүн PIN кодун сурайт",
  "appLock.offSub": "Өчүк. Parley PIN кодсуз ачылат",
  "appLock.setTitle": "Колдонмо кулпусун иштетүү",
  "appLock.turnOn": "Иштетүү",
  "appLock.on": "Колдонмо кулпусу иштетилген",
  "appLock.off": "Колдонмо кулпусу өчүрүлгөн",
  "appLock.change": "PIN кодун өзгөртүү",
  "appLock.changeSub": "Колдонмо кулпусу үчүн жаңы PIN код тандаңыз",
  "appLock.changed": "Колдонмо кулпусунун PIN коду өзгөртүлдү",
  "appLock.turnOff": "Колдонмо кулпусун өчүрүү",
  "appLock.offHint": "Өчүрүү үчүн колдонмо кулпусунун PIN кодун киргизиңиз",
  "appLock.after": "Кулпулоо",
  "appLock.now": "Дароо",
  "appLock.oneMinute": "1 мүнөт жок болгондон кийин",
  "appLock.fiveMinutes": "5 мүнөт жок болгондон кийин",
  "appLock.newPin": "Жаңы PIN код",
  "appLock.newPinHint": "4–6 цифра",
  "appLock.again": "Кайра киргизиңиз",
  "appLock.currentPin": "Учурдагы PIN код",
  "appLock.currentPinHint": "Азыр колдонуп жүргөн PIN кодуңуз",
  "appLock.enter": "PIN кодуңузду киргизиңиз",
  "appLock.lockedHint": "4–6 цифра",
  "appLock.lockedTitle": "Parley кулпуланган",
  "appLock.lockedSub": "Ачуу үчүн колдонмо кулпусунун PIN кодун киргизиңиз",
  "appLock.unlock": "Кулпусун ачуу",
  "appLock.biometric": "Манжа изи же жүз менен кулпусун ачуу",
  "appLock.useBiometric": "Манжа изин же жүздү колдонуу",
  "appLock.biometricReason": "Parley кулпусун ачуу",
  "import.media.clear": "Медиаларды тазалоо",
  "import.media.clearTitle": "Бардык түзмөктөрүңүздөн медиа өчүрүлсүнбү?",
  "import.media.clearText": "Бул чаттагы сүрөттөр, видеолор жана файлдар бардык түзмөктөрүңүздөн өчүрүлөт. Билдирүүлөр калат.",
  "import.media.clearConfirm": "Медиаларды тазалоо",
  "import.media.cleared": "Медиа өчүрүлдү",
  "chats.callLog": "Чалуулар тарыхы",
  "chats.fullQuality": "Сүрөттөрдү толук сапатта жөнөтүү",
  "chats.fullQualitySub": "Сүрөттөр өлчөмүн жана деталдарын сактайт",
  "chats.callLogOff": "Чалуулар тарыхы өчүрүлгөнгө чейин сакталат",
  "chats.callLogOn": "Чалуу журналдары {length} кийин өчүрүлөт",
  "chats.callLogNote": "Эски чалуулар автоматтык түрдө өчүрүлөт.",
  "notify.reactions": "Реакциялар",
  "notify.reactionsSub": "Кимдир биреө сиздин билдирүүңүзгө реакция кошкондо",
  "notify.previews": "Алдын ала көрүнүштү көрсөтүү",
  "notify.previewsSub": "Билдирмеде жаңы билдирүүлөрдүн текстин көрсөтүү",
  "notify.sounds": "Үндөр",
  "notify.soundsSub": "Ар бир билдирме менен үн",
  "notify.permGranted": "Parley башка өтмөктө ачык турганда күйгүзүлгөн",
  "notify.permUnsupported": "Бул браузерде колдоого алынбайт",
  "notify.permDefault": "Башка жерде болгонуңузда билдирмелердин көрүнүшүнө уруксат бериңиз",
  "notify.desktop": "Компьютердеги билдирмелер",
  "notify.allow": "Уруксат берүү",
  "notify.on": "Күйгүзүлгөн",
  "notify.off": "Өчүк",
  "notify.closed": "Parley жабык турганда билдирмелер",
  "notify.sendFor": "Мага билдирмелерди жөнөтүү",
  "notify.tone": "Билдирүү үнү",
  "notify.play": "{tone} ойнотуу",
  "notify.toneOn": "Parley ачык турганда билдирүү келгенде ойнойт, эгер ал чат экранда же үнсүз болбосо.",
  "notify.toneOff": "Үндөр өчүк, ошондуктан билдирүүлөр жымжырт келет. Бул үндү угуу үчүн жогорудагы Үндөрдү күйгүзүңүз.",
  "notify.footer": "Компьютердеги билдирмелер Parley башка өтмөктө ачык турганда көрүнөт. Parley жабык турганда билдирмелер ар бир браузерде өзүнчө коюлат. iPhone жана iPad'де адегенде Parley'ди Башкы экранга кошуп, андан кийин ошол жерде күйгүзүңүз.",
  "tone.glass": "Айнек",
  "tone.glassHint": "Эки жаркыраган тыкылдатуу",
  "tone.pop": "Поп",
  "tone.popHint": "Тез көтөрүлгөн үн",
  "tone.chime": "Коңгуроо",
  "tone.chimeHint": "Үч көтөрүлгөн нота",
  "tone.drop": "Тамчы",
  "tone.dropHint": "Төмөн түшкөн суу тамчысы",
  "tone.silent": "Үнсүз",
  "tone.silentHint": "Үн жок",
  "storage.saved": "Аккаунтуңуз үчүн сакталган",
  "storage.chats": "Чаттар",
  "storage.texts": "Текст билдирүүлөр",
  "storage.media": "Сүрөттөр, үн билдирүүлөр жана стикерлер",
  "storage.documents": "Документтер",
  "storage.none": "Жок",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Статустар",
  "storage.statusesValue": "{mine} сиздики · {others} башкалардан",
  "storage.calls": "Чалуулар журналынын жазуулары",
  "storage.note": "Чаттар Parley серверинде сакталат, ошондуктан кирген ар бир түзмөктө көрүнөт.",
  "storage.sent": "Жөнөтүлдү",
  "storage.received": "Алынды",
  "storage.mediaSent": "Жөнөтүлгөн сүрөттөр, видеолор, үн билдирүүлөр жана файлдар",
  "storage.mediaReceived": "Алынган сүрөттөр, видеолор, үн билдирүүлөр жана файлдар",
  "storage.lessData": "Чалууларда азыраак дайын колдонуу",
  "storage.lessDataOn": "Төмөн сапат, азыраак дайын",
  "storage.lessDataOff": "Толук сапат",
  "storage.lessDataNote": "Чалуулар мобилдик интернетти азыраак колдонушу үчүн алардын сапатын төмөндөтөт.",
  "storage.usage": "Тармак колдонулушу",
  "storage.usageNote": "{date} баштап эсептелген. Чалуулар кирбейт.",
  "storage.resetUsage": "Статистиканы тазалоо",
  "storage.power": "Кубатты үнөмдөө",
  "storage.powerOff": "Өчүк",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Автоматтык",
  "storage.powerNote": "Анимациялардын жана сүрөттөрдүн көбүн токтотот, ошондо Parley батареяны азыраак колдонот.",
  "storage.powerAutoNote": "Батареянын заряды {percent} деңгээлинен төмөн болуп, түзмөк зарядданбай жатканда өзү күйгүзүлөт.",
  "storage.powerAutoNow": "Азыр күйгүзүлгөн: батареянын заряды {percent}.",
  "storage.powerAutoUnknown": "Бул браузер батареянын зарядын көрсөтпөйт, ошондуктан «Автоматтык» бул жерде өчүк бойдон калат.",
  "a11y.motion": "Кыймыл жана контраст",
  "a11y.reduceMotion": "Кыймылды азайтуу",
  "a11y.reduceMotionSub": "Көпчүлүк анимацияны өчүрүү",
  "a11y.highContrast": "Жогорку контраст",
  "a11y.highContrastSub": "Күчтүү чектер жана текст",
  "a11y.textSize": "Текст өлчөмү",
  "a11y.sizeDefault": "Демейки",
  "a11y.sizeLarger": "Чоңураак",
  "a11y.sizeLargest": "Эң чоң",
  "a11y.textNote": "Текст колдонмо боюнча чоңоёт.",
  "help.setupSub": "Атыңыз жана сүрөтүңүз, импорттоло турган чаттар жана билдирмелер",
  "help.shortcutsSub": "Издөө, жаңы чат, архив, жөнөтүү",
  "help.questions": "Көп берилүүчү суроолор",
  "help.q1": "Адамды кантип табам?",
  "help.a1": "Чаттар бөлүмүндөгү жазуу баскычын басып, аты, колдонуучу аты же телефон номери менен издеңиз. Адам болгону Parley аккаунту болсо гана көрүнөт.",
  "help.q2": "Топту кантип баштайм?",
  "help.a2": "Жазуу баскычын басып, Жаңы топ тандап, адамдарды тандап, андан кийин атын коюңуз.",
  "help.q3": "Коомчулуктар деген эмне?",
  "help.a3": "Коомчулукта анын админдери гана жарыя жаза турган жарыялар каналы жана анын мүчөлөрү баштаган топтор болот. Аларга Коомчулуктардан кошулуңуз.",
  "help.q4": "Пландаштырылган чалуулар кантип иштейт?",
  "help.a4": "Чалууларды ачып, «Пландоо» баскычын басыңыз же бирөөнүн маалыматында «Пландоо» баскычын басыңыз. Ким менен, кайсы күнү жана кайсы убакта экенин тандаңыз. Parley беш мүнөт мурун эскертет, ал эми чалуу «Алдыдагы» бөлүмүндөгү картасынан башталат.",
  "help.q5": "Топтук чалуулар кантип иштейт?",
  "help.a5": "Топтогу чалуу баскычын басыңыз. Үн же видео чалуу топтогу бош адамдардын баарына шыңгырайт; үн чаты эч кимге шыңгырабайт, башкалар каалаган убакта кошулат. Топтогу каалаган адам чаттын үстүндөгү баннерден жүрүп жаткан чалууга кошула алат. 64 адамга чейин.",
  "help.q6": "Чатты кантип жашырам?",
  "help.a6": "Анын маалымат экранын ачып, Чат кулпусун күйгүзүңүз. Ал Чаттардын үстүндөгү Кулпуланган чаттарга өтөт, ал PIN кодуңуз менен ачылат.",
  "help.version": "Parley {version}", // en
  "home.pick": "Анын жөндөөлөрүн көрүү жана өзгөртүү үчүн бөлүмдү тандаңыз.",
  "chats.theme": "Чаттын темасы",
  "wallpaper.plain": "Жөнөкөй",
  "wallpaper.photo": "Сиздин сүрөтүңүз",
  "wallpaper.upload": "Сүрөт жүктөө",
  "wallpaper.change": "Сүрөттү өзгөртүү",
  "wallpaper.uploading": "Сүрөт жүктөлүүдө…",
  "wallpaper.photoSet": "Сүрөт чаттын темасы катары коюлду",
  "wallpaper.photoRemoved": "Сүрөт алынып салынды",
  "wallpaper.remove": "Сүрөттү алып салуу",
  "privacy.seen": "Башкалар эмнени көрөт",
  "privacy.seenNote": "«Менин байланыштарым» — сиз чатташкан же чалышкан адамдар.",
  "privacy.everyoneSub": "Parley'де бар ар ким",
  "privacy.contactsSub": "Сиз менен чатташкан же чалышкан адамдар",
  "privacy.hiddenSub": "Баарынан жашырылган",
  "privacy.noAddSub": "Сизди эч ким кошо албайт",
  "privacy.photoNote": "Сүрөтүңүздү көрө албаган адамдар баш тамгаларыңызды көрөт.",
  "privacy.blockedTitle": "Бөгөттөлгөндөр",
  "privacy.blockedNote": "Бөгөттөлгөн адамдар сизге жаза да, чала да, профилиңизди көрө да алышпайт.",
  "privacy.howToBlock": "Адамды бөгөттөө үчүн анын чатынын маалыматын ачыңыз.",
  "privacy.unblock": "Бөгөттөн чыгаруу",
  "privacy.unblockName": "{name} адамдын бөгөттөсүн алып салуу",
  "notify.style": "Билдирме стили",
  "home.invite": "Досуңду чакыр",
  "home.inviteSub": "Кимдир бирөөгө Parley шилтемесин жөнөт",
  "home.inviteText": "Parley’де мага кошул",
  "help.feedbackSub": "Командага эмне иштеп жатканын жана эмнеси иштебегенин айтыңыз",
  "help.privacy": "Купуялуулук саясаты",
  "help.privacySub": "Parley маалыматыңызды кантип иштетет",
  "section.manageStorage": "Сактагычты башкаруу",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Өчүк болсо, сүрөттөр жөнөтүлгөнгө чейин кичирейтилет.",
  "storage.device": "Ушул түзмөктө",
  "storage.manage": "Сактагычты башкаруу",
  "storage.manageSub": "Ушул түзмөктө {size} медиа",
  "storage.manageSubNone": "Ушул түзмөктө азырынча медиа сакталган жок",
  "storage.network": "Тармак",
  "autoDownload.title": "Медианы автоматтык жүктөө",
  "autoDownload.mobile": "Мобилдик интернетти колдонгондо",
  "autoDownload.wifi": "Wi-Fi'га туташканда",
  "autoDownload.none": "Медиа жок",
  "autoDownload.all": "Бардык медиа",
  "autoDownload.photos": "Сүрөттөр",
  "autoDownload.audio": "Аудио",
  "autoDownload.videos": "Видеолор",
  "autoDownload.documents": "Документтер",
  "autoDownload.audioSub": "Үн билдирүүлөрү жана аудио файлдар",
  "autoDownload.documentsSub": "Ушул түзмөктө сакталат, ошондуктан дароо ачылат",
  "autoDownload.note": "Өзүңүздүн медиаңыз ар дайым көрсөтүлөт. Компьютерлер ар дайым Wi-Fi болуп эсептелет.",
  "autoDownload.sheetNote": "Белгиленгени ушул тармакта өзү жүктөлөт. Калганы басууну күтөт.",
  "quality.title": "Медианы жүктөө сапаты",
  "quality.row": "Сүрөттөр жана видеолор",
  "quality.standard": "Стандарттуу сапат",
  "quality.standardSub": "Кичирээк жана жөнөтүүгө тезирээк, мобилдик интернет үчүн эң ылайыктуу",
  "quality.hd": "HD сапаты",
  "quality.hdSub": "Даанараак, бирок болжол менен төрт эсе чоң",
  "quality.note": "Ар бир сүрөттү жана видеону дагы эле башкача жөнөтсө болот: жөнөтөр алдында HD баскычын басыңыз.",
  "manage.onDevice": "Ушул түзмөктөгү медиа",
  "manage.legendMedia": "Медиа",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Бул браузер Parley'ге берген сактагыч: {media} медиа, {other} башка маалымат, {free} бош",
  "manage.honest": "Бул жерде өчүрүү ушул түзмөктөгү ордун гана бошотот. Файлдарды ачканда алар кайра жүктөлөт.",
  "manage.review": "Элементтерди карап чыгып, өчүрүү",
  "manage.large": "5 MB'дан чоң",
  "manage.chats": "Чаттар",
  "manage.statuses": "Статус жаңылыктары",
  "manage.other": "Other media",
  "manage.otherSub": "Бул браузер жакында ачпаган чаттардан",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файл · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файл",
  "manage.emptyTitle": "Бул жерде азырынча эч нерсе жок",
  "manage.emptyText": "Сиз ачкан медиа ушул түзмөктө сакталат, ошондуктан эки жолу жүктөлбөйт.",
  "manage.sort": "Иргөө",
  "manage.largest": "Эң чоңу",
  "manage.newest": "Эң жаңысы",
  "manage.selectAll": "Баарын тандоо",
  "manage.selectNone": "Тандоону алып салуу",
  "manage.selected_one": "{count} тандалды · {size}",
  "manage.selected_other": "{count} тандалды · {size}",
  "manage.delete": "Ушул түзмөктөн өчүрүү",
  "manage.deleteTitle_one": "{count} файлды ушул түзмөктөн өчүрөсүзбү?",
  "manage.deleteTitle_other": "{count} файлды ушул түзмөктөн өчүрөсүзбү?",
  "manage.deleteBody": "Алар чатта калат. Ачканда алар Parley серверинен кайра жүктөлөт.",
  "manage.freeUp": "Орун бошотуу",
  "manage.freeUpTitle": "{size} бошотосузбу?",
  "manage.freeUpBody": "Билдирүүлөр калат. Бул чаттын сүрөттөрү, видеолору, үн билдирүүлөрү жана документтери түзмөктөн кетет жана ачканда кайра жүктөлөт.",
  "manage.freed": "{size} бошотулду",
  "manage.pick": "{name} тандоо",
  "manage.chatEmpty": "Бул чаттан түзмөктө эч нерсе жок",
  "manage.back": "«Сактагычты башкарууга» кайтуу",
  "manage.file": "Файл",
  "section.payments": "Төлөмдөр",
  "home.paymentsSub": "Төлөм сурамдары үчүн UPI ID'ңиз",
  "payments.yourId": "Сиздин UPI ID'ңиз",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "UPI ID'ни name@bank түрүндө киргизиңиз.",
  "payments.nameLabel": "Төлөөчүлөргө көрсөтүлгөн ат",
  "payments.sealedNote": "Болгону өз түзмөктөрүңүз үчүн шифрленген. Башкалар аны сиз жөнөткөн төлөм карталарынан гана көрөт.",
  "payments.saved": "UPI ID сакталды",
  "payments.cantSave": "Бул түзмөк аны азырынча сактай албайт. Parley'ди башка түзмөктөрүңүздүн биринде ачып, кайра аракет кылыңыз.",
  "payments.emptyTitle": "UPI ID'ңизди кошуңуз",
  "payments.emptyBody": "Адамдар төлөм сурамынан өз UPI колдонмосунда сизге төлөй алышы үчүн. Ал түзмөктөрүңүз үчүн шифрленген; башкалар аны сиз жөнөткөн карталардан гана көрөт.",
  "payments.add": "UPI ID кошуу",
  "payments.change": "UPI ID өзгөртүү",
  "payments.shownAs": "{name} катары көрсөтүлөт",
  "payments.idNote": "Сиз жөнөткөн төлөм сурамдары бул UPI ID'ни карточкада шифрленген бойдон алып жүрөт.",
  "payments.showQr": "Менин UPI QR кодумду көрсөтүү",
  "payments.showQrSub": "Төлөө үчүн каалаган адам сканерлей турган код",
  "payments.qrLabel": "{name} адамына төлөй турган UPI QR коду",
  "payments.qrScan": "Төлөө үчүн каалаган UPI колдонмосу менен сканерлеңиз",
  "payments.remove": "UPI ID өчүрүү",
  "payments.removeTitle": "UPI ID'ңизди өчүрөсүзбү?",
  "payments.removeBody": "Ал бардык түзмөктөрүңүздөн өчүрүлөт. Сиз мурун жөнөткөн карталарда андагы UPI ID калат.",
  "payments.lockedTitle": "Башка түзмөктөрүңүздө сакталган",
  "payments.lockedSub": "Болгону түзмөктөрүңүз окуй тургандай шифрленген",
  "payments.lockedNote": "Parley ачык башка түзмөктөрүңүздүн бири бул түзмөккө ачкычты жөнөткөндө, ал бул жерде көрүнөт.",
  "payments.lockedForm": "Сакталган UPI ID'ңиз башка түзмөктөрүңүз үчүн шифрленген жана бул жерде азырынча окулбайт. Алардын биринде Parley'ди ачыңыз же аны бул жерге териңиз.",
  "payments.howTitle": "Төлөмдөр кантип иштейт",
  "payments.how1": "Чаттагы «Тиркөө → Төлөм» кимдир бирөөдөн сизге төлөөнү сурайт, топто эсепти бөлөт же кимдир бирөөгө төлөйт. «UPI менен төлөө» төлөөчүнүн өз UPI колдонмосун сумма толтурулган абалда ачат; компьютерде сканерлей турган UPI QR коду көрсөтүлөт.",
  "payments.how2": "Parley акча жылдырбайт жана төлөмдөрдү көрбөйт. «Төлөдүм» жана «Алынды» — адамдар карточкада өздөрү басуучу белгилер, ошондуктан ишенүү үчүн UPI колдонмоңузду же банкты текшериңиз.",
  "payments.how3": "Карталар башынан аягына чейин шифрленген: сервер суммаңызды, эскертмени же эч кимдин UPI ID'син эч качан көрбөйт.",
  "import.auto": "Файлдагы ар бир чат дароо импорттолот. Parley ар биринен атыңызды табат.",
  "import.source.whatsapp": "Экспорттогон .zip же .txt файлыңызды тандаңыз",
  "import.source.telegram": "Экспорттогон result.json файлыңызды тандаңыз",
  "chatBackup.downloaded": "Жүктөлдү",
  "chats.callLogKeep": "Өчүрүлгөнчө сактоо",
  "chats.callLogKeepSub": "Чалуулар сиз өчүргөнгө чейин калат.",
  "chats.callLogDay": "1 күн",
  "chats.callLogDaySub": "Чалуулар бир күндөн кийин өчүрүлөт.",
  "chats.callLogWeek": "1 жума",
  "chats.callLogWeekSub": "Чалуулар бир жумадан кийин өчүрүлөт.",
  "chats.callLogQuarter": "3 ай",
  "chats.callLogQuarterSub": "Чалуулар үч айдан кийин өчүрүлөт.",
  "data.downloadAction": "Жүктөө",
  "data.started": "Жүктөө башталды",
  "data.preparing": "Жүктөө даярдалууда",
  "notify.status": "Статус",
  "notify.statusSub": "Бирөө сизди статус жаңылыгында атап өткөндө билдирме келет",
  "notify.outgoingSound": "Чыгуучу билдирүүлөрдүн үнү",
  "notify.outgoingSoundSub": "Билдирүү жөнөткөндө чаттын обонун ойнотот",
  "security.title": "Коопсуздук",
  "security.notify": "Коопсуздук билдирмелери",
  "appearance.themeAuto": "Автоматтык",
  "appearance.themeNote": "«Автоматтык» телефонуңуздун жарык же караңгы режимине ылайык келет.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Аккаунтуңузга жаңы жерден кирилгенде башка түзмөктөрүңүздө билдирме алыңыз.",
  "security.alertTitle": "Аккаунтуңузга жаңы кирүү",
  "security.alertBody": "{device}. Бул сиз болбосоңуз, Жөндөөлөр → Байланышкан түзмөктөр бөлүмүндө сеансты аяктаңыз.",
  "strict.group": "Катуу режим",
  "strict.title": "Катуу режим",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Куугунтукталышы мүмкүн адамдар үчүн: журналисттер, активисттер, коомдук ишмерлер же куугунтукка кабылып жаткандар.",
  "strict.onNote": "Ал өзгөрткөн жөндөөлөр режим күйгүзүлгөн кезде бекитилет. Өчүргөндө алар мурунку абалына кайтат.",
  "strict.held": "Муну катуу режим орнотот. Өзгөртүү үчүн аны өчүрүңүз.",
  "strict.heldShort": "Катуу режим күйгүзүлгөндө өчүк",
  "strict.askTitle": "Катуу режимди күйгүзөсүзбү?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Коопсуздук билдирмелери күйгүзүлгөн бойдон калат",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Күйгүзүү",
  "strict.turnedOn": "Катуу режим күйгүзүлгөн",
  "strict.turnedOff": "Катуу режим өчүк. Жөндөөлөрүңүз мурунку абалына кайтты.",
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

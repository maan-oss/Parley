import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const be: Translation<typeof en> = {
  "import.contacts.title": "Кантакты з файла",
  "import.contacts.text": "Выкарыстоўвайце файл кантактаў (.vcf) з вашага тэлефона, iCloud або Google Contacts.",
  "import.contacts.choose": "Выберыце файл кантактаў",
  "import.contacts.count_one": "{count} кантакт з нумарам",
  "import.contacts.count_other": "{count} кантакта з нумарам",
  "import.contacts.count_few": "{count} кантакты з нумарам",
  "import.contacts.count_many": "{count} кантактаў з нумарам",
  "import.contacts.find": "Знайсці ў Parley",
  "import.contacts.error": "У гэтым файле няма кантактаў з нумарам.",
  "import.row.title": "Імпартаваць чаты",
  "import.row.sub": "Перанесці чаты з WhatsApp або Telegram",
  "import.title": "Імпартаваныя чаты",
  "import.empty.title": "Няма імпартаваных чатаў",
  "import.empty.text": "Імпартаваныя размовы шыфруюцца скрозь. Яны паказваюцца на ўсіх вашых прыладах, і Parley не можа іх прачытаць.",
  "import.count_one": "{count} паведамленне",
  "import.count_other": "{count} паведамлення",
  "import.count_few": "{count} паведамленні",
  "import.count_many": "{count} паведамленняў",
  "import.files_one": "{count} файл",
  "import.files_other": "{count} файла",
  "import.files_few": "{count} файлы",
  "import.files_many": "{count} файлаў",
  "import.choose": "Выберыце файл",
  "import.another": "Выберыце іншы файл",
  "import.reading": "Чытанне файла…",
  "import.review.title": "Выберыце, што імпартаваць",
  "import.review.text": "Адзначце чаты для імпарту. Потым абярыце сваё імя ў кожным.",
  "import.review.me": "Якое імя вашае?",
  "import.review.notSure": "Не ўпэўнены",
  "import.review.import_one": "Імпартаваць {count} чат",
  "import.review.import_other": "Імпартаваць {count} чата",
  "import.review.import_few": "Імпартаваць {count} чаты",
  "import.review.import_many": "Імпартаваць {count} чатаў",
  "import.review.none": "Выберыце чат",
  "import.saving": "Імпарт… {done} з {total}",
  "import.done.title": "Чаты імпартаваны",
  "import.done.text": "Яны ўжо тут і траплюць на іншыя вашы прылады падчас сінхранізацыі.",
  "import.missing_one": "{count} файл не быў у экспарце, таму яго нельга паказаць.",
  "import.missing_other": "{count} файла не было ў экспарце, таму іх нельга паказаць.",
  "import.missing_few": "{count} файлы не былі ў экспарце, таму іх нельга паказаць.",
  "import.missing_many": "{count} файлаў не было ў экспарце, таму іх нельга паказаць.",
  "import.error.notExport": "Гэта не экспарт з WhatsApp або Telegram.",
  "import.error.read": "Parley не змог прачытаць гэты файл.",
  "import.viewer.note": "Шыфраванне скрозь. Parley не можа чытаць гэтыя размовы, і яны паказваюцца на ўсіх вашых прыладах.",
  "import.syncing": "Адпраўка на іншыя вашы прылады…",
  "import.media.missing": "Няма ў экспарце",
  "import.media.open": "Адкрыць",
  "import.remove": "Выдаліць чат",
  "import.remove.title": "Выдаліць гэты чат?",
  "import.remove.text": "Яна выдаляецца з гэтай прылады і з іншых вашых прылад. Ваш файл экспарту не змяняецца.",
  "import.remove.confirm": "Выдаліць",
  "import.how.title": "Як экспартаваць",
  "import.how.whatsapp": "У WhatsApp адкрыйце чат і выберыце Экспартаваць чат. Выберыце Уключыць медыя, каб перанесці фота і галасавыя паведамленні, потым захавайце файл.",
  "import.how.telegram": "У Telegram Desktop выберыце Экспартаваць гісторыю чата і абярыце JSON. Затым абярыце гэты файл тут.",
  "privacy.messagesQuestion": "Хто можа пісаць вам",
  "privacy.messagesNote": "Калі чалавек не можа вам пісаць, ён атрымлівае паведамленне пра гэта, калі спрабуе пачаць чат.",
  "privacy.noMessagesSub": "Ніхто не можа пачаць з вамі чат",
  "backup.sub": "Захоўвайце паведамленні ў файле, які адкрывае толькі ваша парольная фраза",
  "backup.saveTitle": "Захаваць рэзервовую копію",
  "backup.saveBody": "Parley запісвае ў адзін файл паведамленні, якія прачытаў гэты браўзер, і шыфруе яго вашай парольнай фразай. Parley файл не захоўвае. Калі вы страціце парольную фразу, рэзервовую копію нельга будзе адкрыць.",
  "backup.passphrase": "Парольная фраза",
  "backup.again": "Увядзіце яшчэ раз",
  "backup.save": "Захаваць копію",
  "backup.saving": "Стварэнне рэзервовай копіі…",
  "backup.saved_one": "Рэзервовая копія захавана: {count} паведамленне.",
  "backup.saved_other": "Рэзервовая копія захавана: {count} паведамленняў.",
  "backup.saved_few": "Рэзервовая копія захавана: {count} паведамленні.",
  "backup.saved_many": "Рэзервовая копія захавана: {count} паведамленняў.",
  "backup.restoreTitle": "Аднавіць з рэзервовай копіі",
  "backup.restoreBody": "Абярыце файл рэзервовай копіі і ўвядзіце яго парольную фразу. Паведамленні вернуцца ў гэты браўзер, і старонка перазагрузіцца.",
  "backup.file": "Файл рэзервовай копіі",
  "backup.restore": "Аднавіць",
  "backup.restoring": "Аднаўленне…",
  "backup.restored_one": "Адноўлена {count} паведамленне. Перазагрузка…",
  "backup.restored_other": "Адноўлена {count} паведамленняў. Перазагрузка…",
  "backup.restored_few": "Адноўлена {count} паведамленні. Перазагрузка…",
  "backup.restored_many": "Адноўлена {count} паведамленняў. Перазагрузка…",
  "section.chatBackup": "Рэзервовая копія чатаў",
  "chatBackup.row": "Рэзервовая копія чатаў",
  "chatBackup.rowOff": "Выключана",
  "chatBackup.rowLast": "Апошняя копія: {when}",
  "chatBackup.rowNone": "Уключана, першая копія яшчэ не гатовая",
  "chatBackup.offTitle": "Зрабіце рэзервовую копію чатаў",
  "chatBackup.offBody": "Вярніце свае паведамленні, калі згубіце тэлефон або змяніце яго, і іншая прылада не спатрэбіцца. Рэзервовую копію можа адкрыць толькі ваш ключ аднаўлення або ключ доступу. Parley гэтага зрабіць не можа.",
  "chatBackup.turnOn": "Уключыць рэзервовую копію",
  "chatBackup.onTitle": "Вашы чаты захаваны ў рэзервовай копіі",
  "chatBackup.noneYetTitle": "Рэзервовая копія ўключана",
  "chatBackup.noneYet": "Першая копія яшчэ не гатовая.",
  "chatBackup.lastBackup": "Апошняя копія",
  "chatBackup.size": "Памер",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Створана на гэтай прыладзе",
  "chatBackup.madeOn": "Створана на прыладзе {device}",
  "chatBackup.otherDevice": "Вашы копіі стварае {device}. Зрабіце копію зараз, каб надалей рабіць іх на гэтай прыладзе.",
  "chatBackup.deviceGone": "Прылада, якая стварала вашы копіі, выйшла з уліковага запісу. Зрабіце копію зараз, каб працягнуць з гэтай прылады.",
  "chatBackup.olderOnServer": "Сервер Parley паказвае больш старую копію, чым апошняя, створаная на гэтай прыладзе, таму зараз трэба зрабіць новую.",
  "chatBackup.backUpNow": "Зрабіць копію зараз",
  "chatBackup.preparing": "Шыфруем вашы паведамленні…",
  "chatBackup.backingUp": "Капіраванне… {percent}",
  "chatBackup.sent": "Адпраўлена {size}, са скразным шыфраваннем",
  "chatBackup.finishing": "Завяршаем…",
  "chatBackup.doneToast": "Рэзервовая копія вашых чатаў гатова.",
  "chatBackup.settings": "Рэзервовае капіраванне",
  "chatBackup.frequency": "Рабіць копію аўтаматычна",
  "chatBackup.daily": "Штодня",
  "chatBackup.dailySub": "Раз на дзень, пакуль Parley адкрыты",
  "chatBackup.weekly": "Штотыдзень",
  "chatBackup.weeklySub": "Раз на тыдзень, пакуль Parley адкрыты",
  "chatBackup.monthly": "Штомесяц",
  "chatBackup.monthlySub": "Раз на месяц, пакуль Parley адкрыты",
  "chatBackup.off": "Выключана",
  "chatBackup.offSub": "Толькі калі вы націснеце «Зрабіць копію зараз»",
  "chatBackup.videos": "Уключаць відэа",
  "chatBackup.videosOn": "Відэа прайграюцца на новым тэлефоне",
  "chatBackup.videosOff": "Відэа застаюцца заблакаванымі на новым тэлефоне",
  "chatBackup.wifi": "Рабіць копію толькі праз Wi-Fi",
  "chatBackup.wifiOn": "Аўтаматычныя копіі чакаюць Wi-Fi",
  "chatBackup.wifiOff": "Аўтаматычныя копіі выкарыстоўваюць і мабільны інтэрнэт",
  "chatBackup.settingsNote": "Копія змяшчае тэкст вашых паведамленняў і ключы да фота, відэа і дакументаў. Самі файлы застаюцца на серверы Parley зашыфраванымі, таму копія атрымліваецца невялікай.",
  "chatBackup.protection": "Скразное шыфраванне",
  "chatBackup.byKey": "Абаронена ключом аднаўлення",
  "chatBackup.byKeySub": "Яе адкрывае ваш 64-значны ключ",
  "chatBackup.byPasskey": "Абаронена ключом доступу",
  "chatBackup.byPasskeySub": "Яе адкрывае адбітак пальца, твар або блакіроўка экрана",
  "chatBackup.protectionNote": "Parley не можа адкрыць вашу копію або скінуць яе ключ. Без ключа аднаўлення або ключа доступу копію нельга аднавіць.",
  "chatBackup.changeTitle": "Змяніць абарону",
  "chatBackup.changeKey": "Змяніць ключ аднаўлення",
  "chatBackup.changeKeySub": "Атрымайце новы ключ. Стары перастане працаваць.",
  "chatBackup.usePasskey": "Замест гэтага выкарыстаць ключ доступу",
  "chatBackup.usePasskeySub": "Разблакіроўвайце яе адбіткам пальца, тварам або блакіроўкай экрана",
  "chatBackup.useKey": "Замест гэтага выкарыстаць ключ аднаўлення",
  "chatBackup.useKeySub": "64-значны ключ, які працуе на любым тэлефоне",
  "chatBackup.changeNote": "Ваша копія адразу шыфруецца нанова. Старая абарона перастане працаваць, калі гэта скончыцца.",
  "chatBackup.restoreRow": "Аднавіць з копіі",
  "chatBackup.restoreRowSub": "Вярнуць на гэтую прыладу паведамленні з вашай копіі",
  "chatBackup.fileGroup": "Файл копіі",
  "chatBackup.fileRow": "Файл копіі",
  "chatBackup.turnOff": "Выключыць рэзервовую копію",
  "chatBackup.turnOffSub": "Выдаляе вашу копію з сервера Parley",
  "chatBackup.turnOffTitle": "Выключыць рэзервовую копію чатаў?",
  "chatBackup.turnOffBody": "Ваша копія зараз выдаляецца з сервера Parley. Паведамленні на вашых прыладах застаюцца.",
  "chatBackup.turnOffAction": "Выключыць",
  "chatBackup.turnedOff": "Рэзервовая копія чатаў выключана. Вашу копію выдалена.",
  "chatBackup.protectTitle": "Абараніце сваю копію",
  "chatBackup.protectBody": "Выберыце, што адкрывае вашу копію. Parley не можа яе адкрыць і не можа скінуць замест вас.",
  "chatBackup.passkeyOption": "Ключ доступу",
  "chatBackup.passkeyOptionSub": "Адбітак пальца, твар або блакіроўка экрана. Лепш за ўсё, калі вашы ключы доступу пераходзяць з вамі на новы тэлефон.",
  "chatBackup.passkeyNo": "Гэты браўзер не можа заблакіраваць копію ключом доступу.",
  "chatBackup.keyOption": "64-значны ключ аднаўлення",
  "chatBackup.keyOptionSub": "Запішыце яго або захоўвайце ў менеджары пароляў. Працуе на любым тэлефоне.",
  "chatBackup.recommended": "Рэкамендуем",
  "chatBackup.continue": "Працягнуць",
  "chatBackup.keyTitle": "Ваш ключ аднаўлення",
  "chatBackup.keyBody": "Запішыце яго або захавайце ў надзейным месцы, асобна ад гэтага тэлефона. Ён спатрэбіцца, каб аднавіць вашы чаты, а Parley не можа паказаць яго зноў.",
  "chatBackup.keyAria": "Ключ аднаўлення, 16 груп па 4 лічбы",
  "chatBackup.copy": "Скапіяваць",
  "chatBackup.copied": "Ключ скапіяваны. Устаўце яго ў надзейнае месца.",
  "chatBackup.download": "Захаваць як файл",
  "chatBackup.saved": "Я захаваў(-ла)",
  "chatBackup.group": "Група {n}",
  "chatBackup.groupDigits": "Група {n}: {digits}",
  "chatBackup.confirmTitle": "Пацвердзіце ключ",
  "chatBackup.confirmBody": "Увядзіце групы {a} і {b} вашага ключа аднаўлення, каб пераканацца, што ключ у вас.",
  "chatBackup.confirmWrong": "Гэта не супадае з вашым ключом. Праверце гэтыя дзве групы і паспрабуйце яшчэ раз.",
  "chatBackup.showAgain": "Паказаць ключ",
  "chatBackup.confirm": "Уключыць рэзервовую копію",
  "chatBackup.confirmChange": "Выкарыстаць новы ключ",
  "chatBackup.passkeyWaiting": "Выкарыстайце ключ доступу, каб заблакіраваць копію…",
  "chatBackup.passkeyName": "Рэзервовая копія чатаў",
  "chatBackup.keyFileTitle": "Рэзервовая копія чатаў Parley: ключ аднаўлення для @{handle}",
  "chatBackup.keyFileNote": "Захоўвайце гэта ў надзейным месцы, асобна ад тэлефона. Ключ адкрывае рэзервовую копію вашых чатаў, а Parley не можа яго скінуць.",
  "chatBackup.restoreTitle": "Аднавіць чаты",
  "chatBackup.restoreFrom": "Копія ад {when}",
  "chatBackup.restoreSize": "{size}, створана на прыладзе {device}",
  "chatBackup.restoreBody": "Увядзіце ключ аднаўлення, які вы захавалі, калі ўключалі рэзервовую копію.",
  "chatBackup.restorePasskeyBody": "Гэта копія заблакіравана ключом доступу. Выкарыстайце яго, каб аднавіць чаты.",
  "chatBackup.keyLabel": "Ключ аднаўлення",
  "chatBackup.keyPlaceholder": "64 лічбы",
  "chatBackup.keyCount": "{count} з 64 лічбаў",
  "chatBackup.restore": "Аднавіць",
  "chatBackup.restorePasskey": "Аднавіць з ключом доступу",
  "chatBackup.notNow": "Не зараз",
  "chatBackup.checking": "Правяраем ваш ключ…",
  "chatBackup.downloading": "{got} з {total}",
  "chatBackup.restoring": "Аднаўленне… {percent}",
  "chatBackup.restoredTitle": "Чаты адноўлены",
  "chatBackup.restored_one": "З вашай копіі вярнулася {count} паведамленне.",
  "chatBackup.restored_other": "З вашай копіі вярнулася {count} паведамлення.",
  "chatBackup.restored_few": "З вашай копіі вярнулася {count} паведамленні.",
  "chatBackup.restored_many": "З вашай копіі вярнулася {count} паведамленняў.",
  "chatBackup.restoredNone": "Усё з вашай копіі ўжо было на гэтай прыладзе.",
  "chatBackup.restoredNote": "Паведамленне, якое прыйшло пасля {when}, паказвае «Чакаем гэтага паведамлення», пакуль вы не націснеце «Запытаць зноў», каб тэлефон адпраўшчыка адправіў яго яшчэ раз.",
  "chatBackup.close": "Гатова",
  "chatBackup.unlockTitle": "Рабіць копію з гэтай прылады",
  "chatBackup.unlockBody": "Увядзіце ключ аднаўлення адзін раз, каб гэта прылада магла рабіць вашы копіі.",
  "chatBackup.unlockPasskeyBody": "Выкарыстайце ключ доступу адзін раз, каб гэта прылада магла рабіць вашы копіі.",
  "chatBackup.unlock": "Працягнуць",
  "chatBackup.unlockPasskey": "Выкарыстаць ключ доступу",
  "chatBackup.offerOther": "Вы таксама можаце дазволіць гэтую прыладу на тэлефоне або камп’ютары, дзе вы ўвайшлі.",
  "back": "Назад да налад",
  "title": "Налады",
  "section.account": "Уліковы запіс",
  "section.privacy": "Прыватнасць",
  "section.devices": "Звязаныя прылады",
  "section.chats": "Чаты",
  "section.notifications": "Апавяшчэнні",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "Даступнасць",
  "section.storage": "Вашы дадзеныя",
  "section.help": "Даведка і пра праграму",
  "section.notFound": "Не знойдзена",
  "section.missing": "Такой старонкі налад няма.",
  "appearance.theme": "Тэма",
  "appearance.themeLight": "Светлая",
  "appearance.themeDark": "Цёмная",
  "appearance.languageHint": "Меню і надпісы змяняюцца адразу. Паведамленні застаюцца на той мове, на якой былі напісаны.",
  "home.aboutEmpty": "Дадайце радок пра сябе",
  "home.accountSub": "Фота, імя, імя карыстальніка, нумар, пароль, вашы дадзеныя",
  "home.privacySub": "Апошні раз у сетцы, фота, радок пра сябе, групы, статус, адзнакі прачытання, заблакаваныя людзі",
  "home.devicesSub": "Дзе вы ўвайшлі, звязаць новую прыладу",
  "home.chatsSub": "Новыя чаты, архіў, медыя, заблакаваныя чаты",
  "home.notificationsSub": "Паведамленні, групы, выклікі, мелодыя паведамленняў",
  "home.accessibilitySub": "Рух, памер тэксту, кантраст",
  "home.helpSub": "Пытанні, спалучэнні клавіш, што Parley пакуль не ўмее",
  "home.signOut": "Выйсці",
  "home.signingOut": "Выхад…",
  "home.signOutTitle": "Выйсці з Parley?",
  "home.signOutBody": "Гэты браўзер забудзе вашы чаты і ключы. Увайсці зноў можна ў любы час.",
  "home.signOutAction": "Выйсці",
  "home.signedInAs": "Вы ўвайшлі як {handle}",
  "account.photoUpdated": "Фота профілю абноўлена",
  "account.photoRemoved": "Фота профілю выдалена",
  "account.name": "Імя",
  "account.about": "Пра сябе",
  "account.saveProfile": "Захаваць профіль",
  "account.profileSaved": "Профіль захаваны",
  "account.saving": "Захаванне…",
  "profile.editName": "Змяніць імя",
  "profile.editAbout": "Змяніць радок пра сябе",
  "profile.addAbout": "Дадайце радок пра сябе",
  "profile.hint": "Націсніце на імя, радок або банер, каб іх змяніць.",
  "profile.bannerUpdated": "Банер абноўлены",
  "profile.bannerRemoved": "Банер выдалены",
  "qr.open": "QR-код",
  "qr.title": "QR-код",
  "qr.mine": "Мой код",
  "qr.scan": "Сканаваць код",
  "qr.contact": "Кантакт Parley",
  "qr.codeLabel": "QR-код, каб напісаць {name} у Parley",
  "qr.private": "Ваш QR-код прыватны. Любы, з кім вы ім падзеліцеся, можа адсканіраваць яго і напісаць вам, нават калі пісаць вам могуць толькі вашы кантакты.",
  "qr.copyLink": "Скапіяваць спасылку",
  "qr.copied": "Спасылка скапіявана",
  "qr.shareText": "Напішыце {name} у Parley",
  "qr.reset": "Скінуць QR-код",
  "qr.resetTitle": "Скінуць ваш QR-код?",
  "qr.resetBody": "Ваш цяперашні QR-код і спасылка перастануць працаваць. Усім, у каго яны ёсць, спатрэбіцца ваш новы код.",
  "qr.resetAction": "Скінуць",
  "qr.resetDone": "QR-код скінуты",
  "qr.pointCamera": "Накіруйце камеру на QR-код Parley",
  "qr.scanHint": "Адсканіруйце чужы QR-код Parley, каб убачыць, чый ён, і напісаць гэтаму чалавеку.",
  "qr.fromPhoto": "Сканаваць з фота",
  "qr.scanAgain": "Сканаваць яшчэ раз",
  "qr.reading": "Чытаем фота…",
  "bump.open": "Стукнуць, каб падзяліцца",
  "bump.title": "Стукнуць, каб падзяліцца",
  "bump.listenTitle": "Сутыкніце тэлефоны",
  "bump.timeout": "Ніводны тэлефон не апынуўся досыць блізка",
  "bump.again": "Паспрабаваць яшчэ раз",
  "bump.noSound": "Гэты браўзер не можа дзяліцца гукам",
  "bump.micOff": "Дазвольце Parley доступ да мікрафона, каб стукаць",
  "bump.save": "Захаваць кантакт",
  "bump.notNow": "Не зараз",
  "bump.saved": "Захавана ў кантактах",
  "username.title": "Імя карыстальніка",
  "username.changed": "Цяпер ваша імя карыстальніка: {handle}",
  "username.wait": "Вы нядаўна змянілі імя карыстальніка. Змяніць яго зноў можна будзе {date}.",
  "username.invalid": "Выкарыстоўвайце ад 3 да 24 малых літар, лічбаў, кропак або падкрэсліванняў.",
  "username.rules": "Ад 3 да 24 малых літар, лічбаў, кропак або падкрэсліванняў. Змяняць можна раз на 14 дзён.",
  "username.change": "Змяніць імя карыстальніка",
  "phone.title": "Нумар тэлефона",
  "phone.placeholder": "Неабавязкова, напрыклад, +61 400 000 000",
  "phone.hint": "Людзі могуць знайсці вас па нумары, калі шукаюць у Parley. Ваш нумар ніколі не паказваецца ў выніках пошуку.",
  "phone.save": "Захаваць нумар",
  "phone.saved": "Нумар тэлефона захаваны",
  "phone.removed": "Нумар тэлефона выдалены",
  "password.title": "Пароль",
  "password.mismatch": "Новыя паролі не супадаюць.",
  "password.changed": "Пароль зменены. Іншыя прылады выйшлі з уліковага запісу.",
  "password.current": "Бягучы пароль",
  "password.newPlaceholder": "Новы пароль (не менш за {min} знакаў)",
  "password.new": "Новы пароль",
  "password.againPlaceholder": "Увядзіце новы пароль яшчэ раз",
  "password.confirm": "Пацвердзіце новы пароль",
  "password.changing": "Змяненне…",
  "password.change": "Змяніць пароль",
  "twoStep.title": "Двухэтапная праверка",
  "passkeys.title": "Ключы доступу",
  "passkeys.intro": "Уваходзьце з дапамогай адбітка пальца, твару або блакіроўкі экрана замест пароля.",
  "passkeys.none": "Ключоў доступу пакуль няма.",
  "passkeys.addedOn": "Дададзены {date}",
  "passkeys.lastUsed": "Апошні раз выкарыстоўваўся {date}",
  "passkeys.neverUsed": "Яшчэ не выкарыстоўваўся",
  "passkeys.namePlaceholder": "Назавіце гэты ключ доступу",
  "passkeys.add": "Дадаць ключ доступу",
  "passkeys.remove": "Выдаліць",
  "passkeys.removeTitle": "Выдаліць гэты ключ доступу?",
  "passkeys.removeText": "Увайсці з яго вы больш не зможаце.",
  "passkeys.removed": "Ключ доступу выдалены",
  "passkeys.added": "Ключ доступу дададзены",
  "passkeys.unsupported": "Гэты браўзер не можа выкарыстоўваць ключы доступу.",
  "passkeys.defaultName": "Ключ доступу",
  "twoStep.turnedOn": "Двухэтапная праверка ўключана",
  "twoStep.turnedOff": "Двухэтапная праверка выключана",
  "twoStep.checking": "Праверка…",
  "twoStep.onText": "Уключана. Для ўваходу патрэбны код з праграмы-аўтэнтыфікатара.",
  "twoStep.yourPassword": "Ваш пароль",
  "twoStep.passwordLabel": "Пароль для выключэння двухэтапнай праверкі",
  "twoStep.turnOff": "Выключыць",
  "twoStep.turnOffButton": "Выключыць двухэтапную праверку",
  "twoStep.setupText": "Дадайце гэты ключ у праграму-аўтэнтыфікатар, потым увядзіце шасцізначны код, які яна паказвае.",
  "twoStep.copyKey": "Скапіяваць ключ наладкі",
  "twoStep.keyCopied": "Ключ наладкі скапіяваны",
  "twoStep.codePlaceholder": "Шасцізначны код",
  "twoStep.codeLabel": "Код з вашай праграмы",
  "twoStep.turnOn": "Уключыць",
  "twoStep.offText": "Выключана. Дадайце другі этап, каб уваходзіць з новай прылады.",
  "twoStep.setUp": "Наладзіць",
  "recovery.title": "Код аднаўлення",
  "recovery.created": "Створаны новы код аднаўлення. Стары больш не працуе.",
  "recovery.text": "Выкарыстоўвайце гэты код з імем карыстальніка, каб скінуць забыты пароль. Стварэнне новага кода робіць стары недзейсным.",
  "recovery.passwordLabel": "Пароль для стварэння новага кода аднаўлення",
  "recovery.createCode": "Стварыць новы код",
  "recovery.createNew": "Стварыць новы код аднаўлення",
  "recovery.sheetTitle": "Ваш новы код аднаўлення",
  "recovery.sheetText": "Запішыце яго і захавайце ў надзейным месцы. Яго больш не пакажуць.",
  "recovery.saved": "Я захаваў",
  "data.download": "Спампаваць мае дадзеныя",
  "data.downloadSub": "ZIP з вашымі чатамі, выклікамі, статусамі, наладамі і медыя",
  "deleteAccount.row": "Выдаліць уліковы запіс",
  "deleteAccount.rowSub": "Выдаляе ваш профіль, чаты, якія вы пачалі, і вашы дадзеныя",
  "deleteAccount.title": "Выдаліць ваш уліковы запіс?",
  "deleteAccount.body": "Гэта нельга адмяніць. Вы выходзіце з усіх груп, вашы паведамленні выдаляюцца з чатаў, а вашы кантакты на вашым месцы бачаць «Выдалены ўліковы запіс».",
  "deleteAccount.name": "Выдалены ўліковы запіс",
  "deleteAccount.passwordLabel": "Пароль для выдалення ўліковага запісу",
  "deleteAccount.keep": "Захаваць уліковы запіс",
  "deleteAccount.deleting": "Выдаленне…",
  "visibility.everyone": "Усе",
  "visibility.contacts": "Мае кантакты",
  "visibility.nobody": "Ніхто",
  "privacy.lastSeen": "Апошні раз у сетцы",
  "privacy.lastSeenQuestion": "Хто можа бачыць, калі вы былі ў сетцы апошні раз",
  "privacy.lastSeenNote": "Калі выбраць «Ніхто», вы таксама не будзеце бачыць, калі іншыя людзі былі ў сетцы апошні раз.",
  "privacy.photo": "Фота профілю",
  "privacy.photoQuestion": "Хто можа бачыць ваша фота профілю",
  "privacy.about": "Пра сябе",
  "privacy.aboutQuestion": "Хто можа бачыць ваш радок пра сябе",
  "privacy.groups": "Групы",
  "privacy.groupsQuestion": "Хто можа дадаваць вас у групы",
  "privacy.groupsNote": "Тыя, хто не можа дадаць вас у групу, могуць замест гэтага даслаць вам спасылку для далучэння.",
  "privacy.calls": "Выклікі",
  "privacy.callFiltering": "Выклікі ад невядомых людзей",
  "privacy.callFilteringNote": "Выклікі ад вашых кантактаў заўсёды звоняць.",
  "privacy.filterNever": "Званіць як звычайна",
  "privacy.filterNeverSub": "Кожны, хто можа вам тэлефанаваць, дазвоніцца.",
  "privacy.filterAsk": "Пытацца, чаму тэлефануюць",
  "privacy.filterAskSub": "Перш чым выклік зазвоніць, абанент называе сябе і тлумачыць, чаму тэлефануе.",
  "privacy.silenceCalls": "Ігнараваць невядомых абанентаў",
  "privacy.silenceCallsSub": "Яны не звоняць і паказваюцца як прапушчаныя выклікі.",
  "privacy.protectIp": "Абараняць IP-адрас у выкліках",
  "privacy.protectIpSub": "Выклікі ідуць праз рэле Parley, таму ваш IP-адрас застаецца схаваным.",
  "privacy.cameraEffects": "Дазволіць эфекты камеры",
  "privacy.cameraEffectsSub": "Фільтры і фоны ў відэавыкліках.",
  "privacy.messages": "Паведамленні",
  "privacy.readReceipts": "Адзнакі прачытання",
  "privacy.readReceiptsSub": "Сінія галачкі, калі вы прачыталі паведамленне",
  "privacy.typing": "Індыкатар друку",
  "privacy.typingSub": "Дазволіць людзям бачыць, калі вы друкуеце",
  "privacy.blocked": "Заблакаваныя ({count})",
  "privacy.noneBlocked": "Ніхто не заблакаваны",
  "privacy.unknownPerson": "Невядомы чалавек",
  "privacy.unblocked": "Разблакавана",
  "devices.title": "Выкарыстоўвайце Parley ў іншым браўзеры",
  "devices.text": "Пакажыце тут код, адсканіруйце або ўвядзіце яго там, затым пацвердзіце. На новым браўзеры пароль не патрэбны.",
  "devices.signedIn": "Уваход выкананы",
  "devices.thisDevice": "{device} · гэта прылада",
  "devices.activeNow": "Актыўна зараз · з {since}",
  "devices.lastActive": "Апошняя актыўнасць {when} · з {since}",
  "devices.signOut": "Выйсці з прылады {device}",
  "devices.signedOut": "Вы выйшлі з той прылады",
  "devices.othersTitle": "Выйсці з іншых прылад?",
  "devices.othersBody": "Усюды, акрамя гэтай прылады, давядзецца ўвайсці зноў.",
  "devices.othersAction": "Выйсці з іншых",
  "devices.othersDone": "Іншыя прылады выйшлі",
  "devices.signOutAll": "Выйсці з усіх іншых прылад",
  "devices.label": "{browser} у {os}",
  "devices.browser": "Браўзер",
  "devices.unknownOs": "Невядомая прылада",
  "timer.off": "Выключана",
  "timer.offSub": "Паведамленні застаюцца, пакуль хто-небудзь іх не выдаліць",
  "timer.24h": "24 гадзіны",
  "timer.24hSub": "Паведамленні знікаюць праз суткі",
  "timer.7d": "7 дзён",
  "timer.7dSub": "Паведамленні знікаюць праз тыдзень",
  "timer.90d": "90 дзён",
  "timer.90dSub": "Паведамленні знікаюць праз тры месяцы",
  "chats.display": "Адлюстраванне",
  "chats.enterSends": "Enter адпраўляе",
  "chats.enterSendsSub": "На кампутары: Enter адпраўляе, Shift+Enter дадае радок",
  "chats.listOpensOn": "Спіс чатаў адкрываецца на",
  "chats.newChats": "Новыя чаты",
  "chats.timer": "Знікальныя паведамленні па змаўчанні",
  "chats.timerOffSub": "Выключана. Новыя чаты захоўваюць свае паведамленні",
  "chats.timerOn": "Новыя чаты пачынаюцца з {length}",
  "chats.timerOff": "Новыя чаты захоўваюць паведамленні",
  "chats.timerNote": "Кожны чат можа змяніць свой таймер на экране з інфармацыяй.",
  "chats.archive": "Архіў",
  "chats.keepArchived": "Захоўваць чаты ў архіве",
  "chats.keepArchivedOn": "Новыя паведамленні не вынімаюць іх з архіва",
  "chats.keepArchivedOff": "Новыя паведамленні вяртаюць іх у спіс",
  "chats.showUpdates": "Паказаць абнаўленні",
  "chats.showUpdatesOn": "Абнаўленні адлюстроўваюцца ў спісе чатаў",
  "chats.showUpdatesOff": "Абнаўленні схаваны са спісу чатаў",
  "chats.links": "Спасылкі",
  "chats.linkPreviews": "Папярэдні прагляд спасылак",
  "chats.linkPreviewsOn": "Карткі для вэб-спасылак у чатах",
  "chats.linkPreviewsOff": "Без картак, і нічога не загружаецца для спасылак, якія вы адпраўляеце",
  "chats.voiceTranscripts": "Расшыфроўкі галасавых паведамленняў",
  "chats.voiceTranscriptsOn": "Галасавыя паведамленні адпраўляюцца з тэкставай версіяй.",
  "chats.voiceTranscriptsOff": "Галасавыя паведамленні адпраўляюцца без тэкставай версіі.",
  "chats.voiceTranscriptsNote": "Chrome і Edge адпраўляюць аўдыё ў свой сэрвіс распазнавання маўлення. Іншыя браўзеры тэкст не адпраўляюць.",
  "chats.linkPreviewsNote": "Сервер Parley адзін раз загружае кожную спасылку, каб зрабіць яе картку.",
  "chats.history": "Гісторыя",
  "chats.clearAll": "Ачысціць усе чаты",
  "chats.clearAllSub": "Ачышчае кожны чат. Чаты застаюцца ў вашым спісе.",
  "chats.clearAllTitle": "Ачысціць усе чаты?",
  "chats.clearAllBody": "Кожнае паведамленне выдаляецца з вашых чатаў. Групы і кантакты застаюцца.",
  "chats.clearAllAction": "Ачысціць усе",
  "chats.cleared": "Усе чаты ачышчаны",
  "locked.count_one": "{count} чат, адкрываецца вашым PIN-кодам",
  "locked.count_other": "{count} чатаў, адкрываюцца вашым PIN-кодам",
  "locked.count_few": "{count} чаты, адкрываюцца вашым PIN-кодам",
  "locked.count_many": "{count} чатаў, адкрываюцца вашым PIN-кодам",
  "locked.none": "Зараз ніводзін чат не заблакаваны",
  "locked.start": "Каб пачаць, заблакуйце чат на экране інфармацыі пра яго",
  "locked.show": "Паказваць у спісе чатаў",
  "locked.showOn": "Радок уверсе Чатаў",
  "locked.showOff": "Адкрываць толькі адсюль",
  "locked.showLabel": "Паказваць заблакаваныя чаты ў спісе чатаў",
  "locked.changePin": "Змяніць PIN-код",
  "locked.changePinSub": "PIN-код, які адкрывае ўсе заблакаваныя чаты",
  "locked.turnOff": "Выключыць блакіроўку чатаў",
  "locked.turnOffSub": "Разблакуе ўсе чаты і забудзе PIN-код",
  "locked.note": "Блакіроўка чата хавае чаты з вашых экранаў, а іх апавяшчэнні не паказваюць ні імёнаў, ні тэксту. Заблакаваныя чаты абаронены скразным шыфраваннем, як і ўсе іншыя; PIN-код толькі хавае іх на гэтай прыладзе.",
  "locked.currentPin": "Увядзіце бягучы PIN-код",
  "locked.currentPinHint": "Той, які вы выкарыстоўваеце, каб адкрываць заблакаваныя чаты.",
  "locked.newPin": "Выберыце новы PIN-код",
  "locked.newPinHint": "Ад 4 да 6 лічбаў.",
  "locked.newPinAgain": "Увядзіце новы PIN-код яшчэ раз",
  "locked.pinChanged": "PIN-код зменены",
  "locked.turnOffHint": "Кожны заблакаваны чат вернецца ў Чаты, а PIN-код забудзецца.",
  "locked.turnedOff": "Блакіроўка чатаў выключана. Заблакаваныя чаты вярнуліся ў Чаты.",
  "notify.desktopOn": "Апавяшчэнні на кампутары ўключаны",
  "notify.stayOff": "Апавяшчэнні выключаны",
  "notify.pushOn": "Апавяшчэнні ўключаны для гэтага браўзера",
  "notify.pushOff": "Апавяшчэнні выключаны для гэтага браўзера",
  "notify.closedOn": "Уключаны для гэтага браўзера, нават калі Parley закрыты",
  "notify.closedOff": "Атрымліваць паведамленні і выклікі ў гэтым браўзеры, калі Parley закрыты",
  "notify.testAlert": "Адправіць тэставае апавяшчэнне",
  "notify.testAlertSub": "Адпраўляецца па аднаму на кожную вашу прыладу",
  "notify.testAlertOff": "Спачатку ўключыце апавяшчэнні вышэй",
  "notify.testAlertSend": "Адправіць",
  "notify.testSent": "Тэставае апавяшчэнне адпраўлена. Яно павінна прыйсці за некалькі секунд.",
  "notify.testNone": "Ні адна прылада яшчэ не настроена для апавяшчэнняў.",
  "notify.testBody": "Апавяшчэнні працуюць на гэтай прыладзе.",
  "notify.blocked": "Заблакавана ў наладах сайта вашага браўзера",
  "notify.closedUnsupported": "Гэты браўзер не можа паказваць апавяшчэнні, калі Parley закрыты",
  "notify.messages": "Паведамленні",
  "notify.messagesSub": "Новыя паведамленні ў асабістых чатах",
  "notify.groups": "Групы",
  "notify.groupsSub": "Новыя паведамленні ў групах і аб'явах",
  "notify.calls": "Выклікі",
  "notify.callsSub": "Уваходныя галасавыя і відэавыклікі",
  "clockOff": "Гадзіннік вашай прылады разыходзіцца з дакладным часам на {minutes} хв, таму часы на паведамленнях, якія вы адпраўляеце, могуць быць няправільнымі. Уключыце аўтаматычныя дату і час у наладах прылады.",
  "appLock.title": "Блакіроўка праграмы",
  "appLock.note": "Патрабуе PIN-код для адкрыцця Parley на гэтай прыладзе. Гэта не блакіроўка вашага тэлефона. Ён захоўваецца толькі на гэтай прыладзе і блакіруе экран; чаты застаюцца без змен.",
  "appLock.onSub": "Уключана. Parley просіць PIN-код пасля таго, як вас не было",
  "appLock.offSub": "Выключана. Parley адкрываецца без PIN-кода",
  "appLock.setTitle": "Уключыць блакіроўку праграмы",
  "appLock.turnOn": "Уключыць",
  "appLock.on": "Блакіроўка праграмы ўключана",
  "appLock.off": "Блакіроўка праграмы выключана",
  "appLock.change": "Змяніць PIN-код",
  "appLock.changeSub": "Выберыце новы PIN-код блакіроўкі праграмы",
  "appLock.changed": "PIN-код блакіроўкі праграмы зменены",
  "appLock.turnOff": "Выключыць блакіроўку праграмы",
  "appLock.offHint": "Каб выключыць, увядзіце PIN-код блакіроўкі праграмы",
  "appLock.after": "Блакіраваць праз",
  "appLock.now": "Адразу",
  "appLock.oneMinute": "1 хвіліна адсутнасці",
  "appLock.fiveMinutes": "5 хвілін адсутнасці",
  "appLock.newPin": "Новы PIN-код",
  "appLock.newPinHint": "Ад 4 да 6 лічбаў",
  "appLock.again": "Увядзіце яшчэ раз",
  "appLock.currentPin": "Бягучы PIN-код",
  "appLock.currentPinHint": "PIN-код, які вы выкарыстоўваеце зараз",
  "appLock.enter": "Увядзіце PIN-код",
  "appLock.lockedHint": "Ад 4 да 6 лічбаў",
  "appLock.lockedTitle": "Parley заблакаваны",
  "appLock.lockedSub": "Каб адкрыць, увядзіце PIN-код блакіроўкі праграмы",
  "appLock.unlock": "Разблакіраваць",
  "appLock.biometric": "Разблакіраваць адбіткам пальца або тварам",
  "appLock.useBiometric": "Выкарыстоўваць адбітак пальца або твар",
  "appLock.biometricReason": "Разблакіраваць Parley",
  "import.media.clear": "Ачысціць медыя",
  "import.media.clearTitle": "Выдаліць медыя з усіх вашых прылад?",
  "import.media.clearText": "Фота, відэа і файлы ў гэтай размове будуць выдалены з усіх вашых прылад. Паведамленні застануцца.",
  "import.media.clearConfirm": "Ачысціць медыя",
  "import.media.cleared": "Медыя выдалена",
  "chats.callLog": "Гісторыя выклікаў",
  "chats.fullQuality": "Адпраўляць фота ў поўнай якасці",
  "chats.fullQualitySub": "Фота захоўваюць памер і дэталі",
  "chats.callLogOff": "Гісторыя выклікаў захоўваецца, пакуль яе не выдаляць",
  "chats.callLogOn": "Запісы выклікаў выдаляюцца праз {length}",
  "chats.callLogNote": "Старыя выклікі выдаляюцца аўтаматычна.",
  "notify.reactions": "Рэакцыі",
  "notify.reactionsSub": "Калі хтосьці рэагуе на ваша паведамленне",
  "notify.previews": "Паказваць папярэдні прагляд",
  "notify.previewsSub": "Паказваць тэкст новых паведамленняў у апавяшчэнні",
  "notify.sounds": "Гук",
  "notify.soundsSub": "Гук з кожным апавяшчэннем",
  "notify.permGranted": "Уключана, пакуль Parley адкрыты ў іншай укладцы",
  "notify.permUnsupported": "Не падтрымліваецца ў гэтым браўзеры",
  "notify.permDefault": "Дазволіць апавяшчэнням паказвацца, калі вы ў іншым месцы",
  "notify.desktop": "Апавяшчэнні на кампутары",
  "notify.allow": "Дазволіць",
  "notify.on": "Уключана",
  "notify.off": "Выключана",
  "notify.closed": "Апавяшчэнні, калі Parley закрыты",
  "notify.sendFor": "Адпраўляць мне апавяшчэнні пра",
  "notify.tone": "Мелодыя паведамленняў",
  "notify.play": "Прайграць {tone}",
  "notify.toneOn": "Гучыць, калі прыходзіць паведамленне, пакуль Parley адкрыты, калі толькі гэты чат не на экране і не адключаны.",
  "notify.toneOff": "Гук выключаны, таму паведамленні прыходзяць ціха. Уключыце «Гук» вышэй, каб чуць гэту мелодыю.",
  "notify.footer": "Апавяшчэнні на кампутары паказваюцца, пакуль Parley адкрыты ў фонавай укладцы. Апавяшчэнні, калі Parley закрыты, наладжваюцца для кожнага браўзера. На iPhone і iPad спачатку дадайце Parley на галоўны экран, затым уключыце іх там.",
  "tone.glass": "Шкло",
  "tone.glassHint": "Два яркія пстрыкі",
  "tone.pop": "Поп",
  "tone.popHint": "Хуткі ўзыходзячы гук",
  "tone.chime": "Званочак",
  "tone.chimeHint": "Тры ўзыходзячыя ноты",
  "tone.drop": "Кропля",
  "tone.dropHint": "Падаючая кропля вады",
  "tone.silent": "Бязгучна",
  "tone.silentHint": "Гуку няма",
  "storage.saved": "Захавана для вашага ўліковага запісу",
  "storage.chats": "Чаты",
  "storage.texts": "Тэкставыя паведамленні",
  "storage.media": "Фота, галасавыя паведамленні і стыкеры",
  "storage.documents": "Дакументы",
  "storage.none": "Няма",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Статусы",
  "storage.statusesValue": "{mine} вашых · {others} ад іншых",
  "storage.calls": "Запісы ў журнале выклікаў",
  "storage.note": "Чаты захоўваюцца на серверы Parley, таму іх бачаць усе прылады, на якіх вы ўвайшлі.",
  "storage.sent": "Адпраўлена",
  "storage.received": "Атрымана",
  "storage.mediaSent": "Адпраўленыя фота, відэа, галасавыя паведамленні і файлы",
  "storage.mediaReceived": "Атрыманыя фота, відэа, галасавыя паведамленні і файлы",
  "storage.lessData": "Выкарыстоўваць менш трафіку для выклікаў",
  "storage.lessDataOn": "Ніжэйшая якасць, менш трафіку",
  "storage.lessDataOff": "Поўная якасць",
  "storage.lessDataNote": "Зніжае якасць выклікаў, каб яны выкарыстоўвалі менш мабільнага інтэрнэту.",
  "storage.usage": "Выкарыстанне сеткі",
  "storage.usageNote": "Лічыцца з {date}. Выклікі не ўключаны.",
  "storage.resetUsage": "Скінуць статыстыку",
  "storage.power": "Эканомія энергіі",
  "storage.powerOff": "Выключана",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Аўтаматычна",
  "storage.powerNote": "Спыняе большасць анімацый і малюнкаў, каб Parley расходаваў менш зараду батарэі.",
  "storage.powerAutoNote": "Уключаецца сама, калі зарад батарэі ніжэй за {percent} і прылада не зараджаецца.",
  "storage.powerAutoNow": "Уключана зараз: зарад батарэі {percent}.",
  "storage.powerAutoUnknown": "Гэты браўзер не паказвае зарад батарэі, таму тут «Аўтаматычна» застаецца выключаным.",
  "a11y.motion": "Рух і кантраст",
  "a11y.reduceMotion": "Паменшыць рух",
  "a11y.reduceMotionSub": "Выключыць большасць анімацый",
  "a11y.highContrast": "Высокі кантраст",
  "a11y.highContrastSub": "Мацнейшыя межы і тэкст",
  "a11y.textSize": "Памер тэксту",
  "a11y.sizeDefault": "Стандартны",
  "a11y.sizeLarger": "Большы",
  "a11y.sizeLargest": "Самы вялікі",
  "a11y.textNote": "Тэкст павялічваецца па ўсёй праграме.",
  "help.setupSub": "Ваша імя і фота, чаты для імпарту і апавяшчэнні",
  "help.shortcutsSub": "Пошук, новы чат, архіў, адпраўка",
  "help.questions": "Частыя пытанні",
  "help.q1": "Як знайсці чалавека?",
  "help.a1": "Націсніце кнопку напісання ў Чатах і шукайце па імені, імені карыстальніка або нумары тэлефона. Чалавек з'явіцца, толькі калі ў яго ёсць уліковы запіс Parley.",
  "help.q2": "Як стварыць групу?",
  "help.a2": "Націсніце кнопку напісання, абярыце «Новая група», выберыце людзей, затым дайце групе назву.",
  "help.q3": "Што такое суполкі?",
  "help.a3": "Суполка мае канал аб'яў, у які пішуць толькі яе адміністратары, і любыя групы, якія створаны яе ўдзельнікамі. Далучыцца да суполкі можна ў раздзеле «Суполкі».",
  "help.q4": "Як працуюць запланаваныя выклікі?",
  "help.a4": "Адкрыйце «Выклікі» і націсніце «Запланаваць» або націсніце «Запланаваць» у інфармацыі пра чалавека. Выберыце, з кім, дзень і час. Parley нагадае вам за пяць хвілін, а выклік пачынаецца з яго карткі ў раздзеле «Найбліжэйшыя».",
  "help.q5": "Як працуюць групавыя выклікі?",
  "help.a5": "Націсніце кнопку выкліку ў групе. Галасавы або відэавыклік тэлефануе ўсім вольным удзельнікам групы; галасавы чат нікому не тэлефануе, і іншыя далучаюцца, калі захочуць. Любы ўдзельнік групы можа далучыцца да выкліку, які ідзе, праз банер уверсе чата. Да 64 чалавек.",
  "help.q6": "Як схаваць чат?",
  "help.a6": "Адкрыйце яго экран інфармацыі і ўключыце «Блакіроўку чата». Ён пяройдзе ў «Заблакаваныя чаты» ўверсе спісу, якія адкрываюцца вашым PIN-кодам.",
  "help.version": "Parley {version}", // en
  "home.pick": "Абярыце раздзел, каб паглядзець і змяніць яго налады.",
  "chats.theme": "Тэма чата",
  "wallpaper.plain": "Аднатонная",
  "wallpaper.photo": "Ваша фота",
  "wallpaper.upload": "Загрузіць фота",
  "wallpaper.change": "Змяніць фота",
  "wallpaper.uploading": "Загрузка фота…",
  "wallpaper.photoSet": "Фота ўсталявана як тэма чата",
  "wallpaper.photoRemoved": "Фота выдалена",
  "wallpaper.remove": "Выдаліць фота",
  "privacy.seen": "Што бачаць іншыя",
  "privacy.seenNote": "«Мае кантакты» — гэта людзі, з якімі вы перапісваліся або размаўлялі.",
  "privacy.everyoneSub": "Кожны ў Parley",
  "privacy.contactsSub": "Людзі, з якімі вы пісалі або тэлефанавалі",
  "privacy.hiddenSub": "Схавана ад усіх",
  "privacy.noAddSub": "Ніхто не можа дадаць вас",
  "privacy.photoNote": "Людзі, якія не бачаць вашага фота, бачаць вашыя ініцыялы.",
  "privacy.blockedTitle": "Заблакаваныя",
  "privacy.blockedNote": "Заблакаваныя людзі не могуць пісаць вам, званіць вам і бачыць ваш профіль.",
  "privacy.howToBlock": "Каб заблакаваць чалавека, адкрыйце інфармацыю пра яго чат.",
  "privacy.unblock": "Разблакаваць",
  "privacy.unblockName": "Разблакаваць {name}",
  "notify.style": "Стыль апавяшчэнняў",
  "home.invite": "Запрасіць сябра",
  "home.inviteSub": "Адправіць каму-небудзь спасылку на Parley",
  "home.inviteText": "Далучайцеся да мяне ў Parley",
  "help.feedbackSub": "Раскажыце камандзе, што працуе, а што не",
  "help.privacy": "Палітыка прыватнасці",
  "help.privacySub": "Як Parley апрацоўвае вашыя даныя",
  "section.manageStorage": "Кіраванне сховішчам",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Калі выключана, фота памяншаюцца перад адпраўкай.",
  "storage.device": "На гэтай прыладзе",
  "storage.manage": "Кіраванне сховішчам",
  "storage.manageSub": "{size} медыя на гэтай прыладзе",
  "storage.manageSubNone": "На гэтай прыладзе пакуль няма захаваных медыя",
  "storage.network": "Сетка",
  "autoDownload.title": "Аўтазагрузка медыя",
  "autoDownload.mobile": "Пры мабільным інтэрнэце",
  "autoDownload.wifi": "Пры падключэнні да Wi-Fi",
  "autoDownload.none": "Без медыя",
  "autoDownload.all": "Усе медыя",
  "autoDownload.photos": "Фота",
  "autoDownload.audio": "Аўдыё",
  "autoDownload.videos": "Відэа",
  "autoDownload.documents": "Дакументы",
  "autoDownload.audioSub": "Галасавыя паведамленні і аўдыёфайлы",
  "autoDownload.documentsSub": "Захоўваюцца на гэтай прыладзе, таму адкрываюцца адразу",
  "autoDownload.note": "Вашы ўласныя медыя паказваюцца заўсёды. Камп’ютары заўсёды лічацца падключанымі да Wi-Fi.",
  "autoDownload.sheetNote": "Тое, што адзначана, загружаецца само ў гэтай сетцы. Усё астатняе чакае націску.",
  "quality.title": "Якасць загрузкі медыя",
  "quality.row": "Фота і відэа",
  "quality.standard": "Стандартная якасць",
  "quality.standardSub": "Меншыя па памеры і хутчэйшыя для адпраўкі, лепш за ўсё для мабільнага інтэрнэту",
  "quality.hd": "Якасць HD",
  "quality.hdSub": "Выразней, але памер прыкладна ў чатыры разы большы",
  "quality.note": "Кожнае фота і відэа ўсё роўна можна адправіць у іншай якасці: націсніце HD перад адпраўкай.",
  "manage.onDevice": "Медыя на гэтай прыладзе",
  "manage.legendMedia": "Медыя",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Сховішча, якое гэты браўзер дае Parley: {media} медыя, {other} іншых даных, {free} вольна",
  "manage.honest": "Выдаленне тут вызваляе месца толькі на гэтай прыладзе. Файлы загружаюцца зноў, калі вы іх адкрываеце.",
  "manage.review": "Прагледзець і выдаліць элементы",
  "manage.large": "Больш за 5 МБ",
  "manage.chats": "Чаты",
  "manage.statuses": "Абнаўленні статусаў",
  "manage.other": "Other media",
  "manage.otherSub": "З чатаў, якія гэты браўзер не адкрываў апошнім часам",
  "manage.count_one": "{count} файл · {size}",
  "manage.count_other": "{count} файла · {size}",
  "manage.count_few": "{count} файлы · {size}",
  "manage.count_many": "{count} файлаў · {size}",
  "manage.files_one": "{count} файл",
  "manage.files_other": "{count} файла",
  "manage.files_few": "{count} файлы",
  "manage.files_many": "{count} файлаў",
  "manage.emptyTitle": "Тут пакуль нічога няма",
  "manage.emptyText": "Медыя, якія вы адкрываеце, захоўваюцца на гэтай прыладзе, таму ніколі не загружаюцца двойчы.",
  "manage.sort": "Сартаванне",
  "manage.largest": "Найбольшыя",
  "manage.newest": "Найноўшыя",
  "manage.selectAll": "Выбраць усе",
  "manage.selectNone": "Зняць выбар",
  "manage.selected_one": "Выбрана: {count} · {size}",
  "manage.selected_other": "Выбрана: {count} · {size}",
  "manage.selected_few": "Выбрана: {count} · {size}",
  "manage.selected_many": "Выбрана: {count} · {size}",
  "manage.delete": "Выдаліць з гэтай прылады",
  "manage.deleteTitle_one": "Выдаліць {count} файл з гэтай прылады?",
  "manage.deleteTitle_other": "Выдаліць {count} файла з гэтай прылады?",
  "manage.deleteTitle_few": "Выдаліць {count} файлы з гэтай прылады?",
  "manage.deleteTitle_many": "Выдаліць {count} файлаў з гэтай прылады?",
  "manage.deleteBody": "Яны застаюцца ў чаце. Яны загружаюцца зноў з сервера Parley, калі вы іх адкрываеце.",
  "manage.freeUp": "Вызваліць месца",
  "manage.freeUpTitle": "Вызваліць {size}?",
  "manage.freeUpBody": "Паведамленні застаюцца. Фота, відэа, галасавыя паведамленні і дакументы гэтага чата выдаляюцца з прылады і загружаюцца зноў, калі вы іх адкрываеце.",
  "manage.freed": "Вызвалена {size}",
  "manage.pick": "Выбраць {name}",
  "manage.chatEmpty": "З гэтага чата на прыладзе нічога няма",
  "manage.back": "Назад да «Кіравання сховішчам»",
  "manage.file": "Файл",
  "section.payments": "Плацяжы",
  "home.paymentsSub": "Ваш UPI ID для запытаў на аплату",
  "payments.yourId": "Ваш UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Увядзіце UPI ID у выглядзе name@bank.",
  "payments.nameLabel": "Імя, якое бачаць плацельшчыкі",
  "payments.sealedNote": "Зашыфравана для вашых уласных прылад. Іншыя бачаць гэта толькі на картках аплаты, якія вы ім адпраўляеце.",
  "payments.saved": "UPI ID захаваны",
  "payments.cantSave": "Гэта прылада пакуль не можа яго захаваць. Адкрыйце Parley на адной з іншых вашых прылад і паспрабуйце яшчэ раз.",
  "payments.emptyTitle": "Дадайце свой UPI ID",
  "payments.emptyBody": "Каб людзі маглі плаціць вам з запыту на аплату ў сваёй праграме UPI. Ён зашыфраваны для вашых прылад; іншыя бачаць яго толькі на картках, якія вы ім адпраўляеце.",
  "payments.add": "Дадаць UPI ID",
  "payments.change": "Змяніць UPI ID",
  "payments.shownAs": "Паказваецца як {name}",
  "payments.idNote": "Запыты на аплату, якія вы адпраўляеце, змяшчаюць гэты UPI ID, зашыфраваны ў картцы.",
  "payments.showQr": "Паказаць мой QR-код UPI",
  "payments.showQrSub": "Код, які любы можа адсканіраваць, каб заплаціць вам",
  "payments.qrLabel": "QR-код UPI для аплаты {name}",
  "payments.qrScan": "Адсканіруйце ў любой праграме UPI, каб заплаціць",
  "payments.remove": "Выдаліць UPI ID",
  "payments.removeTitle": "Выдаліць ваш UPI ID?",
  "payments.removeBody": "Ён выдаляецца з усіх вашых прылад. Карткі, якія вы ўжо адправілі, захоўваюць UPI ID, які на іх ёсць.",
  "payments.lockedTitle": "Захавана на вашых іншых прыладах",
  "payments.lockedSub": "Зашыфравана так, што прачытаць яго могуць толькі вашы прылады",
  "payments.lockedNote": "Ён з’явіцца тут, калі адна з вашых іншых прылад з адкрытым Parley адправіць гэтай прыладзе ключ.",
  "payments.lockedForm": "Ваш захаваны UPI ID зашыфраваны для іншых вашых прылад і пакуль не можа быць прачытаны тут. Адкрыйце на адной з іх Parley або ўвядзіце яго тут.",
  "payments.howTitle": "Як працуюць плацяжы",
  "payments.how1": "«Далучыць → Плацёж» у чаце просіць некага заплаціць вам, дзеліць рахунак у групе або плаціць камусьці. «Заплаціць праз UPI» адкрывае ўласную праграму UPI плацельшчыка з ужо ўведзенай сумай; на камп’ютары паказваецца QR-код UPI для сканіравання.",
  "payments.how2": "Parley не пераводзіць грошы і не бачыць плацяжоў. «Я заплаціў(-ла)» і «Атрымана» — гэта тое, што людзі самі націскаюць на картцы, таму праверце сваю праграму UPI або банк, каб быць упэўненымі.",
  "payments.how3": "Карткі шыфруюцца скрозь: сервер ніколі не бачыць суму, нататку або чый-небудзь UPI ID.",
  "import.auto": "Кожны чат з файла імпартуецца адразу. Parley знаходзіць ваша імя ў кожным.",
  "import.source.whatsapp": "Выберыце экспартаваны файл .zip або .txt",
  "import.source.telegram": "Выберыце экспартаваны файл result.json",
  "chatBackup.downloaded": "Спампавана",
  "chats.callLogKeep": "Захоўваць да выдалення",
  "chats.callLogKeepSub": "Выклікі застаюцца, пакуль вы іх не выдаліце.",
  "chats.callLogDay": "1 дзень",
  "chats.callLogDaySub": "Выклікі выдаляюцца праз дзень.",
  "chats.callLogWeek": "1 тыдзень",
  "chats.callLogWeekSub": "Выклікі выдаляюцца праз тыдзень.",
  "chats.callLogQuarter": "3 месяцы",
  "chats.callLogQuarterSub": "Выклікі выдаляюцца праз тры месяцы.",
  "data.downloadAction": "Спампаваць",
  "data.started": "Спампоўванне пачалося",
  "data.preparing": "Падрыхтоўка спампоўкі",
  "notify.status": "Статус",
  "notify.statusSub": "Апавяшчэнні, калі нехта згадвае вас у абнаўленні статусу",
  "notify.outgoingSound": "Гук для выходных паведамленняў",
  "notify.outgoingSoundSub": "Прайгравае тон чата, калі вы адпраўляеце паведамленне",
  "security.title": "Бяспека",
  "security.notify": "Апавяшчэнні бяспекі",
  "appearance.themeAuto": "Аўтаматычна",
  "appearance.themeNote": "«Аўтаматычна» адпавядае светламу або цёмнаму рэжыму вашага тэлефона.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Атрымлівайце апавяшчэнне на іншых прыладах, калі ў ваш уліковы запіс заходзяць з новага месца.",
  "security.alertTitle": "Новы ўваход у ваш уліковы запіс",
  "security.alertBody": "{device}. Калі гэта былі не вы, завяршыце гэты сеанс у Наладах → Звязаныя прылады.",
  "strict.group": "Строгі рэжым",
  "strict.title": "Строгі рэжым",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Для тых, каго могуць пераследаваць: журналістаў, актывістаў, публічных асоб або таго, каго цкуюць.",
  "strict.onNote": "Налады, якія ён змяніў, фіксуюцца, пакуль ён уключаны. Пасля выключэння яны вяртаюцца такімі, якімі былі.",
  "strict.held": "Гэта задае строгі рэжым. Выключыце яго, каб змяніць.",
  "strict.heldShort": "Выключана, пакуль уключаны строгі рэжым",
  "strict.askTitle": "Уключыць строгі рэжым?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Апавяшчэнні бяспекі застаюцца ўключанымі",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Уключыць",
  "strict.turnedOn": "Строгі рэжым уключаны",
  "strict.turnedOff": "Строгі рэжым выключаны. Вашы налады вернуты ў ранейшы стан.",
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

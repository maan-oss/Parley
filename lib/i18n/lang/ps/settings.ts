import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ps: Translation<typeof en> = {
  "import.contacts.title": "د فایل څخه اړیکې",
  "import.contacts.text": "د خپل تلیفون، iCloud یا Google Contacts څخه د اړیکو فایل (.vcf) وکاروئ۔",
  "import.contacts.choose": "د اړیکو فایل وټاکئ",
  "import.contacts.count_one": "{count} اړیکه چې شمېره ولري",
  "import.contacts.count_other": "{count} اړیکې چې شمېره ولري",
  "import.contacts.find": "په Parley کې ومومئ",
  "import.contacts.error": "دې فایل کې شمېره لرونکې اړیکې نشته۔",
  "import.row.title": "چتونه وارد کړئ",
  "import.row.sub": "له WhatsApp یا Telegram څخه چتونه راوړئ",
  "import.title": "وارد شوي چتونه",
  "import.empty.title": "هیڅ وارد شوی چت نشته",
  "import.empty.text": "هغه چاټونه چې تاسو یې وارد کوئ له پیل تر پایه کوډ شوي دي. دا په ټولو وسیلو کې ښکاري، او Parley نشي لوستلی.",
  "import.count_one": "{count} پیغام",
  "import.count_other": "{count} پیغامونه",
  "import.files_one": "{count} فایل",
  "import.files_other": "{count} فایلونه",
  "import.choose": "یوه فایل وټاکئ",
  "import.another": "بله فایل وټاکئ",
  "import.reading": "فایل لوستل کیږي…",
  "import.review.title": "وټاکئ چې څه وارد کړئ",
  "import.review.text": "هغه چتونه نښه کړئ چې وارد یې کوئ. بیا په هرې یوې کې خپل نوم وټاکئ.",
  "import.review.me": "کوم نوم ستاسو دی؟",
  "import.review.notSure": "ډاډه نه یم",
  "import.review.import_one": "{count} چت وارد کړئ",
  "import.review.import_other": "{count} چتونه وارد کړئ",
  "import.review.none": "یو چت وټاکئ",
  "import.saving": "وارد کیږي… {done} له {total}",
  "import.done.title": "چتونه وارد شول",
  "import.done.text": "دا اوس دلته دي، او د همغړۍ پر مهال نورو وسیلو ته رسیږي.",
  "import.missing_one": "{count} فایل په صادراتو کې نه و، نو نشي ښودل کیدی.",
  "import.missing_other": "{count} فایلونه په صادراتو کې نه وو، نو نشي ښودل کیدی.",
  "import.error.notExport": "دا د WhatsApp یا Telegram صادرات نه دی.",
  "import.error.read": "Parley دا فایل نشي لوستلی.",
  "import.viewer.note": "له پیل تر پایه کوډ شوي. Parley دا چاټونه نشي لوستلی، او دا په ټولو وسیلو کې ښکاري.",
  "import.syncing": "نورو وسیلو ته لیږل کیږي…",
  "import.media.missing": "په صادراتو کې نشته",
  "import.media.open": "خلاص کړئ",
  "import.remove": "چت لرې کړئ",
  "import.remove.title": "دا چت لرې کړم؟",
  "import.remove.text": "دا له دې وسیلې او نورو وسیلو څخه لرې کیږي. ستاسو د صادراتو فایل نه بدلیږي.",
  "import.remove.confirm": "لرې کړئ",
  "import.how.title": "څنګه صادر کړئ",
  "import.how.whatsapp": "په WhatsApp کې چت خلاص کړئ او «چت صادر کړئ» وټاکئ. «رسنۍ شامل کړئ» وټاکئ ترڅو عکسونه او غږیز پیغامونه راولئ، بیا فایل وساتئ.",
  "import.how.telegram": "په Telegram Desktop کې د چت تاریخ صادر کړئ وټاکئ او JSON وټاکئ. بیا هغه فایل دلته وټاکئ.",
  "privacy.messagesQuestion": "څوک تاسو ته پیغام لیږلی شي",
  "privacy.messagesNote": "هغه څوک چې تاسو ته پیغام نشي لېږلی، کله چې چټ پیل کړي ورته ویل کېږي.",
  "privacy.noMessagesSub": "هیچا نشي کولی له تاسو سره چټ پیل کړي",
  "backup.sub": "خپل پیغامونه داسې فایل کې وساتئ چې یوازې ستاسو پټه جمله یې پرانیزي",
  "backup.saveTitle": "احتیاطي کاپي خوندي کړئ",
  "backup.saveBody": "Parley هغه پیغامونه چې دا براوزر لوستي دي، په یوه فایل کې لیکي، او ستاسو په پټه جمله یې کوډ کوي. Parley دا فایل نه ساتي. که پټه جمله له لاسه ورکړئ، احتیاطي کاپي نشي پرانیستل کېدای.",
  "backup.passphrase": "پټه جمله",
  "backup.again": "بیا یې ولیکئ",
  "backup.save": "احتیاطي کاپي خوندي کړئ",
  "backup.saving": "احتیاطي کاپي جوړېږي…",
  "backup.saved_one": "د {count} پیغام احتیاطي کاپي خوندي شوه.",
  "backup.saved_other": "د {count} پیغامونو احتیاطي کاپي خوندي شوه.",
  "backup.restoreTitle": "احتیاطي کاپي بیرته راوستل",
  "backup.restoreBody": "یو احتیاطي کاپي فایل وټاکئ او پټه جمله یې ولیکئ. پیغامونه په دې براوزر کې بیرته راځي، او پاڼه بیا پورته کېږي.",
  "backup.file": "د احتیاطي کاپي فایل",
  "backup.restore": "بیرته راوستل",
  "backup.restoring": "بیرته راوستل کېږي…",
  "backup.restored_one": "{count} پیغام بیرته راوستل شو. بیا پورته کېږي…",
  "backup.restored_other": "{count} پیغامونه بیرته راوستل شول. بیا پورته کېږي…",
  "section.chatBackup": "د چټ احتیاطي کاپي",
  "chatBackup.row": "د چټ احتیاطي کاپي",
  "chatBackup.rowOff": "بند",
  "chatBackup.rowLast": "وروستۍ احتیاطي کاپي: {when}",
  "chatBackup.rowNone": "چالانه ده، لومړۍ احتیاطي کاپي لا نه ده بشپړه شوې",
  "chatBackup.offTitle": "د خپلو چټونو احتیاطي کاپي واخلئ",
  "chatBackup.offBody": "که تلیفون له لاسه ورکړئ یا یې بدل کړئ، پرته له بلې وسیلې خپل پیغامونه بیرته ترلاسه کړئ. یوازې ستاسو د بیرته ترلاسه کولو کیلي یا پاسکي کولی شي احتیاطي کاپي پرانیزي. Parley نشي کولی.",
  "chatBackup.turnOn": "احتیاطي کاپي چالانه کړئ",
  "chatBackup.onTitle": "ستاسو د چټونو احتیاطي کاپي اخیستل شوې",
  "chatBackup.noneYetTitle": "احتیاطي کاپي چالانه ده",
  "chatBackup.noneYet": "لومړۍ احتیاطي کاپي لا نه ده بشپړه شوې.",
  "chatBackup.lastBackup": "وروستۍ احتیاطي کاپي",
  "chatBackup.size": "اندازه",
  "chatBackup.when": "{day}، {time}",
  "chatBackup.madeHere": "پدې وسیله کې جوړه شوې",
  "chatBackup.madeOn": "په {device} کې جوړه شوې",
  "chatBackup.otherDevice": "{device} ستاسو احتیاطي کاپي جوړوي. همدا اوس احتیاطي کاپي واخلئ ترڅو پر ځای یې پدې وسیله کې جوړې شي.",
  "chatBackup.deviceGone": "هغه وسیله چې ستاسو احتیاطي کاپي یې جوړولې، وتلې ده. همدا اوس احتیاطي کاپي واخلئ ترڅو له دې وسیلې دوام ورکړئ.",
  "chatBackup.olderOnServer": "د Parley سرور له هغې وروستۍ احتیاطي کاپي څخه زړه کاپي ښیي چې دې وسیلې جوړه کړې وه، نو اوس نوې کاپي وخت دی.",
  "chatBackup.backUpNow": "همدا اوس احتیاطي کاپي واخلئ",
  "chatBackup.preparing": "ستاسو پیغامونه کوډ کېږي…",
  "chatBackup.backingUp": "احتیاطي کاپي اخیستل کېږي… {percent}",
  "chatBackup.sent": "{size} ولېږل شو، له سره تر پایه انکرپت شوی",
  "chatBackup.finishing": "پای ته رسول کېږي…",
  "chatBackup.doneToast": "ستاسو د چټونو احتیاطي کاپي واخیستل شوه.",
  "chatBackup.settings": "احتیاطي کاپي",
  "chatBackup.frequency": "په اتومات ډول احتیاطي کاپي واخلئ",
  "chatBackup.daily": "ورځنۍ",
  "chatBackup.dailySub": "په ورځ کې یو ځل، کله چې Parley خلاص وي",
  "chatBackup.weekly": "اونیزه",
  "chatBackup.weeklySub": "په اونۍ کې یو ځل، کله چې Parley خلاص وي",
  "chatBackup.monthly": "میاشتنۍ",
  "chatBackup.monthlySub": "په میاشت کې یو ځل، کله چې Parley خلاص وي",
  "chatBackup.off": "بند",
  "chatBackup.offSub": "یوازې کله چې “همدا اوس احتیاطي کاپي واخلئ” ټک کړئ",
  "chatBackup.videos": "ویډیوګانې شاملې کړئ",
  "chatBackup.videosOn": "ویډیوګانې په نوي تلیفون کې غږېږي",
  "chatBackup.videosOff": "ویډیوګانې په نوي تلیفون کې قفل پاتې کېږي",
  "chatBackup.wifi": "یوازې په Wi-Fi احتیاطي کاپي واخلئ",
  "chatBackup.wifiOn": "اتومات احتیاطي کاپي د Wi-Fi انتظار باسي",
  "chatBackup.wifiOff": "اتومات احتیاطي کاپي موبایل ډاټا هم کاروي",
  "chatBackup.settingsNote": "احتیاطي کاپي ستاسو د پیغامونو متن او د عکسونو، ویډیوګانو او اسنادو کیلي لري. فایلونه پخپله د Parley په سرور کې، کوډ شوي، پاتې کېږي، نو احتیاطي کاپي کوچنۍ پاتې کېږي.",
  "chatBackup.protection": "له سره تر پایه انکرپشن",
  "chatBackup.byKey": "د بیرته ترلاسه کولو کیلي سره خوندي",
  "chatBackup.byKeySub": "ستاسو ۶۴ عددي کیلي یې پرانیزي",
  "chatBackup.byPasskey": "د پاسکي سره خوندي",
  "chatBackup.byPasskeySub": "ستاسو د ګوتې نښه، مخ یا د سکرین قفل یې پرانیزي",
  "chatBackup.protectionNote": "Parley نشي کولی ستاسو احتیاطي کاپي پرانیزي یا د هغې کیلي بیا تنظیم کړي. ستاسو د کیلي یا پاسکي پرته، احتیاطي کاپي نشي بیرته ترلاسه کېدای.",
  "chatBackup.changeTitle": "ساتنه بدل کړئ",
  "chatBackup.changeKey": "د بیرته ترلاسه کولو کیلي بدل کړئ",
  "chatBackup.changeKeySub": "نوې کیلي ترلاسه کړئ. زړه کیلي کار نه کوي.",
  "chatBackup.usePasskey": "پر ځای یې پاسکي وکاروئ",
  "chatBackup.usePasskeySub": "د ګوتې نښې، مخ یا د سکرین قفل سره یې پرانیزئ",
  "chatBackup.useKey": "پر ځای یې د بیرته ترلاسه کولو کیلي وکاروئ",
  "chatBackup.useKeySub": "یوه ۶۴ عددي کیلي چې په هر تلیفون کې کار کوي",
  "chatBackup.changeNote": "ستاسو احتیاطي کاپي سمدلاسه بیا کوډ کېږي. زړه ساتنه د دې بشپړېدو وروسته کار نه کوي.",
  "chatBackup.restoreRow": "له احتیاطي کاپي بیرته ترلاسه کړئ",
  "chatBackup.restoreRowSub": "پدې وسیله کې د خپلې احتیاطي کاپي پیغامونه بیرته راوړئ",
  "chatBackup.fileGroup": "د احتیاطي کاپي فایل",
  "chatBackup.fileRow": "د احتیاطي کاپي فایل",
  "chatBackup.turnOff": "احتیاطي کاپي بنده کړئ",
  "chatBackup.turnOffSub": "ستاسو احتیاطي کاپي د Parley له سرور څخه حذفوي",
  "chatBackup.turnOffTitle": "ایا د چټ احتیاطي کاپي بنده کړئ؟",
  "chatBackup.turnOffBody": "ستاسو احتیاطي کاپي همدا اوس د Parley له سرور څخه حذف کېږي. ستاسو په وسیلو کې پیغامونه پاتې کېږي.",
  "chatBackup.turnOffAction": "بنده کړئ",
  "chatBackup.turnedOff": "د چټ احتیاطي کاپي بنده ده. ستاسو احتیاطي کاپي حذف شوه.",
  "chatBackup.protectTitle": "خپله احتیاطي کاپي خوندي کړئ",
  "chatBackup.protectBody": "وټاکئ چې ستاسو احتیاطي کاپي څه پرانیزي. Parley نشي کولی پرانیزي یې، او نشي کولی ستاسو لپاره بیا تنظیم کړي.",
  "chatBackup.passkeyOption": "پاسکي",
  "chatBackup.passkeyOptionSub": "ستاسو د ګوتې نښه، مخ یا د سکرین قفل. تر ټولو غوره کله چې ستاسو پاسکي له تاسو سره نوي تلیفون ته ځي.",
  "chatBackup.passkeyNo": "دا براوزر نشي کولی احتیاطي کاپي د پاسکي سره قفل کړي.",
  "chatBackup.keyOption": "۶۴ عددي د بیرته ترلاسه کولو کیلي",
  "chatBackup.keyOptionSub": "یې ولیکئ یا د پټنوم مدیر کې یې وساتئ. په هر تلیفون کې کار کوي.",
  "chatBackup.recommended": "وړاندیز شوی",
  "chatBackup.continue": "دوام ورکړئ",
  "chatBackup.keyTitle": "ستاسو د بیرته ترلاسه کولو کیلي",
  "chatBackup.keyBody": "یې ولیکئ یا په یو خوندي ځای کې یې وساتئ، له دې تلیفون څخه لرې. تاسو ته د خپلو چټونو د بیرته ترلاسه کولو لپاره اړتیا ده، او Parley نشي کولی بیا یې وښيي.",
  "chatBackup.keyAria": "د بیرته ترلاسه کولو کیلي، ۱۶ ډلې، د هرې ۴ عددونه",
  "chatBackup.copy": "کاپي کړئ",
  "chatBackup.copied": "کیلي کاپي شوه. په یو خوندي ځای کې یې پیسټ کړئ.",
  "chatBackup.download": "د فایل په توګه خوندي کړئ",
  "chatBackup.saved": "ما خوندي کړه",
  "chatBackup.group": "ډله {n}",
  "chatBackup.groupDigits": "ډله {n}: {digits}",
  "chatBackup.confirmTitle": "خپله کیلي تایید کړئ",
  "chatBackup.confirmBody": "د خپلې بیرته ترلاسه کولو کیلي {a} او {b} ډلې ولیکئ، ترڅو پوه شو چې دا لرئ.",
  "chatBackup.confirmWrong": "دا ستاسو له کیلي سره سمون نه خوري. دا دوه ډلې وګورئ او بیا هڅه وکړئ.",
  "chatBackup.showAgain": "کیلي وښایئ",
  "chatBackup.confirm": "احتیاطي کاپي چالانه کړئ",
  "chatBackup.confirmChange": "نوې کیلي وکاروئ",
  "chatBackup.passkeyWaiting": "د احتیاطي کاپي د قفلولو لپاره خپل پاسکي وکاروئ…",
  "chatBackup.passkeyName": "د چټ احتیاطي کاپي",
  "chatBackup.keyFileTitle": "د Parley د چټ احتیاطي کاپي: د @{handle} لپاره د بیرته ترلاسه کولو کیلي",
  "chatBackup.keyFileNote": "دا په یو خوندي ځای کې وساتئ، ستاسو له تلیفون څخه لرې. دا ستاسو د چټ احتیاطي کاپي پرانیزي، او Parley نشي کولی بیا تنظیم کړي.",
  "chatBackup.restoreTitle": "خپل چټونه بیرته ترلاسه کړئ",
  "chatBackup.restoreFrom": "د {when} احتیاطي کاپي",
  "chatBackup.restoreSize": "{size}، په {device} کې جوړه شوې",
  "chatBackup.restoreBody": "هغه د بیرته ترلاسه کولو کیلي دننه کړئ چې د احتیاطي کاپي د چالانولو پر مهال مو خوندي کړې وه.",
  "chatBackup.restorePasskeyBody": "دا احتیاطي کاپي د پاسکي سره قفل شوې ده. د خپلو چټونو د بیرته ترلاسه کولو لپاره یې وکاروئ.",
  "chatBackup.keyLabel": "د بیرته ترلاسه کولو کیلي",
  "chatBackup.keyPlaceholder": "۶۴ عددونه",
  "chatBackup.keyCount": "{count} له ۶۴ عددونو څخه",
  "chatBackup.restore": "بیرته ترلاسه کړئ",
  "chatBackup.restorePasskey": "د پاسکي سره بیرته ترلاسه کړئ",
  "chatBackup.notNow": "همدا اوس نه",
  "chatBackup.checking": "ستاسو کیلي کتل کېږي…",
  "chatBackup.downloading": "{got} له {total} څخه",
  "chatBackup.restoring": "بیرته ترلاسه کېږي… {percent}",
  "chatBackup.restoredTitle": "چټونه بیرته ترلاسه شول",
  "chatBackup.restored_one": "{count} پیغام ستاسو له احتیاطي کاپي څخه بیرته راغی.",
  "chatBackup.restored_other": "{count} پیغامونه ستاسو له احتیاطي کاپي څخه بیرته راغلل.",
  "chatBackup.restoredNone": "ستاسو په احتیاطي کاپي کې هرڅه لا دمخه پدې وسیله کې وو.",
  "chatBackup.restoredNote": "هغه پیغام چې د {when} وروسته راغلی، “د دې پیغام انتظار” ښيي تر هغه چې “بیا وغواړئ” ټک کړئ، ترڅو د لیږونکي تلیفون یې بیا ولېږي.",
  "chatBackup.close": "بشپړ شو",
  "chatBackup.unlockTitle": "له دې وسیلې احتیاطي کاپي واخلئ",
  "chatBackup.unlockBody": "خپله د بیرته ترلاسه کولو کیلي یو ځل دننه کړئ، ترڅو دا وسیله ستاسو احتیاطي کاپي جوړې کړي.",
  "chatBackup.unlockPasskeyBody": "خپل پاسکي یو ځل وکاروئ، ترڅو دا وسیله ستاسو احتیاطي کاپي جوړې کړي.",
  "chatBackup.unlock": "دوام ورکړئ",
  "chatBackup.unlockPasskey": "پاسکي وکاروئ",
  "chatBackup.offerOther": "تاسو دا وسیله په داسې تلیفون یا کمپیوټر کې هم تایید کولی شئ چې ننوتلی وي.",
  "back": "تنظیماتو ته بیرته ولاړ شئ",
  "title": "تنظیمات",
  "section.account": "حساب",
  "section.privacy": "محرمیت",
  "section.devices": "نښلېدلې وسیلې",
  "section.chats": "چټونه",
  "section.notifications": "خبرتیاوې",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "د لاسرسي وړتیا",
  "section.storage": "ستاسو معلومات",
  "section.help": "مرسته او په اړه",
  "section.notFound": "ونه موندل شو",
  "section.missing": "دا د تنظیماتو پاڼه شتون نه لري.",
  "appearance.theme": "بڼه",
  "appearance.themeLight": "روښانه",
  "appearance.themeDark": "تیاره",
  "appearance.languageHint": "مینوګانې او نښې سمدلاسه بدلېږي. پیغامونه په هماغه ژبه پاتې کېږي چې لیکل شوي وو.",
  "home.aboutEmpty": "د ځان په اړه یوه کرښه اضافه کړئ",
  "home.accountSub": "عکس، نوم، کارن نوم، تلیفون، پټنوم، ستاسو معلومات",
  "home.privacySub": "وروستی لیدل، عکس، په اړه، ډلې، حالت، د لوستلو نښې، بلاک شوي خلک",
  "home.devicesSub": "چیرې ننوتي یاست، نوې وسیله وصل کړئ",
  "home.chatsSub": "نوي چټونه، ارشیف، رسنۍ، قفل شوي چټونه",
  "home.notificationsSub": "پیغامونه، ډلې، زنګونه، د پیغام غږ",
  "home.accessibilitySub": "حرکت، د متن اندازه، کنټراست",
  "home.helpSub": "پوښتنې، د کیبورډ لنډې لارې، هغه څه چې Parley لا نه کوي",
  "home.signOut": "له حساب وتل",
  "home.signingOut": "له حساب وځي…",
  "home.signOutTitle": "له Parley څخه ووځئ؟",
  "home.signOutBody": "دا براوزر به ستاسو چټونه او کیلي هېر کړي. هروخت بیا ننوتلی شئ.",
  "home.signOutAction": "له حساب وتل",
  "home.signedInAs": "د {handle} په توګه ننوتی",
  "account.photoUpdated": "د پروفایل عکس تازه شو",
  "account.photoRemoved": "د پروفایل عکس لرې شو",
  "account.name": "نوم",
  "account.about": "په اړه",
  "account.saveProfile": "پروفایل خوندي کړئ",
  "account.profileSaved": "پروفایل خوندي شو",
  "account.saving": "خوندي کېږي…",
  "profile.editName": "نوم سم کړئ",
  "profile.editAbout": "په اړه سم کړئ",
  "profile.addAbout": "د ځان په اړه یوه کرښه اضافه کړئ",
  "profile.hint": "د بدلولو لپاره خپل نوم، کرښه یا بینر ټک کړئ.",
  "profile.bannerUpdated": "بینر تازه شو",
  "profile.bannerRemoved": "بینر لرې شو",
  "qr.open": "QR کوډ",
  "qr.title": "QR کوډ",
  "qr.mine": "زما کوډ",
  "qr.scan": "کوډ سکین کړئ",
  "qr.contact": "د Parley اړیکه",
  "qr.codeLabel": "په Parley کې {name} ته د پیغام لېږلو QR کوډ",
  "qr.private": "ستاسو QR کوډ شخصي دی. هر هغه څوک چې ورسره یې شریک کړئ، کولی شي سکین یې کړي او تاسو ته پیغام ولېږي، حتی که یوازې ستاسو اړیکې تاسو ته پیغام لېږلی شي.",
  "qr.copyLink": "لینک کاپي کړئ",
  "qr.copied": "لینک کاپي شو",
  "qr.shareText": "په Parley کې {name} ته پیغام ولېږئ",
  "qr.reset": "QR کوډ بیا تنظیم کړئ",
  "qr.resetTitle": "خپل QR کوډ بیا تنظیم کوئ؟",
  "qr.resetBody": "ستاسو اوسنی QR کوډ او لینک به کار پرېږدي. هر هغه څوک چې دا لري، ستاسو نوي کوډ ته به اړتیا ولري.",
  "qr.resetAction": "بیا تنظیم کړئ",
  "qr.resetDone": "QR کوډ بیا تنظیم شو",
  "qr.pointCamera": "کامره د Parley QR کوډ ته ونیسئ",
  "qr.scanHint": "د یو چا د Parley QR کوډ سکین کړئ ترڅو وګورئ چې څوک دی او هغه ته پیغام ولېږئ.",
  "qr.fromPhoto": "له عکس څخه سکین کړئ",
  "qr.scanAgain": "بیا سکین کړئ",
  "qr.reading": "عکس لوستل کېږي…",
  "bump.open": "د شریکولو لپاره ټکر ورکړئ",
  "bump.title": "د شریکولو لپاره ټکر ورکړئ",
  "bump.listenTitle": "تلیفونونه یو بل ته ونیسئ",
  "bump.timeout": "هیڅ تلیفون دومره نږدې نه شو",
  "bump.again": "بیا هڅه وکړئ",
  "bump.noSound": "دا براوزر د غږ په مرسته شریکولی نشي",
  "bump.micOff": "د Parley لپاره مایکروفون ته اجازه ورکړئ ترڅو ټکر وکړي",
  "bump.save": "اړیکه خوندي کړئ",
  "bump.notNow": "اوس نه",
  "bump.saved": "ستاسو اړیکو ته خوندي شو",
  "username.title": "کارن نوم",
  "username.changed": "ستاسو کارن نوم اوس {handle} دی",
  "username.wait": "تاسو دا وروستی وخت کارن نوم بدل کړی و. تاسو کولی شئ د {date} په نېټه بیا بدل کړئ.",
  "username.invalid": "۳ تر ۲۴ کوچني توري، شمېرې، ټکي یا ټیټ کرښې وکاروئ.",
  "username.rules": "۳ تر ۲۴ کوچني توري، شمېرې، ټکي یا ټیټ کرښې. تاسو هر ۱۴ ورځې یو ځل کولی شئ بدل یې کړئ.",
  "username.change": "کارن نوم بدل کړئ",
  "phone.title": "د تلیفون شمېره",
  "phone.placeholder": "اختیاري، د مثال په توګه +93 700 000 000",
  "phone.hint": "خلک کولی شي د شمېرې په مرسته ستاسو په لټون کې وموني. ستاسو شمېره د لټون په پایلو کې هېڅکله هیچا ته نه ښودل کېږي.",
  "phone.save": "شمېره خوندي کړئ",
  "phone.saved": "د تلیفون شمېره خوندي شوه",
  "phone.removed": "د تلیفون شمېره لرې شوه",
  "password.title": "پټنوم",
  "password.mismatch": "نوي پټنومونه سره سمون نه خوري.",
  "password.changed": "پټنوم بدل شو. نورې وسیلې له حساب ووتې.",
  "password.current": "اوسنی پټنوم",
  "password.newPlaceholder": "نوی پټنوم ({min} یا ډیرې نښې)",
  "password.new": "نوی پټنوم",
  "password.againPlaceholder": "نوی پټنوم بیا ولیکئ",
  "password.confirm": "نوی پټنوم تایید کړئ",
  "password.changing": "بدلېږي…",
  "password.change": "پټنوم بدل کړئ",
  "twoStep.title": "دوه پړاوه تصدیق",
  "passkeys.title": "پاسکي",
  "passkeys.intro": "د پټنوم پر ځای د خپلې ګوتې، مخ یا د سکرین قفل په مرسته ننوځئ.",
  "passkeys.none": "تر اوسه هیڅ پاسکي نشته.",
  "passkeys.addedOn": "اضافه شو {date}",
  "passkeys.lastUsed": "وروستی ځل وکارول شو {date}",
  "passkeys.neverUsed": "تر اوسه نه دی کارول شوی",
  "passkeys.namePlaceholder": "دې پاسکي ته نوم ورکړئ",
  "passkeys.add": "پاسکي اضافه کړئ",
  "passkeys.remove": "لرې کړئ",
  "passkeys.removeTitle": "ایا دا پاسکي لرې کړئ؟",
  "passkeys.removeText": "نور به یې نشئ کولی سره ننوځئ.",
  "passkeys.removed": "پاسکي لرې شوه",
  "passkeys.added": "پاسکي اضافه شوه",
  "passkeys.unsupported": "دا براوزر پاسکي نشي کارولی.",
  "passkeys.defaultName": "پاسکي",
  "twoStep.turnedOn": "دوه پړاوه تصدیق پرانیستل شوی دی",
  "twoStep.turnedOff": "دوه پړاوه تصدیق بند دی",
  "twoStep.checking": "کتنه کېږي…",
  "twoStep.onText": "پرانیستی. ننوتل د تایید اپلیکیشن کوډ غواړي.",
  "twoStep.yourPassword": "ستاسو پټنوم",
  "twoStep.passwordLabel": "د دوه پړاوه بندولو لپاره پټنوم",
  "twoStep.turnOff": "بند کړئ",
  "twoStep.turnOffButton": "دوه پړاوه بند کړئ",
  "twoStep.setupText": "دا کیلي په یوه تصدیق اپلیکیشن کې اضافه کړئ، بیا هغه شپږ عددي کوډ ولیکئ چې دا یې ښيي.",
  "twoStep.copyKey": "د ترتیب کیلي کاپي کړئ",
  "twoStep.keyCopied": "د ترتیب کیلي کاپي شوه",
  "twoStep.codePlaceholder": "۶ عددي کوډ",
  "twoStep.codeLabel": "د ستاسو اپلیکیشن کوډ",
  "twoStep.turnOn": "پرانیزئ",
  "twoStep.offText": "بند. د نوې وسیلې څخه د ننوتلو لپاره دوهم پړاو اضافه کړئ.",
  "twoStep.setUp": "ترتیب کړئ",
  "recovery.title": "د بیرته ترلاسه کولو کوډ",
  "recovery.created": "نوی د بیرته ترلاسه کولو کوډ جوړ شو. پخوانی نور کار نه کوي.",
  "recovery.text": "دا کوډ د خپل کارن نوم سره وکاروئ ترڅو هېر شوی پټنوم بیا تنظیم کړئ. نوی کوډ جوړول زوړ کوډ کار بندوي.",
  "recovery.passwordLabel": "د نوي بیرته ترلاسه کولو کوډ لپاره پټنوم",
  "recovery.createCode": "نوی کوډ جوړ کړئ",
  "recovery.createNew": "نوی د بیرته ترلاسه کولو کوډ جوړ کړئ",
  "recovery.sheetTitle": "ستاسو نوی د بیرته ترلاسه کولو کوډ",
  "recovery.sheetText": "دا ولیکئ او په یوه خوندي ځای کې یې وساتئ. بیا به نه ښودل کېږي.",
  "recovery.saved": "ما خوندي کړ",
  "data.download": "زما معلومات ډاونلوډ کړئ",
  "data.downloadSub": "د خپلو چټونو، زنګونو، حالتونو، تنظیماتو او رسنیو ZIP",
  "deleteAccount.row": "حساب حذف کړئ",
  "deleteAccount.rowSub": "ستاسو پروفایل، هغه چټونه چې پیل مو کړي او معلومات لرې کوي",
  "deleteAccount.title": "ایا خپل حساب حذف کړئ؟",
  "deleteAccount.body": "دا بیرته نشي اړول کېدای. تاسو هر ډله پرېږدئ، ستاسو پیغامونه له چټونو لرې کېږي، او ستاسو اړیکې به هغه ځای کې «حذف شوی حساب» وینی چیرې چې تاسو وه.",
  "deleteAccount.name": "حذف شوی حساب",
  "deleteAccount.passwordLabel": "د حساب د حذف کولو لپاره پټنوم",
  "deleteAccount.keep": "حساب وساتئ",
  "deleteAccount.deleting": "حذفېږي…",
  "visibility.everyone": "ټول",
  "visibility.contacts": "زما اړیکې",
  "visibility.nobody": "هیڅوک",
  "privacy.lastSeen": "وروستی آنلاین لیدل",
  "privacy.lastSeenQuestion": "څوک کولی شي وګوري چې تاسو کله وروستی آنلاین وی",
  "privacy.lastSeenNote": "که “هیڅوک” وټاکئ، د نورو د وروستي لیدلو وخت هم له تاسو پټ کېږي.",
  "privacy.photo": "د پروفایل عکس",
  "privacy.photoQuestion": "څوک کولی شي ستاسو د پروفایل عکس وګوري",
  "privacy.about": "په اړه",
  "privacy.aboutQuestion": "څوک کولی شي ستاسو د په اړه کرښه وګوري",
  "privacy.groups": "ډلې",
  "privacy.groupsQuestion": "څوک کولی شي تاسو ډلو ته اضافه کړي",
  "privacy.groupsNote": "هغه څوک چې نشي کولی تاسو اضافه کړي، پر ځای یې تاسو ته د ګډون لینک لېږلی شي.",
  "privacy.calls": "زنګونه",
  "privacy.callFiltering": "د ناپیژندل شویو خلکو زنګونه",
  "privacy.callFilteringNote": "ستاسو د اړیکو زنګونه تل زنګېږي.",
  "privacy.filterNever": "د معمول په څېر زنګ",
  "privacy.filterNeverSub": "هر هغه څوک چې تاسو ته زنګ وهلی شي، زنګ یې رسېږي.",
  "privacy.filterAsk": "وپوښتئ چې ولې زنګ وهي",
  "privacy.filterAskSub": "مخکې له دې چې زنګ ووهي، وايي چې څوک دي او ولې زنګ وهي.",
  "privacy.silenceCalls": "ناپیژندل شوي زنګ وهونکي خاموش کړئ",
  "privacy.silenceCallsSub": "زنګ نه وهي او د ورک شوو زنګونو په توګه ښکاري.",
  "privacy.protectIp": "په زنګونو کې IP پته خوندي کړئ",
  "privacy.protectIpSub": "زنګونه د Parley له ریلې څخه تېرېږي، نو ستاسو IP پته پټه پاتې کېږي.",
  "privacy.cameraEffects": "د کامرې اغېزو ته اجازه ورکړئ",
  "privacy.cameraEffectsSub": "په ویډیو زنګونو کې فلټرونه او شالید.",
  "privacy.messages": "پیغامونه",
  "privacy.readReceipts": "د لوستلو نښې",
  "privacy.readReceiptsSub": "کله چې پیغام لوستی وي، آبي نښې",
  "privacy.typing": "د ټایپ کولو نښه",
  "privacy.typingSub": "خلک وویني چې کله ټایپ کوئ",
  "privacy.blocked": "بلاک شوي ({count})",
  "privacy.noneBlocked": "هیچا بلاک شوی نه دی",
  "privacy.unknownPerson": "نامعلوم کس",
  "privacy.unblocked": "بلاک لرې شو",
  "devices.title": "په بل براوزر کې Parley وکاروئ",
  "devices.text": "دلته کوډ وښایئ، هلته یې سکن یا ولیکئ، بیا یې اجازه ورکړئ. په نوي براوزر کې پټنوم ته اړتیا نشته.",
  "devices.signedIn": "ننوتی",
  "devices.thisDevice": "{device} · دا وسیله",
  "devices.activeNow": "اوس فعال · له {since} راهیسې",
  "devices.lastActive": "وروستی فعالیت {when} · له {since} راهیسې",
  "devices.signOut": "{device} له حساب وباسئ",
  "devices.signedOut": "له هغه وسیلې څخه ووتل",
  "devices.othersTitle": "نورې وسیلې له حساب وباسئ؟",
  "devices.othersBody": "له دې وسیلې پرته هرچېرې، بیا باید ننوځئ.",
  "devices.othersAction": "نور له حساب وباسئ",
  "devices.othersDone": "نورې وسیلې له حساب ووتې",
  "devices.signOutAll": "له ټولو نورو وسیلو څخه ووځئ",
  "devices.label": "{browser} په {os} کې",
  "devices.browser": "براوزر",
  "devices.unknownOs": "نامعلومه وسیله",
  "timer.off": "بند",
  "timer.offSub": "پیغامونه تر هغې پاتې کېږي چې یو څوک یې حذف کړي",
  "timer.24h": "۲۴ ساعته",
  "timer.24hSub": "پیغامونه له یوې ورځې وروسته له منځه ځي",
  "timer.7d": "۷ ورځې",
  "timer.7dSub": "پیغامونه له یوې اونۍ وروسته له منځه ځي",
  "timer.90d": "۹۰ ورځې",
  "timer.90dSub": "پیغامونه له درېو میاشتو وروسته له منځه ځي",
  "chats.display": "ښودل",
  "chats.enterSends": "Enter لیږي",
  "chats.enterSendsSub": "په ډیسکټاپ کې: Enter لیږي، Shift+Enter نوې کرښه اضافه کوي",
  "chats.listOpensOn": "د چټونو لیست پرانیستل کېږي پر",
  "chats.newChats": "نوې چټونه",
  "chats.timer": "پخوانی له منځه تلونکي پیغامونه",
  "chats.timerOffSub": "بند. نوې چټونه خپل پیغامونه ساتي",
  "chats.timerOn": "نوې چټونه د {length} سره پیلېږي",
  "chats.timerOff": "نوې چټونه خپل پیغامونه ساتي",
  "chats.timerNote": "هر چټ کولی شي خپل ټایمر د خپلې معلوماتو پاڼې څخه بدل کړي.",
  "chats.archive": "ارشیف",
  "chats.keepArchived": "چټونه ارشیف پاتې کړئ",
  "chats.keepArchivedOn": "نوي پیغامونه یې له ارشیف نه باسي",
  "chats.keepArchivedOff": "نوي پیغامونه یې بیرته راولي",
  "chats.showUpdates": "تازه معلومات ښکاره کړئ",
  "chats.showUpdatesOn": "تازه معلومات ستاسو د خبرو په لیست کې ښکاري",
  "chats.showUpdatesOff": "تازه معلومات ستاسو د خبرو له لیست څخه پټ دي",
  "chats.links": "لینکونه",
  "chats.linkPreviews": "د لینکونو مخکتنې",
  "chats.linkPreviewsOn": "د ویب لینکونو کارتونه په چټونو کې",
  "chats.linkPreviewsOff": "کارتونه نشته، او ستاسو لیږل شوو لینکونو لپاره هیڅ نه ترلاسه کېږي",
  "chats.voiceTranscripts": "د غږیز پیغام متن",
  "chats.voiceTranscriptsOn": "غږیز پیغامونه د لیکلي نسخې سره لیږل کېږي.",
  "chats.voiceTranscriptsOff": "غږیز پیغامونه پرته له لیکلې نسخې لیږل کېږي.",
  "chats.voiceTranscriptsNote": "Chrome او Edge غږ خپلې وینا خدمت ته لیږي. نور براوزرونه هیڅ متن نه لیږي.",
  "chats.linkPreviewsNote": "د Parley سرور هر لینک یو ځل ترلاسه کوي ترڅو یې کارت جوړ کړي.",
  "chats.history": "تاریخچه",
  "chats.clearAll": "ټول چټونه پاکه کړئ",
  "chats.clearAllSub": "هر چټ پاکوي. چټونه ستاسو په لیست کې پاتې کېږي.",
  "chats.clearAllTitle": "ایا ټول چټونه پاکه کړئ؟",
  "chats.clearAllBody": "هر پیغام له ستاسو چټونو څخه لرې کېږي. ډلې او اړیکې پاتې کېږي.",
  "chats.clearAllAction": "ټول پاکه کړئ",
  "chats.cleared": "ټول چټونه پاک شول",
  "locked.count_one": "{count} چټ، ستاسو په PIN پرانیستل کېږي",
  "locked.count_other": "{count} چټونه، ستاسو په PIN پرانیستل کېږي",
  "locked.none": "اوس هیڅ قفل نه دی",
  "locked.start": "د پیل لپاره له معلوماتو پاڼې څخه یو چټ قفل کړئ",
  "locked.show": "په چټ لیست کې وښایئ",
  "locked.showOn": "د چټونو پر سر یوه کرښه",
  "locked.showOff": "یوازې دلته یې پرانیزئ",
  "locked.showLabel": "قفل شوي چټونه په چټ لیست کې وښایئ",
  "locked.changePin": "PIN بدل کړئ",
  "locked.changePinSub": "هغه PIN چې هر قفل شوی چټ پرانیزي",
  "locked.turnOff": "د چټ قفل بند کړئ",
  "locked.turnOffSub": "هر چټ خلاصوي او PIN هېروي",
  "locked.note": "د چټ قفل چټونه ستاسو په پردو کې له سترګو پټ ساتي، او د هغوی خبرتیاوې نومونه یا متن نه ښیي. قفل شوي چټونه د نورو ټولو چټونو په څېر له سره تر پایه انکرپت شوي دي؛ PIN یې یوازې په دې وسیله کې پټوي.",
  "locked.currentPin": "خپل اوسنی PIN ولیکئ",
  "locked.currentPinHint": "هغه چې د قفل شوو چټونو پرانیستلو لپاره کاروئ.",
  "locked.newPin": "نوی PIN وټاکئ",
  "locked.newPinHint": "۴ تر ۶ عددونه.",
  "locked.newPinAgain": "نوی PIN بیا ولیکئ",
  "locked.pinChanged": "PIN بدل شو",
  "locked.turnOffHint": "هر قفل شوی چټ بیرته چټونو ته ځي، او PIN هېریږي.",
  "locked.turnedOff": "د چټ قفل بند دی. قفل شوي چټونه بیرته چټونو کې دي.",
  "notify.desktopOn": "ډیسکټاپ خبرتیاوې پرانیستې دي",
  "notify.stayOff": "خبرتیاوې بندې پاتې دي",
  "notify.pushOn": "خبرتیاوې د دې براوزر لپاره پرانیستې دي",
  "notify.pushOff": "خبرتیاوې د دې براوزر لپاره بندې دي",
  "notify.closedOn": "د دې براوزر لپاره پرانیستې، حتی کله چې Parley تړل شوی وي",
  "notify.closedOff": "کله چې Parley تړل شوی وي، په دې براوزر کې پیغامونه او زنګونه ترلاسه کړئ",
  "notify.testAlert": "د ازمایښتي خبرداری ولېږئ",
  "notify.testAlertSub": "د ستاسو هر وسیله ته یو یو ولېږل کېږي",
  "notify.testAlertOff": "لومړی پورتني خبرداري فعال کړئ",
  "notify.testAlertSend": "ولېږئ",
  "notify.testSent": "ازمایښتي خبرداری ولېږل شو. باید په یو څو ثانیو کې ورسیږي.",
  "notify.testNone": "تر اوسه د خبرداریو لپاره هیڅ وسیله تنظیم شوې نه ده.",
  "notify.testBody": "خبرداري پدې وسیله کې کار کوي.",
  "notify.blocked": "ستاسو د براوزر په سایټ تنظیماتو کې بلاک شوي",
  "notify.closedUnsupported": "دا براوزر کولی نشي کله چې Parley تړل شوی وي خبرتیاوې وښيي",
  "notify.messages": "پیغامونه",
  "notify.messagesSub": "نوي پیغامونه په یو-یو چټونو کې",
  "notify.groups": "ډلې",
  "notify.groupsSub": "نوي پیغامونه په ډلو او اعلاناتو کې",
  "notify.calls": "زنګونه",
  "notify.callsSub": "راتلونکي غږیز او ویډیو زنګونه",
  "clockOff": "ستاسو د وسیلې ساعت {minutes} دقیقې ځنډ لري، نو ستاسو د لیږل شویو پیغامونو وختونه ښایي سم نه وي. د وسیلې تنظیماتو کې اتوماتیک نیټه او وخت چالان کړئ.",
  "appLock.title": "د اپلیکیشن قفل",
  "appLock.note": "د دې وسیلې کې د Parley پرانیستلو لپاره PIN غواړي. دا ستاسو د تلیفون قفل نه دی. دا یوازې پدې وسیله کې ساتل کیږي او سکرین قفلوي؛ چټونه لکه څنګه چې دي همداسې پاتې کیږي.",
  "appLock.onSub": "چالان. Parley د یوې موده له لیرې کیدو وروسته خپل PIN غواړي",
  "appLock.offSub": "بند. Parley پرته له PIN څخه پرانیستل کیږي",
  "appLock.setTitle": "د اپلیکیشن قفل چالان کړئ",
  "appLock.turnOn": "چالان کړئ",
  "appLock.on": "د اپلیکیشن قفل چالان دی",
  "appLock.off": "د اپلیکیشن قفل بند دی",
  "appLock.change": "PIN بدل کړئ",
  "appLock.changeSub": "د اپلیکیشن قفل لپاره نوی PIN وټاکئ",
  "appLock.changed": "د اپلیکیشن قفل PIN بدل شو",
  "appLock.turnOff": "د اپلیکیشن قفل بند کړئ",
  "appLock.offHint": "د بندولو لپاره د اپلیکیشن قفل PIN ولیکئ",
  "appLock.after": "له دې وروسته قفل کړه",
  "appLock.now": "سمدستي",
  "appLock.oneMinute": "له 1 دقیقې لیرې کیدو وروسته",
  "appLock.fiveMinutes": "له 5 دقیقو لیرې کیدو وروسته",
  "appLock.newPin": "نوی PIN",
  "appLock.newPinHint": "له 4 څخه تر 6 عددونو پورې",
  "appLock.again": "بیا ولیکئ",
  "appLock.currentPin": "اوسنی PIN",
  "appLock.currentPinHint": "هغه PIN چې تاسو یې اوس کاروئ",
  "appLock.enter": "خپل PIN ولیکئ",
  "appLock.lockedHint": "له 4 څخه تر 6 عددونو پورې",
  "appLock.lockedTitle": "Parley قفل دی",
  "appLock.lockedSub": "د پرانیستلو لپاره د اپلیکیشن قفل PIN ولیکئ",
  "appLock.unlock": "قفل پرانیزئ",
  "appLock.biometric": "د ګوتې نښې یا مخ سره قفل پرانیزئ",
  "appLock.useBiometric": "د ګوتې نښه یا مخ وکاروئ",
  "appLock.biometricReason": "Parley قفل پرانیزئ",
  "import.media.clear": "میډیا پاک کړئ",
  "import.media.clearTitle": "له ټولو وسیلو څخه رسنۍ حذف شي؟",
  "import.media.clearText": "د دې چاټ عکسونه، ویډیوګانې او فایلونه به له ټولو وسیلو څخه لرې شي. پیغامونه به پاتې شي.",
  "import.media.clearConfirm": "میډیا پاک کړئ",
  "import.media.cleared": "رسنۍ حذف شوې",
  "chats.callLog": "د زنګونو تاریخچه",
  "chats.fullQuality": "عکسونه په بشپړ کیفیت کې لیږل",
  "chats.fullQualitySub": "عکسونه خپل اندازه او تفصیل ساتي",
  "chats.callLogOff": "د زنګونو تاریخچه تر هغه وخته ساتل کیږي څو چې ړنګه نه شي",
  "chats.callLogOn": "د زنګونو ثبتونه له {length} وروسته ړنګیږي",
  "chats.callLogNote": "زاړه زنګونه په اتومات ډول ړنګېږي.",
  "notify.reactions": "غبرګونونه",
  "notify.reactionsSub": "کله چې څوک ستاسو پیغام ته غبرګون وښيي",
  "notify.previews": "مخکتنې وښایئ",
  "notify.previewsSub": "په خبرتیا کې د نویو پیغامونو متن وښایئ",
  "notify.sounds": "غږونه",
  "notify.soundsSub": "د هرې خبرتیا سره یو غږ",
  "notify.permGranted": "کله چې Parley په بل ټب کې خلاص وي پرانیستې",
  "notify.permUnsupported": "په دې براوزر کې نه ملاتړ کېږي",
  "notify.permDefault": "کله چې بل ځای یاست، خبرتیاوې ښکاره کېدو ته اجازه ورکړئ",
  "notify.desktop": "ډیسکټاپ خبرتیاوې",
  "notify.allow": "اجازه ورکړئ",
  "notify.on": "پرانیستی",
  "notify.off": "بند",
  "notify.closed": "کله چې Parley تړل شوی وي خبرتیاوې",
  "notify.sendFor": "خبرتیاوې راولېږئ د",
  "notify.tone": "د پیغام غږ",
  "notify.play": "{tone} وغږوئ",
  "notify.toneOn": "کله چې پیغام راځي او Parley خلاص وي، غږ کوي، پرته له دې چې هغه چټ ښکاره یا بې غږه وي.",
  "notify.toneOff": "غږونه بند دي، نو پیغامونه په چپ ډول راځي. د دې غږ اوریدو لپاره پورته غږونه پرانیزئ.",
  "notify.footer": "ډیسکټاپ خبرتیاوې کله ښکاره کېږي چې Parley په شاته ټب کې خلاص وي. کله چې Parley تړل شوی وي خبرتیاوې د هر براوزر لپاره ترتیبېږي. په iPhone او iPad کې، لومړی Parley خپل Home Screen ته اضافه کړئ، بیا هلته یې پرانیزئ.",
  "tone.glass": "شیشه",
  "tone.glassHint": "دوه روښانه ټکۍ",
  "tone.pop": "پاپ",
  "tone.popHint": "یو چټک پورته غږ",
  "tone.chime": "زنګوله",
  "tone.chimeHint": "درې پورته غږونه",
  "tone.drop": "څاڅکی",
  "tone.dropHint": "د اوبو یو ښکته څاڅکی",
  "tone.silent": "خاموش",
  "tone.silentHint": "بې غږه",
  "storage.saved": "ستاسو حساب لپاره خوندي شوي",
  "storage.chats": "چټونه",
  "storage.texts": "متنی پیغامونه",
  "storage.media": "عکسونه، غږیز یادښتونه او سټیکرونه",
  "storage.documents": "اسناد",
  "storage.none": "هیڅ",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "حالتونه",
  "storage.statusesValue": "{mine} ستاسو · {others} نورو څخه",
  "storage.calls": "د زنګونو تاریخچې ریکارډونه",
  "storage.note": "چټونه د Parley په سرور کې دي، نو هره وسیله چې تاسو پکې ننوځئ دوی ښيي.",
  "storage.sent": "لیږل شوي",
  "storage.received": "ترلاسه شوي",
  "storage.mediaSent": "لیږل شوې انځورونه، ویډیوګانې، غږیز یادښتونه او فایلونه",
  "storage.mediaReceived": "ترلاسه شوي انځورونه، ویډیوګانې، غږیز یادښتونه او فایلونه",
  "storage.lessData": "د اړیکو لپاره لږ ډاټا وکاروئ",
  "storage.lessDataOn": "ټیټ کیفیت، لږ ډاټا",
  "storage.lessDataOff": "بشپړ کیفیت",
  "storage.lessDataNote": "د زنګونو کیفیت ټیټوي ترڅو زنګونه لږ موبایل ډاټا وکاروي.",
  "storage.usage": "د شبکې کارونه",
  "storage.usageNote": "له {date} راهیسې شمېرل شوي. زنګونه پکې شامل نه دي.",
  "storage.resetUsage": "احصایې بیا تنظیم کړئ",
  "storage.power": "د انرژۍ سپمول",
  "storage.powerOff": "بند",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "اتومات",
  "storage.powerNote": "ډیری حرکتونه او انځورونه بندوي ترڅو Parley لږ بیټرۍ وکاروي.",
  "storage.powerAutoNote": "کله چې بیټرۍ تر {percent} ټیټه وي او چارج نه شي، پخپله چالانېږي.",
  "storage.powerAutoNow": "همدا اوس چالان دی: بیټرۍ {percent} ده.",
  "storage.powerAutoUnknown": "دا براوزر نه وايي چې بیټرۍ څومره چارج ده، نو اتومات حالت دلته بند پاتې کېږي.",
  "a11y.motion": "حرکت او کنټراست",
  "a11y.reduceMotion": "حرکت کم کړئ",
  "a11y.reduceMotionSub": "ډیری انیمیشنونه بند کړئ",
  "a11y.highContrast": "لوړ کنټراست",
  "a11y.highContrastSub": "پیاوړي کرښې او متن",
  "a11y.textSize": "د متن اندازه",
  "a11y.sizeDefault": "ډیفالټ",
  "a11y.sizeLarger": "لوی",
  "a11y.sizeLargest": "خورا لوی",
  "a11y.textNote": "متن په ټوله اپلیکیشن کې لوی کېږي.",
  "help.setupSub": "ستاسو نوم او عکس، هغه چټونه چې راوړل یې غواړئ، او خبرتیاوې",
  "help.shortcutsSub": "لټون، نوې چټ، ارشیف، لیږل",
  "help.questions": "عام پوښتنې",
  "help.q1": "څوک څنګه ومومم؟",
  "help.a1": "په چټونو کې د لیکلو تڼۍ ټک کړئ او په نوم، کارن نوم یا تلیفون شمېره ولټوئ. یو څوک یوازې هغه وخت ښکاري چې Parley حساب ولري.",
  "help.q2": "ډله څنګه پیل کړم؟",
  "help.a2": "د لیکلو تڼۍ ټک کړئ، نوې ډله وټاکئ، خلک وټاکئ، بیا یې نوم ورکړئ.",
  "help.q3": "ټولنې څه دي؟",
  "help.a3": "یوه ټولنه یو د اعلاناتو چینل لري چې یوازې ادمینان پکې لیکي، او هغه ډلې چې غړي یې پیلوي. له ټولنو څخه یوې ټولنې ته ګډون وکړئ.",
  "help.q4": "پلان شوي زنګونه څنګه کار کوي؟",
  "help.a4": "زنګونه پرانیزئ او «پلان کړئ» ټک کړئ، یا د یو چا په معلوماتو کې «پلان کړئ» ټک کړئ. څوک، ورځ او وخت وټاکئ. Parley تاسو ته پنځه دقیقې مخکې یادونه کوي، او زنګ د «راتلونکي» لاندې د هغه له کارت څخه پیلېږي.",
  "help.q5": "د ډلې زنګونه څنګه کار کوي؟",
  "help.a5": "په ډله کې د زنګ تڼۍ ټک کړئ. غږیز یا ویډیويي زنګ په ډله کې هر هغه چا ته زنګ وهي چې وزګار وي؛ غږیز چټ هیچا ته زنګ نه وهي او نور چې کله وغواړي ګډون کوي. په ډله کې هر څوک کولی شي د چټ په سر کې له بینر څخه روان زنګ ته ګډون وکړي. تر ۶۴ کسانو پورې.",
  "help.q6": "چټ څنګه پټ کړم؟",
  "help.a6": "د هغه د معلوماتو پاڼه پرانیزئ او د چټ قفل پرانیزئ. دا د چټونو پورتنۍ قفل شوي چټونو ته لاړ شي، چې ستاسو د PIN سره پرانیستل کېږي.",
  "help.version": "Parley {version}", // en
  "home.pick": "یوه برخه وټاکئ ترڅو خپل تنظیمات وګورئ او بدل یې کړئ.",
  "chats.theme": "د چټ بڼه",
  "wallpaper.plain": "ساده",
  "wallpaper.photo": "ستاسو عکس",
  "wallpaper.upload": "عکس پورته کړئ",
  "wallpaper.change": "عکس بدل کړئ",
  "wallpaper.uploading": "عکس پورته کېږي…",
  "wallpaper.photoSet": "عکس د چټ بڼه وټاکل شو",
  "wallpaper.photoRemoved": "عکس لرې شو",
  "wallpaper.remove": "عکس لرې کړئ",
  "privacy.seen": "نور څه وینی",
  "privacy.seenNote": "زما اړیکې هغه خلک دي چې تاسو ورسره چټ یا زنګ کړی دی.",
  "privacy.everyoneSub": "هر څوک په Parley کې",
  "privacy.contactsSub": "هغه کسان چې سره مو چټ کړی یا زنګ مو وهلی",
  "privacy.hiddenSub": "له هرچا پټ",
  "privacy.noAddSub": "هیچا نشي کولی تاسو اضافه کړي",
  "privacy.photoNote": "هغه کسان چې ستاسو عکس نشي لیدلی، ستاسو لومړي توري وینی.",
  "privacy.blockedTitle": "بلاک شوي",
  "privacy.blockedNote": "بلاک شوي خلک نشي کولی تاسو ته پیغام ولېږي، زنګ ووهي یا ستاسو پروفایل ووینی.",
  "privacy.howToBlock": "د بلاک کولو لپاره د هغه کس د چټ معلومات پرانیزئ.",
  "privacy.unblock": "بلاک لرې کړئ",
  "privacy.unblockName": "{name} بلاک لرې کړئ",
  "notify.style": "د خبرتیا ډول",
  "home.invite": "ملګری ته بلنه ورکړئ",
  "home.inviteSub": "چاته د Parley لینک ولېږئ",
  "home.inviteText": "په Parley کې زما سره یوځای شئ",
  "help.feedbackSub": "ټیم ته ووایاست چې څه کار کوي او څه نه کوي",
  "help.privacy": "د محرمیت پالیسي",
  "help.privacySub": "Parley ستاسو معلومات څنګه اداره کوي",
  "section.manageStorage": "ذخیره اداره کړئ",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "کله چې بند وي، عکسونه د لیږلو دمخه کوچني کېږي.",
  "storage.device": "پدې وسیله کې",
  "storage.manage": "ذخیره اداره کړئ",
  "storage.manageSub": "{size} رسنۍ پدې وسیله کې",
  "storage.manageSubNone": "تر اوسه پدې وسیله کې رسنۍ نه ساتل کېږي",
  "storage.network": "شبکه",
  "autoDownload.title": "د رسنۍ اتومات ډاونلوډ",
  "autoDownload.mobile": "کله چې موبایل ډاټا کاروئ",
  "autoDownload.wifi": "کله چې په Wi-Fi وصل یاست",
  "autoDownload.none": "هیڅ رسنۍ نه",
  "autoDownload.all": "ټولې رسنۍ",
  "autoDownload.photos": "عکسونه",
  "autoDownload.audio": "آډیو",
  "autoDownload.videos": "ویډیوګانې",
  "autoDownload.documents": "اسناد",
  "autoDownload.audioSub": "غږیز پیغامونه او آډیو فایلونه",
  "autoDownload.documentsSub": "پدې وسیله کې ساتل کېږي، نو سمدستي پرانیستل کېږي",
  "autoDownload.note": "ستاسو خپلې رسنۍ تل ښکاري. کمپیوټرونه تل د Wi-Fi په توګه شمېرل کېږي.",
  "autoDownload.sheetNote": "هغه څه چې ټیک شوي پدې شبکه کې پخپله ډاونلوډ کېږي. پاتې ټول د ټک انتظار کوي.",
  "quality.title": "د رسنۍ د پورته کولو کیفیت",
  "quality.row": "عکسونه او ویډیوګانې",
  "quality.standard": "معیاري کیفیت",
  "quality.standardSub": "کوچنی او د لیږلو لپاره چټک، په موبایل ډاټا کې غوره",
  "quality.hd": "HD کیفیت",
  "quality.hdSub": "ډیر څرګند، او شاوخوا څلور چنده لوی",
  "quality.note": "هر عکس او ویډیو لا هم بل ډول لېږلی شئ: د لېږلو دمخه HD ټک کړئ.",
  "manage.onDevice": "پدې وسیله کې رسنۍ",
  "manage.legendMedia": "رسنۍ",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "هغه ذخیره چې دا براوزر Parley ته ورکوي: {media} رسنۍ، {other} نور معلومات، {free} وړیا",
  "manage.honest": "دلته ړنګول یوازې پدې وسیله کې ځای خالي کوي. فایلونه بیا ډاونلوډ کېږي کله چې یې پرانیزئ.",
  "manage.review": "توکي وګورئ او ړنګ کړئ",
  "manage.large": "تر ۵ MB لوی",
  "manage.chats": "چټونه",
  "manage.statuses": "حالتونه",
  "manage.other": "Other media",
  "manage.otherSub": "له هغو چټونو څخه چې دا براوزر وروستیو کې نه دي پرانیستي",
  "manage.count_one": "{count} فایل · {size}",
  "manage.count_other": "{count} فایلونه · {size}",
  "manage.files_one": "{count} فایل",
  "manage.files_other": "{count} فایلونه",
  "manage.emptyTitle": "دلته لا څه نه دي ساتل شوي",
  "manage.emptyText": "هغه رسنۍ چې تاسو یې پرانیزئ پدې وسیله کې ساتل کېږي، نو هیڅکله دوه ځله ډاونلوډ نه کېږي.",
  "manage.sort": "ترتیب",
  "manage.largest": "تر ټولو لوی",
  "manage.newest": "تر ټولو نوی",
  "manage.selectAll": "ټول وټاکئ",
  "manage.selectNone": "هیڅ مه ټاکئ",
  "manage.selected_one": "{count} وټاکل شو · {size}",
  "manage.selected_other": "{count} وټاکل شول · {size}",
  "manage.delete": "له دې وسیلې ړنګ کړئ",
  "manage.deleteTitle_one": "{count} فایل له دې وسیلې ړنګ کړئ؟",
  "manage.deleteTitle_other": "{count} فایلونه له دې وسیلې ړنګ کړئ؟",
  "manage.deleteBody": "دوی په چټ کې پاتې کېږي. کله چې یې پرانیزئ، له Parley سرور څخه بیا ډاونلوډ کېږي.",
  "manage.freeUp": "ځای خالي کړئ",
  "manage.freeUpTitle": "{size} خالي کړئ؟",
  "manage.freeUpBody": "پیغامونه پاتې کېږي. د دې چټ عکسونه، ویډیوګانې، غږیز پیغامونه او اسناد له دې وسیلې ځي، او کله چې یې پرانیزئ بیا ډاونلوډ کېږي.",
  "manage.freed": "{size} خالي شو",
  "manage.pick": "{name} وټاکئ",
  "manage.chatEmpty": "د دې چټ هیڅ شی پدې وسیله کې نشته",
  "manage.back": "بیرته د ذخیرې اداره کولو ته",
  "manage.file": "فایل",
  "section.payments": "تادیې",
  "home.paymentsSub": "د تادیې غوښتنو لپاره ستاسو UPI ID",
  "payments.yourId": "ستاسو UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "یو UPI ID لکه name@bank ولیکئ.",
  "payments.nameLabel": "هغه نوم چې تادیه کوونکو ته ښودل کېږي",
  "payments.sealedNote": "ستاسو د خپلو وسیلو لپاره کوډ شوی. نور یې یوازې په هغو تادیې کارتونو کې ویني چې تاسو ورلیږئ.",
  "payments.saved": "UPI ID خوندي شو",
  "payments.cantSave": "دا وسیله لا نشي کولی خوندي یې کړي. Parley په خپلو بلو وسیلو کې پرانیزئ، بیا هڅه وکړئ.",
  "payments.emptyTitle": "خپل UPI ID اضافه کړئ",
  "payments.emptyBody": "ترڅو خلک د تادیې له غوښتنې، په خپل UPI اپلیکېشن کې تاسو ته تادیه وکړي. دا ستاسو د وسیلو لپاره کوډ شوی؛ نور یې یوازې په هغو کارتونو کې ویني چې تاسو ورلیږئ.",
  "payments.add": "UPI ID اضافه کړئ",
  "payments.change": "UPI ID بدل کړئ",
  "payments.shownAs": "د {name} په توګه ښودل کېږي",
  "payments.idNote": "د تادیې هغه غوښتنې چې تاسو یې لیږئ دا UPI ID لري، په کارت کې کوډ شوی.",
  "payments.showQr": "زما UPI QR وښایئ",
  "payments.showQrSub": "یو کوډ چې هر څوک یې سکین کولی شي ترڅو تاسو ته تادیه وکړي",
  "payments.qrLabel": "{name} ته د تادیې لپاره د UPI QR کوډ",
  "payments.qrScan": "د تادیې لپاره د هر UPI اپلیکېشن سره سکین کړئ",
  "payments.remove": "UPI ID لرې کړئ",
  "payments.removeTitle": "خپل UPI ID لرې کړئ؟",
  "payments.removeBody": "دا ستاسو له ټولو وسیلو لرې کېږي. هغه کارتونه چې تاسو مخکې لېږلي دي، خپل UPI ID ساتي.",
  "payments.lockedTitle": "ستاسو په نورو وسیلو کې خوندي دی",
  "payments.lockedSub": "کوډ شوی ترڅو یوازې ستاسو وسیلې یې ولولي",
  "payments.lockedNote": "دلته ښکاري کله چې ستاسو له نورو وسیلو څخه یوه چې Parley پکې پرانیستی وي، دې وسیلې ته کیلي ولېږي.",
  "payments.lockedForm": "ستاسو خوندي UPI ID ستاسو د نورو وسیلو لپاره کوډ شوی او دلته لا نشي لوستل کېدای. Parley په یوې کې پرانیزئ، یا یې دلته ولیکئ.",
  "payments.howTitle": "تادیې څنګه کار کوي",
  "payments.how1": "په چټ کې “ضمیمه ← تادیه” له یو چا غواړي چې تاسو ته تادیه وکړي، په ډله کې حساب ویشي، یا یو چا ته تادیه کوي. “په UPI تادیه وکړئ” د تادیه کوونکي خپل UPI اپلیکېشن د ډک شوي مبلغ سره پرانیزي؛ په کمپیوټر کې د سکین لپاره یو UPI QR کوډ ښیي.",
  "payments.how2": "Parley پیسې نه لېږدوي او تادیې نه ویني. “ما تادیه کړه” او “ترلاسه شو” هغه څه دي چې خلک په کارت ټک کوي، نو د ډاډ لپاره خپل UPI اپلیکېشن یا بانک وګورئ.",
  "payments.how3": "کارتونه له سره تر پایه کوډ شوي دي: سرور هیڅکله مبلغ، یادښت یا د هیچا UPI ID نه ویني.",
  "import.auto": "په فایل کې هر چټ په یو وار راځي. Parley په هر یو کې ستاسو نوم پیدا کوي.",
  "import.source.whatsapp": "هغه .zip یا .txt وټاکئ چې تاسو صادر کړی",
  "import.source.telegram": "هغه result.json وټاکئ چې تاسو صادر کړی",
  "chatBackup.downloaded": "ډاونلوډ شو",
  "chats.callLogKeep": "تر ړنګولو پورې وساتئ",
  "chats.callLogKeepSub": "زنګونه تر هغه پاتې کېږي چې تاسو یې ړنګ کړئ.",
  "chats.callLogDay": "۱ ورځ",
  "chats.callLogDaySub": "زنګونه د یوې ورځې وروسته ړنګېږي.",
  "chats.callLogWeek": "۱ اونۍ",
  "chats.callLogWeekSub": "زنګونه د یوې اونۍ وروسته ړنګېږي.",
  "chats.callLogQuarter": "۳ میاشتې",
  "chats.callLogQuarterSub": "زنګونه د درې میاشتو وروسته ړنګېږي.",
  "data.downloadAction": "ډاونلوډ",
  "data.started": "ډاونلوډ پیل شو",
  "data.preparing": "ستاسو ډاونلوډ چمتو کېږي",
  "notify.status": "حالت",
  "notify.statusSub": "خبرتیا کله چې څوک په یوه حالت کې تاسو یادوي",
  "notify.outgoingSound": "د لېږل شویو پیغامونو غږ",
  "notify.outgoingSoundSub": "کله چې پیغام لېږئ د چټ غږ غږوي",
  "security.title": "امنیت",
  "security.notify": "امنیتي خبرتیاوې",
  "appearance.themeAuto": "اتومات",
  "appearance.themeNote": "اتومات ستاسو د تلیفون روښانه یا تیاره تنظیم تعقیبوي.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "کله چې ستاسو حساب په نوي ځای کې ننوځي، په خپلو نورو وسیلو کې خبرتیا ترلاسه کړئ.",
  "security.alertTitle": "ستاسو حساب ته نوی ننوتل",
  "security.alertBody": "{device}. که دا تاسو نه وئ، په تنظیمات ← نښلېدلې وسیلې کې یې وباسئ.",
  "strict.group": "سخت حالت",
  "strict.title": "سخت حالت",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "د هغو چا لپاره چې ښايي په نښه شي: خبریالان، فعالان، عامه څېرې، یا هغه څوک چې ځورول کېږي.",
  "strict.onNote": "هغه تنظیمات چې بدل کړي یې، تر هغه ساتل کېږي چې دا چالان وي. بندول یې لکه مخکې بیرته راګرځوي.",
  "strict.held": "سخت حالت دا ټاکي. بدلولو لپاره یې بند کړئ.",
  "strict.heldShort": "کله چې سخت حالت چالان وي، بند دی",
  "strict.askTitle": "سخت حالت چالان کړئ؟",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "امنیتي خبرتیاوې چالانې پاتې کېږي",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "چالان کړئ",
  "strict.turnedOn": "سخت حالت چالان دی",
  "strict.turnedOff": "سخت حالت بند دی. ستاسو تنظیمات لکه مخکې بیرته راغلل.",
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

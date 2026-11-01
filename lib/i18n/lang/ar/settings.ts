import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ar: Translation<typeof en> = {
  "import.contacts.title": "جهات الاتصال من ملف",
  "import.contacts.text": "استخدم ملف جهات الاتصال (.vcf) من هاتفك أو iCloud أو Google Contacts.",
  "import.contacts.choose": "اختر ملف جهات الاتصال",
  "import.contacts.count_one": "{count} جهة اتصال لها رقم",
  "import.contacts.count_other": "{count} جهة اتصال لها رقم",
  "import.contacts.count_two": "{count} جهتا اتصال لهما رقم",
  "import.contacts.count_few": "{count} جهات اتصال لها رقم",
  "import.contacts.count_many": "{count} جهة اتصال لها رقم",
  "import.contacts.find": "ابحث في Parley",
  "import.contacts.error": "لا توجد جهات اتصال لها رقم في هذا الملف.",
  "import.row.title": "استيراد المحادثات",
  "import.row.sub": "استيراد المحادثات من WhatsApp أو Telegram",
  "import.title": "المحادثات المستوردة",
  "import.empty.title": "لا توجد محادثات مستوردة",
  "import.empty.text": "الدردشات التي تستوردها مشفّرة من الطرف إلى الطرف. تظهر على جميع أجهزتك، ولا يستطيع Parley قراءتها.",
  "import.count_one": "{count} رسالة",
  "import.count_other": "{count} رسالة",
  "import.count_two": "{count} رسالتان",
  "import.count_few": "{count} رسائل",
  "import.count_many": "{count} رسالة",
  "import.files_one": "{count} ملف",
  "import.files_other": "{count} ملف",
  "import.files_two": "{count} ملفان",
  "import.files_few": "{count} ملفات",
  "import.files_many": "{count} ملفًا",
  "import.choose": "اختر ملفًا",
  "import.another": "اختر ملفًا آخر",
  "import.reading": "جارٍ قراءة الملف…",
  "import.review.title": "اختر ما تريد استيراده",
  "import.review.text": "حدد المحادثات التي تريد استيرادها. ثم اختر اسمك في كل واحدة منها.",
  "import.review.me": "أي اسم هو اسمك؟",
  "import.review.notSure": "غير متأكد",
  "import.review.import_one": "استيراد {count} محادثة",
  "import.review.import_other": "استيراد {count} محادثة",
  "import.review.import_two": "استيراد {count} محادثتين",
  "import.review.import_few": "استيراد {count} محادثات",
  "import.review.import_many": "استيراد {count} محادثة",
  "import.review.none": "اختر محادثة",
  "import.saving": "جارٍ الاستيراد… {done} من {total}",
  "import.done.title": "تم استيراد المحادثات",
  "import.done.text": "هي هنا الآن، وتصل إلى أجهزتك الأخرى أثناء المزامنة.",
  "import.missing_one": "{count} ملف غير موجود في التصدير، لذلك لا يمكن عرضه.",
  "import.missing_other": "{count} ملف غير موجود في التصدير، لذلك لا يمكن عرضه.",
  "import.missing_two": "{count} ملفان غير موجودين في التصدير، لذلك لا يمكن عرضهما.",
  "import.missing_few": "{count} ملفات غير موجودة في التصدير، لذلك لا يمكن عرضها.",
  "import.missing_many": "{count} ملفًا غير موجود في التصدير، لذلك لا يمكن عرضه.",
  "import.error.notExport": "هذا ليس ملف تصدير من WhatsApp أو Telegram.",
  "import.error.read": "تعذّر على Parley قراءة هذا الملف.",
  "import.viewer.note": "مشفّرة من الطرف إلى الطرف. لا يستطيع Parley قراءة هذه الدردشات، وتظهر على جميع أجهزتك.",
  "import.syncing": "جارٍ الإرسال إلى أجهزتك الأخرى…",
  "import.media.missing": "غير موجود في التصدير",
  "import.media.open": "فتح",
  "import.remove": "إزالة المحادثة",
  "import.remove.title": "إزالة هذه المحادثة؟",
  "import.remove.text": "تُحذف من هذا الجهاز ومن أجهزتك الأخرى. لم يتغير ملف التصدير.",
  "import.remove.confirm": "إزالة",
  "import.how.title": "كيفية التصدير",
  "import.how.whatsapp": "في WhatsApp، افتح المحادثة واختر تصدير الدردشة. اختر تضمين الوسائط لإدراج الصور والرسائل الصوتية، ثم احفظ الملف.",
  "import.how.telegram": "في Telegram Desktop، اختر تصدير سجل الدردشة واختر JSON. ثم اختر هذا الملف هنا.",
  "privacy.messagesQuestion": "من يمكنه مراسلتك",
  "privacy.messagesNote": "من لا يستطيع مراسلتك يُبلَّغ بذلك عندما يحاول بدء دردشة.",
  "privacy.noMessagesSub": "لا يستطيع أحد بدء محادثة معك",
  "backup.sub": "احفظ رسائلك في ملف لا يفتحه إلا كلمة المرور الخاصة بالنسخة",
  "backup.saveTitle": "حفظ نسخة احتياطية",
  "backup.saveBody": "يكتب Parley الرسائل التي قرأها هذا المتصفح في ملف واحد ويشفّره بكلمة المرور التي تختارها. لا يحتفظ Parley بالملف. إذا فقدت كلمة المرور فلن يمكن فتح النسخة.",
  "backup.passphrase": "كلمة المرور",
  "backup.again": "أعد كتابتها",
  "backup.save": "حفظ النسخة",
  "backup.saving": "جارٍ إنشاء النسخة…",
  "backup.saved_one": "تم حفظ نسخة تحتوي على رسالة واحدة.",
  "backup.saved_other": "تم حفظ نسخة تحتوي على {count} رسالة.",
  "backup.saved_few": "تم حفظ نسخة تحتوي على {count} رسائل.",
  "backup.saved_many": "تم حفظ نسخة تحتوي على {count} رسالة.",
  "backup.restoreTitle": "استعادة نسخة احتياطية",
  "backup.restoreBody": "اختر ملف النسخة الاحتياطية وأدخل كلمة المرور الخاصة بها. ستعود الرسائل إلى هذا المتصفح وتُعاد تحميل الصفحة.",
  "backup.file": "ملف النسخة الاحتياطية",
  "backup.restore": "استعادة",
  "backup.restoring": "جارٍ الاستعادة…",
  "backup.restored_one": "تمت استعادة رسالة واحدة. جارٍ إعادة التحميل…",
  "backup.restored_other": "تمت استعادة {count} رسالة. جارٍ إعادة التحميل…",
  "backup.restored_few": "تمت استعادة {count} رسائل. جارٍ إعادة التحميل…",
  "backup.restored_many": "تمت استعادة {count} رسالة. جارٍ إعادة التحميل…",
  "section.chatBackup": "النسخ الاحتياطي للدردشات",
  "chatBackup.row": "النسخ الاحتياطي للدردشات",
  "chatBackup.rowOff": "متوقف",
  "chatBackup.rowLast": "آخر نسخة احتياطية: {when}",
  "chatBackup.rowNone": "مفعّل، ولم تكتمل النسخة الاحتياطية الأولى بعد",
  "chatBackup.offTitle": "انسخ دردشاتك احتياطيًا",
  "chatBackup.offBody": "استعد رسائلك إذا فقدت هاتفك أو غيّرته، دون الحاجة إلى جهاز آخر. لا يفتح النسخة الاحتياطية سوى مفتاح الاسترداد أو مفتاح المرور الخاص بك. ولا يستطيع Parley فتحها.",
  "chatBackup.turnOn": "تفعيل النسخ الاحتياطي",
  "chatBackup.onTitle": "دردشاتك محفوظة احتياطيًا",
  "chatBackup.noneYetTitle": "النسخ الاحتياطي مفعّل",
  "chatBackup.noneYet": "لم تكتمل النسخة الاحتياطية الأولى بعد.",
  "chatBackup.lastBackup": "آخر نسخة احتياطية",
  "chatBackup.size": "الحجم",
  "chatBackup.when": "{day}، {time}",
  "chatBackup.madeHere": "أُنشئت على هذا الجهاز",
  "chatBackup.madeOn": "أُنشئت على {device}",
  "chatBackup.otherDevice": "يُنشئ {device} نسخك الاحتياطية. انسخ الآن لتُنشأ على هذا الجهاز بدلًا من ذلك.",
  "chatBackup.deviceGone": "سجّل الجهاز الذي أنشأ نسخك الاحتياطية الخروج. انسخ الآن لمواصلة العمل من هذا الجهاز.",
  "chatBackup.olderOnServer": "يعرض خادم Parley نسخة احتياطية أقدم من آخر نسخة أنشأها هذا الجهاز، لذا يجب إنشاء نسخة جديدة الآن.",
  "chatBackup.backUpNow": "انسخ الآن",
  "chatBackup.preparing": "جارٍ ختم رسائلك…",
  "chatBackup.backingUp": "جارٍ النسخ الاحتياطي… {percent}",
  "chatBackup.sent": "أُرسل {size}، مشفّر من الطرف إلى الطرف",
  "chatBackup.finishing": "جارٍ الإنهاء…",
  "chatBackup.doneToast": "تم النسخ الاحتياطي لدردشاتك.",
  "chatBackup.settings": "نسخ احتياطي",
  "chatBackup.frequency": "النسخ الاحتياطي تلقائيًا",
  "chatBackup.daily": "يوميًا",
  "chatBackup.dailySub": "مرة واحدة يوميًا، أثناء فتح Parley",
  "chatBackup.weekly": "أسبوعيًا",
  "chatBackup.weeklySub": "مرة واحدة أسبوعيًا، أثناء فتح Parley",
  "chatBackup.monthly": "شهريًا",
  "chatBackup.monthlySub": "مرة واحدة شهريًا، أثناء فتح Parley",
  "chatBackup.off": "متوقف",
  "chatBackup.offSub": "فقط عندما تضغط «انسخ الآن»",
  "chatBackup.videos": "تضمين مقاطع الفيديو",
  "chatBackup.videosOn": "تُشغَّل مقاطع الفيديو على هاتف جديد",
  "chatBackup.videosOff": "تبقى مقاطع الفيديو مقفلة على هاتف جديد",
  "chatBackup.wifi": "النسخ الاحتياطي عبر Wi-Fi فقط",
  "chatBackup.wifiOn": "تنتظر النسخ التلقائية حتى الاتصال بشبكة Wi-Fi",
  "chatBackup.wifiOff": "تستخدم النسخ التلقائية بيانات الهاتف المحمول أيضًا",
  "chatBackup.settingsNote": "تحتوي النسخة الاحتياطية على نص رسائلك ومفاتيح صورك ومقاطع الفيديو والمستندات. أما الملفات نفسها فتبقى مختومة على خادم Parley، لتبقى النسخة صغيرة.",
  "chatBackup.protection": "التشفير من الطرف إلى الطرف",
  "chatBackup.byKey": "محمية بمفتاح استرداد",
  "chatBackup.byKeySub": "يفتحها مفتاحك المكوّن من 64 رقمًا",
  "chatBackup.byPasskey": "محمية بمفتاح مرور",
  "chatBackup.byPasskeySub": "تفتحها بصمة إصبعك أو وجهك أو قفل شاشتك",
  "chatBackup.protectionNote": "لا يستطيع Parley فتح نسختك الاحتياطية أو إعادة ضبط مفتاحها. وبدون مفتاحك أو مفتاح المرور الخاص بك، لا يمكن استعادة النسخة.",
  "chatBackup.changeTitle": "تغيير الحماية",
  "chatBackup.changeKey": "تغيير مفتاح الاسترداد",
  "chatBackup.changeKeySub": "احصل على مفتاح جديد. سيتوقف القديم عن العمل.",
  "chatBackup.usePasskey": "استخدم مفتاح مرور بدلًا من ذلك",
  "chatBackup.usePasskeySub": "افتحها ببصمة إصبعك أو وجهك أو قفل الشاشة",
  "chatBackup.useKey": "استخدم مفتاح استرداد بدلًا من ذلك",
  "chatBackup.useKeySub": "مفتاح من 64 رقمًا يعمل على أي هاتف",
  "chatBackup.changeNote": "تُختَم نسختك الاحتياطية من جديد فورًا. تتوقف الحماية القديمة عن العمل بعد اكتمال ذلك.",
  "chatBackup.restoreRow": "الاستعادة من نسخة احتياطية",
  "chatBackup.restoreRowSub": "استعادة الرسائل من نسختك الاحتياطية على هذا الجهاز",
  "chatBackup.fileGroup": "ملف النسخة الاحتياطية",
  "chatBackup.fileRow": "ملف النسخة الاحتياطية",
  "chatBackup.turnOff": "إيقاف النسخ الاحتياطي",
  "chatBackup.turnOffSub": "يحذف نسختك الاحتياطية من خادم Parley",
  "chatBackup.turnOffTitle": "هل تريد إيقاف النسخ الاحتياطي للدردشات؟",
  "chatBackup.turnOffBody": "تُحذف نسختك الاحتياطية من خادم Parley الآن. تبقى الرسائل على أجهزتك.",
  "chatBackup.turnOffAction": "إيقاف",
  "chatBackup.turnedOff": "تم إيقاف النسخ الاحتياطي للدردشات، وحُذفت نسختك الاحتياطية.",
  "chatBackup.protectTitle": "احمِ نسختك الاحتياطية",
  "chatBackup.protectBody": "اختر ما يفتح نسختك الاحتياطية. لا يستطيع Parley فتحها، ولا يستطيع إعادة ضبطها نيابةً عنك.",
  "chatBackup.passkeyOption": "مفتاح المرور",
  "chatBackup.passkeyOptionSub": "بصمة إصبعك أو وجهك أو قفل شاشتك. الأفضل عندما تنتقل مفاتيح المرور معك إلى هاتف جديد.",
  "chatBackup.passkeyNo": "لا يستطيع هذا المتصفح قفل نسخة احتياطية بمفتاح مرور.",
  "chatBackup.keyOption": "مفتاح استرداد من 64 رقمًا",
  "chatBackup.keyOptionSub": "اكتبه أو احفظه في مدير كلمات المرور. يعمل على أي هاتف.",
  "chatBackup.recommended": "موصى به",
  "chatBackup.continue": "متابعة",
  "chatBackup.keyTitle": "مفتاح الاسترداد الخاص بك",
  "chatBackup.keyBody": "اكتبه أو احفظه في مكان آمن، بعيدًا عن هذا الهاتف. ستحتاج إليه لاستعادة دردشاتك، ولا يستطيع Parley عرضه مرة أخرى.",
  "chatBackup.keyAria": "مفتاح الاسترداد، 16 مجموعة من 4 أرقام",
  "chatBackup.copy": "نسخ",
  "chatBackup.copied": "تم نسخ المفتاح. الصقه في مكان آمن.",
  "chatBackup.download": "حفظ كملف",
  "chatBackup.saved": "لقد حفظته",
  "chatBackup.group": "المجموعة {n}",
  "chatBackup.groupDigits": "المجموعة {n}: {digits}",
  "chatBackup.confirmTitle": "أكّد مفتاحك",
  "chatBackup.confirmBody": "اكتب المجموعتين {a} و{b} من مفتاح الاسترداد، لتتأكد أنه بحوزتك.",
  "chatBackup.confirmWrong": "هذا لا يطابق مفتاحك. تحقّق من المجموعتين وحاول مرة أخرى.",
  "chatBackup.showAgain": "عرض المفتاح",
  "chatBackup.confirm": "تفعيل النسخ الاحتياطي",
  "chatBackup.confirmChange": "استخدم المفتاح الجديد",
  "chatBackup.passkeyWaiting": "استخدم مفتاح المرور لقفل النسخة الاحتياطية…",
  "chatBackup.passkeyName": "النسخ الاحتياطي للدردشات",
  "chatBackup.keyFileTitle": "النسخ الاحتياطي لدردشات Parley: مفتاح الاسترداد لـ @{handle}",
  "chatBackup.keyFileNote": "احتفظ به في مكان آمن، بعيدًا عن هاتفك. يفتح نسخة دردشاتك الاحتياطية، ولا يستطيع Parley إعادة ضبطه.",
  "chatBackup.restoreTitle": "استعادة دردشاتك",
  "chatBackup.restoreFrom": "نسخة احتياطية من {when}",
  "chatBackup.restoreSize": "{size}، أُنشئت على {device}",
  "chatBackup.restoreBody": "أدخل مفتاح الاسترداد الذي حفظته عند تفعيل النسخ الاحتياطي.",
  "chatBackup.restorePasskeyBody": "هذه النسخة الاحتياطية مقفلة بمفتاح مرور. استخدمه لاستعادة دردشاتك.",
  "chatBackup.keyLabel": "مفتاح الاسترداد",
  "chatBackup.keyPlaceholder": "64 رقمًا",
  "chatBackup.keyCount": "{count} من 64 رقمًا",
  "chatBackup.restore": "استعادة",
  "chatBackup.restorePasskey": "الاستعادة بمفتاح المرور",
  "chatBackup.notNow": "ليس الآن",
  "chatBackup.checking": "جارٍ التحقق من مفتاحك…",
  "chatBackup.downloading": "{got} من {total}",
  "chatBackup.restoring": "جارٍ الاستعادة… {percent}",
  "chatBackup.restoredTitle": "تمت استعادة الدردشات",
  "chatBackup.restored_one": "عادت {count} رسالة من نسختك الاحتياطية.",
  "chatBackup.restored_other": "تمت استعادة {count} من رسائل نسختك الاحتياطية.",
  "chatBackup.restoredNone": "كل ما في نسختك الاحتياطية موجود على هذا الجهاز بالفعل.",
  "chatBackup.restoredNote": "تظهر الرسالة التي وصلت بعد {when} عبارة «في انتظار هذه الرسالة» حتى تضغط «اطلب مرة أخرى»، فيُرسلها هاتف المُرسِل من جديد.",
  "chatBackup.close": "تم",
  "chatBackup.unlockTitle": "النسخ الاحتياطي من هذا الجهاز",
  "chatBackup.unlockBody": "أدخل مفتاح الاسترداد مرة واحدة، ليتمكن هذا الجهاز من إنشاء نسخك الاحتياطية.",
  "chatBackup.unlockPasskeyBody": "استخدم مفتاح المرور مرة واحدة، ليتمكن هذا الجهاز من إنشاء نسخك الاحتياطية.",
  "chatBackup.unlock": "متابعة",
  "chatBackup.unlockPasskey": "استخدم مفتاح المرور",
  "chatBackup.offerOther": "يمكنك أيضًا الموافقة على هذا الجهاز من هاتف أو كمبيوتر سجّلت الدخول إليه.",
  "back": "العودة إلى الإعدادات",
  "title": "الإعدادات",
  "section.account": "الحساب",
  "section.privacy": "الخصوصية",
  "section.devices": "الأجهزة المرتبطة",
  "section.chats": "الدردشات",
  "section.notifications": "الإشعارات",
  "section.appearance": "المظهر",
  "section.accessibility": "تسهيلات الاستخدام",
  "section.storage": "بياناتك",
  "section.help": "المساعدة والمعلومات",
  "section.notFound": "الصفحة غير موجودة",
  "section.missing": "صفحة الإعدادات هذه غير موجودة.",
  "appearance.theme": "السمة",
  "appearance.themeLight": "فاتحة",
  "appearance.themeDark": "داكنة",
  "appearance.languageHint": "تتغيّر القوائم والتسميات فورًا، وتبقى الرسائل باللغة التي كُتبت بها.",
  "home.aboutEmpty": "أضف نبذة",
  "home.accountSub": "الملف الشخصي، اسم المستخدم، كلمة المرور",
  "home.privacySub": "آخر ظهور، إيصالات القراءة",
  "home.devicesSub": "أين سجّلت الدخول",
  "home.chatsSub": "النسخ الاحتياطي، السجل، جودة الصور",
  "home.notificationsSub": "الرسائل والمجموعات والمكالمات",
  "home.accessibilitySub": "السمة، حجم النص، اللغة",
  "home.helpSub": "أسئلة، الإبلاغ عن خطأ، الخصوصية",
  "home.signOut": "تسجيل الخروج",
  "home.signingOut": "جارٍ تسجيل الخروج…",
  "home.signOutTitle": "هل تريد تسجيل الخروج من Parley؟",
  "home.signOutBody": "سينسى هذا المتصفح محادثاتك ومفاتيحك. يمكنك تسجيل الدخول من جديد في أي وقت.",
  "home.signOutAction": "تسجيل الخروج",
  "home.signedInAs": "مسجّل الدخول باسم {handle}",
  "account.photoUpdated": "تم تحديث صورة الملف الشخصي",
  "account.photoRemoved": "تمت إزالة صورة الملف الشخصي",
  "account.name": "الاسم",
  "account.about": "النبذة",
  "account.saveProfile": "حفظ الملف الشخصي",
  "account.profileSaved": "تم حفظ الملف الشخصي",
  "account.saving": "جارٍ الحفظ…",
  "profile.editName": "تعديل الاسم",
  "profile.editAbout": "تعديل النبذة",
  "profile.addAbout": "أضف سطرًا عن نفسك",
  "profile.hint": "اضغط على اسمك أو نبذتك أو صورة الغلاف لتغييرها.",
  "profile.bannerUpdated": "تم تحديث صورة الغلاف",
  "profile.bannerRemoved": "تمت إزالة صورة الغلاف",
  "qr.open": "رمز QR",
  "qr.title": "رمز QR",
  "qr.mine": "رمزي",
  "qr.scan": "مسح الرمز",
  "qr.contact": "جهة اتصال على Parley",
  "qr.codeLabel": "رمز QR لمراسلة {name} على Parley",
  "qr.private": "رمز QR الخاص بك خاص. يمكن لأي شخص تشاركه معه أن يمسحه لمراسلتك، حتى لو كانت مراسلتك مقتصرة على جهات اتصالك.",
  "qr.copyLink": "نسخ الرابط",
  "qr.copied": "تم نسخ الرابط",
  "qr.shareText": "راسل {name} على Parley",
  "qr.reset": "إعادة تعيين رمز QR",
  "qr.resetTitle": "هل تريد إعادة تعيين رمز QR؟",
  "qr.resetBody": "سيتوقف رمز QR ورابطك الحاليان عن العمل، وسيحتاج كل من لديه أيٌّ منهما إلى رمزك الجديد.",
  "qr.resetAction": "إعادة تعيين",
  "qr.resetDone": "تمت إعادة تعيين رمز QR",
  "qr.pointCamera": "وجّه الكاميرا نحو رمز QR من Parley",
  "qr.scanHint": "امسح رمز QR من Parley لشخص ما لترى من هو وتراسله.",
  "qr.fromPhoto": "المسح من صورة",
  "qr.scanAgain": "المسح مرة أخرى",
  "qr.reading": "جارٍ قراءة الصورة…",
  "bump.open": "اصطدم للمشاركة",
  "bump.title": "اصطدم للمشاركة",
  "bump.listenTitle": "قرّب الهاتفين من بعضهما",
  "bump.timeout": "لم يقترب أي هاتف بما يكفي",
  "bump.again": "حاول مرة أخرى",
  "bump.noSound": "هذا المتصفح لا يستطيع المشاركة بالصوت",
  "bump.micOff": "اسمح بالميكروفون لـ Parley للاصطدام",
  "bump.save": "حفظ جهة الاتصال",
  "bump.notNow": "ليس الآن",
  "bump.saved": "تم الحفظ في جهات اتصالك",
  "username.title": "اسم المستخدم",
  "username.changed": "أصبح اسم المستخدم الخاص بك {handle}",
  "username.wait": "غيّرت اسم المستخدم مؤخرًا. يمكنك تغييره مرة أخرى في {date}.",
  "username.invalid": "استخدم من 3 إلى 24 حرفًا لاتينيًا صغيرًا أو رقمًا أو نقطة أو شرطة سفلية.",
  "username.rules": "من 3 إلى 24 حرفًا لاتينيًا صغيرًا أو رقمًا أو نقطة أو شرطة سفلية. يمكنك تغييره مرة كل 14 يومًا.",
  "username.change": "تغيير اسم المستخدم",
  "phone.title": "رقم الهاتف",
  "phone.placeholder": "اختياري، مثل ⁦+966 50 000 0000⁩",
  "phone.hint": "يمكن للناس العثور عليك برقمك عند البحث في Parley. لا يظهر رقمك لأي شخص في نتائج البحث أبدًا.",
  "phone.save": "حفظ الرقم",
  "phone.saved": "تم حفظ رقم الهاتف",
  "phone.removed": "تمت إزالة رقم الهاتف",
  "password.title": "كلمة المرور",
  "password.mismatch": "كلمتا المرور الجديدتان غير متطابقتين.",
  "password.changed": "تم تغيير كلمة المرور، وسُجّل الخروج من الأجهزة الأخرى.",
  "password.current": "كلمة المرور الحالية",
  "password.newPlaceholder": "كلمة مرور جديدة ({min} أحرف أو أكثر)",
  "password.new": "كلمة المرور الجديدة",
  "password.againPlaceholder": "اكتب كلمة المرور الجديدة مرة أخرى",
  "password.confirm": "تأكيد كلمة المرور الجديدة",
  "password.changing": "جارٍ التغيير…",
  "password.change": "تغيير كلمة المرور",
  "twoStep.title": "التحقق بخطوتين",
  "passkeys.title": "مفاتيح المرور",
  "passkeys.intro": "سجّل الدخول ببصمتك أو وجهك أو قفل الشاشة بدلًا من كلمة المرور.",
  "passkeys.none": "لا توجد مفاتيح مرور بعد.",
  "passkeys.addedOn": "أُضيف في {date}",
  "passkeys.lastUsed": "آخر استخدام {date}",
  "passkeys.neverUsed": "لم تُستخدم بعد",
  "passkeys.namePlaceholder": "سمِّ مفتاح المرور هذا",
  "passkeys.add": "إضافة مفتاح مرور",
  "passkeys.remove": "إزالة",
  "passkeys.removeTitle": "إزالة مفتاح المرور هذا؟",
  "passkeys.removeText": "لن تتمكن من تسجيل الدخول به بعد الآن.",
  "passkeys.removed": "أُزيل مفتاح المرور",
  "passkeys.added": "أُضيف مفتاح المرور",
  "passkeys.unsupported": "هذا المتصفح لا يدعم مفاتيح المرور.",
  "passkeys.defaultName": "مفتاح مرور",
  "twoStep.turnedOn": "تم تفعيل التحقق بخطوتين",
  "twoStep.turnedOff": "تم إيقاف التحقق بخطوتين",
  "twoStep.checking": "جارٍ التحقق…",
  "twoStep.onText": "مفعّل. يحتاج تسجيل الدخول إلى رمز من تطبيق المصادقة.",
  "twoStep.yourPassword": "كلمة المرور",
  "twoStep.passwordLabel": "كلمة المرور لإيقاف التحقق بخطوتين",
  "twoStep.turnOff": "إيقاف",
  "twoStep.turnOffButton": "إيقاف التحقق بخطوتين",
  "twoStep.setupText": "أضف هذا المفتاح إلى تطبيق المصادقة، ثم أدخل الرمز المكوّن من ستة أرقام الذي يعرضه.",
  "twoStep.copyKey": "نسخ مفتاح الإعداد",
  "twoStep.keyCopied": "تم نسخ مفتاح الإعداد",
  "twoStep.codePlaceholder": "رمز من 6 أرقام",
  "twoStep.codeLabel": "الرمز من تطبيقك",
  "twoStep.turnOn": "تفعيل",
  "twoStep.offText": "متوقف. أضف خطوة ثانية لتسجيل الدخول من جهاز جديد.",
  "twoStep.setUp": "إعداد",
  "recovery.title": "رمز الاسترداد",
  "recovery.created": "تم إنشاء رمز استرداد جديد، ولم يعد الرمز القديم يعمل.",
  "recovery.text": "استخدم هذا الرمز مع اسم المستخدم لإعادة تعيين كلمة مرور منسية. إنشاء رمز جديد يوقف الرمز القديم.",
  "recovery.passwordLabel": "كلمة المرور لإنشاء رمز استرداد جديد",
  "recovery.createCode": "إنشاء رمز جديد",
  "recovery.createNew": "إنشاء رمز استرداد جديد",
  "recovery.sheetTitle": "رمز الاسترداد الجديد",
  "recovery.sheetText": "اكتبه واحتفظ به في مكان آمن. لن يُعرض مرة أخرى.",
  "recovery.saved": "حفظته",
  "data.download": "تنزيل بياناتي",
  "data.downloadSub": "ملف ZIP بدردشاتك ومكالماتك وحالاتك وإعداداتك ووسائطك",
  "deleteAccount.row": "حذف الحساب",
  "deleteAccount.rowSub": "يحذف ملفك الشخصي والدردشات التي بدأتها وبياناتك",
  "deleteAccount.title": "هل تريد حذف حسابك؟",
  "deleteAccount.body": "لا يمكن التراجع عن ذلك. ستغادر كل المجموعات، وتُزال رسائلك من دردشاتك، وسترى جهات اتصالك «حساب محذوف» مكانك.",
  "deleteAccount.name": "حساب محذوف",
  "deleteAccount.passwordLabel": "كلمة المرور لحذف الحساب",
  "deleteAccount.keep": "الإبقاء على الحساب",
  "deleteAccount.deleting": "جارٍ الحذف…",
  "visibility.everyone": "الجميع",
  "visibility.contacts": "جهات اتصالي",
  "visibility.nobody": "لا أحد",
  "privacy.lastSeen": "آخر ظهور على الإنترنت",
  "privacy.lastSeenQuestion": "من يمكنه رؤية آخر مرة كنت فيها متصلًا",
  "privacy.lastSeenNote": "اختيار «لا أحد» يُخفي أيضًا أوقات آخر ظهور للآخرين عنك.",
  "privacy.photo": "صورة الملف الشخصي",
  "privacy.photoQuestion": "من يمكنه رؤية صورة ملفك الشخصي",
  "privacy.about": "النبذة",
  "privacy.aboutQuestion": "من يمكنه رؤية نبذتك",
  "privacy.groups": "المجموعات",
  "privacy.groupsQuestion": "من يمكنه إضافتك إلى المجموعات",
  "privacy.groupsNote": "من لا يستطيع إضافتك يمكنه أن يرسل إليك رابطًا للانضمام بدلًا من ذلك.",
  "privacy.calls": "المكالمات",
  "privacy.callFiltering": "المكالمات من أشخاص غير معروفين",
  "privacy.callFilteringNote": "ترنّ المكالمات من جهات اتصالك دائمًا.",
  "privacy.filterNever": "الرنين كالمعتاد",
  "privacy.filterNeverSub": "ترنّ مكالمات أي شخص يمكنه الاتصال بك.",
  "privacy.filterAsk": "السؤال عن سبب الاتصال",
  "privacy.filterAskSub": "يذكر المتصل اسمه وسبب اتصاله قبل أن يرنّ الهاتف.",
  "privacy.silenceCalls": "كتم المكالمات من غير المعروفين",
  "privacy.silenceCallsSub": "لا ترنّ هذه المكالمات، وتظهر كمكالمات فائتة.",
  "privacy.protectIp": "حماية عنوان IP في المكالمات",
  "privacy.protectIpSub": "تمرّ المكالمات عبر خادم Parley الوسيط، فيبقى عنوان IP الخاص بك مخفيًا.",
  "privacy.cameraEffects": "السماح بتأثيرات الكاميرا",
  "privacy.cameraEffectsSub": "الفلاتر والخلفيات في مكالمات الفيديو.",
  "privacy.messages": "الرسائل",
  "privacy.readReceipts": "إيصالات القراءة",
  "privacy.readReceiptsSub": "علامتا صح زرقاوان عندما تقرأ رسالة",
  "privacy.typing": "مؤشر الكتابة",
  "privacy.typingSub": "دع الآخرين يرون أنك تكتب",
  "privacy.blocked": "المحظورون ({count})",
  "privacy.noneBlocked": "لم تحظر أحدًا",
  "privacy.unknownPerson": "شخص غير معروف",
  "privacy.unblocked": "تم إلغاء الحظر",
  "devices.title": "استخدم Parley في متصفح آخر",
  "devices.text": "اعرض رمزًا هنا، وامسحه أو اكتبه هناك، ثم اسمح به. لا حاجة إلى كلمة المرور في المتصفح الجديد.",
  "devices.signedIn": "مسجّل الدخول",
  "devices.thisDevice": "{device} · هذا الجهاز",
  "devices.activeNow": "نشط الآن · منذ {since}",
  "devices.lastActive": "آخر نشاط {when} · منذ {since}",
  "devices.signOut": "تسجيل خروج {device}",
  "devices.signedOut": "تم تسجيل الخروج من ذلك الجهاز",
  "devices.othersTitle": "هل تريد تسجيل الخروج من الأجهزة الأخرى؟",
  "devices.othersBody": "ستحتاج إلى تسجيل الدخول من جديد في كل مكان ما عدا هذا الجهاز.",
  "devices.othersAction": "تسجيل خروج الأخرى",
  "devices.othersDone": "تم تسجيل الخروج من الأجهزة الأخرى",
  "devices.signOutAll": "تسجيل الخروج من كل الأجهزة الأخرى",
  "devices.label": "{browser} على {os}",
  "devices.browser": "متصفح",
  "devices.unknownOs": "جهاز غير معروف",
  "timer.off": "متوقفة",
  "timer.offSub": "تبقى الرسائل حتى يحذفها أحد",
  "timer.24h": "24 ساعة",
  "timer.24hSub": "تختفي الرسائل بعد يوم",
  "timer.7d": "7 أيام",
  "timer.7dSub": "تختفي الرسائل بعد أسبوع",
  "timer.90d": "90 يومًا",
  "timer.90dSub": "تختفي الرسائل بعد ثلاثة أشهر",
  "chats.display": "العرض",
  "chats.enterSends": "الإرسال بزر Enter",
  "chats.enterSendsSub": "على الكمبيوتر: Enter يرسل، وShift+Enter يضيف سطرًا",
  "chats.listOpensOn": "تُفتح قائمة الدردشات على",
  "chats.newChats": "الدردشات الجديدة",
  "chats.timer": "الرسائل المؤقتة الافتراضية",
  "chats.timerOffSub": "متوقفة. تحتفظ الدردشات الجديدة برسائلها",
  "chats.timerOn": "الدردشات الجديدة: {length}",
  "chats.timerOff": "تحتفظ الدردشات الجديدة برسائلها",
  "chats.timerNote": "يمكن لكل دردشة تغيير مؤقتها الخاص من شاشة معلوماتها.",
  "chats.archive": "الأرشيف",
  "chats.keepArchived": "إبقاء الدردشات مؤرشفة",
  "chats.keepArchivedOn": "الرسائل الجديدة لا تُخرجها من الأرشيف",
  "chats.keepArchivedOff": "الرسائل الجديدة تعيدها",
  "chats.showUpdates": "إظهار التحديثات",
  "chats.showUpdatesOn": "تظهر التحديثات في قائمة محادثاتك",
  "chats.showUpdatesOff": "التحديثات مخفية من قائمة محادثاتك",
  "chats.links": "الروابط",
  "chats.linkPreviews": "معاينة الروابط",
  "chats.linkPreviewsOn": "بطاقات لروابط الويب في الدردشات",
  "chats.linkPreviewsOff": "بلا بطاقات، ولا يُجلب شيء للروابط التي ترسلها",
  "chats.voiceTranscripts": "نصوص الرسائل الصوتية",
  "chats.voiceTranscriptsOn": "تُرسل الرسائل الصوتية مع نسخة مكتوبة منها.",
  "chats.voiceTranscriptsOff": "تُرسل الرسائل الصوتية دون نسخة مكتوبة.",
  "chats.voiceTranscriptsNote": "يرسل Chrome وEdge الصوت إلى خدمة التعرّف على الكلام الخاصة بهما. لا ترسل المتصفحات الأخرى أي نص.",
  "chats.linkPreviewsNote": "يجلب خادم Parley كل رابط مرة واحدة لإنشاء بطاقته.",
  "chats.history": "السجل",
  "chats.clearAll": "مسح كل الدردشات",
  "chats.clearAllSub": "يفرغ كل دردشة، وتبقى الدردشات في قائمتك.",
  "chats.clearAllTitle": "هل تريد مسح كل الدردشات؟",
  "chats.clearAllBody": "ستُزال كل الرسائل من دردشاتك، وتبقى المجموعات وجهات الاتصال.",
  "chats.clearAllAction": "مسح الكل",
  "chats.cleared": "تم مسح كل الدردشات",
  "locked.count_one": "دردشة واحدة تُفتح برمز PIN",
  "locked.count_other": "{count} دردشة تُفتح برمز PIN",
  "locked.count_two": "دردشتان تُفتحان برمز PIN",
  "locked.count_few": "{count} دردشات تُفتح برمز PIN",
  "locked.count_many": "{count} دردشة تُفتح برمز PIN",
  "locked.none": "لا توجد دردشات مقفلة الآن",
  "locked.start": "اقفل دردشة من شاشة معلوماتها للبدء",
  "locked.show": "الإظهار في قائمة الدردشات",
  "locked.showOn": "صف في أعلى الدردشات",
  "locked.showOff": "افتحها من هنا فقط",
  "locked.showLabel": "إظهار الدردشات المقفلة في قائمة الدردشات",
  "locked.changePin": "تغيير رمز PIN",
  "locked.changePinSub": "رمز PIN الذي يفتح كل الدردشات المقفلة",
  "locked.turnOff": "إيقاف قفل الدردشات",
  "locked.turnOffSub": "يفتح كل الدردشات وينسى رمز PIN",
  "locked.note": "يُبقي «قفل الدردشة» الدردشات بعيدة عن الأنظار على شاشاتك، ولا تُظهر تنبيهاتها أي أسماء أو نصوص. الدردشات المقفلة مشفّرة من الطرف إلى الطرف مثل أي دردشة أخرى؛ ورمز PIN يخفيها على هذا الجهاز فقط.",
  "locked.currentPin": "أدخل رمز PIN الحالي",
  "locked.currentPinHint": "الرمز الذي تفتح به الدردشات المقفلة.",
  "locked.newPin": "اختر رمز PIN جديدًا",
  "locked.newPinHint": "من 4 إلى 6 أرقام.",
  "locked.newPinAgain": "اكتب رمز PIN الجديد مرة أخرى",
  "locked.pinChanged": "تم تغيير رمز PIN",
  "locked.turnOffHint": "تعود كل الدردشات المقفلة إلى الدردشات، ويُنسى رمز PIN.",
  "locked.turnedOff": "تم إيقاف قفل الدردشات، وعادت الدردشات المقفلة إلى الدردشات.",
  "notify.desktopOn": "تم تفعيل تنبيهات سطح المكتب",
  "notify.stayOff": "ستبقى التنبيهات متوقفة",
  "notify.pushOn": "التنبيهات مفعّلة في هذا المتصفح",
  "notify.pushOff": "التنبيهات متوقفة في هذا المتصفح",
  "notify.closedOn": "مفعّلة في هذا المتصفح، حتى عندما يكون Parley مغلقًا",
  "notify.closedOff": "تلقَّ الرسائل والمكالمات في هذا المتصفح عندما يكون Parley مغلقًا",
  "notify.testAlert": "إرسال تنبيه تجريبي",
  "notify.testAlertSub": "يُرسل تنبيهًا إلى كل جهاز من أجهزتك",
  "notify.testAlertOff": "فعّل التنبيهات أعلاه أولاً",
  "notify.testAlertSend": "إرسال",
  "notify.testSent": "تم إرسال التنبيه التجريبي. يجب أن يصل خلال بضع ثوانٍ.",
  "notify.testNone": "لم يتم إعداد أي جهاز لاستقبال التنبيهات بعد.",
  "notify.testBody": "التنبيهات تعمل على هذا الجهاز.",
  "notify.blocked": "محظورة في إعدادات الموقع في متصفحك",
  "notify.closedUnsupported": "لا يستطيع هذا المتصفح عرض التنبيهات عندما يكون Parley مغلقًا",
  "notify.messages": "الرسائل",
  "notify.messagesSub": "الرسائل الجديدة في الدردشات الفردية",
  "notify.groups": "المجموعات",
  "notify.groupsSub": "الرسائل الجديدة في المجموعات والإعلانات",
  "notify.calls": "المكالمات",
  "notify.callsSub": "المكالمات الصوتية ومكالمات الفيديو الواردة",
  "clockOff": "ساعة جهازك غير دقيقة بمقدار {minutes} دقيقة، لذلك قد تكون الأوقات على الرسائل التي ترسلها خاطئة. فعّل التاريخ والوقت التلقائيين في إعدادات جهازك.",
  "appLock.title": "قفل التطبيق",
  "appLock.note": "يطلب رمز PIN لفتح Parley على هذا الجهاز. وهو ليس قفل هاتفك. يُحفظ على هذا الجهاز فقط ويقفل الشاشة، وتبقى الدردشات كما هي.",
  "appLock.onSub": "مفعّل. يطلب Parley رمز PIN الخاص به بعد أن يبقى بعيدًا لفترة",
  "appLock.offSub": "متوقف. يُفتح Parley دون رمز PIN",
  "appLock.setTitle": "تشغيل قفل التطبيق",
  "appLock.turnOn": "تشغيل",
  "appLock.on": "قفل التطبيق مفعّل",
  "appLock.off": "قفل التطبيق متوقف",
  "appLock.change": "تغيير رمز PIN",
  "appLock.changeSub": "اختر رمز PIN جديدًا لقفل التطبيق",
  "appLock.changed": "تم تغيير رمز PIN لقفل التطبيق",
  "appLock.turnOff": "إيقاف قفل التطبيق",
  "appLock.offHint": "أدخل رمز PIN لقفل التطبيق لإيقافه",
  "appLock.after": "القفل بعد",
  "appLock.now": "فورًا",
  "appLock.oneMinute": "دقيقة واحدة بعيدًا",
  "appLock.fiveMinutes": "5 دقائق بعيدًا",
  "appLock.newPin": "رمز PIN الجديد",
  "appLock.newPinHint": "من 4 إلى 6 أرقام",
  "appLock.again": "أدخله مرة أخرى",
  "appLock.currentPin": "رمز PIN الحالي",
  "appLock.currentPinHint": "رمز PIN الذي تستخدمه الآن",
  "appLock.enter": "أدخل رمز PIN",
  "appLock.lockedHint": "من 4 إلى 6 أرقام",
  "appLock.lockedTitle": "Parley مقفل",
  "appLock.lockedSub": "أدخل رمز PIN لقفل التطبيق لفتحه",
  "appLock.unlock": "فتح القفل",
  "appLock.biometric": "فتح القفل ببصمة الإصبع أو الوجه",
  "appLock.useBiometric": "استخدام بصمة الإصبع أو الوجه",
  "appLock.biometricReason": "فتح قفل Parley",
  "import.media.clear": "مسح الوسائط",
  "import.media.clearTitle": "هل تريد حذف الوسائط من جميع أجهزتك؟",
  "import.media.clearText": "ستُحذف الصور والفيديوهات والملفات في هذه الدردشة من جميع أجهزتك. ستبقى الرسائل.",
  "import.media.clearConfirm": "مسح الوسائط",
  "import.media.cleared": "تم حذف الوسائط",
  "chats.callLog": "سجل المكالمات",
  "chats.fullQuality": "إرسال الصور بجودة كاملة",
  "chats.fullQualitySub": "تحتفظ الصور بحجمها وتفاصيلها",
  "chats.callLogOff": "يُحفظ سجل المكالمات حتى يُحذف",
  "chats.callLogOn": "تُحذف سجلات المكالمات بعد {length}",
  "chats.callLogNote": "تُحذف المكالمات القديمة تلقائيًا.",
  "notify.reactions": "التفاعلات",
  "notify.reactionsSub": "عندما يتفاعل أحد مع رسالتك",
  "notify.previews": "إظهار المعاينة",
  "notify.previewsSub": "إظهار نص الرسائل الجديدة في التنبيه",
  "notify.sounds": "الأصوات",
  "notify.soundsSub": "صوت مع كل تنبيه",
  "notify.permGranted": "مفعّلة عندما يكون Parley مفتوحًا في علامة تبويب أخرى",
  "notify.permUnsupported": "غير مدعومة في هذا المتصفح",
  "notify.permDefault": "اسمح بظهور التنبيهات عندما تكون في مكان آخر",
  "notify.desktop": "تنبيهات سطح المكتب",
  "notify.allow": "سماح",
  "notify.on": "مفعّلة",
  "notify.off": "متوقفة",
  "notify.closed": "التنبيهات وParley مغلق",
  "notify.sendFor": "أرسل لي تنبيهات عن",
  "notify.tone": "نغمة الرسائل",
  "notify.play": "تشغيل {tone}",
  "notify.toneOn": "تُسمع عند وصول رسالة وParley مفتوح، إلا إذا كانت تلك الدردشة على الشاشة أو مكتومة.",
  "notify.toneOff": "الأصوات متوقفة، لذا تصل الرسائل بهدوء. فعّل «الأصوات» في الأعلى لسماع هذه النغمة.",
  "notify.footer": "تظهر تنبيهات سطح المكتب عندما يكون Parley مفتوحًا في علامة تبويب في الخلفية. أما التنبيهات وParley مغلق فتُضبط لكل متصفح على حدة. على iPhone وiPad، أضف Parley إلى الشاشة الرئيسية أولًا، ثم فعّلها من هناك.",
  "tone.glass": "زجاج",
  "tone.glassHint": "نقرتان صافيتان",
  "tone.pop": "فرقعة",
  "tone.popHint": "صفارة قصيرة صاعدة",
  "tone.chime": "رنين",
  "tone.chimeHint": "ثلاث نغمات صاعدة",
  "tone.drop": "قطرة",
  "tone.dropHint": "قطرة ماء تسقط",
  "tone.silent": "صامت",
  "tone.silentHint": "بلا صوت",
  "storage.saved": "محفوظ في حسابك",
  "storage.chats": "الدردشات",
  "storage.texts": "الرسائل النصية",
  "storage.media": "الصور والملاحظات الصوتية والملصقات",
  "storage.documents": "المستندات",
  "storage.none": "لا شيء",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "الحالات",
  "storage.statusesValue": "{mine} لك · {others} من الآخرين",
  "storage.calls": "إدخالات سجل المكالمات",
  "storage.note": "تُحفظ الدردشات على خادم Parley، لذلك تعرضها كل الأجهزة التي تسجّل الدخول إليها.",
  "storage.sent": "أُرسل",
  "storage.received": "استُلم",
  "storage.mediaSent": "الصور ومقاطع الفيديو والرسائل الصوتية والملفات المرسلة",
  "storage.mediaReceived": "الصور ومقاطع الفيديو والرسائل الصوتية والملفات المستلمة",
  "storage.lessData": "استخدام بيانات أقل للمكالمات",
  "storage.lessDataOn": "جودة أقل، بيانات أقل",
  "storage.lessDataOff": "الجودة الكاملة",
  "storage.lessDataNote": "يخفّض جودة المكالمات، فتستهلك بيانات الهاتف المحمول أقل.",
  "storage.usage": "استخدام الشبكة",
  "storage.usageNote": "تُحتسب منذ {date}. المكالمات غير مشمولة.",
  "storage.resetUsage": "إعادة ضبط الإحصائيات",
  "storage.power": "توفير الطاقة",
  "storage.powerOff": "متوقف",
  "storage.powerOn": "مفعّل",
  "storage.powerAuto": "تلقائي",
  "storage.powerNote": "يوقف معظم الحركات والصور حتى يستهلك Parley بطارية أقل.",
  "storage.powerAutoNote": "يُفعَّل تلقائيًا عندما تكون البطارية أقل من {percent} ولا تكون قيد الشحن.",
  "storage.powerAutoNow": "مفعّل الآن: البطارية عند {percent}.",
  "storage.powerAutoUnknown": "لا يعرض هذا المتصفح مستوى شحن البطارية، لذلك يبقى «تلقائي» متوقفًا هنا.",
  "a11y.motion": "الحركة والتباين",
  "a11y.reduceMotion": "تقليل الحركة",
  "a11y.reduceMotionSub": "إيقاف معظم الحركات",
  "a11y.highContrast": "تباين عالٍ",
  "a11y.highContrastSub": "حدود ونصوص أوضح",
  "a11y.textSize": "حجم النص",
  "a11y.sizeDefault": "افتراضي",
  "a11y.sizeLarger": "أكبر",
  "a11y.sizeLargest": "الأكبر",
  "a11y.textNote": "يكبر النص في التطبيق كله.",
  "help.setupSub": "اسمك وصورتك، والدردشات التي تريد استيرادها، والتنبيهات",
  "help.shortcutsSub": "البحث، دردشة جديدة، المؤرشفة، الإرسال",
  "help.questions": "أسئلة شائعة",
  "help.q1": "كيف أجد شخصًا؟",
  "help.a1": "انقر على زر الكتابة في الدردشات وابحث بالاسم أو اسم المستخدم أو رقم الهاتف. لا يظهر الشخص إلا إذا كان لديه حساب على Parley.",
  "help.q2": "كيف أنشئ مجموعة؟",
  "help.a2": "انقر على زر الكتابة، واختر «مجموعة جديدة»، واختر الأشخاص، ثم سمِّ المجموعة.",
  "help.q3": "ما المجتمعات؟",
  "help.a3": "يضم المجتمع قناة إعلانات لا ينشر فيها إلا مشرفوه، والمجموعات التي ينشئها أعضاؤه. انضم إلى مجتمع من «المجتمعات».",
  "help.q4": "كيف تعمل المكالمات المجدولة؟",
  "help.a4": "افتح «المكالمات» وانقر على «جدولة»، أو انقر على «جدولة» في معلومات شخص ما. اختر الشخص واليوم والوقت. يذكّرك Parley قبل الموعد بخمس دقائق، وتبدأ المكالمة من بطاقتها ضمن «القادمة».",
  "help.q5": "كيف تعمل المكالمات الجماعية؟",
  "help.a5": "انقر على زر الاتصال في مجموعة. ترنّ المكالمة الصوتية أو مكالمة الفيديو لدى كل من هو متاح في المجموعة؛ أما الدردشة الصوتية فلا ترنّ لدى أحد، وينضم الآخرون إليها متى شاؤوا. يمكن لأي شخص في المجموعة الانضمام إلى مكالمة جارية من الشريط في أعلى الدردشة. حتى 64 شخصًا.",
  "help.q6": "كيف أخفي دردشة؟",
  "help.a6": "افتح شاشة معلوماتها وفعّل «قفل الدردشة». تنتقل إلى «الدردشات المقفلة» في أعلى الدردشات، وتُفتح برمز PIN.",
  "help.version": "Parley {version}",
  "home.pick": "اختر قسمًا لعرض إعداداته وتغييرها.",
  "chats.theme": "سمة الدردشة",
  "wallpaper.plain": "سادة",
  "wallpaper.photo": "صورتك",
  "wallpaper.upload": "رفع صورة",
  "wallpaper.change": "تغيير الصورة",
  "wallpaper.uploading": "جارٍ رفع الصورة…",
  "wallpaper.photoSet": "أصبحت صورتك سمة الدردشة",
  "wallpaper.photoRemoved": "أُزيلت الصورة",
  "wallpaper.remove": "إزالة الصورة",
  "privacy.seen": "ما يراه الآخرون",
  "privacy.seenNote": "جهات اتصالي هم الأشخاص الذين دردشت معهم أو اتصلت بهم.",
  "privacy.everyoneSub": "أي شخص على Parley",
  "privacy.contactsSub": "من دردشت معهم أو اتصلت بهم",
  "privacy.hiddenSub": "مخفي عن الجميع",
  "privacy.noAddSub": "لا يمكن لأحد إضافتك",
  "privacy.photoNote": "من لا يستطيع رؤية صورتك يرى الأحرف الأولى من اسمك.",
  "privacy.blockedTitle": "المحظورون",
  "privacy.blockedNote": "لا يستطيع الأشخاص المحظورون مراسلتك أو الاتصال بك أو رؤية ملفك الشخصي.",
  "privacy.howToBlock": "لحظر شخص، افتح معلومات دردشته.",
  "privacy.unblock": "إلغاء الحظر",
  "privacy.unblockName": "إلغاء حظر {name}",
  "notify.style": "شكل التنبيهات",
  "home.invite": "ادعُ صديقًا",
  "home.inviteSub": "أرسل إلى أحد رابط Parley",
  "home.inviteText": "انضم إليّ على Parley",
  "help.feedbackSub": "أخبر الفريق بما يعمل وما لا يعمل",
  "help.privacy": "سياسة الخصوصية",
  "help.privacySub": "كيف يتعامل Parley مع بياناتك",
  "section.manageStorage": "إدارة التخزين",
  "home.storageMediaSub": "التخزين، التنزيلات",
  "chats.fullQualityHdNote": "متوقف: تُصغَّر الصور قبل إرسالها.",
  "storage.device": "على هذا الجهاز",
  "storage.manage": "إدارة التخزين",
  "storage.manageSub": "{size} من الوسائط على هذا الجهاز",
  "storage.manageSubNone": "لا توجد وسائط محفوظة على هذا الجهاز بعد",
  "storage.network": "الشبكة",
  "autoDownload.title": "التنزيل التلقائي للوسائط",
  "autoDownload.mobile": "عند استخدام بيانات الهاتف المحمول",
  "autoDownload.wifi": "عند الاتصال بشبكة Wi-Fi",
  "autoDownload.none": "بلا وسائط",
  "autoDownload.all": "كل الوسائط",
  "autoDownload.photos": "الصور",
  "autoDownload.audio": "الصوت",
  "autoDownload.videos": "مقاطع الفيديو",
  "autoDownload.documents": "المستندات",
  "autoDownload.audioSub": "الرسائل الصوتية وملفات الصوت",
  "autoDownload.documentsSub": "تُحفظ على هذا الجهاز، فتُفتح فورًا",
  "autoDownload.note": "تظهر وسائطك الخاصة دائمًا. وتُعدّ أجهزة الكمبيوتر دائمًا من شبكات Wi-Fi.",
  "autoDownload.sheetNote": "ما تحدده يُنزَّل تلقائيًا على هذه الشبكة. وأي شيء آخر ينتظر نقرة منك.",
  "quality.title": "جودة رفع الوسائط",
  "quality.row": "الصور ومقاطع الفيديو",
  "quality.standard": "الجودة العادية",
  "quality.standardSub": "أصغر وأسرع في الإرسال، والأفضل مع بيانات الهاتف المحمول",
  "quality.hd": "جودة HD",
  "quality.hdSub": "أوضح، وأكبر بنحو أربع مرات",
  "quality.note": "يمكنك أيضًا تغيير الجودة لكل صورة ومقطع فيديو على حدة: اضغط HD قبل إرساله.",
  "manage.onDevice": "الوسائط على هذا الجهاز",
  "manage.legendMedia": "الوسائط",
  "manage.legendOther": "بيانات أخرى",
  "manage.legendFree": "مساحة حرة",
  "manage.barLabel": "المساحة التي يمنحها هذا المتصفح لـ Parley: {media} من الوسائط، و{other} من بيانات أخرى، و{free} حرة",
  "manage.honest": "الحذف هنا يُفرغ المساحة على هذا الجهاز فقط. تُنزَّل الملفات من جديد عند فتحها.",
  "manage.review": "مراجعة العناصر وحذفها",
  "manage.large": "أكبر من 5 ميغابايت",
  "manage.chats": "الدردشات",
  "manage.statuses": "تحديثات الحالة",
  "manage.other": "ملفات أخرى",
  "manage.otherSub": "من دردشات لم يفتحها هذا المتصفح مؤخرًا",
  "manage.count_one": "{count} ملف · {size}",
  "manage.count_other": "{count} من الملفات · {size}",
  "manage.files_one": "{count} ملف",
  "manage.files_other": "{count} من الملفات",
  "manage.emptyTitle": "لا يوجد شيء محفوظ هنا بعد",
  "manage.emptyText": "تُحفظ الوسائط التي تفتحها على هذا الجهاز، فلا تُنزَّل مرتين أبدًا.",
  "manage.sort": "ترتيب",
  "manage.largest": "الأكبر",
  "manage.newest": "الأحدث",
  "manage.selectAll": "تحديد الكل",
  "manage.selectNone": "إلغاء تحديد الكل",
  "manage.selected_one": "{count} ملف محدّد · {size}",
  "manage.selected_other": "{count} من الملفات المحدّدة · {size}",
  "manage.delete": "حذف من هذا الجهاز",
  "manage.deleteTitle_one": "هل تريد حذف {count} ملف من هذا الجهاز؟",
  "manage.deleteTitle_other": "هل تريد حذف {count} من الملفات من هذا الجهاز؟",
  "manage.deleteBody": "تبقى في الدردشة، وتُنزَّل من جديد من خادم Parley عند فتحها.",
  "manage.freeUp": "توفير المساحة",
  "manage.freeUpTitle": "هل تريد توفير {size}؟",
  "manage.freeUpBody": "تبقى الرسائل. تُزال صور هذه الدردشة ومقاطع الفيديو والرسائل الصوتية والمستندات من هذا الجهاز، وتُنزَّل من جديد عند فتحها.",
  "manage.freed": "تم توفير {size}",
  "manage.pick": "تحديد {name}",
  "manage.chatEmpty": "لا يوجد شيء من هذه الدردشة على هذا الجهاز",
  "manage.back": "العودة إلى إدارة التخزين",
  "manage.file": "ملف",
  "section.payments": "المدفوعات",
  "home.paymentsSub": "معرّف UPI الخاص بك لطلبات الدفع",
  "payments.yourId": "معرّف UPI الخاص بك",
  "payments.idLabel": "معرّف UPI",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "أدخل معرّف UPI مثل name@bank.",
  "payments.nameLabel": "الاسم الذي يراه الدافعون",
  "payments.sealedNote": "مختوم لأجهزتك الخاصة فقط. لا يراه الآخرون إلا على بطاقات الدفع التي ترسلها إليهم.",
  "payments.saved": "تم حفظ معرّف UPI",
  "payments.cantSave": "لا يستطيع هذا الجهاز حفظه بعد. افتح Parley على أحد أجهزتك الأخرى، ثم حاول مرة أخرى.",
  "payments.emptyTitle": "أضف معرّف UPI الخاص بك",
  "payments.emptyBody": "ليتمكن الناس من الدفع لك من طلب دفع، في تطبيق UPI الخاص بهم. هو مختوم لأجهزتك؛ ولا يراه الآخرون إلا على البطاقات التي ترسلها إليهم.",
  "payments.add": "إضافة معرّف UPI",
  "payments.change": "تغيير معرّف UPI",
  "payments.shownAs": "يظهر باسم {name}",
  "payments.idNote": "تحمل طلبات الدفع التي ترسلها هذا المعرّف، مختومًا داخل البطاقة.",
  "payments.showQr": "عرض رمز UPI QR الخاص بي",
  "payments.showQrSub": "رمز يمكن لأي شخص مسحه للدفع لك",
  "payments.qrLabel": "رمز UPI QR للدفع إلى {name}",
  "payments.qrScan": "امسح بأي تطبيق UPI للدفع",
  "payments.remove": "إزالة معرّف UPI",
  "payments.removeTitle": "هل تريد إزالة معرّف UPI الخاص بك؟",
  "payments.removeBody": "تتم إزالته من كل أجهزتك. تحتفظ البطاقات التي أرسلتها بالمعرّف الذي تحمله.",
  "payments.lockedTitle": "محفوظ على أجهزتك الأخرى",
  "payments.lockedSub": "مختوم بحيث لا تستطيع قراءته إلا أجهزتك",
  "payments.lockedNote": "سيظهر هنا بعد أن يرسل أحد أجهزتك الأخرى التي يكون Parley مفتوحًا عليها المفتاح إلى هذا الجهاز.",
  "payments.lockedForm": "معرّف UPI المحفوظ مختوم لأجهزتك الأخرى، ولا يمكن قراءته هنا بعد. افتح Parley على أحدها، أو اكتبه هنا.",
  "payments.howTitle": "كيف تعمل المدفوعات",
  "payments.how1": "من «إرفاق» ← «دفع» في الدردشة، يمكنك أن تطلب من شخص الدفع لك، أو تقسيم فاتورة في مجموعة، أو الدفع لشخص ما. يفتح زر «ادفع عبر UPI» تطبيق UPI الخاص بالدافع مع تعبئة المبلغ؛ وعلى الكمبيوتر يعرض رمز UPI QR لمسحه.",
  "payments.how2": "«دفعت» و«مُستلَم» هما ما ينقر عليه الناس في البطاقة، لذا تحقّق من تطبيق UPI أو من بنكك للتأكد. لا ينقل Parley الأموال ولا يستطيع رؤية المدفوعات.",
  "payments.how3": "البطاقات مشفّرة من الطرف إلى الطرف: لا يرى الخادم المبلغ ولا الملاحظة ولا معرّف UPI لأي شخص أبدًا.",
  "import.auto": "تُستورد كل دردشة في الملف دفعة واحدة. يجد Parley اسمك في كل منها.",
  "import.source.whatsapp": "اختر ملف .zip أو .txt الذي صدّرته",
  "import.source.telegram": "اختر ملف result.json الذي صدّرته",
  "chatBackup.downloaded": "تم التنزيل",
  "chats.callLogKeep": "الاحتفاظ حتى الحذف",
  "chats.callLogKeepSub": "تبقى المكالمات حتى تحذفها.",
  "chats.callLogDay": "يوم واحد",
  "chats.callLogDaySub": "تُحذف المكالمات بعد يوم.",
  "chats.callLogWeek": "أسبوع واحد",
  "chats.callLogWeekSub": "تُحذف المكالمات بعد أسبوع.",
  "chats.callLogQuarter": "3 أشهر",
  "chats.callLogQuarterSub": "تُحذف المكالمات بعد ثلاثة أشهر.",
  "data.downloadAction": "تنزيل",
  "data.started": "بدأ التنزيل",
  "data.preparing": "جارٍ تجهيز التنزيل",
  "notify.status": "الحالة",
  "notify.statusSub": "تنبيهات عند ذكرك في تحديث حالة",
  "notify.outgoingSound": "صوت للرسائل المرسلة",
  "notify.outgoingSoundSub": "يُشغَّل نغمة المحادثة عند إرسال رسالة",
  "security.title": "الأمان",
  "security.notify": "إشعارات الأمان",
  "appearance.themeAuto": "تلقائي",
  "appearance.themeNote": "مع «تلقائي» يتبع Parley الوضع الفاتح أو الداكن في هاتفك.",
  "security.notifyOn": "تلقَّ تنبيهًا على أجهزتك الأخرى عند تسجيل الدخول إلى حسابك من مكان جديد.",
  "security.alertTitle": "تسجيل دخول جديد إلى حسابك",
  "security.alertBody": "{device}. إذا لم تكن أنت، فسجّل خروجه من الإعدادات ← الأجهزة المرتبطة.",
  "strict.group": "الوضع الصارم",
  "strict.title": "الوضع الصارم",
  "strict.sub": "أقصى درجات الخصوصية والأمان",
  "strict.onSub": "جهات اتصالك فقط يمكنها الوصول إليك",
  "strict.offNote": "لكل من قد يكون مستهدفًا: الصحفيين والناشطين والشخصيات العامة ومن يتعرّض للمضايقة.",
  "strict.onNote": "تبقى الإعدادات التي غيّرها ثابتة ما دام مفعّلًا. إيقافه يعيدها كما كانت.",
  "strict.held": "يضبط الوضع الصارم هذا الإعداد. أوقفه لتغييره.",
  "strict.heldShort": "متوقف ما دام الوضع الصارم مفعّلًا",
  "strict.askTitle": "تفعيل الوضع الصارم؟",
  "strict.askBody": "يغلق الطرق التي يستخدمها الغرباء للاحتيال وبرامج التجسس.",
  "strict.lineMessages": "جهات اتصالك فقط يمكنها مراسلتك",
  "strict.lineProfile": "جهات اتصالك فقط ترى آخر ظهور وصورتك والنبذة",
  "strict.lineGroups": "جهات اتصالك فقط يمكنها إضافتك إلى المجموعات",
  "strict.lineCalls": "مكالمات الغرباء لا ترن",
  "strict.lineIp": "تمر المكالمات عبر مرحّل Parley فيبقى عنوان IP مخفيًا",
  "strict.lineLinks": "لا معاينات للروابط",
  "strict.lineAlerts": "تبقى إشعارات الأمان مفعّلة",
  "strict.askNote": "أوقفه في أي وقت لتعود الإعدادات كما كانت.",
  "strict.turnOn": "تفعيل",
  "strict.turnedOn": "الوضع الصارم مفعّل",
  "strict.turnedOff": "الوضع الصارم متوقف. عادت إعداداتك كما كانت.",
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

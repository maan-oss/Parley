import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const fa: Translation<typeof en> = {
  "import.contacts.title": "مخاطبین از یک فایل",
  "import.contacts.text": "از فایل مخاطبین (.vcf) تلفن، iCloud یا Google Contacts استفاده کنید.",
  "import.contacts.choose": "انتخاب فایل مخاطبین",
  "import.contacts.count_one": "{count} مخاطب دارای شماره",
  "import.contacts.count_other": "{count} مخاطب دارای شماره",
  "import.contacts.find": "جستجو در Parley",
  "import.contacts.error": "این فایل هیچ مخاطبی با شماره ندارد.",
  "import.row.title": "وارد کردن گفتگوها",
  "import.row.sub": "گفتگوها را از WhatsApp یا Telegram وارد کنید",
  "import.title": "گفتگوهای واردشده",
  "import.empty.title": "گفتگوی واردشده‌ای نیست",
  "import.empty.text": "گفتگوهایی که وارد می‌کنید سرتاسر رمزنگاری می‌شوند. روی همه دستگاه‌های شما نمایش داده می‌شوند و Parley نمی‌تواند آن‌ها را بخواند.",
  "import.count_one": "{count} پیام",
  "import.count_other": "{count} پیام",
  "import.files_one": "{count} فایل",
  "import.files_other": "{count} فایل",
  "import.choose": "یک فایل انتخاب کنید",
  "import.another": "فایل دیگری انتخاب کنید",
  "import.reading": "در حال خواندن فایل…",
  "import.review.title": "انتخاب کنید چه چیزی وارد شود",
  "import.review.text": "گفتگوهایی را که می‌خواهید وارد کنید علامت بزنید. سپس در هر گفتگو نام خود را انتخاب کنید.",
  "import.review.me": "کدام نام مال شماست؟",
  "import.review.notSure": "مطمئن نیستم",
  "import.review.import_one": "وارد کردن {count} گفتگو",
  "import.review.import_other": "وارد کردن {count} گفتگو",
  "import.review.none": "یک گفتگو انتخاب کنید",
  "import.saving": "در حال وارد کردن… {done} از {total}",
  "import.done.title": "گفتگوها وارد شدند",
  "import.done.text": "اکنون اینجا هستند و هنگام همگام‌سازی به دستگاه‌های دیگر شما می‌رسند.",
  "import.missing_one": "{count} فایل در خروجی نبود، بنابراین نمی‌توان آن را نشان داد.",
  "import.missing_other": "{count} فایل در خروجی نبودند، بنابراین نمی‌توان آنها را نشان داد.",
  "import.error.notExport": "این خروجی WhatsApp یا Telegram نیست.",
  "import.error.read": "Parley نتوانست آن فایل را بخواند.",
  "import.viewer.note": "رمزنگاری سرتاسری. Parley نمی‌تواند این گفتگوها را بخواند و روی همه دستگاه‌های شما نمایش داده می‌شوند.",
  "import.syncing": "در حال ارسال به دستگاه‌های دیگر شما…",
  "import.media.missing": "در خروجی نیست",
  "import.media.open": "باز کردن",
  "import.remove": "حذف گفتگو",
  "import.remove.title": "این گفتگو حذف شود؟",
  "import.remove.text": "از این دستگاه و دستگاه‌های دیگر شما حذف می‌شود. فایل خروجی شما تغییری نمی‌کند.",
  "import.remove.confirm": "حذف",
  "import.how.title": "نحوه خروجی گرفتن",
  "import.how.whatsapp": "در WhatsApp، گفتگو را باز کنید و خروجی گرفتن از گفتگو را انتخاب کنید. برای وارد کردن عکس‌ها و یادداشت‌های صوتی، شامل رسانه‌ها را انتخاب کنید و سپس فایل را ذخیره کنید.",
  "import.how.telegram": "در Telegram Desktop، خروجی گرفتن از تاریخچه گفتگو را انتخاب کنید و JSON را برگزینید. سپس آن فایل را اینجا انتخاب کنید.",
  "privacy.messagesQuestion": "چه کسی می‌تواند به شما پیام بدهد",
  "privacy.messagesNote": "به کسی که نمی‌تواند به شما پیام بدهد، هنگام تلاش برای شروع گفتگو اطلاع داده می‌شود.",
  "privacy.noMessagesSub": "هیچ‌کس نمی‌تواند با شما گفتگو شروع کند",
  "backup.sub": "پیام‌های خود را در فایلی نگه دارید که فقط عبارت عبور شما آن را باز می‌کند",
  "backup.saveTitle": "ذخیره پشتیبان",
  "backup.saveBody": "Parley پیام‌هایی را که این مرورگر خوانده در یک فایل می‌نویسد و آن را با عبارت عبور شما رمزگذاری می‌کند. Parley این فایل را نگه نمی‌دارد. اگر عبارت عبور را گم کنید، پشتیبان قابل بازکردن نیست.",
  "backup.passphrase": "عبارت عبور",
  "backup.again": "دوباره تایپ کنید",
  "backup.save": "ذخیره پشتیبان",
  "backup.saving": "در حال ساخت پشتیبان…",
  "backup.saved_one": "پشتیبان {count} پیام ذخیره شد.",
  "backup.saved_other": "پشتیبان {count} پیام ذخیره شد.",
  "backup.restoreTitle": "بازیابی پشتیبان",
  "backup.restoreBody": "یک فایل پشتیبان انتخاب کنید و عبارت عبور آن را وارد کنید. پیام‌ها به این مرورگر برمی‌گردند و صفحه دوباره بارگذاری می‌شود.",
  "backup.file": "فایل پشتیبان",
  "backup.restore": "بازیابی",
  "backup.restoring": "در حال بازیابی…",
  "backup.restored_one": "{count} پیام بازیابی شد. در حال بارگذاری دوباره…",
  "backup.restored_other": "{count} پیام بازیابی شد. در حال بارگذاری دوباره…",
  "section.chatBackup": "پشتیبان گفتگو",
  "chatBackup.row": "پشتیبان گفتگو",
  "chatBackup.rowOff": "خاموش",
  "chatBackup.rowLast": "آخرین پشتیبان: {when}",
  "chatBackup.rowNone": "روشن، پشتیبان اول هنوز تمام نشده",
  "chatBackup.offTitle": "از گفتگوهایتان پشتیبان بگیرید",
  "chatBackup.offBody": "اگر گوشی‌تان را گم کردید یا عوض کردید، بدون نیاز به دستگاه دیگر پیام‌هایتان را برگردانید. فقط کلید بازیابی یا کلید دسترسی شما می‌تواند پشتیبان را باز کند. Parley نمی‌تواند.",
  "chatBackup.turnOn": "روشن کردن پشتیبان‌گیری",
  "chatBackup.onTitle": "از گفتگوهای شما پشتیبان گرفته شده است",
  "chatBackup.noneYetTitle": "پشتیبان‌گیری روشن است",
  "chatBackup.noneYet": "پشتیبان اول هنوز تمام نشده است.",
  "chatBackup.lastBackup": "آخرین پشتیبان",
  "chatBackup.size": "حجم",
  "chatBackup.when": "{day}، {time}",
  "chatBackup.madeHere": "ساخته‌شده در این دستگاه",
  "chatBackup.madeOn": "ساخته‌شده در {device}",
  "chatBackup.otherDevice": "{device} پشتیبان‌های شما را می‌سازد. اکنون پشتیبان بگیرید تا به‌جای آن در این دستگاه ساخته شوند.",
  "chatBackup.deviceGone": "دستگاهی که پشتیبان‌های شما را می‌ساخت خارج شده است. اکنون پشتیبان بگیرید تا از این دستگاه ادامه دهید.",
  "chatBackup.olderOnServer": "سرور Parley پشتیبانی قدیمی‌تر از آخرین پشتیبان این دستگاه را نشان می‌دهد، پس اکنون زمان پشتیبان جدید است.",
  "chatBackup.backUpNow": "اکنون پشتیبان بگیرید",
  "chatBackup.preparing": "در حال رمزنگاری پیام‌های شما…",
  "chatBackup.backingUp": "در حال پشتیبان‌گیری… {percent}",
  "chatBackup.sent": "{size} ارسال شد، سرتاسری رمزگذاری شده",
  "chatBackup.finishing": "در حال پایان…",
  "chatBackup.doneToast": "از گفتگوهای شما پشتیبان گرفته شد.",
  "chatBackup.settings": "پشتیبان‌گیری",
  "chatBackup.frequency": "پشتیبان‌گیری خودکار",
  "chatBackup.daily": "روزانه",
  "chatBackup.dailySub": "یک بار در روز، وقتی Parley باز است",
  "chatBackup.weekly": "هفتگی",
  "chatBackup.weeklySub": "یک بار در هفته، وقتی Parley باز است",
  "chatBackup.monthly": "ماهانه",
  "chatBackup.monthlySub": "یک بار در ماه، وقتی Parley باز است",
  "chatBackup.off": "خاموش",
  "chatBackup.offSub": "فقط وقتی «اکنون پشتیبان بگیرید» را بزنید",
  "chatBackup.videos": "شامل ویدیوها",
  "chatBackup.videosOn": "ویدیوها روی گوشی جدید پخش می‌شوند",
  "chatBackup.videosOff": "ویدیوها روی گوشی جدید قفل می‌مانند",
  "chatBackup.wifi": "پشتیبان‌گیری فقط با Wi-Fi",
  "chatBackup.wifiOn": "پشتیبان‌گیری خودکار منتظر Wi-Fi می‌ماند",
  "chatBackup.wifiOff": "پشتیبان‌گیری خودکار از داده تلفن همراه هم استفاده می‌کند",
  "chatBackup.settingsNote": "پشتیبان شامل متن پیام‌های شما و کلیدهای عکس‌ها، ویدیوها و اسناد شماست. خود فایل‌ها رمزنگاری‌شده روی سرور Parley می‌مانند، پس پشتیبان کوچک می‌ماند.",
  "chatBackup.protection": "رمزگذاری سرتاسری",
  "chatBackup.byKey": "محافظت‌شده با کلید بازیابی",
  "chatBackup.byKeySub": "کلید ۶۴ رقمی شما آن را باز می‌کند",
  "chatBackup.byPasskey": "محافظت‌شده با کلید دسترسی",
  "chatBackup.byPasskeySub": "اثر انگشت، چهره یا قفل صفحه شما آن را باز می‌کند",
  "chatBackup.protectionNote": "Parley نمی‌تواند پشتیبان شما را باز کند یا کلید آن را بازنشانی کند. بدون کلید یا کلید دسترسی شما، پشتیبان قابل بازیابی نیست.",
  "chatBackup.changeTitle": "تغییر محافظت",
  "chatBackup.changeKey": "تغییر کلید بازیابی",
  "chatBackup.changeKeySub": "یک کلید جدید بگیرید. کلید قبلی از کار می‌افتد.",
  "chatBackup.usePasskey": "به‌جای آن از کلید دسترسی استفاده کنید",
  "chatBackup.usePasskeySub": "با اثر انگشت، چهره یا قفل صفحه بازش کنید",
  "chatBackup.useKey": "به‌جای آن از کلید بازیابی استفاده کنید",
  "chatBackup.useKeySub": "کلیدی ۶۴ رقمی که روی هر گوشی کار می‌کند",
  "chatBackup.changeNote": "پشتیبان شما بلافاصله دوباره رمزنگاری می‌شود. محافظت قبلی پس از آن از کار می‌افتد.",
  "chatBackup.restoreRow": "بازیابی از پشتیبان",
  "chatBackup.restoreRowSub": "پیام‌ها را از پشتیبان خود روی این دستگاه برگردانید",
  "chatBackup.fileGroup": "فایل پشتیبان",
  "chatBackup.fileRow": "فایل پشتیبان",
  "chatBackup.turnOff": "خاموش کردن پشتیبان‌گیری",
  "chatBackup.turnOffSub": "پشتیبان شما را از سرور Parley حذف می‌کند",
  "chatBackup.turnOffTitle": "پشتیبان‌گیری گفتگو خاموش شود؟",
  "chatBackup.turnOffBody": "پشتیبان شما همین حالا از سرور Parley حذف می‌شود. پیام‌های روی دستگاه‌های شما می‌مانند.",
  "chatBackup.turnOffAction": "خاموش کردن",
  "chatBackup.turnedOff": "پشتیبان‌گیری گفتگو خاموش است. پشتیبان شما حذف شد.",
  "chatBackup.protectTitle": "از پشتیبان خود محافظت کنید",
  "chatBackup.protectBody": "انتخاب کنید چه چیزی پشتیبان شما را باز کند. Parley نمی‌تواند آن را باز کند و نمی‌تواند برایتان بازنشانی کند.",
  "chatBackup.passkeyOption": "کلید دسترسی",
  "chatBackup.passkeyOptionSub": "اثر انگشت، چهره یا قفل صفحه شما. وقتی کلیدهای دسترسی‌تان با شما به گوشی جدید می‌آیند بهترین است.",
  "chatBackup.passkeyNo": "این مرورگر نمی‌تواند پشتیبان را با کلید دسترسی قفل کند.",
  "chatBackup.keyOption": "کلید بازیابی ۶۴ رقمی",
  "chatBackup.keyOptionSub": "آن را بنویسید یا در یک مدیر رمز عبور نگه دارید. روی هر گوشی کار می‌کند.",
  "chatBackup.recommended": "پیشنهادی",
  "chatBackup.continue": "ادامه",
  "chatBackup.keyTitle": "کلید بازیابی شما",
  "chatBackup.keyBody": "آن را بنویسید یا جایی امن، دور از این گوشی، نگه دارید. برای بازیابی گفتگوهایتان به آن نیاز دارید و Parley نمی‌تواند دوباره آن را نشان دهد.",
  "chatBackup.keyAria": "کلید بازیابی، ۱۶ گروه ۴ رقمی",
  "chatBackup.copy": "کپی",
  "chatBackup.copied": "کلید کپی شد. آن را جایی امن بچسبانید.",
  "chatBackup.download": "ذخیره به‌صورت فایل",
  "chatBackup.saved": "ذخیره‌اش کردم",
  "chatBackup.group": "گروه {n}",
  "chatBackup.groupDigits": "گروه {n}: {digits}",
  "chatBackup.confirmTitle": "کلید خود را تأیید کنید",
  "chatBackup.confirmBody": "گروه‌های {a} و {b} کلید بازیابی خود را وارد کنید تا مطمئن شویم آن را دارید.",
  "chatBackup.confirmWrong": "با کلید شما یکی نیست. آن دو گروه را بررسی کنید و دوباره امتحان کنید.",
  "chatBackup.showAgain": "نمایش کلید",
  "chatBackup.confirm": "روشن کردن پشتیبان‌گیری",
  "chatBackup.confirmChange": "استفاده از کلید جدید",
  "chatBackup.passkeyWaiting": "از کلید دسترسی خود برای قفل کردن پشتیبان استفاده کنید…",
  "chatBackup.passkeyName": "پشتیبان گفتگو",
  "chatBackup.keyFileTitle": "پشتیبان گفتگوی Parley: کلید بازیابی برای @{handle}",
  "chatBackup.keyFileNote": "این را جایی امن، دور از گوشی خود نگه دارید. پشتیبان گفتگوی شما را باز می‌کند و Parley نمی‌تواند آن را بازنشانی کند.",
  "chatBackup.restoreTitle": "بازیابی گفتگوهایتان",
  "chatBackup.restoreFrom": "پشتیبان از {when}",
  "chatBackup.restoreSize": "{size}، ساخته‌شده در {device}",
  "chatBackup.restoreBody": "کلید بازیابی‌ای را که هنگام روشن کردن پشتیبان‌گیری ذخیره کردید وارد کنید.",
  "chatBackup.restorePasskeyBody": "این پشتیبان با کلید دسترسی قفل شده است. برای بازیابی گفتگوهایتان از آن استفاده کنید.",
  "chatBackup.keyLabel": "کلید بازیابی",
  "chatBackup.keyPlaceholder": "۶۴ رقم",
  "chatBackup.keyCount": "{count} از ۶۴ رقم",
  "chatBackup.restore": "بازیابی",
  "chatBackup.restorePasskey": "بازیابی با کلید دسترسی",
  "chatBackup.notNow": "حالا نه",
  "chatBackup.checking": "در حال بررسی کلید شما…",
  "chatBackup.downloading": "{got} از {total}",
  "chatBackup.restoring": "در حال بازیابی… {percent}",
  "chatBackup.restoredTitle": "گفتگوها بازیابی شدند",
  "chatBackup.restored_one": "{count} پیام از پشتیبان شما برگشت.",
  "chatBackup.restored_other": "{count} پیام از پشتیبان شما برگشت.",
  "chatBackup.restoredNone": "همه‌چیز در پشتیبان شما از قبل روی این دستگاه بود.",
  "chatBackup.restoredNote": "پیامی که بعد از {when} رسیده باشد «در انتظار این پیام» نشان داده می‌شود، تا وقتی «درخواست دوباره» را بزنید و گوشی فرستنده آن را دوباره بفرستد.",
  "chatBackup.close": "تمام",
  "chatBackup.unlockTitle": "پشتیبان‌گیری از این دستگاه",
  "chatBackup.unlockBody": "یک بار کلید بازیابی خود را وارد کنید تا این دستگاه بتواند پشتیبان‌های شما را بسازد.",
  "chatBackup.unlockPasskeyBody": "یک بار از کلید دسترسی خود استفاده کنید تا این دستگاه بتواند پشتیبان‌های شما را بسازد.",
  "chatBackup.unlock": "ادامه",
  "chatBackup.unlockPasskey": "استفاده از کلید دسترسی",
  "chatBackup.offerOther": "همچنین می‌توانید این دستگاه را روی گوشی یا رایانه‌ای که وارد حساب شده است تأیید کنید.",
  "back": "بازگشت به تنظیمات",
  "title": "تنظیمات",
  "section.account": "حساب",
  "section.privacy": "حریم خصوصی",
  "section.devices": "دستگاه‌های پیوندشده",
  "section.chats": "گفتگوها",
  "section.notifications": "اعلان‌ها",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "دسترس‌پذیری",
  "section.storage": "داده‌های شما",
  "section.help": "راهنما و درباره",
  "section.notFound": "پیدا نشد",
  "section.missing": "این صفحه تنظیمات وجود ندارد.",
  "appearance.theme": "تم",
  "appearance.themeLight": "روشن",
  "appearance.themeDark": "تیره",
  "appearance.languageHint": "منوها و برچسب‌ها همان لحظه تغییر می‌کنند. پیام‌ها به زبانی که نوشته شده‌اند باقی می‌مانند.",
  "home.aboutEmpty": "یک خط درباره خودتان اضافه کنید",
  "home.accountSub": "عکس، نام، نام کاربری، شماره تلفن، رمز عبور، داده‌های شما",
  "home.privacySub": "آخرین بازدید، عکس، درباره، گروه‌ها، وضعیت، تأیید خوانده‌شدن، افراد مسدودشده",
  "home.devicesSub": "جایی که وارد شده‌اید، پیوند دادن دستگاه جدید",
  "home.chatsSub": "گفتگوهای جدید، بایگانی، رسانه، گفتگوهای قفل‌شده",
  "home.notificationsSub": "پیام‌ها، گروه‌ها، تماس‌ها، آهنگ پیام",
  "home.accessibilitySub": "حرکت، اندازه متن، کنتراست",
  "home.helpSub": "پرسش‌ها، میان‌برهای صفحه‌کلید، کارهایی که Parley هنوز نمی‌کند",
  "home.signOut": "خروج",
  "home.signingOut": "در حال خروج…",
  "home.signOutTitle": "از Parley خارج شوید؟",
  "home.signOutBody": "این مرورگر گفتگوها و کلیدهای شما را فراموش می‌کند. هر زمان بخواهید می‌توانید دوباره وارد شوید.",
  "home.signOutAction": "خروج",
  "home.signedInAs": "وارد شده به عنوان {handle}",
  "account.photoUpdated": "عکس پروفایل به‌روز شد",
  "account.photoRemoved": "عکس پروفایل حذف شد",
  "account.name": "نام",
  "account.about": "درباره",
  "account.saveProfile": "ذخیره نمایه",
  "account.profileSaved": "نمایه ذخیره شد",
  "account.saving": "در حال ذخیره…",
  "profile.editName": "ویرایش نام",
  "profile.editAbout": "ویرایش درباره",
  "profile.addAbout": "یک خط درباره خودتان بنویسید",
  "profile.hint": "برای تغییر، روی نام، خط یا بنر خود ضربه بزنید.",
  "profile.bannerUpdated": "بنر به‌روز شد",
  "profile.bannerRemoved": "بنر حذف شد",
  "qr.open": "کد QR",
  "qr.title": "کد QR",
  "qr.mine": "کد من",
  "qr.scan": "اسکن کد",
  "qr.contact": "مخاطب Parley",
  "qr.codeLabel": "کد QR برای پیام دادن به {name} در Parley",
  "qr.private": "کد QR شما خصوصی است. هر کسی که آن را با او به اشتراک بگذارید می‌تواند آن را اسکن کند و به شما پیام بدهد، حتی اگر فقط مخاطبینتان بتوانند به شما پیام بدهند.",
  "qr.copyLink": "کپی پیوند",
  "qr.copied": "پیوند کپی شد",
  "qr.shareText": "به {name} در Parley پیام بدهید",
  "qr.reset": "بازنشانی کد QR",
  "qr.resetTitle": "کد QR خود را بازنشانی می‌کنید؟",
  "qr.resetBody": "کد QR و پیوند فعلی شما دیگر کار نخواهند کرد. هر کسی که آن‌ها را دارد به کد جدید شما نیاز خواهد داشت.",
  "qr.resetAction": "بازنشانی",
  "qr.resetDone": "کد QR بازنشانی شد",
  "qr.pointCamera": "دوربین را به سمت یک کد QR از Parley بگیرید",
  "qr.scanHint": "کد QR Parley کسی را اسکن کنید تا ببینید کیست و به او پیام بدهید.",
  "qr.fromPhoto": "اسکن از عکس",
  "qr.scanAgain": "اسکن دوباره",
  "qr.reading": "در حال خواندن عکس…",
  "bump.open": "برخورد برای اشتراک‌گذاری",
  "bump.title": "برخورد برای اشتراک‌گذاری",
  "bump.listenTitle": "گوشی‌ها را به هم بزنید",
  "bump.timeout": "هیچ گوشی به اندازه کافی نزدیک نشد",
  "bump.again": "تلاش دوباره",
  "bump.noSound": "این مرورگر نمی‌تواند با صدا به اشتراک بگذارد",
  "bump.micOff": "برای برخورد، دسترسی میکروفون را برای Parley مجاز کنید",
  "bump.save": "ذخیره مخاطب",
  "bump.notNow": "نه الان",
  "bump.saved": "در مخاطبین شما ذخیره شد",
  "username.title": "نام کاربری",
  "username.changed": "نام کاربری شما اکنون {handle} است",
  "username.wait": "اخیراً نام کاربری خود را تغییر داده‌اید. می‌توانید آن را در {date} دوباره تغییر دهید.",
  "username.invalid": "از ۳ تا ۲۴ حرف کوچک لاتین، عدد، نقطه یا خط زیر استفاده کنید.",
  "username.rules": "از ۳ تا ۲۴ حرف کوچک لاتین، عدد، نقطه یا خط زیر. هر ۱۴ روز یک بار می‌توانید آن را تغییر دهید.",
  "username.change": "تغییر نام کاربری",
  "phone.title": "شماره تلفن",
  "phone.placeholder": "اختیاری، مثلاً +61 400 000 000",
  "phone.hint": "وقتی مردم در Parley جستجو می‌کنند، با شماره می‌توانند شما را پیدا کنند. شماره شما هرگز در نتایج جستجو به کسی نشان داده نمی‌شود.",
  "phone.save": "ذخیره شماره",
  "phone.saved": "شماره تلفن ذخیره شد",
  "phone.removed": "شماره تلفن حذف شد",
  "password.title": "رمز عبور",
  "password.mismatch": "رمزهای عبور جدید یکسان نیستند.",
  "password.changed": "رمز عبور تغییر کرد. دستگاه‌های دیگر خارج شدند.",
  "password.current": "رمز عبور فعلی",
  "password.newPlaceholder": "رمز عبور جدید ({min} کاراکتر یا بیشتر)",
  "password.new": "رمز عبور جدید",
  "password.againPlaceholder": "رمز عبور جدید را دوباره تایپ کنید",
  "password.confirm": "تأیید رمز عبور جدید",
  "password.changing": "در حال تغییر…",
  "password.change": "تغییر رمز عبور",
  "twoStep.title": "تأیید دو مرحله‌ای",
  "passkeys.title": "کلیدهای دسترسی",
  "passkeys.intro": "به جای رمز عبور، با اثرانگشت، چهره یا قفل صفحه وارد شوید.",
  "passkeys.none": "هنوز کلید دسترسی‌ای نیست.",
  "passkeys.addedOn": "افزوده شد {date}",
  "passkeys.lastUsed": "آخرین استفاده {date}",
  "passkeys.neverUsed": "هنوز استفاده نشده",
  "passkeys.namePlaceholder": "این کلید دسترسی را نام‌گذاری کنید",
  "passkeys.add": "افزودن کلید دسترسی",
  "passkeys.remove": "حذف",
  "passkeys.removeTitle": "این کلید دسترسی حذف شود؟",
  "passkeys.removeText": "دیگر نمی‌توانید با آن وارد شوید.",
  "passkeys.removed": "کلید دسترسی حذف شد",
  "passkeys.added": "کلید دسترسی افزوده شد",
  "passkeys.unsupported": "این مرورگر نمی‌تواند از کلیدهای دسترسی استفاده کند.",
  "passkeys.defaultName": "کلید دسترسی",
  "twoStep.turnedOn": "تأیید دو مرحله‌ای روشن است",
  "twoStep.turnedOff": "تأیید دو مرحله‌ای خاموش است",
  "twoStep.checking": "در حال بررسی…",
  "twoStep.onText": "روشن. ورود به یک کد از برنامه احراز هویت شما نیاز دارد.",
  "twoStep.yourPassword": "رمز عبور شما",
  "twoStep.passwordLabel": "رمز عبور برای خاموش کردن تأیید دو مرحله‌ای",
  "twoStep.turnOff": "خاموش کردن",
  "twoStep.turnOffButton": "خاموش کردن تأیید دو مرحله‌ای",
  "twoStep.setupText": "این کلید را به یک برنامه احراز هویت اضافه کنید، سپس کد شش‌رقمی‌ای را که نشان می‌دهد وارد کنید.",
  "twoStep.copyKey": "کپی کلید راه‌اندازی",
  "twoStep.keyCopied": "کلید راه‌اندازی کپی شد",
  "twoStep.codePlaceholder": "کد ۶ رقمی",
  "twoStep.codeLabel": "کد از برنامه شما",
  "twoStep.turnOn": "روشن کردن",
  "twoStep.offText": "خاموش. برای ورود از یک دستگاه جدید، یک مرحله دوم اضافه کنید.",
  "twoStep.setUp": "راه‌اندازی",
  "recovery.title": "کد بازیابی",
  "recovery.created": "کد بازیابی جدید ساخته شد. کد قبلی دیگر کار نمی‌کند.",
  "recovery.text": "برای بازنشانی رمز عبور فراموش‌شده، این کد را همراه با نام کاربری خود به کار ببرید. ساختن کد جدید باعث می‌شود کد قبلی از کار بیفتد.",
  "recovery.passwordLabel": "رمز عبور برای ساخت کد بازیابی جدید",
  "recovery.createCode": "ساخت کد جدید",
  "recovery.createNew": "ساخت کد بازیابی جدید",
  "recovery.sheetTitle": "کد بازیابی جدید شما",
  "recovery.sheetText": "این را یادداشت کنید و در جای امنی نگه دارید. دوباره نشان داده نمی‌شود.",
  "recovery.saved": "ذخیره کردم",
  "data.download": "دانلود داده‌های من",
  "data.downloadSub": "یک فایل ZIP از گفتگوها، تماس‌ها، وضعیت‌ها، تنظیمات و رسانه‌های شما",
  "deleteAccount.row": "حذف حساب",
  "deleteAccount.rowSub": "نمایه، گفتگوهایی که شروع کرده‌اید و داده‌های شما را حذف می‌کند",
  "deleteAccount.title": "حساب شما حذف شود؟",
  "deleteAccount.body": "این کار برگشت‌پذیر نیست. از همه گروه‌ها خارج می‌شوید، پیام‌های شما از گفتگوها حذف می‌شود، و مخاطبین شما به جای شما «حساب حذف‌شده» می‌بینند.",
  "deleteAccount.name": "حساب حذف‌شده",
  "deleteAccount.passwordLabel": "رمز عبور برای حذف حساب",
  "deleteAccount.keep": "نگه داشتن حساب",
  "deleteAccount.deleting": "در حال حذف…",
  "visibility.everyone": "همه",
  "visibility.contacts": "مخاطبین من",
  "visibility.nobody": "هیچ‌کس",
  "privacy.lastSeen": "آخرین بازدید آنلاین",
  "privacy.lastSeenQuestion": "چه کسی می‌تواند ببیند آخرین بار کی آنلاین بوده‌اید",
  "privacy.lastSeenNote": "اگر «هیچ‌کس» را انتخاب کنید، زمان آخرین بازدید دیگران هم از شما پنهان می‌شود.",
  "privacy.photo": "عکس پروفایل",
  "privacy.photoQuestion": "چه کسی می‌تواند عکس پروفایل شما را ببیند",
  "privacy.about": "درباره",
  "privacy.aboutQuestion": "چه کسی می‌تواند خط درباره شما را ببیند",
  "privacy.groups": "گروه‌ها",
  "privacy.groupsQuestion": "چه کسی می‌تواند شما را به گروه‌ها اضافه کند",
  "privacy.groupsNote": "کسی که نمی‌تواند شما را اضافه کند می‌تواند به‌جای آن پیوند عضویت برایتان بفرستد.",
  "privacy.calls": "تماس‌ها",
  "privacy.callFiltering": "تماس‌های افراد ناشناس",
  "privacy.callFilteringNote": "تماس مخاطبین شما همیشه زنگ می‌خورد.",
  "privacy.filterNever": "زنگ خوردن مثل همیشه",
  "privacy.filterNeverSub": "تماس هر کسی که بتواند با شما تماس بگیرد زنگ می‌زند.",
  "privacy.filterAsk": "پرسیدن دلیل تماس",
  "privacy.filterAskSub": "پیش از زنگ خوردن، می‌گویند که هستند و چرا تماس می‌گیرند.",
  "privacy.silenceCalls": "بی‌صدا کردن تماس‌های ناشناس",
  "privacy.silenceCallsSub": "زنگ نمی‌خورند و به‌صورت تماس بی‌پاسخ نشان داده می‌شوند.",
  "privacy.protectIp": "محافظت از نشانی IP در تماس‌ها",
  "privacy.protectIpSub": "تماس‌ها از رله Parley عبور می‌کنند، پس نشانی IP شما پنهان می‌ماند.",
  "privacy.cameraEffects": "اجازه دادن به جلوه‌های دوربین",
  "privacy.cameraEffectsSub": "فیلتر و پس‌زمینه در تماس‌های ویدیویی.",
  "privacy.messages": "پیام‌ها",
  "privacy.readReceipts": "تأیید خوانده‌شدن",
  "privacy.readReceiptsSub": "وقتی پیامی را خوانده‌اید، تیک آبی",
  "privacy.typing": "نشانگر تایپ",
  "privacy.typingSub": "بگذارید مردم ببینند کی در حال تایپ هستید",
  "privacy.blocked": "مسدودشده‌ها ({count})",
  "privacy.noneBlocked": "هیچ‌کس مسدود نیست",
  "privacy.unknownPerson": "شخص ناشناس",
  "privacy.unblocked": "انسداد برداشته شد",
  "devices.title": "استفاده از Parley روی مرورگر دیگر",
  "devices.text": "اینجا یک کد نشان دهید، آن را در آنجا اسکن یا تایپ کنید، سپس تأیید کنید. در مرورگر جدید نیازی به رمز عبور نیست.",
  "devices.signedIn": "وارد شده",
  "devices.thisDevice": "{device} · این دستگاه",
  "devices.activeNow": "هم‌اکنون فعال · از {since}",
  "devices.lastActive": "آخرین فعالیت {when} · از {since}",
  "devices.signOut": "خروج {device}",
  "devices.signedOut": "از آن دستگاه خارج شدید",
  "devices.othersTitle": "از دستگاه‌های دیگر خارج شوید؟",
  "devices.othersBody": "به جز این دستگاه، همه جا باید دوباره وارد شوید.",
  "devices.othersAction": "خروج دستگاه‌های دیگر",
  "devices.othersDone": "دستگاه‌های دیگر خارج شدند",
  "devices.signOutAll": "خروج از همه دستگاه‌های دیگر",
  "devices.label": "{browser} روی {os}",
  "devices.browser": "مرورگر",
  "devices.unknownOs": "دستگاه ناشناس",
  "timer.off": "خاموش",
  "timer.offSub": "پیام‌ها می‌مانند تا کسی آن‌ها را حذف کند",
  "timer.24h": "۲۴ ساعت",
  "timer.24hSub": "پیام‌ها بعد از یک روز ناپدید می‌شوند",
  "timer.7d": "۷ روز",
  "timer.7dSub": "پیام‌ها بعد از یک هفته ناپدید می‌شوند",
  "timer.90d": "۹۰ روز",
  "timer.90dSub": "پیام‌ها بعد از سه ماه ناپدید می‌شوند",
  "chats.display": "نمایش",
  "chats.enterSends": "Enter ارسال کند",
  "chats.enterSendsSub": "در رایانه: Enter ارسال می‌کند، Shift+Enter خط جدید اضافه می‌کند",
  "chats.listOpensOn": "فهرست گفتگوها باز می‌شود روی",
  "chats.newChats": "گفتگوهای جدید",
  "chats.timer": "پیام‌های موقت پیش‌فرض",
  "chats.timerOffSub": "خاموش. گفتگوهای جدید پیام‌هایشان را نگه می‌دارند",
  "chats.timerOn": "گفتگوهای جدید با {length} شروع می‌شوند",
  "chats.timerOff": "گفتگوهای جدید پیام‌هایشان را نگه می‌دارند",
  "chats.timerNote": "هر گفتگو می‌تواند زمان‌سنج خودش را از صفحه اطلاعاتش تغییر دهد.",
  "chats.archive": "بایگانی",
  "chats.keepArchived": "گفتگوها در بایگانی بمانند",
  "chats.keepArchivedOn": "پیام‌های جدید آن‌ها را از بایگانی خارج نمی‌کنند",
  "chats.keepArchivedOff": "پیام‌های جدید آن‌ها را برمی‌گردانند",
  "chats.showUpdates": "نمایش به‌روزرسانی‌ها",
  "chats.showUpdatesOn": "به‌روزرسانی‌ها در فهرست گفتگوهای شما نمایش داده می‌شوند",
  "chats.showUpdatesOff": "به‌روزرسانی‌ها از فهرست گفتگوهای شما پنهان است",
  "chats.links": "پیوندها",
  "chats.linkPreviews": "پیش‌نمایش پیوندها",
  "chats.linkPreviewsOn": "کارت برای پیوندهای وب در گفتگوها",
  "chats.linkPreviewsOff": "کارتی نیست، و برای پیوندهایی که می‌فرستید چیزی واکشی نمی‌شود",
  "chats.voiceTranscripts": "متن پیام‌های صوتی",
  "chats.voiceTranscriptsOn": "پیام‌های صوتی یک نسخه نوشته‌شده همراه با خود دارند.",
  "chats.voiceTranscriptsOff": "پیام‌های صوتی بدون نسخه نوشته‌شده ارسال می‌شوند.",
  "chats.voiceTranscriptsNote": "Chrome و Edge صدا را به سرویس گفتار خود می‌فرستند. مرورگرهای دیگر هیچ متنی نمی‌فرستند.",
  "chats.linkPreviewsNote": "سرور Parley هر پیوند را یک بار واکشی می‌کند تا کارت آن را بسازد.",
  "chats.history": "تاریخچه",
  "chats.clearAll": "پاک کردن همه گفتگوها",
  "chats.clearAllSub": "همه گفتگوها را خالی می‌کند. گفتگوها در فهرست شما می‌مانند.",
  "chats.clearAllTitle": "همه گفتگوها پاک شوند؟",
  "chats.clearAllBody": "همه پیام‌ها از گفتگوهای شما حذف می‌شوند. گروه‌ها و مخاطبین می‌مانند.",
  "chats.clearAllAction": "پاک کردن همه",
  "chats.cleared": "همه گفتگوها پاک شدند",
  "locked.count_one": "{count} گفتگو، با PIN شما باز می‌شود",
  "locked.count_other": "{count} گفتگو، با PIN شما باز می‌شود",
  "locked.none": "فعلاً هیچ گفتگویی قفل نیست",
  "locked.start": "برای شروع، یک گفتگو را از صفحه اطلاعاتش قفل کنید",
  "locked.show": "نمایش در فهرست گفتگوها",
  "locked.showOn": "یک ردیف در بالای گفتگوها",
  "locked.showOff": "فقط از همین‌جا بازشان کنید",
  "locked.showLabel": "نمایش گفتگوهای قفل‌شده در فهرست گفتگوها",
  "locked.changePin": "تغییر PIN",
  "locked.changePinSub": "PINی که همه گفتگوهای قفل‌شده را باز می‌کند",
  "locked.turnOff": "خاموش کردن قفل گفتگو",
  "locked.turnOffSub": "همه گفتگوها را باز می‌کند و PIN را فراموش می‌کند",
  "locked.note": "قفل گفتگو گفتگوها را روی صفحه‌های شما از دید پنهان نگه می‌دارد و هشدارهای آن‌ها نام یا متنی نشان نمی‌دهند. گفتگوهای قفل‌شده مثل هر گفتگوی دیگری رمزگذاری سرتاسری شده‌اند؛ PIN فقط آن‌ها را روی این دستگاه پنهان می‌کند.",
  "locked.currentPin": "PIN فعلی خود را وارد کنید",
  "locked.currentPinHint": "همان PINی که برای باز کردن گفتگوهای قفل‌شده استفاده می‌کنید.",
  "locked.newPin": "یک PIN جدید انتخاب کنید",
  "locked.newPinHint": "۴ تا ۶ رقم.",
  "locked.newPinAgain": "PIN جدید را دوباره تایپ کنید",
  "locked.pinChanged": "PIN تغییر کرد",
  "locked.turnOffHint": "هر گفتگوی قفل‌شده به فهرست گفتگوها برمی‌گردد و PIN فراموش می‌شود.",
  "locked.turnedOff": "قفل گفتگو خاموش شد. گفتگوهای قفل‌شده به فهرست گفتگوها برگشتند.",
  "notify.desktopOn": "هشدارهای دسکتاپ روشن است",
  "notify.stayOff": "هشدارها خاموش می‌مانند",
  "notify.pushOn": "هشدارها برای این مرورگر روشن است",
  "notify.pushOff": "هشدارها برای این مرورگر خاموش است",
  "notify.closedOn": "برای این مرورگر روشن است، حتی وقتی Parley بسته است",
  "notify.closedOff": "پیام‌ها و تماس‌ها را در این مرورگر وقتی Parley بسته است دریافت کنید",
  "notify.testAlert": "ارسال هشدار آزمایشی",
  "notify.testAlertSub": "برای هر یک از دستگاه‌های شما یک هشدار ارسال می‌شود",
  "notify.testAlertOff": "ابتدا هشدارهای بالا را روشن کنید",
  "notify.testAlertSend": "ارسال",
  "notify.testSent": "هشدار آزمایشی ارسال شد. باید طی چند ثانیه برسد.",
  "notify.testNone": "هنوز هیچ دستگاهی برای دریافت هشدار تنظیم نشده است.",
  "notify.testBody": "هشدارها در این دستگاه کار می‌کنند.",
  "notify.blocked": "در تنظیمات سایت مرورگر شما مسدود شده است",
  "notify.closedUnsupported": "این مرورگر نمی‌تواند وقتی Parley بسته است هشدار نشان دهد",
  "notify.messages": "پیام‌ها",
  "notify.messagesSub": "پیام‌های جدید در گفتگوهای یک‌به‌یک",
  "notify.groups": "گروه‌ها",
  "notify.groupsSub": "پیام‌های جدید در گروه‌ها و اعلان‌ها",
  "notify.calls": "تماس‌ها",
  "notify.callsSub": "تماس‌های صوتی و تصویری ورودی",
  "clockOff": "ساعت دستگاه شما {minutes} دقیقه اختلاف دارد، بنابراین زمان پیام‌هایی که می‌فرستید ممکن است درست نباشد. تاریخ و ساعت خودکار را در تنظیمات دستگاه روشن کنید.",
  "appLock.title": "قفل برنامه",
  "appLock.note": "برای باز کردن Parley روی این دستگاه، PIN می‌خواهد. این قفل گوشی شما نیست. فقط روی همین دستگاه ذخیره می‌شود و صفحه را قفل می‌کند؛ گفتگوها همان‌طور که هستند می‌مانند.",
  "appLock.onSub": "روشن. Parley پس از مدتی دوری، PIN خود را می‌خواهد",
  "appLock.offSub": "خاموش. Parley بدون PIN باز می‌شود",
  "appLock.setTitle": "روشن کردن قفل برنامه",
  "appLock.turnOn": "روشن کردن",
  "appLock.on": "قفل برنامه روشن است",
  "appLock.off": "قفل برنامه خاموش است",
  "appLock.change": "تغییر PIN",
  "appLock.changeSub": "یک PIN جدید برای قفل برنامه انتخاب کنید",
  "appLock.changed": "PIN قفل برنامه تغییر کرد",
  "appLock.turnOff": "خاموش کردن قفل برنامه",
  "appLock.offHint": "برای خاموش کردن، PIN قفل برنامه را وارد کنید",
  "appLock.after": "قفل شود بعد از",
  "appLock.now": "فوراً",
  "appLock.oneMinute": "۱ دقیقه دوری",
  "appLock.fiveMinutes": "۵ دقیقه دوری",
  "appLock.newPin": "PIN جدید",
  "appLock.newPinHint": "۴ تا ۶ رقم",
  "appLock.again": "دوباره وارد کنید",
  "appLock.currentPin": "PIN فعلی",
  "appLock.currentPinHint": "PINی که الان استفاده می‌کنید",
  "appLock.enter": "PIN خود را وارد کنید",
  "appLock.lockedHint": "۴ تا ۶ رقم",
  "appLock.lockedTitle": "Parley قفل است",
  "appLock.lockedSub": "برای باز کردن آن، PIN قفل برنامه را وارد کنید",
  "appLock.unlock": "باز کردن قفل",
  "appLock.biometric": "باز کردن قفل با اثر انگشت یا چهره",
  "appLock.useBiometric": "استفاده از اثر انگشت یا چهره",
  "appLock.biometricReason": "باز کردن قفل Parley",
  "import.media.clear": "پاک کردن رسانه‌ها",
  "import.media.clearTitle": "رسانه‌ها از همه دستگاه‌های شما پاک شوند؟",
  "import.media.clearText": "عکس‌ها، ویدیوها و فایل‌های این گفتگو از همه دستگاه‌های شما حذف می‌شوند. پیام‌ها باقی می‌مانند.",
  "import.media.clearConfirm": "پاک کردن رسانه‌ها",
  "import.media.cleared": "رسانه‌ها پاک شد",
  "chats.callLog": "تاریخچه تماس‌ها",
  "chats.fullQuality": "ارسال عکس‌ها با کیفیت کامل",
  "chats.fullQualitySub": "عکس‌ها اندازه و جزئیات خود را حفظ می‌کنند",
  "chats.callLogOff": "تاریخچه تماس‌ها تا زمانی که حذف شود نگه داشته می‌شود",
  "chats.callLogOn": "گزارش تماس‌ها بعد از {length} حذف می‌شوند",
  "chats.callLogNote": "تماس‌های قدیمی‌تر به‌طور خودکار حذف می‌شوند.",
  "notify.reactions": "واکنش‌ها",
  "notify.reactionsSub": "وقتی کسی به پیامتان واکنش نشان می‌دهد",
  "notify.previews": "نمایش پیش‌نمایش",
  "notify.previewsSub": "نمایش متن پیام‌های جدید در اعلان",
  "notify.sounds": "صداها",
  "notify.soundsSub": "با هر هشدار یک صدا",
  "notify.permGranted": "وقتی Parley در برگهٔ دیگری باز است روشن است",
  "notify.permUnsupported": "در این مرورگر پشتیبانی نمی‌شود",
  "notify.permDefault": "اجازه بدهید هشدارها وقتی جای دیگری هستید نشان داده شوند",
  "notify.desktop": "هشدارهای دسکتاپ",
  "notify.allow": "اجازه",
  "notify.on": "روشن",
  "notify.off": "خاموش",
  "notify.closed": "هشدارها وقتی Parley بسته است",
  "notify.sendFor": "برای این‌ها هشدار بفرست",
  "notify.tone": "آهنگ پیام",
  "notify.play": "پخش {tone}",
  "notify.toneOn": "وقتی پیامی می‌رسد و Parley باز است، پخش می‌شود، مگر اینکه آن گفتگو روی صفحه باشد یا بی‌صدا شده باشد.",
  "notify.toneOff": "صداها خاموش است، پس پیام‌ها بی‌صدا می‌رسند. برای شنیدن این آهنگ، «صداها» را در بالا روشن کنید.",
  "notify.footer": "هشدارهای دسکتاپ وقتی Parley در برگه‌ای پس‌زمینه باز است نشان داده می‌شوند. هشدارها وقتی Parley بسته است، برای هر مرورگر جدا تنظیم می‌شوند. در iPhone و iPad، ابتدا Parley را به صفحه اصلی اضافه کنید، سپس آن‌ها را آنجا روشن کنید.",
  "tone.glass": "شیشه",
  "tone.glassHint": "دو ضربه روشن",
  "tone.pop": "پاپ",
  "tone.popHint": "یک صدای کوتاه صعودی",
  "tone.chime": "زنگ",
  "tone.chimeHint": "سه نت صعودی",
  "tone.drop": "قطره",
  "tone.dropHint": "صدای افتادن قطره آب",
  "tone.silent": "بی‌صدا",
  "tone.silentHint": "بدون صدا",
  "storage.saved": "ذخیره‌شده برای حساب شما",
  "storage.chats": "گفتگوها",
  "storage.texts": "پیام‌های متنی",
  "storage.media": "عکس‌ها، یادداشت‌های صوتی و استیکرها",
  "storage.documents": "اسناد",
  "storage.none": "هیچ",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "وضعیت‌ها",
  "storage.statusesValue": "{mine} از شما · {others} از دیگران",
  "storage.calls": "ورودی‌های تاریخچه تماس",
  "storage.note": "گفتگوها روی سرور Parley هستند، پس هر دستگاهی که با آن وارد شوید آن‌ها را نشان می‌دهد.",
  "storage.sent": "ارسال‌شده",
  "storage.received": "دریافت‌شده",
  "storage.mediaSent": "عکس، ویدیو، پیام صوتی و فایل ارسال‌شده",
  "storage.mediaReceived": "عکس، ویدیو، پیام صوتی و فایل دریافت‌شده",
  "storage.lessData": "مصرف داده کمتر برای تماس",
  "storage.lessDataOn": "کیفیت پایین‌تر، داده کمتر",
  "storage.lessDataOff": "کیفیت کامل",
  "storage.lessDataNote": "کیفیت تماس را پایین می‌آورد تا تماس‌ها داده تلفن همراه کمتری مصرف کنند.",
  "storage.usage": "مصرف شبکه",
  "storage.usageNote": "از {date} شمارش شده است. تماس‌ها شامل نمی‌شوند.",
  "storage.resetUsage": "بازنشانی آمار",
  "storage.power": "صرفه‌جویی انرژی",
  "storage.powerOff": "خاموش",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "خودکار",
  "storage.powerNote": "بیشتر حرکت‌ها و تصویرها را متوقف می‌کند تا Parley باتری کمتری مصرف کند.",
  "storage.powerAutoNote": "وقتی باتری زیر {percent} است و شارژ نمی‌شود، خودش روشن می‌شود.",
  "storage.powerAutoNow": "اکنون روشن است: باتری روی {percent} است.",
  "storage.powerAutoUnknown": "این مرورگر سطح شارژ باتری را اعلام نمی‌کند، پس حالت خودکار اینجا خاموش می‌ماند.",
  "a11y.motion": "حرکت و کنتراست",
  "a11y.reduceMotion": "کاهش حرکت",
  "a11y.reduceMotionSub": "بیشتر انیمیشن‌ها خاموش می‌شوند",
  "a11y.highContrast": "کنتراست بالا",
  "a11y.highContrastSub": "حاشیه‌ها و متن پررنگ‌تر",
  "a11y.textSize": "اندازه متن",
  "a11y.sizeDefault": "پیش‌فرض",
  "a11y.sizeLarger": "بزرگ‌تر",
  "a11y.sizeLargest": "بزرگ‌ترین",
  "a11y.textNote": "متن در سراسر برنامه بزرگ می‌شود.",
  "help.setupSub": "نام و عکس شما، گفتگوهایی که می‌خواهید وارد کنید، و هشدارها",
  "help.shortcutsSub": "جستجو، گفتگوی جدید، بایگانی، ارسال",
  "help.questions": "پرسش‌های رایج",
  "help.q1": "چطور کسی را پیدا کنم؟",
  "help.a1": "در بخش گفتگوها روی دکمه نوشتن ضربه بزنید و با نام، نام کاربری یا شماره تلفن جستجو کنید. کسی فقط وقتی نشان داده می‌شود که حساب Parley داشته باشد.",
  "help.q2": "چطور گروه بسازم؟",
  "help.a2": "روی دکمه نوشتن ضربه بزنید، «گروه جدید» را انتخاب کنید، افراد را انتخاب کنید، سپس نام بگذارید.",
  "help.q3": "جامعه‌ها چیستند؟",
  "help.a3": "یک جامعه شامل یک کانال اعلان‌هاست که فقط مدیرانش در آن پست می‌گذارند، و هر گروهی که اعضایش شروع کنند. از بخش جامعه‌ها به یکی بپیوندید.",
  "help.q4": "تماس‌های زمان‌بندی‌شده چطور کار می‌کنند؟",
  "help.a4": "بخش تماس‌ها را باز کنید و روی «زمان‌بندی» ضربه بزنید، یا در اطلاعات کسی روی «زمان‌بندی» ضربه بزنید. شخص، روز و ساعت را انتخاب کنید. Parley پنج دقیقه قبل به شما یادآوری می‌کند و تماس از کارت آن در «پیش‌رو» شروع می‌شود.",
  "help.q5": "تماس‌های گروهی چطور کار می‌کنند؟",
  "help.a5": "در گروه روی دکمه تماس ضربه بزنید. تماس صوتی یا تصویری برای همه اعضای گروه که آزادند زنگ می‌زند؛ گفتگوی صوتی برای کسی زنگ نمی‌زند و دیگران هر وقت بخواهند می‌پیوندند. هر کسی در گروه می‌تواند از نوار بالای گفتگو به تماسی که در جریان است بپیوندد. تا ۶۴ نفر.",
  "help.q6": "چطور یک گفتگو را پنهان کنم؟",
  "help.a6": "صفحه اطلاعات آن را باز کنید و قفل گفتگو را روشن کنید. گفتگو به گفتگوهای قفل‌شده در بالای گفتگوها می‌رود، که با PIN شما باز می‌شود.",
  "help.version": "Parley {version}", // en
  "home.pick": "یک بخش را انتخاب کنید تا تنظیمات آن را ببینید و تغییر دهید.",
  "chats.theme": "تم گفتگو",
  "wallpaper.plain": "ساده",
  "wallpaper.photo": "عکس شما",
  "wallpaper.upload": "بارگذاری عکس",
  "wallpaper.change": "تغییر عکس",
  "wallpaper.uploading": "در حال بارگذاری عکس…",
  "wallpaper.photoSet": "عکس به‌عنوان تم گفتگو تنظیم شد",
  "wallpaper.photoRemoved": "عکس حذف شد",
  "wallpaper.remove": "حذف عکس",
  "privacy.seen": "چه کسانی می‌بینند",
  "privacy.seenNote": "مخاطبین من کسانی هستند که با آن‌ها گفتگو یا تماس داشته‌اید.",
  "privacy.everyoneSub": "هر کسی در Parley",
  "privacy.contactsSub": "افرادی که با آن‌ها گفتگو کرده یا تماس گرفته‌اید",
  "privacy.hiddenSub": "از همه پنهان است",
  "privacy.noAddSub": "هیچ‌کس نمی‌تواند شما را اضافه کند",
  "privacy.photoNote": "کسانی که نمی‌توانند عکس شما را ببینند، حروف اول نام شما را می‌بینند.",
  "privacy.blockedTitle": "مسدودشده",
  "privacy.blockedNote": "افراد مسدودشده نمی‌توانند به شما پیام بدهند، تماس بگیرند یا نمایه شما را ببینند.",
  "privacy.howToBlock": "برای مسدود کردن کسی، صفحه اطلاعات گفتگوی او را باز کنید.",
  "privacy.unblock": "رفع انسداد",
  "privacy.unblockName": "رفع انسداد {name}",
  "notify.style": "سبک هشدار",
  "home.invite": "دعوت از یک دوست",
  "home.inviteSub": "ارسال پیوند Parley برای کسی",
  "home.inviteText": "به من در Parley بپیوند",
  "help.feedbackSub": "به تیم بگویید چه چیزی خوب کار می‌کند و چه چیزی نه",
  "help.privacy": "سیاست حفظ حریم خصوصی",
  "help.privacySub": "Parley چگونه داده‌های شما را مدیریت می‌کند",
  "section.manageStorage": "مدیریت فضای ذخیره‌سازی",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "وقتی خاموش است، عکس‌ها پیش از ارسال کوچک‌تر می‌شوند.",
  "storage.device": "روی این دستگاه",
  "storage.manage": "مدیریت فضای ذخیره‌سازی",
  "storage.manageSub": "{size} رسانه روی این دستگاه",
  "storage.manageSubNone": "هنوز رسانه‌ای روی این دستگاه نگه داشته نشده",
  "storage.network": "شبکه",
  "autoDownload.title": "دانلود خودکار رسانه",
  "autoDownload.mobile": "هنگام استفاده از داده تلفن همراه",
  "autoDownload.wifi": "هنگام اتصال به Wi-Fi",
  "autoDownload.none": "بدون رسانه",
  "autoDownload.all": "همه رسانه‌ها",
  "autoDownload.photos": "عکس‌ها",
  "autoDownload.audio": "صدا",
  "autoDownload.videos": "ویدیوها",
  "autoDownload.documents": "اسناد",
  "autoDownload.audioSub": "پیام‌های صوتی و فایل‌های صوتی",
  "autoDownload.documentsSub": "روی این دستگاه نگه داشته می‌شوند، پس فوراً باز می‌شوند",
  "autoDownload.note": "رسانه‌های خودتان همیشه نمایش داده می‌شوند. رایانه‌ها همیشه Wi-Fi حساب می‌شوند.",
  "autoDownload.sheetNote": "آنچه علامت خورده روی این شبکه خودکار دانلود می‌شود. بقیه منتظر ضربه شما می‌مانند.",
  "quality.title": "کیفیت بارگذاری رسانه",
  "quality.row": "عکس‌ها و ویدیوها",
  "quality.standard": "کیفیت استاندارد",
  "quality.standardSub": "کوچک‌تر و سریع‌تر برای ارسال، بهترین برای داده تلفن همراه",
  "quality.hd": "کیفیت HD",
  "quality.hdSub": "واضح‌تر و حدود چهار برابر بزرگ‌تر",
  "quality.note": "هر عکس و ویدیو را همچنان می‌توانید برعکس بفرستید: پیش از ارسال روی HD ضربه بزنید.",
  "manage.onDevice": "رسانه‌های روی این دستگاه",
  "manage.legendMedia": "رسانه",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "فضایی که این مرورگر به Parley می‌دهد: {media} رسانه، {other} داده‌های دیگر، {free} آزاد",
  "manage.honest": "حذف در اینجا فقط فضای این دستگاه را آزاد می‌کند. فایل‌ها وقتی بازشان کنید دوباره دانلود می‌شوند.",
  "manage.review": "بررسی و حذف موارد",
  "manage.large": "بزرگ‌تر از ۵ MB",
  "manage.chats": "گفتگوها",
  "manage.statuses": "وضعیت‌ها",
  "manage.other": "Other media",
  "manage.otherSub": "از گفتگوهایی که این مرورگر اخیراً باز نکرده",
  "manage.count_one": "{count} فایل · {size}",
  "manage.count_other": "{count} فایل · {size}",
  "manage.files_one": "{count} فایل",
  "manage.files_other": "{count} فایل",
  "manage.emptyTitle": "هنوز چیزی اینجا نگه داشته نشده",
  "manage.emptyText": "رسانه‌ای که باز می‌کنید روی این دستگاه نگه داشته می‌شود، پس هرگز دو بار دانلود نمی‌شود.",
  "manage.sort": "مرتب‌سازی",
  "manage.largest": "بزرگ‌ترین",
  "manage.newest": "جدیدترین",
  "manage.selectAll": "انتخاب همه",
  "manage.selectNone": "لغو انتخاب",
  "manage.selected_one": "{count} انتخاب شد · {size}",
  "manage.selected_other": "{count} انتخاب شد · {size}",
  "manage.delete": "حذف از این دستگاه",
  "manage.deleteTitle_one": "{count} فایل از این دستگاه حذف شود؟",
  "manage.deleteTitle_other": "{count} فایل از این دستگاه حذف شود؟",
  "manage.deleteBody": "آن‌ها در گفتگو می‌مانند. وقتی بازشان کنید دوباره از سرور Parley دانلود می‌شوند.",
  "manage.freeUp": "آزاد کردن فضا",
  "manage.freeUpTitle": "{size} آزاد شود؟",
  "manage.freeUpBody": "پیام‌ها می‌مانند. عکس‌ها، ویدیوها، پیام‌های صوتی و اسناد این گفتگو از این دستگاه برداشته می‌شوند و وقتی بازشان کنید دوباره دانلود می‌شوند.",
  "manage.freed": "{size} آزاد شد",
  "manage.pick": "انتخاب {name}",
  "manage.chatEmpty": "چیزی از این گفتگو روی این دستگاه نیست",
  "manage.back": "بازگشت به مدیریت فضای ذخیره‌سازی",
  "manage.file": "فایل",
  "section.payments": "پرداخت‌ها",
  "home.paymentsSub": "شناسه UPI شما برای درخواست‌های پرداخت",
  "payments.yourId": "شناسه UPI شما",
  "payments.idLabel": "شناسه UPI",
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "شناسه UPI را مثل name@bank وارد کنید.",
  "payments.nameLabel": "نامی که به پرداخت‌کنندگان نشان داده می‌شود",
  "payments.sealedNote": "برای دستگاه‌های خودتان رمزگذاری شده است. دیگران آن را فقط روی کارت‌های پرداختی که برایشان می‌فرستید می‌بینند.",
  "payments.saved": "شناسه UPI ذخیره شد",
  "payments.cantSave": "این دستگاه هنوز نمی‌تواند آن را ذخیره کند. Parley را روی یکی از دستگاه‌های دیگرتان باز کنید و دوباره امتحان کنید.",
  "payments.emptyTitle": "شناسه UPI خود را اضافه کنید",
  "payments.emptyBody": "تا افراد بتوانند از طریق درخواست پرداخت، در برنامه UPI خودشان به شما پول بدهند. این شناسه برای دستگاه‌های شما رمزگذاری شده است؛ دیگران فقط روی کارت‌هایی که برایشان می‌فرستید آن را می‌بینند.",
  "payments.add": "افزودن شناسه UPI",
  "payments.change": "تغییر شناسه UPI",
  "payments.shownAs": "نمایش با نام {name}",
  "payments.idNote": "درخواست‌های پرداختی که می‌فرستید این شناسه UPI را همراه دارند، رمزگذاری‌شده داخل کارت.",
  "payments.showQr": "نمایش کد QR UPI من",
  "payments.showQrSub": "کدی که هر کسی می‌تواند برای پرداخت به شما اسکن کند",
  "payments.qrLabel": "کد QR UPI برای پرداخت به {name}",
  "payments.qrScan": "برای پرداخت با هر برنامه UPI اسکن کنید",
  "payments.remove": "حذف شناسه UPI",
  "payments.removeTitle": "شناسه UPI شما حذف شود؟",
  "payments.removeBody": "از همه دستگاه‌های شما حذف می‌شود. کارت‌هایی که قبلاً فرستاده‌اید همان شناسه UPI را نگه می‌دارند.",
  "payments.lockedTitle": "روی دستگاه‌های دیگرتان ذخیره شده",
  "payments.lockedSub": "رمزگذاری شده تا فقط دستگاه‌های شما بتوانند آن را بخوانند",
  "payments.lockedNote": "وقتی یکی از دستگاه‌های دیگرتان که Parley روی آن باز است کلید را به این دستگاه بفرستد، اینجا نشان داده می‌شود.",
  "payments.lockedForm": "شناسه UPI ذخیره‌شده شما برای دستگاه‌های دیگرتان رمزگذاری شده و هنوز اینجا قابل خواندن نیست. Parley را روی یکی از آن‌ها باز کنید، یا آن را اینجا تایپ کنید.",
  "payments.howTitle": "پرداخت‌ها چگونه کار می‌کنند",
  "payments.how1": "«پیوست ← پرداخت» در یک گفتگو از کسی می‌خواهد به شما پول بدهد، هزینه‌ای را در گروه تقسیم می‌کند یا به کسی پرداخت می‌کند. «پرداخت با UPI» برنامه UPI خود پرداخت‌کننده را با مبلغ پرشده باز می‌کند؛ روی رایانه یک کد QR UPI برای اسکن نشان می‌دهد.",
  "payments.how2": "Parley پول جابه‌جا نمی‌کند و پرداخت‌ها را نمی‌بیند. «پرداخت کردم» و «دریافت شد» چیزی است که افراد روی کارت می‌زنند، پس برای اطمینان برنامه UPI یا بانک خود را بررسی کنید.",
  "payments.how3": "کارت‌ها سرتاسر رمزگذاری شده‌اند: سرور هرگز مبلغ، یادداشت یا شناسه UPI کسی را نمی‌بیند.",
  "import.auto": "هر گفتگوی داخل فایل یک‌جا وارد می‌شود. Parley نام شما را در هر کدام پیدا می‌کند.",
  "import.source.whatsapp": "فایل .zip یا .txt خروجی‌گرفته‌شده را انتخاب کنید",
  "import.source.telegram": "فایل result.json خروجی‌گرفته‌شده را انتخاب کنید",
  "chatBackup.downloaded": "دانلود شد",
  "chats.callLogKeep": "نگه‌داشتن تا زمان حذف",
  "chats.callLogKeepSub": "تماس‌ها تا وقتی حذفشان نکنید می‌مانند.",
  "chats.callLogDay": "۱ روز",
  "chats.callLogDaySub": "تماس‌ها بعد از یک روز حذف می‌شوند.",
  "chats.callLogWeek": "۱ هفته",
  "chats.callLogWeekSub": "تماس‌ها بعد از یک هفته حذف می‌شوند.",
  "chats.callLogQuarter": "۳ ماه",
  "chats.callLogQuarterSub": "تماس‌ها بعد از سه ماه حذف می‌شوند.",
  "data.downloadAction": "دانلود",
  "data.started": "دانلود شروع شد",
  "data.preparing": "در حال آماده‌سازی دانلود شما",
  "notify.status": "وضعیت",
  "notify.statusSub": "هشدار وقتی کسی شما را در یک به‌روزرسانی وضعیت منشن می‌کند",
  "notify.outgoingSound": "صدا برای پیام‌های ارسالی",
  "notify.outgoingSoundSub": "هنگام ارسال پیام، صدای همان گفتگو را پخش می‌کند",
  "security.title": "امنیت",
  "security.notify": "اعلان‌های امنیتی",
  "appearance.themeAuto": "خودکار",
  "appearance.themeNote": "حالت خودکار از تنظیم روشن یا تاریک گوشی شما پیروی می‌کند.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "وقتی حساب شما در جای جدیدی وارد می‌شود، روی دستگاه‌های دیگرتان اعلان بگیرید.",
  "security.alertTitle": "ورود جدید به حساب شما",
  "security.alertBody": "{device}. اگر این شما نبودید، آن را در تنظیمات ← دستگاه‌های پیوندشده از حساب خارج کنید.",
  "strict.group": "حالت سخت‌گیرانه",
  "strict.title": "حالت سخت‌گیرانه",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "برای کسانی که ممکن است هدف قرار بگیرند: روزنامه‌نگاران، فعالان، چهره‌های عمومی، یا کسی که آزار می‌بیند.",
  "strict.onNote": "تنظیماتی که تغییر داده است تا وقتی روشن است نگه داشته می‌شوند. خاموش کردن آن‌ها را مثل قبل برمی‌گرداند.",
  "strict.held": "حالت سخت‌گیرانه این را تعیین می‌کند. برای تغییر آن، حالت را خاموش کنید.",
  "strict.heldShort": "تا وقتی حالت سخت‌گیرانه روشن است، خاموش",
  "strict.askTitle": "حالت سخت‌گیرانه روشن شود؟",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "اعلان‌های امنیتی روشن می‌مانند",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "روشن کردن",
  "strict.turnedOn": "حالت سخت‌گیرانه روشن است",
  "strict.turnedOff": "حالت سخت‌گیرانه خاموش است. تنظیمات شما مثل قبل برگشت.",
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

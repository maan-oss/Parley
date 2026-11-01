import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const ka: Translation<typeof en> = {
  "import.contacts.title": "ფაილიდან კონტაქტები",
  "import.contacts.text": "გამოიყენეთ კონტაქტების ფაილი (.vcf) თქვენი ტელეფონიდან, iCloud-იდან ან Google Contacts-იდან.",
  "import.contacts.choose": "აირჩიეთ კონტაქტების ფაილი",
  "import.contacts.count_one": "{count} კონტაქტი ნომრით",
  "import.contacts.count_other": "{count} კონტაქტი ნომრით",
  "import.contacts.find": "მოძებნეთ Parley-ზე",
  "import.contacts.error": "ამ ფაილში ნომრის მქონე კონტაქტები არ არის.",
  "import.row.title": "ჩატების იმპორტი",
  "import.row.sub": "ჩატების შემოტანა WhatsApp-იდან ან Telegram-იდან",
  "import.title": "იმპორტირებული ჩატები",
  "import.empty.title": "იმპორტირებული ჩატები არ არის",
  "import.empty.text": "თქვენს მიერ იმპორტირებული ჩატები დაშიფრულია ბოლომდე. ისინი ჩანს თქვენს ყველა მოწყობილობაზე, და Parley მათ ვერ წაიკითხავს.",
  "import.count_one": "{count} შეტყობინება",
  "import.count_other": "{count} შეტყობინება",
  "import.files_one": "{count} ფაილი",
  "import.files_other": "{count} ფაილი",
  "import.choose": "აირჩიეთ ფაილი",
  "import.another": "აირჩიეთ სხვა ფაილი",
  "import.reading": "ფაილი იკითხება…",
  "import.review.title": "აირჩიეთ, რა შემოიტანოთ",
  "import.review.text": "მონიშნეთ ჩატები, რომლებიც შემოიტანოთ. შემდეგ თითოეულ ჩატში აირჩიეთ თქვენი სახელი.",
  "import.review.me": "რომელი სახელი ხართ თქვენ?",
  "import.review.notSure": "არ ვიცი",
  "import.review.import_one": "შემოიტანეთ {count} ჩატი",
  "import.review.import_other": "შემოიტანეთ {count} ჩატი",
  "import.review.none": "აირჩიეთ ჩატი",
  "import.saving": "მიმდინარეობს იმპორტი… {done} / {total}",
  "import.done.title": "ჩატები იმპორტირებულია",
  "import.done.text": "ისინი აქ არის და სინქრონიზაციისას თქვენს სხვა მოწყობილობებზე გადავა.",
  "import.missing_one": "{count} ფაილი ექსპორტში არ იყო, ამიტომ ვერ გამოჩნდება.",
  "import.missing_other": "{count} ფაილი ექსპორტში არ იყო, ამიტომ ვერ გამოჩნდება.",
  "import.error.notExport": "ეს WhatsApp-ის ან Telegram-ის ექსპორტი არ არის.",
  "import.error.read": "Parley-მ ამ ფაილის წაკითხვა ვერ შეძლო.",
  "import.viewer.note": "დაშიფრულია ბოლომდე. Parley ამ ჩატებს ვერ წაიკითხავს, და ისინი ჩანს თქვენს ყველა მოწყობილობაზე.",
  "import.syncing": "იგზავნება თქვენს სხვა მოწყობილობებზე…",
  "import.media.missing": "ექსპორტში არ არის",
  "import.media.open": "გახსნა",
  "import.remove": "ჩატის წაშლა",
  "import.remove.title": "წავშალოთ ეს ჩატი?",
  "import.remove.text": "ის წაიშლება ამ მოწყობილობიდან და თქვენი სხვა მოწყობილობებიდან. თქვენი ექსპორტის ფაილი არ შეიცვლება.",
  "import.remove.confirm": "წაშლა",
  "import.how.title": "როგორ გავაკეთოთ ექსპორტი",
  "import.how.whatsapp": "WhatsApp-ში გახსენით ჩატი და აირჩიეთ ჩატის ექსპორტი. მედიის ჩართვა აირჩიეთ ფოტოებისა და ხმოვანი შეტყობინებების შესატანად, შემდეგ შეინახეთ ფაილი.",
  "import.how.telegram": "Telegram Desktop-ში აირჩიეთ ჩატის ისტორიის ექსპორტი და შემდეგ JSON. ამის შემდეგ აქ აირჩიეთ ეს ფაილი.",
  "privacy.messagesQuestion": "ვის შეუძლია თქვენთვის მიწერა",
  "privacy.messagesNote": "ვინც თქვენთვის ვერ წერს, ჩატის დაწყებისას გაიგებს ამის შესახებ.",
  "privacy.noMessagesSub": "ვერავინ დაიწყებს თქვენთან ჩატს",
  "backup.sub": "შეინახეთ თქვენი შეტყობინებები ფაილში, რომელსაც მხოლოდ თქვენი საიდუმლო ფრაზა გახსნის",
  "backup.saveTitle": "სარეზერვო ასლის შენახვა",
  "backup.saveBody": "Parley წერს ამ ბრაუზერში წაკითხულ შეტყობინებებს ერთ ფაილში და მას თქვენი საიდუმლო ფრაზით შიფრავს. Parley ფაილს არ ინახავს. თუ საიდუმლო ფრაზას დაკარგავთ, სარეზერვო ასლი ვერ გაიხსნება.",
  "backup.passphrase": "საიდუმლო ფრაზა",
  "backup.again": "ხელახლა ჩაწერეთ",
  "backup.save": "სარეზერვო ასლის შენახვა",
  "backup.saving": "სარეზერვო ასლი იქმნება…",
  "backup.saved_one": "შეინახა {count} შეტყობინების სარეზერვო ასლი.",
  "backup.saved_other": "შეინახა {count} შეტყობინების სარეზერვო ასლი.",
  "backup.restoreTitle": "სარეზერვო ასლის აღდგენა",
  "backup.restoreBody": "აირჩიეთ სარეზერვო ფაილი და შეიყვანეთ მისი საიდუმლო ფრაზა. შეტყობინებები ამ ბრაუზერში დაბრუნდება, გვერდი კი ხელახლა ჩაიტვირთება.",
  "backup.file": "სარეზერვო ფაილი",
  "backup.restore": "აღდგენა",
  "backup.restoring": "მიმდინარეობს აღდგენა…",
  "backup.restored_one": "აღდგენილია {count} შეტყობინება. იტვირთება…",
  "backup.restored_other": "აღდგენილია {count} შეტყობინება. იტვირთება…",
  "section.chatBackup": "ჩატების სარეზერვო ასლი",
  "chatBackup.row": "ჩატების სარეზერვო ასლი",
  "chatBackup.rowOff": "გამორთულია",
  "chatBackup.rowLast": "ბოლო სარეზერვო ასლი: {when}",
  "chatBackup.rowNone": "ჩართულია, პირველი სარეზერვო ასლი ჯერ არ დასრულებულა",
  "chatBackup.offTitle": "შექმენით ჩატების სარეზერვო ასლი",
  "chatBackup.offBody": "დააბრუნეთ შეტყობინებები, თუ ტელეფონი დაგეკარგათ ან გამოცვალეთ, სხვა მოწყობილობის გარეშე. სარეზერვო ასლს მხოლოდ თქვენი აღდგენის გასაღები ან წვდომის გასაღები გახსნის. Parley ვერ გახსნის.",
  "chatBackup.turnOn": "სარეზერვო ასლის ჩართვა",
  "chatBackup.onTitle": "თქვენი ჩატების სარეზერვო ასლი შექმნილია",
  "chatBackup.noneYetTitle": "სარეზერვო ასლი ჩართულია",
  "chatBackup.noneYet": "პირველი სარეზერვო ასლი ჯერ არ დასრულებულა.",
  "chatBackup.lastBackup": "ბოლო სარეზერვო ასლი",
  "chatBackup.size": "ზომა",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "შექმნილია ამ მოწყობილობაზე",
  "chatBackup.madeOn": "შექმნილია მოწყობილობაზე: {device}",
  "chatBackup.otherDevice": "თქვენს სარეზერვო ასლებს ქმნის {device}. ახლავე შექმენით სარეზერვო ასლი, რომ ამ მოწყობილობაზე შეიქმნას.",
  "chatBackup.deviceGone": "მოწყობილობა, რომელიც თქვენს სარეზერვო ასლებს ქმნიდა, სისტემიდან გავიდა. ახლავე შექმენით სარეზერვო ასლი, რომ ამ მოწყობილობიდან გააგრძელოთ.",
  "chatBackup.olderOnServer": "Parley-ის სერვერზე ამ მოწყობილობის ბოლო სარეზერვო ასლზე უფრო ძველი ასლია ჩამოთვლილი, ამიტომ ახლა ახალი უნდა შეიქმნას.",
  "chatBackup.backUpNow": "ახლავე სარეზერვო ასლის შექმნა",
  "chatBackup.preparing": "შეტყობინებები იშიფრება…",
  "chatBackup.backingUp": "იქმნება სარეზერვო ასლი… {percent}",
  "chatBackup.sent": "გაიგზავნა {size}, ბოლომდე დაშიფრული",
  "chatBackup.finishing": "მთავრდება…",
  "chatBackup.doneToast": "თქვენი ჩატების სარეზერვო ასლი შეიქმნა.",
  "chatBackup.settings": "სარეზერვო ასლის შექმნა",
  "chatBackup.frequency": "ავტომატური სარეზერვო ასლი",
  "chatBackup.daily": "ყოველდღე",
  "chatBackup.dailySub": "დღეში ერთხელ, სანამ Parley ღიაა",
  "chatBackup.weekly": "ყოველკვირა",
  "chatBackup.weeklySub": "კვირაში ერთხელ, სანამ Parley ღიაა",
  "chatBackup.monthly": "ყოველთვე",
  "chatBackup.monthlySub": "თვეში ერთხელ, სანამ Parley ღიაა",
  "chatBackup.off": "გამორთულია",
  "chatBackup.offSub": "მხოლოდ მაშინ, როცა შეეხებით ღილაკს „ახლავე სარეზერვო ასლის შექმნა“",
  "chatBackup.videos": "ვიდეოების ჩართვა",
  "chatBackup.videosOn": "ვიდეოები ახალ ტელეფონზე დაუკრავს",
  "chatBackup.videosOff": "ვიდეოები ახალ ტელეფონზე ჩაკეტილი დარჩება",
  "chatBackup.wifi": "სარეზერვო ასლი მხოლოდ Wi-Fi-ით",
  "chatBackup.wifiOn": "ავტომატური სარეზერვო ასლები Wi-Fi-ს დაელოდება",
  "chatBackup.wifiOff": "ავტომატური სარეზერვო ასლები მობილურ ინტერნეტსაც გამოიყენებს",
  "chatBackup.settingsNote": "სარეზერვო ასლი შეიცავს თქვენი შეტყობინებების ტექსტს და ფოტოების, ვიდეოებისა და დოკუმენტების გასაღებებს. თავად ფაილები Parley-ის სერვერზე რჩება დაშიფრული, ამიტომ სარეზერვო ასლი მცირე ზომისაა.",
  "chatBackup.protection": "ბოლომდე დაშიფვრა",
  "chatBackup.byKey": "დაცულია აღდგენის გასაღებით",
  "chatBackup.byKeySub": "მას თქვენი 64-ციფრიანი გასაღები ხსნის",
  "chatBackup.byPasskey": "დაცულია წვდომის გასაღებით",
  "chatBackup.byPasskeySub": "მას თქვენი თითის ანაბეჭდი, სახე ან ეკრანის ჩაკეტვა ხსნის",
  "chatBackup.protectionNote": "Parley ვერ გახსნის თქვენს სარეზერვო ასლს და ვერ გადააყენებს მის გასაღებს. გასაღების ან წვდომის გასაღების გარეშე სარეზერვო ასლის აღდგენა შეუძლებელია.",
  "chatBackup.changeTitle": "დაცვის შეცვლა",
  "chatBackup.changeKey": "აღდგენის გასაღების შეცვლა",
  "chatBackup.changeKeySub": "მიიღეთ ახალი გასაღები. ძველი აღარ იმუშავებს.",
  "chatBackup.usePasskey": "წვდომის გასაღების გამოყენება",
  "chatBackup.usePasskeySub": "განბლოკეთ თითის ანაბეჭდით, სახით ან ეკრანის ჩაკეტვით",
  "chatBackup.useKey": "აღდგენის გასაღების გამოყენება",
  "chatBackup.useKeySub": "64-ციფრიანი გასაღები, რომელიც ნებისმიერ ტელეფონზე მუშაობს",
  "chatBackup.changeNote": "თქვენი სარეზერვო ასლი მაშინვე ხელახლა დაიშიფრება. ძველი დაცვა ამის შემდეგ აღარ იმუშავებს.",
  "chatBackup.restoreRow": "სარეზერვო ასლიდან აღდგენა",
  "chatBackup.restoreRowSub": "დააბრუნეთ სარეზერვო ასლიდან შეტყობინებები ამ მოწყობილობაზე",
  "chatBackup.fileGroup": "სარეზერვო ფაილი",
  "chatBackup.fileRow": "სარეზერვო ფაილი",
  "chatBackup.turnOff": "სარეზერვო ასლის გამორთვა",
  "chatBackup.turnOffSub": "თქვენს სარეზერვო ასლს Parley-ის სერვერიდან წაშლის",
  "chatBackup.turnOffTitle": "გამოვრთოთ ჩატების სარეზერვო ასლი?",
  "chatBackup.turnOffBody": "თქვენი სარეზერვო ასლი Parley-ის სერვერიდან ახლავე წაიშლება. შეტყობინებები თქვენს მოწყობილობებზე დარჩება.",
  "chatBackup.turnOffAction": "გამორთვა",
  "chatBackup.turnedOff": "ჩატების სარეზერვო ასლი გამორთულია. თქვენი სარეზერვო ასლი წაიშალა.",
  "chatBackup.protectTitle": "დაიცავით თქვენი სარეზერვო ასლი",
  "chatBackup.protectBody": "აირჩიეთ, რა გახსნის თქვენს სარეზერვო ასლს. Parley ვერ გახსნის და თქვენს მაგივრად ვერც გადააყენებს.",
  "chatBackup.passkeyOption": "წვდომის გასაღები",
  "chatBackup.passkeyOptionSub": "თქვენი თითის ანაბეჭდი, სახე ან ეკრანის ჩაკეტვა. საუკეთესოა, როცა წვდომის გასაღებები ახალ ტელეფონზეც გადადის.",
  "chatBackup.passkeyNo": "ამ ბრაუზერს სარეზერვო ასლის წვდომის გასაღებით ჩაკეტვა არ შეუძლია.",
  "chatBackup.keyOption": "64-ციფრიანი აღდგენის გასაღები",
  "chatBackup.keyOptionSub": "ჩაიწერეთ ან შეინახეთ პაროლების მენეჯერში. ნებისმიერ ტელეფონზე მუშაობს.",
  "chatBackup.recommended": "რეკომენდებული",
  "chatBackup.continue": "გაგრძელება",
  "chatBackup.keyTitle": "თქვენი აღდგენის გასაღები",
  "chatBackup.keyBody": "ჩაიწერეთ ან შეინახეთ უსაფრთხო ადგილას, ამ ტელეფონისგან მოშორებით. ის დაგჭირდებათ ჩატების აღსადგენად, Parley კი მას ხელახლა ვეღარ აჩვენებს.",
  "chatBackup.keyAria": "აღდგენის გასაღები, 4 ციფრისგან შემდგარი 16 ჯგუფი",
  "chatBackup.copy": "კოპირება",
  "chatBackup.copied": "გასაღები დაკოპირდა. ჩასვით უსაფრთხო ადგილას.",
  "chatBackup.download": "ფაილად შენახვა",
  "chatBackup.saved": "შევინახე",
  "chatBackup.group": "ჯგუფი {n}",
  "chatBackup.groupDigits": "ჯგუფი {n}: {digits}",
  "chatBackup.confirmTitle": "დაადასტურეთ თქვენი გასაღები",
  "chatBackup.confirmBody": "აკრიფეთ თქვენი აღდგენის გასაღების {a} და {b} ჯგუფები, რომ დარწმუნდეთ, რომ ის გაქვთ.",
  "chatBackup.confirmWrong": "ეს თქვენს გასაღებს არ ემთხვევა. შეამოწმეთ ეს ორი ჯგუფი და სცადეთ ხელახლა.",
  "chatBackup.showAgain": "გასაღების ჩვენება",
  "chatBackup.confirm": "სარეზერვო ასლის ჩართვა",
  "chatBackup.confirmChange": "ახალი გასაღების გამოყენება",
  "chatBackup.passkeyWaiting": "სარეზერვო ასლის ჩასაკეტად გამოიყენეთ თქვენი წვდომის გასაღები…",
  "chatBackup.passkeyName": "ჩატების სარეზერვო ასლი",
  "chatBackup.keyFileTitle": "Parley-ის ჩატების სარეზერვო ასლი: აღდგენის გასაღები, @{handle}",
  "chatBackup.keyFileNote": "შეინახეთ ეს უსაფრთხო ადგილას, ტელეფონისგან მოშორებით. ის თქვენი ჩატების სარეზერვო ასლს ხსნის, Parley კი მას ვერ გადააყენებს.",
  "chatBackup.restoreTitle": "ჩატების აღდგენა",
  "chatBackup.restoreFrom": "სარეზერვო ასლი: {when}",
  "chatBackup.restoreSize": "{size}, შექმნილია მოწყობილობაზე: {device}",
  "chatBackup.restoreBody": "შეიყვანეთ აღდგენის გასაღები, რომელიც სარეზერვო ასლის ჩართვისას შეინახეთ.",
  "chatBackup.restorePasskeyBody": "ეს სარეზერვო ასლი წვდომის გასაღებითაა ჩაკეტილი. გამოიყენეთ ის ჩატების აღსადგენად.",
  "chatBackup.keyLabel": "აღდგენის გასაღები",
  "chatBackup.keyPlaceholder": "64 ციფრი",
  "chatBackup.keyCount": "{count} 64 ციფრიდან",
  "chatBackup.restore": "აღდგენა",
  "chatBackup.restorePasskey": "აღდგენა წვდომის გასაღებით",
  "chatBackup.notNow": "ახლა არა",
  "chatBackup.checking": "გასაღები მოწმდება…",
  "chatBackup.downloading": "{got} {total}-დან",
  "chatBackup.restoring": "მიმდინარეობს აღდგენა… {percent}",
  "chatBackup.restoredTitle": "ჩატები აღდგა",
  "chatBackup.restored_one": "სარეზერვო ასლიდან დაბრუნდა {count} შეტყობინება.",
  "chatBackup.restored_other": "სარეზერვო ასლიდან დაბრუნდა {count} შეტყობინება.",
  "chatBackup.restoredNone": "თქვენი სარეზერვო ასლის ყველაფერი უკვე ამ მოწყობილობაზე იყო.",
  "chatBackup.restoredNote": "შეტყობინებას, რომელიც {when}-ის შემდეგ მოვიდა, ეწერება „ამ შეტყობინების მოლოდინში“, სანამ არ შეეხებით „ხელახლა თხოვნას“ — მაშინ გამგზავნის ტელეფონი მას ხელახლა გამოგიგზავნით.",
  "chatBackup.close": "მზადაა",
  "chatBackup.unlockTitle": "სარეზერვო ასლი ამ მოწყობილობიდან",
  "chatBackup.unlockBody": "შეიყვანეთ აღდგენის გასაღები ერთხელ, რომ ამ მოწყობილობამ თქვენი სარეზერვო ასლები შექმნას.",
  "chatBackup.unlockPasskeyBody": "გამოიყენეთ წვდომის გასაღები ერთხელ, რომ ამ მოწყობილობამ თქვენი სარეზერვო ასლები შექმნას.",
  "chatBackup.unlock": "გაგრძელება",
  "chatBackup.unlockPasskey": "წვდომის გასაღების გამოყენება",
  "chatBackup.offerOther": "ამ მოწყობილობის დადასტურება ასევე შეგიძლიათ ტელეფონზე ან კომპიუტერზე, სადაც სისტემაში შესული ხართ.",
  "back": "პარამეტრებზე დაბრუნება",
  "title": "პარამეტრები",
  "section.account": "ანგარიში",
  "section.privacy": "კონფიდენციალურობა",
  "section.devices": "დაკავშირებული მოწყობილობები",
  "section.chats": "ჩატები",
  "section.notifications": "გაფრთხილებები",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "ხელმისაწვდომობა",
  "section.storage": "თქვენი მონაცემები",
  "section.help": "დახმარება და ინფორმაცია",
  "section.notFound": "ვერ მოიძებნა",
  "section.missing": "ასეთი პარამეტრების გვერდი არ არსებობს.",
  "appearance.theme": "თემა",
  "appearance.themeLight": "ნათელი",
  "appearance.themeDark": "მუქი",
  "appearance.languageHint": "მენიუები და წარწერები მაშინვე შეიცვლება. შეტყობინებები დარჩება იმ ენაზე, რომელზეც დაწერეს.",
  "home.aboutEmpty": "დაამატეთ მოკლე ინფორმაცია თქვენს შესახებ",
  "home.accountSub": "ფოტო, სახელი, მომხმარებლის სახელი, ტელეფონი, პაროლი, თქვენი მონაცემები",
  "home.privacySub": "ბოლო ნახვა, ფოტო, ინფორმაცია, ჯგუფები, სტატუსი, წაკითხვის ნიშნები, დაბლოკილი ადამიანები",
  "home.devicesSub": "სად ხართ შესული, ახალი მოწყობილობის დაკავშირება",
  "home.chatsSub": "ახალი ჩატები, არქივი, მედია, ჩაკეტილი ჩატები",
  "home.notificationsSub": "შეტყობინებები, ჯგუფები, ზარები, შეტყობინების ხმა",
  "home.accessibilitySub": "მოძრაობა, ტექსტის ზომა, კონტრასტი",
  "home.helpSub": "კითხვები, კლავიატურის მალსახმობები, რას ჯერ არ აკეთებს Parley",
  "home.signOut": "გასვლა",
  "home.signingOut": "გადის…",
  "home.signOutTitle": "გავიდეთ Parley-დან?",
  "home.signOutBody": "ეს ბრაუზერი დაივიწყებს თქვენს ჩატებსა და გასაღებებს. ნებისმიერ დროს შეგიძლიათ ხელახლა შეხვიდეთ.",
  "home.signOutAction": "გასვლა",
  "home.signedInAs": "შესული ხართ როგორც {handle}",
  "account.photoUpdated": "პროფილის ფოტო განახლდა",
  "account.photoRemoved": "პროფილის ფოტო წაიშალა",
  "account.name": "სახელი",
  "account.about": "ინფორმაცია",
  "account.saveProfile": "პროფილის შენახვა",
  "account.profileSaved": "პროფილი შენახულია",
  "account.saving": "ინახება…",
  "profile.editName": "სახელის რედაქტირება",
  "profile.editAbout": "ინფორმაციის რედაქტირება",
  "profile.addAbout": "დაწერეთ ერთი ხაზი თქვენს შესახებ",
  "profile.hint": "შეეხეთ თქვენს სახელს, ხაზს ან ბანერს მის შესაცვლელად.",
  "profile.bannerUpdated": "ბანერი განახლდა",
  "profile.bannerRemoved": "ბანერი წაიშალა",
  "qr.open": "QR კოდი",
  "qr.title": "QR კოდი",
  "qr.mine": "ჩემი კოდი",
  "qr.scan": "კოდის სკანირება",
  "qr.contact": "Parley-ის კონტაქტი",
  "qr.codeLabel": "QR კოდი Parley-ზე {name}-თვის მისაწერად",
  "qr.private": "თქვენი QR კოდი პირადია. ნებისმიერს, ვისაც მას გაუზიარებთ, შეუძლია დაასკანეროს და მოგწეროთ, მაშინაც კი, თუ მოწერა მხოლოდ თქვენს კონტაქტებს შეუძლიათ.",
  "qr.copyLink": "ბმულის კოპირება",
  "qr.copied": "ბმული კოპირებულია",
  "qr.shareText": "მიწერეთ {name}-ს Parley-ზე",
  "qr.reset": "QR კოდის გადაყენება",
  "qr.resetTitle": "გადავაყენოთ თქვენი QR კოდი?",
  "qr.resetBody": "თქვენი ამჟამინდელი QR კოდი და ბმული აღარ იმუშავებს. ვისაც ისინი აქვს, თქვენი ახალი კოდი დასჭირდება.",
  "qr.resetAction": "გადაყენება",
  "qr.resetDone": "QR კოდი გადაყენებულია",
  "qr.pointCamera": "მიმართეთ კამერა Parley-ის QR კოდზე",
  "qr.scanHint": "დაასკანერეთ ვინმეს Parley QR კოდი, რომ ნახოთ, ვინ არის, და მისწეროთ.",
  "qr.fromPhoto": "ფოტოდან სკანირება",
  "qr.scanAgain": "ხელახლა სკანირება",
  "qr.reading": "ფოტო იკითხება…",
  "bump.open": "შეხებით გაზიარება",
  "bump.title": "შეხებით გაზიარება",
  "bump.listenTitle": "შეახეთ ტელეფონები ერთმანეთს",
  "bump.timeout": "ვერც ერთი ტელეფონი საკმარისად ახლოს ვერ მოვიდა",
  "bump.again": "ხელახლა ცდა",
  "bump.noSound": "ეს ბრაუზერი ხმით გაზიარებას ვერ უზრუნველყოფს",
  "bump.micOff": "მიეცით Parley-ს მიკროფონის ნებართვა შეხებით გაზიარებისთვის",
  "bump.save": "კონტაქტის შენახვა",
  "bump.notNow": "ახლა არა",
  "bump.saved": "შეინახა თქვენს კონტაქტებში",
  "username.title": "მომხმარებლის სახელი",
  "username.changed": "თქვენი მომხმარებლის სახელია: {handle}",
  "username.wait": "მომხმარებლის სახელი ახლახან შეცვალეთ. მის ხელახლა შეცვლას {date}-ის შემდეგ შეძლებთ.",
  "username.invalid": "გამოიყენეთ 3-დან 24-მდე პატარა ასო, ციფრი, წერტილი ან ქვედა ტირე.",
  "username.rules": "3-დან 24-მდე პატარა ასო, ციფრი, წერტილი ან ქვედა ტირე. მომხმარებლის სახელის შეცვლა 14 დღეში ერთხელ შეგიძლიათ.",
  "username.change": "მომხმარებლის სახელის შეცვლა",
  "phone.title": "ტელეფონის ნომერი",
  "phone.placeholder": "არასავალდებულო, მაგ. +61 400 000 000",
  "phone.hint": "ადამიანებს შეუძლიათ თქვენი პოვნა ნომრით Parley-ზე ძებნისას. თქვენი ნომერი ძებნის შედეგებში არავისთვის არ ჩანს.",
  "phone.save": "ნომრის შენახვა",
  "phone.saved": "ტელეფონის ნომერი შენახულია",
  "phone.removed": "ტელეფონის ნომერი წაიშალა",
  "password.title": "პაროლი",
  "password.mismatch": "ახალი პაროლები ერთმანეთს არ ემთხვევა.",
  "password.changed": "პაროლი შეიცვალა. სხვა მოწყობილობებიდან გამოსული ხართ.",
  "password.current": "მიმდინარე პაროლი",
  "password.newPlaceholder": "ახალი პაროლი ({min} ან მეტი სიმბოლო)",
  "password.new": "ახალი პაროლი",
  "password.againPlaceholder": "ხელახლა ჩაწერეთ ახალი პაროლი",
  "password.confirm": "ახალი პაროლის დადასტურება",
  "password.changing": "იცვლება…",
  "password.change": "პაროლის შეცვლა",
  "twoStep.title": "ორსაფეხურიანი დადასტურება",
  "passkeys.title": "წვდომის გასაღებები",
  "passkeys.intro": "შედით თითის ანაბეჭდით, სახით ან ეკრანის დაბლოკვით პაროლის ნაცვლად.",
  "passkeys.none": "წვდომის გასაღებები ჯერ არ არის.",
  "passkeys.addedOn": "დაემატა {date}",
  "passkeys.lastUsed": "ბოლოს გამოყენებულია {date}",
  "passkeys.neverUsed": "ჯერ არ გამოყენებულა",
  "passkeys.namePlaceholder": "დაარქვით სახელი ამ გასაღებს",
  "passkeys.add": "წვდომის გასაღების დამატება",
  "passkeys.remove": "წაშლა",
  "passkeys.removeTitle": "წაიშალოს ეს წვდომის გასაღები?",
  "passkeys.removeText": "მასთან ერთად აღარ შეძლებთ შესვლას.",
  "passkeys.removed": "წვდომის გასაღები წაიშალა",
  "passkeys.added": "წვდომის გასაღები დაემატა",
  "passkeys.unsupported": "ეს ბრაუზერი წვდომის გასაღებებს ვერ იყენებს.",
  "passkeys.defaultName": "წვდომის გასაღები",
  "twoStep.turnedOn": "ორსაფეხურიანი დადასტურება ჩართულია",
  "twoStep.turnedOff": "ორსაფეხურიანი დადასტურება გამორთულია",
  "twoStep.checking": "მოწმდება…",
  "twoStep.onText": "ჩართულია. შესვლისთვის საჭიროა კოდი თქვენი ავთენტიფიკატორის აპიდან.",
  "twoStep.yourPassword": "თქვენი პაროლი",
  "twoStep.passwordLabel": "პაროლი ორსაფეხურიანი დადასტურების გამოსართავად",
  "twoStep.turnOff": "გამორთვა",
  "twoStep.turnOffButton": "ორსაფეხურიანი დადასტურების გამორთვა",
  "twoStep.setupText": "დაამატეთ ეს გასაღები ავთენტიფიკატორის აპში და შემდეგ შეიყვანეთ მის მიერ ნაჩვენები ექვსნიშნა კოდი.",
  "twoStep.copyKey": "დაყენების გასაღების კოპირება",
  "twoStep.keyCopied": "დაყენების გასაღები კოპირებულია",
  "twoStep.codePlaceholder": "6-ნიშნა კოდი",
  "twoStep.codeLabel": "კოდი თქვენი აპიდან",
  "twoStep.turnOn": "ჩართვა",
  "twoStep.offText": "გამორთულია. დაამატეთ მეორე საფეხური, რომ ახალი მოწყობილობიდან შეხვიდეთ.",
  "twoStep.setUp": "დაყენება",
  "recovery.title": "აღდგენის კოდი",
  "recovery.created": "ახალი აღდგენის კოდი შეიქმნა. ძველი აღარ მუშაობს.",
  "recovery.text": "ამ კოდით თქვენი მომხმარებლის სახელის გამოყენებით შეგიძლიათ დავიწყებული პაროლის აღდგენა. ახალი კოდის შექმნისას ძველი შეწყვეტს მუშაობას.",
  "recovery.passwordLabel": "პაროლი ახალი აღდგენის კოდის შესაქმნელად",
  "recovery.createCode": "ახალი კოდის შექმნა",
  "recovery.createNew": "ახალი აღდგენის კოდის შექმნა",
  "recovery.sheetTitle": "თქვენი ახალი აღდგენის კოდი",
  "recovery.sheetText": "ჩაიწერეთ და შეინახეთ უსაფრთხო ადგილას. ის თავიდან აღარ გამოჩნდება.",
  "recovery.saved": "შევინახე",
  "data.download": "ჩემი მონაცემების ჩამოტვირთვა",
  "data.downloadSub": "ZIP ფაილი თქვენი ჩატებისთვის, ზარებისთვის, სტატუსებისთვის, პარამეტრებისა და მედიისთვის",
  "deleteAccount.row": "ანგარიშის წაშლა",
  "deleteAccount.rowSub": "შლის თქვენს პროფილს, თქვენს მიერ დაწყებულ ჩატებსა და მონაცემებს",
  "deleteAccount.title": "წავშალოთ თქვენი ანგარიში?",
  "deleteAccount.body": "ამის გაუქმება შეუძლებელია. თქვენ ტოვებთ ყველა ჯგუფს, თქვენი შეტყობინებები წაიშლება ჩატებიდან, ხოლო თქვენი კონტაქტები იქ, სადაც იყავით, „წაშლილ ანგარიშს“ ნახავენ.",
  "deleteAccount.name": "წაშლილი ანგარიში",
  "deleteAccount.passwordLabel": "პაროლი ანგარიშის წასაშლელად",
  "deleteAccount.keep": "ანგარიშის შენარჩუნება",
  "deleteAccount.deleting": "იშლება…",
  "visibility.everyone": "ყველა",
  "visibility.contacts": "ჩემი კონტაქტები",
  "visibility.nobody": "არავინ",
  "privacy.lastSeen": "ბოლო ნახვა ონლაინ",
  "privacy.lastSeenQuestion": "ვინ ხედავს, როდის იყავით ბოლოს ონლაინ",
  "privacy.lastSeenNote": "თუ აირჩევთ „არავინ“-ს, სხვა ადამიანების ბოლო ნახვის დროც დაგიმალებათ.",
  "privacy.photo": "პროფილის ფოტო",
  "privacy.photoQuestion": "ვინ ხედავს თქვენს პროფილის ფოტოს",
  "privacy.about": "ინფორმაცია",
  "privacy.aboutQuestion": "ვინ ხედავს თქვენს ინფორმაციას",
  "privacy.groups": "ჯგუფები",
  "privacy.groupsQuestion": "ვის შეუძლია თქვენი ჯგუფებში დამატება",
  "privacy.groupsNote": "ვისაც თქვენი დამატება არ შეუძლია, მას შეუძლია გამოგიგზავნოთ შესაერთებელი ბმული.",
  "privacy.calls": "ზარები",
  "privacy.callFiltering": "ზარები უცნობი ადამიანებისგან",
  "privacy.callFilteringNote": "თქვენი კონტაქტების ზარები ყოველთვის რეკავს.",
  "privacy.filterNever": "ჩვეულებრივად დარეკვა",
  "privacy.filterNeverSub": "ყველა, ვისაც შეუძლია დაგირეკოთ, ჩვეულებრივად დაგირეკავთ.",
  "privacy.filterAsk": "ზარის მიზეზის კითხვა",
  "privacy.filterAskSub": "ისინი ზარამდე გეტყვიან, ვინ არიან და რატომ რეკავენ.",
  "privacy.silenceCalls": "უცნობი დამრეკავების დადუმება",
  "privacy.silenceCallsSub": "ისინი არ რეკავს და გამოტოვებულ ზარებად ჩანს.",
  "privacy.protectIp": "IP მისამართის დაცვა ზარებში",
  "privacy.protectIpSub": "ზარები Parley-ის რელეს გავლით მიდის, ამიტომ თქვენი IP მისამართი დაფარული რჩება.",
  "privacy.cameraEffects": "კამერის ეფექტების დაშვება",
  "privacy.cameraEffectsSub": "ფილტრები და ფონები ვიდეოზარებში.",
  "privacy.messages": "შეტყობინებები",
  "privacy.readReceipts": "წაკითხვის ნიშნები",
  "privacy.readReceiptsSub": "ლურჯი ნიშნები, როცა შეტყობინებას წაიკითხავთ",
  "privacy.typing": "აკრეფის ინდიკატორი",
  "privacy.typingSub": "მისცით ადამიანებს საშუალება, დაინახონ, როცა წერთ",
  "privacy.blocked": "დაბლოკილი ({count})",
  "privacy.noneBlocked": "არავინაა დაბლოკილი",
  "privacy.unknownPerson": "უცნობი ადამიანი",
  "privacy.unblocked": "განბლოკილია",
  "devices.title": "Parley სხვა ბრაუზერში გამოიყენეთ",
  "devices.text": "აქ აჩვენეთ კოდი, იქ დაასკანერეთ ან ჩაწერეთ, შემდეგ დაადასტურეთ. ახალ ბრაუზერზე პაროლი არ არის საჭირო.",
  "devices.signedIn": "შესულია",
  "devices.thisDevice": "{device} · ეს მოწყობილობა",
  "devices.activeNow": "ახლა აქტიურია · {since}-დან",
  "devices.lastActive": "ბოლოს აქტიური იყო {when} · {since}-დან",
  "devices.signOut": "{device}-იდან გასვლა",
  "devices.signedOut": "ამ მოწყობილობიდან გახვედით",
  "devices.othersTitle": "სხვა მოწყობილობებიდან გავიდეთ?",
  "devices.othersBody": "ყველგან, გარდა ამ მოწყობილობისა, ხელახლა შესვლა მოგიწევთ.",
  "devices.othersAction": "სხვებიდან გასვლა",
  "devices.othersDone": "სხვა მოწყობილობებიდან გახვედით",
  "devices.signOutAll": "ყველა სხვა მოწყობილობიდან გასვლა",
  "devices.label": "{browser} · {os}",
  "devices.browser": "ბრაუზერი",
  "devices.unknownOs": "უცნობი მოწყობილობა",
  "timer.off": "გამორთული",
  "timer.offSub": "შეტყობინებები დარჩება, სანამ ვინმე არ წაშლის",
  "timer.24h": "24 საათი",
  "timer.24hSub": "შეტყობინებები გაქრება ერთი დღის შემდეგ",
  "timer.7d": "7 დღე",
  "timer.7dSub": "შეტყობინებები გაქრება ერთი კვირის შემდეგ",
  "timer.90d": "90 დღე",
  "timer.90dSub": "შეტყობინებები გაქრება სამი თვის შემდეგ",
  "chats.display": "ჩვენება",
  "chats.enterSends": "Enter აგზავნის",
  "chats.enterSendsSub": "კომპიუტერზე: Enter აგზავნის, Shift+Enter ახალ ხაზს ამატებს",
  "chats.listOpensOn": "ჩატების სია იხსნება",
  "chats.newChats": "ახალი ჩატები",
  "chats.timer": "ნაგულისხმევი მიმქრალი შეტყობინებები",
  "chats.timerOffSub": "გამორთულია. ახალი ჩატები თავის შეტყობინებებს ინახავს",
  "chats.timerOn": "ახალი ჩატები იწყება {length}-იანი ტაიმერით",
  "chats.timerOff": "ახალი ჩატები თავის შეტყობინებებს ინახავს",
  "chats.timerNote": "თითოეულ ჩატს საკუთარი ტაიმერის შეცვლა შეუძლია მისი ინფორმაციის ეკრანიდან.",
  "chats.archive": "არქივი",
  "chats.keepArchived": "ჩატების არქივში შენახვა",
  "chats.keepArchivedOn": "ახალი შეტყობინებები მათ არქივიდან არ ამოიღებს",
  "chats.keepArchivedOff": "ახალი შეტყობინებები მათ დააბრუნებს",
  "chats.showUpdates": "განახლებების ჩვენება",
  "chats.showUpdatesOn": "განახლებები ჩატების სიაში გამოჩნდება",
  "chats.showUpdatesOff": "განახლებები ჩატების სიაში დამალულია",
  "chats.links": "ბმულები",
  "chats.linkPreviews": "ბმულების გადახედვა",
  "chats.linkPreviewsOn": "ბმულების ბარათები ჩატებში",
  "chats.linkPreviewsOff": "ბარათები არ არის და თქვენს მიერ გაგზავნილი ბმულებისთვის არაფერი იტვირთება",
  "chats.voiceTranscripts": "ხმოვანი შეტყობინებების ტექსტები",
  "chats.voiceTranscriptsOn": "ხმოვან შეტყობინებებს მათთან ერთად იგზავნება დაწერილი ვერსია.",
  "chats.voiceTranscriptsOff": "ხმოვანი შეტყობინებები იგზავნება დაწერილი ვერსიის გარეშე.",
  "chats.voiceTranscriptsNote": "Chrome და Edge აუდიოს თავიანთ მეტყველების სერვისს უგზავნიან. სხვა ბრაუზერებში ტექსტი არ იგზავნება.",
  "chats.linkPreviewsNote": "Parley-ის სერვერი თითოეულ ბმულს ერთხელ იღებს მისი ბარათის შესაქმნელად.",
  "chats.history": "ისტორია",
  "chats.clearAll": "ყველა ჩატის გასუფთავება",
  "chats.clearAllSub": "ცარიელდება ყველა ჩატი. ჩატები თქვენს სიაში რჩება.",
  "chats.clearAllTitle": "გავასუფთავოთ ყველა ჩატი?",
  "chats.clearAllBody": "ყველა შეტყობინება წაიშლება თქვენი ჩატებიდან. ჯგუფები და კონტაქტები დარჩება.",
  "chats.clearAllAction": "ყველას გასუფთავება",
  "chats.cleared": "ყველა ჩატი გასუფთავდა",
  "locked.count_one": "{count} ჩატი, იხსნება თქვენი PIN-კოდით",
  "locked.count_other": "{count} ჩატი, იხსნება თქვენი PIN-კოდით",
  "locked.none": "ახლა არცერთი ჩატი არ არის ჩაკეტილი",
  "locked.start": "დასაწყებად ჩაკეტეთ ჩატი მისი ინფორმაციის ეკრანიდან",
  "locked.show": "ჩვენება ჩატების სიაში",
  "locked.showOn": "მწკრივი ჩატების ზედა ნაწილში",
  "locked.showOff": "გახსენით მხოლოდ აქედან",
  "locked.showLabel": "ჩაკეტილი ჩატების ჩვენება ჩატების სიაში",
  "locked.changePin": "PIN-კოდის შეცვლა",
  "locked.changePinSub": "PIN-კოდი, რომელიც ყველა ჩაკეტილ ჩატს ხსნის",
  "locked.turnOff": "ჩატის ჩაკეტვის გამორთვა",
  "locked.turnOffSub": "ყველა ჩატს განბლოკავს და PIN-კოდს დაივიწყებს",
  "locked.note": "ჩატის ჩაკეტვა ჩატებს თქვენს ეკრანებზე მალავს, მათი შეტყობინებები კი სახელებსა და ტექსტს არ აჩვენებს. ჩაკეტილი ჩატები ისევე ბოლომდე დაშიფრულია, როგორც ყველა სხვა ჩატი; PIN-კოდი მათ მხოლოდ ამ მოწყობილობაზე მალავს.",
  "locked.currentPin": "შეიყვანეთ მიმდინარე PIN-კოდი",
  "locked.currentPinHint": "ის, რომელსაც ჩაკეტილი ჩატების გასახსნელად იყენებთ.",
  "locked.newPin": "აირჩიეთ ახალი PIN-კოდი",
  "locked.newPinHint": "4-დან 6-მდე ციფრი.",
  "locked.newPinAgain": "ხელახლა ჩაწერეთ ახალი PIN-კოდი",
  "locked.pinChanged": "PIN-კოდი შეიცვალა",
  "locked.turnOffHint": "ყველა ჩაკეტილი ჩატი ჩატებში დაბრუნდება და PIN-კოდი დაივიწყება.",
  "locked.turnedOff": "ჩატის ჩაკეტვა გამორთულია. ჩაკეტილი ჩატები ჩატებში დაბრუნდა.",
  "notify.desktopOn": "სამუშაო მაგიდის გაფრთხილებები ჩართულია",
  "notify.stayOff": "გაფრთხილებები გამორთული რჩება",
  "notify.pushOn": "გაფრთხილებები ჩართულია ამ ბრაუზერისთვის",
  "notify.pushOff": "გაფრთხილებები გამორთულია ამ ბრაუზერისთვის",
  "notify.closedOn": "ჩართულია ამ ბრაუზერისთვის, მაშინაც კი, როცა Parley დახურულია",
  "notify.closedOff": "მიიღეთ შეტყობინებები და ზარები ამ ბრაუზერში, როცა Parley დახურულია",
  "notify.testAlert": "სატესტო შეტყობინების გაგზავნა",
  "notify.testAlertSub": "თითო შეტყობინება გაიგზავნება თქვენს თითოეულ მოწყობილობაზე",
  "notify.testAlertOff": "ჯერ ჩართეთ ზემოთ შეტყობინებები",
  "notify.testAlertSend": "გაგზავნა",
  "notify.testSent": "სატესტო შეტყობინება გაიგზავნა. რამდენიმე წამში უნდა მიიღოთ.",
  "notify.testNone": "ჯერ არცერთი მოწყობილობა არ არის შეტყობინებებისთვის დაყენებული.",
  "notify.testBody": "შეტყობინებები ამ მოწყობილობაზე მუშაობს.",
  "notify.blocked": "დაბლოკილია თქვენი ბრაუზერის საიტის პარამეტრებში",
  "notify.closedUnsupported": "ეს ბრაუზერი Parley-ის დახურვისას გაფრთხილებებს ვერ აჩვენებს",
  "notify.messages": "შეტყობინებები",
  "notify.messagesSub": "ახალი შეტყობინებები პირად ჩატებში",
  "notify.groups": "ჯგუფები",
  "notify.groupsSub": "ახალი შეტყობინებები ჯგუფებსა და განცხადებებში",
  "notify.calls": "ზარები",
  "notify.callsSub": "შემომავალი ხმოვანი და ვიდეოზარები",
  "clockOff": "თქვენი მოწყობილობის საათი {minutes} წუთით არასწორია, ამიტომ თქვენს მიერ გაგზავნილი შეტყობინებების დრო შეიძლება არასწორი იყოს. ჩართეთ თარიღისა და დროის ავტომატური რეჟიმი მოწყობილობის პარამეტრებში.",
  "appLock.title": "აპლიკაციის ჩაკეტვა",
  "appLock.note": "ითხოვს PIN-კოდს Parley-ს ამ მოწყობილობაზე გასახსნელად. ეს თქვენი ტელეფონის ჩაკეტვა არ არის. ის მხოლოდ ამ მოწყობილობაზე ინახება და ჩაკეტავს ეკრანს; ჩატები უცვლელად რჩება.",
  "appLock.onSub": "ჩართულია. Parley ითხოვს თავის PIN-კოდს, როცა ხანგრძლივად არ ხართ",
  "appLock.offSub": "გამორთულია. Parley იხსნება PIN-კოდის გარეშე",
  "appLock.setTitle": "აპლიკაციის ჩაკეტვის ჩართვა",
  "appLock.turnOn": "ჩართვა",
  "appLock.on": "აპლიკაციის ჩაკეტვა ჩართულია",
  "appLock.off": "აპლიკაციის ჩაკეტვა გამორთულია",
  "appLock.change": "PIN-კოდის შეცვლა",
  "appLock.changeSub": "აირჩიეთ აპლიკაციის ჩაკეტვის ახალი PIN-კოდი",
  "appLock.changed": "აპლიკაციის ჩაკეტვის PIN-კოდი შეიცვალა",
  "appLock.turnOff": "აპლიკაციის ჩაკეტვის გამორთვა",
  "appLock.offHint": "გასათიშად შეიყვანეთ აპლიკაციის ჩაკეტვის PIN-კოდი",
  "appLock.after": "ჩაკეტვა არყოფნის შემდეგ",
  "appLock.now": "დაუყოვნებლივ",
  "appLock.oneMinute": "1 წუთის არყოფნის შემდეგ",
  "appLock.fiveMinutes": "5 წუთის არყოფნის შემდეგ",
  "appLock.newPin": "ახალი PIN-კოდი",
  "appLock.newPinHint": "4-დან 6 ციფრამდე",
  "appLock.again": "შეიყვანეთ ხელახლა",
  "appLock.currentPin": "მიმდინარე PIN-კოდი",
  "appLock.currentPinHint": "PIN-კოდი, რომელსაც ახლა იყენებთ",
  "appLock.enter": "შეიყვანეთ თქვენი PIN-კოდი",
  "appLock.lockedHint": "4-დან 6 ციფრამდე",
  "appLock.lockedTitle": "Parley ჩაკეტილია",
  "appLock.lockedSub": "გასახსნელად შეიყვანეთ აპლიკაციის ჩაკეტვის PIN-კოდი",
  "appLock.unlock": "განბლოკვა",
  "appLock.biometric": "განბლოკვა თითის ანაბეჭდით ან სახით",
  "appLock.useBiometric": "თითის ანაბეჭდის ან სახის გამოყენება",
  "appLock.biometricReason": "Parley-ის განბლოკვა",
  "import.media.clear": "მედიის გასუფთავება",
  "import.media.clearTitle": "წაიშალოს მედია თქვენი ყველა მოწყობილობიდან?",
  "import.media.clearText": "ამ ჩატის სურათები, ვიდეოები და ფაილები თქვენი ყველა მოწყობილობიდან წაიშლება. შეტყობინებები დარჩება.",
  "import.media.clearConfirm": "მედიის გასუფთავება",
  "import.media.cleared": "მედია წაშლილია",
  "chats.callLog": "ზარების ისტორია",
  "chats.fullQuality": "ფოტოების გაგზავნა სრული ხარისხით",
  "chats.fullQualitySub": "ფოტოები ინარჩუნებენ ზომასა და დეტალებს",
  "chats.callLogOff": "ზარების ისტორია ინახება, სანამ არ წაიშლება",
  "chats.callLogOn": "ზარების ჟურნალები იშლება {length}-ის შემდეგ",
  "chats.callLogNote": "ძველი ზარები ავტომატურად იშლება.",
  "notify.reactions": "რეაქციები",
  "notify.reactionsSub": "როდესაც ვინმე თქვენს შეტყობინებაზე რეაგირებს",
  "notify.previews": "გადახედვის ჩვენება",
  "notify.previewsSub": "გაფრთხილებაში ახალი შეტყობინებების ტექსტის ჩვენება",
  "notify.sounds": "ხმები",
  "notify.soundsSub": "ხმა ყოველ გაფრთხილებასთან ერთად",
  "notify.permGranted": "ჩართულია, როცა Parley სხვა ჩანართში გახსნილია",
  "notify.permUnsupported": "ამ ბრაუზერში მხარდაუჭერელია",
  "notify.permDefault": "ნებართვა მიეცით, რომ გაფრთხილებები გამოჩნდეს, როცა სხვაგან ხართ",
  "notify.desktop": "სამუშაო მაგიდის გაფრთხილებები",
  "notify.allow": "ნებართვა",
  "notify.on": "ჩართული",
  "notify.off": "გამორთული",
  "notify.closed": "გაფრთხილებები, როცა Parley დახურულია",
  "notify.sendFor": "გამომიგზავნეთ გაფრთხილებები",
  "notify.tone": "შეტყობინების ხმა",
  "notify.play": "{tone}-ის დაკვრა",
  "notify.toneOn": "ირთვება, როცა შეტყობინება მოდის და Parley ღიაა, თუ ეს ჩატი ეკრანზე არ არის ან გაჩუმებული არ არის.",
  "notify.toneOff": "ხმები გამორთულია, ამიტომ შეტყობინებები ჩუმად მოდის. ამ ტონის მოსასმენად ზემოთ ჩართეთ ხმები.",
  "notify.footer": "სამუშაო მაგიდის გაფრთხილებები ჩანს, როცა Parley ღიაა სხვა ჩანართში. გაფრთხილებები, როცა Parley დახურულია, თითო ბრაუზერზე ირჩევა. iPhone-სა და iPad-ზე ჯერ დაამატეთ Parley თქვენს მთავარ ეკრანზე, შემდეგ იქ ჩართეთ.",
  "tone.glass": "მინა",
  "tone.glassHint": "ორი ნათელი შეხება",
  "tone.pop": "პოპი",
  "tone.popHint": "სწრაფი, ამაღლებული ხმა",
  "tone.chime": "მელოდია",
  "tone.chimeHint": "სამი ამაღლებული ნოტა",
  "tone.drop": "წვეთი",
  "tone.dropHint": "ჩამოვარდნილი წყლის წვეთის ხმა",
  "tone.silent": "უხმო",
  "tone.silentHint": "ხმის გარეშე",
  "storage.saved": "შენახულია თქვენი ანგარიშისთვის",
  "storage.chats": "ჩატები",
  "storage.texts": "ტექსტური შეტყობინებები",
  "storage.media": "ფოტოები, ხმოვანი შეტყობინებები და სტიკერები",
  "storage.documents": "დოკუმენტები",
  "storage.none": "არ არის",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "სტატუსები",
  "storage.statusesValue": "{mine} თქვენი · {others} სხვისი",
  "storage.calls": "ზარების ჟურნალის ჩანაწერები",
  "storage.note": "ჩატები Parley-ის სერვერზე ინახება, ამიტომ თითოეულ მოწყობილობაზე, სადაც შედიხართ, ისინი ჩანს.",
  "storage.sent": "გაგზავნილი",
  "storage.received": "მიღებული",
  "storage.mediaSent": "გაგზავნილი ფოტოები, ვიდეოები, ხმოვანი შეტყობინებები და ფაილები",
  "storage.mediaReceived": "მიღებული ფოტოები, ვიდეოები, ხმოვანი შეტყობინებები და ფაილები",
  "storage.lessData": "ზარებში ნაკლები მონაცემის გამოყენება",
  "storage.lessDataOn": "დაბალი ხარისხი, ნაკლები მონაცემი",
  "storage.lessDataOff": "სრული ხარისხი",
  "storage.lessDataNote": "ამცირებს ზარის ხარისხს, რომ ზარებმა ნაკლები მობილური ინტერნეტი მოიხმაროს.",
  "storage.usage": "ქსელის გამოყენება",
  "storage.usageNote": "დათვლილია {date}-დან. ზარები არ შედის.",
  "storage.resetUsage": "სტატისტიკის განულება",
  "storage.power": "ენერგიის დაზოგვა",
  "storage.powerOff": "გამორთულია",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "ავტომატური",
  "storage.powerNote": "ამცირებს მოძრაობასა და სურათებს, რომ Parley-მ ნაკლები ბატარეა მოიხმაროს.",
  "storage.powerAutoNote": "ავტომატურად ირთვება, როცა ბატარეა {percent}-ზე დაბალია და არ იტენება.",
  "storage.powerAutoNow": "ახლა ჩართულია: ბატარეა {percent}-ზეა.",
  "storage.powerAutoUnknown": "ეს ბრაუზერი ბატარეის დონეს არ აჩვენებს, ამიტომ ავტომატური რეჟიმი აქ გამორთული რჩება.",
  "a11y.motion": "მოძრაობა და კონტრასტი",
  "a11y.reduceMotion": "მოძრაობის შემცირება",
  "a11y.reduceMotionSub": "ანიმაციების უმეტესობის გამორთვა",
  "a11y.highContrast": "მაღალი კონტრასტი",
  "a11y.highContrastSub": "უფრო მკვეთრი საზღვრები და ტექსტი",
  "a11y.textSize": "ტექსტის ზომა",
  "a11y.sizeDefault": "ნაგულისხმევი",
  "a11y.sizeLarger": "უფრო დიდი",
  "a11y.sizeLargest": "ყველაზე დიდი",
  "a11y.textNote": "ტექსტი მთელ აპში იზრდება.",
  "help.setupSub": "თქვენი სახელი და ფოტო, შემოსატანი ჩატები და შეტყობინებები",
  "help.shortcutsSub": "ძებნა, ახალი ჩატი, არქივი, გაგზავნა",
  "help.questions": "ხშირად დასმული კითხვები",
  "help.q1": "როგორ ვიპოვო ვინმე?",
  "help.a1": "შეეხეთ ჩატებში ახალი შეტყობინების ღილაკს და ძებნა მოახდინეთ სახელით, მომხმარებლის სახელით ან ტელეფონის ნომრით. ვინმე მხოლოდ მაშინ გამოჩნდება, თუ მას Parley-ზე ანგარიში აქვს.",
  "help.q2": "როგორ შევქმნა ჯგუფი?",
  "help.a2": "შეეხეთ ახალი შეტყობინების ღილაკს, აირჩიეთ „ახალი ჯგუფი“, მონიშნეთ ადამიანები, შემდეგ დაარქვით სახელი.",
  "help.q3": "რა არის საზოგადოებები?",
  "help.a3": "საზოგადოება შეიცავს განცხადებების არხს, სადაც მხოლოდ მისი ადმინისტრატორები წერენ, და ნებისმიერ ჯგუფს, რომელსაც მისი წევრები შექმნიან. შემოუერთდით ერთს საზოგადოებებიდან.",
  "help.q4": "როგორ მუშაობს დაგეგმილი ზარები?",
  "help.a4": "გახსენით „ზარები“ და შეეხეთ ღილაკს „დაგეგმვა“, ან შეეხეთ „დაგეგმვას“ ვინმეს ინფორმაციაში. აირჩიეთ ვისთან, დღე და დრო. Parley ხუთი წუთით ადრე შეგახსენებთ, ზარი კი მისი ბარათიდან იწყება განყოფილებაში „მომავალი“.",
  "help.q5": "როგორ მუშაობს ჯგუფური ზარები?",
  "help.a5": "შეეხეთ ზარის ღილაკს ჯგუფში. ხმოვანი ან ვიდეოზარი ურეკავს ჯგუფის ყველა თავისუფალ წევრს; ხმოვანი ჩატი არავის ურეკავს და სხვები შემოუერთდებიან, როცა მოისურვებენ. ჯგუფის ნებისმიერ წევრს შეუძლია მიმდინარე ზარს შემოუერთდეს ჩატის ზედა ნაწილში არსებული ბანერიდან. მაქსიმუმ 64 ადამიანი.",
  "help.q6": "როგორ დავმალო ჩატი?",
  "help.a6": "გახსენით მისი ინფორმაციის ეკრანი და ჩართეთ ჩატის ჩაკეტვა. ის გადავა ჩაკეტილ ჩატებში, ჩატების ზედა ნაწილში, რომელიც თქვენი PIN-კოდით იხსნება.",
  "help.version": "Parley {version}", // en
  "home.pick": "აირჩიეთ განყოფილება, რომ ნახოთ და შეცვალოთ მისი პარამეტრები.",
  "chats.theme": "ჩატის თემა",
  "wallpaper.plain": "უბრალო",
  "wallpaper.photo": "თქვენი ფოტო",
  "wallpaper.upload": "ფოტოს ატვირთვა",
  "wallpaper.change": "ფოტოს შეცვლა",
  "wallpaper.uploading": "ფოტო იტვირთება…",
  "wallpaper.photoSet": "ფოტო დაყენდა ჩატის თემად",
  "wallpaper.photoRemoved": "ფოტო წაიშალა",
  "wallpaper.remove": "ფოტოს წაშლა",
  "privacy.seen": "რას ხედავენ სხვები",
  "privacy.seenNote": "„ჩემი კონტაქტები“ არიან ადამიანები, ვისთანაც ჩატი ან ზარი გქონიათ.",
  "privacy.everyoneSub": "ნებისმიერი Parley-ის მომხმარებელი",
  "privacy.contactsSub": "ადამიანები, ვისთანაც ჩატი ან ზარი გქონდათ",
  "privacy.hiddenSub": "ყველასთვის დამალული",
  "privacy.noAddSub": "ვერავინ დაგამატებთ",
  "privacy.photoNote": "ვინც თქვენს ფოტოს ვერ ხედავს, იმას თქვენი ინიციალები ეჩვენება.",
  "privacy.blockedTitle": "დაბლოკილი",
  "privacy.blockedNote": "დაბლოკილ ადამიანებს არ შეუძლიათ თქვენთვის მიწერა, დარეკვა ან თქვენი პროფილის ნახვა.",
  "privacy.howToBlock": "ადამიანის დასაბლოკად გახსენით მისი ჩატის ინფორმაცია.",
  "privacy.unblock": "განბლოკვა",
  "privacy.unblockName": "{name}-ის განბლოკვა",
  "notify.style": "გაფრთხილების სტილი",
  "home.invite": "მეგობრის მოწვევა",
  "home.inviteSub": "ვინმესთვის Parley-ის ბმულის გაგზავნა",
  "home.inviteText": "შემოგვიერთდი Parley-ზე",
  "help.feedbackSub": "უთხარი გუნდს, რა მუშაობს და რა არა",
  "help.privacy": "კონფიდენციალურობის პოლიტიკა",
  "help.privacySub": "როგორ ეპყრობა Parley თქვენს მონაცემებს",
  "section.manageStorage": "მეხსიერების მართვა",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "გამორთულის შემთხვევაში ფოტოები გაგზავნამდე პატარავდება.",
  "storage.device": "ამ მოწყობილობაზე",
  "storage.manage": "მეხსიერების მართვა",
  "storage.manageSub": "ამ მოწყობილობაზე {size} მედიაა",
  "storage.manageSubNone": "ამ მოწყობილობაზე მედია ჯერ არ ინახება",
  "storage.network": "ქსელი",
  "autoDownload.title": "მედიის ავტომატური ჩამოტვირთვა",
  "autoDownload.mobile": "მობილური ინტერნეტის გამოყენებისას",
  "autoDownload.wifi": "Wi-Fi-ზე დაკავშირებისას",
  "autoDownload.none": "მედიის გარეშე",
  "autoDownload.all": "ყველა მედია",
  "autoDownload.photos": "ფოტოები",
  "autoDownload.audio": "აუდიო",
  "autoDownload.videos": "ვიდეოები",
  "autoDownload.documents": "დოკუმენტები",
  "autoDownload.audioSub": "ხმოვანი შეტყობინებები და აუდიოფაილები",
  "autoDownload.documentsSub": "ინახება ამ მოწყობილობაზე, ამიტომ მაშინვე იხსნება",
  "autoDownload.note": "თქვენი საკუთარი მედია ყოველთვის ჩანს. კომპიუტერები ყოველთვის Wi-Fi-ად ითვლება.",
  "autoDownload.sheetNote": "მონიშნული ამ ქსელში თავისით ჩამოიტვირთება. დანარჩენი შეხებას დაელოდება.",
  "quality.title": "მედიის ატვირთვის ხარისხი",
  "quality.row": "ფოტოები და ვიდეოები",
  "quality.standard": "სტანდარტული ხარისხი",
  "quality.standardSub": "უფრო პატარა და სწრაფად იგზავნება, საუკეთესოა მობილური ინტერნეტისთვის",
  "quality.hd": "HD ხარისხი",
  "quality.hdSub": "უფრო მკაფიო და დაახლოებით ოთხჯერ დიდი",
  "quality.note": "თითოეული ფოტო და ვიდეო მაინც შეიძლება სხვანაირად გაიგზავნოს: გაგზავნამდე შეეხეთ HD-ს.",
  "manage.onDevice": "მედია ამ მოწყობილობაზე",
  "manage.legendMedia": "მედია",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "მეხსიერება, რომელსაც ეს ბრაუზერი Parley-ს აძლევს: მედია {media}, სხვა მონაცემები {other}, თავისუფალია {free}",
  "manage.honest": "აქ წაშლა მეხსიერებას მხოლოდ ამ მოწყობილობაზე ათავისუფლებს. ფაილები ხელახლა ჩამოიტვირთება, როცა გახსნით.",
  "manage.review": "ელემენტების გადახედვა და წაშლა",
  "manage.large": "5 MB-ზე დიდი",
  "manage.chats": "ჩატები",
  "manage.statuses": "სტატუსები",
  "manage.other": "Other media",
  "manage.otherSub": "ჩატებიდან, რომლებიც ამ ბრაუზერმა ბოლო დროს არ გახსნა",
  "manage.count_one": "{count} ფაილი · {size}",
  "manage.count_other": "{count} ფაილი · {size}",
  "manage.files_one": "{count} ფაილი",
  "manage.files_other": "{count} ფაილი",
  "manage.emptyTitle": "აქ ჯერ არაფერი ინახება",
  "manage.emptyText": "მედია, რომელსაც ხსნით, ამ მოწყობილობაზე ინახება, ამიტომ ორჯერ აღარ ჩამოიტვირთება.",
  "manage.sort": "დალაგება",
  "manage.largest": "უდიდესი",
  "manage.newest": "უახლესი",
  "manage.selectAll": "ყველას არჩევა",
  "manage.selectNone": "არჩევის მოხსნა",
  "manage.selected_one": "არჩეულია {count} · {size}",
  "manage.selected_other": "არჩეულია {count} · {size}",
  "manage.delete": "ამ მოწყობილობიდან წაშლა",
  "manage.deleteTitle_one": "წავშალოთ {count} ფაილი ამ მოწყობილობიდან?",
  "manage.deleteTitle_other": "წავშალოთ {count} ფაილი ამ მოწყობილობიდან?",
  "manage.deleteBody": "ისინი ჩატში დარჩება. გახსნისას Parley-ის სერვერიდან ხელახლა ჩამოიტვირთება.",
  "manage.freeUp": "მეხსიერების გათავისუფლება",
  "manage.freeUpTitle": "გავათავისუფლოთ {size}?",
  "manage.freeUpBody": "შეტყობინებები დარჩება. ამ ჩატის ფოტოები, ვიდეოები, ხმოვანი შეტყობინებები და დოკუმენტები ამ მოწყობილობიდან წაიშლება და გახსნისას ხელახლა ჩამოიტვირთება.",
  "manage.freed": "გათავისუფლდა {size}",
  "manage.pick": "{name}-ის არჩევა",
  "manage.chatEmpty": "ამ ჩატიდან ამ მოწყობილობაზე არაფერია",
  "manage.back": "მეხსიერების მართვაზე დაბრუნება",
  "manage.file": "ფაილი",
  "section.payments": "გადახდები",
  "home.paymentsSub": "თქვენი UPI ID გადახდის მოთხოვნებისთვის",
  "payments.yourId": "თქვენი UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "შეიყვანეთ UPI ID, როგორიცაა name@bank.",
  "payments.nameLabel": "გადამხდელებისთვის ნაჩვენები სახელი",
  "payments.sealedNote": "დაშიფრულია თქვენი საკუთარი მოწყობილობებისთვის. სხვები მას მხოლოდ თქვენ მიერ გაგზავნილ გადახდის ბარათებზე ხედავენ.",
  "payments.saved": "UPI ID შენახულია",
  "payments.cantSave": "ამ მოწყობილობას მისი შენახვა ჯერ არ შეუძლია. გახსენით Parley თქვენს სხვა მოწყობილობაზე და სცადეთ ხელახლა.",
  "payments.emptyTitle": "დაამატეთ თქვენი UPI ID",
  "payments.emptyBody": "რომ ადამიანებმა გადახდის მოთხოვნიდან საკუთარ UPI აპში გადაგიხადონ. ის დაშიფრულია თქვენი მოწყობილობებისთვის; სხვები მას მხოლოდ თქვენ გაგზავნილ ბარათებზე ხედავენ.",
  "payments.add": "UPI ID-ის დამატება",
  "payments.change": "UPI ID-ის შეცვლა",
  "payments.shownAs": "ნაჩვენებია სახელით: {name}",
  "payments.idNote": "თქვენ მიერ გაგზავნილი გადახდის მოთხოვნები ამ UPI ID-ს შეიცავს, ბარათში დაშიფრულს.",
  "payments.showQr": "ჩემი UPI QR-ის ჩვენება",
  "payments.showQrSub": "კოდი, რომელსაც ნებისმიერს შეუძლია დაასკანიროს და გადაგიხადოთ",
  "payments.qrLabel": "UPI QR კოდი {name}-ისთვის გადასახდელად",
  "payments.qrScan": "გადასახდელად დაასკანირეთ ნებისმიერი UPI აპით",
  "payments.remove": "UPI ID-ის წაშლა",
  "payments.removeTitle": "წავშალოთ თქვენი UPI ID?",
  "payments.removeBody": "ის თქვენი ყველა მოწყობილობიდან წაიშლება. უკვე გაგზავნილი ბარათები თავიანთ UPI ID-ს შეინარჩუნებს.",
  "payments.lockedTitle": "შენახულია თქვენს სხვა მოწყობილობებზე",
  "payments.lockedSub": "დაშიფრულია, რომ მხოლოდ თქვენს მოწყობილობებს შეეძლოთ მისი წაკითხვა",
  "payments.lockedNote": "ის აქ გამოჩნდება, როცა თქვენი სხვა მოწყობილობა, რომელზეც Parley ღიაა, ამ მოწყობილობას გასაღებს გამოუგზავნის.",
  "payments.lockedForm": "თქვენი შენახული UPI ID დაშიფრულია თქვენი სხვა მოწყობილობებისთვის და აქ ჯერ ვერ იკითხება. გახსენით Parley ერთ-ერთზე ან აკრიფეთ აქ.",
  "payments.howTitle": "როგორ მუშაობს გადახდები",
  "payments.how1": "ჩატში „მიბმა → გადახდა“ ვინმეს გადახდას სთხოვს, ჯგუფში ანგარიშს ყოფს ან ვინმეს უხდის. „გადახდა UPI-ით“ გადამხდელის საკუთარ UPI აპს ხსნის თანხით შევსებული; კომპიუტერზე კი დასასკანირებელ UPI QR კოდს აჩვენებს.",
  "payments.how2": "Parley ფულს არ გადაიტანს და გადახდებს ვერ ხედავს. „გადავიხადე“ და „მიღებულია“ ის ღილაკებია, რომლებსაც ადამიანები ბარათზე ეხებიან, ამიტომ დარწმუნებისთვის შეამოწმეთ თქვენი UPI აპი ან ბანკი.",
  "payments.how3": "ბარათები ბოლომდე დაშიფრულია: სერვერი არასოდეს ხედავს თანხას, შენიშვნას და არც არავის UPI ID-ს.",
  "import.auto": "ფაილში არსებული ყველა ჩატი ერთდროულად შემოდის. Parley თითოეულში თქვენს სახელს თავად პოულობს.",
  "import.source.whatsapp": "აირჩიეთ ექსპორტირებული .zip ან .txt ფაილი",
  "import.source.telegram": "აირჩიეთ ექსპორტირებული result.json",
  "chatBackup.downloaded": "ჩამოტვირთულია",
  "chats.callLogKeep": "შენახვა წაშლამდე",
  "chats.callLogKeepSub": "ზარები რჩება, სანამ არ წაშლით.",
  "chats.callLogDay": "1 დღე",
  "chats.callLogDaySub": "ზარები დღის შემდეგ იშლება.",
  "chats.callLogWeek": "1 კვირა",
  "chats.callLogWeekSub": "ზარები კვირის შემდეგ იშლება.",
  "chats.callLogQuarter": "3 თვე",
  "chats.callLogQuarterSub": "ზარები სამი თვის შემდეგ იშლება.",
  "data.downloadAction": "ჩამოტვირთვა",
  "data.started": "ჩამოტვირთვა დაიწყო",
  "data.preparing": "თქვენი ჩამოტვირთვა მზადდება",
  "notify.status": "სტატუსი",
  "notify.statusSub": "გაფრთხილებები, როცა ვინმე სტატუსის განახლებაში გახსენებთ",
  "notify.outgoingSound": "ხმა გამავალი შეტყობინებებისთვის",
  "notify.outgoingSoundSub": "შეტყობინების გაგზავნისას ჩატის ხმას უკრავს",
  "security.title": "უსაფრთხოება",
  "security.notify": "უსაფრთხოების შეტყობინებები",
  "appearance.themeAuto": "ავტომატური",
  "appearance.themeNote": "ავტომატური თქვენი ტელეფონის ღია ან მუქ რეჟიმს მისდევს.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "მიიღეთ გაფრთხილება თქვენს სხვა მოწყობილობებზე, როცა თქვენს ანგარიშში ახალ ადგილას შეიყვანენ.",
  "security.alertTitle": "თქვენს ანგარიშში ახალი შესვლა",
  "security.alertBody": "{device}. თუ ეს თქვენ არ იყავით, გამოიყვანეთ ის: პარამეტრები → დაკავშირებული მოწყობილობები.",
  "strict.group": "მკაცრი რეჟიმი",
  "strict.title": "მკაცრი რეჟიმი",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "მათთვის, ვინც შეიძლება სამიზნე გახდეს: ჟურნალისტებისთვის, აქტივისტებისთვის, საჯარო პირებისთვის ან ადამიანისთვის, რომელსაც ავიწროებენ.",
  "strict.onNote": "მის მიერ შეცვლილი პარამეტრები ჩართვის პერიოდში ფიქსირდება. გამორთვისას ისინი ძველ მდგომარეობას დაუბრუნდება.",
  "strict.held": "ამას მკაცრი რეჟიმი აყენებს. შესაცვლელად გამორთეთ.",
  "strict.heldShort": "გამორთულია მკაცრი რეჟიმის ჩართვისას",
  "strict.askTitle": "ჩავრთოთ მკაცრი რეჟიმი?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "უსაფრთხოების შეტყობინებები ჩართული რჩება",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "ჩართვა",
  "strict.turnedOn": "მკაცრი რეჟიმი ჩართულია",
  "strict.turnedOff": "მკაცრი რეჟიმი გამორთულია. თქვენი პარამეტრები ძველ მდგომარეობას დაუბრუნდა.",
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

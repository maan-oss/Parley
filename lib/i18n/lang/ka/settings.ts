import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

// Every settings screen (components/parley/settings.tsx and the sheets it opens). Keys are grouped by
// section: "home.*" for the list, then "account.*", "username.*", "phone.*", "password.*", "twoStep.*",
// "recovery.*", "privacy.*", "devices.*", "chats.*", "wallpaper.*" (the chat-theme sheet), "locked.*", "notify.*",
// "storage.*", "a11y.*", "help.*".
// "visibility.*" (Everyone, My contacts, Nobody), "a11y.size*" and "tone.*" are shared with the setup and
// the message tones (setup.tsx, tones.ts). Server refusals are in the errors namespace under "settings.*".

export const ka: Translation<typeof en> = {
  "appLock.biometric": "განბლოკვა თითის ანაბეჭდით ან სახით",
  "appLock.useBiometric": "თითის ანაბეჭდის ან სახის გამოყენება",
  "appLock.biometricReason": "Parley-ის განბლოკვა",
  "import.media.clear": "მედიის გასუფთავება",
  "import.media.clearTitle": "წაიშალოს მედია თქვენი ყველა მოწყობილობიდან?",
  "import.media.clearText": "ამ ჩატის სურათები, ვიდეოები და ფაილები თქვენი ყველა მოწყობილობიდან წაიშლება. შეტყობინებები დარჩება.",
  "import.media.clearConfirm": "მედიის გასუფთავება",
  "import.media.cleared": "მედია წაშლილია",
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
  "chats.showUpdates": "განახლებების ჩვენება",
  "chats.showUpdatesOn": "განახლებები ჩატების სიაში გამოჩნდება",
  "chats.showUpdatesOff": "განახლებები ჩატების სიაში დამალულია",
  "notify.testAlert": "სატესტო შეტყობინების გაგზავნა",
  "notify.testAlertSub": "თითო შეტყობინება გაიგზავნება თქვენს თითოეულ მოწყობილობაზე",
  "notify.testAlertOff": "ჯერ ჩართეთ ზემოთ შეტყობინებები",
  "notify.testAlertSend": "გაგზავნა",
  "notify.testSent": "სატესტო შეტყობინება გაიგზავნა. რამდენიმე წამში უნდა მიიღოთ.",
  "notify.testNone": "ჯერ არცერთი მოწყობილობა არ არის შეტყობინებებისთვის დაყენებული.",
  "notify.testBody": "შეტყობინებები ამ მოწყობილობაზე მუშაობს.",
  "privacy.messagesQuestion": "ვის შეუძლია თქვენთვის მიწერა",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "პარამეტრებზე დაბრუნება",
  title: "პარამეტრები",
  "section.account": "ანგარიში",
  "section.privacy": "კონფიდენციალურობა",
  "section.devices": "დაკავშირებული მოწყობილობები",
  "section.chats": "ჩატები",
  "section.notifications": "გაფრთხილებები",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "პროფილის ფოტო",
  "privacy.photoQuestion": "ვინ ხედავს თქვენს პროფილის ფოტოს",
  "privacy.about": "ინფორმაცია",
  "privacy.aboutQuestion": "ვინ ხედავს თქვენს ინფორმაციას",
  "privacy.groups": "ჯგუფები",
  "privacy.groupsQuestion": "ვის შეუძლია თქვენი ჯგუფებში დამატება",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "ზარები",
  "privacy.silenceCalls": "უცნობი დამრეკავების დადუმება",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "არქივი",
  "chats.keepArchived": "ჩატების არქივში შენახვა",
  "chats.keepArchivedOn": "ახალი შეტყობინებები მათ არქივიდან არ ამოიღებს",
  "chats.keepArchivedOff": "ახალი შეტყობინებები მათ დააბრუნებს",
  "chats.links": "ბმულები",
  "chats.linkPreviews": "ბმულების გადახედვა",
  "chats.linkPreviewsOn": "ბმულების ბარათები ჩატებში",
  "chats.linkPreviewsOff": "ბარათები არ არის და თქვენს მიერ გაგზავნილი ბმულებისთვის არაფერი იტვირთება",
  "chats.voiceTranscripts": "ხმოვანი შეტყობინებების ტექსტები",
  "chats.voiceTranscriptsOn": "ხმოვან შეტყობინებებს მათთან ერთად იგზავნება დაწერილი ვერსია.",
  "chats.voiceTranscriptsOff": "ხმოვანი შეტყობინებები იგზავნება დაწერილი ვერსიის გარეშე.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "დაბლოკილია თქვენი ბრაუზერის საიტის პარამეტრებში",
  "notify.closedUnsupported": "ეს ბრაუზერი Parley-ის დახურვისას გაფრთხილებებს ვერ აჩვენებს",
  "notify.messages": "შეტყობინებები",
  "notify.messagesSub": "ახალი შეტყობინებები პირად ჩატებში",
  "notify.groups": "ჯგუფები",
  "notify.groupsSub": "ახალი შეტყობინებები ჯგუფებსა და განცხადებებში",
  "notify.calls": "ზარები",
  "notify.callsSub": "შემომავალი ხმოვანი და ვიდეოზარები",
  "notify.previews": "გადახედვის ჩვენება",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "შენახულია თქვენი ანგარიშისთვის",
  "storage.chats": "ჩატები",
  "storage.texts": "ტექსტური შეტყობინებები",
  "storage.media": "ფოტოები, ხმოვანი შეტყობინებები და სტიკერები",
  "storage.documents": "დოკუმენტები",
  "storage.none": "არ არის",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "სტატუსები",
  "storage.statusesValue": "{mine} თქვენი · {others} სხვისი",
  "storage.calls": "ზარების ჟურნალის ჩანაწერები",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "ძებნა, ახალი ჩატი, არქივი, გაგზავნა",
  "help.questions": "ხშირად დასმული კითხვები",
  "help.q1": "როგორ ვიპოვო ვინმე?",
  "help.a1": "შეეხეთ ჩატებში ახალი შეტყობინების ღილაკს და ძებნა მოახდინეთ სახელით, მომხმარებლის სახელით ან ტელეფონის ნომრით. ვინმე მხოლოდ მაშინ გამოჩნდება, თუ მას Parley-ზე ანგარიში აქვს.",
  "help.q2": "როგორ შევქმნა ჯგუფი?",
  "help.a2": "შეეხეთ ახალი შეტყობინების ღილაკს, აირჩიეთ „ახალი ჯგუფი“, მონიშნეთ ადამიანები, შემდეგ დაარქვით სახელი.",
  "help.q3": "რა არის საზოგადოებები?",
  "help.a3": "საზოგადოება შეიცავს განცხადებების არხს, სადაც მხოლოდ მისი ადმინისტრატორები წერენ, და ნებისმიერ ჯგუფს, რომელსაც მისი წევრები შექმნიან. შემოუერთდით ერთს საზოგადოებებიდან.",
  "help.q4": "როგორ მუშაობს დაგეგმილი ზარები?",
  "help.q5": "როგორ მუშაობს ჯგუფური ზარები?",
  "help.q6": "როგორ დავმალო ჩატი?",
  "help.a6": "გახსენით მისი ინფორმაციის ეკრანი და ჩართეთ ჩატის ჩაკეტვა. ის გადავა ჩაკეტილ ჩატებში, ჩატების ზედა ნაწილში, რომელიც თქვენი PIN-კოდით იხსნება.",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "ნებისმიერი Parley-ის მომხმარებელი",
  "privacy.contactsSub": "ადამიანები, ვისთანაც ჩატი ან ზარი გქონდათ",
  "privacy.hiddenSub": "ყველასთვის დამალული",
  "privacy.noAddSub": "ვერავინ დაგამატებთ",
  "privacy.photoNote": "ვინც თქვენს ფოტოს ვერ ხედავს, იმას თქვენი ინიციალები ეჩვენება.",
  "privacy.blockedTitle": "დაბლოკილი",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "ადამიანის დასაბლოკად გახსენით მისი ჩატის ინფორმაცია.",
  "privacy.unblock": "განბლოკვა",
  "privacy.unblockName": "{name}-ის განბლოკვა",
  "notify.style": "გაფრთხილების სტილი",
  "notify.reactions": "რეაქციები",
  "notify.reactionsSub": "როდესაც ვინმე თქვენს შეტყობინებაზე რეაგირებს",
  "chats.callLog": "ზარების ისტორია",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "ზარების ისტორია ინახება, სანამ არ წაიშლება",
  "chats.callLogOn": "ზარების ჟურნალები იშლება {length}-ის შემდეგ",
  "chats.fullQuality": "ფოტოების გაგზავნა სრული ხარისხით",
  "chats.fullQualitySub": "ფოტოები ინარჩუნებენ ზომასა და დეტალებს",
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
  "clockOff": "თქვენი მოწყობილობის საათი {minutes} წუთით არასწორია, ამიტომ თქვენს მიერ გაგზავნილი შეტყობინებების დრო შეიძლება არასწორი იყოს. ჩართეთ თარიღისა და დროის ავტომატური რეჟიმი მოწყობილობის პარამეტრებში.",
  "home.invite": "მეგობრის მოწვევა",
  "home.inviteSub": "ვინმესთვის Parley-ის ბმულის გაგზავნა",
  "home.inviteText": "შემოგვიერთდი Parley-ზე",
  "help.feedbackSub": "უთხარი გუნდს, რა მუშაობს და რა არა",
  "help.privacy": "კონფიდენციალურობის პოლიტიკა",
  "help.privacySub": "როგორ ეპყრობა Parley თქვენს მონაცემებს",
  "storage.sent": "გაგზავნილი",
  "storage.received": "მიღებული",
  "storage.mediaSent": "გაგზავნილი ფოტოები, ვიდეოები, ხმოვანი შეტყობინებები და ფაილები",
  "storage.mediaReceived": "მიღებული ფოტოები, ვიდეოები, ხმოვანი შეტყობინებები და ფაილები",
  "storage.lessData": "ზარებში ნაკლები მონაცემის გამოყენება",
  "storage.lessDataOn": "დაბალი ხარისხი, ნაკლები მონაცემი",
  "storage.lessDataOff": "სრული ხარისხი",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "ქსელის გამოყენება",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "IP მისამართის დაცვა ზარებში",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "კამერის ეფექტების დაშვება",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "ზარები უცნობი ადამიანებისგან",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "ჩვეულებრივად დარეკვა",
  "privacy.filterNeverSub": "ყველა, ვისაც შეუძლია დაგირეკოთ, ჩვეულებრივად დაგირეკავთ.",
  "privacy.filterAsk": "ზარის მიზეზის კითხვა",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "თქვენი სახელი და ფოტო, შემოსატანი ჩატები და შეტყობინებები",
  "help.a4": "გახსენით „ზარები“ და შეეხეთ ღილაკს „დაგეგმვა“, ან შეეხეთ „დაგეგმვას“ ვინმეს ინფორმაციაში. აირჩიეთ ვისთან, დღე და დრო. Parley ხუთი წუთით ადრე შეგახსენებთ, ზარი კი მისი ბარათიდან იწყება განყოფილებაში „მომავალი“.",
  "help.a5": "შეეხეთ ზარის ღილაკს ჯგუფში. ხმოვანი ან ვიდეოზარი ურეკავს ჯგუფის ყველა თავისუფალ წევრს; ხმოვანი ჩატი არავის ურეკავს და სხვები შემოუერთდებიან, როცა მოისურვებენ. ჯგუფის ნებისმიერ წევრს შეუძლია მიმდინარე ზარს შემოუერთდეს ჩატის ზედა ნაწილში არსებული ბანერიდან. მაქსიმუმ 16 ადამიანი.",
  "locked.note": "ჩატის ჩაკეტვა ჩატებს თქვენს ეკრანებზე მალავს, მათი შეტყობინებები კი სახელებსა და ტექსტს არ აჩვენებს. ჩაკეტილი ჩატები ისევე ბოლომდე დაშიფრულია, როგორც ყველა სხვა ჩატი; PIN-კოდი მათ მხოლოდ ამ მოწყობილობაზე მალავს.",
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
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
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
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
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
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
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
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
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
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "თქვენი ჩამოტვირთვა მზადდება",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};

import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const th: Translation<typeof en> = {
  "appLock.biometric": "ปลดล็อกด้วยลายนิ้วมือหรือใบหน้า",
  "appLock.useBiometric": "ใช้ลายนิ้วมือหรือใบหน้า",
  "appLock.biometricReason": "ปลดล็อก Parley",
  "import.media.clear": "ล้างสื่อ",
  "import.media.clearTitle": "ลบสื่อออกจากอุปกรณ์ทั้งหมดของคุณไหม",
  "import.media.clearText": "รูปภาพ วิดีโอ และไฟล์ในแชตนี้จะถูกลบออกจากอุปกรณ์ทั้งหมดของคุณ ข้อความจะยังคงอยู่",
  "import.media.clearConfirm": "ล้างสื่อ",
  "import.media.cleared": "ลบสื่อแล้ว",
  "import.contacts.title": "รายชื่อจากไฟล์",
  "import.contacts.text": "ใช้ไฟล์รายชื่อ (.vcf) จากโทรศัพท์ iCloud หรือ Google Contacts ของคุณ",
  "import.contacts.choose": "เลือกไฟล์รายชื่อ",
  "import.contacts.count_one": "{count} รายชื่อที่มีเบอร์โทร",
  "import.contacts.count_other": "{count} รายชื่อที่มีเบอร์โทร",
  "import.contacts.find": "ค้นหาใน Parley",
  "import.contacts.error": "ไฟล์นี้ไม่มีรายชื่อที่มีเบอร์โทร",
  "import.row.title": "นำเข้าแชท",
  "import.row.sub": "นำแชทจาก WhatsApp หรือ Telegram เข้ามา",
  "import.title": "แชทที่นำเข้า",
  "import.empty.title": "ยังไม่มีแชทที่นำเข้า",
  "import.empty.text": "แชตที่คุณนำเข้าถูกเข้ารหัสแบบ end-to-end จะแสดงบนอุปกรณ์ทั้งหมดของคุณ และ Parley อ่านไม่ได้",
  "import.count_one": "{count} ข้อความ",
  "import.count_other": "{count} ข้อความ",
  "import.files_one": "{count} ไฟล์",
  "import.files_other": "{count} ไฟล์",
  "import.choose": "เลือกไฟล์",
  "import.another": "เลือกไฟล์อื่น",
  "import.reading": "กำลังอ่านไฟล์…",
  "import.review.title": "เลือกแชทที่จะนำเข้า",
  "import.review.text": "ทำเครื่องหมายแชทที่ต้องการนำเข้า จากนั้นเลือกชื่อของคุณในแต่ละแชท",
  "import.review.me": "ชื่อไหนคือคุณ?",
  "import.review.notSure": "ไม่แน่ใจ",
  "import.review.import_one": "นำเข้า {count} แชท",
  "import.review.import_other": "นำเข้า {count} แชท",
  "import.review.none": "เลือกแชท",
  "import.saving": "กำลังนำเข้า… {done} จาก {total}",
  "import.done.title": "นำเข้าแชทแล้ว",
  "import.done.text": "แชตอยู่ที่นี่แล้ว และจะไปถึงอุปกรณ์อื่นของคุณเมื่อซิงค์",
  "import.missing_one": "มี {count} ไฟล์ที่ไม่อยู่ในไฟล์ส่งออก จึงแสดงไม่ได้",
  "import.missing_other": "มี {count} ไฟล์ที่ไม่อยู่ในไฟล์ส่งออก จึงแสดงไม่ได้",
  "import.error.notExport": "นี่ไม่ใช่ไฟล์ส่งออกจาก WhatsApp หรือ Telegram",
  "import.error.read": "Parley อ่านไฟล์นั้นไม่ได้",
  "import.viewer.note": "เข้ารหัสแบบ end-to-end Parley อ่านแชตเหล่านี้ไม่ได้ และแชตจะแสดงบนอุปกรณ์ทั้งหมดของคุณ",
  "import.syncing": "กำลังส่งไปยังอุปกรณ์อื่นของคุณ…",
  "import.media.missing": "ไม่อยู่ในไฟล์ส่งออก",
  "import.media.open": "เปิด",
  "import.remove": "ลบแชท",
  "import.remove.title": "ลบแชทนี้ไหม",
  "import.remove.text": "แชตจะถูกลบออกจากอุปกรณ์นี้และอุปกรณ์อื่นของคุณ ไฟล์ส่งออกของคุณจะไม่เปลี่ยนแปลง",
  "import.remove.confirm": "ลบ",
  "import.how.title": "วิธีส่งออก",
  "import.how.whatsapp": "ใน WhatsApp เปิดแชทแล้วเลือก ส่งออกแชท จากนั้นเลือก รวมสื่อ เพื่อนำรูปภาพและข้อความเสียงมาด้วย แล้วบันทึกไฟล์",
  "import.how.telegram": "ใน Telegram Desktop เลือก ส่งออกประวัติแชท แล้วเลือก JSON จากนั้นเลือกไฟล์นั้นที่นี่",
  "chats.showUpdates": "แสดงอัปเดต",
  "chats.showUpdatesOn": "อัปเดตจะปรากฏในรายการแชทของคุณ",
  "chats.showUpdatesOff": "อัปเดตถูกซ่อนจากรายการแชทของคุณ",
  "notify.testAlert": "ส่งการแจ้งเตือนทดสอบ",
  "notify.testAlertSub": "จะส่งไปยังอุปกรณ์ของคุณทุกเครื่อง",
  "notify.testAlertOff": "เปิดการแจ้งเตือนด้านบนก่อน",
  "notify.testAlertSend": "ส่ง",
  "notify.testSent": "ส่งการแจ้งเตือนทดสอบแล้ว ควรได้รับภายในไม่กี่วินาที",
  "notify.testNone": "ยังไม่มีอุปกรณ์ที่ตั้งค่าการแจ้งเตือน",
  "notify.testBody": "การแจ้งเตือนทำงานบนอุปกรณ์นี้แล้ว",
  "privacy.messagesQuestion": "ใครส่งข้อความหาคุณได้บ้าง",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "ไม่มีใครเริ่มแชทกับคุณได้",
  "backup.sub": "เก็บข้อความของคุณไว้ในไฟล์ที่เปิดได้ด้วยวลีรหัสผ่านของคุณเท่านั้น",
  "backup.saveTitle": "บันทึกการสำรองข้อมูล",
  "backup.saveBody": "Parley จะรวบรวมข้อความที่เบราว์เซอร์นี้เคยอ่านไว้เป็นไฟล์เดียว และเข้ารหัสด้วยวลีรหัสผ่านของคุณ Parley ไม่ได้เก็บไฟล์นี้ไว้ หากคุณลืมวลีรหัสผ่าน จะไม่สามารถเปิดการสำรองข้อมูลได้",
  "backup.passphrase": "วลีรหัสผ่าน",
  "backup.again": "พิมพ์อีกครั้ง",
  "backup.save": "บันทึกการสำรองข้อมูล",
  "backup.saving": "กำลังสร้างการสำรองข้อมูล…",
  "backup.saved_one": "บันทึกการสำรองข้อมูลของข้อความ {count} ข้อความแล้ว",
  "backup.saved_other": "บันทึกการสำรองข้อมูลของข้อความ {count} ข้อความแล้ว",
  "backup.restoreTitle": "กู้คืนการสำรองข้อมูล",
  "backup.restoreBody": "เลือกไฟล์สำรองข้อมูลแล้วใส่วลีรหัสผ่าน ข้อความจะกลับมาที่เบราว์เซอร์นี้ และหน้าจอจะโหลดใหม่",
  "backup.file": "ไฟล์สำรองข้อมูล",
  "backup.restore": "กู้คืน",
  "backup.restoring": "กำลังกู้คืน…",
  "backup.restored_one": "กู้คืนข้อความ {count} ข้อความแล้ว กำลังโหลดใหม่…",
  "backup.restored_other": "กู้คืนข้อความ {count} ข้อความแล้ว กำลังโหลดใหม่…",
  back: "กลับไปที่การตั้งค่า",
  title: "การตั้งค่า",
  "section.account": "บัญชี",
  "section.privacy": "ความเป็นส่วนตัว",
  "section.devices": "อุปกรณ์ที่เชื่อมต่อ",
  "section.chats": "แชท",
  "section.notifications": "การแจ้งเตือน",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "การเข้าถึง",
  "section.storage": "ข้อมูลของคุณ",
  "section.help": "ความช่วยเหลือและเกี่ยวกับ",
  "section.notFound": "ไม่พบหน้า",
  "section.missing": "ไม่มีหน้าการตั้งค่านั้น",
  "appearance.theme": "ธีม",
  "appearance.themeLight": "สว่าง",
  "appearance.themeDark": "มืด",
  "appearance.languageHint": "เมนูและป้ายกำกับจะเปลี่ยนทันที ข้อความจะยังคงใช้ภาษาที่เขียนไว้",
  "home.aboutEmpty": "เพิ่มข้อความเกี่ยวกับคุณ",
  "home.accountSub": "รูปโปรไฟล์ ชื่อ ชื่อผู้ใช้ หมายเลขโทรศัพท์ รหัสผ่าน และข้อมูลของคุณ",
  "home.privacySub": "เวลาออนไลน์ล่าสุด รูปโปรไฟล์ เกี่ยวกับ กลุ่ม สถานะ การอ่านแล้ว และคนที่บล็อกไว้",
  "home.devicesSub": "ลงชื่อเข้าใช้อยู่ที่ไหนบ้าง และเชื่อมอุปกรณ์ใหม่",
  "home.chatsSub": "แชทใหม่ การเก็บถาวร สื่อ แชทที่ล็อก",
  "home.notificationsSub": "ข้อความ กลุ่ม การโทร เสียงข้อความ",
  "home.accessibilitySub": "การเคลื่อนไหว ขนาดตัวอักษร ความคมชัด",
  "home.helpSub": "คำถาม ทางลัดคีย์บอร์ด และสิ่งที่ Parley ยังทำไม่ได้",
  "home.signOut": "ออกจากระบบ",
  "home.signingOut": "กำลังออกจากระบบ…",
  "home.signOutTitle": "ออกจากระบบ Parley ไหม?",
  "home.signOutBody": "เบราว์เซอร์นี้จะลืมแชทและกุญแจของคุณ คุณลงชื่อเข้าใช้ใหม่เมื่อไรก็ได้",
  "home.signOutAction": "ออกจากระบบ",
  "home.signedInAs": "ลงชื่อเข้าใช้เป็น {handle}",
  "account.photoUpdated": "อัปเดตรูปโปรไฟล์แล้ว",
  "account.photoRemoved": "นำรูปโปรไฟล์ออกแล้ว",
  "account.name": "ชื่อ",
  "account.about": "เกี่ยวกับ",
  "account.saveProfile": "บันทึกโปรไฟล์",
  "account.profileSaved": "บันทึกโปรไฟล์แล้ว",
  "account.saving": "กำลังบันทึก…",
  "profile.editName": "แก้ไขชื่อ",
  "profile.editAbout": "แก้ไขข้อความเกี่ยวกับ",
  "profile.addAbout": "เพิ่มข้อความเกี่ยวกับตัวคุณ",
  "profile.hint": "แตะชื่อ ข้อความ หรือแบนเนอร์ของคุณเพื่อเปลี่ยน",
  "profile.bannerUpdated": "อัปเดตแบนเนอร์แล้ว",
  "profile.bannerRemoved": "นำแบนเนอร์ออกแล้ว",
  "bump.open": "แตะเพื่อแชร์",
  "bump.title": "แตะเพื่อแชร์",
  "bump.listenTitle": "แตะโทรศัพท์เข้าด้วยกัน",
  "bump.timeout": "ไม่มีโทรศัพท์เครื่องใดเข้ามาใกล้พอ",
  "bump.again": "ลองอีกครั้ง",
  "bump.noSound": "เบราว์เซอร์นี้แชร์ด้วยเสียงไม่ได้",
  "bump.micOff": "อนุญาตให้ Parley ใช้ไมโครโฟนเพื่อการแตะ",
  "bump.save": "บันทึกผู้ติดต่อ",
  "bump.notNow": "ไว้ทีหลัง",
  "bump.saved": "บันทึกลงผู้ติดต่อแล้ว",
  "username.title": "ชื่อผู้ใช้",
  "username.changed": "ชื่อผู้ใช้ของคุณตอนนี้คือ {handle}",
  "username.wait": "คุณเพิ่งเปลี่ยนชื่อผู้ใช้ไป คุณจะเปลี่ยนได้อีกครั้งในวันที่ {date}",
  "username.invalid": "ใช้ตัวอักษรภาษาอังกฤษตัวพิมพ์เล็ก ตัวเลข จุด หรือขีดล่าง ความยาว 3 ถึง 24 ตัวอักษร",
  "username.rules": "ตัวอักษรภาษาอังกฤษตัวพิมพ์เล็ก ตัวเลข จุด หรือขีดล่าง ความยาว 3 ถึง 24 ตัวอักษร คุณเปลี่ยนได้หนึ่งครั้งทุก 14 วัน",
  "username.change": "เปลี่ยนชื่อผู้ใช้",
  "phone.title": "หมายเลขโทรศัพท์",
  "phone.placeholder": "ไม่บังคับ เช่น +61 400 000 000",
  "phone.hint": "คนอื่นสามารถค้นหาคุณด้วยหมายเลขเมื่อค้นหาบน Parley หมายเลขของคุณจะไม่แสดงให้ใครเห็นในผลการค้นหา",
  "phone.save": "บันทึกหมายเลข",
  "phone.saved": "บันทึกหมายเลขโทรศัพท์แล้ว",
  "phone.removed": "นำหมายเลขโทรศัพท์ออกแล้ว",
  "password.title": "รหัสผ่าน",
  "password.mismatch": "รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน",
  "password.changed": "เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นถูกออกจากระบบแล้ว",
  "password.current": "รหัสผ่านปัจจุบัน",
  "password.newPlaceholder": "รหัสผ่านใหม่ (อย่างน้อย {min} ตัวอักษร)",
  "password.new": "รหัสผ่านใหม่",
  "password.againPlaceholder": "พิมพ์รหัสผ่านใหม่อีกครั้ง",
  "password.confirm": "ยืนยันรหัสผ่านใหม่",
  "password.changing": "กำลังเปลี่ยน…",
  "password.change": "เปลี่ยนรหัสผ่าน",
  "twoStep.title": "การยืนยันสองขั้นตอน",
  "passkeys.title": "พาสคีย์",
  "passkeys.intro": "ลงชื่อเข้าใช้ด้วยลายนิ้วมือ ใบหน้า หรือการล็อกหน้าจอ แทนการใช้รหัสผ่าน",
  "passkeys.none": "ยังไม่มีพาสคีย์",
  "passkeys.addedOn": "เพิ่มเมื่อ {date}",
  "passkeys.lastUsed": "ใช้ล่าสุดเมื่อ {date}",
  "passkeys.neverUsed": "ยังไม่เคยใช้",
  "passkeys.namePlaceholder": "ตั้งชื่อพาสคีย์นี้",
  "passkeys.add": "เพิ่มพาสคีย์",
  "passkeys.remove": "นำออก",
  "passkeys.removeTitle": "นำพาสคีย์นี้ออกไหม?",
  "passkeys.removeText": "คุณจะไม่สามารถลงชื่อเข้าใช้ด้วยพาสคีย์นี้ได้อีกต่อไป",
  "passkeys.removed": "นำพาสคีย์ออกแล้ว",
  "passkeys.added": "เพิ่มพาสคีย์แล้ว",
  "passkeys.unsupported": "เบราว์เซอร์นี้ใช้พาสคีย์ไม่ได้",
  "passkeys.defaultName": "พาสคีย์",
  "twoStep.turnedOn": "เปิดการยืนยันสองขั้นตอนอยู่",
  "twoStep.turnedOff": "ปิดการยืนยันสองขั้นตอนอยู่",
  "twoStep.checking": "กำลังตรวจสอบ…",
  "twoStep.onText": "เปิดอยู่ การลงชื่อเข้าใช้ต้องใช้รหัสจากแอปยืนยันตัวตนของคุณ",
  "twoStep.yourPassword": "รหัสผ่านของคุณ",
  "twoStep.passwordLabel": "รหัสผ่านเพื่อปิดการยืนยันสองขั้นตอน",
  "twoStep.turnOff": "ปิด",
  "twoStep.turnOffButton": "ปิดการยืนยันสองขั้นตอน",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "คัดลอกคีย์ตั้งค่า",
  "twoStep.keyCopied": "คัดลอกคีย์ตั้งค่าแล้ว",
  "twoStep.codePlaceholder": "รหัสหกหลัก",
  "twoStep.codeLabel": "รหัสจากแอปของคุณ",
  "twoStep.turnOn": "เปิด",
  "twoStep.offText": "ปิดอยู่ เพิ่มขั้นตอนที่สองเพื่อลงชื่อเข้าใช้จากอุปกรณ์ใหม่",
  "twoStep.setUp": "ตั้งค่า",
  "recovery.title": "รหัสกู้คืน",
  "recovery.created": "สร้างรหัสกู้คืนใหม่แล้ว รหัสเดิมใช้ไม่ได้อีกต่อไป",
  "recovery.text": "ใช้รหัสนี้พร้อมชื่อผู้ใช้เพื่อรีเซ็ตรหัสผ่านที่ลืม การสร้างรหัสใหม่จะทำให้รหัสเดิมใช้ไม่ได้",
  "recovery.passwordLabel": "รหัสผ่านเพื่อสร้างรหัสกู้คืนใหม่",
  "recovery.createCode": "สร้างรหัสใหม่",
  "recovery.createNew": "สร้างรหัสกู้คืนใหม่",
  "recovery.sheetTitle": "รหัสกู้คืนใหม่ของคุณ",
  "recovery.sheetText": "เขียนรหัสนี้ไว้และเก็บในที่ปลอดภัย รหัสนี้จะไม่แสดงให้เห็นอีก",
  "recovery.saved": "ฉันบันทึกไว้แล้ว",
  "data.download": "ดาวน์โหลดข้อมูลของฉัน",
  "data.downloadSub": "ไฟล์ ZIP ที่มีแชท การโทร สถานะ การตั้งค่า และสื่อของคุณ",
  "deleteAccount.row": "ลบบัญชี",
  "deleteAccount.rowSub": "ลบโปรไฟล์ แชทที่คุณเริ่ม และข้อมูลของคุณ",
  "deleteAccount.title": "ลบบัญชีของคุณไหม?",
  "deleteAccount.body": "การกระทำนี้ไม่สามารถย้อนกลับได้ คุณจะออกจากทุกกลุ่ม ข้อความของคุณจะถูกลบออกจากแชท และผู้ติดต่อจะเห็นคำว่า “บัญชีที่ถูกลบ” ในตำแหน่งของคุณ",
  "deleteAccount.name": "บัญชีที่ถูกลบ",
  "deleteAccount.passwordLabel": "รหัสผ่านเพื่อลบบัญชี",
  "deleteAccount.keep": "เก็บบัญชีไว้",
  "deleteAccount.deleting": "กำลังลบ…",
  "visibility.everyone": "ทุกคน",
  "visibility.contacts": "ผู้ติดต่อของฉัน",
  "visibility.nobody": "ไม่มีใคร",
  "privacy.lastSeen": "เวลาออนไลน์ล่าสุด",
  "privacy.lastSeenQuestion": "ใครเห็นเวลาที่คุณออนไลน์ล่าสุดได้บ้าง",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "รูปโปรไฟล์",
  "privacy.photoQuestion": "ใครเห็นรูปโปรไฟล์ของคุณได้บ้าง",
  "privacy.about": "เกี่ยวกับ",
  "privacy.aboutQuestion": "ใครเห็นข้อความเกี่ยวกับคุณได้บ้าง",
  "privacy.groups": "กลุ่ม",
  "privacy.groupsQuestion": "ใครเพิ่มคุณเข้ากลุ่มได้บ้าง",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "การโทร",
  "privacy.silenceCalls": "ปิดเสียงสายจากผู้ที่ไม่รู้จัก",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "ข้อความ",
  "privacy.readReceipts": "การอ่านแล้ว",
  "privacy.readReceiptsSub": "แสดงเครื่องหมายถูกสีน้ำเงินเมื่อคุณอ่านข้อความแล้ว",
  "privacy.typing": "แสดงว่ากำลังพิมพ์",
  "privacy.typingSub": "ให้คนอื่นเห็นเมื่อคุณกำลังพิมพ์",
  "privacy.blocked": "ที่บล็อกไว้ ({count})",
  "privacy.noneBlocked": "ยังไม่ได้บล็อกใคร",
  "privacy.unknownPerson": "ไม่ทราบชื่อ",
  "privacy.unblocked": "เลิกบล็อกแล้ว",
  "devices.title": "ใช้ Parley บนเบราว์เซอร์อื่น",
  "devices.text": "แสดงรหัสที่นี่ แล้วสแกนหรือพิมพ์รหัสที่เบราว์เซอร์นั้น จากนั้นอนุญาต ไม่ต้องใช้รหัสผ่านบนเบราว์เซอร์ใหม่",
  "devices.signedIn": "ลงชื่อเข้าใช้อยู่",
  "devices.thisDevice": "{device} · อุปกรณ์นี้",
  "devices.activeNow": "ใช้งานอยู่ขณะนี้ · ตั้งแต่ {since}",
  "devices.lastActive": "ใช้งานล่าสุด {when} · ตั้งแต่ {since}",
  "devices.signOut": "ออกจากระบบ {device}",
  "devices.signedOut": "ออกจากระบบอุปกรณ์นั้นแล้ว",
  "devices.othersTitle": "ออกจากระบบอุปกรณ์อื่นไหม?",
  "devices.othersBody": "ทุกที่ยกเว้นอุปกรณ์นี้ คุณจะต้องลงชื่อเข้าใช้อีกครั้ง",
  "devices.othersAction": "ออกจากระบบอุปกรณ์อื่น",
  "devices.othersDone": "ออกจากระบบอุปกรณ์อื่นแล้ว",
  "devices.signOutAll": "ออกจากระบบอุปกรณ์อื่นทั้งหมด",
  "devices.label": "{browser} บน {os}",
  "devices.browser": "เบราว์เซอร์",
  "devices.unknownOs": "อุปกรณ์ที่ไม่ทราบ",
  "timer.off": "ปิด",
  "timer.offSub": "ข้อความจะอยู่จนกว่าจะมีคนลบ",
  "timer.24h": "24 ชั่วโมง",
  "timer.24hSub": "ข้อความจะหายไปหลังจากหนึ่งวัน",
  "timer.7d": "7 วัน",
  "timer.7dSub": "ข้อความจะหายไปหลังจากหนึ่งสัปดาห์",
  "timer.90d": "90 วัน",
  "timer.90dSub": "ข้อความจะหายไปหลังจากสามเดือน",
  "chats.display": "การแสดงผล",
  "chats.enterSends": "Enter เพื่อส่ง",
  "chats.enterSendsSub": "บนคอมพิวเตอร์: Enter เพื่อส่ง Shift+Enter เพื่อขึ้นบรรทัดใหม่",
  "chats.listOpensOn": "รายการแชทจะเปิดที่",
  "chats.newChats": "แชทใหม่",
  "chats.timer": "ข้อความที่หายไปอัตโนมัติ (ค่าเริ่มต้น)",
  "chats.timerOffSub": "ปิดอยู่ แชทใหม่จะเก็บข้อความไว้",
  "chats.timerOn": "แชทใหม่จะเริ่มด้วย {length}",
  "chats.timerOff": "แชทใหม่จะเก็บข้อความไว้",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "เก็บถาวร",
  "chats.keepArchived": "เก็บแชทที่เก็บถาวรไว้",
  "chats.keepArchivedOn": "ข้อความใหม่จะไม่นำแชทออกจากการเก็บถาวร",
  "chats.keepArchivedOff": "ข้อความใหม่จะนำแชทกลับมา",
  "chats.links": "ลิงก์",
  "chats.linkPreviews": "ตัวอย่างลิงก์",
  "chats.linkPreviewsOn": "การ์ดสำหรับลิงก์เว็บในแชท",
  "chats.linkPreviewsOff": "ไม่มีการ์ด และไม่ดึงข้อมูลลิงก์ที่คุณส่ง",
  "chats.voiceTranscripts": "ถอดข้อความจากข้อความเสียง",
  "chats.voiceTranscriptsOn": "ข้อความเสียงจะมีข้อความที่เขียนไว้ส่งไปพร้อมกัน",
  "chats.voiceTranscriptsOff": "ข้อความเสียงจะส่งโดยไม่มีข้อความที่เขียนไว้",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "ประวัติ",
  "chats.clearAll": "ล้างแชททั้งหมด",
  "chats.clearAllSub": "ล้างทุกแชท แชทยังคงอยู่ในรายการของคุณ",
  "chats.clearAllTitle": "ล้างแชททั้งหมดไหม?",
  "chats.clearAllBody": "ข้อความทุกข้อความจะถูกลบออกจากแชทของคุณ กลุ่มและผู้ติดต่อยังคงอยู่",
  "chats.clearAllAction": "ล้างทั้งหมด",
  "chats.cleared": "ล้างแชททั้งหมดแล้ว",
  "locked.count_one": "แชท {count} แชท เปิดด้วยรหัส PIN ของคุณ",
  "locked.count_other": "แชท {count} แชท เปิดด้วยรหัส PIN ของคุณ",
  "locked.none": "ตอนนี้ไม่มีแชทที่ล็อกอยู่",
  "locked.start": "ล็อกแชทจากหน้าข้อมูลของแชทเพื่อเริ่มต้น",
  "locked.show": "แสดงในรายการแชท",
  "locked.showOn": "แถวที่ด้านบนของแชท",
  "locked.showOff": "เปิดได้จากที่นี่เท่านั้น",
  "locked.showLabel": "แสดงแชทที่ล็อกในรายการแชท",
  "locked.changePin": "เปลี่ยนรหัส PIN",
  "locked.changePinSub": "รหัส PIN ที่ใช้เปิดแชทที่ล็อกทุกแชท",
  "locked.turnOff": "ปิดการล็อกแชท",
  "locked.turnOffSub": "ปลดล็อกทุกแชทและลืมรหัส PIN",
  "locked.currentPin": "ใส่รหัส PIN ปัจจุบันของคุณ",
  "locked.currentPinHint": "รหัสที่คุณใช้เปิดแชทที่ล็อก",
  "locked.newPin": "เลือกรหัส PIN ใหม่",
  "locked.newPinHint": "4 ถึง 6 หลัก",
  "locked.newPinAgain": "พิมพ์รหัส PIN ใหม่อีกครั้ง",
  "locked.pinChanged": "เปลี่ยนรหัส PIN แล้ว",
  "locked.turnOffHint": "แชทที่ล็อกทุกแชทจะกลับไปอยู่ในแชท และลืมรหัส PIN",
  "locked.turnedOff": "ปิดการล็อกแชทแล้ว แชทที่ล็อกกลับมาอยู่ในแชทแล้ว",
  "notify.desktopOn": "เปิดการแจ้งเตือนบนเดสก์ท็อปอยู่",
  "notify.stayOff": "การแจ้งเตือนปิดอยู่",
  "notify.pushOn": "เปิดการแจ้งเตือนสำหรับเบราว์เซอร์นี้อยู่",
  "notify.pushOff": "ปิดการแจ้งเตือนสำหรับเบราว์เซอร์นี้อยู่",
  "notify.closedOn": "เปิดสำหรับเบราว์เซอร์นี้ แม้เมื่อปิด Parley อยู่",
  "notify.closedOff": "รับข้อความและการโทรบนเบราว์เซอร์นี้เมื่อปิด Parley อยู่",
  "notify.blocked": "ถูกบล็อกในการตั้งค่าไซต์ของเบราว์เซอร์",
  "notify.closedUnsupported": "เบราว์เซอร์นี้แสดงการแจ้งเตือนเมื่อปิด Parley อยู่ไม่ได้",
  "notify.messages": "ข้อความ",
  "notify.messagesSub": "ข้อความใหม่ในแชทแบบตัวต่อตัว",
  "notify.groups": "กลุ่ม",
  "notify.groupsSub": "ข้อความใหม่ในกลุ่มและประกาศ",
  "notify.calls": "การโทร",
  "notify.callsSub": "สายโทรเสียงและวิดีโอที่เข้ามา",
  "notify.previews": "แสดงตัวอย่าง",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "เสียง",
  "notify.soundsSub": "มีเสียงพร้อมการแจ้งเตือนแต่ละครั้ง",
  "notify.permGranted": "เปิดอยู่เมื่อ Parley เปิดในแท็บอื่น",
  "notify.permUnsupported": "ไม่รองรับในเบราว์เซอร์นี้",
  "notify.permDefault": "อนุญาตให้แสดงการแจ้งเตือนเมื่อคุณอยู่ที่อื่น",
  "notify.desktop": "การแจ้งเตือนบนเดสก์ท็อป",
  "notify.allow": "อนุญาต",
  "notify.on": "เปิด",
  "notify.off": "ปิด",
  "notify.closed": "การแจ้งเตือนเมื่อปิด Parley",
  "notify.sendFor": "ส่งการแจ้งเตือนให้ฉันสำหรับ",
  "notify.tone": "เสียงข้อความ",
  "notify.play": "เล่น {tone}",
  "notify.toneOn": "จะเล่นเมื่อมีข้อความเข้ามาขณะที่ Parley เปิดอยู่ เว้นแต่แชทนั้นกำลังแสดงอยู่หรือถูกปิดเสียง",
  "notify.toneOff": "เสียงปิดอยู่ ข้อความจึงเข้ามาแบบเงียบๆ เปิดเสียงด้านบนเพื่อได้ยินเสียงนี้",
  "notify.footer": "การแจ้งเตือนบนเดสก์ท็อปจะแสดงขณะที่ Parley เปิดอยู่ในแท็บเบื้องหลัง การแจ้งเตือนเมื่อปิด Parley ตั้งค่าได้ในแต่ละเบราว์เซอร์ บน iPhone และ iPad ให้เพิ่ม Parley ไปยังหน้าจอโฮมก่อน แล้วจึงเปิดการแจ้งเตือนที่นั่น",
  "tone.glass": "แก้ว",
  "tone.glassHint": "เสียงเคาะสองครั้งที่ชัดเจน",
  "tone.pop": "ป็อป",
  "tone.popHint": "เสียงดังขึ้นสั้นๆ",
  "tone.chime": "เสียงกริ่ง",
  "tone.chimeHint": "โน้ตสามตัวที่ไล่ขึ้น",
  "tone.drop": "หยดน้ำ",
  "tone.dropHint": "เสียงหยดน้ำที่ตกลง",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "บันทึกไว้สำหรับบัญชีของคุณ",
  "storage.chats": "แชท",
  "storage.texts": "ข้อความตัวอักษร",
  "storage.media": "รูปภาพ ข้อความเสียง และสติกเกอร์",
  "storage.documents": "เอกสาร",
  "storage.none": "ไม่มี",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "สถานะ",
  "storage.statusesValue": "ของคุณ {mine} · จากคนอื่น {others}",
  "storage.calls": "รายการประวัติการโทร",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "การเคลื่อนไหวและความคมชัด",
  "a11y.reduceMotion": "ลดการเคลื่อนไหว",
  "a11y.reduceMotionSub": "ปิดแอนิเมชันส่วนใหญ่",
  "a11y.highContrast": "ความคมชัดสูง",
  "a11y.highContrastSub": "เส้นขอบและข้อความชัดเจนขึ้น",
  "a11y.textSize": "ขนาดตัวอักษร",
  "a11y.sizeDefault": "ปกติ",
  "a11y.sizeLarger": "ใหญ่ขึ้น",
  "a11y.sizeLargest": "ใหญ่ที่สุด",
  "a11y.textNote": "ตัวอักษรจะใหญ่ขึ้นทั้งแอป",
  "help.shortcutsSub": "การค้นหา แชทใหม่ ที่เก็บถาวร และการส่งข้อความ",
  "help.questions": "คำถามที่พบบ่อย",
  "help.q1": "ฉันจะหาคนอื่นได้อย่างไร?",
  "help.a1": "แตะปุ่มเขียนข้อความในแชท แล้วค้นหาด้วยชื่อ ชื่อผู้ใช้ หรือหมายเลขโทรศัพท์ คนนั้นจะปรากฏก็ต่อเมื่อมีบัญชี Parley เท่านั้น",
  "help.q2": "ฉันจะเริ่มกลุ่มได้อย่างไร?",
  "help.a2": "แตะปุ่มเขียนข้อความ เลือกกลุ่มใหม่ เลือกคน แล้วตั้งชื่อกลุ่ม",
  "help.q3": "ชุมชนคืออะไร?",
  "help.a3": "ชุมชนประกอบด้วยช่องประกาศที่มีเฉพาะผู้ดูแลเท่านั้นที่โพสต์ได้ และกลุ่มใดก็ตามที่สมาชิกเริ่มขึ้น เข้าร่วมชุมชนได้จากส่วนชุมชน",
  "help.q4": "การนัดเวลาโทรทำงานอย่างไร?",
  "help.q5": "การโทรกลุ่มทำงานอย่างไร?",
  "help.q6": "ฉันจะซ่อนแชทได้อย่างไร?",
  "help.a6": "เปิดหน้าข้อมูลของแชทแล้วเปิดการล็อกแชท แชทจะย้ายไปอยู่ในแชทที่ล็อกที่ด้านบนของแชท ซึ่งเปิดได้ด้วยรหัส PIN ของคุณ",
  "help.version": "Parley {version}",
  "home.pick": "เลือกหมวดเพื่อดูและเปลี่ยนการตั้งค่า",
  "chats.theme": "ธีมแชท",
  "wallpaper.plain": "พื้นเรียบ",
  "wallpaper.photo": "รูปของคุณ",
  "wallpaper.upload": "อัปโหลดรูปภาพ",
  "wallpaper.change": "เปลี่ยนรูปภาพ",
  "wallpaper.uploading": "กำลังอัปโหลดรูปภาพ…",
  "wallpaper.photoSet": "ตั้งรูปภาพเป็นธีมแชทแล้ว",
  "wallpaper.photoRemoved": "นำรูปภาพออกแล้ว",
  "wallpaper.remove": "นำรูปภาพออก",
  "privacy.seen": "ผู้อื่นเห็นอะไรบ้าง",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "ทุกคนบน Parley",
  "privacy.contactsSub": "คนที่คุณเคยแชทหรือโทรด้วย",
  "privacy.hiddenSub": "ซ่อนจากทุกคน",
  "privacy.noAddSub": "ไม่มีใครเพิ่มคุณได้",
  "privacy.photoNote": "คนที่ดูรูปโปรไฟล์ของคุณไม่ได้จะเห็นตัวอักษรย่อของคุณแทน",
  "privacy.blockedTitle": "ที่บล็อกไว้",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "หากต้องการบล็อกใคร ให้เปิดหน้าข้อมูลแชทของคนนั้น",
  "privacy.unblock": "เลิกบล็อก",
  "privacy.unblockName": "เลิกบล็อก {name}",
  "notify.style": "รูปแบบการแจ้งเตือน",
  "notify.reactions": "การตอบกลับ",
  "notify.reactionsSub": "เมื่อมีคนแสดงปฏิกิริยาต่อข้อความของคุณ",
  "chats.callLog": "ประวัติการโทร",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "เก็บประวัติการโทรไว้จนกว่าจะลบ",
  "chats.callLogOn": "บันทึกการโทรจะถูกลบหลังจาก {length}",
  "chats.fullQuality": "ส่งรูปภาพในคุณภาพเต็ม",
  "chats.fullQualitySub": "รูปภาพคงขนาดและรายละเอียดไว้",
  "appLock.title": "ล็อกแอป",
  "appLock.note": "ขอรหัส PIN เพื่อเปิด Parley บนอุปกรณ์นี้ นี่ไม่ใช่การล็อกโทรศัพท์ของคุณ รหัสนี้เก็บไว้เฉพาะในอุปกรณ์นี้และจะล็อกหน้าจอ แชทจะคงเดิม",
  "appLock.onSub": "เปิดอยู่ Parley จะขอรหัส PIN หลังจากคุณไม่ได้ใช้งานไประยะหนึ่ง",
  "appLock.offSub": "ปิดอยู่ Parley เปิดได้โดยไม่ต้องใช้รหัส PIN",
  "appLock.setTitle": "เปิดการล็อกแอป",
  "appLock.turnOn": "เปิด",
  "appLock.on": "การล็อกแอปเปิดอยู่",
  "appLock.off": "การล็อกแอปปิดอยู่",
  "appLock.change": "เปลี่ยนรหัส PIN",
  "appLock.changeSub": "เลือกรหัส PIN ใหม่สำหรับล็อกแอป",
  "appLock.changed": "เปลี่ยนรหัส PIN ของการล็อกแอปแล้ว",
  "appLock.turnOff": "ปิดการล็อกแอป",
  "appLock.offHint": "ใส่รหัส PIN ของการล็อกแอปเพื่อปิด",
  "appLock.after": "ล็อกหลังจาก",
  "appLock.now": "ทันที",
  "appLock.oneMinute": "ไม่ได้ใช้งาน 1 นาที",
  "appLock.fiveMinutes": "ไม่ได้ใช้งาน 5 นาที",
  "appLock.newPin": "รหัส PIN ใหม่",
  "appLock.newPinHint": "4 ถึง 6 หลัก",
  "appLock.again": "ใส่อีกครั้ง",
  "appLock.currentPin": "รหัส PIN ปัจจุบัน",
  "appLock.currentPinHint": "รหัส PIN ที่คุณใช้อยู่ตอนนี้",
  "appLock.enter": "ใส่รหัส PIN ของคุณ",
  "appLock.lockedHint": "4 ถึง 6 หลัก",
  "appLock.lockedTitle": "Parley ถูกล็อกอยู่",
  "appLock.lockedSub": "ใส่รหัส PIN ของการล็อกแอปเพื่อเปิด",
  "appLock.unlock": "ปลดล็อก",
  "clockOff": "นาฬิกาของอุปกรณ์คุณคลาดเคลื่อนไป {minutes} นาที เวลาในข้อความที่คุณส่งจึงอาจไม่ถูกต้อง เปิดการตั้งวันที่และเวลาอัตโนมัติในการตั้งค่าอุปกรณ์ของคุณ",
  "home.invite": "เชิญเพื่อน",
  "home.inviteSub": "ส่งลิงก์ Parley ให้ใครสักคน",
  "home.inviteText": "มาคุยกันบน Parley",
  "help.feedbackSub": "บอกทีมว่าอะไรใช้ได้ดีและอะไรยังใช้ไม่ได้",
  "help.privacy": "นโยบายความเป็นส่วนตัว",
  "help.privacySub": "Parley จัดการข้อมูลของคุณอย่างไร",
  "storage.sent": "ส่งแล้ว",
  "storage.received": "ได้รับแล้ว",
  "storage.mediaSent": "รูปภาพ วิดีโอ ข้อความเสียง และไฟล์ที่ส่ง",
  "storage.mediaReceived": "รูปภาพ วิดีโอ ข้อความเสียง และไฟล์ที่ได้รับ",
  "storage.lessData": "ใช้ข้อมูลน้อยลงสำหรับการโทร",
  "storage.lessDataOn": "คุณภาพต่ำลง ใช้ข้อมูลน้อยลง",
  "storage.lessDataOff": "คุณภาพเต็ม",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "การใช้เครือข่าย",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "ปกป้องที่อยู่ IP ในการโทร",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "อนุญาตเอฟเฟกต์กล้อง",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "สายจากคนที่ไม่รู้จัก",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "ให้ดังตามปกติ",
  "privacy.filterNeverSub": "สายจากทุกคนที่โทรหาคุณได้จะดังตามปกติ",
  "privacy.filterAsk": "ถามว่าโทรมาเรื่องอะไร",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "ชื่อและรูปของคุณ แชทที่จะนำเข้า และการแจ้งเตือน",
  "help.a4": "เปิดการโทรแล้วแตะนัดเวลา หรือแตะนัดเวลาในข้อมูลของใครสักคน เลือกคน วัน และเวลา Parley จะเตือนคุณก่อนห้านาที และการโทรจะเริ่มจากการ์ดของการโทรนั้นในส่วนกำลังจะมาถึง",
  "help.a5": "แตะปุ่มโทรในกลุ่ม การโทรด้วยเสียงหรือวิดีโอจะดังถึงทุกคนในกลุ่มที่ว่างอยู่ ส่วนแชทเสียงจะไม่ดังถึงใคร และคนอื่นๆ เข้าร่วมได้เมื่อต้องการ ทุกคนในกลุ่มเข้าร่วมการโทรที่กำลังดำเนินอยู่ได้จากแบนเนอร์ที่ด้านบนของแชท สูงสุด 16 คน",
  "locked.note": "การล็อกแชทจะซ่อนแชทจากหน้าจอของคุณ และการแจ้งเตือนจากแชทเหล่านั้นจะไม่แสดงชื่อหรือข้อความ แชทที่ล็อกถูกเข้ารหัสแบบ end-to-end เหมือนแชทอื่นๆ ทั้งหมด รหัส PIN เพียงซ่อนแชทไว้บนอุปกรณ์นี้เท่านั้น",
  "qr.open": "รหัส QR",
  "qr.title": "รหัส QR",
  "qr.mine": "รหัสของฉัน",
  "qr.scan": "สแกนรหัส",
  "qr.contact": "ผู้ติดต่อ Parley",
  "qr.codeLabel": "รหัส QR สำหรับส่งข้อความหา {name} บน Parley",
  "qr.private": "รหัส QR ของคุณเป็นส่วนตัว ทุกคนที่คุณแชร์ให้สามารถสแกนเพื่อส่งข้อความหาคุณได้ แม้ว่าคุณจะตั้งให้เฉพาะรายชื่อติดต่อส่งข้อความได้ก็ตาม",
  "qr.copyLink": "คัดลอกลิงก์",
  "qr.copied": "คัดลอกลิงก์แล้ว",
  "qr.shareText": "ส่งข้อความหา {name} บน Parley",
  "qr.reset": "รีเซ็ตรหัส QR",
  "qr.resetTitle": "รีเซ็ตรหัส QR ของคุณไหม?",
  "qr.resetBody": "รหัส QR และลิงก์ปัจจุบันของคุณจะใช้ไม่ได้อีก ทุกคนที่มีรหัสหรือลิงก์นั้นจะต้องใช้รหัสใหม่ของคุณ",
  "qr.resetAction": "รีเซ็ต",
  "qr.resetDone": "รีเซ็ตรหัส QR แล้ว",
  "qr.pointCamera": "หันกล้องไปที่รหัส QR ของ Parley",
  "qr.scanHint": "สแกนรหัส QR ของ Parley ของใครสักคนเพื่อดูว่าเป็นใครและส่งข้อความหาเขา",
  "qr.fromPhoto": "สแกนจากรูปภาพ",
  "qr.scanAgain": "สแกนอีกครั้ง",
  "qr.reading": "กำลังอ่านรูปภาพ…",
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
  "data.preparing": "กำลังเตรียมไฟล์ดาวน์โหลดของคุณ",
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

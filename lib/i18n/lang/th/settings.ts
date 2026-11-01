import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const th: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "ใครส่งข้อความหาคุณได้บ้าง",
  "privacy.messagesNote": "คนที่ส่งข้อความหาคุณไม่ได้จะถูกแจ้งเมื่อพยายามเริ่มแชท",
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
  "section.chatBackup": "การสำรองข้อมูลแชท",
  "chatBackup.row": "การสำรองข้อมูลแชท",
  "chatBackup.rowOff": "ปิด",
  "chatBackup.rowLast": "สำรองข้อมูลล่าสุด: {when}",
  "chatBackup.rowNone": "เปิดอยู่ ยังสำรองข้อมูลครั้งแรกไม่เสร็จ",
  "chatBackup.offTitle": "สำรองข้อมูลแชทของคุณ",
  "chatBackup.offBody": "ได้ข้อความกลับคืนมาหากโทรศัพท์หายหรือเปลี่ยนเครื่อง โดยไม่ต้องใช้อุปกรณ์อื่น มีเพียงคีย์กู้คืนหรือพาสคีย์ของคุณเท่านั้นที่เปิดข้อมูลสำรองได้ Parley เปิดไม่ได้",
  "chatBackup.turnOn": "เปิดการสำรองข้อมูล",
  "chatBackup.onTitle": "แชทของคุณสำรองข้อมูลแล้ว",
  "chatBackup.noneYetTitle": "เปิดการสำรองข้อมูลอยู่",
  "chatBackup.noneYet": "ยังสำรองข้อมูลครั้งแรกไม่เสร็จ",
  "chatBackup.lastBackup": "สำรองข้อมูลล่าสุด",
  "chatBackup.size": "ขนาด",
  "chatBackup.when": "{day} เวลา {time}",
  "chatBackup.madeHere": "สำรองจากอุปกรณ์นี้",
  "chatBackup.madeOn": "สำรองจาก {device}",
  "chatBackup.otherDevice": "{device} เป็นผู้สำรองข้อมูลของคุณ สำรองข้อมูลตอนนี้เพื่อให้อุปกรณ์นี้สำรองแทน",
  "chatBackup.deviceGone": "อุปกรณ์ที่สำรองข้อมูลของคุณออกจากระบบแล้ว สำรองข้อมูลตอนนี้เพื่อทำต่อจากอุปกรณ์นี้",
  "chatBackup.olderOnServer": "เซิร์ฟเวอร์ของ Parley แสดงข้อมูลสำรองที่เก่ากว่าครั้งล่าสุดที่อุปกรณ์นี้สร้างไว้ จึงถึงเวลาสำรองข้อมูลใหม่แล้ว",
  "chatBackup.backUpNow": "สำรองข้อมูลตอนนี้",
  "chatBackup.preparing": "กำลังเข้ารหัสข้อความของคุณ…",
  "chatBackup.backingUp": "กำลังสำรองข้อมูล… {percent}",
  "chatBackup.sent": "ส่งแล้ว {size} เข้ารหัสแบบ end-to-end",
  "chatBackup.finishing": "กำลังจะเสร็จ…",
  "chatBackup.doneToast": "สำรองข้อมูลแชทของคุณแล้ว",
  "chatBackup.settings": "สำรองข้อมูล",
  "chatBackup.frequency": "สำรองข้อมูลอัตโนมัติ",
  "chatBackup.daily": "ทุกวัน",
  "chatBackup.dailySub": "วันละครั้ง ขณะที่ Parley เปิดอยู่",
  "chatBackup.weekly": "ทุกสัปดาห์",
  "chatBackup.weeklySub": "สัปดาห์ละครั้ง ขณะที่ Parley เปิดอยู่",
  "chatBackup.monthly": "ทุกเดือน",
  "chatBackup.monthlySub": "เดือนละครั้ง ขณะที่ Parley เปิดอยู่",
  "chatBackup.off": "ปิด",
  "chatBackup.offSub": "เฉพาะเมื่อคุณแตะ สำรองข้อมูลตอนนี้",
  "chatBackup.videos": "รวมวิดีโอ",
  "chatBackup.videosOn": "เล่นวิดีโอได้บนโทรศัพท์เครื่องใหม่",
  "chatBackup.videosOff": "วิดีโอจะยังล็อกอยู่บนโทรศัพท์เครื่องใหม่",
  "chatBackup.wifi": "สำรองข้อมูลผ่าน Wi-Fi เท่านั้น",
  "chatBackup.wifiOn": "การสำรองข้อมูลอัตโนมัติจะรอจนกว่าจะมี Wi-Fi",
  "chatBackup.wifiOff": "การสำรองข้อมูลอัตโนมัติใช้ข้อมูลมือถือด้วย",
  "chatBackup.settingsNote": "ข้อมูลสำรองมีข้อความตัวอักษรของคุณและคีย์สำหรับรูปภาพ วิดีโอ และเอกสาร ส่วนไฟล์จริงจะอยู่บนเซิร์ฟเวอร์ของ Parley ในรูปแบบเข้ารหัส ข้อมูลสำรองจึงมีขนาดเล็ก",
  "chatBackup.protection": "การเข้ารหัสแบบ end-to-end",
  "chatBackup.byKey": "ป้องกันด้วยคีย์กู้คืน",
  "chatBackup.byKeySub": "คีย์ 64 หลักของคุณใช้เปิดข้อมูลสำรอง",
  "chatBackup.byPasskey": "ป้องกันด้วยพาสคีย์",
  "chatBackup.byPasskeySub": "ลายนิ้วมือ ใบหน้า หรือการล็อกหน้าจอของคุณใช้เปิดข้อมูลสำรอง",
  "chatBackup.protectionNote": "Parley เปิดข้อมูลสำรองของคุณหรือรีเซ็ตคีย์ไม่ได้ หากไม่มีคีย์หรือพาสคีย์ จะกู้คืนข้อมูลสำรองไม่ได้",
  "chatBackup.changeTitle": "เปลี่ยนการป้องกัน",
  "chatBackup.changeKey": "เปลี่ยนคีย์กู้คืน",
  "chatBackup.changeKeySub": "รับคีย์ใหม่ คีย์เดิมจะใช้ไม่ได้อีก",
  "chatBackup.usePasskey": "ใช้พาสคีย์แทน",
  "chatBackup.usePasskeySub": "ปลดล็อกด้วยลายนิ้วมือ ใบหน้า หรือการล็อกหน้าจอ",
  "chatBackup.useKey": "ใช้คีย์กู้คืนแทน",
  "chatBackup.useKeySub": "คีย์ 64 หลักที่ใช้ได้กับโทรศัพท์ทุกเครื่อง",
  "chatBackup.changeNote": "ข้อมูลสำรองของคุณจะถูกเข้ารหัสใหม่ทันที การป้องกันแบบเดิมจะใช้ไม่ได้เมื่อเสร็จแล้ว",
  "chatBackup.restoreRow": "กู้คืนจากข้อมูลสำรอง",
  "chatBackup.restoreRowSub": "นำข้อความจากข้อมูลสำรองของคุณกลับมาบนอุปกรณ์นี้",
  "chatBackup.fileGroup": "ไฟล์สำรอง",
  "chatBackup.fileRow": "ไฟล์สำรอง",
  "chatBackup.turnOff": "ปิดการสำรองข้อมูล",
  "chatBackup.turnOffSub": "ลบข้อมูลสำรองของคุณออกจากเซิร์ฟเวอร์ของ Parley",
  "chatBackup.turnOffTitle": "ปิดการสำรองข้อมูลแชทไหม",
  "chatBackup.turnOffBody": "ข้อมูลสำรองของคุณจะถูกลบออกจากเซิร์ฟเวอร์ของ Parley ทันที ข้อความบนอุปกรณ์ของคุณจะยังอยู่",
  "chatBackup.turnOffAction": "ปิด",
  "chatBackup.turnedOff": "ปิดการสำรองข้อมูลแชทแล้ว ข้อมูลสำรองของคุณถูกลบแล้ว",
  "chatBackup.protectTitle": "ป้องกันข้อมูลสำรองของคุณ",
  "chatBackup.protectBody": "เลือกสิ่งที่ใช้เปิดข้อมูลสำรองของคุณ Parley เปิดข้อมูลสำรองหรือรีเซ็ตให้คุณไม่ได้",
  "chatBackup.passkeyOption": "พาสคีย์",
  "chatBackup.passkeyOptionSub": "ลายนิ้วมือ ใบหน้า หรือการล็อกหน้าจอของคุณ เหมาะที่สุดเมื่อพาสคีย์ของคุณย้ายตามไปกับโทรศัพท์เครื่องใหม่",
  "chatBackup.passkeyNo": "เบราว์เซอร์นี้ล็อกข้อมูลสำรองด้วยพาสคีย์ไม่ได้",
  "chatBackup.keyOption": "คีย์กู้คืน 64 หลัก",
  "chatBackup.keyOptionSub": "จดไว้หรือเก็บในตัวจัดการรหัสผ่าน ใช้ได้กับโทรศัพท์ทุกเครื่อง",
  "chatBackup.recommended": "แนะนำ",
  "chatBackup.continue": "ดำเนินการต่อ",
  "chatBackup.keyTitle": "คีย์กู้คืนของคุณ",
  "chatBackup.keyBody": "จดไว้หรือบันทึกไว้ในที่ปลอดภัย แยกจากโทรศัพท์เครื่องนี้ คุณจะต้องใช้คีย์นี้เพื่อกู้คืนแชท และ Parley แสดงให้ดูอีกไม่ได้",
  "chatBackup.keyAria": "คีย์กู้คืน 16 กลุ่ม กลุ่มละ 4 หลัก",
  "chatBackup.copy": "คัดลอก",
  "chatBackup.copied": "คัดลอกคีย์แล้ว วางไว้ในที่ปลอดภัย",
  "chatBackup.download": "บันทึกเป็นไฟล์",
  "chatBackup.saved": "ฉันบันทึกไว้แล้ว",
  "chatBackup.group": "กลุ่มที่ {n}",
  "chatBackup.groupDigits": "กลุ่มที่ {n}: {digits}",
  "chatBackup.confirmTitle": "ยืนยันคีย์ของคุณ",
  "chatBackup.confirmBody": "พิมพ์กลุ่มที่ {a} และ {b} ของคีย์กู้คืนของคุณ เพื่อให้แน่ใจว่าคุณมีคีย์นี้",
  "chatBackup.confirmWrong": "ไม่ตรงกับคีย์ของคุณ ตรวจสอบสองกลุ่มนั้นแล้วลองอีกครั้ง",
  "chatBackup.showAgain": "แสดงคีย์",
  "chatBackup.confirm": "เปิดการสำรองข้อมูล",
  "chatBackup.confirmChange": "ใช้คีย์ใหม่",
  "chatBackup.passkeyWaiting": "ใช้พาสคีย์ของคุณเพื่อล็อกข้อมูลสำรอง…",
  "chatBackup.passkeyName": "การสำรองข้อมูลแชท",
  "chatBackup.keyFileTitle": "การสำรองข้อมูลแชท Parley: คีย์กู้คืนสำหรับ @{handle}",
  "chatBackup.keyFileNote": "เก็บไว้ในที่ปลอดภัย แยกจากโทรศัพท์ของคุณ คีย์นี้ใช้เปิดข้อมูลสำรองแชทของคุณ และ Parley รีเซ็ตให้ไม่ได้",
  "chatBackup.restoreTitle": "กู้คืนแชทของคุณ",
  "chatBackup.restoreFrom": "ข้อมูลสำรองเมื่อ {when}",
  "chatBackup.restoreSize": "{size} สำรองจาก {device}",
  "chatBackup.restoreBody": "กรอกคีย์กู้คืนที่คุณบันทึกไว้ตอนเปิดการสำรองข้อมูล",
  "chatBackup.restorePasskeyBody": "ข้อมูลสำรองนี้ล็อกด้วยพาสคีย์ ใช้พาสคีย์เพื่อกู้คืนแชทของคุณ",
  "chatBackup.keyLabel": "คีย์กู้คืน",
  "chatBackup.keyPlaceholder": "64 หลัก",
  "chatBackup.keyCount": "{count} จาก 64 หลัก",
  "chatBackup.restore": "กู้คืน",
  "chatBackup.restorePasskey": "กู้คืนด้วยพาสคีย์",
  "chatBackup.notNow": "ไว้ทีหลัง",
  "chatBackup.checking": "กำลังตรวจสอบคีย์ของคุณ…",
  "chatBackup.downloading": "{got} จาก {total}",
  "chatBackup.restoring": "กำลังกู้คืน… {percent}",
  "chatBackup.restoredTitle": "กู้คืนแชทแล้ว",
  "chatBackup.restored_one": "กู้คืนข้อความ {count} ข้อความจากข้อมูลสำรองของคุณแล้ว",
  "chatBackup.restored_other": "กู้คืนข้อความ {count} ข้อความจากข้อมูลสำรองของคุณแล้ว",
  "chatBackup.restoredNone": "ทุกอย่างในข้อมูลสำรองของคุณอยู่บนอุปกรณ์นี้อยู่แล้ว",
  "chatBackup.restoredNote": "ข้อความที่เข้ามาหลังจาก {when} จะแสดง “กำลังรอข้อความนี้” จนกว่าคุณจะแตะ ขออีกครั้ง เพื่อให้โทรศัพท์ของผู้ส่งส่งข้อความนั้นมาอีกครั้ง",
  "chatBackup.close": "เสร็จแล้ว",
  "chatBackup.unlockTitle": "สำรองข้อมูลจากอุปกรณ์นี้",
  "chatBackup.unlockBody": "กรอกคีย์กู้คืนของคุณหนึ่งครั้ง เพื่อให้อุปกรณ์นี้สำรองข้อมูลของคุณได้",
  "chatBackup.unlockPasskeyBody": "ใช้พาสคีย์ของคุณหนึ่งครั้ง เพื่อให้อุปกรณ์นี้สำรองข้อมูลของคุณได้",
  "chatBackup.unlock": "ดำเนินการต่อ",
  "chatBackup.unlockPasskey": "ใช้พาสคีย์",
  "chatBackup.offerOther": "คุณยังอนุมัติอุปกรณ์นี้ได้บนโทรศัพท์หรือคอมพิวเตอร์ที่เข้าสู่ระบบอยู่",
  "back": "กลับไปที่การตั้งค่า",
  "title": "การตั้งค่า",
  "section.account": "บัญชี",
  "section.privacy": "ความเป็นส่วนตัว",
  "section.devices": "อุปกรณ์ที่เชื่อมต่อ",
  "section.chats": "แชท",
  "section.notifications": "การแจ้งเตือน",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "เพิ่มคีย์นี้ในแอปยืนยันตัวตน แล้วกรอกรหัสหกหลักที่แอปแสดง",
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
  "privacy.lastSeenNote": "การเลือก ไม่มีใคร จะซ่อนเวลาออนไลน์ล่าสุดของคนอื่นจากคุณด้วย",
  "privacy.photo": "รูปโปรไฟล์",
  "privacy.photoQuestion": "ใครเห็นรูปโปรไฟล์ของคุณได้บ้าง",
  "privacy.about": "เกี่ยวกับ",
  "privacy.aboutQuestion": "ใครเห็นข้อความเกี่ยวกับคุณได้บ้าง",
  "privacy.groups": "กลุ่ม",
  "privacy.groupsQuestion": "ใครเพิ่มคุณเข้ากลุ่มได้บ้าง",
  "privacy.groupsNote": "คนที่เพิ่มคุณเข้ากลุ่มไม่ได้ จะส่งลิงก์ให้คุณเข้าร่วมแทนได้",
  "privacy.calls": "การโทร",
  "privacy.callFiltering": "สายจากคนที่ไม่รู้จัก",
  "privacy.callFilteringNote": "การโทรจากรายชื่อติดต่อของคุณจะดังเสมอ",
  "privacy.filterNever": "ให้ดังตามปกติ",
  "privacy.filterNeverSub": "สายจากทุกคนที่โทรหาคุณได้จะดังตามปกติ",
  "privacy.filterAsk": "ถามว่าโทรมาเรื่องอะไร",
  "privacy.filterAskSub": "เขาจะบอกว่าตัวเองเป็นใครและโทรมาทำไม ก่อนที่สายจะดัง",
  "privacy.silenceCalls": "ปิดเสียงสายจากผู้ที่ไม่รู้จัก",
  "privacy.silenceCallsSub": "สายจะไม่ดังและแสดงเป็นสายที่ไม่ได้รับ",
  "privacy.protectIp": "ปกป้องที่อยู่ IP ในการโทร",
  "privacy.protectIpSub": "การโทรผ่านรีเลย์ของ Parley จึงซ่อนที่อยู่ IP ของคุณไว้",
  "privacy.cameraEffects": "อนุญาตเอฟเฟกต์กล้อง",
  "privacy.cameraEffectsSub": "ฟิลเตอร์และพื้นหลังในการโทรวิดีโอ",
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
  "chats.timerNote": "แต่ละแชทเปลี่ยนตัวตั้งเวลาของตัวเองได้จากหน้าข้อมูลของแชท",
  "chats.archive": "เก็บถาวร",
  "chats.keepArchived": "เก็บแชทที่เก็บถาวรไว้",
  "chats.keepArchivedOn": "ข้อความใหม่จะไม่นำแชทออกจากการเก็บถาวร",
  "chats.keepArchivedOff": "ข้อความใหม่จะนำแชทกลับมา",
  "chats.showUpdates": "แสดงอัปเดต",
  "chats.showUpdatesOn": "อัปเดตจะปรากฏในรายการแชทของคุณ",
  "chats.showUpdatesOff": "อัปเดตถูกซ่อนจากรายการแชทของคุณ",
  "chats.links": "ลิงก์",
  "chats.linkPreviews": "ตัวอย่างลิงก์",
  "chats.linkPreviewsOn": "การ์ดสำหรับลิงก์เว็บในแชท",
  "chats.linkPreviewsOff": "ไม่มีการ์ด และไม่ดึงข้อมูลลิงก์ที่คุณส่ง",
  "chats.voiceTranscripts": "ถอดข้อความจากข้อความเสียง",
  "chats.voiceTranscriptsOn": "ข้อความเสียงจะมีข้อความที่เขียนไว้ส่งไปพร้อมกัน",
  "chats.voiceTranscriptsOff": "ข้อความเสียงจะส่งโดยไม่มีข้อความที่เขียนไว้",
  "chats.voiceTranscriptsNote": "Chrome และ Edge ส่งเสียงไปยังบริการแปลงเสียงของตน เบราว์เซอร์อื่นไม่ส่งข้อความใดๆ",
  "chats.linkPreviewsNote": "เซิร์ฟเวอร์ของ Parley ดึงข้อมูลจากแต่ละลิงก์หนึ่งครั้งเพื่อสร้างการ์ด",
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
  "locked.note": "การล็อกแชทจะซ่อนแชทจากหน้าจอของคุณ และการแจ้งเตือนจากแชทเหล่านั้นจะไม่แสดงชื่อหรือข้อความ แชทที่ล็อกถูกเข้ารหัสแบบ end-to-end เหมือนแชทอื่นๆ ทั้งหมด รหัส PIN เพียงซ่อนแชทไว้บนอุปกรณ์นี้เท่านั้น",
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
  "notify.testAlert": "ส่งการแจ้งเตือนทดสอบ",
  "notify.testAlertSub": "จะส่งไปยังอุปกรณ์ของคุณทุกเครื่อง",
  "notify.testAlertOff": "เปิดการแจ้งเตือนด้านบนก่อน",
  "notify.testAlertSend": "ส่ง",
  "notify.testSent": "ส่งการแจ้งเตือนทดสอบแล้ว ควรได้รับภายในไม่กี่วินาที",
  "notify.testNone": "ยังไม่มีอุปกรณ์ที่ตั้งค่าการแจ้งเตือน",
  "notify.testBody": "การแจ้งเตือนทำงานบนอุปกรณ์นี้แล้ว",
  "notify.blocked": "ถูกบล็อกในการตั้งค่าไซต์ของเบราว์เซอร์",
  "notify.closedUnsupported": "เบราว์เซอร์นี้แสดงการแจ้งเตือนเมื่อปิด Parley อยู่ไม่ได้",
  "notify.messages": "ข้อความ",
  "notify.messagesSub": "ข้อความใหม่ในแชทแบบตัวต่อตัว",
  "notify.groups": "กลุ่ม",
  "notify.groupsSub": "ข้อความใหม่ในกลุ่มและประกาศ",
  "notify.calls": "การโทร",
  "notify.callsSub": "สายโทรเสียงและวิดีโอที่เข้ามา",
  "clockOff": "นาฬิกาของอุปกรณ์คุณคลาดเคลื่อนไป {minutes} นาที เวลาในข้อความที่คุณส่งจึงอาจไม่ถูกต้อง เปิดการตั้งวันที่และเวลาอัตโนมัติในการตั้งค่าอุปกรณ์ของคุณ",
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
  "appLock.biometric": "ปลดล็อกด้วยลายนิ้วมือหรือใบหน้า",
  "appLock.useBiometric": "ใช้ลายนิ้วมือหรือใบหน้า",
  "appLock.biometricReason": "ปลดล็อก Parley",
  "import.media.clear": "ล้างสื่อ",
  "import.media.clearTitle": "ลบสื่อออกจากอุปกรณ์ทั้งหมดของคุณไหม",
  "import.media.clearText": "รูปภาพ วิดีโอ และไฟล์ในแชตนี้จะถูกลบออกจากอุปกรณ์ทั้งหมดของคุณ ข้อความจะยังคงอยู่",
  "import.media.clearConfirm": "ล้างสื่อ",
  "import.media.cleared": "ลบสื่อแล้ว",
  "chats.callLog": "ประวัติการโทร",
  "chats.fullQuality": "ส่งรูปภาพในคุณภาพเต็ม",
  "chats.fullQualitySub": "รูปภาพคงขนาดและรายละเอียดไว้",
  "chats.callLogOff": "เก็บประวัติการโทรไว้จนกว่าจะลบ",
  "chats.callLogOn": "บันทึกการโทรจะถูกลบหลังจาก {length}",
  "chats.callLogNote": "การโทรที่เก่ากว่านั้นจะถูกลบโดยอัตโนมัติ",
  "notify.reactions": "การตอบกลับ",
  "notify.reactionsSub": "เมื่อมีคนแสดงปฏิกิริยาต่อข้อความของคุณ",
  "notify.previews": "แสดงตัวอย่าง",
  "notify.previewsSub": "แสดงเนื้อหาของข้อความใหม่ในการแจ้งเตือน",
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
  "tone.silent": "เงียบ",
  "tone.silentHint": "ไม่มีเสียง",
  "storage.saved": "บันทึกไว้สำหรับบัญชีของคุณ",
  "storage.chats": "แชท",
  "storage.texts": "ข้อความตัวอักษร",
  "storage.media": "รูปภาพ ข้อความเสียง และสติกเกอร์",
  "storage.documents": "เอกสาร",
  "storage.none": "ไม่มี",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "สถานะ",
  "storage.statusesValue": "ของคุณ {mine} · จากคนอื่น {others}",
  "storage.calls": "รายการประวัติการโทร",
  "storage.note": "แชทอยู่บนเซิร์ฟเวอร์ของ Parley ดังนั้นทุกอุปกรณ์ที่คุณเข้าสู่ระบบจะแสดงแชทเหล่านั้น",
  "storage.sent": "ส่งแล้ว",
  "storage.received": "ได้รับแล้ว",
  "storage.mediaSent": "รูปภาพ วิดีโอ ข้อความเสียง และไฟล์ที่ส่ง",
  "storage.mediaReceived": "รูปภาพ วิดีโอ ข้อความเสียง และไฟล์ที่ได้รับ",
  "storage.lessData": "ใช้ข้อมูลน้อยลงสำหรับการโทร",
  "storage.lessDataOn": "คุณภาพต่ำลง ใช้ข้อมูลน้อยลง",
  "storage.lessDataOff": "คุณภาพเต็ม",
  "storage.lessDataNote": "ลดคุณภาพการโทรเพื่อให้การโทรใช้ข้อมูลมือถือน้อยลง",
  "storage.usage": "การใช้เครือข่าย",
  "storage.usageNote": "นับตั้งแต่ {date} ไม่รวมการโทร",
  "storage.resetUsage": "รีเซ็ตสถิติ",
  "storage.power": "โหมดประหยัดพลังงาน",
  "storage.powerOff": "ปิด",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "อัตโนมัติ",
  "storage.powerNote": "หยุดการเคลื่อนไหวและรูปภาพส่วนใหญ่เพื่อให้ Parley ใช้แบตเตอรี่น้อยลง",
  "storage.powerAutoNote": "เปิดเองเมื่อแบตเตอรี่ต่ำกว่า {percent} และไม่ได้ชาร์จ",
  "storage.powerAutoNow": "เปิดอยู่ตอนนี้: แบตเตอรี่เหลือ {percent}",
  "storage.powerAutoUnknown": "เบราว์เซอร์นี้ไม่บอกระดับแบตเตอรี่ อัตโนมัติจึงปิดอยู่ที่นี่",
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
  "help.setupSub": "ชื่อและรูปของคุณ แชทที่จะนำเข้า และการแจ้งเตือน",
  "help.shortcutsSub": "การค้นหา แชทใหม่ ที่เก็บถาวร และการส่งข้อความ",
  "help.questions": "คำถามที่พบบ่อย",
  "help.q1": "ฉันจะหาคนอื่นได้อย่างไร?",
  "help.a1": "แตะปุ่มเขียนข้อความในแชท แล้วค้นหาด้วยชื่อ ชื่อผู้ใช้ หรือหมายเลขโทรศัพท์ คนนั้นจะปรากฏก็ต่อเมื่อมีบัญชี Parley เท่านั้น",
  "help.q2": "ฉันจะเริ่มกลุ่มได้อย่างไร?",
  "help.a2": "แตะปุ่มเขียนข้อความ เลือกกลุ่มใหม่ เลือกคน แล้วตั้งชื่อกลุ่ม",
  "help.q3": "ชุมชนคืออะไร?",
  "help.a3": "ชุมชนประกอบด้วยช่องประกาศที่มีเฉพาะผู้ดูแลเท่านั้นที่โพสต์ได้ และกลุ่มใดก็ตามที่สมาชิกเริ่มขึ้น เข้าร่วมชุมชนได้จากส่วนชุมชน",
  "help.q4": "การนัดเวลาโทรทำงานอย่างไร?",
  "help.a4": "เปิดการโทรแล้วแตะนัดเวลา หรือแตะนัดเวลาในข้อมูลของใครสักคน เลือกคน วัน และเวลา Parley จะเตือนคุณก่อนห้านาที และการโทรจะเริ่มจากการ์ดของการโทรนั้นในส่วนกำลังจะมาถึง",
  "help.q5": "การโทรกลุ่มทำงานอย่างไร?",
  "help.a5": "แตะปุ่มโทรในกลุ่ม การโทรด้วยเสียงหรือวิดีโอจะดังถึงทุกคนในกลุ่มที่ว่างอยู่ ส่วนแชทเสียงจะไม่ดังถึงใคร และคนอื่นๆ เข้าร่วมได้เมื่อต้องการ ทุกคนในกลุ่มเข้าร่วมการโทรที่กำลังดำเนินอยู่ได้จากแบนเนอร์ที่ด้านบนของแชท สูงสุด 64 คน",
  "help.q6": "ฉันจะซ่อนแชทได้อย่างไร?",
  "help.a6": "เปิดหน้าข้อมูลของแชทแล้วเปิดการล็อกแชท แชทจะย้ายไปอยู่ในแชทที่ล็อกที่ด้านบนของแชท ซึ่งเปิดได้ด้วยรหัส PIN ของคุณ",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "รายชื่อติดต่อของฉันคือคนที่คุณเคยแชทหรือโทรด้วย",
  "privacy.everyoneSub": "ทุกคนบน Parley",
  "privacy.contactsSub": "คนที่คุณเคยแชทหรือโทรด้วย",
  "privacy.hiddenSub": "ซ่อนจากทุกคน",
  "privacy.noAddSub": "ไม่มีใครเพิ่มคุณได้",
  "privacy.photoNote": "คนที่ดูรูปโปรไฟล์ของคุณไม่ได้จะเห็นตัวอักษรย่อของคุณแทน",
  "privacy.blockedTitle": "ที่บล็อกไว้",
  "privacy.blockedNote": "คนที่ถูกบล็อกจะส่งข้อความ โทร หรือดูโปรไฟล์ของคุณไม่ได้",
  "privacy.howToBlock": "หากต้องการบล็อกใคร ให้เปิดหน้าข้อมูลแชทของคนนั้น",
  "privacy.unblock": "เลิกบล็อก",
  "privacy.unblockName": "เลิกบล็อก {name}",
  "notify.style": "รูปแบบการแจ้งเตือน",
  "home.invite": "เชิญเพื่อน",
  "home.inviteSub": "ส่งลิงก์ Parley ให้ใครสักคน",
  "home.inviteText": "มาคุยกันบน Parley",
  "help.feedbackSub": "บอกทีมว่าอะไรใช้ได้ดีและอะไรยังใช้ไม่ได้",
  "help.privacy": "นโยบายความเป็นส่วนตัว",
  "help.privacySub": "Parley จัดการข้อมูลของคุณอย่างไร",
  "section.manageStorage": "จัดการพื้นที่เก็บข้อมูล",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "เมื่อปิด รูปภาพจะถูกทำให้เล็กลงก่อนส่ง",
  "storage.device": "บนอุปกรณ์นี้",
  "storage.manage": "จัดการพื้นที่เก็บข้อมูล",
  "storage.manageSub": "สื่อบนอุปกรณ์นี้ {size}",
  "storage.manageSubNone": "ยังไม่มีสื่อที่เก็บไว้บนอุปกรณ์นี้",
  "storage.network": "เครือข่าย",
  "autoDownload.title": "ดาวน์โหลดสื่ออัตโนมัติ",
  "autoDownload.mobile": "เมื่อใช้ข้อมูลมือถือ",
  "autoDownload.wifi": "เมื่อเชื่อมต่อ Wi-Fi",
  "autoDownload.none": "ไม่มีสื่อ",
  "autoDownload.all": "สื่อทั้งหมด",
  "autoDownload.photos": "รูปภาพ",
  "autoDownload.audio": "เสียง",
  "autoDownload.videos": "วิดีโอ",
  "autoDownload.documents": "เอกสาร",
  "autoDownload.audioSub": "ข้อความเสียงและไฟล์เสียง",
  "autoDownload.documentsSub": "เก็บไว้บนอุปกรณ์นี้ จึงเปิดได้ทันที",
  "autoDownload.note": "สื่อของคุณเองจะแสดงเสมอ คอมพิวเตอร์ถือว่าใช้ Wi-Fi เสมอ",
  "autoDownload.sheetNote": "สิ่งที่ติ๊กไว้จะดาวน์โหลดเองบนเครือข่ายนี้ ส่วนอื่นๆ จะรอให้แตะ",
  "quality.title": "คุณภาพการอัปโหลดสื่อ",
  "quality.row": "รูปภาพและวิดีโอ",
  "quality.standard": "คุณภาพมาตรฐาน",
  "quality.standardSub": "เล็กกว่าและส่งเร็วกว่า เหมาะที่สุดเมื่อใช้ข้อมูลมือถือ",
  "quality.hd": "คุณภาพ HD",
  "quality.hdSub": "คมชัดกว่า และใหญ่กว่าประมาณสี่เท่า",
  "quality.note": "รูปภาพและวิดีโอแต่ละรายการยังเลือกอีกแบบได้ แตะ HD ก่อนส่ง",
  "manage.onDevice": "สื่อบนอุปกรณ์นี้",
  "manage.legendMedia": "สื่อ",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "พื้นที่เก็บข้อมูลที่เบราว์เซอร์นี้ให้ Parley: สื่อ {media} ข้อมูลอื่น {other} ว่าง {free}",
  "manage.honest": "การลบที่นี่ทำให้มีพื้นที่ว่างเฉพาะบนอุปกรณ์นี้เท่านั้น ไฟล์จะดาวน์โหลดอีกครั้งเมื่อคุณเปิด",
  "manage.review": "ตรวจสอบและลบรายการ",
  "manage.large": "ใหญ่กว่า 5 MB",
  "manage.chats": "แชท",
  "manage.statuses": "อัปเดตสถานะ",
  "manage.other": "Other media",
  "manage.otherSub": "จากแชทที่เบราว์เซอร์นี้ไม่ได้เปิดเมื่อเร็วๆ นี้",
  "manage.count_one": "{count} ไฟล์ · {size}",
  "manage.count_other": "{count} ไฟล์ · {size}",
  "manage.files_one": "{count} ไฟล์",
  "manage.files_other": "{count} ไฟล์",
  "manage.emptyTitle": "ยังไม่มีอะไรเก็บไว้ที่นี่",
  "manage.emptyText": "สื่อที่คุณเปิดจะถูกเก็บไว้บนอุปกรณ์นี้ จึงไม่ต้องดาวน์โหลดซ้ำ",
  "manage.sort": "เรียงลำดับ",
  "manage.largest": "ใหญ่ที่สุด",
  "manage.newest": "ใหม่ที่สุด",
  "manage.selectAll": "เลือกทั้งหมด",
  "manage.selectNone": "ไม่เลือกเลย",
  "manage.selected_one": "เลือกแล้ว {count} · {size}",
  "manage.selected_other": "เลือกแล้ว {count} · {size}",
  "manage.delete": "ลบจากอุปกรณ์นี้",
  "manage.deleteTitle_one": "ลบ {count} ไฟล์จากอุปกรณ์นี้ไหม",
  "manage.deleteTitle_other": "ลบ {count} ไฟล์จากอุปกรณ์นี้ไหม",
  "manage.deleteBody": "ไฟล์ยังอยู่ในแชท และจะดาวน์โหลดอีกครั้งจากเซิร์ฟเวอร์ของ Parley เมื่อคุณเปิด",
  "manage.freeUp": "เพิ่มพื้นที่ว่าง",
  "manage.freeUpTitle": "เพิ่มพื้นที่ว่าง {size} ไหม",
  "manage.freeUpBody": "ข้อความจะยังอยู่ รูปภาพ วิดีโอ ข้อความเสียง และเอกสารของแชทนี้จะออกจากอุปกรณ์นี้ และดาวน์โหลดอีกครั้งเมื่อคุณเปิด",
  "manage.freed": "เพิ่มพื้นที่ว่างแล้ว {size}",
  "manage.pick": "เลือก {name}",
  "manage.chatEmpty": "ไม่มีสื่อจากแชทนี้บนอุปกรณ์นี้",
  "manage.back": "กลับไปที่จัดการพื้นที่เก็บข้อมูล",
  "manage.file": "ไฟล์",
  "section.payments": "การชำระเงิน",
  "home.paymentsSub": "UPI ID ของคุณสำหรับคำขอชำระเงิน",
  "payments.yourId": "UPI ID ของคุณ",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "กรอก UPI ID เช่น name@bank",
  "payments.nameLabel": "ชื่อที่ผู้จ่ายเงินเห็น",
  "payments.sealedNote": "เข้ารหัสไว้สำหรับอุปกรณ์ของคุณเอง คนอื่นจะเห็นเฉพาะบนการ์ดชำระเงินที่คุณส่งให้",
  "payments.saved": "บันทึก UPI ID แล้ว",
  "payments.cantSave": "อุปกรณ์นี้ยังบันทึกไม่ได้ เปิด Parley บนอุปกรณ์อื่นของคุณเครื่องใดเครื่องหนึ่ง แล้วลองอีกครั้ง",
  "payments.emptyTitle": "เพิ่ม UPI ID ของคุณ",
  "payments.emptyBody": "เพื่อให้ผู้อื่นจ่ายเงินให้คุณจากคำขอชำระเงินได้ในแอป UPI ของตัวเอง ข้อมูลนี้เข้ารหัสไว้สำหรับอุปกรณ์ของคุณ คนอื่นจะเห็นเฉพาะบนการ์ดที่คุณส่งให้",
  "payments.add": "เพิ่ม UPI ID",
  "payments.change": "เปลี่ยน UPI ID",
  "payments.shownAs": "แสดงเป็น {name}",
  "payments.idNote": "คำขอชำระเงินที่คุณส่งจะมี UPI ID นี้ฝังอยู่ในการ์ดแบบเข้ารหัส",
  "payments.showQr": "แสดง QR UPI ของฉัน",
  "payments.showQrSub": "รหัสที่ใครก็สแกนเพื่อจ่ายเงินให้คุณได้",
  "payments.qrLabel": "รหัส QR UPI สำหรับจ่ายเงินให้ {name}",
  "payments.qrScan": "สแกนด้วยแอป UPI ใดก็ได้เพื่อจ่ายเงิน",
  "payments.remove": "ลบ UPI ID",
  "payments.removeTitle": "ลบ UPI ID ของคุณไหม",
  "payments.removeBody": "จะถูกลบออกจากอุปกรณ์ทั้งหมดของคุณ การ์ดที่ส่งไปแล้วจะยังมี UPI ID ที่ฝังอยู่",
  "payments.lockedTitle": "บันทึกไว้บนอุปกรณ์อื่นของคุณ",
  "payments.lockedSub": "เข้ารหัสไว้เพื่อให้เฉพาะอุปกรณ์ของคุณอ่านได้",
  "payments.lockedNote": "จะแสดงที่นี่เมื่ออุปกรณ์อื่นของคุณที่เปิด Parley อยู่ส่งคีย์มาให้เครื่องนี้",
  "payments.lockedForm": "UPI ID ที่คุณบันทึกไว้ถูกเข้ารหัสสำหรับอุปกรณ์อื่นของคุณ และยังอ่านที่นี่ไม่ได้ เปิด Parley บนอุปกรณ์เหล่านั้นเครื่องใดเครื่องหนึ่ง หรือพิมพ์ที่นี่",
  "payments.howTitle": "การชำระเงินทำงานอย่างไร",
  "payments.how1": "แนบ → การชำระเงิน ในแชทใช้ขอให้ใครสักคนจ่ายเงินให้คุณ แบ่งบิลในกลุ่ม หรือจ่ายเงินให้ใครสักคน จ่ายด้วย UPI จะเปิดแอป UPI ของผู้จ่ายพร้อมกรอกจำนวนเงินให้ บนคอมพิวเตอร์จะแสดงรหัส QR UPI ให้สแกน",
  "payments.how2": "Parley ไม่ได้โอนเงินและมองไม่เห็นการชำระเงิน “ฉันจ่ายแล้ว” และ “ได้รับแล้ว” คือปุ่มที่ผู้คนแตะบนการ์ด ดังนั้นโปรดตรวจสอบในแอป UPI หรือธนาคารของคุณเพื่อความแน่ใจ",
  "payments.how3": "การ์ดเข้ารหัสแบบ end-to-end เซิร์ฟเวอร์ไม่เห็นจำนวนเงิน บันทึก หรือ UPI ID ของใครเลย",
  "import.auto": "แต่ละแชทในไฟล์จะเข้ามาพร้อมกัน Parley จะหาชื่อของคุณในแต่ละแชท",
  "import.source.whatsapp": "เลือกไฟล์ .zip หรือ .txt ที่คุณส่งออก",
  "import.source.telegram": "เลือกไฟล์ result.json ที่คุณส่งออก",
  "chatBackup.downloaded": "ดาวน์โหลดแล้ว",
  "chats.callLogKeep": "เก็บไว้จนกว่าจะลบ",
  "chats.callLogKeepSub": "การโทรจะอยู่จนกว่าคุณจะลบ",
  "chats.callLogDay": "1 วัน",
  "chats.callLogDaySub": "การโทรจะถูกลบหลังจากหนึ่งวัน",
  "chats.callLogWeek": "1 สัปดาห์",
  "chats.callLogWeekSub": "การโทรจะถูกลบหลังจากหนึ่งสัปดาห์",
  "chats.callLogQuarter": "3 เดือน",
  "chats.callLogQuarterSub": "การโทรจะถูกลบหลังจากสามเดือน",
  "data.downloadAction": "ดาวน์โหลด",
  "data.started": "เริ่มดาวน์โหลดแล้ว",
  "data.preparing": "กำลังเตรียมไฟล์ดาวน์โหลดของคุณ",
  "notify.status": "สถานะ",
  "notify.statusSub": "แจ้งเตือนเมื่อมีคนกล่าวถึงคุณในอัปเดตสถานะ",
  "notify.outgoingSound": "เสียงสำหรับข้อความที่ส่งออก",
  "notify.outgoingSoundSub": "เล่นเสียงของแชทเมื่อคุณส่งข้อความ",
  "security.title": "ความปลอดภัย",
  "security.notify": "การแจ้งเตือนความปลอดภัย",
  "appearance.themeAuto": "อัตโนมัติ",
  "appearance.themeNote": "อัตโนมัติจะตามการตั้งค่าโหมดสว่างหรือมืดของโทรศัพท์คุณ",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "รับการแจ้งเตือนบนอุปกรณ์อื่นของคุณเมื่อบัญชีของคุณมีการเข้าสู่ระบบจากที่ใหม่",
  "security.alertTitle": "มีการเข้าสู่ระบบบัญชีของคุณครั้งใหม่",
  "security.alertBody": "{device} หากไม่ใช่คุณ ให้ออกจากระบบในการตั้งค่า → อุปกรณ์ที่เชื่อมต่อ",
  "strict.group": "โหมดเข้มงวด",
  "strict.title": "โหมดเข้มงวด",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "สำหรับผู้ที่อาจตกเป็นเป้าหมาย เช่น นักข่าว นักเคลื่อนไหว บุคคลสาธารณะ หรือผู้ที่ถูกคุกคาม",
  "strict.onNote": "การตั้งค่าที่โหมดนี้เปลี่ยนจะถูกล็อกไว้ขณะที่เปิดอยู่ เมื่อปิดโหมดนี้ การตั้งค่าจะกลับเป็นเหมือนเดิม",
  "strict.held": "โหมดเข้มงวดตั้งค่านี้ไว้ ปิดโหมดนี้เพื่อเปลี่ยน",
  "strict.heldShort": "ปิดอยู่เมื่อเปิดโหมดเข้มงวด",
  "strict.askTitle": "เปิดโหมดเข้มงวดไหม",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "การแจ้งเตือนความปลอดภัยยังคงเปิดอยู่",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "เปิด",
  "strict.turnedOn": "เปิดโหมดเข้มงวดแล้ว",
  "strict.turnedOff": "ปิดโหมดเข้มงวดแล้ว การตั้งค่าของคุณกลับเป็นเหมือนเดิม",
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

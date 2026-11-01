import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const th: Translation<typeof en> = {
  "new.chooseContacts": "เลือกรายชื่อติดต่อ",
  "new.checkContacts_one": "ตรวจสอบ {count} รายชื่อติดต่อ",
  "new.checkContacts_other": "ตรวจสอบ {count} รายชื่อติดต่อ",
  "new.noNumbers": "รายชื่อติดต่อของคุณไม่มีเบอร์โทรศัพท์เลย",
  "new.contactsDenied": "Parley ต้องการสิทธิ์เข้าถึงรายชื่อติดต่อของคุณ โปรดอนุญาตในการตั้งค่าโทรศัพท์",
  "imported": "แชทที่นำเข้า",
  "new.fromContacts": "จากรายชื่อติดต่อในโทรศัพท์ของคุณ",
  "new.fromContactsHint": "ตรวจสอบหมายเลขจากรายชื่อติดต่อของคุณ",
  "new.importing": "กำลังตรวจสอบ…",
  "new.importNote": "Parley ตรวจสอบหมายเลขเหล่านี้เพียงครั้งเดียว และไม่เก็บหมายเลขใดไว้",
  "new.importNone": "ไม่มีหมายเลขเหล่านี้บน Parley",
  title: "แชท",
  backToChats: "กลับไปที่แชท",
  archived: "ที่เก็บถาวร",
  locked: "แชทที่ล็อก",
  starred: "ข้อความที่ติดดาว",
  newChat: "แชทใหม่",
  messageYourself: "ส่งข้อความถึงตัวเอง",
  messageYourselfHint: "บันทึกและการเตือนความจำสำหรับตัวคุณเอง",
  hideList: "ซ่อนแชท",
  showList: "แสดงแชท",
  lockAgain: "ล็อกแชทอีกครั้ง",
  lockedHidden: "ซ่อนแชทที่ล็อกอีกครั้งแล้ว",
  lockedNote: "ซ่อนจากแชทและการค้นหาจนกว่าคุณจะเปิดด้วยรหัส PIN การแจ้งเตือนจากแชทเหล่านี้จะไม่แสดงชื่อหรือข้อความ",
  lockedNew: "แชทที่ล็อก มีข้อความใหม่",
  typing: "กำลังพิมพ์",
  typingNames_one: "{names} กำลังพิมพ์",
  typingNames_other: "{names} กำลังพิมพ์",
  recording: "กำลังบันทึกเสียง",
  recordingNames_one: "{names} กำลังบันทึกเสียง",
  recordingNames_other: "{names} กำลังบันทึกเสียง",
  mentionYou: "@คุณ",
  mentioned: "กล่าวถึงคุณ",
  unread_one: "ยังไม่ได้อ่าน {count}",
  unread_other: "ยังไม่ได้อ่าน {count}",
  unreadMuted_one: "ยังไม่ได้อ่าน {count} ปิดเสียง",
  unreadMuted_other: "ยังไม่ได้อ่าน {count} ปิดเสียง",
  selected_one: "เลือกแล้ว {count}",
  selected_other: "เลือกแล้ว {count}",
  "filter.label": "กรองแชท",
  "filter.all": "ทั้งหมด",
  "filter.unread": "ยังไม่ได้อ่าน",
  "filter.groups": "กลุ่ม",
  "filter.personal": "ส่วนตัว",
  "folders.new": "โฟลเดอร์ใหม่",
  "folders.edit": "แก้ไขโฟลเดอร์",
  "folders.name": "ชื่อโฟลเดอร์",
  "folders.chats": "แชทในโฟลเดอร์นี้",
  "folders.hint": "เลือกแชทที่จะแสดงในโฟลเดอร์นี้ในรายการแชทของคุณ",
  "folders.delete": "ลบโฟลเดอร์",
  "folders.deleteTitle": "ต้องการลบโฟลเดอร์นี้หรือไม่",
  "folders.deleteBody": "แชทในโฟลเดอร์จะยังอยู่ในรายการแชทของคุณ จะลบเฉพาะโฟลเดอร์เท่านั้น",
  "folders.deleteAction": "ลบ",
  "folders.noChats": "กรุณาเริ่มแชทก่อน แล้วจึงเพิ่มลงในโฟลเดอร์",
  "folders.limit": "คุณใช้โฟลเดอร์ครบตามจำนวนที่กำหนดแล้ว กรุณาลบโฟลเดอร์หนึ่งรายการก่อนจึงจะสร้างใหม่ได้",
  "search.placeholder": "ค้นหาหรือเริ่มแชทใหม่",
  "search.locked": "ค้นหาแชทที่ล็อก",
  "search.label": "ค้นหาแชท",
  "search.clear": "ล้างการค้นหา",
  "menu.newGroup": "กลุ่มใหม่",
  "menu.newBroadcast": "รายการส่งข้อความใหม่",
  "menu.refresh": "รีเฟรช",
  "menu.markAllRead": "ทำเครื่องหมายว่าอ่านทั้งหมดแล้ว",
  "menu.settings": "การตั้งค่าแชท",
  "menu.keyboard": "ปุ่มลัดบนแป้นพิมพ์",
  "shortcut.add": "เพิ่มทางลัด",
  "shortcut.remove": "นำทางลัดออก",
  "shortcut.added": "เพิ่มทางลัดแล้ว",
  "shortcut.removed": "นำทางลัดออกแล้ว",
  "shortcut.list": "ทางลัด",
  "shortcut.open": "เปิด {name}",
  "row.pin": "ปักหมุดแชท",
  "row.unpin": "เลิกปักหมุดแชท",
  "row.markRead": "ทำเครื่องหมายว่าอ่านแล้ว",
  "row.markUnread": "ทำเครื่องหมายว่ายังไม่ได้อ่าน",
  "row.archive": "เก็บแชทถาวร",
  "row.unarchive": "นำแชทออกจากที่เก็บถาวร",
  "row.delete": "ลบแชท",
  "row.options": "ตัวเลือกสำหรับ {name}",
  "swipe.pin": "ปักหมุด",
  "swipe.unpin": "เลิกปักหมุด",
  "swipe.archive": "เก็บถาวร",
  "swipe.restore": "นำกลับ",
  "empty.title": "ยังไม่มีแชท",
  "empty.text": "ค้นหาคนบน Parley ด้วยชื่อ ชื่อผู้ใช้ หรือหมายเลขโทรศัพท์ เพื่อเริ่มแชท",
  "empty.action": "ค้นหาคน",
  "empty.noMatch": "ไม่มีแชทที่ตรงกับ “{query}”",
  "empty.archived": "ไม่มีแชทในที่เก็บถาวร",
  "empty.locked": "ไม่มีแชทที่ล็อก",
  "empty.filter": "ไม่มีแชทในตัวกรองนี้",
  "desktop.title": "Parley สำหรับเดสก์ท็อป",
  "desktop.hint": "เลือกแชทเพื่อเริ่ม ใช้ {keys} เพื่อค้นหาทุกแชทและทุกข้อความ",
  "desktop.signedIn": "เข้าสู่ระบบในชื่อ {name}",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Space",
  "new.search": "ชื่อ ชื่อผู้ใช้ หรือโทรศัพท์",
  "new.broadcastHint": "ข้อความเดียว ส่งถึงแต่ละคนแยกกัน",
  "new.contacts": "รายชื่อติดต่อของคุณ",
  "new.opening": "กำลังเปิด…",
  "new.onParley": "บน Parley",
  "new.noMatch": "ไม่มีใครบน Parley ที่ตรงกับคำนี้ กรุณาตรวจสอบการสะกด หรือขอชื่อผู้ใช้จากเขา",
  "new.emptyText": "ค้นหาด้วยชื่อ ชื่อผู้ใช้ หรือหมายเลขโทรศัพท์ คนที่คุณต้องการแชทด้วยต้องมีบัญชี Parley",
  "group.search": "ค้นหาคน",
  "group.selected": "ที่เลือก",
  "group.hint": "ค้นหาคนบน Parley เพื่อเพิ่มเข้ากลุ่ม คุณเพิ่มได้เฉพาะคนที่มีบัญชีเท่านั้น",
  "group.choose": "กรุณาเลือกอย่างน้อยหนึ่งคน",
  "group.name": "ชื่อกลุ่ม",
  "group.description": "คำอธิบาย (ไม่บังคับ)",
  "group.inCommunity": "กลุ่มนี้จะอยู่ใน {name}",
  "group.members_one": "สมาชิก · {count}",
  "group.members_other": "สมาชิก · {count}",
  "group.creating": "กำลังสร้าง…",
  "group.create": "สร้างกลุ่ม",
  "group.created": "สร้างกลุ่ม “{name}” แล้ว",
  "starredEmpty.title": "ยังไม่มีข้อความที่ติดดาว",
  "starredEmpty.text": "กดค้างที่ข้อความ แล้วเลือกติดดาว ข้อความจะแสดงที่นี่",
  starredUnstar: "เลิกติดดาวข้อความ",
  "nav.label": "หลัก",
  "nav.chats": "แชท",
  "nav.people": "ผู้คน",
  "nav.updates": "อัปเดต",
  "nav.groups": "กลุ่ม",
  "nav.calls": "การโทร",
  "nav.settings": "การตั้งค่า",
  "nav.updatesNew": "{label} มีอัปเดตใหม่",
  "nav.badgeMax": "{count}+",
  "nav.profile": "โปรไฟล์ของคุณ",
  "nav.search": "ค้นหา (Ctrl K)",
  "nav.themeLight": "ธีม: สว่าง",
  "nav.themeDark": "ธีม: มืด",
  "nav.newChat": "เริ่มแชทใหม่",
  "connection.connecting": "กำลังเชื่อมต่อ…",
  "connection.waiting": "กำลังรอการเชื่อมต่อเครือข่าย",
  "connection.back": "เชื่อมต่อแล้ว",
  "nav.unread_one": "{label} มี {count} ข้อความที่ยังไม่ได้อ่าน",
  "nav.unread_other": "{label} มี {count} ข้อความที่ยังไม่ได้อ่าน",
  "palette.placeholder": "ค้นหาแชทและข้อความ",
  "palette.noMessages": "ยังไม่มีข้อความ",
  "palette.fromYou": "คุณ: {text}",
  "palette.contact": "รายชื่อติดต่อ",
  "palette.group": "กลุ่ม",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "ไม่มีผลลัพธ์ที่ตรงกับ “{query}”",
  "palette.move": "เลื่อน",
  "palette.open": "เปิด",
  "palette.toggle": "สลับ",
  "alert.locked": "มีข้อความใหม่ในแชทที่ล็อก",
  "alert.newMessage": "ข้อความใหม่",
  "alert.mentioned": "{name} กล่าวถึงคุณใน {chat}",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "เป็นปัจจุบันแล้ว",
  "search.archived": "ค้นหาแชทในที่เก็บถาวร",
  "search.messages": "ข้อความ",
  "swipe.mute": "ปิดเสียง",
  "swipe.unmute": "เปิดเสียง",
  "swipe.read": "อ่านแล้ว",
  "swipe.unread": "ยังไม่ได้อ่าน",
  archivedKeep: "แชทเหล่านี้จะยังอยู่ในที่เก็บถาวรแม้มีข้อความใหม่เข้ามา",
  archivedReturn: "แชทจะกลับไปที่รายการแชทเมื่อมีข้อความใหม่เข้ามา",
  "palette.recent": "แชทล่าสุด",
  resizeList: "ปรับขนาดรายการแชท",
  "empty.showAll": "แสดงแชททั้งหมด",
  "feedback.title": "รายงานข้อบกพร่อง",
  "feedback.intro": "บอกเราว่าเกิดอะไรขึ้น",
  "feedback.category": "เกี่ยวกับอะไร",
  "feedback.optional": "ไม่บังคับ",
  "feedback.label": "เกิดอะไรขึ้น",
  "feedback.placeholder": "ตัวอย่าง: หลังจากเก็บแชทถาวรแล้ว รายการแชทก็เลื่อนไม่ได้",
  "feedback.tooShort": "กรุณาเพิ่มคำอธิบายสั้นๆ ว่าเกิดอะไรขึ้น",
  "feedback.limit": "คุณส่งรายงานหลายครั้งในชั่วโมงที่ผ่านมา กรุณาลองอีกครั้งในภายหลัง",
  "feedback.note": "ส่งพร้อมหน้าจอที่คุณอยู่และเบราว์เซอร์ของคุณ จะไม่ส่งข้อความของคุณเด็ดขาด",
  "feedback.send": "ส่งรายงาน",
  "feedback.sending": "กำลังส่ง…",
  "feedback.thanksTitle": "ขอบคุณที่แจ้งให้เราทราบ",
  "feedback.thanksText": "รายงานของคุณถูกส่งถึงทีม Parley แล้ว เราอ่านทุกรายงาน",
  "feedback.cat.messages": "ข้อความ",
  "feedback.cat.chats": "รายการแชท",
  "feedback.cat.calls": "การโทร",
  "feedback.cat.groups": "กลุ่ม",
  "feedback.cat.looks": "แสดงผลผิดปกติ",
  "feedback.cat.slow": "ช้าหรือค้าง",
  "feedback.cat.other": "อื่นๆ",
  "nav.feedback": "ความคิดเห็น",
  "nav.themeCurrent": "ปัจจุบัน",
  "menu.archive": "แชทที่เก็บถาวร",
  "menu.allReadDone": "ทำเครื่องหมายว่าอ่านแชททั้งหมดแล้ว",
  "menu.allReadAlready": "คุณอ่านครบทุกแชทแล้ว",
  "nav.theme": "ธีม",
  "nav.themeLightShort": "สว่าง",
  "nav.themeDarkShort": "มืด",
  "recordingVideo": "กำลังบันทึกวิดีโอ",
  "recordingVideoNames_one": "{names} กำลังบันทึกวิดีโอ",
  "recordingVideoNames_other": "{names} กำลังบันทึกวิดีโอ",
  "new.scanQr": "สแกนรหัส QR",
  "new.scanQrHint": "ส่งข้อความหาใครสักคนโดยสแกนรหัสของเขา",
  "contactLink.message": "ส่งข้อความ",
  "contactLink.opening": "กำลังเปิด…",
  "contactLink.notNow": "ไว้ทีหลัง",
  "contactLink.self": "นี่คือรหัส QR ของคุณเอง คนอื่นสแกนรหัสนี้เพื่อส่งข้อความหาคุณ",
  "contactLink.signedOut": "เข้าสู่ระบบ Parley เพื่อส่งข้อความหา {name}",
  "contactLink.invalidTitle": "รหัส QR นี้ใช้ไม่ได้แล้ว",
  "contactLink.invalidText": "รหัสอาจถูกรีเซ็ตแล้ว ขอรหัสหรือลิงก์ปัจจุบันจากเจ้าของรหัส",
  "contactLink.openParley": "เปิด Parley",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shown in Favourites", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Pick a folder for this chat", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
  "alert.reacted": "Reacted to your message", // en
};

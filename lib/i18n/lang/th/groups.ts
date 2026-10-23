import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const th: Translation<typeof en> = {
  "invite.title": "เชิญด้วยลิงก์",
  "invite.subtitle": "ทุกคนที่มีลิงก์นี้เข้าร่วมได้",
  "invite.body": "ทุกคนที่มีลิงก์นี้เข้าร่วม {name} ได้โดยไม่ต้องรอให้เพิ่มเข้ากลุ่ม หากต้องการให้ลิงก์เดิมใช้ไม่ได้ กรุณารีเซ็ตลิงก์",
  "invite.copy": "คัดลอกลิงก์",
  "invite.copied": "คัดลอกลิงก์แล้ว",
  "invite.shareText": "เข้าร่วม {name} บน Parley",
  "invite.reset": "รีเซ็ตลิงก์",
  "invite.resetDone": "สร้างลิงก์ใหม่แล้ว ลิงก์เดิมใช้ไม่ได้อีกต่อไป",
  "invite.message": "กดลิงก์นี้เพื่อเข้าร่วมกลุ่ม Parley “{name}” ของฉัน: {url}",
  "invite.linkMessage": "กดลิงก์นี้เพื่อเข้าร่วมกลุ่ม Parley ของฉัน: {url}",
  "join.invalidTitle": "ลิงก์เชิญนี้ใช้ไม่ได้แล้ว",
  "join.invalidText": "กรุณาขอลิงก์ใหม่จากสมาชิกในกลุ่ม",
  "join.members_one": "สมาชิก {count} คน",
  "join.members_other": "สมาชิก {count} คน",
  "join.already": "คุณอยู่ในกลุ่มนี้แล้ว",
  "join.note": "คุณจะเข้าร่วมด้วยชื่อของคุณ เพื่อให้กลุ่มเห็นว่าคุณอยู่ที่นี่",
  "join.open": "เปิดกลุ่ม",
  "join.joining": "กำลังเข้าร่วม…",
  "join.join": "เข้าร่วมกลุ่ม",
  "join.request": "ขอเข้าร่วม",
  "join.requestNote": "กลุ่มนี้ต้องให้ผู้ดูแลอนุมัติสมาชิกใหม่ ผู้ดูแลจะเป็นผู้พิจารณาว่าจะรับคุณหรือไม่",
  "join.requested": "ส่งคำขอแล้ว ผู้ดูแลจะตรวจสอบคำขอ",
  "join.requestedNote": "คุณจะเข้าร่วมได้เมื่อผู้ดูแลอนุมัติ คุณปิดหน้านี้ได้เลย",
  "community.title": "ชุมชน",
  "community.new": "ชุมชนใหม่",
  "community.name": "ชื่อชุมชน",
  "community.about": "เกี่ยวกับอะไร (ไม่บังคับ)",
  "community.description": "คำอธิบาย",
  "community.note": "คุณจะเป็นผู้ดูแลชุมชนนี้ มีเพียงผู้ดูแลเท่านั้นที่โพสต์ในช่องประกาศได้",
  "community.create": "สร้างชุมชน",
  "community.ready": "{name} พร้อมใช้งานแล้ว",
  "community.yours": "ชุมชนของคุณ",
  "community.noDescription": "ไม่มีคำอธิบาย",
  "community.discover": "ค้นหาชุมชน",
  "community.members_one": "สมาชิก {count} คน",
  "community.members_other": "สมาชิก {count} คน",
  "community.joinButton": "เข้าร่วม",
  "community.joined": "เข้าร่วม {name} แล้ว",
  "community.empty": "ยังไม่มีชุมชน สร้างชุมชนเพื่อรวมหลายกลุ่มเข้าด้วยกัน พร้อมช่องประกาศ",
  "community.notFound": "ไม่พบชุมชนนี้",
  "community.heading": "ชุมชน",
  "community.groups_one": "{count} กลุ่ม",
  "community.groups_other": "{count} กลุ่ม",
  "community.groupsTitle": "กลุ่ม",
  "community.announcements": "ประกาศ · เฉพาะผู้ดูแลที่โพสต์ได้",
  "community.tapToJoin_one": "สมาชิก {count} คน · แตะเพื่อเข้าร่วม",
  "community.tapToJoin_other": "สมาชิก {count} คน · แตะเพื่อเข้าร่วม",
  "community.noGroups": "ยังไม่มีกลุ่ม",
  "community.newGroup": "สร้างกลุ่มใหม่ในชุมชนนี้",
  "community.leaveConfirm": "ต้องการออกจาก {name} หรือไม่ คุณจะออกจากกลุ่มในชุมชนนี้ด้วย",
  "community.keep": "เก็บไว้",
  "community.leave": "ออก",
  "community.leaveTitle": "ออกจากชุมชน",
  "community.join": "เข้าร่วมชุมชน",
  "admin.nameRequired": "กลุ่มต้องมีชื่อ",
  "admin.editInfo": "แก้ไขข้อมูลกลุ่ม",
  "admin.editInfoText": "เปลี่ยนชื่อ คำอธิบาย และรูปของกลุ่ม",
  "admin.send": "ส่งข้อความ",
  "admin.sendText": "เขียนข้อความในกลุ่ม ทุกคนยังอ่านข้อความได้",
  "admin.addMembers": "เพิ่มสมาชิก",
  "admin.addMembersText": "เพิ่มคนและแชร์ลิงก์เชิญของกลุ่ม",
  "admin.everyone": "ทุกคน",
  "admin.onlyAdmins": "เฉพาะผู้ดูแล",
  "admin.note": "ผู้ดูแลทำทุกอย่างเหล่านี้ได้เสมอ การเปลี่ยนแปลงจะแสดงในกลุ่มให้ทุกคนเห็น",
  "summary.none": "ทุกคนแก้ไขข้อมูล ส่งข้อความ และเพิ่มคนได้",
  "summary.e": "เฉพาะผู้ดูแลที่แก้ไขข้อมูลได้",
  "summary.s": "เฉพาะผู้ดูแลที่ส่งข้อความได้",
  "summary.a": "เฉพาะผู้ดูแลที่เพิ่มคนได้",
  "summary.es": "เฉพาะผู้ดูแลที่แก้ไขข้อมูลและส่งข้อความได้",
  "summary.ea": "เฉพาะผู้ดูแลที่แก้ไขข้อมูลและเพิ่มคนได้",
  "summary.sa": "เฉพาะผู้ดูแลที่ส่งข้อความและเพิ่มคนได้",
  "summary.esa": "เฉพาะผู้ดูแลที่แก้ไขข้อมูล ส่งข้อความ และเพิ่มคนได้",
  "refused.titleOne": "เพิ่ม {name} ไม่ได้",
  "refused.titleMany_one": "เพิ่มไม่ได้ {count} คน",
  "refused.titleMany_other": "เพิ่มไม่ได้ {count} คน",
  "refused.list": "คนที่เพิ่มไม่ได้",
  "refused.text_one": "เพิ่ม {names} ไม่ได้ เนื่องจากการตั้งค่าความเป็นส่วนตัวของเขา",
  "refused.text_other": "เพิ่ม {names} ไม่ได้ เนื่องจากการตั้งค่าความเป็นส่วนตัวของเขา",
  "refused.invite": "คุณสามารถส่งลิงก์เชิญส่วนตัวให้เขาเข้าร่วมแทนได้",
  "refused.notNow": "ไว้ทีหลัง",
  "refused.sending": "กำลังส่ง…",
  "refused.send": "ส่งลิงก์เชิญ",
  "refused.sent": "ส่งลิงก์เชิญแล้ว",
  "refused.sentTo_one": "ส่งลิงก์เชิญให้ {count} คนแล้ว",
  "refused.sentTo_other": "ส่งลิงก์เชิญให้ {count} คนแล้ว",
  "refused.ok": "OK",
  "broadcast.recipients_one": "ผู้รับ {count} คน",
  "broadcast.recipients_other": "ผู้รับ {count} คน",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} และอีก {count} คน",
  "broadcast.chosen": "ที่เลือก",
  "broadcast.remove": "นำ {name} ออก",
  "broadcast.search": "ค้นหารายชื่อติดต่อของคุณ",
  "broadcast.loading": "กำลังโหลดรายชื่อติดต่อของคุณ…",
  "broadcast.noMatch": "ไม่มีรายชื่อติดต่อที่ตรงกับ “{query}”",
  "broadcast.pickedOf": "เลือกแล้ว {count} จาก {max}",
  "broadcast.noContacts": "ยังไม่มีรายชื่อติดต่อ",
  "broadcast.noContactsText": "คนที่คุณแชทด้วย อยู่กลุ่มเดียวกัน หรือโทรหา จะเป็นรายชื่อติดต่อของคุณ เมื่อมีรายชื่อแล้ว คุณจะส่งข้อความถึงทุกคนได้",
  "broadcast.intro": "แต่ละคนจะได้รับข้อความของคุณในแชทส่วนตัวกับคุณ ไม่มีใครเห็นว่ามีใครอยู่ในรายชื่อบ้าง และคำตอบจะส่งกลับมาหาคุณคนเดียว",
  "broadcast.listName": "ชื่อรายการ",
  "broadcast.recipientsHeading": "ผู้รับ · {count}",
  "broadcast.create": "สร้างรายการส่งข้อความ",
  "broadcast.editRecipients": "แก้ไขผู้รับ",
  "broadcast.countOf": "{count} จาก {max}",
  "broadcast.updated": "อัปเดตผู้รับแล้ว",
  "broadcast.deleteTitle": "ต้องการลบ “{name}” หรือไม่",
  "broadcast.deleteBody": "รายการและการสนทนาจะถูกลบ ข้อความที่ส่งไปแล้วจะยังอยู่ในแชทของแต่ละคนกับคุณ",
  "broadcast.deleteList": "ลบรายการ",
  "broadcast.deleted": "ลบรายการส่งข้อความแล้ว",
  "broadcast.gone": "ไม่พบรายการส่งข้อความนี้แล้ว",
  "broadcast.goneText": "ไม่พบรายการส่งข้อความนี้แล้ว",
  "broadcast.kinds": "รายการส่งข้อความส่งได้ทั้งข้อความ รูปภาพ และข้อความเสียง",
  "broadcast.noViewOnce": "ไม่สามารถส่งรูปภาพแบบดูครั้งเดียวไปยังรายการส่งข้อความได้",
  "broadcast.info": "ข้อมูลรายการส่งข้อความ",
  "broadcast.rename": "เปลี่ยนชื่อรายการ",
  "broadcast.delete": "ลบรายการส่งข้อความ",
  "broadcast.label": "รายการส่งข้อความ {name}",
  "broadcast.sendingTo": "คุณกำลังส่งถึง {recipients} แต่ละคนจะได้รับข้อความของคุณในแชทส่วนตัวกับคุณ และไม่มีใครเห็นว่ามีใครอยู่ในรายชื่อบ้าง",
  "broadcast.emptyTitle": "ยังไม่ได้ส่งอะไร",
  "broadcast.emptyText": "พิมพ์ด้านล่างเพื่อส่งข้อความ รูปภาพ หรือข้อความเสียงถึงทุกคนในรายการนี้พร้อมกัน",
  "broadcast.readBy": "อ่านโดย",
  "broadcast.deliveredTo": "ส่งถึง",
  "broadcast.notDelivered": "ยังไม่ได้ส่งถึง",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "กำลังส่งถึง {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "กลับไปที่รายการ",
  "broadcast.subtitle": "รายการส่งข้อความ · {recipients}",
  "broadcast.created": "สร้างเมื่อ {when}",
  "broadcast.infoNote": "ข้อความที่ส่งไปยังรายการนี้จะถึงแต่ละคนในแชทส่วนตัวกับคุณ ไม่มีใครเห็นว่ามีใครอยู่ในรายการ และคำตอบของพวกเขาจะส่งมาหาคุณคนเดียว",
  "broadcast.lists": "รายการส่งข้อความ",
  "broadcast.newList": "รายการใหม่",
  "invite.qr": "QR code สำหรับเข้าร่วม {name}",
  "invite.scan": "สแกนด้วยกล้องโทรศัพท์เพื่อเข้าร่วม {name}",
  "invite.sendTitle": "ส่งคำเชิญถึง…",
  "invite.sent": "ส่งคำเชิญไปยัง {chat} แล้ว",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};

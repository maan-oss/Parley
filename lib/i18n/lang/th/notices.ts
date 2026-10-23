import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const th: Translation<typeof en> = {
  created: "{who} สร้าง “{name}”",
  createdYou: "คุณสร้าง “{name}”",
  added: "{who} เพิ่ม {names}",
  addedYou: "คุณเพิ่ม {names}",
  addedYouTo: "{who} เพิ่มคุณ",
  joinedByLink: "{who} เข้าร่วมด้วยลิงก์เชิญ",
  joinedByLinkYou: "คุณเข้าร่วมด้วยลิงก์เชิญ",
  left: "{who} ออกจากกลุ่ม",
  leftYou: "คุณออกจากกลุ่ม",
  removed: "{who} นำ {them} ออกจากกลุ่ม",
  removedYou: "คุณนำ {them} ออกจากกลุ่ม",
  removedYouBy: "{who} นำคุณออกจากกลุ่ม",
  madeYouAdmin: "{who} ตั้งให้คุณเป็นผู้ดูแล",
  dismissedYouAdmin: "{who} ถอดคุณออกจากตำแหน่งผู้ดูแล",
  noLongerAdmin: "คุณไม่ได้เป็นผู้ดูแลแล้ว",
  nowAdmin: "ตอนนี้คุณเป็นผู้ดูแลแล้ว",
  renamed: "{who} เปลี่ยนชื่อกลุ่มเป็น “{name}”",
  renamedYou: "คุณเปลี่ยนชื่อกลุ่มเป็น “{name}”",
  createdSecret: "{who} สร้างกลุ่ม",
  createdSecretYou: "คุณสร้างกลุ่ม",
  renamedSecret: "{who} เปลี่ยนชื่อกลุ่ม",
  renamedSecretYou: "คุณเปลี่ยนชื่อกลุ่ม",
  descriptionChanged: "{who} เปลี่ยนคำอธิบายกลุ่ม",
  descriptionChangedYou: "คุณเปลี่ยนคำอธิบายกลุ่ม",
  descriptionDeleted: "{who} ลบคำอธิบายกลุ่ม",
  descriptionDeletedYou: "คุณลบคำอธิบายกลุ่ม",
  photoChanged: "{who} เปลี่ยนรูปกลุ่ม",
  photoChangedYou: "คุณเปลี่ยนรูปกลุ่ม",
  photoRemoved: "{who} ลบรูปกลุ่ม",
  photoRemovedYou: "คุณลบรูปกลุ่ม",
  channelPhotoChanged: "{who} เปลี่ยนรูปช่อง",
  channelPhotoChangedYou: "คุณเปลี่ยนรูปช่อง",
  channelPhotoRemoved: "{who} ลบรูปช่อง",
  channelPhotoRemovedYou: "คุณลบรูปช่อง",
  "rule.sendAdmins": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลส่งข้อความในกลุ่มนี้ได้",
  "rule.sendAdminsYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลส่งข้อความในกลุ่มนี้ได้",
  "rule.sendAll": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนส่งข้อความในกลุ่มนี้ได้",
  "rule.sendAllYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนส่งข้อความในกลุ่มนี้ได้",
  "rule.editInfoAdmins": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลแก้ไขข้อมูลของกลุ่มได้",
  "rule.editInfoAdminsYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลแก้ไขข้อมูลของกลุ่มได้",
  "rule.editInfoAll": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนแก้ไขข้อมูลของกลุ่มได้",
  "rule.editInfoAllYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนแก้ไขข้อมูลของกลุ่มได้",
  "rule.addMembersAdmins": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลเพิ่มคนอื่นเข้ากลุ่มนี้ได้",
  "rule.addMembersAdminsYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้เฉพาะผู้ดูแลเพิ่มคนอื่นเข้ากลุ่มนี้ได้",
  "rule.addMembersAll": "{who} เปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนเพิ่มคนอื่นเข้ากลุ่มนี้ได้",
  "rule.addMembersAllYou": "คุณเปลี่ยนการตั้งค่าของกลุ่มนี้ ให้สมาชิกทุกคนเพิ่มคนอื่นเข้ากลุ่มนี้ได้",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

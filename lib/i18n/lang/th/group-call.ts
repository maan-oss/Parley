import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const th: Translation<typeof en> = {
  gone: "กลุ่มนี้ไม่ได้อยู่ในแชทของคุณอีกต่อไป",
  nothingHere: "ไม่มีการโทรในกลุ่มนี้",
  "end.timeout": "ไม่มีผู้รับสาย",
  "end.permission": "กรุณาอนุญาตให้ใช้ไมโครโฟนและกล้องเพื่อเข้าร่วม",
  "end.revoked": "ลิงก์การโทรถูกยกเลิกแล้ว",
  "end.expired": "ลิงก์การโทรหมดอายุแล้ว",
  "banner.label": "เข้าร่วมการโทรกลุ่ม",
  "banner.title": "กำลังมีการโทรกลุ่ม",
  "banner.count_one": "มี {count} คนในการโทร",
  "banner.count_other": "มี {count} คนในการโทร",
  "banner.join": "เข้าร่วม",
  "mini.label": "การโทรกลุ่มที่กำลังดำเนินอยู่",
  "mini.return": "กลับไปที่การโทรกลุ่มใน {name}",
  "incoming.label": "สายเรียกเข้ากลุ่ม",
  "incoming.voice": "สายเรียกเข้ากลุ่มแบบเสียง",
  "incoming.video": "สายเรียกเข้ากลุ่มแบบวิดีโอ",
  "incoming.from": "{name} เริ่มการโทร",
  "end.lobbyClosed": "การโทรสิ้นสุดก่อนที่คุณจะได้รับอนุญาตให้เข้า",
  "end.removed": "{name} นำคุณออกจากการโทร",
  "end.transferred": "คุณเข้าร่วมการโทรนี้บนอุปกรณ์อื่นแล้ว",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const vi: Translation<typeof en> = {
  gone: "Nhóm này không còn trong trò chuyện của bạn nữa.",
  nothingHere: "Không có cuộc gọi nào đang diễn ra trong nhóm này",
  "end.timeout": "Không có ai trả lời",
  "end.permission": "Cho phép micro và camera để tham gia",
  "end.revoked": "Liên kết cuộc gọi đã bị thu hồi",
  "end.expired": "Liên kết cuộc gọi đã hết hạn",
  "banner.label": "Tham gia cuộc gọi nhóm",
  "banner.title": "Đang có cuộc gọi nhóm",
  "banner.count_one": "{count} người trong cuộc gọi",
  "banner.count_other": "{count} người trong cuộc gọi",
  "banner.join": "Tham gia",
  "mini.label": "Cuộc gọi nhóm đang diễn ra",
  "mini.return": "Quay lại cuộc gọi nhóm trong {name}",
  "incoming.label": "Cuộc gọi nhóm đến",
  "incoming.voice": "Cuộc gọi thoại nhóm đến",
  "incoming.video": "Cuộc gọi video nhóm đến",
  "incoming.from": "{name} đã bắt đầu cuộc gọi",
  "end.lobbyClosed": "Cuộc gọi đã kết thúc trước khi bạn được cho vào",
  "end.removed": "{name} đã xóa bạn khỏi cuộc gọi",
  "end.transferred": "Bạn đã tham gia cuộc gọi này trên một thiết bị khác",
};

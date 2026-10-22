import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const zhTW: Translation<typeof en> = {
  gone: "這個群組已不在你的聊天中。",
  nothingHere: "這個群組目前沒有進行中的通話",
  "end.timeout": "沒有人接聽",
  "end.permission": "請允許使用麥克風和相機後再加入",
  "end.revoked": "通話連結已被撤銷",
  "end.expired": "通話連結已過期",
  "banner.label": "加入群組通話",
  "banner.title": "群組通話進行中",
  "banner.count_one": "通話中有 {count} 位成員",
  "banner.count_other": "通話中有 {count} 位成員",
  "banner.join": "加入",
  "mini.label": "進行中的群組通話",
  "mini.return": "返回 {name} 的群組通話",
  "incoming.label": "群組來電",
  "incoming.voice": "群組語音來電",
  "incoming.video": "群組視訊來電",
  "incoming.from": "{name} 發起了通話",
  "end.lobbyClosed": "通話在你獲准進入前就已結束",
  "end.removed": "{name} 已將你移出通話",
  "end.transferred": "你已在另一部裝置上加入這通通話",
};

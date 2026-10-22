import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const zhCN: Translation<typeof en> = {
  gone: "此群组已不在你的聊天中。",
  nothingHere: "此群组中没有正在进行的通话",
  "end.timeout": "无人接听",
  "end.permission": "请允许使用麦克风和摄像头以加入通话",
  "end.revoked": "通话链接已被撤销",
  "end.expired": "通话链接已过期",
  "banner.label": "加入群组通话",
  "banner.title": "群组通话进行中",
  "banner.count_one": "{count} 人在通话中",
  "banner.count_other": "{count} 人在通话中",
  "banner.join": "加入",
  "mini.label": "进行中的群组通话",
  "mini.return": "返回 {name} 中的群组通话",
  "incoming.label": "群组来电",
  "incoming.voice": "群组语音来电",
  "incoming.video": "群组视频来电",
  "incoming.from": "{name} 发起了通话",
  "end.lobbyClosed": "在你获准进入之前，通话已结束",
  "end.removed": "{name} 已将你移出通话",
  "end.transferred": "你已在另一台设备上加入此通话",
};

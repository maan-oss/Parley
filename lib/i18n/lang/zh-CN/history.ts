import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const zhCN: Translation<typeof en> = {
  "title": "要与此设备共享较早的消息吗？",
  "newDevice": "新设备",
  "asked": "请求时间：{time}",
  "onlyKnown": "请只与你认识的设备共享。较早的消息会专门为该设备加密，只有该设备能够打开。",
  "share": "共享",
  "notNow": "暂不",
  "sharing": "正在共享较早的消息…",
  "waitFrom": "在 {device} 上打开 Parley 并点按“共享”，即可将以前的消息传到这里。",
  "waitAny": "在你的另一台设备上打开 Parley 并点按“共享”，即可将以前的消息传到这里。",
  "arriving": "正在传输以前的消息…",
  "arrived": "以前的消息已传到这里",
  "missed": "你的另一台设备没有回应。",
  "offerTitle": "要把之前的聊天带到这里吗？",
  "offerFrom": "请 {device} 发送你之前的消息。在那里批准之前，什么都不会转移。",
  "offerAny": "请你的另一台设备发送你之前的消息。在那里批准之前，什么都不会转移。",
  "offerYes": "带到这里",
  "native.onOther_one": "你的其他设备上有 {count} 条较早的消息。在其中一台设备上打开 Parley，点按“分享”即可在这里阅读。",
  "native.onOther_other": "你的其他设备上有 {count} 条较早的消息。在其中一台设备上打开 Parley，点按“分享”即可在这里阅读。",
  "range.title": "要同步多久以前的？",
  "range.month": "最近一个月",
  "range.half": "最近 6 个月",
  "range.year": "最近一年",
  "range.all": "全部",
  "range.background": "同步期间可以照常聊天，一切都在后台进行。",
};

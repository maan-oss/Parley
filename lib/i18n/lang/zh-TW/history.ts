import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const zhTW: Translation<typeof en> = {
  "title": "要與此裝置分享較早的訊息嗎？",
  "newDevice": "新裝置",
  "asked": "{time} 提出要求",
  "onlyKnown": "請只與你認得的裝置分享。較早的訊息只會為該裝置加密，也只有該裝置能開啟。",
  "share": "分享",
  "notNow": "暫時不要",
  "sharing": "正在分享較早的訊息…",
  "waitFrom": "在 {device} 上開啟 Parley 並點選「分享」，即可將先前的訊息傳到這裡。",
  "waitAny": "在你的另一台裝置上開啟 Parley 並點選「分享」，即可將先前的訊息傳到這裡。",
  "arriving": "正在傳送先前的訊息…",
  "arrived": "先前的訊息已傳到這裡",
  "missed": "你的另一台裝置沒有回應。",
  "offerTitle": "要把先前的聊天帶到這裡嗎？",
  "offerFrom": "請 {device} 傳送你先前的訊息。在那裡核准之前，什麼都不會轉移。",
  "offerAny": "請你的另一部裝置傳送你先前的訊息。在那裡核准之前，什麼都不會轉移。",
  "offerYes": "帶到這裡",
  "native.onOther_one": "你的其他裝置上有 {count} 則較早的訊息。在其中一部裝置上開啟 Parley，點一下「分享」即可在這裡閱讀。",
  "native.onOther_other": "你的其他裝置上有 {count} 則較早的訊息。在其中一部裝置上開啟 Parley，點一下「分享」即可在這裡閱讀。",
  "range.title": "要同步多久以前的？",
  "range.month": "最近一個月",
  "range.half": "最近 6 個月",
  "range.year": "最近一年",
  "range.all": "全部",
  "range.background": "同步期間可以照常聊天，一切都在背景進行。",
};

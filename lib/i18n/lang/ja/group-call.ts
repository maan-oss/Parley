import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ja: Translation<typeof en> = {
  gone: "このグループは、もうチャットに表示されません。",
  nothingHere: "このグループで通話は行われていません",
  "end.timeout": "応答がありませんでした",
  "end.permission": "参加するにはマイクとカメラを許可してください",
  "end.revoked": "通話リンクは無効になりました",
  "end.expired": "通話リンクの有効期限が切れました",
  "banner.label": "グループ通話に参加",
  "banner.title": "グループ通話が進行中",
  "banner.count_one": "通話中 {count}人",
  "banner.count_other": "通話中 {count}人",
  "banner.join": "参加",
  "mini.label": "進行中のグループ通話",
  "mini.return": "{name}のグループ通話に戻る",
  "incoming.label": "着信中のグループ通話",
  "incoming.voice": "グループ音声通話の着信",
  "incoming.video": "グループビデオ通話の着信",
  "incoming.from": "{name}が通話を開始しました",
  "end.lobbyClosed": "参加が許可される前に通話が終了しました",
  "end.removed": "{name}によって通話から削除されました",
  "end.transferred": "別の端末でこの通話に参加しました",
};

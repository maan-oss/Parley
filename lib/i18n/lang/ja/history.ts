import type { Translation } from "../../types";
import type { en } from "../../ns/history";

export const ja: Translation<typeof en> = {
  "title": "このデバイスに以前のメッセージを共有しますか？",
  "newDevice": "新しいデバイス",
  "asked": "{time}にリクエストあり",
  "onlyKnown": "見覚えのあるデバイスにだけ共有してください。以前のメッセージは、そのデバイスだけが開けるように暗号化されます。",
  "share": "共有",
  "notNow": "今はしない",
  "sharing": "以前のメッセージを共有しています…",
  "waitFrom": "以前のメッセージをここに移すには、{device} で Parley を開いて［共有］をタップしてください。",
  "waitAny": "以前のメッセージをここに移すには、もう一方のデバイスで Parley を開いて［共有］をタップしてください。",
  "arriving": "以前のメッセージを移しています…",
  "arrived": "以前のメッセージが届きました",
  "missed": "もう一方のデバイスから応答がありませんでした。",
  "offerTitle": "以前のチャットをここに移しますか？",
  "offerFrom": "{device} に以前のメッセージを送るよう頼みます。そちらで承認するまで何も移りません。",
  "offerAny": "もう一方のデバイスに以前のメッセージを送るよう頼みます。そちらで承認するまで何も移りません。",
  "offerYes": "ここに移す",
  "native.onOther_one": "以前のメッセージ{count}件がほかのデバイスにあります。いずれかで Parley を開き、［共有］をタップすると、ここで読めます。",
  "native.onOther_other": "以前のメッセージ{count}件がほかのデバイスにあります。いずれかで Parley を開き、［共有］をタップすると、ここで読めます。",
  "range.title": "どこまでさかのぼりますか？",
  "range.month": "過去1か月",
  "range.half": "過去6か月",
  "range.year": "過去1年",
  "range.all": "すべて",
  "range.background": "届くまでの間もチャットを続けられます。すべてバックグラウンドで行われます。",
};

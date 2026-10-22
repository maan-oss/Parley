import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const ja: Translation<typeof en> = {
  "attach.photos": "写真",
  "attach.camera": "カメラ",
  "attach.audio": "音声",
  "sending.photo": "写真を送信中",
  "sending.photos_one": "写真 {count}枚を送信中",
  "sending.photos_other": "写真 {count}枚を送信中",
  "sending.video": "動画を送信中",
  "sending.viewOncePhoto": "1回だけ見られる写真を送信中",
  "sending.viewOnceVideo": "1回だけ見られる動画を送信中",
  openPhoto: "写真を開く",
  openPhotoOf: "写真 {index} / {count} を開く",
  photoUnavailable: "写真を表示できません",
  playVideo: "動画を再生",
  videoLength: "動画 · {length}",
  tapToLoad: "タップして読み込む",
  loadPhoto: "写真を読み込む",
  loadPhotos_one: "写真 {count}枚を読み込む",
  loadPhotos_other: "写真 {count}枚を読み込む",
  loadVideo: "動画を読み込む",
  "viewOnce.title": "1回だけ表示",
  "viewOnce.photoTitle": "1回だけ見られる写真",
  "viewOnce.videoTitle": "1回だけ見られる動画",
  "viewOnce.notOpened": "まだ開かれていません",
  "viewOnce.opened": "開封済み",
  "viewOnce.openedBy_one": "{count}人が開封",
  "viewOnce.openedBy_other": "{count}人が開封",
  "viewOnce.openPhoto": "1回だけ見られる写真を開く",
  "viewOnce.openVideo": "1回だけ見られる動画を開く",

  "editor.label": "写真を編集",
  "editor.close": "編集を閉じる",
  "editor.crop": "切り抜き",
  "editor.cropZoom": "切り抜きと拡大",
  "editor.rotate": "90°回転",
  "editor.cropArea": "切り抜き範囲、{width} × {height}。矢印キーで移動、Shift と矢印キーでサイズ変更、Enter で完了します。",
  "editor.caption": "キャプションを追加",
  "editor.captionLabel": "キャプション",
  "editor.noCaption": "1回だけ見られる写真には、キャプションを付けられません",
  "editor.viewOnceOn": "1回だけ表示：オン",
  "editor.send": "写真を送信",
  "viewer.label": "写真 {index} / {count}",
  "viewer.position": "{index} / {count}",
  "viewer.close": "写真を閉じる",
  "viewer.save": "写真を保存",
  "viewer.photo": "写真 {index}",
  "viewer.previous": "前の写真",
  "viewer.next": "次の写真",
  "viewer.closeOncePhoto": "1回だけ見られる写真を閉じる",
  "viewer.closeOnceVideo": "1回だけ見られる動画を閉じる",
  "viewer.oncePhoto": "この写真は1回だけ表示できます",
  "viewer.onceVideo": "この動画は1回だけ表示できます",
  "viewer.sentAt": "{day} {time}",
  "viewer.video": "動画",
  "viewer.saveVideo": "動画を保存",
  "viewer.fullscreen": "全画面表示",
  "viewer.exitFullscreen": "全画面表示を終了",
  "viewer.play": "再生",
  "viewer.pause": "一時停止",
  "viewer.seek": "再生位置",
  "viewer.mute": "ミュート",
  "viewer.unmute": "ミュート解除",
  "location.naming": "場所の名前を調べています…",
  "location.accuracy": "約{distance}以内の精度",
  "location.relocate": "現在地を再取得",
  "sticker.pack.moods": "気分",
  "sticker.pack.critters": "いきもの",
  "sticker.pack.treats": "おやつとアイテム",
  "sticker.hi": "やあ",
  "sticker.love": "大好き",
  "sticker.lol": "爆笑",
  "sticker.yay": "やった",
  "sticker.lit": "最高",
  "sticker.woo": "ワーイ",
  "sticker.aww": "かわいい",
  "sticker.boo": "ブー",
  "sticker.ball": "ボール",
  "sticker.up": "上昇",
  "sticker.star": "星",
  "sticker.waddle": "よちよち",
  "photo.profile": "プロフィール写真",
  "photo.group": "グループの写真",
  "photo.channel": "チャンネルの写真",
  "photo.viewProfile": "プロフィール写真を表示",
  "photo.viewGroup": "グループの写真を表示",
  "photo.viewChannel": "チャンネルの写真を表示",
  "photo.addProfile": "プロフィール写真を追加",
  "photo.addGroup": "グループの写真を追加",
  "photo.addChannel": "チャンネルの写真を追加",
  "photo.changeProfile": "プロフィール写真を変更",
  "photo.changeGroup": "グループの写真を変更",
  "photo.changeChannel": "チャンネルの写真を変更",
  "photo.removeProfile": "プロフィール写真を削除しますか？",
  "photo.removeGroup": "グループの写真を削除しますか？",
  "photo.removeChannel": "チャンネルの写真を削除しますか？",
  "photo.removeBodyProfile": "代わりに、相手にはあなたのイニシャルが表示されます。",
  "photo.removeBodyOther": "代わりに、メンバー全員にイニシャルが表示されます。",
  "photo.uploadNew": "新しい写真をアップロード",
  "photo.upload": "写真をアップロード",
  "photo.take": "写真を撮る",
  "photo.gallery": "ギャラリーから選ぶ",
  "photo.view": "写真を表示",
  "photo.remove": "写真を削除",
  "photo.removeAction": "削除",
  "banner.title": "バナー",
  "banner.add": "バナーを追加",
  "banner.change": "バナーを変更",
  "banner.upload": "バナーを選ぶ",
  "banner.uploadNew": "新しいバナーを選ぶ",
  "banner.view": "バナーを表示",
  "banner.remove": "バナーを削除",
  "banner.removeBody": "プロフィールを見られる全員から、バナーが削除されます。",
  "banner.removeAction": "削除",
  "photo.cropLabel": "{title}：移動と拡大縮小",
  "photo.hintDesktop": "ドラッグで移動。スクロールまたはスライドで拡大縮小します。",
  "photo.hintPhone": "ドラッグで移動。ピンチまたはスライドで拡大縮小します。",
  "photo.stage": "写真の切り抜き。矢印キーで移動、プラスとマイナスで拡大縮小、0 でリセットします。",
  "photo.stageRole": "切り抜き範囲",
  "photo.zoomOut": "縮小",
  "photo.zoomIn": "拡大",
  "photo.zoom": "拡大縮小",
  "photo.saving": "保存しています…",
  "photo.save": "写真を保存",
  "files.title": "ファイル",
  "files.add": "ファイルを追加",
  "files.empty": "保存したファイルはまだありません",
  "files.emptyText": "どのチャットからでも、写真・動画・ボイスメッセージ・ドキュメントを「自分のファイルに保存」から保存できます。ここからファイルを追加することもできます。見られるのはあなただけです。",
  "files.total_one": "{count}件のファイル · {size}",
  "files.total_other": "{count}件のファイル · {size}",
  "files.saved": "自分のファイルに保存しました",
  "files.uploading": "アップロード中…",
  "sendOriginal": "オリジナルを送信",
  "sendOriginalOn": "撮影したままの元のファイルを送信します",
  "attach.gallery": "Gallery", // en
  "attach.event": "Event", // en
  "videoSend.label": "Send video", // en
  "videoSend.preview": "The video you’re sending", // en
  "videoSend.close": "Don’t send this video", // en
  "editor.undoStep": "Undo", // en
  "editor.reset": "Reset", // en
  "editor.originalNoEdits": "Send original sends the photo as it was taken, without your edits.", // en
  "editor.addText": "Add text", // en
  "editor.draw": "Draw", // en
  "editor.penSize": "Pen size", // en
  "editor.textSize": "Text size", // en
  "editor.colour": "Colour", // en
  "editor.color.white": "White", // en
  "editor.color.black": "Black", // en
  "editor.color.red": "Red", // en
  "editor.color.orange": "Orange", // en
  "editor.color.yellow": "Yellow", // en
  "editor.color.green": "Green", // en
  "editor.color.blue": "Blue", // en
  "editor.color.purple": "Purple", // en
  "editor.textBox": "Text on a colour box", // en
  "editor.textField": "Text", // en
  "editor.textPlaceholder": "Type something", // en
  "editor.textItem": "Text: {text}", // en
  "editor.textHint": "Drag to move it, pinch to resize or turn it, tap to change it. With the keyboard, arrow keys move it, plus and minus resize it, Enter changes it and Delete removes it.", // en
  "editor.releaseToDelete": "Let go to delete the text", // en
};

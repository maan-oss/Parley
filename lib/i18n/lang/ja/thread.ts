import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const ja: Translation<typeof en> = {
  "scam.title": "このチャットには注意してください",
  "scam.body": "{name} は連絡先に登録されておらず、メッセージの一部が詐欺のように見えます。コードや PIN を教えたり、お金を送ったりしないでください。",
  "scam.block": "ブロック",
  "scam.report": "報告",
  "scam.trust": "このチャットを信頼する",
  gone: "このチャットは、もうありません",
  goneText: "削除されたか、リンクが間違っているかもしれません。他のチャットは一覧にあります。",
  label: "{name} とのチャット",
  blocked: "ブロック中",
  tapForInfo: "タップして情報を表示",
  channelSubtitle_one: "メンバー {count} 人 · お知らせ",
  channelSubtitle_other: "メンバー {count} 人 · お知らせ",
  noLongerIn: "あなたはこのグループに、もう参加していません",
  justYou: "あなただけ",
  typingNames_one: "{names} が入力中です",
  typingNames_other: "{names} が入力中です",
  typingNamed: "{name} が入力中です",
  typingSomeone: "誰かが入力中です",
  recordingNames_one: "{names} が録音中です",
  recordingNames_other: "{names} が録音中です",
  moreOptions: "その他のオプション",
  youBlocked: "{name} をブロックしています。",
  unblock: "ブロック解除",
  adminsOnlyChannel: "このチャンネルに投稿できるのは管理者だけです。",
  adminsOnlySend: "メッセージを送れるのは管理者だけです",
  clearBody: "このチャットのあなたのコピーからメッセージが削除されます。チャットは一覧に残ります。",
  edited: "編集済み",
  forwarded: "転送",
  someone: "誰か",
  statusQuote: "{name} · ステータス",
  unreadDivider_one: "未読のメッセージ {count} 件",
  unreadDivider_other: "未読のメッセージ {count} 件",
  deleteMany_one: "メッセージ {count} 件を削除しますか？",
  deleteMany_other: "メッセージ {count} 件を削除しますか？",
  "call.video": "ビデオ通話",
  "call.voice": "音声通話",
  "search.inChat": "チャット内を検索",
  "search.placeholder": "このチャットを検索",
  "search.found_one": "{count} 件見つかりました",
  "search.found_other": "{count} 件見つかりました",
  "search.close": "検索を閉じる",
  "search.none": "一致するメッセージはありません。",
  "select.cancel": "選択を取り消す",
  "pinned.go": "固定されたメッセージに移動",
  "pinned.one": "固定されたメッセージ",
  "pinned.many_one": "固定 · メッセージ {count} 件",
  "pinned.many_other": "固定 · メッセージ {count} 件",
  "pinSheet.title": "メッセージを固定",
  "pinSheet.day": "24 時間",
  "pinSheet.week": "7 日間",
  "pinSheet.month": "30 日間",
  "pinSheet.note": "選んだ期間、チャットの一番上に表示されます。",
  "pinSheet.full": "このチャットには、すでに {count} 件のメッセージが固定されています。先に 1 件の固定を解除してください。",
  "scheduled.edit": "予約した通話を編集",
  "scheduled.today": "今日 {time} に通話",
  "scheduled.tomorrow": "明日 {time} に通話",
  "scheduled.on": "{day} {time} に通話",
  "scheduled.video": "ビデオ",
  "scheduled.voice": "音声",
  "intro.channel": "このチャンネルに投稿できるのは管理者だけです。",
  "intro.self": "ここに書いたものは、あなただけが読めます。",
  "intro.disappearing": "{length} 後に消えます",
  "export.deleted": "（削除済み）",
  "forward.title": "転送先",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "転送しました",
  "forward.done_other": "{count} 件のメッセージを転送しました",
  "forward.partial_one": "{count} 件を転送しました。「一度だけ表示」のメッセージとリアルタイムの位置情報は転送できません。",
  "forward.partial_other": "{count} 件を転送しました。「一度だけ表示」のメッセージとリアルタイムの位置情報は転送できません。",
  "forward.none": "「一度だけ表示」のメッセージとリアルタイムの位置情報は転送できません。",
  "react.bar": "メッセージにリアクション",
  "react.with": "{emoji} でリアクション",
  "react.open": "リアクション",
  "msg.reply": "返信",
  "msg.forward": "転送",
  "msg.saveToFiles": "自分のファイルに保存",
  "msg.star": "スターを付ける",
  "msg.unstar": "スターを外す",
  "msg.pin": "固定",
  "msg.unpin": "固定を解除",
  "msg.select": "選択",
  "msg.edit": "編集",
  "msg.info": "メッセージの情報",
  "msg.deleteForMe": "自分のために削除",
  "msg.deleteForEveryone": "全員から削除",
  "msg.options": "メッセージのオプション",
  "preview.deleted": "このメッセージは削除されました",
  "preview.photo": "写真",
  "preview.photos_one": "写真 {count} 枚",
  "preview.photos_other": "写真 {count} 枚",
  "preview.video": "動画",
  "preview.document": "ドキュメント",
  "preview.voice": "ボイスメッセージ",
  "preview.voiceLength": "ボイスメッセージ · {seconds} 秒",
  "preview.contact": "連絡先",
  "preview.contactNamed": "連絡先 · {name}",
  "preview.poll": "投票",
  "preview.event": "イベント",
  "preview.eventNamed": "イベント · {title}",
  "preview.pollNamed": "投票 · {question}",
  "preview.location": "位置情報",
  "preview.live": "リアルタイムの位置情報",
  "preview.liveEnded": "リアルタイムの位置情報の共有が終了しました",
  "preview.sticker": "スタンプ",
  "preview.message": "メッセージ",
  waiting: "このメッセージを待っています。少し時間がかかることがあります。",
  askAgain: "もう一度依頼",
  askedAgain: "もう一度依頼しました。相手の端末がオンラインになると届きます。",
  askAgainFailed: "このメッセージは、ここからはもう一度依頼できません。",
  "event.new": "新しいイベント",
  "event.send": "イベントを送信",
  "event.title": "イベント名",
  "event.place": "場所（任意）",
  "event.going": "参加",
  "event.maybe": "未定",
  "event.cantGo": "不参加",
  "event.goingNames": "参加: {names}",
  "doc.pages_one": "{count} ページ",
  "doc.pages_other": "{count} ページ",
  "doc.download": "ダウンロード",
  "contact.unavailable": "連絡先は利用できません",
  "contact.message": "メッセージ",
  "poll.single": "1 つ選択",
  "poll.multi": "1 つ以上選択",
  "poll.votes_one": "{count} 票",
  "poll.votes_other": "{count} 票",
  "poll.new": "新しい投票",
  "poll.send": "投票を送信",
  "schedule.menu": "メッセージを予約",
  "schedule.title": "メッセージを予約",
  "schedule.quickHour": "1 時間後",
  "schedule.quickEvening": "今晩",
  "schedule.quickMorning": "明日の朝",
  "schedule.date": "日付",
  "schedule.time": "時刻",
  "schedule.note": "アプリを閉じていても、選んだ時刻に Parley が送信します。",
  "schedule.typeFirst": "先にメッセージを入力してから、予約してください。",
  "schedule.booked": "{when} に送信されます。",
  "schedule.barTitle": "予約済み",
  "schedule.sendsAt": "{when} に送信",
  "schedule.hidden": "予約メッセージ",
  "schedule.sendNow": "今すぐ送信",
  "schedule.cancel": "キャンセル",
  "poll.question": "質問を入力",
  "poll.option": "選択肢 {n}",
  "poll.removeOption": "選択肢を削除",
  "poll.addOption": "選択肢を追加",
  "poll.multiple": "複数回答を許可",
  "voice.play": "ボイスメッセージを再生",
  "voice.pause": "ボイスメッセージを一時停止",
  "voice.yours": "あなたのボイスメッセージ",
  "voice.transcript": "文字起こし",
  "voice.theirs": "ボイスメッセージ",
  "voice.record": "ボイスメッセージを録音",
  "voice.recording": "録音中…",
  "voice.cancel": "録音をキャンセル",
  "voice.send": "ボイスメッセージを送信",
  "send.notSent": "送信されていません",
  "send.retry": "再試行",
  "send.cancel": "アップロードをキャンセル",
  "send.progress": "送信中、{percent}",
  "voice.holdHint": "長押しで録音、離すと送信",
  "voice.slideCancel": "スライドしてキャンセル",
  "voice.lockHint": "上にスライドしてロック",
  "voice.stop": "停止して聴く",
  "voice.delete": "録音を削除",
  "voice.playRecording": "録音を再生",
  "voice.pauseRecording": "録音を一時停止",
  "voice.locked": "録音中です。終わったら送信してください。",
  "voice.cancelled": "録音を削除しました",
  "voice.level": "音量",
  "mention.message": "{name} にメッセージ",
  "mention.everyone": "このグループの全員",
  "mention.list": "メンションする人を選ぶ",
  "composer.placeholder": "メッセージ",
  "composer.editPlaceholder": "メッセージを編集",
  "composer.editing": "メッセージを編集中",
  "composer.emoji": "絵文字とスタンプ",
  "composer.attach": "添付",
  "composer.closeAttach": "添付を閉じる",
  "composer.send": "送信",
  "composer.saveEdit": "編集を保存",
  "composer.exited": "このグループには、もうメッセージを送れません。",
  "location.current": "現在地",
  "location.openMaps": "マップで開く",
  "location.liveUntil": "{time} まで共有",
  "location.updated": "{time} に更新",
  "location.lastUpdated": "最終更新 {time}",
  "location.stop": "共有を停止",
  "location.share": "位置情報を共有",
  "location.blockedTitle": "位置情報へのアクセスがブロックされています",
  "location.unavailableTitle": "現在地を取得できません",
  "location.blockedBody": "このブラウザーでは、Parley があなたの位置を確認できません。ブラウザーの設定でこのサイトの位置情報を許可してから、もう一度お試しください。",
  "location.unavailableBody": "この端末では現在地を特定できませんでした。位置情報がオンになっているか確認してから、もう一度お試しください。",
  "location.finding": "現在地を取得しています…",
  "location.sendCurrent": "現在地を送信",
  "location.accuracy": "{distance} 以内の精度",
  "location.waiting": "現在地を待っています",
  "location.shareLive": "リアルタイムの位置情報を共有",
  "location.liveHint": "この端末で Parley を開いている間、約 15 秒ごとにここで更新されます。",
  "location.liveFor": "リアルタイムの位置情報を共有する時間",
  "emoji.smileys": "顔",
  "emoji.gestures": "ジェスチャー",
  "emoji.hearts": "ハート",
  "emoji.food": "食べ物",
  "emoji.nature": "自然",
  "emoji.travel": "旅行",
  "emoji.gifs": "GIF",
  "emoji.stickers": "スタンプ",
  "emoji.insert": "{emoji} を挿入",
  "emoji.tab": "絵文字",
  "emoji.search": "絵文字を検索",
  "emoji.recent": "最近使った絵文字",
  "emoji.activities": "アクティビティ",
  "emoji.objects": "オブジェクト",
  "emoji.noResults": "「{query}」に一致する絵文字はありません",
  "emoji.searchNote": "英語の名前で検索します",
  "emoji.skinTone": "肌の色",
  "emoji.tone0": "標準",
  "emoji.tone1": "明るい",
  "emoji.tone2": "やや明るい",
  "emoji.tone3": "中間",
  "emoji.tone4": "やや濃い",
  "emoji.tone5": "濃い",
  "composer.keyboard": "キーボードを表示",
  "gif.search": "GIF を検索",
  "gif.none": "GIF が見つかりませんでした。",
  "gif.send": "この GIF を送信",
  "gif.powered": "GIPHY 提供",
  "contactSheet.title": "連絡先を共有",
  "contactSheet.search": "名前、ユーザー名、番号で検索",
  "contactSheet.contacts": "連絡先",
  "contactSheet.noMatch": "該当する人はまだいません。",
  "contactSheet.empty": "チャットや通話をした相手が、ここに表示されます。",
  "wallpaper.title": "チャットのテーマ",
  "wallpaper.applied": "{name} を適用しました",
  "wallpaper.chatOnly": "チャットのテーマは、このチャットだけに適用されます。",
  "wallpaper.defaultHint": "独自のテーマがないチャットに使われます。",
  "wallpaper.default": "標準",
  "wallpaper.paper": "ペーパー",
  "wallpaper.dusk": "夕暮れ",
  "wallpaper.ocean": "海",
  "wallpaper.ember": "残り火",
  "wallpaper.moss": "苔",
  "background.label": "背景 {name}",
  "disappearing.title": "消えるメッセージ",
  "disappearing.off": "オフ",
  "disappearing.offHint": "削除するまでメッセージは残ります",
  "disappearing.dayHint": "1 日後にメッセージが消えます",
  "disappearing.weekHint": "1 週間後にメッセージが消えます",
  "disappearing.monthsHint": "3 か月後にメッセージが消えます",
  "disappearing.note": "新しいメッセージにはこの設定が適用されます。既存のメッセージには影響しません。",
  "disappearing.offToast": "消えるメッセージをオフにしました",
  "disappearing.onToast": "{length} 後にメッセージが消えます",
  "info.sent": "送信済み",
  "info.sending": "送信中",
  "info.delivered": "配信済み",
  "info.notDelivered": "まだ配信されていません",
  "info.read": "既読",
  "info.notRead": "まだ既読になっていません",
  "info.sentToGroup_one": "このグループの他の {count} 人に送信しました。",
  "info.sentToGroup_other": "このグループの他の {count} 人に送信しました。",
  "info.sentToChannel_one": "このチャンネルの他の {count} 人に送信しました。",
  "info.sentToChannel_other": "このチャンネルの他の {count} 人に送信しました。",
  "preview.deletedYou": "あなたがこのメッセージを削除しました",
  deleteOne: "メッセージを削除しますか？",
  scrollDown: "最新のメッセージへ",
  messages: "メッセージ",
  newBelow_one: "新しいメッセージ {count} 件",
  newBelow_other: "新しいメッセージ {count} 件",
  "react.more": "その他のリアクション",
  "react.title": "リアクション",
  "react.all": "すべて {count}",
  "react.tapToRemove": "タップして削除",
  "react.summary_one": "リアクション {count} 件。誰がリアクションしたかを表示",
  "react.summary_other": "リアクション {count} 件。誰がリアクションしたかを表示",
  "voice.speed": "再生速度 {speed}",
  "voice.position": "ボイスメッセージの再生位置",
  "doc.open": "{name} を開く",
  "poll.viewVotes": "投票を見る",
  "poll.noVotes": "投票はありません",
  "reply.label": "{name} への返信: {text}",
  "reply.labelYou": "あなたのメッセージへの返信: {text}",
  "contact.saveName": "{name} を連絡先に保存",
  "pinned.of": "固定されたメッセージ {total} 件中 {index} 件目",
  "pinned.all": "固定されたメッセージ",
  "pinned.until": "{when} まで固定",
  "tray.remove": "この写真を削除",
  "tray.photo": "写真 {total} 枚中 {index} 枚目",
  "tray.previous": "前の写真",
  "tray.next": "次の写真",
  "tray.show": "写真 {total} 枚中 {index} 枚目を表示",
  "tray.add": "写真を追加",
  "tray.caption": "キャプションを追加",
  "contactSheet.unpick": "{name} を外す",
  "contactSheet.send_one": "連絡先を送信",
  "contactSheet.send_other": "連絡先 {count} 件を送信",
  "contactSheet.pick": "共有する相手を選ぶ",
  "schedule.actionAt": "{when} に予約",
  "schedule.prevMonth": "前の月",
  "schedule.nextMonth": "次の月",
  "schedule.hour": "時",
  "schedule.minute": "分",
  "schedule.period": "午前または午後",
  "info.noTime": "時刻は記録されていません",
  "msg.privately": "個別にメッセージを送る",
  "recordingVideoNames_one": "{names} が録画中です",
  "recordingVideoNames_other": "{names} が録画中です",
  "preview.videoNote": "ビデオメッセージ",
  "videoNote.record": "ビデオメッセージを録画",
  "videoNote.holdHint": "長押しで録画、離すと送信",
  "videoNote.switchToVideo": "ビデオメッセージに切り替え",
  "videoNote.switchToVoice": "ボイスメッセージに切り替え",
  "videoNote.send": "ビデオメッセージを送信",
  "videoNote.flip": "カメラを切り替え",
  "videoNote.camera": "カメラのプレビュー",
  "videoNote.time": "録画時間",
  "videoNote.locked": "ビデオメッセージを録画中です。終わったら送信してください。",
  "videoNote.hold": "ビデオメッセージを録画中です。離すと送信します。",
  "videoNote.limitSent": "ビデオメッセージは最長1分のため、送信しました。",
  "videoNote.play": "ビデオメッセージを再生",
  "videoNote.pause": "ビデオメッセージを一時停止",
  "videoNote.length": "ビデオメッセージ · {length}",
  "videoNote.load": "ビデオメッセージを読み込む",
  "videoNote.muted": "音声なしで再生中",
  "videoNote.yours": "あなたのビデオメッセージ",
  "videoNote.theirs": "ビデオメッセージ",
  "intro.encrypted": "メッセージと通話はエンドツーエンドで暗号化されています。内容を読んだり、聞いたり、共有したりできるのは、このチャットの参加者だけです。",
  "intro.learnMore": "詳しく見る",
  "intro.encryptedGroup": "メッセージと通話はエンドツーエンドで暗号化されています。内容を読んだり、聞いたり、共有したりできるのは、このグループのメンバーだけです。",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "まだ過ぎていない時刻を選んでください。",
  "wallpaper.doodles": "落書き",
  "wallpaper.sage": "セージ",
  "wallpaper.mint": "ミント",
  "wallpaper.sky": "空",
  "wallpaper.iris": "アイリス",
  "wallpaper.lavender": "ラベンダー",
  "wallpaper.blush": "ほんのりピンク",
  "wallpaper.peach": "ピーチ",
  "wallpaper.butter": "バター",
  "sticker.search": "スタンプを検索",
  "sticker.searchNote": "スタンプの名前で検索します",
  "sticker.noResults": "「{query}」に一致するスタンプはありません",
  "sticker.sections": "スタンプパック",
  "sticker.recent": "最近使ったもの",
  "sticker.favourites": "お気に入り",
  "sticker.yours": "マイスタンプ",
  "sticker.create": "作成",
  "sticker.createLabel": "写真からスタンプを作成",
  "sticker.sendNamed": "スタンプを送信：{name}",
  "sticker.addFavourite": "お気に入りに追加",
  "sticker.removeFavourite": "お気に入りから削除",
  "sticker.favourited": "お気に入りのスタンプに追加しました",
  "sticker.unfavourited": "お気に入りのスタンプから削除しました",
  "sticker.favouriteFailed": "このスタンプをこの端末に保存できませんでした。",
  "sticker.delete": "スタンプを削除",
  "sticker.deleted": "スタンプを削除しました",
  "sticker.credit": "アニメーションスタンプ：Google の Noto Emoji（CC BY 4.0 ライセンス）",
  "stickerMaker.title": "新しいスタンプ",
  "stickerMaker.preview": "スタンプの仕上がりイメージ",
  "stickerMaker.hint": "写真をドラッグして位置を調整します。ピンチまたはスライダーで拡大縮小します。",
  "stickerMaker.zoom": "拡大縮小",
  "stickerMaker.zoomIn": "拡大",
  "stickerMaker.zoomOut": "縮小",
  "stickerMaker.shape": "スタンプの形",
  "stickerMaker.rounded": "角丸",
  "stickerMaker.cutOut": "人物を切り抜く",
  "stickerMaker.cutting": "人物を探しています…",
  "stickerMaker.noPerson": "この写真には切り抜ける人物がいないため、角丸のままになります。",
  "stickerMaker.cutFailed": "この端末では切り抜きを利用できないため、角丸のままになります。",
  "stickerMaker.outline": "白い縁取り",
  "stickerMaker.send": "スタンプを送信",
  "sticker.sendPicture": "このスタンプを送信",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
};

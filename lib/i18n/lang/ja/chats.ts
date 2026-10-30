import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ja: Translation<typeof en> = {
  "new.chooseContacts": "連絡先を選択",
  "new.checkContacts_one": "{count} 件の連絡先を確認",
  "new.checkContacts_other": "{count} 件の連絡先を確認",
  "new.noNumbers": "電話番号が登録されている連絡先はありません。",
  "new.contactsDenied": "Parley が連絡先にアクセスするには許可が必要です。スマートフォンの設定で許可してください。",
  "imported": "読み込んだチャット",
  "new.fromContacts": "スマホの連絡先から",
  "new.fromContactsHint": "連絡先の番号を確認します",
  "new.importing": "確認しています…",
  "new.importNote": "Parleyはこれらの番号を一度だけ確認し、どの番号も保存しません。",
  "new.importNone": "これらの番号は、Parleyに登録されていません。",
  title: "チャット",
  backToChats: "チャットに戻る",
  archived: "アーカイブ",
  locked: "ロックされたチャット",
  starred: "スター付きメッセージ",
  newChat: "新規チャット",
  messageYourself: "自分にメッセージ",
  messageYourselfHint: "自分用のメモやリマインダー",
  hideList: "チャット一覧を隠す",
  showList: "チャット一覧を表示",
  lockAgain: "チャットを再びロック",
  lockedHidden: "ロックされたチャットを再び非表示にしました",
  lockedNote: "PINで開くまで、チャットと検索には表示されません。これらのチャットからの通知には、名前やメッセージは表示されません。",
  lockedNew: "ロックされたチャット、新着メッセージ",
  typing: "入力中",
  typingNames_one: "{names}が入力中",
  typingNames_other: "{names}が入力中",
  recording: "音声を録音中",
  recordingNames_one: "{names}が音声を録音中",
  recordingNames_other: "{names}が音声を録音中",
  mentionYou: "@あなた",
  mentioned: "メンションされました",
  unread_one: "未読 {count}件",
  unread_other: "未読 {count}件",
  unreadMuted_one: "未読 {count}件（ミュート中）",
  unreadMuted_other: "未読 {count}件（ミュート中）",
  selected_one: "{count}件選択中",
  selected_other: "{count}件選択中",
  "filter.label": "チャットを絞り込む",
  "filter.all": "すべて",
  "filter.unread": "未読",
  "filter.groups": "グループ",
  "filter.personal": "個人",
  "folders.new": "新規フォルダ",
  "folders.edit": "フォルダを編集",
  "folders.name": "フォルダ名",
  "folders.chats": "このフォルダのチャット",
  "folders.hint": "チャット一覧でこのフォルダの下に表示するチャットを選んでください。",
  "folders.delete": "フォルダを削除",
  "folders.deleteTitle": "このフォルダを削除しますか？",
  "folders.deleteBody": "フォルダ内のチャットはチャット一覧に残ります。削除されるのはフォルダだけです。",
  "folders.deleteAction": "削除",
  "folders.noChats": "先にチャットを始めてから、フォルダに追加してください。",
  "folders.limit": "フォルダの上限に達しました。新しく作るには、既存のフォルダを1つ削除してください。",
  "search.placeholder": "検索、または新規チャットを開始",
  "search.locked": "ロックされたチャットを検索",
  "search.label": "チャットを検索",
  "search.clear": "検索をクリア",
  "menu.newGroup": "新規グループ",
  "menu.newBroadcast": "新規ブロードキャストリスト",
  "menu.refresh": "更新",
  "menu.markAllRead": "すべて既読にする",
  "menu.settings": "チャットの設定",
  "menu.keyboard": "キーボードショートカット",
  "shortcut.add": "ショートカットを追加",
  "shortcut.remove": "ショートカットを削除",
  "shortcut.added": "ショートカットを追加しました",
  "shortcut.removed": "ショートカットを削除しました",
  "shortcut.list": "ショートカット",
  "shortcut.open": "{name}を開く",
  "row.pin": "チャットを固定",
  "row.unpin": "固定を解除",
  "row.markRead": "既読にする",
  "row.markUnread": "未読にする",
  "row.archive": "アーカイブする",
  "row.unarchive": "アーカイブを解除",
  "row.delete": "チャットを削除",
  "row.options": "{name}のオプション",
  "swipe.pin": "固定",
  "swipe.unpin": "固定解除",
  "swipe.archive": "アーカイブ",
  "swipe.restore": "戻す",
  "empty.title": "まだチャットがありません",
  "empty.text": "名前、ユーザー名、電話番号で Parley の相手を探して、チャットを始めましょう。",
  "empty.action": "相手を探す",
  "empty.noMatch": "「{query}」に一致するチャットはありません。",
  "empty.archived": "アーカイブされたチャットはありません。",
  "empty.locked": "ロックされたチャットはありません。",
  "empty.filter": "この絞り込みに該当するチャットはありません。",
  "desktop.title": "デスクトップ版 Parley",
  "desktop.hint": "チャットを選んで始めてください。{keys}を使うと、すべてのチャットとメッセージを検索できます。",
  "desktop.signedIn": "{name}としてサインイン中",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "スペース",
  "new.search": "名前、ユーザー名、電話番号",
  "new.broadcastHint": "1つのメッセージを、それぞれの相手に個別に送信",
  "new.contacts": "連絡先",
  "new.opening": "開いています…",
  "new.onParley": "Parleyのユーザー",
  "new.noMatch": "一致するユーザーが Parley にいません。綴りを確認するか、相手にユーザー名を教えてもらってください。",
  "new.emptyText": "名前、ユーザー名、電話番号で検索してください。チャットするには、相手が Parley のアカウントを持っている必要があります。",
  "group.search": "相手を検索",
  "group.selected": "選択中",
  "group.hint": "Parley の相手を検索して追加してください。追加できるのは、アカウントを持つ相手だけです。",
  "group.choose": "1人以上選んでください",
  "group.name": "グループ名",
  "group.description": "説明（任意）",
  "group.inCommunity": "このグループは{name}に含まれます。",
  "group.members_one": "メンバー · {count}人",
  "group.members_other": "メンバー · {count}人",
  "group.creating": "作成しています…",
  "group.create": "グループを作成",
  "group.created": "グループ「{name}」を作成しました",
  "starredEmpty.title": "スター付きメッセージはありません",
  "starredEmpty.text": "メッセージを長押しして「スター」を選ぶと、ここに表示されます。",
  starredUnstar: "スターを外す",
  "nav.label": "メイン",
  "nav.chats": "チャット",
  "nav.people": "人を探す",
  "nav.updates": "アップデート",
  "nav.groups": "グループ",
  "nav.calls": "通話",
  "nav.settings": "設定",
  "nav.updatesNew": "{label}、新しいアップデートあり",
  "nav.badgeMax": "{count}+",
  "nav.profile": "プロフィール",
  "nav.search": "検索（Ctrl K）",
  "nav.themeLight": "テーマ：ライト",
  "nav.themeDark": "テーマ：ダーク",
  "nav.newChat": "新規チャットを開始",
  "connection.connecting": "接続しています…",
  "connection.waiting": "ネットワークを待っています",
  "connection.back": "接続しました",
  "nav.unread_one": "{label}、未読メッセージ {count}件",
  "nav.unread_other": "{label}、未読メッセージ {count}件",
  "palette.placeholder": "チャットとメッセージを検索",
  "palette.noMessages": "メッセージはまだありません",
  "palette.fromYou": "あなた：{text}",
  "palette.contact": "連絡先",
  "palette.group": "グループ",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "「{query}」に一致するものはありません。",
  "palette.move": "移動",
  "palette.open": "開く",
  "palette.toggle": "切り替え",
  "alert.locked": "ロックされたチャットに新しいメッセージ",
  "alert.newMessage": "新しいメッセージ",
  "alert.mentioned": "{name}が{chat}であなたをメンションしました",
  "alert.fromSender": "{name}：{text}",
  refreshed: "最新の状態です",
  "search.archived": "アーカイブされたチャットを検索",
  "search.messages": "メッセージ",
  "swipe.mute": "ミュート",
  "swipe.unmute": "ミュート解除",
  "swipe.read": "既読",
  "swipe.unread": "未読",
  archivedKeep: "新しいメッセージが届いても、これらのチャットはアーカイブされたままです。",
  archivedReturn: "新しいメッセージが届くと、チャットはチャット一覧に戻ります。",
  "palette.recent": "最近のチャット",
  resizeList: "チャット一覧のサイズを変更",
  "empty.showAll": "すべてのチャットを表示",
  "feedback.title": "不具合を報告",
  "feedback.intro": "何が起きたかを教えてください",
  "feedback.category": "どの内容ですか？",
  "feedback.optional": "任意",
  "feedback.label": "何が起きましたか？",
  "feedback.placeholder": "例：チャットをアーカイブしたら、一覧がスクロールできなくなりました。",
  "feedback.tooShort": "何が起きたかを、もう少し書いてください。",
  "feedback.limit": "この1時間に何度か報告が送信されています。少し時間をおいてから、もう一度お試しください。",
  "feedback.note": "表示していた画面とブラウザーの情報とともに送信されます。メッセージの内容は送信されません。",
  "feedback.send": "報告を送信",
  "feedback.sending": "送信しています…",
  "feedback.thanksTitle": "ご報告ありがとうございます",
  "feedback.thanksText": "報告は Parley チームに届いています。すべて目を通しています。",
  "feedback.cat.messages": "メッセージ",
  "feedback.cat.chats": "チャット一覧",
  "feedback.cat.calls": "通話",
  "feedback.cat.groups": "グループ",
  "feedback.cat.looks": "表示がおかしい",
  "feedback.cat.slow": "遅い・固まる",
  "feedback.cat.other": "その他",
  "nav.feedback": "フィードバック",
  "nav.themeCurrent": "現在",
  "menu.archive": "アーカイブしたチャット",
  "menu.allReadDone": "すべてのチャットを既読にしました",
  "menu.allReadAlready": "すべて確認済みです",
  "nav.theme": "テーマ",
  "nav.themeLightShort": "ライト",
  "nav.themeDarkShort": "ダーク",
  "recordingVideo": "動画を録画中",
  "recordingVideoNames_one": "{names}が動画を録画中",
  "recordingVideoNames_other": "{names}が動画を録画中",
  "new.scanQr": "QR コードをスキャン",
  "new.scanQrHint": "相手のコードをスキャンしてメッセージを送る",
  "contactLink.message": "メッセージ",
  "contactLink.opening": "開いています…",
  "contactLink.notNow": "今はしない",
  "contactLink.self": "これはあなた自身の QR コードです。相手がこれをスキャンすると、あなたにメッセージを送れます。",
  "contactLink.signedOut": "{name} にメッセージを送るには、Parley にサインインしてください。",
  "contactLink.invalidTitle": "この QR コードは無効になっています",
  "contactLink.invalidText": "リセットされた可能性があります。相手に現在のコードかリンクを聞いてください。",
  "contactLink.openParley": "Parley を開く",
  "requests.title": "Message requests", // en
  "requests.row_one": "Message requests, {count} waiting", // en
  "requests.row_other": "Message requests, {count} waiting", // en
  "requests.note": "Messages from people who aren’t in your contacts. They make no sound, and the sender won’t know you’ve read them until you accept.", // en
  "requests.search": "Search requests", // en
  "requests.empty": "No message requests", // en
  "requests.accept": "Accept", // en
  "requests.delete": "Delete", // en
  "requests.block": "Block", // en
  "requests.report": "Report", // en
  "requests.accepted": "{name} moved to Chats", // en
  "requests.deleted": "Request deleted", // en
  "requests.blocked": "{name} blocked", // en
  "requests.blockTitle": "Block {name}?", // en
  "requests.blockBody": "They won’t be able to message or call you, and this request is deleted.", // en
  "requests.panel": "Message request", // en
  "requests.notContact": "{name} isn’t in your contacts", // en
  "requests.noGroups": "No groups in common", // en
  "requests.oneGroup": "You’re both in {name}", // en
  "requests.groups_one": "{count} group in common", // en
  "requests.groups_other": "{count} groups in common", // en
  "requests.explain": "They won’t know you’ve read their messages until you accept. Replying accepts too.", // en
  "requests.scam": "Possible scam", // en
  "requests.addedBy": "Added by {name} · Tap to review", // en
  "requests.reviewGroup": "Waiting for you to review", // en
  "filter.favorites": "Favourites", // en
  "favorites.title": "Favourites", // en
  "favorites.add": "Add to Favourites", // en
  "favorites.remove": "Remove from Favourites", // en
  "favorites.added": "{name} added to Favourites", // en
  "favorites.removed": "{name} removed from Favourites", // en
  "favorites.full": "Favourites are full ({max}). Remove one first.", // en
  "favorites.edit": "Edit Favourites", // en
  "favorites.editNote": "The people and groups you pick, in your order. They show under Favourites in Chats, and the people at the top of Calls. Drag one by its handle to move it.", // en
  "favorites.none": "No favourites yet", // en
  "favorites.noneHint": "Add the people and groups you talk to most, to reach them in one tap.", // en
  "favorites.emptyText": "Add the chats you open most, and they wait here in your order.", // en
  "favorites.emptyAction": "Add favourites", // en
  "favorites.addTitle": "Add to Favourites", // en
  "favorites.addMore": "Add people or groups", // en
  "favorites.addOne": "Add {name}", // en
  "favorites.search": "Search chats", // en
  "favorites.noMatch": "No more chats to add", // en
  "favorites.count": "{shown} of {max}", // en
  "favorites.move": "Move {name}", // en
  "favorites.removeOne": "Remove {name} from Favourites", // en
  "favorites.group": "Group", // en
  "favorites.person": "Contact", // en
  "favorites.rowTitle": "Favourite", // en
  "favorites.rowHint": "Shows under Favourites in Chats", // en
  "search.groupsInCommon": "Groups in common", // en
  "search.withNames": "With {names}", // en
  "reminder.alertTitle": "Reminder", // en
  "reminder.alertBody": "You asked to be reminded about a message", // en
  "reminder.menu": "Remind me", // en
  "reminder.menuSet": "Reminder · {when}", // en
  "reminder.title": "Remind me about this message", // en
  "reminder.inHour": "In 1 hour", // en
  "reminder.tonight": "Tonight", // en
  "reminder.tomorrow": "Tomorrow morning", // en
  "reminder.custom": "Pick a day and time", // en
  "reminder.setAt": "Remind me {when}", // en
  "reminder.setFor": "Reminder set for {when}", // en
  "reminder.tomorrowAt": "Tomorrow, {time}", // en
  "reminder.dayAt": "{day}, {time}", // en
  "reminder.remove": "Remove reminder", // en
  "reminder.removed": "Reminder removed", // en
  "reminder.badTime": "Pick a time from a minute from now to a year ahead.", // en
  "reminder.note": "Only you see this reminder. What it’s about is sealed on your devices: Parley’s server keeps only when to remind you.", // en
  "reminder.body": "{name}: {text}", // en
  "reminder.bodyIn": "{name} in {chat}: {text}", // en
  "reminder.from": "A message from {name}", // en
  "reminder.fromIn": "A message from {name} in {chat}", // en
  "reminder.open": "Go to message", // en
  "reminder.dismiss": "Dismiss reminder", // en
  "reminder.gone": "This message is no longer in the chat", // en
  "reminder.set": "Reminder set", // en
  "reminder.yours": "Your message", // en
  "reminder.yoursIn": "Your message in {chat}", // en
  "update.ready": "Update ready", // en
  "update.restart": "Restart", // en
  "update.later": "Not now", // en
  "alerts.off": "Desktop alerts are off", // en
  "alerts.dismiss": "Dismiss", // en
  "select.start": "Select chats", // en
  "select.count": "{count} selected", // en
  "select.cancel": "Cancel selection", // en
  "select.bar": "Actions for the selected chats", // en
  "select.read": "Mark as read", // en
  "select.archive": "Archive", // en
  "select.favourite": "Favourite", // en
  "select.unfavourite": "Unfavourite", // en
  "select.mute": "Mute", // en
  "select.unmute": "Unmute", // en
  "select.delete": "Delete", // en
  "select.deleteTitle": "Delete the selected chats?", // en
  "select.deleteBody": "They leave your Chats list along with their messages. A group among them is left first.", // en
  "select.deleteAction": "Delete chats", // en
  "folders.addTo": "Add to folder", // en
  "folders.addToRow": "Show this chat under one of your folders", // en
  "folders.addToHint": "Tick the folders this chat should show under.", // en
  "folders.addToNone": "You don’t have any folders yet. Make one, then add this chat to it.", // en
  "folders.saved": "Folders saved", // en
  "select.marked_one": "{count} chat marked as read", // en
  "select.marked_other": "{count} chats marked as read", // en
  "select.archived_one": "{count} chat archived", // en
  "select.archived_other": "{count} chats archived", // en
  "select.deleted_one": "{count} chat deleted", // en
  "select.deleted_other": "{count} chats deleted", // en
  "select.muted_one": "{count} chat muted", // en
  "select.muted_other": "{count} chats muted", // en
  "select.unmuted_one": "{count} chat unmuted", // en
  "select.unmuted_other": "{count} chats unmuted", // en
  "select.favourited_one": "{count} chat added to favourites", // en
  "select.favourited_other": "{count} chats added to favourites", // en
  "select.unfavourited_one": "{count} chat taken out of favourites", // en
  "select.unfavourited_other": "{count} chats taken out of favourites", // en
};

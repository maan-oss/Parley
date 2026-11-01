import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ja: Translation<typeof en> = {
  "appLock.biometric": "指紋または顔でロック解除",
  "appLock.useBiometric": "指紋または顔を使う",
  "appLock.biometricReason": "Parley のロックを解除",
  "import.media.clear": "メディアを消去",
  "import.media.clearTitle": "すべての端末からメディアを削除しますか？",
  "import.media.clearText": "このチャットの写真、動画、ファイルはすべての端末から削除されます。メッセージはそのまま残ります。",
  "import.media.clearConfirm": "メディアを消去",
  "import.media.cleared": "メディアを削除しました",
  "import.contacts.title": "ファイルから連絡先",
  "import.contacts.text": "スマートフォン、iCloud、Google Contacts の連絡先ファイル（.vcf）を使用します。",
  "import.contacts.choose": "連絡先ファイルを選択",
  "import.contacts.count_one": "電話番号のある連絡先{count}件",
  "import.contacts.count_other": "電話番号のある連絡先{count}件",
  "import.contacts.find": "Parleyで検索",
  "import.contacts.error": "このファイルには電話番号のある連絡先がありません。",
  "import.row.title": "チャットを読み込む",
  "import.row.sub": "WhatsApp または Telegram からチャットを読み込みます",
  "import.title": "読み込んだチャット",
  "import.empty.title": "読み込んだチャットはありません",
  "import.empty.text": "インポートしたチャットはエンドツーエンドで暗号化されます。すべての端末に表示され、Parley では読めません。",
  "import.count_one": "{count} 件のメッセージ",
  "import.count_other": "{count} 件のメッセージ",
  "import.files_one": "{count} 個のファイル",
  "import.files_other": "{count} 個のファイル",
  "import.choose": "ファイルを選ぶ",
  "import.another": "別のファイルを選ぶ",
  "import.reading": "ファイルを読み込んでいます…",
  "import.review.title": "読み込む内容を選ぶ",
  "import.review.text": "読み込むチャットにチェックを入れてください。次に、各チャットで自分の名前を選びます。",
  "import.review.me": "どれがあなたの名前ですか？",
  "import.review.notSure": "わからない",
  "import.review.import_one": "{count} 件のチャットを読み込む",
  "import.review.import_other": "{count} 件のチャットを読み込む",
  "import.review.none": "チャットを選んでください",
  "import.saving": "読み込み中… {done} / {total}",
  "import.done.title": "チャットを読み込みました",
  "import.done.text": "チャットはここにあり、同期されると他の端末にも届きます。",
  "import.missing_one": "{count} 個のファイルがエクスポートに含まれていないため、表示できません。",
  "import.missing_other": "{count} 個のファイルがエクスポートに含まれていないため、表示できません。",
  "import.error.notExport": "WhatsApp または Telegram のエクスポートではありません。",
  "import.error.read": "Parley はそのファイルを読み込めませんでした。",
  "import.viewer.note": "エンドツーエンドで暗号化されています。Parley はこのチャットを読めず、すべての端末に表示されます。",
  "import.syncing": "他の端末に送信中…",
  "import.media.missing": "エクスポートに含まれていません",
  "import.media.open": "開く",
  "import.remove": "チャットを削除",
  "import.remove.title": "このチャットを削除しますか？",
  "import.remove.text": "この端末と他の端末から削除されます。エクスポートファイルは変更されません。",
  "import.remove.confirm": "削除",
  "import.how.title": "エクスポートの方法",
  "import.how.whatsapp": "WhatsApp でチャットを開き、「チャットを書き出す」を選びます。写真やボイスメッセージも読み込むには「メディアを含める」を選び、ファイルを保存します。",
  "import.how.telegram": "Telegram Desktop で「チャット履歴をエクスポート」を選び、JSON を選びます。その後、ここでそのファイルを選んでください。",
  "chats.showUpdates": "アップデートを表示",
  "chats.showUpdatesOn": "アップデートがチャット一覧に表示されます",
  "chats.showUpdatesOff": "アップデートはチャット一覧に表示されません",
  "notify.testAlert": "テスト通知を送信",
  "notify.testAlertSub": "登録済みのすべてのデバイスに1件ずつ送信されます",
  "notify.testAlertOff": "先に上の通知をオンにしてください",
  "notify.testAlertSend": "送信",
  "notify.testSent": "テスト通知を送信しました。数秒以内に届くはずです。",
  "notify.testNone": "通知を設定しているデバイスはまだありません。",
  "notify.testBody": "このデバイスで通知は正常に動作しています。",
  "privacy.messagesQuestion": "あなたにメッセージを送れる人",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "あなたとチャットを始められる人はいません",
  "backup.sub": "パスフレーズでしか開けないファイルに、メッセージを保存します",
  "backup.saveTitle": "バックアップを保存",
  "backup.saveBody": "Parley は、このブラウザーで読み込まれたメッセージを 1 つのファイルにまとめ、パスフレーズで暗号化します。Parley はそのファイルを保管しません。パスフレーズを忘れると、バックアップは開けなくなります。",
  "backup.passphrase": "パスフレーズ",
  "backup.again": "もう一度入力",
  "backup.save": "バックアップを保存",
  "backup.saving": "バックアップを作成しています…",
  "backup.saved_one": "{count} 件のメッセージのバックアップを保存しました。",
  "backup.saved_other": "{count} 件のメッセージのバックアップを保存しました。",
  "backup.restoreTitle": "バックアップを復元",
  "backup.restoreBody": "バックアップファイルを選び、パスフレーズを入力してください。メッセージがこのブラウザーに戻り、ページが再読み込みされます。",
  "backup.file": "バックアップファイル",
  "backup.restore": "復元",
  "backup.restoring": "復元しています…",
  "backup.restored_one": "{count} 件のメッセージを復元しました。再読み込み中…",
  "backup.restored_other": "{count} 件のメッセージを復元しました。再読み込み中…",
  back: "設定に戻る",
  title: "設定",
  "section.account": "アカウント",
  "section.privacy": "プライバシー",
  "section.devices": "リンクされた端末",
  "section.chats": "チャット",
  "section.notifications": "通知",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "ユーザー補助",
  "section.storage": "あなたのデータ",
  "section.help": "ヘルプと情報",
  "section.notFound": "見つかりません",
  "section.missing": "この設定ページは存在しません。",
  "appearance.theme": "テーマ",
  "appearance.themeLight": "ライト",
  "appearance.themeDark": "ダーク",
  "appearance.languageHint": "メニューと表示は、すぐに切り替わります。メッセージは、書かれた言語のまま残ります。",
  "home.aboutEmpty": "自己紹介を追加",
  "home.accountSub": "写真、名前、ユーザー名、電話番号、パスワード、データ",
  "home.privacySub": "最終閲覧、写真、自己紹介、グループ、ステータス、既読、ブロックした人",
  "home.devicesSub": "サインインしている場所、新しい端末のリンク",
  "home.chatsSub": "新しいチャット、アーカイブ、メディア、ロックしたチャット",
  "home.notificationsSub": "メッセージ、グループ、通話、メッセージの通知音",
  "home.accessibilitySub": "動き、文字サイズ、コントラスト",
  "home.helpSub": "よくある質問、キーボードショートカット、Parley がまだできないこと",
  "home.signOut": "サインアウト",
  "home.signingOut": "サインアウトしています…",
  "home.signOutTitle": "Parley からサインアウトしますか？",
  "home.signOutBody": "このブラウザーは、チャットと鍵を忘れます。いつでもまたサインインできます。",
  "home.signOutAction": "サインアウト",
  "home.signedInAs": "{handle} としてサインイン中",
  "account.photoUpdated": "プロフィール写真を更新しました",
  "account.photoRemoved": "プロフィール写真を削除しました",
  "account.name": "名前",
  "account.about": "自己紹介",
  "account.saveProfile": "プロフィールを保存",
  "account.profileSaved": "プロフィールを保存しました",
  "account.saving": "保存しています…",
  "profile.editName": "名前を編集",
  "profile.editAbout": "自己紹介を編集",
  "profile.addAbout": "自己紹介を一言追加",
  "profile.hint": "名前、一言、バナーをタップすると変更できます。",
  "profile.bannerUpdated": "バナーを更新しました",
  "profile.bannerRemoved": "バナーを削除しました",
  "bump.open": "近づけて共有",
  "bump.title": "近づけて共有",
  "bump.listenTitle": "スマートフォン同士を触れ合わせてください",
  "bump.timeout": "十分に近づいた端末がありませんでした",
  "bump.again": "もう一度試す",
  "bump.noSound": "このブラウザーでは、音で共有できません",
  "bump.micOff": "近づけて共有するには、Parley にマイクの使用を許可してください",
  "bump.save": "連絡先を保存",
  "bump.notNow": "今はしない",
  "bump.saved": "連絡先に保存しました",
  "username.title": "ユーザー名",
  "username.changed": "ユーザー名が {handle} になりました",
  "username.wait": "最近ユーザー名を変更したため、{date} 以降にもう一度変更できます。",
  "username.invalid": "3〜24 文字の英小文字、数字、ピリオド、アンダースコアを使ってください。",
  "username.rules": "3〜24 文字の英小文字、数字、ピリオド、アンダースコアが使えます。変更できるのは 14 日に 1 回です。",
  "username.change": "ユーザー名を変更",
  "phone.title": "電話番号",
  "phone.placeholder": "任意。例: +81 90 0000 0000",
  "phone.hint": "Parley で検索する人は、電話番号であなたを見つけられます。検索結果に、あなたの電話番号が表示されることはありません。",
  "phone.save": "番号を保存",
  "phone.saved": "電話番号を保存しました",
  "phone.removed": "電話番号を削除しました",
  "password.title": "パスワード",
  "password.mismatch": "新しいパスワードが一致しません。",
  "password.changed": "パスワードを変更しました。他の端末はサインアウトされました。",
  "password.current": "現在のパスワード",
  "password.newPlaceholder": "新しいパスワード（{min} 文字以上）",
  "password.new": "新しいパスワード",
  "password.againPlaceholder": "新しいパスワードをもう一度入力",
  "password.confirm": "新しいパスワードを確認",
  "password.changing": "変更しています…",
  "password.change": "パスワードを変更",
  "twoStep.title": "2 段階認証",
  "passkeys.title": "パスキー",
  "passkeys.intro": "パスワードの代わりに、指紋、顔認証、または画面ロックでサインインできます。",
  "passkeys.none": "まだパスキーはありません。",
  "passkeys.addedOn": "{date} に追加",
  "passkeys.lastUsed": "最終使用 {date}",
  "passkeys.neverUsed": "まだ使用していません",
  "passkeys.namePlaceholder": "このパスキーの名前",
  "passkeys.add": "パスキーを追加",
  "passkeys.remove": "削除",
  "passkeys.removeTitle": "このパスキーを削除しますか？",
  "passkeys.removeText": "このパスキーでは、もうサインインできなくなります。",
  "passkeys.removed": "パスキーを削除しました",
  "passkeys.added": "パスキーを追加しました",
  "passkeys.unsupported": "このブラウザーではパスキーを使えません。",
  "passkeys.defaultName": "パスキー",
  "twoStep.turnedOn": "2 段階認証はオンです",
  "twoStep.turnedOff": "2 段階認証はオフです",
  "twoStep.checking": "確認中…",
  "twoStep.onText": "オンです。サインインには、認証アプリのコードが必要です。",
  "twoStep.yourPassword": "あなたのパスワード",
  "twoStep.passwordLabel": "2 段階認証をオフにするためのパスワード",
  "twoStep.turnOff": "オフにする",
  "twoStep.turnOffButton": "2 段階認証をオフにする",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "設定キーをコピー",
  "twoStep.keyCopied": "設定キーをコピーしました",
  "twoStep.codePlaceholder": "6 桁のコード",
  "twoStep.codeLabel": "アプリに表示されたコード",
  "twoStep.turnOn": "オンにする",
  "twoStep.offText": "オフです。新しい端末からサインインするときの 2 つ目の認証を追加できます。",
  "twoStep.setUp": "設定する",
  "recovery.title": "回復コード",
  "recovery.created": "新しい回復コードを作成しました。古いコードは使えなくなりました。",
  "recovery.text": "このコードとユーザー名を使うと、パスワードを忘れたときにリセットできます。新しいコードを作成すると、古いコードは使えなくなります。",
  "recovery.passwordLabel": "新しい回復コードを作成するためのパスワード",
  "recovery.createCode": "新しいコードを作成",
  "recovery.createNew": "新しい回復コードを作成",
  "recovery.sheetTitle": "新しい回復コード",
  "recovery.sheetText": "書き留めて、安全な場所に保管してください。再び表示されることはありません。",
  "recovery.saved": "保存しました",
  "data.download": "自分のデータをダウンロード",
  "data.downloadSub": "チャット、通話、ステータス、設定、メディアを含む ZIP ファイル",
  "deleteAccount.row": "アカウントを削除",
  "deleteAccount.rowSub": "プロフィール、あなたが始めたチャット、データを削除します",
  "deleteAccount.title": "アカウントを削除しますか？",
  "deleteAccount.body": "この操作は元に戻せません。すべてのグループから退出し、チャットからあなたのメッセージが削除されます。連絡先には、あなたがいた場所に「削除されたアカウント」と表示されます。",
  "deleteAccount.name": "削除されたアカウント",
  "deleteAccount.passwordLabel": "アカウントを削除するためのパスワード",
  "deleteAccount.keep": "アカウントを残す",
  "deleteAccount.deleting": "削除しています…",
  "visibility.everyone": "全員",
  "visibility.contacts": "自分の連絡先",
  "visibility.nobody": "誰にも公開しない",
  "privacy.lastSeen": "最後にオンラインだった時刻",
  "privacy.lastSeenQuestion": "最後にオンラインだった時刻を見られる人",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "プロフィール写真",
  "privacy.photoQuestion": "プロフィール写真を見られる人",
  "privacy.about": "自己紹介",
  "privacy.aboutQuestion": "自己紹介を見られる人",
  "privacy.groups": "グループ",
  "privacy.groupsQuestion": "あなたをグループに追加できる人",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "通話",
  "privacy.silenceCalls": "不明な発信者を通知しない",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "メッセージ",
  "privacy.readReceipts": "既読通知",
  "privacy.readReceiptsSub": "メッセージを読んだときに、青いチェックが表示されます",
  "privacy.typing": "入力中の表示",
  "privacy.typingSub": "入力中であることを相手に表示します",
  "privacy.blocked": "ブロック中（{count}）",
  "privacy.noneBlocked": "ブロックしている人はいません",
  "privacy.unknownPerson": "不明な人",
  "privacy.unblocked": "ブロックを解除しました",
  "devices.title": "別のブラウザーで Parley を使う",
  "devices.text": "ここにコードを表示し、新しいブラウザーでスキャンするか入力して、許可してください。新しいブラウザーでパスワードは不要です。",
  "devices.signedIn": "サインイン中",
  "devices.thisDevice": "{device} · この端末",
  "devices.activeNow": "現在使用中 · {since} から",
  "devices.lastActive": "最終使用 {when} · {since} から",
  "devices.signOut": "{device} からサインアウト",
  "devices.signedOut": "その端末からサインアウトしました",
  "devices.othersTitle": "ほかの端末をサインアウトしますか？",
  "devices.othersBody": "この端末以外では、もう一度サインインする必要があります。",
  "devices.othersAction": "ほかの端末をサインアウト",
  "devices.othersDone": "ほかの端末をサインアウトしました",
  "devices.signOutAll": "ほかのすべての端末をサインアウト",
  "devices.label": "{os} の {browser}",
  "devices.browser": "ブラウザー",
  "devices.unknownOs": "不明な端末",
  "timer.off": "オフ",
  "timer.offSub": "誰かが削除するまで、メッセージは残ります",
  "timer.24h": "24 時間",
  "timer.24hSub": "1 日後にメッセージが消えます",
  "timer.7d": "7 日",
  "timer.7dSub": "1 週間後にメッセージが消えます",
  "timer.90d": "90 日",
  "timer.90dSub": "3 か月後にメッセージが消えます",
  "chats.display": "表示",
  "chats.enterSends": "Enter で送信",
  "chats.enterSendsSub": "パソコンでは、Enter で送信し、Shift+Enter で改行します",
  "chats.listOpensOn": "チャット一覧を開くとき",
  "chats.newChats": "新しいチャット",
  "chats.timer": "初期設定の消えるメッセージ",
  "chats.timerOffSub": "オフです。新しいチャットはメッセージを残します",
  "chats.timerOn": "新しいチャットは {length} で始まります",
  "chats.timerOff": "新しいチャットはメッセージを残します",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "アーカイブ",
  "chats.keepArchived": "アーカイブしたチャットを保持",
  "chats.keepArchivedOn": "新しいメッセージでは、アーカイブは解除されません",
  "chats.keepArchivedOff": "新しいメッセージで、一覧に戻ります",
  "chats.links": "リンク",
  "chats.linkPreviews": "リンクのプレビュー",
  "chats.linkPreviewsOn": "チャット内のウェブリンクにカードを表示します",
  "chats.linkPreviewsOff": "カードは表示せず、送信するリンクの情報も取得しません",
  "chats.voiceTranscripts": "ボイスメッセージの文字起こし",
  "chats.voiceTranscriptsOn": "ボイスメッセージには、文字に起こした版も一緒に送られます。",
  "chats.voiceTranscriptsOff": "ボイスメッセージは、文字に起こした版なしで送られます。",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "履歴",
  "chats.clearAll": "すべてのチャットを消去",
  "chats.clearAllSub": "すべてのチャットを空にします。チャットは一覧に残ります。",
  "chats.clearAllTitle": "すべてのチャットを消去しますか？",
  "chats.clearAllBody": "チャットからすべてのメッセージが削除されます。グループと連絡先は残ります。",
  "chats.clearAllAction": "すべて消去",
  "chats.cleared": "すべてのチャットを消去しました",
  "locked.count_one": "チャット {count} 件、PIN で開きます",
  "locked.count_other": "チャット {count} 件、PIN で開きます",
  "locked.none": "現在ロックされているチャットはありません",
  "locked.start": "チャット情報の画面からチャットをロックして始めます",
  "locked.show": "チャット一覧に表示",
  "locked.showOn": "チャット一覧の上部に 1 行で表示",
  "locked.showOff": "ここからのみ開けます",
  "locked.showLabel": "チャット一覧にロックしたチャットを表示",
  "locked.changePin": "PIN を変更",
  "locked.changePinSub": "ロックしたすべてのチャットを開く PIN",
  "locked.turnOff": "チャットのロックをオフにする",
  "locked.turnOffSub": "すべてのチャットのロックを解除し、PIN を忘れます",
  "locked.currentPin": "現在の PIN を入力",
  "locked.currentPinHint": "ロックしたチャットを開くときに使う PIN です。",
  "locked.newPin": "新しい PIN を選ぶ",
  "locked.newPinHint": "4〜6 桁の数字です。",
  "locked.newPinAgain": "新しい PIN をもう一度入力",
  "locked.pinChanged": "PIN を変更しました",
  "locked.turnOffHint": "ロックしたチャットはすべてチャット一覧に戻り、PIN は忘れられます。",
  "locked.turnedOff": "チャットのロックをオフにしました。ロックしていたチャットは、チャット一覧に戻りました。",
  "notify.desktopOn": "デスクトップ通知はオンです",
  "notify.stayOff": "通知はオフのままです",
  "notify.pushOn": "このブラウザーでは通知がオンです",
  "notify.pushOff": "このブラウザーでは通知がオフです",
  "notify.closedOn": "Parley を閉じていても、このブラウザーではオンです",
  "notify.closedOff": "Parley を閉じていても、このブラウザーでメッセージと通話を受け取ります",
  "notify.blocked": "ブラウザーのサイト設定でブロックされています",
  "notify.closedUnsupported": "このブラウザーでは、Parley を閉じているときの通知を表示できません",
  "notify.messages": "メッセージ",
  "notify.messagesSub": "1 対 1 チャットの新しいメッセージ",
  "notify.groups": "グループ",
  "notify.groupsSub": "グループとお知らせの新しいメッセージ",
  "notify.calls": "通話",
  "notify.callsSub": "着信の音声通話とビデオ通話",
  "notify.previews": "プレビューを表示",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "音",
  "notify.soundsSub": "通知ごとに音を鳴らします",
  "notify.permGranted": "Parley を別のタブで開いている間はオンです",
  "notify.permUnsupported": "このブラウザーでは対応していません",
  "notify.permDefault": "別の場所にいるときに通知を表示することを許可します",
  "notify.desktop": "デスクトップ通知",
  "notify.allow": "許可",
  "notify.on": "オン",
  "notify.off": "オフ",
  "notify.closed": "Parley を閉じているときの通知",
  "notify.sendFor": "次の通知を送る",
  "notify.tone": "メッセージの通知音",
  "notify.play": "{tone} を再生",
  "notify.toneOn": "Parley を開いているときにメッセージが届くと鳴ります。ただし、そのチャットを表示中か、ミュート中の場合は鳴りません。",
  "notify.toneOff": "音がオフなので、メッセージは静かに届きます。この通知音を聞くには、上の「音」をオンにしてください。",
  "notify.footer": "デスクトップ通知は、Parley を別のタブで開いている間に表示されます。Parley を閉じているときの通知は、ブラウザーごとに設定します。iPhone や iPad では、先に Parley をホーム画面に追加してから、そこでオンにしてください。",
  "tone.glass": "グラス",
  "tone.glassHint": "明るい 2 回のタップ音",
  "tone.pop": "ポップ",
  "tone.popHint": "短く上がるブリップ音",
  "tone.chime": "チャイム",
  "tone.chimeHint": "上がる 3 つの音",
  "tone.drop": "ドロップ",
  "tone.dropHint": "落ちる水滴の音",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "アカウントに保存されています",
  "storage.chats": "チャット",
  "storage.texts": "テキストメッセージ",
  "storage.media": "写真、ボイスメッセージ、スタンプ",
  "storage.documents": "ドキュメント",
  "storage.none": "なし",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "ステータス",
  "storage.statusesValue": "自分 {mine} 件 · 他の人 {others} 件",
  "storage.calls": "通話履歴の項目",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "動きとコントラスト",
  "a11y.reduceMotion": "動きを減らす",
  "a11y.reduceMotionSub": "ほとんどのアニメーションをオフにします",
  "a11y.highContrast": "ハイコントラスト",
  "a11y.highContrastSub": "枠線と文字を濃くします",
  "a11y.textSize": "文字サイズ",
  "a11y.sizeDefault": "標準",
  "a11y.sizeLarger": "大きい",
  "a11y.sizeLargest": "最大",
  "a11y.textNote": "アプリ全体で文字が大きくなります。",
  "help.shortcutsSub": "検索、新しいチャット、アーカイブ、送信",
  "help.questions": "よくある質問",
  "help.q1": "知り合いを探すには？",
  "help.a1": "チャット画面の作成ボタンをタップし、名前、ユーザー名、電話番号で検索してください。Parley のアカウントを持っている人だけが表示されます。",
  "help.q2": "グループを作るには？",
  "help.a2": "作成ボタンをタップし、「新しいグループ」を選んで、メンバーを選んでから、名前を付けてください。",
  "help.q3": "コミュニティとは？",
  "help.a3": "コミュニティには、管理者だけが投稿できるお知らせチャンネルと、メンバーが作ったグループがあります。コミュニティの画面から参加できます。",
  "help.q4": "予約した通話は、どのように動きますか？",
  "help.q5": "グループ通話は、どのように動きますか？",
  "help.q6": "チャットを隠すには？",
  "help.a6": "チャット情報の画面を開き、「チャットのロック」をオンにしてください。チャット一覧の上部にある「ロックされたチャット」に移動し、PIN で開けるようになります。",
  "help.version": "Parley {version}",
  "home.pick": "設定を見たり変更したりするセクションを選んでください。",
  "chats.theme": "チャットのテーマ",
  "wallpaper.plain": "無地",
  "wallpaper.photo": "自分の写真",
  "wallpaper.upload": "写真をアップロード",
  "wallpaper.change": "写真を変更",
  "wallpaper.uploading": "写真をアップロードしています…",
  "wallpaper.photoSet": "写真をチャットのテーマに設定しました",
  "wallpaper.photoRemoved": "写真を削除しました",
  "wallpaper.remove": "写真を削除",
  "privacy.seen": "ほかの人に見えるもの",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley のすべてのユーザー",
  "privacy.contactsSub": "チャットや通話をしたことがある人",
  "privacy.hiddenSub": "全員から非表示",
  "privacy.noAddSub": "誰もあなたを追加できません",
  "privacy.photoNote": "写真を見られない人には、イニシャルが表示されます。",
  "privacy.blockedTitle": "ブロック",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "誰かをブロックするには、その人のチャット情報を開いてください。",
  "privacy.unblock": "ブロック解除",
  "privacy.unblockName": "{name} のブロックを解除",
  "notify.style": "通知のスタイル",
  "notify.reactions": "リアクション",
  "notify.reactionsSub": "メッセージにリアクションされたとき",
  "chats.callLog": "通話履歴",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "通話履歴は削除するまで保存されます",
  "chats.callLogOn": "通話ログは {length} 後に削除されます",
  "chats.fullQuality": "写真をフル画質で送信",
  "chats.fullQualitySub": "写真のサイズと細部をそのまま保ちます",
  "appLock.title": "アプリのロック",
  "appLock.note": "この端末で Parley を開くときに PIN を求めます。スマホ本体のロックとは別のものです。PIN はこの端末にだけ保存され、画面をロックします。チャットの内容はそのままです。",
  "appLock.onSub": "オン。しばらく離れた後、Parley は PIN を求めます",
  "appLock.offSub": "オフ。Parley は PIN なしで開きます",
  "appLock.setTitle": "アプリのロックをオンにする",
  "appLock.turnOn": "オンにする",
  "appLock.on": "アプリのロックはオンです",
  "appLock.off": "アプリのロックはオフです",
  "appLock.change": "PIN を変更",
  "appLock.changeSub": "新しいアプリロックの PIN を選びます",
  "appLock.changed": "アプリロックの PIN を変更しました",
  "appLock.turnOff": "アプリのロックをオフにする",
  "appLock.offHint": "アプリロックの PIN を入力するとオフになります",
  "appLock.after": "ロックするまでの時間",
  "appLock.now": "すぐに",
  "appLock.oneMinute": "離れてから 1 分後",
  "appLock.fiveMinutes": "離れてから 5 分後",
  "appLock.newPin": "新しい PIN",
  "appLock.newPinHint": "4〜6 桁",
  "appLock.again": "もう一度入力",
  "appLock.currentPin": "現在の PIN",
  "appLock.currentPinHint": "いま使っている PIN",
  "appLock.enter": "PIN を入力",
  "appLock.lockedHint": "4〜6 桁",
  "appLock.lockedTitle": "Parley はロックされています",
  "appLock.lockedSub": "開くには、アプリロックの PIN を入力してください",
  "appLock.unlock": "ロック解除",
  "clockOff": "端末の時計が {minutes} 分ずれているため、送信するメッセージの時刻が正しくない場合があります。端末の設定で日付と時刻の自動設定をオンにしてください。",
  "home.invite": "友だちを招待",
  "home.inviteSub": "Parley のリンクを送る",
  "home.inviteText": "Parley で一緒にチャットしよう",
  "help.feedbackSub": "うまくいっていることと、そうでないことをチームに伝えます",
  "help.privacy": "プライバシーポリシー",
  "help.privacySub": "Parley がデータをどのように扱うか",
  "storage.sent": "送信",
  "storage.received": "受信",
  "storage.mediaSent": "送信した写真、動画、ボイスメモ、ファイル",
  "storage.mediaReceived": "受信した写真、動画、ボイスメモ、ファイル",
  "storage.lessData": "通話でのデータ使用量を抑える",
  "storage.lessDataOn": "低品質、データ節約",
  "storage.lessDataOff": "フル品質",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "ネットワーク使用量",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "通話で IP アドレスを保護",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "カメラエフェクトを許可",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "不明な人からの通話",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "通常どおり着信音を鳴らす",
  "privacy.filterNeverSub": "あなたに発信できる人からの通話は、すべて着信音が鳴ります。",
  "privacy.filterAsk": "通話の用件を尋ねる",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "名前と写真、取り込むチャット、通知",
  "help.a4": "「通話」を開いて「予約」をタップするか、相手の情報画面で「予約」をタップします。相手、日付、時刻を選んでください。Parley が 5 分前にお知らせし、通話は「今後」にあるカードから始められます。",
  "help.a5": "グループで通話ボタンをタップします。音声通話やビデオ通話では、グループ内の応答できるメンバー全員を呼び出します。ボイスチャットでは誰も呼び出さず、ほかのメンバーは好きなときに参加できます。グループのメンバーなら誰でも、チャット上部のバナーから進行中の通話に参加できます。最大 16 人まで。",
  "locked.note": "チャットのロックを使うと、チャットが画面に表示されなくなり、通知にも名前やメッセージが表示されません。ロックされたチャットも、ほかのすべてのチャットと同じくエンドツーエンドで暗号化されています。PIN はこの端末上で隠すだけのものです。",
  "qr.open": "QR コード",
  "qr.title": "QR コード",
  "qr.mine": "マイコード",
  "qr.scan": "コードをスキャン",
  "qr.contact": "Parley の連絡先",
  "qr.codeLabel": "Parley で {name} にメッセージを送るための QR コード",
  "qr.private": "あなたの QR コードは非公開です。共有した相手は誰でもスキャンしてあなたにメッセージを送れます。連絡先だけがメッセージを送れる設定にしている場合も同じです。",
  "qr.copyLink": "リンクをコピー",
  "qr.copied": "リンクをコピーしました",
  "qr.shareText": "Parley で {name} にメッセージを送る",
  "qr.reset": "QR コードをリセット",
  "qr.resetTitle": "QR コードをリセットしますか？",
  "qr.resetBody": "現在の QR コードとリンクは使えなくなります。これらを持っている人には、新しいコードが必要になります。",
  "qr.resetAction": "リセット",
  "qr.resetDone": "QR コードをリセットしました",
  "qr.pointCamera": "Parley の QR コードにカメラを向けてください",
  "qr.scanHint": "相手の Parley QR コードをスキャンすると、相手を確認してメッセージを送れます。",
  "qr.fromPhoto": "写真からスキャン",
  "qr.scanAgain": "もう一度スキャン",
  "qr.reading": "写真を読み取っています…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "ダウンロードを準備しています",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "security.notifySub": "Alerts for new sign-ins aren’t sent yet. Your choice is saved for when they are.", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
};

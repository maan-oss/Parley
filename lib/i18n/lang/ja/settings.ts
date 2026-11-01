import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ja: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "あなたにメッセージを送れる人",
  "privacy.messagesNote": "あなたにメッセージを送れない人がチャットを始めようとすると、その旨が表示されます。",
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
  "section.chatBackup": "チャットのバックアップ",
  "chatBackup.row": "チャットのバックアップ",
  "chatBackup.rowOff": "オフ",
  "chatBackup.rowLast": "前回のバックアップ：{when}",
  "chatBackup.rowNone": "オン（最初のバックアップは未完了）",
  "chatBackup.offTitle": "チャットをバックアップ",
  "chatBackup.offBody": "スマートフォンを紛失したり機種変更したりしても、ほかの端末なしでメッセージを復元できます。バックアップを開けるのは、あなたのリカバリーキーまたはパスキーだけです。Parley には開けません。",
  "chatBackup.turnOn": "バックアップをオンにする",
  "chatBackup.onTitle": "チャットはバックアップされています",
  "chatBackup.noneYetTitle": "バックアップはオンです",
  "chatBackup.noneYet": "最初のバックアップはまだ完了していません。",
  "chatBackup.lastBackup": "前回のバックアップ",
  "chatBackup.size": "サイズ",
  "chatBackup.when": "{day} {time}",
  "chatBackup.madeHere": "この端末で作成",
  "chatBackup.madeOn": "{device}で作成",
  "chatBackup.otherDevice": "{device}でバックアップが作成されています。この端末で作成するには、今すぐバックアップしてください。",
  "chatBackup.deviceGone": "バックアップを作成していた端末がサインアウトしました。この端末で続けるには、今すぐバックアップしてください。",
  "chatBackup.olderOnServer": "Parley のサーバーにあるバックアップが、この端末で最後に作成したものより古いため、今すぐ新しいバックアップが必要です。",
  "chatBackup.backUpNow": "今すぐバックアップ",
  "chatBackup.preparing": "メッセージを暗号化しています…",
  "chatBackup.backingUp": "バックアップ中… {percent}",
  "chatBackup.sent": "{size}を送信しました（エンドツーエンド暗号化）",
  "chatBackup.finishing": "仕上げています…",
  "chatBackup.doneToast": "チャットをバックアップしました。",
  "chatBackup.settings": "バックアップ",
  "chatBackup.frequency": "自動バックアップ",
  "chatBackup.daily": "毎日",
  "chatBackup.dailySub": "Parley を開いている間に1日1回",
  "chatBackup.weekly": "毎週",
  "chatBackup.weeklySub": "Parley を開いている間に週1回",
  "chatBackup.monthly": "毎月",
  "chatBackup.monthlySub": "Parley を開いている間に月1回",
  "chatBackup.off": "オフ",
  "chatBackup.offSub": "「今すぐバックアップ」をタップしたときのみ",
  "chatBackup.videos": "動画を含める",
  "chatBackup.videosOn": "新しいスマートフォンで動画を再生できます",
  "chatBackup.videosOff": "新しいスマートフォンでは動画はロックされたままです",
  "chatBackup.wifi": "Wi-Fi接続時のみバックアップ",
  "chatBackup.wifiOn": "自動バックアップは Wi-Fi 接続を待ちます",
  "chatBackup.wifiOff": "自動バックアップにモバイルデータも使います",
  "chatBackup.settingsNote": "バックアップには、メッセージのテキストと、写真・動画・ドキュメントのキーが含まれます。ファイル自体は暗号化されたまま Parley のサーバーに残るため、バックアップのサイズは小さく保たれます。",
  "chatBackup.protection": "エンドツーエンド暗号化",
  "chatBackup.byKey": "リカバリーキーで保護",
  "chatBackup.byKeySub": "64桁のキーで開きます",
  "chatBackup.byPasskey": "パスキーで保護",
  "chatBackup.byPasskeySub": "指紋、顔認証、または画面ロックで開きます",
  "chatBackup.protectionNote": "Parley はあなたのバックアップを開くことも、キーをリセットすることもできません。キーまたはパスキーがなければ、バックアップは復元できません。",
  "chatBackup.changeTitle": "保護方法を変更",
  "chatBackup.changeKey": "リカバリーキーを変更",
  "chatBackup.changeKeySub": "新しいキーを発行します。古いキーは使えなくなります。",
  "chatBackup.usePasskey": "代わりにパスキーを使う",
  "chatBackup.usePasskeySub": "指紋、顔認証、または画面ロックで解除します",
  "chatBackup.useKey": "代わりにリカバリーキーを使う",
  "chatBackup.useKeySub": "どのスマートフォンでも使える64桁のキー",
  "chatBackup.changeNote": "バックアップはすぐに暗号化し直されます。完了すると、古い保護方法は使えなくなります。",
  "chatBackup.restoreRow": "バックアップから復元",
  "chatBackup.restoreRowSub": "この端末で、バックアップからメッセージを復元します",
  "chatBackup.fileGroup": "バックアップファイル",
  "chatBackup.fileRow": "バックアップファイル",
  "chatBackup.turnOff": "バックアップをオフにする",
  "chatBackup.turnOffSub": "Parley のサーバーからバックアップを削除します",
  "chatBackup.turnOffTitle": "チャットのバックアップをオフにしますか？",
  "chatBackup.turnOffBody": "バックアップは Parley のサーバーからすぐに削除されます。端末上のメッセージはそのまま残ります。",
  "chatBackup.turnOffAction": "オフにする",
  "chatBackup.turnedOff": "チャットのバックアップをオフにしました。バックアップは削除されました。",
  "chatBackup.protectTitle": "バックアップを保護",
  "chatBackup.protectBody": "バックアップを開く方法を選んでください。Parley はバックアップを開くことも、代わりにリセットすることもできません。",
  "chatBackup.passkeyOption": "パスキー",
  "chatBackup.passkeyOptionSub": "指紋、顔認証、または画面ロック。パスキーが新しいスマートフォンに引き継がれる場合に最適です。",
  "chatBackup.passkeyNo": "このブラウザーでは、パスキーでバックアップをロックできません。",
  "chatBackup.keyOption": "64桁のリカバリーキー",
  "chatBackup.keyOptionSub": "書き留めるか、パスワードマネージャーに保存してください。どのスマートフォンでも使えます。",
  "chatBackup.recommended": "おすすめ",
  "chatBackup.continue": "続ける",
  "chatBackup.keyTitle": "あなたのリカバリーキー",
  "chatBackup.keyBody": "書き留めるか、このスマートフォン以外の安全な場所に保存してください。チャットの復元に必要です。Parley では再表示できません。",
  "chatBackup.keyAria": "リカバリーキー、4桁×16グループ",
  "chatBackup.copy": "コピー",
  "chatBackup.copied": "キーをコピーしました。安全な場所に貼り付けてください。",
  "chatBackup.download": "ファイルとして保存",
  "chatBackup.saved": "保存しました",
  "chatBackup.group": "グループ{n}",
  "chatBackup.groupDigits": "グループ{n}：{digits}",
  "chatBackup.confirmTitle": "キーを確認",
  "chatBackup.confirmBody": "キーが手元にあることを確かめるため、リカバリーキーのグループ{a}と{b}を入力してください。",
  "chatBackup.confirmWrong": "キーと一致しません。その2つのグループを確認して、もう一度お試しください。",
  "chatBackup.showAgain": "キーを表示",
  "chatBackup.confirm": "バックアップをオンにする",
  "chatBackup.confirmChange": "新しいキーを使う",
  "chatBackup.passkeyWaiting": "パスキーを使ってバックアップをロックしてください…",
  "chatBackup.passkeyName": "チャットのバックアップ",
  "chatBackup.keyFileTitle": "Parley チャットのバックアップ：@{handle} のリカバリーキー",
  "chatBackup.keyFileNote": "スマートフォンとは別の安全な場所に保管してください。これでチャットのバックアップを開けます。Parley はリセットできません。",
  "chatBackup.restoreTitle": "チャットを復元",
  "chatBackup.restoreFrom": "{when}のバックアップ",
  "chatBackup.restoreSize": "{size}、{device}で作成",
  "chatBackup.restoreBody": "バックアップをオンにしたときに保存したリカバリーキーを入力してください。",
  "chatBackup.restorePasskeyBody": "このバックアップはパスキーでロックされています。パスキーを使ってチャットを復元してください。",
  "chatBackup.keyLabel": "リカバリーキー",
  "chatBackup.keyPlaceholder": "64桁",
  "chatBackup.keyCount": "{count}/64桁",
  "chatBackup.restore": "復元",
  "chatBackup.restorePasskey": "パスキーで復元",
  "chatBackup.notNow": "後で",
  "chatBackup.checking": "キーを確認しています…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "復元中… {percent}",
  "chatBackup.restoredTitle": "チャットを復元しました",
  "chatBackup.restored_one": "バックアップから{count}件のメッセージを復元しました。",
  "chatBackup.restored_other": "バックアップから{count}件のメッセージを復元しました。",
  "chatBackup.restoredNone": "バックアップの内容は、すべてこの端末にすでにありました。",
  "chatBackup.restoredNote": "{when}以降に届いたメッセージは、「もう一度依頼」をタップするまで「このメッセージを待っています」と表示されます。タップすると、送信者のスマートフォンから再送されます。",
  "chatBackup.close": "完了",
  "chatBackup.unlockTitle": "この端末からバックアップ",
  "chatBackup.unlockBody": "この端末でバックアップを作成できるように、リカバリーキーを一度入力してください。",
  "chatBackup.unlockPasskeyBody": "この端末でバックアップを作成できるように、パスキーを一度使ってください。",
  "chatBackup.unlock": "続ける",
  "chatBackup.unlockPasskey": "パスキーを使う",
  "chatBackup.offerOther": "サインイン済みのスマートフォンやパソコンで、この端末を承認することもできます。",
  "back": "設定に戻る",
  "title": "設定",
  "section.account": "アカウント",
  "section.privacy": "プライバシー",
  "section.devices": "リンクされた端末",
  "section.chats": "チャット",
  "section.notifications": "通知",
  "section.appearance": "外観",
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
  "home.accountSub": "プロフィール、ユーザー名、パスワード",
  "home.privacySub": "最終閲覧、既読",
  "home.devicesSub": "ログインしている場所",
  "home.chatsSub": "バックアップ、履歴、写真の画質",
  "home.notificationsSub": "メッセージ、グループ、通話",
  "home.accessibilitySub": "テーマ、文字サイズ、言語",
  "home.helpSub": "よくある質問、不具合の報告、プライバシー",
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
  "twoStep.setupText": "このキーを認証アプリに追加し、表示された6桁のコードを入力してください。",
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
  "privacy.lastSeenNote": "「誰にも公開しない」を選ぶと、ほかの人の最終オンライン時刻もあなたに表示されなくなります。",
  "privacy.photo": "プロフィール写真",
  "privacy.photoQuestion": "プロフィール写真を見られる人",
  "privacy.about": "自己紹介",
  "privacy.aboutQuestion": "自己紹介を見られる人",
  "privacy.groups": "グループ",
  "privacy.groupsQuestion": "あなたをグループに追加できる人",
  "privacy.groupsNote": "あなたを追加できない人は、代わりに参加用のリンクを送ることができます。",
  "privacy.calls": "通話",
  "privacy.callFiltering": "不明な人からの通話",
  "privacy.callFilteringNote": "連絡先からの着信は常に鳴ります。",
  "privacy.filterNever": "通常どおり着信音を鳴らす",
  "privacy.filterNeverSub": "あなたに発信できる人からの通話は、すべて着信音が鳴ります。",
  "privacy.filterAsk": "通話の用件を尋ねる",
  "privacy.filterAskSub": "着信音が鳴る前に、相手が名前と用件を伝えます。",
  "privacy.silenceCalls": "不明な発信者を通知しない",
  "privacy.silenceCallsSub": "着信音は鳴らず、不在着信として表示されます。",
  "privacy.protectIp": "通話で IP アドレスを保護",
  "privacy.protectIpSub": "通話は Parley のリレーを経由するため、IP アドレスは非公開のままです。",
  "privacy.cameraEffects": "カメラエフェクトを許可",
  "privacy.cameraEffectsSub": "ビデオ通話のフィルターと背景。",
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
  "chats.timerNote": "各チャットのタイマーは、それぞれの情報画面で変更できます。",
  "chats.archive": "アーカイブ",
  "chats.keepArchived": "アーカイブしたチャットを保持",
  "chats.keepArchivedOn": "新しいメッセージでは、アーカイブは解除されません",
  "chats.keepArchivedOff": "新しいメッセージで、一覧に戻ります",
  "chats.showUpdates": "アップデートを表示",
  "chats.showUpdatesOn": "アップデートがチャット一覧に表示されます",
  "chats.showUpdatesOff": "アップデートはチャット一覧に表示されません",
  "chats.links": "リンク",
  "chats.linkPreviews": "リンクのプレビュー",
  "chats.linkPreviewsOn": "チャット内のウェブリンクにカードを表示します",
  "chats.linkPreviewsOff": "カードは表示せず、送信するリンクの情報も取得しません",
  "chats.voiceTranscripts": "ボイスメッセージの文字起こし",
  "chats.voiceTranscriptsOn": "ボイスメッセージには、文字に起こした版も一緒に送られます。",
  "chats.voiceTranscriptsOff": "ボイスメッセージは、文字に起こした版なしで送られます。",
  "chats.voiceTranscriptsNote": "Chrome と Edge は、音声を各社の音声認識サービスに送信します。ほかのブラウザーでは文字起こしは送信されません。",
  "chats.linkPreviewsNote": "Parley のサーバーが各リンクを一度だけ取得して、カードを作成します。",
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
  "locked.note": "チャットのロックを使うと、チャットが画面に表示されなくなり、通知にも名前やメッセージが表示されません。ロックされたチャットも、ほかのすべてのチャットと同じくエンドツーエンドで暗号化されています。PIN はこの端末上で隠すだけのものです。",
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
  "notify.testAlert": "テスト通知を送信",
  "notify.testAlertSub": "登録済みのすべてのデバイスに1件ずつ送信されます",
  "notify.testAlertOff": "先に上の通知をオンにしてください",
  "notify.testAlertSend": "送信",
  "notify.testSent": "テスト通知を送信しました。数秒以内に届くはずです。",
  "notify.testNone": "通知を設定しているデバイスはまだありません。",
  "notify.testBody": "このデバイスで通知は正常に動作しています。",
  "notify.blocked": "ブラウザーのサイト設定でブロックされています",
  "notify.closedUnsupported": "このブラウザーでは、Parley を閉じているときの通知を表示できません",
  "notify.messages": "メッセージ",
  "notify.messagesSub": "1 対 1 チャットの新しいメッセージ",
  "notify.groups": "グループ",
  "notify.groupsSub": "グループとお知らせの新しいメッセージ",
  "notify.calls": "通話",
  "notify.callsSub": "着信の音声通話とビデオ通話",
  "clockOff": "端末の時計が {minutes} 分ずれているため、送信するメッセージの時刻が正しくない場合があります。端末の設定で日付と時刻の自動設定をオンにしてください。",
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
  "appLock.biometric": "指紋または顔でロック解除",
  "appLock.useBiometric": "指紋または顔を使う",
  "appLock.biometricReason": "Parley のロックを解除",
  "import.media.clear": "メディアを消去",
  "import.media.clearTitle": "すべての端末からメディアを削除しますか？",
  "import.media.clearText": "このチャットの写真、動画、ファイルはすべての端末から削除されます。メッセージはそのまま残ります。",
  "import.media.clearConfirm": "メディアを消去",
  "import.media.cleared": "メディアを削除しました",
  "chats.callLog": "通話履歴",
  "chats.fullQuality": "写真をフル画質で送信",
  "chats.fullQualitySub": "写真のサイズと細部をそのまま保ちます",
  "chats.callLogOff": "通話履歴は削除するまで保存されます",
  "chats.callLogOn": "通話ログは {length} 後に削除されます",
  "chats.callLogNote": "古い通話は自動的に削除されます。",
  "notify.reactions": "リアクション",
  "notify.reactionsSub": "メッセージにリアクションされたとき",
  "notify.previews": "プレビューを表示",
  "notify.previewsSub": "新着メッセージの本文を通知に表示します",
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
  "tone.silent": "サイレント",
  "tone.silentHint": "音なし",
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
  "storage.note": "チャットは Parley のサーバーに保存されるため、サインインしたすべての端末に表示されます。",
  "storage.sent": "送信",
  "storage.received": "受信",
  "storage.mediaSent": "送信した写真、動画、ボイスメモ、ファイル",
  "storage.mediaReceived": "受信した写真、動画、ボイスメモ、ファイル",
  "storage.lessData": "通話でのデータ使用量を抑える",
  "storage.lessDataOn": "低品質、データ節約",
  "storage.lessDataOff": "フル品質",
  "storage.lessDataNote": "通話の音質を下げて、モバイルデータの使用量を抑えます。",
  "storage.usage": "ネットワーク使用量",
  "storage.usageNote": "{date}からの集計です。通話は含まれません。",
  "storage.resetUsage": "統計をリセット",
  "storage.power": "省電力",
  "storage.powerOff": "オフ",
  "storage.powerOn": "On",
  "storage.powerAuto": "自動",
  "storage.powerNote": "ほとんどのアニメーションと画像を止めて、Parley のバッテリー消費を抑えます。",
  "storage.powerAutoNote": "充電しておらず、バッテリー残量が{percent}未満のときに自動でオンになります。",
  "storage.powerAutoNow": "現在オン：バッテリー残量は{percent}です。",
  "storage.powerAutoUnknown": "このブラウザーはバッテリー残量を取得できないため、ここでは「自動」はオフのままです。",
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
  "help.setupSub": "名前と写真、取り込むチャット、通知",
  "help.shortcutsSub": "検索、新しいチャット、アーカイブ、送信",
  "help.questions": "よくある質問",
  "help.q1": "知り合いを探すには？",
  "help.a1": "チャット画面の作成ボタンをタップし、名前、ユーザー名、電話番号で検索してください。Parley のアカウントを持っている人だけが表示されます。",
  "help.q2": "グループを作るには？",
  "help.a2": "作成ボタンをタップし、「新しいグループ」を選んで、メンバーを選んでから、名前を付けてください。",
  "help.q3": "コミュニティとは？",
  "help.a3": "コミュニティには、管理者だけが投稿できるお知らせチャンネルと、メンバーが作ったグループがあります。コミュニティの画面から参加できます。",
  "help.q4": "予約した通話は、どのように動きますか？",
  "help.a4": "「通話」を開いて「予約」をタップするか、相手の情報画面で「予約」をタップします。相手、日付、時刻を選んでください。Parley が 5 分前にお知らせし、通話は「今後」にあるカードから始められます。",
  "help.q5": "グループ通話は、どのように動きますか？",
  "help.a5": "グループで通話ボタンをタップします。音声通話やビデオ通話では、グループ内の応答できるメンバー全員を呼び出します。ボイスチャットでは誰も呼び出さず、ほかのメンバーは好きなときに参加できます。グループのメンバーなら誰でも、チャット上部のバナーから進行中の通話に参加できます。最大 64 人まで。",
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
  "privacy.seenNote": "「自分の連絡先」は、チャットや通話をしたことがある人です。",
  "privacy.everyoneSub": "Parley のすべてのユーザー",
  "privacy.contactsSub": "チャットや通話をしたことがある人",
  "privacy.hiddenSub": "全員から非表示",
  "privacy.noAddSub": "誰もあなたを追加できません",
  "privacy.photoNote": "写真を見られない人には、イニシャルが表示されます。",
  "privacy.blockedTitle": "ブロック",
  "privacy.blockedNote": "ブロックした人は、あなたにメッセージを送ったり、電話をかけたり、プロフィールを見たりできません。",
  "privacy.howToBlock": "誰かをブロックするには、その人のチャット情報を開いてください。",
  "privacy.unblock": "ブロック解除",
  "privacy.unblockName": "{name} のブロックを解除",
  "notify.style": "通知のスタイル",
  "home.invite": "友だちを招待",
  "home.inviteSub": "Parley のリンクを送る",
  "home.inviteText": "Parley で一緒にチャットしよう",
  "help.feedbackSub": "うまくいっていることと、そうでないことをチームに伝えます",
  "help.privacy": "プライバシーポリシー",
  "help.privacySub": "Parley がデータをどのように扱うか",
  "section.manageStorage": "ストレージを管理",
  "home.storageMediaSub": "ストレージ、ダウンロード",
  "chats.fullQualityHdNote": "オフにすると、写真は送信前に小さくなります。",
  "storage.device": "この端末",
  "storage.manage": "ストレージを管理",
  "storage.manageSub": "この端末のメディア：{size}",
  "storage.manageSubNone": "この端末に保存されているメディアはまだありません",
  "storage.network": "ネットワーク",
  "autoDownload.title": "メディアの自動ダウンロード",
  "autoDownload.mobile": "モバイルデータ使用時",
  "autoDownload.wifi": "Wi-Fi接続時",
  "autoDownload.none": "メディアなし",
  "autoDownload.all": "すべてのメディア",
  "autoDownload.photos": "写真",
  "autoDownload.audio": "音声",
  "autoDownload.videos": "動画",
  "autoDownload.documents": "ドキュメント",
  "autoDownload.audioSub": "ボイスメッセージと音声ファイル",
  "autoDownload.documentsSub": "この端末に保存されるため、すぐに開けます",
  "autoDownload.note": "自分のメディアは常に表示されます。パソコンは常に Wi-Fi として扱われます。",
  "autoDownload.sheetNote": "チェックを入れたものは、このネットワークで自動的にダウンロードされます。それ以外はタップするまで待機します。",
  "quality.title": "メディアのアップロード画質",
  "quality.row": "写真と動画",
  "quality.standard": "標準画質",
  "quality.standardSub": "サイズが小さく、すばやく送信。モバイルデータにおすすめ",
  "quality.hd": "HD画質",
  "quality.hdSub": "より鮮明、サイズは約4倍",
  "quality.note": "写真や動画ごとに、送信前に HD をタップして切り替えることもできます。",
  "manage.onDevice": "この端末のメディア",
  "manage.legendMedia": "メディア",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "このブラウザーが Parley に割り当てているストレージ：メディア {media}、その他のデータ {other}、空き {free}",
  "manage.honest": "ここで削除すると、この端末の空き容量だけが増えます。ファイルは開くと再度ダウンロードされます。",
  "manage.review": "確認して削除",
  "manage.large": "5MB 超",
  "manage.chats": "チャット",
  "manage.statuses": "ステータスのアップデート",
  "manage.other": "Other media",
  "manage.otherSub": "このブラウザーで最近開いていないチャットから",
  "manage.count_one": "{count}個のファイル · {size}",
  "manage.count_other": "{count}個のファイル · {size}",
  "manage.files_one": "{count}個のファイル",
  "manage.files_other": "{count}個のファイル",
  "manage.emptyTitle": "まだ何も保存されていません",
  "manage.emptyText": "開いたメディアはこの端末に保存されるため、二度ダウンロードされることはありません。",
  "manage.sort": "並べ替え",
  "manage.largest": "サイズが大きい順",
  "manage.newest": "新しい順",
  "manage.selectAll": "すべて選択",
  "manage.selectNone": "選択を解除",
  "manage.selected_one": "{count}件選択中 · {size}",
  "manage.selected_other": "{count}件選択中 · {size}",
  "manage.delete": "この端末から削除",
  "manage.deleteTitle_one": "この端末から{count}個のファイルを削除しますか？",
  "manage.deleteTitle_other": "この端末から{count}個のファイルを削除しますか？",
  "manage.deleteBody": "チャットには残ります。開くと Parley のサーバーから再度ダウンロードされます。",
  "manage.freeUp": "空き容量を増やす",
  "manage.freeUpTitle": "{size}を解放しますか？",
  "manage.freeUpBody": "メッセージは残ります。このチャットの写真、動画、ボイスメッセージ、ドキュメントはこの端末から削除され、開くと再度ダウンロードされます。",
  "manage.freed": "{size}を解放しました",
  "manage.pick": "{name}を選択",
  "manage.chatEmpty": "このチャットのファイルは、この端末にありません",
  "manage.back": "ストレージの管理に戻る",
  "manage.file": "ファイル",
  "section.payments": "支払い",
  "home.paymentsSub": "支払いリクエスト用の UPI ID",
  "payments.yourId": "あなたの UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "name@bank の形式で UPI ID を入力してください。",
  "payments.nameLabel": "支払う人に表示する名前",
  "payments.sealedNote": "あなたの端末用に暗号化されます。ほかの人には、あなたが送った支払いカードにのみ表示されます。",
  "payments.saved": "UPI ID を保存しました",
  "payments.cantSave": "この端末ではまだ保存できません。ほかの端末で Parley を開いてから、もう一度お試しください。",
  "payments.emptyTitle": "UPI ID を追加",
  "payments.emptyBody": "支払いリクエストから、相手が自分の UPI アプリであなたに支払えるようになります。あなたの端末用に暗号化され、ほかの人にはあなたが送ったカードにのみ表示されます。",
  "payments.add": "UPI ID を追加",
  "payments.change": "UPI ID を変更",
  "payments.shownAs": "表示名：{name}",
  "payments.idNote": "あなたが送る支払いリクエストには、この UPI ID が暗号化されてカードに含まれます。",
  "payments.showQr": "UPI QR コードを表示",
  "payments.showQrSub": "誰でもスキャンしてあなたに支払えるコード",
  "payments.qrLabel": "{name}に支払うための UPI QR コード",
  "payments.qrScan": "UPI アプリでスキャンして支払い",
  "payments.remove": "UPI ID を削除",
  "payments.removeTitle": "UPI ID を削除しますか？",
  "payments.removeBody": "すべての端末から削除されます。すでに送ったカードには、含まれている UPI ID が残ります。",
  "payments.lockedTitle": "ほかの端末に保存済み",
  "payments.lockedSub": "あなたの端末だけが読めるように暗号化されています",
  "payments.lockedNote": "Parley を開いているほかの端末から、この端末にキーが送られると、ここに表示されます。",
  "payments.lockedForm": "保存済みの UPI ID はほかの端末用に暗号化されているため、ここではまだ読み取れません。それらの端末で Parley を開くか、ここで入力してください。",
  "payments.howTitle": "支払いのしくみ",
  "payments.how1": "チャットで［添付］→［支払い］を選ぶと、相手に支払いを依頼したり、グループで割り勘にしたり、誰かに支払ったりできます。［UPI で支払う］を押すと、支払う人の UPI アプリが金額入力済みで開きます。パソコンでは、スキャン用の UPI QR コードが表示されます。",
  "payments.how2": "Parley はお金を動かさず、支払いを確認することもできません。「支払いました」と「受け取りました」は、カード上で相手がタップしたものです。必ず UPI アプリや銀行で確認してください。",
  "payments.how3": "カードはエンドツーエンド暗号化されています。サーバーが金額、メモ、誰かの UPI ID を見ることはありません。",
  "import.auto": "ファイル内の各チャットはまとめて読み込まれます。Parley が各チャットからあなたの名前を見つけます。",
  "import.source.whatsapp": "書き出した .zip または .txt を選んでください",
  "import.source.telegram": "書き出した result.json を選んでください",
  "chatBackup.downloaded": "ダウンロードしました",
  "chats.callLogKeep": "削除するまで保持",
  "chats.callLogKeepSub": "削除するまで通話履歴は残ります。",
  "chats.callLogDay": "1日",
  "chats.callLogDaySub": "通話履歴は1日後に削除されます。",
  "chats.callLogWeek": "1週間",
  "chats.callLogWeekSub": "通話履歴は1週間後に削除されます。",
  "chats.callLogQuarter": "3か月",
  "chats.callLogQuarterSub": "通話履歴は3か月後に削除されます。",
  "data.downloadAction": "ダウンロード",
  "data.started": "ダウンロードを開始しました",
  "data.preparing": "ダウンロードを準備しています",
  "notify.status": "ステータス",
  "notify.statusSub": "ステータスのアップデートでメンションされたときに通知します",
  "notify.outgoingSound": "送信メッセージの音",
  "notify.outgoingSoundSub": "メッセージを送信するときに、チャットの通知音を鳴らします",
  "security.title": "セキュリティ",
  "security.notify": "セキュリティ通知",
  "appearance.themeAuto": "自動",
  "appearance.themeNote": "「自動」は、スマートフォンのライト／ダーク設定に合わせます。",
  "security.notifyOn": "あなたのアカウントが新しい場所でサインインしたときに、ほかの端末に通知が届きます。",
  "security.alertTitle": "アカウントへの新しいサインイン",
  "security.alertBody": "{device}。心当たりがない場合は、設定 → リンクされた端末 からサインアウトしてください。",
  "strict.group": "厳格モード",
  "strict.title": "厳格モード",
  "strict.sub": "最も厳しいプライバシーとセキュリティ",
  "strict.onSub": "連絡先だけがあなたに連絡できます",
  "strict.offNote": "標的にされるおそれのある方に：ジャーナリスト、活動家、著名人、嫌がらせを受けている方など。",
  "strict.onNote": "オンの間、このモードで変更された設定はそのまま固定されます。オフにすると元の設定に戻ります。",
  "strict.held": "厳格モードで設定されています。変更するには厳格モードをオフにしてください。",
  "strict.heldShort": "厳格モードがオンのためオフ",
  "strict.askTitle": "厳格モードをオンにしますか？",
  "strict.askBody": "知らない人が詐欺やスパイウェアに使う経路を閉じます。",
  "strict.lineMessages": "連絡先だけがメッセージを送れます",
  "strict.lineProfile": "最終接続・写真・自己紹介は連絡先だけに表示",
  "strict.lineGroups": "連絡先だけがあなたをグループに追加できます",
  "strict.lineCalls": "知らない人からの着信は鳴りません",
  "strict.lineIp": "通話は Parley の中継を通り、IP アドレスを隠します",
  "strict.lineLinks": "リンクのプレビューなし",
  "strict.lineAlerts": "セキュリティ通知はオンのまま",
  "strict.askNote": "いつでもオフにして元の設定に戻せます。",
  "strict.turnOn": "オンにする",
  "strict.turnedOn": "厳格モードはオンです",
  "strict.turnedOff": "厳格モードはオフです。設定は元に戻りました。",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};

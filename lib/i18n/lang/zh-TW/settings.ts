import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const zhTW: Translation<typeof en> = {
  "import.contacts.title": "來自檔案的聯絡人",
  "import.contacts.text": "使用來自手機、iCloud 或 Google Contacts 的聯絡人檔案（.vcf）。",
  "import.contacts.choose": "選擇聯絡人檔案",
  "import.contacts.count_one": "{count} 個有號碼的聯絡人",
  "import.contacts.count_other": "{count} 個有號碼的聯絡人",
  "import.contacts.find": "在 Parley 中尋找",
  "import.contacts.error": "此檔案中沒有含號碼的聯絡人。",
  "import.row.title": "匯入聊天",
  "import.row.sub": "從 WhatsApp 或 Telegram 匯入聊天",
  "import.title": "已匯入的聊天",
  "import.empty.title": "沒有已匯入的聊天",
  "import.empty.text": "你匯入的對話採用端到端加密，會顯示在你的所有裝置上，Parley 無法讀取。",
  "import.count_one": "{count} 則訊息",
  "import.count_other": "{count} 則訊息",
  "import.files_one": "{count} 個檔案",
  "import.files_other": "{count} 個檔案",
  "import.choose": "選擇檔案",
  "import.another": "選擇其他檔案",
  "import.reading": "正在讀取檔案…",
  "import.review.title": "選擇要匯入的內容",
  "import.review.text": "勾選要匯入的聊天，然後在每個聊天中選擇您的名字。",
  "import.review.me": "哪個名字是您？",
  "import.review.notSure": "不確定",
  "import.review.import_one": "匯入 {count} 個聊天",
  "import.review.import_other": "匯入 {count} 個聊天",
  "import.review.none": "選擇一個聊天",
  "import.saving": "正在匯入… {done} / {total}",
  "import.done.title": "聊天已匯入",
  "import.done.text": "對話已在此處，並會在同步時同步到你的其他裝置。",
  "import.missing_one": "有 {count} 個檔案不在匯出內容中，因此無法顯示。",
  "import.missing_other": "有 {count} 個檔案不在匯出內容中，因此無法顯示。",
  "import.error.notExport": "這不是 WhatsApp 或 Telegram 的匯出檔案。",
  "import.error.read": "Parley 無法讀取該檔案。",
  "import.viewer.note": "端到端加密。Parley 無法讀取這些對話，它們會顯示在你的所有裝置上。",
  "import.syncing": "正在傳送到你的其他裝置…",
  "import.media.missing": "匯出內容中沒有",
  "import.media.open": "開啟",
  "import.remove": "移除聊天",
  "import.remove.title": "移除此聊天？",
  "import.remove.text": "將從此裝置和你的其他裝置中移除。你的匯出檔案不會改變。",
  "import.remove.confirm": "移除",
  "import.how.title": "如何匯出",
  "import.how.whatsapp": "在 WhatsApp 中開啟聊天，選擇「匯出聊天」。選擇「包括媒體」即可匯入照片和語音訊息，然後儲存檔案。",
  "import.how.telegram": "在 Telegram Desktop 中選擇「匯出聊天記錄」，然後選擇 JSON。接著在這裡選擇該檔案。",
  "privacy.messagesQuestion": "誰可以傳訊給你",
  "privacy.messagesNote": "無法傳訊息給你的人，在嘗試開始聊天時會收到通知。",
  "privacy.noMessagesSub": "沒有人可以與你開始聊天",
  "backup.sub": "將你的訊息保存在只有通關密語才能開啟的檔案中",
  "backup.saveTitle": "儲存備份",
  "backup.saveBody": "Parley 會將此瀏覽器已讀取的訊息寫入一個檔案，並以你的通關密語加密。Parley 不會保存此檔案。若你遺失通關密語，將無法開啟此備份。",
  "backup.passphrase": "通關密語",
  "backup.again": "再輸入一次",
  "backup.save": "儲存備份",
  "backup.saving": "正在建立備份…",
  "backup.saved_one": "已儲存 {count} 則訊息的備份。",
  "backup.saved_other": "已儲存 {count} 則訊息的備份。",
  "backup.restoreTitle": "還原備份",
  "backup.restoreBody": "請選擇備份檔案並輸入其通關密語。訊息會還原到此瀏覽器，頁面將重新載入。",
  "backup.file": "備份檔案",
  "backup.restore": "還原",
  "backup.restoring": "正在還原…",
  "backup.restored_one": "已還原 {count} 則訊息。正在重新載入…",
  "backup.restored_other": "已還原 {count} 則訊息。正在重新載入…",
  "section.chatBackup": "聊天備份",
  "chatBackup.row": "聊天備份",
  "chatBackup.rowOff": "關閉",
  "chatBackup.rowLast": "上次備份：{when}",
  "chatBackup.rowNone": "已開啟，第一次備份尚未完成",
  "chatBackup.offTitle": "備份你的聊天",
  "chatBackup.offBody": "即使遺失或更換手機，也能找回你的訊息，不需要其他裝置。只有你的復原金鑰或通行金鑰能開啟備份，Parley 無法開啟。",
  "chatBackup.turnOn": "開啟備份",
  "chatBackup.onTitle": "你的聊天已備份",
  "chatBackup.noneYetTitle": "備份已開啟",
  "chatBackup.noneYet": "第一次備份尚未完成。",
  "chatBackup.lastBackup": "上次備份",
  "chatBackup.size": "大小",
  "chatBackup.when": "{day} {time}",
  "chatBackup.madeHere": "在這台裝置上建立",
  "chatBackup.madeOn": "在 {device} 上建立",
  "chatBackup.otherDevice": "{device} 負責建立你的備份。立即備份即可改由這台裝置建立。",
  "chatBackup.deviceGone": "負責建立備份的裝置已登出。立即備份即可從這台裝置繼續。",
  "chatBackup.olderOnServer": "Parley 伺服器上記錄的備份比這台裝置最近建立的備份更舊，因此現在需要建立新的備份。",
  "chatBackup.backUpNow": "立即備份",
  "chatBackup.preparing": "正在加密你的訊息…",
  "chatBackup.backingUp": "正在備份… {percent}",
  "chatBackup.sent": "已傳送 {size}，採用端對端加密",
  "chatBackup.finishing": "即將完成…",
  "chatBackup.doneToast": "你的聊天已備份。",
  "chatBackup.settings": "備份",
  "chatBackup.frequency": "自動備份",
  "chatBackup.daily": "每天",
  "chatBackup.dailySub": "每天一次，在 Parley 開啟時進行",
  "chatBackup.weekly": "每週",
  "chatBackup.weeklySub": "每週一次，在 Parley 開啟時進行",
  "chatBackup.monthly": "每月",
  "chatBackup.monthlySub": "每月一次，在 Parley 開啟時進行",
  "chatBackup.off": "關閉",
  "chatBackup.offSub": "僅在你點選「立即備份」時進行",
  "chatBackup.videos": "包含影片",
  "chatBackup.videosOn": "影片可在新手機上播放",
  "chatBackup.videosOff": "影片在新手機上會保持鎖定",
  "chatBackup.wifi": "僅透過 Wi-Fi 備份",
  "chatBackup.wifiOn": "自動備份會等到連上 Wi-Fi",
  "chatBackup.wifiOff": "自動備份也會使用行動數據",
  "chatBackup.settingsNote": "備份包含你訊息的文字，以及照片、影片和文件的金鑰。檔案本身會加密後保留在 Parley 的伺服器上，因此備份檔案很小。",
  "chatBackup.protection": "端對端加密",
  "chatBackup.byKey": "以復原金鑰保護",
  "chatBackup.byKeySub": "由你的 64 位數字金鑰開啟",
  "chatBackup.byPasskey": "以通行金鑰保護",
  "chatBackup.byPasskeySub": "由你的指紋、臉部或螢幕鎖定開啟",
  "chatBackup.protectionNote": "Parley 無法開啟你的備份，也無法重設其金鑰。沒有金鑰或通行金鑰，就無法還原備份。",
  "chatBackup.changeTitle": "變更保護方式",
  "chatBackup.changeKey": "變更復原金鑰",
  "chatBackup.changeKeySub": "取得新金鑰，舊金鑰將失效。",
  "chatBackup.usePasskey": "改用通行金鑰",
  "chatBackup.usePasskeySub": "用指紋、臉部或螢幕鎖定來解鎖",
  "chatBackup.useKey": "改用復原金鑰",
  "chatBackup.useKeySub": "適用於任何手機的 64 位數字金鑰",
  "chatBackup.changeNote": "你的備份會立即重新加密。完成後，舊的保護方式即失效。",
  "chatBackup.restoreRow": "從備份還原",
  "chatBackup.restoreRowSub": "將備份中的訊息還原到這台裝置",
  "chatBackup.fileGroup": "備份檔案",
  "chatBackup.fileRow": "備份檔案",
  "chatBackup.turnOff": "關閉備份",
  "chatBackup.turnOffSub": "會從 Parley 伺服器刪除你的備份",
  "chatBackup.turnOffTitle": "要關閉聊天備份嗎？",
  "chatBackup.turnOffBody": "你的備份會立即從 Parley 伺服器刪除。你裝置上的訊息會保留。",
  "chatBackup.turnOffAction": "關閉",
  "chatBackup.turnedOff": "聊天備份已關閉，你的備份已刪除。",
  "chatBackup.protectTitle": "保護你的備份",
  "chatBackup.protectBody": "選擇用什麼來開啟備份。Parley 無法開啟，也無法替你重設。",
  "chatBackup.passkeyOption": "通行金鑰",
  "chatBackup.passkeyOptionSub": "你的指紋、臉部或螢幕鎖定。當你的通行金鑰會隨你換到新手機時最適合。",
  "chatBackup.passkeyNo": "此瀏覽器無法以通行金鑰鎖定備份。",
  "chatBackup.keyOption": "64 位數字復原金鑰",
  "chatBackup.keyOptionSub": "把它寫下來，或存放在密碼管理工具中。適用於任何手機。",
  "chatBackup.recommended": "建議",
  "chatBackup.continue": "繼續",
  "chatBackup.keyTitle": "你的復原金鑰",
  "chatBackup.keyBody": "請把它寫下來，或存放在遠離這支手機的安全地方。還原聊天時需要用到它，而且 Parley 無法再次顯示。",
  "chatBackup.keyAria": "復原金鑰，共 16 組，每組 4 位數字",
  "chatBackup.copy": "複製",
  "chatBackup.copied": "已複製金鑰。請貼到安全的地方。",
  "chatBackup.download": "儲存為檔案",
  "chatBackup.saved": "我已經儲存了",
  "chatBackup.group": "第 {n} 組",
  "chatBackup.groupDigits": "第 {n} 組：{digits}",
  "chatBackup.confirmTitle": "確認你的金鑰",
  "chatBackup.confirmBody": "請輸入復原金鑰的第 {a} 組和第 {b} 組，確認你已妥善保存。",
  "chatBackup.confirmWrong": "與你的金鑰不符。請檢查這兩組後再試一次。",
  "chatBackup.showAgain": "顯示金鑰",
  "chatBackup.confirm": "開啟備份",
  "chatBackup.confirmChange": "使用新金鑰",
  "chatBackup.passkeyWaiting": "請使用你的通行金鑰來鎖定備份…",
  "chatBackup.passkeyName": "聊天備份",
  "chatBackup.keyFileTitle": "Parley 聊天備份：@{handle} 的復原金鑰",
  "chatBackup.keyFileNote": "請存放在遠離手機的安全地方。它可以開啟你的聊天備份，而 Parley 無法重設它。",
  "chatBackup.restoreTitle": "還原你的聊天",
  "chatBackup.restoreFrom": "{when} 的備份",
  "chatBackup.restoreSize": "{size}，在 {device} 上建立",
  "chatBackup.restoreBody": "請輸入你開啟備份時儲存的復原金鑰。",
  "chatBackup.restorePasskeyBody": "此備份已用通行金鑰鎖定。請使用它來還原你的聊天。",
  "chatBackup.keyLabel": "復原金鑰",
  "chatBackup.keyPlaceholder": "64 位數字",
  "chatBackup.keyCount": "已輸入 {count} / 64 位數字",
  "chatBackup.restore": "還原",
  "chatBackup.restorePasskey": "以通行金鑰還原",
  "chatBackup.notNow": "暫時不要",
  "chatBackup.checking": "正在檢查你的金鑰…",
  "chatBackup.downloading": "{got} / {total}",
  "chatBackup.restoring": "正在還原… {percent}",
  "chatBackup.restoredTitle": "聊天已還原",
  "chatBackup.restored_one": "已從備份找回 {count} 則訊息。",
  "chatBackup.restored_other": "已從備份找回 {count} 則訊息。",
  "chatBackup.restoredNone": "備份中的所有內容已經在這台裝置上了。",
  "chatBackup.restoredNote": "在 {when} 之後收到的訊息會顯示「正在等待此訊息」，直到你點選「再次索取」，讓對方的手機重新傳送。",
  "chatBackup.close": "完成",
  "chatBackup.unlockTitle": "從這台裝置備份",
  "chatBackup.unlockBody": "請輸入一次復原金鑰，讓這台裝置可以建立你的備份。",
  "chatBackup.unlockPasskeyBody": "請使用一次通行金鑰，讓這台裝置可以建立你的備份。",
  "chatBackup.unlock": "繼續",
  "chatBackup.unlockPasskey": "使用通行金鑰",
  "chatBackup.offerOther": "你也可以在已登入的手機或電腦上核准這台裝置。",
  "back": "返回設定",
  "title": "設定",
  "section.account": "帳號",
  "section.privacy": "隱私權",
  "section.devices": "已連結的裝置",
  "section.chats": "聊天",
  "section.notifications": "通知",
  "section.appearance": "Appearance preferences",
  "section.accessibility": "無障礙",
  "section.storage": "你的資料",
  "section.help": "說明與關於",
  "section.notFound": "找不到頁面",
  "section.missing": "此設定頁面不存在。",
  "appearance.theme": "主題",
  "appearance.themeLight": "淺色",
  "appearance.themeDark": "深色",
  "appearance.languageHint": "選單和標籤會立即變更。訊息會保留其撰寫時的語言。",
  "home.aboutEmpty": "新增自我介紹",
  "home.accountSub": "大頭貼、名稱、使用者名稱、電話、密碼、你的資料",
  "home.privacySub": "上次上線時間、大頭貼、自我介紹、群組、動態、已讀回條、已封鎖的人",
  "home.devicesSub": "你已登入的位置，連結新裝置",
  "home.chatsSub": "新聊天、封存、媒體、已鎖定的聊天",
  "home.notificationsSub": "訊息、群組、通話、訊息提示音",
  "home.accessibilitySub": "動態效果、文字大小、對比度",
  "home.helpSub": "常見問題、鍵盤快速鍵、Parley 尚未提供的功能",
  "home.signOut": "登出",
  "home.signingOut": "正在登出…",
  "home.signOutTitle": "要登出 Parley 嗎？",
  "home.signOutBody": "此瀏覽器將忘記你的聊天和金鑰。你隨時可以再次登入。",
  "home.signOutAction": "登出",
  "home.signedInAs": "已以 {handle} 登入",
  "account.photoUpdated": "已更新大頭貼",
  "account.photoRemoved": "已移除大頭貼",
  "account.name": "名稱",
  "account.about": "自我介紹",
  "account.saveProfile": "儲存個人檔案",
  "account.profileSaved": "已儲存個人檔案",
  "account.saving": "儲存中…",
  "profile.editName": "編輯名稱",
  "profile.editAbout": "編輯自我介紹",
  "profile.addAbout": "新增一段關於你自己的介紹",
  "profile.hint": "點選你的名稱、自我介紹或橫幅即可變更。",
  "profile.bannerUpdated": "已更新橫幅",
  "profile.bannerRemoved": "已移除橫幅",
  "qr.open": "QR code", // en
  "qr.title": "QR code", // en
  "qr.mine": "我的 QR code",
  "qr.scan": "掃描 QR code",
  "qr.contact": "Parley 聯絡人",
  "qr.codeLabel": "在 Parley 上傳訊息給 {name} 的 QR code",
  "qr.private": "你的 QR code 是私人的。你分享給的任何人都能掃描它來傳訊息給你，即使你設定只有聯絡人可以傳訊給你。",
  "qr.copyLink": "複製連結",
  "qr.copied": "已複製連結",
  "qr.shareText": "在 Parley 上傳訊息給 {name}",
  "qr.reset": "重設 QR code",
  "qr.resetTitle": "要重設你的 QR code 嗎？",
  "qr.resetBody": "你目前的 QR code 和連結將會失效。持有它們的人都需要你的新 QR code。",
  "qr.resetAction": "重設",
  "qr.resetDone": "已重設 QR code",
  "qr.pointCamera": "將相機對準 Parley QR code",
  "qr.scanHint": "掃描對方的 Parley QR code，即可查看對方是誰並傳訊息給對方。",
  "qr.fromPhoto": "從照片掃描",
  "qr.scanAgain": "重新掃描",
  "qr.reading": "正在讀取照片…",
  "bump.open": "碰觸分享",
  "bump.title": "碰觸分享",
  "bump.listenTitle": "請將兩支手機碰在一起",
  "bump.timeout": "沒有手機靠得夠近",
  "bump.again": "再試一次",
  "bump.noSound": "此瀏覽器無法以聲音分享",
  "bump.micOff": "請允許 Parley 使用麥克風以進行碰觸",
  "bump.save": "儲存聯絡人",
  "bump.notNow": "暫不",
  "bump.saved": "已儲存到你的聯絡人",
  "username.title": "使用者名稱",
  "username.changed": "你的使用者名稱已變更為 {handle}",
  "username.wait": "你最近已變更過使用者名稱。你可以在 {date} 再次變更。",
  "username.invalid": "請使用 3 至 24 個小寫字母、數字、句點或底線。",
  "username.rules": "3 至 24 個小寫字母、數字、句點或底線。每 14 天可變更一次。",
  "username.change": "變更使用者名稱",
  "phone.title": "電話號碼",
  "phone.placeholder": "選填，例如 +886 912 345 678",
  "phone.hint": "其他人在 Parley 搜尋時可以透過號碼找到你。你的號碼絕不會顯示在任何搜尋結果中。",
  "phone.save": "儲存號碼",
  "phone.saved": "已儲存電話號碼",
  "phone.removed": "已移除電話號碼",
  "password.title": "密碼",
  "password.mismatch": "兩次輸入的新密碼不一致。",
  "password.changed": "密碼已變更。其他裝置已登出。",
  "password.current": "目前的密碼",
  "password.newPlaceholder": "新密碼（至少 {min} 個字元）",
  "password.new": "新密碼",
  "password.againPlaceholder": "再次輸入新密碼",
  "password.confirm": "確認新密碼",
  "password.changing": "變更中…",
  "password.change": "變更密碼",
  "twoStep.title": "兩步驟驗證",
  "passkeys.title": "通行密鑰",
  "passkeys.intro": "改用指紋、臉部辨識或螢幕鎖定來登入，無需輸入密碼。",
  "passkeys.none": "尚無通行密鑰。",
  "passkeys.addedOn": "新增於 {date}",
  "passkeys.lastUsed": "上次使用於 {date}",
  "passkeys.neverUsed": "尚未使用",
  "passkeys.namePlaceholder": "為此通行密鑰命名",
  "passkeys.add": "新增通行密鑰",
  "passkeys.remove": "移除",
  "passkeys.removeTitle": "要移除此通行密鑰嗎？",
  "passkeys.removeText": "你將無法再使用此通行密鑰登入。",
  "passkeys.removed": "已移除通行密鑰",
  "passkeys.added": "已新增通行密鑰",
  "passkeys.unsupported": "此瀏覽器無法使用通行密鑰。",
  "passkeys.defaultName": "通行密鑰",
  "twoStep.turnedOn": "兩步驟驗證已開啟",
  "twoStep.turnedOff": "兩步驟驗證已關閉",
  "twoStep.checking": "檢查中…",
  "twoStep.onText": "已開啟。登入時需要輸入驗證器應用程式產生的代碼。",
  "twoStep.yourPassword": "你的密碼",
  "twoStep.passwordLabel": "關閉兩步驟驗證所需的密碼",
  "twoStep.turnOff": "關閉",
  "twoStep.turnOffButton": "關閉兩步驟驗證",
  "twoStep.setupText": "將此金鑰新增至驗證器應用程式，然後輸入它顯示的六位數驗證碼。",
  "twoStep.copyKey": "複製設定金鑰",
  "twoStep.keyCopied": "已複製設定金鑰",
  "twoStep.codePlaceholder": "六位數代碼",
  "twoStep.codeLabel": "應用程式中的代碼",
  "twoStep.turnOn": "開啟",
  "twoStep.offText": "已關閉。新增第二道步驟，以便從新裝置登入。",
  "twoStep.setUp": "設定",
  "recovery.title": "復原碼",
  "recovery.created": "已建立新的復原碼。舊的復原碼已失效。",
  "recovery.text": "忘記密碼時，可搭配你的使用者名稱使用此代碼重設密碼。建立新代碼後，舊代碼將失效。",
  "recovery.passwordLabel": "建立新復原碼所需的密碼",
  "recovery.createCode": "建立新代碼",
  "recovery.createNew": "建立新的復原碼",
  "recovery.sheetTitle": "你的新復原碼",
  "recovery.sheetText": "請將此代碼抄下來並妥善保管。它不會再次顯示。",
  "recovery.saved": "我已儲存",
  "data.download": "下載我的資料",
  "data.downloadSub": "一個 ZIP 檔，包含你的聊天、通話、動態、設定和媒體",
  "deleteAccount.row": "刪除帳號",
  "deleteAccount.rowSub": "移除你的個人檔案、你發起的聊天和你的資料",
  "deleteAccount.title": "要刪除你的帳號嗎？",
  "deleteAccount.body": "此操作無法復原。你將離開所有群組，你的訊息會從聊天中移除，你的聯絡人會在原本顯示你的位置看到「已刪除的帳號」。",
  "deleteAccount.name": "已刪除的帳號",
  "deleteAccount.passwordLabel": "刪除帳號所需的密碼",
  "deleteAccount.keep": "保留帳號",
  "deleteAccount.deleting": "刪除中…",
  "visibility.everyone": "所有人",
  "visibility.contacts": "我的聯絡人",
  "visibility.nobody": "無人",
  "privacy.lastSeen": "上次上線時間",
  "privacy.lastSeenQuestion": "誰可以看到你上次上線的時間",
  "privacy.lastSeenNote": "選擇「無人」時，你也會看不到其他人的上次上線時間。",
  "privacy.photo": "大頭貼",
  "privacy.photoQuestion": "誰可以看到你的大頭貼",
  "privacy.about": "自我介紹",
  "privacy.aboutQuestion": "誰可以看到你的自我介紹",
  "privacy.groups": "群組",
  "privacy.groupsQuestion": "誰可以將你加入群組",
  "privacy.groupsNote": "無法將你加入群組的人，可以改為傳送加入連結給你。",
  "privacy.calls": "通話",
  "privacy.callFiltering": "陌生人來電",
  "privacy.callFilteringNote": "聯絡人的來電一律會響鈴。",
  "privacy.filterNever": "照常響鈴",
  "privacy.filterNeverSub": "任何可以撥打給你的人來電時都會照常響鈴。",
  "privacy.filterAsk": "詢問來電原因",
  "privacy.filterAskSub": "對方會先說明身分和來電原因，才會響鈴。",
  "privacy.silenceCalls": "靜音未知來電",
  "privacy.silenceCallsSub": "不會響鈴，並顯示為未接來電。",
  "privacy.protectIp": "在通話中保護 IP 位址",
  "privacy.protectIpSub": "通話會經由 Parley 的中繼伺服器，因此你的 IP 位址會保持隱藏。",
  "privacy.cameraEffects": "允許相機特效",
  "privacy.cameraEffectsSub": "視訊通話中的濾鏡和背景。",
  "privacy.messages": "訊息",
  "privacy.readReceipts": "已讀回條",
  "privacy.readReceiptsSub": "你讀取訊息後顯示藍色勾勾",
  "privacy.typing": "正在輸入提示",
  "privacy.typingSub": "讓其他人看到你正在輸入",
  "privacy.blocked": "已封鎖（{count}）",
  "privacy.noneBlocked": "沒有封鎖任何人",
  "privacy.unknownPerson": "未知的使用者",
  "privacy.unblocked": "已解除封鎖",
  "devices.title": "在其他瀏覽器上使用 Parley",
  "devices.text": "在此顯示代碼，於另一端掃描或輸入，然後允許即可。新瀏覽器無需輸入密碼。",
  "devices.signedIn": "已登入",
  "devices.thisDevice": "{device} · 此裝置",
  "devices.activeNow": "目前使用中 · 自 {since} 起",
  "devices.lastActive": "上次使用 {when} · 自 {since} 起",
  "devices.signOut": "登出 {device}",
  "devices.signedOut": "已將該裝置登出",
  "devices.othersTitle": "要登出其他裝置嗎？",
  "devices.othersBody": "除了此裝置以外的所有裝置，你都需要重新登入。",
  "devices.othersAction": "登出其他裝置",
  "devices.othersDone": "已登出其他裝置",
  "devices.signOutAll": "登出所有其他裝置",
  "devices.label": "{os} 上的 {browser}",
  "devices.browser": "瀏覽器",
  "devices.unknownOs": "未知裝置",
  "timer.off": "關閉",
  "timer.offSub": "訊息會保留，直到有人刪除為止",
  "timer.24h": "24 小時",
  "timer.24hSub": "訊息將在一天後消失",
  "timer.7d": "7 天",
  "timer.7dSub": "訊息將在一週後消失",
  "timer.90d": "90 天",
  "timer.90dSub": "訊息將在三個月後消失",
  "chats.display": "顯示",
  "chats.enterSends": "Enter 鍵傳送",
  "chats.enterSendsSub": "電腦上：Enter 傳送，Shift+Enter 換行",
  "chats.listOpensOn": "聊天列表開啟於",
  "chats.newChats": "新聊天",
  "chats.timer": "預設限時訊息",
  "chats.timerOffSub": "已關閉。新聊天會保留其訊息",
  "chats.timerOn": "新聊天預設為 {length}",
  "chats.timerOff": "新聊天會保留其訊息",
  "chats.timerNote": "每個聊天都可以在其資訊畫面中變更自己的計時器。",
  "chats.archive": "封存",
  "chats.keepArchived": "保持聊天為封存狀態",
  "chats.keepArchivedOn": "新訊息不會將其取消封存",
  "chats.keepArchivedOff": "新訊息會將其移回",
  "chats.showUpdates": "顯示動態",
  "chats.showUpdatesOn": "動態會顯示在你的聊天清單中",
  "chats.showUpdatesOff": "動態已從你的聊天清單中隱藏",
  "chats.links": "連結",
  "chats.linkPreviews": "連結預覽",
  "chats.linkPreviewsOn": "聊天中的網頁連結顯示卡片",
  "chats.linkPreviewsOff": "不顯示卡片，也不會為你傳送的連結擷取任何內容",
  "chats.voiceTranscripts": "語音訊息逐字稿",
  "chats.voiceTranscriptsOn": "語音訊息會附上文字版本一併傳送。",
  "chats.voiceTranscriptsOff": "語音訊息會在沒有文字版本的情況下傳送。",
  "chats.voiceTranscriptsNote": "Chrome 和 Edge 會將音訊傳送到其語音服務。其他瀏覽器不會傳送任何文字。",
  "chats.linkPreviewsNote": "Parley 的伺服器會對每個連結擷取一次，以製作其預覽卡片。",
  "chats.history": "紀錄",
  "chats.clearAll": "清除所有聊天",
  "chats.clearAllSub": "清空所有聊天。聊天仍會保留在你的清單中。",
  "chats.clearAllTitle": "要清除所有聊天嗎？",
  "chats.clearAllBody": "所有訊息都會從你的聊天中移除。群組和聯絡人會保留。",
  "chats.clearAllAction": "全部清除",
  "chats.cleared": "已清除所有聊天",
  "locked.count_one": "{count} 個聊天，需以 PIN 碼開啟",
  "locked.count_other": "{count} 個聊天，需以 PIN 碼開啟",
  "locked.none": "目前沒有已鎖定的聊天",
  "locked.start": "從聊天資訊畫面鎖定聊天即可開始使用",
  "locked.show": "顯示在聊天列表中",
  "locked.showOn": "顯示在「聊天」列表頂端的一列",
  "locked.showOff": "僅能從此處開啟",
  "locked.showLabel": "在聊天列表中顯示已鎖定的聊天",
  "locked.changePin": "變更 PIN 碼",
  "locked.changePinSub": "可開啟所有已鎖定聊天的 PIN 碼",
  "locked.turnOff": "關閉聊天鎖定",
  "locked.turnOffSub": "解除所有聊天的鎖定，並清除 PIN 碼",
  "locked.note": "聊天鎖定會讓聊天不顯示在你的畫面上，其通知也不會顯示名稱或內容。已鎖定的聊天和其他所有聊天一樣採用端對端加密；PIN 碼只會在此裝置上隱藏這些聊天。",
  "locked.currentPin": "輸入目前的 PIN 碼",
  "locked.currentPinHint": "用來開啟已鎖定聊天的 PIN 碼。",
  "locked.newPin": "選擇新的 PIN 碼",
  "locked.newPinHint": "4 至 6 位數字。",
  "locked.newPinAgain": "再次輸入新的 PIN 碼",
  "locked.pinChanged": "已變更 PIN 碼",
  "locked.turnOffHint": "所有已鎖定的聊天都會回到「聊天」列表，PIN 碼也會被清除。",
  "locked.turnedOff": "聊天鎖定已關閉。已鎖定的聊天已回到「聊天」列表。",
  "notify.desktopOn": "桌面通知已開啟",
  "notify.stayOff": "通知保持關閉",
  "notify.pushOn": "此瀏覽器已開啟通知",
  "notify.pushOff": "此瀏覽器已關閉通知",
  "notify.closedOn": "此瀏覽器已開啟，即使 Parley 已關閉",
  "notify.closedOff": "Parley 關閉時，在此瀏覽器接收訊息和通話",
  "notify.testAlert": "傳送測試提醒",
  "notify.testAlertSub": "會向你的每台裝置各傳送一則",
  "notify.testAlertOff": "請先開啟上方的提醒",
  "notify.testAlertSend": "傳送",
  "notify.testSent": "測試提醒已傳送，應會在幾秒內送達。",
  "notify.testNone": "尚未設定任何裝置接收提醒。",
  "notify.testBody": "此裝置上的提醒功能正常。",
  "notify.blocked": "已在瀏覽器的網站設定中封鎖",
  "notify.closedUnsupported": "此瀏覽器無法在 Parley 關閉時顯示通知",
  "notify.messages": "訊息",
  "notify.messagesSub": "一對一聊天中的新訊息",
  "notify.groups": "群組",
  "notify.groupsSub": "群組和公告中的新訊息",
  "notify.calls": "通話",
  "notify.callsSub": "來電的語音和視訊通話",
  "clockOff": "你的裝置時鐘快了或慢了 {minutes} 分鐘，因此你傳送的訊息時間可能不準確。請在裝置設定中開啟自動設定日期和時間。",
  "appLock.title": "應用程式鎖定",
  "appLock.note": "在此裝置上開啟 Parley 時需要輸入 PIN 碼。這不是手機的鎖定。PIN 碼只存在此裝置上，用來鎖定畫面；聊天內容維持不變。",
  "appLock.onSub": "已開啟。Parley 離開一段時間後會要求輸入 PIN 碼",
  "appLock.offSub": "已關閉。Parley 不需 PIN 碼即可開啟",
  "appLock.setTitle": "開啟應用程式鎖定",
  "appLock.turnOn": "開啟",
  "appLock.on": "應用程式鎖定已開啟",
  "appLock.off": "應用程式鎖定已關閉",
  "appLock.change": "變更 PIN 碼",
  "appLock.changeSub": "設定新的應用程式鎖定 PIN 碼",
  "appLock.changed": "應用程式鎖定 PIN 碼已變更",
  "appLock.turnOff": "關閉應用程式鎖定",
  "appLock.offHint": "輸入應用程式鎖定 PIN 碼以關閉",
  "appLock.after": "鎖定時間",
  "appLock.now": "立即",
  "appLock.oneMinute": "離開 1 分鐘後",
  "appLock.fiveMinutes": "離開 5 分鐘後",
  "appLock.newPin": "新 PIN 碼",
  "appLock.newPinHint": "4 到 6 位數字",
  "appLock.again": "再次輸入",
  "appLock.currentPin": "目前的 PIN 碼",
  "appLock.currentPinHint": "你目前使用的 PIN 碼",
  "appLock.enter": "輸入你的 PIN 碼",
  "appLock.lockedHint": "4 到 6 位數字",
  "appLock.lockedTitle": "Parley 已鎖定",
  "appLock.lockedSub": "輸入應用程式鎖定 PIN 碼以開啟",
  "appLock.unlock": "解除鎖定",
  "appLock.biometric": "使用指紋或臉部解除鎖定",
  "appLock.useBiometric": "使用指紋或臉部",
  "appLock.biometricReason": "解除 Parley 鎖定",
  "import.media.clear": "清除媒體",
  "import.media.clearTitle": "要從所有裝置刪除媒體嗎？",
  "import.media.clearText": "此對話中的圖片、影片和檔案將從所有裝置中移除，訊息會保留。",
  "import.media.clearConfirm": "清除媒體",
  "import.media.cleared": "媒體已刪除",
  "chats.callLog": "通話紀錄",
  "chats.fullQuality": "以原始畫質傳送照片",
  "chats.fullQualitySub": "照片保留原本的大小和細節",
  "chats.callLogOff": "通話紀錄會保留，直到你將其刪除",
  "chats.callLogOn": "通話紀錄將在 {length} 後刪除",
  "chats.callLogNote": "較舊的通話會自動刪除。",
  "notify.reactions": "回應",
  "notify.reactionsSub": "有人回應你的訊息時",
  "notify.previews": "顯示預覽",
  "notify.previewsSub": "在通知中顯示新訊息的內容",
  "notify.sounds": "聲音",
  "notify.soundsSub": "每則通知都附帶聲音",
  "notify.permGranted": "在另一個分頁開啟 Parley 時會顯示",
  "notify.permUnsupported": "此瀏覽器不支援",
  "notify.permDefault": "允許在你離開時顯示通知",
  "notify.desktop": "桌面通知",
  "notify.allow": "允許",
  "notify.on": "開啟",
  "notify.off": "關閉",
  "notify.closed": "Parley 關閉時的通知",
  "notify.sendFor": "接收以下內容的通知",
  "notify.tone": "訊息提示音",
  "notify.play": "播放 {tone}",
  "notify.toneOn": "Parley 開啟時收到訊息會播放提示音，但若該聊天正在畫面上或已靜音則不會播放。",
  "notify.toneOff": "聲音已關閉，因此訊息會無聲送達。請開啟上方的「聲音」以聽到此提示音。",
  "notify.footer": "桌面通知會在 Parley 於背景分頁開啟時顯示。Parley 關閉時的通知需於各瀏覽器分別設定。在 iPhone 和 iPad 上，請先將 Parley 加入主畫面，再於該處開啟通知。",
  "tone.glass": "玻璃",
  "tone.glassHint": "兩聲清脆輕敲",
  "tone.pop": "泡泡",
  "tone.popHint": "一聲短促上揚的音",
  "tone.chime": "鐘聲",
  "tone.chimeHint": "三個上揚的音符",
  "tone.drop": "水滴",
  "tone.dropHint": "一滴下墜的水滴聲",
  "tone.silent": "無聲",
  "tone.silentHint": "沒有聲音",
  "storage.saved": "已儲存於你的帳號",
  "storage.chats": "聊天",
  "storage.texts": "文字訊息",
  "storage.media": "照片、語音訊息和貼圖",
  "storage.documents": "文件",
  "storage.none": "無",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "動態",
  "storage.statusesValue": "你的 {mine} 則 · 他人的 {others} 則",
  "storage.calls": "通話紀錄項目",
  "storage.note": "聊天保存在 Parley 的伺服器上，因此你登入的每台裝置都能看到。",
  "storage.sent": "已傳送",
  "storage.received": "已接收",
  "storage.mediaSent": "已傳送的照片、影片、語音和檔案",
  "storage.mediaReceived": "已接收的照片、影片、語音和檔案",
  "storage.lessData": "通話少用流量",
  "storage.lessDataOn": "較低畫質，少用流量",
  "storage.lessDataOff": "原始畫質",
  "storage.lessDataNote": "降低通話品質，讓通話使用較少的行動數據。",
  "storage.usage": "網路用量",
  "storage.usageNote": "自 {date} 起計算，不包含通話。",
  "storage.resetUsage": "重設統計資料",
  "storage.power": "省電模式",
  "storage.powerOff": "關閉",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "自動",
  "storage.powerNote": "停止大部分動態效果和圖片，讓 Parley 更省電。",
  "storage.powerAutoNote": "電量低於 {percent} 且未充電時自動開啟。",
  "storage.powerAutoNow": "目前已開啟：電量為 {percent}。",
  "storage.powerAutoUnknown": "此瀏覽器不會提供電量資訊，因此「自動」在這裡會保持關閉。",
  "a11y.motion": "動態效果與對比",
  "a11y.reduceMotion": "減少動態效果",
  "a11y.reduceMotionSub": "關閉大部分動畫",
  "a11y.highContrast": "高對比",
  "a11y.highContrastSub": "加強邊框和文字",
  "a11y.textSize": "文字大小",
  "a11y.sizeDefault": "預設",
  "a11y.sizeLarger": "較大",
  "a11y.sizeLargest": "最大",
  "a11y.textNote": "文字會在整個應用程式中放大。",
  "help.setupSub": "你的名稱和照片、要匯入的聊天，以及通知",
  "help.shortcutsSub": "搜尋、新聊天、已封存、傳送",
  "help.questions": "常見問題",
  "help.q1": "如何找到某人？",
  "help.a1": "在「聊天」中點選撰寫按鈕，然後依名稱、使用者名稱或電話號碼搜尋。只有擁有 Parley 帳號的人才會出現。",
  "help.q2": "如何建立群組？",
  "help.a2": "點選撰寫按鈕，選擇「新增群組」，挑選成員，然後為群組命名。",
  "help.q3": "什麼是社群？",
  "help.a3": "社群包含一個公告頻道（只有管理員可以發文），以及其成員建立的任何群組。你可以從「社群」加入。",
  "help.q4": "排程通話如何運作？",
  "help.a4": "開啟「通話」並點選「排程」，或在某人的資訊畫面中點選「排程」。選擇對象、日期和時間。Parley 會在五分鐘前提醒你，通話可從「即將到來」下方的卡片開始。",
  "help.q5": "群組通話如何運作？",
  "help.a5": "在群組中點選通話按鈕。語音或視訊通話會撥給群組中所有有空的人；語音聊天不會撥給任何人，其他人可隨時加入。群組中的任何人都能從聊天頂端的橫幅加入進行中的通話。最多 64 人。",
  "help.q6": "如何隱藏聊天？",
  "help.a6": "開啟其資訊畫面並開啟聊天鎖定。聊天會移到「聊天」頂端的「已鎖定的聊天」，需以你的 PIN 碼開啟。",
  "help.version": "Parley {version}", // en
  "home.pick": "請選擇一個項目以查看並變更其設定。",
  "chats.theme": "聊天主題",
  "wallpaper.plain": "純色",
  "wallpaper.photo": "你的照片",
  "wallpaper.upload": "上傳照片",
  "wallpaper.change": "變更照片",
  "wallpaper.uploading": "正在上傳照片…",
  "wallpaper.photoSet": "已將照片設為聊天主題",
  "wallpaper.photoRemoved": "已移除照片",
  "wallpaper.remove": "移除照片",
  "privacy.seen": "其他人能看到的內容",
  "privacy.seenNote": "「我的聯絡人」是指你聊過天或通過話的人。",
  "privacy.everyoneSub": "Parley 上的所有人",
  "privacy.contactsSub": "你曾與其聊天或通話的人",
  "privacy.hiddenSub": "對所有人隱藏",
  "privacy.noAddSub": "沒有人可以將你加入",
  "privacy.photoNote": "無法看到你大頭貼的人會看到你的姓名縮寫。",
  "privacy.blockedTitle": "已封鎖",
  "privacy.blockedNote": "已封鎖的人無法傳訊息、打電話給你，也看不到你的個人檔案。",
  "privacy.howToBlock": "如要封鎖某人，請開啟其聊天資訊。",
  "privacy.unblock": "解除封鎖",
  "privacy.unblockName": "解除封鎖 {name}",
  "notify.style": "通知樣式",
  "home.invite": "邀請朋友",
  "home.inviteSub": "把 Parley 的連結傳給別人",
  "home.inviteText": "來 Parley 和我一起聊吧",
  "help.feedbackSub": "告訴團隊哪些地方好用，哪些不好用",
  "help.privacy": "隱私權政策",
  "help.privacySub": "Parley 如何處理你的資料",
  "section.manageStorage": "管理儲存空間",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "關閉時，照片會先縮小再傳送。",
  "storage.device": "在這台裝置上",
  "storage.manage": "管理儲存空間",
  "storage.manageSub": "這台裝置上有 {size} 的媒體",
  "storage.manageSubNone": "這台裝置上尚未保留任何媒體",
  "storage.network": "網路",
  "autoDownload.title": "媒體自動下載",
  "autoDownload.mobile": "使用行動數據時",
  "autoDownload.wifi": "連接 Wi-Fi 時",
  "autoDownload.none": "無媒體",
  "autoDownload.all": "所有媒體",
  "autoDownload.photos": "照片",
  "autoDownload.audio": "音訊",
  "autoDownload.videos": "影片",
  "autoDownload.documents": "文件",
  "autoDownload.audioSub": "語音訊息和音訊檔案",
  "autoDownload.documentsSub": "保留在這台裝置上，因此可立即開啟",
  "autoDownload.note": "你自己的媒體一律會顯示。電腦一律視為 Wi-Fi。",
  "autoDownload.sheetNote": "已勾選的項目會在此網路下自動下載，其他項目需點選才會下載。",
  "quality.title": "媒體上傳品質",
  "quality.row": "照片和影片",
  "quality.standard": "標準畫質",
  "quality.standardSub": "檔案較小、傳送較快，最適合使用行動數據時",
  "quality.hd": "HD 畫質",
  "quality.hdSub": "更清晰，檔案約大四倍",
  "quality.note": "每張照片和影片仍可個別調整：傳送前點選 HD 即可。",
  "manage.onDevice": "這台裝置上的媒體",
  "manage.legendMedia": "媒體",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "此瀏覽器提供給 Parley 的儲存空間：媒體 {media}、其他資料 {other}、可用 {free}",
  "manage.honest": "在這裡刪除只會釋放這台裝置的空間。檔案在你開啟時會重新下載。",
  "manage.review": "檢視並刪除項目",
  "manage.large": "大於 5 MB",
  "manage.chats": "聊天",
  "manage.statuses": "動態",
  "manage.other": "Other media",
  "manage.otherSub": "來自此瀏覽器最近沒有開啟過的聊天",
  "manage.count_one": "{count} 個檔案 · {size}",
  "manage.count_other": "{count} 個檔案 · {size}",
  "manage.files_one": "{count} 個檔案",
  "manage.files_other": "{count} 個檔案",
  "manage.emptyTitle": "這裡還沒有保留任何項目",
  "manage.emptyText": "你開啟過的媒體會保留在這台裝置上，因此不會重複下載。",
  "manage.sort": "排序",
  "manage.largest": "最大",
  "manage.newest": "最新",
  "manage.selectAll": "全選",
  "manage.selectNone": "全不選",
  "manage.selected_one": "已選取 {count} 個 · {size}",
  "manage.selected_other": "已選取 {count} 個 · {size}",
  "manage.delete": "從這台裝置刪除",
  "manage.deleteTitle_one": "要從這台裝置刪除 {count} 個檔案嗎？",
  "manage.deleteTitle_other": "要從這台裝置刪除 {count} 個檔案嗎？",
  "manage.deleteBody": "它們會保留在聊天中。你開啟時會從 Parley 伺服器重新下載。",
  "manage.freeUp": "釋放空間",
  "manage.freeUpTitle": "要釋放 {size} 嗎？",
  "manage.freeUpBody": "訊息會保留。此聊天的照片、影片、語音訊息和文件會從這台裝置移除，並在你開啟時重新下載。",
  "manage.freed": "已釋放 {size}",
  "manage.pick": "選取 {name}",
  "manage.chatEmpty": "這台裝置上沒有此聊天的任何內容",
  "manage.back": "返回管理儲存空間",
  "manage.file": "檔案",
  "section.payments": "付款",
  "home.paymentsSub": "用於付款請求的 UPI ID",
  "payments.yourId": "你的 UPI ID",
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "請輸入像 name@bank 這樣的 UPI ID。",
  "payments.nameLabel": "顯示給付款人的名稱",
  "payments.sealedNote": "已為你自己的裝置加密。其他人只會在你傳送給他們的付款卡片上看到。",
  "payments.saved": "UPI ID 已儲存",
  "payments.cantSave": "這台裝置目前還無法儲存。請在你的其他裝置上開啟 Parley，然後再試一次。",
  "payments.emptyTitle": "新增你的 UPI ID",
  "payments.emptyBody": "讓大家可以從付款請求，在自己的 UPI 應用程式中付款給你。它已為你的裝置加密；其他人只會在你傳送的卡片上看到。",
  "payments.add": "新增 UPI ID",
  "payments.change": "變更 UPI ID",
  "payments.shownAs": "顯示為 {name}",
  "payments.idNote": "你傳送的付款請求會帶有這個 UPI ID，並加密在卡片中。",
  "payments.showQr": "顯示我的 UPI QR code",
  "payments.showQrSub": "任何人都能掃描並付款給你的代碼",
  "payments.qrLabel": "付款給 {name} 的 UPI QR code",
  "payments.qrScan": "使用任何 UPI 應用程式掃描即可付款",
  "payments.remove": "移除 UPI ID",
  "payments.removeTitle": "要移除你的 UPI ID 嗎？",
  "payments.removeBody": "會從你的所有裝置移除。已傳送的卡片仍會保留其中的 UPI ID。",
  "payments.lockedTitle": "已儲存在你的其他裝置上",
  "payments.lockedSub": "已加密，只有你的裝置能讀取",
  "payments.lockedNote": "當你已開啟 Parley 的其他裝置把金鑰傳給這台裝置後，就會顯示在這裡。",
  "payments.lockedForm": "你已儲存的 UPI ID 已為你的其他裝置加密，這裡暫時無法讀取。請在其中一台裝置上開啟 Parley，或直接在這裡輸入。",
  "payments.howTitle": "付款運作方式",
  "payments.how1": "在聊天中選擇「附加 → 付款」，可以請對方付款、在群組中分攤帳單，或付款給某人。「以 UPI 付款」會開啟付款人自己的 UPI 應用程式，並自動填入金額；在電腦上則會顯示 UPI QR code 供掃描。",
  "payments.how2": "Parley 不會轉移金錢，也看不到付款內容。「我已付款」和「已收到」是大家在卡片上自行點選的，所以請務必查看你的 UPI 應用程式或銀行確認。",
  "payments.how3": "卡片採用端對端加密：伺服器永遠看不到金額、備註或任何人的 UPI ID。",
  "import.auto": "檔案中的每個聊天會一次匯入。Parley 會在每個聊天中找出你的名字。",
  "import.source.whatsapp": "選擇你匯出的 .zip 或 .txt 檔",
  "import.source.telegram": "選擇你匯出的 result.json 檔",
  "chatBackup.downloaded": "已下載",
  "chats.callLogKeep": "保留到刪除為止",
  "chats.callLogKeepSub": "通話會保留到你刪除為止。",
  "chats.callLogDay": "1 天",
  "chats.callLogDaySub": "通話會在一天後刪除。",
  "chats.callLogWeek": "1 週",
  "chats.callLogWeekSub": "通話會在一週後刪除。",
  "chats.callLogQuarter": "3 個月",
  "chats.callLogQuarterSub": "通話會在三個月後刪除。",
  "data.downloadAction": "下載",
  "data.started": "已開始下載",
  "data.preparing": "正在準備下載",
  "notify.status": "動態",
  "notify.statusSub": "有人在動態中提到你時通知",
  "notify.outgoingSound": "傳出訊息的音效",
  "notify.outgoingSoundSub": "傳送訊息時播放該聊天的提示音",
  "security.title": "安全性",
  "security.notify": "安全通知",
  "appearance.themeAuto": "自動",
  "appearance.themeNote": "「自動」會跟隨手機的淺色或深色設定。",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "當你的帳號在新的地方登入時，在你的其他裝置上收到通知。",
  "security.alertTitle": "你的帳號有新的登入",
  "security.alertBody": "{device}。如果不是你本人，請在「設定 → 已連結的裝置」中將其登出。",
  "strict.group": "嚴格模式",
  "strict.title": "嚴格模式",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "適合可能成為攻擊目標的人：記者、行動主義者、公眾人物，或正遭到騷擾的人。",
  "strict.onNote": "它所更改的設定會在開啟期間維持不變。關閉後會恢復原狀。",
  "strict.held": "此項由嚴格模式設定。關閉嚴格模式即可變更。",
  "strict.heldShort": "嚴格模式開啟時為關閉",
  "strict.askTitle": "要開啟嚴格模式嗎？",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "安全通知會保持開啟",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "開啟",
  "strict.turnedOn": "嚴格模式已開啟",
  "strict.turnedOff": "嚴格模式已關閉。你的設定已恢復原狀。",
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

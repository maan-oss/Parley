import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const zhTW: Translation<typeof en> = {
  "appLock.biometric": "使用指紋或臉部解除鎖定",
  "appLock.useBiometric": "使用指紋或臉部",
  "appLock.biometricReason": "解除 Parley 鎖定",
  "import.media.clear": "清除媒體",
  "import.media.clearTitle": "要從所有裝置刪除媒體嗎？",
  "import.media.clearText": "此對話中的圖片、影片和檔案將從所有裝置中移除，訊息會保留。",
  "import.media.clearConfirm": "清除媒體",
  "import.media.cleared": "媒體已刪除",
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
  "chats.showUpdates": "顯示動態",
  "chats.showUpdatesOn": "動態會顯示在你的聊天清單中",
  "chats.showUpdatesOff": "動態已從你的聊天清單中隱藏",
  "notify.testAlert": "傳送測試提醒",
  "notify.testAlertSub": "會向你的每台裝置各傳送一則",
  "notify.testAlertOff": "請先開啟上方的提醒",
  "notify.testAlertSend": "傳送",
  "notify.testSent": "測試提醒已傳送，應會在幾秒內送達。",
  "notify.testNone": "尚未設定任何裝置接收提醒。",
  "notify.testBody": "此裝置上的提醒功能正常。",
  "privacy.messagesQuestion": "誰可以傳訊給你",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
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
  back: "返回設定",
  title: "設定",
  "section.account": "帳號",
  "section.privacy": "隱私權",
  "section.devices": "已連結的裝置",
  "section.chats": "聊天",
  "section.notifications": "通知",
  "section.appearance": "Appearance preferences", // en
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
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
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
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "大頭貼",
  "privacy.photoQuestion": "誰可以看到你的大頭貼",
  "privacy.about": "自我介紹",
  "privacy.aboutQuestion": "誰可以看到你的自我介紹",
  "privacy.groups": "群組",
  "privacy.groupsQuestion": "誰可以將你加入群組",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "通話",
  "privacy.silenceCalls": "靜音未知來電",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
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
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "封存",
  "chats.keepArchived": "保持聊天為封存狀態",
  "chats.keepArchivedOn": "新訊息不會將其取消封存",
  "chats.keepArchivedOff": "新訊息會將其移回",
  "chats.links": "連結",
  "chats.linkPreviews": "連結預覽",
  "chats.linkPreviewsOn": "聊天中的網頁連結顯示卡片",
  "chats.linkPreviewsOff": "不顯示卡片，也不會為你傳送的連結擷取任何內容",
  "chats.voiceTranscripts": "語音訊息逐字稿",
  "chats.voiceTranscriptsOn": "語音訊息會附上文字版本一併傳送。",
  "chats.voiceTranscriptsOff": "語音訊息會在沒有文字版本的情況下傳送。",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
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
  "notify.blocked": "已在瀏覽器的網站設定中封鎖",
  "notify.closedUnsupported": "此瀏覽器無法在 Parley 關閉時顯示通知",
  "notify.messages": "訊息",
  "notify.messagesSub": "一對一聊天中的新訊息",
  "notify.groups": "群組",
  "notify.groupsSub": "群組和公告中的新訊息",
  "notify.calls": "通話",
  "notify.callsSub": "來電的語音和視訊通話",
  "notify.previews": "顯示預覽",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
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
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "已儲存於你的帳號",
  "storage.chats": "聊天",
  "storage.texts": "文字訊息",
  "storage.media": "照片、語音訊息和貼圖",
  "storage.documents": "文件",
  "storage.none": "無",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "動態",
  "storage.statusesValue": "你的 {mine} 則 · 他人的 {others} 則",
  "storage.calls": "通話紀錄項目",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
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
  "help.shortcutsSub": "搜尋、新聊天、已封存、傳送",
  "help.questions": "常見問題",
  "help.q1": "如何找到某人？",
  "help.a1": "在「聊天」中點選撰寫按鈕，然後依名稱、使用者名稱或電話號碼搜尋。只有擁有 Parley 帳號的人才會出現。",
  "help.q2": "如何建立群組？",
  "help.a2": "點選撰寫按鈕，選擇「新增群組」，挑選成員，然後為群組命名。",
  "help.q3": "什麼是社群？",
  "help.a3": "社群包含一個公告頻道（只有管理員可以發文），以及其成員建立的任何群組。你可以從「社群」加入。",
  "help.q4": "排程通話如何運作？",
  "help.q5": "群組通話如何運作？",
  "help.q6": "如何隱藏聊天？",
  "help.a6": "開啟其資訊畫面並開啟聊天鎖定。聊天會移到「聊天」頂端的「已鎖定的聊天」，需以你的 PIN 碼開啟。",
  "help.version": "Parley {version}",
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
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley 上的所有人",
  "privacy.contactsSub": "你曾與其聊天或通話的人",
  "privacy.hiddenSub": "對所有人隱藏",
  "privacy.noAddSub": "沒有人可以將你加入",
  "privacy.photoNote": "無法看到你大頭貼的人會看到你的姓名縮寫。",
  "privacy.blockedTitle": "已封鎖",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "如要封鎖某人，請開啟其聊天資訊。",
  "privacy.unblock": "解除封鎖",
  "privacy.unblockName": "解除封鎖 {name}",
  "notify.style": "通知樣式",
  "notify.reactions": "回應",
  "notify.reactionsSub": "有人回應你的訊息時",
  "chats.callLog": "通話紀錄",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "通話紀錄會保留，直到你將其刪除",
  "chats.callLogOn": "通話紀錄將在 {length} 後刪除",
  "chats.fullQuality": "以原始畫質傳送照片",
  "chats.fullQualitySub": "照片保留原本的大小和細節",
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
  "clockOff": "你的裝置時鐘快了或慢了 {minutes} 分鐘，因此你傳送的訊息時間可能不準確。請在裝置設定中開啟自動設定日期和時間。",
  "home.invite": "邀請朋友",
  "home.inviteSub": "把 Parley 的連結傳給別人",
  "home.inviteText": "來 Parley 和我一起聊吧",
  "help.feedbackSub": "告訴團隊哪些地方好用，哪些不好用",
  "help.privacy": "隱私權政策",
  "help.privacySub": "Parley 如何處理你的資料",
  "storage.sent": "已傳送",
  "storage.received": "已接收",
  "storage.mediaSent": "已傳送的照片、影片、語音和檔案",
  "storage.mediaReceived": "已接收的照片、影片、語音和檔案",
  "storage.lessData": "通話少用流量",
  "storage.lessDataOn": "較低畫質，少用流量",
  "storage.lessDataOff": "原始畫質",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "網路用量",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "在通話中保護 IP 位址",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "允許相機特效",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "陌生人來電",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "照常響鈴",
  "privacy.filterNeverSub": "任何可以撥打給你的人來電時都會照常響鈴。",
  "privacy.filterAsk": "詢問來電原因",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "你的名稱和照片、要匯入的聊天，以及通知",
  "help.a4": "開啟「通話」並點選「排程」，或在某人的資訊畫面中點選「排程」。選擇對象、日期和時間。Parley 會在五分鐘前提醒你，通話可從「即將到來」下方的卡片開始。",
  "help.a5": "在群組中點選通話按鈕。語音或視訊通話會撥給群組中所有有空的人；語音聊天不會撥給任何人，其他人可隨時加入。群組中的任何人都能從聊天頂端的橫幅加入進行中的通話。最多 16 人。",
  "locked.note": "聊天鎖定會讓聊天不顯示在你的畫面上，其通知也不會顯示名稱或內容。已鎖定的聊天和其他所有聊天一樣採用端對端加密；PIN 碼只會在此裝置上隱藏這些聊天。",
  "qr.open": "QR code",
  "qr.title": "QR code",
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
  "data.preparing": "正在準備下載",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};

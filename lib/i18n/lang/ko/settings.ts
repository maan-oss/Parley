import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ko: Translation<typeof en> = {
  "appLock.biometric": "지문 또는 얼굴로 잠금 해제",
  "appLock.useBiometric": "지문 또는 얼굴 사용",
  "appLock.biometricReason": "Parley 잠금 해제",
  "import.media.clear": "미디어 지우기",
  "import.media.clearTitle": "모든 기기에서 미디어를 삭제할까요?",
  "import.media.clearText": "이 대화의 사진, 동영상, 파일이 모든 기기에서 삭제됩니다. 메시지는 남아 있습니다.",
  "import.media.clearConfirm": "미디어 지우기",
  "import.media.cleared": "미디어를 삭제했습니다",
  "import.contacts.title": "파일에서 연락처",
  "import.contacts.text": "휴대폰, iCloud 또는 Google Contacts의 연락처 파일(.vcf)을 사용하세요.",
  "import.contacts.choose": "연락처 파일 선택",
  "import.contacts.count_one": "번호가 있는 연락처 {count}개",
  "import.contacts.count_other": "번호가 있는 연락처 {count}개",
  "import.contacts.find": "Parley에서 찾기",
  "import.contacts.error": "이 파일에는 번호가 있는 연락처가 없습니다.",
  "import.row.title": "채팅 가져오기",
  "import.row.sub": "WhatsApp 또는 Telegram에서 채팅 가져오기",
  "import.title": "가져온 채팅",
  "import.empty.title": "가져온 채팅이 없습니다",
  "import.empty.text": "가져온 대화는 종단간 암호화됩니다. 모든 기기에 표시되며 Parley는 읽을 수 없습니다.",
  "import.count_one": "메시지 {count}개",
  "import.count_other": "메시지 {count}개",
  "import.files_one": "파일 {count}개",
  "import.files_other": "파일 {count}개",
  "import.choose": "파일 선택",
  "import.another": "다른 파일 선택",
  "import.reading": "파일 읽는 중…",
  "import.review.title": "가져올 항목 선택",
  "import.review.text": "가져올 채팅을 체크하세요. 그다음 각 채팅에서 내 이름을 선택하세요.",
  "import.review.me": "어느 이름이 나인가요?",
  "import.review.notSure": "잘 모르겠음",
  "import.review.import_one": "채팅 {count}개 가져오기",
  "import.review.import_other": "채팅 {count}개 가져오기",
  "import.review.none": "채팅을 선택하세요",
  "import.saving": "가져오는 중… {done} / {total}",
  "import.done.title": "채팅을 가져왔습니다",
  "import.done.text": "대화가 여기 있으며, 동기화되면 다른 기기에도 나타납니다.",
  "import.missing_one": "내보내기 파일에 {count}개 파일이 없어 표시할 수 없습니다.",
  "import.missing_other": "내보내기 파일에 {count}개 파일이 없어 표시할 수 없습니다.",
  "import.error.notExport": "WhatsApp 또는 Telegram 내보내기 파일이 아닙니다.",
  "import.error.read": "Parley가 이 파일을 읽을 수 없습니다.",
  "import.viewer.note": "종단간 암호화됨. Parley는 이 대화를 읽을 수 없으며, 모든 기기에 표시됩니다.",
  "import.syncing": "다른 기기로 보내는 중…",
  "import.media.missing": "내보내기에 없음",
  "import.media.open": "열기",
  "import.remove": "채팅 삭제",
  "import.remove.title": "이 채팅을 삭제할까요?",
  "import.remove.text": "이 기기와 다른 기기에서 삭제됩니다. 내보내기 파일은 바뀌지 않습니다.",
  "import.remove.confirm": "삭제",
  "import.how.title": "내보내는 방법",
  "import.how.whatsapp": "WhatsApp에서 채팅을 열고 '채팅 내보내기'를 선택하세요. 사진과 음성 메시지를 가져오려면 '미디어 포함'을 선택한 뒤 파일을 저장하세요.",
  "import.how.telegram": "Telegram Desktop에서 '채팅 기록 내보내기'를 선택하고 JSON을 고르세요. 그런 다음 여기에서 그 파일을 선택하세요.",
  "chats.showUpdates": "업데이트 표시",
  "chats.showUpdatesOn": "업데이트가 채팅 목록에 표시됩니다",
  "chats.showUpdatesOff": "업데이트가 채팅 목록에서 숨겨집니다",
  "notify.testAlert": "테스트 알림 보내기",
  "notify.testAlertSub": "등록된 기기마다 하나씩 전송됩니다",
  "notify.testAlertOff": "먼저 위의 알림을 켜세요",
  "notify.testAlertSend": "보내기",
  "notify.testSent": "테스트 알림을 보냈습니다. 몇 초 안에 도착해야 합니다.",
  "notify.testNone": "아직 알림이 설정된 기기가 없습니다.",
  "notify.testBody": "이 기기에서 알림이 작동하고 있습니다.",
  "privacy.messagesQuestion": "나에게 메시지를 보낼 수 있는 사람",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "아무도 나와 채팅을 시작할 수 없어요",
  "backup.sub": "암호 구문으로만 열리는 파일에 메시지를 보관하세요",
  "backup.saveTitle": "백업 저장",
  "backup.saveBody": "Parley는 이 브라우저가 읽은 메시지를 하나의 파일로 만들고 암호 구문으로 암호화해요. Parley는 이 파일을 보관하지 않아요. 암호 구문을 잃어버리면 백업을 열 수 없어요.",
  "backup.passphrase": "암호 구문",
  "backup.again": "암호 구문을 다시 입력",
  "backup.save": "백업 저장",
  "backup.saving": "백업을 만드는 중…",
  "backup.saved_one": "메시지 {count}개의 백업을 저장했어요.",
  "backup.saved_other": "메시지 {count}개의 백업을 저장했어요.",
  "backup.restoreTitle": "백업 복원",
  "backup.restoreBody": "백업 파일을 고르고 암호 구문을 입력하세요. 메시지가 이 브라우저로 돌아오고, 페이지가 새로고침돼요.",
  "backup.file": "백업 파일",
  "backup.restore": "복원",
  "backup.restoring": "복원하는 중…",
  "backup.restored_one": "메시지 {count}개를 복원했어요. 새로고침하는 중…",
  "backup.restored_other": "메시지 {count}개를 복원했어요. 새로고침하는 중…",
  back: "설정으로 돌아가기",
  title: "설정",
  "section.account": "계정",
  "section.privacy": "개인정보",
  "section.devices": "연결된 기기",
  "section.chats": "채팅",
  "section.notifications": "알림",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "접근성",
  "section.storage": "내 데이터",
  "section.help": "도움말 및 정보",
  "section.notFound": "찾을 수 없음",
  "section.missing": "그 설정 페이지는 없어요.",
  "appearance.theme": "테마",
  "appearance.themeLight": "라이트",
  "appearance.themeDark": "다크",
  "appearance.languageHint": "메뉴와 라벨이 바로 바뀌어요. 메시지는 작성된 언어 그대로 남아요.",
  "home.aboutEmpty": "소개 한 줄 추가",
  "home.accountSub": "사진, 이름, 사용자 이름, 전화번호, 비밀번호, 내 데이터",
  "home.privacySub": "마지막 접속, 사진, 소개, 그룹, 상태, 읽음 표시, 차단한 사람",
  "home.devicesSub": "로그인된 기기 확인, 새 기기 연결",
  "home.chatsSub": "새 채팅, 보관함, 미디어, 잠긴 채팅",
  "home.notificationsSub": "메시지, 그룹, 통화, 메시지 알림음",
  "home.accessibilitySub": "움직임, 글자 크기, 대비",
  "home.helpSub": "질문, 키보드 단축키, Parley가 아직 하지 못하는 것",
  "home.signOut": "로그아웃",
  "home.signingOut": "로그아웃하는 중…",
  "home.signOutTitle": "Parley에서 로그아웃할까요?",
  "home.signOutBody": "이 브라우저는 채팅과 키를 잊어버려요. 언제든지 다시 로그인할 수 있어요.",
  "home.signOutAction": "로그아웃",
  "home.signedInAs": "{handle} 계정으로 로그인됨",
  "account.photoUpdated": "프로필 사진을 바꿨어요",
  "account.photoRemoved": "프로필 사진을 삭제했어요",
  "account.name": "이름",
  "account.about": "소개",
  "account.saveProfile": "프로필 저장",
  "account.profileSaved": "프로필을 저장했어요",
  "account.saving": "저장하는 중…",
  "profile.editName": "이름 수정",
  "profile.editAbout": "소개 수정",
  "profile.addAbout": "나를 소개하는 한 줄을 추가하세요",
  "profile.hint": "이름, 소개 또는 배너를 눌러서 바꿀 수 있어요.",
  "profile.bannerUpdated": "배너를 바꿨어요",
  "profile.bannerRemoved": "배너를 삭제했어요",
  "bump.open": "부딪혀서 공유",
  "bump.title": "부딪혀서 공유",
  "bump.listenTitle": "휴대폰끼리 맞대세요",
  "bump.timeout": "충분히 가까운 휴대폰이 없었어요",
  "bump.again": "다시 시도",
  "bump.noSound": "이 브라우저는 소리로 공유할 수 없어요",
  "bump.micOff": "부딪혀서 공유하려면 Parley에 마이크 사용을 허용하세요",
  "bump.save": "연락처 저장",
  "bump.notNow": "나중에",
  "bump.saved": "연락처에 저장했어요",
  "username.title": "사용자 이름",
  "username.changed": "사용자 이름이 바뀌었어요: {handle}",
  "username.wait": "최근에 사용자 이름을 바꿨어요. {date}에 다시 바꿀 수 있어요.",
  "username.invalid": "영문 소문자, 숫자, 점(.), 밑줄(_)을 사용해 3~24자로 입력하세요.",
  "username.rules": "영문 소문자, 숫자, 점(.), 밑줄(_)을 사용해 3~24자로 입력하세요. 14일마다 한 번만 바꿀 수 있어요.",
  "username.change": "사용자 이름 바꾸기",
  "phone.title": "전화번호",
  "phone.placeholder": "선택 사항, 예: +82 10 0000 0000",
  "phone.hint": "사람들이 Parley에서 검색할 때 전화번호로 나를 찾을 수 있어요. 내 번호는 검색 결과에 절대 표시되지 않아요.",
  "phone.save": "번호 저장",
  "phone.saved": "전화번호를 저장했어요",
  "phone.removed": "전화번호를 삭제했어요",
  "password.title": "비밀번호",
  "password.mismatch": "새 비밀번호가 일치하지 않아요.",
  "password.changed": "비밀번호를 바꿨어요. 다른 기기는 로그아웃됐어요.",
  "password.current": "현재 비밀번호",
  "password.newPlaceholder": "새 비밀번호 ({min}자 이상)",
  "password.new": "새 비밀번호",
  "password.againPlaceholder": "새 비밀번호를 다시 입력하세요",
  "password.confirm": "새 비밀번호 확인",
  "password.changing": "바꾸는 중…",
  "password.change": "비밀번호 바꾸기",
  "twoStep.title": "2단계 인증",
  "passkeys.title": "패스키",
  "passkeys.intro": "비밀번호 대신 지문, 얼굴 또는 화면 잠금으로 로그인하세요.",
  "passkeys.none": "아직 패스키가 없어요.",
  "passkeys.addedOn": "{date}에 추가됨",
  "passkeys.lastUsed": "마지막 사용 {date}",
  "passkeys.neverUsed": "아직 사용하지 않음",
  "passkeys.namePlaceholder": "이 패스키의 이름",
  "passkeys.add": "패스키 추가",
  "passkeys.remove": "삭제",
  "passkeys.removeTitle": "이 패스키를 삭제할까요?",
  "passkeys.removeText": "이제 이 패스키로는 로그인할 수 없어요.",
  "passkeys.removed": "패스키를 삭제했어요",
  "passkeys.added": "패스키를 추가했어요",
  "passkeys.unsupported": "이 브라우저는 패스키를 사용할 수 없어요.",
  "passkeys.defaultName": "패스키",
  "twoStep.turnedOn": "2단계 인증이 켜졌어요",
  "twoStep.turnedOff": "2단계 인증이 꺼졌어요",
  "twoStep.checking": "확인하는 중…",
  "twoStep.onText": "켜짐. 로그인할 때 인증 앱의 코드가 필요해요.",
  "twoStep.yourPassword": "내 비밀번호",
  "twoStep.passwordLabel": "2단계 인증을 끄려면 비밀번호를 입력하세요",
  "twoStep.turnOff": "끄기",
  "twoStep.turnOffButton": "2단계 인증 끄기",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "설정 키 복사",
  "twoStep.keyCopied": "설정 키를 복사했어요",
  "twoStep.codePlaceholder": "6자리 코드",
  "twoStep.codeLabel": "앱의 코드",
  "twoStep.turnOn": "켜기",
  "twoStep.offText": "꺼짐. 새 기기에서 로그인할 때 두 번째 단계를 추가하세요.",
  "twoStep.setUp": "설정하기",
  "recovery.title": "복구 코드",
  "recovery.created": "새 복구 코드를 만들었어요. 이전 코드는 더 이상 작동하지 않아요.",
  "recovery.text": "비밀번호를 잊었을 때 이 코드와 사용자 이름으로 재설정할 수 있어요. 새 코드를 만들면 이전 코드는 작동을 멈춰요.",
  "recovery.passwordLabel": "새 복구 코드를 만들려면 비밀번호를 입력하세요",
  "recovery.createCode": "새 코드 만들기",
  "recovery.createNew": "새 복구 코드 만들기",
  "recovery.sheetTitle": "새 복구 코드",
  "recovery.sheetText": "이 코드를 적어서 안전한 곳에 보관하세요. 다시 표시되지 않아요.",
  "recovery.saved": "저장했어요",
  "data.download": "내 데이터 다운로드",
  "data.downloadSub": "채팅, 통화, 상태, 설정, 미디어가 담긴 ZIP 파일",
  "deleteAccount.row": "계정 삭제",
  "deleteAccount.rowSub": "프로필, 내가 시작한 채팅, 내 데이터를 삭제해요",
  "deleteAccount.title": "계정을 삭제할까요?",
  "deleteAccount.body": "이 작업은 되돌릴 수 없어요. 모든 그룹에서 나가게 되고, 내 메시지는 채팅에서 삭제되며, 연락처에는 내 자리에 “삭제된 계정”이 표시돼요.",
  "deleteAccount.name": "삭제된 계정",
  "deleteAccount.passwordLabel": "계정을 삭제하려면 비밀번호를 입력하세요",
  "deleteAccount.keep": "계정 유지",
  "deleteAccount.deleting": "삭제하는 중…",
  "visibility.everyone": "모두",
  "visibility.contacts": "내 연락처",
  "visibility.nobody": "아무도",
  "privacy.lastSeen": "마지막 접속 시간",
  "privacy.lastSeenQuestion": "내 마지막 접속 시간을 볼 수 있는 사람",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "프로필 사진",
  "privacy.photoQuestion": "내 프로필 사진을 볼 수 있는 사람",
  "privacy.about": "소개",
  "privacy.aboutQuestion": "내 소개 글을 볼 수 있는 사람",
  "privacy.groups": "그룹",
  "privacy.groupsQuestion": "나를 그룹에 추가할 수 있는 사람",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "통화",
  "privacy.silenceCalls": "모르는 발신자 알림 끄기",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "메시지",
  "privacy.readReceipts": "읽음 표시",
  "privacy.readReceiptsSub": "메시지를 읽으면 파란색 체크 표시가 보여요",
  "privacy.typing": "입력 중 표시",
  "privacy.typingSub": "내가 입력 중일 때 상대가 볼 수 있어요",
  "privacy.blocked": "차단한 사람 ({count})",
  "privacy.noneBlocked": "차단한 사람이 없어요",
  "privacy.unknownPerson": "알 수 없는 사용자",
  "privacy.unblocked": "차단을 해제했어요",
  "devices.title": "다른 브라우저에서 Parley 사용하기",
  "devices.text": "여기에 코드를 표시하고, 다른 브라우저에서 스캔하거나 입력한 뒤 허용하세요. 새 브라우저에서는 비밀번호가 필요 없어요.",
  "devices.signedIn": "로그인된 기기",
  "devices.thisDevice": "{device} · 이 기기",
  "devices.activeNow": "지금 사용 중 · {since}부터",
  "devices.lastActive": "마지막 사용 {when} · {since}부터",
  "devices.signOut": "{device} 로그아웃",
  "devices.signedOut": "그 기기에서 로그아웃했어요",
  "devices.othersTitle": "다른 기기를 로그아웃할까요?",
  "devices.othersBody": "이 기기를 제외한 모든 기기에서 다시 로그인해야 해요.",
  "devices.othersAction": "다른 기기 로그아웃",
  "devices.othersDone": "다른 기기를 로그아웃했어요",
  "devices.signOutAll": "다른 모든 기기에서 로그아웃",
  "devices.label": "{browser}, {os}",
  "devices.browser": "브라우저",
  "devices.unknownOs": "알 수 없는 기기",
  "timer.off": "끄기",
  "timer.offSub": "누군가 삭제할 때까지 메시지가 남아요",
  "timer.24h": "24시간",
  "timer.24hSub": "메시지가 하루 뒤에 사라져요",
  "timer.7d": "7일",
  "timer.7dSub": "메시지가 일주일 뒤에 사라져요",
  "timer.90d": "90일",
  "timer.90dSub": "메시지가 3개월 뒤에 사라져요",
  "chats.display": "화면 표시",
  "chats.enterSends": "Enter로 보내기",
  "chats.enterSendsSub": "컴퓨터에서: Enter는 보내기, Shift+Enter는 줄 바꿈",
  "chats.listOpensOn": "채팅 목록을 여는 위치",
  "chats.newChats": "새 채팅",
  "chats.timer": "기본 자동 삭제 메시지",
  "chats.timerOffSub": "꺼짐. 새 채팅은 메시지를 유지해요",
  "chats.timerOn": "새 채팅은 {length}로 시작해요",
  "chats.timerOff": "새 채팅은 메시지를 유지해요",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "보관함",
  "chats.keepArchived": "보관한 채팅 유지",
  "chats.keepArchivedOn": "새 메시지가 와도 보관이 해제되지 않아요",
  "chats.keepArchivedOff": "새 메시지가 오면 다시 목록에 나타나요",
  "chats.links": "링크",
  "chats.linkPreviews": "링크 미리보기",
  "chats.linkPreviewsOn": "채팅의 웹 링크에 카드 표시",
  "chats.linkPreviewsOff": "카드를 표시하지 않고, 내가 보낸 링크는 아무것도 가져오지 않아요",
  "chats.voiceTranscripts": "음성 메시지 텍스트 변환",
  "chats.voiceTranscriptsOn": "음성 메시지에 글로 된 버전이 함께 전송돼요.",
  "chats.voiceTranscriptsOff": "음성 메시지는 글로 된 버전 없이 전송돼요.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "기록",
  "chats.clearAll": "모든 채팅 지우기",
  "chats.clearAllSub": "모든 채팅을 비워요. 채팅은 목록에 남아요.",
  "chats.clearAllTitle": "모든 채팅을 지울까요?",
  "chats.clearAllBody": "모든 메시지가 채팅에서 삭제돼요. 그룹과 연락처는 그대로 남아요.",
  "chats.clearAllAction": "모두 지우기",
  "chats.cleared": "모든 채팅을 지웠어요",
  "locked.count_one": "채팅 {count}개, PIN으로 열어요",
  "locked.count_other": "채팅 {count}개, PIN으로 열어요",
  "locked.none": "지금 잠긴 채팅이 없어요",
  "locked.start": "채팅 정보 화면에서 채팅을 잠그면 시작돼요",
  "locked.show": "채팅 목록에 표시",
  "locked.showOn": "채팅 맨 위에 한 줄로 표시돼요",
  "locked.showOff": "여기에서만 열어요",
  "locked.showLabel": "채팅 목록에 잠긴 채팅 표시",
  "locked.changePin": "PIN 변경",
  "locked.changePinSub": "잠긴 모든 채팅을 여는 PIN",
  "locked.turnOff": "채팅 잠금 끄기",
  "locked.turnOffSub": "모든 채팅의 잠금을 풀고 PIN을 잊어요",
  "locked.currentPin": "현재 PIN 입력",
  "locked.currentPinHint": "잠긴 채팅을 열 때 쓰는 PIN이에요.",
  "locked.newPin": "새 PIN 선택",
  "locked.newPinHint": "4~6자리 숫자.",
  "locked.newPinAgain": "새 PIN을 다시 입력하세요",
  "locked.pinChanged": "PIN을 바꿨어요",
  "locked.turnOffHint": "잠긴 채팅은 모두 채팅 목록으로 돌아가고, PIN은 잊어요.",
  "locked.turnedOff": "채팅 잠금이 꺼졌어요. 잠겨 있던 채팅이 채팅 목록으로 돌아왔어요.",
  "notify.desktopOn": "데스크톱 알림 켜짐",
  "notify.stayOff": "알림 꺼짐 상태 유지",
  "notify.pushOn": "이 브라우저에서 알림 켜짐",
  "notify.pushOff": "이 브라우저에서 알림 꺼짐",
  "notify.closedOn": "이 브라우저에서 켜짐, Parley가 닫혀 있어도 알림을 받아요",
  "notify.closedOff": "Parley가 닫혀 있을 때도 이 브라우저에서 메시지와 통화를 알림으로 받아요",
  "notify.blocked": "브라우저의 사이트 설정에서 차단됨",
  "notify.closedUnsupported": "이 브라우저는 Parley가 닫혀 있을 때 알림을 보여 줄 수 없어요",
  "notify.messages": "메시지",
  "notify.messagesSub": "1:1 채팅의 새 메시지",
  "notify.groups": "그룹",
  "notify.groupsSub": "그룹과 공지의 새 메시지",
  "notify.calls": "통화",
  "notify.callsSub": "수신되는 음성 및 영상 통화",
  "notify.previews": "미리보기 표시",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "소리",
  "notify.soundsSub": "알림마다 소리 재생",
  "notify.permGranted": "Parley가 다른 탭에서 열려 있는 동안 켜짐",
  "notify.permUnsupported": "이 브라우저에서는 지원하지 않아요",
  "notify.permDefault": "다른 곳에 있을 때도 알림 표시 허용",
  "notify.desktop": "데스크톱 알림",
  "notify.allow": "허용",
  "notify.on": "켜기",
  "notify.off": "끄기",
  "notify.closed": "Parley가 닫혀 있을 때 알림",
  "notify.sendFor": "다음에 대해 알림 보내기",
  "notify.tone": "메시지 알림음",
  "notify.play": "{tone} 재생",
  "notify.toneOn": "Parley가 열려 있을 때 메시지가 도착하면 재생돼요. 단, 그 채팅이 화면에 떠 있거나 음소거된 경우는 제외예요.",
  "notify.toneOff": "소리가 꺼져 있어서 메시지가 조용히 도착해요. 이 알림음을 들으려면 위에서 소리를 켜세요.",
  "notify.footer": "데스크톱 알림은 Parley가 다른 탭에서 열려 있을 때 표시돼요. Parley가 닫혀 있을 때의 알림은 브라우저마다 설정해요. iPhone과 iPad에서는 먼저 Parley를 홈 화면에 추가한 뒤 여기에서 켜세요.",
  "tone.glass": "글라스",
  "tone.glassHint": "밝은 두 번의 탭 소리",
  "tone.pop": "팝",
  "tone.popHint": "짧게 올라가는 소리",
  "tone.chime": "차임",
  "tone.chimeHint": "세 음이 올라가는 소리",
  "tone.drop": "드롭",
  "tone.dropHint": "떨어지는 물방울 소리",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "내 계정에 저장됨",
  "storage.chats": "채팅",
  "storage.texts": "텍스트 메시지",
  "storage.media": "사진, 음성 메모, 스티커",
  "storage.documents": "문서",
  "storage.none": "없음",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "상태",
  "storage.statusesValue": "내 상태 {mine} · 다른 사람 상태 {others}",
  "storage.calls": "통화 기록 항목",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "움직임과 대비",
  "a11y.reduceMotion": "움직임 줄이기",
  "a11y.reduceMotionSub": "대부분의 애니메이션 끄기",
  "a11y.highContrast": "고대비",
  "a11y.highContrastSub": "테두리와 글자를 더 진하게",
  "a11y.textSize": "글자 크기",
  "a11y.sizeDefault": "기본",
  "a11y.sizeLarger": "크게",
  "a11y.sizeLargest": "가장 크게",
  "a11y.textNote": "글자 크기가 앱 전체에 적용돼요.",
  "help.shortcutsSub": "검색, 새 채팅, 보관함, 보내기",
  "help.questions": "자주 묻는 질문",
  "help.q1": "사람을 어떻게 찾나요?",
  "help.a1": "채팅 탭의 작성 버튼을 누르고 이름, 사용자 이름 또는 전화번호로 검색하세요. Parley 계정이 있는 사람만 나타나요.",
  "help.q2": "그룹은 어떻게 만드나요?",
  "help.a2": "작성 버튼을 누르고 ‘새 그룹’을 고른 뒤 사람을 선택하고 이름을 정하세요.",
  "help.q3": "커뮤니티는 무엇인가요?",
  "help.a3": "커뮤니티에는 관리자만 글을 올릴 수 있는 공지 채널과, 멤버들이 시작한 그룹이 함께 있어요. 커뮤니티 탭에서 참여할 수 있어요.",
  "help.q4": "예약 통화는 어떻게 작동하나요?",
  "help.q5": "그룹 통화는 어떻게 작동하나요?",
  "help.q6": "채팅을 숨기려면 어떻게 하나요?",
  "help.a6": "채팅 정보 화면을 열고 채팅 잠금을 켜세요. 채팅은 채팅 목록 위의 잠긴 채팅으로 옮겨지고, PIN으로 열 수 있어요.",
  "help.version": "Parley {version}",
  "home.pick": "바꿀 설정 항목을 고르면 자세히 볼 수 있어요.",
  "chats.theme": "채팅 테마",
  "wallpaper.plain": "단색",
  "wallpaper.photo": "내 사진",
  "wallpaper.upload": "사진 업로드",
  "wallpaper.change": "사진 바꾸기",
  "wallpaper.uploading": "사진을 업로드하는 중…",
  "wallpaper.photoSet": "사진을 채팅 테마로 설정했어요",
  "wallpaper.photoRemoved": "사진을 삭제했어요",
  "wallpaper.remove": "사진 삭제",
  "privacy.seen": "다른 사람이 보는 항목",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley의 모든 사람",
  "privacy.contactsSub": "내가 채팅하거나 통화한 사람",
  "privacy.hiddenSub": "모든 사람에게 숨김",
  "privacy.noAddSub": "아무도 나를 추가할 수 없어요",
  "privacy.photoNote": "내 사진을 볼 수 없는 사람에게는 이니셜이 보여요.",
  "privacy.blockedTitle": "차단한 사람",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "사람을 차단하려면 그 사람의 채팅 정보를 여세요.",
  "privacy.unblock": "차단 해제",
  "privacy.unblockName": "{name}님 차단 해제",
  "notify.style": "알림 스타일",
  "notify.reactions": "반응",
  "notify.reactionsSub": "누군가 내 메시지에 반응했을 때",
  "chats.callLog": "통화 기록",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "통화 기록은 삭제할 때까지 보관돼요",
  "chats.callLogOn": "{length} 후에 통화 기록이 삭제돼요",
  "chats.fullQuality": "사진을 원본 화질로 보내기",
  "chats.fullQualitySub": "사진의 크기와 세부 정보가 그대로 유지돼요",
  "appLock.title": "앱 잠금",
  "appLock.note": "이 기기에서 Parley를 열 때 PIN을 요구해요. 휴대폰 잠금과는 달라요. PIN은 이 기기에만 저장되며 화면을 잠가요. 채팅은 그대로 있어요.",
  "appLock.onSub": "켜짐. 잠시 자리를 비운 뒤에는 Parley가 PIN을 물어봐요",
  "appLock.offSub": "꺼짐. Parley가 PIN 없이 열려요",
  "appLock.setTitle": "앱 잠금 켜기",
  "appLock.turnOn": "켜기",
  "appLock.on": "앱 잠금이 켜져 있어요",
  "appLock.off": "앱 잠금이 꺼져 있어요",
  "appLock.change": "PIN 변경",
  "appLock.changeSub": "새 앱 잠금 PIN을 선택하세요",
  "appLock.changed": "앱 잠금 PIN을 바꿨어요",
  "appLock.turnOff": "앱 잠금 끄기",
  "appLock.offHint": "앱 잠금을 끄려면 앱 잠금 PIN을 입력하세요",
  "appLock.after": "잠그기",
  "appLock.now": "바로",
  "appLock.oneMinute": "자리 비움 1분 후",
  "appLock.fiveMinutes": "자리 비움 5분 후",
  "appLock.newPin": "새 PIN",
  "appLock.newPinHint": "4~6자리",
  "appLock.again": "다시 입력하세요",
  "appLock.currentPin": "현재 PIN",
  "appLock.currentPinHint": "지금 사용하는 PIN",
  "appLock.enter": "PIN을 입력하세요",
  "appLock.lockedHint": "4~6자리",
  "appLock.lockedTitle": "Parley가 잠겨 있어요",
  "appLock.lockedSub": "열려면 앱 잠금 PIN을 입력하세요",
  "appLock.unlock": "잠금 해제",
  "clockOff": "기기 시계가 {minutes}분 틀려서, 보내는 메시지의 시간이 잘못 표시될 수 있어요. 기기 설정에서 날짜 및 시간 자동 설정을 켜 주세요.",
  "home.invite": "친구 초대하기",
  "home.inviteSub": "누군가에게 Parley 링크 보내기",
  "home.inviteText": "Parley에서 나랑 같이 해요",
  "help.feedbackSub": "잘 되는 것과 안 되는 것을 팀에 알려 주세요",
  "help.privacy": "개인정보 처리방침",
  "help.privacySub": "Parley가 데이터를 다루는 방법",
  "storage.sent": "보낸 양",
  "storage.received": "받은 양",
  "storage.mediaSent": "보낸 사진, 동영상, 음성 메시지, 파일",
  "storage.mediaReceived": "받은 사진, 동영상, 음성 메시지, 파일",
  "storage.lessData": "통화에서 데이터 적게 사용",
  "storage.lessDataOn": "낮은 화질, 적은 데이터",
  "storage.lessDataOff": "원본 화질",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "네트워크 사용량",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "통화 시 IP 주소 보호",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "카메라 효과 허용",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "모르는 사람의 통화",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "평소처럼 울리기",
  "privacy.filterNeverSub": "나에게 전화할 수 있는 모든 사람의 통화가 울려요.",
  "privacy.filterAsk": "전화한 이유 묻기",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "이름과 사진, 가져올 채팅, 알림",
  "help.a4": "통화를 열고 “예약”을 탭하거나, 상대방 정보에서 “예약”을 탭하세요. 상대, 날짜, 시간을 고르세요. Parley가 5분 전에 알려 주고, 통화는 “예정” 아래에 있는 카드에서 시작돼요.",
  "help.a5": "그룹에서 통화 버튼을 탭하세요. 음성 또는 영상 통화는 그룹에서 받을 수 있는 모든 사람에게 전화가 가요. 음성 채팅은 아무에게도 전화가 가지 않고, 다른 사람이 원할 때 참여해요. 그룹에 있는 누구나 채팅 상단의 배너에서 진행 중인 통화에 참여할 수 있어요. 최대 16명.",
  "locked.note": "채팅 잠금을 사용하면 화면에서 채팅이 보이지 않고, 알림에도 이름이나 내용이 표시되지 않아요. 잠긴 채팅도 다른 모든 채팅처럼 종단간 암호화돼요. PIN은 이 기기에서 채팅을 숨기기만 해요.",
  "qr.open": "QR 코드",
  "qr.title": "QR 코드",
  "qr.mine": "내 코드",
  "qr.scan": "코드 스캔",
  "qr.contact": "Parley 연락처",
  "qr.codeLabel": "Parley에서 {name}님에게 메시지를 보내는 QR 코드",
  "qr.private": "내 QR 코드는 비공개예요. 코드를 공유받은 사람은 누구나 스캔해서 나에게 메시지를 보낼 수 있어요. 연락처만 메시지를 보낼 수 있게 설정했더라도 마찬가지예요.",
  "qr.copyLink": "링크 복사",
  "qr.copied": "링크를 복사했어요",
  "qr.shareText": "Parley에서 {name}님에게 메시지 보내기",
  "qr.reset": "QR 코드 재설정",
  "qr.resetTitle": "QR 코드를 재설정할까요?",
  "qr.resetBody": "현재 QR 코드와 링크가 더 이상 작동하지 않아요. 이 코드나 링크를 가진 사람은 새 코드가 필요해요.",
  "qr.resetAction": "재설정",
  "qr.resetDone": "QR 코드를 재설정했어요",
  "qr.pointCamera": "Parley QR 코드에 카메라를 맞추세요",
  "qr.scanHint": "상대방의 Parley QR 코드를 스캔하면 누구인지 확인하고 메시지를 보낼 수 있어요.",
  "qr.fromPhoto": "사진에서 스캔",
  "qr.scanAgain": "다시 스캔",
  "qr.reading": "사진을 읽는 중…",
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
  "data.preparing": "다운로드 파일을 준비하는 중",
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

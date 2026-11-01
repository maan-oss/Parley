import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ko: Translation<typeof en> = {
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
  "privacy.messagesQuestion": "나에게 메시지를 보낼 수 있는 사람",
  "privacy.messagesNote": "나에게 메시지를 보낼 수 없는 사람이 채팅을 시작하려고 하면 그 사실이 표시돼요.",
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
  "section.chatBackup": "채팅 백업",
  "chatBackup.row": "채팅 백업",
  "chatBackup.rowOff": "끄기",
  "chatBackup.rowLast": "마지막 백업: {when}",
  "chatBackup.rowNone": "켜짐, 첫 백업이 아직 끝나지 않았어요",
  "chatBackup.offTitle": "채팅 백업하기",
  "chatBackup.offBody": "휴대폰을 잃어버리거나 바꿔도 다른 기기 없이 메시지를 되찾을 수 있어요. 백업은 내 복구 키나 패스키로만 열 수 있어요. Parley는 열 수 없어요.",
  "chatBackup.turnOn": "백업 켜기",
  "chatBackup.onTitle": "채팅이 백업되어 있어요",
  "chatBackup.noneYetTitle": "백업이 켜져 있어요",
  "chatBackup.noneYet": "첫 백업이 아직 끝나지 않았어요.",
  "chatBackup.lastBackup": "마지막 백업",
  "chatBackup.size": "크기",
  "chatBackup.when": "{day} {time}",
  "chatBackup.madeHere": "이 기기에서 만듦",
  "chatBackup.madeOn": "{device}에서 만듦",
  "chatBackup.otherDevice": "{device}에서 백업을 만들고 있어요. 이 기기에서 만들려면 지금 백업하세요.",
  "chatBackup.deviceGone": "백업을 만들던 기기가 로그아웃했어요. 이 기기에서 이어서 하려면 지금 백업하세요.",
  "chatBackup.olderOnServer": "Parley 서버에 있는 백업이 이 기기에서 마지막으로 만든 백업보다 오래되어 지금 새로 백업해야 해요.",
  "chatBackup.backUpNow": "지금 백업",
  "chatBackup.preparing": "메시지를 암호화하는 중…",
  "chatBackup.backingUp": "백업 중… {percent}",
  "chatBackup.sent": "{size} 전송됨, 종단간 암호화",
  "chatBackup.finishing": "마무리하는 중…",
  "chatBackup.doneToast": "채팅을 백업했어요.",
  "chatBackup.settings": "백업",
  "chatBackup.frequency": "자동 백업",
  "chatBackup.daily": "매일",
  "chatBackup.dailySub": "Parley가 열려 있을 때 하루에 한 번",
  "chatBackup.weekly": "매주",
  "chatBackup.weeklySub": "Parley가 열려 있을 때 일주일에 한 번",
  "chatBackup.monthly": "매월",
  "chatBackup.monthlySub": "Parley가 열려 있을 때 한 달에 한 번",
  "chatBackup.off": "끄기",
  "chatBackup.offSub": "‘지금 백업’을 누를 때만",
  "chatBackup.videos": "동영상 포함",
  "chatBackup.videosOn": "새 휴대폰에서 동영상이 재생돼요",
  "chatBackup.videosOff": "새 휴대폰에서 동영상이 잠긴 상태로 유지돼요",
  "chatBackup.wifi": "Wi-Fi에서만 백업",
  "chatBackup.wifiOn": "자동 백업은 Wi-Fi에 연결될 때까지 기다려요",
  "chatBackup.wifiOff": "자동 백업에 모바일 데이터도 사용해요",
  "chatBackup.settingsNote": "백업에는 메시지 텍스트와 사진, 동영상, 문서의 키가 담겨요. 파일 자체는 암호화된 상태로 Parley 서버에 남아 있어서 백업 크기가 작게 유지돼요.",
  "chatBackup.protection": "종단간 암호화",
  "chatBackup.byKey": "복구 키로 보호됨",
  "chatBackup.byKeySub": "64자리 키로 열 수 있어요",
  "chatBackup.byPasskey": "패스키로 보호됨",
  "chatBackup.byPasskeySub": "지문, 얼굴 또는 화면 잠금으로 열 수 있어요",
  "chatBackup.protectionNote": "Parley는 내 백업을 열거나 키를 재설정할 수 없어요. 키나 패스키가 없으면 백업을 복원할 수 없어요.",
  "chatBackup.changeTitle": "보호 방법 변경",
  "chatBackup.changeKey": "복구 키 변경",
  "chatBackup.changeKeySub": "새 키를 받아요. 이전 키는 더 이상 쓸 수 없어요.",
  "chatBackup.usePasskey": "대신 패스키 사용",
  "chatBackup.usePasskeySub": "지문, 얼굴 또는 화면 잠금으로 잠금 해제",
  "chatBackup.useKey": "대신 복구 키 사용",
  "chatBackup.useKeySub": "어떤 휴대폰에서도 쓸 수 있는 64자리 키",
  "chatBackup.changeNote": "백업이 바로 다시 암호화돼요. 완료되면 이전 보호 방법은 더 이상 쓸 수 없어요.",
  "chatBackup.restoreRow": "백업에서 복원",
  "chatBackup.restoreRowSub": "이 기기에 백업한 메시지를 되살려요",
  "chatBackup.fileGroup": "백업 파일",
  "chatBackup.fileRow": "백업 파일",
  "chatBackup.turnOff": "백업 끄기",
  "chatBackup.turnOffSub": "Parley 서버에서 백업을 삭제해요",
  "chatBackup.turnOffTitle": "채팅 백업을 끌까요?",
  "chatBackup.turnOffBody": "Parley 서버에서 백업이 바로 삭제돼요. 기기에 있는 메시지는 그대로 남아요.",
  "chatBackup.turnOffAction": "끄기",
  "chatBackup.turnedOff": "채팅 백업을 껐어요. 백업이 삭제됐어요.",
  "chatBackup.protectTitle": "백업 보호",
  "chatBackup.protectBody": "백업을 열 방법을 선택하세요. Parley는 백업을 열 수 없고, 대신 재설정해 줄 수도 없어요.",
  "chatBackup.passkeyOption": "패스키",
  "chatBackup.passkeyOptionSub": "지문, 얼굴 또는 화면 잠금. 패스키가 새 휴대폰으로 함께 옮겨지는 경우에 가장 좋아요.",
  "chatBackup.passkeyNo": "이 브라우저에서는 패스키로 백업을 잠글 수 없어요.",
  "chatBackup.keyOption": "64자리 복구 키",
  "chatBackup.keyOptionSub": "적어 두거나 비밀번호 관리자에 보관하세요. 어떤 휴대폰에서도 쓸 수 있어요.",
  "chatBackup.recommended": "추천",
  "chatBackup.continue": "계속",
  "chatBackup.keyTitle": "내 복구 키",
  "chatBackup.keyBody": "적어 두거나 이 휴대폰이 아닌 안전한 곳에 저장하세요. 채팅을 복원할 때 필요하며, Parley에서 다시 보여 줄 수 없어요.",
  "chatBackup.keyAria": "복구 키, 4자리씩 16그룹",
  "chatBackup.copy": "복사",
  "chatBackup.copied": "키를 복사했어요. 안전한 곳에 붙여 넣으세요.",
  "chatBackup.download": "파일로 저장",
  "chatBackup.saved": "저장했어요",
  "chatBackup.group": "그룹 {n}",
  "chatBackup.groupDigits": "그룹 {n}: {digits}",
  "chatBackup.confirmTitle": "키 확인",
  "chatBackup.confirmBody": "키를 갖고 있는지 확인할 수 있도록 복구 키의 {a}번째와 {b}번째 그룹을 입력하세요.",
  "chatBackup.confirmWrong": "키와 일치하지 않아요. 두 그룹을 확인하고 다시 시도하세요.",
  "chatBackup.showAgain": "키 보기",
  "chatBackup.confirm": "백업 켜기",
  "chatBackup.confirmChange": "새 키 사용",
  "chatBackup.passkeyWaiting": "패스키로 백업을 잠그세요…",
  "chatBackup.passkeyName": "채팅 백업",
  "chatBackup.keyFileTitle": "Parley 채팅 백업: @{handle}의 복구 키",
  "chatBackup.keyFileNote": "휴대폰과 떨어진 안전한 곳에 보관하세요. 이 키로 채팅 백업을 열 수 있으며, Parley는 재설정할 수 없어요.",
  "chatBackup.restoreTitle": "채팅 복원",
  "chatBackup.restoreFrom": "{when} 백업",
  "chatBackup.restoreSize": "{size}, {device}에서 만듦",
  "chatBackup.restoreBody": "백업을 켤 때 저장한 복구 키를 입력하세요.",
  "chatBackup.restorePasskeyBody": "이 백업은 패스키로 잠겨 있어요. 패스키로 채팅을 복원하세요.",
  "chatBackup.keyLabel": "복구 키",
  "chatBackup.keyPlaceholder": "64자리",
  "chatBackup.keyCount": "{count}/64자리",
  "chatBackup.restore": "복원",
  "chatBackup.restorePasskey": "패스키로 복원",
  "chatBackup.notNow": "나중에",
  "chatBackup.checking": "키를 확인하는 중…",
  "chatBackup.downloading": "{got}/{total}",
  "chatBackup.restoring": "복원 중… {percent}",
  "chatBackup.restoredTitle": "채팅을 복원했어요",
  "chatBackup.restored_one": "백업에서 메시지 {count}개를 되살렸어요.",
  "chatBackup.restored_other": "백업에서 메시지 {count}개를 되살렸어요.",
  "chatBackup.restoredNone": "백업의 모든 내용이 이미 이 기기에 있었어요.",
  "chatBackup.restoredNote": "{when} 이후에 받은 메시지는 ‘다시 요청’을 누를 때까지 ‘이 메시지를 기다리는 중’으로 표시돼요. 누르면 보낸 사람의 휴대폰이 다시 보내요.",
  "chatBackup.close": "완료",
  "chatBackup.unlockTitle": "이 기기에서 백업",
  "chatBackup.unlockBody": "이 기기에서 백업을 만들 수 있도록 복구 키를 한 번 입력하세요.",
  "chatBackup.unlockPasskeyBody": "이 기기에서 백업을 만들 수 있도록 패스키를 한 번 사용하세요.",
  "chatBackup.unlock": "계속",
  "chatBackup.unlockPasskey": "패스키 사용",
  "chatBackup.offerOther": "로그인된 휴대폰이나 컴퓨터에서 이 기기를 승인할 수도 있어요.",
  "back": "설정으로 돌아가기",
  "title": "설정",
  "section.account": "계정",
  "section.privacy": "개인정보",
  "section.devices": "연결된 기기",
  "section.chats": "채팅",
  "section.notifications": "알림",
  "section.appearance": "화면",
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
  "home.accountSub": "프로필, 사용자 이름, 비밀번호",
  "home.privacySub": "마지막 접속, 읽음 표시",
  "home.devicesSub": "로그인한 곳",
  "home.chatsSub": "백업, 기록, 사진 화질",
  "home.notificationsSub": "메시지, 그룹, 통화",
  "home.accessibilitySub": "테마, 글자 크기, 언어",
  "home.helpSub": "질문, 버그 신고, 개인정보",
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
  "twoStep.setupText": "이 키를 인증 앱에 추가한 다음, 앱에 표시되는 6자리 코드를 입력하세요.",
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
  "privacy.lastSeenNote": "‘아무도’를 선택하면 다른 사람의 마지막 접속 시간도 볼 수 없어요.",
  "privacy.photo": "프로필 사진",
  "privacy.photoQuestion": "내 프로필 사진을 볼 수 있는 사람",
  "privacy.about": "소개",
  "privacy.aboutQuestion": "내 소개 글을 볼 수 있는 사람",
  "privacy.groups": "그룹",
  "privacy.groupsQuestion": "나를 그룹에 추가할 수 있는 사람",
  "privacy.groupsNote": "나를 추가할 수 없는 사람은 대신 참여 링크를 보낼 수 있어요.",
  "privacy.calls": "통화",
  "privacy.callFiltering": "모르는 사람의 통화",
  "privacy.callFilteringNote": "연락처에 있는 사람의 전화는 항상 울려요.",
  "privacy.filterNever": "평소처럼 울리기",
  "privacy.filterNeverSub": "나에게 전화할 수 있는 모든 사람의 통화가 울려요.",
  "privacy.filterAsk": "전화한 이유 묻기",
  "privacy.filterAskSub": "전화가 울리기 전에 상대방이 누구인지, 왜 전화했는지 말해요.",
  "privacy.silenceCalls": "모르는 발신자 알림 끄기",
  "privacy.silenceCallsSub": "전화가 울리지 않고 부재중 통화로 표시돼요.",
  "privacy.protectIp": "통화 시 IP 주소 보호",
  "privacy.protectIpSub": "통화가 Parley 릴레이를 거치므로 IP 주소가 노출되지 않아요.",
  "privacy.cameraEffects": "카메라 효과 허용",
  "privacy.cameraEffectsSub": "영상 통화의 필터와 배경.",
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
  "chats.timerNote": "각 채팅의 정보 화면에서 채팅별 타이머를 바꿀 수 있어요.",
  "chats.archive": "보관함",
  "chats.keepArchived": "보관한 채팅 유지",
  "chats.keepArchivedOn": "새 메시지가 와도 보관이 해제되지 않아요",
  "chats.keepArchivedOff": "새 메시지가 오면 다시 목록에 나타나요",
  "chats.showUpdates": "업데이트 표시",
  "chats.showUpdatesOn": "업데이트가 채팅 목록에 표시됩니다",
  "chats.showUpdatesOff": "업데이트가 채팅 목록에서 숨겨집니다",
  "chats.links": "링크",
  "chats.linkPreviews": "링크 미리보기",
  "chats.linkPreviewsOn": "채팅의 웹 링크에 카드 표시",
  "chats.linkPreviewsOff": "카드를 표시하지 않고, 내가 보낸 링크는 아무것도 가져오지 않아요",
  "chats.voiceTranscripts": "음성 메시지 텍스트 변환",
  "chats.voiceTranscriptsOn": "음성 메시지에 글로 된 버전이 함께 전송돼요.",
  "chats.voiceTranscriptsOff": "음성 메시지는 글로 된 버전 없이 전송돼요.",
  "chats.voiceTranscriptsNote": "Chrome과 Edge는 음성을 자체 음성 인식 서비스로 보내요. 다른 브라우저에서는 텍스트가 전송되지 않아요.",
  "chats.linkPreviewsNote": "Parley 서버가 링크 카드를 만들기 위해 각 링크를 한 번만 가져와요.",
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
  "locked.note": "채팅 잠금을 사용하면 화면에서 채팅이 보이지 않고, 알림에도 이름이나 내용이 표시되지 않아요. 잠긴 채팅도 다른 모든 채팅처럼 종단간 암호화돼요. PIN은 이 기기에서 채팅을 숨기기만 해요.",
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
  "notify.testAlert": "테스트 알림 보내기",
  "notify.testAlertSub": "등록된 기기마다 하나씩 전송됩니다",
  "notify.testAlertOff": "먼저 위의 알림을 켜세요",
  "notify.testAlertSend": "보내기",
  "notify.testSent": "테스트 알림을 보냈습니다. 몇 초 안에 도착해야 합니다.",
  "notify.testNone": "아직 알림이 설정된 기기가 없습니다.",
  "notify.testBody": "이 기기에서 알림이 작동하고 있습니다.",
  "notify.blocked": "브라우저의 사이트 설정에서 차단됨",
  "notify.closedUnsupported": "이 브라우저는 Parley가 닫혀 있을 때 알림을 보여 줄 수 없어요",
  "notify.messages": "메시지",
  "notify.messagesSub": "1:1 채팅의 새 메시지",
  "notify.groups": "그룹",
  "notify.groupsSub": "그룹과 공지의 새 메시지",
  "notify.calls": "통화",
  "notify.callsSub": "수신되는 음성 및 영상 통화",
  "clockOff": "기기 시계가 {minutes}분 틀려서, 보내는 메시지의 시간이 잘못 표시될 수 있어요. 기기 설정에서 날짜 및 시간 자동 설정을 켜 주세요.",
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
  "appLock.biometric": "지문 또는 얼굴로 잠금 해제",
  "appLock.useBiometric": "지문 또는 얼굴 사용",
  "appLock.biometricReason": "Parley 잠금 해제",
  "import.media.clear": "미디어 지우기",
  "import.media.clearTitle": "모든 기기에서 미디어를 삭제할까요?",
  "import.media.clearText": "이 대화의 사진, 동영상, 파일이 모든 기기에서 삭제됩니다. 메시지는 남아 있습니다.",
  "import.media.clearConfirm": "미디어 지우기",
  "import.media.cleared": "미디어를 삭제했습니다",
  "chats.callLog": "통화 기록",
  "chats.fullQuality": "사진을 원본 화질로 보내기",
  "chats.fullQualitySub": "사진의 크기와 세부 정보가 그대로 유지돼요",
  "chats.callLogOff": "통화 기록은 삭제할 때까지 보관돼요",
  "chats.callLogOn": "{length} 후에 통화 기록이 삭제돼요",
  "chats.callLogNote": "오래된 통화 기록은 자동으로 삭제돼요.",
  "notify.reactions": "반응",
  "notify.reactionsSub": "누군가 내 메시지에 반응했을 때",
  "notify.previews": "미리보기 표시",
  "notify.previewsSub": "알림에 새 메시지 내용 표시",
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
  "tone.silent": "무음",
  "tone.silentHint": "소리 없음",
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
  "storage.note": "채팅은 Parley 서버에 저장되므로 로그인한 모든 기기에 표시돼요.",
  "storage.sent": "보낸 양",
  "storage.received": "받은 양",
  "storage.mediaSent": "보낸 사진, 동영상, 음성 메시지, 파일",
  "storage.mediaReceived": "받은 사진, 동영상, 음성 메시지, 파일",
  "storage.lessData": "통화에서 데이터 적게 사용",
  "storage.lessDataOn": "낮은 화질, 적은 데이터",
  "storage.lessDataOff": "원본 화질",
  "storage.lessDataNote": "통화 품질을 낮춰서 모바일 데이터를 덜 사용해요.",
  "storage.usage": "네트워크 사용량",
  "storage.usageNote": "{date}부터 집계했어요. 통화는 포함되지 않아요.",
  "storage.resetUsage": "통계 초기화",
  "storage.power": "절전 모드",
  "storage.powerOff": "끄기",
  "storage.powerOn": "On",
  "storage.powerAuto": "자동",
  "storage.powerNote": "대부분의 움직임과 이미지를 멈춰서 Parley의 배터리 사용량을 줄여요.",
  "storage.powerAutoNote": "충전 중이 아니고 배터리가 {percent} 미만일 때 자동으로 켜져요.",
  "storage.powerAutoNow": "지금 켜짐: 배터리가 {percent}예요.",
  "storage.powerAutoUnknown": "이 브라우저는 배터리 잔량을 알려 주지 않아서 여기서는 자동 모드가 꺼진 상태로 유지돼요.",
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
  "help.setupSub": "이름과 사진, 가져올 채팅, 알림",
  "help.shortcutsSub": "검색, 새 채팅, 보관함, 보내기",
  "help.questions": "자주 묻는 질문",
  "help.q1": "사람을 어떻게 찾나요?",
  "help.a1": "채팅 탭의 작성 버튼을 누르고 이름, 사용자 이름 또는 전화번호로 검색하세요. Parley 계정이 있는 사람만 나타나요.",
  "help.q2": "그룹은 어떻게 만드나요?",
  "help.a2": "작성 버튼을 누르고 ‘새 그룹’을 고른 뒤 사람을 선택하고 이름을 정하세요.",
  "help.q3": "커뮤니티는 무엇인가요?",
  "help.a3": "커뮤니티에는 관리자만 글을 올릴 수 있는 공지 채널과, 멤버들이 시작한 그룹이 함께 있어요. 커뮤니티 탭에서 참여할 수 있어요.",
  "help.q4": "예약 통화는 어떻게 작동하나요?",
  "help.a4": "통화를 열고 “예약”을 탭하거나, 상대방 정보에서 “예약”을 탭하세요. 상대, 날짜, 시간을 고르세요. Parley가 5분 전에 알려 주고, 통화는 “예정” 아래에 있는 카드에서 시작돼요.",
  "help.q5": "그룹 통화는 어떻게 작동하나요?",
  "help.a5": "그룹에서 통화 버튼을 탭하세요. 음성 또는 영상 통화는 그룹에서 받을 수 있는 모든 사람에게 전화가 가요. 음성 채팅은 아무에게도 전화가 가지 않고, 다른 사람이 원할 때 참여해요. 그룹에 있는 누구나 채팅 상단의 배너에서 진행 중인 통화에 참여할 수 있어요. 최대 64명.",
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
  "privacy.seenNote": "‘내 연락처’는 나와 채팅하거나 통화한 적이 있는 사람이에요.",
  "privacy.everyoneSub": "Parley의 모든 사람",
  "privacy.contactsSub": "내가 채팅하거나 통화한 사람",
  "privacy.hiddenSub": "모든 사람에게 숨김",
  "privacy.noAddSub": "아무도 나를 추가할 수 없어요",
  "privacy.photoNote": "내 사진을 볼 수 없는 사람에게는 이니셜이 보여요.",
  "privacy.blockedTitle": "차단한 사람",
  "privacy.blockedNote": "차단한 사람은 나에게 메시지를 보내거나 전화를 걸 수 없고, 내 프로필도 볼 수 없어요.",
  "privacy.howToBlock": "사람을 차단하려면 그 사람의 채팅 정보를 여세요.",
  "privacy.unblock": "차단 해제",
  "privacy.unblockName": "{name}님 차단 해제",
  "notify.style": "알림 스타일",
  "home.invite": "친구 초대하기",
  "home.inviteSub": "누군가에게 Parley 링크 보내기",
  "home.inviteText": "Parley에서 나랑 같이 해요",
  "help.feedbackSub": "잘 되는 것과 안 되는 것을 팀에 알려 주세요",
  "help.privacy": "개인정보 처리방침",
  "help.privacySub": "Parley가 데이터를 다루는 방법",
  "section.manageStorage": "저장공간 관리",
  "home.storageMediaSub": "저장공간, 다운로드",
  "chats.fullQualityHdNote": "끄면 사진을 보내기 전에 크기를 줄여요.",
  "storage.device": "이 기기",
  "storage.manage": "저장공간 관리",
  "storage.manageSub": "이 기기의 미디어 {size}",
  "storage.manageSubNone": "아직 이 기기에 저장된 미디어가 없어요",
  "storage.network": "네트워크",
  "autoDownload.title": "미디어 자동 다운로드",
  "autoDownload.mobile": "모바일 데이터 사용 시",
  "autoDownload.wifi": "Wi-Fi 연결 시",
  "autoDownload.none": "미디어 없음",
  "autoDownload.all": "모든 미디어",
  "autoDownload.photos": "사진",
  "autoDownload.audio": "오디오",
  "autoDownload.videos": "동영상",
  "autoDownload.documents": "문서",
  "autoDownload.audioSub": "음성 메시지와 오디오 파일",
  "autoDownload.documentsSub": "이 기기에 저장되어 바로 열 수 있어요",
  "autoDownload.note": "내가 보낸 미디어는 항상 표시돼요. 컴퓨터는 항상 Wi-Fi로 간주돼요.",
  "autoDownload.sheetNote": "체크한 항목은 이 네트워크에서 자동으로 다운로드돼요. 나머지는 눌러야 다운로드돼요.",
  "quality.title": "미디어 업로드 화질",
  "quality.row": "사진 및 동영상",
  "quality.standard": "표준 화질",
  "quality.standardSub": "더 작고 빠르게 보낼 수 있어 모바일 데이터에 적합해요",
  "quality.hd": "HD 화질",
  "quality.hdSub": "더 선명하고 크기는 약 4배예요",
  "quality.note": "사진과 동영상마다 보내기 전에 HD를 눌러 다르게 보낼 수도 있어요.",
  "manage.onDevice": "이 기기의 미디어",
  "manage.legendMedia": "미디어",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "이 브라우저가 Parley에 할당한 저장공간: 미디어 {media}, 기타 데이터 {other}, 남은 공간 {free}",
  "manage.honest": "여기서 삭제하면 이 기기의 공간만 확보돼요. 파일은 열 때 다시 다운로드돼요.",
  "manage.review": "항목 검토 및 삭제",
  "manage.large": "5MB 초과",
  "manage.chats": "채팅",
  "manage.statuses": "상태 업데이트",
  "manage.other": "Other media",
  "manage.otherSub": "이 브라우저에서 최근에 열지 않은 채팅",
  "manage.count_one": "파일 {count}개 · {size}",
  "manage.count_other": "파일 {count}개 · {size}",
  "manage.files_one": "파일 {count}개",
  "manage.files_other": "파일 {count}개",
  "manage.emptyTitle": "아직 저장된 항목이 없어요",
  "manage.emptyText": "연 미디어는 이 기기에 저장되므로 두 번 다운로드되지 않아요.",
  "manage.sort": "정렬",
  "manage.largest": "큰 순서",
  "manage.newest": "최신순",
  "manage.selectAll": "모두 선택",
  "manage.selectNone": "선택 해제",
  "manage.selected_one": "{count}개 선택됨 · {size}",
  "manage.selected_other": "{count}개 선택됨 · {size}",
  "manage.delete": "이 기기에서 삭제",
  "manage.deleteTitle_one": "이 기기에서 파일 {count}개를 삭제할까요?",
  "manage.deleteTitle_other": "이 기기에서 파일 {count}개를 삭제할까요?",
  "manage.deleteBody": "채팅에는 그대로 남아 있어요. 열면 Parley 서버에서 다시 다운로드돼요.",
  "manage.freeUp": "공간 확보",
  "manage.freeUpTitle": "{size}를 확보할까요?",
  "manage.freeUpBody": "메시지는 그대로 남아요. 이 채팅의 사진, 동영상, 음성 메시지, 문서는 이 기기에서 삭제되며, 열면 다시 다운로드돼요.",
  "manage.freed": "{size}를 확보했어요",
  "manage.pick": "{name} 선택",
  "manage.chatEmpty": "이 채팅의 파일이 이 기기에 없어요",
  "manage.back": "저장공간 관리로 돌아가기",
  "manage.file": "파일",
  "section.payments": "결제",
  "home.paymentsSub": "결제 요청에 쓰는 내 UPI ID",
  "payments.yourId": "내 UPI ID",
  "payments.idLabel": "UPI ID",
  "payments.idPlaceholder": "yourname@bank",
  "payments.idInvalid": "name@bank 형식으로 UPI ID를 입력하세요.",
  "payments.nameLabel": "결제하는 사람에게 표시할 이름",
  "payments.sealedNote": "내 기기에서만 볼 수 있도록 암호화돼요. 다른 사람은 내가 보낸 결제 카드에서만 볼 수 있어요.",
  "payments.saved": "UPI ID를 저장했어요",
  "payments.cantSave": "이 기기에서는 아직 저장할 수 없어요. 다른 기기에서 Parley를 연 다음 다시 시도하세요.",
  "payments.emptyTitle": "UPI ID 추가",
  "payments.emptyBody": "결제 요청을 받은 사람이 자신의 UPI 앱으로 나에게 결제할 수 있어요. 내 기기에서만 볼 수 있도록 암호화되며, 다른 사람은 내가 보낸 카드에서만 볼 수 있어요.",
  "payments.add": "UPI ID 추가",
  "payments.change": "UPI ID 변경",
  "payments.shownAs": "{name}(으)로 표시",
  "payments.idNote": "내가 보내는 결제 요청 카드에 이 UPI ID가 암호화되어 담겨요.",
  "payments.showQr": "내 UPI QR 보기",
  "payments.showQrSub": "누구나 스캔해서 나에게 결제할 수 있는 코드",
  "payments.qrLabel": "{name}님에게 결제하는 UPI QR 코드",
  "payments.qrScan": "UPI 앱으로 스캔해서 결제",
  "payments.remove": "UPI ID 삭제",
  "payments.removeTitle": "UPI ID를 삭제할까요?",
  "payments.removeBody": "모든 기기에서 삭제돼요. 이미 보낸 카드에는 담긴 UPI ID가 그대로 남아요.",
  "payments.lockedTitle": "다른 기기에 저장됨",
  "payments.lockedSub": "내 기기에서만 읽을 수 있도록 암호화됨",
  "payments.lockedNote": "Parley가 열린 다른 기기에서 이 기기로 키를 보내면 여기에 표시돼요.",
  "payments.lockedForm": "저장된 UPI ID는 다른 기기용으로 암호화되어 있어 아직 여기서 읽을 수 없어요. 그 기기 중 하나에서 Parley를 열거나 여기에 직접 입력하세요.",
  "payments.howTitle": "결제 이용 방법",
  "payments.how1": "채팅에서 첨부 → 결제를 누르면 결제를 요청하거나, 그룹에서 더치페이하거나, 상대방에게 결제할 수 있어요. ‘UPI로 결제’를 누르면 결제하는 사람의 UPI 앱이 금액이 입력된 상태로 열려요. 컴퓨터에서는 스캔할 수 있는 UPI QR 코드가 표시돼요.",
  "payments.how2": "Parley는 돈을 옮기지 않으며 결제 내역을 볼 수 없어요. ‘결제했어요’와 ‘받았어요’는 사람들이 카드에서 누르는 표시일 뿐이니, 꼭 UPI 앱이나 은행에서 확인하세요.",
  "payments.how3": "카드는 종단간 암호화돼요. 서버는 금액, 메모, 누구의 UPI ID도 볼 수 없어요.",
  "import.auto": "파일에 있는 모든 채팅을 한 번에 가져와요. Parley가 각 채팅에서 내 이름을 찾아요.",
  "import.source.whatsapp": "내보낸 .zip 또는 .txt 파일을 선택하세요",
  "import.source.telegram": "내보낸 result.json 파일을 선택하세요",
  "chatBackup.downloaded": "다운로드됨",
  "chats.callLogKeep": "삭제할 때까지 보관",
  "chats.callLogKeepSub": "직접 삭제할 때까지 통화 기록이 남아요.",
  "chats.callLogDay": "1일",
  "chats.callLogDaySub": "통화 기록이 하루 후에 삭제돼요.",
  "chats.callLogWeek": "1주",
  "chats.callLogWeekSub": "통화 기록이 일주일 후에 삭제돼요.",
  "chats.callLogQuarter": "3개월",
  "chats.callLogQuarterSub": "통화 기록이 3개월 후에 삭제돼요.",
  "data.downloadAction": "다운로드",
  "data.started": "다운로드를 시작했어요",
  "data.preparing": "다운로드 파일을 준비하는 중",
  "notify.status": "상태",
  "notify.statusSub": "누군가 상태 업데이트에서 나를 멘션하면 알림",
  "notify.outgoingSound": "보내는 메시지 소리",
  "notify.outgoingSoundSub": "메시지를 보낼 때 채팅 알림음 재생",
  "security.title": "보안",
  "security.notify": "보안 알림",
  "appearance.themeAuto": "자동",
  "appearance.themeNote": "자동으로 설정하면 휴대폰의 밝은 모드 또는 어두운 모드 설정을 따라요.",
  "security.notifyOn": "내 계정이 새로운 곳에서 로그인하면 다른 기기에서 알림을 받아요.",
  "security.alertTitle": "계정에 새로운 로그인이 있어요",
  "security.alertBody": "{device}. 본인이 아니라면 설정 → 연결된 기기에서 로그아웃하세요.",
  "strict.group": "엄격 모드",
  "strict.title": "엄격 모드",
  "strict.sub": "가장 엄격한 개인정보 보호와 보안",
  "strict.onSub": "연락처만 나에게 연락할 수 있음",
  "strict.offNote": "표적이 될 수 있는 분을 위한 기능이에요: 기자, 활동가, 공인, 괴롭힘을 당하고 있는 분 등.",
  "strict.onNote": "켜져 있는 동안에는 이 모드가 바꾼 설정이 고정돼요. 끄면 원래대로 돌아가요.",
  "strict.held": "엄격 모드에서 설정한 항목이에요. 바꾸려면 엄격 모드를 끄세요.",
  "strict.heldShort": "엄격 모드가 켜져 있어 꺼짐",
  "strict.askTitle": "엄격 모드를 켤까요?",
  "strict.askBody": "낯선 사람이 사기와 스파이웨어에 쓰는 길을 막습니다.",
  "strict.lineMessages": "연락처만 메시지를 보낼 수 있음",
  "strict.lineProfile": "마지막 접속, 사진, 소개는 연락처에게만 보임",
  "strict.lineGroups": "연락처만 나를 그룹에 추가할 수 있음",
  "strict.lineCalls": "낯선 사람의 전화는 울리지 않음",
  "strict.lineIp": "통화는 Parley 릴레이를 거쳐 IP를 숨김",
  "strict.lineLinks": "링크 미리보기 없음",
  "strict.lineAlerts": "보안 알림은 계속 켜짐",
  "strict.askNote": "언제든 끄면 모든 설정이 원래대로 돌아옵니다.",
  "strict.turnOn": "켜기",
  "strict.turnedOn": "엄격 모드가 켜졌어요",
  "strict.turnedOff": "엄격 모드가 꺼졌어요. 설정이 원래대로 돌아갔어요.",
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

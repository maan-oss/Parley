import type { Translation } from "../../types";
import type { en } from "../../ns/chats";

export const ko: Translation<typeof en> = {
  "new.chooseContacts": "연락처 선택",
  "new.checkContacts_one": "연락처 {count}개 확인",
  "new.checkContacts_other": "연락처 {count}개 확인",
  "new.noNumbers": "연락처에 번호가 있는 사람이 없어요.",
  "new.contactsDenied": "Parley가 연락처에 접근하려면 권한이 필요해요. 휴대폰 설정에서 허용해 주세요.",
  "imported": "가져온 채팅",
  "new.fromContacts": "휴대폰 연락처에서",
  "new.fromContactsHint": "연락처의 번호를 확인해요",
  "new.importing": "확인하는 중…",
  "new.importNote": "Parley는 이 번호들을 한 번만 확인하고, 어떤 번호도 저장하지 않아요.",
  "new.importNone": "이 번호들은 모두 Parley에 없어요.",
  title: "채팅",
  backToChats: "채팅으로 돌아가기",
  archived: "보관됨",
  locked: "잠긴 채팅",
  starred: "별표 메시지",
  newChat: "새 채팅",
  messageYourself: "나에게 메시지",
  messageYourselfHint: "나를 위한 메모와 알림",
  hideList: "채팅 목록 숨기기",
  showList: "채팅 목록 보기",
  lockAgain: "채팅 다시 잠그기",
  lockedHidden: "잠긴 채팅을 다시 숨겼어요",
  lockedNote: "PIN으로 열기 전까지 채팅 목록과 검색에서 숨겨져요. 이 채팅의 알림에는 이름이나 내용이 표시되지 않아요.",
  lockedNew: "잠긴 채팅의 새 메시지",
  typing: "입력 중",
  typingNames_one: "{names} 입력 중",
  typingNames_other: "{names} 입력 중",
  recording: "음성 녹음 중",
  recordingNames_one: "{names} 음성 녹음 중",
  recordingNames_other: "{names} 음성 녹음 중",
  mentionYou: "@나",
  mentioned: "회원님을 멘션했어요",
  unread_one: "읽지 않음 {count}개",
  unread_other: "읽지 않음 {count}개",
  unreadMuted_one: "읽지 않음 {count}개, 음소거됨",
  unreadMuted_other: "읽지 않음 {count}개, 음소거됨",
  selected_one: "{count}개 선택됨",
  selected_other: "{count}개 선택됨",
  "filter.label": "채팅 필터",
  "filter.all": "전체",
  "filter.unread": "읽지 않음",
  "filter.groups": "그룹",
  "filter.personal": "개인",
  "folders.new": "새 폴더",
  "folders.edit": "폴더 편집",
  "folders.name": "폴더 이름",
  "folders.chats": "이 폴더의 채팅",
  "folders.hint": "채팅 목록에서 이 폴더 아래에 표시할 채팅을 고르세요.",
  "folders.delete": "폴더 삭제",
  "folders.deleteTitle": "이 폴더를 삭제할까요?",
  "folders.deleteBody": "폴더에 있는 채팅은 채팅 목록에 그대로 남아요. 폴더만 삭제돼요.",
  "folders.deleteAction": "삭제",
  "folders.noChats": "먼저 채팅을 시작한 뒤 폴더에 추가해 주세요.",
  "folders.limit": "폴더 수 한도에 도달했어요. 하나를 삭제한 뒤 새로 만들어 주세요.",
  "search.placeholder": "검색하거나 새 채팅 시작",
  "search.locked": "잠긴 채팅 검색",
  "search.label": "채팅 검색",
  "search.clear": "검색 지우기",
  "menu.newGroup": "새 그룹",
  "menu.newBroadcast": "새 브로드캐스트 목록",
  "menu.refresh": "새로고침",
  "menu.markAllRead": "모두 읽음으로 표시",
  "menu.settings": "채팅 설정",
  "menu.keyboard": "키보드 단축키",
  "shortcut.add": "단축키 추가",
  "shortcut.remove": "단축키 제거",
  "shortcut.added": "단축키를 추가했어요",
  "shortcut.removed": "단축키를 제거했어요",
  "shortcut.list": "단축키",
  "shortcut.open": "{name} 열기",
  "row.pin": "채팅 고정",
  "row.unpin": "채팅 고정 해제",
  "row.markRead": "읽음으로 표시",
  "row.markUnread": "읽지 않음으로 표시",
  "row.archive": "채팅 보관",
  "row.unarchive": "채팅 보관 해제",
  "row.delete": "채팅 삭제",
  "row.options": "{name} 옵션",
  "swipe.pin": "고정",
  "swipe.unpin": "고정 해제",
  "swipe.archive": "보관",
  "swipe.restore": "복원",
  "empty.title": "아직 채팅이 없어요",
  "empty.text": "이름, 사용자 이름 또는 전화번호로 Parley 사용자를 찾아 채팅을 시작해 보세요.",
  "empty.action": "사람 찾기",
  "empty.noMatch": "“{query}”에 맞는 채팅이 없어요.",
  "empty.archived": "보관된 채팅이 없어요.",
  "empty.locked": "잠긴 채팅이 없어요.",
  "empty.filter": "이 필터에 해당하는 채팅이 없어요.",
  "desktop.title": "데스크톱용 Parley",
  "desktop.hint": "채팅을 골라 시작하세요. {keys} 키를 누르면 모든 채팅과 메시지를 검색할 수 있어요.",
  "desktop.signedIn": "{name} 계정으로 로그인했어요",
  "keys.ctrl": "Ctrl",
  "keys.alt": "Alt",
  "keys.shift": "Shift",
  "keys.enter": "Enter",
  "keys.esc": "Esc",
  "keys.space": "Space",
  "new.search": "이름, 사용자 이름 또는 전화번호",
  "new.broadcastHint": "메시지 하나를 받는 사람마다 개별로 보내요",
  "new.contacts": "내 연락처",
  "new.opening": "여는 중…",
  "new.onParley": "Parley 사용 중",
  "new.noMatch": "Parley에서 일치하는 사람이 없어요. 철자를 확인하거나 상대방에게 사용자 이름을 물어보세요.",
  "new.emptyText": "이름, 사용자 이름 또는 전화번호로 검색하세요. 채팅하려면 상대방에게 Parley 계정이 있어야 해요.",
  "group.search": "사람 검색",
  "group.selected": "선택됨",
  "group.hint": "Parley에서 사람을 검색해 추가하세요. 계정이 있는 사람만 추가할 수 있어요.",
  "group.choose": "한 명 이상 선택해 주세요",
  "group.name": "그룹 이름",
  "group.description": "설명 (선택)",
  "group.inCommunity": "이 그룹은 {name} 커뮤니티 안에 만들어져요.",
  "group.members_one": "멤버 · {count}명",
  "group.members_other": "멤버 · {count}명",
  "group.creating": "만드는 중…",
  "group.create": "그룹 만들기",
  "group.created": "“{name}” 그룹을 만들었어요",
  "starredEmpty.title": "별표 메시지가 없어요",
  "starredEmpty.text": "메시지를 길게 누른 뒤 별표를 선택하세요. 여기에 표시돼요.",
  starredUnstar: "별표 해제",
  "nav.label": "기본",
  "nav.chats": "채팅",
  "nav.people": "사람",
  "nav.updates": "업데이트",
  "nav.groups": "그룹",
  "nav.calls": "통화",
  "nav.settings": "설정",
  "nav.updatesNew": "{label}, 새 업데이트",
  "nav.badgeMax": "{count}+",
  "nav.profile": "내 프로필",
  "nav.search": "검색 (Ctrl K)",
  "nav.themeLight": "테마: 밝게",
  "nav.themeDark": "테마: 어둡게",
  "nav.newChat": "새 채팅 시작",
  "connection.connecting": "연결하는 중…",
  "connection.waiting": "네트워크 연결을 기다리는 중",
  "connection.back": "연결됨",
  "nav.unread_one": "{label}, 읽지 않은 메시지 {count}개",
  "nav.unread_other": "{label}, 읽지 않은 메시지 {count}개",
  "palette.placeholder": "채팅과 메시지 검색",
  "palette.noMessages": "아직 메시지가 없어요",
  "palette.fromYou": "나: {text}",
  "palette.contact": "연락처",
  "palette.group": "그룹",
  "palette.messageIn": "{chat} · {sender}",
  "palette.noMatch": "“{query}”에 맞는 항목이 없어요.",
  "palette.move": "이동",
  "palette.open": "열기",
  "palette.toggle": "전환",
  "alert.locked": "잠긴 채팅에 새 메시지",
  "alert.newMessage": "새 메시지",
  "alert.mentioned": "{name}님이 {chat}에서 회원님을 멘션했어요",
  "alert.fromSender": "{name}: {text}",
  "refreshed": "최신 상태예요",
  "search.archived": "보관된 채팅 검색",
  "search.messages": "메시지",
  "swipe.mute": "음소거",
  "swipe.unmute": "음소거 해제",
  "swipe.read": "읽음",
  "swipe.unread": "읽지 않음",
  archivedKeep: "새 메시지가 와도 이 채팅은 보관된 상태로 남아요.",
  archivedReturn: "새 메시지가 오면 채팅이 채팅 목록으로 돌아가요.",
  "palette.recent": "최근 채팅",
  resizeList: "채팅 목록 크기 조절",
  "empty.showAll": "모든 채팅 보기",
  "feedback.title": "버그 신고",
  "feedback.intro": "무엇이 잘못되었는지 알려 주세요",
  "feedback.category": "어떤 내용인가요?",
  "feedback.optional": "선택",
  "feedback.label": "무슨 일이 있었나요?",
  "feedback.placeholder": "예: 채팅을 보관한 뒤 목록이 스크롤되지 않았어요.",
  "feedback.tooShort": "무슨 일이 있었는지 몇 마디 적어 주세요.",
  "feedback.limit": "최근 한 시간 동안 여러 번 신고하셨어요. 조금 뒤에 다시 시도해 주세요.",
  "feedback.note": "보고 계시던 화면과 브라우저 정보만 보내며, 메시지 내용은 보내지 않아요.",
  "feedback.send": "신고 보내기",
  "feedback.sending": "보내는 중…",
  "feedback.thanksTitle": "알려 주셔서 감사해요",
  "feedback.thanksText": "신고 내용은 Parley 팀에 전달됐어요. 모든 신고를 읽고 있어요.",
  "feedback.cat.messages": "메시지",
  "feedback.cat.chats": "채팅 목록",
  "feedback.cat.calls": "통화",
  "feedback.cat.groups": "그룹",
  "feedback.cat.looks": "화면이 이상해요",
  "feedback.cat.slow": "느리거나 멈춰요",
  "feedback.cat.other": "기타",
  "nav.feedback": "피드백",
  "nav.themeCurrent": "현재",
  "menu.archive": "보관된 채팅",
  "menu.allReadDone": "모든 채팅을 읽음으로 표시했어요",
  "menu.allReadAlready": "모두 확인했어요",
  "nav.theme": "테마",
  "nav.themeLightShort": "밝게",
  "nav.themeDarkShort": "어둡게",
  "recordingVideo": "동영상 녹화 중",
  "recordingVideoNames_one": "{names} 동영상 녹화 중",
  "recordingVideoNames_other": "{names} 동영상 녹화 중",
  "new.scanQr": "QR 코드 스캔",
  "new.scanQrHint": "상대방의 코드를 스캔해서 메시지 보내기",
  "contactLink.message": "메시지",
  "contactLink.opening": "여는 중…",
  "contactLink.notNow": "나중에",
  "contactLink.self": "내 QR 코드예요. 다른 사람이 이 코드를 스캔하면 나에게 메시지를 보낼 수 있어요.",
  "contactLink.signedOut": "{name}님에게 메시지를 보내려면 Parley에 로그인하세요.",
  "contactLink.invalidTitle": "더 이상 유효하지 않은 QR 코드예요",
  "contactLink.invalidText": "재설정되었을 수 있어요. 상대방에게 현재 코드나 링크를 요청하세요.",
  "contactLink.openParley": "Parley 열기",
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

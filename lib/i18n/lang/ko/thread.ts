import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

export const ko: Translation<typeof en> = {
  "scam.title": "이 채팅을 조심하세요",
  "scam.body": "{name}님은 연락처에 없고, 이 사람의 일부 메시지는 사기처럼 보여요. 인증 코드나 PIN을 공유하지 말고, 돈을 보내지 마세요.",
  "scam.block": "차단",
  "scam.report": "신고",
  "scam.trust": "이 채팅 신뢰하기",
  gone: "이 채팅은 더 이상 없어요",
  "goneText": "삭제되었거나 링크가 잘못되었을 수 있어요. 다른 채팅은 목록에 있어요.",
  label: "{name}님과의 채팅",
  blocked: "차단됨",
  tapForInfo: "눌러서 정보 보기",
  channelSubtitle_one: "멤버 {count}명 · 공지",
  channelSubtitle_other: "멤버 {count}명 · 공지",
  noLongerIn: "이 그룹에 더 이상 속해 있지 않아요",
  justYou: "나만",
  typingNames_one: "{names} 입력 중",
  typingNames_other: "{names} 입력 중",
  typingNamed: "{name}님이 입력 중",
  typingSomeone: "누군가 입력 중",
  recordingNames_one: "{names} 음성 녹음 중",
  recordingNames_other: "{names} 음성 녹음 중",
  moreOptions: "더 많은 옵션",
  youBlocked: "{name}님을 차단했어요.",
  unblock: "차단 해제",
  adminsOnlyChannel: "관리자만 이 채널에 글을 올릴 수 있어요.",
  adminsOnlySend: "관리자만 메시지를 보낼 수 있어요",
  clearBody: "내 채팅 기록에서 메시지가 삭제돼요. 채팅은 목록에 그대로 남아요.",
  edited: "수정됨",
  forwarded: "전달됨",
  someone: "누군가",
  statusQuote: "{name} · 상태",
  unreadDivider_one: "읽지 않은 메시지 {count}개",
  unreadDivider_other: "읽지 않은 메시지 {count}개",
  deleteMany_one: "메시지 {count}개를 삭제할까요?",
  deleteMany_other: "메시지 {count}개를 삭제할까요?",
  "call.video": "영상 통화",
  "call.voice": "음성 통화",
  "search.inChat": "채팅에서 검색",
  "search.placeholder": "이 채팅에서 검색",
  "search.found_one": "{count}개 찾음",
  "search.found_other": "{count}개 찾음",
  "search.close": "검색 닫기",
  "search.none": "일치하는 메시지가 없어요.",
  "select.cancel": "선택 취소",
  "pinned.go": "고정된 메시지로 이동",
  "pinned.one": "고정된 메시지",
  "pinned.many_one": "고정됨 · 메시지 {count}개",
  "pinned.many_other": "고정됨 · 메시지 {count}개",
  "pinSheet.title": "메시지 고정",
  "pinSheet.day": "24시간 동안",
  "pinSheet.week": "7일 동안",
  "pinSheet.month": "30일 동안",
  "pinSheet.note": "선택한 기간 동안 채팅 상단에 고정돼요.",
  "pinSheet.full": "이 채팅에는 이미 고정된 메시지가 {count}개 있어요. 먼저 하나의 고정을 해제하세요.",
  "scheduled.edit": "예약된 통화 수정",
  "scheduled.today": "오늘 {time}에 통화",
  "scheduled.tomorrow": "내일 {time}에 통화",
  "scheduled.on": "{day} {time}에 통화",
  "scheduled.video": "영상",
  "scheduled.voice": "음성",
  "intro.channel": "이 채널에는 관리자만 글을 올릴 수 있어요.",
  "intro.self": "여기에 쓴 내용은 나만 읽을 수 있어요.",
  "intro.disappearing": "{length} 후 사라짐",
  "export.deleted": "(삭제됨)",
  "forward.title": "전달할 곳",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "전달했어요",
  "forward.done_other": "메시지 {count}개를 전달했어요",
  "forward.partial_one": "{count}개를 전달했어요. 한 번 보기 메시지와 실시간 위치는 전달할 수 없어요.",
  "forward.partial_other": "{count}개를 전달했어요. 한 번 보기 메시지와 실시간 위치는 전달할 수 없어요.",
  "forward.none": "한 번 보기 메시지와 실시간 위치는 전달할 수 없어요.",
  "react.bar": "메시지에 반응하기",
  "react.with": "{emoji} 반응 보내기",
  "react.open": "반응",
  "msg.reply": "답장",
  "msg.forward": "전달",
  "msg.saveToFiles": "내 파일에 저장",
  "msg.star": "별표",
  "msg.unstar": "별표 해제",
  "msg.pin": "고정",
  "msg.unpin": "고정 해제",
  "msg.select": "선택",
  "msg.edit": "수정",
  "msg.info": "메시지 정보",
  "msg.deleteForMe": "나만 삭제",
  "msg.deleteForEveryone": "모두에게서 삭제",
  "msg.options": "메시지 옵션",
  "preview.deleted": "삭제된 메시지예요",
  "preview.photo": "사진",
  "preview.photos_one": "사진 {count}장",
  "preview.photos_other": "사진 {count}장",
  "preview.video": "동영상",
  "preview.document": "문서",
  "preview.voice": "음성 메시지",
  "preview.voiceLength": "음성 메시지 · {seconds}초",
  "preview.contact": "연락처",
  "preview.contactNamed": "연락처 · {name}",
  "preview.poll": "투표",
  "preview.event": "일정",
  "preview.eventNamed": "일정 · {title}",
  "preview.pollNamed": "투표 · {question}",
  "preview.location": "위치",
  "preview.live": "실시간 위치",
  "preview.liveEnded": "실시간 위치 공유 종료",
  "preview.sticker": "스티커",
  "preview.message": "메시지",
  "waiting": "이 메시지를 기다리는 중이에요. 시간이 걸릴 수 있어요.",
  "askAgain": "다시 요청",
  "askedAgain": "다시 요청했어요. 상대 기기가 온라인이 되면 도착해요.",
  "askAgainFailed": "여기에서는 이 메시지를 다시 요청할 수 없어요.",
  "event.new": "새 일정",
  "event.send": "일정 보내기",
  "event.title": "일정 이름",
  "event.place": "장소 (선택 사항)",
  "event.going": "참석",
  "event.maybe": "미정",
  "event.cantGo": "불참",
  "event.goingNames": "참석: {names}",
  "doc.pages_one": "{count}페이지",
  "doc.pages_other": "{count}페이지",
  "doc.download": "다운로드",
  "contact.unavailable": "연락처를 사용할 수 없어요",
  "contact.message": "메시지",
  "poll.single": "하나 선택",
  "poll.multi": "하나 이상 선택",
  "poll.votes_one": "{count}표",
  "poll.votes_other": "{count}표",
  "poll.new": "새 투표",
  "poll.send": "투표 보내기",
  "schedule.menu": "메시지 예약",
  "schedule.title": "메시지 예약",
  "schedule.quickHour": "1시간 후",
  "schedule.quickEvening": "오늘 저녁",
  "schedule.quickMorning": "내일 아침",
  "schedule.date": "날짜",
  "schedule.time": "시간",
  "schedule.note": "Parley는 앱을 닫아도 선택한 시간에 메시지를 보내요.",
  "schedule.typeFirst": "먼저 메시지를 입력한 뒤 예약하세요.",
  "schedule.booked": "{when}에 보낼 예정이에요.",
  "schedule.barTitle": "예약됨",
  "schedule.sendsAt": "{when} 전송",
  "schedule.hidden": "예약된 메시지",
  "schedule.sendNow": "지금 보내기",
  "schedule.cancel": "취소",
  "poll.question": "질문하기",
  "poll.option": "선택지 {n}",
  "poll.removeOption": "선택지 삭제",
  "poll.addOption": "선택지 추가",
  "poll.multiple": "여러 개 답변 허용",
  "voice.play": "음성 메시지 재생",
  "voice.pause": "음성 메시지 일시 정지",
  "voice.yours": "내 음성 메시지",
  "voice.transcript": "텍스트 변환",
  "voice.theirs": "음성 메시지",
  "voice.record": "음성 메시지 녹음",
  "voice.recording": "녹음 중…",
  "voice.cancel": "녹음 취소",
  "voice.send": "음성 메시지 보내기",
  "send.notSent": "보내지 않음",
  "send.retry": "다시 시도",
  "send.cancel": "업로드 취소",
  "send.progress": "보내는 중, {percent}",
  "voice.holdHint": "누르고 있으면 녹음, 손을 떼면 전송",
  "voice.slideCancel": "밀어서 취소",
  "voice.lockHint": "위로 밀어서 잠그기",
  "voice.stop": "멈추고 듣기",
  "voice.delete": "녹음 삭제",
  "voice.playRecording": "녹음 재생",
  "voice.pauseRecording": "녹음 일시 정지",
  "voice.locked": "녹음 중. 끝나면 보내세요.",
  "voice.cancelled": "녹음을 삭제했어요",
  "voice.level": "소리 크기",
  "mention.message": "{name}님에게 메시지",
  "mention.everyone": "그룹의 모든 사람",
  "mention.list": "멘션할 사람 선택",
  "composer.placeholder": "메시지",
  "composer.editPlaceholder": "메시지 수정",
  "composer.editing": "메시지 수정 중",
  "composer.emoji": "이모지와 스티커",
  "composer.attach": "첨부",
  "composer.closeAttach": "첨부 닫기",
  "composer.send": "보내기",
  "composer.saveEdit": "수정 저장",
  "composer.exited": "이 그룹에는 더 이상 메시지를 보낼 수 없어요.",
  "location.current": "현재 위치",
  "location.openMaps": "지도에서 열기",
  "location.liveUntil": "{time}까지 실시간",
  "location.updated": "{time}에 업데이트됨",
  "location.lastUpdated": "마지막 업데이트 {time}",
  "location.stop": "공유 중지",
  "location.share": "위치 공유",
  "location.blockedTitle": "위치 접근이 차단됐어요",
  "location.unavailableTitle": "내 위치를 가져올 수 없어요",
  "location.blockedBody": "이 브라우저가 Parley에 내 위치를 알려 주지 않고 있어요. 브라우저 설정에서 이 사이트의 위치를 허용한 뒤 다시 시도하세요.",
  "location.unavailableBody": "이 기기에서 위치를 확인하지 못했어요. 위치 기능이 켜져 있는지 확인한 뒤 다시 시도하세요.",
  "location.finding": "위치를 찾는 중…",
  "location.sendCurrent": "현재 위치 보내기",
  "location.accuracy": "{distance} 이내 정확도",
  "location.waiting": "위치를 기다리는 중",
  "location.shareLive": "실시간 위치 공유",
  "location.liveHint": "이 기기에서 Parley가 열려 있는 동안 약 15초마다 여기에서 업데이트돼요.",
  "location.liveFor": "실시간 위치를 공유할 시간",
  "emoji.smileys": "표정",
  "emoji.gestures": "손동작",
  "emoji.hearts": "하트",
  "emoji.food": "음식",
  "emoji.nature": "자연",
  "emoji.travel": "여행",
  "emoji.gifs": "GIF",
  "emoji.stickers": "스티커",
  "emoji.insert": "{emoji} 넣기",
  "emoji.tab": "이모지",
  "emoji.search": "이모지 검색",
  "emoji.recent": "최근 사용",
  "emoji.activities": "활동",
  "emoji.objects": "사물",
  "emoji.noResults": "“{query}”에 맞는 이모지가 없어요",
  "emoji.searchNote": "영어 이름으로 검색해요",
  "emoji.skinTone": "피부색",
  "emoji.tone0": "기본",
  "emoji.tone1": "밝은 피부",
  "emoji.tone2": "밝은 중간 피부",
  "emoji.tone3": "중간 피부",
  "emoji.tone4": "어두운 중간 피부",
  "emoji.tone5": "어두운 피부",
  "composer.keyboard": "키보드 표시",
  "gif.search": "GIF 검색",
  "gif.none": "GIF를 찾지 못했어요.",
  "gif.send": "이 GIF 보내기",
  "gif.powered": "GIPHY 제공",
  "contactSheet.title": "연락처 공유",
  "contactSheet.search": "이름, 사용자 이름 또는 번호로 검색",
  "contactSheet.contacts": "연락처",
  "contactSheet.noMatch": "아직 일치하는 사람이 없어요.",
  "contactSheet.empty": "누군가와 채팅하거나 통화하면 여기에 연락처가 나타나요.",
  "wallpaper.title": "채팅 테마",
  "wallpaper.applied": "{name} 적용됨",
  "wallpaper.chatOnly": "채팅 테마는 이 채팅에만 적용돼요.",
  "wallpaper.defaultHint": "자체 테마가 없는 채팅에 사용돼요.",
  "wallpaper.default": "기본",
  "wallpaper.paper": "종이",
  "wallpaper.dusk": "황혼",
  "wallpaper.ocean": "바다",
  "wallpaper.ember": "불씨",
  "wallpaper.moss": "이끼",
  "background.label": "배경 {name}",
  "disappearing.title": "자동 삭제 메시지",
  "disappearing.off": "끄기",
  "disappearing.offHint": "직접 삭제할 때까지 메시지가 남아요",
  "disappearing.dayHint": "메시지가 하루 뒤에 사라져요",
  "disappearing.weekHint": "메시지가 일주일 뒤에 사라져요",
  "disappearing.monthsHint": "메시지가 3개월 뒤에 사라져요",
  "disappearing.note": "새 메시지는 이 설정을 따라요. 기존 메시지에는 영향을 주지 않아요.",
  "disappearing.offToast": "자동 삭제 메시지를 껐어요",
  "disappearing.onToast": "메시지가 {length} 뒤에 사라져요",
  "info.sent": "보냄",
  "info.sending": "보내는 중",
  "info.delivered": "전달됨",
  "info.notDelivered": "아직 전달되지 않음",
  "info.read": "읽음",
  "info.notRead": "아직 읽지 않음",
  "info.sentToGroup_one": "이 그룹의 다른 사람 {count}명에게 보냈어요.",
  "info.sentToGroup_other": "이 그룹의 다른 사람 {count}명에게 보냈어요.",
  "info.sentToChannel_one": "이 채널의 다른 사람 {count}명에게 보냈어요.",
  "info.sentToChannel_other": "이 채널의 다른 사람 {count}명에게 보냈어요.",
  "preview.deletedYou": "내가 이 메시지를 삭제했어요",
  deleteOne: "메시지를 삭제할까요?",
  scrollDown: "최신 메시지로 이동",
  "messages": "메시지",
  newBelow_one: "새 메시지 {count}개",
  newBelow_other: "새 메시지 {count}개",
  "react.more": "더 많은 반응",
  "react.title": "반응",
  "react.all": "전체 {count}",
  "react.tapToRemove": "눌러서 제거",
  "react.summary_one": "반응 {count}개. 누가 반응했는지 보기",
  "react.summary_other": "반응 {count}개. 누가 반응했는지 보기",
  "voice.speed": "재생 속도 {speed}",
  "voice.position": "음성 메시지 위치",
  "doc.open": "{name} 열기",
  "poll.viewVotes": "투표 보기",
  "poll.noVotes": "투표 없음",
  "reply.label": "{name}님에게 답장: {text}",
  "reply.labelYou": "내 메시지에 대한 답장: {text}",
  "contact.saveName": "{name}님을 연락처에 저장",
  "pinned.of": "고정된 메시지 {index}/{total}",
  "pinned.all": "고정된 메시지",
  "pinned.until": "{when}까지 고정됨",
  "tray.remove": "이 사진 삭제",
  "tray.photo": "사진 {index}/{total}",
  "tray.previous": "이전 사진",
  "tray.next": "다음 사진",
  "tray.show": "사진 {index}/{total} 보기",
  "tray.add": "사진 추가",
  "tray.caption": "설명 추가",
  "contactSheet.unpick": "{name}님 제거",
  "contactSheet.send_one": "연락처 보내기",
  "contactSheet.send_other": "연락처 {count}개 보내기",
  "contactSheet.pick": "공유할 사람 선택",
  "schedule.actionAt": "{when}에 예약",
  "schedule.prevMonth": "이전 달",
  "schedule.nextMonth": "다음 달",
  "schedule.hour": "시",
  "schedule.minute": "분",
  "schedule.period": "오전 또는 오후",
  "info.noTime": "시간이 기록되지 않음",
  "msg.privately": "개인 메시지 보내기",
  "recordingVideoNames_one": "{names} 동영상 녹화 중",
  "recordingVideoNames_other": "{names} 동영상 녹화 중",
  "preview.videoNote": "동영상 메시지",
  "videoNote.record": "동영상 메시지 녹화",
  "videoNote.holdHint": "누르고 있으면 동영상 녹화, 손을 떼면 전송",
  "videoNote.switchToVideo": "동영상 메시지로 전환",
  "videoNote.switchToVoice": "음성 메시지로 전환",
  "videoNote.send": "동영상 메시지 보내기",
  "videoNote.flip": "카메라 전환",
  "videoNote.camera": "카메라 미리보기",
  "videoNote.time": "녹화 시간",
  "videoNote.locked": "동영상 메시지 녹화 중. 끝나면 보내세요.",
  "videoNote.hold": "동영상 메시지 녹화 중. 손을 떼면 전송돼요.",
  "videoNote.limitSent": "동영상 메시지는 최대 1분까지 녹화할 수 있어서 바로 보냈어요.",
  "videoNote.play": "동영상 메시지 재생",
  "videoNote.pause": "동영상 메시지 일시 정지",
  "videoNote.length": "동영상 메시지 · {length}",
  "videoNote.load": "동영상 메시지 불러오기",
  "videoNote.muted": "소리 없이 재생 중",
  "videoNote.yours": "내 동영상 메시지",
  "videoNote.theirs": "동영상 메시지",
  "intro.encrypted": "메시지와 통화는 종단간 암호화돼요. 이 채팅에 있는 사람만 읽거나 듣거나 공유할 수 있어요.",
  "intro.learnMore": "자세히 알아보기",
  "intro.encryptedGroup": "메시지와 통화는 종단간 암호화돼요. 이 그룹에 있는 사람만 읽거나 듣거나 공유할 수 있어요.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "아직 지나지 않은 시간을 선택하세요.",
  "wallpaper.doodles": "낙서",
  "wallpaper.sage": "세이지",
  "wallpaper.mint": "민트",
  "wallpaper.sky": "하늘",
  "wallpaper.iris": "아이리스",
  "wallpaper.lavender": "라벤더",
  "wallpaper.blush": "블러시",
  "wallpaper.peach": "피치",
  "wallpaper.butter": "버터",
  "sticker.search": "스티커 검색",
  "sticker.searchNote": "스티커 이름으로 검색해요",
  "sticker.noResults": "“{query}”에 맞는 스티커가 없어요",
  "sticker.sections": "스티커 팩",
  "sticker.recent": "최근 사용",
  "sticker.favourites": "즐겨찾기",
  "sticker.yours": "내 스티커",
  "sticker.create": "만들기",
  "sticker.createLabel": "사진으로 스티커 만들기",
  "sticker.sendNamed": "스티커 보내기: {name}",
  "sticker.addFavourite": "즐겨찾기에 추가",
  "sticker.removeFavourite": "즐겨찾기에서 삭제",
  "sticker.favourited": "즐겨찾는 스티커에 추가했어요",
  "sticker.unfavourited": "즐겨찾는 스티커에서 삭제했어요",
  "sticker.favouriteFailed": "이 기기에 스티커를 저장하지 못했어요.",
  "sticker.delete": "스티커 삭제",
  "sticker.deleted": "스티커를 삭제했어요",
  "sticker.credit": "애니메이션 스티커 제공: Google Noto Emoji, CC BY 4.0 라이선스",
  "stickerMaker.title": "새 스티커",
  "stickerMaker.preview": "스티커가 이렇게 보여요",
  "stickerMaker.hint": "사진을 드래그해서 위치를 정하세요. 손가락을 벌리거나 슬라이더로 확대/축소하세요.",
  "stickerMaker.zoom": "확대/축소",
  "stickerMaker.zoomIn": "확대",
  "stickerMaker.zoomOut": "축소",
  "stickerMaker.shape": "스티커 모양",
  "stickerMaker.rounded": "둥근 모양",
  "stickerMaker.cutOut": "인물 오려내기",
  "stickerMaker.cutting": "인물을 찾는 중…",
  "stickerMaker.noPerson": "이 사진에는 오려낼 사람이 없어 둥근 모양으로 유지돼요.",
  "stickerMaker.cutFailed": "이 기기에서는 인물 오려내기를 사용할 수 없어 둥근 모양으로 유지돼요.",
  "stickerMaker.outline": "흰색 테두리",
  "stickerMaker.send": "스티커 보내기",
  "sticker.sendPicture": "이 스티커 보내기",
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

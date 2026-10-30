import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const ko: Translation<typeof en> = {
  privacyButton: "상태 공개 범위",
  newText: "새 텍스트 업데이트",
  "mine.title": "내 상태",
  "mine.label_one": "내 상태, 업데이트 {count}개",
  "mine.label_other": "내 상태, 업데이트 {count}개",
  "mine.add": "내 상태: 상태 업데이트 추가",
  "mine.summary_one": "업데이트 {count}개 · {time}",
  "mine.summary_other": "업데이트 {count}개 · {time}",
  "mine.tapToAdd": "눌러서 상태 업데이트 추가",
  "mine.addMore": "내 상태에 추가",
  recent: "최근 업데이트",
  viewed: "본 업데이트",
  muted: "음소거한 업데이트",
  "empty.title": "연락처 사람들의 업데이트가 아직 없어요.",
  "empty.text": "생각, 사진 또는 짧은 동영상을 공유해 시작해 보세요.",
  mute: "업데이트 음소거",
  unmute: "업데이트 음소거 해제",
  mutedToast: "{name}님의 업데이트를 음소거했어요",
  unmutedToast: "{name}님의 업데이트 음소거를 해제했어요",
  newUpdate: "새 업데이트",
  "tile.photo": "사진 업데이트",
  "tile.video": "동영상 업데이트",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, 업데이트 {count}개",
  "tile.labelMany_other": "{name}: {what}, 업데이트 {count}개",
  "tile.more": "{name}님의 업데이트 더 보기",
  "audience.contacts": "내 연락처",
  "audience.except_one": "{count}명을 제외한 내 연락처",
  "audience.except_other": "{count}명을 제외한 내 연락처",
  "audience.only_one": "{count}명에게만",
  "audience.only_other": "{count}명에게만",
  "audience.noOne": "아직 아무도 없음",
  "audience.change": "바꾸기",
  "compose.videoType": "MP4, WebM 또는 QuickTime 동영상을 공유하세요.",
  "compose.videoSize": "동영상 업데이트는 최대 {size}까지 가능해요.",
  "compose.lengthUnknown": "이 동영상의 길이를 읽을 수 없었어요.",
  "compose.tooLong": "동영상 업데이트는 최대 {max}초까지 가능해요. 이 동영상은 {length}예요.",
  "compose.unreadable": "이 파일을 읽을 수 없었어요.",
  "compose.failed": "이 업데이트를 공유할 수 없었어요. 다시 시도해 주세요.",
  "compose.photoAlt": "공유할 사진",
  "compose.videoAlt": "공유할 동영상",
  "compose.captionPlaceholder": "캡션 추가",
  "compose.caption": "캡션",
  "compose.sharing": "공유하는 중…",
  "compose.shareVideo": "동영상 공유",
  "compose.sharePhoto": "사진 공유",
  "compose.placeholder": "상태를 입력하세요",
  "compose.textLabel": "상태 텍스트",
  "compose.share": "업데이트 공유",
  "compose.photoOrVideo": "사진 또는 동영상",
  "story.label": "{name}님의 업데이트",
  "story.reacted": "{name}님의 업데이트에 {emoji} 반응했어요",
  "story.replySent": "{name}님에게 답장을 보냈어요",
  "story.paused": "일시 정지됨",
  "story.play": "재생",
  "story.pause": "일시 정지",
  "story.mute": "음소거",
  "story.unmute": "음소거 해제",
  "story.delete": "업데이트 삭제",
  "story.close": "업데이트 닫기",
  "story.photoFrom": "{name}님의 사진",
  "story.videoFrom": "{name}님의 동영상",
  "story.playVideo": "동영상 재생",
  "story.previous": "이전 업데이트",
  "story.next": "다음 업데이트",
  "story.noViews": "아직 조회 없음",
  "story.views_one": "조회 {count}회",
  "story.views_other": "조회 {count}회",
  "story.reactions_one": "반응 {count}개",
  "story.reactions_other": "반응 {count}개",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "빠른 반응",
  "story.reactWith": "{emoji} 반응하기",
  "story.moreReactions": "더 많은 반응",
  "story.reactTo": "업데이트에 반응하기",
  "story.reactToMine": "업데이트에 반응하기 (회원님의 반응: {emoji})",
  "story.replyTo": "{name}님에게 답장",
  "story.replyLabel": "업데이트에 답장",
  "story.sendReply": "답장 보내기",
  "story.deleteTitle": "이 업데이트를 삭제할까요?",
  "story.deleteBody": "업데이트를 볼 수 있는 모든 사람에게서 바로 사라져요. 이미 보낸 답장은 각자의 채팅에 남아요.",
  "story.deleted": "업데이트를 삭제했어요",
  "viewers.title_one": "{count}명이 봤어요",
  "viewers.title_other": "{count}명이 봤어요",
  "viewers.views": "조회",
  "viewers.reactions": "반응",
  "viewers.none": "아직 아무도 이 업데이트를 보지 않았어요.",
  "viewers.reacted": "{emoji} 반응",
  "privacy.title": "상태",
  "privacy.question": "내 상태 업데이트를 볼 수 있는 사람",
  "privacy.contactsSub": "채팅했거나 통화한 모든 사람",
  "privacy.except": "내 연락처 중 제외할 사람…",
  "privacy.exceptSub": "{who}에게 숨김",
  "privacy.exceptEmpty": "업데이트를 보지 않을 사람을 고르세요",
  "privacy.only": "다음 사람에게만 공유…",
  "privacy.onlySub": "{who}에게 공유됨",
  "privacy.onlyEmpty": "업데이트를 볼 사람을 고르세요",
  "privacy.people_one": "{count}명",
  "privacy.people_other": "{count}명",
  "privacy.sharedAll": "모든 연락처에 상태를 공유해요",
  "privacy.hiddenFrom": "{who}에게 상태를 숨겨요",
  "privacy.sharedOnly": "{who}에게만 상태를 공유해요",
  "privacy.sharedNone": "아무에게도 상태를 공유하지 않아요",
  "privacy.note": "변경 사항은 이미 공유한 업데이트에도 적용돼요. 제외된 사람은 바로 볼 수 없게 돼요.",
  "privacy.exceptAll": "모든 연락처가 업데이트를 볼 수 있어요",
  "privacy.exceptCount_one": "{count}명은 업데이트를 볼 수 없어요",
  "privacy.exceptCount_other": "{count}명은 업데이트를 볼 수 없어요",
  "privacy.onlyNone": "아무도 업데이트를 볼 수 없어요",
  "privacy.onlyCount_one": "{count}명이 업데이트를 볼 수 있어요",
  "privacy.onlyCount_other": "{count}명이 업데이트를 볼 수 있어요",
  "privacy.hideFrom": "다음 사람에게 상태 숨기기…",
  "privacy.shareWith": "다음 사람과 상태 공유하기…",
  "privacy.search": "연락처 검색",
  "privacy.loading": "연락처를 불러오는 중…",
  "privacy.noContacts": "아직 연락처가 없어요. 채팅이나 그룹을 함께하거나 통화하면 연락처가 돼요.",
  "privacy.noMatch": "일치하는 연락처가 없어요.",
  "mine.sending": "보내는 중… {percent}",
  "mine.failed": "보내지 못했어요. 눌러서 다시 시도하세요",
  "mine.retryLabel": "내 상태: 업데이트를 보내지 못했어요. 다시 시도하세요",
  "mine.discard": "보내지 못한 업데이트 버리기",
  "time.justNow": "방금",
  "time.dayAt": "{day} {time}",
  "compose.close": "공유하지 않고 닫기",
  "compose.emoji": "이모지",
  "compose.font": "글꼴: {name}",
  "compose.backgrounds": "배경",
  "compose.audience": "볼 수 있는 사람: {audience}",
  "compose.tooLongTitle": "이 동영상은 {length}예요",
  "compose.tooLongText": "동영상 업데이트는 최대 {max}초까지 가능해요. 더 짧은 클립을 고르세요.",
  "compose.chooseAnother": "다른 동영상 고르기",
  "font.sans": "기본",
  "font.serif": "세리프",
  "font.hand": "손글씨",
  "font.condensed": "좁은 글꼴",
  "font.mono": "타자기",
  "story.more": "더 많은 옵션",
  "story.message": "{name}님에게 메시지",
  "bg.teal": "청록색",
  "bg.green": "초록색",
  "bg.blue": "파란색",
  "bg.indigo": "남색",
  "bg.violet": "보라색",
  "bg.magenta": "자홍색",
  "bg.rose": "장미색",
  "bg.coral": "코랄",
  "bg.orange": "주황색",
  "bg.amber": "호박색",
  "bg.slate": "슬레이트",
  "bg.midnight": "미드나이트",
  "bg.cream": "크림색",
  "story.collageFrom_one": "Collage of {count} photo from {name}", // en
  "story.collageFrom_other": "Collage of {count} photos from {name}", // en
  "tile.voice": "voice update", // en
  "tile.collage": "collage update", // en
  "compose.removeLink": "Remove the link’s preview", // en
  "compose.videoSmaller": "About {size} once made smaller", // en
  "mention.list": "People to mention", // en
  "mention.add": "Mention someone", // en
  "mention.you": "Mentioned you", // en
  "mention.alert": "{name} mentioned you in their status", // en
  "mention.alertBody": "Status update", // en
  "reshare.from": "Reshared from {name}", // en
  "reshare.button": "Reshare", // en
  "reshare.failed": "That update couldn’t be opened to reshare.", // en
  "reshare.gone": "That update isn’t available any more.", // en
  "sticker.add": "Add a question or poll", // en
  "sticker.title": "Add a sticker", // en
  "sticker.editTitle": "Change the sticker", // en
  "sticker.remove": "Remove the sticker", // en
  "sticker.kind": "Sticker", // en
  "sticker.question": "Question", // en
  "sticker.poll": "Poll", // en
  "sticker.questionDefault": "Ask me anything", // en
  "sticker.questionLabel": "Your question", // en
  "sticker.questionNote": "Answers come to you as private replies in your chats. Nobody else sees them.", // en
  "sticker.pollQuestion": "Ask a question", // en
  "sticker.pollNote": "Only you see the results and who voted for what. Votes are end-to-end encrypted.", // en
  "sticker.answerPlaceholder": "Type something…", // en
  "sticker.answerLabel": "Answer {name}’s question", // en
  "sticker.answerSend": "Send answer", // en
  "sticker.answerSent": "Sent to {name}", // en
  "sticker.answersToChats": "Answers come to your chats", // en
  "sticker.votes_one": "{count} vote", // en
  "sticker.votes_other": "{count} votes", // en
  "sticker.votesFor_one": "{count} vote", // en
  "sticker.votesFor_other": "{count} votes", // en
  "sticker.noVotes": "No votes yet", // en
  "sticker.onlyOwner": "Only {name} sees the results", // en
  "sticker.results": "Poll results", // en
  "sticker.votersFor": "Who voted for {option}", // en
  "sticker.voted": "You voted for {option}", // en
  "voice.title": "New voice update", // en
  "voice.record": "Record a voice update", // en
  "voice.prompt": "Say something", // en
  "voice.hint": "Up to {max} seconds", // en
  "voice.start": "Start recording", // en
  "voice.stop": "Stop recording", // en
  "voice.recording": "Recording…", // en
  "voice.ready": "Listen back, then share", // en
  "voice.again": "Record again", // en
  "voice.play": "Play", // en
  "voice.pause": "Pause", // en
  "voice.share": "Share voice update", // en
  "collage.open": "Make a collage", // en
  "collage.title": "New collage", // en
  "collage.layouts": "Layouts", // en
  "collage.layout.2-cols": "Side by side", // en
  "collage.layout.2-rows": "One above the other", // en
  "collage.layout.3-top": "One big, two below", // en
  "collage.layout.3-rows": "Three rows", // en
  "collage.layout.3-side": "One tall, two beside it", // en
  "collage.layout.4-grid": "Grid of four", // en
  "collage.layout.4-top": "One big, three below", // en
  "collage.layout.4-rows": "Four rows", // en
  "collage.layout.5-split": "Two above, three below", // en
  "collage.layout.5-top": "One big, four below", // en
  "collage.layout.6-grid": "Two across, three down", // en
  "collage.layout.6-tall": "Three across, two down", // en
  "collage.photo": "Photo {n} of {count}", // en
  "collage.swap": "Swap with the next photo", // en
  "collage.remove": "Take this photo out", // en
  "collage.add": "Add photos", // en
  "collage.share": "Share collage", // en
  "collage.tooMany": "A collage can have up to {max} photos.", // en
  "collage.needTwo": "Pick {min} to {max} photos for a collage.", // en
  "sticker.onlyYou": "Only you will see the results", // en
  "strip.yourStory": "내 스토리",
  "empty.addStory": "스토리 추가",
  "story.replyPill": "메시지 보내기",
  "story.seenBy": "조회한 사람",
  "compose.tools": "스토리 도구",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const ko: Translation<typeof en> = {
  "invite.title": "링크로 초대",
  "invite.subtitle": "링크가 있는 누구나 참여할 수 있어요",
  "invite.body": "이 링크가 있는 누구나 추가 요청 없이 {name} 그룹에 참여할 수 있어요. 이전 링크를 더 이상 사용하지 않으려면 링크를 새로 만드세요.",
  "invite.copy": "링크 복사",
  "invite.copied": "링크를 복사했어요",
  "invite.shareText": "Parley에서 {name} 그룹에 참여하세요",
  "invite.reset": "링크 새로 만들기",
  "invite.resetDone": "새 링크를 만들었어요. 이전 링크는 더 이상 작동하지 않아요.",
  "invite.message": "제 Parley 그룹 “{name}”에 참여하려면 이 링크를 눌러 주세요: {url}",
  "invite.linkMessage": "제 Parley 그룹에 참여하려면 이 링크를 눌러 주세요: {url}",
  "join.invalidTitle": "이 초대 링크는 더 이상 유효하지 않아요",
  "join.invalidText": "그룹의 다른 멤버에게 새 링크를 요청해 주세요.",
  "join.members_one": "멤버 {count}명",
  "join.members_other": "멤버 {count}명",
  "join.already": "이미 이 그룹에 있어요.",
  "join.note": "이름으로 참여하므로 그룹 멤버들이 회원님이 들어온 것을 볼 수 있어요.",
  "join.open": "그룹 열기",
  "join.joining": "참여하는 중…",
  "join.join": "그룹 참여하기",
  "join.request": "참여 요청하기",
  "join.requestNote": "이 그룹은 새 멤버를 승인해서 받아요. 관리자가 참여를 허용할지 결정해요.",
  "join.requested": "요청을 보냈어요. 관리자가 확인할 거예요.",
  "join.requestedNote": "관리자가 승인하면 참여할 수 있어요. 이 페이지는 닫으셔도 돼요.",
  "community.title": "커뮤니티",
  "community.new": "새 커뮤니티",
  "community.name": "커뮤니티 이름",
  "community.about": "어떤 커뮤니티인가요? (선택)",
  "community.description": "설명",
  "community.note": "회원님이 관리자가 돼요. 공지 채널에는 관리자만 글을 올릴 수 있어요.",
  "community.create": "커뮤니티 만들기",
  "community.ready": "{name} 커뮤니티가 준비됐어요",
  "community.yours": "내 커뮤니티",
  "community.noDescription": "설명이 없어요",
  "community.discover": "둘러보기",
  "community.members_one": "멤버 {count}명",
  "community.members_other": "멤버 {count}명",
  "community.joinButton": "참여",
  "community.joined": "{name} 커뮤니티에 참여했어요",
  "community.empty": "아직 커뮤니티가 없어요. 여러 그룹을 묶는 커뮤니티를 공지 채널과 함께 만들어 보세요.",
  "community.notFound": "커뮤니티를 찾을 수 없어요.",
  "community.heading": "커뮤니티",
  "community.groups_one": "그룹 {count}개",
  "community.groups_other": "그룹 {count}개",
  "community.groupsTitle": "그룹",
  "community.announcements": "공지 · 관리자만 글 작성",
  "community.tapToJoin_one": "멤버 {count}명 · 눌러서 참여",
  "community.tapToJoin_other": "멤버 {count}명 · 눌러서 참여",
  "community.noGroups": "아직 그룹이 없어요.",
  "community.newGroup": "이 커뮤니티에 새 그룹",
  "community.leaveConfirm": "{name} 커뮤니티를 나갈까요? 이 커뮤니티의 그룹에서도 나가게 돼요.",
  "community.keep": "유지",
  "community.leave": "나가기",
  "community.leaveTitle": "커뮤니티 나가기",
  "community.join": "커뮤니티 참여하기",
  "admin.nameRequired": "그룹에는 이름이 필요해요.",
  "admin.editInfo": "그룹 정보 수정",
  "admin.editInfoText": "그룹 이름, 설명, 사진을 바꿀 수 있어요.",
  "admin.send": "메시지 보내기",
  "admin.sendText": "그룹에 메시지를 쓸 수 있어요. 모든 멤버는 계속 읽을 수 있어요.",
  "admin.addMembers": "멤버 추가",
  "admin.addMembersText": "사람을 추가하고 그룹 초대 링크를 공유할 수 있어요.",
  "admin.everyone": "모든 멤버",
  "admin.onlyAdmins": "관리자만",
  "admin.note": "관리자는 언제나 이 모든 작업을 할 수 있어요. 변경 사항은 모든 멤버에게 그룹에 표시돼요.",
  "summary.none": "모든 멤버가 정보 수정, 메시지 전송, 멤버 추가를 할 수 있어요",
  "summary.e": "정보 수정은 관리자만 할 수 있어요",
  "summary.s": "메시지 전송은 관리자만 할 수 있어요",
  "summary.a": "멤버 추가는 관리자만 할 수 있어요",
  "summary.es": "정보 수정과 메시지 전송은 관리자만 할 수 있어요",
  "summary.ea": "정보 수정과 멤버 추가는 관리자만 할 수 있어요",
  "summary.sa": "메시지 전송과 멤버 추가는 관리자만 할 수 있어요",
  "summary.esa": "정보 수정, 메시지 전송, 멤버 추가는 관리자만 할 수 있어요",
  "refused.titleOne": "{name}님을 추가하지 못했어요",
  "refused.titleMany_one": "{count}명을 추가하지 못했어요",
  "refused.titleMany_other": "{count}명을 추가하지 못했어요",
  "refused.list": "추가하지 못한 사람",
  "refused.text_one": "{names}은(는) 개인정보 설정 때문에 추가할 수 없어요.",
  "refused.text_other": "{names}은(는) 개인정보 설정 때문에 추가할 수 없어요.",
  "refused.invite": "대신 참여할 수 있는 개인 링크를 보낼 수 있어요.",
  "refused.notNow": "나중에",
  "refused.sending": "보내는 중…",
  "refused.send": "초대 링크 보내기",
  "refused.sent": "초대 링크를 보냈어요",
  "refused.sentTo_one": "{count}명에게 초대 링크를 보냈어요",
  "refused.sentTo_other": "{count}명에게 초대 링크를 보냈어요",
  "refused.ok": "OK",
  "broadcast.recipients_one": "받는 사람 {count}명",
  "broadcast.recipients_other": "받는 사람 {count}명",
  "broadcast.separator": ", ",
  "broadcast.namesMore": "{names} 외 {count}명",
  "broadcast.chosen": "선택됨",
  "broadcast.remove": "{name} 제거",
  "broadcast.search": "연락처 검색",
  "broadcast.loading": "연락처를 불러오는 중…",
  "broadcast.noMatch": "“{query}”에 맞는 연락처가 없어요.",
  "broadcast.pickedOf": "{max}명 중 {count}명 선택됨",
  "broadcast.noContacts": "아직 연락처가 없어요",
  "broadcast.noContactsText": "채팅하거나, 그룹을 함께하거나, 통화한 사람은 연락처가 돼요. 연락처가 생기면 그 사람들에게 방송할 수 있어요.",
  "broadcast.intro": "받는 사람마다 회원님과의 개별 채팅으로 메시지가 전달돼요. 목록에 누가 있는지는 아무도 볼 수 없고, 답장은 회원님에게만 와요.",
  "broadcast.listName": "목록 이름",
  "broadcast.recipientsHeading": "받는 사람 · {count}",
  "broadcast.create": "브로드캐스트 목록 만들기",
  "broadcast.editRecipients": "받는 사람 편집",
  "broadcast.countOf": "{count}/{max}",
  "broadcast.updated": "받는 사람을 업데이트했어요",
  "broadcast.deleteTitle": "“{name}”을(를) 삭제할까요?",
  "broadcast.deleteBody": "목록과 그 대화가 삭제돼요. 이미 보낸 메시지는 받은 사람마다 회원님과의 채팅에 그대로 남아요.",
  "broadcast.deleteList": "목록 삭제",
  "broadcast.deleted": "브로드캐스트 목록을 삭제했어요",
  "broadcast.gone": "이 브로드캐스트 목록은 더 이상 없어요",
  "broadcast.goneText": "이 브로드캐스트 목록은 더 이상 없어요.",
  "broadcast.kinds": "브로드캐스트 목록으로는 텍스트, 사진, 음성 메시지를 보낼 수 있어요.",
  "broadcast.noViewOnce": "한 번만 보기 사진은 브로드캐스트 목록으로 보낼 수 없어요.",
  "broadcast.info": "브로드캐스트 목록 정보",
  "broadcast.rename": "목록 이름 바꾸기",
  "broadcast.delete": "브로드캐스트 목록 삭제",
  "broadcast.label": "브로드캐스트 목록 {name}",
  "broadcast.sendingTo": "{recipients}에게 보내고 있어요. 받는 사람마다 회원님과의 개별 채팅으로 메시지를 받고, 목록의 다른 사람은 볼 수 없어요.",
  "broadcast.emptyTitle": "아직 보낸 메시지가 없어요",
  "broadcast.emptyText": "아래에 입력해서 이 목록의 모든 사람에게 메시지, 사진 또는 음성 메시지를 한 번에 보내세요.",
  "broadcast.readBy": "읽은 사람",
  "broadcast.deliveredTo": "전달된 사람",
  "broadcast.notDelivered": "아직 전달되지 않았어요",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "{recipients}에게 보내는 중…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "목록으로 돌아가기",
  "broadcast.subtitle": "브로드캐스트 목록 · {recipients}",
  "broadcast.created": "{when} 만들어짐",
  "broadcast.infoNote": "이 목록의 메시지는 받는 사람마다 회원님과의 개별 채팅으로 전달돼요. 목록의 다른 사람은 볼 수 없고, 답장은 회원님에게만 와요.",
  "broadcast.lists": "브로드캐스트 목록",
  "broadcast.newList": "새 목록",
  "invite.qr": "{name} 그룹에 참여하는 QR 코드",
  "invite.scan": "휴대폰 카메라로 스캔해 {name} 그룹에 참여하세요.",
  "invite.sendTitle": "초대장 보내기",
  "invite.sent": "{chat}에 초대장을 보냈어요",
  "safety.subtitle": "Someone outside your contacts added you to this group", // en
  "safety.about": "About this group", // en
  "safety.addedBy": "{name} added you", // en
  "safety.notContact": "Not in your contacts", // en
  "safety.members_one": "{count} member", // en
  "safety.members_other": "{count} members", // en
  "safety.contactsIn_one": "{names} from your contacts is in it", // en
  "safety.contactsIn_other": "{count} of your contacts are in it, including {names}", // en
  "safety.noContacts": "None of your contacts are in it", // en
  "safety.made": "Made {when}", // en
  "safety.madeOn": "Made on {date}", // en
  "safety.community": "Part of the {name} community", // en
  "safety.warning": "Scammers add people to groups to share fake job offers, investment tips and links. If you don’t know who added you, leave without opening it.", // en
  "safety.exit": "Exit group", // en
  "safety.stay": "Stay", // en
  "safety.quiet": "Its messages stay hidden and it makes no sound until you choose.", // en
  "safety.left": "You left the group", // en
  "admin.tags": "Set member tags", // en
  "admin.tagsText": "Everyone: each member sets their own tag, and admins can set anyone’s. Only admins: only admins set tags.", // en
  "tags.yours": "Your member tag", // en
  "tags.addHint": "A short label beside your name here, like “Treasurer”", // en
  "tags.label": "Member tag", // en
  "tags.hint": "Everyone in the group sees it beside the name, on messages and in the member list. It’s sealed with the group’s key, as the group’s name is. Leave it empty to remove it.", // en
  "tags.forName": "{name}’s member tag", // en
  "tags.set": "Set member tag", // en
  "tags.edit": "Edit member tag", // en
  "tags.clear": "Remove member tag", // en
  "tags.saved": "Member tag saved", // en
  "tags.cleared": "Member tag removed", // en
  "tags.noKey": "This device can’t read this group’s key yet, so tags can’t be set from here.", // en
  "share.title": "Add {name}?", // en
  "share.lead": "{name} will be added to {group}.", // en
  "share.history": "Share recent messages", // en
  "share.none": "Don’t share", // en
  "share.day": "Last 24 hours", // en
  "share.week": "Last 7 days", // en
  "share.hundred": "Last 100 messages", // en
  "share.messages_one": "{count} message", // en
  "share.messages_other": "{count} messages", // en
  "share.countNone": "None", // en
  "share.note": "They’re shared from this device and sealed for {name}’s devices only: Parley’s server can’t read them. The group sees that you shared recent messages.", // en
  "share.add": "Add", // en
  "share.addShare": "Add and share", // en
  "share.done_one": "Added {name} and shared {count} recent message", // en
  "share.done_other": "Added {name} and shared {count} recent messages", // en
  "share.failed": "{name} was added, but the recent messages couldn’t be shared.", // en
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ko: Translation<typeof en> = {
  gone: "이 그룹은 더 이상 채팅 목록에 없어요.",
  nothingHere: "이 그룹에서 진행 중인 통화가 없어요",
  "end.timeout": "응답이 없어요",
  "end.permission": "참여하려면 마이크와 카메라를 허용해 주세요",
  "end.revoked": "통화 링크가 취소되었어요",
  "end.expired": "통화 링크가 만료되었어요",
  "banner.label": "그룹 통화 참여",
  "banner.title": "그룹 통화 진행 중",
  "banner.count_one": "통화 중인 사람 {count}명",
  "banner.count_other": "통화 중인 사람 {count}명",
  "banner.join": "참여",
  "mini.label": "진행 중인 그룹 통화",
  "mini.return": "{name} 그룹 통화로 돌아가기",
  "incoming.label": "걸려 온 그룹 통화",
  "incoming.voice": "걸려 온 그룹 음성 통화",
  "incoming.video": "걸려 온 그룹 영상 통화",
  "incoming.from": "{name}님이 통화를 시작했어요",
  "end.lobbyClosed": "입장이 수락되기 전에 통화가 끝났어요",
  "end.removed": "{name}님이 회원님을 통화에서 내보냈어요",
  "end.transferred": "다른 기기에서 이 통화에 참여했어요",
};

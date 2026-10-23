import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const zhTW: Translation<typeof en> = {
  "invite.title": "透過連結邀請",
  "invite.subtitle": "任何有連結的人都可以加入",
  "invite.body": "任何有這個連結的人都可以直接加入 {name}，不需等待被加入。重設連結後，舊連結就會失效。",
  "invite.copy": "複製連結",
  "invite.copied": "已複製連結",
  "invite.shareText": "在 Parley 上加入 {name}",
  "invite.reset": "重設連結",
  "invite.resetDone": "已建立新連結。舊連結已無法使用。",
  "invite.message": "請點選此連結，加入我在 Parley 上的群組「{name}」：{url}",
  "invite.linkMessage": "請點選此連結，加入我在 Parley 上的群組：{url}",
  "join.invalidTitle": "這個邀請連結已失效",
  "join.invalidText": "請向群組成員索取新的連結。",
  "join.members_one": "{count} 位成員",
  "join.members_other": "{count} 位成員",
  "join.already": "你已經在這個群組中了。",
  "join.note": "你會以自己的名字加入，讓群組知道你已經在這裡。",
  "join.open": "開啟群組",
  "join.joining": "加入中…",
  "join.join": "加入群組",
  "join.request": "申請加入",
  "join.requestNote": "這個群組會審核新成員。管理員會決定是否讓你加入。",
  "join.requested": "已送出申請。管理員會進行審核。",
  "join.requestedNote": "管理員核准後，你就能加入。你可以關閉此頁面。",
  "community.title": "社群",
  "community.new": "新增社群",
  "community.name": "社群名稱",
  "community.about": "主要是關於什麼的？（選填）",
  "community.description": "說明",
  "community.note": "你會成為此社群的管理員。只有管理員可以在公告頻道發文。",
  "community.create": "建立社群",
  "community.ready": "{name} 已準備就緒",
  "community.yours": "你的社群",
  "community.noDescription": "沒有說明",
  "community.discover": "探索",
  "community.members_one": "{count} 位成員",
  "community.members_other": "{count} 位成員",
  "community.joinButton": "加入",
  "community.joined": "已加入 {name}",
  "community.empty": "還沒有社群。建立一個社群，把多個群組放在一起，並設置公告頻道。",
  "community.notFound": "找不到此社群。",
  "community.heading": "社群",
  "community.groups_one": "{count} 個群組",
  "community.groups_other": "{count} 個群組",
  "community.groupsTitle": "群組",
  "community.announcements": "公告 · 只有管理員可以發文",
  "community.tapToJoin_one": "{count} 位成員 · 點選即可加入",
  "community.tapToJoin_other": "{count} 位成員 · 點選即可加入",
  "community.noGroups": "還沒有群組。",
  "community.newGroup": "在此社群中新增群組",
  "community.leaveConfirm": "要離開 {name} 嗎？你也會退出它的群組。",
  "community.keep": "保留",
  "community.leave": "離開",
  "community.leaveTitle": "離開社群",
  "community.join": "加入社群",
  "admin.nameRequired": "群組需要一個名稱。",
  "admin.editInfo": "編輯群組資訊",
  "admin.editInfoText": "變更群組的名稱、說明和照片。",
  "admin.send": "傳送訊息",
  "admin.sendText": "在群組中發言。所有人仍可閱讀。",
  "admin.addMembers": "新增成員",
  "admin.addMembersText": "新增成員，並分享群組的邀請連結。",
  "admin.everyone": "所有人",
  "admin.onlyAdmins": "只有管理員",
  "admin.note": "管理員一律可以執行以上所有操作。變更會對所有成員顯示在群組中。",
  "summary.none": "所有人都可以編輯資訊、傳送訊息和新增成員",
  "summary.e": "只有管理員可以編輯資訊",
  "summary.s": "只有管理員可以傳送訊息",
  "summary.a": "只有管理員可以新增成員",
  "summary.es": "只有管理員可以編輯資訊和傳送訊息",
  "summary.ea": "只有管理員可以編輯資訊和新增成員",
  "summary.sa": "只有管理員可以傳送訊息和新增成員",
  "summary.esa": "只有管理員可以編輯資訊、傳送訊息和新增成員",
  "refused.titleOne": "無法加入 {name}",
  "refused.titleMany_one": "無法加入 {count} 位成員",
  "refused.titleMany_other": "無法加入 {count} 位成員",
  "refused.list": "無法加入的成員",
  "refused.text_one": "因為隱私設定，無法加入 {names}。",
  "refused.text_other": "因為隱私設定，無法加入 {names}。",
  "refused.invite": "你可以改為傳送私人連結，邀請他們加入。",
  "refused.notNow": "暫時不要",
  "refused.sending": "傳送中…",
  "refused.send": "傳送邀請連結",
  "refused.sent": "已傳送邀請連結",
  "refused.sentTo_one": "已將邀請連結傳送給 {count} 位成員",
  "refused.sentTo_other": "已將邀請連結傳送給 {count} 位成員",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} 位收件人",
  "broadcast.recipients_other": "{count} 位收件人",
  "broadcast.separator": "、",
  "broadcast.namesMore": "{names} 等 {count} 位",
  "broadcast.chosen": "已選取",
  "broadcast.remove": "移除 {name}",
  "broadcast.search": "搜尋你的聯絡人",
  "broadcast.loading": "正在載入你的聯絡人…",
  "broadcast.noMatch": "沒有符合「{query}」的聯絡人。",
  "broadcast.pickedOf": "已選取 {count}/{max}",
  "broadcast.noContacts": "還沒有聯絡人",
  "broadcast.noContactsText": "與你聊天、與你同在一個群組，或與你通話過的人，都會是你的聯絡人。有了聯絡人後，就能傳送廣播給他們。",
  "broadcast.intro": "每位收件人都會在自己與你的聊天中收到你的訊息。其他人看不到名單上還有誰，回覆也只會傳給你。",
  "broadcast.listName": "清單名稱",
  "broadcast.recipientsHeading": "收件人 · {count}",
  "broadcast.create": "建立廣播清單",
  "broadcast.editRecipients": "編輯收件人",
  "broadcast.countOf": "{count}/{max}",
  "broadcast.updated": "已更新收件人",
  "broadcast.deleteTitle": "要刪除「{name}」嗎？",
  "broadcast.deleteBody": "清單和它的對話串都會被移除。已經傳送的訊息會保留在每位收件人與你的聊天中。",
  "broadcast.deleteList": "刪除清單",
  "broadcast.deleted": "已刪除廣播清單",
  "broadcast.gone": "這個廣播清單已不存在",
  "broadcast.goneText": "這個廣播清單已不存在。",
  "broadcast.kinds": "廣播清單可以傳送文字、照片和語音訊息。",
  "broadcast.noViewOnce": "「僅限瀏覽一次」的照片無法傳送到廣播清單。",
  "broadcast.info": "廣播清單資訊",
  "broadcast.rename": "重新命名清單",
  "broadcast.delete": "刪除廣播清單",
  "broadcast.label": "廣播清單 {name}",
  "broadcast.sendingTo": "你正在傳送給 {recipients}。每位收件人都會在自己與你的聊天中收到你的訊息，其他人看不到名單上還有誰。",
  "broadcast.emptyTitle": "還沒有傳送任何內容",
  "broadcast.emptyText": "在下方輸入，即可一次將訊息、照片或語音訊息傳送給此清單中的所有人。",
  "broadcast.readBy": "已讀者",
  "broadcast.deliveredTo": "已送達對象",
  "broadcast.notDelivered": "尚未送達",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "正在傳送給 {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "返回清單",
  "broadcast.subtitle": "廣播清單 · {recipients}",
  "broadcast.created": "建立於 {when}",
  "broadcast.infoNote": "傳送到此清單的訊息，會分別出現在每位收件人與你的聊天中。其他人看不到名單上還有誰，回覆也只會傳給你。",
  "broadcast.lists": "廣播清單",
  "broadcast.newList": "新增清單",
  "invite.qr": "用來加入 {name} 的 QR Code",
  "invite.scan": "用手機相機掃描，即可加入 {name}。",
  "invite.sendTitle": "將邀請傳送給…",
  "invite.sent": "已將邀請傳送至 {chat}",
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

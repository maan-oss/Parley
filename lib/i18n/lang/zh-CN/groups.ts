import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const zhCN: Translation<typeof en> = {
  "invite.title": "通过链接邀请",
  "invite.subtitle": "拥有链接的人都可以加入",
  "invite.body": "任何拥有此链接的人都可以无需等待添加，直接加入 {name}。重置链接后，旧链接将失效。",
  "invite.copy": "复制链接",
  "invite.copied": "链接已复制",
  "invite.shareText": "在 Parley 上加入 {name}",
  "invite.reset": "重置链接",
  "invite.resetDone": "已生成新链接。旧链接已失效。",
  "invite.message": "点击此链接加入我的 Parley 群组“{name}”：{url}",
  "invite.linkMessage": "点击此链接加入我的 Parley 群组：{url}",
  "join.invalidTitle": "此邀请链接已失效",
  "join.invalidText": "请向群组中的成员索取新的链接。",
  "join.members_one": "{count} 位成员",
  "join.members_other": "{count} 位成员",
  "join.already": "你已在此群组中。",
  "join.note": "你将以你的名字加入，群组成员可以看到你已加入。",
  "join.open": "打开群组",
  "join.joining": "正在加入…",
  "join.join": "加入群组",
  "join.request": "申请加入",
  "join.requestNote": "此群组需要审核新成员。管理员将决定是否允许你加入。",
  "join.requested": "申请已发送。管理员将进行审核。",
  "join.requestedNote": "管理员批准后，你即可加入。你可以关闭此页面。",
  "community.title": "社区",
  "community.new": "新建社区",
  "community.name": "社区名称",
  "community.about": "社区主题是什么？（可选）",
  "community.description": "描述",
  "community.note": "你将成为该社区的管理员。只有管理员可以在其公告频道中发布内容。",
  "community.create": "创建社区",
  "community.ready": "{name} 已就绪",
  "community.yours": "你的社区",
  "community.noDescription": "暂无描述",
  "community.discover": "发现",
  "community.members_one": "{count} 位成员",
  "community.members_other": "{count} 位成员",
  "community.joinButton": "加入",
  "community.joined": "已加入 {name}",
  "community.empty": "还没有社区。可以创建一个包含多个群组和公告频道的社区。",
  "community.notFound": "未找到该社区。",
  "community.heading": "社区",
  "community.groups_one": "{count} 个群组",
  "community.groups_other": "{count} 个群组",
  "community.groupsTitle": "群组",
  "community.announcements": "公告 · 仅管理员可以发布",
  "community.tapToJoin_one": "{count} 位成员 · 点击加入",
  "community.tapToJoin_other": "{count} 位成员 · 点击加入",
  "community.noGroups": "还没有群组。",
  "community.newGroup": "在此社区中新建群组",
  "community.leaveConfirm": "退出 {name}？你也将退出其中的群组。",
  "community.keep": "保留",
  "community.leave": "退出",
  "community.leaveTitle": "退出社区",
  "community.join": "加入社区",
  "admin.nameRequired": "群组需要一个名称。",
  "admin.editInfo": "编辑群组信息",
  "admin.editInfoText": "更改群组的名称、描述和照片。",
  "admin.send": "发送消息",
  "admin.sendText": "在群组中发言。所有人仍可阅读。",
  "admin.addMembers": "添加成员",
  "admin.addMembersText": "添加用户，并分享群组的邀请链接。",
  "admin.everyone": "所有人",
  "admin.onlyAdmins": "仅管理员",
  "admin.note": "管理员始终可以执行以上所有操作。更改会在群组中向所有人显示。",
  "summary.none": "所有人都可以编辑信息、发送消息和添加成员",
  "summary.e": "仅管理员可以编辑信息",
  "summary.s": "仅管理员可以发送消息",
  "summary.a": "仅管理员可以添加成员",
  "summary.es": "仅管理员可以编辑信息和发送消息",
  "summary.ea": "仅管理员可以编辑信息和添加成员",
  "summary.sa": "仅管理员可以发送消息和添加成员",
  "summary.esa": "仅管理员可以编辑信息、发送消息和添加成员",
  "refused.titleOne": "无法添加 {name}",
  "refused.titleMany_one": "无法添加 {count} 位用户",
  "refused.titleMany_other": "无法添加 {count} 位用户",
  "refused.list": "无法添加的用户",
  "refused.text_one": "由于隐私设置，无法添加 {names}。",
  "refused.text_other": "由于隐私设置，无法添加 {names}。",
  "refused.invite": "你可以改为发送私人链接，邀请他们加入。",
  "refused.notNow": "暂不",
  "refused.sending": "正在发送…",
  "refused.send": "发送邀请链接",
  "refused.sent": "邀请链接已发送",
  "refused.sentTo_one": "已向 {count} 位用户发送邀请链接",
  "refused.sentTo_other": "已向 {count} 位用户发送邀请链接",
  "refused.ok": "OK",
  "broadcast.recipients_one": "{count} 位收件人",
  "broadcast.recipients_other": "{count} 位收件人",
  "broadcast.separator": "、",
  "broadcast.namesMore": "{names} 等 {count} 人",
  "broadcast.chosen": "已选",
  "broadcast.remove": "移除 {name}",
  "broadcast.search": "搜索你的联系人",
  "broadcast.loading": "正在加载你的联系人…",
  "broadcast.noMatch": "没有与“{query}”匹配的联系人。",
  "broadcast.pickedOf": "已选择 {count}/{max}",
  "broadcast.noContacts": "还没有联系人",
  "broadcast.noContactsText": "与你聊过天、共享过群组或通过电话联系过的人都是你的联系人。有了联系人后，你就可以向他们广播消息。",
  "broadcast.intro": "每个人都会在与你的单独聊天中收到你的消息。列表中的其他人互相不可见，对方的回复只会发给你一个人。",
  "broadcast.listName": "列表名称",
  "broadcast.recipientsHeading": "收件人 · {count}",
  "broadcast.create": "创建广播列表",
  "broadcast.editRecipients": "编辑收件人",
  "broadcast.countOf": "{count}/{max}",
  "broadcast.updated": "收件人已更新",
  "broadcast.deleteTitle": "删除“{name}”？",
  "broadcast.deleteBody": "列表及其对话将被删除。已发送的消息会保留在每个人与你的聊天中。",
  "broadcast.deleteList": "删除列表",
  "broadcast.deleted": "广播列表已删除",
  "broadcast.gone": "此广播列表已不存在",
  "broadcast.goneText": "此广播列表已不存在。",
  "broadcast.kinds": "广播列表可以发送文字、照片和语音消息。",
  "broadcast.noViewOnce": "单次查看的照片无法发送到广播列表。",
  "broadcast.info": "广播列表信息",
  "broadcast.rename": "重命名列表",
  "broadcast.delete": "删除广播列表",
  "broadcast.label": "广播列表 {name}",
  "broadcast.sendingTo": "你正在发送给 {recipients}。每个人都会在与你的单独聊天中收到消息，列表中的其他人互相不可见。",
  "broadcast.emptyTitle": "还没有发送任何内容",
  "broadcast.emptyText": "在下方输入，即可一次性向此列表中的所有人发送消息、照片或语音消息。",
  "broadcast.readBy": "已读",
  "broadcast.deliveredTo": "已送达",
  "broadcast.notDelivered": "尚未送达",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "正在发送给 {recipients}…",
  "broadcast.at": "{day} · {time}",
  "broadcast.backToList": "返回列表",
  "broadcast.subtitle": "广播列表 · {recipients}",
  "broadcast.created": "创建于 {when}",
  "broadcast.infoNote": "发送到此列表的消息会分别发到每个人与你的单独聊天中。列表中的其他人互相不可见，对方的回复只会发给你。",
  "broadcast.lists": "广播列表",
  "broadcast.newList": "新建列表",
  "invite.qr": "用于加入 {name} 的 QR 码",
  "invite.scan": "用手机相机扫描即可加入 {name}。",
  "invite.sendTitle": "将邀请发送给…",
  "invite.sent": "邀请已发送到 {chat}",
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

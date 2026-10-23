import type { Translation } from "../../types";
import type { en } from "../../ns/groups";

export const ja: Translation<typeof en> = {
  "invite.title": "リンクで招待",
  "invite.subtitle": "リンクを持っている人は誰でも参加できます",
  "invite.body": "このリンクを持っている人は、追加されるのを待たずに{name}に参加できます。古いリンクを無効にするには、リンクを再発行してください。",
  "invite.copy": "リンクをコピー",
  "invite.copied": "リンクをコピーしました",
  "invite.shareText": "Parleyの{name}に参加",
  "invite.reset": "リンクを再発行",
  "invite.resetDone": "新しいリンクを作成しました。古いリンクは使えなくなりました。",
  "invite.message": "このリンクから、私のParleyグループ「{name}」に参加してください：{url}",
  "invite.linkMessage": "このリンクから、私のParleyグループに参加してください：{url}",
  "join.invalidTitle": "この招待リンクは、もう有効ではありません",
  "join.invalidText": "グループの誰かに新しいリンクを頼んでください。",
  "join.members_one": "メンバー {count}人",
  "join.members_other": "メンバー {count}人",
  "join.already": "すでにこのグループに参加しています。",
  "join.note": "お名前で参加するため、グループのメンバーにあなたが参加したことが表示されます。",
  "join.open": "グループを開く",
  "join.joining": "参加しています…",
  "join.join": "グループに参加",
  "join.request": "参加をリクエスト",
  "join.requestNote": "このグループは新しいメンバーを承認制にしています。管理者が参加を許可するかどうかを決めます。",
  "join.requested": "リクエストを送信しました。管理者が確認します。",
  "join.requestedNote": "管理者に承認されると参加できます。このページは閉じて構いません。",
  "community.title": "コミュニティ",
  "community.new": "新規コミュニティ",
  "community.name": "コミュニティ名",
  "community.about": "どんなコミュニティですか？（任意）",
  "community.description": "説明",
  "community.note": "あなたが管理者になります。お知らせチャンネルに投稿できるのは管理者だけです。",
  "community.create": "コミュニティを作成",
  "community.ready": "{name}の準備ができました",
  "community.yours": "あなたのコミュニティ",
  "community.noDescription": "説明はありません",
  "community.discover": "見つける",
  "community.members_one": "メンバー {count}人",
  "community.members_other": "メンバー {count}人",
  "community.joinButton": "参加",
  "community.joined": "{name}に参加しました",
  "community.empty": "まだコミュニティがありません。お知らせチャンネル付きで、グループをまとめるコミュニティを作成できます。",
  "community.notFound": "コミュニティが見つかりません。",
  "community.heading": "コミュニティ",
  "community.groups_one": "グループ {count}件",
  "community.groups_other": "グループ {count}件",
  "community.groupsTitle": "グループ",
  "community.announcements": "お知らせ · 投稿できるのは管理者だけ",
  "community.tapToJoin_one": "メンバー {count}人 · タップして参加",
  "community.tapToJoin_other": "メンバー {count}人 · タップして参加",
  "community.noGroups": "まだグループがありません。",
  "community.newGroup": "このコミュニティに新規グループ",
  "community.leaveConfirm": "{name}を退出しますか？そのグループからも退出します。",
  "community.keep": "残る",
  "community.leave": "退出",
  "community.leaveTitle": "コミュニティを退出",
  "community.join": "コミュニティに参加",
  "admin.nameRequired": "グループには名前が必要です。",
  "admin.editInfo": "グループ情報を編集",
  "admin.editInfoText": "グループの名前、説明、写真を変更します。",
  "admin.send": "メッセージの送信",
  "admin.sendText": "グループに投稿します。全員が引き続き閲覧できます。",
  "admin.addMembers": "メンバーを追加",
  "admin.addMembersText": "相手を追加して、グループの招待リンクを共有します。",
  "admin.everyone": "全員",
  "admin.onlyAdmins": "管理者のみ",
  "admin.note": "管理者は常にこれらすべてができます。変更内容は、全員のグループに表示されます。",
  "summary.none": "全員が情報の編集、送信、メンバー追加をできます",
  "summary.e": "情報を編集できるのは管理者だけです",
  "summary.s": "送信できるのは管理者だけです",
  "summary.a": "メンバーを追加できるのは管理者だけです",
  "summary.es": "情報の編集と送信は管理者だけです",
  "summary.ea": "情報の編集とメンバー追加は管理者だけです",
  "summary.sa": "送信とメンバー追加は管理者だけです",
  "summary.esa": "情報の編集、送信、メンバー追加は管理者だけです",
  "refused.titleOne": "{name}を追加できませんでした",
  "refused.titleMany_one": "{count}人を追加できませんでした",
  "refused.titleMany_other": "{count}人を追加できませんでした",
  "refused.list": "追加できなかった相手",
  "refused.text_one": "{names}は、プライバシー設定のため追加できません。",
  "refused.text_other": "{names}は、プライバシー設定のため追加できません。",
  "refused.invite": "代わりに、参加用の個別リンクを送ることもできます。",
  "refused.notNow": "今はしない",
  "refused.sending": "送信しています…",
  "refused.send": "招待リンクを送る",
  "refused.sent": "招待リンクを送信しました",
  "refused.sentTo_one": "{count}人に招待リンクを送信しました",
  "refused.sentTo_other": "{count}人に招待リンクを送信しました",
  "refused.ok": "OK",
  "broadcast.recipients_one": "宛先 {count}人",
  "broadcast.recipients_other": "宛先 {count}人",
  "broadcast.separator": "、",
  "broadcast.namesMore": "{names}ほか{count}人",
  "broadcast.chosen": "選択済み",
  "broadcast.remove": "{name}を削除",
  "broadcast.search": "連絡先を検索",
  "broadcast.loading": "連絡先を読み込んでいます…",
  "broadcast.noMatch": "「{query}」に一致する連絡先はありません。",
  "broadcast.pickedOf": "{count} / {max}人を選択中",
  "broadcast.noContacts": "まだ連絡先がありません",
  "broadcast.noContactsText": "チャット、グループの共有、通話をした相手が連絡先になります。連絡先ができたら、ブロードキャストを送れます。",
  "broadcast.intro": "メッセージは、それぞれの相手とのあなたの個人チャットに届きます。リストの他の相手は見えず、返信はあなたにだけ届きます。",
  "broadcast.listName": "リスト名",
  "broadcast.recipientsHeading": "宛先 · {count}人",
  "broadcast.create": "ブロードキャストリストを作成",
  "broadcast.editRecipients": "宛先を編集",
  "broadcast.countOf": "{count} / {max}",
  "broadcast.updated": "宛先を更新しました",
  "broadcast.deleteTitle": "「{name}」を削除しますか？",
  "broadcast.deleteBody": "リストとそのスレッドが削除されます。送信済みのメッセージは、それぞれの相手とのチャットに残ります。",
  "broadcast.deleteList": "リストを削除",
  "broadcast.deleted": "ブロードキャストリストを削除しました",
  "broadcast.gone": "このブロードキャストリストは、もうありません",
  "broadcast.goneText": "このブロードキャストリストは、もうありません。",
  "broadcast.kinds": "ブロードキャストリストでは、テキスト、写真、ボイスメッセージを送信できます。",
  "broadcast.noViewOnce": "1回だけ見られる写真は、ブロードキャストリストに送信できません。",
  "broadcast.info": "ブロードキャストリストの情報",
  "broadcast.rename": "リスト名を変更",
  "broadcast.delete": "ブロードキャストリストを削除",
  "broadcast.label": "ブロードキャストリスト {name}",
  "broadcast.sendingTo": "送信先は{recipients}です。それぞれの相手とのあなたの個人チャットに届き、リストの他の相手は見えません。",
  "broadcast.emptyTitle": "まだ送信していません",
  "broadcast.emptyText": "下に入力して、このリストの全員に、メッセージ、写真、ボイスメッセージを一度に送信できます。",
  "broadcast.readBy": "既読",
  "broadcast.deliveredTo": "配信先",
  "broadcast.notDelivered": "まだ配信されていません",
  "broadcast.groupCount": "{title} · {count}",
  "broadcast.sendingToList": "{recipients}に送信しています…",
  "broadcast.at": "{day} {time}",
  "broadcast.backToList": "リストに戻る",
  "broadcast.subtitle": "ブロードキャストリスト · {recipients}",
  "broadcast.created": "作成日：{when}",
  "broadcast.infoNote": "このリストへのメッセージは、それぞれの相手とのあなたの個人チャットに届きます。リストの他の相手は見えず、返信はあなたにだけ届きます。",
  "broadcast.lists": "ブロードキャストリスト",
  "broadcast.newList": "新規リスト",
  "invite.qr": "{name}に参加するためのQRコード",
  "invite.scan": "スマホのカメラで読み取ると{name}に参加できます。",
  "invite.sendTitle": "招待の送り先",
  "invite.sent": "{chat}に招待を送信しました",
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

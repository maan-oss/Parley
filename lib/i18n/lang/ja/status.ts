import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const ja: Translation<typeof en> = {
  privacyButton: "ステータスのプライバシー",
  newText: "新しいテキストのアップデート",
  "mine.title": "マイステータス",
  "mine.label_one": "マイステータス、アップデート{count}件",
  "mine.label_other": "マイステータス、アップデート{count}件",
  "mine.add": "マイステータス：アップデートを追加",
  "mine.summary_one": "アップデート{count}件 · {time}",
  "mine.summary_other": "アップデート{count}件 · {time}",
  "mine.tapToAdd": "タップしてアップデートを追加",
  "mine.addMore": "マイステータスに追加",
  recent: "最近のアップデート",
  viewed: "確認済みのアップデート",
  muted: "ミュート中のアップデート",
  "empty.title": "連絡先からのアップデートはまだありません。",
  "empty.text": "考えていること、写真、短い動画を共有して始めましょう。",
  mute: "アップデートをミュート",
  unmute: "アップデートのミュートを解除",
  mutedToast: "{name}のアップデートをミュートしました",
  unmutedToast: "{name}のアップデートのミュートを解除しました",
  newUpdate: "新しいアップデート",
  "tile.photo": "写真のアップデート",
  "tile.video": "動画のアップデート",
  "tile.label": "{name}：{what}",
  "tile.labelMany_one": "{name}：{what}、アップデート{count}件",
  "tile.labelMany_other": "{name}：{what}、アップデート{count}件",
  "tile.more": "{name}のその他のアップデート",
  "audience.contacts": "連絡先",
  "audience.except_one": "連絡先（{count}人を除く）",
  "audience.except_other": "連絡先（{count}人を除く）",
  "audience.only_one": "{count}人のみ",
  "audience.only_other": "{count}人のみ",
  "audience.noOne": "まだ誰もいません",
  "audience.change": "変更",
  "compose.videoType": "MP4、WebM、QuickTimeの動画を共有できます。",
  "compose.videoSize": "動画のアップデートは{size}まで可能です。",
  "compose.lengthUnknown": "その動画の長さを読み取れませんでした。",
  "compose.tooLong": "動画のアップデートは{max}秒までです。この動画は{length}です。",
  "compose.unreadable": "そのファイルを読み込めませんでした。",
  "compose.failed": "そのアップデートを共有できませんでした。もう一度お試しください。",
  "compose.photoAlt": "共有する写真",
  "compose.videoAlt": "共有する動画",
  "compose.captionPlaceholder": "キャプションを追加",
  "compose.caption": "キャプション",
  "compose.sharing": "共有しています…",
  "compose.shareVideo": "動画を共有",
  "compose.sharePhoto": "写真を共有",
  "compose.placeholder": "ステータスを入力",
  "compose.textLabel": "ステータスのテキスト",
  "compose.share": "アップデートを共有",
  "compose.photoOrVideo": "写真または動画",
  "story.label": "{name}のアップデート",
  "story.reacted": "{name}のアップデートに{emoji}でリアクションしました",
  "story.replySent": "{name}に返信を送信しました",
  "story.paused": "一時停止中",
  "story.play": "再生",
  "story.pause": "一時停止",
  "story.mute": "ミュート",
  "story.unmute": "ミュート解除",
  "story.delete": "アップデートを削除",
  "story.close": "アップデートを閉じる",
  "story.photoFrom": "{name}からの写真",
  "story.videoFrom": "{name}からの動画",
  "story.playVideo": "動画を再生",
  "story.previous": "前のアップデート",
  "story.next": "次のアップデート",
  "story.noViews": "まだ閲覧はありません",
  "story.views_one": "閲覧 {count}件",
  "story.views_other": "閲覧 {count}件",
  "story.reactions_one": "リアクション {count}件",
  "story.reactions_other": "リアクション {count}件",
  "story.viewsAndReactions": "{views}、{reactions}",
  "story.quick": "クイックリアクション",
  "story.reactWith": "{emoji}でリアクション",
  "story.moreReactions": "その他のリアクション",
  "story.reactTo": "アップデートにリアクション",
  "story.reactToMine": "アップデートにリアクション（{emoji}でリアクション済み）",
  "story.replyTo": "{name}に返信",
  "story.replyLabel": "アップデートに返信",
  "story.sendReply": "返信を送信",
  "story.deleteTitle": "このアップデートを削除しますか？",
  "story.deleteBody": "閲覧できる全員から、すぐに消えます。送信済みの返信は、それぞれのチャットに残ります。",
  "story.deleted": "アップデートを削除しました",
  "viewers.title_one": "{count}人が閲覧",
  "viewers.title_other": "{count}人が閲覧",
  "viewers.views": "閲覧",
  "viewers.reactions": "リアクション",
  "viewers.none": "まだ誰もこのアップデートを見ていません。",
  "viewers.reacted": "{emoji}でリアクション",
  "privacy.title": "ステータス",
  "privacy.question": "誰がマイステータスを見られますか",
  "privacy.contactsSub": "チャットしたことがある、または通話したことがある全員",
  "privacy.except": "連絡先（除外する人を選択）…",
  "privacy.exceptSub": "{who}には非表示",
  "privacy.exceptEmpty": "アップデートを見せない相手を選択",
  "privacy.only": "共有する相手を選択…",
  "privacy.onlySub": "{who}と共有",
  "privacy.onlyEmpty": "アップデートを見られる相手を選択",
  "privacy.people_one": "{count}人",
  "privacy.people_other": "{count}人",
  "privacy.sharedAll": "ステータスは全連絡先と共有されます",
  "privacy.hiddenFrom": "{who}にはステータスが表示されません",
  "privacy.sharedOnly": "ステータスは{who}とだけ共有されます",
  "privacy.sharedNone": "ステータスは誰とも共有されません",
  "privacy.note": "変更は、すでに共有したアップデートにも適用されます。除外された相手は、すぐに見られなくなります。",
  "privacy.exceptAll": "全連絡先がアップデートを見られます",
  "privacy.exceptCount_one": "{count}人にはアップデートが表示されません",
  "privacy.exceptCount_other": "{count}人にはアップデートが表示されません",
  "privacy.onlyNone": "誰もアップデートを見られません",
  "privacy.onlyCount_one": "{count}人がアップデートを見られます",
  "privacy.onlyCount_other": "{count}人がアップデートを見られます",
  "privacy.hideFrom": "ステータスを非表示にする相手…",
  "privacy.shareWith": "ステータスを共有する相手…",
  "privacy.search": "連絡先を検索",
  "privacy.loading": "連絡先を読み込んでいます…",
  "privacy.noContacts": "まだ連絡先がありません。チャットやグループを共有するか、通話をすると、相手が連絡先になります。",
  "privacy.noMatch": "一致する連絡先はありません。",
  "mine.sending": "送信しています… {percent}",
  "mine.failed": "送信できませんでした。タップして再度お試しください",
  "mine.retryLabel": "マイステータス：アップデートを送信できませんでした。もう一度試してください",
  "mine.discard": "送信できなかったアップデートを破棄",
  "time.justNow": "たった今",
  "time.dayAt": "{day} {time}",
  "compose.close": "共有せずに閉じる",
  "compose.emoji": "絵文字",
  "compose.font": "フォント：{name}",
  "compose.backgrounds": "背景",
  "compose.audience": "閲覧できる相手：{audience}",
  "compose.tooLongTitle": "この動画は{length}です",
  "compose.tooLongText": "動画のアップデートは{max}秒までです。もっと短い動画を選んでください。",
  "compose.chooseAnother": "別の動画を選ぶ",
  "font.sans": "シンプル",
  "font.serif": "セリフ",
  "font.hand": "手書き風",
  "font.condensed": "細身",
  "font.mono": "タイプライター",
  "story.more": "その他のオプション",
  "story.message": "{name}にメッセージ",
  "bg.teal": "ティール",
  "bg.green": "グリーン",
  "bg.blue": "ブルー",
  "bg.indigo": "藍",
  "bg.violet": "バイオレット",
  "bg.magenta": "マゼンタ",
  "bg.rose": "ローズ",
  "bg.coral": "コーラル",
  "bg.orange": "オレンジ",
  "bg.amber": "琥珀",
  "bg.slate": "スレート",
  "bg.midnight": "ミッドナイトブルー",
  "bg.cream": "クリーム",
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
  "strip.yourStory": "あなたのストーリー",
  "empty.addStory": "ストーリーを追加",
  "story.replyPill": "メッセージを送信",
  "story.seenBy": "閲覧者",
  "compose.tools": "ストーリーのツール",
};

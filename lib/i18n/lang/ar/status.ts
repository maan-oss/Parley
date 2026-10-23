import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const ar: Translation<typeof en> = {
  privacyButton: "خصوصية الحالة",
  newText: "تحديث نصي جديد",
  "mine.title": "حالتي",
  "mine.label_one": "حالتي، تحديث واحد",
  "mine.label_two": "حالتي، تحديثان",
  "mine.label_few": "حالتي، {count} تحديثات",
  "mine.label_many": "حالتي، {count} تحديثًا",
  "mine.label_other": "حالتي، {count} تحديث",
  "mine.add": "حالتي: إضافة تحديث للحالة",
  "mine.summary_one": "تحديث واحد · {time}",
  "mine.summary_two": "تحديثان · {time}",
  "mine.summary_few": "{count} تحديثات · {time}",
  "mine.summary_many": "{count} تحديثًا · {time}",
  "mine.summary_other": "{count} تحديث · {time}",
  "mine.tapToAdd": "انقر لإضافة تحديث للحالة",
  "mine.addMore": "إضافة إلى حالتي",
  recent: "التحديثات الأخيرة",
  viewed: "التحديثات التي شوهدت",
  muted: "التحديثات المكتومة",
  "empty.title": "لا توجد تحديثات من جهات اتصالك بعد.",
  "empty.text": "شارك فكرة أو صورة أو فيديو قصيرًا للبدء.",
  mute: "كتم التحديثات",
  unmute: "إلغاء كتم التحديثات",
  mutedToast: "تم كتم تحديثات {name}",
  unmutedToast: "تم إلغاء كتم تحديثات {name}",
  newUpdate: "تحديث جديد",
  "tile.photo": "تحديث بصورة",
  "tile.video": "تحديث بفيديو",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}، تحديث واحد",
  "tile.labelMany_two": "{name}: {what}، تحديثان",
  "tile.labelMany_few": "{name}: {what}، {count} تحديثات",
  "tile.labelMany_many": "{name}: {what}، {count} تحديثًا",
  "tile.labelMany_other": "{name}: {what}، {count} تحديث",
  "tile.more": "المزيد لـ{name}",
  "audience.contacts": "جهات اتصالك",
  "audience.except_one": "جهات اتصالك باستثناء شخص واحد",
  "audience.except_two": "جهات اتصالك باستثناء شخصين",
  "audience.except_few": "جهات اتصالك باستثناء {count} أشخاص",
  "audience.except_many": "جهات اتصالك باستثناء {count} شخصًا",
  "audience.except_other": "جهات اتصالك باستثناء {count} شخص",
  "audience.only_one": "شخص واحد فقط",
  "audience.only_two": "شخصان فقط",
  "audience.only_few": "{count} أشخاص فقط",
  "audience.only_many": "{count} شخصًا فقط",
  "audience.only_other": "{count} شخص فقط",
  "audience.noOne": "لا أحد بعد",
  "audience.change": "تغيير",
  "compose.videoType": "شارك فيديو بصيغة MP4 أو WebM أو QuickTime.",
  "compose.videoSize": "يمكن أن يصل حجم تحديثات الفيديو إلى {size}.",
  "compose.lengthUnknown": "تعذّرت قراءة مدة هذا الفيديو.",
  "compose.tooLong": "يمكن أن تصل مدة تحديثات الفيديو إلى {max} ثانية، ومدة هذا الفيديو {length}.",
  "compose.unreadable": "تعذّرت قراءة هذا الملف.",
  "compose.failed": "تعذّرت مشاركة هذا التحديث. حاول مرة أخرى.",
  "compose.photoAlt": "الصورة التي ستشاركها",
  "compose.videoAlt": "الفيديو الذي ستشاركه",
  "compose.captionPlaceholder": "أضف تعليقًا",
  "compose.caption": "التعليق",
  "compose.sharing": "جارٍ المشاركة…",
  "compose.shareVideo": "مشاركة الفيديو",
  "compose.sharePhoto": "مشاركة الصورة",
  "compose.placeholder": "اكتب حالة",
  "compose.textLabel": "نص الحالة",
  "compose.share": "مشاركة التحديث",
  "compose.photoOrVideo": "صورة أو فيديو",
  "story.label": "تحديث {name}",
  "story.reacted": "تفاعلت بـ{emoji} مع تحديث {name}",
  "story.replySent": "تم إرسال الرد إلى {name}",
  "story.paused": "متوقف مؤقتًا",
  "story.play": "تشغيل",
  "story.pause": "إيقاف مؤقت",
  "story.mute": "كتم الصوت",
  "story.unmute": "إلغاء كتم الصوت",
  "story.delete": "حذف التحديث",
  "story.close": "إغلاق التحديثات",
  "story.photoFrom": "صورة من {name}",
  "story.videoFrom": "فيديو من {name}",
  "story.playVideo": "تشغيل الفيديو",
  "story.previous": "التحديث السابق",
  "story.next": "التحديث التالي",
  "story.noViews": "لا مشاهدات بعد",
  "story.views_one": "مشاهدة واحدة",
  "story.views_two": "مشاهدتان",
  "story.views_few": "{count} مشاهدات",
  "story.views_many": "{count} مشاهدة",
  "story.views_other": "{count} مشاهدة",
  "story.reactions_one": "تفاعل واحد",
  "story.reactions_two": "تفاعلان",
  "story.reactions_few": "{count} تفاعلات",
  "story.reactions_many": "{count} تفاعلًا",
  "story.reactions_other": "{count} تفاعل",
  "story.viewsAndReactions": "{views}، {reactions}",
  "story.quick": "تفاعلات سريعة",
  "story.reactWith": "التفاعل بـ{emoji}",
  "story.moreReactions": "المزيد من التفاعلات",
  "story.reactTo": "التفاعل مع التحديث",
  "story.reactToMine": "التفاعل مع التحديث (تفاعلت بـ{emoji})",
  "story.replyTo": "الرد على {name}",
  "story.replyLabel": "الرد على التحديث",
  "story.sendReply": "إرسال الرد",
  "story.deleteTitle": "هل تريد حذف هذا التحديث؟",
  "story.deleteBody": "سيختفي فورًا لدى كل من يمكنه رؤيته. أما الردود المرسلة فتبقى في دردشاتها.",
  "story.deleted": "تم حذف التحديث",
  "viewers.title_one": "شاهده شخص واحد",
  "viewers.title_two": "شاهده شخصان",
  "viewers.title_few": "شاهده {count} أشخاص",
  "viewers.title_many": "شاهده {count} شخصًا",
  "viewers.title_other": "شاهده {count} شخص",
  "viewers.views": "المشاهدات",
  "viewers.reactions": "التفاعلات",
  "viewers.none": "لم يشاهد أحد هذا التحديث بعد.",
  "viewers.reacted": "تفاعل بـ{emoji}",
  "privacy.title": "الحالة",
  "privacy.question": "من يمكنه رؤية تحديثات حالتي",
  "privacy.contactsSub": "كل من تدردش معه أو اتصلت به",
  "privacy.except": "جهات اتصالي باستثناء…",
  "privacy.exceptSub": "مخفية عن {who}",
  "privacy.exceptEmpty": "اختر من لن يرى تحديثاتك",
  "privacy.only": "المشاركة فقط مع…",
  "privacy.onlySub": "مُشاركة مع {who}",
  "privacy.onlyEmpty": "اختر من يرى تحديثاتك",
  "privacy.people_one": "شخص واحد",
  "privacy.people_two": "شخصان",
  "privacy.people_few": "{count} أشخاص",
  "privacy.people_many": "{count} شخصًا",
  "privacy.people_other": "{count} شخص",
  "privacy.sharedAll": "تمت مشاركة الحالة مع كل جهات اتصالك",
  "privacy.hiddenFrom": "تم إخفاء الحالة عن {who}",
  "privacy.sharedOnly": "تمت مشاركة الحالة فقط مع {who}",
  "privacy.sharedNone": "لم تتم مشاركة الحالة مع أحد",
  "privacy.note": "تنطبق التغييرات على التحديثات التي شاركتها من قبل أيضًا. ومن تستبعده يتوقف عن رؤيتها فورًا.",
  "privacy.exceptAll": "ستظهر تحديثاتك لكل جهات اتصالك",
  "privacy.exceptCount_one": "شخص واحد لن يرى تحديثاتك",
  "privacy.exceptCount_two": "شخصان لن يريا تحديثاتك",
  "privacy.exceptCount_few": "{count} أشخاص لن يروا تحديثاتك",
  "privacy.exceptCount_many": "{count} شخصًا لن يروا تحديثاتك",
  "privacy.exceptCount_other": "{count} شخص لن يروا تحديثاتك",
  "privacy.onlyNone": "لن يرى أحد تحديثاتك",
  "privacy.onlyCount_one": "شخص واحد سيرى تحديثاتك",
  "privacy.onlyCount_two": "شخصان سيريان تحديثاتك",
  "privacy.onlyCount_few": "{count} أشخاص سيرون تحديثاتك",
  "privacy.onlyCount_many": "{count} شخصًا سيرون تحديثاتك",
  "privacy.onlyCount_other": "{count} شخص سيرون تحديثاتك",
  "privacy.hideFrom": "إخفاء الحالة عن…",
  "privacy.shareWith": "مشاركة الحالة مع…",
  "privacy.search": "ابحث في جهات اتصالك",
  "privacy.loading": "جارٍ تحميل جهات اتصالك…",
  "privacy.noContacts": "لا توجد جهات اتصال بعد. يصبح الناس جهات اتصالك عندما تجمعكم دردشة أو مجموعة، أو عندما تتصل بهم.",
  "privacy.noMatch": "لا توجد جهة اتصال مطابقة.",
  "mine.sending": "جارٍ الإرسال… {percent}",
  "mine.failed": "تعذّر الإرسال. انقر لإعادة المحاولة",
  "mine.retryLabel": "حالتي: تعذّر إرسال تحديث. أعد المحاولة",
  "mine.discard": "تجاهل التحديث الذي لم يُرسل",
  "empty.add": "إضافة حالة",
  "time.justNow": "الآن",
  "time.dayAt": "{day}، {time}",
  "compose.close": "إغلاق دون مشاركة",
  "compose.emoji": "الرموز التعبيرية",
  "compose.font": "الخط: {name}",
  "compose.backgrounds": "الخلفيات",
  "compose.audience": "من يمكنه رؤيته: {audience}",
  "compose.tooLongTitle": "مدة هذا الفيديو {length}",
  "compose.tooLongText": "يمكن أن تصل مدة تحديثات الفيديو إلى {max} ثانية. اختر مقطعًا أقصر.",
  "compose.chooseAnother": "اختيار فيديو آخر",
  "font.sans": "بسيط",
  "font.serif": "مذيّل",
  "font.hand": "خط اليد",
  "font.condensed": "مضغوط",
  "font.mono": "آلة كاتبة",
  "story.more": "خيارات أخرى",
  "story.message": "مراسلة {name}",
  "bg.teal": "أزرق مخضر",
  "bg.green": "أخضر",
  "bg.blue": "أزرق",
  "bg.indigo": "نيلي",
  "bg.violet": "بنفسجي",
  "bg.magenta": "فوشيا",
  "bg.rose": "وردي",
  "bg.coral": "مرجاني",
  "bg.orange": "برتقالي",
  "bg.amber": "كهرماني",
  "bg.slate": "أردوازي",
  "bg.midnight": "أزرق ليلي",
  "bg.cream": "كريمي",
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
};

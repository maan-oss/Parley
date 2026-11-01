import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const he: Translation<typeof en> = {
  privacyButton: "פרטיות עדכונים",
  newText: "עדכון טקסט חדש",
  "mine.title": "הסטטוס שלי",
  "mine.label_one": "הסטטוס שלי, עדכון {count}",
  "mine.label_other": "הסטטוס שלי, {count} עדכונים",
  "mine.add": "הסטטוס שלי: הוסף עדכון סטטוס",
  "mine.summary_one": "עדכון {count} · {time}",
  "mine.summary_other": "{count} עדכונים · {time}",
  "mine.tapToAdd": "הקש כדי להוסיף עדכון סטטוס",
  "mine.addMore": "הוסף לסטטוס שלי",
  recent: "עדכונים אחרונים",
  viewed: "עדכונים שנצפו",
  muted: "עדכונים מושתקים",
  "empty.title": "עדיין אין עדכונים מאנשי הקשר שלך.",
  "empty.text": "שתף מחשבה, תמונה או סרטון קצר כדי להתחיל.",
  mute: "השתק עדכונים",
  unmute: "בטל השתקת עדכונים",
  mutedToast: "העדכונים של {name} הושתקו",
  unmutedToast: "בוטלה השתקת העדכונים של {name}",
  newUpdate: "עדכון חדש",
  "tile.photo": "עדכון תמונה",
  "tile.video": "עדכון וידאו",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, עדכון {count}",
  "tile.labelMany_other": "{name}: {what}, {count} עדכונים",
  "tile.more": "עוד עבור {name}",
  "audience.contacts": "אנשי הקשר שלך",
  "audience.except_one": "אנשי הקשר שלך חוץ מ-{count} אדם",
  "audience.except_other": "אנשי הקשר שלך חוץ מ-{count} אנשים",
  "audience.only_one": "רק {count} אדם",
  "audience.only_other": "רק {count} אנשים",
  "audience.noOne": "אף אחד עדיין",
  "audience.change": "שנה",
  "compose.videoType": "שתף סרטון בפורמט MP4, WebM או QuickTime.",
  "compose.videoSize": "עדכוני וידאו יכולים להיות עד {size}.",
  "compose.lengthUnknown": "לא הצלחנו לקרוא את אורך הסרטון הזה.",
  "compose.tooLong": "עדכוני וידאו יכולים להיות עד {max} שניות. הסרטון הזה הוא {length}.",
  "compose.unreadable": "לא ניתן לקרוא את הקובץ הזה.",
  "compose.failed": "לא ניתן לשתף את העדכון. נסה שוב.",
  "compose.photoAlt": "התמונה לשיתוף",
  "compose.videoAlt": "הסרטון לשיתוף",
  "compose.captionPlaceholder": "הוסף כיתוב",
  "compose.caption": "כיתוב",
  "compose.sharing": "משתף…",
  "compose.shareVideo": "שתף סרטון",
  "compose.sharePhoto": "שתף תמונה",
  "compose.placeholder": "הקלד סטטוס",
  "compose.textLabel": "טקסט הסטטוס",
  "compose.share": "שתף עדכון",
  "compose.photoOrVideo": "תמונה או סרטון",
  "story.label": "העדכון של {name}",
  "story.reacted": "הגבת {emoji} לעדכון של {name}",
  "story.replySent": "התשובה נשלחה ל-{name}",
  "story.paused": "מושהה",
  "story.play": "נגן",
  "story.pause": "השהה",
  "story.mute": "השתק",
  "story.unmute": "בטל השתקה",
  "story.delete": "מחק עדכון",
  "story.close": "סגור עדכונים",
  "story.photoFrom": "תמונה מ-{name}",
  "story.videoFrom": "סרטון מ-{name}",
  "story.playVideo": "נגן סרטון",
  "story.previous": "העדכון הקודם",
  "story.next": "העדכון הבא",
  "story.noViews": "עדיין אין צפיות",
  "story.views_one": "{count} צפייה",
  "story.views_other": "{count} צפיות",
  "story.reactions_one": "{count} תגובה",
  "story.reactions_other": "{count} תגובות",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "תגובות מהירות",
  "story.reactWith": "הגב עם {emoji}",
  "story.moreReactions": "עוד תגובות",
  "story.reactTo": "הגב לעדכון",
  "story.reactToMine": "הגב לעדכון (הגבת {emoji})",
  "story.replyTo": "השב ל-{name}",
  "story.replyLabel": "השב לעדכון",
  "story.sendReply": "שלח תשובה",
  "story.deleteTitle": "למחוק את העדכון הזה?",
  "story.deleteBody": "הוא ייעלם מיד מכל מי שיכול לראות אותו. תשובות שכבר נשלחו יישארו בצ'אטים שלהם.",
  "story.deleted": "העדכון נמחק",
  "viewers.title_one": "נצפה על ידי {count}",
  "viewers.title_other": "נצפה על ידי {count}",
  "viewers.views": "צפיות",
  "viewers.reactions": "תגובות",
  "viewers.none": "עדיין אף אחד לא צפה בעדכון הזה.",
  "viewers.reacted": "תגובה {emoji}",
  "privacy.title": "סטטוס",
  "privacy.question": "מי יכול לראות את עדכוני הסטטוס שלי",
  "privacy.contactsSub": "כל מי שיש איתו צ'אט או שיחה",
  "privacy.except": "אנשי הקשר שלי חוץ מ…",
  "privacy.exceptSub": "מוסתר מ-{who}",
  "privacy.exceptEmpty": "בחר מי לא יראה את העדכונים שלך",
  "privacy.only": "שתף רק עם…",
  "privacy.onlySub": "משותף עם {who}",
  "privacy.onlyEmpty": "בחר מי רואה את העדכונים שלך",
  "privacy.people_one": "{count} אדם",
  "privacy.people_other": "{count} אנשים",
  "privacy.sharedAll": "הסטטוס משותף עם כל אנשי הקשר שלך",
  "privacy.hiddenFrom": "הסטטוס מוסתר מ-{who}",
  "privacy.sharedOnly": "הסטטוס משותף רק עם {who}",
  "privacy.sharedNone": "הסטטוס לא משותף עם אף אחד",
  "privacy.note": "השינויים חלים גם על עדכונים ששותפו כבר. מי שלא נכלל מפסיק לראות אותם מיד.",
  "privacy.exceptAll": "כל אנשי הקשר שלך יראו את העדכונים שלך",
  "privacy.exceptCount_one": "{count} אדם לא יראה את העדכונים שלך",
  "privacy.exceptCount_other": "{count} אנשים לא יראו את העדכונים שלך",
  "privacy.onlyNone": "אף אחד לא יראה את העדכונים שלך",
  "privacy.onlyCount_one": "{count} אדם יראה את העדכונים שלך",
  "privacy.onlyCount_other": "{count} אנשים יראו את העדכונים שלך",
  "privacy.hideFrom": "הסתר סטטוס מ…",
  "privacy.shareWith": "שתף סטטוס עם…",
  "privacy.search": "חפש באנשי הקשר שלך",
  "privacy.loading": "טוען את אנשי הקשר שלך…",
  "privacy.noContacts": "עדיין אין אנשי קשר. אנשים הופכים לאנשי הקשר שלך כששיתפת איתם צ'אט או קבוצה, או שהתקשרת אליהם.",
  "privacy.noMatch": "אין איש קשר שתואם לכך.",
  "mine.sending": "שולח… {percent}",
  "mine.failed": "לא הצלחנו לשלוח. הקש כדי לנסות שוב",
  "mine.retryLabel": "הסטטוס שלי: עדכון לא נשלח. נסה שוב",
  "mine.discard": "מחק את העדכון שלא נשלח",
  "time.justNow": "ממש עכשיו",
  "time.dayAt": "{day}, {time}",
  "compose.close": "סגור בלי לשתף",
  "compose.emoji": "אמוג'י",
  "compose.font": "גופן: {name}",
  "compose.backgrounds": "רקעים",
  "compose.audience": "מי יכול לראות את זה: {audience}",
  "compose.tooLongTitle": "הסרטון הזה אורכו {length}",
  "compose.tooLongText": "עדכוני וידאו יכולים להיות עד {max} שניות. בחר קטע קצר יותר.",
  "compose.chooseAnother": "בחר סרטון אחר",
  "font.sans": "נקי",
  "font.serif": "סריף",
  "font.hand": "כתב יד",
  "font.condensed": "צר",
  "font.mono": "מכונת כתיבה",
  "story.more": "אפשרויות נוספות",
  "story.message": "שלח הודעה ל-{name}",
  "bg.teal": "טורקיז",
  "bg.green": "ירוק",
  "bg.blue": "כחול",
  "bg.indigo": "אינדיגו",
  "bg.violet": "סגול",
  "bg.magenta": "מג'נטה",
  "bg.rose": "ורוד",
  "bg.coral": "אלמוג",
  "bg.orange": "כתום",
  "bg.amber": "ענבר",
  "bg.slate": "צפחה",
  "bg.midnight": "כחול לילה",
  "bg.cream": "שמנת",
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
  "strip.yourStory": "הסטורי שלך",
  "empty.addStory": "הוספת סטורי",
  "story.replyPill": "שליחת הודעה",
  "story.seenBy": "נצפה על ידי",
  "compose.tools": "כלי הסטורי",
  "music.title": "Music", // en
  "music.add": "Add music", // en
  "music.change": "Music: {title}. Change it", // en
  "music.remove": "Remove music", // en
  "music.choose": "Choose a song", // en
  "music.chooseNote": "From the music on your phone or computer. The 15 seconds you pick play with your update.", // en
  "music.tooBig": "That file is too big. Choose a song under 60 MB.", // en
  "music.unreadable": "That file can’t be played. Choose another song.", // en
  "music.listen": "Listen", // en
  "music.stop": "Stop", // en
  "music.part": "The part of the song that plays", // en
  "music.dragNote": "Drag along the song to pick the 15 seconds that play.", // en
  "music.another": "Choose another", // en
};

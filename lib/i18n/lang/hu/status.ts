import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const hu: Translation<typeof en> = {
  privacyButton: "Állapot adatvédelme",
  newText: "Új szöveges állapot",
  "mine.title": "Saját állapot",
  "mine.label_one": "Saját állapot, {count} állapotfrissítés",
  "mine.label_other": "Saját állapot, {count} állapotfrissítés",
  "mine.add": "Saját állapot: állapotfrissítés hozzáadása",
  "mine.summary_one": "{count} állapotfrissítés · {time}",
  "mine.summary_other": "{count} állapotfrissítés · {time}",
  "mine.tapToAdd": "Koppintson állapotfrissítés hozzáadásához",
  "mine.addMore": "Hozzáadás a saját állapothoz",
  recent: "Friss állapotok",
  viewed: "Megtekintett állapotok",
  muted: "Némított állapotok",
  "empty.title": "Még nincsenek állapotfrissítések a névjegyeitől.",
  "empty.text": "Kezdésként ossza meg a gondolatát, egy fényképét vagy egy rövid videóját.",
  mute: "Állapotok némítása",
  unmute: "Állapotok némításának feloldása",
  mutedToast: "{name} állapotai némítva",
  unmutedToast: "{name} állapotainak némítása feloldva",
  newUpdate: "Új állapot",
  "tile.photo": "fényképes állapot",
  "tile.video": "videós állapot",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} állapot",
  "tile.labelMany_other": "{name}: {what}, {count} állapot",
  "tile.more": "További állapotok: {name}",
  "audience.contacts": "Az Ön névjegyei",
  "audience.except_one": "Az Ön névjegyei, kivéve {count} személy",
  "audience.except_other": "Az Ön névjegyei, kivéve {count} személy",
  "audience.only_one": "Csak {count} személy",
  "audience.only_other": "Csak {count} személy",
  "audience.noOne": "Még senki",
  "audience.change": "Módosítás",
  "compose.videoType": "MP4, WebM vagy QuickTime videót oszthat meg.",
  "compose.videoSize": "A videós állapotok legfeljebb {size} méretűek lehetnek.",
  "compose.lengthUnknown": "A videó hosszát nem sikerült megállapítani.",
  "compose.tooLong": "A videós állapotok legfeljebb {max} másodpercesek lehetnek. Ez {length} hosszú.",
  "compose.unreadable": "A fájlt nem sikerült beolvasni.",
  "compose.failed": "Az állapotot nem sikerült megosztani. Próbálja újra.",
  "compose.photoAlt": "A megosztandó fénykép",
  "compose.videoAlt": "A megosztandó videó",
  "compose.captionPlaceholder": "Felirat hozzáadása",
  "compose.caption": "Felirat",
  "compose.sharing": "Megosztás…",
  "compose.shareVideo": "Videó megosztása",
  "compose.sharePhoto": "Fénykép megosztása",
  "compose.placeholder": "Írjon állapotot",
  "compose.textLabel": "Állapot szövege",
  "compose.share": "Állapotfrissítés megosztása",
  "compose.photoOrVideo": "Fénykép vagy videó",
  "story.label": "{name} állapotfrissítése",
  "story.reacted": "Ön {emoji} reakciót küldött {name} állapotfrissítésére",
  "story.replySent": "Válasz elküldve neki: {name}",
  "story.paused": "Szüneteltetve",
  "story.play": "Lejátszás",
  "story.pause": "Szünet",
  "story.mute": "Némítás",
  "story.unmute": "Némítás feloldása",
  "story.delete": "Állapotfrissítés törlése",
  "story.close": "Állapotok bezárása",
  "story.photoFrom": "{name} fényképe",
  "story.videoFrom": "{name} videója",
  "story.playVideo": "Videó lejátszása",
  "story.previous": "Előző állapot",
  "story.next": "Következő állapot",
  "story.noViews": "Még nincs megtekintés",
  "story.views_one": "{count} megtekintés",
  "story.views_other": "{count} megtekintés",
  "story.reactions_one": "{count} reakció",
  "story.reactions_other": "{count} reakció",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Gyors reakciók",
  "story.reactWith": "Reagálás: {emoji}",
  "story.moreReactions": "További reakciók",
  "story.reactTo": "Reagálás az állapotfrissítésre",
  "story.reactToMine": "Reagálás az állapotfrissítésre (Ön ezzel reagált: {emoji})",
  "story.replyTo": "Válasz neki: {name}",
  "story.replyLabel": "Válasz az állapotfrissítésre",
  "story.sendReply": "Válasz küldése",
  "story.deleteTitle": "Törli ezt az állapotfrissítést?",
  "story.deleteBody": "Azonnal eltűnik mindenki elől, aki láthatta. A már elküldött válaszok megmaradnak a csevegésekben.",
  "story.deleted": "Állapotfrissítés törölve",
  "viewers.title_one": "Megtekintette: {count}",
  "viewers.title_other": "Megtekintette: {count}",
  "viewers.views": "Megtekintések",
  "viewers.reactions": "Reakciók",
  "viewers.none": "Még senki sem nézte meg ezt az állapotfrissítést.",
  "viewers.reacted": "Reagált: {emoji}",
  "privacy.title": "Állapot",
  "privacy.question": "Ki láthatja az állapotfrissítéseimet",
  "privacy.contactsSub": "Mindenki, akivel csevegett vagy akit hívott",
  "privacy.except": "Névjegyeim, kivéve…",
  "privacy.exceptSub": "Elrejtve ezek elől: {who}",
  "privacy.exceptEmpty": "Válassza ki, kik ne lássák az állapotfrissítéseit",
  "privacy.only": "Megosztás csak ezekkel…",
  "privacy.onlySub": "Megosztva ezekkel: {who}",
  "privacy.onlyEmpty": "Válassza ki, kik láthatják az állapotfrissítéseit",
  "privacy.people_one": "{count} személy",
  "privacy.people_other": "{count} személy",
  "privacy.sharedAll": "Az állapot az összes névjegyével meg van osztva",
  "privacy.hiddenFrom": "Az állapot elrejtve ezek elől: {who}",
  "privacy.sharedOnly": "Az állapot csak ezekkel van megosztva: {who}",
  "privacy.sharedNone": "Az állapot senkivel sincs megosztva",
  "privacy.note": "A módosítások a már megosztott állapotfrissítésekre is vonatkoznak. Aki kimarad, az azonnal nem fogja látni azokat.",
  "privacy.exceptAll": "Az összes névjegye látni fogja az állapotfrissítéseit",
  "privacy.exceptCount_one": "{count} személy nem fogja látni az állapotfrissítéseit",
  "privacy.exceptCount_other": "{count} személy nem fogja látni az állapotfrissítéseit",
  "privacy.onlyNone": "Senki sem fogja látni az állapotfrissítéseit",
  "privacy.onlyCount_one": "{count} személy fogja látni az állapotfrissítéseit",
  "privacy.onlyCount_other": "{count} személy fogja látni az állapotfrissítéseit",
  "privacy.hideFrom": "Állapot elrejtése ezek elől…",
  "privacy.shareWith": "Állapot megosztása ezekkel…",
  "privacy.search": "Névjegyei keresése",
  "privacy.loading": "Névjegyei betöltése…",
  "privacy.noContacts": "Még nincsenek névjegyei. Valaki akkor válik névjegyévé, ha csevegést vagy csoportot oszt meg vele, vagy ha hívja.",
  "privacy.noMatch": "Nincs olyan névjegy, amely megfelel ennek.",
  "mine.sending": "Küldés… {percent}",
  "mine.failed": "Nem sikerült elküldeni. Koppintson az újrapróbáláshoz",
  "mine.retryLabel": "Saját állapot: egy állapotfrissítés nem lett elküldve. Próbálja újra",
  "mine.discard": "Az el nem küldött állapotfrissítés elvetése",
  "time.justNow": "Az imént",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Bezárás megosztás nélkül",
  "compose.emoji": "Emoji",
  "compose.font": "Betűtípus: {name}",
  "compose.backgrounds": "Háttérképek",
  "compose.audience": "Ki láthatja: {audience}",
  "compose.tooLongTitle": "Ez a videó {length} hosszú",
  "compose.tooLongText": "A videós állapotok legfeljebb {max} másodpercesek lehetnek. Válasszon rövidebb klipet.",
  "compose.chooseAnother": "Másik videó kiválasztása",
  "font.sans": "Tiszta",
  "font.serif": "Talpas",
  "font.hand": "Kézírás",
  "font.condensed": "Keskeny",
  "font.mono": "Írógép",
  "story.more": "További lehetőségek",
  "story.message": "Üzenet ide: {name}",
  "bg.teal": "Kékeszöld",
  "bg.green": "Zöld",
  "bg.blue": "Kék",
  "bg.indigo": "Indigó",
  "bg.violet": "Ibolya",
  "bg.magenta": "Bíbor",
  "bg.rose": "Rózsa",
  "bg.coral": "Korall",
  "bg.orange": "Narancs",
  "bg.amber": "Borostyán",
  "bg.slate": "Palaszürke",
  "bg.midnight": "Éjkék",
  "bg.cream": "Krém",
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
  "strip.yourStory": "Történeted",
  "empty.addStory": "Történet hozzáadása",
  "story.replyPill": "Üzenet küldése",
  "story.seenBy": "Megnézte",
  "compose.tools": "Történet eszközei",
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

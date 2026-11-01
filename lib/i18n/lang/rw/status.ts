import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const rw: Translation<typeof en> = {
  privacyButton: "Ibanga rya status",
  newText: "Status nshya y’inyandiko",
  "mine.title": "Status yanjye",
  "mine.label_one": "Status yanjye, amakuru {count}",
  "mine.label_other": "Status yanjye, amakuru {count}",
  "mine.add": "Status yanjye: ongeraho status nshya",
  "mine.summary_one": "Amakuru {count} · {time}",
  "mine.summary_other": "Amakuru {count} · {time}",
  "mine.tapToAdd": "Kanda ongeraho status nshya",
  "mine.addMore": "Ongeraho kuri status yanjye",
  recent: "Amakuru ya vuba",
  viewed: "Amakuru yarebwe",
  muted: "Amakuru yahagaritswe",
  "empty.title": "Nta makuru y’abo muvugana aratangwa.",
  "empty.text": "Sangiza igitekerezo, ifoto cyangwa video ngufi kugira ngo utangire.",
  mute: "Hagarika amakuru",
  unmute: "Fungura amakuru",
  mutedToast: "Amakuru ya {name} yahagaritswe",
  unmutedToast: "Amakuru ya {name} yafunguwe",
  newUpdate: "Amakuru mashya",
  "tile.photo": "amakuru y’ifoto",
  "tile.video": "amakuru ya video",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, amakuru {count}",
  "tile.labelMany_other": "{name}: {what}, amakuru {count}",
  "tile.more": "Ibindi kuri {name}",
  "audience.contacts": "Abo muvugana",
  "audience.except_one": "Abo muvugana uretse umuntu {count}",
  "audience.except_other": "Abo muvugana uretse abantu {count}",
  "audience.only_one": "Umuntu {count} gusa",
  "audience.only_other": "Abantu {count} gusa",
  "audience.noOne": "Ntawe kugeza ubu",
  "audience.change": "Hindura",
  "compose.videoType": "Sangiza video ya MP4, WebM cyangwa QuickTime.",
  "compose.videoSize": "Amakuru ya video ashobora kugera ku {size}.",
  "compose.lengthUnknown": "Uburebure bw’iyo video ntibwashoboye gusomwa.",
  "compose.tooLong": "Amakuru ya video ashobora kumara amasegonda agera kuri {max}. Iyi imara {length}.",
  "compose.unreadable": "Iyo dosiye ntiyashoboye gusomwa.",
  "compose.failed": "Ayo makuru ntiyashoboye gusangizwa. Ongera ugerageze.",
  "compose.photoAlt": "Ifoto igiye gusangizwa",
  "compose.videoAlt": "Video igiye gusangizwa",
  "compose.captionPlaceholder": "Ongeraho amagambo ayiherekeza",
  "compose.caption": "Amagambo ayiherekeza",
  "compose.sharing": "Birimo gusangizwa…",
  "compose.shareVideo": "Sangiza video",
  "compose.sharePhoto": "Sangiza ifoto",
  "compose.placeholder": "Andika status",
  "compose.textLabel": "Inyandiko ya status",
  "compose.share": "Sangiza amakuru",
  "compose.photoOrVideo": "Ifoto cyangwa video",
  "story.label": "Amakuru ya {name}",
  "story.reacted": "Wasubije amakuru ya {name} ukoresheje {emoji}",
  "story.replySent": "Igisubizo cyoherejwe kuri {name}",
  "story.paused": "Byahagaritswe",
  "story.play": "Tangira",
  "story.pause": "Hagarika by’agateganyo",
  "story.mute": "Funga amajwi",
  "story.unmute": "Fungura amajwi",
  "story.delete": "Siba amakuru",
  "story.close": "Funga amakuru",
  "story.photoFrom": "Ifoto ya {name}",
  "story.videoFrom": "Video ya {name}",
  "story.playVideo": "Tangiza video",
  "story.previous": "Amakuru abanza",
  "story.next": "Amakuru akurikira",
  "story.noViews": "Nta wurareba kugeza ubu",
  "story.views_one": "Kureba {count}",
  "story.views_other": "Kureba {count}",
  "story.reactions_one": "Emoji {count}",
  "story.reactions_other": "Emoji {count}",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Ibisubizo byihuse",
  "story.reactWith": "Subiza ukoresheje {emoji}",
  "story.moreReactions": "Ibindi bisubizo",
  "story.reactTo": "Subiza amakuru",
  "story.reactToMine": "Subiza amakuru (wasubije ukoresheje {emoji})",
  "story.replyTo": "Subiza {name}",
  "story.replyLabel": "Subiza amakuru",
  "story.sendReply": "Ohereza igisubizo",
  "story.deleteTitle": "Siba aya makuru?",
  "story.deleteBody": "Azashira ako kanya ku bantu bose bayabona. Ibisubizo byamaze koherezwa biguma mu biganiro byabyo.",
  "story.deleted": "Amakuru yasibwe",
  "viewers.title_one": "Yarebwe na {count}",
  "viewers.title_other": "Yarebwe na {count}",
  "viewers.views": "Kureba",
  "viewers.reactions": "Emoji",
  "viewers.none": "Nta wari wabona aya makuru kugeza ubu.",
  "viewers.reacted": "Yasubije ukoresheje {emoji}",
  "privacy.title": "Status",
  "privacy.question": "Ni nde ushobora kubona amakuru ya status yanjye",
  "privacy.contactsSub": "Abantu wigeze uvugana cyangwa uhamagara bose",
  "privacy.except": "Abo muvugana uretse…",
  "privacy.exceptSub": "Bihishwe kuri {who}",
  "privacy.exceptEmpty": "Hitamo abatazabona amakuru yawe",
  "privacy.only": "Sangiza gusa na…",
  "privacy.onlySub": "Byasangijwe na {who}",
  "privacy.onlyEmpty": "Hitamo ababona amakuru yawe",
  "privacy.people_one": "Umuntu {count}",
  "privacy.people_other": "Abantu {count}",
  "privacy.sharedAll": "Status isangizwa n’abo muvugana bose",
  "privacy.hiddenFrom": "Status ihishwe kuri {who}",
  "privacy.sharedOnly": "Status isangizwa na {who} gusa",
  "privacy.sharedNone": "Status ntisangizwa n’umuntu",
  "privacy.note": "Impinduka zigira ingaruka no ku makuru wamaze gusangiza. Uwasigaye hanze ahita ahagarika kuyabona.",
  "privacy.exceptAll": "Abo muvugana bose bazabona amakuru yawe",
  "privacy.exceptCount_one": "Umuntu {count} ntazabona amakuru yawe",
  "privacy.exceptCount_other": "Abantu {count} ntibazabona amakuru yawe",
  "privacy.onlyNone": "Ntawe uzabona amakuru yawe",
  "privacy.onlyCount_one": "Umuntu {count} azabona amakuru yawe",
  "privacy.onlyCount_other": "Abantu {count} bazabona amakuru yawe",
  "privacy.hideFrom": "Hisha status kuri…",
  "privacy.shareWith": "Sangiza status na…",
  "privacy.search": "Shakisha abo muvugana",
  "privacy.loading": "Birimo gupakira abo muvugana…",
  "privacy.noContacts": "Nta bo muvugana kugeza ubu. Abantu baba abo muvugana iyo musangiye ikiganiro cyangwa itsinda, cyangwa iyo muhamagarana.",
  "privacy.noMatch": "Nta wo muvugana uhuye n’ibyo.",
  "mine.sending": "Birimo koherezwa… {percent}",
  "mine.failed": "Ntibyoherejwe. Kanda ugerageze ongera",
  "mine.retryLabel": "Status yanjye: amakuru ntiyoherejwe. Ongera ugerageze",
  "mine.discard": "Kuraho amakuru atoherejwe",
  "time.justNow": "Nonaha",
  "time.dayAt": "{day}, saa {time}",
  "compose.close": "Funga udasangije",
  "compose.emoji": "Emoji",
  "compose.font": "Inyandiko: {name}",
  "compose.backgrounds": "Inyuma",
  "compose.audience": "Ababona ibi: {audience}",
  "compose.tooLongTitle": "Iyi video imara {length}",
  "compose.tooLongText": "Amakuru ya video ashobora kumara amasegonda agera kuri {max}. Hitamo agace gato.",
  "compose.chooseAnother": "Hitamo indi video",
  "font.sans": "Isukuye",
  "font.serif": "Serif",
  "font.hand": "Akanditse n’ukuboko",
  "font.condensed": "Ifunganye",
  "font.mono": "Akanditse ku mashini",
  "story.more": "Ibindi",
  "story.message": "Ohereza ubutumwa {name}",
  "bg.teal": "Ubururu bw’icyatsi",
  "bg.green": "Icyatsi",
  "bg.blue": "Ubururu",
  "bg.indigo": "Ubururu bwijimye",
  "bg.violet": "Move",
  "bg.magenta": "Iroza ryijimye",
  "bg.rose": "Iroza",
  "bg.coral": "Umutuku woroshye",
  "bg.orange": "Icunga",
  "bg.amber": "Umuhondo wijimye",
  "bg.slate": "Ubururu bw’ivu",
  "bg.midnight": "Igicuku",
  "bg.cream": "Kirimu",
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
  "strip.yourStory": "Inkuru yawe",
  "empty.addStory": "Ongeraho inkuru",
  "story.replyPill": "Ohereza ubutumwa",
  "story.seenBy": "Yarebwe na",
  "compose.tools": "Ibikoresho by'inkuru",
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

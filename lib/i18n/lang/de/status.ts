import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const de: Translation<typeof en> = {
  privacyButton: "Status-Datenschutz",
  newText: "Neues Text-Update",
  "mine.title": "Mein Status",
  "mine.label_one": "Mein Status, {count} Update",
  "mine.label_other": "Mein Status, {count} Updates",
  "mine.add": "Mein Status: Status-Update hinzufügen",
  "mine.summary_one": "{count} Update · {time}",
  "mine.summary_other": "{count} Updates · {time}",
  "mine.tapToAdd": "Tippen, um ein Status-Update hinzuzufügen",
  "mine.addMore": "Zu meinem Status hinzufügen",
  recent: "Neueste Updates",
  viewed: "Angesehene Updates",
  muted: "Stummgeschaltete Updates",
  "empty.title": "Noch keine Updates von Ihren Kontakten.",
  "empty.text": "Teilen Sie einen Gedanken, ein Foto oder ein kurzes Video, um loszulegen.",
  mute: "Updates stummschalten",
  unmute: "Stummschaltung der Updates aufheben",
  mutedToast: "Updates von {name} stummgeschaltet",
  unmutedToast: "Updates von {name} nicht mehr stummgeschaltet",
  newUpdate: "Neues Update",
  "tile.photo": "Foto-Update",
  "tile.video": "Video-Update",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} Update",
  "tile.labelMany_other": "{name}: {what}, {count} Updates",
  "tile.more": "Weitere von {name}",
  "audience.contacts": "Ihre Kontakte",
  "audience.except_one": "Ihre Kontakte außer {count} Person",
  "audience.except_other": "Ihre Kontakte außer {count} Personen",
  "audience.only_one": "Nur {count} Person",
  "audience.only_other": "Nur {count} Personen",
  "audience.noOne": "Noch niemand",
  "audience.change": "Ändern",
  "compose.videoType": "Teilen Sie ein Video im Format MP4, WebM oder QuickTime.",
  "compose.videoSize": "Video-Updates können bis zu {size} groß sein.",
  "compose.lengthUnknown": "Die Länge dieses Videos konnte nicht gelesen werden.",
  "compose.tooLong": "Video-Updates können bis zu {max} Sekunden lang sein. Dieses ist {length} lang.",
  "compose.unreadable": "Diese Datei konnte nicht gelesen werden.",
  "compose.failed": "Dieses Update konnte nicht geteilt werden. Versuchen Sie es erneut.",
  "compose.photoAlt": "Das Foto zum Teilen",
  "compose.videoAlt": "Das Video zum Teilen",
  "compose.captionPlaceholder": "Bildunterschrift hinzufügen",
  "compose.caption": "Bildunterschrift",
  "compose.sharing": "Wird geteilt…",
  "compose.shareVideo": "Video teilen",
  "compose.sharePhoto": "Foto teilen",
  "compose.placeholder": "Status eingeben",
  "compose.textLabel": "Statustext",
  "compose.share": "Update teilen",
  "compose.photoOrVideo": "Foto oder Video",
  "story.label": "Update von {name}",
  "story.reacted": "Sie haben mit {emoji} auf das Update von {name} reagiert",
  "story.replySent": "Antwort an {name} gesendet",
  "story.paused": "Pausiert",
  "story.play": "Abspielen",
  "story.pause": "Pause",
  "story.mute": "Stummschalten",
  "story.unmute": "Stummschaltung aufheben",
  "story.delete": "Update löschen",
  "story.close": "Updates schließen",
  "story.photoFrom": "Foto von {name}",
  "story.videoFrom": "Video von {name}",
  "story.playVideo": "Video abspielen",
  "story.previous": "Vorheriges Update",
  "story.next": "Nächstes Update",
  "story.noViews": "Noch keine Aufrufe",
  "story.views_one": "{count} Aufruf",
  "story.views_other": "{count} Aufrufe",
  "story.reactions_one": "{count} Reaktion",
  "story.reactions_other": "{count} Reaktionen",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Schnellreaktionen",
  "story.reactWith": "Mit {emoji} reagieren",
  "story.moreReactions": "Weitere Reaktionen",
  "story.reactTo": "Auf Update reagieren",
  "story.reactToMine": "Auf Update reagieren (Sie haben mit {emoji} reagiert)",
  "story.replyTo": "{name} antworten",
  "story.replyLabel": "Auf Update antworten",
  "story.sendReply": "Antwort senden",
  "story.deleteTitle": "Dieses Update löschen?",
  "story.deleteBody": "Es verschwindet sofort für alle, die es sehen können. Bereits gesendete Antworten bleiben in ihren Chats.",
  "story.deleted": "Update gelöscht",
  "viewers.title_one": "Angesehen von {count}",
  "viewers.title_other": "Angesehen von {count}",
  "viewers.views": "Aufrufe",
  "viewers.reactions": "Reaktionen",
  "viewers.none": "Dieses Update hat noch niemand gesehen.",
  "viewers.reacted": "Hat mit {emoji} reagiert",
  "privacy.title": "Status",
  "privacy.question": "Wer kann meine Status-Updates sehen",
  "privacy.contactsSub": "Alle, mit denen Sie chatten oder die Sie angerufen haben",
  "privacy.except": "Meine Kontakte außer…",
  "privacy.exceptSub": "Verborgen vor {who}",
  "privacy.exceptEmpty": "Wählen Sie aus, wer Ihre Updates nicht sehen soll",
  "privacy.only": "Nur teilen mit…",
  "privacy.onlySub": "Geteilt mit {who}",
  "privacy.onlyEmpty": "Wählen Sie aus, wer Ihre Updates sieht",
  "privacy.people_one": "{count} Person",
  "privacy.people_other": "{count} Personen",
  "privacy.sharedAll": "Status wird mit allen Ihren Kontakten geteilt",
  "privacy.hiddenFrom": "Status verborgen vor {who}",
  "privacy.sharedOnly": "Status nur mit {who} geteilt",
  "privacy.sharedNone": "Status mit niemandem geteilt",
  "privacy.note": "Änderungen gelten auch für Updates, die Sie bereits geteilt haben. Wer ausgeschlossen wird, sieht sie sofort nicht mehr.",
  "privacy.exceptAll": "Alle Ihre Kontakte sehen Ihre Updates",
  "privacy.exceptCount_one": "{count} Person sieht Ihre Updates nicht",
  "privacy.exceptCount_other": "{count} Personen sehen Ihre Updates nicht",
  "privacy.onlyNone": "Niemand sieht Ihre Updates",
  "privacy.onlyCount_one": "{count} Person sieht Ihre Updates",
  "privacy.onlyCount_other": "{count} Personen sehen Ihre Updates",
  "privacy.hideFrom": "Status verbergen vor…",
  "privacy.shareWith": "Status teilen mit…",
  "privacy.search": "Kontakte durchsuchen",
  "privacy.loading": "Ihre Kontakte werden geladen…",
  "privacy.noContacts": "Noch keine Kontakte. Personen werden zu Ihren Kontakten, wenn Sie einen Chat oder eine Gruppe mit ihnen teilen oder sie anrufen.",
  "privacy.noMatch": "Kein Kontakt passt dazu.",
  "mine.sending": "Wird gesendet… {percent}",
  "mine.failed": "Nicht gesendet. Tippen, um es erneut zu versuchen",
  "mine.retryLabel": "Mein Status: Ein Update wurde nicht gesendet. Erneut versuchen",
  "mine.discard": "Das nicht gesendete Update verwerfen",
  "time.justNow": "Gerade eben",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Ohne zu teilen schließen",
  "compose.emoji": "Emoji",
  "compose.font": "Schrift: {name}",
  "compose.backgrounds": "Hintergründe",
  "compose.audience": "Wer das sehen kann: {audience}",
  "compose.tooLongTitle": "Dieses Video ist {length} lang",
  "compose.tooLongText": "Video-Updates können bis zu {max} Sekunden lang sein. Wählen Sie einen kürzeren Clip.",
  "compose.chooseAnother": "Anderes Video auswählen",
  "font.sans": "Klar",
  "font.serif": "Serifen",
  "font.hand": "Handschrift",
  "font.condensed": "Schmal",
  "font.mono": "Schreibmaschine",
  "story.more": "Weitere Optionen",
  "story.message": "{name} eine Nachricht senden",
  "bg.teal": "Petrol",
  "bg.green": "Grün",
  "bg.blue": "Blau",
  "bg.indigo": "Indigo",
  "bg.violet": "Violett",
  "bg.magenta": "Magenta",
  "bg.rose": "Rosé",
  "bg.coral": "Koralle",
  "bg.orange": "Orange",
  "bg.amber": "Bernstein",
  "bg.slate": "Schiefer",
  "bg.midnight": "Mitternachtsblau",
  "bg.cream": "Creme",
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
  "strip.yourStory": "Deine Story",
  "empty.addStory": "Story hinzufügen",
  "story.replyPill": "Nachricht senden",
  "story.seenBy": "Gesehen von",
  "compose.tools": "Story-Werkzeuge",
};

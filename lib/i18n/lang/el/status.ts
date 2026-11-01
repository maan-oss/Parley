import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const el: Translation<typeof en> = {
  privacyButton: "Απόρρητο ενημερώσεων",
  newText: "Νέα ενημέρωση κειμένου",
  "mine.title": "Η ενημέρωσή μου",
  "mine.label_one": "Η ενημέρωσή μου, {count} ενημέρωση",
  "mine.label_other": "Η ενημέρωσή μου, {count} ενημερώσεις",
  "mine.add": "Η ενημέρωσή μου: προσθήκη ενημέρωσης",
  "mine.summary_one": "{count} ενημέρωση · {time}",
  "mine.summary_other": "{count} ενημερώσεις · {time}",
  "mine.tapToAdd": "Πατήστε για να προσθέσετε μια ενημέρωση",
  "mine.addMore": "Προσθήκη στην ενημέρωσή μου",
  recent: "Πρόσφατες ενημερώσεις",
  viewed: "Προβεβλημένες ενημερώσεις",
  muted: "Ενημερώσεις σε σίγαση",
  "empty.title": "Δεν υπάρχουν ακόμη ενημερώσεις από τις επαφές σας.",
  "empty.text": "Μοιραστείτε μια σκέψη, μια φωτογραφία ή ένα σύντομο βίντεο για να ξεκινήσετε.",
  mute: "Σίγαση ενημερώσεων",
  unmute: "Κατάργηση σίγασης ενημερώσεων",
  mutedToast: "Σε σίγαση οι ενημερώσεις: {name}",
  unmutedToast: "Κατάργηση σίγασης ενημερώσεων: {name}",
  newUpdate: "Νέα ενημέρωση",
  "tile.photo": "ενημέρωση με φωτογραφία",
  "tile.video": "ενημέρωση με βίντεο",
  "tile.label": "{name}: {what}",
  "tile.labelMany_one": "{name}: {what}, {count} ενημέρωση",
  "tile.labelMany_other": "{name}: {what}, {count} ενημερώσεις",
  "tile.more": "Περισσότερα για {name}",
  "audience.contacts": "Οι επαφές σας",
  "audience.except_one": "Οι επαφές σας εκτός από {count} άτομο",
  "audience.except_other": "Οι επαφές σας εκτός από {count} άτομα",
  "audience.only_one": "Μόνο {count} άτομο",
  "audience.only_other": "Μόνο {count} άτομα",
  "audience.noOne": "Κανείς ακόμη",
  "audience.change": "Αλλαγή",
  "compose.videoType": "Μοιραστείτε ένα βίντεο MP4, WebM ή QuickTime.",
  "compose.videoSize": "Οι ενημερώσεις με βίντεο μπορούν να έχουν μέγεθος έως {size}.",
  "compose.lengthUnknown": "Δεν ήταν δυνατή η ανάγνωση της διάρκειας αυτού του βίντεο.",
  "compose.tooLong": "Οι ενημερώσεις με βίντεο μπορούν να διαρκούν έως {max} δευτερόλεπτα. Αυτό διαρκεί {length}.",
  "compose.unreadable": "Δεν ήταν δυνατή η ανάγνωση αυτού του αρχείου.",
  "compose.failed": "Η ενημέρωση δεν μπόρεσε να κοινοποιηθεί. Δοκιμάστε ξανά.",
  "compose.photoAlt": "Η φωτογραφία προς κοινοποίηση",
  "compose.videoAlt": "Το βίντεο προς κοινοποίηση",
  "compose.captionPlaceholder": "Προσθήκη λεζάντας",
  "compose.caption": "Λεζάντα",
  "compose.sharing": "Κοινοποίηση…",
  "compose.shareVideo": "Κοινοποίηση βίντεο",
  "compose.sharePhoto": "Κοινοποίηση φωτογραφίας",
  "compose.placeholder": "Γράψτε μια κατάσταση",
  "compose.textLabel": "Κείμενο κατάστασης",
  "compose.share": "Κοινοποίηση ενημέρωσης",
  "compose.photoOrVideo": "Φωτογραφία ή βίντεο",
  "story.label": "Ενημέρωση από {name}",
  "story.reacted": "Αντιδράσατε {emoji} σε ενημέρωση από {name}",
  "story.replySent": "Η απάντηση στάλθηκε σε {name}",
  "story.paused": "Σε παύση",
  "story.play": "Αναπαραγωγή",
  "story.pause": "Παύση",
  "story.mute": "Σίγαση",
  "story.unmute": "Κατάργηση σίγασης",
  "story.delete": "Διαγραφή ενημέρωσης",
  "story.close": "Κλείσιμο ενημερώσεων",
  "story.photoFrom": "Φωτογραφία από {name}",
  "story.videoFrom": "Βίντεο από {name}",
  "story.playVideo": "Αναπαραγωγή βίντεο",
  "story.previous": "Προηγούμενη ενημέρωση",
  "story.next": "Επόμενη ενημέρωση",
  "story.noViews": "Δεν υπάρχουν ακόμη προβολές",
  "story.views_one": "{count} προβολή",
  "story.views_other": "{count} προβολές",
  "story.reactions_one": "{count} αντίδραση",
  "story.reactions_other": "{count} αντιδράσεις",
  "story.viewsAndReactions": "{views}, {reactions}",
  "story.quick": "Γρήγορες αντιδράσεις",
  "story.reactWith": "Αντίδραση με {emoji}",
  "story.moreReactions": "Περισσότερες αντιδράσεις",
  "story.reactTo": "Αντίδραση στην ενημέρωση",
  "story.reactToMine": "Αντίδραση στην ενημέρωση (αντιδράσατε {emoji})",
  "story.replyTo": "Απάντηση σε {name}",
  "story.replyLabel": "Απάντηση στην ενημέρωση",
  "story.sendReply": "Αποστολή απάντησης",
  "story.deleteTitle": "Να διαγραφεί αυτή η ενημέρωση;",
  "story.deleteBody": "Εξαφανίζεται αμέσως για όλους όσους μπορούν να τη δουν. Οι απαντήσεις που έχουν ήδη σταλεί παραμένουν στις συνομιλίες τους.",
  "story.deleted": "Η ενημέρωση διαγράφηκε",
  "viewers.title_one": "Προβλήθηκε από {count} άτομο",
  "viewers.title_other": "Προβλήθηκε από {count} άτομα",
  "viewers.views": "Προβολές",
  "viewers.reactions": "Αντιδράσεις",
  "viewers.none": "Δεν την έχει δει ακόμη κανείς.",
  "viewers.reacted": "Αντέδρασε {emoji}",
  "privacy.title": "Ενημερώσεις",
  "privacy.question": "Ποιος μπορεί να βλέπει τις ενημερώσεις μου",
  "privacy.contactsSub": "Όποιος έχει συνομιλήσει μαζί σας ή σας έχει καλέσει",
  "privacy.except": "Οι επαφές μου εκτός από…",
  "privacy.exceptSub": "Κρυμμένο από {who}",
  "privacy.exceptEmpty": "Επιλέξτε ποιοι δεν θα βλέπουν τις ενημερώσεις σας",
  "privacy.only": "Κοινοποίηση μόνο σε…",
  "privacy.onlySub": "Κοινοποιείται σε {who}",
  "privacy.onlyEmpty": "Επιλέξτε ποιοι βλέπουν τις ενημερώσεις σας",
  "privacy.people_one": "{count} άτομο",
  "privacy.people_other": "{count} άτομα",
  "privacy.sharedAll": "Η κατάσταση κοινοποιείται σε όλες τις επαφές σας",
  "privacy.hiddenFrom": "Η κατάσταση είναι κρυφή από {who}",
  "privacy.sharedOnly": "Η κατάσταση κοινοποιείται μόνο σε {who}",
  "privacy.sharedNone": "Η κατάσταση δεν κοινοποιείται σε κανέναν",
  "privacy.note": "Οι αλλαγές ισχύουν και για ενημερώσεις που έχετε ήδη μοιραστεί. Όποιος αφαιρεθεί από τη λίστα σταματά να τις βλέπει αμέσως.",
  "privacy.exceptAll": "Όλες οι επαφές σας θα βλέπουν τις ενημερώσεις σας",
  "privacy.exceptCount_one": "{count} άτομο δεν θα βλέπει τις ενημερώσεις σας",
  "privacy.exceptCount_other": "{count} άτομα δεν θα βλέπουν τις ενημερώσεις σας",
  "privacy.onlyNone": "Κανείς δεν θα βλέπει τις ενημερώσεις σας",
  "privacy.onlyCount_one": "{count} άτομο θα βλέπει τις ενημερώσεις σας",
  "privacy.onlyCount_other": "{count} άτομα θα βλέπουν τις ενημερώσεις σας",
  "privacy.hideFrom": "Απόκρυψη κατάστασης από…",
  "privacy.shareWith": "Κοινοποίηση κατάστασης σε…",
  "privacy.search": "Αναζήτηση στις επαφές σας",
  "privacy.loading": "Φόρτωση των επαφών σας…",
  "privacy.noContacts": "Δεν υπάρχουν ακόμη επαφές. Τα άτομα γίνονται επαφές σας όταν μοιράζεστε μαζί τους μια συνομιλία ή μια ομάδα, ή όταν τους καλείτε.",
  "privacy.noMatch": "Καμία επαφή δεν ταιριάζει.",
  "mine.sending": "Αποστολή… {percent}",
  "mine.failed": "Η αποστολή δεν ολοκληρώθηκε. Πατήστε για να δοκιμάσετε ξανά",
  "mine.retryLabel": "Η ενημέρωσή μου: μία ενημέρωση δεν στάλθηκε. Δοκιμάστε ξανά",
  "mine.discard": "Απόρριψη της ενημέρωσης που δεν στάλθηκε",
  "time.justNow": "Μόλις τώρα",
  "time.dayAt": "{day}, {time}",
  "compose.close": "Κλείσιμο χωρίς κοινοποίηση",
  "compose.emoji": "Emoji",
  "compose.font": "Γραμματοσειρά: {name}",
  "compose.backgrounds": "Φόντα",
  "compose.audience": "Ποιος μπορεί να το δει: {audience}",
  "compose.tooLongTitle": "Αυτό το βίντεο διαρκεί {length}",
  "compose.tooLongText": "Οι ενημερώσεις με βίντεο μπορούν να διαρκούν έως {max} δευτερόλεπτα. Επιλέξτε ένα μικρότερο απόσπασμα.",
  "compose.chooseAnother": "Επιλέξτε άλλο βίντεο",
  "font.sans": "Καθαρή",
  "font.serif": "Serif",
  "font.hand": "Χειρόγραφη",
  "font.condensed": "Συμπυκνωμένη",
  "font.mono": "Γραφομηχανής",
  "story.more": "Περισσότερες επιλογές",
  "story.message": "Μήνυμα σε {name}",
  "bg.teal": "Γαλαζοπράσινο",
  "bg.green": "Πράσινο",
  "bg.blue": "Μπλε",
  "bg.indigo": "Λουλακί",
  "bg.violet": "Βιολετί",
  "bg.magenta": "Ματζέντα",
  "bg.rose": "Ροζ",
  "bg.coral": "Κοραλί",
  "bg.orange": "Πορτοκαλί",
  "bg.amber": "Κεχριμπαρί",
  "bg.slate": "Γκριζομπλέ",
  "bg.midnight": "Σκούρο μπλε",
  "bg.cream": "Κρεμ",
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
  "strip.yourStory": "Η ιστορία σου",
  "empty.addStory": "Προσθήκη ιστορίας",
  "story.replyPill": "Αποστολή μηνύματος",
  "story.seenBy": "Είδαν",
  "compose.tools": "Εργαλεία ιστορίας",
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

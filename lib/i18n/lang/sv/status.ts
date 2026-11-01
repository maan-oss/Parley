import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const sv: Translation<typeof en> = {
  "privacyButton": "Sekretess för status",
  "newText": "Ny textuppdatering",
  "mine.title": "Min status",
  "mine.label_one": "Min status, {count} uppdatering",
  "mine.label_other": "Min status, {count} uppdateringar",
  "mine.add": "Min status: lägg till en statusuppdatering",
  "mine.summary_one": "{count} uppdatering · {time}",
  "mine.summary_other": "{count} uppdateringar · {time}",
  "mine.tapToAdd": "Tryck för att lägga till en statusuppdatering",
  "mine.addMore": "Lägg till i min status",
  "recent": "Senaste uppdateringar",
  "viewed": "Visade uppdateringar",
  "muted": "Tystade uppdateringar",
  "empty.title": "Inga uppdateringar från era kontakter än",
  "empty.text": "Dela en tanke, ett foto eller en kort video för att komma igång.",
  "mute": "Tysta uppdateringar",
  "unmute": "Ljud på för uppdateringar",
  "mutedToast": "Uppdateringarna från {name} är tystade",
  "unmutedToast": "Uppdateringarna från {name} är inte tystade längre",
  "newUpdate": "Ny uppdatering",
  "tile.photo": "fotouppdatering",
  "tile.video": "videouppdatering",
  "tile.label": "{name}: {what}", // en
  "tile.labelMany_one": "{name}: {what}, {count} uppdatering",
  "tile.labelMany_other": "{name}: {what}, {count} uppdateringar",
  "tile.more": "Mer från {name}",
  "audience.contacts": "Era kontakter",
  "audience.except_one": "Era kontakter utom {count} person",
  "audience.except_other": "Era kontakter utom {count} personer",
  "audience.only_one": "Bara {count} person",
  "audience.only_other": "Bara {count} personer",
  "audience.noOne": "Ingen än",
  "audience.change": "Ändra",
  "compose.videoType": "Dela en MP4-, WebM- eller QuickTime-video.",
  "compose.videoSize": "Videouppdateringar kan vara upp till {size}.",
  "compose.lengthUnknown": "Videons längd kunde inte läsas.",
  "compose.tooLong": "Videouppdateringar kan vara upp till {max} sekunder. Den här är {length}.",
  "compose.unreadable": "Filen kunde inte läsas.",
  "compose.failed": "Uppdateringen kunde inte delas. Försök igen.",
  "compose.photoAlt": "Fotot som ska delas",
  "compose.videoAlt": "Videon som ska delas",
  "compose.captionPlaceholder": "Lägg till en bildtext",
  "compose.caption": "Bildtext",
  "compose.sharing": "Delar…",
  "compose.shareVideo": "Dela video",
  "compose.sharePhoto": "Dela foto",
  "compose.placeholder": "Skriv en status",
  "compose.textLabel": "Statustext",
  "compose.share": "Dela uppdatering",
  "compose.photoOrVideo": "Foto eller video",
  "story.label": "Uppdatering från {name}",
  "story.reacted": "Ni reagerade {emoji} på uppdateringen från {name}",
  "story.replySent": "Svar skickat till {name}",
  "story.paused": "Pausad",
  "story.play": "Spela upp",
  "story.pause": "Pausa",
  "story.mute": "Stäng av ljudet",
  "story.unmute": "Sätt på ljudet",
  "story.delete": "Ta bort uppdatering",
  "story.close": "Stäng uppdateringar",
  "story.photoFrom": "Foto från {name}",
  "story.videoFrom": "Video från {name}",
  "story.playVideo": "Spela upp video",
  "story.previous": "Föregående uppdatering",
  "story.next": "Nästa uppdatering",
  "story.noViews": "Inga visningar än",
  "story.views_one": "{count} visning",
  "story.views_other": "{count} visningar",
  "story.reactions_one": "{count} reaktion",
  "story.reactions_other": "{count} reaktioner",
  "story.viewsAndReactions": "{views}, {reactions}", // en
  "story.quick": "Snabbreaktioner",
  "story.reactWith": "Reagera med {emoji}",
  "story.moreReactions": "Fler reaktioner",
  "story.reactTo": "Reagera på uppdateringen",
  "story.reactToMine": "Reagera på uppdateringen (ni reagerade {emoji})",
  "story.replyTo": "Svara {name}",
  "story.replyLabel": "Svara på uppdateringen",
  "story.sendReply": "Skicka svar",
  "story.deleteTitle": "Ta bort den här uppdateringen?",
  "story.deleteBody": "Den försvinner direkt för alla som kan se den. Svar som redan skickats finns kvar i deras chattar.",
  "story.deleted": "Uppdateringen är borttagen",
  "viewers.title_one": "Visad av {count}",
  "viewers.title_other": "Visad av {count}",
  "viewers.views": "Visningar",
  "viewers.reactions": "Reaktioner",
  "viewers.none": "Ingen har sett uppdateringen än.",
  "viewers.reacted": "Reagerade {emoji}",
  "privacy.title": "Status", // en
  "privacy.question": "Vem kan se mina statusuppdateringar",
  "privacy.contactsSub": "Alla ni chattar med eller har ringt",
  "privacy.except": "Mina kontakter utom…",
  "privacy.exceptSub": "Dold för {who}",
  "privacy.exceptEmpty": "Välj vilka som inte ska se uppdateringarna",
  "privacy.only": "Dela bara med…",
  "privacy.onlySub": "Delad med {who}",
  "privacy.onlyEmpty": "Välj vilka som ser uppdateringarna",
  "privacy.people_one": "{count} person", // en
  "privacy.people_other": "{count} personer",
  "privacy.sharedAll": "Status delas med alla era kontakter",
  "privacy.hiddenFrom": "Status dold för {who}",
  "privacy.sharedOnly": "Status delas bara med {who}",
  "privacy.sharedNone": "Status delas med ingen",
  "privacy.note": "Ändringarna gäller även uppdateringar ni redan delat. Den som utelämnas slutar se dem direkt.",
  "privacy.exceptAll": "Alla era kontakter kommer att se era uppdateringar",
  "privacy.exceptCount_one": "{count} person kommer inte att se era uppdateringar",
  "privacy.exceptCount_other": "{count} personer kommer inte att se era uppdateringar",
  "privacy.onlyNone": "Ingen kommer att se era uppdateringar",
  "privacy.onlyCount_one": "{count} person kommer att se era uppdateringar",
  "privacy.onlyCount_other": "{count} personer kommer att se era uppdateringar",
  "privacy.hideFrom": "Dölj status för…",
  "privacy.shareWith": "Dela status med…",
  "privacy.search": "Sök bland era kontakter",
  "privacy.loading": "Laddar era kontakter…",
  "privacy.noContacts": "Inga kontakter än. Personer blir era kontakter när ni delar en chatt eller en grupp med dem, eller ringer dem.",
  "privacy.noMatch": "Ingen kontakt matchar det.",
  "mine.sending": "Skickar… {percent}",
  "mine.failed": "Kunde inte skickas. Tryck för att försöka igen",
  "mine.retryLabel": "Min status: en uppdatering skickades inte. Försök igen",
  "mine.discard": "Ta bort uppdateringen som inte skickades",
  "time.justNow": "Just nu",
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Stäng utan att dela",
  "compose.emoji": "Emoji", // en
  "compose.font": "Typsnitt: {name}",
  "compose.backgrounds": "Bakgrunder",
  "bg.teal": "Blågrön",
  "bg.green": "Grön",
  "bg.blue": "Blå",
  "bg.indigo": "Indigo", // en
  "bg.violet": "Violett",
  "bg.magenta": "Magenta", // en
  "bg.rose": "Rosa",
  "bg.coral": "Korall",
  "bg.orange": "Orange", // en
  "bg.amber": "Bärnsten",
  "bg.slate": "Skiffergrå",
  "bg.midnight": "Midnattsblå",
  "bg.cream": "Gräddvit",
  "compose.audience": "Vem som kan se det här: {audience}",
  "compose.tooLongTitle": "Den här videon är {length}",
  "compose.tooLongText": "Videouppdateringar kan vara upp till {max} sekunder. Välj ett kortare klipp.",
  "compose.chooseAnother": "Välj en annan video",
  "font.sans": "Ren",
  "font.serif": "Serif", // en
  "font.hand": "Handskrift",
  "font.condensed": "Smal",
  "font.mono": "Skrivmaskin",
  "story.more": "Fler alternativ",
  "story.message": "Skicka meddelande till {name}",
  "story.collageFrom_one": "Collage med {count} foto från {name}",
  "story.collageFrom_other": "Collage med {count} foton från {name}",
  "tile.voice": "röstuppdatering",
  "tile.collage": "collageuppdatering",
  "compose.removeLink": "Ta bort förhandsvisningen av länken",
  "compose.videoSmaller": "Cirka {size} efter komprimering",
  "mention.list": "Personer att nämna",
  "mention.add": "Nämn någon",
  "mention.you": "Nämnde er",
  "mention.alert": "{name} nämnde er i sin status",
  "mention.alertBody": "Statusuppdatering",
  "reshare.from": "Delad vidare från {name}",
  "reshare.button": "Dela vidare",
  "reshare.failed": "Uppdateringen kunde inte öppnas för att delas vidare.",
  "reshare.gone": "Uppdateringen är inte tillgänglig längre.",
  "sticker.add": "Lägg till en fråga eller omröstning",
  "sticker.title": "Lägg till ett klistermärke",
  "sticker.editTitle": "Ändra klistermärket",
  "sticker.remove": "Ta bort klistermärket",
  "sticker.kind": "Klistermärke",
  "sticker.question": "Fråga",
  "sticker.poll": "Omröstning",
  "sticker.questionDefault": "Fråga mig vad som helst",
  "sticker.questionLabel": "Er fråga",
  "sticker.questionNote": "Svaren kommer till er som privata svar i era chattar. Ingen annan ser dem.",
  "sticker.pollQuestion": "Ställ en fråga",
  "sticker.pollNote": "Bara ni ser resultatet och vem som röstade på vad. Rösterna är krypterade från början till slut.",
  "sticker.answerPlaceholder": "Skriv något…",
  "sticker.answerLabel": "Svara på frågan från {name}",
  "sticker.answerSend": "Skicka svar",
  "sticker.answerSent": "Skickat till {name}",
  "sticker.answersToChats": "Svaren kommer till era chattar",
  "sticker.votes_one": "{count} röst",
  "sticker.votes_other": "{count} röster",
  "sticker.votesFor_one": "{count} röst",
  "sticker.votesFor_other": "{count} röster",
  "sticker.noVotes": "Inga röster än",
  "sticker.onlyOwner": "Bara {name} ser resultatet",
  "sticker.onlyYou": "Bara ni ser resultatet",
  "sticker.results": "Omröstningsresultat",
  "sticker.votersFor": "Vem som röstade på {option}",
  "sticker.voted": "Ni röstade på {option}",
  "voice.title": "Ny röstuppdatering",
  "voice.record": "Spela in en röstuppdatering",
  "voice.prompt": "Säg något",
  "voice.hint": "Upp till {max} sekunder",
  "voice.start": "Starta inspelningen",
  "voice.stop": "Stoppa inspelningen",
  "voice.recording": "Spelar in…",
  "voice.ready": "Lyssna igenom och dela sedan",
  "voice.again": "Spela in igen",
  "voice.play": "Spela upp",
  "voice.pause": "Pausa",
  "voice.share": "Dela röstuppdatering",
  "collage.open": "Skapa ett collage",
  "collage.title": "Nytt collage",
  "collage.layouts": "Layouter",
  "collage.layout.2-cols": "Sida vid sida",
  "collage.layout.2-rows": "En ovanför den andra",
  "collage.layout.3-top": "En stor, två under",
  "collage.layout.3-rows": "Tre rader",
  "collage.layout.3-side": "En hög, två bredvid",
  "collage.layout.4-grid": "Rutnät med fyra",
  "collage.layout.4-top": "En stor, tre under",
  "collage.layout.4-rows": "Fyra rader",
  "collage.layout.5-split": "Två ovanför, tre under",
  "collage.layout.5-top": "En stor, fyra under",
  "collage.layout.6-grid": "Två i bredd, tre i höjd",
  "collage.layout.6-tall": "Tre i bredd, två i höjd",
  "collage.photo": "Foto {n} av {count}",
  "collage.swap": "Byt plats med nästa foto",
  "collage.remove": "Ta bort det här fotot",
  "collage.add": "Lägg till foton",
  "collage.share": "Dela collage",
  "collage.tooMany": "Ett collage kan ha upp till {max} foton.",
  "collage.needTwo": "Välj {min} till {max} foton till ett collage.",
  "strip.yourStory": "Din berättelse",
  "empty.addStory": "Lägg till en berättelse",
  "story.replyPill": "Skicka meddelande",
  "story.seenBy": "Sedd av",
  "compose.tools": "Verktyg för berättelsen",
  "music.title": "Musik",
  "music.add": "Lägg till musik",
  "music.change": "Musik: {title}. Ändra",
  "music.remove": "Ta bort musik",
  "music.choose": "Välj en låt",
  "music.chooseNote": "Från musiken på er telefon eller dator. De 15 sekunderna ni väljer spelas upp tillsammans med er uppdatering.",
  "music.tooBig": "Filen är för stor. Välj en låt under 60 MB.",
  "music.unreadable": "Filen kan inte spelas upp. Välj en annan låt.",
  "music.listen": "Lyssna",
  "music.stop": "Stopp",
  "music.part": "Den del av låten som spelas upp",
  "music.dragNote": "Dra längs låten för att välja de 15 sekunder som spelas upp.",
  "music.another": "Välj en annan",
  "close.title": "Close friends", // en
  "close.empty": "Choose who gets your close friends updates", // en
  "close.edit": "Edit your close friends", // en
  "close.editShort": "Edit", // en
  "close.note": "When you share an update you can send it to your close friends only. They see a green ring on it, and nobody else gets it, whatever your status privacy says.", // en
  "close.saved": "Close friends: {who}", // en
  "close.cleared": "Your close friends list is empty", // en
  "close.none": "No close friends yet", // en
  "close.count_one": "{count} close friend", // en
  "close.count_other": "{count} close friends", // en
  "tile.closeLabel": "{label}, for close friends", // en
  "share.whoTitle": "Who gets this update", // en
  "share.rule": "My status privacy", // en
  "share.note": "A close friends update goes only to the people on your list, even if your status privacy changes later, and shows a green ring.", // en
  "schedule.button": "Schedule", // en
  "schedule.set": "Shares {when}. Change the time", // en
  "schedule.shortWhen": "{day} {time}", // en
  "schedule.clear": "Share now instead", // en
  "schedule.title": "Schedule update", // en
  "schedule.note": "The update is sealed on this device now, so Parley holds it without being able to read it. It’s shared at this time and lasts 24 hours from then. You can change or cancel it from My status.", // en
  "schedule.confirm": "Schedule for {when}", // en
  "schedule.shareLater": "Schedule update", // en
  "schedule.booked": "Update scheduled for {when}", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.hidden": "Scheduled on another device", // en
  "scheduled.label": "Scheduled update: {what}, shares {when}", // en
  "scheduled.closeLine": "Close friends · {what}", // en
  "scheduled.edit": "Change the scheduled update", // en
  "scheduled.cancel": "Cancel the scheduled update", // en
  "scheduled.editTitle": "Scheduled update", // en
  "scheduled.editNote": "It’s shared at the new time and lasts 24 hours from then.", // en
  "scheduled.save": "Save for {when}", // en
  "scheduled.shareNow": "Share now", // en
  "scheduled.cancelShort": "Cancel it", // en
  "scheduled.moved": "Update now shares {when}", // en
  "scheduled.sharedNow": "Update shared", // en
  "scheduled.cancelTitle": "Cancel this scheduled update?", // en
  "scheduled.cancelBody": "It won’t be shared. Its photo or video is deleted from Parley’s server, and nobody it mentions gets a note.", // en
  "scheduled.keep": "Keep it", // en
  "scheduled.cancelConfirm": "Cancel update", // en
  "scheduled.cancelled": "Scheduled update cancelled", // en
  "scheduled.mentionNote": "Mention in your scheduled update", // en
  "archive.title": "Archive", // en
  "archive.open_one": "Archive, {count} update kept on this device", // en
  "archive.open_other": "Archive, {count} updates kept on this device", // en
  "archive.rowSub_one": "{count} update kept on this device", // en
  "archive.rowSub_other": "{count} updates kept on this device", // en
  "archive.onlyHere": "On this device only", // en
  "archive.settings": "Archive settings", // en
  "archive.offTitle": "The archive is off on this device", // en
  "archive.offText": "New updates aren’t kept here. Turn on “Keep my updates in the archive on this device” to keep them.", // en
  "archive.emptyTitle": "Nothing in your archive yet", // en
  "archive.emptyText": "Your updates are kept here after they leave your status, on this device only.", // en
  "archive.count_one": "{count} update", // en
  "archive.count_other": "{count} updates", // en
  "archive.tile": "{what}, {date}", // en
  "archive.liveLabel": "{label}, still on your status", // en
  "archive.viewer": "Archived update", // en
  "archive.shareAgain": "Share again", // en
  "archive.delete": "Delete from archive", // en
  "archive.deleteTitle": "Delete from the archive?", // en
  "archive.deleteBody": "It’s deleted from this device. If it’s still on your status, it stays there until it expires.", // en
  "archive.gone": "That update isn’t in the archive on this device any more.", // en
  "archive.setting": "Keep my updates in the archive on this device", // en
  "archive.settingNote": "Your updates are kept on this device only, never on Parley’s server, so you can see them and share them again after they expire. Up to your latest {max}. Signing out of this browser clears them.", // en
  "archive.clear": "Clear the archive on this device", // en
  "archive.clearTitle": "Clear the archive?", // en
  "archive.clearBody_one": "{count} update kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearBody_other": "{count} updates kept on this device will be deleted. Your status doesn’t change.", // en
  "archive.clearConfirm": "Clear", // en
  "archive.cleared": "Archive cleared", // en
};

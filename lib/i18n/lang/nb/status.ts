import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const nb: Translation<typeof en> = {
  "privacyButton": "Statusvpersonvern",
  "newText": "Ny tekstoppdatering",
  "mine.title": "Min status",
  "mine.label_one": "Min status, {count} oppdatering",
  "mine.label_other": "Min status, {count} oppdateringer",
  "mine.add": "Min status: legg til en statusoppdatering",
  "mine.summary_one": "{count} oppdatering · {time}",
  "mine.summary_other": "{count} oppdateringer · {time}",
  "mine.tapToAdd": "Trykk for å legge til en statusoppdatering",
  "mine.addMore": "Legg til i min status",
  "recent": "Nylige oppdateringer",
  "viewed": "Sette oppdateringer",
  "muted": "Dempede oppdateringer",
  "empty.title": "Ingen oppdateringer fra kontaktene dine ennå",
  "empty.text": "Del en tanke, et bilde eller en kort video for å starte.",
  "mute": "Demp oppdateringer",
  "unmute": "Slå på lyd for oppdateringer",
  "mutedToast": "{name}s oppdateringer er dempet",
  "unmutedToast": "{name}s oppdateringer har fått lyd igjen",
  "newUpdate": "Ny oppdatering",
  "tile.photo": "bildeoppdatering",
  "tile.video": "videooppdatering",
  "tile.label": "{name}: {what}", // en
  "tile.labelMany_one": "{name}: {what}, {count} oppdatering",
  "tile.labelMany_other": "{name}: {what}, {count} oppdateringer",
  "tile.more": "Mer fra {name}",
  "audience.contacts": "Kontaktene dine",
  "audience.except_one": "Kontaktene dine unntatt {count} person",
  "audience.except_other": "Kontaktene dine unntatt {count} personer",
  "audience.only_one": "Bare {count} person",
  "audience.only_other": "Bare {count} personer",
  "audience.noOne": "Ingen ennå",
  "audience.change": "Endre",
  "compose.videoType": "Del en MP4-, WebM- eller QuickTime-video.",
  "compose.videoSize": "Videooppdateringer kan være opptil {size}.",
  "compose.lengthUnknown": "Lengden på videoen kunne ikke leses.",
  "compose.tooLong": "Videooppdateringer kan vare opptil {max} sekunder. Denne er {length}.",
  "compose.unreadable": "Filen kunne ikke leses.",
  "compose.failed": "Oppdateringen kunne ikke deles. Prøv igjen.",
  "compose.photoAlt": "Bildet som skal deles",
  "compose.videoAlt": "Videoen som skal deles",
  "compose.captionPlaceholder": "Legg til en bildetekst",
  "compose.caption": "Bildetekst",
  "compose.sharing": "Deler…",
  "compose.shareVideo": "Del video",
  "compose.sharePhoto": "Del bilde",
  "compose.placeholder": "Skriv en status",
  "compose.textLabel": "Statustekst",
  "compose.share": "Del oppdatering",
  "compose.photoOrVideo": "Bilde eller video",
  "story.label": "{name}s oppdatering",
  "story.reacted": "Du reagerte {emoji} på {name}s oppdatering",
  "story.replySent": "Svar sendt til {name}",
  "story.paused": "Pauset",
  "story.play": "Spill av",
  "story.pause": "Pause", // en
  "story.mute": "Demp",
  "story.unmute": "Slå på lyd",
  "story.delete": "Slett oppdatering",
  "story.close": "Lukk oppdateringer",
  "story.photoFrom": "Bilde fra {name}",
  "story.videoFrom": "Video fra {name}",
  "story.playVideo": "Spill av video",
  "story.previous": "Forrige oppdatering",
  "story.next": "Neste oppdatering",
  "story.noViews": "Ingen visninger ennå",
  "story.views_one": "{count} visning",
  "story.views_other": "{count} visninger",
  "story.reactions_one": "{count} reaksjon",
  "story.reactions_other": "{count} reaksjoner",
  "story.viewsAndReactions": "{views}, {reactions}", // en
  "story.quick": "Hurtigreaksjoner",
  "story.reactWith": "Reager med {emoji}",
  "story.moreReactions": "Flere reaksjoner",
  "story.reactTo": "Reager på oppdatering",
  "story.reactToMine": "Reager på oppdatering (du reagerte {emoji})",
  "story.replyTo": "Svar til {name}",
  "story.replyLabel": "Svar på oppdatering",
  "story.sendReply": "Send svar",
  "story.deleteTitle": "Slette denne oppdateringen?",
  "story.deleteBody": "Den forsvinner for alle som kan se den, med en gang. Svar som allerede er sendt, blir i chattene deres.",
  "story.deleted": "Oppdateringen er slettet",
  "viewers.title_one": "Sett av {count}",
  "viewers.title_other": "Sett av {count}",
  "viewers.views": "Visninger",
  "viewers.reactions": "Reaksjoner",
  "viewers.none": "Ingen har sett denne oppdateringen ennå.",
  "viewers.reacted": "Reagerte {emoji}",
  "privacy.title": "Status", // en
  "privacy.question": "Hvem kan se statusoppdateringene mine",
  "privacy.contactsSub": "Alle du har chattet med eller ringt",
  "privacy.except": "Mine kontakter unntatt…",
  "privacy.exceptSub": "Skjult for {who}",
  "privacy.exceptEmpty": "Velg hvem som ikke skal se oppdateringene dine",
  "privacy.only": "Del bare med…",
  "privacy.onlySub": "Delt med {who}",
  "privacy.onlyEmpty": "Velg hvem som ser oppdateringene dine",
  "privacy.people_one": "{count} person", // en
  "privacy.people_other": "{count} personer",
  "privacy.sharedAll": "Status delt med alle kontaktene dine",
  "privacy.hiddenFrom": "Status skjult for {who}",
  "privacy.sharedOnly": "Status delt bare med {who}",
  "privacy.sharedNone": "Status delt med ingen",
  "privacy.note": "Endringene gjelder også oppdateringer du allerede har delt. Den som utelates, slutter å se dem med en gang.",
  "privacy.exceptAll": "Alle kontaktene dine vil se oppdateringene dine",
  "privacy.exceptCount_one": "{count} person vil ikke se oppdateringene dine",
  "privacy.exceptCount_other": "{count} personer vil ikke se oppdateringene dine",
  "privacy.onlyNone": "Ingen vil se oppdateringene dine",
  "privacy.onlyCount_one": "{count} person vil se oppdateringene dine",
  "privacy.onlyCount_other": "{count} personer vil se oppdateringene dine",
  "privacy.hideFrom": "Skjul status for…",
  "privacy.shareWith": "Del status med…",
  "privacy.search": "Søk i kontaktene dine",
  "privacy.loading": "Laster kontaktene dine…",
  "privacy.noContacts": "Ingen kontakter ennå. Folk blir kontakter når du deler en chat eller en gruppe med dem, eller ringer dem.",
  "privacy.noMatch": "Ingen kontakt samsvarer med det.",
  "mine.sending": "Sender… {percent}",
  "mine.failed": "Kunne ikke sende. Trykk for å prøve igjen",
  "mine.retryLabel": "Min status: en oppdatering ble ikke sendt. Prøv igjen",
  "mine.discard": "Forkast oppdateringen som ikke ble sendt",
  "time.justNow": "Nettopp",
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Lukk uten å dele",
  "compose.emoji": "Emoji", // en
  "compose.font": "Skrifttype: {name}",
  "compose.backgrounds": "Bakgrunner",
  "bg.teal": "Blågrønn",
  "bg.green": "Grønn",
  "bg.blue": "Blå",
  "bg.indigo": "Indigo", // en
  "bg.violet": "Fiolett",
  "bg.magenta": "Magenta", // en
  "bg.rose": "Rosa",
  "bg.coral": "Korall",
  "bg.orange": "Oransje",
  "bg.amber": "Rav",
  "bg.slate": "Skifer",
  "bg.midnight": "Midnatt",
  "bg.cream": "Krem",
  "compose.audience": "Hvem som kan se dette: {audience}",
  "compose.tooLongTitle": "Denne videoen er {length}",
  "compose.tooLongText": "Videooppdateringer kan vare opptil {max} sekunder. Velg et kortere klipp.",
  "compose.chooseAnother": "Velg en annen video",
  "font.sans": "Ren",
  "font.serif": "Serif", // en
  "font.hand": "Håndskrift",
  "font.condensed": "Smal",
  "font.mono": "Skrivemaskin",
  "story.more": "Flere valg",
  "story.message": "Send melding til {name}",
  "story.collageFrom_one": "Kollasj av {count} bilde fra {name}",
  "story.collageFrom_other": "Kollasj av {count} bilder fra {name}",
  "tile.voice": "taleoppdatering",
  "tile.collage": "kollasjoppdatering",
  "compose.removeLink": "Fjern forhåndsvisningen av lenken",
  "compose.videoSmaller": "Omtrent {size} etter komprimering",
  "mention.list": "Personer å nevne",
  "mention.add": "Nevn noen",
  "mention.you": "Nevnte deg",
  "mention.alert": "{name} nevnte deg i statusen sin",
  "mention.alertBody": "Statusoppdatering",
  "reshare.from": "Delt videre fra {name}",
  "reshare.button": "Del videre",
  "reshare.failed": "Den oppdateringen kunne ikke åpnes for å deles videre.",
  "reshare.gone": "Den oppdateringen er ikke tilgjengelig lenger.",
  "sticker.add": "Legg til et spørsmål eller en avstemning",
  "sticker.title": "Legg til et klistremerke",
  "sticker.editTitle": "Endre klistremerket",
  "sticker.remove": "Fjern klistremerket",
  "sticker.kind": "Klistremerke",
  "sticker.question": "Spørsmål",
  "sticker.poll": "Avstemning",
  "sticker.questionDefault": "Spør meg om hva som helst",
  "sticker.questionLabel": "Spørsmålet ditt",
  "sticker.questionNote": "Svarene kommer til deg som private svar i chattene dine. Ingen andre ser dem.",
  "sticker.pollQuestion": "Still et spørsmål",
  "sticker.pollNote": "Bare du ser resultatene og hvem som stemte på hva. Stemmene er ende-til-ende-krypterte.",
  "sticker.answerPlaceholder": "Skriv noe…",
  "sticker.answerLabel": "Svar på spørsmålet til {name}",
  "sticker.answerSend": "Send svar",
  "sticker.answerSent": "Sendt til {name}",
  "sticker.answersToChats": "Svar kommer til chattene dine",
  "sticker.votes_one": "{count} stemme",
  "sticker.votes_other": "{count} stemmer",
  "sticker.votesFor_one": "{count} stemme",
  "sticker.votesFor_other": "{count} stemmer",
  "sticker.noVotes": "Ingen stemmer ennå",
  "sticker.onlyOwner": "Bare {name} ser resultatene",
  "sticker.onlyYou": "Bare du ser resultatene",
  "sticker.results": "Avstemningsresultater",
  "sticker.votersFor": "Hvem som stemte på {option}",
  "sticker.voted": "Du stemte på {option}",
  "voice.title": "Ny taleoppdatering",
  "voice.record": "Spill inn en taleoppdatering",
  "voice.prompt": "Si noe",
  "voice.hint": "Opptil {max} sekunder",
  "voice.start": "Start opptak",
  "voice.stop": "Stopp opptaket",
  "voice.recording": "Tar opp…",
  "voice.ready": "Lytt gjennom, og del så",
  "voice.again": "Ta opp på nytt",
  "voice.play": "Spill av",
  "voice.pause": "Pause", // en
  "voice.share": "Del taleoppdatering",
  "collage.open": "Lag en kollasj",
  "collage.title": "Ny kollasj",
  "collage.layouts": "Oppsett",
  "collage.layout.2-cols": "Side om side",
  "collage.layout.2-rows": "Én over den andre",
  "collage.layout.3-top": "Ett stort, to under",
  "collage.layout.3-rows": "Tre rader",
  "collage.layout.3-side": "Ett høyt, to ved siden av",
  "collage.layout.4-grid": "Rutenett med fire",
  "collage.layout.4-top": "Ett stort, tre under",
  "collage.layout.4-rows": "Fire rader",
  "collage.layout.5-split": "To over, tre under",
  "collage.layout.5-top": "Ett stort, fire under",
  "collage.layout.6-grid": "To på tvers, tre nedover",
  "collage.layout.6-tall": "Tre på tvers, to nedover",
  "collage.photo": "Bilde {n} av {count}",
  "collage.swap": "Bytt plass med neste bilde",
  "collage.remove": "Ta ut dette bildet",
  "collage.add": "Legg til bilder",
  "collage.share": "Del kollasj",
  "collage.tooMany": "En kollasj kan ha opptil {max} bilder.",
  "collage.needTwo": "Velg {min} til {max} bilder til en kollasj.",
  "strip.yourStory": "Din historie",
  "empty.addStory": "Legg til en historie",
  "story.replyPill": "Send melding",
  "story.seenBy": "Sett av",
  "compose.tools": "Verktøy for historien",
  "music.title": "Musikk",
  "music.add": "Legg til musikk",
  "music.change": "Musikk: {title}. Endre",
  "music.remove": "Fjern musikk",
  "music.choose": "Velg en sang",
  "music.chooseNote": "Fra musikken på telefonen eller datamaskinen din. De 15 sekundene du velger, spilles av sammen med oppdateringen din.",
  "music.tooBig": "Den filen er for stor. Velg en sang under 60 MB.",
  "music.unreadable": "Den filen kan ikke spilles av. Velg en annen sang.",
  "music.listen": "Lytt",
  "music.stop": "Stopp",
  "music.part": "Delen av sangen som spilles av",
  "music.dragNote": "Dra langs sangen for å velge de 15 sekundene som spilles av.",
  "music.another": "Velg en annen",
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

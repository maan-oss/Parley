import type { Translation } from "../../types";
import type { en } from "../../ns/status";

export const hr: Translation<typeof en> = {
  "privacyButton": "Privatnost statusa",
  "newText": "Novo tekstualno ažuriranje",
  "mine.title": "Moj status",
  "mine.label_one": "Moj status, {count} ažuriranje",
  "mine.label_other": "Moj status, {count} ažuriranja",
  "mine.label_few": "Moj status, {count} ažuriranja",
  "mine.add": "Moj status: dodajte ažuriranje statusa",
  "mine.summary_one": "{count} ažuriranje · {time}",
  "mine.summary_other": "{count} ažuriranja · {time}",
  "mine.summary_few": "{count} ažuriranja · {time}",
  "mine.tapToAdd": "Dodirnite za dodavanje ažuriranja statusa",
  "mine.addMore": "Dodaj u moj status",
  "recent": "Nedavna ažuriranja",
  "viewed": "Pogledana ažuriranja",
  "muted": "Utišana ažuriranja",
  "empty.title": "Još nema ažuriranja od vaših kontakata",
  "empty.text": "Podijelite misao, fotografiju ili kratki video da započnete.",
  "mute": "Utišaj ažuriranja",
  "unmute": "Uključi zvuk ažuriranjima",
  "mutedToast": "Ažuriranja osobe {name} su utišana",
  "unmutedToast": "Ažuriranjima osobe {name} vraćen je zvuk",
  "newUpdate": "Novo ažuriranje",
  "tile.photo": "ažuriranje s fotografijom",
  "tile.video": "ažuriranje s videom",
  "tile.label": "{name}: {what}", // en
  "tile.labelMany_one": "{name}: {what}, {count} ažuriranje",
  "tile.labelMany_other": "{name}: {what}, {count} ažuriranja",
  "tile.labelMany_few": "{name}: {what}, {count} ažuriranja",
  "tile.more": "Više od osobe {name}",
  "audience.contacts": "Vaši kontakti",
  "audience.except_one": "Vaši kontakti osim {count} osobe",
  "audience.except_other": "Vaši kontakti osim {count} osoba",
  "audience.except_few": "Vaši kontakti osim {count} osobe",
  "audience.only_one": "Samo {count} osoba",
  "audience.only_other": "Samo {count} osoba",
  "audience.only_few": "Samo {count} osobe",
  "audience.noOne": "Još nitko",
  "audience.change": "Promijeni",
  "compose.videoType": "Podijelite video u formatu MP4, WebM ili QuickTime.",
  "compose.videoSize": "Video ažuriranja mogu biti veličine do {size}.",
  "compose.lengthUnknown": "Duljina tog videa nije mogla biti pročitana.",
  "compose.tooLong": "Video ažuriranja mogu trajati najviše {max} sekundi. Ovaj traje {length}.",
  "compose.unreadable": "Tu datoteku nije bilo moguće pročitati.",
  "compose.failed": "Ažuriranje nije moguće podijeliti. Pokušajte ponovo.",
  "compose.photoAlt": "Fotografija za dijeljenje",
  "compose.videoAlt": "Video za dijeljenje",
  "compose.captionPlaceholder": "Dodajte opis",
  "compose.caption": "Opis",
  "compose.sharing": "Dijeljenje…",
  "compose.shareVideo": "Podijeli video",
  "compose.sharePhoto": "Podijeli fotografiju",
  "compose.placeholder": "Upišite status",
  "compose.textLabel": "Tekst statusa",
  "compose.share": "Podijeli ažuriranje",
  "compose.photoOrVideo": "Fotografija ili video",
  "story.label": "Ažuriranje osobe {name}",
  "story.reacted": "Reagirali ste s {emoji} na ažuriranje osobe {name}",
  "story.replySent": "Odgovor poslan osobi {name}",
  "story.paused": "Pauzirano",
  "story.play": "Reproduciraj",
  "story.pause": "Pauziraj",
  "story.mute": "Isključi zvuk",
  "story.unmute": "Uključi zvuk",
  "story.delete": "Izbriši ažuriranje",
  "story.close": "Zatvori ažuriranja",
  "story.photoFrom": "Fotografija od osobe {name}",
  "story.videoFrom": "Video od osobe {name}",
  "story.playVideo": "Pusti video",
  "story.previous": "Prethodno ažuriranje",
  "story.next": "Sljedeće ažuriranje",
  "story.noViews": "Još nema pregleda",
  "story.views_one": "{count} pregled",
  "story.views_other": "{count} pregleda",
  "story.views_few": "{count} pregleda",
  "story.reactions_one": "{count} reakcija",
  "story.reactions_other": "{count} reakcija",
  "story.reactions_few": "{count} reakcije",
  "story.viewsAndReactions": "{views}, {reactions}", // en
  "story.quick": "Brze reakcije",
  "story.reactWith": "Reagiraj s {emoji}",
  "story.moreReactions": "Više reakcija",
  "story.reactTo": "Reagiraj na ažuriranje",
  "story.reactToMine": "Reagiraj na ažuriranje (reagirali ste s {emoji})",
  "story.replyTo": "Odgovori osobi {name}",
  "story.replyLabel": "Odgovori na ažuriranje",
  "story.sendReply": "Pošalji odgovor",
  "story.deleteTitle": "Izbrisati ovo ažuriranje?",
  "story.deleteBody": "Nestaje odmah za sve koji ga mogu vidjeti. Odgovori koji su već poslani ostaju u njihovim razgovorima.",
  "story.deleted": "Ažuriranje izbrisano",
  "viewers.title_one": "Pregledala je {count} osoba",
  "viewers.title_other": "Pregledalo je {count} osoba",
  "viewers.title_few": "Pregledale su {count} osobe",
  "viewers.views": "Pregledi",
  "viewers.reactions": "Reakcije",
  "viewers.none": "Ovo ažuriranje još nitko nije pogledao.",
  "viewers.reacted": "Reakcija {emoji}",
  "privacy.title": "Status", // en
  "privacy.question": "Tko može vidjeti moja ažuriranja statusa",
  "privacy.contactsSub": "Svi s kojima razgovarate ili ste ih zvali",
  "privacy.except": "Moji kontakti osim…",
  "privacy.exceptSub": "Skriveno od: {who}",
  "privacy.exceptEmpty": "Odaberite tko neće vidjeti vaša ažuriranja",
  "privacy.only": "Dijeli samo s…",
  "privacy.onlySub": "Dijeljeno s: {who}",
  "privacy.onlyEmpty": "Odaberite tko vidi vaša ažuriranja",
  "privacy.people_one": "{count} osoba",
  "privacy.people_other": "{count} osoba",
  "privacy.people_few": "{count} osobe",
  "privacy.sharedAll": "Status se dijeli sa svim vašim kontaktima",
  "privacy.hiddenFrom": "Status je skriven od: {who}",
  "privacy.sharedOnly": "Status se dijeli samo s: {who}",
  "privacy.sharedNone": "Status se ne dijeli ni s kim",
  "privacy.note": "Promjene se odnose i na ažuriranja koja ste već podijelili. Osoba koja je isključena odmah prestaje ih vidjeti.",
  "privacy.exceptAll": "Svi vaši kontakti vidjet će vaša ažuriranja",
  "privacy.exceptCount_one": "{count} osoba neće vidjeti vaša ažuriranja",
  "privacy.exceptCount_other": "{count} osoba neće vidjeti vaša ažuriranja",
  "privacy.exceptCount_few": "{count} osobe neće vidjeti vaša ažuriranja",
  "privacy.onlyNone": "Nitko neće vidjeti vaša ažuriranja",
  "privacy.onlyCount_one": "{count} osoba će vidjeti vaša ažuriranja",
  "privacy.onlyCount_other": "{count} osoba će vidjeti vaša ažuriranja",
  "privacy.onlyCount_few": "{count} osobe će vidjeti vaša ažuriranja",
  "privacy.hideFrom": "Sakrij status od…",
  "privacy.shareWith": "Dijeli status s…",
  "privacy.search": "Pretražite svoje kontakte",
  "privacy.loading": "Učitavanje vaših kontakata…",
  "privacy.noContacts": "Još nema kontakata. Osobe postaju vaši kontakti kad s njima podijelite razgovor ili grupu ili ih nazovete.",
  "privacy.noMatch": "Nijedan kontakt ne odgovara.",
  "mine.sending": "Slanje… {percent}",
  "mine.failed": "Slanje nije uspjelo. Dodirnite za ponovni pokušaj",
  "mine.retryLabel": "Moj status: ažuriranje nije poslano. Pokušajte ponovo",
  "mine.discard": "Odbaci ažuriranje koje nije poslano",
  "time.justNow": "Upravo sada",
  "time.dayAt": "{day}, {time}", // en
  "compose.close": "Zatvori bez dijeljenja",
  "compose.emoji": "Emoji", // en
  "compose.font": "Font: {name}", // en
  "compose.backgrounds": "Pozadine",
  "bg.teal": "Tirkizna",
  "bg.green": "Zelena",
  "bg.blue": "Plava",
  "bg.indigo": "Indigo", // en
  "bg.violet": "Ljubičasta",
  "bg.magenta": "Magenta", // en
  "bg.rose": "Ružičasta",
  "bg.coral": "Koraljna",
  "bg.orange": "Narančasta",
  "bg.amber": "Jantarna",
  "bg.slate": "Sivoplava",
  "bg.midnight": "Ponoćno plava",
  "bg.cream": "Krem",
  "compose.audience": "Tko ovo može vidjeti: {audience}",
  "compose.tooLongTitle": "Ovaj video traje {length}",
  "compose.tooLongText": "Video ažuriranja mogu trajati najviše {max} sekundi. Odaberite kraći isječak.",
  "compose.chooseAnother": "Odaberite drugi video",
  "font.sans": "Čisti",
  "font.serif": "Serif", // en
  "font.hand": "Rukopis",
  "font.condensed": "Sažeti",
  "font.mono": "Pisaći stroj",
  "story.more": "Više opcija",
  "story.message": "Pošalji poruku osobi {name}",
  "story.collageFrom_one": "Kolaž osobe {name}: {count} fotografija",
  "story.collageFrom_other": "Kolaž osobe {name}: {count} fotografija",
  "story.collageFrom_few": "Kolaž osobe {name}: {count} fotografije",
  "tile.voice": "glasovno ažuriranje",
  "tile.collage": "ažuriranje s kolažem",
  "compose.removeLink": "Ukloni pregled poveznice",
  "compose.videoSmaller": "Oko {size} nakon smanjivanja",
  "mention.list": "Osobe za spominjanje",
  "mention.add": "Spomeni nekoga",
  "mention.you": "Spomenuli su vas",
  "mention.alert": "{name} vas je spomenuo/spomenula u svom statusu",
  "mention.alertBody": "Ažuriranje statusa",
  "reshare.from": "Ponovno podijeljeno od osobe {name}",
  "reshare.button": "Podijeli ponovo",
  "reshare.failed": "Ažuriranje nije bilo moguće otvoriti za ponovno dijeljenje.",
  "reshare.gone": "To ažuriranje više nije dostupno.",
  "sticker.add": "Dodaj pitanje ili anketu",
  "sticker.title": "Dodaj naljepnicu",
  "sticker.editTitle": "Promijeni naljepnicu",
  "sticker.remove": "Ukloni naljepnicu",
  "sticker.kind": "Naljepnica",
  "sticker.question": "Pitanje",
  "sticker.poll": "Anketa",
  "sticker.questionDefault": "Pitajte me što god želite",
  "sticker.questionLabel": "Vaše pitanje",
  "sticker.questionNote": "Odgovori stižu vama kao privatni odgovori u vaše razgovore. Nitko drugi ih ne vidi.",
  "sticker.pollQuestion": "Postavite pitanje",
  "sticker.pollNote": "Samo vi vidite rezultate i tko je za što glasovao. Glasovi su šifrirani od kraja do kraja.",
  "sticker.answerPlaceholder": "Upišite nešto…",
  "sticker.answerLabel": "Odgovorite na pitanje osobe {name}",
  "sticker.answerSend": "Pošalji odgovor",
  "sticker.answerSent": "Poslano osobi {name}",
  "sticker.answersToChats": "Odgovori stižu u vaše razgovore",
  "sticker.votes_one": "{count} glas",
  "sticker.votes_other": "{count} glasova",
  "sticker.votes_few": "{count} glasa",
  "sticker.votesFor_one": "{count} glas",
  "sticker.votesFor_other": "{count} glasova",
  "sticker.votesFor_few": "{count} glasa",
  "sticker.noVotes": "Još nema glasova",
  "sticker.onlyOwner": "Rezultate vidi samo {name}",
  "sticker.onlyYou": "Rezultate ćete vidjeti samo vi",
  "sticker.results": "Rezultati ankete",
  "sticker.votersFor": "Tko je glasovao za: {option}",
  "sticker.voted": "Glasovali ste za: {option}",
  "voice.title": "Novo glasovno ažuriranje",
  "voice.record": "Snimi glasovno ažuriranje",
  "voice.prompt": "Recite nešto",
  "voice.hint": "Do {max} sekundi",
  "voice.start": "Započni snimanje",
  "voice.stop": "Zaustavi snimanje",
  "voice.recording": "Snimanje…",
  "voice.ready": "Poslušajte snimku, zatim podijelite",
  "voice.again": "Snimi ponovo",
  "voice.play": "Reproduciraj",
  "voice.pause": "Pauziraj",
  "voice.share": "Podijeli glasovno ažuriranje",
  "collage.open": "Napravi kolaž",
  "collage.title": "Novi kolaž",
  "collage.layouts": "Rasporedi",
  "collage.layout.2-cols": "Jedna do druge",
  "collage.layout.2-rows": "Jedna iznad druge",
  "collage.layout.3-top": "Jedna velika, dvije ispod",
  "collage.layout.3-rows": "Tri reda",
  "collage.layout.3-side": "Jedna visoka, dvije pored nje",
  "collage.layout.4-grid": "Mreža od četiri",
  "collage.layout.4-top": "Jedna velika, tri ispod",
  "collage.layout.4-rows": "Četiri reda",
  "collage.layout.5-split": "Dvije iznad, tri ispod",
  "collage.layout.5-top": "Jedna velika, četiri ispod",
  "collage.layout.6-grid": "Dvije u širinu, tri u visinu",
  "collage.layout.6-tall": "Tri u širinu, dvije u visinu",
  "collage.photo": "Fotografija {n} od {count}",
  "collage.swap": "Zamijeni sa sljedećom fotografijom",
  "collage.remove": "Ukloni ovu fotografiju",
  "collage.add": "Dodaj fotografije",
  "collage.share": "Podijeli kolaž",
  "collage.tooMany": "Kolaž može imati najviše {max} fotografija.",
  "collage.needTwo": "Odaberite od {min} do {max} fotografija za kolaž.",
  "strip.yourStory": "Tvoja priča",
  "empty.addStory": "Dodaj priču",
  "story.replyPill": "Pošalji poruku",
  "story.seenBy": "Pogledali su",
  "compose.tools": "Alati za priču",
  "music.title": "Glazba",
  "music.add": "Dodaj glazbu",
  "music.change": "Glazba: {title}. Promijeni",
  "music.remove": "Ukloni glazbu",
  "music.choose": "Odaberite pjesmu",
  "music.chooseNote": "Iz glazbe na vašem telefonu ili računalu. Odabranih 15 sekundi reproducira se uz vaše ažuriranje.",
  "music.tooBig": "Ta je datoteka prevelika. Odaberite pjesmu manju od 60 MB.",
  "music.unreadable": "Ta se datoteka ne može reproducirati. Odaberite drugu pjesmu.",
  "music.listen": "Slušaj",
  "music.stop": "Zaustavi",
  "music.part": "Dio pjesme koji se reproducira",
  "music.dragNote": "Povlačite po pjesmi da odaberete 15 sekundi koje se reproduciraju.",
  "music.another": "Odaberi drugu",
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

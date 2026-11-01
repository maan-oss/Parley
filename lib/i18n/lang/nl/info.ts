import type { Translation } from "../../types";
import type { en } from "../../ns/info";

export const nl: Translation<typeof en> = {
  "gone": "Deze chat staat hier niet meer.",
  "lockedChat": "Vergrendelde chat",
  "groupInfo": "Groepsinfo",
  "contactInfo": "Contactinfo",
  "channelInfo": "Kanaalinfo",
  "backToChat": "Terug naar chat",
  "them": "hen",
  "admin": "Beheerder",
  "memberAdmin": "{name}, beheerder",
  "members_one": "{count} lid",
  "members_other": "{count} leden",
  "subtitle.group_one": "Groep · {count} lid",
  "subtitle.group_other": "Groep · {count} leden",
  "subtitle.channel_one": "Kanaal · {count} lid",
  "subtitle.channel_other": "Kanaal · {count} leden",
  "partOf": "Onderdeel van {name}",
  "editName": "Groepsnaam bewerken",
  "editDescription": "Groepsbeschrijving bewerken",
  "description.add": "Groepsbeschrijving toevoegen",
  "description.addHint": "Vertel mensen waar de groep voor is",
  "groupName": "Groepsnaam",
  "groupDescription": "Groepsbeschrijving",
  "descriptionLabel": "Beschrijving",
  "descriptionHint": "Iedereen in de groep ziet de beschrijving, en ook wie de uitnodigingslink opent.",
  "photo.updated": "Groepsfoto bijgewerkt",
  "photo.removed": "Groepsfoto verwijderd",
  "action.audio": "Audio", // en
  "action.video": "Video", // en
  "action.schedule": "Inplannen",
  "action.addPeople": "Mensen toevoegen",
  "addNoMatch": "Niemand op Parley komt daarmee overeen.",
  "added": "{name} toegevoegd",
  "addedSomeone": "Toegevoegd",
  "shortcutAdded": "Snelkoppeling toegevoegd aan Chats",
  "shortcutHint": "Staat bovenaan in Chats",
  "disappearingAfter": "Na {length}",
  "permissions": "Groepsrechten",
  "export": "Chat exporteren",
  "joinApproval.title": "Nieuwe leden goedkeuren",
  "joinApproval.onHint": "Mensen die via de link meedoen, wachten tot een beheerder hen goedkeurt.",
  "joinApproval.offHint": "Iedereen met de uitnodigingslink kan meedoen.",
  "requests.title": "Openstaande verzoeken",
  "requests.hint": "Zij hebben via de uitnodigingslink gevraagd om mee te doen.",
  "requests.empty": "Niemand wacht om mee te doen.",
  "requests.approve": "Goedkeuren",
  "requests.decline": "Weigeren",
  "privacy.title": "Geavanceerde chatprivacy",
  "privacy.onHint": "Exporteren, doorsturen en media opslaan staan hier uit.",
  "privacy.offHint": "Stop het exporteren, doorsturen en opslaan van media uit deze chat.",
  "privacy.adminsOnly": "Alleen beheerders kunnen dit wijzigen.",
  "exported": "Chat geëxporteerd",
  "exportFile": "{name} - chatexport.txt",
  "media.title": "Media, links en documenten",
  "media.none": "Nog geen foto’s gedeeld",
  "media.photos_one": "{count} foto",
  "media.photos_other": "{count} foto’s",
  "media.documents_one": "{count} document", // en
  "media.documents_other": "{count} documenten",
  "clear.title": "Deze chat wissen?",
  "clear.body": "Berichten worden uit uw kopie van deze chat verwijderd.",
  "clear.action": "Chat wissen",
  "block.blockName": "{name} blokkeren",
  "block.unblockName": "{name} deblokkeren",
  "encryption.title": "Versleuteling",
  "encryption.subtitle": "Berichten zijn eind-tot-eind versleuteld. Tik om te verifiëren.",
  "encryption.sheet": "Veiligheidsnummer",
  "encryption.explain": "Vergelijk deze nummers met {name} op hun telefoon. Als ze overeenkomen, kunnen alleen jullie twee deze chat lezen.",
  "encryption.working": "Nummer wordt berekend…",
  "encryption.failed": "Het nummer kon niet worden berekend. Probeer het zo meteen opnieuw.",
  "encryption.groupTitle": "Berichten en oproepen zijn eind-tot-eind versleuteld",
  "encryption.groupExplain": "Alleen de mensen in deze groep kunnen ze lezen, beluisteren of delen. Zelfs de Parley-server niet.",
  "encryption.groupSealed": "Eind-tot-eind versleuteld",
  "encryption.groupMessages": "Berichten, foto’s, video’s, spraakberichten en documenten",
  "encryption.groupPolls": "Peilingen en gedeelde locaties",
  "encryption.groupCalls": "Spraak- en video-oproepen",
  "encryption.groupName": "De naam en beschrijving van de groep",
  "block.title": "{name} blokkeren?",
  "block.body": "Zij kunnen u geen berichten of oproepen sturen, en u ziet elkaars updates niet.",
  "block.action": "Blokkeren",
  "report.group": "Groep melden",
  "report.contact": "Contact melden",
  "report.title": "Deze chat melden?",
  "report.body": "Parley bewaart een registratie van deze melding. Verder verandert er niets in de chat.",
  "report.action": "Melden",
  "report.done": "Gemeld. Bedankt dat u Parley veilig houdt.",
  "exit.action": "Groep verlaten",
  "exit.title": "Deze groep verlaten?",
  "exit.body": "U krijgt geen berichten meer uit deze groep.",
  "exit.bodyHeir": "U krijgt geen berichten meer uit deze groep. U bent de enige beheerder, dus {name} wordt beheerder.",
  "exit.bodyHeirUnknown": "U krijgt geen berichten meer uit deze groep. U bent de enige beheerder, dus het langst aanwezige lid wordt beheerder.",
  "delete.title": "Deze chat verwijderen?",
  "delete.body": "De chat en de berichten worden uit uw kopie verwijderd. Hij komt terug als de ander weer schrijft.",
  "delete.groupTitle": "Groep verlaten en verwijderen?",
  "delete.groupBody": "U verlaat de groep en de berichten worden uit uw kopie verwijderd.",
  "delete.groupAction": "Verlaten en verwijderen",
  "member.message": "{name} een bericht sturen",
  "member.dismiss": "Als beheerder verwijderen",
  "member.dismissTitle": "{name} als beheerder verwijderen?",
  "member.dismissBody": "{name} blijft in de groep, zonder beheerdersrechten.",
  "member.promote": "Groepsbeheerder maken",
  "member.promoteTitle": "{name} tot groepsbeheerder maken?",
  "member.promoteBody": "Beheerders kunnen de groepsinformatie en -rechten wijzigen, mensen toevoegen en verwijderen, en andere beheerders aanstellen.",
  "member.promoteAction": "Beheerder maken",
  "member.remove": "{name} verwijderen",
  "member.removeTitle": "{name} uit “{group}” verwijderen?",
  "member.removeBody": "{name} krijgt geen berichten meer uit deze groep.",
  "member.removeAction": "Verwijderen",
  "lock.title": "Chatvergrendeling",
  "lock.onHint": "Verborgen in Vergrendelde chats, achter uw pincode",
  "lock.offHint": "Verberg deze chat achter een pincode",
  "lock.done": "Chat vergrendeld. Open hem via Vergrendelde chats.",
  "lock.createTitle": "Deze chat vergrendelen",
  "lock.choose": "Kies een pincode",
  "lock.chooseHint": "4 tot 6 cijfers. Dezelfde pincode opent elke chat die u vergrendelt.",
  "lock.again": "Bevestig uw pincode",
  "lock.againHint": "Typ dezelfde cijfers nog eens. Ze worden alleen als stipjes getoond.",
  "lock.lockAction": "Chat vergrendelen",
  "lock.unlockTitle": "Deze chat ontgrendelen",
  "lock.unlockHint": "De chat keert terug naar Chats, waar iedereen die dit apparaat gebruikt hem kan zien.",
  "lock.unlockAction": "Chat ontgrendelen",
  "lock.unlocked": "Chat ontgrendeld",
  "lock.gateTitle": "Deze chat is vergrendeld",
  "lock.gateHint": "Voer uw pincode in om uw vergrendelde chats te openen.",
  "lock.unlock": "Ontgrendelen",
  "pin.enter": "Voer uw pincode in",
  "pin.enterHint": "De 4 tot 6 cijfers die u voor vergrendelde chats hebt gekozen.",
  "pin.openLocked": "Vergrendelde chats openen",
  "pin.step": "Stap {step} van {total}",
  "pin.checking": "Controleren…",
  "mute.title": "Meldingen dempen",
  "mute.unmuteTitle": "Meldingen weer aanzetten",
  "mute.body": "Berichten van {name} komen nog steeds binnen, zonder geluid of melding. Niemand anders wordt op de hoogte gesteld.",
  "mute.thisChat": "deze chat",
  "mute.for": "Dempen voor",
  "mute.always": "Altijd",
  "mute.untilUnmute": "Tot u het weer aanzet",
  "mute.auto": "Gaat vanzelf weer aan",
  "mute.muted": "Gedempt",
  "mute.mutedFor": "Gedempt voor {length}",
  "mute.unmuted": "Weer aangezet",
  "mute.mark": "Gedempt",
  "mute.markLeft": "Gedempt, nog {left}",
  "mute.markLeftTitle": "Gedempt · nog {left}",
  "mute.summaryAlways": "Altijd gedempt",
  "mute.summaryOff": "Uit",
  "mute.summaryUntil": "Gedempt tot {time}",
  "mute.summaryUntilDay": "Gedempt tot {day} {time}",
  "mute.summaryUntilDate": "Gedempt tot {date}",
  "keys.anywhere": "Overal",
  "keys.archived": "Gearchiveerde chats",
  "keys.bold": "Vet",
  "keys.italic": "Cursief",
  "keys.strike": "Doorhalen",
  "keys.mono": "Vaste breedte",
  "keys.close": "Een venster, menu of zoekopdracht sluiten",
  "keys.writing": "Een bericht schrijven",
  "keys.marks": "Tekstopmaak",
  "keys.newLine": "Nieuwe regel",
  "keys.sendAlways": "Verzenden, wat Enter ook doet",
  "keys.newLineEnterOff": "Nieuwe regel (Enter verstuurt niet)",
  "keys.moveResults": "Door resultaten bewegen",
  "keys.openChat": "De chat openen",
  "keys.viewer": "Fotoviewer",
  "keys.photoStep": "Vorige of volgende foto",
  "keys.closePhoto": "De foto sluiten",
  "keys.status": "Statusupdates",
  "keys.updateStep": "Vorige of volgende update",
  "keys.pause": "Pauzeren, of een video afspelen",
  "keys.mute": "Een video dempen of het dempen opheffen",
  "keys.closeUpdates": "De updates sluiten",
  "keys.note": "Sneltoetsen voor schrijven werken op een computertoetsenbord. Op een telefoon voegt de returntoets een regel toe.",
  "media.tabMedia": "Media", // en
  "media.tabDocs": "Documenten",
  "media.tabAudio": "Audio", // en
  "media.emptyAudio": "Nog geen spraakberichten",
  "media.emptyAudioText": "Spraakberichten die in deze chat worden gedeeld, verschijnen hier.",
  "media.tabLinks": "Links", // en
  "media.emptyMedia": "Nog geen foto’s",
  "media.emptyMediaText": "Foto’s die in deze chat worden gedeeld, verschijnen hier.",
  "media.emptyDocs": "Nog geen documenten",
  "media.emptyDocsText": "Documenten die in deze chat worden gedeeld, verschijnen hier.",
  "media.emptyLinks": "Nog geen links",
  "media.emptyLinksText": "Links die in deze chat zijn verstuurd, verschijnen hier.",
  "starredNone": "Geen",
  "bannerView": "Banner van {name} bekijken",
  "section.chat": "Chatinstellingen",
  "section.privacy": "Privacy en beveiliging",
  "mute.offHint": "Geluid en meldingen staan aan",
  "disappearing.rowOn": "Nieuwe berichten verdwijnen na {length}",
  "disappearing.lead": "Nieuwe berichten in deze chat kunnen na de tijd die u kiest vanzelf verdwijnen.",
  "translate.title": "Vertaling",
  "translate.rowHint": "Naar {language}. Alleen u ziet vertalingen.",
  "translate.lead": "Lees deze chat in {language}. Berichten van anderen worden voor u vertaald zodra ze binnenkomen.",
  "translate.onHint": "Aan. Nieuwe berichten verschijnen in {language}.",
  "translate.offHint": "Uit. U kunt nog steeds losse berichten vertalen.",
  "translate.into": "Vertalen naar",
  "translate.intoHint": "Uw eerste taal bij Mensen ontmoeten",
  "translate.tipsTitle": "Goed om te weten",
  "translate.tipOne": "Om maar één bericht te vertalen, houdt u het ingedrukt en kiest u daarna “Vertalen”.",
  "translate.tipOriginal": "Tik onder een vertaling op “Origineel tonen” om de woorden te zien zoals ze verstuurd zijn.",
  "translate.tipPrivacy": "De vertaaldienst van Parley doet het vertalen. Alleen u ziet het resultaat, en uw eigen berichten gaan zoals u ze schreef.",
  "privacy.name": "Chatprivacy",
  "privacy.onShort": "Geen exporteren, doorsturen of opslaan van media",
  "privacy.offShort": "Stop met exporteren, doorsturen en opslaan van media",
  "share.section": "Delen",
  "share.contact": "Contact delen",
  "share.contactHint": "Een link en QR-code voor {name}",
  "share.selfHint": "Een link en QR-code voor uw profiel",
  "share.qr": "QR-code voor {name}",
  "share.scan": "Scan met een telefooncamera om een chat met {name} op Parley te starten.",
  "share.copied": "Link gekopieerd",
  "share.send": "Versturen in een chat",
  "share.sendTitle": "{name} versturen naar…",
  "share.sent": "Verstuurd naar {chat}",
  "share.more": "Meer apps",
  "share.text": "Chat met {name} op Parley",
  "share.copyUsername": "Gebruikersnaam kopiëren",
  "share.usernameCopied": "Gebruikersnaam gekopieerd",
  "export.hint": "Sla de berichten op als tekstbestand",
  "export.intro": "Een kopie van deze chat als tekstbestand",
  "export.count_one": "{count} bericht",
  "export.count_other": "{count} berichten",
  "export.range": "{from} tot {to}",
  "export.preview": "Chatlogboek",
  "export.more_one": "{count} eerdere regel niet getoond",
  "export.more_other": "{count} eerdere regels niet getoond",
  "export.emptyTitle": "Nog niets om te exporteren",
  "export.emptyText": "Zodra er berichten in deze chat zijn verstuurd, verschijnen ze hier als logboek.",
  "export.incText": "Elk bericht, met wie het verstuurde en wanneer",
  "export.incEvents": "Groepsgebeurtenissen, zoals wie er is toegevoegd of vertrokken",
  "export.incMedia": "Foto’s, video’s en bestanden alleen op naam",
  "export.incPrivate": "Opgeslagen op dit apparaat. Niemand wordt op de hoogte gesteld.",
  "addedTo": "U hebt {name} aan {group} toegevoegd",
  "nameHint": "Iedereen in de groep ziet de nieuwe naam, met een regel dat u die hebt gewijzigd.",
  "nameSaved": "Groepsnaam bijgewerkt",
  "descriptionSaved": "Beschrijving bijgewerkt",
  "descriptionRemoved": "Beschrijving verwijderd",
  "report.titleName": "{name} melden",
  "report.introContact": "Wat is er aan de hand? Kies de beste reden. {name} wordt niet op de hoogte gesteld dat u een melding heeft gedaan.",
  "report.introGroup": "Wat is er aan de hand? Kies de beste reden. De groep wordt niet op de hoogte gesteld dat u deze hebt gemeld.",
  "report.reasonLabel": "Reden",
  "report.reason.spam": "Spam", // en
  "report.reason.spamText": "Ongewenste advertenties, links of steeds hetzelfde bericht",
  "report.reason.scam": "Oplichting of fraude",
  "report.reason.scamText": "Vraagt om geld, codes of wachtwoorden, of doet zich voor als iemand anders",
  "report.reason.harassment": "Intimidatie of pesten",
  "report.reason.harassmentText": "Beledigingen, ongewenst contact, of iemand die u niet met rust laat",
  "report.reason.violence": "Geweld of bedreigingen",
  "report.reason.violenceText": "Dreigt iemand pijn te doen, of toont geweld",
  "report.reason.hate": "Haatspraak",
  "report.reason.hateText": "Valt mensen aan om wie ze zijn",
  "report.reason.sexual": "Seksuele inhoud",
  "report.reason.sexualText": "Naaktheid of seksuele berichten waar u niet om heeft gevraagd",
  "report.reason.other": "Iets anders",
  "report.reason.otherText": "Vertel het ons in uw eigen woorden bij de volgende stap",
  "report.privacyNote": "Parley kan uw berichten niet lezen. De melding bevat de naam van de chat, de leden en de reden die u opgeeft.",
  "report.change": "Wijzigen",
  "report.noteLabel": "Nog iets wat we moeten weten? (optioneel)",
  "report.notePlaceholder": "Wat is er gebeurd, en wanneer",
  "report.alsoBlock": "{name} ook blokkeren",
  "report.alsoBlockText": "Deze persoon kan u geen berichten of oproepen sturen.",
  "report.alsoExit": "Ook de groep verlaten",
  "report.alsoExitText": "U krijgt de berichten uit de groep niet meer.",
  "report.alsoDelete": "Ook de chat verwijderen",
  "report.alsoLeaveDelete": "Ook de groep verlaten en verwijderen",
  "report.alsoDeleteText": "Hij wordt uit uw lijst verwijderd als u dit sluit.",
  "report.alsoClear": "Ook de berichten wissen",
  "report.alsoClearText": "Elk bericht verdwijnt uit uw kopie van deze chat.",
  "report.send": "Melding versturen",
  "report.sentTitle": "Melding verstuurd",
  "report.sentText": "Bedankt dat u Parley veilig houdt. Het Parley-team bekijkt elke melding.",
  "report.didBlock": "{name} is geblokkeerd.",
  "report.didExit": "U hebt de groep verlaten.",
  "report.didDelete": "De chat wordt verwijderd als u dit sluit.",
  "report.didClear": "De berichten van de chat zijn gewist.",
  "clear.intro": "Berichten verdwijnen alleen uit uw kopie. De chat van niemand anders verandert.",
  "clear.all": "Alle berichten wissen",
  "clear.allText": "Elk bericht verdwijnt. De chat blijft in uw lijst staan.",
  "clear.exportFirst": "Eerst exporteren, dan wissen",
  "clear.exportFirstText": "Sla de berichten eerst op als tekstbestand.",
  "clear.exportAction": "Exporteren en wissen",
  "clear.report": "Eerst melden, dan wissen",
  "clear.reportText": "Vertel Parley wat er aan de hand is voordat de berichten verdwijnen.",
  "clear.done": "Chat gewist",
  "decide.archive": "In plaats daarvan archiveren",
  "decide.archiveText": "Verberg de chat in uw lijst en bewaar elk bericht.",
  "decide.archiveAction": "Chat archiveren",
  "decide.archived": "Chat gearchiveerd",
  "decide.continue": "Doorgaan",
  "exit.onlyText": "U krijgt geen berichten meer. De chat en de geschiedenis blijven in uw lijst.",
  "exit.delete": "Verlaten en verwijderen",
  "exit.deleteText": "U verlaat de groep en de chat verdwijnt uit uw lijst.",
  "exit.report": "Melden en verlaten",
  "exit.reportText": "Vertel Parley wat er aan de hand is, en verlaat daarna de groep.",
  "exit.mute": "In plaats daarvan dempen",
  "exit.muteText": "Blijf in de groep zonder geluiden of meldingen.",
  "exit.muteAction": "Groep dempen",
  "exit.done": "U hebt {name} verlaten",
  "delete.done": "Chat verwijderd",
  "delete.onlyText": "De chat en de berichten verdwijnen uit uw kopie. Hij komt terug als {name} weer schrijft.",
  "delete.selfText": "Uw notities aan uzelf worden uit uw kopie verwijderd.",
  "delete.exitedText": "U bent al weggegaan. De chat en de berichten verdwijnen uit uw kopie.",
  "delete.block": "Blokkeren en verwijderen",
  "delete.blockText": "{name} kan u geen berichten of oproepen sturen, en de chat verdwijnt.",
  "delete.report": "Melden en verwijderen",
  "delete.reportText": "Vertel Parley wat er aan de hand is, en verwijder daarna de chat.",
  "delete.groupReport": "Melden, verlaten en verwijderen",
  "delete.groupReportText": "Vertel Parley wat er aan de hand is voordat u weggaat.",
  "notify.title": "Meldingen",
  "notify.tone": "Berichttoon",
  "notify.default": "Standaard ({name})",
  "notify.silent": "Stil",
  "notify.silentHint": "Geen geluid of trillen; meldingen komen stil binnen",
  "notify.play": "{name} afspelen",
  "notify.vibrate": "Trillen",
  "notify.vibrateDefault": "Standaard",
  "notify.vibrateOff": "Uit",
  "notify.vibrateShort": "Kort",
  "notify.vibrateLong": "Lang",
  "notify.vibrateNone": "Dit apparaat trilt niet voor Parley. De keuze geldt nog wel op uw telefoon.",
  "notify.vibrateHint": "Een bericht in deze chat trilt zo terwijl Parley open is, en de meldingen ervan doen dat waar de telefoon dit toestaat.",
  "notify.summary": "{tone} · trillen: {vibration}",
  "notify.note": "Alleen voor deze chat, op al uw apparaten. Meldingen terwijl Parley gesloten is, gebruiken het eigen geluid van de telefoon en komen stil binnen als de chat op Stil staat.",
  "common.title_one": "{count} gemeenschappelijke groep",
  "common.title_other": "{count} gemeenschappelijke groepen",
  "common.none": "Geen gemeenschappelijke groepen",
  "common.create": "Groep maken met {name}",
  "common.all_one": "Alle {count} bekijken",
  "common.all_other": "Alle {count} bekijken",
  "common.less": "Minder tonen",
  "common.justYou": "U en {name}",
  "common.withMore_one": "{names} +{count}", // en
  "common.withMore_other": "{names} +{count}", // en
  "encryption.groupReactions": "Reacties",
  "encryption.groupOpen": "Nog niet eind-tot-eind versleuteld: de groepsfoto, wie er in de groep zit en wie de beheerders zijn, en welke berichten zijn vastgezet (niet wat erin staat).",
  "encryption.tabCode": "Code", // en
  "encryption.tabScan": "Scannen",
  "encryption.qrLabel": "Uw veiligheidsnummer met {name}, als QR-code",
  "encryption.explainScan": "Scan de code op de telefoon van {name} of vergelijk de nummers. Als ze overeenkomen, kunnen alleen jullie twee deze chat lezen.",
  "encryption.verified": "Geverifieerd",
  "encryption.unverify": "Wissen",
  "encryption.markVerified": "Markeren als geverifieerd",
  "encryption.pointCamera": "Richt de camera op de code op de telefoon van {name}",
  "encryption.scanAgain": "Opnieuw scannen",
  "encryption.scan.match": "Veiligheidsnummer geverifieerd",
  "encryption.scan.matchBody": "Het komt overeen met dat van {name}. Er zit niemand tussen jullie twee.",
  "encryption.scan.mismatch": "De nummers komen niet overeen",
  "encryption.scan.mismatchBody": "Controleer of het de code is uit de chat van {name} met u. Als een van jullie net ergens nieuw is ingelogd, sluit dit dan en open het opnieuw op beide telefoons.",
  "encryption.scan.other": "Dat is geen veiligheidsnummer",
  "encryption.scan.otherBody": "Vraag {name} om het veiligheidsnummer van jullie chat te openen en de code te tonen.",
  "encryption.scan.noCamera": "De camera is niet beschikbaar",
  "encryption.scan.noCameraBody": "Geef Parley toegang tot de camera of vergelijk de nummers in plaats daarvan met {name}.",
  "encryption.directory.checking": "Checking Parley’s key directory…", // en
  "encryption.directory.checked": "Checked in Parley’s key directory · {when}", // en
  "encryption.directory.unchecked": "Not checked in Parley’s key directory yet", // en
  "encryption.directory.how": "How this works", // en
  "encryption.directory.failed": "These keys don’t match Parley’s key directory", // en
  "encryption.directory.failedBody": "Your app couldn’t confirm that the keys it was given for {name} are the ones Parley lists for everyone. Compare safety numbers in person before you share anything private.", // en
  "encryption.directory.howTitle": "Key directory", // en
  "encryption.directory.howHeading": "Everyone sees the same list of keys", // en
  "encryption.directory.howIntro": "Your app checked that the keys it uses to encrypt to {name} are in Parley’s key directory.", // en
  "encryption.directory.howFailed": "This time the check failed: the keys your app was given for {name} weren’t in the list everyone sees, or the list wasn’t the one your app saw before.", // en
  "encryption.directory.howList": "The key directory is a public list of every key Parley hands out. Keys are only ever added to it. Nothing in it can be changed or taken out.", // en
  "encryption.directory.howSame": "Everyone’s app sees the same list. Each time yours looks, it checks that the list has only grown since the last time.", // en
  "encryption.directory.howFool": "To slip in a key that isn’t {name}’s, Parley would have to show different lists to different people. Your app checks for that.", // en
  "encryption.directory.howOwn": "{name}’s app watches the list for their own account and warns them if a key shows up that isn’t one of their devices. Yours does the same for you.", // en
  "encryption.directory.howFoot": "This happens on its own, in the background. Comparing safety numbers in person is still the surest check.", // en
  "translate.tipDevice": "This device does the translating when it can, so the words stay on it. Only you see the result, and your own messages go as you wrote them.", // en
  "translate.server": "Use Parley’s server", // en
  "translate.serverOn": "When this device can’t, the words go to Parley’s server, which keeps nothing.", // en
  "translate.serverOff": "Only this device translates. Messages it can’t do stay as they are.", // en
  "translate.serverAsk": "Parley asks the first time this device can’t translate a message.", // en
  "business.mark": "Business", // en
  "business.markLabel": "Business account", // en
  "business.hours": "Hours", // en
  "business.openNow": "Open now", // en
  "business.closedNow": "Closed now", // en
  "business.awayNow": "Away right now", // en
  "business.closesAt": "Closes at {time}", // en
  "business.opensToday": "Opens today at {time}", // en
  "business.opensTomorrow": "Opens tomorrow at {time}", // en
  "business.opensOn": "Opens {day} at {time}", // en
  "business.allDay": "Open 24 hours", // en
  "business.closedDay": "Closed", // en
  "business.dayHours": "{open} – {close}", // en
  "business.theirTime": "Times are {city} time", // en
  "business.address": "Address", // en
  "business.website": "Website", // en
  "business.email": "Email", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueCount_one": "{count} item", // en
  "business.catalogueCount_other": "{count} items", // en
  "business.catalogueEmpty": "Nothing in the catalogue yet.", // en
  "business.catalogueFailed": "The catalogue didn’t load.", // en
  "business.publicNote": "A business profile is public. Your chats with a business are end-to-end encrypted, like every chat on Parley.", // en
  "business.item.ask": "Ask about this", // en
  "business.item.openLink": "Open link", // en
  "business.item.noPrice": "Ask for price", // en
  "business.item.photo": "Photo {n} of {count}", // en
  "business.item.open": "Open {name}", // en
  "business.labels": "Labels", // en
  "business.labelsNone": "None", // en
  "mediaDownload.title": "Media auto-download", // en
  "mediaDownload.default": "Default", // en
  "mediaDownload.always": "Always", // en
  "mediaDownload.never": "Never", // en
  "mediaDownload.defaultSub": "As your lists in Settings say for each network", // en
  "mediaDownload.alwaysSub": "Photos, videos, audio and documents load by themselves on any network", // en
  "mediaDownload.alwaysGroupSub": "Everything loads by itself on any network, from everyone here, contacts or not", // en
  "mediaDownload.neverSub": "Everything waits until you tap it", // en
  "mediaDownload.rowDefault": "Default: as Settings says", // en
  "mediaDownload.rowAlways": "Always: loads by itself", // en
  "mediaDownload.rowNever": "Never: waits for a tap", // en
  "mediaDownload.note": "Your own media always shows. A file over 100 MB always waits for a tap.", // en
  "mediaDownload.waitingNote": "Until you accept this chat, media from people who aren’t your contacts waits for a tap, whatever you pick here.", // en
  "membersSeeAll_one": "See all {count}", // en
  "membersSeeAll_other": "See all {count}", // en
  "membersSeeAllHint": "Search by name or username", // en
  "membersSearch": "Search members", // en
  "membersNoMatch": "No member matches “{query}”", // en
  "membersFound_one": "{count} member found", // en
  "membersFound_other": "{count} members found", // en
};

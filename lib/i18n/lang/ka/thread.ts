import type { Translation } from "../../types";
import type { en } from "../../ns/thread";

// An open chat: header, messages, the composer, attach and emoji pickers, message menus, selection, pins,
// message info (thread.tsx, messages.tsx, composer.tsx, pickers.tsx, message-info.tsx). "preview.*" are the
// one-word stand-ins for a message (Photo, Voice message…) that the chat list, quotes and pins share.

export const ka: Translation<typeof en> = {
  "scam.title": "ფრთხილად იყავით ამ ჩატთან",
  "scam.body": "{name} თქვენს კონტაქტებში არ არის და მისი ზოგი შეტყობინება თაღლითობას ჰგავს. არ გააზიაროთ კოდები ან PIN-კოდები და ფული არ გაუგზავნოთ.",
  "scam.block": "დაბლოკვა",
  "scam.report": "საჩივარი",
  "scam.trust": "ამ ჩატის ნდობა",
  gone: "ეს ჩატი აღარ არის",
  "goneText": "ის შეიძლება წაიშალა, ან ბმული არასწორია. თქვენი სხვა ჩატები სიაშია.",
  label: "ჩატი {name}-თან",
  blocked: "დაბლოკილია",
  tapForInfo: "შეეხეთ ინფორმაციისთვის",
  channelSubtitle_one: "{count} წევრი · განცხადებები",
  channelSubtitle_other: "{count} წევრი · განცხადებები",
  noLongerIn: "თქვენ აღარ ხართ ამ ჯგუფში",
  justYou: "მხოლოდ თქვენ",
  typingNames_one: "{names} წერს",
  typingNames_other: "{names} წერენ",
  typingNamed: "{name} წერს",
  typingSomeone: "ვიღაც წერს",
  recordingNames_one: "{names} ხმას იწერს",
  recordingNames_other: "{names} ხმას იწერენ",
  moreOptions: "მეტი პარამეტრი",
  youBlocked: "თქვენ დაბლოკეთ {name}.",
  unblock: "განბლოკვა",
  adminsOnlyChannel: "ამ არხში მხოლოდ ადმინისტრატორები წერენ.",
  adminsOnlySend: "შეტყობინებებს მხოლოდ ადმინისტრატორები გზავნიან",
  clearBody: "შეტყობინებები წაიშლება თქვენი ჩატის ასლიდან. ჩატი თქვენს სიაში რჩება.",
  edited: "რედაქტირებულია",
  forwarded: "გადაგზავნილია",
  someone: "ვიღაც",
  statusQuote: "{name} · სტატუსი",
  unreadDivider_one: "{count} წაუკითხავი შეტყობინება",
  unreadDivider_other: "{count} წაუკითხავი შეტყობინება",
  deleteMany_one: "წავშალოთ {count} შეტყობინება?",
  deleteMany_other: "წავშალოთ {count} შეტყობინება?",
  "call.video": "ვიდეოზარი",
  "call.voice": "ხმოვანი ზარი",
  "search.inChat": "ძებნა ჩატში",
  "search.placeholder": "ამ ჩატში ძებნა",
  "search.found_one": "ნაპოვნია {count}",
  "search.found_other": "ნაპოვნია {count}",
  "search.close": "ძებნის დახურვა",
  "search.none": "შესაბამისი შეტყობინებები არ არის.",
  "select.cancel": "არჩევის გაუქმება",
  "pinned.go": "დამაგრებულ შეტყობინებაზე გადასვლა",
  "pinned.one": "დამაგრებული შეტყობინება",
  "pinned.many_one": "დამაგრებული · {count} შეტყობინება",
  "pinned.many_other": "დამაგრებული · {count} შეტყობინება",
  "pinSheet.title": "შეტყობინების დამაგრება",
  "pinSheet.day": "24 საათით",
  "pinSheet.week": "7 დღით",
  "pinSheet.month": "30 დღით",
  "pinSheet.note": "ის ჩატის ზედა ნაწილში დარჩება თქვენს მიერ არჩეულ დრომდე.",
  "pinSheet.full": "ამ ჩატში უკვე {count} დამაგრებული შეტყობინებაა. ჯერ მოხსენით ერთი.",
  "scheduled.edit": "დაგეგმილი ზარის რედაქტირება",
  "scheduled.today": "ზარი დღეს, {time}-ზე",
  "scheduled.tomorrow": "ზარი ხვალ, {time}-ზე",
  "scheduled.on": "ზარი {day}, {time}-ზე",
  "scheduled.video": "ვიდეო",
  "scheduled.voice": "ხმოვანი",
  "intro.channel": "ამ არხში მხოლოდ ადმინისტრატორები წერენ.",
  "intro.self": "აქ დაწერილს მხოლოდ თქვენ კითხულობთ.",
  "intro.disappearing": "გაქრება {length}-ის შემდეგ",
  "export.deleted": "(წაშლილი)",
  "forward.title": "გადაგზავნა",
  "text.more": "Show more", // en
  "text.less": "Show less", // en
  "forward.done_one": "გადაგზავნილია",
  "forward.done_other": "გადაგზავნილია {count} შეტყობინება",
  "forward.partial_one": "გადაგზავნილია {count}. ერთჯერადი ნახვის შეტყობინებებისა და ცოცხალი მდებარეობების გადაგზავნა შეუძლებელია.",
  "forward.partial_other": "გადაგზავნილია {count}. ერთჯერადი ნახვის შეტყობინებებისა და ცოცხალი მდებარეობების გადაგზავნა შეუძლებელია.",
  "forward.none": "ერთჯერადი ნახვის შეტყობინებებისა და ცოცხალი მდებარეობების გადაგზავნა შეუძლებელია.",
  "react.bar": "შეტყობინებაზე რეაგირება",
  "react.with": "რეაგირება {emoji}-ით",
  "react.open": "რეაგირება",
  "msg.reply": "პასუხი",
  "msg.forward": "გადაგზავნა",
  "msg.saveToFiles": "ჩემს ფაილებში შენახვა",
  "msg.star": "მონიშვნა",
  "msg.unstar": "მონიშვნის მოხსნა",
  "msg.pin": "დამაგრება",
  "msg.unpin": "დამაგრების მოხსნა",
  "msg.select": "არჩევა",
  "msg.edit": "რედაქტირება",
  "msg.info": "შეტყობინების ინფორმაცია",
  "msg.deleteForMe": "წაშლა ჩემთვის",
  "msg.deleteForEveryone": "წაშლა ყველასთვის",
  "msg.options": "შეტყობინების პარამეტრები",
  "preview.deleted": "ეს შეტყობინება წაიშალა",
  "preview.photo": "ფოტო",
  "preview.photos_one": "{count} ფოტო",
  "preview.photos_other": "{count} ფოტო",
  "preview.video": "ვიდეო",
  "preview.document": "დოკუმენტი",
  "preview.voice": "ხმოვანი შეტყობინება",
  "preview.voiceLength": "ხმოვანი შეტყობინება · {seconds} წმ",
  "preview.contact": "კონტაქტი",
  "preview.contactNamed": "კონტაქტი · {name}",
  "preview.poll": "გამოკითხვა",
  "preview.event": "ღონისძიება",
  "preview.eventNamed": "ღონისძიება · {title}",
  "preview.pollNamed": "გამოკითხვა · {question}",
  "preview.location": "მდებარეობა",
  "preview.live": "ცოცხალი მდებარეობა",
  "preview.liveEnded": "ცოცხალი მდებარეობა დასრულდა",
  "preview.sticker": "სტიკერი",
  "preview.message": "შეტყობინება",
  waiting: "ამ შეტყობინების მოლოდინში. შეიძლება ცოტა დაგჭირდეთ.",
  askAgain: "ხელახლა თხოვნა",
  askedAgain: "ხელახლა მოთხოვნილია. მოვა, როცა მათი მოწყობილობა ონლაინ იქნება.",
  askAgainFailed: "ამ შეტყობინების ხელახლა მოთხოვნა აქედან შეუძლებელია.",
  "event.new": "ახალი ღონისძიება",
  "event.send": "ღონისძიების გაგზავნა",
  "event.title": "ღონისძიების სახელი",
  "event.place": "ადგილი (არასავალდებულო)",
  "event.going": "მივდივარ",
  "event.maybe": "იქნებ",
  "event.cantGo": "ვერ მოვალ",
  "event.goingNames": "მოდიან: {names}",
  "doc.pages_one": "{count} გვერდი",
  "doc.pages_other": "{count} გვერდი",
  "doc.download": "ჩამოტვირთვა",
  "contact.unavailable": "კონტაქტი მიუწვდომელია",
  "contact.message": "მიწერა",
  "poll.single": "აირჩიეთ ერთი",
  "poll.multi": "აირჩიეთ ერთი ან მეტი",
  "poll.votes_one": "{count} ხმა",
  "poll.votes_other": "{count} ხმა",
  "poll.new": "ახალი გამოკითხვა",
  "poll.send": "გამოკითხვის გაგზავნა",
  "schedule.menu": "შეტყობინების დაგეგმვა",
  "schedule.title": "შეტყობინების დაგეგმვა",
  "schedule.quickHour": "ერთი საათში",
  "schedule.quickEvening": "დღეს საღამოს",
  "schedule.quickMorning": "ხვალ დილით",
  "schedule.date": "თარიღი",
  "schedule.time": "დრო",
  "schedule.note": "Parley მას თქვენს მიერ არჩეულ დროს გააგზავნის, მაშინაც კი, თუ აპი დახურეთ.",
  "schedule.typeFirst": "ჯერ ჩაწერეთ თქვენი შეტყობინება, შემდეგ დაგეგმეთ.",
  "schedule.booked": "გაიგზავნება {when}.",
  "schedule.barTitle": "დაგეგმილი",
  "schedule.sendsAt": "იგზავნება {when}",
  "schedule.hidden": "დაგეგმილი შეტყობინება",
  "schedule.sendNow": "ახლა გაგზავნა",
  "schedule.cancel": "გაუქმება",
  "poll.question": "დასვით კითხვა",
  "poll.option": "ვარიანტი {n}",
  "poll.removeOption": "ვარიანტის წაშლა",
  "poll.addOption": "ვარიანტის დამატება",
  "poll.multiple": "რამდენიმე პასუხის დაშვება",
  "voice.play": "ხმოვანი შეტყობინების დაკვრა",
  "voice.pause": "ხმოვანი შეტყობინების პაუზა",
  "voice.yours": "თქვენი ხმოვანი შეტყობინება",
  "voice.transcript": "ტექსტი",
  "voice.theirs": "ხმოვანი შეტყობინება",
  "voice.record": "ხმოვანი შეტყობინების ჩაწერა",
  "voice.recording": "იწერება…",
  "voice.cancel": "ჩაწერის გაუქმება",
  "voice.send": "ხმოვანი შეტყობინების გაგზავნა",
  "send.notSent": "არ გაიგზავნა",
  "send.retry": "ხელახლა ცდა",
  "send.cancel": "ატვირთვის გაუქმება",
  "send.progress": "იგზავნება, {percent}",
  "voice.holdHint": "დააჭირეთ და ხანგრძლივად დაიჭირეთ ჩასაწერად, გაუშვით გასაგზავნად",
  "voice.slideCancel": "გადაასრიალეთ გასაუქმებლად",
  "voice.lockHint": "ასრიალეთ ზემოთ ჩასაკეტად",
  "voice.stop": "შეჩერება და მოსმენა",
  "voice.delete": "ჩანაწერის წაშლა",
  "voice.playRecording": "ჩანაწერის დაკვრა",
  "voice.pauseRecording": "ჩანაწერის პაუზა",
  "voice.locked": "იწერება. გაგზავნეთ, როცა დაასრულებთ.",
  "voice.cancelled": "ჩანაწერი წაიშალა",
  "voice.level": "ხმის დონე",
  "mention.message": "{name}-თვის მიწერა",
  "mention.everyone": "ამ ჯგუფში ყველა",
  "mention.list": "ვინმეს მოხსენიება",
  "composer.placeholder": "შეტყობინება",
  "composer.editPlaceholder": "შეტყობინების რედაქტირება",
  "composer.editing": "შეტყობინების რედაქტირება",
  "composer.emoji": "ემოჯი და სტიკერები",
  "composer.attach": "მიბმა",
  "composer.closeAttach": "მიბმულობების დახურვა",
  "composer.send": "გაგზავნა",
  "composer.saveEdit": "რედაქტირების შენახვა",
  "composer.exited": "ამ ჯგუფში ახლა შეტყობინებებს ვერ გააგზავნით.",
  "location.current": "ჩემი ახლანდელი მდებარეობა",
  "location.openMaps": "რუკებში გახსნა",
  "location.liveUntil": "ცოცხალი {time}-მდე",
  "location.updated": "განახლდა {time}",
  "location.lastUpdated": "ბოლოს განახლდა {time}",
  "location.stop": "გაზიარების შეწყვეტა",
  "location.share": "მდებარეობის გაზიარება",
  "location.blockedTitle": "მდებარეობაზე წვდომა დაბლოკილია",
  "location.unavailableTitle": "თქვენი მდებარეობა მიუწვდომელია",
  "location.blockedBody": "ეს ბრაუზერი Parley-ს არ აძლევს თქვენი ადგილმდებარეობის ნახვის საშუალებას. ბრაუზერის პარამეტრებში მიეცით ამ საიტისთვის მდებარეობაზე წვდომა, შემდეგ სცადეთ ხელახლა.",
  "location.unavailableBody": "ამ მოწყობილობას ვერ გაურკვევია, სად ხართ. შეამოწმეთ, ჩართულია თუ არა მდებარეობა, შემდეგ სცადეთ ხელახლა.",
  "location.finding": "იპოვება თქვენი ადგილმდებარეობა…",
  "location.sendCurrent": "გაგზავნეთ თქვენი ახლანდელი მდებარეობა",
  "location.accuracy": "სიზუსტე {distance}-მდე",
  "location.waiting": "თქვენი პოზიციის მოლოდინში",
  "location.shareLive": "ცოცხალი მდებარეობის გაზიარება",
  "location.liveHint": "აქ ახლდება დაახლოებით ყოველ 15 წამში, სანამ Parley ღიაა ამ მოწყობილობაზე.",
  "location.liveFor": "ცოცხალი მდებარეობის გაზიარება",
  "emoji.smileys": "სახეები",
  "emoji.gestures": "ჟესტები",
  "emoji.hearts": "გულები",
  "emoji.food": "საჭმელი",
  "emoji.nature": "ბუნება",
  "emoji.travel": "მოგზაურობა",
  "emoji.gifs": "GIF-ები",
  "emoji.stickers": "სტიკერები",
  "emoji.insert": "{emoji}-ის ჩასმა",
  "emoji.tab": "ემოჯი",
  "emoji.search": "ემოჯის ძებნა",
  "emoji.recent": "ბოლოს გამოყენებული",
  "emoji.activities": "აქტივობები",
  "emoji.objects": "ობიექტები",
  "emoji.noResults": "ემოჯი არ მოიძებნა „{query}“-სთვის",
  "emoji.searchNote": "ძებნა ინგლისურ სახელებში ხდება",
  "emoji.skinTone": "კანის ტონი",
  "emoji.tone0": "ნაგულისხმევი",
  "emoji.tone1": "ღია",
  "emoji.tone2": "ღია-საშუალო",
  "emoji.tone3": "საშუალო",
  "emoji.tone4": "საშუალო-მუქი",
  "emoji.tone5": "მუქი",
  "composer.keyboard": "კლავიატურის ჩვენება",
  "gif.search": "GIF-ების ძებნა",
  "gif.none": "GIF-ები ვერ მოიძებნა.",
  "gif.send": "ამ GIF-ის გაგზავნა",
  "gif.powered": "უზრუნველყოფილია GIPHY-ით",
  "contactSheet.title": "კონტაქტის გაზიარება",
  "contactSheet.search": "ძებნა სახელით, მომხმარებლის სახელით ან ნომრით",
  "contactSheet.contacts": "კონტაქტები",
  "contactSheet.noMatch": "ამის შესაბამისი ჯერ არავინ არის.",
  "contactSheet.empty": "თქვენი კონტაქტები აქ გამოჩნდება, როგორც კი ვინმესთან ჩატი ან ზარი გექნებათ.",
  "wallpaper.title": "ჩატის თემა",
  "wallpaper.applied": "{name} გამოყენებულია",
  "wallpaper.chatOnly": "ჩატის თემები მხოლოდ ამ ჩატზე მოქმედებს.",
  "wallpaper.defaultHint": "გამოიყენება ჩატებისთვის, რომლებსაც საკუთარი თემა არ აქვთ.",
  "wallpaper.default": "ნაგულისხმევი",
  "wallpaper.paper": "ქაღალდი",
  "wallpaper.dusk": "ბინდი",
  "wallpaper.ocean": "ოკეანე",
  "wallpaper.ember": "ნაკვერჩხალი",
  "wallpaper.moss": "ხავსი",
  "background.label": "ფონი {name}",
  "disappearing.title": "მიმქრალი შეტყობინებები",
  "disappearing.off": "გამორთული",
  "disappearing.offHint": "შეტყობინებები დარჩება, სანამ თქვენ არ წაშლით",
  "disappearing.dayHint": "შეტყობინებები გაქრება ერთი დღის შემდეგ",
  "disappearing.weekHint": "შეტყობინებები გაქრება ერთი კვირის შემდეგ",
  "disappearing.monthsHint": "შეტყობინებები გაქრება სამი თვის შემდეგ",
  "disappearing.note": "ახალი შეტყობინებები ამ პარამეტრს მიჰყვება. არსებული შეტყობინებები არ შეიცვლება.",
  "disappearing.offToast": "მიმქრალი შეტყობინებები გამორთულია",
  "disappearing.onToast": "შეტყობინებები გაქრება {length}-ის შემდეგ",
  "info.sent": "გაგზავნილი",
  "info.sending": "იგზავნება",
  "info.delivered": "მიწოდებული",
  "info.notDelivered": "ჯერ არ არის მიწოდებული",
  "info.read": "წაკითხული",
  "info.notRead": "ჯერ არ არის წაკითხული",
  "info.sentToGroup_one": "გაიგზავნა ამ ჯგუფში {count} სხვა ადამიანთან.",
  "info.sentToGroup_other": "გაიგზავნა ამ ჯგუფში {count} სხვა ადამიანთან.",
  "info.sentToChannel_one": "გაიგზავნა ამ არხში {count} სხვა ადამიანთან.",
  "info.sentToChannel_other": "გაიგზავნა ამ არხში {count} სხვა ადამიანთან.",
  "preview.deletedYou": "თქვენ წაშალეთ ეს შეტყობინება",
  deleteOne: "წავშალოთ შეტყობინება?",
  scrollDown: "უახლეს შეტყობინებაზე გადასვლა",
  "messages": "შეტყობინებები",
  newBelow_one: "{count} ახალი შეტყობინება",
  newBelow_other: "{count} ახალი შეტყობინება",
  "react.more": "მეტი რეაქცია",
  "react.title": "რეაქციები",
  "react.all": "ყველა {count}",
  "react.tapToRemove": "შეეხეთ წასაშლელად",
  "react.summary_one": "{count} რეაქცია. აჩვენე, ვინ რეაგირებდა",
  "react.summary_other": "{count} რეაქცია. აჩვენე, ვინ რეაგირებდა",
  "voice.speed": "დაკვრის სიჩქარე {speed}",
  "voice.position": "ხმოვანი შეტყობინების პოზიცია",
  "doc.open": "{name}-ის გახსნა",
  "poll.viewVotes": "ხმების ნახვა",
  "poll.noVotes": "ხმები არ არის",
  "reply.label": "პასუხად {name}-ს: {text}",
  "reply.labelYou": "პასუხად თქვენს შეტყობინებას: {text}",
  "contact.saveName": "შეინახეთ {name} თქვენს კონტაქტებში",
  "pinned.of": "დამაგრებული შეტყობინება {index} / {total}",
  "pinned.all": "დამაგრებული შეტყობინებები",
  "pinned.until": "დამაგრებულია {when}-მდე",
  "tray.remove": "ამ ფოტოს წაშლა",
  "tray.photo": "ფოტო {index} / {total}",
  "tray.previous": "წინა ფოტო",
  "tray.next": "შემდეგი ფოტო",
  "tray.show": "ფოტო {index} / {total}-ის ჩვენება",
  "tray.add": "ფოტოების დამატება",
  "tray.caption": "წარწერის დამატება",
  "contactSheet.unpick": "{name}-ის წაშლა",
  "contactSheet.send_one": "კონტაქტის გაგზავნა",
  "contactSheet.send_other": "{count} კონტაქტის გაგზავნა",
  "contactSheet.pick": "აირჩიეთ, ვისთან გააზიაროთ",
  "schedule.actionAt": "დაგეგმვა {when}-ზე",
  "schedule.prevMonth": "წინა თვე",
  "schedule.nextMonth": "შემდეგი თვე",
  "schedule.hour": "საათი",
  "schedule.minute": "წუთი",
  "schedule.period": "AM ან PM",
  "info.noTime": "დრო არ არის ჩაწერილი",
  "msg.privately": "პირადად მიწერა",
  "recordingVideoNames_one": "{names} ვიდეოს იწერს",
  "recordingVideoNames_other": "{names} ვიდეოს იწერენ",
  "preview.videoNote": "ვიდეოშეტყობინება",
  "videoNote.record": "ვიდეოშეტყობინების ჩაწერა",
  "videoNote.holdHint": "დააჭირეთ და ხანგრძლივად დაიჭირეთ ვიდეოს ჩასაწერად, გაუშვით გასაგზავნად",
  "videoNote.switchToVideo": "ვიდეოშეტყობინებაზე გადართვა",
  "videoNote.switchToVoice": "ხმოვან შეტყობინებაზე გადართვა",
  "videoNote.send": "ვიდეოშეტყობინების გაგზავნა",
  "videoNote.flip": "კამერის გადართვა",
  "videoNote.camera": "კამერის წინასწარი ხედი",
  "videoNote.time": "ჩაწერის დრო",
  "videoNote.locked": "იწერება ვიდეოშეტყობინება. გაგზავნეთ, როცა დაასრულებთ.",
  "videoNote.hold": "იწერება ვიდეოშეტყობინება. გაუშვით გასაგზავნად.",
  "videoNote.limitSent": "ვიდეოშეტყობინება მაქსიმუმ 1 წუთიანი შეიძლება იყოს, ამიტომ თქვენი გაიგზავნა.",
  "videoNote.play": "ვიდეოშეტყობინების დაკვრა",
  "videoNote.pause": "ვიდეოშეტყობინების პაუზა",
  "videoNote.length": "ვიდეოშეტყობინება · {length}",
  "videoNote.load": "ვიდეოშეტყობინების ჩატვირთვა",
  "videoNote.muted": "იკვრება ხმის გარეშე",
  "videoNote.yours": "თქვენი ვიდეოშეტყობინება",
  "videoNote.theirs": "ვიდეოშეტყობინება",
  "intro.encrypted": "შეტყობინებები და ზარები ბოლომდე დაშიფრულია. მათი წაკითხვა, მოსმენა ან გაზიარება მხოლოდ ამ ჩატის მონაწილეებს შეუძლიათ.",
  "intro.learnMore": "გაიგეთ მეტი",
  "intro.encryptedGroup": "შეტყობინებები და ზარები ბოლომდე დაშიფრულია. მათი წაკითხვა, მოსმენა ან გაზიარება მხოლოდ ამ ჯგუფის წევრებს შეუძლიათ.",
  "intro.sealed": "Messages and calls are end-to-end encrypted.", // en
  "intro.sealedGroup": "Messages and calls in this group are end-to-end encrypted.", // en
  "event.past": "აირჩიეთ დრო, რომელიც ჯერ არ გასულა.",
  "wallpaper.doodles": "ჯღაბნა",
  "wallpaper.sage": "სალბი",
  "wallpaper.mint": "პიტნა",
  "wallpaper.sky": "ცა",
  "wallpaper.iris": "ზამბახი",
  "wallpaper.lavender": "ლავანდა",
  "wallpaper.blush": "ღია ვარდისფერი",
  "wallpaper.peach": "ატამი",
  "wallpaper.butter": "კარაქი",
  "sticker.search": "სტიკერების ძებნა",
  "sticker.searchNote": "ძებნა სტიკერების სახელებში ხდება",
  "sticker.noResults": "სტიკერი ვერ მოიძებნა „{query}“-სთვის",
  "sticker.sections": "სტიკერების ნაკრებები",
  "sticker.recent": "ბოლოს გამოყენებული",
  "sticker.favourites": "რჩეულები",
  "sticker.yours": "თქვენი სტიკერები",
  "sticker.create": "შექმნა",
  "sticker.createLabel": "სტიკერის შექმნა ფოტოდან",
  "sticker.sendNamed": "სტიკერის გაგზავნა: {name}",
  "sticker.addFavourite": "რჩეულებში დამატება",
  "sticker.removeFavourite": "რჩეულებიდან ამოშლა",
  "sticker.favourited": "დაემატა რჩეულ სტიკერებს",
  "sticker.unfavourited": "ამოიშალა რჩეული სტიკერებიდან",
  "sticker.favouriteFailed": "ეს სტიკერი ამ მოწყობილობაზე ვერ შეინახა.",
  "sticker.delete": "სტიკერის წაშლა",
  "sticker.deleted": "სტიკერი წაიშალა",
  "sticker.credit": "ანიმაციური სტიკერები Google-ის Noto Emoji-დან, ლიცენზია CC BY 4.0",
  "stickerMaker.title": "ახალი სტიკერი",
  "stickerMaker.preview": "ასე გამოჩნდება თქვენი სტიკერი",
  "stickerMaker.hint": "ფოტოს განსათავსებლად გადაათრიეთ. მასშტაბისთვის ორი თითით გაშალეთ ან გამოიყენეთ სლაიდერი.",
  "stickerMaker.zoom": "მასშტაბი",
  "stickerMaker.zoomIn": "მიახლოება",
  "stickerMaker.zoomOut": "დაშორება",
  "stickerMaker.shape": "სტიკერის ფორმა",
  "stickerMaker.rounded": "მომრგვალებული",
  "stickerMaker.cutOut": "ადამიანის ამოჭრა",
  "stickerMaker.cutting": "ადამიანი იძებნება…",
  "stickerMaker.noPerson": "ამ ფოტოზე ამოსაჭრელი ადამიანი არ არის, ამიტომ სტიკერი მომრგვალებული დარჩება.",
  "stickerMaker.cutFailed": "ამოჭრა ამ მოწყობილობაზე მიუწვდომელია, ამიტომ სტიკერი მომრგვალებული დარჩება.",
  "stickerMaker.outline": "თეთრი კონტური",
  "stickerMaker.send": "სტიკერის გაგზავნა",
  "sticker.sendPicture": "ამ სტიკერის გაგზავნა",
  "forwardedMany": "Forwarded many times", // en
  "forward.search": "Search chats", // en
  "forward.picked": "Chosen chats", // en
  "forward.chats": "Chats", // en
  "forward.unpick": "Remove {name}", // en
  "forward.send": "Send", // en
  "forward.count": "{n} of {max}", // en
  "forward.pickOne": "Pick one chat", // en
  "forward.pickUpTo": "Pick up to {count} chats", // en
  "forward.forwardedNote": "This was forwarded before, so it can go to one group at a time.", // en
  "forward.manyNote": "Forwarded many times. To slow down rumours, it can go to one chat at a time.", // en
  "forward.limitChats": "You can forward to up to {count} chats at a time", // en
  "forward.limitGroups": "A forwarded message can go to one group at a time", // en
  "forward.noMatch": "No chats match “{query}”", // en
  "forward.noChats": "No chats to forward to yet", // en
  "forward.doneChats_one": "Forwarded to {count} chat", // en
  "forward.doneChats_other": "Forwarded to {count} chats", // en
  "searchWeb.action": "Search the web", // en
  "searchWeb.title": "Search the web?", // en
  "searchWeb.body": "The words of this message go to Google in a new tab, outside Parley, so you can check whether they’re true. Nothing else from the chat goes with them.", // en
  "searchWeb.go": "Search", // en
  "preview.payment": "Payment", // en
  "preview.paymentRequest": "Payment request", // en
  "pay.preview.request": "{amount} request", // en
  "pay.preview.send": "{amount} payment", // en
  "pay.preview.withNote": "{line} · {note}", // en
  "pay.attach": "Payment", // en
  "pay.copyId": "Copy UPI ID", // en
  "pay.note.unverified": "Parley doesn’t move money and can’t see payments. “Paid” and “Received” are what people tap here, so check your UPI app or bank before you count on them.", // en
  "pay.note.appRefuses": "If your UPI app won’t open this payment, pay {id} from the app yourself, or scan the QR code.", // en
  "pay.chooser": "Pay with", // en
  "pay.payShare": "Pay {amount}", // en
  "pay.payWithUpi": "Pay with UPI", // en
  "pay.iPaid": "I’ve paid", // en
  "pay.shareId": "Share my UPI ID", // en
  "pay.shared": "Your UPI ID is on the card", // en
  "pay.received": "Received", // en
  "pay.notReceived": "Not received", // en
  "pay.label.send": "Payment", // en
  "pay.label.split_one": "Split bill · {count} person", // en
  "pay.label.split_other": "Split bill · {count} people", // en
  "pay.label.request": "Payment request", // en
  "pay.stranger.title": "{name} isn’t in your contacts.", // en
  "pay.stranger.body": "Only pay people you know.", // en
  "pay.stranger.bodySend": "You never need a PIN or a code to receive money.", // en
  "pay.details": "Details", // en
  "pay.detailsTitle": "Payment details", // en
  "pay.qr.title": "Pay with UPI", // en
  "pay.qr.noApp": "No UPI app opened on this phone. Scan this code from a phone that has one.", // en
  "pay.qr.to": "to {name}", // en
  "pay.qr.toFor": "to {name} · {note}", // en
  "pay.qr.label": "UPI QR code to pay {amount} to {name}", // en
  "pay.qr.scan": "Scan with any UPI app", // en
  "pay.qr.scanShare": "Scan to pay {amount} from another phone", // en
  "pay.upiId": "UPI ID", // en
  "pay.strangerSheet.title": "Pay someone you don’t know?", // en
  "pay.strangerSheet.body": "{name} isn’t in your contacts. Scammers send payment requests that look real: only pay if you know who this is and what it’s for.", // en
  "pay.strangerSheet.tip1": "Your UPI app shows whose account you’re paying. Check the name before you enter your PIN.", // en
  "pay.strangerSheet.tip2": "You never enter your UPI PIN to receive money.", // en
  "pay.strangerSheet.payAnyway": "Pay anyway", // en
  "pay.cancel.title": "Cancel this request?", // en
  "pay.cancel.body": "The card will say it was cancelled, and nobody can pay it from Parley any more.", // en
  "pay.cancel.action": "Cancel request", // en
  "pay.cancel.sendTitle": "Cancel this payment?", // en
  "pay.cancel.sendBody": "The card will say it was cancelled. If you’ve already paid in your UPI app, this doesn’t undo it.", // en
  "pay.cancel.sendAction": "Cancel payment", // en
  "pay.status.due": "Not paid yet", // en
  "pay.status.dueYou": "Not paid yet", // en
  "pay.status.waiting": "Waiting for {name} to pay", // en
  "pay.status.paid": "Paid · waiting for {name} to confirm", // en
  "pay.status.paidYou": "Paid · waiting for you to confirm", // en
  "pay.status.received": "Received · confirmed by {name}", // en
  "pay.status.receivedYou": "Received · you confirmed it", // en
  "pay.status.missing": "{name} says it hasn’t arrived", // en
  "pay.status.missingYou": "You said it hasn’t arrived", // en
  "pay.status.declined": "{name} declined", // en
  "pay.status.declinedYou": "You declined", // en
  "pay.status.askedId": "{name} wants to pay you. Share your UPI ID to get it.", // en
  "pay.status.waitingId": "Waiting for {name}’s UPI ID", // en
  "pay.status.cancelled": "{name} cancelled this request", // en
  "pay.status.cancelledYou": "You cancelled this request", // en
  "pay.status.cancelledSend": "{name} cancelled this payment", // en
  "pay.status.cancelledSendYou": "You cancelled this payment", // en
  "pay.status.cancelledSplit": "Cancelled", // en
  "pay.tally": "{received} of {total} received", // en
  "pay.confirmShort": "Confirm", // en
  "pay.chip.due": "Not paid", // en
  "pay.chip.paid": "Paid", // en
  "pay.chip.received": "Received", // en
  "pay.chip.missing": "Not received", // en
  "pay.chip.declined": "Declined", // en
  "pay.paid.title": "Mark as paid", // en
  "pay.paid.body": "Let {name} know you’ve paid {amount}. They’ll be asked to confirm it arrived.", // en
  "pay.paid.utr": "UPI transaction ID (optional)", // en
  "pay.paid.utrHint": "The 12-digit UTR or transaction ID your UPI app shows after paying.", // en
  "pay.paid.notYet": "Not yet", // en
  "pay.confirm.title": "Payment from {name}", // en
  "pay.confirm.said": "{name} says they’ve paid you {amount}. Did it reach your account?", // en
  "pay.confirm.notSaid": "{name} hasn’t said they’ve paid {amount} yet. Mark it received if it reached you another way.", // en
  "pay.confirm.check": "Check your UPI app or bank first: Parley can’t see payments.", // en
  "pay.utr": "Transaction ID", // en
  "pay.utrShort": "UTR {utr}", // en
  "pay.detail.paid": "Paid · {time}", // en
  "pay.detail.received": "Received · {time}", // en
  "pay.detail.missing": "Not received · {time}", // en
  "pay.payTo": "Pay to", // en
  "pay.noIdYet": "No UPI ID shared yet", // en
  "pay.from": "From", // en
  "pay.who": "Who pays", // en
  "pay.markReceived": "Mark received", // en
  "pay.unpaid": "I haven’t paid yet", // en
  "pay.decline": "Decline request", // en
  "pay.declineSend": "Decline payment", // en
  "pay.sheetTitle": "Payment", // en
  "pay.form.request": "Request money", // en
  "pay.form.send": "Send money", // en
  "pay.form.payWho": "Pay who?", // en
  "pay.form.total": "Total", // en
  "pay.form.amount": "Amount", // en
  "pay.form.limit": "Up to {max} per payment", // en
  "pay.form.each_one": "{each} from 1 person", // en
  "pay.form.each_other": "{each} each from {count} people", // en
  "pay.form.eachWithYou_one": "{each} each, split {count} way with you", // en
  "pay.form.eachWithYou_other": "{each} each, split {count} ways with you", // en
  "pay.form.notePlaceholder": "What’s it for? (optional)", // en
  "pay.form.note": "Note", // en
  "pay.form.splitWith": "Split with", // en
  "pay.form.all": "All", // en
  "pay.form.none": "None", // en
  "pay.form.equally": "Equally", // en
  "pay.form.custom": "Custom amounts", // en
  "pay.form.withMe": "Count my share", // en
  "pay.form.withMeSub": "You paid the bill and keep your own part", // en
  "pay.form.shareOf": "{name}’s share", // en
  "pay.form.paidTo": "Paid to your UPI ID", // en
  "pay.form.change": "Change", // en
  "pay.form.savedForNext": "Saved in Settings → Payments for next time. People see it only on cards you send them.", // en
  "pay.form.idFromCard": "From a payment card {name} sent", // en
  "pay.form.noIdKnown": "{name} hasn’t shared a UPI ID with you yet. Parley will ask for it on the card, and you can pay once they share it.", // en
  "pay.form.footnote": "You pay and get paid in your own UPI app. Parley never sees your bank details or your PIN.", // en
  "pay.form.pickSomeone": "Pick at least one person.", // en
  "pay.form.pickPayee": "Pick who you’re paying.", // en
  "pay.form.enterAmount": "Enter an amount.", // en
  "pay.form.range": "Enter an amount between {min} and {max}.", // en
  "pay.form.shareRange": "Each person’s share must be between {min} and {max}.", // en
  "pay.form.requestAmount": "Request {amount}", // en
  "pay.form.requestAction": "Request money", // en
  "pay.form.payAmount": "Pay {amount}", // en
  "pay.form.payAction": "Pay", // en
  "pay.form.askId": "Ask {name} for their UPI ID", // en
  "pay.noAppToast": "No UPI app on this phone. The card’s Details has its QR code, to scan from another phone.", // en
  "statusAnswer": "{name} · Question", // en
  "statusMention.label": "Status mention", // en
  "statusMention.theirs": "{name} mentioned you in their status", // en
  "statusMention.mine": "You mentioned them in your status", // en
  "statusMention.view": "View", // en
  "statusMention.gone": "This status update has ended.", // en
  "preview.statusMention": "Status mention", // en
  "search.byDate": "Search by date", // en
  "search.byDateTitle": "Go to date", // en
  "search.byDateEmpty": "No messages here yet.", // en
  "search.byDateNote": "Pick a day with messages, back to {from}, to go to its first message.", // en
  "search.filters": "Search filters", // en
  "event.remind.title": "Remind me", // en
  "event.remind.atTime": "At the time", // en
  "event.remind.min15": "15 minutes before", // en
  "event.remind.hour1": "1 hour before", // en
  "event.remind.day1": "1 day before", // en
  "event.remind.none": "Don’t remind me", // en
  "event.remind.on": "Reminder · {when}", // en
  "event.remind.off": "Remind me", // en
  "event.remind.done": "You’ll be reminded {when}", // en
  "event.remind.alertTitle": "Event reminder", // en
  "event.remind.startsNow": "Starting now · {time}", // en
  "event.remind.startsAt": "Starts at {time}", // en
  "event.remind.startsTomorrow": "Starts tomorrow at {time}", // en
  "event.remind.open": "Open event", // en
  "event.remind.form": "Remind people who are going", // en
  "event.remind.formHint": "Everyone who answers Going is reminded then. Each person can change their own.", // en
  "event.calendar.action": "Add to calendar", // en
  "event.calendar.title": "Add to calendar", // en
  "event.calendar.google": "Google Calendar", // en
  "event.calendar.googleHint": "Opens Google Calendar with the event filled in", // en
  "event.calendar.file": "Calendar file (.ics)", // en
  "event.calendar.fileHint": "For Apple Calendar, Outlook and most calendar apps", // en
  "event.calendar.note": "The event’s name, time and place leave Parley for the calendar you pick.", // en
  "event.calendar.saved": "Calendar file saved", // en
  "event.calendar.from": "From a Parley chat", // en
  "event.past.card": "This event has passed", // en
  "location.openGoogle": "Open in Google Maps", // en
  "location.modes": "What to share", // en
  "location.mode.current": "Current", // en
  "location.mode.live": "Live", // en
  "location.mode.search": "Search", // en
  "location.mode.pin": "Pin a spot", // en
  "location.searchPlaceholder": "Search for a place", // en
  "location.searchTitle": "Search for a place", // en
  "location.searchHint": "Type a place or an address. Results appear as you type.", // en
  "location.searchEmpty": "Nothing matches “{query}”.", // en
  "location.searchFailed": "Place search isn’t available right now. Try again in a moment.", // en
  "location.sendPlace": "Send this place", // en
  "location.pinHint": "Drag the map until the pin is on the spot you want to send.", // en
  "location.sendSpot": "Send this spot", // en
  "location.pinned": "Pinned spot", // en
  "wallpaper.tabs": "Theme sections", // en
  "wallpaper.tabBackground": "Background", // en
  "wallpaper.tabChat": "Chat", // en
  "wallpaper.bubble.classic": "Classic", // en
  "wallpaper.bubble.soft": "Soft", // en
  "wallpaper.bubble.outline": "Outline", // en
  "wallpaper.bubble.glass": "Glass", // en
  "wallpaper.bubble.sharp": "Sharp", // en
  "wallpaper.bubble.pill": "Pill", // en
  "wallpaper.bubble.plain": "Plain", // en
  "wallpaper.bubble.original": "Original", // en
  "wallpaper.bubble.candy": "Candy", // en
  "wallpaper.bubble.forest": "Forest", // en
  "wallpaper.bubbleApplied": "{name} bubbles applied", // en
  "wallpaper.bubbleGroup": "Bubble styles", // en
  "wallpaper.bubbleColours": "Colours", // en
  "wallpaper.customColour": "Custom colour", // en
  "wallpaper.hue": "Hue", // en
  "wallpaper.shade": "Saturation and brightness", // en
  "wallpaper.bubbleHint": "Your messages and the ones you receive take this style.", // en
  "wallpaper.bubbleDefault": "Default ({name})", // en
  "wallpaper.uploadTile": "Upload", // en
  "wallpaper.cat.basic": "Basic", // en
  "wallpaper.poppy": "Poppy", // en
  "wallpaper.reeds": "Reeds", // en
  "wallpaper.wheat": "Wheat", // en
  "wallpaper.dots": "Dots", // en
  "wallpaper.grid": "Grid", // en
  "wallpaper.waves": "Waves", // en
  "wallpaper.rings": "Rings", // en
  "wallpaper.circles": "Circles", // en
  "wallpaper.triangles": "Triangles", // en
  "wallpaper.diamonds": "Diamonds", // en
  "wallpaper.cream": "Cream", // en
  "wallpaper.stone": "Stone", // en
  "wallpaper.coral": "Coral", // en
  "wallpaper.teal": "Teal", // en
  "wallpaper.rose": "Rose", // en
  "wallpaper.fog": "Fog", // en
  "wallpaper.sand": "Sand", // en
  "wallpaper.pearl": "Pearl", // en
  "wallpaper.cat.shapes": "Shapes", // en
  "wallpaper.fern": "Fern", // en
  "wallpaper.olive": "Olive", // en
  "wallpaper.arches": "Arches", // en
  "wallpaper.bands": "Bands", // en
  "wallpaper.blocks": "Blocks", // en
  "wallpaper.orbit": "Orbit", // en
  "wallpaper.cat.art": "Artwork", // en
  "wallpaper.leaves": "Leaves", // en
  "wallpaper.sleepyOtter": "Sleepy otter", // en
  "wallpaper.paperBoats": "Paper boats", // en
  "wallpaper.mossHillside": "Moss hillside", // en
  "wallpaper.tangerineDunes": "Tangerine dunes", // en
  "wallpaper.blueTiles": "Blue tiles", // en
  "wallpaper.cherryBlossom": "Cherry blossom", // en
  "wallpaper.nightHarbour": "Night harbour", // en
  "wallpaper.lavenderClouds": "Lavender clouds", // en
  "wallpaper.mistyPines": "Misty pines", // en
  "wallpaper.openOcean": "Open ocean", // en
  "wallpaper.creamMarble": "Cream marble", // en
  "wallpaper.linenPaper": "Linen paper", // en
  "wallpaper.rainyNight": "Rainy night", // en
  "wallpaper.desertDunes": "Desert dunes", // en
  "wallpaper.inkMountains": "Ink mountains", // en
  "wallpaper.plumSilk": "Plum silk", // en
  "wallpaper.watercolourWash": "Watercolour wash", // en
  "wallpaper.milkyWayLake": "Milky Way lake", // en
  "wallpaper.northernLights": "Northern lights", // en
  "wallpaper.autumnBirches": "Autumn birches", // en
  "wallpaper.pastelTerrazzo": "Pastel terrazzo", // en
  "wallpaper.monsteraShadow": "Monstera shadow", // en
  "wallpaper.monstera": "Monstera", // en
  "wallpaper.garden": "Garden", // en
  "wallpaper.scribbles": "Sketch", // en
  "wallpaper.bars": "Bars", // en
  "wallpaper.moon": "Moon", // en
  "wallpaper.bubble.sticker": "Sticker", // en
  "wallpaper.bubble.pop": "Pop", // en
  "wallpaper.bubble.neon": "Neon", // en
  "wallpaper.bubble.auto": "Match theme", // en
  "wallpaper.cat.basics": "Basics", // en
  "wallpaper.cat.colours": "Colours", // en
  "wallpaper.cat.custom": "Custom colour", // en
  "wallpaper.cat.live": "Live", // en
  "wallpaper.cat.photos": "Your photos", // en
  "wallpaper.custom": "Custom colour", // en
  "wallpaper.custom.brightness": "Brightness", // en
  "wallpaper.custom.swatch": "Colour {n}", // en
  "wallpaper.live": "Live", // en
  "wallpaper.aurora": "Aurora", // en
  "wallpaper.tide": "Tide", // en
  "wallpaper.glow": "Glow", // en
  "wallpaper.select": "Select", // en
  "wallpaper.cancel": "Cancel", // en
  "wallpaper.selected": "{n} selected", // en
  "wallpaper.deleteSelected": "Delete ({n})", // en
  "wallpaper.photosDeleted": "Photos deleted", // en
  "wallpaper.photoN": "Photo {n}", // en
  "wallpaper.summary": "{wall} · {bubble}", // en
  "pdf.pageOf": "Page {n} of {count}", // en
  "pdf.cantOpen": "This PDF can't be opened here.", // en
  "pdf.share": "Share", // en
  "pdf.zoomIn": "Zoom in", // en
  "pdf.zoomOut": "Zoom out", // en
  "pdf.label": "{name}, PDF", // en
  "doc.viewerLabel": "{name}", // en
  "doc.noPreview": "Parley can't show this kind of file. Open it in another app, or save it.", // en
  "doc.openElsewhere": "Open in another app", // en
  "doc.cantRead": "This file can't be shown here.", // en
  "doc.cutShort": "Showing the start of a long file. Save it to see all of it.", // en
  "pinSheet.always": "Until I unpin it", // en
  "pinned.noEnd": "Until someone unpins it", // en
  "poll.ends": "Voting closes", // en
  "poll.end.never": "Never", // en
  "poll.end.hour": "In 1 hour", // en
  "poll.end.day": "In 24 hours", // en
  "poll.end.threeDays": "In 3 days", // en
  "poll.end.week": "In 7 days", // en
  "poll.endsAt": "{choice} · Closes {when}", // en
  "poll.closed": "Voting closed", // en
  "keyChanged": "{name}’s safety number changed. Tap to check it.", // en
};

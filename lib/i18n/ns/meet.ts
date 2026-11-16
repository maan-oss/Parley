import type { Messages } from "../types";

// Meet people: the languages and interests people set up (setup.tsx "speak" and "nearby" steps, and
// Settings → Meet people), the People screen (people.tsx), the reasons a suggestion gives, the requests
// between people, the push that announces one, and translating messages (translation.tsx).
// Server codes for its failures are in ns/errors.ts under "meet.*".

export const en = {
  // The People tab's badge, read out (shell.tsx).
  "badge_one": "{label}, {count} request waiting",
  "badge_other": "{label}, {count} requests waiting",
  // Interests people can pick (lib/meet.ts INTERESTS).
  "interest.music": "Music",
  "interest.cricket": "Cricket",
  "interest.football": "Football",
  "interest.cooking": "Cooking",
  "interest.running": "Running",
  "interest.coding": "Coding",
  "interest.art": "Art",
  "interest.movies": "Movies",
  "interest.books": "Books",
  "interest.travel": "Travel",
  "interest.gaming": "Gaming",
  "interest.photography": "Photography",
  "interest.business": "Business",
  "interest.faith": "Faith",
  "interest.parenting": "Parenting",
  "interest.food": "Food",
  "interest.fitness": "Fitness",
  "interest.gardening": "Gardening",
  "interest.pets": "Pets",
  "interest.volunteering": "Volunteering",
  // More interests the editor is ready to show (meet-editors.tsx INTEREST_THEMES). Each appears once its key is in
  // lib/meet.ts INTERESTS, the list the server accepts.
  "interest.yoga": "Yoga",
  "interest.hiking": "Hiking",
  "interest.cycling": "Cycling",
  "interest.badminton": "Badminton",
  "interest.dance": "Dance",
  "interest.singing": "Singing",
  "interest.tv": "TV shows",
  "interest.anime": "Anime",
  "interest.writing": "Writing",
  "interest.fashion": "Fashion",
  "interest.science": "Science",
  "interest.history": "History",
  "interest.cars": "Cars",
  "interest.chess": "Chess",
  "interest.learnLanguages": "Learning languages",
  // The themes the interests are grouped under.
  "interestGroup.sport": "Sport and fitness",
  "interestGroup.screen": "Music, film and games",
  "interestGroup.create": "Art, books and style",
  "interestGroup.home": "Food, home and family",
  "interestGroup.learn": "Learning and work",
  "interestGroup.world": "Travel and community",
  within: "Within {km} km",
  kmUnder: "Under 1 km",
  // How far to look, each distance in plain words (lib/meet.ts AREA_RANGES). "Anywhere" keeps no area at all.
  "range.km": "{km} km",
  "range.2": "Your neighbourhood",
  "range.10": "Your part of town",
  "range.25": "Your city",
  "range.50": "Your city and nearby towns",
  "range.any": "Anywhere",
  "range.anyText": "Distance doesn’t matter",

  // Setup: languages and interests.
  "speak.search": "Search languages",
  "speak.suggested": "Quick picks",
  "speak.yours": "Your languages",
  "speak.clear": "Clear search",
  "speak.remove": "Remove {language}",
  "speak.limit": "You can add up to {max} languages.",
  "speak.noMatch": "No language matches “{query}”. Try its name in English or in its own script.",
  "speak.interests.text": "Pick a few things you enjoy. People who share them are easier to start talking with.",
  "speak.interests.count": "{count} of {max} picked",
  "speak.interests.upTo": "Pick up to {max}.",

  // Setup: area, range and who can find you.
  "nearby.useLocation": "Use my location",
  "nearby.locating": "Finding you…",
  "nearby.denied": "Your browser isn’t sharing your location. Search for your area instead.",
  "nearby.failed": "Parley couldn’t find you just now. Search for your area instead.",
  "nearby.placeholder": "Town, area or city",
  "nearby.search": "Search",
  "nearby.searching": "Searching…",
  "nearby.noResults": "No places match “{query}”. Try a nearby town or a larger city.",
  "nearby.yourArea": "Your area",
  "nearby.change": "Change",
  "nearby.range": "How far to look",
  "nearby.needPlace": "Add your area to use this distance.",
  "visibility.label": "Who can find you",
  "visibility.everyone": "Everyone",
  "visibility.contacts": "Friends in common",
  "visibility.nobody": "Nobody",
  "visibility.everyoneText": "Anyone who shares a language, interest or area with you.",
  "visibility.contactsText": "Only people who share a friend with you.",
  "visibility.nobodyText": "No one can find you in People. Your chats aren’t affected.",

  // What others see, and what Parley keeps. Shown in setup and in Settings.
  "transparency.title": "What others see, and what Parley keeps",
  "transparency.shows": "Others see",
  "transparency.showsText": "Your name, username, photo and about line (if they can see those), your neighbourhood, your languages and your interests.",
  "transparency.keeps": "Parley keeps",
  "transparency.keepsText": "A point about 1 km wide and the neighbourhood name. Never your street address, and never the words you typed to find a place.",
  "transparency.why": "Why someone is suggested",
  "transparency.whyText": "Only what’s on this page is used: nearby, shared languages, shared interests and friends in common. Every suggestion says which of these it matched on.",
  "transparency.export": "Download my Meet data",

  // Settings → Meet people.
  "section.title": "Meet people",
  "section.languages": "Languages",
  "section.interests": "Interests",
  "section.area": "Your area",
  "section.none": "Not set",

  // The People screen.
  "people.title": "Connect",
  "people.forYou": "For you",
  "people.requests": "Requests",
  "people.filter": "Show people",
  "people.all": "All",
  "people.nearby": "Nearby",
  "people.languages": "Languages",
  "people.interests": "Interests",
  "people.interestPick": "Choose an interest",
  "people.intro": "People who speak your languages, live close by or share your interests. Each suggestion says why it’s here.",
  "people.setupTitle": "Find people you can talk with",
  "people.setupButton": "Set up Meet people",
  "people.emptyTitle": "No suggestions yet",
  "people.emptyButton": "Open Meet settings",
  "people.loading": "Finding people…",
  "people.loadFailed": "People couldn’t be loaded. Check your connection and try again.",
  "people.retry": "Try again",

  // A person's card.
  "card.away": "{km} km away",
  "card.nearAway": "Under 1 km away",
  "card.sayHi": "Say hi",
  "card.notNow": "Not now",
  "card.requested": "Request sent",
  "card.takeBack": "Take back",
  "card.why": "Why you’re seeing {name}",

  // Reasons a suggestion gives, in the reader's language.
  "reason.nearby": "{km} km from you",
  "reason.nearbyUnder": "Under 1 km from you",
  "reason.language": "Speaks {languages}",
  "reason.interest": "Likes {interests}",
  "reason.mutual_one": "{count} friend in common",
  "reason.mutual_other": "{count} friends in common",

  // Saying hi.
  "sayHi.title": "Say hi to {name}",
  "sayHi.text": "Add a short note if you like. {name} can accept or decline. If they say no, nobody else is told, and you can ask again after {days} days.",
  "sayHi.noteLabel": "Add a short note if you like",
  "sayHi.note": "Your note",
  "sayHi.notePlaceholder": "What would you like to talk about?",
  "sayHi.count": "{count} of {max}",
  "sayHi.send": "Send request",
  "sayHi.sending": "Sending…",
  "sayHi.sent": "Request sent to {name}.",
  "sayHi.cancel": "Cancel",
  "sayHi.whyTitle": "Why you’re seeing {name}",

  // Requests.
  "requests.incoming": "Asked to talk",
  "requests.outgoing": "You asked",
  "requests.waiting": "Waiting for an answer",
  "requests.sentAt": "Sent {when}",
  "requests.notAccepted": "Not accepted for now. You can ask again after {days} days.",
  "requests.accept": "Accept",
  "requests.decline": "Decline",
  "requests.block": "Block",
  "requests.blockText": "{name} won’t be able to message or call you, and won’t see you in People.",
  "requests.blockConfirm": "Block {name}",
  "requests.accepted": "You can talk to {name} now.",
  "requests.declined": "Declined. Nobody else is told.",
  "requests.blocked": "{name} is blocked.",
  "requests.takenBack": "Request taken back.",
  "requests.emptyTitle": "No requests yet",
  "requests.emptyText": "When someone asks to talk with you, it shows up here.",
  "requests.openChat": "Open chat",
  "requests.more": "More options",

  // Hiding someone for a while.
  "hidden": "{name} won’t be suggested for {days} days.",

  // The push that announces a request.
  "push.title": "{name} wants to talk",
  "push.body": "Open People to answer",

  // Translating messages.
  "translate.action": "Translate",
  "translate.showOriginal": "Show original",
  "translate.showTranslation": "Show translation",
  "translate.label": "Translated to {language}",
  "translate.loading": "Translating…",
  "translate.same": "This message is already in {language}.",
  "translate.autoTitle": "Translate new messages",
  "translate.autoText": "Messages from others in this chat appear in {language} as they arrive. Only you see the translation.",
  // Where a translation was made, in the line over it.
  "translate.labelPhone": "Translated to {language} on this phone",
  "translate.labelDevice": "Translated to {language} on this device",
  "translate.labelServer": "Translated to {language} by Parley’s server",
  // A language's model downloading for translating on the device.
  "translate.downloading": "Getting {language} ready on this device…",
  "translate.downloadingPercent": "Getting {language} ready on this device… {percent}",
  "translate.downloadingPhone": "Getting {language} ready on this phone…",
  // The browser gets a language ready only after a tap.
  "translate.tapToStart": "Translate to {language} on this device",
  // Translating the words in the box before sending (composer.tsx). Only this device translates them.
  "translate.draftTitle": "Translate your message",
  "translate.draftYours": "Your language",
  "translate.draftUse": "Use translation",
  "translate.draftKeep": "Keep my words",
  "translate.draftNone": "This device can’t translate into {language} yet. Try another language.",
  // Asked once per chat, before a message's words go to Parley's server for translating.
  "translate.serverTitle": "Translate with Parley’s server?",
  "translate.serverBody": "The message’s words leave this device for translating, and aren’t kept.",
  "translate.serverBodyPhone": "The message’s words leave your phone for translating, and aren’t kept.",
  "translate.notNow": "Not now",
} satisfies Messages;

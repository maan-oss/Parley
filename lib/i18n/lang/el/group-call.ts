import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const el: Translation<typeof en> = {
  "gone": "Αυτή η ομάδα δεν βρίσκεται πια στις συνομιλίες σας.",
  "nothingHere": "Δεν υπάρχει κλήση σε εξέλιξη σε αυτή την ομάδα",
  "end.timeout": "Καμία απάντηση",
  "end.permission": "Επιτρέψτε το μικρόφωνο και την κάμερα για να συμμετάσχετε",
  "end.revoked": "Ο σύνδεσμος της κλήσης ανακλήθηκε",
  "end.expired": "Ο σύνδεσμος της κλήσης έχει λήξει",
  "end.lobbyClosed": "Η κλήση τερματίστηκε πριν σας επιτραπεί η είσοδος",
  "end.removed": "Ο/Η {name} σας αφαίρεσε από την κλήση",
  "end.transferred": "Συνδεθήκατε σε αυτή την κλήση από άλλη συσκευή",
  "banner.label": "Συμμετοχή στην ομαδική κλήση",
  "banner.title": "Ομαδική κλήση σε εξέλιξη",
  "banner.count_one": "{count} άτομο στην κλήση",
  "banner.count_other": "{count} άτομα στην κλήση",
  "banner.join": "Συμμετοχή",
  "mini.label": "Ομαδική κλήση σε εξέλιξη",
  "mini.return": "Επιστροφή στην ομαδική κλήση της ομάδας {name}",
  "incoming.label": "Εισερχόμενη ομαδική κλήση",
  "incoming.voice": "Εισερχόμενη ομαδική φωνητική κλήση",
  "incoming.video": "Εισερχόμενη ομαδική βιντεοκλήση",
  "incoming.from": "{name} ξεκίνησε την κλήση",
  "voiceChat.start": "Φωνητική συνομιλία",
  "voiceChat.title": "Φωνητική συνομιλία",
  "voiceChat.label": "Φωνητική συνομιλία σε αυτή την ομάδα",
  "voiceChat.join": "Συμμετοχή",
  "voiceChat.joining": "Συμμετοχή…",
  "voiceChat.joinLabel": "Συμμετοχή στη φωνητική συνομιλία",
  "voiceChat.busy": "Είστε σε άλλη κλήση",
  "voiceChat.leave": "Αποχώρηση",
  "voiceChat.mute": "Σίγαση",
  "voiceChat.unmute": "Κατάργηση σίγασης",
  "voiceChat.expand": "Άνοιγμα της φωνητικής συνομιλίας σε πλήρη οθόνη",
  "voiceChat.people": "Άτομα στη φωνητική συνομιλία",
  "voiceChat.you": "Εσείς",
  "voiceChat.alone": "Αναμονή για να συμμετάσχουν άλλοι",
  "voiceChat.one": "Ο/Η {name} συμμετέχει",
  "voiceChat.two": "Ο/Η {first} και ο/η {second} συμμετέχουν",
  "voiceChat.more_one": "Ο/Η {first}, ο/η {second} και {count} ακόμη συμμετέχουν",
  "voiceChat.more_other": "Ο/Η {first}, ο/η {second} και {count} ακόμη συμμετέχουν",
  "voiceChat.count_one": "{count} άτομο συμμετέχει",
  "voiceChat.count_other": "{count} άτομα συμμετέχουν",
  "voiceChat.push": "Ο/Η {name} ξεκίνησε φωνητική συνομιλία",
  "voiceChat.ended": "Η φωνητική συνομιλία έληξε",
  "voiceChat.joined_one": "Συμμετείχε {count} άτομο",
  "voiceChat.joined_other": "Συμμετείχαν {count} άτομα",
  "voiceChat.raiseHand": "Σήκωμα χεριού",
  "voiceChat.lowerHand": "Κατέβασμα χεριού",
  "voiceChat.handUp": "Το χέρι είναι σηκωμένο",
  "voiceChat.react": "Αντίδραση",
  "voiceChat.reactWith": "Αντίδραση με {emoji}",
  "voiceChat.noMic": "Το Parley χρειάζεται το μικρόφωνό σας για να συμμετάσχετε στη φωνητική συνομιλία.",
  "voiceChat.noMicListen": "Parley couldn’t open your microphone. You’re still listening.", // en
  "voiceChat.listen": "Listen", // en
  "voiceChat.listenLabel": "Listen to the voice chat, with your microphone off", // en
  "voiceChat.listening": "Listening · your microphone is off", // en
  "voiceChat.admin": "Admin", // en
  "voiceChat.personLabel": "{name}: what you can do", // en
  "voiceChat.handPlace": "Hand raised, number {count} in line", // en
  "voiceChat.handFirst": "Hand raised · next to speak", // en
  "voiceChat.handLater_one": "Hand raised · {count} person before them", // en
  "voiceChat.handLater_other": "Hand raised · {count} people before them", // en
  "voiceChat.canSpeak": "Microphone on", // en
  "voiceChat.next": "Next to speak", // en
  "voiceChat.justNow": "Just now", // en
  "voiceChat.handsUp_one": "{count} hand up", // en
  "voiceChat.handsUp_other": "{count} hands up", // en
  "voiceChat.invite": "Invite to speak", // en
  "voiceChat.inviteName": "Invite {name} to speak", // en
  "voiceChat.inviteSub": "They’re asked. Their microphone stays off until they choose.", // en
  "voiceChat.invited": "Asked {name} to speak", // en
  "voiceChat.lower": "Lower hand", // en
  "voiceChat.lowerName": "Lower {name}’s hand", // en
  "voiceChat.askTitle": "{name} invites you to speak", // en
  "voiceChat.askNotNow": "Not now", // en
  "voiceChat.askUnmute": "Unmute", // en
  "voiceChat.captions": "Live captions", // en
  "voiceChat.captionsOn": "Turn on live captions", // en
  "voiceChat.captionsOff": "Turn off live captions", // en
  "voiceChat.captionsPreparing": "Getting captions ready on this device…", // en
  "voiceChat.captionsWaiting": "What people say will show here.", // en
  "voiceChat.captionsNote": "Written on this device. The call’s audio isn’t sent anywhere.", // en
  "voiceChat.captionsUnavailable": "Live captions aren’t available in your language on this device.", // en
};

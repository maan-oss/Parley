import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const el: Translation<typeof en> = {
  gone: "Αυτή η ομάδα δεν βρίσκεται πια στις συνομιλίες σας.",
  nothingHere: "Δεν υπάρχει κλήση σε εξέλιξη σε αυτή την ομάδα",
  "end.timeout": "Καμία απάντηση",
  "end.permission": "Επιτρέψτε το μικρόφωνο και την κάμερα για να συμμετάσχετε",
  "end.revoked": "Ο σύνδεσμος της κλήσης ανακλήθηκε",
  "end.expired": "Ο σύνδεσμος της κλήσης έχει λήξει",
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
  "end.lobbyClosed": "Η κλήση τερματίστηκε πριν σας επιτραπεί η είσοδος",
  "end.removed": "Ο/Η {name} σας αφαίρεσε από την κλήση",
  "end.transferred": "Συνδεθήκατε σε αυτή την κλήση από άλλη συσκευή",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/media";

export const el: Translation<typeof en> = {
  "attach.photos": "Φωτογραφίες",
  "attach.camera": "Κάμερα",
  "attach.audio": "Ήχος",
  "sending.photo": "Αποστολή φωτογραφίας",
  "sending.photos_one": "Αποστολή {count} φωτογραφίας",
  "sending.photos_other": "Αποστολή {count} φωτογραφιών",
  "sending.video": "Αποστολή βίντεο",
  "sending.viewOncePhoto": "Αποστολή φωτογραφίας μίας προβολής",
  "sending.viewOnceVideo": "Αποστολή βίντεο μίας προβολής",
  openPhoto: "Άνοιγμα φωτογραφίας",
  openPhotoOf: "Άνοιγμα φωτογραφίας {index} από {count}",
  photoUnavailable: "Η φωτογραφία δεν είναι διαθέσιμη",
  playVideo: "Αναπαραγωγή βίντεο",
  videoLength: "Βίντεο · {length}",
  tapToLoad: "Πατήστε για φόρτωση",
  loadPhoto: "Φόρτωση φωτογραφίας",
  loadPhotos_one: "Φόρτωση {count} φωτογραφίας",
  loadPhotos_other: "Φόρτωση {count} φωτογραφιών",
  loadVideo: "Φόρτωση βίντεο",
  "viewOnce.title": "Μία προβολή",
  "viewOnce.photoTitle": "Φωτογραφία μίας προβολής",
  "viewOnce.videoTitle": "Βίντεο μίας προβολής",
  "viewOnce.notOpened": "Δεν έχει ανοιχτεί ακόμη",
  "viewOnce.opened": "Ανοίχτηκε",
  "viewOnce.openedBy_one": "Ανοίχτηκε από {count} άτομο",
  "viewOnce.openedBy_other": "Ανοίχτηκε από {count} άτομα",
  "viewOnce.openPhoto": "Άνοιγμα φωτογραφίας μίας προβολής",
  "viewOnce.openVideo": "Άνοιγμα βίντεο μίας προβολής",

  "editor.label": "Επεξεργασία φωτογραφίας",
  "editor.close": "Κλείσιμο επεξεργαστή",
  "editor.crop": "Περικοπή",
  "editor.cropZoom": "Περικοπή και ζουμ",
  "editor.rotate": "Περιστροφή 90°",
  "editor.cropArea": "Περιοχή περικοπής, {width} επί {height}. Τα βέλη τη μετακινούν· το Shift μαζί με τα βέλη αλλάζει το μέγεθός της· το Enter την ολοκληρώνει.",
  "editor.caption": "Προσθήκη λεζάντας",
  "editor.captionLabel": "Λεζάντα",
  "editor.noCaption": "Οι φωτογραφίες μίας προβολής στέλνονται χωρίς λεζάντα",
  "editor.viewOnceOn": "Η μία προβολή είναι ενεργή",
  "editor.send": "Αποστολή φωτογραφίας",
  "viewer.label": "Φωτογραφία {index} από {count}",
  "viewer.position": "{index} από {count}",
  "viewer.close": "Κλείσιμο φωτογραφίας",
  "viewer.save": "Αποθήκευση φωτογραφίας",
  "viewer.photo": "Φωτογραφία {index}",
  "viewer.previous": "Προηγούμενη φωτογραφία",
  "viewer.next": "Επόμενη φωτογραφία",
  "viewer.closeOncePhoto": "Κλείσιμο φωτογραφίας μίας προβολής",
  "viewer.closeOnceVideo": "Κλείσιμο βίντεο μίας προβολής",
  "viewer.oncePhoto": "Αυτή η φωτογραφία μπορεί να προβληθεί μόνο μία φορά",
  "viewer.onceVideo": "Αυτό το βίντεο μπορεί να προβληθεί μόνο μία φορά",
  "viewer.sentAt": "{day}, {time}",
  "viewer.video": "Βίντεο",
  "viewer.saveVideo": "Αποθήκευση βίντεο",
  "viewer.fullscreen": "Πλήρης οθόνη",
  "viewer.exitFullscreen": "Έξοδος από την πλήρη οθόνη",
  "viewer.play": "Αναπαραγωγή",
  "viewer.pause": "Παύση",
  "viewer.seek": "Θέση αναπαραγωγής",
  "viewer.mute": "Σίγαση",
  "viewer.unmute": "Κατάργηση σίγασης",
  "location.naming": "Εύρεση ονόματος τοποθεσίας…",
  "location.accuracy": "Ακρίβεια περίπου {distance}",
  "location.relocate": "Εύρεση της τοποθεσίας μου ξανά",
  "sticker.pack.moods": "Διαθέσεις",
  "sticker.pack.critters": "Ζωάκια",
  "sticker.pack.treats": "Λιχουδιές και άλλα",
  "sticker.hi": "Γεια",
  "sticker.love": "Αγάπη",
  "sticker.lol": "LOL",
  "sticker.yay": "Γιούπι",
  "sticker.lit": "Φωτιά",
  "sticker.woo": "Ουάου",
  "sticker.aww": "Αχ",
  "sticker.boo": "Μπου",
  "sticker.ball": "Μπάλα",
  "sticker.up": "Πάνω",
  "sticker.star": "Αστέρι",
  "sticker.waddle": "Βάδισμα",
  "photo.profile": "Φωτογραφία προφίλ",
  "photo.group": "Φωτογραφία ομάδας",
  "photo.channel": "Φωτογραφία καναλιού",
  "photo.viewProfile": "Προβολή φωτογραφίας προφίλ",
  "photo.viewGroup": "Προβολή φωτογραφίας ομάδας",
  "photo.viewChannel": "Προβολή φωτογραφίας καναλιού",
  "photo.addProfile": "Προσθήκη φωτογραφίας προφίλ",
  "photo.addGroup": "Προσθήκη φωτογραφίας ομάδας",
  "photo.addChannel": "Προσθήκη φωτογραφίας καναλιού",
  "photo.changeProfile": "Αλλαγή φωτογραφίας προφίλ",
  "photo.changeGroup": "Αλλαγή φωτογραφίας ομάδας",
  "photo.changeChannel": "Αλλαγή φωτογραφίας καναλιού",
  "photo.removeProfile": "Να αφαιρεθεί η φωτογραφία προφίλ;",
  "photo.removeGroup": "Να αφαιρεθεί η φωτογραφία ομάδας;",
  "photo.removeChannel": "Να αφαιρεθεί η φωτογραφία καναλιού;",
  "photo.removeBodyProfile": "Τα άτομα θα βλέπουν αντί για αυτήν τα αρχικά σας.",
  "photo.removeBodyOther": "Όλοι όσοι είναι μέλη της θα βλέπουν αντί για αυτήν τα αρχικά της.",
  "photo.uploadNew": "Μεταφόρτωση νέας φωτογραφίας",
  "photo.upload": "Μεταφόρτωση φωτογραφίας",
  "photo.take": "Λήψη φωτογραφίας",
  "photo.gallery": "Επιλογή από τη συλλογή",
  "photo.view": "Προβολή φωτογραφίας",
  "photo.remove": "Αφαίρεση φωτογραφίας",
  "photo.removeAction": "Αφαίρεση",
  "banner.title": "Πανό",
  "banner.add": "Προσθήκη πανό",
  "banner.change": "Αλλαγή πανό",
  "banner.upload": "Επιλογή πανό",
  "banner.uploadNew": "Επιλογή νέου πανό",
  "banner.view": "Προβολή πανό",
  "banner.remove": "Αφαίρεση πανό",
  "banner.removeBody": "Το πανό αφαιρείται για όλους όσους μπορούν να δουν το προφίλ σας.",
  "banner.removeAction": "Αφαίρεση",
  "photo.cropLabel": "{title}: μετακίνηση και κλιμάκωση",
  "photo.hintDesktop": "Σύρετε για να μετακινήσετε. Κάντε κύλιση ή σύρετε για ζουμ.",
  "photo.hintPhone": "Σύρετε για να μετακινήσετε. Τσιμπήστε ή σύρετε για ζουμ.",
  "photo.stage": "Περικοπή φωτογραφίας. Τα βέλη μετακινούν τη φωτογραφία, τα σύμβολα συν και πλην κάνουν ζουμ, το 0 επαναφέρει.",
  "photo.stageRole": "περιοχή περικοπής",
  "photo.zoomOut": "Σμίκρυνση",
  "photo.zoomIn": "Μεγέθυνση",
  "photo.zoom": "Ζουμ",
  "photo.saving": "Αποθήκευση…",
  "photo.save": "Αποθήκευση φωτογραφίας",
  "files.title": "Αρχεία",
  "files.add": "Προσθήκη αρχείου",
  "files.empty": "Δεν έχετε αποθηκεύσει αρχεία ακόμη",
  "files.emptyText": "Αποθηκεύστε φωτογραφίες, βίντεο, φωνητικά μηνύματα και έγγραφα από οποιαδήποτε συνομιλία με την επιλογή «Αποθήκευση στα αρχεία μου», ή προσθέστε εδώ ένα αρχείο. Μόνο εσείς μπορείτε να τα βλέπετε.",
  "files.total_one": "{count} αρχείο · {size}",
  "files.total_other": "{count} αρχεία · {size}",
  "files.saved": "Αποθηκεύτηκε στα αρχεία μου",
  "files.uploading": "Μεταφόρτωση…",
  "sendOriginal": "Αποστολή πρωτοτύπου",
  "sendOriginalOn": "Αποστέλλεται το πρωτότυπο αρχείο, όπως τραβήχτηκε",
  "attach.gallery": "Gallery", // en
  "attach.event": "Event", // en
  "videoSend.label": "Send video", // en
  "videoSend.preview": "The video you’re sending", // en
  "videoSend.close": "Don’t send this video", // en
  "editor.undoStep": "Undo", // en
  "editor.reset": "Reset", // en
  "editor.originalNoEdits": "Send original sends the photo as it was taken, without your edits.", // en
  "editor.addText": "Add text", // en
  "editor.draw": "Draw", // en
  "editor.penSize": "Pen size", // en
  "editor.textSize": "Text size", // en
  "editor.colour": "Colour", // en
  "editor.color.white": "White", // en
  "editor.color.black": "Black", // en
  "editor.color.red": "Red", // en
  "editor.color.orange": "Orange", // en
  "editor.color.yellow": "Yellow", // en
  "editor.color.green": "Green", // en
  "editor.color.blue": "Blue", // en
  "editor.color.purple": "Purple", // en
  "editor.textBox": "Text on a colour box", // en
  "editor.textField": "Text", // en
  "editor.textPlaceholder": "Type something", // en
  "editor.textItem": "Text: {text}", // en
  "editor.textHint": "Drag to move it, pinch to resize or turn it, tap to change it. With the keyboard, arrow keys move it, plus and minus resize it, Enter changes it and Delete removes it.", // en
  "editor.releaseToDelete": "Let go to delete the text", // en
};

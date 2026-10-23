import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const el: Translation<typeof en> = {
  created: "{who} δημιούργησε την ομάδα «{name}»",
  createdYou: "Δημιουργήσατε την ομάδα «{name}»",
  added: "{who} πρόσθεσε {names}",
  addedYou: "Προσθέσατε {names}",
  addedYouTo: "{who} σας πρόσθεσε",
  joinedByLink: "{who} συμμετείχε μέσω συνδέσμου πρόσκλησης",
  joinedByLinkYou: "Συμμετείχατε μέσω συνδέσμου πρόσκλησης",
  left: "{who} αποχώρησε",
  leftYou: "Αποχωρήσατε",
  removed: "{who} αφαίρεσε {them}",
  removedYou: "Αφαιρέσατε {them}",
  removedYouBy: "{who} σας αφαίρεσε",
  madeYouAdmin: "{who} σας όρισε διαχειριστή",
  dismissedYouAdmin: "{who} σας αφαίρεσε από τους διαχειριστές",
  noLongerAdmin: "Δεν είστε πια διαχειριστής",
  nowAdmin: "Είστε πλέον διαχειριστής",
  renamed: "{who} άλλαξε το όνομα της ομάδας σε «{name}»",
  renamedYou: "Αλλάξατε το όνομα της ομάδας σε «{name}»",
  createdSecret: "{who} δημιούργησε την ομάδα",
  createdSecretYou: "Δημιουργήσατε την ομάδα",
  renamedSecret: "{who} άλλαξε το όνομα της ομάδας",
  renamedSecretYou: "Αλλάξατε το όνομα της ομάδας",
  descriptionChanged: "{who} άλλαξε την περιγραφή της ομάδας",
  descriptionChangedYou: "Αλλάξατε την περιγραφή της ομάδας",
  descriptionDeleted: "{who} διέγραψε την περιγραφή της ομάδας",
  descriptionDeletedYou: "Διαγράψατε την περιγραφή της ομάδας",
  photoChanged: "{who} άλλαξε τη φωτογραφία της ομάδας",
  photoChangedYou: "Αλλάξατε τη φωτογραφία της ομάδας",
  photoRemoved: "{who} αφαίρεσε τη φωτογραφία της ομάδας",
  photoRemovedYou: "Αφαιρέσατε τη φωτογραφία της ομάδας",
  channelPhotoChanged: "{who} άλλαξε τη φωτογραφία του καναλιού",
  channelPhotoChangedYou: "Αλλάξατε τη φωτογραφία του καναλιού",
  channelPhotoRemoved: "{who} αφαίρεσε τη φωτογραφία του καναλιού",
  channelPhotoRemovedYou: "Αφαιρέσατε τη φωτογραφία του καναλιού",
  "rule.sendAdmins": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να στέλνουν μηνύματα σε αυτήν",
  "rule.sendAdminsYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να στέλνουν μηνύματα σε αυτήν",
  "rule.sendAll": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να στέλνουν μηνύματα σε αυτήν",
  "rule.sendAllYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να στέλνουν μηνύματα σε αυτήν",
  "rule.editInfoAdmins": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να επεξεργάζονται τις πληροφορίες της",
  "rule.editInfoAdminsYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να επεξεργάζονται τις πληροφορίες της",
  "rule.editInfoAll": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να επεξεργάζονται τις πληροφορίες της",
  "rule.editInfoAllYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να επεξεργάζονται τις πληροφορίες της",
  "rule.addMembersAdmins": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να προσθέτουν άτομα σε αυτήν",
  "rule.addMembersAdminsYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε μόνο οι διαχειριστές να προσθέτουν άτομα σε αυτήν",
  "rule.addMembersAll": "{who} άλλαξε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να προσθέτουν άτομα σε αυτήν",
  "rule.addMembersAllYou": "Αλλάξατε τις ρυθμίσεις της ομάδας ώστε όλα τα μέλη να προσθέτουν άτομα σε αυτήν",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

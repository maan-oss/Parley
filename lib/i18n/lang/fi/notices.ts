import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const fi: Translation<typeof en> = {
  created: "{who} loi ryhmän ”{name}”",
  createdYou: "Loitte ryhmän ”{name}”",
  added: "{who} lisäsi {names}",
  addedYou: "Lisäsitte {names}",
  addedYouTo: "{who} lisäsi teidät",
  joinedByLink: "{who} liittyi kutsulinkin kautta",
  joinedByLinkYou: "Liityitte kutsulinkin kautta",
  left: "{who} poistui",
  leftYou: "Poistuitte",
  removed: "{who} poisti käyttäjän {them}",
  removedYou: "Poistitte käyttäjän {them}",
  removedYouBy: "{who} poisti teidät",
  madeYouAdmin: "{who} teki teistä ylläpitäjän",
  dismissedYouAdmin: "{who} poisti teidät ylläpitäjistä",
  noLongerAdmin: "Ette ole enää ylläpitäjä",
  nowAdmin: "Olette nyt ylläpitäjä",
  renamed: "{who} vaihtoi ryhmän nimeksi ”{name}”",
  renamedYou: "Vaihdoitte ryhmän nimeksi ”{name}”",
  createdSecret: "{who} loi ryhmän",
  createdSecretYou: "Loitte ryhmän",
  renamedSecret: "{who} vaihtoi ryhmän nimen",
  renamedSecretYou: "Vaihdoitte ryhmän nimen",
  descriptionChanged: "{who} muutti ryhmän kuvausta",
  descriptionChangedYou: "Muutitte ryhmän kuvausta",
  descriptionDeleted: "{who} poisti ryhmän kuvauksen",
  descriptionDeletedYou: "Poistitte ryhmän kuvauksen",
  photoChanged: "{who} vaihtoi ryhmän kuvan",
  photoChangedYou: "Vaihdoitte ryhmän kuvan",
  photoRemoved: "{who} poisti ryhmän kuvan",
  photoRemovedYou: "Poistitte ryhmän kuvan",
  channelPhotoChanged: "{who} vaihtoi kanavan kuvan",
  channelPhotoChangedYou: "Vaihdoitte kanavan kuvan",
  channelPhotoRemoved: "{who} poisti kanavan kuvan",
  channelPhotoRemovedYou: "Poistitte kanavan kuvan",
  "rule.sendAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat lähettää viestejä ryhmään",
  "rule.sendAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat lähettää viestejä ryhmään",
  "rule.sendAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat lähettää viestejä ryhmään",
  "rule.sendAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat lähettää viestejä ryhmään",
  "rule.editInfoAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat muokata ryhmän tietoja",
  "rule.editInfoAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat muokata ryhmän tietoja",
  "rule.editInfoAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat muokata ryhmän tietoja",
  "rule.editInfoAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat muokata ryhmän tietoja",
  "rule.addMembersAdmins": "{who} muutti ryhmän asetuksia niin, että vain ylläpitäjät voivat lisätä muita ryhmään",
  "rule.addMembersAdminsYou": "Muutitte ryhmän asetuksia niin, että vain ylläpitäjät voivat lisätä muita ryhmään",
  "rule.addMembersAll": "{who} muutti ryhmän asetuksia niin, että kaikki jäsenet voivat lisätä muita ryhmään",
  "rule.addMembersAllYou": "Muutitte ryhmän asetuksia niin, että kaikki jäsenet voivat lisätä muita ryhmään",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

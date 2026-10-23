import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const cs: Translation<typeof en> = {
  created: "{who} vytvořil(a) skupinu „{name}“",
  createdYou: "Vytvořil(a) jste skupinu „{name}“",
  added: "{who} přidal(a) do skupiny: {names}",
  addedYou: "Přidal(a) jste do skupiny: {names}",
  addedYouTo: "{who} vás přidal(a)",
  joinedByLink: "{who} se připojil(a) pomocí odkazu s pozvánkou",
  joinedByLinkYou: "Připojil(a) jste se pomocí odkazu s pozvánkou",
  left: "{who} opustil(a) skupinu",
  leftYou: "Opustil(a) jste skupinu",
  removed: "{who} odebral(a) ze skupiny: {them}",
  removedYou: "Odebral(a) jste ze skupiny: {them}",
  removedYouBy: "{who} vás odebral(a) ze skupiny",
  madeYouAdmin: "{who} vás jmenoval(a) správcem",
  dismissedYouAdmin: "{who} vás odvolal(a) ze správců",
  noLongerAdmin: "Už nejste správcem",
  nowAdmin: "Nyní jste správcem",
  renamed: "{who} změnil(a) název skupiny na „{name}“",
  renamedYou: "Změnil(a) jste název skupiny na „{name}“",
  createdSecret: "{who} vytvořil(a) skupinu",
  createdSecretYou: "Vytvořil(a) jste skupinu",
  renamedSecret: "{who} změnil(a) název skupiny",
  renamedSecretYou: "Změnil(a) jste název skupiny",
  descriptionChanged: "{who} změnil(a) popis skupiny",
  descriptionChangedYou: "Změnil(a) jste popis skupiny",
  descriptionDeleted: "{who} smazal(a) popis skupiny",
  descriptionDeletedYou: "Smazal(a) jste popis skupiny",
  photoChanged: "{who} změnil(a) fotografii skupiny",
  photoChangedYou: "Změnil(a) jste fotografii skupiny",
  photoRemoved: "{who} odebral(a) fotografii skupiny",
  photoRemovedYou: "Odebral(a) jste fotografii skupiny",
  channelPhotoChanged: "{who} změnil(a) fotografii kanálu",
  channelPhotoChangedYou: "Změnil(a) jste fotografii kanálu",
  channelPhotoRemoved: "{who} odebral(a) fotografii kanálu",
  channelPhotoRemovedYou: "Odebral(a) jste fotografii kanálu",
  "rule.sendAdmins": "{who} změnil(a) nastavení skupiny tak, že zprávy do této skupiny mohou posílat jen správci",
  "rule.sendAdminsYou": "Změnil(a) jste nastavení skupiny tak, že zprávy do této skupiny mohou posílat jen správci",
  "rule.sendAll": "{who} změnil(a) nastavení skupiny tak, že zprávy do této skupiny mohou posílat všichni členové",
  "rule.sendAllYou": "Změnil(a) jste nastavení skupiny tak, že zprávy do této skupiny mohou posílat všichni členové",
  "rule.editInfoAdmins": "{who} změnil(a) nastavení skupiny tak, že informace o skupině mohou upravovat jen správci",
  "rule.editInfoAdminsYou": "Změnil(a) jste nastavení skupiny tak, že informace o skupině mohou upravovat jen správci",
  "rule.editInfoAll": "{who} změnil(a) nastavení skupiny tak, že informace o skupině mohou upravovat všichni členové",
  "rule.editInfoAllYou": "Změnil(a) jste nastavení skupiny tak, že informace o skupině mohou upravovat všichni členové",
  "rule.addMembersAdmins": "{who} změnil(a) nastavení skupiny tak, že ostatní do skupiny mohou přidávat jen správci",
  "rule.addMembersAdminsYou": "Změnil(a) jste nastavení skupiny tak, že ostatní do skupiny mohou přidávat jen správci",
  "rule.addMembersAll": "{who} změnil(a) nastavení skupiny tak, že ostatní do skupiny mohou přidávat všichni členové",
  "rule.addMembersAllYou": "Změnil(a) jste nastavení skupiny tak, že ostatní do skupiny mohou přidávat všichni členové",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

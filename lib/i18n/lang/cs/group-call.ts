import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const cs: Translation<typeof en> = {
  gone: "Tato skupina už není ve vašich chatech.",
  nothingHere: "Ve skupině neprobíhá žádný hovor",
  "end.timeout": "Nikdo se neozval",
  "end.permission": "Pro připojení povolte přístup k mikrofonu a kameře",
  "end.revoked": "Odkaz na hovor byl zrušen",
  "end.expired": "Platnost odkazu na hovor vypršela",
  "banner.label": "Připojit se ke skupinovému hovoru",
  "banner.title": "Probíhá skupinový hovor",
  "banner.count_one": "{count} člověk v hovoru",
  "banner.count_few": "{count} lidé v hovoru",
  "banner.count_other": "{count} lidí v hovoru",
  "banner.join": "Připojit",
  "mini.label": "Probíhající skupinový hovor",
  "mini.return": "Vrátit se ke skupinovému hovoru: {name}",
  "incoming.label": "Příchozí skupinový hovor",
  "incoming.voice": "Příchozí skupinový hlasový hovor",
  "incoming.video": "Příchozí skupinový videohovor",
  "incoming.from": "Hovor začal: {name}",
  "end.lobbyClosed": "Hovor skončil dřív, než vás pustili dovnitř",
  "end.removed": "{name} vás odebral(a) z hovoru",
  "end.transferred": "K tomuto hovoru jste se připojili na jiném zařízení",
};

import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const lv: Translation<typeof en> = {
  gone: "Šī grupa vairs nav jūsu tērzēšanās.",
  nothingHere: "Šajā grupā nenotiek zvans",
  "end.timeout": "Nav atbildes",
  "end.permission": "Atļaujiet piekļuvi mikrofonam un kamerai, lai pievienotos",
  "end.revoked": "Zvana saite ir atsaukta",
  "end.expired": "Zvana saites derīguma termiņš ir beidzies",
  "banner.label": "Pievienoties grupas zvanam",
  "banner.title": "Notiek grupas zvans",
  "banner.count_one": "{count} dalībnieks zvanā",
  "banner.count_zero": "{count} dalībnieku zvanā",
  "banner.count_other": "{count} dalībnieki zvanā",
  "banner.join": "Pievienoties",
  "mini.label": "Notiekošais grupas zvans",
  "mini.return": "Atgriezties grupas zvanā: {name}",
  "incoming.label": "Ienākošais grupas zvans",
  "incoming.voice": "Ienākošais grupas balss zvans",
  "incoming.video": "Ienākošais grupas video zvans",
  "incoming.from": "{name} sāka zvanu",
  "end.lobbyClosed": "Zvans beidzās, pirms jūs ielaida",
  "end.removed": "{name} noņēma jūs no zvana",
  "end.transferred": "Jūs pievienojāties šim zvanam citā ierīcē",
};

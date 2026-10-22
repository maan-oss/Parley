import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const id: Translation<typeof en> = {
  gone: "Grup ini tidak lagi ada di chat Anda.",
  nothingHere: "Tidak ada panggilan yang berlangsung di grup ini",
  "end.timeout": "Tidak ada jawaban",
  "end.permission": "Izinkan mikrofon dan kamera untuk bergabung",
  "end.revoked": "Tautan panggilan sudah dicabut",
  "end.expired": "Tautan panggilan sudah kedaluwarsa",
  "banner.label": "Gabung ke panggilan grup",
  "banner.title": "Panggilan grup sedang berlangsung",
  "banner.count_one": "{count} orang dalam panggilan",
  "banner.count_other": "{count} orang dalam panggilan",
  "banner.join": "Gabung",
  "mini.label": "Panggilan grup yang sedang berlangsung",
  "mini.return": "Kembali ke panggilan grup di {name}",
  "incoming.label": "Panggilan grup masuk",
  "incoming.voice": "Panggilan suara grup masuk",
  "incoming.video": "Panggilan video grup masuk",
  "incoming.from": "{name} memulai panggilan",
  "end.lobbyClosed": "Panggilan berakhir sebelum Anda diizinkan masuk",
  "end.removed": "Anda telah dikeluarkan dari panggilan oleh {name}",
  "end.transferred": "Anda bergabung ke panggilan ini di perangkat lain",
};

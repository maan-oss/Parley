import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const bn: Translation<typeof en> = {
  gone: "এই গ্রুপটি আর আপনার চ্যাটে নেই।",
  nothingHere: "এই গ্রুপে এখন কোনো কল চলছে না",
  "end.timeout": "কেউ উত্তর দেননি",
  "end.permission": "যোগ দিতে মাইক্রোফোন ও ক্যামেরার অনুমতি দিন",
  "end.revoked": "কল লিংকটি বাতিল করা হয়েছে",
  "end.expired": "কল লিংকের মেয়াদ শেষ হয়ে গেছে",
  "banner.label": "গ্রুপ কলে যোগ দিন",
  "banner.title": "গ্রুপ কল চলছে",
  "banner.count_one": "কলে {count} জন আছেন",
  "banner.count_other": "কলে {count} জন আছেন",
  "banner.join": "যোগ দিন",
  "mini.label": "চলমান গ্রুপ কল",
  "mini.return": "{name}-এর গ্রুপ কলে ফিরে যান",
  "incoming.label": "আসন্ন গ্রুপ কল",
  "incoming.voice": "আসন্ন গ্রুপ ভয়েস কল",
  "incoming.video": "আসন্ন গ্রুপ ভিডিও কল",
  "incoming.from": "{name} কলটি শুরু করেছেন",
  "end.lobbyClosed": "আপনাকে ভেতরে আসতে দেওয়ার আগেই কলটি শেষ হয়ে গেছে",
  "end.removed": "{name} আপনাকে কল থেকে সরিয়ে দিয়েছেন",
  "end.transferred": "আপনি অন্য একটি ডিভাইসে এই কলে যোগ দিয়েছেন",
};

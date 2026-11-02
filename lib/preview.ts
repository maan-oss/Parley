import { DEFAULT_LANG, t, type Lang } from "./i18n";
import { plainMarks } from "./format-text";
import { systemText } from "./notices";
import { isVideoNote } from "./message-meta";
import { isGif, isStickerPack } from "./gifs";
import { paymentLine } from "./pay-text";
import type { Message } from "./types";

// The words an alert shows for a message, in the language the person reads Parley in. Used by the
// open-tab alerts (components/parley/provider.tsx) and by Web Push. The one-word stand-ins are the ones
// the chat list uses (thread.preview.*).
export function messagePreview(m: Message, lang: Lang = DEFAULT_LANG): string {
  switch (m.kind) {
    case "text":
      // A note that the sender mentioned you in their status update (sealed: an open tab reads it, the server's push can't).
      if (m.meta.statusMention) return t(lang, "thread.preview.statusMention");
      return plainMarks(m.body.trim().slice(0, 200)) || t(lang, "thread.preview.message");
    case "image":
      // A GIF's mark is sealed: an open tab says "GIF", the server's push says "Photo".
      return m.meta.viewOnce ? t(lang, "media.viewOnce.photoTitle") : isGif(m) ? t(lang, "thread.preview.gif") : t(lang, "thread.preview.photo");
    case "album":
      return t(lang, "thread.preview.photos", { count: m.meta.items?.length ?? 0 });
    case "video":
      if (m.meta.viewOnce) return t(lang, "media.viewOnce.videoTitle");
      return isVideoNote(m) ? t(lang, "thread.preview.videoNote") : isGif(m) ? t(lang, "thread.preview.gif") : t(lang, "thread.preview.video");
    case "voice":
      return t(lang, "thread.preview.voice");
    case "sticker":
      return isStickerPack(m) ? t(lang, "thread.preview.stickerPack") : t(lang, "thread.preview.sticker");
    case "document":
      return t(lang, "thread.preview.document");
    case "location":
      // An arrival note is sealed: an open tab says "Arrived", and the server's push says "Location".
      if (m.meta.arrived) return m.meta.place ? t(lang, "thread.preview.arrivedAt", { place: m.meta.place }) : t(lang, "thread.preview.arrived");
      return m.meta.live ? t(lang, "thread.preview.live") : t(lang, "thread.preview.location");
    case "contact":
      return t(lang, "thread.preview.contact");
    case "poll":
      return t(lang, "thread.preview.poll");
    case "event":
      // An encrypted event's name is sealed: an open tab shows it, and the server's push says "Event".
      return m.meta.title ? t(lang, "thread.preview.eventNamed", { title: m.meta.title }) : t(lang, "thread.preview.event");
    case "payment":
      // The amount and note are sealed: an open tab shows them, and the server's push says "Payment".
      return paymentLine(m, lang);
    case "product":
      // A catalogue item's name is sealed in its card: an open tab shows it, and the server's push says "Item".
      return m.meta.product?.name ? t(lang, "thread.preview.productNamed", { name: m.meta.product.name }) : t(lang, "thread.preview.product");
    case "system":
      // "Ada added you", in the reader's language (lib/notices.ts).
      return systemText(m, lang);
    default:
      return t(lang, "chats.alert.newMessage");
  }
}

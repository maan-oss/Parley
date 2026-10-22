import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const hi: Translation<typeof en> = {
  gone: "यह ग्रुप अब आपकी चैट में नहीं है।",
  nothingHere: "इस ग्रुप में अभी कोई कॉल नहीं चल रही",
  "end.timeout": "कोई जवाब नहीं",
  "end.permission": "शामिल होने के लिए माइक्रोफ़ोन और कैमरा की अनुमति दें",
  "end.revoked": "कॉल लिंक वापस ले लिया गया",
  "end.expired": "कॉल लिंक का समय खत्म हो गया",
  "banner.label": "ग्रुप कॉल में शामिल हों",
  "banner.title": "ग्रुप कॉल चल रही है",
  "banner.count_one": "कॉल में {count} व्यक्ति",
  "banner.count_other": "कॉल में {count} लोग",
  "banner.join": "शामिल हों",
  "mini.label": "चल रही ग्रुप कॉल",
  "mini.return": "{name} की ग्रुप कॉल पर लौटें",
  "incoming.label": "आने वाली ग्रुप कॉल",
  "incoming.voice": "आने वाली ग्रुप वॉइस कॉल",
  "incoming.video": "आने वाली ग्रुप वीडियो कॉल",
  "incoming.from": "{name} ने कॉल शुरू की",
  "end.lobbyClosed": "आपको अंदर आने देने से पहले ही कॉल खत्म हो गई",
  "end.removed": "{name} ने आपको कॉल से हटा दिया है",
  "end.transferred": "आप किसी दूसरे डिवाइस पर इस कॉल में शामिल हो गए हैं",
};

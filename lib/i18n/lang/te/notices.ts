import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const te: Translation<typeof en> = {
  created: "{who} “{name}”ని సృష్టించారు",
  createdYou: "మీరు “{name}”ని సృష్టించారు",
  added: "{who} {names}ని జోడించారు",
  addedYou: "మీరు {names}ని జోడించారు",
  addedYouTo: "{who} మిమ్మల్ని జోడించారు",
  joinedByLink: "{who} ఇన్‌వైట్ లింక్ ద్వారా చేరారు",
  joinedByLinkYou: "మీరు ఇన్‌వైట్ లింక్ ద్వారా చేరారు",
  left: "{who} వెళ్ళిపోయారు",
  leftYou: "మీరు వెళ్ళిపోయారు",
  removed: "{who} {them}ని తీసేశారు",
  removedYou: "మీరు {them}ని తీసేశారు",
  removedYouBy: "{who} మిమ్మల్ని తీసేశారు",
  madeYouAdmin: "{who} మిమ్మల్ని అడ్మిన్‌గా చేశారు",
  dismissedYouAdmin: "{who} మిమ్మల్ని అడ్మిన్ బాధ్యత నుండి తొలగించారు",
  noLongerAdmin: "మీరు ఇప్పుడు అడ్మిన్ కాదు",
  nowAdmin: "మీరు ఇప్పుడు అడ్మిన్",
  renamed: "{who} గ్రూప్ పేరును “{name}”గా మార్చారు",
  renamedYou: "మీరు గ్రూప్ పేరును “{name}”గా మార్చారు",
  createdSecret: "{who} గ్రూప్‌ను సృష్టించారు",
  createdSecretYou: "మీరు గ్రూప్‌ను సృష్టించారు",
  renamedSecret: "{who} గ్రూప్ పేరును మార్చారు",
  renamedSecretYou: "మీరు గ్రూప్ పేరును మార్చారు",
  descriptionChanged: "{who} గ్రూప్ వివరణను మార్చారు",
  descriptionChangedYou: "మీరు గ్రూప్ వివరణను మార్చారు",
  descriptionDeleted: "{who} గ్రూప్ వివరణను తొలగించారు",
  descriptionDeletedYou: "మీరు గ్రూప్ వివరణను తొలగించారు",
  photoChanged: "{who} గ్రూప్ ఫోటోను మార్చారు",
  photoChangedYou: "మీరు గ్రూప్ ఫోటోను మార్చారు",
  photoRemoved: "{who} గ్రూప్ ఫోటోను తీసేశారు",
  photoRemovedYou: "మీరు గ్రూప్ ఫోటోను తీసేశారు",
  channelPhotoChanged: "{who} ఛానల్ ఫోటోను మార్చారు",
  channelPhotoChangedYou: "మీరు ఛానల్ ఫోటోను మార్చారు",
  channelPhotoRemoved: "{who} ఛానల్ ఫోటోను తీసేశారు",
  channelPhotoRemovedYou: "మీరు ఛానల్ ఫోటోను తీసేశారు",
  "rule.sendAdmins": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: గ్రూప్‌కు మెసేజ్‌లు పంపడాన్ని అడ్మిన్‌లకే పరిమితం చేశారు",
  "rule.sendAdminsYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: గ్రూప్‌కు మెసేజ్‌లు పంపడాన్ని అడ్మిన్‌లకే పరిమితం చేశారు",
  "rule.sendAll": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ గ్రూప్‌కు మెసేజ్‌లు పంపవచ్చు",
  "rule.sendAllYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ గ్రూప్‌కు మెసేజ్‌లు పంపవచ్చు",
  "rule.editInfoAdmins": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: గ్రూప్ సమాచారాన్ని అడ్మిన్‌లు మాత్రమే మార్చగలరు",
  "rule.editInfoAdminsYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: గ్రూప్ సమాచారాన్ని అడ్మిన్‌లు మాత్రమే మార్చగలరు",
  "rule.editInfoAll": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ గ్రూప్ సమాచారాన్ని మార్చవచ్చు",
  "rule.editInfoAllYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ గ్రూప్ సమాచారాన్ని మార్చవచ్చు",
  "rule.addMembersAdmins": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: ఇతరులను గ్రూప్‌లో జోడించడం అడ్మిన్‌లకే పరిమితం",
  "rule.addMembersAdminsYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: ఇతరులను గ్రూప్‌లో జోడించడం అడ్మిన్‌లకే పరిమితం",
  "rule.addMembersAll": "{who} ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ ఇతరులను గ్రూప్‌లో జోడించవచ్చు",
  "rule.addMembersAllYou": "మీరు ఈ గ్రూప్ సెట్టింగ్‌లను మార్చారు: సభ్యులందరూ ఇతరులను గ్రూప్‌లో జోడించవచ్చు",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};

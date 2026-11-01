import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ml: Translation<typeof en> = {
  "appLock.biometric": "ഫിംഗർപ്രിന്റോ മുഖമോ ഉപയോഗിച്ച് അൺലോക്ക് ചെയ്യുക",
  "appLock.useBiometric": "ഫിംഗർപ്രിന്റോ മുഖമോ ഉപയോഗിക്കുക",
  "appLock.biometricReason": "Parley അൺലോക്ക് ചെയ്യുക",
  "import.media.clear": "മീഡിയ മായ്ക്കുക",
  "import.media.clearTitle": "നിങ്ങളുടെ എല്ലാ ഉപകരണങ്ങളിൽ നിന്നും മീഡിയ നീക്കം ചെയ്യണോ?",
  "import.media.clearText": "ഈ ചാറ്റിലെ ചിത്രങ്ങളും വീഡിയോകളും ഫയലുകളും നിങ്ങളുടെ എല്ലാ ഉപകരണങ്ങളിൽ നിന്നും നീക്കം ചെയ്യും. സന്ദേശങ്ങൾ നിലനിൽക്കും.",
  "import.media.clearConfirm": "മീഡിയ മായ്ക്കുക",
  "import.media.cleared": "മീഡിയ നീക്കം ചെയ്തു",
  "import.contacts.title": "ഫയലിൽ നിന്നുള്ള കോൺടാക്റ്റുകൾ",
  "import.contacts.text": "നിങ്ങളുടെ ഫോൺ, iCloud അല്ലെങ്കിൽ Google Contacts-ൽ നിന്നുള്ള കോൺടാക്റ്റ് ഫയൽ (.vcf) ഉപയോഗിക്കുക.",
  "import.contacts.choose": "കോൺടാക്റ്റ് ഫയൽ തിരഞ്ഞെടുക്കുക",
  "import.contacts.count_one": "നമ്പറുള്ള {count} കോൺടാക്റ്റ്",
  "import.contacts.count_other": "നമ്പറുള്ള {count} കോൺടാക്റ്റുകൾ",
  "import.contacts.find": "Parley-ൽ കണ്ടെത്തുക",
  "import.contacts.error": "ഈ ഫയലിൽ നമ്പറുള്ള കോൺടാക്റ്റുകളൊന്നുമില്ല.",
  "import.row.title": "ചാറ്റുകൾ ഇമ്പോർട്ട് ചെയ്യുക",
  "import.row.sub": "WhatsApp അല്ലെങ്കിൽ Telegram-ൽ നിന്ന് ചാറ്റുകൾ കൊണ്ടുവരിക",
  "import.title": "ഇമ്പോർട്ട് ചെയ്ത ചാറ്റുകൾ",
  "import.empty.title": "ഇമ്പോർട്ട് ചെയ്ത ചാറ്റുകളില്ല",
  "import.empty.text": "നിങ്ങൾ ഇറക്കുമതി ചെയ്യുന്ന ചാറ്റുകൾ എൻഡ്-ടു-എൻഡ് എൻക്രിപ്റ്റ് ചെയ്തവയാണ്. അവ നിങ്ങളുടെ എല്ലാ ഉപകരണങ്ങളിലും കാണിക്കും, Parley-ക്ക് അവ വായിക്കാനാവില്ല.",
  "import.count_one": "{count} സന്ദേശം",
  "import.count_other": "{count} സന്ദേശങ്ങൾ",
  "import.files_one": "{count} ഫയൽ",
  "import.files_other": "{count} ഫയലുകൾ",
  "import.choose": "ഒരു ഫയൽ തിരഞ്ഞെടുക്കുക",
  "import.another": "മറ്റൊരു ഫയൽ തിരഞ്ഞെടുക്കുക",
  "import.reading": "ഫയൽ വായിക്കുന്നു…",
  "import.review.title": "എന്ത് കൊണ്ടുവരണമെന്ന് തിരഞ്ഞെടുക്കുക",
  "import.review.text": "കൊണ്ടുവരേണ്ട ചാറ്റുകൾ ടിക്ക് ചെയ്യുക. പിന്നെ ഓരോന്നിലും നിങ്ങളുടെ പേര് തിരഞ്ഞെടുക്കുക.",
  "import.review.me": "ഇതിൽ ഏത് പേരാണ് നിങ്ങളുടേത്?",
  "import.review.notSure": "ഉറപ്പില്ല",
  "import.review.import_one": "{count} ചാറ്റ് ഇമ്പോർട്ട് ചെയ്യുക",
  "import.review.import_other": "{count} ചാറ്റുകൾ ഇമ്പോർട്ട് ചെയ്യുക",
  "import.review.none": "ഒരു ചാറ്റ് തിരഞ്ഞെടുക്കുക",
  "import.saving": "ഇമ്പോർട്ട് ചെയ്യുന്നു… {done} / {total}",
  "import.done.title": "ചാറ്റുകൾ ഇമ്പോർട്ട് ചെയ്തു",
  "import.done.text": "അവ ഇപ്പോൾ ഇവിടെയുണ്ട്, സമന്വയിപ്പിക്കുമ്പോൾ നിങ്ങളുടെ മറ്റ് ഉപകരണങ്ങളിലേക്കും എത്തും.",
  "import.missing_one": "കയറ്റുമതിയിൽ {count} ഫയൽ ഇല്ലായിരുന്നു, അതിനാൽ കാണിക്കാനാകില്ല.",
  "import.missing_other": "കയറ്റുമതിയിൽ {count} ഫയലുകൾ ഇല്ലായിരുന്നു, അതിനാൽ കാണിക്കാനാകില്ല.",
  "import.error.notExport": "ഇത് WhatsApp അല്ലെങ്കിൽ Telegram കയറ്റുമതി അല്ല.",
  "import.error.read": "ആ ഫയൽ വായിക്കാൻ Parley-ക്ക് കഴിഞ്ഞില്ല.",
  "import.viewer.note": "എൻഡ്-ടു-എൻഡ് എൻക്രിപ്റ്റ് ചെയ്തത്. Parley-ക്ക് ഈ ചാറ്റുകൾ വായിക്കാനാവില്ല, അവ നിങ്ങളുടെ എല്ലാ ഉപകരണങ്ങളിലും കാണിക്കും.",
  "import.syncing": "നിങ്ങളുടെ മറ്റ് ഉപകരണങ്ങളിലേക്ക് അയയ്ക്കുന്നു…",
  "import.media.missing": "കയറ്റുമതിയിൽ ഇല്ല",
  "import.media.open": "തുറക്കുക",
  "import.remove": "ചാറ്റ് നീക്കം ചെയ്യുക",
  "import.remove.title": "ഈ ചാറ്റ് നീക്കം ചെയ്യണോ?",
  "import.remove.text": "ഇത് ഈ ഉപകരണത്തിൽ നിന്നും നിങ്ങളുടെ മറ്റ് ഉപകരണങ്ങളിൽ നിന്നും നീക്കം ചെയ്യും. നിങ്ങളുടെ എക്സ്പോർട്ട് ഫയൽ മാറില്ല.",
  "import.remove.confirm": "നീക്കം ചെയ്യുക",
  "import.how.title": "കയറ്റുമതി ചെയ്യുന്ന വിധം",
  "import.how.whatsapp": "WhatsApp-ൽ ചാറ്റ് തുറന്ന് ചാറ്റ് എക്സ്പോർട്ട് ചെയ്യുക തിരഞ്ഞെടുക്കുക. ഫോട്ടോകളും വോയ്സ് നോട്ടുകളും കൊണ്ടുവരാൻ മീഡിയ ഉൾപ്പെടുത്തുക തിരഞ്ഞെടുത്ത് ഫയൽ സേവ് ചെയ്യുക.",
  "import.how.telegram": "Telegram Desktop-ൽ ചാറ്റ് ഹിസ്റ്ററി എക്സ്പോർട്ട് ചെയ്യുക തിരഞ്ഞെടുത്ത് JSON തിരഞ്ഞെടുക്കുക. പിന്നെ ആ ഫയൽ ഇവിടെ തിരഞ്ഞെടുക്കുക.",
  "chats.showUpdates": "അപ്ഡേറ്റുകൾ കാണിക്കുക",
  "chats.showUpdatesOn": "അപ്ഡേറ്റുകൾ നിങ്ങളുടെ ചാറ്റ് ലിസ്റ്റിൽ കാണിക്കും",
  "chats.showUpdatesOff": "അപ്ഡേറ്റുകൾ നിങ്ങളുടെ ചാറ്റ് ലിസ്റ്റിൽ നിന്ന് മറച്ചിരിക്കുന്നു",
  "notify.testAlert": "ടെസ്റ്റ് അലേർട്ട് അയയ്ക്കുക",
  "notify.testAlertSub": "നിങ്ങളുടെ ഓരോ ഉപകരണത്തിലേക്കും ഓരോന്ന് വീതം അയയ്ക്കും",
  "notify.testAlertOff": "ആദ്യം മുകളിലുള്ള അലേർട്ടുകൾ ഓൺ ചെയ്യുക",
  "notify.testAlertSend": "അയയ്ക്കുക",
  "notify.testSent": "ടെസ്റ്റ് അലേർട്ട് അയച്ചു. കുറച്ച് സെക്കൻഡുകൾക്കുള്ളിൽ എത്തണം.",
  "notify.testNone": "അലേർട്ടുകൾക്കായി ഇതുവരെ ഉപകരണമൊന്നും സജ്ജീകരിച്ചിട്ടില്ല.",
  "notify.testBody": "ഈ ഉപകരണത്തിൽ അലേർട്ടുകൾ പ്രവർത്തിക്കുന്നു.",
  "privacy.messagesQuestion": "ആർക്ക് നിങ്ങൾക്ക് സന്ദേശം അയയ്ക്കാം",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "ആർക്കും നിങ്ങളുമായി ചാറ്റ് തുടങ്ങാനാകില്ല",
  "backup.sub": "നിങ്ങളുടെ പാസ്‌ഫ്രേസ് മാത്രം തുറക്കുന്ന ഒരു ഫയലിൽ സന്ദേശങ്ങൾ സൂക്ഷിക്കുക",
  "backup.saveTitle": "ബാക്കപ്പ് സേവ് ചെയ്യുക",
  "backup.saveBody": "ഈ ബ്രൗസർ വായിച്ച സന്ദേശങ്ങൾ Parley ഒരു ഫയലിലേക്ക് എഴുതും, അത് നിങ്ങളുടെ പാസ്‌ഫ്രേസ് ഉപയോഗിച്ച് എൻക്രിപ്റ്റ് ചെയ്യും. ഫയൽ Parley സൂക്ഷിക്കില്ല. പാസ്‌ഫ്രേസ് നഷ്ടപ്പെട്ടാൽ ബാക്കപ്പ് തുറക്കാനാകില്ല.",
  "backup.passphrase": "പാസ്‌ഫ്രേസ്",
  "backup.again": "വീണ്ടും ടൈപ്പ് ചെയ്യുക",
  "backup.save": "ബാക്കപ്പ് സേവ് ചെയ്യുക",
  "backup.saving": "ബാക്കപ്പ് ഉണ്ടാക്കുന്നു…",
  "backup.saved_one": "{count} സന്ദേശത്തിന്റെ ബാക്കപ്പ് സേവ് ചെയ്തു.",
  "backup.saved_other": "{count} സന്ദേശങ്ങളുടെ ബാക്കപ്പ് സേവ് ചെയ്തു.",
  "backup.restoreTitle": "ബാക്കപ്പ് പുനഃസ്ഥാപിക്കുക",
  "backup.restoreBody": "ഒരു ബാക്കപ്പ് ഫയൽ തിരഞ്ഞെടുത്ത് അതിന്റെ പാസ്‌ഫ്രേസ് നൽകുക. സന്ദേശങ്ങൾ ഈ ബ്രൗസറിൽ തിരികെ വരും, പേജ് റീലോഡ് ചെയ്യും.",
  "backup.file": "ബാക്കപ്പ് ഫയൽ",
  "backup.restore": "പുനഃസ്ഥാപിക്കുക",
  "backup.restoring": "പുനഃസ്ഥാപിക്കുന്നു…",
  "backup.restored_one": "{count} സന്ദേശം പുനഃസ്ഥാപിച്ചു. റീലോഡ് ചെയ്യുന്നു…",
  "backup.restored_other": "{count} സന്ദേശങ്ങൾ പുനഃസ്ഥാപിച്ചു. റീലോഡ് ചെയ്യുന്നു…",
  back: "സെറ്റിംഗ്സിലേക്ക് മടങ്ങുക",
  title: "സെറ്റിംഗ്സ്",
  "section.account": "അക്കൗണ്ട്",
  "section.privacy": "സ്വകാര്യത",
  "section.devices": "ലിങ്ക് ചെയ്ത ഉപകരണങ്ങൾ",
  "section.chats": "ചാറ്റുകൾ",
  "section.notifications": "അറിയിപ്പുകൾ",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "പ്രവേശനക്ഷമത",
  "section.storage": "നിങ്ങളുടെ ഡാറ്റ",
  "section.help": "സഹായവും വിവരങ്ങളും",
  "section.notFound": "കണ്ടെത്തിയില്ല",
  "section.missing": "ആ സെറ്റിംഗ്സ് പേജ് നിലവിലില്ല.",
  "appearance.theme": "തീം",
  "appearance.themeLight": "ലൈറ്റ്",
  "appearance.themeDark": "ഡാർക്ക്",
  "appearance.languageHint": "മെനുവും ലേബലുകളും ഉടൻ മാറും. സന്ദേശങ്ങൾ എഴുതിയ ഭാഷയിൽ തന്നെയിരിക്കും.",
  "home.aboutEmpty": "ഒരു വിവര വരി ചേർക്കുക",
  "home.accountSub": "ഫോട്ടോ, പേര്, യൂസർനെയിം, ഫോൺ, പാസ്‌വേഡ്, നിങ്ങളുടെ ഡാറ്റ",
  "home.privacySub": "അവസാനം കണ്ടത്, ഫോട്ടോ, വിവരം, ഗ്രൂപ്പുകൾ, സ്റ്റാറ്റസ്, റീഡ് റസീപ്റ്റുകൾ, ബ്ലോക്ക് ചെയ്തവർ",
  "home.devicesSub": "നിങ്ങൾ സൈൻ ഇൻ ചെയ്തിരിക്കുന്നത് എവിടെ, പുതിയ ഉപകരണം ലിങ്ക് ചെയ്യുക",
  "home.chatsSub": "പുതിയ ചാറ്റുകൾ, ആർക്കൈവ്, മീഡിയ, ലോക്ക് ചെയ്ത ചാറ്റുകൾ",
  "home.notificationsSub": "സന്ദേശങ്ങൾ, ഗ്രൂപ്പുകൾ, കോളുകൾ, സന്ദേശ ടോൺ",
  "home.accessibilitySub": "ചലനം, ടെക്സ്റ്റിന്റെ വലുപ്പം, കോൺട്രാസ്റ്റ്",
  "home.helpSub": "ചോദ്യങ്ങൾ, കീബോർഡ് ഷോർട്ട്കട്ടുകൾ, Parley ഇതുവരെ ചെയ്യാത്തവ",
  "home.signOut": "സൈൻ ഔട്ട് ചെയ്യുക",
  "home.signingOut": "സൈൻ ഔട്ട് ചെയ്യുന്നു…",
  "home.signOutTitle": "Parley-യിൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്യണോ?",
  "home.signOutBody": "ഈ ബ്രൗസർ നിങ്ങളുടെ ചാറ്റുകളും കീകളും മറക്കും. ഏത് സമയത്തും വീണ്ടും സൈൻ ഇൻ ചെയ്യാം.",
  "home.signOutAction": "സൈൻ ഔട്ട് ചെയ്യുക",
  "home.signedInAs": "{handle} ആയി സൈൻ ഇൻ ചെയ്തിരിക്കുന്നു",
  "account.photoUpdated": "പ്രൊഫൈൽ ഫോട്ടോ അപ്‌ഡേറ്റ് ചെയ്തു",
  "account.photoRemoved": "പ്രൊഫൈൽ ഫോട്ടോ നീക്കം ചെയ്തു",
  "account.name": "പേര്",
  "account.about": "വിവരം",
  "account.saveProfile": "പ്രൊഫൈൽ സേവ് ചെയ്യുക",
  "account.profileSaved": "പ്രൊഫൈൽ സേവ് ചെയ്തു",
  "account.saving": "സേവ് ചെയ്യുന്നു…",
  "profile.editName": "പേര് എഡിറ്റ് ചെയ്യുക",
  "profile.editAbout": "വിവരം എഡിറ്റ് ചെയ്യുക",
  "profile.addAbout": "നിങ്ങളെക്കുറിച്ച് ഒരു വരി ചേർക്കുക",
  "profile.hint": "മാറ്റാൻ നിങ്ങളുടെ പേരോ വരിയോ ബാനറോ ടാപ്പ് ചെയ്യുക.",
  "profile.bannerUpdated": "ബാനർ അപ്‌ഡേറ്റ് ചെയ്തു",
  "profile.bannerRemoved": "ബാനർ നീക്കം ചെയ്തു",
  "bump.open": "പങ്കിടാൻ ബമ്പ് ചെയ്യുക",
  "bump.title": "പങ്കിടാൻ ബമ്പ് ചെയ്യുക",
  "bump.listenTitle": "ഫോണുകൾ ഒന്നിച്ചു തൊടുവിക്കുക",
  "bump.timeout": "മതിയായ അടുത്ത് ഒരു ഫോണും എത്തിയില്ല",
  "bump.again": "വീണ്ടും ശ്രമിക്കുക",
  "bump.noSound": "ഈ ബ്രൗസറിന് ശബ്ദം വഴി പങ്കിടാനാകില്ല",
  "bump.micOff": "ബമ്പ് ചെയ്യാൻ Parley-ക്ക് മൈക്രോഫോൺ അനുവദിക്കുക",
  "bump.save": "കോൺടാക്റ്റ് സേവ് ചെയ്യുക",
  "bump.notNow": "ഇപ്പോൾ വേണ്ട",
  "bump.saved": "നിങ്ങളുടെ കോൺടാക്റ്റുകളിൽ സേവ് ചെയ്തു",
  "username.title": "യൂസർനെയിം",
  "username.changed": "നിങ്ങളുടെ യൂസർനെയിം ഇപ്പോൾ {handle} ആണ്",
  "username.wait": "നിങ്ങൾ അടുത്തിടെ യൂസർനെയിം മാറ്റി. {date} ന് വീണ്ടും മാറ്റാം.",
  "username.invalid": "3 മുതൽ 24 വരെ ചെറിയ അക്ഷരങ്ങൾ, അക്കങ്ങൾ, കുത്തുകൾ അല്ലെങ്കിൽ അടിവരകൾ ഉപയോഗിക്കുക.",
  "username.rules": "3 മുതൽ 24 വരെ ചെറിയ അക്ഷരങ്ങൾ, അക്കങ്ങൾ, കുത്തുകൾ അല്ലെങ്കിൽ അടിവരകൾ. 14 ദിവസത്തിൽ ഒരിക്കൽ മാത്രം മാറ്റാം.",
  "username.change": "യൂസർനെയിം മാറ്റുക",
  "phone.title": "ഫോൺ നമ്പർ",
  "phone.placeholder": "ഓപ്ഷണൽ, ഉദാ. +61 400 000 000",
  "phone.hint": "സെർച്ചിൽ ആളുകൾക്ക് നമ്പർ വെച്ച് നിങ്ങളെ കണ്ടെത്താം. നിങ്ങളുടെ നമ്പർ തിരയൽ ഫലങ്ങളിൽ ആർക്കും ഒരിക്കലും കാണിക്കില്ല.",
  "phone.save": "നമ്പർ സേവ് ചെയ്യുക",
  "phone.saved": "ഫോൺ നമ്പർ സേവ് ചെയ്തു",
  "phone.removed": "ഫോൺ നമ്പർ നീക്കം ചെയ്തു",
  "password.title": "പാസ്‌വേഡ്",
  "password.mismatch": "പുതിയ പാസ്‌വേഡുകൾ ഒന്നല്ല.",
  "password.changed": "പാസ്‌വേഡ് മാറ്റി. മറ്റ് ഉപകരണങ്ങളിൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്തു.",
  "password.current": "നിലവിലെ പാസ്‌വേഡ്",
  "password.newPlaceholder": "പുതിയ പാസ്‌വേഡ് ({min} അല്ലെങ്കിൽ അതിൽ കൂടുതൽ അക്ഷരങ്ങൾ)",
  "password.new": "പുതിയ പാസ്‌വേഡ്",
  "password.againPlaceholder": "പുതിയ പാസ്‌വേഡ് വീണ്ടും ടൈപ്പ് ചെയ്യുക",
  "password.confirm": "പുതിയ പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക",
  "password.changing": "മാറ്റുന്നു…",
  "password.change": "പാസ്‌വേഡ് മാറ്റുക",
  "twoStep.title": "ടു-സ്റ്റെപ് വെരിഫിക്കേഷൻ",
  "passkeys.title": "പാസ്‌കീകൾ",
  "passkeys.intro": "നിങ്ങളുടെ പാസ്‌വേഡിന് പകരം ഫിംഗർപ്രിന്റ്, മുഖം അല്ലെങ്കിൽ സ്ക്രീൻ ലോക്ക് ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.",
  "passkeys.none": "ഇതുവരെ പാസ്‌കീകളില്ല.",
  "passkeys.addedOn": "{date} ന് ചേർത്തു",
  "passkeys.lastUsed": "അവസാനം ഉപയോഗിച്ചത് {date}",
  "passkeys.neverUsed": "ഇതുവരെ ഉപയോഗിച്ചിട്ടില്ല",
  "passkeys.namePlaceholder": "ഈ പാസ്‌കീക്ക് ഒരു പേര് നൽകുക",
  "passkeys.add": "പാസ്‌കീ ചേർക്കുക",
  "passkeys.remove": "നീക്കം ചെയ്യുക",
  "passkeys.removeTitle": "ഈ പാസ്‌കീ നീക്കം ചെയ്യണോ?",
  "passkeys.removeText": "ഇനി ഇത് ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യാനാകില്ല.",
  "passkeys.removed": "പാസ്‌കീ നീക്കം ചെയ്തു",
  "passkeys.added": "പാസ്‌കീ ചേർത്തു",
  "passkeys.unsupported": "ഈ ബ്രൗസറിന് പാസ്‌കീകൾ ഉപയോഗിക്കാനാകില്ല.",
  "passkeys.defaultName": "പാസ്‌കീ",
  "twoStep.turnedOn": "ടു-സ്റ്റെപ് വെരിഫിക്കേഷൻ ഓണാണ്",
  "twoStep.turnedOff": "ടു-സ്റ്റെപ് വെരിഫിക്കേഷൻ ഓഫാണ്",
  "twoStep.checking": "പരിശോധിക്കുന്നു…",
  "twoStep.onText": "ഓണാണ്. സൈൻ ഇൻ ചെയ്യാൻ നിങ്ങളുടെ ഓതന്റിക്കേറ്റർ ആപ്പിൽ നിന്നുള്ള കോഡ് വേണം.",
  "twoStep.yourPassword": "നിങ്ങളുടെ പാസ്‌വേഡ്",
  "twoStep.passwordLabel": "ടു-സ്റ്റെപ് ഓഫ് ചെയ്യാനുള്ള പാസ്‌വേഡ്",
  "twoStep.turnOff": "ഓഫ് ചെയ്യുക",
  "twoStep.turnOffButton": "ടു-സ്റ്റെപ് ഓഫ് ചെയ്യുക",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "സെറ്റപ്പ് കീ കോപ്പി ചെയ്യുക",
  "twoStep.keyCopied": "സെറ്റപ്പ് കീ കോപ്പി ചെയ്തു",
  "twoStep.codePlaceholder": "6 അക്ക കോഡ്",
  "twoStep.codeLabel": "നിങ്ങളുടെ ആപ്പിലെ കോഡ്",
  "twoStep.turnOn": "ഓൺ ചെയ്യുക",
  "twoStep.offText": "ഓഫാണ്. പുതിയ ഉപകരണത്തിൽ നിന്ന് സൈൻ ഇൻ ചെയ്യാൻ രണ്ടാമത്തെ ഘട്ടം ചേർക്കുക.",
  "twoStep.setUp": "സെറ്റ് ചെയ്യുക",
  "recovery.title": "റിക്കവറി കോഡ്",
  "recovery.created": "പുതിയ റിക്കവറി കോഡ് ഉണ്ടാക്കി. പഴയത് ഇനി പ്രവർത്തിക്കില്ല.",
  "recovery.text": "മറന്നുപോയ പാസ്‌വേഡ് റീസെറ്റ് ചെയ്യാൻ ഈ കോഡ് നിങ്ങളുടെ യൂസർനെയിമിനൊപ്പം ഉപയോഗിക്കുക. പുതിയ കോഡ് ഉണ്ടാക്കിയാൽ പഴയത് പ്രവർത്തിക്കാതാകും.",
  "recovery.passwordLabel": "പുതിയ റിക്കവറി കോഡ് ഉണ്ടാക്കാനുള്ള പാസ്‌വേഡ്",
  "recovery.createCode": "പുതിയ കോഡ് ഉണ്ടാക്കുക",
  "recovery.createNew": "പുതിയ റിക്കവറി കോഡ് ഉണ്ടാക്കുക",
  "recovery.sheetTitle": "നിങ്ങളുടെ പുതിയ റിക്കവറി കോഡ്",
  "recovery.sheetText": "ഇത് എഴുതി സുരക്ഷിതമായ ഒരിടത്ത് സൂക്ഷിക്കുക. ഇത് പിന്നീട് വീണ്ടും കാണിക്കില്ല.",
  "recovery.saved": "ഞാൻ സേവ് ചെയ്തു",
  "data.download": "എന്റെ ഡാറ്റ ഡൗൺലോഡ് ചെയ്യുക",
  "data.downloadSub": "നിങ്ങളുടെ ചാറ്റുകൾ, കോളുകൾ, സ്റ്റാറ്റസുകൾ, സെറ്റിംഗ്സ്, മീഡിയ എന്നിവയുടെ ZIP",
  "deleteAccount.row": "അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്യുക",
  "deleteAccount.rowSub": "നിങ്ങളുടെ പ്രൊഫൈലും നിങ്ങൾ തുടങ്ങിയ ചാറ്റുകളും ഡാറ്റയും നീക്കം ചെയ്യും",
  "deleteAccount.title": "നിങ്ങളുടെ അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്യണോ?",
  "deleteAccount.body": "ഇത് പഴയപടിയാക്കാനാകില്ല. നിങ്ങൾ എല്ലാ ഗ്രൂപ്പുകളിൽ നിന്നും വിട്ടുപോകും, നിങ്ങളുടെ സന്ദേശങ്ങൾ ചാറ്റുകളിൽ നിന്ന് നീക്കം ചെയ്യപ്പെടും, നിങ്ങളുടെ കോൺടാക്റ്റുകൾ നിങ്ങൾ ഉണ്ടായിരുന്നിടത്ത് “ഡിലീറ്റ് ചെയ്ത അക്കൗണ്ട്” കാണും.",
  "deleteAccount.name": "ഡിലീറ്റ് ചെയ്ത അക്കൗണ്ട്",
  "deleteAccount.passwordLabel": "അക്കൗണ്ട് ഡിലീറ്റ് ചെയ്യാനുള്ള പാസ്‌വേഡ്",
  "deleteAccount.keep": "അക്കൗണ്ട് നിലനിർത്തുക",
  "deleteAccount.deleting": "ഡിലീറ്റ് ചെയ്യുന്നു…",
  "visibility.everyone": "എല്ലാവരും",
  "visibility.contacts": "എന്റെ കോൺടാക്റ്റുകൾ",
  "visibility.nobody": "ആരുമില്ല",
  "privacy.lastSeen": "അവസാനം ഓൺലൈനിൽ കണ്ടത്",
  "privacy.lastSeenQuestion": "നിങ്ങൾ അവസാനം ഓൺലൈനിൽ ഉണ്ടായിരുന്നത് ആർക്ക് കാണാം",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "പ്രൊഫൈൽ ഫോട്ടോ",
  "privacy.photoQuestion": "നിങ്ങളുടെ പ്രൊഫൈൽ ഫോട്ടോ ആർക്ക് കാണാം",
  "privacy.about": "വിവരം",
  "privacy.aboutQuestion": "നിങ്ങളുടെ വിവര വരി ആർക്ക് കാണാം",
  "privacy.groups": "ഗ്രൂപ്പുകൾ",
  "privacy.groupsQuestion": "ആർക്ക് നിങ്ങളെ ഗ്രൂപ്പുകളിൽ ചേർക്കാം",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "കോളുകൾ",
  "privacy.silenceCalls": "അറിയാത്ത വിളിക്കുന്നവരെ നിശ്ശബ്ദമാക്കുക",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "സന്ദേശങ്ങൾ",
  "privacy.readReceipts": "റീഡ് റസീപ്റ്റുകൾ",
  "privacy.readReceiptsSub": "നിങ്ങൾ ഒരു സന്ദേശം വായിക്കുമ്പോൾ നീല ടിക്കുകൾ",
  "privacy.typing": "ടൈപ്പിംഗ് സൂചന",
  "privacy.typingSub": "നിങ്ങൾ ടൈപ്പ് ചെയ്യുമ്പോൾ ആളുകൾക്ക് കാണാൻ അനുവദിക്കുക",
  "privacy.blocked": "ബ്ലോക്ക് ചെയ്തവർ ({count})",
  "privacy.noneBlocked": "ആരെയും ബ്ലോക്ക് ചെയ്തിട്ടില്ല",
  "privacy.unknownPerson": "അറിയാത്ത വ്യക്തി",
  "privacy.unblocked": "അൺബ്ലോക്ക് ചെയ്തു",
  "devices.title": "മറ്റൊരു ബ്രൗസറിൽ Parley ഉപയോഗിക്കുക",
  "devices.text": "ഇവിടെ ഒരു കോഡ് കാണിക്കുക, അവിടെ അത് സ്കാൻ ചെയ്യുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക, തുടർന്ന് അനുവദിക്കുക. പുതിയ ബ്രൗസറിൽ പാസ്‌വേഡ് വേണ്ട.",
  "devices.signedIn": "സൈൻ ഇൻ ചെയ്തിരിക്കുന്നു",
  "devices.thisDevice": "{device} · ഈ ഉപകരണം",
  "devices.activeNow": "ഇപ്പോൾ സജീവം · {since} മുതൽ",
  "devices.lastActive": "അവസാനം സജീവമായത് {when} · {since} മുതൽ",
  "devices.signOut": "{device} ൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്യുക",
  "devices.signedOut": "ആ ഉപകരണത്തിൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്തു",
  "devices.othersTitle": "മറ്റ് ഉപകരണങ്ങളിൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്യണോ?",
  "devices.othersBody": "ഈ ഉപകരണം ഒഴികെ എല്ലായിടത്തും നിങ്ങൾ വീണ്ടും സൈൻ ഇൻ ചെയ്യേണ്ടിവരും.",
  "devices.othersAction": "മറ്റുള്ളവരെ സൈൻ ഔട്ട് ചെയ്യുക",
  "devices.othersDone": "മറ്റ് ഉപകരണങ്ങളിൽ നിന്ന് സൈൻ ഔട്ട് ചെയ്തു",
  "devices.signOutAll": "മറ്റെല്ലാ ഉപകരണങ്ങളിൽ നിന്നും സൈൻ ഔട്ട് ചെയ്യുക",
  "devices.label": "{os} ൽ {browser}",
  "devices.browser": "ബ്രൗസർ",
  "devices.unknownOs": "അജ്ഞാത ഉപകരണം",
  "timer.off": "ഓഫ്",
  "timer.offSub": "ആരെങ്കിലും ഡിലീറ്റ് ചെയ്യുന്നതുവരെ സന്ദേശങ്ങൾ നിലനിൽക്കും",
  "timer.24h": "24 മണിക്കൂർ",
  "timer.24hSub": "ഒരു ദിവസത്തിന് ശേഷം സന്ദേശങ്ങൾ മായും",
  "timer.7d": "7 ദിവസം",
  "timer.7dSub": "ഒരാഴ്ചയ്ക്ക് ശേഷം സന്ദേശങ്ങൾ മായും",
  "timer.90d": "90 ദിവസം",
  "timer.90dSub": "മൂന്ന് മാസത്തിന് ശേഷം സന്ദേശങ്ങൾ മായും",
  "chats.display": "പ്രദർശനം",
  "chats.enterSends": "Enter അയയ്ക്കും",
  "chats.enterSendsSub": "ഡെസ്ക്ടോപ്പിൽ: Enter അയയ്ക്കും, Shift+Enter ഒരു വരി ചേർക്കും",
  "chats.listOpensOn": "ചാറ്റ് പട്ടിക തുറക്കുന്നത്",
  "chats.newChats": "പുതിയ ചാറ്റുകൾ",
  "chats.timer": "സ്ഥിരസ്ഥിതി മായുന്ന സന്ദേശങ്ങൾ",
  "chats.timerOffSub": "ഓഫ്. പുതിയ ചാറ്റുകൾ സന്ദേശങ്ങൾ സൂക്ഷിക്കും",
  "chats.timerOn": "പുതിയ ചാറ്റുകൾ {length} മുതൽ തുടങ്ങും",
  "chats.timerOff": "പുതിയ ചാറ്റുകൾ സന്ദേശങ്ങൾ സൂക്ഷിക്കും",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "ആർക്കൈവ്",
  "chats.keepArchived": "ചാറ്റുകൾ ആർക്കൈവിൽ തന്നെ സൂക്ഷിക്കുക",
  "chats.keepArchivedOn": "പുതിയ സന്ദേശങ്ങൾ അവയെ ആർക്കൈവിൽ നിന്ന് മാറ്റില്ല",
  "chats.keepArchivedOff": "പുതിയ സന്ദേശങ്ങൾ അവയെ തിരികെ കൊണ്ടുവരും",
  "chats.links": "ലിങ്കുകൾ",
  "chats.linkPreviews": "ലിങ്ക് പ്രിവ്യൂകൾ",
  "chats.linkPreviewsOn": "ചാറ്റുകളിലെ വെബ് ലിങ്കുകൾക്കുള്ള കാർഡുകൾ",
  "chats.linkPreviewsOff": "കാർഡുകളില്ല, നിങ്ങൾ അയയ്ക്കുന്ന ലിങ്കുകൾക്ക് ഒന്നും എടുക്കില്ല",
  "chats.voiceTranscripts": "വോയ്സ് സന്ദേശങ്ങളുടെ ട്രാൻസ്ക്രിപ്റ്റുകൾ",
  "chats.voiceTranscriptsOn": "വോയ്സ് സന്ദേശങ്ങൾക്ക് എഴുതിയ പതിപ്പ് ലഭിക്കും, അവയോടൊപ്പം അയയ്ക്കും.",
  "chats.voiceTranscriptsOff": "വോയ്സ് സന്ദേശങ്ങൾ എഴുതിയ പതിപ്പില്ലാതെ അയയ്ക്കും.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "ചരിത്രം",
  "chats.clearAll": "എല്ലാ ചാറ്റുകളും മായ്ക്കുക",
  "chats.clearAllSub": "എല്ലാ ചാറ്റുകളും ശൂന്യമാക്കും. ചാറ്റുകൾ നിങ്ങളുടെ പട്ടികയിൽ തന്നെയുണ്ടാകും.",
  "chats.clearAllTitle": "എല്ലാ ചാറ്റുകളും മായ്ക്കണോ?",
  "chats.clearAllBody": "നിങ്ങളുടെ ചാറ്റുകളിൽ നിന്ന് എല്ലാ സന്ദേശങ്ങളും നീക്കം ചെയ്യപ്പെടും. ഗ്രൂപ്പുകളും കോൺടാക്റ്റുകളും തുടരും.",
  "chats.clearAllAction": "എല്ലാം മായ്ക്കുക",
  "chats.cleared": "എല്ലാ ചാറ്റുകളും മായ്ച്ചു",
  "locked.count_one": "{count} ചാറ്റ്, നിങ്ങളുടെ PIN ഉപയോഗിച്ച് തുറക്കുന്നത്",
  "locked.count_other": "{count} ചാറ്റുകൾ, നിങ്ങളുടെ PIN ഉപയോഗിച്ച് തുറക്കുന്നത്",
  "locked.none": "ഇപ്പോൾ ഒന്നും ലോക്ക് ചെയ്തിട്ടില്ല",
  "locked.start": "തുടങ്ങാൻ ഒരു ചാറ്റ് അതിന്റെ വിവര സ്ക്രീനിൽ നിന്ന് ലോക്ക് ചെയ്യുക",
  "locked.show": "ചാറ്റ് പട്ടികയിൽ കാണിക്കുക",
  "locked.showOn": "ചാറ്റുകളുടെ മുകളിൽ ഒരു വരി",
  "locked.showOff": "ഇവിടെ നിന്ന് മാത്രം തുറക്കുക",
  "locked.showLabel": "ചാറ്റ് പട്ടികയിൽ ലോക്ക് ചെയ്ത ചാറ്റുകൾ കാണിക്കുക",
  "locked.changePin": "PIN മാറ്റുക",
  "locked.changePinSub": "ലോക്ക് ചെയ്ത എല്ലാ ചാറ്റുകളും തുറക്കുന്ന PIN",
  "locked.turnOff": "ചാറ്റ് ലോക്ക് ഓഫ് ചെയ്യുക",
  "locked.turnOffSub": "എല്ലാ ചാറ്റുകളും അൺലോക്ക് ചെയ്ത് PIN മറക്കും",
  "locked.currentPin": "നിലവിലെ PIN നൽകുക",
  "locked.currentPinHint": "ലോക്ക് ചെയ്ത ചാറ്റുകൾ തുറക്കാൻ നിങ്ങൾ ഉപയോഗിക്കുന്നത്.",
  "locked.newPin": "പുതിയ PIN തിരഞ്ഞെടുക്കുക",
  "locked.newPinHint": "4 മുതൽ 6 വരെ അക്കങ്ങൾ.",
  "locked.newPinAgain": "പുതിയ PIN വീണ്ടും ടൈപ്പ് ചെയ്യുക",
  "locked.pinChanged": "PIN മാറ്റി",
  "locked.turnOffHint": "ലോക്ക് ചെയ്ത എല്ലാ ചാറ്റുകളും ചാറ്റുകളിലേക്ക് തിരികെ പോകും, PIN മറക്കും.",
  "locked.turnedOff": "ചാറ്റ് ലോക്ക് ഓഫാണ്. ലോക്ക് ചെയ്ത ചാറ്റുകൾ ചാറ്റുകളിലേക്ക് തിരികെ വന്നു.",
  "notify.desktopOn": "ഡെസ്ക്ടോപ്പ് അലേർട്ടുകൾ ഓണാണ്",
  "notify.stayOff": "അലേർട്ടുകൾ ഓഫായി തുടരും",
  "notify.pushOn": "ഈ ബ്രൗസറിന് അലേർട്ടുകൾ ഓണാണ്",
  "notify.pushOff": "ഈ ബ്രൗസറിന് അലേർട്ടുകൾ ഓഫാണ്",
  "notify.closedOn": "ഈ ബ്രൗസറിന് ഓൺ, Parley അടച്ചിരിക്കുമ്പോഴും",
  "notify.closedOff": "Parley അടച്ചിരിക്കുമ്പോൾ ഈ ബ്രൗസറിൽ സന്ദേശങ്ങളും കോളുകളും ലഭിക്കാൻ",
  "notify.blocked": "നിങ്ങളുടെ ബ്രൗസറിന്റെ സൈറ്റ് സെറ്റിംഗ്സിൽ തടഞ്ഞിരിക്കുന്നു",
  "notify.closedUnsupported": "Parley അടച്ചിരിക്കുമ്പോൾ ഈ ബ്രൗസറിന് അലേർട്ടുകൾ കാണിക്കാനാകില്ല",
  "notify.messages": "സന്ദേശങ്ങൾ",
  "notify.messagesSub": "വ്യക്തിഗത ചാറ്റുകളിലെ പുതിയ സന്ദേശങ്ങൾ",
  "notify.groups": "ഗ്രൂപ്പുകൾ",
  "notify.groupsSub": "ഗ്രൂപ്പുകളിലെയും അറിയിപ്പുകളിലെയും പുതിയ സന്ദേശങ്ങൾ",
  "notify.calls": "കോളുകൾ",
  "notify.callsSub": "വരുന്ന വോയ്സ്, വീഡിയോ കോളുകൾ",
  "notify.previews": "പ്രിവ്യൂ കാണിക്കുക",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "ശബ്ദങ്ങൾ",
  "notify.soundsSub": "ഓരോ അലേർട്ടിനൊപ്പവും ഒരു ശബ്ദം",
  "notify.permGranted": "Parley മറ്റൊരു ടാബിൽ തുറന്നിരിക്കുമ്പോൾ ഓൺ",
  "notify.permUnsupported": "ഈ ബ്രൗസറിൽ പിന്തുണയ്ക്കുന്നില്ല",
  "notify.permDefault": "നിങ്ങൾ മറ്റെവിടെയെങ്കിലും ആയിരിക്കുമ്പോൾ അലേർട്ടുകൾ കാണിക്കാൻ അനുവദിക്കുക",
  "notify.desktop": "ഡെസ്ക്ടോപ്പ് അലേർട്ടുകൾ",
  "notify.allow": "അനുവദിക്കുക",
  "notify.on": "ഓൺ",
  "notify.off": "ഓഫ്",
  "notify.closed": "Parley അടച്ചിരിക്കുമ്പോഴുള്ള അലേർട്ടുകൾ",
  "notify.sendFor": "ഇവയ്ക്ക് അലേർട്ടുകൾ അയയ്ക്കുക",
  "notify.tone": "സന്ദേശ ടോൺ",
  "notify.play": "{tone} പ്ലേ ചെയ്യുക",
  "notify.toneOn": "Parley തുറന്നിരിക്കുമ്പോൾ ഒരു സന്ദേശം വരുമ്പോൾ പ്ലേ ചെയ്യും, ആ ചാറ്റ് സ്ക്രീനിലില്ലെങ്കിലോ മ്യൂട്ട് ചെയ്തിട്ടില്ലെങ്കിലോ മാത്രം.",
  "notify.toneOff": "ശബ്ദങ്ങൾ ഓഫാണ്, അതിനാൽ സന്ദേശങ്ങൾ നിശ്ശബ്ദമായി വരും. ഈ ടോൺ കേൾക്കാൻ മുകളിൽ ശബ്ദങ്ങൾ ഓൺ ചെയ്യുക.",
  "notify.footer": "Parley ഒരു പശ്ചാത്തല ടാബിൽ തുറന്നിരിക്കുമ്പോൾ ഡെസ്ക്ടോപ്പ് അലേർട്ടുകൾ കാണിക്കും. Parley അടച്ചിരിക്കുമ്പോഴുള്ള അലേർട്ടുകൾ ഓരോ ബ്രൗസറിനും പ്രത്യേകം സെറ്റ് ചെയ്യുന്നു. iPhone, iPad എന്നിവയിൽ, ആദ്യം Parley നിങ്ങളുടെ ഹോം സ്ക്രീനിൽ ചേർക്കുക, തുടർന്ന് അവിടെ ഓൺ ചെയ്യുക.",
  "tone.glass": "ഗ്ലാസ്",
  "tone.glassHint": "രണ്ട് തെളിഞ്ഞ ടാപ്പുകൾ",
  "tone.pop": "പോപ്പ്",
  "tone.popHint": "ഒരു ചെറിയ ഉയരുന്ന ശബ്ദം",
  "tone.chime": "ചൈം",
  "tone.chimeHint": "ഉയരുന്ന മൂന്ന് നോട്ടുകൾ",
  "tone.drop": "ഡ്രോപ്പ്",
  "tone.dropHint": "താഴേക്ക് വീഴുന്ന ഒരു വെള്ളത്തുള്ളി",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "നിങ്ങളുടെ അക്കൗണ്ടിനായി സേവ് ചെയ്തത്",
  "storage.chats": "ചാറ്റുകൾ",
  "storage.texts": "ടെക്സ്റ്റ് സന്ദേശങ്ങൾ",
  "storage.media": "ഫോട്ടോകൾ, വോയ്സ് നോട്ടുകൾ, സ്റ്റിക്കറുകൾ",
  "storage.documents": "ഡോക്യുമെന്റുകൾ",
  "storage.none": "ഒന്നുമില്ല",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "സ്റ്റാറ്റസുകൾ",
  "storage.statusesValue": "{mine} നിങ്ങളുടേത് · {others} മറ്റുള്ളവരിൽ നിന്ന്",
  "storage.calls": "കോൾ ലോഗ് എൻട്രികൾ",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "ചലനവും കോൺട്രാസ്റ്റും",
  "a11y.reduceMotion": "ചലനം കുറയ്ക്കുക",
  "a11y.reduceMotionSub": "മിക്ക ആനിമേഷനുകളും ഓഫാക്കുക",
  "a11y.highContrast": "ഹൈ കോൺട്രാസ്റ്റ്",
  "a11y.highContrastSub": "ശക്തമായ ബോർഡറുകളും ടെക്സ്റ്റും",
  "a11y.textSize": "ടെക്സ്റ്റിന്റെ വലുപ്പം",
  "a11y.sizeDefault": "സ്ഥിരം",
  "a11y.sizeLarger": "വലുത്",
  "a11y.sizeLargest": "ഏറ്റവും വലുത്",
  "a11y.textNote": "ആപ്പിൽ ഉടനീളം ടെക്സ്റ്റ് വലുതാകും.",
  "help.shortcutsSub": "തിരയൽ, പുതിയ ചാറ്റ്, ആർക്കൈവ്, അയയ്ക്കൽ",
  "help.questions": "സാധാരണ ചോദ്യങ്ങൾ",
  "help.q1": "ഒരാളെ എങ്ങനെ കണ്ടെത്താം?",
  "help.a1": "ചാറ്റുകളിലെ കമ്പോസ് ബട്ടൺ ടാപ്പ് ചെയ്ത് പേര്, യൂസർനെയിം അല്ലെങ്കിൽ ഫോൺ നമ്പർ വെച്ച് തിരയുക. Parley അക്കൗണ്ടുള്ളവർ മാത്രമേ കാണിക്കൂ.",
  "help.q2": "ഒരു ഗ്രൂപ്പ് എങ്ങനെ തുടങ്ങാം?",
  "help.a2": "കമ്പോസ് ബട്ടൺ ടാപ്പ് ചെയ്യുക, പുതിയ ഗ്രൂപ്പ് തിരഞ്ഞെടുക്കുക, ആളുകളെ തിരഞ്ഞെടുക്കുക, തുടർന്ന് പേര് നൽകുക.",
  "help.q3": "കമ്മ്യൂണിറ്റികൾ എന്താണ്?",
  "help.a3": "ഒരു കമ്മ്യൂണിറ്റിയിൽ അഡ്മിൻമാർ മാത്രം പോസ്റ്റ് ചെയ്യുന്ന ഒരു അറിയിപ്പ് ചാനലും, അംഗങ്ങൾ തുടങ്ങുന്ന ഏത് ഗ്രൂപ്പുകളും ഉണ്ടാകും. കമ്മ്യൂണിറ്റികളിൽ നിന്ന് ഒന്നിൽ ചേരുക.",
  "help.q4": "ഷെഡ്യൂൾ ചെയ്ത കോളുകൾ എങ്ങനെ പ്രവർത്തിക്കും?",
  "help.q5": "ഗ്രൂപ്പ് കോളുകൾ എങ്ങനെ പ്രവർത്തിക്കും?",
  "help.q6": "ഒരു ചാറ്റ് എങ്ങനെ മറയ്ക്കാം?",
  "help.a6": "അതിന്റെ വിവര സ്ക്രീൻ തുറന്ന് ചാറ്റ് ലോക്ക് ഓൺ ചെയ്യുക. അത് ചാറ്റുകളുടെ മുകളിലുള്ള ലോക്ക് ചെയ്ത ചാറ്റുകളിലേക്ക് മാറും, അത് നിങ്ങളുടെ PIN ഉപയോഗിച്ചാണ് തുറക്കുന്നത്.",
  "help.version": "Parley {version}",
  "home.pick": "അതിന്റെ സെറ്റിംഗ്സ് കാണാനും മാറ്റാനും ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക.",
  "chats.theme": "ചാറ്റ് തീം",
  "wallpaper.plain": "സാധാരണ",
  "wallpaper.photo": "നിങ്ങളുടെ ഫോട്ടോ",
  "wallpaper.upload": "ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക",
  "wallpaper.change": "ഫോട്ടോ മാറ്റുക",
  "wallpaper.uploading": "ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുന്നു…",
  "wallpaper.photoSet": "ഫോട്ടോ ചാറ്റ് തീമായി സെറ്റ് ചെയ്തു",
  "wallpaper.photoRemoved": "ഫോട്ടോ നീക്കം ചെയ്തു",
  "wallpaper.remove": "ഫോട്ടോ നീക്കം ചെയ്യുക",
  "privacy.seen": "മറ്റുള്ളവർ കാണുന്നത്",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Parley-യിലുള്ള ആരും",
  "privacy.contactsSub": "നിങ്ങൾ ചാറ്റ് ചെയ്തതോ വിളിച്ചതോ ആയവർ",
  "privacy.hiddenSub": "എല്ലാവരിൽ നിന്നും മറച്ചിരിക്കുന്നു",
  "privacy.noAddSub": "ആർക്കും നിങ്ങളെ ചേർക്കാനാകില്ല",
  "privacy.photoNote": "നിങ്ങളുടെ ഫോട്ടോ കാണാൻ കഴിയാത്തവർ നിങ്ങളുടെ പേരിന്റെ ആദ്യ അക്ഷരങ്ങൾ കാണും.",
  "privacy.blockedTitle": "ബ്ലോക്ക് ചെയ്തവർ",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "ഒരാളെ ബ്ലോക്ക് ചെയ്യാൻ, അവരുടെ ചാറ്റ് വിവരങ്ങൾ തുറക്കുക.",
  "privacy.unblock": "അൺബ്ലോക്ക് ചെയ്യുക",
  "privacy.unblockName": "{name} നെ അൺബ്ലോക്ക് ചെയ്യുക",
  "notify.style": "അലേർട്ട് ശൈലി",
  "notify.reactions": "പ്രതികരണങ്ങൾ",
  "notify.reactionsSub": "ആരെങ്കിലും നിങ്ങളുടെ സന്ദേശത്തോട് പ്രതികരിക്കുമ്പോൾ",
  "chats.callLog": "കോൾ ചരിത്രം",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "കോൾ ചരിത്രം ഇല്ലാതാക്കുന്നതുവരെ സൂക്ഷിക്കും",
  "chats.callLogOn": "{length} കഴിഞ്ഞാൽ കോൾ ലോഗുകൾ ഇല്ലാതാകും",
  "chats.fullQuality": "ഫോട്ടോകൾ പൂർണ നിലവാരത്തിൽ അയയ്ക്കുക",
  "chats.fullQualitySub": "ഫോട്ടോകൾ അവയുടെ വലുപ്പവും വിശദാംശങ്ങളും നിലനിർത്തുന്നു",
  "appLock.title": "ആപ്പ് ലോക്ക്",
  "appLock.note": "ഈ ഉപകരണത്തിൽ Parley തുറക്കാൻ PIN ആവശ്യപ്പെടും. ഇത് നിങ്ങളുടെ ഫോണിന്റെ ലോക്ക് അല്ല. ഇത് ഈ ഉപകരണത്തിൽ മാത്രം സൂക്ഷിക്കുകയും സ്ക്രീൻ ലോക്ക് ചെയ്യുകയും ചെയ്യും; ചാറ്റുകൾ പഴയതുപോലെ തുടരും.",
  "appLock.onSub": "ഓൺ. കുറച്ചുനേരം മാറിനിന്ന ശേഷം Parley അതിന്റെ PIN ആവശ്യപ്പെടും",
  "appLock.offSub": "ഓഫ്. Parley PIN ഇല്ലാതെ തുറക്കും",
  "appLock.setTitle": "ആപ്പ് ലോക്ക് ഓണാക്കുക",
  "appLock.turnOn": "ഓണാക്കുക",
  "appLock.on": "ആപ്പ് ലോക്ക് ഓണാണ്",
  "appLock.off": "ആപ്പ് ലോക്ക് ഓഫാണ്",
  "appLock.change": "PIN മാറ്റുക",
  "appLock.changeSub": "പുതിയ ആപ്പ് ലോക്ക് PIN തിരഞ്ഞെടുക്കുക",
  "appLock.changed": "ആപ്പ് ലോക്ക് PIN മാറ്റി",
  "appLock.turnOff": "ആപ്പ് ലോക്ക് ഓഫ് ചെയ്യുക",
  "appLock.offHint": "ഓഫ് ചെയ്യാൻ ആപ്പ് ലോക്ക് PIN നൽകുക",
  "appLock.after": "ഇതിനുശേഷം ലോക്ക് ചെയ്യുക",
  "appLock.now": "ഉടൻ",
  "appLock.oneMinute": "1 മിനിറ്റ് മാറിനിന്നാൽ",
  "appLock.fiveMinutes": "5 മിനിറ്റ് മാറിനിന്നാൽ",
  "appLock.newPin": "പുതിയ PIN",
  "appLock.newPinHint": "4 മുതൽ 6 വരെ അക്കങ്ങൾ",
  "appLock.again": "വീണ്ടും നൽകുക",
  "appLock.currentPin": "നിലവിലെ PIN",
  "appLock.currentPinHint": "ഇപ്പോൾ ഉപയോഗിക്കുന്ന PIN",
  "appLock.enter": "നിങ്ങളുടെ PIN നൽകുക",
  "appLock.lockedHint": "4 മുതൽ 6 വരെ അക്കങ്ങൾ",
  "appLock.lockedTitle": "Parley ലോക്ക് ചെയ്തിരിക്കുന്നു",
  "appLock.lockedSub": "തുറക്കാൻ ആപ്പ് ലോക്ക് PIN നൽകുക",
  "appLock.unlock": "അൺലോക്ക് ചെയ്യുക",
  "clockOff": "നിങ്ങളുടെ ഉപകരണത്തിലെ ക്ലോക്ക് {minutes} മിനിറ്റ് തെറ്റാണ്, അതിനാൽ നിങ്ങൾ അയയ്ക്കുന്ന സന്ദേശങ്ങളിലെ സമയം തെറ്റാനിടയുണ്ട്. ഉപകരണ ക്രമീകരണങ്ങളിൽ ഓട്ടോമാറ്റിക് തീയതിയും സമയവും ഓണാക്കുക.",
  "home.invite": "ഒരു സുഹൃത്തിനെ ക്ഷണിക്കുക",
  "home.inviteSub": "ആർക്കെങ്കിലും Parley ലിങ്ക് അയയ്ക്കുക",
  "home.inviteText": "Parley-ൽ എന്നോടൊപ്പം ചേരൂ",
  "help.feedbackSub": "എന്താണ് നന്നായി പ്രവർത്തിക്കുന്നതെന്നും എന്താണ് പ്രവർത്തിക്കാത്തതെന്നും ടീമിനെ അറിയിക്കുക",
  "help.privacy": "സ്വകാര്യതാ നയം",
  "help.privacySub": "Parley നിങ്ങളുടെ ഡാറ്റ കൈകാര്യം ചെയ്യുന്ന രീതി",
  "storage.sent": "അയച്ചത്",
  "storage.received": "ലഭിച്ചത്",
  "storage.mediaSent": "അയച്ച ഫോട്ടോകൾ, വീഡിയോകൾ, വോയ്സ് നോട്ടുകൾ, ഫയലുകൾ",
  "storage.mediaReceived": "ലഭിച്ച ഫോട്ടോകൾ, വീഡിയോകൾ, വോയ്സ് നോട്ടുകൾ, ഫയലുകൾ",
  "storage.lessData": "കോളുകൾക്ക് കുറഞ്ഞ ഡാറ്റ ഉപയോഗിക്കുക",
  "storage.lessDataOn": "കുറഞ്ഞ നിലവാരം, കുറഞ്ഞ ഡാറ്റ",
  "storage.lessDataOff": "പൂർണ്ണ നിലവാരം",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "നെറ്റ്‌വർക്ക് ഉപയോഗം",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "കോളുകളിൽ IP വിലാസം സംരക്ഷിക്കുക",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "ക്യാമറ ഇഫക്റ്റുകൾ അനുവദിക്കുക",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "അറിയാത്തവരിൽ നിന്നുള്ള കോളുകൾ",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "സാധാരണ പോലെ റിംഗ് ചെയ്യുക",
  "privacy.filterNeverSub": "നിങ്ങളെ വിളിക്കാൻ കഴിയുന്ന എല്ലാവരുടെയും കോളുകൾ റിംഗ് ചെയ്യും.",
  "privacy.filterAsk": "എന്തിനാണ് വിളിക്കുന്നതെന്ന് ചോദിക്കുക",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "നിങ്ങളുടെ പേരും ഫോട്ടോയും, കൊണ്ടുവരേണ്ട ചാറ്റുകൾ, അറിയിപ്പുകൾ",
  "help.a4": "കോളുകൾ തുറന്ന് ഷെഡ്യൂൾ ചെയ്യുക ടാപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ ഒരാളുടെ വിവരങ്ങളിൽ ഷെഡ്യൂൾ ചെയ്യുക ടാപ്പ് ചെയ്യുക. ആരെ, ഏത് ദിവസം, ഏത് സമയം എന്ന് തിരഞ്ഞെടുക്കുക. അഞ്ച് മിനിറ്റ് മുമ്പ് Parley നിങ്ങളെ ഓർമ്മിപ്പിക്കും, വരാനിരിക്കുന്നവ എന്നതിന് താഴെയുള്ള അതിന്റെ കാർഡിൽ നിന്ന് കോൾ തുടങ്ങാം.",
  "help.a5": "ഒരു ഗ്രൂപ്പിലെ കോൾ ബട്ടൺ ടാപ്പ് ചെയ്യുക. വോയ്സ് അല്ലെങ്കിൽ വീഡിയോ കോൾ ഗ്രൂപ്പിൽ ഒഴിവുള്ള എല്ലാവരെയും റിംഗ് ചെയ്യും; വോയ്സ് ചാറ്റ് ആരെയും റിംഗ് ചെയ്യില്ല, മറ്റുള്ളവർക്ക് ഇഷ്ടമുള്ളപ്പോൾ ചേരാം. നടക്കുന്ന ഒരു കോളിൽ ഗ്രൂപ്പിലെ ആർക്കും ചാറ്റിന്റെ മുകളിലുള്ള ബാനറിൽ നിന്ന് ചേരാം. 16 പേർ വരെ.",
  "locked.note": "ചാറ്റ് ലോക്ക് ചാറ്റുകളെ നിങ്ങളുടെ സ്ക്രീനുകളിൽ നിന്ന് മറച്ചുവയ്ക്കുന്നു, അവയുടെ അറിയിപ്പുകളിൽ പേരുകളോ ടെക്സ്റ്റോ കാണിക്കില്ല. ലോക്ക് ചെയ്ത ചാറ്റുകൾ മറ്റെല്ലാ ചാറ്റുകളെയും പോലെ എൻഡ്-ടു-എൻഡ് എൻക്രിപ്റ്റ് ചെയ്തവയാണ്; PIN അവയെ ഈ ഉപകരണത്തിൽ മറയ്ക്കുക മാത്രമാണ് ചെയ്യുന്നത്.",
  "qr.open": "QR കോഡ്",
  "qr.title": "QR കോഡ്",
  "qr.mine": "എന്റെ കോഡ്",
  "qr.scan": "കോഡ് സ്കാൻ ചെയ്യുക",
  "qr.contact": "Parley കോൺടാക്റ്റ്",
  "qr.codeLabel": "Parley-യിൽ {name} ന് സന്ദേശം അയയ്ക്കാനുള്ള QR കോഡ്",
  "qr.private": "നിങ്ങളുടെ QR കോഡ് സ്വകാര്യമാണ്. നിങ്ങൾ ഇത് പങ്കിടുന്ന ആർക്കും ഇത് സ്കാൻ ചെയ്ത് നിങ്ങൾക്ക് സന്ദേശം അയയ്ക്കാം, നിങ്ങളുടെ കോൺടാക്റ്റുകൾക്ക് മാത്രമേ സന്ദേശം അയയ്ക്കാനാകൂ എന്ന് സജ്ജമാക്കിയിട്ടുണ്ടെങ്കിൽ പോലും.",
  "qr.copyLink": "ലിങ്ക് കോപ്പി ചെയ്യുക",
  "qr.copied": "ലിങ്ക് കോപ്പി ചെയ്തു",
  "qr.shareText": "Parley-യിൽ {name} ന് സന്ദേശം അയയ്ക്കുക",
  "qr.reset": "QR കോഡ് റീസെറ്റ് ചെയ്യുക",
  "qr.resetTitle": "നിങ്ങളുടെ QR കോഡ് റീസെറ്റ് ചെയ്യണോ?",
  "qr.resetBody": "നിങ്ങളുടെ നിലവിലെ QR കോഡും ലിങ്കും പ്രവർത്തിക്കാതാകും. അവ കൈവശമുള്ള ആർക്കും നിങ്ങളുടെ പുതിയ കോഡ് വേണ്ടിവരും.",
  "qr.resetAction": "റീസെറ്റ് ചെയ്യുക",
  "qr.resetDone": "QR കോഡ് റീസെറ്റ് ചെയ്തു",
  "qr.pointCamera": "ഒരു Parley QR കോഡിലേക്ക് ക്യാമറ ചൂണ്ടുക",
  "qr.scanHint": "ഒരാളുടെ Parley QR കോഡ് സ്കാൻ ചെയ്ത് അത് ആരാണെന്ന് കണ്ട് അവർക്ക് സന്ദേശം അയയ്ക്കുക.",
  "qr.fromPhoto": "ഫോട്ടോയിൽ നിന്ന് സ്കാൻ ചെയ്യുക",
  "qr.scanAgain": "വീണ്ടും സ്കാൻ ചെയ്യുക",
  "qr.reading": "ഫോട്ടോ വായിക്കുന്നു…",
  "section.manageStorage": "Manage storage", // en
  "home.storageMediaSub": "Storage on this device, network usage, auto-download", // en
  "chats.fullQualityHdNote": "Off, photos are made smaller before they’re sent.", // en
  "storage.device": "On this device", // en
  "storage.manage": "Manage storage", // en
  "storage.manageSub": "{size} of media on this device", // en
  "storage.manageSubNone": "No media kept on this device yet", // en
  "storage.network": "Network", // en
  "autoDownload.title": "Media auto-download", // en
  "autoDownload.mobile": "When using mobile data", // en
  "autoDownload.wifi": "When connected on Wi-Fi", // en
  "autoDownload.none": "No media", // en
  "autoDownload.all": "All media", // en
  "autoDownload.photos": "Photos", // en
  "autoDownload.audio": "Audio", // en
  "autoDownload.videos": "Videos", // en
  "autoDownload.documents": "Documents", // en
  "autoDownload.audioSub": "Voice messages and audio files", // en
  "autoDownload.documentsSub": "Kept on this device, so they open at once", // en
  "autoDownload.note": "Your own media always shows. Computers always count as Wi-Fi.", // en
  "autoDownload.sheetNote": "What’s ticked downloads by itself on this network. Anything else waits for a tap.", // en
  "quality.title": "Media upload quality", // en
  "quality.row": "Photos and videos", // en
  "quality.standard": "Standard quality", // en
  "quality.standardSub": "Smaller and quicker to send, best on mobile data", // en
  "quality.hd": "HD quality", // en
  "quality.hdSub": "Sharper, and about four times larger", // en
  "quality.note": "Each photo and video can still go the other way: tap HD before you send it.", // en
  "manage.onDevice": "Media on this device", // en
  "manage.legendMedia": "Media", // en
  "manage.legendOther": "Other Parley data", // en
  "manage.legendFree": "Free for Parley", // en
  "manage.barLabel": "Storage this browser gives Parley: {media} of media, {other} of other data, {free} free", // en
  "manage.honest": "Deleting here frees space on this device only. Files download again when you open them.", // en
  "manage.review": "Review and delete items", // en
  "manage.large": "Larger than 5 MB", // en
  "manage.chats": "Chats", // en
  "manage.statuses": "Status updates", // en
  "manage.other": "Other media", // en
  "manage.otherSub": "From chats this browser hasn’t opened lately", // en
  "manage.count_one": "{count} file · {size}", // en
  "manage.count_other": "{count} files · {size}", // en
  "manage.emptyTitle": "Nothing kept here yet", // en
  "manage.emptyText": "Media you open is kept on this device, so it never downloads twice.", // en
  "manage.sort": "Sort", // en
  "manage.largest": "Largest", // en
  "manage.newest": "Newest", // en
  "manage.selectAll": "Select all", // en
  "manage.selectNone": "Select none", // en
  "manage.selected_one": "{count} selected · {size}", // en
  "manage.selected_other": "{count} selected · {size}", // en
  "manage.delete": "Delete from this device", // en
  "manage.deleteTitle_one": "Delete {count} file from this device?", // en
  "manage.deleteTitle_other": "Delete {count} files from this device?", // en
  "manage.deleteBody": "They stay in the chat. They download again from Parley’s server when you open them.", // en
  "manage.freeUp": "Free up space", // en
  "manage.freeUpTitle": "Free up {size}?", // en
  "manage.freeUpBody": "The messages stay. This chat’s photos, videos, voice messages and documents leave this device, and download again when you open them.", // en
  "manage.freed": "Freed {size}", // en
  "manage.pick": "Select {name}", // en
  "manage.chatEmpty": "Nothing from this chat is on this device", // en
  "manage.back": "Back to Manage storage", // en
  "manage.file": "File", // en
  "manage.files_one": "{count} file", // en
  "manage.files_other": "{count} files", // en
  "section.payments": "Payments", // en
  "home.paymentsSub": "Your UPI ID for payment requests", // en
  "payments.yourId": "Your UPI ID", // en
  "payments.idLabel": "UPI ID", // en
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Enter a UPI ID like name@bank.", // en
  "payments.nameLabel": "Name shown to payers", // en
  "payments.sealedNote": "Sealed for your own devices. Others see it only on payment cards you send them.", // en
  "payments.saved": "UPI ID saved", // en
  "payments.cantSave": "This device can’t save it yet. Open Parley on one of your other devices, then try again.", // en
  "payments.emptyTitle": "Add your UPI ID", // en
  "payments.emptyBody": "So people can pay you from a payment request, in their own UPI app. It’s sealed for your devices; others see it only on the cards you send them.", // en
  "payments.add": "Add UPI ID", // en
  "payments.change": "Change UPI ID", // en
  "payments.shownAs": "Shown as {name}", // en
  "payments.idNote": "Payment requests you send carry this UPI ID, sealed in the card.", // en
  "payments.showQr": "Show my UPI QR", // en
  "payments.showQrSub": "A code anyone can scan to pay you", // en
  "payments.qrLabel": "UPI QR code to pay {name}", // en
  "payments.qrScan": "Scan with any UPI app to pay", // en
  "payments.remove": "Remove UPI ID", // en
  "payments.removeTitle": "Remove your UPI ID?", // en
  "payments.removeBody": "It’s removed from all your devices. Cards you’ve already sent keep the UPI ID they carry.", // en
  "payments.lockedTitle": "Saved on your other devices", // en
  "payments.lockedSub": "Sealed so only your devices can read it", // en
  "payments.lockedNote": "It shows here once one of your other devices with Parley open has sent this one the key.", // en
  "payments.lockedForm": "Your saved UPI ID is sealed for your other devices and can’t be read here yet. Open Parley on one of them, or type it here.", // en
  "payments.howTitle": "How payments work", // en
  "payments.how1": "Attach → Payment in a chat asks someone to pay you, splits a bill in a group, or pays someone. Pay with UPI opens the payer’s own UPI app with the amount filled in; on a computer it shows a UPI QR code to scan.", // en
  "payments.how2": "Parley doesn’t move money and can’t see payments. “I’ve paid” and “Received” are what people tap on the card, so check your UPI app or bank to be sure.", // en
  "payments.how3": "Cards are end-to-end encrypted: the server never sees the amount, the note or anyone’s UPI ID.", // en
  "storage.power": "Power saving", // en
  "storage.powerOff": "Off", // en
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Automatic", // en
  "storage.powerNote": "Stops most motion and images so Parley uses less battery.", // en
  "storage.powerAutoNote": "Turns on by itself while the battery is below {percent} and not charging.", // en
  "storage.powerAutoNow": "On now: the battery is at {percent}.", // en
  "storage.powerAutoUnknown": "This browser doesn’t say how charged the battery is, so Automatic stays off here.", // en
  "section.chatBackup": "Chat backup", // en
  "chatBackup.row": "Chat backup", // en
  "chatBackup.rowOff": "Off", // en
  "chatBackup.rowLast": "Last backup: {when}", // en
  "chatBackup.rowNone": "On, the first backup hasn’t finished", // en
  "chatBackup.offTitle": "Back up your chats", // en
  "chatBackup.offBody": "Get your messages back if you lose or change your phone, with no other device needed. Only your recovery key or passkey can open the backup. Parley can’t.", // en
  "chatBackup.turnOn": "Turn on backup", // en
  "chatBackup.onTitle": "Your chats are backed up", // en
  "chatBackup.noneYetTitle": "Backup is on", // en
  "chatBackup.noneYet": "The first backup hasn’t finished yet.", // en
  "chatBackup.lastBackup": "Last backup", // en
  "chatBackup.size": "Size", // en
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Made on this device", // en
  "chatBackup.madeOn": "Made on {device}", // en
  "chatBackup.otherDevice": "{device} makes your backups. Back up now to make them on this device instead.", // en
  "chatBackup.deviceGone": "The device that made your backups has signed out. Back up now to carry on from this device.", // en
  "chatBackup.olderOnServer": "Parley’s server lists an older backup than the last one this device made, so a new one is due now.", // en
  "chatBackup.backUpNow": "Back up now", // en
  "chatBackup.preparing": "Sealing your messages…", // en
  "chatBackup.backingUp": "Backing up… {percent}", // en
  "chatBackup.sent": "{size} sent, end-to-end encrypted", // en
  "chatBackup.finishing": "Finishing…", // en
  "chatBackup.doneToast": "Your chats are backed up.", // en
  "chatBackup.settings": "Back up", // en
  "chatBackup.frequency": "Back up automatically", // en
  "chatBackup.daily": "Daily", // en
  "chatBackup.dailySub": "Once a day, while Parley is open", // en
  "chatBackup.weekly": "Weekly", // en
  "chatBackup.weeklySub": "Once a week, while Parley is open", // en
  "chatBackup.monthly": "Monthly", // en
  "chatBackup.monthlySub": "Once a month, while Parley is open", // en
  "chatBackup.off": "Off", // en
  "chatBackup.offSub": "Only when you tap Back up now", // en
  "chatBackup.videos": "Include videos", // en
  "chatBackup.videosOn": "Videos play on a new phone", // en
  "chatBackup.videosOff": "Videos stay locked on a new phone", // en
  "chatBackup.wifi": "Back up on Wi-Fi only", // en
  "chatBackup.wifiOn": "Automatic backups wait for Wi-Fi", // en
  "chatBackup.wifiOff": "Automatic backups use mobile data too", // en
  "chatBackup.settingsNote": "A backup holds your messages’ text and the keys to your photos, videos and documents. The files themselves stay on Parley’s server, sealed, so a backup stays small.", // en
  "chatBackup.protection": "End-to-end encryption", // en
  "chatBackup.byKey": "Protected with a recovery key", // en
  "chatBackup.byKeySub": "Your 64-digit key opens it", // en
  "chatBackup.byPasskey": "Protected with a passkey", // en
  "chatBackup.byPasskeySub": "Your fingerprint, face or screen lock opens it", // en
  "chatBackup.protectionNote": "Parley can’t open your backup or reset its key. Without your key or passkey, the backup can’t be restored.", // en
  "chatBackup.changeTitle": "Change protection", // en
  "chatBackup.changeKey": "Change recovery key", // en
  "chatBackup.changeKeySub": "Get a new key. The old one stops working.", // en
  "chatBackup.usePasskey": "Use a passkey instead", // en
  "chatBackup.usePasskeySub": "Unlock it with your fingerprint, face or screen lock", // en
  "chatBackup.useKey": "Use a recovery key instead", // en
  "chatBackup.useKeySub": "A 64-digit key that works on any phone", // en
  "chatBackup.changeNote": "Your backup is sealed again right away. The old protection stops working once that’s done.", // en
  "chatBackup.restoreRow": "Restore from backup", // en
  "chatBackup.restoreRowSub": "Bring back messages from your backup on this device", // en
  "chatBackup.fileGroup": "Backup file", // en
  "chatBackup.fileRow": "Backup file", // en
  "chatBackup.turnOff": "Turn off backup", // en
  "chatBackup.turnOffSub": "Deletes your backup from Parley’s server", // en
  "chatBackup.turnOffTitle": "Turn off chat backup?", // en
  "chatBackup.turnOffBody": "Your backup is deleted from Parley’s server now. The messages on your devices stay.", // en
  "chatBackup.turnOffAction": "Turn off", // en
  "chatBackup.turnedOff": "Chat backup is off. Your backup was deleted.", // en
  "chatBackup.protectTitle": "Protect your backup", // en
  "chatBackup.protectBody": "Choose what opens your backup. Parley can’t open it, and can’t reset it for you.", // en
  "chatBackup.passkeyOption": "Passkey", // en
  "chatBackup.passkeyOptionSub": "Your fingerprint, face or screen lock. Best when your passkeys move with you to a new phone.", // en
  "chatBackup.passkeyNo": "This browser can’t lock a backup with a passkey.", // en
  "chatBackup.keyOption": "64-digit recovery key", // en
  "chatBackup.keyOptionSub": "Write it down or keep it in a password manager. Works on any phone.", // en
  "chatBackup.recommended": "Recommended", // en
  "chatBackup.continue": "Continue", // en
  "chatBackup.keyTitle": "Your recovery key", // en
  "chatBackup.keyBody": "Write it down or save it somewhere safe, away from this phone. You’ll need it to restore your chats, and Parley can’t show it again.", // en
  "chatBackup.keyAria": "Recovery key, 16 groups of 4 digits", // en
  "chatBackup.copy": "Copy", // en
  "chatBackup.copied": "Key copied. Paste it somewhere safe.", // en
  "chatBackup.download": "Save as file", // en
  "chatBackup.saved": "I’ve saved it", // en
  "chatBackup.group": "Group {n}", // en
  "chatBackup.groupDigits": "Group {n}: {digits}", // en
  "chatBackup.confirmTitle": "Confirm your key", // en
  "chatBackup.confirmBody": "Type groups {a} and {b} of your recovery key, so you know you have it.", // en
  "chatBackup.confirmWrong": "That doesn’t match your key. Check those two groups and try again.", // en
  "chatBackup.showAgain": "Show key", // en
  "chatBackup.confirm": "Turn on backup", // en
  "chatBackup.confirmChange": "Use the new key", // en
  "chatBackup.passkeyWaiting": "Use your passkey to lock the backup…", // en
  "chatBackup.passkeyName": "Chat backup", // en
  "chatBackup.keyFileTitle": "Parley chat backup: recovery key for @{handle}", // en
  "chatBackup.keyFileNote": "Keep this somewhere safe, away from your phone. It opens your chat backup, and Parley can’t reset it.", // en
  "chatBackup.restoreTitle": "Restore your chats", // en
  "chatBackup.restoreFrom": "Backup from {when}", // en
  "chatBackup.restoreSize": "{size}, made on {device}", // en
  "chatBackup.restoreBody": "Enter the recovery key you saved when you turned on backup.", // en
  "chatBackup.restorePasskeyBody": "This backup is locked with a passkey. Use it to restore your chats.", // en
  "chatBackup.keyLabel": "Recovery key", // en
  "chatBackup.keyPlaceholder": "64 digits", // en
  "chatBackup.keyCount": "{count} of 64 digits", // en
  "chatBackup.restore": "Restore", // en
  "chatBackup.restorePasskey": "Restore with passkey", // en
  "chatBackup.notNow": "Not now", // en
  "chatBackup.checking": "Checking your key…", // en
  "chatBackup.downloading": "{got} of {total}", // en
  "chatBackup.restoring": "Restoring… {percent}", // en
  "chatBackup.restoredTitle": "Chats restored", // en
  "chatBackup.restored_one": "{count} message came back from your backup.", // en
  "chatBackup.restored_other": "{count} messages came back from your backup.", // en
  "chatBackup.restoredNone": "Everything in your backup was already on this device.", // en
  "chatBackup.restoredNote": "A message that arrived after {when} shows “Waiting for this message” until you tap Ask again, so the sender’s phone sends it again.", // en
  "chatBackup.close": "Done", // en
  "chatBackup.unlockTitle": "Back up from this device", // en
  "chatBackup.unlockBody": "Enter your recovery key once, so this device can make your backups.", // en
  "chatBackup.unlockPasskeyBody": "Use your passkey once, so this device can make your backups.", // en
  "chatBackup.unlock": "Continue", // en
  "chatBackup.unlockPasskey": "Use passkey", // en
  "chatBackup.offerOther": "You can also approve this device on a phone or computer that’s signed in.", // en
  "import.auto": "Each chat in the file comes in at once. Parley finds your name in each one.", // en
  "import.source.whatsapp": "Pick the .zip or .txt you exported", // en
  "import.source.telegram": "Pick the result.json you exported", // en
  "chatBackup.downloaded": "Downloaded", // en
  "chats.callLogKeep": "Keep until deleted", // en
  "chats.callLogKeepSub": "Calls stay until you delete them.", // en
  "chats.callLogDay": "1 day", // en
  "chats.callLogDaySub": "Calls are deleted after a day.", // en
  "chats.callLogWeek": "1 week", // en
  "chats.callLogWeekSub": "Calls are deleted after a week.", // en
  "chats.callLogQuarter": "3 months", // en
  "chats.callLogQuarterSub": "Calls are deleted after three months.", // en
  "data.downloadAction": "Download", // en
  "data.started": "Download started", // en
  "data.preparing": "നിങ്ങളുടെ ഡൗൺലോഡ് തയ്യാറാക്കുന്നു",
  "notify.status": "Status", // en
  "notify.statusSub": "Alerts when someone mentions you in a status update", // en
  "notify.outgoingSound": "Sound for outgoing messages", // en
  "notify.outgoingSoundSub": "Plays the chat’s tone when you send a message", // en
  "security.title": "Security", // en
  "security.notify": "Security notifications", // en
  "appearance.themeAuto": "Automatic", // en
  "appearance.themeNote": "Automatic follows your phone’s light or dark setting.", // en
  "security.notifyOn": "Get an alert on your other devices when your account signs in somewhere new.", // en
  "security.alertTitle": "New sign-in to your account", // en
  "security.alertBody": "{device}. If this wasn’t you, sign it out in Settings → Linked devices.", // en
  "strict.group": "Strict mode", // en
  "strict.title": "Strict mode", // en
  "strict.sub": "The tightest privacy and security, in one switch", // en
  "strict.onSub": "On. Only your contacts can reach you.", // en
  "strict.offNote": "For anyone who may be targeted: journalists, activists, public figures, or someone being harassed.", // en
  "strict.onNote": "The settings it changed are held while it’s on. Turning it off puts them back as they were.", // en
  "strict.held": "Strict mode sets this. Turn it off to change it.", // en
  "strict.heldShort": "Off while strict mode is on", // en
  "strict.askTitle": "Turn on strict mode?", // en
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:", // en
  "strict.lineMessages": "Only your contacts can start a chat with you", // en
  "strict.lineProfile": "Only your contacts see your last seen, photo and about", // en
  "strict.lineGroups": "Only your contacts can add you to groups", // en
  "strict.lineCalls": "Calls from people not in your contacts don’t ring", // en
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address", // en
  "strict.lineLinks": "No link previews, so no page is opened for a link", // en
  "strict.lineAlerts": "Security notifications stay on", // en
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.", // en
  "strict.turnOn": "Turn on", // en
  "strict.turnedOn": "Strict mode is on", // en
  "strict.turnedOff": "Strict mode is off. Your settings are back as they were.", // en
};

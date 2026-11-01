import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ga: Translation<typeof en> = {
  "appLock.biometric": "Díghlasáil le méarloirg nó aghaidh",
  "appLock.useBiometric": "Úsáid méarloirg nó aghaidh",
  "appLock.biometricReason": "Díghlasáil Parley",
  "import.media.clear": "Glan na meáin",
  "import.media.clearTitle": "An scriosfaidh tú meáin ó do gach gléas?",
  "import.media.clearText": "Bainfear na pictiúir, na físeáin agus na comhaid sa comhrá seo ó do gach gléas. Fanfaidh na teachtaireachtaí.",
  "import.media.clearConfirm": "Glan na meáin",
  "import.media.cleared": "Meáin scriosta",
  "import.contacts.title": "Teagmhálacha ó chomhad",
  "import.contacts.text": "Úsáid comhad teagmhálacha (.vcf) ó do ghuthán, iCloud nó Google Contacts.",
  "import.contacts.choose": "Roghnaigh comhad teagmhálacha",
  "import.contacts.count_one": "{count} teagmháil le huimhir",
  "import.contacts.count_two": "{count} theagmháil le huimhir",
  "import.contacts.count_few": "{count} teagmhálacha le huimhir",
  "import.contacts.count_many": "{count} dteagmhálacha le huimhir",
  "import.contacts.count_other": "{count} teagmháil le huimhir",
  "import.contacts.find": "Aimsigh ar Parley",
  "import.contacts.error": "Níl aon teagmháil le huimhir sa chomhad seo.",
  "import.row.title": "Iompórtáil comhráite",
  "import.row.sub": "Tabhair comhráite isteach ó WhatsApp nó Telegram",
  "import.title": "Comhráite iompórtáilte",
  "import.empty.title": "Níl comhráite iompórtáilte ar bith ann",
  "import.empty.text": "Tá na comhráite a iompórtálann tú criptithe ó cheann go ceann. Taispeánann siad ar do gach gléas iad, agus ní féidir le Parley iad a léamh.",
  "import.count_one": "{count} teachtaireacht",
  "import.count_other": "{count} teachtaireacht",
  "import.files_one": "{count} comhad",
  "import.files_other": "{count} comhad",
  "import.choose": "Roghnaigh comhad",
  "import.another": "Roghnaigh comhad eile",
  "import.reading": "Comhad á léamh…",
  "import.review.title": "Roghnaigh cad atá le hiompórtáil",
  "import.review.text": "Marcáil na comhráite le hiompórtáil. Ansin roghnaigh d'ainm i ngach ceann acu.",
  "import.review.me": "Cé acu is tusa?",
  "import.review.notSure": "Níl mé cinnte",
  "import.review.import_one": "Iompórtáil {count} comhrá",
  "import.review.import_other": "Iompórtáil {count} comhrá",
  "import.review.none": "Roghnaigh comhrá",
  "import.saving": "Ag iompórtáil… {done} as {total}",
  "import.done.title": "Comhráite iompórtáilte",
  "import.done.text": "Tá siad anseo anois, agus sroicheann siad do ghléasanna eile mar a shioncronaítear iad.",
  "import.missing_one": "Ní raibh {count} comhad san easpórtáil, mar sin ní féidir é a thaispeáint.",
  "import.missing_other": "Ní raibh {count} comhad san easpórtáil, mar sin ní féidir iad a thaispeáint.",
  "import.error.notExport": "Ní easpórtáil ó WhatsApp nó Telegram é seo.",
  "import.error.read": "Níorbh fhéidir le Parley an comhad sin a léamh.",
  "import.viewer.note": "Criptithe ó cheann go ceann. Ní féidir le Parley na comhráite seo a léamh, agus taispeántar iad ar do gach gléas.",
  "import.syncing": "Ag seoladh chuig do ghléasanna eile…",
  "import.media.missing": "Níl san easpórtáil",
  "import.media.open": "Oscail",
  "import.remove": "Bain an comhrá",
  "import.remove.title": "An bhfuil fonn ort an comhrá seo a bhaint?",
  "import.remove.text": "Baintear as an nGléas seo iad agus as do ghléasanna eile. Ní athraítear do chomhad easpórtála.",
  "import.remove.confirm": "Bain",
  "import.how.title": "Conas easpórtáil",
  "import.how.whatsapp": "In WhatsApp, oscail an comhrá agus roghnaigh Easpórtáil an comhrá. Roghnaigh Cuir meáin san áireamh chun grianghraif agus nótaí gutha a thabhairt isteach, agus sábháil an comhad ansin.",
  "import.how.telegram": "I Telegram Desktop, roghnaigh Easpórtáil stair an chomhrá agus roghnaigh JSON. Roghnaigh an comhad sin anseo ansin.",
  "chats.showUpdates": "Taispeáin nuashonruithe",
  "chats.showUpdatesOn": "Léirítear nuashonruithe i do liosta comhrá",
  "chats.showUpdatesOff": "Tá nuashonruithe i bhfolach ó do liosta comhrá",
  "notify.testAlert": "Seol foláireamh tástála",
  "notify.testAlertSub": "Seolann sé ceann chuig gach ceann de do ghléasanna",
  "notify.testAlertOff": "Cas ar na foláirimh thuas ar dtús",
  "notify.testAlertSend": "Seol",
  "notify.testSent": "Seoladh an foláireamh tástála. Ba cheart go mbainfeadh sé amach i gceann cúpla soicind.",
  "notify.testNone": "Níl aon gléas socraithe le haghaidh foláireamh go fóill.",
  "notify.testBody": "Tá na foláirimh ag obair ar an ngléas seo.",
  "privacy.messagesQuestion": "Cé is féidir teachtaireachtaí a sheoladh chugat",
  "privacy.messagesNote": "Someone who can’t message you is told when they try to start a chat.", // en
  "privacy.noMessagesSub": "Ní féidir le duine ar bith comhrá a thosú leat",
  "backup.sub": "Coinnigh do theachtaireachtaí i gcomhad nach oscailtear ach lena bhfrása pasfhocail",
  "backup.saveTitle": "Sábháil cúltaca",
  "backup.saveBody": "Scríobhann Parley na teachtaireachtaí a léigh an brabhsálaí seo isteach i gcomhad amháin, agus criptíonn sé le do fhrása pasfhocail é. Ní choinníonn Parley an comhad. Má chailleann tú an frása pasfhocail, ní féidir an cúltaca a oscailt.",
  "backup.passphrase": "Frása pasfhocail",
  "backup.again": "Scríobh arís é",
  "backup.save": "Sábháil an cúltaca",
  "backup.saving": "Ag déanamh an chúltaca…",
  "backup.saved_one": "Sábháladh cúltaca de {count} teachtaireacht.",
  "backup.saved_two": "Sábháladh cúltaca de {count} theachtaireacht.",
  "backup.saved_few": "Sábháladh cúltaca de {count} theachtaireacht.",
  "backup.saved_many": "Sábháladh cúltaca de {count} dteachtaireacht.",
  "backup.saved_other": "Sábháladh cúltaca de {count} teachtaireacht.",
  "backup.restoreTitle": "Athchóirigh cúltaca",
  "backup.restoreBody": "Roghnaigh comhad cúltaca agus cuir isteach a fhrása pasfhocail. Filleann na teachtaireachtaí ar an mbrabhsálaí seo, agus athlódálfar an leathanach.",
  "backup.file": "Comhad cúltaca",
  "backup.restore": "Athchóirigh",
  "backup.restoring": "Ag athchóiriú…",
  "backup.restored_one": "Athchóiríodh {count} teachtaireacht. Ag athlódáil…",
  "backup.restored_two": "Athchóiríodh {count} theachtaireacht. Ag athlódáil…",
  "backup.restored_few": "Athchóiríodh {count} theachtaireacht. Ag athlódáil…",
  "backup.restored_many": "Athchóiríodh {count} dteachtaireacht. Ag athlódáil…",
  "backup.restored_other": "Athchóiríodh {count} teachtaireacht. Ag athlódáil…",
  back: "Ar ais chuig na socruithe",
  title: "Socruithe",
  "section.account": "Cuntas",
  "section.privacy": "Príobháideacht",
  "section.devices": "Gléasanna nasctha",
  "section.chats": "Comhráite",
  "section.notifications": "Fógraí",
  "section.appearance": "Appearance preferences", // en
  "section.accessibility": "Inrochtaineacht",
  "section.storage": "Do chuid sonraí",
  "section.help": "Cabhair agus faoi",
  "section.notFound": "Níor aimsíodh",
  "section.missing": "Níl an leathanach socruithe sin ann.",
  "appearance.theme": "Téama",
  "appearance.themeLight": "Soiléir",
  "appearance.themeDark": "Dorcha",
  "appearance.languageHint": "Athraíonn roghchláir agus lipéid láithreach. Fanann teachtaireachtaí sa teanga inar scríobhadh iad.",
  "home.aboutEmpty": "Cuir líne fút féin leis",
  "home.accountSub": "Grianghraf, ainm, ainm úsáideora, fón, pasfhocal, do chuid sonraí",
  "home.privacySub": "Feicthe ar deireadh, grianghraf, faoi, grúpaí, stádas, admhálacha léite, daoine blocáilte",
  "home.devicesSub": "Cá bhfuil tú logáilte isteach, nasc gléas nua",
  "home.chatsSub": "Comhráite nua, cartlann, meáin, comhráite faoi ghlas",
  "home.notificationsSub": "Teachtaireachtaí, grúpaí, glaonna, fuaim teachtaireachta",
  "home.accessibilitySub": "Gluaiseacht, méid téacs, codarsnacht",
  "home.helpSub": "Ceisteanna, aicearraí méarchláir, cad nach ndéanann Parley fós",
  "home.signOut": "Logáil amach",
  "home.signingOut": "Ag logáil amach…",
  "home.signOutTitle": "An logálfaidh tú amach as Parley?",
  "home.signOutBody": "Déanfaidh an brabhsálaí seo dearmad ar do chomhráite agus do eochracha. Is féidir leat logáil isteach arís am ar bith.",
  "home.signOutAction": "Logáil amach",
  "home.signedInAs": "Logáilte isteach mar {handle}",
  "account.photoUpdated": "Nuashonraíodh grianghraf na próifíle",
  "account.photoRemoved": "Baineadh grianghraf na próifíle",
  "account.name": "Ainm",
  "account.about": "Faoi",
  "account.saveProfile": "Sábháil an phróifíl",
  "account.profileSaved": "Sábháladh an phróifíl",
  "account.saving": "Ag sábháil…",
  "profile.editName": "Cuir ainm in eagar",
  "profile.editAbout": "Cuir an líne faoi in eagar",
  "profile.addAbout": "Cuir líne fút féin leis",
  "profile.hint": "Tapáil d’ainm, do líne nó do mheirge chun é a athrú.",
  "profile.bannerUpdated": "Nuashonraíodh an meirge",
  "profile.bannerRemoved": "Baineadh an meirge",
  "bump.open": "Buail chun roinnt",
  "bump.title": "Buail chun roinnt",
  "bump.listenTitle": "Cuir na fóin le chéile",
  "bump.timeout": "Ní raibh fón ar bith in aice go leor",
  "bump.again": "Bain triail eile as",
  "bump.noSound": "Ní féidir leis an mbrabhsálaí seo a roinnt trí fhuaim",
  "bump.micOff": "Ceadaigh an micreafón do Parley chun bualadh",
  "bump.save": "Sábháil an teagmháil",
  "bump.notNow": "Ní anois",
  "bump.saved": "Sábháladh i do theagmhálacha",
  "username.title": "Ainm úsáideora",
  "username.changed": "Is é {handle} anois d’ainm úsáideora",
  "username.wait": "D’athraigh tú d’ainm úsáideora le déanaí. Is féidir leat é a athrú arís ar {date}.",
  "username.invalid": "Úsáid 3 go 24 litir bheag, uimhir, ponc nó íoslíne.",
  "username.rules": "3 go 24 litir bheag, uimhir, ponc nó íoslíne. Is féidir leat é a athrú uair amháin gach 14 lá.",
  "username.change": "Athraigh an t-ainm úsáideora",
  "phone.title": "Uimhir fóin",
  "phone.placeholder": "Roghnach, m.sh. +61 400 000 000",
  "phone.hint": "Is féidir le daoine tú a aimsiú de réir uimhreach nuair a chuardaíonn siad ar Parley. Ní thaispeántar d’uimhir do dhuine ar bith i dtorthaí cuardaigh riamh.",
  "phone.save": "Sábháil an uimhir",
  "phone.saved": "Sábháladh an uimhir fóin",
  "phone.removed": "Baineadh an uimhir fóin",
  "password.title": "Pasfhocal",
  "password.mismatch": "Ní mheaitseálann na pasfhocail nua.",
  "password.changed": "Athraíodh an pasfhocal. Logáladh amach as gléasanna eile.",
  "password.current": "An pasfhocal reatha",
  "password.newPlaceholder": "Pasfhocal nua ({min} gcarachtar nó níos mó)",
  "password.new": "Pasfhocal nua",
  "password.againPlaceholder": "Scríobh an pasfhocal nua arís",
  "password.confirm": "Dearbhaigh an pasfhocal nua",
  "password.changing": "Ag athrú…",
  "password.change": "Athraigh an pasfhocal",
  "twoStep.title": "Fíorú dhá chéim",
  "passkeys.title": "Eochracha pasfhocail",
  "passkeys.intro": "Logáil isteach le do mhéarlorg, d’aghaidh nó glas an scáileáin in ionad do phasfhocail.",
  "passkeys.none": "Níl aon eochair phasfhocail ann go fóill.",
  "passkeys.addedOn": "Cuireadh leis {date}",
  "passkeys.lastUsed": "Úsáideadh go deireanach {date}",
  "passkeys.neverUsed": "Níor úsáideadh fós",
  "passkeys.namePlaceholder": "Ainmnigh an eochair seo",
  "passkeys.add": "Cuir eochair phasfhocail leis",
  "passkeys.remove": "Bain",
  "passkeys.removeTitle": "An mbainfidh tú an eochair phasfhocail seo?",
  "passkeys.removeText": "Ní bheidh tú in ann logáil isteach léi a thuilleadh.",
  "passkeys.removed": "Baineadh an eochair phasfhocail",
  "passkeys.added": "Cuireadh an eochair phasfhocail leis",
  "passkeys.unsupported": "Ní féidir leis an mbrabhsálaí seo eochracha pasfhocail a úsáid.",
  "passkeys.defaultName": "Eochair phasfhocail",
  "twoStep.turnedOn": "Tá fíorú dhá chéim ar siúl",
  "twoStep.turnedOff": "Tá fíorú dhá chéim as",
  "twoStep.checking": "Ag seiceáil…",
  "twoStep.onText": "Ar siúl. Teastaíonn cód ó d’aip fíoraithe chun logáil isteach.",
  "twoStep.yourPassword": "Do phasfhocal",
  "twoStep.passwordLabel": "Pasfhocal chun dhá chéim a mhúchadh",
  "twoStep.turnOff": "Múch as",
  "twoStep.turnOffButton": "Múch as dhá chéim",
  "twoStep.setupText": "Add this key to an authenticator app, then enter the six-digit code it shows.", // en
  "twoStep.copyKey": "Cóipeáil eochair an tsocraithe",
  "twoStep.keyCopied": "Cóipeadh eochair an tsocraithe",
  "twoStep.codePlaceholder": "Cód 6 uimhir",
  "twoStep.codeLabel": "Cód ó d’aip",
  "twoStep.turnOn": "Cas air",
  "twoStep.offText": "As. Cuir céim eile leis chun logáil isteach ó ghléas nua.",
  "twoStep.setUp": "Socraigh",
  "recovery.title": "Cód athshlánaithe",
  "recovery.created": "Cruthaíodh cód athshlánaithe nua. Ní oibríonn an sean-chód a thuilleadh.",
  "recovery.text": "Úsáid an cód seo lena ainm úsáideora chun pasfhocal dearmadta a athshocrú. Má chruthaíonn tú cód nua, stopann an sean-cód ag obair.",
  "recovery.passwordLabel": "Pasfhocal chun cód athshlánaithe nua a chruthú",
  "recovery.createCode": "Cruthaigh cód nua",
  "recovery.createNew": "Cruthaigh cód athshlánaithe nua",
  "recovery.sheetTitle": "Do chód athshlánaithe nua",
  "recovery.sheetText": "Scríobh síos é agus coinnigh in áit shábháilte é. Ní thaispeánfar arís é.",
  "recovery.saved": "Shábháil mé é",
  "data.download": "Íoslódáil mo chuid sonraí",
  "data.downloadSub": "ZIP de do chomhráite, do ghlaonna, do stádais, do shocruithe agus do mheáin",
  "deleteAccount.row": "Scrios an cuntas",
  "deleteAccount.rowSub": "Baintear do phróifíl, na comhráite a thosaigh tú agus do chuid sonraí",
  "deleteAccount.title": "An scriosfaidh tú do chuntas?",
  "deleteAccount.body": "Ní féidir é seo a chealú. Fágann tú gach grúpa, baintear do theachtaireachtaí ó do chomhráite, agus feiceann do theagmhálacha “Cuntas scriosta” san áit a raibh tú.",
  "deleteAccount.name": "Cuntas scriosta",
  "deleteAccount.passwordLabel": "Pasfhocal chun an cuntas a scriosadh",
  "deleteAccount.keep": "Coinnigh an cuntas",
  "deleteAccount.deleting": "Ag scriosadh…",
  "visibility.everyone": "Gach duine",
  "visibility.contacts": "Mo theagmhálacha",
  "visibility.nobody": "Gan duine",
  "privacy.lastSeen": "Feicthe ar deireadh ar líne",
  "privacy.lastSeenQuestion": "Cé is féidir a fheiceann cathain a bhí tú ar líne go deireanach",
  "privacy.lastSeenNote": "Choosing Nobody also hides other people’s last-seen times from you.", // en
  "privacy.photo": "Grianghraf na próifíle",
  "privacy.photoQuestion": "Cé is féidir a fheiceann do ghrianghraf próifíle",
  "privacy.about": "Faoi",
  "privacy.aboutQuestion": "Cé is féidir a fheiceann do líne faoi",
  "privacy.groups": "Grúpaí",
  "privacy.groupsQuestion": "Cé is féidir leis tú a chur le grúpaí",
  "privacy.groupsNote": "Anyone who can’t add you can send you a link to join instead.", // en
  "privacy.calls": "Glaonna",
  "privacy.silenceCalls": "Ciúnaigh glaonna ó dhaoine anaithnide",
  "privacy.silenceCallsSub": "They don’t ring and show as missed calls.", // en
  "privacy.messages": "Teachtaireachtaí",
  "privacy.readReceipts": "Admhálacha léite",
  "privacy.readReceiptsSub": "Ticí gorma nuair a léann tú teachtaireacht",
  "privacy.typing": "Táscaire scríbhneoireachta",
  "privacy.typingSub": "Lig do dhaoine a fheiceann nuair a bhíonn tú ag scríobh",
  "privacy.blocked": "Blocáilte ({count})",
  "privacy.noneBlocked": "Níl duine ar bith blocáilte",
  "privacy.unknownPerson": "Duine anaithnid",
  "privacy.unblocked": "Bainte an bac de",
  "devices.title": "Úsáid Parley ar bhrabhsálaí eile",
  "devices.text": "Taispeáin cód anseo, scan nó scríobh é ansiúd, agus ceadaigh é. Ní theastaíonn pasfhocal ón mbrabhsálaí nua.",
  "devices.signedIn": "Logáilte isteach",
  "devices.thisDevice": "{device} · an gléas seo",
  "devices.activeNow": "Gníomhach anois · ó {since}",
  "devices.lastActive": "Gníomhach go deireanach {when} · ó {since}",
  "devices.signOut": "Logáil amach {device}",
  "devices.signedOut": "Logáladh amach as an ngléas sin",
  "devices.othersTitle": "An logálfaidh tú amach as gléasanna eile?",
  "devices.othersBody": "Gach áit seachas an gléas seo, beidh ort logáil isteach arís.",
  "devices.othersAction": "Logáil amach as na cinn eile",
  "devices.othersDone": "Logáladh amach as gléasanna eile",
  "devices.signOutAll": "Logáil amach as gach gléas eile",
  "devices.label": "{browser} ar {os}",
  "devices.browser": "Brabhsálaí",
  "devices.unknownOs": "Gléas anaithnid",
  "timer.off": "As",
  "timer.offSub": "Fanann teachtaireachtaí go scriosann duine iad",
  "timer.24h": "24 uair an chloig",
  "timer.24hSub": "Imíonn teachtaireachtaí tar éis lae",
  "timer.7d": "7 lá",
  "timer.7dSub": "Imíonn teachtaireachtaí tar éis seachtaine",
  "timer.90d": "90 lá",
  "timer.90dSub": "Imíonn teachtaireachtaí tar éis trí mhí",
  "chats.display": "Taispeáint",
  "chats.enterSends": "Seolann Enter",
  "chats.enterSendsSub": "Ar dheasc: seolann Enter, cuireann Shift+Enter líne leis",
  "chats.listOpensOn": "Liosta na gcomhrá osclaíonn ar",
  "chats.newChats": "Comhráite nua",
  "chats.timer": "Teachtaireachtaí a imíonn de réir réamhshocraithe",
  "chats.timerOffSub": "As. Coinníonn comhráite nua a dteachtaireachtaí",
  "chats.timerOn": "Tosaíonn comhráite nua le {length}",
  "chats.timerOff": "Coinníonn comhráite nua a dteachtaireachtaí",
  "chats.timerNote": "Each chat can change its own timer from its info screen.", // en
  "chats.archive": "Cartlann",
  "chats.keepArchived": "Coinnigh comhráite cartlannaithe",
  "chats.keepArchivedOn": "Ní dhíchartlannaíonn teachtaireachtaí nua iad",
  "chats.keepArchivedOff": "Filleann teachtaireachtaí nua ar ais iad",
  "chats.links": "Naisc",
  "chats.linkPreviews": "Réamhamharc naisc",
  "chats.linkPreviewsOn": "Cártaí le haghaidh naisc ghréasáin sa chomhrá",
  "chats.linkPreviewsOff": "Gan chártaí, agus gan aon rud a fháil le haghaidh naisc a sheolann tú",
  "chats.voiceTranscripts": "Tras-scríbhinní teachtaireachtaí gutha",
  "chats.voiceTranscriptsOn": "Faigheann teachtaireachtaí gutha leagan scríofa, seolta leo.",
  "chats.voiceTranscriptsOff": "Seoltar teachtaireachtaí gutha gan leagan scríofa.",
  "chats.voiceTranscriptsNote": "Chrome and Edge send the audio to their speech service. Other browsers send no text.", // en
  "chats.linkPreviewsNote": "Parley’s server fetches each link once to make its card.", // en
  "chats.history": "Stair",
  "chats.clearAll": "Glan na comhráite go léir",
  "chats.clearAllSub": "Folmhaíonn gach comhrá. Fanann na comhráite i do liosta.",
  "chats.clearAllTitle": "An nglanfaidh tú na comhráite go léir?",
  "chats.clearAllBody": "Baintear gach teachtaireacht ó do chomhráite. Fanann grúpaí agus teagmhálacha.",
  "chats.clearAllAction": "Glan gach ceann",
  "chats.cleared": "Glanadh na comhráite go léir",
  "locked.count_one": "{count} comhrá, oscailte lena PIN",
  "locked.count_two": "{count} chomhrá, oscailte lena PIN",
  "locked.count_few": "{count} chomhrá, oscailte lena PIN",
  "locked.count_many": "{count} gcomhrá, oscailte lena PIN",
  "locked.count_other": "{count} comhrá, oscailte lena PIN",
  "locked.none": "Níl aon cheann faoi ghlas faoi láthair",
  "locked.start": "Glasáil comhrá ón scáileán eolais chun tosú",
  "locked.show": "Taispeáin sa liosta comhrá",
  "locked.showOn": "Líne ag barr Chomhráite",
  "locked.showOff": "Oscail iad as seo amháin",
  "locked.showLabel": "Taispeáin comhráite faoi ghlas sa liosta comhrá",
  "locked.changePin": "Athraigh an PIN",
  "locked.changePinSub": "An PIN a oscalann gach comhrá faoi ghlas",
  "locked.turnOff": "Múch glas an chomhrá",
  "locked.turnOffSub": "Díghlasálann gach comhrá agus déanann dearmad ar an PIN",
  "locked.currentPin": "Cuir isteach do PIN reatha",
  "locked.currentPinHint": "An ceann a úsáideann tú chun comhráite faoi ghlas a oscailt.",
  "locked.newPin": "Roghnaigh PIN nua",
  "locked.newPinHint": "4 go 6 digit.",
  "locked.newPinAgain": "Scríobh an PIN nua arís",
  "locked.pinChanged": "Athraíodh an PIN",
  "locked.turnOffHint": "Filleann gach comhrá faoi ghlas ar Chomhráite, agus déantar dearmad ar an PIN.",
  "locked.turnedOff": "Tá glas an chomhrá as. Tá comhráite faoi ghlas ar ais i gComhráite.",
  "notify.desktopOn": "Tá fógraí deisce ar siúl",
  "notify.stayOff": "Fanann fógraí as",
  "notify.pushOn": "Tá fógraí ar siúl don bhrabhsálaí seo",
  "notify.pushOff": "Tá fógraí as don bhrabhsálaí seo",
  "notify.closedOn": "Ar siúl don bhrabhsálaí seo, fiú nuair a bhíonn Parley dúnta",
  "notify.closedOff": "Faigh teachtaireachtaí agus glaonna ar an mbrabhsálaí seo nuair a bhíonn Parley dúnta",
  "notify.blocked": "Blocáilte i socruithe suímh do bhrabhsálaí",
  "notify.closedUnsupported": "Ní féidir leis an mbrabhsálaí seo fógraí a thaispeáint nuair a bhíonn Parley dúnta",
  "notify.messages": "Teachtaireachtaí",
  "notify.messagesSub": "Teachtaireachtaí nua i gcomhráite duine le duine",
  "notify.groups": "Grúpaí",
  "notify.groupsSub": "Teachtaireachtaí nua i ngrúpaí agus i bhfógairtí",
  "notify.calls": "Glaonna",
  "notify.callsSub": "Glaonna gutha agus físe isteach",
  "notify.previews": "Taispeáin réamhamhairc",
  "notify.previewsSub": "Show the text of new messages in the alert", // en
  "notify.sounds": "Fuaimeanna",
  "notify.soundsSub": "Fuaim le gach fógra",
  "notify.permGranted": "Ar siúl nuair a bhíonn Parley oscailte i gcluaisín eile",
  "notify.permUnsupported": "Ní thacaítear leis sa bhrabhsálaí seo",
  "notify.permDefault": "Ceadaigh fógraí a thaispeáint nuair a bhíonn tú in áit eile",
  "notify.desktop": "Fógraí deisce",
  "notify.allow": "Ceadaigh",
  "notify.on": "Ar siúl",
  "notify.off": "As",
  "notify.closed": "Fógraí nuair a bhíonn Parley dúnta",
  "notify.sendFor": "Seol fógraí chugam le haghaidh",
  "notify.tone": "Fuaim teachtaireachta",
  "notify.play": "Seinn {tone}",
  "notify.toneOn": "Seinntear nuair a thagann teachtaireacht agus Parley oscailte, mura bhfuil an comhrá sin ar an scáileán nó ciúnaithe.",
  "notify.toneOff": "Tá fuaimeanna as, mar sin tagann teachtaireachtaí go ciúin. Cas Fuaimeanna air thuas chun an fhuaim seo a chloisteáil.",
  "notify.footer": "Taispeánann fógraí deisce agus Parley oscailte i gcluaisín cúlra. Socraítear fógraí nuair a bhíonn Parley dúnta de réir brabhsálaí. Ar iPhone agus iPad, cuir Parley le do Scáileán Baile ar dtús, ansin cas orthu ansin.",
  "tone.glass": "Gloine",
  "tone.glassHint": "Dhá thap gheal",
  "tone.pop": "Pop",
  "tone.popHint": "Cling tapa ag ardú",
  "tone.chime": "Cloigín",
  "tone.chimeHint": "Trí nóta ag ardú",
  "tone.drop": "Braon",
  "tone.dropHint": "Braon uisce ag titim",
  "tone.silent": "Silent", // en
  "tone.silentHint": "No sound", // en
  "storage.saved": "Sábháilte ar do chuntas",
  "storage.chats": "Comhráite",
  "storage.texts": "Teachtaireachtaí téacs",
  "storage.media": "Grianghraif, nótaí gutha agus greamáin",
  "storage.documents": "Doiciméid",
  "storage.none": "Níl aon cheann",
  "storage.documentsValue": "{count} · {size}",
  "storage.statuses": "Stádais",
  "storage.statusesValue": "{mine} duit · {others} ó dhaoine eile",
  "storage.calls": "Iontrálacha logála glaonna",
  "storage.note": "Chats live on Parley’s server, so every device you sign in to shows them.", // en
  "a11y.motion": "Gluaiseacht agus codarsnacht",
  "a11y.reduceMotion": "Laghdaigh gluaiseacht",
  "a11y.reduceMotionSub": "Cas as an gcuid is mó de na beochanna",
  "a11y.highContrast": "Codarsnacht ard",
  "a11y.highContrastSub": "Teorainneacha agus téacs níos láidre",
  "a11y.textSize": "Méid téacs",
  "a11y.sizeDefault": "Réamhshocraithe",
  "a11y.sizeLarger": "Níos mó",
  "a11y.sizeLargest": "Is mó",
  "a11y.textNote": "Fásann an téacs ar fud na haipe.",
  "help.shortcutsSub": "Cuardach, comhrá nua, cartlann, seoladh",
  "help.questions": "Ceisteanna coitianta",
  "help.q1": "Conas a aimsím duine?",
  "help.a1": "Tapáil an cnaipe cumadóireachta i Comhráite agus cuardaigh de réir ainm, ainm úsáideora nó uimhir fóin. Ní thaispeántar duine ach má tá cuntas Parley acu.",
  "help.q2": "Conas a thosaím grúpa?",
  "help.a2": "Tapáil an cnaipe cumadóireachta, roghnaigh Grúpa nua, roghnaigh daoine, agus ansin tabhair ainm dó.",
  "help.q3": "Cad iad pobail?",
  "help.a3": "Bíonn cainéal fógairtí ag pobal nach bhfuil ach a riarthóirí ag postáil ann, agus aon ghrúpaí a thosaíonn a bhaill. Téigh isteach i gceann ó Phobail.",
  "help.q4": "Conas a oibríonn glaonna sceidealaithe?",
  "help.q5": "Conas a oibríonn glaonna grúpa?",
  "help.q6": "Conas a fholaím comhrá?",
  "help.a6": "Oscail a scáileán eolais agus cas glas an chomhrá air. Bogann sé go Comhráite faoi ghlas ag barr Chomhráite, a oscalann le do PIN.",
  "help.version": "Parley {version}",
  "home.pick": "Roghnaigh cuid chun a socruithe a fheiceáil agus a athrú.",
  "chats.theme": "Téama an chomhrá",
  "wallpaper.plain": "Simplí",
  "wallpaper.photo": "Do ghrianghraf",
  "wallpaper.upload": "Uaslódáil grianghraf",
  "wallpaper.change": "Athraigh an grianghraf",
  "wallpaper.uploading": "Ag uaslódáil grianghraif…",
  "wallpaper.photoSet": "Socraíodh an grianghraf mar théama comhrá",
  "wallpaper.photoRemoved": "Baineadh an grianghraf",
  "wallpaper.remove": "Bain an grianghraf",
  "privacy.seen": "Cad a fheiceann daoine eile",
  "privacy.seenNote": "My contacts are people you’ve chatted or called with.", // en
  "privacy.everyoneSub": "Duine ar bith ar Parley",
  "privacy.contactsSub": "Daoine a ndearna tú comhrá nó glao leo",
  "privacy.hiddenSub": "Folaithe ó gach duine",
  "privacy.noAddSub": "Ní féidir le duine ar bith tú a chur leis",
  "privacy.photoNote": "Feiceann daoine nach féidir leo do ghrianghraf do thionscnaimh.",
  "privacy.blockedTitle": "Blocáilte",
  "privacy.blockedNote": "Blocked people can’t message, call or see your profile.", // en
  "privacy.howToBlock": "Chun duine a bhlocáil, oscail a scáileán eolais comhrá.",
  "privacy.unblock": "Bain an bac de",
  "privacy.unblockName": "Bain an bac de {name}",
  "notify.style": "Stíl fógra",
  "notify.reactions": "Freagairtí",
  "notify.reactionsSub": "Nuair a fhreagraíonn duine do theachtaireacht",
  "chats.callLog": "Stair glaonna",
  "chats.callLogNote": "Older calls are deleted automatically.", // en
  "chats.callLogOff": "Coinnítear stair na nglaonna go dtí go scriostar í",
  "chats.callLogOn": "Scriostar loganna glaonna tar éis {length}",
  "chats.fullQuality": "Seol grianghraif ar cháilíocht iomlán",
  "chats.fullQualitySub": "Coinníonn grianghraif a méid agus a mionsonraí",
  "appLock.title": "Glas na haipe",
  "appLock.note": "Iarrann PIN chun Parley a oscailt ar an bhfeiste seo. Ní glas do ghutháin é. Coinnítear ar an bhfeiste seo amháin é, agus glasann sé an scáileán; fanann na comhráite mar atá siad.",
  "appLock.onSub": "Air. Iarrann Parley a PIN tar éis tú a bheith as láthair",
  "appLock.offSub": "As. Oscailtear Parley gan PIN",
  "appLock.setTitle": "Cas ar ghlas na haipe",
  "appLock.turnOn": "Cas air",
  "appLock.on": "Tá glas na haipe air",
  "appLock.off": "Tá glas na haipe as",
  "appLock.change": "Athraigh an PIN",
  "appLock.changeSub": "Roghnaigh PIN nua do ghlas na haipe",
  "appLock.changed": "Athraíodh PIN ghlas na haipe",
  "appLock.turnOff": "Cas as glas na haipe",
  "appLock.offHint": "Cuir isteach PIN ghlas na haipe chun é a chasadh as",
  "appLock.after": "Glasáil tar éis",
  "appLock.now": "Láithreach",
  "appLock.oneMinute": "1 nóiméad as láthair",
  "appLock.fiveMinutes": "5 nóiméad as láthair",
  "appLock.newPin": "PIN nua",
  "appLock.newPinHint": "4 go 6 uimhir",
  "appLock.again": "Cuir isteach arís é",
  "appLock.currentPin": "PIN reatha",
  "appLock.currentPinHint": "An PIN a úsáideann tú anois",
  "appLock.enter": "Cuir isteach do PIN",
  "appLock.lockedHint": "4 go 6 uimhir",
  "appLock.lockedTitle": "Tá Parley faoi ghlas",
  "appLock.lockedSub": "Cuir isteach PIN ghlas na haipe chun é a oscailt",
  "appLock.unlock": "Díghlasáil",
  "clockOff": "Tá clog do ghléis {minutes} nóiméad mícheart, mar sin d’fhéadfadh go mbeadh na hamanna ar do theachtaireachtaí mícheart. Cas ar an dáta agus an t-am uathoibríoch i socruithe do ghléis.",
  "home.invite": "Tabhair cuireadh do chara",
  "home.inviteSub": "Seol nasc Parley chuig duine éigin",
  "home.inviteText": "Bí linn ar Parley",
  "help.feedbackSub": "Inis don fhoireann cad a oibríonn agus cad nach n-oibríonn",
  "help.privacy": "Beartas príobháideachta",
  "help.privacySub": "Conas a láimhseálann Parley do chuid sonraí",
  "storage.sent": "Seolta",
  "storage.received": "Faighte",
  "storage.mediaSent": "Grianghrafanna, físeáin, nótaí gutha agus comhaid a seoladh",
  "storage.mediaReceived": "Grianghrafanna, físeáin, nótaí gutha agus comhaid a fuarthas",
  "storage.lessData": "Úsáid níos lú sonraí le haghaidh glaonna",
  "storage.lessDataOn": "Cáilíocht níos ísle, níos lú sonraí",
  "storage.lessDataOff": "Cáilíocht iomlán",
  "storage.lessDataNote": "Lowers call quality so calls use less mobile data.", // en
  "storage.usage": "Úsáid líonra",
  "storage.usageNote": "Counted since {date}. Calls aren’t included.", // en
  "storage.resetUsage": "Reset statistics", // en
  "privacy.protectIp": "Cosain an seoladh IP i nglaonna",
  "privacy.protectIpSub": "Calls go through Parley’s relay, so your IP address stays hidden.", // en
  "privacy.cameraEffects": "Ceadaigh éifeachtaí ceamara",
  "privacy.cameraEffectsSub": "Filters and backgrounds in video calls.", // en
  "privacy.callFiltering": "Glaonna ó dhaoine anaithnide",
  "privacy.callFilteringNote": "Calls from your contacts always ring.", // en
  "privacy.filterNever": "Buail mar is gnách",
  "privacy.filterNeverSub": "Buaileann glaonna ó dhuine ar bith ar féidir leo glaoch ort.",
  "privacy.filterAsk": "Fiafraigh cén fáth a bhfuil siad ag glaoch",
  "privacy.filterAskSub": "They say who they are and why they’re calling before it rings.", // en
  "help.setupSub": "D’ainm agus do ghrianghraf, comhráite le tabhairt isteach, agus fógraí",
  "help.a4": "Oscail Glaonna agus tapáil Sceidealaigh, nó tapáil Sceidealaigh in eolas duine. Roghnaigh cé, lá agus am. Cuireann Parley i gcuimhne duit cúig nóiméad roimh ré, agus tosaíonn an glao óna chárta faoi Le teacht.",
  "help.a5": "Tapáil an cnaipe glao i ngrúpa. Glaonn glao gutha nó físe ar gach duine sa ghrúpa atá saor; ní ghlaonn comhrá gutha ar aon duine agus téann daoine eile isteach nuair is mian leo. Is féidir le duine ar bith sa ghrúpa dul isteach i nglao atá ar siúl ón mbratach ag barr an chomhrá. Suas le 16 duine.",
  "locked.note": "Coinníonn glas an chomhrá comhráite as radharc ar do scáileáin, agus ní thaispeánann a gcuid fógraí ainmneacha ná téacs. Tá comhráite faoi ghlas criptithe ó cheann go ceann díreach cosúil le gach comhrá eile; ní fholaíonn an PIN iad ach ar an ngléas seo.",
  "qr.open": "Cód QR",
  "qr.title": "Cód QR",
  "qr.mine": "Mo chód",
  "qr.scan": "Scan cód",
  "qr.contact": "Teagmháil Parley",
  "qr.codeLabel": "Cód QR chun teachtaireacht a sheoladh chuig {name} ar Parley",
  "qr.private": "Tá do chód QR príobháideach. Is féidir le duine ar bith a roinneann tú é leis é a scanadh chun teachtaireacht a sheoladh chugat, fiú mura féidir ach le do theagmhálacha é sin a dhéanamh.",
  "qr.copyLink": "Cóipeáil an nasc",
  "qr.copied": "Cóipeáladh an nasc",
  "qr.shareText": "Seol teachtaireacht chuig {name} ar Parley",
  "qr.reset": "Athshocraigh an cód QR",
  "qr.resetTitle": "Athshocraigh do chód QR?",
  "qr.resetBody": "Stopfaidh do chód QR agus do nasc reatha ag obair. Beidh do chód nua ag teastáil ó dhuine ar bith a bhfuil siad aige.",
  "qr.resetAction": "Athshocraigh",
  "qr.resetDone": "Athshocraíodh an cód QR",
  "qr.pointCamera": "Dírigh an ceamara ar chód QR Parley",
  "qr.scanHint": "Scan cód QR Parley duine chun a fheiceáil cé atá ann agus teachtaireacht a sheoladh chuige.",
  "qr.fromPhoto": "Scan ó ghrianghraf",
  "qr.scanAgain": "Scan arís",
  "qr.reading": "Ag léamh an ghrianghraif…",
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
  "data.preparing": "Do íoslódáil á hullmhú",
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

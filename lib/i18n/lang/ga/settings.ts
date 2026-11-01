import type { Translation } from "../../types";
import type { en } from "../../ns/settings";

export const ga: Translation<typeof en> = {
  "import.contacts.title": "Teagmhálacha ó chomhad",
  "import.contacts.text": "Úsáid comhad teagmhálacha (.vcf) ó do ghuthán, iCloud nó Google Contacts.",
  "import.contacts.choose": "Roghnaigh comhad teagmhálacha",
  "import.contacts.count_one": "{count} teagmháil le huimhir",
  "import.contacts.count_other": "{count} teagmháil le huimhir",
  "import.contacts.count_two": "{count} theagmháil le huimhir",
  "import.contacts.count_few": "{count} teagmhálacha le huimhir",
  "import.contacts.count_many": "{count} dteagmhálacha le huimhir",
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
  "privacy.messagesQuestion": "Cé is féidir teachtaireachtaí a sheoladh chugat",
  "privacy.messagesNote": "Insítear do dhuine nach féidir leis teachtaireacht a chur chugat nuair a dhéanann sé iarracht comhrá a thosú.",
  "privacy.noMessagesSub": "Ní féidir le duine ar bith comhrá a thosú leat",
  "backup.sub": "Coinnigh do theachtaireachtaí i gcomhad nach oscailtear ach lena bhfrása pasfhocail",
  "backup.saveTitle": "Sábháil cúltaca",
  "backup.saveBody": "Scríobhann Parley na teachtaireachtaí a léigh an brabhsálaí seo isteach i gcomhad amháin, agus criptíonn sé le do fhrása pasfhocail é. Ní choinníonn Parley an comhad. Má chailleann tú an frása pasfhocail, ní féidir an cúltaca a oscailt.",
  "backup.passphrase": "Frása pasfhocail",
  "backup.again": "Scríobh arís é",
  "backup.save": "Sábháil an cúltaca",
  "backup.saving": "Ag déanamh an chúltaca…",
  "backup.saved_one": "Sábháladh cúltaca de {count} teachtaireacht.",
  "backup.saved_other": "Sábháladh cúltaca de {count} teachtaireacht.",
  "backup.saved_two": "Sábháladh cúltaca de {count} theachtaireacht.",
  "backup.saved_few": "Sábháladh cúltaca de {count} theachtaireacht.",
  "backup.saved_many": "Sábháladh cúltaca de {count} dteachtaireacht.",
  "backup.restoreTitle": "Athchóirigh cúltaca",
  "backup.restoreBody": "Roghnaigh comhad cúltaca agus cuir isteach a fhrása pasfhocail. Filleann na teachtaireachtaí ar an mbrabhsálaí seo, agus athlódálfar an leathanach.",
  "backup.file": "Comhad cúltaca",
  "backup.restore": "Athchóirigh",
  "backup.restoring": "Ag athchóiriú…",
  "backup.restored_one": "Athchóiríodh {count} teachtaireacht. Ag athlódáil…",
  "backup.restored_other": "Athchóiríodh {count} teachtaireacht. Ag athlódáil…",
  "backup.restored_two": "Athchóiríodh {count} theachtaireacht. Ag athlódáil…",
  "backup.restored_few": "Athchóiríodh {count} theachtaireacht. Ag athlódáil…",
  "backup.restored_many": "Athchóiríodh {count} dteachtaireacht. Ag athlódáil…",
  "section.chatBackup": "Cúltaca comhráite",
  "chatBackup.row": "Cúltaca comhráite",
  "chatBackup.rowOff": "As",
  "chatBackup.rowLast": "An cúltaca deireanach: {when}",
  "chatBackup.rowNone": "Air, níor chríochnaigh an chéad chúltaca",
  "chatBackup.offTitle": "Déan cúltaca de do chomhráite",
  "chatBackup.offBody": "Faigh do theachtaireachtaí ar ais má chailleann tú nó má athraíonn tú do ghuthán, gan gléas eile a bheith de dhíth. Ní féidir ach d’eochair athshlánaithe nó d’eochair phasfhocail an cúltaca a oscailt. Ní féidir le Parley.",
  "chatBackup.turnOn": "Cuir an cúltaca ar siúl",
  "chatBackup.onTitle": "Tá cúltaca de do chomhráite déanta",
  "chatBackup.noneYetTitle": "Tá an cúltaca ar siúl",
  "chatBackup.noneYet": "Níor chríochnaigh an chéad chúltaca go fóill.",
  "chatBackup.lastBackup": "An cúltaca deireanach",
  "chatBackup.size": "Méid",
  "chatBackup.when": "{day}, {time}", // en
  "chatBackup.madeHere": "Déanta ar an ngléas seo",
  "chatBackup.madeOn": "Déanta ar {device}",
  "chatBackup.otherDevice": "Is ar {device} a dhéantar do chúltacaí. Déan cúltaca anois chun iad a dhéanamh ar an ngléas seo ina ionad.",
  "chatBackup.deviceGone": "Tá an gléas a rinne do chúltacaí logáilte amach. Déan cúltaca anois chun leanúint ar aghaidh ón ngléas seo.",
  "chatBackup.olderOnServer": "Liostaíonn freastalaí Parley cúltaca níos sine ná an ceann deireanach a rinne an gléas seo, mar sin tá ceann nua dlite anois.",
  "chatBackup.backUpNow": "Déan cúltaca anois",
  "chatBackup.preparing": "Do theachtaireachtaí á gcriptiú…",
  "chatBackup.backingUp": "Cúltaca á dhéanamh… {percent}",
  "chatBackup.sent": "{size} seolta, criptithe ó cheann go ceann",
  "chatBackup.finishing": "Ag críochnú…",
  "chatBackup.doneToast": "Tá cúltaca de do chomhráite déanta.",
  "chatBackup.settings": "Cúltaca",
  "chatBackup.frequency": "Déan cúltaca go huathoibríoch",
  "chatBackup.daily": "Laethúil",
  "chatBackup.dailySub": "Uair sa lá, nuair atá Parley ar oscailt",
  "chatBackup.weekly": "Seachtainiúil",
  "chatBackup.weeklySub": "Uair sa seachtain, nuair atá Parley ar oscailt",
  "chatBackup.monthly": "Míosúil",
  "chatBackup.monthlySub": "Uair sa mhí, nuair atá Parley ar oscailt",
  "chatBackup.off": "As",
  "chatBackup.offSub": "Nuair a thapálann tú Déan cúltaca anois amháin",
  "chatBackup.videos": "Cuir físeáin san áireamh",
  "chatBackup.videosOn": "Seinntear físeáin ar ghuthán nua",
  "chatBackup.videosOff": "Fanann físeáin faoi ghlas ar ghuthán nua",
  "chatBackup.wifi": "Déan cúltaca ar Wi-Fi amháin",
  "chatBackup.wifiOn": "Fanann cúltacaí uathoibríocha le Wi-Fi",
  "chatBackup.wifiOff": "Úsáideann cúltacaí uathoibríocha sonraí soghluaiste freisin",
  "chatBackup.settingsNote": "Coinníonn cúltaca téacs do chuid teachtaireachtaí agus na heochracha do do ghrianghraif, físeáin agus cáipéisí. Fanann na comhaid féin ar fhreastalaí Parley, criptithe, mar sin fanann an cúltaca beag.",
  "chatBackup.protection": "Criptiú ó cheann go ceann",
  "chatBackup.byKey": "Cosanta le heochair athshlánaithe",
  "chatBackup.byKeySub": "Osclaíonn d’eochair 64 digit é",
  "chatBackup.byPasskey": "Cosanta le heochair phasfhocail",
  "chatBackup.byPasskeySub": "Osclaíonn do mhéarloirg, d’aghaidh nó glas an scáileáin é",
  "chatBackup.protectionNote": "Ní féidir le Parley do chúltaca a oscailt ná a eochair a athshocrú. Gan d’eochair nó d’eochair phasfhocail, ní féidir an cúltaca a athchóiriú.",
  "chatBackup.changeTitle": "Athraigh an chosaint",
  "chatBackup.changeKey": "Athraigh an eochair athshlánaithe",
  "chatBackup.changeKeySub": "Faigh eochair nua. Stopann an seanchinn ag obair.",
  "chatBackup.usePasskey": "Úsáid eochair phasfhocail ina ionad",
  "chatBackup.usePasskeySub": "Díghlasáil é le do mhéarloirg, d’aghaidh nó le glas an scáileáin",
  "chatBackup.useKey": "Úsáid eochair athshlánaithe ina ionad",
  "chatBackup.useKeySub": "Eochair 64 digit a oibríonn ar aon ghuthán",
  "chatBackup.changeNote": "Criptítear do chúltaca arís láithreach. Stopann an seanchosaint ag obair nuair a bheidh sin déanta.",
  "chatBackup.restoreRow": "Athchóirigh ó chúltaca",
  "chatBackup.restoreRowSub": "Tabhair teachtaireachtaí ar ais ó do chúltaca ar an ngléas seo",
  "chatBackup.fileGroup": "Comhad cúltaca",
  "chatBackup.fileRow": "Comhad cúltaca",
  "chatBackup.turnOff": "Cuir an cúltaca as",
  "chatBackup.turnOffSub": "Scriostar do chúltaca ó fhreastalaí Parley",
  "chatBackup.turnOffTitle": "An gcuirfidh tú an cúltaca comhráite as?",
  "chatBackup.turnOffBody": "Scriostar do chúltaca ó fhreastalaí Parley anois. Fanann na teachtaireachtaí ar do ghléasanna.",
  "chatBackup.turnOffAction": "Cuir as",
  "chatBackup.turnedOff": "Tá an cúltaca comhráite as. Scriosadh do chúltaca.",
  "chatBackup.protectTitle": "Cosain do chúltaca",
  "chatBackup.protectBody": "Roghnaigh cad a osclaíonn do chúltaca. Ní féidir le Parley é a oscailt, ná é a athshocrú duit.",
  "chatBackup.passkeyOption": "Eochair phasfhocail",
  "chatBackup.passkeyOptionSub": "Do mhéarloirg, d’aghaidh nó glas an scáileáin. Is fearr nuair a bhogann d’eochracha pasfhocail leat go dtí guthán nua.",
  "chatBackup.passkeyNo": "Ní féidir leis an mbrabhsálaí seo cúltaca a ghlasáil le heochair phasfhocail.",
  "chatBackup.keyOption": "Eochair athshlánaithe 64 digit",
  "chatBackup.keyOptionSub": "Scríobh síos é nó coinnigh i mbainisteoir pasfhocal é. Oibríonn sé ar aon ghuthán.",
  "chatBackup.recommended": "Molta",
  "chatBackup.continue": "Lean ar aghaidh",
  "chatBackup.keyTitle": "D’eochair athshlánaithe",
  "chatBackup.keyBody": "Scríobh síos é nó sábháil in áit shábháilte é, ar shiúl ón nguthán seo. Beidh sé uait chun do chomhráite a athchóiriú, agus ní féidir le Parley é a thaispeáint arís.",
  "chatBackup.keyAria": "Eochair athshlánaithe, 16 ghrúpa de 4 dhigit",
  "chatBackup.copy": "Cóipeáil",
  "chatBackup.copied": "Cóipeáladh an eochair. Greamaigh in áit shábháilte í.",
  "chatBackup.download": "Sábháil mar chomhad",
  "chatBackup.saved": "Tá sé sábháilte agam",
  "chatBackup.group": "Grúpa {n}",
  "chatBackup.groupDigits": "Grúpa {n}: {digits}",
  "chatBackup.confirmTitle": "Dearbhaigh d’eochair",
  "chatBackup.confirmBody": "Scríobh grúpaí {a} agus {b} d’eochair athshlánaithe, ionas go mbeidh a fhios agat go bhfuil sé agat.",
  "chatBackup.confirmWrong": "Ní mheaitseálann sé sin d’eochair. Seiceáil an dá ghrúpa sin agus bain triail eile as.",
  "chatBackup.showAgain": "Taispeáin an eochair",
  "chatBackup.confirm": "Cuir an cúltaca ar siúl",
  "chatBackup.confirmChange": "Úsáid an eochair nua",
  "chatBackup.passkeyWaiting": "Úsáid d’eochair phasfhocail chun an cúltaca a ghlasáil…",
  "chatBackup.passkeyName": "Cúltaca comhráite",
  "chatBackup.keyFileTitle": "Cúltaca comhráite Parley: eochair athshlánaithe do @{handle}",
  "chatBackup.keyFileNote": "Coinnigh in áit shábháilte é seo, ar shiúl ó do ghuthán. Osclaíonn sé do chúltaca comhráite, agus ní féidir le Parley é a athshocrú.",
  "chatBackup.restoreTitle": "Athchóirigh do chomhráite",
  "chatBackup.restoreFrom": "Cúltaca ó {when}",
  "chatBackup.restoreSize": "{size}, déanta ar {device}",
  "chatBackup.restoreBody": "Cuir isteach an eochair athshlánaithe a shábháil tú nuair a chuir tú an cúltaca ar siúl.",
  "chatBackup.restorePasskeyBody": "Tá an cúltaca seo faoi ghlas le heochair phasfhocail. Úsáid í chun do chomhráite a athchóiriú.",
  "chatBackup.keyLabel": "Eochair athshlánaithe",
  "chatBackup.keyPlaceholder": "64 digit",
  "chatBackup.keyCount": "{count} as 64 digit",
  "chatBackup.restore": "Athchóirigh",
  "chatBackup.restorePasskey": "Athchóirigh le heochair phasfhocail",
  "chatBackup.notNow": "Ní anois",
  "chatBackup.checking": "Ag seiceáil d’eochrach…",
  "chatBackup.downloading": "{got} as {total}",
  "chatBackup.restoring": "Á athchóiriú… {percent}",
  "chatBackup.restoredTitle": "Athchóiríodh na comhráite",
  "chatBackup.restored_one": "Tháinig {count} teachtaireacht ar ais ó do chúltaca.",
  "chatBackup.restored_other": "Tháinig {count} teachtaireacht ar ais ó do chúltaca.",
  "chatBackup.restored_two": "Tháinig {count} theachtaireacht ar ais ó do chúltaca.",
  "chatBackup.restored_few": "Tháinig {count} theachtaireacht ar ais ó do chúltaca.",
  "chatBackup.restored_many": "Tháinig {count} dteachtaireacht ar ais ó do chúltaca.",
  "chatBackup.restoredNone": "Bhí gach rud i do chúltaca ar an ngléas seo cheana.",
  "chatBackup.restoredNote": "Taispeánann teachtaireacht a tháinig tar éis {when} “Ag fanacht leis an teachtaireacht seo” go dtí go dtapálann tú Iarr arís, ionas go seolfaidh guthán an tseoltóra arís é.",
  "chatBackup.close": "Déanta",
  "chatBackup.unlockTitle": "Déan cúltaca ón ngléas seo",
  "chatBackup.unlockBody": "Cuir isteach d’eochair athshlánaithe uair amháin, ionas gur féidir leis an ngléas seo do chúltacaí a dhéanamh.",
  "chatBackup.unlockPasskeyBody": "Úsáid d’eochair phasfhocail uair amháin, ionas gur féidir leis an ngléas seo do chúltacaí a dhéanamh.",
  "chatBackup.unlock": "Lean ar aghaidh",
  "chatBackup.unlockPasskey": "Úsáid eochair phasfhocail",
  "chatBackup.offerOther": "Is féidir leat an gléas seo a cheadú freisin ar ghuthán nó ar ríomhaire atá logáilte isteach.",
  "back": "Ar ais chuig na socruithe",
  "title": "Socruithe",
  "section.account": "Cuntas",
  "section.privacy": "Príobháideacht",
  "section.devices": "Gléasanna nasctha",
  "section.chats": "Comhráite",
  "section.notifications": "Fógraí",
  "section.appearance": "Appearance preferences",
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
  "twoStep.setupText": "Cuir an eochair seo le haip fíordheimhnithe, ansin cuir isteach an cód sé dhigit a thaispeánann sé.",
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
  "privacy.lastSeenNote": "Má roghnaíonn tú Gan duine, cuirtear amanna “feicthe ar deireadh ar líne” daoine eile i bhfolach ort freisin.",
  "privacy.photo": "Grianghraf na próifíle",
  "privacy.photoQuestion": "Cé is féidir a fheiceann do ghrianghraf próifíle",
  "privacy.about": "Faoi",
  "privacy.aboutQuestion": "Cé is féidir a fheiceann do líne faoi",
  "privacy.groups": "Grúpaí",
  "privacy.groupsQuestion": "Cé is féidir leis tú a chur le grúpaí",
  "privacy.groupsNote": "Is féidir le duine ar bith nach féidir leis thú a chur le grúpa nasc a sheoladh chugat chun dul isteach ina ionad.",
  "privacy.calls": "Glaonna",
  "privacy.callFiltering": "Glaonna ó dhaoine anaithnide",
  "privacy.callFilteringNote": "Bíonn glaonna ó do theagmhálacha ag bualadh i gcónaí.",
  "privacy.filterNever": "Buail mar is gnách",
  "privacy.filterNeverSub": "Buaileann glaonna ó dhuine ar bith ar féidir leo glaoch ort.",
  "privacy.filterAsk": "Fiafraigh cén fáth a bhfuil siad ag glaoch",
  "privacy.filterAskSub": "Deir siad cé hiad féin agus cén fáth a bhfuil siad ag glaoch sula mbuaileann sé.",
  "privacy.silenceCalls": "Ciúnaigh glaonna ó dhaoine anaithnide",
  "privacy.silenceCallsSub": "Ní bhuaileann siad agus taispeántar mar ghlaonna caillte iad.",
  "privacy.protectIp": "Cosain an seoladh IP i nglaonna",
  "privacy.protectIpSub": "Téann glaonna trí athsheachadán Parley, mar sin fanann do sheoladh IP i bhfolach.",
  "privacy.cameraEffects": "Ceadaigh éifeachtaí ceamara",
  "privacy.cameraEffectsSub": "Scagairí agus cúlraí i nglaonna físe.",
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
  "chats.timerNote": "Is féidir le gach comhrá a amadóir féin a athrú ó scáileán a eolais.",
  "chats.archive": "Cartlann",
  "chats.keepArchived": "Coinnigh comhráite cartlannaithe",
  "chats.keepArchivedOn": "Ní dhíchartlannaíonn teachtaireachtaí nua iad",
  "chats.keepArchivedOff": "Filleann teachtaireachtaí nua ar ais iad",
  "chats.showUpdates": "Taispeáin nuashonruithe",
  "chats.showUpdatesOn": "Léirítear nuashonruithe i do liosta comhrá",
  "chats.showUpdatesOff": "Tá nuashonruithe i bhfolach ó do liosta comhrá",
  "chats.links": "Naisc",
  "chats.linkPreviews": "Réamhamharc naisc",
  "chats.linkPreviewsOn": "Cártaí le haghaidh naisc ghréasáin sa chomhrá",
  "chats.linkPreviewsOff": "Gan chártaí, agus gan aon rud a fháil le haghaidh naisc a sheolann tú",
  "chats.voiceTranscripts": "Tras-scríbhinní teachtaireachtaí gutha",
  "chats.voiceTranscriptsOn": "Faigheann teachtaireachtaí gutha leagan scríofa, seolta leo.",
  "chats.voiceTranscriptsOff": "Seoltar teachtaireachtaí gutha gan leagan scríofa.",
  "chats.voiceTranscriptsNote": "Seolann Chrome agus Edge an fhuaim chuig a seirbhís cainte. Ní sheolann brabhsálaithe eile aon téacs.",
  "chats.linkPreviewsNote": "Faigheann freastalaí Parley gach nasc uair amháin chun a chárta a dhéanamh.",
  "chats.history": "Stair",
  "chats.clearAll": "Glan na comhráite go léir",
  "chats.clearAllSub": "Folmhaíonn gach comhrá. Fanann na comhráite i do liosta.",
  "chats.clearAllTitle": "An nglanfaidh tú na comhráite go léir?",
  "chats.clearAllBody": "Baintear gach teachtaireacht ó do chomhráite. Fanann grúpaí agus teagmhálacha.",
  "chats.clearAllAction": "Glan gach ceann",
  "chats.cleared": "Glanadh na comhráite go léir",
  "locked.count_one": "{count} comhrá, oscailte lena PIN",
  "locked.count_other": "{count} comhrá, oscailte lena PIN",
  "locked.count_two": "{count} chomhrá, oscailte lena PIN",
  "locked.count_few": "{count} chomhrá, oscailte lena PIN",
  "locked.count_many": "{count} gcomhrá, oscailte lena PIN",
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
  "locked.note": "Coinníonn glas an chomhrá comhráite as radharc ar do scáileáin, agus ní thaispeánann a gcuid fógraí ainmneacha ná téacs. Tá comhráite faoi ghlas criptithe ó cheann go ceann díreach cosúil le gach comhrá eile; ní fholaíonn an PIN iad ach ar an ngléas seo.",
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
  "notify.testAlert": "Seol foláireamh tástála",
  "notify.testAlertSub": "Seolann sé ceann chuig gach ceann de do ghléasanna",
  "notify.testAlertOff": "Cas ar na foláirimh thuas ar dtús",
  "notify.testAlertSend": "Seol",
  "notify.testSent": "Seoladh an foláireamh tástála. Ba cheart go mbainfeadh sé amach i gceann cúpla soicind.",
  "notify.testNone": "Níl aon gléas socraithe le haghaidh foláireamh go fóill.",
  "notify.testBody": "Tá na foláirimh ag obair ar an ngléas seo.",
  "notify.blocked": "Blocáilte i socruithe suímh do bhrabhsálaí",
  "notify.closedUnsupported": "Ní féidir leis an mbrabhsálaí seo fógraí a thaispeáint nuair a bhíonn Parley dúnta",
  "notify.messages": "Teachtaireachtaí",
  "notify.messagesSub": "Teachtaireachtaí nua i gcomhráite duine le duine",
  "notify.groups": "Grúpaí",
  "notify.groupsSub": "Teachtaireachtaí nua i ngrúpaí agus i bhfógairtí",
  "notify.calls": "Glaonna",
  "notify.callsSub": "Glaonna gutha agus físe isteach",
  "clockOff": "Tá clog do ghléis {minutes} nóiméad mícheart, mar sin d’fhéadfadh go mbeadh na hamanna ar do theachtaireachtaí mícheart. Cas ar an dáta agus an t-am uathoibríoch i socruithe do ghléis.",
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
  "appLock.biometric": "Díghlasáil le méarloirg nó aghaidh",
  "appLock.useBiometric": "Úsáid méarloirg nó aghaidh",
  "appLock.biometricReason": "Díghlasáil Parley",
  "import.media.clear": "Glan na meáin",
  "import.media.clearTitle": "An scriosfaidh tú meáin ó do gach gléas?",
  "import.media.clearText": "Bainfear na pictiúir, na físeáin agus na comhaid sa comhrá seo ó do gach gléas. Fanfaidh na teachtaireachtaí.",
  "import.media.clearConfirm": "Glan na meáin",
  "import.media.cleared": "Meáin scriosta",
  "chats.callLog": "Stair glaonna",
  "chats.fullQuality": "Seol grianghraif ar cháilíocht iomlán",
  "chats.fullQualitySub": "Coinníonn grianghraif a méid agus a mionsonraí",
  "chats.callLogOff": "Coinnítear stair na nglaonna go dtí go scriostar í",
  "chats.callLogOn": "Scriostar loganna glaonna tar éis {length}",
  "chats.callLogNote": "Scriostar glaonna níos sine go huathoibríoch.",
  "notify.reactions": "Freagairtí",
  "notify.reactionsSub": "Nuair a fhreagraíonn duine do theachtaireacht",
  "notify.previews": "Taispeáin réamhamhairc",
  "notify.previewsSub": "Taispeáin téacs na dteachtaireachtaí nua san fhógra",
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
  "tone.pop": "Pop", // en
  "tone.popHint": "Cling tapa ag ardú",
  "tone.chime": "Cloigín",
  "tone.chimeHint": "Trí nóta ag ardú",
  "tone.drop": "Braon",
  "tone.dropHint": "Braon uisce ag titim",
  "tone.silent": "Ciúin",
  "tone.silentHint": "Gan fuaim",
  "storage.saved": "Sábháilte ar do chuntas",
  "storage.chats": "Comhráite",
  "storage.texts": "Teachtaireachtaí téacs",
  "storage.media": "Grianghraif, nótaí gutha agus greamáin",
  "storage.documents": "Doiciméid",
  "storage.none": "Níl aon cheann",
  "storage.documentsValue": "{count} · {size}", // en
  "storage.statuses": "Stádais",
  "storage.statusesValue": "{mine} duit · {others} ó dhaoine eile",
  "storage.calls": "Iontrálacha logála glaonna",
  "storage.note": "Tá comhráite ar fhreastalaí Parley, mar sin taispeánann gach gléas a logálann tú isteach air iad.",
  "storage.sent": "Seolta",
  "storage.received": "Faighte",
  "storage.mediaSent": "Grianghrafanna, físeáin, nótaí gutha agus comhaid a seoladh",
  "storage.mediaReceived": "Grianghrafanna, físeáin, nótaí gutha agus comhaid a fuarthas",
  "storage.lessData": "Úsáid níos lú sonraí le haghaidh glaonna",
  "storage.lessDataOn": "Cáilíocht níos ísle, níos lú sonraí",
  "storage.lessDataOff": "Cáilíocht iomlán",
  "storage.lessDataNote": "Laghdaíonn sé cáilíocht glaonna ionas go n-úsáideann glaonna níos lú sonraí soghluaiste.",
  "storage.usage": "Úsáid líonra",
  "storage.usageNote": "Áirithe ó {date}. Níl glaonna san áireamh.",
  "storage.resetUsage": "Athshocraigh na staitisticí",
  "storage.power": "Sábháil cumhachta",
  "storage.powerOff": "As",
  "storage.powerOn": "On", // en
  "storage.powerAuto": "Uathoibríoch",
  "storage.powerNote": "Stopann sé an chuid is mó den ghluaiseacht agus de na híomhánna ionas go n-úsáideann Parley níos lú ceallraí.",
  "storage.powerAutoNote": "Cuireann sé é féin ar siúl nuair a bhíonn an ceallra faoi bhun {percent} agus gan á luchtú.",
  "storage.powerAutoNow": "Ar siúl anois: tá an ceallra ag {percent}.",
  "storage.powerAutoUnknown": "Ní insíonn an brabhsálaí seo cé chomh luchtaithe is atá an ceallra, mar sin fanann Uathoibríoch as anseo.",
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
  "help.setupSub": "D’ainm agus do ghrianghraf, comhráite le tabhairt isteach, agus fógraí",
  "help.shortcutsSub": "Cuardach, comhrá nua, cartlann, seoladh",
  "help.questions": "Ceisteanna coitianta",
  "help.q1": "Conas a aimsím duine?",
  "help.a1": "Tapáil an cnaipe cumadóireachta i Comhráite agus cuardaigh de réir ainm, ainm úsáideora nó uimhir fóin. Ní thaispeántar duine ach má tá cuntas Parley acu.",
  "help.q2": "Conas a thosaím grúpa?",
  "help.a2": "Tapáil an cnaipe cumadóireachta, roghnaigh Grúpa nua, roghnaigh daoine, agus ansin tabhair ainm dó.",
  "help.q3": "Cad iad pobail?",
  "help.a3": "Bíonn cainéal fógairtí ag pobal nach bhfuil ach a riarthóirí ag postáil ann, agus aon ghrúpaí a thosaíonn a bhaill. Téigh isteach i gceann ó Phobail.",
  "help.q4": "Conas a oibríonn glaonna sceidealaithe?",
  "help.a4": "Oscail Glaonna agus tapáil Sceidealaigh, nó tapáil Sceidealaigh in eolas duine. Roghnaigh cé, lá agus am. Cuireann Parley i gcuimhne duit cúig nóiméad roimh ré, agus tosaíonn an glao óna chárta faoi Le teacht.",
  "help.q5": "Conas a oibríonn glaonna grúpa?",
  "help.a5": "Tapáil an cnaipe glao i ngrúpa. Glaonn glao gutha nó físe ar gach duine sa ghrúpa atá saor; ní ghlaonn comhrá gutha ar aon duine agus téann daoine eile isteach nuair is mian leo. Is féidir le duine ar bith sa ghrúpa dul isteach i nglao atá ar siúl ón mbratach ag barr an chomhrá. Suas le 64 duine.",
  "help.q6": "Conas a fholaím comhrá?",
  "help.a6": "Oscail a scáileán eolais agus cas glas an chomhrá air. Bogann sé go Comhráite faoi ghlas ag barr Chomhráite, a oscalann le do PIN.",
  "help.version": "Parley {version}", // en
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
  "privacy.seenNote": "Is iad mo theagmhálacha na daoine a bhfuil comhrá nó glao déanta agat leo.",
  "privacy.everyoneSub": "Duine ar bith ar Parley",
  "privacy.contactsSub": "Daoine a ndearna tú comhrá nó glao leo",
  "privacy.hiddenSub": "Folaithe ó gach duine",
  "privacy.noAddSub": "Ní féidir le duine ar bith tú a chur leis",
  "privacy.photoNote": "Feiceann daoine nach féidir leo do ghrianghraf do thionscnaimh.",
  "privacy.blockedTitle": "Blocáilte",
  "privacy.blockedNote": "Ní féidir le daoine bactha teachtaireacht a chur chugat, glaoch ort ná do phróifíl a fheiceáil.",
  "privacy.howToBlock": "Chun duine a bhlocáil, oscail a scáileán eolais comhrá.",
  "privacy.unblock": "Bain an bac de",
  "privacy.unblockName": "Bain an bac de {name}",
  "notify.style": "Stíl fógra",
  "home.invite": "Tabhair cuireadh do chara",
  "home.inviteSub": "Seol nasc Parley chuig duine éigin",
  "home.inviteText": "Bí linn ar Parley",
  "help.feedbackSub": "Inis don fhoireann cad a oibríonn agus cad nach n-oibríonn",
  "help.privacy": "Beartas príobháideachta",
  "help.privacySub": "Conas a láimhseálann Parley do chuid sonraí",
  "section.manageStorage": "Bainistigh an stóras",
  "home.storageMediaSub": "Storage on this device, network usage, auto-download",
  "chats.fullQualityHdNote": "Nuair atá sé as, déantar grianghraif níos lú sula seoltar iad.",
  "storage.device": "Ar an ngléas seo",
  "storage.manage": "Bainistigh an stóras",
  "storage.manageSub": "{size} de mheáin ar an ngléas seo",
  "storage.manageSubNone": "Níl aon mheáin stóráilte ar an ngléas seo go fóill",
  "storage.network": "Líonra",
  "autoDownload.title": "Uathíoslódáil meáin",
  "autoDownload.mobile": "Agus sonraí soghluaiste in úsáid",
  "autoDownload.wifi": "Nuair atá ceangailte le Wi-Fi",
  "autoDownload.none": "Gan meáin",
  "autoDownload.all": "Gach meán",
  "autoDownload.photos": "Grianghraif",
  "autoDownload.audio": "Fuaim",
  "autoDownload.videos": "Físeáin",
  "autoDownload.documents": "Cáipéisí",
  "autoDownload.audioSub": "Teachtaireachtaí gutha agus comhaid fuaime",
  "autoDownload.documentsSub": "Stóráilte ar an ngléas seo, mar sin osclaítear láithreach iad",
  "autoDownload.note": "Taispeántar do mheáin féin i gcónaí. Áirítear ríomhairí mar Wi-Fi i gcónaí.",
  "autoDownload.sheetNote": "Íoslódálann an méid a bhfuil tic leis go huathoibríoch ar an líonra seo. Fanann gach rud eile le tapáil.",
  "quality.title": "Cáilíocht uaslódála meáin",
  "quality.row": "Grianghraif agus físeáin",
  "quality.standard": "Cáilíocht chaighdeánach",
  "quality.standardSub": "Níos lú agus níos tapúla le seoladh, is fearr ar shonraí soghluaiste",
  "quality.hd": "Cáilíocht HD",
  "quality.hdSub": "Níos géire, agus thart ar cheithre huaire níos mó",
  "quality.note": "Is féidir le gach grianghraf agus físeán dul an bealach eile fós: tapáil HD sula seolann tú é.",
  "manage.onDevice": "Meáin ar an ngléas seo",
  "manage.legendMedia": "Meáin",
  "manage.legendOther": "Other Parley data",
  "manage.legendFree": "Free for Parley",
  "manage.barLabel": "Stóras a thugann an brabhsálaí seo do Parley: {media} de mheáin, {other} de shonraí eile, {free} saor",
  "manage.honest": "Má scriosann tú anseo, saorann sé spás ar an ngléas seo amháin. Íoslódálann comhaid arís nuair a osclaíonn tú iad.",
  "manage.review": "Athbhreithnigh agus scrios míreanna",
  "manage.large": "Níos mó ná 5 MB",
  "manage.chats": "Comhráite",
  "manage.statuses": "Nuashonruithe stádais",
  "manage.other": "Other media",
  "manage.otherSub": "Ó chomhráite nár oscail an brabhsálaí seo le déanaí",
  "manage.count_one": "{count} comhad · {size}",
  "manage.count_other": "{count} comhad · {size}",
  "manage.count_two": "{count} chomhad · {size}",
  "manage.count_few": "{count} chomhad · {size}",
  "manage.count_many": "{count} gcomhad · {size}",
  "manage.files_one": "{count} comhad",
  "manage.files_other": "{count} comhad",
  "manage.files_two": "{count} chomhad",
  "manage.files_few": "{count} chomhad",
  "manage.files_many": "{count} gcomhad",
  "manage.emptyTitle": "Níl aon rud stóráilte anseo go fóill",
  "manage.emptyText": "Stóráiltear meáin a osclaíonn tú ar an ngléas seo, mar sin ní íoslódálann siad faoi dhó.",
  "manage.sort": "Sórtáil",
  "manage.largest": "Is mó",
  "manage.newest": "Is nuaí",
  "manage.selectAll": "Roghnaigh gach ceann",
  "manage.selectNone": "Ná roghnaigh aon cheann",
  "manage.selected_one": "{count} roghnaithe · {size}",
  "manage.selected_other": "{count} roghnaithe · {size}",
  "manage.selected_two": "{count} roghnaithe · {size}",
  "manage.selected_few": "{count} roghnaithe · {size}",
  "manage.selected_many": "{count} roghnaithe · {size}",
  "manage.delete": "Scrios ón ngléas seo",
  "manage.deleteTitle_one": "An scriosfaidh tú {count} comhad ón ngléas seo?",
  "manage.deleteTitle_other": "An scriosfaidh tú {count} comhad ón ngléas seo?",
  "manage.deleteTitle_two": "An scriosfaidh tú {count} chomhad ón ngléas seo?",
  "manage.deleteTitle_few": "An scriosfaidh tú {count} chomhad ón ngléas seo?",
  "manage.deleteTitle_many": "An scriosfaidh tú {count} gcomhad ón ngléas seo?",
  "manage.deleteBody": "Fanann siad sa chomhrá. Íoslódálann siad arís ó fhreastalaí Parley nuair a osclaíonn tú iad.",
  "manage.freeUp": "Saor spás",
  "manage.freeUpTitle": "An saorfaidh tú {size}?",
  "manage.freeUpBody": "Fanann na teachtaireachtaí. Imíonn grianghraif, físeáin, teachtaireachtaí gutha agus cáipéisí an chomhrá seo den ghléas seo, agus íoslódálann siad arís nuair a osclaíonn tú iad.",
  "manage.freed": "Saoradh {size}",
  "manage.pick": "Roghnaigh {name}",
  "manage.chatEmpty": "Níl aon rud ón gcomhrá seo ar an ngléas seo",
  "manage.back": "Ar ais chuig Bainistigh an stóras",
  "manage.file": "Comhad",
  "section.payments": "Íocaíochtaí",
  "home.paymentsSub": "Do ID UPI le haghaidh iarratais íocaíochta",
  "payments.yourId": "Do ID UPI",
  "payments.idLabel": "ID UPI",
  "payments.idPlaceholder": "yourname@bank", // en
  "payments.idInvalid": "Cuir isteach ID UPI cosúil le name@bank.",
  "payments.nameLabel": "An t-ainm a thaispeántar d’íocóirí",
  "payments.sealedNote": "Criptithe do do ghléasanna féin. Ní fheiceann daoine eile é ach ar chártaí íocaíochta a sheolann tú chucu.",
  "payments.saved": "Sábháladh an ID UPI",
  "payments.cantSave": "Ní féidir leis an ngléas seo é a shábháil go fóill. Oscail Parley ar cheann de do ghléasanna eile, ansin bain triail eile as.",
  "payments.emptyTitle": "Cuir do ID UPI leis",
  "payments.emptyBody": "Ionas gur féidir le daoine íoc leat ó iarratas íocaíochta, ina n-aip UPI féin. Tá sé criptithe do do ghléasanna; ní fheiceann daoine eile é ach ar na cártaí a sheolann tú chucu.",
  "payments.add": "Cuir ID UPI leis",
  "payments.change": "Athraigh an ID UPI",
  "payments.shownAs": "Taispeántar mar {name}",
  "payments.idNote": "Iompraíonn iarratais íocaíochta a sheolann tú an ID UPI seo, criptithe sa chárta.",
  "payments.showQr": "Taispeáin mo chód QR UPI",
  "payments.showQrSub": "Cód ar féidir le duine ar bith a scanadh chun íoc leat",
  "payments.qrLabel": "Cód QR UPI chun íoc le {name}",
  "payments.qrScan": "Scan le haip UPI ar bith chun íoc",
  "payments.remove": "Bain an ID UPI",
  "payments.removeTitle": "An mbainfidh tú do ID UPI?",
  "payments.removeBody": "Bainfear de do ghléasanna go léir é. Coinníonn cártaí a sheol tú cheana an ID UPI a iompraíonn siad.",
  "payments.lockedTitle": "Sábháilte ar do ghléasanna eile",
  "payments.lockedSub": "Criptithe ionas nach féidir ach le do ghléasanna é a léamh",
  "payments.lockedNote": "Taispeánfar anseo é nuair a bheidh eochair seolta chuig an gceann seo ag ceann de do ghléasanna eile a bhfuil Parley ar oscailt orthu.",
  "payments.lockedForm": "Tá do ID UPI sábháilte criptithe do do ghléasanna eile agus ní féidir é a léamh anseo go fóill. Oscail Parley ar cheann acu, nó scríobh anseo é.",
  "payments.howTitle": "Conas a oibríonn íocaíochtaí",
  "payments.how1": "Má roghnaíonn tú Ceangail → Íocaíocht i gcomhrá, iarrann tú ar dhuine éigin íoc leat, roinneann tú bille i ngrúpa, nó íocann tú duine éigin. Osclaíonn Íoc le UPI aip UPI an íocóra féin leis an méid líonta isteach; ar ríomhaire taispeánann sé cód QR UPI le scanadh.",
  "payments.how2": "Ní ghluaiseann Parley airgead agus ní féidir leis íocaíochtaí a fheiceáil. Is iad “D’íoc mé” agus “Faighte” an méid a thapálann daoine ar an gcárta, mar sin seiceáil d’aip UPI nó do bhanc le bheith cinnte.",
  "payments.how3": "Tá cártaí criptithe ó cheann go ceann: ní fheiceann an freastalaí an méid, an nóta ná ID UPI aon duine.",
  "import.auto": "Tagann gach comhrá sa chomhad isteach ag an am céanna. Aimsíonn Parley d’ainm i ngach ceann.",
  "import.source.whatsapp": "Roghnaigh an .zip nó .txt a d’easpórtáil tú",
  "import.source.telegram": "Roghnaigh an result.json a d’easpórtáil tú",
  "chatBackup.downloaded": "Íoslódáilte",
  "chats.callLogKeep": "Coinnigh go scriostar",
  "chats.callLogKeepSub": "Fanann glaonna go scriosann tú iad.",
  "chats.callLogDay": "1 lá",
  "chats.callLogDaySub": "Scriostar glaonna tar éis lae.",
  "chats.callLogWeek": "1 seachtain",
  "chats.callLogWeekSub": "Scriostar glaonna tar éis seachtaine.",
  "chats.callLogQuarter": "3 mhí",
  "chats.callLogQuarterSub": "Scriostar glaonna tar éis trí mhí.",
  "data.downloadAction": "Íoslódáil",
  "data.started": "Cuireadh tús leis an íoslódáil",
  "data.preparing": "Do íoslódáil á hullmhú",
  "notify.status": "Stádas",
  "notify.statusSub": "Fógraí nuair a luann duine thú i nuashonrú stádais",
  "notify.outgoingSound": "Fuaim do theachtaireachtaí amach",
  "notify.outgoingSoundSub": "Seinneann sé ton an chomhrá nuair a sheolann tú teachtaireacht",
  "security.title": "Slándáil",
  "security.notify": "Fógraí slándála",
  "appearance.themeAuto": "Uathoibríoch",
  "appearance.themeNote": "Leanann Uathoibríoch socrú éadrom nó dorcha do ghutháin.",
  "appearance.schedule": "On a schedule", // en
  "appearance.scheduleSub": "Dark from {from} to {to}", // en
  "appearance.scheduleOff": "Follows your phone", // en
  "appearance.darkHours": "Dark between", // en
  "appearance.darkFrom": "From", // en
  "appearance.darkTo": "To", // en
  "appearance.black": "Pure black", // en
  "appearance.blackSub": "True black at night, easier on OLED screens", // en
  "security.notifyOn": "Faigh fógra ar do ghléasanna eile nuair a logálann do chuntas isteach in áit nua.",
  "security.alertTitle": "Logáil isteach nua i do chuntas",
  "security.alertBody": "{device}. Mura tusa a bhí ann, logáil amach é i Socruithe → Gléasanna nasctha.",
  "strict.group": "Mód dian",
  "strict.title": "Mód dian",
  "strict.sub": "The tightest privacy and security, in one switch",
  "strict.onSub": "On. Only your contacts can reach you.",
  "strict.offNote": "Do dhuine ar bith a bhféadfaí díriú air: iriseoirí, gníomhaithe, daoine poiblí, nó duine atá á ghéarleanúint.",
  "strict.onNote": "Coinnítear na socruithe a d’athraigh sé gan athrú fad is atá sé ar siúl. Nuair a chuirtear as é, cuirtear ar ais mar a bhí siad.",
  "strict.held": "Socraíonn an mód dian é seo. Cuir as é chun é a athrú.",
  "strict.heldShort": "As agus an mód dian ar siúl",
  "strict.askTitle": "An gcuirfidh tú an mód dian ar siúl?",
  "strict.askBody": "Strict mode closes the ways strangers usually reach people with scams and spyware. Here’s what changes:",
  "strict.lineMessages": "Only your contacts can start a chat with you",
  "strict.lineProfile": "Only your contacts see your last seen, photo and about",
  "strict.lineGroups": "Only your contacts can add you to groups",
  "strict.lineCalls": "Calls from people not in your contacts don’t ring",
  "strict.lineIp": "Calls go through Parley’s relay, so nobody learns your IP address",
  "strict.lineLinks": "No link previews, so no page is opened for a link",
  "strict.lineAlerts": "Fanann fógraí slándála ar siúl",
  "strict.askNote": "Settings that are already stricter stay as they are. Turn strict mode off at any time to put everything back.",
  "strict.turnOn": "Cuir ar siúl",
  "strict.turnedOn": "Tá an mód dian ar siúl",
  "strict.turnedOff": "Tá an mód dian as. Tá do shocruithe ar ais mar a bhí siad.",
  "security.directoryTitle": "A key you don’t know is listed for your account", // en
  "security.directoryBody": "Parley’s key directory lists a key for your account that isn’t one of your devices. Check Settings → Linked devices and sign out any you don’t recognise.", // en
  "security.directoryCheckTitle": "Your account’s keys couldn’t be confirmed", // en
  "security.directoryCheckBody": "Parley’s key directory showed this device something that doesn’t add up. Compare safety numbers in person before you share anything private.", // en
  "section.family": "Family", // en
  "home.familySub": "Supervise a teen’s account, or join a family", // en
  "home.familySupervising": "Supervising {name}", // en
  "home.familySupervisingMany_one": "Supervising {count} account", // en
  "home.familySupervisingMany_other": "Supervising {count} accounts", // en
  "home.familySupervisedBy": "Supervised by {name}", // en
  "home.familyWaiting": "Waiting for {name} to confirm", // en
  "family.alertTitle": "Family", // en
  "family.intro.title": "Family supervision", // en
  "family.intro.text": "A parent or carer can choose who reaches a teen on Parley. Messages stay end-to-end encrypted: nobody in the family can read them, and neither can Parley.", // en
  "family.start.group": "Get started", // en
  "family.start.supervise": "Supervise a teen’s account", // en
  "family.start.superviseSub": "Show a code for your teen to enter on their phone", // en
  "family.start.join": "Join a family", // en
  "family.start.joinSub": "Enter the code from your parent or carer", // en
  "family.sees.title": "What a parent sees", // en
  "family.sees.groups": "When the teen joins or leaves a group, and how many people are in it", // en
  "family.sees.size": "When a group the teen is in reaches 30, 100 or 250 people", // en
  "family.sees.requests": "When the teen gets a message request, but not who it’s from", // en
  "family.sees.approve": "Who wants to message the teen or add them to a group, if the parent chose to say yes or no to those", // en
  "family.never.title": "What a parent never sees", // en
  "family.never.messages": "Messages, photos, voice notes, calls or status updates", // en
  "family.never.who": "Who the teen talks to", // en
  "family.never.groups": "Group names, or who is in them", // en
  "family.never.note": "Parley can’t read messages either: they’re end-to-end encrypted. Every alert the parent gets also shows to the teen, in their chat with each other.", // en
  "family.code.title": "Supervise a teen’s account", // en
  "family.code.making": "Making a code…", // en
  "family.code.label": "Family code {digits}", // en
  "family.code.qr": "QR code for joining {name}’s family", // en
  "family.code.orType": "Or type this code on their phone", // en
  "family.code.until": "Works until {time}", // en
  "family.code.step1": "On your teen’s phone, open Parley and go to Settings → Family.", // en
  "family.code.step2": "Tap Join a family, then scan this code or type the six digits.", // en
  "family.code.step3": "They see your name and exactly what you can see, and say yes. Then you confirm here.", // en
  "family.code.expiredTitle": "This code has run out", // en
  "family.code.expiredText": "Codes work for 15 minutes. Make a new one when your teen is ready.", // en
  "family.code.new": "New code", // en
  "family.code.failed": "Couldn’t make a code", // en
  "family.confirm.title": "{name} entered your code", // en
  "family.confirm.text": "Confirm only if this is your teen’s account. Next you choose who can reach them.", // en
  "family.confirm.yes": "Confirm", // en
  "family.confirm.no": "Not my teen", // en
  "family.confirm.done": "You now supervise {name}’s account", // en
  "family.confirm.declined": "Done. {name} isn’t linked to you.", // en
  "family.join.title": "Join a family", // en
  "family.join.enter": "Enter the six-digit code from your parent or carer.", // en
  "family.join.codeLabel": "Family code", // en
  "family.join.continue": "Continue", // en
  "family.join.scan": "Scan their code", // en
  "family.join.type": "Type the code instead", // en
  "family.join.pointCamera": "Point your camera at the code on their phone", // en
  "family.join.who": "{name} will supervise your account", // en
  "family.join.can": "{name} will be able to", // en
  "family.join.canRules": "Choose who can message you and who can add you to groups", // en
  "family.join.canApps": "Turn channels and Meet people on or off, and set quiet hours", // en
  "family.join.canAlerts": "Get the alerts below. You’ll see each one too.", // en
  "family.join.cant": "{name} won’t be able to read your messages or see who you talk to.", // en
  "family.join.leave": "You can ask to end it at any time. It ends 7 days later, or sooner if {name} agrees.", // en
  "family.join.yes": "Join", // en
  "family.join.joining": "Joining…", // en
  "family.join.sent": "Now {name} confirms on their phone", // en
  "family.join.back": "Use another code", // en
  "family.pending.title": "Waiting for {name}", // en
  "family.pending.text": "{name} confirms on their phone. Nothing changes until they do.", // en
  "family.pending.cancel": "Cancel", // en
  "family.pending.cancelled": "Cancelled. You’re not in a family.", // en
  "family.teen.title": "Your account is supervised by {name}", // en
  "family.teen.since": "Since {date}", // en
  "family.teen.setTitle": "What {name} has set", // en
  "family.teen.messages": "Who can message you", // en
  "family.teen.groups": "Who can add you to groups", // en
  "family.teen.channels": "Channels", // en
  "family.teen.meet": "Meet people", // en
  "family.teen.profile": "Who sees your status, photo, about and last seen", // en
  "family.teen.quiet": "Quiet hours", // en
  "family.teen.media": "Media from people who aren’t your contacts", // en
  "family.teen.mediaValue": "Waits for you to tap it", // en
  "family.teen.lockedNote": "These stay as {name} set them while you’re supervised. Ask them if you’d like one changed.", // en
  "family.teen.messagesContacts": "Your contacts", // en
  "family.teen.messagesApprove": "Your contacts, and people {name} says yes to", // en
  "family.teen.groupsContacts": "Your contacts", // en
  "family.teen.groupsApprove": "Only with {name}’s yes", // en
  "family.teen.groupsNobody": "Nobody. Invite links still work.", // en
  "family.teen.profileContacts": "Your contacts", // en
  "family.teen.profileNobody": "Nobody", // en
  "family.teen.sees.title": "What {name} sees", // en
  "family.teen.sees.groups": "When you join or leave a group, and how many people are in it", // en
  "family.teen.sees.size": "When a group you’re in reaches 30, 100 or 250 people", // en
  "family.teen.sees.requests": "When you get a message request, but not who it’s from", // en
  "family.teen.sees.approve": "Who wants to message you or add you to a group, so they can say yes or no", // en
  "family.teen.never.title": "What {name} never sees", // en
  "family.teen.never.messages": "Your messages, photos, voice notes, calls or status updates", // en
  "family.teen.never.who": "Who you talk to", // en
  "family.teen.never.groups": "Group names, or who is in them", // en
  "family.teen.never.note": "Parley can’t read your messages either. Every alert {name} gets also shows to you, in your chat with them.", // en
  "family.teen.askEnd": "Ask to end supervision", // en
  "family.teen.askEndSub": "{name} is told. It ends after 7 days, or sooner if they agree.", // en
  "family.teen.askEndTitle": "Ask to end supervision?", // en
  "family.teen.askEndBody": "{name} will be told. Supervision ends on {date}, or sooner if they agree. You can change your mind until then.", // en
  "family.teen.askEndAction": "Ask to end", // en
  "family.teen.asked": "{name} was told", // en
  "family.teen.ending": "Supervision ends on {date}", // en
  "family.teen.endingSub": "Or sooner, if {name} agrees.", // en
  "family.teen.keep": "Keep supervision", // en
  "family.teen.kept": "Supervision stays on. {name} was told.", // en
  "family.on": "On", // en
  "family.off": "Off", // en
  "family.quiet.span": "{from} to {to}", // en
  "family.setBy": "Set by {name}", // en
  "family.held": "{name} set this in Family. Ask them if you’d like it changed.", // en
  "family.quietRow": "Quiet hours", // en
  "family.quietRowSub": "{span}, set by {name}. Only {name}’s calls ring then.", // en
  "family.parent.pick": "Whose account", // en
  "family.parent.since": "Supervised since {date}", // en
  "family.parent.reach": "Who can reach {name}", // en
  "family.parent.messages": "Who can message {name}", // en
  "family.parent.groups": "Who can add {name} to groups", // en
  "family.parent.messagesContacts": "Contacts only", // en
  "family.parent.messagesContactsSub": "People {name} doesn’t know can’t start a chat", // en
  "family.parent.messagesApprove": "Contacts, and people you say yes to", // en
  "family.parent.messagesApproveSub": "Someone new waits for your yes before {name} sees anything from them", // en
  "family.parent.groupsContacts": "Contacts only", // en
  "family.parent.groupsContactsSub": "Only people {name} knows can add them", // en
  "family.parent.groupsApprove": "Ask me first", // en
  "family.parent.groupsApproveSub": "Each time someone adds {name} to a group, you say yes or no", // en
  "family.parent.groupsNobody": "Nobody", // en
  "family.parent.groupsNobodySub": "{name} can still join with an invite link someone sends them", // en
  "family.parent.use": "What {name} can use", // en
  "family.parent.channels": "Channels", // en
  "family.parent.channelsSub": "Following public channels", // en
  "family.parent.meet": "Meet people", // en
  "family.parent.meetSub": "Finding, and being found by, people they don’t know", // en
  "family.parent.profile": "Who sees their status, photo, about and last seen", // en
  "family.parent.profileContacts": "Contacts only", // en
  "family.parent.profileContactsSub": "Anyone else sees only their name", // en
  "family.parent.profileNobody": "Nobody", // en
  "family.parent.profileNobodySub": "No one sees their status, photo, about or last seen", // en
  "family.parent.profileGroup": "Profile", // en
  "family.parent.quiet": "Quiet hours", // en
  "family.parent.quietSub": "No alerts on {name}’s phone between these times. Your calls still ring.", // en
  "family.parent.quietFrom": "From", // en
  "family.parent.quietTo": "To", // en
  "family.parent.quietNote": "On {name}’s own clock, wherever they are.", // en
  "family.parent.media": "Media from people they don’t know", // en
  "family.parent.mediaSub": "Photos, videos and files from people who aren’t {name}’s contacts wait for a tap. Always on.", // en
  "family.parent.waiting": "Waiting for you", // en
  "family.parent.askMessage": "Wants to message {name}", // en
  "family.parent.askGroup_one": "Wants to add {name} to a group of {count} person", // en
  "family.parent.askGroup_other": "Wants to add {name} to a group of {count} people", // en
  "family.parent.askNote": "You see who is asking, so you can decide. You never see what they wrote.", // en
  "family.parent.allow": "Say yes", // en
  "family.parent.decline": "Say no", // en
  "family.parent.allowLabel": "Say yes to {name}", // en
  "family.parent.declineLabel": "Say no to {name}", // en
  "family.parent.allowedMessage": "Done. {name} sees it in their message requests.", // en
  "family.parent.allowedGroup": "Done. {name} is in the group now.", // en
  "family.parent.declined": "Done. {name} won’t see it.", // en
  "family.parent.endAsked": "{name} asked to end supervision", // en
  "family.parent.endAskedSub": "It ends on {date}. You can agree and end it now.", // en
  "family.parent.agree": "End it now", // en
  "family.parent.end": "Stop supervising", // en
  "family.parent.endTitle": "Stop supervising {name}?", // en
  "family.parent.endBody": "Their settings stay as they are now, and become theirs to change. You’ll both be told.", // en
  "family.parent.endAction": "Stop supervising", // en
  "family.parent.ended": "You no longer supervise {name}’s account", // en
  "family.parent.another": "Supervise another account", // en
  "family.parent.anotherSub": "Each teen has their own settings", // en
  "family.channelsOff.title": "Channels are off", // en
  "family.channelsOff.text": "{name} turned off channels for your account in Family. You can ask them about it.", // en
  "family.meetOff.title": "Meet people is off", // en
  "family.meetOff.text": "{name} turned off Meet people for your account, so people you don’t know can’t find you here.", // en
  "chats.voiceTranscriptsNoteLocal": "Your voice messages are written down on this device. The recording doesn’t leave it.", // en
  "chats.voiceTranscriptsNoteSoon": "This browser can write {language} down on this device once it has downloaded it, which starts with your next voice message. Until then, its speech service hears each recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteService": "To write a voice message down, this browser’s speech service hears the recording: Chrome sends it to Google, and Edge to Microsoft.", // en
  "chats.voiceTranscriptsNoteNone": "This browser can’t write voice messages down, so they’re sent without words.", // en
  "section.business": "Business tools", // en
  "home.businessSub": "Profile, hours, catalogue, labels", // en
  "home.businessOn": "On · {category}", // en
  "business.introTitle": "Parley for business", // en
  "business.introBody": "Everything a small shop needs, free: a business profile, opening hours, greeting and away notes, quick replies, labels and a catalogue. No fees per message, no ads, and your chats stay end-to-end encrypted.", // en
  "business.account": "Business account", // en
  "business.accountOn": "Customers see your business profile and the Business mark", // en
  "business.accountOff": "Turn on to use the tools below", // en
  "business.turnedOn": "Business tools are on", // en
  "business.turnedOff": "Business tools are off. Your profile is kept for when you turn them back on.", // en
  "business.cantLoad": "Business tools didn’t load. Check your connection and try again.", // en
  "business.profileTitle": "Business profile", // en
  "business.profileNote": "Your business profile is public: anyone on Parley who can see you can read it, as they can your name and photo.", // en
  "business.category": "Category", // en
  "business.description": "Description", // en
  "business.descriptionHint": "What you sell or do, in a line or two", // en
  "business.address": "Address", // en
  "business.addressHint": "Where customers can find you", // en
  "business.website": "Website", // en
  "business.websiteHint": "shop.example.com", // en
  "business.email": "Email", // en
  "business.emailHint": "orders@example.com", // en
  "business.notSet": "Not set", // en
  "business.saved": "Saved", // en
  "business.hoursTitle": "Opening hours", // en
  "business.hoursRow": "Hours", // en
  "business.hoursNone": "Not set, so customers never see you as closed", // en
  "business.hoursSummary": "{state} · {when}", // en
  "business.hoursSetHint": "While you’re closed, your away note shows by itself.", // en
  "business.hoursZone": "Time zone", // en
  "business.hoursZoneHint": "Your hours are kept in this time zone, so customers anywhere see when you’re open.", // en
  "business.hoursOpen": "Opens", // en
  "business.hoursClose": "Closes", // en
  "business.hoursOpenOn": "Opens on {day}", // en
  "business.hoursCloseOn": "Closes on {day}", // en
  "business.hoursAllDay": "Open 24 hours", // en
  "business.hoursClosed": "Closed", // en
  "business.hoursDay": "Open on {day}", // en
  "business.hoursPastMidnight": "Closes after midnight", // en
  "business.hoursSaved": "Opening hours saved", // en
  "business.hoursCleared": "Opening hours removed", // en
  "business.hoursRemove": "Remove opening hours", // en
  "business.hoursNoneOpen": "Open at least one day, or remove your opening hours.", // en
  "business.notesTitle": "Messages to customers", // en
  "business.notesNote": "These show in your customers’ own app. Nothing is sent as a message, so your chats stay end-to-end encrypted.", // en
  "business.greeting": "Greeting", // en
  "business.greetingSub": "Shows at the top of a new chat with you", // en
  "business.greetingPlaceholder": "Hi! Thanks for getting in touch. How can we help?", // en
  "business.away": "Away note", // en
  "business.awaySub": "Shows above the message box while you’re closed", // en
  "business.awayPlaceholder": "We’re closed right now. We’ll reply as soon as we open.", // en
  "business.awayNow": "Away now", // en
  "business.awayNowSub": "Show your away note now, whatever your hours say", // en
  "business.awayNowNeedsNote": "Write an away note first, then turn on Away now.", // en
  "business.toolsTitle": "Tools", // en
  "business.quickReplies": "Quick replies", // en
  "business.quickRepliesSub": "Type / in a chat to use one", // en
  "business.labels": "Labels", // en
  "business.labelsSub": "Sort your chats: New customer, Paid…", // en
  "business.catalogue": "Catalogue", // en
  "business.catalogueSub": "Show what you sell, and send it into any chat", // en
  "business.preview": "See your profile as customers do", // en
  "business.previewTitle": "Your business profile", // en
  "business.free": "Free for every business. No fees per message, no paid badges, no ads.", // en
  "business.category.shop": "Shop", // en
  "business.category.food": "Food and drink", // en
  "business.category.grocery": "Grocery", // en
  "business.category.clothing": "Clothing and shoes", // en
  "business.category.beauty": "Beauty, salon and spa", // en
  "business.category.health": "Health and medical", // en
  "business.category.education": "Education and tuition", // en
  "business.category.professional": "Professional services", // en
  "business.category.home": "Home services and repairs", // en
  "business.category.auto": "Cars and bikes", // en
  "business.category.travel": "Travel and hotels", // en
  "business.category.events": "Events and photography", // en
  "business.category.tech": "Phones, computers and electronics", // en
  "business.category.other": "Other business", // en
  "business.quick.title": "Quick replies", // en
  "business.quick.empty": "No quick replies yet. Save the answers you give most, then type / in any chat to send one.", // en
  "business.quick.add": "New quick reply", // en
  "business.quick.edit": "Edit quick reply", // en
  "business.quick.shortcut": "Shortcut", // en
  "business.quick.shortcutHint": "Letters and numbers, no spaces", // en
  "business.quick.text": "Reply", // en
  "business.quick.delete": "Delete quick reply", // en
  "business.quick.taken": "Another quick reply already has this shortcut.", // en
  "business.quick.limit": "You can save up to {max} quick replies.", // en
  "business.quick.defaultThanks": "Thank you for your order! We’ll let you know as soon as it’s ready.", // en
  "business.quick.defaultShortcut": "thanks", // en
  "business.quick.saved": "Quick reply saved", // en
  "business.quick.deleted": "Quick reply deleted", // en
  "business.labels.title": "Labels", // en
  "business.labels.hint": "Put labels on chats from a chat’s menu or its info, then filter by them in Chats.", // en
  "business.labels.add": "New label", // en
  "business.labels.edit": "Edit label", // en
  "business.labels.name": "Label name", // en
  "business.labels.color": "Colour", // en
  "business.labels.colorName": "Colour {n}", // en
  "business.labels.delete": "Delete label", // en
  "business.labels.deleteTitle": "Delete this label?", // en
  "business.labels.deleteBody": "It comes off every chat it’s on. The chats stay as they are.", // en
  "business.labels.chats_one": "{count} chat", // en
  "business.labels.chats_other": "{count} chats", // en
  "business.labels.limit": "You can have up to {max} labels.", // en
  "business.labels.empty": "No labels yet.", // en
  "business.labels.default.newCustomer": "New customer", // en
  "business.labels.default.newOrder": "New order", // en
  "business.labels.default.pendingPayment": "Pending payment", // en
  "business.labels.default.paid": "Paid", // en
  "business.labels.default.orderComplete": "Order complete", // en
  "business.items.title": "Catalogue", // en
  "business.items.empty": "Add what you sell: a photo, a name and a price. Customers see it on your profile, and you can send any item into a chat.", // en
  "business.items.add": "Add item", // en
  "business.items.edit": "Edit item", // en
  "business.items.count": "{count} of {max}", // en
  "business.items.photos": "Photos", // en
  "business.items.addPhoto": "Add photo", // en
  "business.items.removePhoto": "Remove photo", // en
  "business.items.photosHint": "Up to {max} photos. The first one shows in your catalogue.", // en
  "business.items.name": "Name", // en
  "business.items.price": "Price", // en
  "business.items.priceHint": "Leave empty to show no price", // en
  "business.items.currency": "Currency", // en
  "business.items.description": "Description", // en
  "business.items.link": "Link", // en
  "business.items.linkHint": "A web page for this item, if it has one", // en
  "business.items.delete": "Remove from catalogue", // en
  "business.items.deleteTitle": "Remove this item?", // en
  "business.items.deleteBody": "It goes from your catalogue. Cards you’ve already sent stay in their chats.", // en
  "business.items.saved": "Item saved", // en
  "business.items.removed": "Item removed", // en
  "business.items.uploading": "Adding photo…", // en
  "business.items.full": "Your catalogue is full ({max} items). Remove one to add another.", // en
  "business.items.photoFailed": "That photo couldn’t be added. Try another one.", // en
  "autoDownload.roaming": "When roaming", // en
  "autoDownload.roamingNote": "What’s ticked downloads by itself while your phone is roaming. Anything else waits for a tap.", // en
  "autoDownload.roamingUnknown": "What’s ticked downloads by itself while your phone is roaming. This device can’t tell when it’s roaming, so on mobile data it follows the mobile data list. The Android app can tell.", // en
  "autoDownload.strangers": "From people who aren’t your contacts", // en
  "autoDownload.strangersOn": "Only when you tap", // en
  "autoDownload.strangersOff": "As the lists above say", // en
  "autoDownload.strangersSwitch": "Only when you tap, from people who aren’t your contacts", // en
  "cleanup.title": "Remove old media from this device", // en
  "cleanup.off": "Off", // en
  "cleanup.30d": "After 30 days", // en
  "cleanup.90d": "After 90 days", // en
  "cleanup.1y": "After 1 year", // en
  "cleanup.offSub": "Media stays on this device until you delete it", // en
  "cleanup.30dSub": "For a phone that’s short on space", // en
  "cleanup.90dSub": "Keeps about the last three months", // en
  "cleanup.1ySub": "Keeps about the last year", // en
  "cleanup.note": "Media this device has kept for longer goes, when Parley opens and once a day. Starred messages, your saved files and chat theme photos keep theirs. Only the copy on this device goes: the message stays, and its media downloads again when you open it.", // en
  "cleanup.pending": "Runs when Parley opens, and once a day after that.", // en
  "cleanup.last_one": "Last run {when}: removed {count} file, freeing {size}.", // en
  "cleanup.last_other": "Last run {when}: removed {count} files, freeing {size}.", // en
  "cleanup.lastNone": "Last run {when}: nothing was old enough to remove.", // en
  "cleanup.done_one": "Removed {count} old file from this device, freeing {size}", // en
  "cleanup.done_other": "Removed {count} old files from this device, freeing {size}", // en
  "cleanup.doneNone": "Nothing on this device is old enough to remove yet", // en
  "manage.legendPhotos": "Photos", // en
  "manage.legendVideos": "Videos", // en
  "manage.legendAudio": "Audio", // en
  "manage.legendDocuments": "Documents", // en
  "manage.legendOtherMedia": "Other media", // en
  "manage.kindValue": "{kind} {size}", // en
  "manage.barKinds": "Storage this browser gives Parley. Media: {kinds}. Other data: {other}. Free: {free}.", // en
  "manage.biggest": "Biggest files", // en
  "manage.biggestSub": "Everything on this device, largest first, with its chat and date", // en
  "manage.rowLabel": "{name}, {place}, {date}, {size}", // en
  "manage.showMore_one": "Show {count} more", // en
  "manage.showMore_other": "Show {count} more", // en
  "manage.dupes": "Duplicates", // en
  "manage.dupesChecking": "Looking for copies…", // en
  "manage.dupesCheckingCount_one": "Comparing {count} file…", // en
  "manage.dupesCheckingCount_other": "Comparing {count} files…", // en
  "manage.dupesNone": "None found", // en
  "manage.dupesFound_one": "{count} extra copy · {size} to free", // en
  "manage.dupesFound_other": "{count} extra copies · {size} to free", // en
  "manage.dupesFree": "{size} to free", // en
  "manage.dupesSub_one": "{count} extra copy of a file kept here", // en
  "manage.dupesSub_other": "{count} extra copies of files kept here", // en
  "manage.dupesAll": "Keep one of each", // en
  "manage.dupesAllBody": "One copy of each file stays on this device. The others leave it: their messages stay, and download again when you open them.", // en
  "manage.copies_one": "{count} copy · {size}", // en
  "manage.copies_other": "{count} copies · {size} each", // en
  "manage.frees": "Frees {size}", // en
  "manage.keep": "Keep", // en
  "manage.keepWhich": "Which copy to keep", // en
  "manage.keepThis": "Keep this copy: {name}, {place}, {date}", // en
  "manage.keepOne": "Keep one, delete the rest", // en
  "manage.dupesEmptyTitle": "No duplicates on this device", // en
  "manage.dupesEmptyText": "When the same file is kept here twice, sent in two chats or sent again, it shows here.", // en
  "manage.dupesNote": "Copies are found by what’s in them, not their names, and only among files that are wholly on this device. The copies you delete stay in their chats and download again when you open them.", // en
  "strict.lineMedia": "Media from strangers waits until you tap it", // en
};

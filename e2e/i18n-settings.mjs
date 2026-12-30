// Settings, status, broadcast lists and group admin in other languages, across two browsers. Fleur (a
// computer) uses Parley in French and Ravi (a phone) in Hindi. Each opens every Settings section and finds its
// main labels by role, opens Linked devices and the link sheet, posts a status and sees the other's, makes a
// broadcast list and opens its info, and makes a group and sets one of its permissions. Hindi pages are
// checked for Latin words left over (Hindi is written in Devanagari), French ones for the English words these
// screens used. Last, Ravi switches to Arabic: the settings rows, the back button and the privacy choices run
// right to left. Screenshots go to OUT: the settings list, the privacy section and a status in each language.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "i18n-settings");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const FLEUR = { name: "Fleur Martin", handle: `fleur${R}`, pw: "Settings-french-1" };
const RAVI = { name: "Ravi Sharma", handle: `ravi${R}`, pw: "Settings-hindi-2" };
const T = 20000;
const NB = " ";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
let passed = 0;
const log = (ok, label, extra = "") => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, name) });
};
const errors = [];
const track = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat|did not match|Minified React error #4(18|23|25)|missing key/i.test(m.text())) errors.push(`${who} console: ${m.text().slice(0, 160)}`);
  });
  return page;
};
const box = async (locator) => {
  const b = await locator.boundingBox();
  if (!b) throw new Error("not on screen");
  return b;
};
const middle = (b) => b.x + b.width / 2;

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Settings → Appearance → Language opens the list in a sheet (language-picker.tsx, LanguageSetting). Its row is found by
// its globe, since its name is in whatever language the page is in.
async function openLanguages(page, native) {
  const radio = page.getByRole("radio", { name: new RegExp(native) }).first();
  if (await radio.isVisible().catch(() => false)) return;
  await page.locator("button:has(svg.lucide-globe)").first().click();
  await radio.waitFor({ timeout: 30_000 });
}

// Settings → Appearance → Language. The rows are named in their own language, so these never change.
// A click that lands before the page has hydrated does nothing, so it tries again.
async function chooseLanguage(page, native, lang, dir) {
  await page.goto(`${BASE}/settings/appearance`);
  for (let i = 0; ; i++) {
    await openLanguages(page, native);
    await page.getByRole("radiogroup", { name: /./ }).getByRole("radio", { name: new RegExp(native) }).click();
    const done = await page
      .waitForFunction(([l, d]) => document.documentElement.lang === l && document.documentElement.dir === d, [lang, dir], { timeout: i < 3 ? 4000 : T })
      .then(() => true, () => false);
    if (done) return;
    if (i >= 3) throw new Error(`the language didn't change to ${lang}`);
  }
  // The page turns at once, but a reload is drawn from the account's saved language, which arrives a moment later.
  // Wait until the server draws a fresh page in it, so the reloads below read what was chosen.
  for (let n = 0; n < 60; n++) {
    const html = await page.evaluate(() => fetch("/settings/appearance", { credentials: "same-origin" }).then((r) => r.text())).catch(() => "");
    if (new RegExp(`<html[^>]*\\blang="${lang}"`).test(html)) return;
    await page.waitForTimeout(250);
  }
  throw new Error(`the server didn't keep ${lang}`);
}

// Hindi and Arabic: any Latin word of three or more letters in the accessibility tree that isn't a name, a
// role, a product or a brand name.
const ROLE_WORDS = /^(textbox|button|link|heading|img|list|listitem|menu|menuitem|menuitemradio|tab|tablist|switch|dialog|region|navigation|complementary|main|banner|toolbar|status|alert|option|radio|radiogroup|checkbox|group|text|separator|paragraph|article|contentinfo|search|level|checked|disabled|expanded|pressed|selected|time|generic|figure|timer|note|document|application|slider|progressbar|tooltip|false|true|mixed|placeholder|url)$/;
const PRODUCT_WORDS = ["parley", "plus", "chrome", "edge", "safari", "firefox", "linux", "pin", "enter", "shift", "zip", "json", "iphone", "ipad", "wifi", "google", "microsoft"];
async function latinLeft(scope, names) {
  const ok = new Set([...PRODUCT_WORDS, ...names.flatMap((s) => s.split(/[^A-Za-z]+/)).map((w) => w.toLowerCase())]);
  const tree = await scope.ariaSnapshot({ timeout: T });
  const words = new Set();
  for (const line of tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l))) {
    for (const w of line.match(/[A-Za-z]{3,}/g) ?? []) if (!ok.has(w.toLowerCase()) && !ROLE_WORDS.test(w)) words.add(w);
  }
  return [...words];
}

// French is written in Latin letters too, so there the check is for the English words these screens used.
const ENGLISH = ["Settings", "Account", "Privacy", "Linked", "Appearance", "Languages", "Accessibility", "Help", "Sign", "Save", "Change", "Password", "Blocked", "Everyone", "Nobody", "Download", "Delete", "Username", "Status", "Updates", "Recent", "Viewed", "Share", "Read", "receipts", "Typing", "Display", "History", "Sounds", "Previews", "Default", "Larger", "Largest", "Motion", "Common", "questions", "Keep", "Clear", "Turn", "Show", "Only", "None", "Unknown", "Loading", "Allow", "Chats", "Recipients", "recipient", "Broadcast", "Nothing", "yet", "Group", "permissions", "members", "Edit"];
async function englishWords(scope) {
  const tree = await scope.ariaSnapshot({ timeout: T });
  const found = new Set();
  for (const line of tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l))) for (const w of line.replace(/^\s*- [a-z]+\b/, "").match(/[A-Za-z]+/g) ?? []) if (ENGLISH.includes(w)) found.add(w);
  return [...found];
}

// Every word each screen is checked for, in French and in Hindi. Strings with a space before ? or : in French
// use a no-break space, as the catalogue does.
const L = {
  fr: {
    settings: "Paramètres",
    rows: ["Compte", "Confidentialité", "Appareils connectés", "Discussions", "Notifications", "Apparence", "Vos données", "Aide et informations"],
    signOut: "Se déconnecter",
    account: { title: "Compte", buttons: ["Modifier le nom", "Configurer"], password: "Changer de mot de passe", recovery: "Code de récupération", createCode: "Créer un code", saveUsername: "Changer de nom d’utilisateur", username: "Nom d’utilisateur", current: "Mot de passe actuel", del: /^Supprimer le compte/, delSheet: `Supprimer votre compte${NB}?`, keep: "Garder le compte" },
    privacy: { title: "Confidentialité", photo: "Photo de profil", everyone: "Tout le monde", status: "Statut", except: "Mes contacts sauf…", contacts: "Mes contacts", hideSheet: "Masquer mon statut pour…", none: "Tous vos contacts verront vos statuts", one: "1 personne ne verra pas vos statuts", done: "Terminé", receipts: "Confirmations de lecture", blocked: "Bloqués", blockedTitle: "Bloqués", noneBlocked: "Personne n’est bloqué" },
    devices: { title: "Appareils connectés", lead: "Utiliser Parley dans un autre navigateur", signedIn: "Connectés", row: /Chrome sur Linux/, active: /^en ligne$/, link: "Associer un nouvel appareil" },
    chats: { title: "Discussions", display: "Affichage", enter: "Entrée pour envoyer", opensOn: "La liste des discussions s’ouvre sur", unread: "Non lues", download: "Téléchargement auto des médias", wifi: "Wi-Fi uniquement", timer: /^Messages éphémères par défaut/, timerSheet: "Messages éphémères par défaut", h24: /^24 heures/, timerOn: `Nouvelles discussions${NB}: 24 heures`, lockedShow: "Afficher les discussions verrouillées dans la liste", clearAll: /^Vider toutes les discussions/, clearSheet: `Vider toutes les discussions${NB}?`, cancel: "Annuler" },
    notifications: { title: "Notifications", desktop: "Alertes sur ordinateur", phone: "Alertes sur ce téléphone", closed: "Alertes quand Parley est fermé", sounds: "Sons", tone: "Son des messages", glass: /^Cristal/, play: "Écouter Cristal" },
    appearance: { title: "Apparence", theme: "Thème" },
    accessibility: { title: "Accessibilité", motion: "Réduire les animations", size: "Taille du texte", larger: "Grande" },
    storage: { title: "Vos données", saved: "Enregistré pour votre compte", texts: "Messages texte", download: /^Télécharger mes données/, action: "Télécharger" },
    help: { title: "Aide et informations", again: /^Configurer Parley à nouveau/, faq: /^Comment trouver quelqu’un/, questions: "Questions fréquentes", keys: /^Raccourcis clavier/ },
    updates: { title: "Actualités", add: "Ajouter à mon statut", text: "Texte du statut", share: "Partager le statut", one: "1 statut ·", mine: "Mon statut, 1 statut", viewer: `Statut de ${FLEUR.name}`, noViews: "Pas encore de vues", close: "Fermer les statuts", theirs: new RegExp(`^${RAVI.name}\\s: `), status: "Bonjour de Paris" },
    broadcast: { title: "Nouvelle liste de diffusion", zero: "0 sur 256 sélectionnés", one: "1 sur 256 sélectionnés", next: "Suivant", name: "Nom de la liste", create: "Créer la liste de diffusion", empty: "Rien d’envoyé pour l’instant", info: "Infos de la liste de diffusion", subtitle: "Liste de diffusion · 1 destinataire", list: "Famille" },
    group: { search: "Rechercher des personnes", next: "Suivant", name: "Nom du groupe", create: "Créer le groupe", perms: "Autorisations du groupe", send: "Envoyer des messages", admins: "Admins seulement", summary: "Seuls les admins peuvent modifier les infos et écrire", group: "Équipe" },
    newChat: "Nom, nom d’utilisateur ou téléphone",
  },
  hi: {
    settings: "सेटिंग्स",
    rows: ["खाता", "प्राइवेसी", "लिंक किए गए डिवाइस", "चैट", "नोटिफ़िकेशन", "दिखावट", "आपका डेटा", "मदद और जानकारी"],
    signOut: "साइन आउट करें",
    account: { title: "खाता", buttons: ["नाम बदलें", "सेट अप करें"], password: "पासवर्ड बदलें", recovery: "रिकवरी कोड", createCode: "नया कोड बनाएँ", saveUsername: "यूज़रनेम बदलें", username: "यूज़रनेम", current: "मौजूदा पासवर्ड", del: /^खाता डिलीट करें/, delSheet: "अपना खाता डिलीट करें?", keep: "खाता रखें" },
    privacy: { title: "प्राइवेसी", photo: "प्रोफ़ाइल फ़ोटो", everyone: "सभी", status: "स्टेटस", except: "मेरे कॉन्टैक्ट, इनको छोड़कर…", contacts: "मेरे कॉन्टैक्ट", hideSheet: "स्टेटस इनसे छिपाएँ…", none: "आपके सभी कॉन्टैक्ट आपके अपडेट देखेंगे", one: "1 व्यक्ति आपके अपडेट नहीं देखेगा", done: "हो गया", receipts: "पढ़ने की रसीद", blocked: "ब्लॉक किए गए", blockedTitle: "ब्लॉक किए गए", noneBlocked: "किसी को ब्लॉक नहीं किया गया है" },
    devices: { title: "लिंक किए गए डिवाइस", lead: "किसी दूसरे ब्राउज़र पर Parley इस्तेमाल करें", signedIn: "साइन इन", row: /Linux पर Chrome/, active: /^ऑनलाइन$/, link: "नया डिवाइस लिंक करें" },
    chats: { title: "चैट", display: "डिस्प्ले", enter: "Enter से भेजें", opensOn: "चैट सूची इस पर खुले", unread: "अपठित", download: "मीडिया अपने-आप डाउनलोड", wifi: "सिर्फ़ Wi-Fi", timer: /^डिफ़ॉल्ट गायब होने वाले मैसेज/, timerSheet: "डिफ़ॉल्ट गायब होने वाले मैसेज", h24: /^24 घंटे/, timerOn: "नई चैट में टाइमर: 24 घंटे", lockedShow: "लॉक की गई चैट को चैट सूची में दिखाएँ", clearAll: /^सभी चैट खाली करें/, clearSheet: "सभी चैट खाली करें?", cancel: "रद्द करें" },
    notifications: { title: "नोटिफ़िकेशन", desktop: "डेस्कटॉप नोटिफ़िकेशन", phone: "इस फ़ोन पर सूचनाएँ", closed: "Parley बंद होने पर नोटिफ़िकेशन", sounds: "आवाज़", tone: "मैसेज टोन", glass: /^ग्लास/, play: "ग्लास चलाएँ" },
    appearance: { title: "दिखावट", theme: "थीम" },
    accessibility: { title: "सुलभता", motion: "एनिमेशन कम करें", size: "टेक्स्ट का साइज़", larger: "बड़ा" },
    storage: { title: "आपका डेटा", saved: "आपके खाते में सेव", texts: "टेक्स्ट मैसेज", download: /^मेरा डेटा डाउनलोड करें/, action: "डाउनलोड करें" },
    help: { title: "मदद और जानकारी", again: /^Parley फिर से सेट अप करें/, faq: /^मैं किसी को कैसे ढूँढूँ/, questions: "आम सवाल", keys: /^कीबोर्ड शॉर्टकट/ },
    updates: { title: "अपडेट", add: "मेरे स्टेटस में जोड़ें", text: "स्टेटस का टेक्स्ट", share: "अपडेट शेयर करें", one: "1 अपडेट ·", mine: "मेरा स्टेटस, 1 अपडेट", viewer: `${RAVI.name} का अपडेट`, noViews: "अभी किसी ने नहीं देखा", close: "अपडेट बंद करें", theirs: new RegExp(`^${FLEUR.name}: `), status: "दिल्ली से नमस्ते" },
    broadcast: { title: "नई ब्रॉडकास्ट लिस्ट", zero: "256 में से 0 चुने गए", one: "256 में से 1 चुने गए", next: "आगे", name: "लिस्ट का नाम", create: "ब्रॉडकास्ट लिस्ट बनाएँ", empty: "अभी कुछ नहीं भेजा गया", info: "ब्रॉडकास्ट लिस्ट की जानकारी", subtitle: "ब्रॉडकास्ट लिस्ट · 1 प्राप्तकर्ता", list: "परिवार" },
    group: { search: "लोगों को खोजें", next: "आगे", name: "ग्रुप का नाम", create: "ग्रुप बनाएँ", perms: "ग्रुप की अनुमतियाँ", send: "मैसेज भेजना", admins: "सिर्फ़ एडमिन", summary: "सिर्फ़ एडमिन जानकारी बदल सकते हैं और मैसेज भेज सकते हैं", group: "टीम" },
    newChat: "नाम, यूज़रनेम या फ़ोन नंबर",
  },
};

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const A = track(await ctxA.newPage(), "fleur");
const B = track(await ctxB.newPage(), "ravi");
// Words people wrote (names, the status texts, the list and group names) are never translated. App names are never
// translated either: the import copy names WhatsApp, Telegram, Messenger, Instagram and iMessage.
const names = [FLEUR.name, RAVI.name, FLEUR.handle, RAVI.handle, "Bonjour de Paris", "Famille", "Équipe", "WhatsApp", "Telegram", "Messenger", "Instagram", "iMessage"];

// The left-over-words check for a page: Latin words in Hindi, English words in French.
async function noEnglish(page, lang, where) {
  // Channels other people made (Updates lists some to follow) are named in their own words, not Parley's.
  const theirs = await page.locator('section[aria-labelledby="updates-channels"] .inset-rows').allInnerTexts().catch(() => []);
  const left = lang === "hi" ? await latinLeft(page.locator("body"), [...names, ...theirs]) : await englishWords(page.locator("body"));
  log(left.length === 0, `${lang}: no English on ${where}`, left.join(", "));
}

async function settingsTour(page, lang, prefix) {
  const s = L[lang];
  const sectionHeading = (name) => page.getByRole("heading", { level: 1, name, exact: true });

  await page.goto(`${BASE}/settings`);
  await check(`${lang}: Settings is titled ${s.settings}`, page.getByRole("heading", { name: s.settings, exact: true }).waitFor({ timeout: T }));
  for (const row of s.rows) await check(`${lang}: settings row “${row}”`, page.getByRole("link", { name: new RegExp(`^${row}`) }).first().waitFor({ timeout: T }));
  await check(`${lang}: ${s.signOut}`, page.getByRole("button", { name: s.signOut, exact: true }).waitFor({ timeout: T }));
  await shot(page, `${prefix}-settings-list.png`);
  await noEnglish(page, lang, "the settings list");

  // Account
  await page.goto(`${BASE}/settings/account`);
  await check(`${lang}: Account heading`, sectionHeading(s.account.title).waitFor({ timeout: T }));
  for (const name of s.account.buttons) await check(`${lang}: account button “${name}”`, page.getByRole("button", { name, exact: true }).first().waitFor({ timeout: T }));
  await check(`${lang}: username field`, page.getByRole("textbox", { name: s.account.username, exact: true }).waitFor({ timeout: T }));
  // A Save button shows only once there is something to save: typing a new username brings it, putting it back takes it away.
  const handleField = page.getByRole("textbox", { name: s.account.username, exact: true });
  const handleWas = await handleField.inputValue();
  await handleField.fill(`${handleWas}x`);
  await check(`${lang}: account button “${s.account.saveUsername}” once the username changes`, page.getByRole("button", { name: s.account.saveUsername, exact: true }).waitFor({ timeout: T }));
  await handleField.fill(handleWas);
  await check(`${lang}: and gone again when it is put back`, page.getByRole("button", { name: s.account.saveUsername, exact: true }).waitFor({ state: "detached", timeout: T }));
  await check(`${lang}: current password field`, page.getByRole("textbox", { name: s.account.current, exact: true }).waitFor({ timeout: T }));
  // Change password, like Save, comes in under the fields once something is typed.
  await page.getByRole("textbox", { name: s.account.current, exact: true }).fill("x");
  await check(`${lang}: account button “${s.account.password}” once a password is typed`, page.getByRole("button", { name: s.account.password, exact: true }).waitFor({ timeout: T }));
  await page.getByRole("textbox", { name: s.account.current, exact: true }).fill("");
  // The recovery code is a row that opens its own sheet.
  await page.getByRole("button", { name: new RegExp(`^${s.account.recovery}`) }).first().click();
  await check(`${lang}: recovery sheet button “${s.account.createCode}”`, page.getByRole("dialog", { name: s.account.recovery }).getByRole("button", { name: s.account.createCode, exact: true }).waitFor({ timeout: T }));
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: s.account.recovery }).waitFor({ state: "detached", timeout: T }).catch(() => {});
  // On a computer the list beside the page has its own Delete account row too: the page's is the last.
  await page.getByRole("button", { name: s.account.del }).last().click();
  await check(`${lang}: delete account asks first`, page.getByRole("dialog", { name: s.account.delSheet }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Account");
  await page.getByRole("dialog", { name: s.account.delSheet }).getByRole("button", { name: s.account.keep, exact: true }).click();

  // Privacy
  await page.goto(`${BASE}/settings/privacy`);
  await check(`${lang}: Privacy heading`, sectionHeading(s.privacy.title).waitFor({ timeout: T }));
  // Each choice is a row that opens its own sheet: a radio group named by the row's title.
  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const choiceRow = (title) => page.getByRole("button", { name: new RegExp(`^${escapeRe(title)}`) }).first();
  const sheetHas = async (title, option) => {
    await choiceRow(title).click();
    const group = page.getByRole("menu", { name: title, exact: true });
    await group.getByRole("menuitemradio", { name: new RegExp(`^${escapeRe(option)}`) }).waitFor({ timeout: T });
    await page.keyboard.press("Escape");
    await group.waitFor({ state: "detached", timeout: T });
  };
  await check(`${lang}: profile photo choices`, sheetHas(s.privacy.photo, s.privacy.everyone));
  await check(`${lang}: status row`, choiceRow(s.privacy.status).waitFor({ timeout: T }));
  await check(`${lang}: read receipts switch`, page.getByRole("switch", { name: s.privacy.receipts }).waitFor({ timeout: T }));
  await check(`${lang}: blocked group`, page.getByText(s.privacy.blockedTitle, { exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: nobody blocked yet`, page.getByText(s.privacy.noneBlocked, { exact: true }).waitFor({ timeout: T }));
  await choiceRow(s.privacy.status).click();
  await page.getByRole("radio", { name: s.privacy.except }).click();
  const sheet = page.getByRole("dialog", { name: s.privacy.hideSheet });
  await check(`${lang}: the status people sheet opens`, sheet.getByText(s.privacy.none, { exact: true }).waitFor({ timeout: T }));
  await sheet.getByRole("button", { name: new RegExp(lang === "fr" ? RAVI.name : FLEUR.name) }).click();
  await check(`${lang}: picking one person counts them`, sheet.getByText(s.privacy.one, { exact: true }).waitFor({ timeout: T }));
  await shot(page, `${prefix}-status-privacy-sheet.png`);
  await sheet.getByRole("button", { name: s.privacy.done, exact: true }).click();
  await sheet.waitFor({ state: "hidden", timeout: T });
  // Back to all contacts, so the other person sees this one's status later on. The status sheet opens fresh at its hash.
  await page.goto(`${BASE}/settings/privacy#status`);
  await page.getByRole("radio", { name: new RegExp(`^${escapeRe(s.privacy.contacts)}`) }).first().click();
  await page.getByRole("radio", { name: new RegExp(`^${escapeRe(s.privacy.contacts)}`), checked: true }).first().waitFor({ timeout: T });
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, `${prefix}-privacy.png`);
  await noEnglish(page, lang, "Privacy");

  // Linked devices
  await page.goto(`${BASE}/settings/devices`);
  await check(`${lang}: Linked devices heading`, sectionHeading(s.devices.title).waitFor({ timeout: T }));
  await check(`${lang}: devices lead`, page.getByText(s.devices.lead, { exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: signed-in group`, page.getByRole("heading", { name: s.devices.signedIn, exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: this device's row is in ${lang}`, page.getByText(s.devices.row).first().waitFor({ timeout: T }));
  await check(`${lang}: online now`, page.getByText(s.devices.active).filter({ visible: true }).first().waitFor({ timeout: T }));
  await noEnglish(page, lang, "Linked devices");
  await page.getByRole("button", { name: s.devices.link, exact: true }).click();
  await check(`${lang}: the link sheet opens`, page.getByRole("dialog", { name: s.devices.link }).waitFor({ timeout: T }));
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: s.devices.link }).waitFor({ state: "hidden", timeout: T });

  // Chats
  await page.goto(`${BASE}/settings/chats`);
  await check(`${lang}: Chats heading`, sectionHeading(s.chats.title).waitFor({ timeout: T }));
  // Enter sending is for a computer's keyboard: a phone doesn't list it (nor its Display group).
  const wide = (page.viewportSize()?.width ?? 0) >= 768;
  if (wide) {
    await check(`${lang}: display group`, page.getByRole("heading", { name: s.chats.display, exact: true }).waitFor({ timeout: T }));
    await check(`${lang}: enter-sends switch`, page.getByRole("switch", { name: s.chats.enter }).waitFor({ timeout: T }));
  } else {
    await check(`${lang}: no enter-sends switch on a phone`, page.getByRole("switch", { name: s.chats.enter }).count().then((n) => { if (n) throw new Error("shown on a phone"); }));
  }
  await check(`${lang}: chat list filter`, page.getByRole("tablist", { name: s.chats.opensOn }).getByRole("tab", { name: s.chats.unread }).waitFor({ timeout: T }));
  await check(`${lang}: locked chats switch`, page.getByRole("switch", { name: s.chats.lockedShow }).waitFor({ timeout: T }));
  await page.getByRole("button", { name: s.chats.timer }).click();
  const timer = page.getByRole("menu", { name: s.chats.timerSheet });
  await timer.getByRole("menuitemradio", { name: s.chats.h24 }).click();
  await check(`${lang}: the default timer reads “${s.chats.timerOn}”`, page.getByRole("button", { name: s.chats.timer }).getByText(s.chats.timerOn, { exact: true }).waitFor({ timeout: T }));
  await page.getByRole("button", { name: s.chats.clearAll }).click();
  const clear = page.getByRole("alertdialog", { name: s.chats.clearSheet });
  await check(`${lang}: clear all asks first`, clear.waitFor({ timeout: T }));
  await clear.getByRole("button", { name: s.chats.cancel, exact: true }).click();
  await clear.waitFor({ state: "hidden", timeout: T });
  await noEnglish(page, lang, "Chats");

  // Notifications
  await page.goto(`${BASE}/settings/notifications`);
  await check(`${lang}: Notifications heading`, sectionHeading(s.notifications.title).waitFor({ timeout: T }));
  // The row is named for the device: alerts on a computer, or on this phone.
  const onPhone = (page.viewportSize()?.width ?? 1280) < 768;
  await check(`${lang}: alerts row for this ${onPhone ? "phone" : "computer"}`, page.getByText(onPhone ? s.notifications.phone : s.notifications.desktop, { exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: alerts-when-closed switch`, page.getByRole("switch", { name: s.notifications.closed }).waitFor({ timeout: T }));
  await check(`${lang}: sounds switch`, page.getByRole("switch", { name: s.notifications.sounds, exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: message tones`, page.getByRole("radiogroup", { name: s.notifications.tone }).getByRole("radio", { name: s.notifications.glass }).waitFor({ timeout: T }));
  await check(`${lang}: tone preview button`, page.getByRole("button", { name: s.notifications.play, exact: true }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Notifications");

  // Appearance (its language list names each language in itself, so no word check here)
  await page.goto(`${BASE}/settings/appearance`);
  await check(`${lang}: Appearance heading`, sectionHeading(s.appearance.title).waitFor({ timeout: T }));
  // Accessibility is part of Appearance preferences now: the old link lands on the same page.
  await page.goto(`${BASE}/settings/accessibility`);
  await check(`${lang}: old Accessibility link shows Appearance preferences`, sectionHeading(s.appearance.title).waitFor({ timeout: T }));
  await check(`${lang}: reduce motion switch`, page.getByRole("switch", { name: s.accessibility.motion }).waitFor({ timeout: T }));
  // Text size is a slider now (Telegram's), named in the page's language.
  await check(`${lang}: text sizes`, page.getByRole("slider", { name: s.accessibility.size, exact: true }).waitFor({ timeout: T }));

  // Your data
  await page.goto(`${BASE}/settings/storage`);
  await check(`${lang}: Your data heading`, sectionHeading(s.storage.title).waitFor({ timeout: T }));
  await check(`${lang}: saved-for-your-account group`, page.getByRole("heading", { name: s.storage.saved, exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: text messages row`, page.getByText(s.storage.texts, { exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: download row`, page.getByText(s.storage.download).first().waitFor({ timeout: T }));
  await check(`${lang}: download button`, page.getByRole("button", { name: s.storage.action, exact: true }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Your data");

  // Help
  await page.goto(`${BASE}/settings/help`);
  await check(`${lang}: Help heading`, sectionHeading(s.help.title).waitFor({ timeout: T }));
  await check(`${lang}: first question, closed`, page.getByRole("button", { name: s.help.faq, expanded: false }).waitFor({ timeout: T }));
  // Keyboard shortcuts are listed on a computer only.
  if ((page.viewportSize()?.width ?? 0) >= 768) await check(`${lang}: shortcuts row`, page.getByRole("button", { name: s.help.keys }).waitFor({ timeout: T }));
  await check(`${lang}: the common questions`, page.getByRole("heading", { name: s.help.questions, exact: true }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Help");
}

async function postStatus(page, lang, prefix) {
  const u = L[lang].updates;
  await page.goto(`${BASE}/updates`);
  await check(`${lang}: Updates is titled ${u.title}`, page.getByRole("heading", { name: u.title, exact: true }).waitFor({ timeout: T }));
  await page.getByRole("button", { name: u.add, exact: true }).click();
  await page.getByRole("textbox", { name: u.text, exact: true }).fill(u.status);
  await page.getByRole("button", { name: u.share, exact: true }).click();
  // A computer's card writes the count out; the phone's small card carries it in its name.
  await check(`${lang}: the new status is counted (“${u.one}”)`, page.getByText(u.one, { exact: false }).or(page.getByRole("button", { name: u.mine, exact: true })).first().waitFor({ timeout: T }));
  await noEnglish(page, lang, "Updates");
  // Sharing opens the new update's viewer by itself (redesign), and that viewer covers the card, so the card is not clicked.
  const viewer = page.getByRole("dialog", { name: u.viewer });
  await check(`${lang}: own status opens, “${u.viewer}”`, viewer.waitFor({ timeout: T }));
  await check(`${lang}: no views yet`, viewer.getByRole("button", { name: u.noViews, exact: true }).waitFor({ timeout: T }));
  await page.keyboard.press(" ");
  await shot(page, `${prefix}-status.png`);
  await noEnglish(page, lang, "the status viewer");
  // The controls step aside a couple of seconds after they show (status-viewer.tsx); Escape closes it then.
  await viewer.getByRole("button", { name: u.close, exact: true }).click({ timeout: 5000 }).catch(() => page.keyboard.press("Escape"));
  await viewer.waitFor({ state: "hidden", timeout: T });
}

async function seeTheirStatus(page, lang, prefix) {
  const u = L[lang].updates;
  await page.goto(`${BASE}/updates`);
  const tile = page.getByRole("button", { name: u.theirs });
  await check(`${lang}: the other person's status shows, labelled in ${lang}`, tile.waitFor({ timeout: T }));
  await tile.click();
  await page.getByRole("dialog").first().waitFor({ timeout: T });
  await page.keyboard.press(" ");
  await shot(page, `${prefix}-their-status.png`);
  await page.keyboard.press("Escape");
}

async function broadcast(page, lang, other) {
  const b = L[lang].broadcast;
  await page.goto(`${BASE}/new/broadcast`);
  await check(`${lang}: ${b.title}`, page.getByRole("heading", { name: b.title, exact: true }).waitFor({ timeout: T }));
  // On a phone the count is drawn twice (the big title's line, and the small pill's for when the page has scrolled): the
  // one showing is read.
  await check(`${lang}: nobody picked yet`, page.getByText(b.zero, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: T }));
  await page.getByRole("checkbox", { name: new RegExp(other.name) }).click();
  await check(`${lang}: one picked`, page.getByText(b.one, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: T }));
  await noEnglish(page, lang, "New broadcast list");
  await page.getByRole("button", { name: b.next }).click();
  await page.getByRole("textbox", { name: b.name, exact: true }).fill(b.list);
  await page.getByRole("button", { name: b.create, exact: true }).click();
  await page.waitForURL(/\/chats\/bl_[^/?]+$/, { timeout: T });
  await check(`${lang}: the new list's thread says nothing is sent yet`, page.getByText(b.empty, { exact: true }).waitFor({ timeout: T }));
  // Into its info from the thread's header, as a person goes: a reload here could come before the new list has reached the
  // server (it is sealed and sent after the screen shows it).
  await page.getByRole("button", { name: b.info, exact: true }).first().click();
  await page.waitForURL(/\/chats\/bl_[^/?]+\/info$/, { timeout: T });
  await check(`${lang}: the list's info page`, page.getByRole("heading", { name: b.info, exact: true }).waitFor({ timeout: T }));
  await check(`${lang}: one recipient`, page.getByText(b.subtitle, { exact: true }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Broadcast list info");
}

async function groupAdmin(page, lang, other, prefix) {
  const g = L[lang].group;
  await page.goto(`${BASE}/new/group`);
  await page.getByPlaceholder(g.search).fill(other.handle);
  await page.getByText(other.name, { exact: false }).first().click();
  await page.getByRole("button", { name: g.next }).click();
  await page.getByPlaceholder(g.name).fill(g.group);
  await page.getByRole("button", { name: g.create }).click();
  await page.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  const info = `${page.url()}/info`;
  await page.goto(info);
  await page.getByText(g.perms, { exact: true }).click();
  const rules = page.getByRole("dialog", { name: g.perms });
  await check(`${lang}: group permissions open`, rules.waitFor({ timeout: T }));
  await rules.getByRole("radiogroup", { name: g.send }).getByRole("radio", { name: g.admins }).click();
  await check(`${lang}: send messages set to ${g.admins}`, rules.getByRole("radiogroup", { name: g.send }).getByRole("radio", { name: g.admins, checked: true }).waitFor({ timeout: T }));
  await noEnglish(page, lang, "Group permissions");
  await shot(page, `${prefix}-group-permissions.png`);
  // Escape closes the info screen as well as the sheet, so it opens again to read the row. A new group
  // already keeps editing its info to admins, so the summary names both rules.
  await page.keyboard.press("Escape");
  await page.goto(info);
  await check(`${lang}: the info row sums it up: “${g.summary}”`, page.getByText(g.summary, { exact: true }).waitFor({ timeout: T }));
}

try {
  await Promise.all([signUp(A, FLEUR), signUp(B, RAVI)]);
  await chooseLanguage(A, "Français", "fr", "ltr");
  log(true, "Fleur's Parley is in French");
  await chooseLanguage(B, "हिन्दी", "hi", "ltr");
  log(true, "Ravi's Parley is in Hindi");

  // They become each other's contacts: each opens a chat with the other.
  const openChat = async (page, lang, other) => {
    await page.goto(`${BASE}/new/chat`);
    await page.getByPlaceholder(L[lang].newChat).fill(other.handle);
    await page.locator(`button:has-text("${other.name}")`).first().click();
    await page.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  };
  await Promise.all([openChat(A, "fr", RAVI), openChat(B, "hi", FLEUR)]);

  await Promise.all([settingsTour(A, "fr", "fr"), settingsTour(B, "hi", "hi")]);
  await Promise.all([postStatus(A, "fr", "fr"), postStatus(B, "hi", "hi")]);
  await Promise.all([seeTheirStatus(A, "fr", "fr"), seeTheirStatus(B, "hi", "hi")]);
  await Promise.all([broadcast(A, "fr", RAVI), broadcast(B, "hi", FLEUR)]);
  await Promise.all([groupAdmin(A, "fr", RAVI, "fr"), groupAdmin(B, "hi", FLEUR, "hi")]);

  // Arabic: the settings rows and their controls run right to left.
  await chooseLanguage(B, "العربية", "ar", "rtl");
  await B.goto(`${BASE}/settings`);
  const account = B.getByRole("link", { name: /^الحساب/ });
  await account.waitFor({ timeout: T });
  // The row's icon tile: the first span that holds an icon directly (the tile is styled, not named).
  const icon = await box(account.locator("span:has(> svg)").first());
  const title = await box(account.getByText("الحساب", { exact: true }));
  const chevron = await box(account.locator("svg").last());
  log(middle(icon) > middle(title) && middle(chevron) < middle(title), "ar: a settings row has its icon on the right and its chevron on the left", `icon ${Math.round(middle(icon))}, title ${Math.round(middle(title))}, chevron ${Math.round(middle(chevron))}`);
  log((await latinLeft(B.locator("body"), names)).length === 0, "ar: no English on the settings list", (await latinLeft(B.locator("body"), names)).join(", "));
  await shot(B, "ar-settings-list.png");
  await B.goto(`${BASE}/settings/privacy`);
  const back = await box(B.getByRole("button", { name: "العودة إلى الإعدادات" }));
  const heading = await box(B.getByRole("heading", { level: 1, name: "الخصوصية" }));
  log(middle(back) > middle(heading), "ar: the back button is on the right of the section title");
  // The photo choices open as a sheet: a list of radio choices, Everyone first.
  await B.getByRole("button", { name: /^صورة الملف الشخصي/ }).first().click();
  const choices = B.getByRole("menu", { name: "صورة الملف الشخصي", exact: true });
  const first = await box(choices.getByRole("menuitemradio", { name: /^الجميع/ }).first());
  const last = await box(choices.getByRole("menuitemradio", { name: /^لا أحد/ }).first());
  log(first.y < last.y, "ar: the privacy choices list Everyone first");
  await B.keyboard.press("Escape");
  await B.getByRole("button", { name: /^الحالة/ }).first().click();
  await check("ar: status audience in Arabic", B.getByRole("radiogroup", { name: "من يمكنه رؤية تحديثات حالتي" }).waitFor({ timeout: T }));
  await B.keyboard.press("Escape");
  log((await latinLeft(B.locator("body"), names)).length === 0, "ar: no English on Privacy", (await latinLeft(B.locator("body"), names)).join(", "));
  await shot(B, "ar-privacy.png");
  await B.goto(`${BASE}/updates`);
  // A computer's card writes the count out; the phone's small card carries it in its name.
  await check("ar: the updates list counts the status in Arabic", B.getByText("تحديث واحد ·", { exact: false }).or(B.getByRole("button", { name: "حالتي، تحديث واحد", exact: true })).first().waitFor({ timeout: T }));
  const card = B.getByRole("button", { name: new RegExp(`^${FLEUR.name}: `) });
  // A computer's card has a menu button at its end (its left in Arabic), which clears the words of the update. A phone's
  // small card has none: its menu comes from holding it.
  const moreButton = B.getByRole("button", { name: `المزيد لـ${FLEUR.name}` });
  if (await moreButton.count()) {
    const more = await box(moreButton);
    const words = await box(card.getByText(L.fr.updates.status, { exact: true }));
    const covers = more.x < words.x + words.width && words.x < more.x + more.width && more.y < words.y + words.height && words.y < more.y + more.height;
    log(!covers, "ar: a status card's menu button doesn't cover its words", `button ${Math.round(more.x)}–${Math.round(more.x + more.width)} × ${Math.round(more.y)}–${Math.round(more.y + more.height)}, words ${Math.round(words.x)}–${Math.round(words.x + words.width)} × ${Math.round(words.y)}–${Math.round(words.y + words.height)}`);
  }
  await shot(B, "ar-updates.png");
  await card.click();
  const story = B.getByRole("dialog", { name: `تحديث ${FLEUR.name}` });
  await check("ar: Fleur's status opens in Arabic", story.waitFor({ timeout: T }));
  await B.keyboard.press(" ");
  const close = await box(story.getByRole("button", { name: "إغلاق التحديثات" }));
  const avatar = await box(story.getByText("FM", { exact: true }));
  log(middle(close) < middle(avatar), "ar: the status viewer is mirrored: close on the left, the person on the right");
  // The reply box opens from its pill; the pill carries the same name as the box's placeholder.
  await check("ar: the reply box is in Arabic", (async () => {
    await story.getByRole("button", { name: "الرد على Fleur", exact: true }).click();
    await story.getByPlaceholder("الرد على Fleur").waitFor({ timeout: T });
  })());
  await shot(B, "ar-status.png");
} catch (e) {
  // The line of this file that failed, so a failure says where it stopped.
  const at = String(e.stack ?? "").split("\n").find((l) => l.includes("i18n-settings.mjs:")) ?? "";
  log(false, "the run finished", `${e.message.split("\n")[0]} ${at.trim()}`);
  await A.screenshot({ path: path.join(OUT, "error-fleur.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "error-ravi.png") }).catch(() => {});
} finally {
  log(errors.length === 0, "no page errors or hydration mismatches", errors.slice(0, 3).join(" | "));
  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed. Screenshots in ${OUT}`);
  process.exit(failed ? 1 : 0);
}

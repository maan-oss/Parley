// Parley AI's expert packs, from Parley's modular design: one small frozen core (the model in engine.ts) and packs on top
// of it. A pack is a LoRA adapter, a small file (tens of MB) trained by the pack factory (tools/pack-factory) against one
// exact core file, that makes the core better at one thing: a language people text in (Hindi, Gujarati, Hinglish) or a skill
// (writing recaps). Packs are downloaded like apps, kept in the phone's private storage next to the core, and loaded with it
// switched off; for each recap the router below switches on the ones that chat needs. Loading a pack costs no time per recap,
// and a pack that isn't needed adds nothing to the prompt.
//
// The catalogue is pack-catalogue.ts, written by the factory's publish step only after a pack beat the core alone in the gym. Each
// entry names the core it was trained on (a pack does nothing useful on another core) and the file's SHA-256, checked before a
// downloaded pack is kept, so the file the app runs is the file that was tested.
//
// Pure, with type imports only, so the gym can test the router in Node.

import type { ChatLine } from "./recap";
import type { ModelId } from "./engine";

export type PackKind = "language" | "skill";

export type Pack = {
  id: string;
  kind: PackKind;
  // The pack's name and what it's for, in English (Settings shows them under the translated heading; a pack is named for
  // what it covers, like "Gujarati", which each language's settings already know how to say).
  name: string;
  about: string;
  // The core it was trained on, and the language it covers (a language pack), as a script or "hinglish".
  core: ModelId;
  // The exact core file it was trained on (MODELS[core].file): a pack is only used with that file.
  coreFile: string;
  covers?: Script;
  // For a language pack, its language as a BCP 47 code (gu, hi), so Settings can name it in the app's language.
  lang?: string;
  // Where it downloads from (an https address the factory's publish step was given, like a Hugging Face repo or Parley's own
  // storage), and its exact size.
  url: string;
  bytes: number;
  sha256: string;
  // How strongly it is switched on (the factory picks it from the gym), 0 to 1.
  scale: number;
  // The gym's scores when it was published: the core alone and the core with this pack, out of 1.
  gym?: { core: number; pack: number; cases: number };
};

export type Script = "devanagari" | "gujarati" | "hinglish" | "latin" | "other";

// Words that only show up when Hindi is typed in Latin letters. Two or more in a chat's text, with no Indic script, make it
// Hinglish: one is a name or a loanword as often as not.
const HINGLISH = new Set(
  "hai hain hoon tha thi kya kyun kab kahan kaun kaise kitna nahi nahin haan accha acha theek thik yaar bhai kal aaj parso baje milte chalo karo kar raha rahi rahe hoga hogi ho gaya gayi bhej bolo dekh dekho abhi jaldi pakka zaroor matlab bas sab kuch koi mera meri tera teri tum aap hum wala wali ke ki ko se mein pe aur bhi".split(" "),
);

// The script most of a chat's letters are written in, and whether Latin text reads as Hinglish.
export function chatScript(lines: Pick<ChatLine, "text">[]): Script {
  let deva = 0;
  let guj = 0;
  let latin = 0;
  let other = 0;
  let hinglish = 0;
  let words = 0;
  for (const l of lines) {
    for (const ch of l.text) {
      const c = ch.codePointAt(0) ?? 0;
      if (c >= 0x900 && c <= 0x97f) deva++;
      else if (c >= 0xa80 && c <= 0xaff) guj++;
      else if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)) latin++;
      else if (/\p{L}/u.test(ch)) other++;
    }
    for (const w of l.text.toLowerCase().match(/[a-z]+/g) ?? []) {
      words++;
      if (HINGLISH.has(w)) hinglish++;
    }
  }
  const letters = deva + guj + latin + other;
  if (!letters) return "other";
  if (guj / letters >= 0.25 && guj >= deva) return "gujarati";
  if (deva / letters >= 0.25) return "devanagari";
  if (latin / letters >= 0.5) return hinglish >= 2 && hinglish / Math.max(1, words) >= 0.12 ? "hinglish" : "latin";
  return "other";
}

export type Route = { id: string; scale: number }[];

// The language each script's pack writes in, and the words people use to ask for a reply in a language or for a translation.
const SCRIPT_LANGUAGE: Partial<Record<Script, string>> = { devanagari: "hindi", hinglish: "hindi", gujarati: "gujarati" };
const LANGUAGE_WORDS: [string, RegExp][] = [
  ["english", /\b(english|angrezi|angreji|inglish)\b|अंग्रेज़ी|अंग्रेजी|इंग्लिश|અંગ્રેજી|ઇંગ્લિશ/i],
  ["hindi", /\bhindi\b|हिंदी|हिन्दी|હિન્દી|હિંદી/i],
  ["gujarati", /\bgujarati\b|गुजराती|ગુજરાતી/i],
];
const TRANSLATE = /\b(translate|translation|translator|anuvad|anuvaad|tarjuma)\b|अनुवाद|तर्जुमा|ભાષાંતર|અનુવાદ|તરજુમો/i;

// Whether an ask wants its answer in a language other than the pack's: a translation, or a language named that isn't the
// pack's. A language pack pulls every answer into its own language, so it stays off for these: in the phone-file test
// (tools/bench/RESULTS.md) the Hindi pack took Hindi to English translation from 47.6 to 0.6 chrF++.
export function wantsOtherLanguage(ask: string, packLanguage: string): boolean {
  if (TRANSLATE.test(ask)) return true;
  return LANGUAGE_WORDS.some(([name, words]) => name !== packLanguage && words.test(ask));
}

// The packs switched on for one recap or one answer: the language pack for the script the chat is in, and the recap skill
// pack, from the packs this phone keeps for this core. One language at most: two at once pull against each other. For an
// answer in the assistant chat, ask is the newest question: the language pack stays off when it wants another language.
export function route(lines: Pick<ChatLine, "text">[], installed: Pack[], ask?: string): Route {
  const out: Route = [];
  const script = chatScript(lines);
  const language = installed.find((p) => p.kind === "language" && p.covers === script);
  const offForAsk = language && ask !== undefined && wantsOtherLanguage(ask, SCRIPT_LANGUAGE[script] ?? "");
  if (language && !offForAsk) out.push({ id: language.id, scale: language.scale });
  const skill = installed.find((p) => p.kind === "skill");
  if (skill) out.push({ id: skill.id, scale: skill.scale });
  return out;
}

// The language the recap is written in: the reader's app language, unless the chat is in Gujarati or Hindi script and the app
// is in English, where people mostly want the recap in the chat's own language.
export function recapLanguage(lines: Pick<ChatLine, "text">[], appLanguage: string): string {
  const script = chatScript(lines);
  if (appLanguage === "English" && script === "gujarati") return "Gujarati";
  if (appLanguage === "English" && script === "devanagari") return "Hindi";
  if (appLanguage === "English" && script === "hinglish") return "Hinglish (Hindi written in English letters)";
  return appLanguage;
}

// A pack's name in the app's language: a language pack by its language, a skill pack by its own name.
export function packLabel(p: Pack, locale: string): string {
  if (p.lang) {
    try {
      return new Intl.DisplayNames([locale], { type: "language" }).of(p.lang) ?? p.name;
    } catch {
      return p.name;
    }
  }
  return p.name;
}

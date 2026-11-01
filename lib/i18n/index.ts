// Parley's translations. Read lib/i18n/CONVENTIONS.md before adding strings.
//
//   t("hi", "common.save")                                   → "सेव करें"
//   t("en", "errors.auth.tooManyAttempts", { count: 15 })   → "Too many attempts. Wait 15 minutes and try again."
//
// In components use the hook instead: const t = useT(); t("common.save").
//
// English is always loaded. Every other language is its own module, lib/i18n/lang/<code>, and loads when it is
// needed: the server loads them all when it starts (instrumentation.ts), and a browser gets the language its page
// is drawn in from the server, then loads any other one it switches to.

import { DEFAULT_LANG, LANGUAGES, languageInfo, type Lang } from "./languages";
import type { BaseKey, Dictionary, Vars } from "./types";
import * as common from "./ns/common";
import * as auth from "./ns/auth";
import * as chats from "./ns/chats";
import * as thread from "./ns/thread";
import * as info from "./ns/info";
import * as calls from "./ns/calls";
import * as groupCall from "./ns/group-call";
import * as settings from "./ns/settings";
import * as setup from "./ns/setup";
import * as status from "./ns/status";
import * as groups from "./ns/groups";
import * as media from "./ns/media";
import * as errors from "./ns/errors";
import * as notices from "./ns/notices";
import * as meet from "./ns/meet";
import * as history from "./ns/history";
import * as channels from "./ns/channels";

export { LANGUAGES, DEFAULT_LANG, LANG_COOKIE, parseLang, languageInfo, type Lang, type Direction } from "./languages";
export type { Vars } from "./types";

// English, the fallback for every language: namespace name → its strings. A key's first part is the namespace:
// "group-call.banner.join".
const ENGLISH = {
  common: common.en,
  auth: auth.en,
  chats: chats.en,
  thread: thread.en,
  info: info.en,
  calls: calls.en,
  "group-call": groupCall.en,
  settings: settings.en,
  setup: setup.en,
  status: status.en,
  groups: groups.en,
  media: media.en,
  errors: errors.en,
  notices: notices.en,
  meet: meet.en,
  history: history.en,
  channels: channels.en,
};

type Catalogue = typeof ENGLISH;
export type Namespace = keyof Catalogue;

// The keys inside one namespace, with plural pairs ("x_one", "x_other") folded into "x".
export type KeyIn<N extends Namespace> = BaseKey<keyof Catalogue[N] & string>;

// Every key in the app, built from the English strings: "common.save", "auth.field.username", …
export type Key = { [N in Namespace]: `${N}.${KeyIn<N>}` }[Namespace];

export type Translate = (key: Key, vars?: Vars) => string;

// One language's strings for every namespace, as a plain object the server can hand to a browser.
export type Dict = Dictionary<Catalogue>;
type Table = Readonly<Record<string, string | undefined>>;
export type Strings = Readonly<Record<string, Table>>;

// The loaded languages live on globalThis. Next compiles the start-up hook (instrumentation.ts) and each route into
// bundles of their own, and each bundle has its own copy of this module. Keeping the map here lets a route answer in
// a language that the start-up hook loaded, such as a data export or a refusal.
const shared = globalThis as typeof globalThis & { __parleyStrings?: Map<Lang, Strings> };
const loaded: Map<Lang, Strings> = (shared.__parleyStrings ??= new Map<Lang, Strings>([[DEFAULT_LANG, ENGLISH]]));

// Each language other than English, as a module of its own (a chunk of its own in the browser).
const SOURCES: Record<Exclude<Lang, "en">, () => Promise<{ default: Dict }>> = {
  "hi": () => import("./lang/hi"),
  "gu": () => import("./lang/gu"),
  "fr": () => import("./lang/fr"),
  "ar": () => import("./lang/ar"),
  "bn": () => import("./lang/bn"),
  "mr": () => import("./lang/mr"),
  "te": () => import("./lang/te"),
  "ta": () => import("./lang/ta"),
  "ur": () => import("./lang/ur"),
  "es": () => import("./lang/es"),
  "pt": () => import("./lang/pt"),
  "de": () => import("./lang/de"),
  "it": () => import("./lang/it"),
  "id": () => import("./lang/id"),
  "ru": () => import("./lang/ru"),
  "tr": () => import("./lang/tr"),
  "vi": () => import("./lang/vi"),
  "zh-CN": () => import("./lang/zh-CN"),
  "ja": () => import("./lang/ja"),
  "ko": () => import("./lang/ko"),
  "af": () => import("./lang/af"),
  "az": () => import("./lang/az"),
  "be": () => import("./lang/be"),
  "bg": () => import("./lang/bg"),
  "ca": () => import("./lang/ca"),
  "cs": () => import("./lang/cs"),
  "da": () => import("./lang/da"),
  "el": () => import("./lang/el"),
  "et": () => import("./lang/et"),
  "fa": () => import("./lang/fa"),
  "fi": () => import("./lang/fi"),
  "fil": () => import("./lang/fil"),
  "ga": () => import("./lang/ga"),
  "ha": () => import("./lang/ha"),
  "he": () => import("./lang/he"),
  "hr": () => import("./lang/hr"),
  "hu": () => import("./lang/hu"),
  "ka": () => import("./lang/ka"),
  "kk": () => import("./lang/kk"),
  "kn": () => import("./lang/kn"),
  "ky": () => import("./lang/ky"),
  "lo": () => import("./lang/lo"),
  "lt": () => import("./lang/lt"),
  "lv": () => import("./lang/lv"),
  "mk": () => import("./lang/mk"),
  "ml": () => import("./lang/ml"),
  "ms": () => import("./lang/ms"),
  "nb": () => import("./lang/nb"),
  "nl": () => import("./lang/nl"),
  "pa": () => import("./lang/pa"),
  "pl": () => import("./lang/pl"),
  "ps": () => import("./lang/ps"),
  "pt-PT": () => import("./lang/pt-PT"),
  "ro": () => import("./lang/ro"),
  "rw": () => import("./lang/rw"),
  "si": () => import("./lang/si"),
  "sk": () => import("./lang/sk"),
  "sl": () => import("./lang/sl"),
  "sq": () => import("./lang/sq"),
  "sr": () => import("./lang/sr"),
  "sv": () => import("./lang/sv"),
  "sw": () => import("./lang/sw"),
  "th": () => import("./lang/th"),
  "uk": () => import("./lang/uk"),
  "uz": () => import("./lang/uz"),
  "zh-TW": () => import("./lang/zh-TW"),
  "zu": () => import("./lang/zu"),
};

const pending = new Map<Lang, Promise<void>>();

// Whether a language's strings are in place, so drawing it now won't fall back to English.
export function isLoaded(lang: Lang): boolean {
  return loaded.has(lang);
}

// Resolves once the language's strings are in place, at once if they already are.
export function loadLanguage(lang: Lang): Promise<void> {
  if (loaded.has(lang)) return Promise.resolve();
  let load = pending.get(lang);
  if (!load) {
    load = SOURCES[lang as Exclude<Lang, "en">]()
      .then((m) => {
        loaded.set(lang, m.default);
      })
      .finally(() => pending.delete(lang));
    pending.set(lang, load);
  }
  return load;
}

// Every language, now. The server does this when it starts, so every page it draws has its strings.
export async function loadAllLanguages(): Promise<void> {
  await Promise.all(LANGUAGES.map((l) => loadLanguage(l.code)));
}

// A language's strings, for the server to pass to the browser with the page it draws in that language.
export function stringsFor(lang: Lang): Strings | undefined {
  return loaded.get(lang);
}

// Adds strings the server passed with the page, so the browser needn't download that language.
export function addStrings(lang: Lang, strings: Strings): void {
  if (!loaded.has(lang)) loaded.set(lang, strings);
}

const plurals = new Map<Lang, Intl.PluralRules>();
const numbers = new Map<Lang, Intl.NumberFormat>();

function pluralRules(lang: Lang) {
  let rules = plurals.get(lang);
  if (!rules) plurals.set(lang, (rules = new Intl.PluralRules(languageInfo(lang).locale)));
  return rules;
}

function numberFormat(lang: Lang) {
  let format = numbers.get(lang);
  if (!format) numbers.set(lang, (format = new Intl.NumberFormat(languageInfo(lang).locale)));
  return format;
}

// A plural key is looked up by the language's own plural rules ("few" in Arabic for 3–10), then "_other",
// then as a plain key, so a count can also go to a string that has no plural forms.
function lookup(table: Table | undefined, name: string, lang: Lang, vars?: Vars): string | undefined {
  if (!table) return undefined;
  const count = vars?.count;
  if (typeof count === "number") {
    const hit = table[`${name}_${pluralRules(lang).select(count)}`] ?? table[`${name}_other`];
    if (hit !== undefined) return hit;
  }
  return table[name];
}

// {name} placeholders. Numbers are written the language's way (Arabic digits in Arabic, for one).
// A placeholder with no value is left as it is, so a mistake shows instead of vanishing.
function interpolate(template: string, lang: Lang, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => {
    const value = vars[name];
    if (value === undefined) return whole;
    return typeof value === "number" ? numberFormat(lang).format(value) : value;
  });
}

function tableFor(lang: Lang, area: string): Table | undefined {
  const strings = loaded.get(lang);
  return strings && Object.hasOwn(strings, area) ? strings[area] : undefined;
}

const warned = new Set<string>();

export function t(lang: Lang, key: Key, vars?: Vars): string {
  const dot = key.indexOf(".");
  const area = key.slice(0, dot);
  const name = key.slice(dot + 1);
  // English is the fallback for a key missing at runtime, and for a language whose strings are still loading.
  let template = lookup(tableFor(lang, area), name, lang, vars);
  let from = lang;
  if (template === undefined && lang !== DEFAULT_LANG) {
    template = lookup(tableFor(DEFAULT_LANG, area), name, DEFAULT_LANG, vars);
    from = DEFAULT_LANG;
  }
  if (template === undefined) {
    if (process.env.NODE_ENV !== "production" && !warned.has(key)) {
      warned.add(key);
      console.warn(`[i18n] missing key: ${key}`);
    }
    return key;
  }
  return interpolate(template, from, vars);
}

// Whether a string names a key in the catalogue, for keys that come from saved data (a chat notice's key,
// lib/notices.ts) rather than from the code. A plural key counts by its "_other" form.
export function isKey(key: unknown): key is Key {
  if (typeof key !== "string") return false;
  const dot = key.indexOf(".");
  if (dot <= 0) return false;
  const table = tableFor(DEFAULT_LANG, key.slice(0, dot));
  const name = key.slice(dot + 1);
  return !!table && (Object.hasOwn(table, name) || Object.hasOwn(table, `${name}_other`));
}

// t with the language filled in.
export function translator(lang: Lang): Translate {
  return (key, vars) => t(lang, key, vars);
}

// Parley's translations. Read lib/i18n/CONVENTIONS.md before adding strings.
//
//   t("hi", "common.save")                                   → "सेव करें"
//   t("en", "errors.auth.tooManyAttempts", { count: 15 })   → "Too many attempts. Wait 15 minutes and try again."
//
// In components use the hook instead: const t = useT(); t("common.save").
//
// English is always loaded. Every other language is written in lib/i18n/lang/<code> (checked against English by tsc) and
// shipped as one file in public/i18n (scripts/i18n-json.mjs), loaded when it is needed: the server loads them all when it
// starts (instrumentation.ts), and a browser gets the language its page is drawn in from the server, then loads any other
// one it switches to.

import { DEFAULT_LANG, LANGUAGES, languageInfo, type Lang } from "./languages";
import { LANGUAGE_FILES } from "./files";
import type { BaseKey, Dictionary, Vars } from "./types";
import type * as common from "./ns/common";
import type * as auth from "./ns/auth";
import type * as chats from "./ns/chats";
import type * as thread from "./ns/thread";
import type * as info from "./ns/info";
import type * as calls from "./ns/calls";
import type * as groupCall from "./ns/group-call";
import type * as settings from "./ns/settings";
import type * as setup from "./ns/setup";
import type * as status from "./ns/status";
import type * as groups from "./ns/groups";
import type * as media from "./ns/media";
import type * as errors from "./ns/errors";
import type * as notices from "./ns/notices";
import type * as meet from "./ns/meet";
import type * as history from "./ns/history";
import type * as channels from "./ns/channels";
import type * as assistant from "./ns/assistant";

export { LANGUAGES, DEFAULT_LANG, LANG_COOKIE, parseLang, languageInfo, type Lang, type Direction } from "./languages";
export type { Vars } from "./types";

// The catalogue's shape: namespace name → its English strings, as types only. A key's first part is the namespace:
// "group-call.banner.join". The words themselves, English included, are data (public/i18n), not code: the page's language
// comes with the page, so the app's first download carries no catalogue at all.
type Catalogue = {
  common: typeof common.en;
  auth: typeof auth.en;
  chats: typeof chats.en;
  thread: typeof thread.en;
  info: typeof info.en;
  calls: typeof calls.en;
  "group-call": typeof groupCall.en;
  settings: typeof settings.en;
  setup: typeof setup.en;
  status: typeof status.en;
  groups: typeof groups.en;
  media: typeof media.en;
  errors: typeof errors.en;
  notices: typeof notices.en;
  meet: typeof meet.en;
  history: typeof history.en;
  channels: typeof channels.en;
  assistant: typeof assistant.en;
};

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
const loaded: Map<Lang, Strings> = (shared.__parleyStrings ??= new Map<Lang, Strings>());

// The few words an error screen needs if it is drawn before any language has arrived (a crash at the very start).
const RESCUE: Strings = {
  common: {
    "title.page": "{page} · Parley",
    "error.title": "Something went wrong",
    "error.text": "Parley couldn’t show this screen. Your messages are safe. Try again, and if it keeps happening, reload the page.",
    "error.reload": "Reload the page",
    "error.home": "Go to chats",
    "error.code": "Error code: {code}",
  },
};

// Each language, English included, is a file of its own in public/i18n (scripts/i18n-json.mjs writes them from lib/i18n/ns
// and lib/i18n/lang), named by its contents so a browser keeps it for good. The server reads them from disk; a browser fetches
// the one it switches to (the page's own language comes with the page).
async function readLanguage(lang: Lang): Promise<Dict> {
  const name = LANGUAGE_FILES[lang];
  if (!name) throw new Error(`no strings for ${lang}`);
  if (typeof window === "undefined") {
    const { readLanguageFile } = await import("./read-file");
    return readLanguageFile(name) as Dict;
  }
  const res = await fetch(`/i18n/${name}`);
  if (!res.ok) throw new Error(`the ${lang} strings didn't load (${res.status})`);
  return (await res.json()) as Dict;
}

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
    load = readLanguage(lang)
      .then((dict) => {
        loaded.set(lang, dict);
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
  // A language still on its way draws in one that is here (the page's own, which came with it) rather than in keys.
  if (template === undefined) {
    for (const [other, strings] of loaded) {
      template = lookup(Object.hasOwn(strings, area) ? strings[area] : undefined, name, other, vars);
      if (template !== undefined) {
        from = other;
        break;
      }
    }
  }
  if (template === undefined) {
    template = lookup(RESCUE[area], name, DEFAULT_LANG, vars);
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
  const area = key.slice(0, dot);
  const name = key.slice(dot + 1);
  // Every language holds every key, so any one that is here answers.
  for (const strings of loaded.values()) {
    const table = Object.hasOwn(strings, area) ? strings[area] : undefined;
    if (table) return Object.hasOwn(table, name) || Object.hasOwn(table, `${name}_other`);
  }
  return false;
}

// t with the language filled in.
export function translator(lang: Lang): Translate {
  return (key, vars) => t(lang, key, vars);
}

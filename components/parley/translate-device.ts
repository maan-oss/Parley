// Translating a message on this device, so its words never leave it. Two engines, tried in this order:
// - the Android app: Google's ML Kit, through ParleyTranslatePlugin.java (lib/native/translate.ts);
// - a browser with the built-in Translator and LanguageDetector (Chrome on a computer, from 138).
// Both fetch a language's model the first time it is needed and keep it, so later translations work without a network.
// Only the models are downloaded; the words stay here. When neither can do a message, translation.tsx offers Parley's
// server instead, after asking.
import { hasPhoneTranslator, identifyOnPhone, phoneModelStatus, translateOnPhone } from "@/lib/native/translate";

export type DeviceOutcome =
  | { kind: "done"; text: string; same: boolean }
  // Nothing here translates this message: no engine, or not between these two languages.
  | { kind: "none" }
  // The browser can, but it gets a language ready only inside a tap (a model download, or the first use on this site).
  | { kind: "tap" }
  // The device couldn't tell which language the message is written in (a word or two often isn't enough).
  | { kind: "unknown" }
  | { kind: "failed" };

// How far a language's download has got, 0 to 1, or null while it downloads without saying how far.
export type DownloadProgress = (fraction: number | null) => void;

export type DeviceEngine = "phone" | "browser";

// ----- The browser's built-in APIs (the Translator and Language Detector APIs) -----

type Availability = "unavailable" | "downloadable" | "downloading" | "available";
interface Monitor {
  addEventListener(type: "downloadprogress", listener: (e: Event & { loaded?: number }) => void): void;
}
interface TranslatorLike {
  translate(text: string): Promise<string>;
}
interface TranslatorApi {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<Availability>;
  create(options: { sourceLanguage: string; targetLanguage: string; monitor?: (m: Monitor) => void }): Promise<TranslatorLike>;
}
interface DetectorLike {
  detect(text: string): Promise<{ detectedLanguage?: string; confidence?: number }[]>;
}
interface DetectorApi {
  availability(): Promise<Availability>;
  create(options?: { monitor?: (m: Monitor) => void }): Promise<DetectorLike>;
}

function browserApis(): { translator: TranslatorApi; detector: DetectorApi } | null {
  if (typeof window === "undefined") return null;
  const g = window as unknown as { Translator?: TranslatorApi; LanguageDetector?: DetectorApi };
  if (typeof g.Translator?.availability !== "function" || typeof g.Translator.create !== "function") return null;
  if (typeof g.LanguageDetector?.availability !== "function" || typeof g.LanguageDetector.create !== "function") return null;
  return { translator: g.Translator, detector: g.LanguageDetector };
}

// Which engine this device has, if any. The phone app comes first: its web view has no built-in translator.
export function deviceEngine(): DeviceEngine | null {
  if (hasPhoneTranslator()) return "phone";
  if (browserApis()) return "browser";
  return null;
}

// Whether this device can really translate, not only whether it has an engine: a browser with the built-in APIs can still
// say they can't run here at all (no room for the models, or a device too small). The phone app's ML Kit always can.
export async function deviceTranslates(): Promise<boolean> {
  const engine = deviceEngine();
  if (engine !== "browser") return engine === "phone";
  const api = browserApis();
  if (!api) return false;
  const [detects, translates] = await Promise.all([
    api.detector.availability().catch((): Availability => "unavailable"),
    api.translator.availability({ sourceLanguage: "en", targetLanguage: "es" }).catch((): Availability => "unavailable"),
  ]);
  return detects !== "unavailable" && translates !== "unavailable";
}

// Below this, the detector's best guess is too unsure to translate from.
const MIN_CONFIDENCE = 0.4;

// A language as one comparable code: the region dropped, old and alternative codes made the same, and Chinese kept as
// Simplified or Traditional since those read differently.
function sameLanguageCode(code: string): string {
  const c = code.toLowerCase().replace("_", "-");
  if (c === "zh-tw" || c === "zh-hk" || c === "zh-mo" || c.startsWith("zh-hant")) return "zh-hant";
  if (c.startsWith("zh")) return "zh";
  const base = c.split("-")[0];
  if (base === "iw") return "he";
  if (base === "in") return "id";
  if (base === "tl") return "fil";
  if (base === "nb" || base === "nn") return "no";
  return base;
}

// The tag each engine knows a language by.
function browserTag(code: string): string {
  const c = sameLanguageCode(code);
  return c === "zh-hant" ? "zh-Hant" : c;
}
function phoneTag(code: string): string {
  const c = sameLanguageCode(code);
  // ML Kit has one Chinese and calls Filipino by Tagalog's code.
  return c === "zh-hant" ? "zh" : c === "fil" ? "tl" : c;
}

// Whether the page is inside a tap just now, which the browser needs before it downloads a model or first uses one here.
function tapping(): boolean {
  const ua = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
  return ua ? ua.isActive : false;
}

// Made once a model is ready, and kept for the visit: the browser lets a page that has one use it without a tap.
let detector: Promise<DetectorLike> | null = null;
const translators = new Map<string, Promise<TranslatorLike>>();

function watch(progress: DownloadProgress) {
  return (m: Monitor) => {
    m.addEventListener("downloadprogress", (e) => progress(typeof e.loaded === "number" ? Math.max(0, Math.min(1, e.loaded)) : null));
  };
}

async function browserDetector(api: DetectorApi, progress: DownloadProgress): Promise<DetectorLike | "tap" | null> {
  if (!detector) {
    const state = await api.availability().catch((): Availability => "unavailable");
    if (state === "unavailable") return null;
    if (state !== "available" && !tapping()) return "tap";
    if (state !== "available") progress(null);
    const made = api.create({ monitor: watch(progress) });
    detector = made;
    made.catch(() => {
      if (detector === made) detector = null;
    });
  }
  return detector;
}

async function browserTranslator(api: TranslatorApi, source: string, target: string, progress: DownloadProgress): Promise<TranslatorLike | "tap" | null> {
  const key = `${source}>${target}`;
  let made = translators.get(key);
  if (!made) {
    const state = await api.availability({ sourceLanguage: source, targetLanguage: target }).catch((): Availability => "unavailable");
    if (state === "unavailable") return null;
    // The browser reports "downloadable" for every pair until this site has used it once, even when the model is already
    // on the computer, so a first translation needs a tap either way.
    if (state !== "available" && !tapping()) return "tap";
    if (state !== "available") progress(null);
    const fresh = api.create({ sourceLanguage: source, targetLanguage: target, monitor: watch(progress) });
    made = fresh;
    translators.set(key, fresh);
    fresh.catch(() => {
      if (translators.get(key) === fresh) translators.delete(key);
    });
  }
  return made;
}

async function inBrowser(text: string, target: string, progress: DownloadProgress): Promise<DeviceOutcome> {
  const api = browserApis();
  if (!api) return { kind: "none" };
  try {
    const d = await browserDetector(api.detector, progress);
    if (d === null) return { kind: "none" };
    if (d === "tap") return { kind: "tap" };
    const best = (await d.detect(text))[0];
    const found = best?.detectedLanguage;
    if (!found || found === "und" || (best.confidence ?? 0) < MIN_CONFIDENCE) return { kind: "unknown" };
    if (sameLanguageCode(found) === sameLanguageCode(target)) return { kind: "done", text, same: true };
    const tr = await browserTranslator(api.translator, browserTag(found), browserTag(target), progress);
    if (tr === null) return { kind: "none" };
    if (tr === "tap") return { kind: "tap" };
    return { kind: "done", text: await tr.translate(text), same: false };
  } catch {
    return { kind: "failed" };
  }
}

async function onPhone(text: string, target: string, progress: DownloadProgress): Promise<DeviceOutcome> {
  try {
    const found = await identifyOnPhone(text);
    if (!found || found === "und") return { kind: "unknown" };
    if (sameLanguageCode(found) === sameLanguageCode(target)) return { kind: "done", text, same: true };
    const source = phoneTag(found);
    const to = phoneTag(target);
    const status = await phoneModelStatus(source, to);
    if (status === "unavailable") return { kind: "none" };
    // ML Kit doesn't say how far a download has got, only that one is needed.
    if (status === "downloadable") progress(null);
    return { kind: "done", text: await translateOnPhone(text, source, to), same: false };
  } catch {
    return { kind: "failed" };
  }
}

// Translates `text` into `target` here, or says why it can't.
export function translateOnDevice(text: string, target: string, progress: DownloadProgress): Promise<DeviceOutcome> {
  const engine = deviceEngine();
  if (engine === "phone") return onPhone(text, target, progress);
  if (engine === "browser") return inBrowser(text, target, progress);
  return Promise.resolve({ kind: "none" });
}

// Translating on the phone in the Android app, with Google's ML Kit (ParleyTranslatePlugin.java): the language a message is
// written in is worked out on the phone, and so is the translation. Only the language models come from Google, once per
// language; the words never leave the phone. In a browser there is no such plugin and nothing here is loaded.
import { hasNativePlugin, nativePlugin } from "./plugin";

export type ModelStatus = "available" | "downloadable" | "unavailable";

type TranslatePlugin = {
  // The language of `text` as a BCP 47 tag, or "und" when ML Kit can't tell.
  identify(options: { text: string }): Promise<{ language: string }>;
  // Whether this pair can be translated on the phone now, after a download, or not at all (a language ML Kit doesn't have).
  availability(options: { source: string; target: string }): Promise<{ status: ModelStatus }>;
  // Downloads the models first if they aren't on the phone yet.
  translate(options: { text: string; source: string; target: string }): Promise<{ text: string }>;
};

const plugin = nativePlugin<TranslatePlugin>("ParleyTranslate");

// Whether this is the Android app with the plugin in it (an older build of the app doesn't have it).
export function hasPhoneTranslator(): boolean {
  return hasNativePlugin("ParleyTranslate", "android");
}

export async function identifyOnPhone(text: string): Promise<string> {
  return (await (await plugin()).plugin.identify({ text })).language;
}

export async function phoneModelStatus(source: string, target: string): Promise<ModelStatus> {
  return (await (await plugin()).plugin.availability({ source, target })).status;
}

export async function translateOnPhone(text: string, source: string, target: string): Promise<string> {
  return (await (await plugin()).plugin.translate({ text, source, target })).text;
}

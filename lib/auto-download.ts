import type { AutoDownload, AutoMediaKind, MediaAutoDownload } from "./types";

// Media auto-download as WhatsApp's Storage and data shows it: a list of kinds for mobile data and one for Wi-Fi. Each kind
// keeps one saved choice (lib/types.ts, AutoDownload), which is its two answers together. There is no list for roaming:
// a browser can't tell when a phone is roaming.

export type Network = "mobile" | "wifi";
export const AUTO_MEDIA_KINDS: readonly AutoMediaKind[] = ["photos", "audio", "videos", "documents"];
export const AUTO_DOWNLOAD_CHOICES: readonly AutoDownload[] = ["cellular", "wifi", "mobileOnly", "never"];

// Whether a kind loads by itself on a network.
export function downloadsOn(choice: AutoDownload, network: Network): boolean {
  return network === "wifi" ? choice === "cellular" || choice === "wifi" : choice === "cellular" || choice === "mobileOnly";
}

// The saved choice for a kind, from its two answers.
export function choiceFor(mobile: boolean, wifi: boolean): AutoDownload {
  return mobile && wifi ? "cellular" : wifi ? "wifi" : mobile ? "mobileOnly" : "never";
}

// The kinds that load by themselves on a network, in the order the lists show them.
export function kindsOn(choices: MediaAutoDownload, network: Network): AutoMediaKind[] {
  return AUTO_MEDIA_KINDS.filter((k) => downloadsOn(choices[k], network));
}

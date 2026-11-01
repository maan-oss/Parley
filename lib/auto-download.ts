import type { AutoDownload, AutoMediaKind, ChatMediaDownload, MediaAutoDownload, Settings } from "./types";

// Media auto-download as WhatsApp's Storage and data shows it: a list of kinds for mobile data, one for Wi-Fi and one for
// roaming. Each kind keeps one saved choice for mobile data and Wi-Fi together (lib/types.ts, AutoDownload); the roaming
// list is saved on its own (Settings.mediaRoaming). Only the Android app can tell when the phone is roaming
// (lib/native/network.ts): a browser can't, so there a phone on mobile data follows the mobile data list.
//
// On top of the lists: media from people who aren't your contacts waits for a tap whatever the lists say (on unless turned
// off), and each chat can say Always or Never for itself.

export type Network = "mobile" | "wifi" | "roaming";
// The two networks whose answers are each kind's one saved choice.
type Listed = "mobile" | "wifi";
export const AUTO_MEDIA_KINDS: readonly AutoMediaKind[] = ["photos", "audio", "videos", "documents"];
export const AUTO_DOWNLOAD_CHOICES: readonly AutoDownload[] = ["cellular", "wifi", "mobileOnly", "never"];

// Whether a kind loads by itself on mobile data or on Wi-Fi.
export function downloadsOn(choice: AutoDownload, network: Listed): boolean {
  return network === "wifi" ? choice === "cellular" || choice === "wifi" : choice === "cellular" || choice === "mobileOnly";
}

// The saved choice for a kind, from its two answers.
export function choiceFor(mobile: boolean, wifi: boolean): AutoDownload {
  return mobile && wifi ? "cellular" : wifi ? "wifi" : mobile ? "mobileOnly" : "never";
}

// The kinds that load by themselves on mobile data or Wi-Fi, in the order the lists show them.
export function kindsOn(choices: MediaAutoDownload, network: Listed): AutoMediaKind[] {
  return AUTO_MEDIA_KINDS.filter((k) => downloadsOn(choices[k], network));
}

type Lists = Pick<Settings, "mediaAutoDownload"> & Partial<Pick<Settings, "mediaRoaming" | "mediaStrangersTap">>;

// Whether a kind loads by itself on a network, roaming included.
export function kindLoadsOn(settings: Lists, kind: AutoMediaKind, network: Network): boolean {
  if (network === "roaming") return (settings.mediaRoaming ?? []).includes(kind);
  return downloadsOn(settings.mediaAutoDownload[kind], network);
}

// The kinds a network's list has ticked, in the order the lists show them.
export function listedOn(settings: Lists, network: Network): AutoMediaKind[] {
  return AUTO_MEDIA_KINDS.filter((k) => kindLoadsOn(settings, k, network));
}

// Where a message's media comes from, as its row works it out (components/parley/media-gate.ts, mediaSourceOf).
export interface MediaSource {
  // The chat's own choice.
  chat: ChatMediaDownload;
  // The sender isn't one of your contacts (lib/requests.ts, knownSender).
  stranger: boolean;
  // The chat is a message request or a group still on its safety card: you haven't said yes to it.
  screened: boolean;
}

// Why media that isn't yours waits for a tap, or null when it loads by itself.
export type WaitReason = "stranger" | "chat" | "list";

// Whether media from someone else loads by itself, before the 100 MB limit and what this device already keeps:
//   1. a chat set to Never waits;
//   2. from someone who isn't your contact it waits (while that switch is on), unless you set the chat to Always, which a
//      chat you haven't said yes to can't do;
//   3. a chat set to Always loads everything, on any network;
//   4. otherwise the network's list decides.
export function waitReason(settings: Lists, kind: AutoMediaKind, network: Network, from: MediaSource): WaitReason | null {
  if (from.chat === "never") return "chat";
  if (from.stranger && settings.mediaStrangersTap !== false && (from.screened || from.chat !== "always")) return "stranger";
  if (from.chat === "always") return null;
  return kindLoadsOn(settings, kind, network) ? null : "list";
}

export function loadsByItself(settings: Lists, kind: AutoMediaKind, network: Network, from: MediaSource): boolean {
  return waitReason(settings, kind, network, from) === null;
}

// What a phone's alert says once the phone has opened the message itself.
//
// A message is sealed for the devices of the people in its chat, so the server's alert can only name the sender and say
// "New message" (lib/server/engine.ts, alertWhileClosed). The Android app shows that at once, then opens a page of Parley out
// of sight (app/alert-view, AlertReader.java) which runs this: it reads what this device keeps of the account, asks the
// server what is new, opens it with the device's own keys, as the app does when it starts, and hands back the chat's name,
// its picture and the newest unread messages' words. The app redraws its alert with them. Nothing leaves the phone, and the
// server learns nothing it didn't know: it sees one more sync from a device it already serves.
//
// It never writes the device's copy of the account (the app does, when it next opens, from the same sync). What it opens is
// kept as every opened message is (lib/e2e/client.ts, rememberPlain), since a message key opens once: the app then shows
// those messages from what was kept.
//
// Nothing is handed back when the alert is not a chat's, the chat is locked or waiting as a request (their alerts say
// nothing on purpose), the account kept here is another one, or the device keeps no copy (a locked or signed-out app).
// With "Show previews" off the names and the picture still come, and each message stays "New message".
import { normaliseState } from "./defaults";
import { loadDeviceCopy } from "./device-store";
import { initials } from "./format";
import { t } from "./i18n";
import { isMotionPath } from "./photo-path";
import { messagePreview } from "./preview";
import { pageBuild } from "./sw-client";
import type { Message } from "./types";

export interface AlertLine {
  // Who wrote it, in full.
  name: string;
  text: string;
  at: number;
}

export interface AlertView {
  tag: string;
  // The chat: the person's name, or the group's.
  title: string;
  group: boolean;
  // The chat's picture as a data: address (a JPEG, or the initials on the chat's colour), or null when none could be drawn.
  icon: string | null;
  // The newest unread messages of the chat, oldest first.
  lines: AlertLine[];
}

const MAX_LINES = 6;
const ICON_PX = 144;
const byTime = (a: Message, b: Message) => a.createdAt - b.createdAt;

// The alert's words for the chat this tag names ("chat-<id>", as the server tags a chat's alerts), or why there are none.
// `mark`: told as each step is done, so the page can say where the time went (components/parley/alert-view.tsx).
export async function alertViewFor(tag: string, mark: (step: string) => void = () => {}): Promise<AlertView | string> {
  const chatId = /^chat-(.+)$/.exec(tag)?.[1];
  if (!chatId) return "not a chat's alert";
  const copy = await loadDeviceCopy();
  mark("copy");
  if (!copy) return "nothing kept on this device";
  const state = normaliseState(copy.state);
  const me = state.me.id;
  const [{ fetchDelta, haveOf, openDelta }, { mergeDelta }] = await Promise.all([import("./sync-client"), import("./sync-merge")]);
  const answer = await fetchDelta(copy.cursor, haveOf(state), me);
  mark("sync");
  if (answer.kind !== "delta") return `the sync was ${answer.kind}`;
  // A copy too far behind is rebuilt by the app when it opens; nothing is opened from here.
  if (answer.delta.reset) return "the copy here is too old";
  const opened = await openDelta(answer.delta, me, state.settings.language, (id) => state.chats.find((c) => c.id === id));
  mark("opened");
  const now = normaliseState(mergeDelta(state, opened, Date.now()));
  const lang = now.settings.language;
  const chat = now.chats.find((c) => c.id === chatId);
  if (!chat) return "no such chat here";
  if (chat.locked || chat.screen) return "a chat whose alerts say nothing";
  const incoming = (now.messages[chatId] ?? []).filter((m) => m.senderId !== me && !m.deleted && m.kind !== "pin" && m.kind !== "system").sort(byTime);
  const shown = incoming.slice(-Math.min(MAX_LINES, Math.max(1, chat.unread || 1)));
  if (shown.length === 0) return "nothing new in the chat";
  const previews = now.settings.notifications.previews;
  const plain = t(lang, "chats.alert.newMessage");
  const lines = shown.map((m) => ({
    name: now.users[m.senderId]?.name || chat.name,
    text: previews && !m.meta?.undecryptable ? messagePreview(m, lang) : plain,
    at: m.createdAt,
  }));
  if (shown.some((m) => m.meta?.undecryptable)) mark("unopened");
  const icon = await iconOf(chat.photo, chat.name, chat.hue).catch(() => null);
  mark(icon?.startsWith("data:image/jpeg") ? "photo" : "initials");
  return { tag, title: chat.name, group: chat.kind !== "direct", icon, lines };
}

// Whether the service worker serves this page, asking it to take the page over when it doesn't yet (lib/sw-client.ts does the
// same for the app's own pages), and waiting a moment for it.
async function servedByWorker(ms: number): Promise<boolean> {
  const sw = typeof navigator !== "undefined" ? navigator.serviceWorker : undefined;
  if (!sw) return false;
  if (sw.controller) return true;
  const reg = await sw.getRegistration().catch(() => undefined);
  const active = reg?.active;
  if (!active) return false;
  return new Promise<boolean>((resolve) => {
    const timer = window.setTimeout(() => resolve(!!sw.controller), ms);
    sw.addEventListener(
      "controllerchange",
      () => {
        window.clearTimeout(timer);
        resolve(true);
      },
      { once: true },
    );
    active.postMessage({ type: "claim", build: pageBuild() });
  });
}

// The chat's picture, small and square: its photo, or the initials on its colour as the app draws a chat without one.
async function iconOf(photo: string, name: string, hue: number): Promise<string | null> {
  const canvas = document.createElement("canvas");
  canvas.width = ICON_PX;
  canvas.height = ICON_PX;
  const g = canvas.getContext("2d");
  if (!g) return null;
  if (photo && !isMotionPath(photo)) {
    try {
      // The photo is sealed; the service worker opens it, so the page must be one it serves (a page opened out of sight may
      // not be yet).
      await servedByWorker(1500);
      const res = await fetch(photo);
      if (res.ok) {
        const picture = await createImageBitmap(await res.blob());
        const side = Math.min(picture.width, picture.height);
        g.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, ICON_PX, ICON_PX);
        picture.close();
        return canvas.toDataURL("image/jpeg", 0.86);
      }
    } catch {
      // The photo can't be had now: the initials stand in.
    }
  }
  const fill = g.createLinearGradient(0, 0, ICON_PX, ICON_PX);
  fill.addColorStop(0, `hsl(${hue} 70% 62%)`);
  fill.addColorStop(1, `hsl(${(hue + 40) % 360} 65% 42%)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, ICON_PX, ICON_PX);
  g.fillStyle = "#fff";
  g.font = `600 ${Math.round(ICON_PX * 0.38)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(initials(name), ICON_PX / 2, ICON_PX / 2 + ICON_PX * 0.02);
  return canvas.toDataURL("image/png");
}

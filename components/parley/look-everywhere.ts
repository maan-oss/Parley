import type { Chat, SettingsPatch } from "@/lib/types";
import type { useApp } from "./provider";

// A look chosen in Settings is the look of every chat: a chat that was given a background or a bubble of its own before takes it too,
// or nothing seemed to have changed there. (One can still be given its own again, from the chat.)
export function lookEverywhere(chats: Chat[], act: ReturnType<typeof useApp>["act"], patch: SettingsPatch) {
  act({ type: "settings", patch });
  for (const c of chats) {
    const own = {
      ...(patch.wallpaperDefault !== undefined && c.wallpaper && c.wallpaper !== "default" ? { wallpaper: "default" } : {}),
      ...(patch.bubbleDefault !== undefined && c.bubble && c.bubble !== "default" ? { bubble: "default" } : {}),
    };
    if (Object.keys(own).length) act({ type: "chat", chatId: c.id, patch: own });
  }
}

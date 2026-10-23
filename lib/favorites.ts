import type { Chat, Id, State } from "./types";

// Favourites (WhatsApp's Favourites list): people and groups the person picks, in their own order. One list serves the
// Favourites filter in Chats and the Calls tab. A person is kept as their user id, which also stands for your one-to-one chat
// with them, so adding someone in Calls adds their chat too; a group is kept as its chat id. Kept with the person's copy, so
// it follows them to their other devices, as folders do (the server checks it: engine.ts, checkedFavorites).

export const MAX_FAVORITES = 100;

// What a chat is kept as in the list: the other person for a one-to-one chat, the chat itself for a group or Message yourself.
export function favoriteIdOf(state: Pick<State, "me">, chat: Pick<Chat, "kind" | "id" | "memberIds">): Id {
  if (chat.kind === "direct") {
    const other = chat.memberIds.find((id) => id !== state.me.id);
    if (other) return other;
  }
  return chat.id;
}

export function isFavorite(state: Pick<State, "me" | "favorites">, chat: Pick<Chat, "kind" | "id" | "memberIds">): boolean {
  return state.favorites.includes(favoriteIdOf(state, chat));
}

// A chat that can be a favourite: one you're still in, that isn't a request or locked away.
export function canFavorite(state: Pick<State, "me">, chat: Pick<Chat, "exited" | "screen" | "locked">): boolean {
  return !chat.exited && !chat.screen && !chat.locked;
}

// The chat a favourite stands for, if you have one.
export function chatOfFavorite(state: Pick<State, "me" | "chats">, id: Id): Chat | undefined {
  const own = state.chats.find((c) => c.id === id);
  if (own) return own;
  if (id === state.me.id) return undefined;
  return state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(id) && c.memberIds.includes(state.me.id));
}

// The favourite chats in the person's order. People without a chat yet (a favourite from Calls) are left out.
export function favoriteChats(state: Pick<State, "me" | "chats" | "favorites">): Chat[] {
  const out: Chat[] = [];
  const seen = new Set<Id>();
  for (const id of state.favorites) {
    const chat = chatOfFavorite(state, id);
    if (chat && !seen.has(chat.id)) {
      seen.add(chat.id);
      out.push(chat);
    }
  }
  return out;
}

// The list with one chat added at its end, or taken out.
export function withFavorite(state: Pick<State, "me" | "favorites">, chat: Pick<Chat, "kind" | "id" | "memberIds">, on: boolean): Id[] {
  const id = favoriteIdOf(state, chat);
  const rest = state.favorites.filter((x) => x !== id);
  return on ? [...rest, id].slice(-MAX_FAVORITES) : rest;
}

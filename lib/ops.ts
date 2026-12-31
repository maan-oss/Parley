import { DEFAULT_PERMISSIONS } from "./groups";
import type { MeetProfile } from "./meet";
import type { FamilyView } from "./family";
import type { ChatLabel } from "./business";
import type { BroadcastList, Chat, ChatFolder, ChatScreen, Community, GroupPermissions, Id, LinkPreview, Message, Reminder, SettingsPatch, State, Status, CallLog, CallReminder, ScheduledCall, Ticks, User, RsvpChoice, PresenceMode } from "./types";
import { withDetails, type EventDetails } from "./event-details";
import { mergeSettings } from "./settings-merge";
import { mergeDelta, type OpenedDelta } from "./sync-merge";

// Every change to a person's view of Parley is one of these operations.
// Client-made changes are applied at once (optimistic) and sent to the server, which
// checks them, applies them to every affected person's saved copy, and pushes the
// operations on to those people. Both sides run this same reducer.
export type Op =
  | { type: "insert"; message: Message; bumpUnread: boolean }
  // A reaction. Without `set` it toggles: the same emoji again takes it back, another replaces it. With `set` it is the person's
  // whole reaction after the tap ("" for none). On an encrypted message the emoji travels only sealed, with the message's
  // reaction key (meta.rk, inside the message): `cipher` is that sealed pick ("" when taken back) and `emoji` is "" on the wire.
  // The server keeps the cipher as meta.reacts[userId] without reading it; each browser opens it into `reactions`.
  | { type: "react"; messageId: Id; userId: Id; emoji: string; set?: boolean; cipher?: string }
  // `undo`: taken back just after it was sent (lib/message-policy.ts UNDO_WINDOW_MS): gone from every copy, nothing in its place.
  | { type: "delete"; messageId: Id; forEveryone: boolean; undo?: true }
  | { type: "star"; messageId: Id; value: boolean }
  | { type: "pin"; messageId: Id; value: boolean; at: number; until?: number }
  | { type: "edit"; messageId: Id; body: string; cipher?: string; event?: EventDetails }
  // A vote on a plain poll (before encryption): the option picked. A vote on an encrypted poll is the voter's whole selection,
  // sealed with the poll's key; the server keeps it as meta.votes[userId] and does not read it.
  | { type: "vote"; messageId: Id; index: number; userId: Id }
  | { type: "vote"; messageId: Id; cipher: string; userId: Id; at?: number }
  // A person answers an event. `choice: null` takes the answer back. An encrypted event takes the answer sealed with its key
  // (lib/e2e/event.ts), which the server keeps as meta.answers[userId] without reading it.
  | { type: "rsvp"; messageId: Id; userId: Id; choice: RsvpChoice | null }
  | { type: "rsvp"; messageId: Id; userId: Id; cipher: string }
  | { type: "ticks"; messageIds: Id[]; ticks: Ticks; at?: number }
  // Someone opened a view once photo or video. Sent by the server only, to the opener and the sender.
  | { type: "viewOnceOpened"; messageId: Id; userId: Id; at: number }
  // Someone who opened it asks to see it again (the sender's copy and their own hold this), and the sender sending it again.
  | { type: "viewOnceAsked"; messageId: Id; userId: Id; at: number }
  | { type: "viewOnceResent"; messageId: Id; at: number }
  // The card for a message's web link, or null to drop it. Sent by the server only.
  | { type: "linkPreview"; messageId: Id; preview: LinkPreview | null }
  // A new position for a live location, and the sender stopping it early. An encrypted share's position travels sealed with
  // the share's key (cipher); a share started in the clear, before encryption, still sends lat and lng.
  | { type: "liveLocation"; messageId: Id; lat: number; lng: number; at: number }
  | { type: "liveLocation"; messageId: Id; cipher: string; at: number }
  | { type: "liveStop"; messageId: Id; at: number }
  // Your own settings for one chat. `locked` is set by the server only, after the PIN is checked.
  | { type: "older"; chatId: Id; messages: Message[]; more: boolean }
  | { type: "chat"; chatId: Id; patch: Partial<Pick<Chat, "pinned" | "archived" | "mutedUntil" | "locked" | "draft" | "draftCipher" | "wallpaper" | "bubble" | "disappearing" | "unread" | "autoTranslate" | "serverTranslate" | "tone" | "vibrate" | "ringtone" | "mediaDownload" | "pinOrder">> }
  | { type: "read"; chatId: Id }
  | { type: "clear"; chatId: Id }
  | { type: "newChat"; chat: Chat; messages: Message[] }
  | { type: "exit"; chatId: Id; userId: Id; message: Message | null; quiet?: boolean }
  // A message request or a group's safety card starts (screen) or ends (null). Sent by the server only: a browser that
  // sends one is refused, and Accept, Stay and replying go through the server (lib/server/screening.ts).
  // `met`: a message request was said yes to (Chat.met), kept in the person's copy.
  | { type: "screen"; chatId: Id; screen: ChatScreen | null; met?: "request" }
  | { type: "remove"; chatId: Id }
  | { type: "members"; chatId: Id; memberIds: Id[]; message: Message | null }
  | { type: "setMembers"; chatId: Id; memberIds: Id[]; message: Message | null }
  // Who joined and who left, from the server: only the change, so one person joining a group of thousands sends each member
  // a few ids rather than the whole list again.
  | { type: "memberDelta"; chatId: Id; add: Id[]; remove: Id[]; message: Message | null }
  | { type: "block"; userId: Id; value: boolean }
  // Takes someone off your contacts (value true), or puts them back (false). The server keeps it (lib/server/contacts.ts).
  | { type: "removeContact"; userId: Id; value: boolean }
  | { type: "report"; chatId: Id; at: number }
  | { type: "settings"; patch: SettingsPatch }
  // Your name and about line. A sealed profile (lib/e2e/profile.ts) carries the about line sealed (aboutCipher, "" for none) and
  // "" for `about` on the wire; the browser opens it back into `about`.
  | { type: "profile"; name: string; about: string; aboutCipher?: string }
  // Meet people: languages, interests, area, and who can find you. The server checks it and sends back the whole profile.
  | { type: "meet"; patch: Partial<MeetProfile> }
  // This account's side of family supervision, as the server now keeps it (lib/server/family.ts). Sent by the server only: a
  // browser that sends one is refused.
  | { type: "family"; family: FamilyView | null }
  // Your own profile photo: a /media/ path, or "" to remove it. A sealed profile's photo also carries its reference sealed under
  // the profile key (cipher, "" for none); the server sends "" for `src` to everyone else.
  | { type: "photo"; src: string; cipher?: string }
  // Your profile banner: a /media/ path, or "" to remove it. Sealed the same way as the photo.
  | { type: "banner"; src: string; cipher?: string }
  // A group's photo, set by one of its admins. The server adds the "changed the group photo" line. An encrypted group's photo is
  // an encrypted file whose reference and key go sealed under the group's key (cipher, "" for none); the server then sends ""
  // for `src`, and each member's browser opens the cipher into it (lib/e2e/group.ts).
  | { type: "chatPhoto"; chatId: Id; src: string; message: Message | null; cipher?: string }
  // A group's banner picture, set by whoever may edit its info. Sealed the same way as the group's photo (cipher, "" for none).
  | { type: "chatBanner"; chatId: Id; src: string; cipher?: string }
  // A group's banner colour: a hue (0-359), or null for the automatic colour. Plain: a colour is nothing a name or a photo says.
  | { type: "chatTone"; chatId: Id; hue: number | null }
  // A group's name or description, and its rules. The server checks who may, and adds the line saying who did it.
  // A group's name or description. An encrypted group carries them sealed (nameCipher, descriptionCipher; "" for no description),
  // and the server never sees them in clear; a legacy group carries them plain.
  | { type: "groupInfo"; chatId: Id; patch: { name?: string; description?: string; nameCipher?: string; descriptionCipher?: string }; message: Message | null }
  // Sent to a group's members when someone in it has no key yet. A member whose browser has the key sends it (lib/e2e/group.ts).
  | { type: "keyNeeded"; chatId: Id; userId: Id }
  // Sent to a person's own tabs when their profile key may need sending or replacing (lib/server/profile-keys.ts). The browser
  // checks with the server (lib/e2e/profile.ts); a saved copy has nothing to change.
  | { type: "profileKeys" }
  // A member's tag in an encrypted group, sealed under the group's key, or "" to clear it. The server checks who may
  // (lib/groups.ts, mayTag) and never reads the tag.
  | { type: "memberTag"; chatId: Id; userId: Id; cipher: string }
  | { type: "groupPermissions"; chatId: Id; patch: Partial<GroupPermissions>; message: Message | null }
  // Someone made a group admin, or dismissed as one. Only the person it happens to gets a line.
  // `mod`: a moderator instead (or, with value false, one no longer).
  | { type: "admin"; chatId: Id; userId: Id; value: boolean; mod?: boolean; message: Message | null }
  // An admin removes someone from a group. The removed person gets an "exit" instead.
  | { type: "removeMember"; chatId: Id; userId: Id; message: Message | null }
  // Your broadcast lists, and what you sent to one. A broadcast message reaches each recipient as a
  // normal message in their one-to-one chat with you; this copy only fills the list's own thread.
  | { type: "broadcastList"; list: BroadcastList }
  | { type: "removeBroadcast"; id: Id }
  // copyIds: the id of each recipient's own copy, chosen by the sender so its browser can read them back.
  | { type: "broadcastMessage"; listId: Id; message: Message; copyIds?: Record<Id, Id> }
  | { type: "addStatus"; status: Status }
  // A status update is gone for this person: its owner deleted it, or a privacy change hides it from them.
  | { type: "removeStatus"; id: Id }
  | { type: "viewStatus"; id: Id }
  | { type: "statusView"; statusId: Id; viewer: Id; at: number }
  // Someone reacts to a status update. The owner's copy lists it; the reactor's copy remembers their pick.
  | { type: "statusReact"; statusId: Id; userId: Id; emoji: string; at: number }
  // Someone votes on an update's poll sticker (lib/e2e/status-poll.ts). The voter sends `cipher` (the vote sealed to the poll,
  // which the owner's copy keeps) and `self` (their own pick under the update's key, which their own copy keeps). The browser
  // that opens one turns it into `choice`.
  | { type: "statusVote"; statusId: Id; userId: Id; at: number; cipher?: string; self?: string; choice?: number }
  // Hide or show a person's updates in your own Updates list.
  | { type: "muteUpdates"; userId: Id; value: boolean }
  | { type: "addCall"; call: CallLog }
  | { type: "removeCall"; id: Id }
  | { type: "clearCalls" }
  | { type: "shortcut"; chatId: Id; value: boolean }
  // The whole list of the person's chat folders, as they now stand (the server checks it: lib/folders.ts).
  | { type: "folders"; folders: ChatFolder[] }
  // The whole list of a business's chat labels, as they now stand (the server checks it, as it does folders).
  | { type: "labels"; labels: ChatLabel[] }
  // Advanced chat privacy, set for everyone in the chat (the server checks who may change it).
  | { type: "chatPrivacy"; chatId: Id; value: boolean }
  // Whether a group approves new members (the server checks that only its admins change it).
  | { type: "joinApproval"; chatId: Id; value: boolean }
  // A group's slow mode: seconds between one member's messages (the server checks that only its admins set it, and only a step in SLOW_STEPS).
  | { type: "slowMode"; chatId: Id; seconds: number }
  | { type: "replace"; state: State } // local only: a full copy from the server
  // Local only: older messages read back from this device's copy (lib/device-store.ts). Any the state already has stay as
  // they are.
  | { type: "kept"; messages: State["messages"] }
  // Local only: messages this browser couldn't open before and can now (their keys came). Each replaces its waiting copy.
  | { type: "opened"; messages: Message[] }
  // Local only: what changed on the server since this copy last synced, opened (lib/sync-merge.ts). `at`: when it was taken.
  | { type: "synced"; delta: OpenedDelta; at: number }
  | { type: "schedule"; call: ScheduledCall }
  | { type: "unschedule"; id: Id }
  | { type: "reschedule"; call: ScheduledCall }
  // A reminder to call someone back after a missed call (one per call: setting it again moves it), and taking it away.
  | { type: "remindCall"; reminder: CallReminder }
  | { type: "unremindCall"; id: Id }
  | { type: "favorite"; userId: Id; value: boolean }
  // The whole list of favourites (people and groups) in the person's order, as Edit favourites leaves it.
  | { type: "favorites"; ids: Id[] }
  // A reminder about a message or an event (setting it again with the same id moves it), and taking it away.
  | { type: "remind"; reminder: Reminder }
  | { type: "unremind"; id: Id }
  | { type: "upsertUsers"; users: User[] }
  | { type: "presence"; users: { id: Id; online: boolean; lastSeen: number | null; mode?: PresenceMode }[] }
  | { type: "upsertCommunity"; community: Community }
  | { type: "removeCommunity"; id: Id }
  // A group was added to a community by its admins, or taken out of one (null). From the server only.
  | { type: "chatCommunity"; chatId: Id; communityId: Id | null; message: Message | null }
  // The first-run setup is finished or skipped, so it isn't shown again on any device.
  | { type: "onboarded" };

// Ops that only ever change the person's own copy (never sent to other people).
export const LOCAL_OPS = new Set<Op["type"]>([
  "delete",
  "star",
  "read",
  "clear",
  "remove",
  "chat",
  "older",
  "settings",
  "favorite",
  "favorites",
  "remind",
  "unremind",
  "shortcut",
  "removeCall",
  "clearCalls",
  "remindCall",
  "unremindCall",
  "viewStatus",
  "muteUpdates",
  "report",
  "presence",
  "replace",
  "kept",
  "opened",
  "synced",
  "onboarded",
  "broadcastList",
  "removeBroadcast",
]);

// Message yourself shows you: your own photo, however it reached this browser (a sealed one is opened here, lib/e2e/profile.ts).
// The chat's own photo isn't compared between devices (lib/sync-hash.ts), so keeping it in step here changes nothing stored.
export function withSelfPhoto(next: State, prev?: State): State {
  if (prev && next.chats === prev.chats && next.me === prev.me) return next;
  const me = next.me.id;
  const at = next.chats.findIndex((c) => c.kind === "direct" && c.memberIds.length > 0 && c.memberIds.every((id) => id === me));
  if (at < 0 || next.chats[at].photo === next.me.photo) return next;
  const chats = next.chats.slice();
  chats[at] = { ...chats[at], photo: next.me.photo };
  return { ...next, chats };
}

export function reduce(state: State, op: Op): State {
  return withSelfPhoto(reduceOp(state, op), state);
}

function reduceOp(state: State, op: Op): State {
  switch (op.type) {
    case "insert": {
      // A message already here is not added twice: a send that is repeated after a reload (its copy arrived first), or one
      // the server echoes back.
      const existing = (state.messages[op.message.chatId] ?? []).find((m) => m.id === op.message.id);
      if (existing) {
        // The server's copy carries the server's time. A copy sent from this device was stamped with its own clock, so
        // it takes the server's time here: a device whose clock is off then shows the right time for what it sent.
        if (existing.createdAt === op.message.createdAt) return state;
        const retimed = { ...existing, createdAt: op.message.createdAt };
        return {
          ...state,
          messages: { ...state.messages, [op.message.chatId]: state.messages[op.message.chatId].map((m) => (m.id === existing.id ? retimed : m)) },
          chats: state.chats.map((c) => (c.id === op.message.chatId && c.lastAt === existing.createdAt ? { ...c, lastAt: op.message.createdAt } : c)),
        };
      }
      const list = [...(state.messages[op.message.chatId] ?? []), op.message];
      // A pin message (lib/pins.ts) only changes what is pinned: the chat keeps its place in the list and its count.
      if (op.message.kind === "pin") return { ...state, messages: { ...state.messages, [op.message.chatId]: list } };
      const chats = state.chats.map((c) =>
        c.id !== op.message.chatId
          ? c
          : {
              ...c,
              lastAt: op.message.createdAt,
              unread: op.bumpUnread ? c.unread + 1 : c.unread,
              // With "Keep archived chats" off, a new message brings an archived chat back to Chats.
              archived: op.bumpUnread && c.archived && !state.settings.keepArchived ? false : c.archived,
              // Sending a message sends the draft in its chat with it, so the draft can't come back after a reload.
              ...(op.message.senderId === state.me.id ? { draft: "", draftCipher: "" } : {}),
            },
      );
      return { ...state, chats, messages: { ...state.messages, [op.message.chatId]: list } };
    }

    case "react": {
      return mapMessage(state, op.messageId, (m) => {
        const reactions = { ...m.reactions };
        let meta = m.meta;
        if (op.cipher !== undefined) {
          const reacts = { ...(m.meta.reacts ?? {}) };
          if (op.cipher) reacts[op.userId] = op.cipher;
          else delete reacts[op.userId];
          meta = { ...m.meta, reacts };
        }
        if (op.set) {
          for (const key of Object.keys(reactions)) {
            reactions[key] = reactions[key].filter((u) => u !== op.userId);
            if (reactions[key].length === 0) delete reactions[key];
          }
          if (op.emoji) reactions[op.emoji] = [...(reactions[op.emoji] ?? []), op.userId];
          return { ...m, meta, reactions };
        }
        const current = reactions[op.emoji] ?? [];
        const has = current.includes(op.userId);
        const next = has ? current.filter((u) => u !== op.userId) : [...current, op.userId];
        // One reaction per person: picking a new emoji replaces the old one.
        for (const key of Object.keys(reactions)) {
          if (key !== op.emoji) reactions[key] = reactions[key].filter((u) => u !== op.userId);
          if (reactions[key].length === 0) delete reactions[key];
        }
        if (next.length) reactions[op.emoji] = next;
        else delete reactions[op.emoji];
        return { ...m, meta, reactions };
      });
    }

    case "delete": {
      const chatId = findChatOf(state, op.messageId);
      if (!chatId) return state;
      if (op.undo) {
        const list = state.messages[chatId];
        const at = list.findIndex((m) => m.id === op.messageId);
        const others = list.slice(at + 1).filter((m) => !m.deleted && m.senderId !== state.me.id && m.kind !== "system" && m.kind !== "pin").length;
        const chats = list[at].senderId === state.me.id ? state.chats : state.chats.map((c) => (c.id === chatId && others < c.unread ? { ...c, unread: c.unread - 1 } : c));
        return { ...state, chats, messages: { ...state.messages, [chatId]: list.filter((m) => m.id !== op.messageId) } };
      }
      if (!op.forEveryone) {
        return { ...state, messages: { ...state.messages, [chatId]: state.messages[chatId].filter((m) => m.id !== op.messageId) } };
      }
      // One that hadn't been read is no longer waiting to be: it leaves the count it was in (the last `unread` that came in), so
      // nothing says there is something new where there is nothing to see.
      const list = state.messages[chatId];
      const at = list.findIndex((m) => m.id === op.messageId);
      const counted = (m: Message) => !m.deleted && m.senderId !== state.me.id && m.kind !== "system" && m.kind !== "pin";
      const after = counted(list[at]) ? list.slice(at + 1).filter(counted).length : Infinity;
      const chats = state.chats.some((c) => c.id === chatId && after < c.unread) ? state.chats.map((c) => (c.id === chatId ? { ...c, unread: c.unread - 1 } : c)) : state.chats;
      // The envelope goes too, so the deleted text can't be opened again from it.
      return mapMessage({ ...state, chats }, op.messageId, (m) => ({ ...m, deleted: true, body: "", kind: "text", meta: {}, reactions: {}, starred: false, cipher: undefined }));
    }

    case "star":
      return mapMessage(state, op.messageId, (m) => ({ ...m, starred: op.value }));

    case "pin":
      return mapMessage(state, op.messageId, (m) => {
        const next = { ...m };
        if (op.value) {
          next.pinnedAt = op.at;
          if (op.until !== undefined) next.pinnedUntil = op.until;
          else delete next.pinnedUntil;
        } else {
          delete next.pinnedAt;
          delete next.pinnedUntil;
        }
        return next;
      });

    case "edit":
      return mapMessage(state, op.messageId, (m) => ({ ...m, body: op.body, cipher: op.cipher, edited: true, ...(op.event && m.kind === "event" ? { meta: withDetails(m.meta, op.event) } : {}) }));

    case "vote":
      return mapMessage(state, op.messageId, (m) => {
        // An encrypted poll: the voter's whole selection replaces their last one. Only the sealed form is kept here; the browser
        // opens it with the poll's key when it draws the tally (components/parley/messages.tsx).
        if ("cipher" in op) {
          const voteAt = op.at !== undefined ? { voteAt: { ...(m.meta.voteAt ?? {}), [op.userId]: op.at } } : {};
          return { ...m, meta: { ...m.meta, votes: { ...(m.meta.votes ?? {}), [op.userId]: op.cipher }, ...voteAt } };
        }
        // Plain polls. Single-choice polls: a new pick replaces the old one. Multi-choice polls: each option toggles on its own.
        const multi = !!m.meta.multi;
        const options = (m.meta.options ?? []).map((o, i) => {
          const has = o.votes.includes(op.userId);
          if (multi) {
            if (i !== op.index) return o;
            return { ...o, votes: has ? o.votes.filter((u) => u !== op.userId) : [...o.votes, op.userId] };
          }
          const votes = o.votes.filter((u) => u !== op.userId);
          if (i === op.index && !has) votes.push(op.userId);
          return { ...o, votes };
        });
        return { ...m, meta: { ...m.meta, options } };
      });

    case "rsvp":
      return mapMessage(state, op.messageId, (m) => {
        // An encrypted event: the person's sealed answer replaces their last one, opened by the card (lib/e2e/event.ts).
        if ("cipher" in op) return { ...m, meta: { ...m.meta, answers: { ...(m.meta.answers ?? {}), [op.userId]: op.cipher } } };
        const rsvps = { ...(m.meta.rsvps ?? {}) };
        if (op.choice) rsvps[op.userId] = op.choice;
        else delete rsvps[op.userId];
        return { ...m, meta: { ...m.meta, rsvps } };
      });

    case "ticks": {
      const ids = new Set(op.messageIds);
      const messages: State["messages"] = {};
      const stamp = op.at !== undefined && (op.ticks === "delivered" || op.ticks === "read");
      for (const [chatId, list] of Object.entries(state.messages)) {
        messages[chatId] = list.map((m) => {
          if (!ids.has(m.id)) return m;
          const next: Message = { ...m, ticks: op.ticks };
          if (stamp) next.ticksAt = { ...m.ticksAt, [op.ticks]: op.at };
          return next;
        });
      }
      return { ...state, messages };
    }

    case "viewOnceOpened":
      return mapMessage(state, op.messageId, (m) => {
        if (!m.meta.viewOnce || m.meta.openedBy?.includes(op.userId)) return m;
        // View once words leave the opener's own copy once seen; the sender keeps theirs.
        const gone = m.kind === "text" && op.userId === state.me.id && m.senderId !== state.me.id;
        return { ...m, ...(gone ? { body: "" } : {}), meta: { ...m.meta, openedBy: [...(m.meta.openedBy ?? []), op.userId] } };
      });

    case "viewOnceAsked":
      return mapMessage(state, op.messageId, (m) => (!m.meta.viewOnce || m.meta.resent || m.meta.askedBy?.includes(op.userId) ? m : { ...m, meta: { ...m.meta, askedBy: [...(m.meta.askedBy ?? []), op.userId] } }));

    case "viewOnceResent":
      return mapMessage(state, op.messageId, (m) => {
        if (!m.meta.viewOnce || m.meta.resent) return m;
        const meta: Message["meta"] = { ...m.meta, resent: true };
        delete meta.askedBy;
        return { ...m, meta };
      });

    case "linkPreview":
      return mapMessage(state, op.messageId, (m) => {
        if (m.deleted || m.kind !== "text") return m;
        const meta = { ...m.meta };
        if (op.preview) meta.preview = op.preview;
        else delete meta.preview;
        return { ...m, meta };
      });

    case "liveLocation":
      return mapMessage(state, op.messageId, (m) => {
        const live = m.meta.live;
        if (m.deleted || !live || live.ended || op.at < live.at) return m;
        const meta = { ...m.meta, live: { ...live, at: op.at } };
        if ("cipher" in op) {
          // An encrypted position replaces any plain one, so the server's copy keeps only the sealed position.
          delete meta.lat;
          delete meta.lng;
          meta.liveCipher = op.cipher;
        } else {
          delete meta.liveCipher;
          meta.lat = op.lat;
          meta.lng = op.lng;
        }
        return { ...m, meta };
      });

    case "liveStop":
      return mapMessage(state, op.messageId, (m) => {
        const live = m.meta.live;
        if (!live || live.ended) return m;
        return { ...m, meta: { ...m.meta, live: { ...live, ended: Math.min(op.at, live.until) } } };
      });

    case "chat":
      return { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, ...op.patch } : c)) };

    case "older": {
      // An older page of this chat. Messages the browser has are left as they are; the rest go in, in time order.
      if (!state.chats.some((c) => c.id === op.chatId)) return state;
      const list = state.messages[op.chatId] ?? [];
      const known = new Set(list.map((m) => m.id));
      const extra = op.messages.filter((m) => !known.has(m.id));
      return {
        ...state,
        messages: extra.length ? { ...state.messages, [op.chatId]: [...extra, ...list].sort((a, b) => a.createdAt - b.createdAt) } : state.messages,
        chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, historyMore: op.more } : c)),
      };
    }

    case "read":
      return { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, unread: 0 } : c)) };

    case "clear":
      return { ...state, messages: { ...state.messages, [op.chatId]: [] }, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, lastAt: 0, unread: 0 } : c)) };

    case "newChat": {
      const existing = state.chats.find((c) => c.id === op.chat.id);
      // A one-to-one chat shows the other person's photo as this browser has it: a sealed one (lib/e2e/profile.ts) is opened
      // into the people list, and the server's copy of the chat has none.
      const partner = op.chat.kind === "direct" ? state.users[op.chat.memberIds.find((id) => id !== state.me.id) ?? ""] : undefined;
      const fresh = partner?.sealed && !op.chat.photo ? { ...op.chat, photo: partner.photo } : op.chat;
      if (!existing) {
        // A message of this chat can come before the chat does (a live insert for a chat this browser hasn't seen yet, as
        // a broadcast's copy does): what is already held stays, and only the messages not here yet are added.
        const held = state.messages[op.chat.id] ?? [];
        const seen = new Set(held.map((m) => m.id));
        const more = op.messages.filter((m) => !seen.has(m.id));
        const list = held.length === 0 ? op.messages : [...held, ...more].sort((a, b) => a.createdAt - b.createdAt);
        return { ...state, chats: [fresh, ...state.chats], messages: { ...state.messages, [op.chat.id]: list } };
      }
      // Already known: refresh the shared details and keep this person's own settings and history.
      const known = new Set((state.messages[op.chat.id] ?? []).map((m) => m.id));
      const extra = op.messages.filter((m) => !known.has(m.id));
      return {
        ...state,
        chats: state.chats.map((c) =>
          // The server's copy of the chat says whether it is still a request or on its safety card, so that is taken as it is.
          c.id === op.chat.id ? { ...c, ...fresh, pinned: c.pinned, archived: c.archived, mutedUntil: c.mutedUntil, locked: c.locked, draft: c.draft, wallpaper: c.wallpaper, bubble: c.bubble, disappearing: c.disappearing, unread: c.unread, exited: false, screen: op.chat.screen } : c,
        ),
        messages: extra.length ? { ...state.messages, [op.chat.id]: [...(state.messages[op.chat.id] ?? []), ...extra] } : state.messages,
      };
    }

    case "exit": {
      const chats = state.chats.map((c) =>
        // Someone who has left no longer gets the group's photo, so the chat falls back to its initials.
        c.id === op.chatId ? { ...c, exited: true, memberIds: c.memberIds.filter((u) => u !== op.userId), admins: c.admins.filter((u) => u !== op.userId), pinned: false, mutedUntil: "always" as const, photo: "", photoCipher: undefined } : c,
      );
      const messages = op.message ? { ...state.messages, [op.chatId]: [...(state.messages[op.chatId] ?? []), op.message] } : state.messages;
      return { ...state, chats, messages };
    }

    case "screen":
      return {
        ...state,
        chats: state.chats.map((c) => {
          if (c.id !== op.chatId) return c;
          const next = { ...c };
          if (op.screen) next.screen = op.screen;
          else delete next.screen;
          if (op.met) next.met = op.met;
          return next;
        }),
      };

    case "remove": {
      const messages = { ...state.messages };
      delete messages[op.chatId];
      return { ...state, chats: state.chats.filter((c) => c.id !== op.chatId), messages };
    }

    case "members": {
      const chats = state.chats.map((c) =>
        c.id === op.chatId ? { ...c, memberIds: Array.from(new Set([...c.memberIds, ...op.memberIds])) } : c,
      );
      const messages = op.message ? { ...state.messages, [op.chatId]: [...(state.messages[op.chatId] ?? []), op.message] } : state.messages;
      return { ...state, chats, messages };
    }

    case "memberDelta": {
      const out = new Set(op.remove);
      // Someone who has left is no longer one of the admins either, and their member tag goes with them (as setMembers).
      const chats = state.chats.map((c) =>
        c.id === op.chatId
          ? tagsOfMembers({ ...c, memberIds: Array.from(new Set([...c.memberIds.filter((u) => !out.has(u)), ...op.add])), admins: out.size ? c.admins.filter((u) => !out.has(u)) : c.admins })
          : c,
      );
      const messages = op.message ? { ...state.messages, [op.chatId]: [...(state.messages[op.chatId] ?? []), op.message] } : state.messages;
      return { ...state, chats, messages };
    }

    case "setMembers": {
      // Someone who has left is no longer one of the admins either, and their member tag goes with them. The list is always
      // everyone, so a count kept beside a shorter list (a community's announcements) follows it.
      const chats = state.chats.map((c) =>
        c.id === op.chatId ? tagsOfMembers({ ...c, memberIds: op.memberIds, admins: c.admins.filter((u) => op.memberIds.includes(u)), ...(c.memberCount !== undefined ? { memberCount: op.memberIds.length } : {}) }) : c,
      );
      const messages = op.message ? { ...state.messages, [op.chatId]: [...(state.messages[op.chatId] ?? []), op.message] } : state.messages;
      return { ...state, chats, messages };
    }

    case "block":
      return { ...state, blocked: op.value ? Array.from(new Set([...state.blocked, op.userId])) : state.blocked.filter((u) => u !== op.userId) };

    case "removeContact": {
      const was = state.removedContacts ?? [];
      return { ...state, removedContacts: op.value ? Array.from(new Set([...was, op.userId])) : was.filter((u) => u !== op.userId) };
    }

    case "report":
      return { ...state, reports: [...state.reports, { chatId: op.chatId, at: op.at }] };

    case "settings":
      return { ...state, settings: mergeSettings(state.settings, op.patch) };

    case "meet":
      return { ...state, meet: { ...state.meet, ...op.patch } };

    case "family":
      return { ...state, family: op.family };

    case "profile": {
      const me = withSealed({ ...state.me, name: op.name, about: op.about }, "about", op.aboutCipher);
      return { ...state, me, users: { ...state.users, [me.id]: { ...me, isMe: true } } };
    }

    case "photo": {
      const me = withSealed({ ...state.me, photo: op.src }, "photo", op.cipher);
      return { ...state, me, users: { ...state.users, [me.id]: withSealed({ ...(state.users[me.id] ?? me), photo: op.src, isMe: true }, "photo", op.cipher) } };
    }

    case "banner": {
      const me = withSealed({ ...state.me, banner: op.src }, "banner", op.cipher);
      return { ...state, me, users: { ...state.users, [me.id]: withSealed({ ...(state.users[me.id] ?? me), banner: op.src, isMe: true }, "banner", op.cipher) } };
    }

    // Handled by the browser (lib/e2e/profile.ts); a saved copy has nothing to change.
    case "profileKeys":
      return state;

    case "chatBanner": {
      const chats = state.chats.map((c) => {
        if (c.id !== op.chatId) return c;
        // bannerCipher is there only while a sealed banner is (removing one sends "").
        const next: Chat = { ...c, banner: op.src };
        if (op.cipher) next.bannerCipher = op.cipher;
        else delete next.bannerCipher;
        return next;
      });
      return { ...state, chats };
    }

    case "chatTone": {
      const chats = state.chats.map((c) => {
        if (c.id !== op.chatId) return c;
        const next: Chat = { ...c };
        if (op.hue === null) delete next.bannerHue;
        else next.bannerHue = op.hue;
        return next;
      });
      return { ...state, chats };
    }

    case "chatPhoto": {
      const chats = state.chats.map((c) => {
        if (c.id !== op.chatId) return c;
        // photoCipher is there only while a sealed photo is (removing one sends "").
        const next: Chat = { ...c, photo: op.src };
        if (op.cipher) next.photoCipher = op.cipher;
        else delete next.photoCipher;
        return next;
      });
      const list = state.messages[op.chatId] ?? [];
      const line = op.message;
      // The same line can arrive twice (the optimistic copy carries none, the server's does); keep one.
      const messages = line && !list.some((m) => m.id === line.id) ? { ...state.messages, [op.chatId]: [...list, line] } : state.messages;
      return { ...state, chats, messages };
    }

    case "groupInfo": {
      const patch: Partial<Chat> = {};
      if (op.patch.name !== undefined) patch.name = op.patch.name;
      if (op.patch.description !== undefined) patch.description = op.patch.description;
      if (op.patch.nameCipher !== undefined) patch.nameCipher = op.patch.nameCipher;
      if (op.patch.descriptionCipher !== undefined) patch.descriptionCipher = op.patch.descriptionCipher;
      return withLine({ ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, ...patch } : c)) }, op.chatId, op.message);
    }

    // Handled by the browser (lib/e2e/group.ts); a saved copy has nothing to change.
    case "keyNeeded":
      return state;

    case "memberTag":
      return {
        ...state,
        chats: state.chats.map((c) => {
          if (c.id !== op.chatId) return c;
          const tags = { ...c.tagCiphers };
          if (op.cipher) tags[op.userId] = op.cipher;
          else delete tags[op.userId];
          return { ...c, tagCiphers: tags };
        }),
      };

    case "groupPermissions":
      return withLine(
        { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, permissions: { ...DEFAULT_PERMISSIONS, ...c.permissions, ...op.patch } } : c)) },
        op.chatId,
        op.message,
      );

    case "admin":
      return withLine(
        {
          ...state,
          chats: state.chats.map((c) =>
            c.id !== op.chatId
              ? c
              : {
                  ...c,
                  admins: op.value && !op.mod ? Array.from(new Set([...c.admins, op.userId])) : c.admins.filter((u) => u !== op.userId),
                  mods: op.value && op.mod ? Array.from(new Set([...(c.mods ?? []), op.userId])) : c.mods?.filter((u) => u !== op.userId),
                },
          ),
        },
        op.chatId,
        op.message,
      );

    case "removeMember":
      return withLine(
        {
          ...state,
          chats: state.chats.map((c) =>
            c.id !== op.chatId ? c : tagsOfMembers({ ...c, memberIds: c.memberIds.filter((u) => u !== op.userId), admins: c.admins.filter((u) => u !== op.userId), mods: c.mods?.filter((u) => u !== op.userId) }),
          ),
        },
        op.chatId,
        op.message,
      );

    case "broadcastList": {
      const list = state.broadcasts ?? [];
      const exists = list.some((b) => b.id === op.list.id);
      return { ...state, broadcasts: exists ? list.map((b) => (b.id === op.list.id ? op.list : b)) : [...list, op.list] };
    }

    case "removeBroadcast": {
      const messages = { ...state.messages };
      delete messages[op.id];
      return { ...state, broadcasts: (state.broadcasts ?? []).filter((b) => b.id !== op.id), messages };
    }

    case "broadcastMessage": {
      // The sending tab shows the message at once; the server's copy, with where it went, then replaces it.
      const thread = state.messages[op.listId] ?? [];
      const known = thread.some((m) => m.id === op.message.id);
      const next = known ? thread.map((m) => (m.id === op.message.id ? { ...op.message, starred: m.starred } : m)) : [...thread, op.message];
      return {
        ...state,
        messages: { ...state.messages, [op.listId]: next },
        broadcasts: (state.broadcasts ?? []).map((b) => (b.id === op.listId ? { ...b, lastAt: Math.max(b.lastAt, op.message.createdAt) } : b)),
      };
    }

    case "addStatus":
      return { ...state, statuses: [op.status, ...state.statuses.filter((s) => s.id !== op.status.id)] };

    case "removeStatus":
      return state.statuses.some((s) => s.id === op.id) ? { ...state, statuses: state.statuses.filter((s) => s.id !== op.id) } : state;

    case "viewStatus":
      return { ...state, statuses: state.statuses.map((s) => (s.id === op.id ? { ...s, viewed: true } : s)) };

    case "statusReact":
      return {
        ...state,
        statuses: state.statuses.map((s) => {
          if (s.id !== op.statusId) return s;
          // An empty emoji is a reaction taken back.
          if (s.userId === state.me.id) {
            const others = (s.reactions ?? []).filter((r) => r.id !== op.userId);
            return { ...s, reactions: op.emoji ? [...others, { id: op.userId, emoji: op.emoji, at: op.at }] : others };
          }
          if (op.userId !== state.me.id) return s;
          if (op.emoji) return { ...s, myReaction: op.emoji };
          const rest = { ...s };
          delete rest.myReaction;
          return rest;
        }),
      };

    case "statusVote":
      return {
        ...state,
        statuses: state.statuses.map((s) => {
          if (s.id !== op.statusId) return s;
          if (s.userId === state.me.id) {
            // The owner's copy: the sealed vote (kept by the server), and once opened in the browser, the choice.
            const next: Status = { ...s };
            if (op.cipher !== undefined) next.votes = [...(s.votes ?? []).filter((v) => v.id !== op.userId), { id: op.userId, cipher: op.cipher, at: op.at }];
            if (op.choice !== undefined) next.tally = [...(s.tally ?? []).filter((v) => v.id !== op.userId), { id: op.userId, choice: op.choice, at: op.at }];
            return next;
          }
          if (op.userId !== state.me.id) return s;
          const next: Status = { ...s };
          if (op.self !== undefined) next.myVote = op.self;
          if (op.choice !== undefined) next.myChoice = op.choice;
          return next;
        }),
      };

    case "muteUpdates": {
      const list = state.mutedUpdates ?? [];
      return { ...state, mutedUpdates: op.value ? Array.from(new Set([...list, op.userId])) : list.filter((u) => u !== op.userId) };
    }

    case "statusView":
      return {
        ...state,
        statuses: state.statuses.map((s) =>
          s.id !== op.statusId ? s : { ...s, viewers: [...(s.viewers ?? []).filter((v) => v.id !== op.viewer), { id: op.viewer, at: op.at }] },
        ),
      };

    case "addCall":
      return { ...state, calls: [op.call, ...state.calls.filter((c) => c.id !== op.call.id)] };

    case "removeCall":
      return { ...state, calls: state.calls.filter((c) => c.id !== op.id) };

    case "clearCalls":
      return { ...state, calls: [] };

    case "replace":
      return op.state;

    case "kept": {
      let messages = state.messages;
      for (const [chatId, older] of Object.entries(op.messages)) {
        const list = messages[chatId] ?? [];
        const known = new Set(list.map((m) => m.id));
        const extra = older.filter((m) => !known.has(m.id));
        if (extra.length) messages = { ...messages, [chatId]: [...extra, ...list].sort((a, b) => a.createdAt - b.createdAt) };
      }
      return messages === state.messages ? state : { ...state, messages };
    }

    case "synced":
      return mergeDelta(state, op.delta, op.at);

    case "opened": {
      const byId = new Map(op.messages.map((m) => [m.id, m]));
      let messages = state.messages;
      for (const [chatId, list] of Object.entries(state.messages)) {
        if (!list.some((m) => byId.has(m.id))) continue;
        messages = { ...messages, [chatId]: list.map((m) => (byId.get(m.id)?.chatId === chatId && m.meta.undecryptable ? byId.get(m.id)! : m)) };
      }
      return messages === state.messages ? state : { ...state, messages };
    }

    case "shortcut":
      return {
        ...state,
        shortcuts: op.value
          ? state.shortcuts.includes(op.chatId) ? state.shortcuts : [...state.shortcuts, op.chatId]
          : state.shortcuts.filter((id) => id !== op.chatId),
      };

    case "folders":
      return { ...state, folders: op.folders };

    case "labels":
      return { ...state, labels: op.labels };

    case "chatPrivacy":
      return { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, advancedPrivacy: op.value } : c)) };

    case "joinApproval":
      return { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, joinApproval: op.value } : c)) };

    case "slowMode":
      return { ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, slowSeconds: op.seconds } : c)) };

    case "schedule":
      return { ...state, scheduled: sortScheduled([...state.scheduled.filter((s) => s.id !== op.call.id), op.call]) };

    case "unschedule":
      return { ...state, scheduled: state.scheduled.filter((s) => s.id !== op.id) };

    case "reschedule":
      return { ...state, scheduled: sortScheduled(state.scheduled.map((s) => (s.id === op.call.id ? op.call : s))) };

    case "remindCall": {
      // Reminders more than a day past are dropped as new ones come.
      const old = Date.now() - 86_400_000;
      const rest = state.callbacks.filter((r) => r.id !== op.reminder.id && r.callId !== op.reminder.callId && r.at > old);
      return { ...state, callbacks: [...rest, op.reminder].sort((a, b) => a.at - b.at) };
    }

    case "unremindCall":
      return { ...state, callbacks: state.callbacks.filter((r) => r.id !== op.id) };

    case "favorite":
      return { ...state, favorites: op.value ? Array.from(new Set([...state.favorites, op.userId])) : state.favorites.filter((u) => u !== op.userId) };

    case "favorites":
      return { ...state, favorites: Array.from(new Set(op.ids)) };

    case "remind": {
      // Reminders more than a day past are dropped as new ones come, as reminders to call back are.
      const old = Date.now() - 86_400_000;
      const rest = (state.reminders ?? []).filter((r) => r.id !== op.reminder.id && r.at > old);
      return { ...state, reminders: [...rest, op.reminder].sort((a, b) => a.at - b.at) };
    }

    case "unremind":
      return { ...state, reminders: (state.reminders ?? []).filter((r) => r.id !== op.id) };

    case "upsertUsers": {
      const users = { ...state.users };
      let me = state.me;
      for (const u of op.users) {
        const next = { ...(users[u.id] ?? {}), ...u, isMe: u.id === state.me.id };
        // The server sends a person's business profile whenever they have one, so a card without it means it was turned off
        // (or the business blocked this viewer): the copy here lets it go rather than keep the old one.
        if (u.business === undefined) delete next.business;
        users[u.id] = next;
        if (u.id === state.me.id) {
          me = { ...me, ...u, isMe: true };
          if (u.business === undefined) delete me.business;
        }
      }
      // Direct chats show the other person's current name, colour and photo.
      const chats = state.chats.map((c) => {
        if (c.kind !== "direct") return c;
        const partner = users[c.memberIds.find((id) => id !== state.me.id) ?? ""];
        return partner ? { ...c, name: partner.name, hue: partner.hue, photo: partner.photo ?? "" } : c;
      });
      return { ...state, me, users, chats };
    }

    case "presence": {
      const users = { ...state.users };
      for (const p of op.users) {
        if (users[p.id]) users[p.id] = { ...users[p.id], online: p.online, lastSeen: p.lastSeen, mode: p.mode };
      }
      return { ...state, users };
    }

    case "upsertCommunity": {
      const exists = state.communities.some((c) => c.id === op.community.id);
      const communities = exists
        ? state.communities.map((c) => (c.id === op.community.id ? op.community : c))
        : [...state.communities, op.community];
      return { ...state, communities };
    }

    case "removeCommunity":
      return { ...state, communities: state.communities.filter((c) => c.id !== op.id) };

    case "chatCommunity":
      return withLine({ ...state, chats: state.chats.map((c) => (c.id === op.chatId ? { ...c, communityId: op.communityId } : c)) }, op.chatId, op.message);

    case "onboarded":
      return { ...state, onboarding: "done" };
  }
}

// A person's sealed profile with one field's sealed copy put in, as a change of their own carries it ("" for none). The copy
// here then matches the server's at the next sync (lib/sync-hash.ts). A change without one (a plain profile) leaves it as it is.
function withSealed(u: User, field: "about" | "photo" | "banner", cipher: string | undefined): User {
  if (cipher === undefined || !u.sealed) return u;
  const sealed = { ...u.sealed };
  if (cipher) sealed[field] = cipher;
  else delete sealed[field];
  return { ...u, sealed };
}

// Keeps only the member tags of people still in the group.
function tagsOfMembers(c: Chat): Chat {
  if (!c.tagCiphers) return c;
  const tags: Record<Id, string> = {};
  for (const [id, cipher] of Object.entries(c.tagCiphers)) if (c.memberIds.includes(id)) tags[id] = cipher;
  return { ...c, tagCiphers: tags };
}

// Adds a system line to a chat, once: the optimistic copy of a change carries none, the server's does.
function withLine(state: State, chatId: Id, line: Message | null): State {
  if (!line) return state;
  const list = state.messages[chatId] ?? [];
  if (list.some((m) => m.id === line.id)) return state;
  return {
    ...state,
    messages: { ...state.messages, [chatId]: [...list, line] },
    chats: state.chats.map((c) => (c.id === chatId ? { ...c, lastAt: Math.max(c.lastAt, line.createdAt) } : c)),
  };
}

function findChatOf(state: State, messageId: Id): Id | null {
  for (const [chatId, list] of Object.entries(state.messages)) {
    if (list.some((m) => m.id === messageId)) return chatId;
  }
  return null;
}

// A fresh copy of the state from the server, with what this browser has sent and the server has not confirmed yet kept
// at the end of its chat. A copy taken while a send is on its way does not have that send, so without this the send
// would vanish from the screen until a reload.
export function keepUnsent(fresh: State, current: State): State {
  let out = fresh;
  for (const [chatId, list] of Object.entries(current.messages)) {
    const have = new Set((fresh.messages[chatId] ?? []).map((m) => m.id));
    const extra = list.filter((m) => m.ticks === "sending" && !have.has(m.id));
    if (extra.length === 0) continue;
    out = { ...out, messages: { ...out.messages, [chatId]: [...(fresh.messages[chatId] ?? []), ...extra] } };
  }
  return out;
}

function mapMessage(state: State, messageId: Id, fn: (m: Message) => Message): State {
  const chatId = findChatOf(state, messageId);
  if (!chatId) return state;
  return {
    ...state,
    messages: {
      ...state.messages,
      [chatId]: state.messages[chatId].map((m) => (m.id === messageId ? fn(m) : m)),
    },
  };
}

function sortScheduled(list: ScheduledCall[]) {
  return [...list].sort((a, b) => a.at - b.at);
}

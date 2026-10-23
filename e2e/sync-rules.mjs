// Unit checks for delta sync's shared rules (lib/sync.ts, lib/sync-hash.ts) and how a delta is folded into the state (lib/sync-merge.ts).
// No server needed:
//   node --experimental-strip-types e2e/sync-rules.mjs
import { registerHooks } from "node:module";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

// The modules name each other without the .ts extension, as the app's bundler allows.
registerHooks({
  resolve(specifier, context, next) {
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const p = fileURLToPath(new URL(specifier, context.parentURL));
      if (!fs.existsSync(p) && fs.existsSync(`${p}.ts`)) return next(pathToFileURL(`${p}.ts`).href, context);
    }
    return next(specifier, context);
  },
});
const { advance, cursorOf, parseCursor } = await import("../lib/sync.ts");
const { canonical, chatHash, hashOf, presenceHash, statusHash, userHash } = await import("../lib/sync-hash.ts");
const { mergeDelta } = await import("../lib/sync-merge.ts");

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ----- Hashing -----
check(canonical({ b: 1, a: [1, { d: 2, c: 3 }] }) === canonical({ a: [1, { c: 3, d: 2 }], b: 1 }), "the same content gives the same text whatever order its keys were set in");
check(canonical({ a: 1, b: undefined }) === canonical({ a: 1 }), "a key left undefined is the same as no key, as in JSON");
check(hashOf({ a: 1 }) !== hashOf({ a: 2 }) && hashOf({ a: 1 }) === hashOf({ a: 1 }), "a changed value changes the hash, the same value keeps it");

const chat = (over = {}) => ({ id: "c1", kind: "direct", name: "Ben", hue: 1, photo: "", description: "", memberIds: ["me", "ben"], admins: [], communityId: null, pinned: false, archived: false, mutedUntil: 0, locked: false, unread: 0, draft: "", lastAt: 5, wallpaper: "default", disappearing: "off", exited: false, ...over });
check(chatHash(chat({ draft: "hello", historyMore: true })) === chatHash(chat()), "a chat's opened draft and how far its history loaded are the browser's own");
check(chatHash(chat({ draftCipher: "" })) === chatHash(chat()), "no draft and an empty sealed draft are the same");
check(chatHash(chat({ draftCipher: "x" })) !== chatHash(chat({ draftCipher: "y" })), "a different sealed draft is a change");
check(chatHash(chat({ kind: "group", nameCipher: "n", name: "" })) === chatHash(chat({ kind: "group", nameCipher: "n", name: "Opened name" })), "an encrypted group compares by its sealed name, not the opened one");
check(chatHash(chat({ name: "A" })) !== chatHash(chat({ name: "B" })), "a plain name is compared");
check(chatHash(chat({ unread: 2 })) !== chatHash(chat()), "the unread count is compared");

const user = (over = {}) => ({ id: "ben", name: "Ben", handle: "ben", phone: "", hue: 1, about: "", photo: "", banner: "", online: false, lastSeen: 1, isMe: false, ...over });
check(userHash(user({ online: true, lastSeen: 9 })) === userHash(user()), "a person's presence is compared apart from the rest");
check(presenceHash({ ben: user({ online: true }) }) !== presenceHash({ ben: user() }), "presence has a hash of its own");
const status = { id: "s1", userId: "ben", kind: "text", body: "", bg: "", createdAt: 1, viewed: false, cipher: "c", envelope: "e" };
check(statusHash({ ...status, body: "Opened", bg: "#123", meta: { font: "x" }, cipher: undefined, envelope: undefined }) === statusHash(status), "a status update compares by what can change on it, not its sealed content");
check(statusHash({ ...status, viewed: true }) !== statusHash(status), "a status seen is a change");

// ----- Cursors -----
check(parseCursor(cursorOf("abc123", 42))?.rev === 42 && parseCursor("nonsense") === null && parseCursor("abc.1x") === null, "a cursor reads back, and anything else is no cursor");
check(advance("e1234.10", [10, 14]) === "e1234.14", "an event that starts where the cursor is moves it on");
check(advance("e1234.12", [10, 14]) === "e1234.14", "an event that starts before the cursor moves it on");
check(advance("e1234.10", [11, 14]) === "e1234.10", "a gap (a change this tab missed) leaves the cursor where it was");
check(advance("e1234.20", [10, 14]) === "e1234.20", "an older event never moves the cursor back");
check(advance("", [0, 3]) === "", "no cursor stays no cursor");

// ----- Folding a delta in -----
const msg = (id, chatId, at, over = {}) => ({ id, chatId, senderId: "ben", kind: "text", body: id, meta: {}, replyToId: null, forwarded: false, createdAt: at, ticks: "delivered", starred: false, deleted: false, edited: false, reactions: {}, ...over });
const base = () => ({
  version: 1,
  me: user({ id: "me", isMe: true, name: "Me" }),
  users: { me: user({ id: "me", isMe: true, name: "Me" }), ben: user() },
  chats: [chat(), chat({ id: "c2", name: "Cy", historyMore: true }), chat({ id: "c3", disappearing: "24h" })],
  messages: { c1: [msg("a", "c1", 1), msg("b", "c1", 2), msg("mine", "c1", 3, { senderId: "me", ticks: "sending" })], c2: [msg("x", "c2", 100)], c3: [msg("old", "c3", 0), msg("new", "c3", Date.now())], l1: [msg("bc", "l1", 1)] },
  broadcasts: [{ id: "l1", name: "List", recipients: ["ben"], createdAt: 1, lastAt: 1 }],
  statuses: [],
  mutedUpdates: [],
  calls: [],
  scheduled: [],
  callbacks: [],
  shortcuts: [],
  folders: [],
  communities: [],
  favorites: [],
  blocked: [],
  reports: [],
  settings: { language: "en", theme: "light" },
  meet: {},
});
const fold = (delta, extra = {}, state = base()) => mergeDelta(state, { delta: { v: 1, cursor: "e1234.9", ...delta }, messages: [], ...extra }, Date.now());

let s = fold({}, { messages: [msg("b", "c1", 2, { body: "edited", edited: true }), msg("c", "c1", 4)] });
check(s.messages.c1.map((m) => m.id).join() === "a,b,mine,c" && s.messages.c1[1].body === "edited", "a changed message takes its place, a new one goes in by time");
check(s.messages.c1.some((m) => m.id === "mine" && m.ticks === "sending"), "a message still on its way out stays");
s = fold({ gone: [["c1", "a"]] });
check(s.messages.c1.map((m) => m.id).join() === "b,mine", "a removed message goes");
s = fold({ gone: [["c1", ""]] }, { messages: [msg("after", "c1", 9)] });
check(s.messages.c1.map((m) => m.id).join() === "mine,after", "a cleared chat keeps only what is on its way out, then what came after the clear");
s = fold({}, { messages: [msg("older", "c2", 50), msg("newer", "c2", 200)] });
check(s.messages.c2.map((m) => m.id).join() === "x,newer", "a chat still loading its history takes no change older than what it holds");
s = fold({ fresh: { c1: true } }, { messages: [msg("p1", "c1", 10), msg("p2", "c1", 11)] });
check(s.messages.c1.map((m) => m.id).join() === "mine,p1,p2" && s.chats.find((c) => c.id === "c1").historyMore === true, "a chat with more than a page of changes takes the newest page and loads the rest");
check(!s.messages.c3.some((m) => m.id === "old") && s.messages.c3.some((m) => m.id === "new"), "messages past a chat's disappearing timer go, as the server hides them");
s = fold({ chats: { set: [chat({ name: "Ben R" })] } }, { chats: { set: [chat({ name: "Ben R" })] } });
check(s.chats.map((c) => c.name).join() === "Ben R,Cy,Ben" && s.chats[1].historyMore === true, "a changed chat replaces its old copy in place; the others stay");
s = fold({ chats: { set: [], ids: ["c2", "c3"] } }, { chats: { set: [], ids: ["c2", "c3"] } });
check(s.chats.map((c) => c.id).join() === "c2,c3" && !s.messages.c1 && !!s.messages.l1, "a chat gone takes its messages with it; a broadcast list's thread stays");
s = fold({ users: { set: [user({ name: "Benjamin" })], ids: ["me", "ben"] }, presence: [["ben", 1, null]] });
check(s.users.ben.name === "Benjamin" && s.users.ben.online === true && s.users.ben.lastSeen === null, "a changed person and everyone's presence come in");
s = fold({ users: { set: [], ids: ["me"] } });
check(!s.users.ben && !!s.users.me, "someone no longer listed goes");
s = fold({ one: { settings: { language: "hi", theme: "light" }, onboarding: null } }, {}, { ...base(), onboarding: "done" });
check(s.settings.language === "hi" && !("onboarding" in s), "a single section is replaced, and one the server no longer has goes");

console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;

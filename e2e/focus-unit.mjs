// Parley Plus's focus times (lib/focus.ts): which hours are running, past midnight and in another zone, and whose chats it quiets.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (s.startsWith(".")) return next(`${s}.ts`, c); throw e; } } });
const { cleanFocusTimes, focusQuiets, focusRunning: running, reactionPicksOk } = await import("../lib/focus.ts");

const focusRunning = (...a) => running(...a).length > 0;
const folders = [{ id: "work", name: "Work", chatIds: ["a"] }];
const at = (iso) => Date.parse(iso);
const day = { id: "1", folderId: "work", days: [1, 2, 3, 4, 5], from: 540, to: 1020 };
const night = { id: "2", folderId: "work", days: [5], from: 1320, to: 360 };
const s = (focusTimes, more = {}) => ({ focusTimes, focusZone: "UTC", ...more });
// 1 January 2027 is a Friday.
assert(focusRunning(s([day]), folders, at("2027-01-01T09:00:00Z")), "starts on the minute");
assert(!focusRunning(s([day]), folders, at("2027-01-01T17:00:00Z")), "ends on the minute");
assert(!focusRunning(s([day]), folders, at("2027-01-02T10:00:00Z")), "not on a Saturday");
assert(focusRunning(s([night]), folders, at("2027-01-01T23:00:00Z")), "the evening it starts");
assert(focusRunning(s([night]), folders, at("2027-01-02T05:59:00Z")), "past midnight, the next day");
assert(!focusRunning(s([night]), folders, at("2027-01-01T05:00:00Z")), "not the morning before");
assert(focusRunning(s([day], { focusZone: "Australia/Sydney" }), folders, at("2026-12-31T23:00:00Z")), "the person's own zone");
assert(!focusRunning(s([day], { focusPaused: at("2027-01-01T17:00:00Z") }), folders, at("2027-01-01T10:00:00Z")), "ended by hand");
assert(!focusRunning(s([{ ...day, off: true }]), folders, at("2027-01-01T10:00:00Z")), "switched off");
assert(!focusRunning(s([day]), [], at("2027-01-01T10:00:00Z")), "a folder that is gone quiets nothing");
const chat = (id) => ({ id, kind: "direct", memberIds: [], lastMessageAt: 0 });
assert.equal(focusQuiets(s([day]), folders, chat("a"), at("2027-01-01T10:00:00Z")), false);
assert.equal(focusQuiets(s([day]), folders, chat("b"), at("2027-01-01T10:00:00Z")), true);
assert.equal(focusQuiets(s([day]), folders, chat("b"), at("2027-01-01T20:00:00Z")), false);
assert(cleanFocusTimes([day]), "a good one is kept");
assert(!reactionPicksOk(["🔥"]) && reactionPicksOk(["🔥", "🎉", "😂", "👀", "🙏", "💯"]));
console.log("PASS focus times");

// Unit checks for the forwarding limits in lib/forwarding.ts. No server needed:
//   node --experimental-strip-types e2e/forwarding-rules.mjs
import { FORWARD_MAX_CHATS, MANY_TIMES, canAdd, forwardLimit, forwardedManyTimes, forwardsOf, nextForwards, searchableText, webSearchUrl } from "../lib/forwarding.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const msg = (forwarded, forwards) => ({ forwarded, meta: forwards === undefined ? {} : { forwards } });

check(FORWARD_MAX_CHATS === 5 && MANY_TIMES === 5, "a forward goes to five chats, and five forwards make it 'many times'");
check(forwardsOf(msg(false)) === 0, "a message never forwarded counts none");
check(forwardsOf(msg(true)) === 1, "a forward from before the count existed counts as one");
check(forwardsOf(msg(true, 3)) === 3, "a forward's count is read from its meta");
check(forwardsOf(msg(true, 4.7)) === 4, "a count is a whole number");
check(forwardsOf(msg(true, -2)) === 1 && forwardsOf(msg(true, "9")) === 1 && forwardsOf(msg(true, Number.NaN)) === 1, "a count that isn't a number is treated as an old forward");
check(forwardsOf(msg(true, 1e9)) === 1000, "a huge count is held at the cap");
check(nextForwards(msg(false)) === 1 && nextForwards(msg(true)) === 2 && nextForwards(msg(true, 4)) === 5, "each forward adds one");
check(!forwardedManyTimes(msg(true, 4)) && forwardedManyTimes(msg(true, 5)) && forwardedManyTimes(msg(true, 9)), "five or more is 'Forwarded many times'");
check(!forwardedManyTimes(msg(true)), "an old forward with no count is a plain 'Forwarded'");

const fresh = forwardLimit([msg(false)]);
check(fresh.chats === 5 && fresh.groups === 5 && fresh.reason === null, "a message never forwarded goes to up to five chats, any of them groups");
const again = forwardLimit([msg(true, 2)]);
check(again.chats === 5 && again.groups === 1 && again.reason === "forwarded", "a message forwarded before goes to five chats, one of them a group");
const old = forwardLimit([msg(true)]);
check(old.chats === 5 && old.groups === 1 && old.reason === "forwarded", "an old forward with no count follows the same rule");
const many = forwardLimit([msg(false), msg(true, 6)]);
check(many.chats === 1 && many.reason === "many", "a selection with one message forwarded many times goes to one chat");

const direct = { kind: "direct" };
const group = { kind: "group" };
check(canAdd([direct, direct, direct, direct], direct, fresh) && !canAdd([direct, direct, direct, direct, direct], direct, fresh), "the sixth chat can't be added");
check(canAdd([group], group, fresh), "a fresh message can go to two groups");
check(canAdd([group], direct, again) && !canAdd([group], group, again), "a forwarded message can't go to a second group");
check(!canAdd([direct], direct, many), "a message forwarded many times can't go to a second chat");

check(searchableText({ kind: "text", body: "  Free   gold\ncoins  ", meta: {} }) === "Free gold coins", "Search the web looks for a message's words, tidied");
check(searchableText({ kind: "image", body: "", meta: { caption: "Look at this" } }) === "Look at this", "and a photo's caption");
check(searchableText({ kind: "image", body: "Edited caption", meta: { caption: "Old" } }) === "Edited caption", "an edited caption is the body");
check(searchableText({ kind: "voice", body: "", meta: {} }) === "", "a voice message has nothing to look up");
check(searchableText({ kind: "text", body: "x".repeat(900), meta: {} }).length === 500, "long words are cut to 500 characters");
check(webSearchUrl("a&b c") === "https://www.google.com/search?q=a%26b%20c", "the search address carries the words, escaped");

console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);

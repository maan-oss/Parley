// The encryption binding (crypto/, built to lib/e2e/wasm and public/e2e/parley-crypto.wasm), checked in Node with no server:
// Olm and Megolm round trips, strict signature checks, ML-KEM-1024, and that it reads and talks to libolm (the library Parley
// used before): pickles libolm wrote open here, and the two exchange messages both ways.
import fs from "node:fs";
import { createRequire } from "node:module";
import init, * as lib from "../lib/e2e/wasm/parley_crypto.js";

await init({ module_or_path: fs.readFileSync(new URL("../public/e2e/parley-crypto.wasm", import.meta.url)) });
const require = createRequire(import.meta.url);
const Olm = require("@matrix-org/olm");
await Olm.init();

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const throws = (fn, code) => {
  try {
    fn();
    return false;
  } catch (e) {
    return String(e.message).startsWith(code);
  }
};
const KEY = "pickle-key-for-tests";

// ----- Olm, binding to binding -----
{
  const a = new lib.OlmAccount();
  const b = new lib.OlmAccount();
  const bKeys = JSON.parse(b.identity_keys());
  const aKeys = JSON.parse(a.identity_keys());
  b.generate_one_time_keys(3);
  const otks = JSON.parse(b.one_time_keys());
  log(Object.keys(otks).length === 3, "an account makes one-time keys");
  const [otk] = Object.values(otks);
  const sig = b.sign(otk);
  log((lib.ed25519_verify(bKeys.ed25519, otk, sig), true), "a one-time key's signature checks out");
  log(throws(() => lib.ed25519_verify(bKeys.ed25519, otk + "x", sig), "BAD_SIGNATURE"), "a signature over other text is refused");
  log(throws(() => lib.ed25519_verify(aKeys.ed25519, otk, sig), "BAD_SIGNATURE"), "a signature by another key is refused");
  b.mark_keys_as_published();
  log(b.one_time_keys() === "{}", "published keys are no longer listed");

  const out = a.create_outbound(bKeys.curve25519, otk);
  const first = out.encrypt("hello");
  log(first.type === 0, "the first message is a pre-key message");
  log(throws(() => b.create_inbound(bKeys.curve25519, first.body), "BAD_MESSAGE"), "a pre-key message is refused when it isn't from the named device");
  const started = b.create_inbound(aKeys.curve25519, first.body);
  log(started.plaintext === "hello", "the receiver starts a session from it and reads it");
  const inn = started.take_session();
  log(inn.matches_inbound(first.body) && !inn.matches_inbound(a.create_outbound(bKeys.curve25519, otk).encrypt("x").body), "a session knows its own pre-key message from another's");
  const reply = inn.encrypt("hi back");
  log(out.decrypt(reply.type, reply.body) === "hi back", "the reply is read");
  const second = out.encrypt("unicode: नमस्ते 👋");
  log(second.type === 1 && inn.decrypt(second.type, second.body) === "unicode: नमस्ते 👋", "later messages are normal ones, and text survives whole");
  log(throws(() => inn.decrypt(second.type, second.body), "BAD_MESSAGE"), "a message can't be opened twice");
  const again = lib.OlmSession.from_pickle(out.pickle(KEY), KEY);
  const third = again.encrypt("after a pickle");
  log(inn.decrypt(third.type, third.body) === "after a pickle", "a session works after being kept and read back");
  log(throws(() => lib.OlmSession.from_pickle(out.pickle(KEY), "wrong"), "BAD_PICKLE"), "a pickle doesn't open with another key");
  const acc2 = lib.OlmAccount.from_pickle(a.pickle(KEY), KEY);
  log(acc2.identity_keys() === a.identity_keys(), "an account is the same after being kept and read back");
}

// ----- libolm accounts and sessions open here, and the two talk -----
{
  const old = new Olm.Account();
  old.create();
  old.generate_one_time_keys(2);
  old.generate_fallback_key();
  const oldKeys = JSON.parse(old.identity_keys());
  const oldOtk = Object.values(JSON.parse(old.one_time_keys()).curve25519)[0];
  const oldPickle = old.pickle(KEY);

  // A new device writes to the libolm one, which reads it; the libolm one answers.
  const fresh = new lib.OlmAccount();
  const freshKeys = JSON.parse(fresh.identity_keys());
  const to = fresh.create_outbound(oldKeys.curve25519, oldOtk);
  const m1 = to.encrypt("to libolm");
  const oldSession = new Olm.Session();
  oldSession.create_inbound(old, m1.body);
  log(oldSession.matches_inbound_from(freshKeys.curve25519, m1.body) && oldSession.decrypt(m1.type, m1.body) === "to libolm", "libolm reads a message this binding sealed");
  old.remove_one_time_keys(oldSession);
  const back = oldSession.encrypt("from libolm");
  log(to.decrypt(back.type, back.body) === "from libolm", "this binding reads libolm's answer");

  // The libolm device's kept account and session open here, and carry on the same conversation.
  const moved = lib.OlmAccount.from_pickle(old.pickle(KEY), KEY);
  log(moved.identity_keys() === old.identity_keys(), "an account libolm kept opens here with the same keys");
  const movedSession = lib.OlmSession.from_pickle(oldSession.pickle(KEY), KEY);
  const m2 = to.encrypt("after the move");
  log(movedSession.decrypt(m2.type, m2.body) === "after the move", "a session libolm kept opens here and reads the next message");
  const m3 = movedSession.encrypt("and answers");
  log(to.decrypt(m3.type, m3.body) === "and answers", "and answers on it");
  // A one-time key published before the move still starts a session after it.
  const before = lib.OlmAccount.from_pickle(oldPickle, KEY);
  const other = new lib.OlmAccount();
  const late = other.create_outbound(oldKeys.curve25519, oldOtk).encrypt("late first message");
  log(before.create_inbound(JSON.parse(other.identity_keys()).curve25519, late.body).plaintext === "late first message", "a one-time key from before the move still works after it");
  // What is written back is this binding's own pickle, which libolm no longer needs to read.
  log(lib.OlmAccount.from_pickle(moved.pickle(KEY), KEY).identity_keys() === old.identity_keys(), "the account is kept in the new form from then on");
}

// ----- Megolm -----
{
  const out = new lib.GroupOut();
  const key0 = out.session_key();
  const c0 = out.encrypt("zero");
  const c1 = out.encrypt("one");
  const key2 = out.session_key();
  const c2 = out.encrypt("two");
  const full = lib.GroupIn.create(key0);
  log(full.session_id() === out.session_id() && full.first_known_index() === 0, "a group session is shared by its key");
  const o1 = full.decrypt(c1);
  log(o1.plaintext === "one" && o1.message_index === 1, "a member reads a message and learns its index");
  const late = lib.GroupIn.create(key2);
  log(late.first_known_index() === 2 && late.decrypt(c2).plaintext === "two", "a later member reads from where they joined");
  log(throws(() => late.decrypt(c0), "UNKNOWN_MESSAGE_INDEX"), "and not what came before");
  const exported = full.export_session(1);
  const imported = lib.GroupIn.import(exported);
  log(imported.session_id() === out.session_id() && imported.first_known_index() === 1 && imported.decrypt(c2).plaintext === "two", "an exported key opens from its index on");
  log(throws(() => lib.GroupIn.create(exported), "BAD_KEY"), "an exported key isn't taken for a session's own key");
  const tampered = c2.slice(0, 20) + (c2[20] === "A" ? "B" : "A") + c2.slice(21);
  log(throws(() => full.decrypt(tampered), "BAD_MESSAGE"), "a changed group message is refused");
  const kept = lib.GroupOut.from_pickle(out.pickle(KEY), KEY);
  log(kept.message_index() === 3 && full.decrypt(kept.encrypt("three")).plaintext === "three", "a sending session carries on after being kept");

  // libolm's group sessions: its messages open here, ours open there, and its kept sessions are read.
  const oldOut = new Olm.OutboundGroupSession();
  oldOut.create();
  const oldKey = oldOut.session_key();
  const oc = oldOut.encrypt("from libolm's group");
  log(lib.GroupIn.create(oldKey).decrypt(oc).plaintext === "from libolm's group", "this binding reads a group message libolm sealed");
  const oldIn = new Olm.InboundGroupSession();
  oldIn.create(key0);
  log(oldIn.decrypt(c0).plaintext === "zero", "libolm reads a group message this binding sealed");
  const movedIn = lib.GroupIn.from_pickle(oldIn.pickle(KEY), KEY);
  log(movedIn.decrypt(c2).plaintext === "two", "a reading session libolm kept opens here");
  const movedOut = lib.GroupOut.from_pickle(oldOut.pickle(KEY), KEY);
  const oldIn2 = new Olm.InboundGroupSession();
  oldIn2.create(oldKey);
  log(movedOut.session_id() === oldOut.session_id() && oldIn2.decrypt(movedOut.encrypt("next")).plaintext === "next", "a sending session libolm kept carries on here");
}

// ----- ML-KEM-1024 -----
{
  const pair = lib.kem_generate();
  const pub = Buffer.from(pair.public, "base64");
  const sec = Buffer.from(pair.secret, "base64");
  log(pub.length === 1568 && sec.length === 64, "an ML-KEM-1024 key pair has the standard sizes", `${pub.length} / ${sec.length}`);
  const sealed = lib.kem_encapsulate(pair.public);
  log(Buffer.from(sealed.ciphertext, "base64").length === 1568 && Buffer.from(sealed.shared, "base64").length === 32, "encapsulating gives a 1568-byte ciphertext and a 32-byte secret");
  log(lib.kem_decapsulate(pair.secret, sealed.ciphertext) === sealed.shared, "the key's owner gets the same secret");
  const other = lib.kem_generate();
  log(lib.kem_decapsulate(other.secret, sealed.ciphertext) !== sealed.shared, "another key gets a different secret");
  log(lib.kem_encapsulate(pair.public).shared !== sealed.shared, "each encapsulation makes a new secret");
  log(throws(() => lib.kem_encapsulate(pair.public.slice(0, 100)), "BAD_KEY"), "a short public key is refused");
  log(throws(() => lib.kem_decapsulate(pair.secret, sealed.ciphertext.slice(0, 100)), "BAD_MESSAGE"), "a short ciphertext is refused");
}

console.log(failed ? `${failed} FAILED` : "crypto binding: all passed");
process.exit(failed ? 1 : 0);

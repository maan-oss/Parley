// Unit checks for the encrypted backup file (lib/e2e/backup.ts). No server needed:
//   node --experimental-strip-types e2e/backup-crypto.mjs
import { BackupError, BACKUP_ITERATIONS, openBackup, passphraseProblem, sealBackup } from "../lib/e2e/backup.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const codeOf = async (promise) => {
  try {
    await promise;
    return "no error";
  } catch (err) {
    return err instanceof BackupError ? err.code : `unexpected: ${err}`;
  }
};

const PASS = "correct horse battery";
const SECRET_TEXT = "The meeting is at the bridge at nine, bring the blue folder";
const contents = {
  v: 1,
  userId: "user-ada",
  createdAt: 1_700_000_000_000,
  entries: [
    { id: "m1", p: { v: 1, body: SECRET_TEXT, meta: { caption: "photo of the plan" }, media: {} } },
    { id: "m2", p: { v: 1, body: "See you there", meta: {}, media: {} } },
  ],
};

const file = await sealBackup(contents, PASS);
const parsed = JSON.parse(file);

check(parsed.format === "parley-backup" && parsed.version === 1, "the file says what it is");
check(parsed.kdf.iterations === BACKUP_ITERATIONS, "the passphrase is stretched with the agreed number of rounds", `${parsed.kdf.iterations}`);
check(!file.includes(SECRET_TEXT) && !file.includes("See you there"), "no message text appears in the file");
check(!file.includes("user-ada"), "the account id is inside the encryption too");

const opened = await openBackup(file, PASS);
check(opened.userId === "user-ada" && opened.entries.length === 2, "opens with the right passphrase");
check(opened.entries[0].p.body === SECRET_TEXT && opened.entries[0].p.meta.caption === "photo of the plan", "the text and details come back exactly");

check((await codeOf(openBackup(file, "a wrong passphrase"))) === "backup.wrongPassphrase", "a wrong passphrase is refused");

// Any change to the sealed data is caught, not just a wrong key.
const flipped = JSON.parse(file);
const bytes = Buffer.from(flipped.data, "base64");
bytes[10] ^= 0x01;
flipped.data = bytes.toString("base64");
check((await codeOf(openBackup(JSON.stringify(flipped), PASS))) === "backup.wrongPassphrase", "a changed byte in the data is caught");

// The header is authenticated too: changing how it was made is caught.
const tampered = JSON.parse(file);
tampered.cipher.iv = Buffer.from(new Uint8Array(12)).toString("base64");
check((await codeOf(openBackup(JSON.stringify(tampered), PASS))) === "backup.wrongPassphrase", "a changed header is caught");

check((await codeOf(openBackup("not json at all", PASS))) === "backup.notBackup", "a file that isn't JSON is not a backup");
check((await codeOf(openBackup(JSON.stringify({ format: "something-else" }), PASS))) === "backup.notBackup", "another format is not a backup");
check((await codeOf(openBackup(JSON.stringify({ ...parsed, version: 2 }), PASS))) === "backup.unsupported", "a newer version says so");
check((await codeOf(openBackup(file, PASS, "someone-else"))) === "backup.otherAccount", "a backup for another account is refused");
check((await codeOf(openBackup(file, PASS, "user-ada"))) === "no error", "the right account is accepted");

check((await codeOf(sealBackup(contents, "short"))) === "backup.passphraseShort", "a short passphrase is refused when saving");
check(passphraseProblem("12345678") === null && passphraseProblem("1234567") === "backup.passphraseShort", "the minimum is eight characters");

// Each save has its own salt and nonce, so the same messages never make the same file.
const again = await sealBackup(contents, PASS);
check(again !== file, "two saves of the same messages give different files");

// A backup with no messages still opens (an empty list is valid).
const empty = await sealBackup({ ...contents, entries: [] }, PASS);
check((await openBackup(empty, PASS)).entries.length === 0, "an empty backup opens");

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall backup checks passed");

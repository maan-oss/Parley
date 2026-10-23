// Unit checks for the chat backup's sealing rules (lib/e2e/cloud-backup-crypto.ts). No server needed:
//   node --experimental-strip-types e2e/cloud-backup-crypto.mjs
import { randomBytes as nodeRandom } from "node:crypto";
import {
  CHUNK_BYTES,
  CloudBackupError,
  PAD_BYTES,
  PART_DATA,
  PartWriter,
  checkHeader,
  dataKey,
  digitsIn,
  keyCheck,
  masterKey,
  newRecoveryKey,
  openPart,
  parseRecoveryKey,
  randomBytes,
  recoveryGroups,
  recoverySecret,
  sameCheck,
  sealPart,
  versionProblem,
} from "../lib/e2e/cloud-backup-crypto.ts";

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
    return err instanceof CloudBackupError ? err.code : `unexpected: ${err}`;
  }
};

// ----- The recovery key -----
const key = await newRecoveryKey();
check(/^[0-9]{64}$/.test(key), "a recovery key is 64 digits", key.length);
check(recoveryGroups(key).length === 16 && recoveryGroups(key).every((g) => g.length === 4), "it reads as 16 groups of 4");
const keys = new Set();
for (let i = 0; i < 50; i++) keys.add(await newRecoveryKey());
check(keys.size === 50, "each new key is different");
check((await parseRecoveryKey(recoveryGroups(key).join(" "))) === key, "spaces between the groups are fine");
check((await parseRecoveryKey(recoveryGroups(key).join("-\n"))) === key, "dashes and line breaks are fine");
const devanagari = key.replace(/[0-9]/g, (d) => String.fromCodePoint(0x0966 + Number(d)));
check((await parseRecoveryKey(devanagari)) === key, "digits typed in Devanagari count");
const gujarati = key.replace(/[0-9]/g, (d) => String.fromCodePoint(0x0ae6 + Number(d)));
check(digitsIn(gujarati) === key, "and in Gujarati");
const typo = key.slice(0, 20) + ((Number(key[20]) + 1) % 10) + key.slice(21);
check((await codeOf(parseRecoveryKey(typo))) === "cloudBackup.keyTypo", "one digit wrong is a typo, caught before anything is opened");
check((await codeOf(parseRecoveryKey(key.slice(0, 60)))) === "cloudBackup.keyShort", "a key cut short says so");
check((await codeOf(parseRecoveryKey(key + "1"))) === "cloudBackup.keyLong", "an extra digit says so");
check((await codeOf(parseRecoveryKey(key.slice(0, 63) + "a"))) === "cloudBackup.keyLetters", "letters say a key is only digits");
// Swapping two neighbouring digits is the most common slip; the check digits catch almost every one.
let caught = 0;
for (let i = 0; i < 63; i++) {
  if (key[i] === key[i + 1]) {
    caught++;
    continue;
  }
  const swapped = key.slice(0, i) + key[i + 1] + key[i] + key.slice(i + 2);
  if ((await codeOf(parseRecoveryKey(swapped))) === "cloudBackup.keyTypo") caught++;
}
check(caught >= 62, "swapped neighbours are caught", `${caught} of 63`);

// ----- Keys -----
const salt = randomBytes(16);
const master = await masterKey(recoverySecret(key), salt, "user-ann");
const again = await masterKey(recoverySecret(key), salt, "user-ann");
const check1 = await keyCheck(master);
check(sameCheck(check1, await keyCheck(again)), "the same key and salt give the same key check");
check(!sameCheck(check1, await keyCheck(await masterKey(recoverySecret(await newRecoveryKey()), salt, "user-ann"))), "another key gives another check");
check(!sameCheck(check1, await keyCheck(await masterKey(recoverySecret(key), salt, "user-ben"))), "the same key for another account gives another check");
check(!sameCheck(check1, await keyCheck(await masterKey(recoverySecret(key), randomBytes(16), "user-ann"))), "another salt gives another check");
let exported = "refused";
try {
  await crypto.subtle.exportKey("raw", master);
  exported = "read out";
} catch {
  // Expected: the master key can't be read out of the browser.
}
check(exported === "refused", "the master key can't be read out");

// ----- Parts -----
const ctx = { version: 1, userId: "user-ann", backupId: "b-1", compression: "gzip" };
const dataSalt = randomBytes(16);
const dk = await dataKey(master, dataSalt);
const text = new TextEncoder().encode("The meeting is at the bridge at nine");
const lastPart = await sealPart(dk, ctx, 0, true, text);
check(lastPart.length === PAD_BYTES + 16, "the last part is padded to 64 KiB", lastPart.length);
check(!Buffer.from(lastPart).toString("latin1").includes("bridge"), "no text appears in a sealed part");
const opened = await openPart(dk, ctx, 0, true, lastPart);
check(new TextDecoder().decode(opened) === "The meeting is at the bridge at nine", "a part opens with its key");
check((await codeOf(openPart(dk, { ...ctx, userId: "user-ben" }, 0, true, lastPart))) === "cloudBackup.damaged", "a part can't be read as another account's");
check((await codeOf(openPart(dk, { ...ctx, backupId: "b-2" }, 0, true, lastPart))) === "cloudBackup.damaged", "or as another backup's");
check((await codeOf(openPart(dk, { ...ctx, version: 2 }, 0, true, lastPart))) === "cloudBackup.damaged", "or as another format version");
check((await codeOf(openPart(dk, { ...ctx, compression: "none" }, 0, true, lastPart))) === "cloudBackup.damaged", "or with its compression changed");
check((await codeOf(openPart(dk, ctx, 1, true, lastPart))) === "cloudBackup.damaged", "or at another place");
check((await codeOf(openPart(dk, ctx, 0, false, lastPart))) === "cloudBackup.damaged", "or as a part that isn't the last");
check((await codeOf(openPart(await dataKey(master, randomBytes(16)), ctx, 0, true, lastPart))) === "cloudBackup.damaged", "another backup's data key can't open it");
const flipped = new Uint8Array(lastPart);
flipped[100] ^= 1;
check((await codeOf(openPart(dk, ctx, 0, true, flipped))) === "cloudBackup.damaged", "a changed byte is refused");

// A stream longer than one part: every part but the last is full, and cutting the last off is caught.
const sealed = [];
const writer = new PartWriter(dk, ctx, async (bytes, n) => {
  sealed[n] = bytes;
});
const big = new Uint8Array(nodeRandom(PART_DATA + 1000));
await writer.write(big.subarray(0, 500_000));
await writer.write(big.subarray(500_000));
const count = await writer.flush();
check(count === 2 && sealed[0].length === CHUNK_BYTES + 16, "a stream of more than 1 MiB makes two parts, the first full", `${count}`);
const back = new Uint8Array([...(await openPart(dk, ctx, 0, false, sealed[0])), ...(await openPart(dk, ctx, 1, true, sealed[1]))]);
check(back.length === big.length && back.every((b, i) => b === big[i]), "the parts open back to the same bytes");
check((await codeOf(openPart(dk, ctx, 0, true, sealed[0]))) === "cloudBackup.damaged", "a backup cut short after its first part is caught (that part isn't the last)");

// ----- The header and versions -----
const header = { k: "parley-backup", v: 1, u: "user-ann", id: "b-1", at: 1_700_000_000_000, videos: true };
check(checkHeader(header, ctx, 1_700_000_000_000).at === 1_700_000_000_000, "the sealed header names the account, backup and time");
check((await codeOf(Promise.resolve().then(() => checkHeader(header, ctx, 1_600_000_000_000)))) === "cloudBackup.damaged", "a header whose date isn't the one the server lists is refused");
check((await codeOf(Promise.resolve().then(() => checkHeader({ ...header, v: 2 }, { ...ctx, version: 2 }, header.at)))) === "cloudBackup.newer", "a newer format asks for a newer Parley");
check(versionProblem(1) === null && versionProblem(2) === "cloudBackup.newer" && versionProblem(0) === "cloudBackup.damaged", "versions this code reads, and those it doesn't");

console.log(failed ? `\n${failed} check(s) failed` : "\nAll chat backup crypto checks passed");
process.exit(failed ? 1 : 0);

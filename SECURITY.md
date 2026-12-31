# Parley: security design, for an outside review

This is the brief for the people who review Parley's encryption before launch. It says what Parley promises, what it trusts,
how each part works and where its code is, and what is already known to be weak. It was written from the code on 17 November
2026 and brought up to date on 31 December 2026 (branch `polish-pass`). Nothing here has been reviewed by anyone outside the project yet.

## What Parley promises

1. Only the people in a chat can read its messages, files, reactions, poll votes, edits and live locations. Parley's server,
   and anyone who takes it over, can't.
2. Only the people in a call can hear and see it, one-to-one or in a group, including through the media server.
3. A message's sender is a device of the person it says, and a device the reader can check (the safety number, and the key
   directory below).
4. What is recorded today stays closed if a quantum computer arrives later (the post-quantum layer below).
5. Backups can be opened only with the person's recovery key or passkey.

What it doesn't promise: hiding who talks to whom and when (the server routes messages and sees that), hiding the size of a
message within its padding, or protecting a device that has been taken over.

## What the server is trusted with, and what it isn't

The server is trusted to deliver messages, to keep accounts, sessions and the lists of each person's devices, and to keep a
group's member list. It isn't trusted with any message text or key. A server that turns hostile can:

- **Add a device to someone's account.** Their contacts' apps then encrypt to it. This is caught three ways: every contact's chat
  says their safety number changed (`lib/e2e/key-notices.ts`); a contact marked verified can have messages held until checked
  again; and the key directory puts every device key in one append-only log that the account's own devices read and flag
  (`unknownDevice`).
- **Add someone to a group.** The group's key then goes to them. Each device gives its group key only to people it shows as
  members (`sealForGroup` in `lib/e2e/sender-keys.ts`, e2e.groupHidden), so the server can't add someone without every member's
  app showing them. Group changes aren't signed by an admin, so the server can still add a member everyone can see. This is the
  same as WhatsApp's design; Signal's signed group credentials would close it.
- **Withhold or delay messages**, or refuse service. Not prevented.

## The parts, and where they are

| Part | How | Code |
| --- | --- | --- |
| Device identity | Each browser or app install is a device with Curve25519 and Ed25519 keys, kept in the browser's own storage, its pickles sealed with a key from the device's pickle key. | `lib/e2e/client.ts`, `crypto/src/lib.rs` |
| One-to-one messages | Olm (Double Ratchet) from vodozemac 0.11.2, through Parley's own WebAssembly binding. A message is sealed once per receiving device. One-time keys are checked against the device's Ed25519 key before use. A received message is opened only with a session from a device the server lists for its sender. | `lib/e2e/client.ts` (`sealUnlocked`, `decryptUnlocked`), `lib/e2e/envelope.ts`, `crypto/` |
| Groups | Megolm sender keys. A device's session key reaches each member device inside its Olm session. Sessions rotate after 100 messages, 7 days, or when someone leaves. A message names its id, chat and time inside the ciphertext, so a sealed copy can't be replayed as another message. | `lib/e2e/sender-keys.ts`, `lib/server/sender-keys.ts` |
| Post-quantum layer | Everything sealed with Olm is sealed again under ML-KEM-1024 (FIPS 203) epochs, AES-256-GCM per message, HKDF-SHA-256. Once a device has used it, it can't be dropped. | `lib/e2e/pq.ts` |
| Key directory | Every device key goes into an append-only Merkle log (RFC 9162 shape) with signed tree heads. Browsers and the Android app check inclusion and consistency proofs, pin the signing key, and read their own account's entries for a device nobody there added. | `native/core/src/directory.rs`, `lib/key-directory.ts`, `lib/e2e/key-directory.ts`, `lib/server/key-directory.ts`, `lib/merkle.ts` |
| Safety numbers | A number per pair of people from all their device keys; a change shows in the chat; verified contacts can hold messages. | `lib/e2e/client.ts` (`safetyNumber`), `lib/e2e/key-notices.ts` |
| Files | AES-256-GCM per file with a fresh key; large files in sealed parts with the part's index and count in the associated data. The key rides inside the message. The service worker decrypts and serves them only as safe types, sandboxed. | `lib/e2e/media.ts`, `lib/e2e/chunks.ts`, `public/sw-core.js` |
| Reactions, votes, edits | Sealed with keys carried inside the message (`meta.rk`, a poll's key). | `lib/e2e/reactions.ts`, `lib/e2e/poll.ts` |
| Calls | One-to-one: WebRTC (DTLS-SRTP), set up through sealed messages. Group calls and call links: each person's frames are encrypted with a key they send to each other person sealed (insertable streams), so the media server can't read them. | `lib/call-keys.ts`, `public/call-frames-core.mjs`, `components/parley/call-controller.ts` |
| Earlier messages for a new device | Only after a person approves it on an old device, sealed to the new device alone. | `lib/e2e/history.ts` |
| Profiles | A profile's about line and photos can be sealed, the key shared with contacts and kept for the owner's devices in the account's vault. | `lib/e2e/profile.ts`, `lib/import/vault.ts` |
| Chat backup | A 60-digit recovery key (or a passkey's PRF output) gives a master key by HKDF; each backup has its own data key; parts are AES-256-GCM with their position, account and backup in the associated data. | `lib/e2e/cloud-backup-crypto.ts`, `lib/e2e/cloud-backup.ts` |
| File backup | PBKDF2-SHA-256 (600,000 rounds) from a passphrase of 8 or more characters, AES-256-GCM. | `lib/e2e/backup.ts` |
| Phone alerts | The words of an alert are sealed with a key each app install makes, so Google and Apple carry them unread. | `lib/server/native-push.ts`, `android/.../PushSeal.java` |
| The person's own lists | The names of their chat folders, a business's labels and broadcast lists, and its quick replies are sealed under the account's vault key (AES-256-GCM), which only the account's own devices hold. The server keeps "" and the sealed copy. Lists an older version kept in the clear are sealed on the next load. | `lib/e2e/own.ts`, `lib/import/vault.ts` |
| Secrets the server reads | Phone numbers, two-step (TOTP) secrets and the addresses devices sign in from are sealed at rest with AES-256-GCM under the server's data key (`PARLEY_DATA_KEY`, or a key file beside the data, never in the database), each bound to its column and row. Lookups compare HMAC marks under a second key from the same root. Cached link cards are filed under an HMAC of their address and sealed with a key made from the address itself. Rows from before are sealed at start-up. | `lib/server/at-rest.ts`, `lib/server/db.ts` (`sealOldSecrets`), `lib/server/link-preview.ts` |
| App lock | A screen lock, not encryption. Face unlock runs on the device: face detection, a 1024-number face description, and anti-spoof and liveness models (Human 3.3.6, MIT, served from `public/face/`). Two frames in a row must match a kept look and the real-face and live scores must pass; five misses in a row leave only the way in. The looks are kept in IndexedDB, sealed with AES-256-GCM under a non-extractable Web Crypto key. The way in is the device's own lock (a platform passkey made for this, its signature, challenge, origin and user-verified flag checked on the device; or the phone's lock in the apps), or a PIN (PBKDF2-SHA-256, 210,000 rounds) where the device has none. | `lib/face/`, `lib/app-lock.ts`, `components/parley/app-lock.tsx`, `components/parley/face-setup.tsx` |
| The app's own database | The Android app's whole database (messages, keys, lists) is encrypted page by page with ChaCha20-Poly1305 (SQLite3 Multiple Ciphers). Its 256-bit key is made on the phone, wrapped by a key that never leaves the Android Keystore, and left out of phone backups. A database from an older version is moved over once, whole, and the plain file removed. | `native/core/src/store.rs`, `native/core/vendor/libsqlite3-sys/PARLEY.md`, `android/.../data/KeyBox.kt` |
| The app and other apps | No clear-text traffic. Call alerts carry a signed intent, so another app can't answer or place a call; files are taken only as `content://`. The lock screen hides windows other apps draw over it, compares the PIN in constant time, and its waits can't be skipped by changing the clock. | `android/.../MainActivity.kt`, `AppLock.kt`, `AppLockPin.kt`, `AndroidManifest.xml` |
| Accounts | Passwords with scrypt (N=32768, r=8, p=3), the cost kept with each hash and raised at the next sign-in; a name nobody has costs the same time as a wrong password. Session tokens stored as SHA-256; cookies httpOnly and SameSite=Lax. Sign-in tries are limited per name from one network and per name from everywhere; an IPv6 network counts as one address. A changed password, two-step sign-in turned off, a new passkey or a new recovery code is told to the account's other devices. | `lib/server/security.ts`, `lib/server/accounts.ts`, `lib/server/sign-in-alert.ts` |
| Pages | A policy on every page for what may load, frame and connect; no inline event handlers; its own process (COOP, Origin-Agent-Cluster); answers from the API can't be opened as pages. Anything that changes something is refused from another site's page. | `next.config.ts`, `lib/server/uploads.ts` (`fromOwnPage`) |

## What we'd like checked first

1. The WebAssembly binding to vodozemac and ML-KEM (`crypto/src/lib.rs`, `lib/e2e/crypto-lib.ts`): pickling, key handling,
   and that nothing secret leaves it.
2. Session handling in `decryptUnlocked` and `sealUnlocked`: several sessions per device, pre-key messages, the post-quantum
   layer's epochs and its "never drop" rule.
3. Megolm sharing and rotation: who gets a session, when it rotates, how a removed device is kept out.
4. The key directory: the proofs, the pinned key, what a browser does on each failure.
5. The service worker's handling of decrypted files (`public/sw-core.js`): it serves them from Parley's own address.
6. Anything sealed with a key carried inside another message (reactions, votes, live locations, profiles).

## Known gaps

- Group membership is the server's word (above).
- The iPhone shows "New message" for every alert until a notification extension that opens the sealed words is built.
- Pages allow inline scripts: a nonce per page would need every page drawn per request, and Parley's are drawn ahead and kept
  on the device for opening offline. The script policy still limits where scripts come from (`next.config.ts`). Google Maps,
  when a Maps key is built in, needs `unsafe-eval`.
- On the web, a device's keys sit in the browser's own storage; anything that can run script as Parley on that device can read them. The text
  of messages a device has opened is kept there too, in the clear, relying on the device's own disk encryption (always on for
  Android and iPhone; BitLocker or Device Encryption on Windows). Sealing it again with a key kept beside it would add nothing.
- Face unlock uses an ordinary camera. A good enough photo or video of the owner may get past its liveness and anti-spoof
  checks, which a depth camera such as Face ID's would stop. It guards against someone picking up an unlocked device, not a
  determined attacker; the device's lock or the PIN is always the way in.
- The server's data key is a single point: whoever holds it and a copy of the database can read phone numbers and two-step
  secrets. Keep it apart from the database backups.
- Metadata (who, when, how big, which chat) is visible to the server.

## Running the checks

`npm run test:unit` runs the crypto unit checks (`e2e/crypto-binding.mjs`, `e2e/pq-layer.mjs`, `e2e/backup-crypto.mjs`,
`e2e/cloud-backup-crypto.mjs`, `scripts/kt-merkle-check.mjs` and others). `npm run test:e2e` runs the browser suites against a
running server; the encryption ones are `hardening.mjs`, `encrypt*.mjs`, `group-encrypt.mjs`, `group-sender-keys.mjs`, `post-quantum.mjs`,
`safety-number.mjs`, `sealed-profile.mjs`, `history-sync.mjs` and `native-push.mjs`. The README says how to start a server.
The app's engine is checked with `cargo test --lib` in `native/core`; `SafetyTest.kt` runs the app against a server that lies about
someone's keys and reads its files off the disk.

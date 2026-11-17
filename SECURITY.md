# Parley: security design, for an outside review

This is the brief for the people who review Parley's encryption before launch. It says what Parley promises, what it trusts,
how each part works and where its code is, and what is already known to be weak. It was written from the code on 17 November
2026 (branch `polish-pass`). Nothing here has been reviewed by anyone outside the project yet.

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
| Key directory | Every device key goes into an append-only Merkle log (RFC 9162 shape) with signed tree heads. Browsers check inclusion and consistency proofs and pin the signing key. | `lib/key-directory.ts`, `lib/e2e/key-directory.ts`, `lib/server/key-directory.ts`, `lib/merkle.ts` |
| Safety numbers | A number per pair of people from all their device keys; a change shows in the chat; verified contacts can hold messages. | `lib/e2e/client.ts` (`safetyNumber`), `lib/e2e/key-notices.ts` |
| Files | AES-256-GCM per file with a fresh key; large files in sealed parts with the part's index and count in the associated data. The key rides inside the message. The service worker decrypts and serves them only as safe types, sandboxed. | `lib/e2e/media.ts`, `lib/e2e/chunks.ts`, `public/sw-core.js` |
| Reactions, votes, edits | Sealed with keys carried inside the message (`meta.rk`, a poll's key). | `lib/e2e/reactions.ts`, `lib/e2e/poll.ts` |
| Calls | One-to-one: WebRTC (DTLS-SRTP), set up through sealed messages. Group calls and call links: each person's frames are encrypted with a key they send to each other person sealed (insertable streams), so the media server can't read them. | `lib/call-keys.ts`, `public/call-frames-core.mjs`, `components/parley/call-controller.ts` |
| Earlier messages for a new device | Only after a person approves it on an old device, sealed to the new device alone. | `lib/e2e/history.ts` |
| Profiles | A profile's about line and photos can be sealed, the key shared with contacts and kept for the owner's devices in the account's vault. | `lib/e2e/profile.ts`, `lib/import/vault.ts` |
| Chat backup | A 60-digit recovery key (or a passkey's PRF output) gives a master key by HKDF; each backup has its own data key; parts are AES-256-GCM with their position, account and backup in the associated data. | `lib/e2e/cloud-backup-crypto.ts`, `lib/e2e/cloud-backup.ts` |
| File backup | PBKDF2-SHA-256 (600,000 rounds) from a passphrase of 8 or more characters, AES-256-GCM. | `lib/e2e/backup.ts` |
| Phone alerts | The words of an alert are sealed with a key each app install makes, so Google and Apple carry them unread. | `lib/server/native-push.ts`, `android/.../PushSeal.java` |
| Accounts | Passwords with scrypt; session tokens stored as SHA-256; cookies httpOnly and SameSite=Lax; sign-in tries limited per account name, and sign-ups per address. | `lib/server/security.ts`, `lib/server/accounts.ts` |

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
- scrypt runs at Node's default cost (N=16384, r=8, p=1).
- A device's keys sit in the browser's own storage; anything that can run script as Parley on that device can read them.
- Metadata (who, when, how big, which chat) is visible to the server.

## Running the checks

`npm run test:unit` runs the crypto unit checks (`e2e/crypto-binding.mjs`, `e2e/pq-layer.mjs`, `e2e/backup-crypto.mjs`,
`e2e/cloud-backup-crypto.mjs`, `scripts/kt-merkle-check.mjs` and others). `npm run test:e2e` runs the browser suites against a
running server; the encryption ones are `encrypt*.mjs`, `group-encrypt.mjs`, `group-sender-keys.mjs`, `post-quantum.mjs`,
`safety-number.mjs`, `sealed-profile.mjs`, `history-sync.mjs` and `native-push.mjs`. The README says how to start a server.

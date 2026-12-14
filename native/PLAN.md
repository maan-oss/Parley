# Parley native apps — plan and working notes

The user (Maan) asked for the best, most optimized, fully native Parley ("no matter how long it takes"). Decision (14 Dec 2026):

- **One Rust engine** (`native/core`, crate `parley-core`) shared by every platform: encryption (vodozemac Olm/Megolm, ML-KEM-1024,
  the pq1 layer), delta sync, the local SQLite database, networking (HTTPS + live stream), media encryption/processing.
  Exposed with UniFFI (Kotlin + Swift bindings). Same shape as Element X (matrix-rust-sdk), Signal (libsignal), WhatsApp (Rust media).
- **Native UI per platform**: Kotlin + Jetpack Compose on Android (`native/android`), Swift + SwiftUI on iOS (`native/ios`, later).
- **Calls**: native libwebrtc later (keeps the SFU + frame encryption).
- The native app is a new *device* on the account and speaks the exact protocol the web app speaks, so web and native interoperate.

Android test builds use applicationId `app.parley.messenger.beta` so they install beside the Play app (`app.parley.messenger`).
Nothing goes to Play or the live server without the user's explicit yes. Deploys need his ask each time.

## Server additions (need a deploy, with his yes)

1. `app/api/app/[fn]/route.ts` — DONE (not deployed): calls any exported server action by name (app/actions.ts, profile-actions,
   channel-actions, family-actions, business-actions). Body = JSON array of args, answer = JSON result. Same cookie session.
   The app sends User-Agent containing `ParleyApp` (lib/session-policy.ts APP_MARK) so its session is kind "app" (90 days).
2. Later: WebSocket live channel, FCM/APNs push, Play Integrity instead of Turnstile for app sign-in.

Bot check: signIn/signUp need a Turnstile token when TURNSTILE_SECRET_KEY is set (checkBot: missing token = "failed").
v1: show Turnstile in a small WebView sheet at sign-in only. Upgrade: Play Integrity / App Attest verified server-side.

## Existing API the engine uses

- `POST /api/commit` body `{op, clientId}` → `{ok}` or failure. Op = sealed op (lib/ops.ts). Rejects `origin: null`.
- `POST /api/sync` body `{v:1, cursor, have}` headers `X-Parley-Account: <userId>` → SyncDelta (lib/sync.ts). 401 signed out, 409 moved.
- `GET /api/events?as=<userId>&client=<id>` SSE (`data: <json>\n\n`), ServerEvent (lib/protocol.ts); heartbeat 15s.
  `POST /api/events/alive` check-in (stale after 120s). `POST /api/events/typing` `{chatId, kind, seq}`.
- `POST /api/sender` (group messages), `/api/vault`, `/api/kt/*` (key directory), `/api/backup`.
- Server actions via `/api/app/<name>`: signIn, signUp, signOut, fetchState, olderMessages, e2eRegisterDevice, e2eUnclaimed, e2eAddKeys,
  e2eDevices, e2eClaim, e2eKemKeys, e2eRotateKem, groupSendTargets, shareGroupKeys, fetchGroupKeys, ackGroupKeys, findPeople, openDirect …

## Sync (lib/sync.ts, lib/sync-hash.ts, lib/server/sync.ts)

- Messages by cursor `"<epoch>.<rev>"`; everything else by hashes of items as the server sends them.
- hash = cyrb53(canonical(value)).toString(36). canonical = JSON with sorted keys, undefined dropped (JS JSON.stringify for leaves).
  cyrb53 uses Math.imul over UTF-16 code units. Engine stores each item's raw server JSON and hashes that (so it always matches).
- comparable: chat minus historyMore/draft (draftCipher "" dropped), minus name if nameCipher, description if descriptionCipher,
  photo if photoCipher or direct, banner if bannerCipher. user minus online/lastSeen (+about/photo/banner if sealed). status minus
  body/bg/meta/cipher/envelope. presence = rows [id, online?1:0, lastSeen|null] sorted by id. single keys hashed as {k, v} with
  special cases (me, communities, scheduled, folders/labels/broadcasts nameCipher → name "", settings minus quickReplies if cipher).
- Live `ops`/`rev` events carry `rev:[from,to]`; cursor advances if from <= cursor.rev < to.

## Encryption (lib/e2e/*)

- Device: deviceId = randomId(16) (base64url no pad), pickleKey = randomId(32); Olm account pickled with key SHA-256("parley pickle v1\n"+key).
- Register: 40 one-time keys + fallback key, each `{keyId, publicKey, signature: sign(publicKey)}`; kem `{keyId, publicKey, signature}`.
  `e2eUnclaimed()` → number|null; re-register when null / not registered / no kem. Top up below 20.
- KEM key: id = randomId(9) (base64url), sig = sign("parley-kem-v1\n<deviceId>\n<keyId>\n<publicKey>"); rotate weekly, keep old 30 days.
- Pairwise envelope `{v:1, sd, c:{deviceId:{t,b}}}`; b = pq1 wrap of the Olm body. Up to 4 Olm sessions per device (newest first).
  Store keys: sessions[deviceId] = [pickles], sessions["pq:<deviceId>"] = PqPeer.
- pq1: `pq1.<seq>.<ep>.<n>.<ack>.<kid>.<ct>.<b64(iv|aesgcm)>`; root = HKDF-SHA256(shared, salt 32 zero bytes,
  info "parley-pq1 root\n{sd}\n{rd}\n{kid}\n{ep}"); message key = HKDF(root, zero salt, "parley-pq1 message\n{n}");
  AAD "parley-pq1\n{sd}\n{rd}\n{t}\n{seq}\n{ep}\n{n}\n{ack}\n{kid}"; plaintext = Olm body bytes padded (0x80 then zeros to 256).
  Rekey after 50 msgs or 7 days once acked, or when receiver's kem id changed. Keep 4 inbound epochs. b64 = standard, no padding.
- Group (sender keys): envelope `{"v":2,"sd","s","b"}`; payload JSON padded with spaces to 256 multiple; payload.ref = {m: msgId,
  c: chatId, at}. Out session sessions["mg-out:<chat>"] = {pickle,s,at}; in sessions["mg-in:<sender>:<sd>:<s>"] =
  {pickle,chat,sender,sd,first}; kv["mg-msg:<id>"] = {sd,s,i,at}. Rotate at 100 msgs / 7 days. Key share payload gk {c,s,sd,k}.
  groupSendTargets(chatId, s) → {ok, missing: Device[], rotate}; shareGroupKeys(chatId, s, sd, entries); fetchGroupKeys/ackGroupKeys.
- Payload `{v:1, body, meta, media?, ref?, gk?}`; meta minus SERVER_META (copies, preview, openedBy, live, notice, votes, rsvps,
  answers, reacts, voteAt); every message gets meta.rk (reaction key, 32 random bytes base64). Wire message: body "", meta = clear
  meta (src, poster, items, viewOnce, contactId, videoNote), cipher.
- secret.ts sealWith(key, value) = `b64url(nonce).b64url(AES-GCM(JSON))` (key standard base64 32 bytes). Reactions: meta.reacts
  {userId: sealWith(rk, {emoji})}.
- Direct chats: seal to all devices of both members (list may be 30 min old; server answers e2e.directDevices → reseal fresh).

## Progress log

- 2026-12-14 00:50 — native/crypto-jni (JNI binding) written; superseded by the core crate (kept for reference, may delete).
- 2026-12-14 01:00 — server route /api/app/[fn] written. Core crate scaffolded (UniFFI 0.29, tokio, reqwest rustls, rusqlite bundled).
- 2026-12-14 01:40 — core: store (SQLite), api (cookies, app RPC, commit, sync, SSE), e2e (device, Olm+pq1 seal/open), sender_keys
  (Megolm), secret (reactions), sync (hashes match JS: unit test vs node), media (format 1/2 open), engine (copy, delta sync,
  live loop, outbox, rows for screens), model (UniFFI records). Cross-compiles for aarch64-linux-android (NDK r27c).
- Tests: `cargo test --lib` (pq, secret, hashes); `cargo test --test live` (two native devices: DMs, reply, sealed reaction,
  10 messages) all pass on :3100; probe `$S/probe/interop.mjs` (examples/agent.rs + website): native<->web both ways, 0 undecryptable.
- 2026-12-14 01:50 — Android app (native/android, applicationId app.parley.messenger.beta, "Parley Native"): Kotlin + Compose
  (AGP 9.5.3, Gradle 9.9.4, compileSdk 37.1, Compose BOM 2026.12.00, Kotlin 2.5). Screens: welcome/sign in/create account (+
  Turnstile WebView only when the server has a site key), Chats (filters, long-press actions), chat (bubbles, replies, sealed
  reactions, swipe to reply, hold menu with react/reply/copy/edit/star/delete, typing bubble, photos with blurred previews,
  full-screen viewer, photo send with caption, waiting card with Ask again, older pages on scroll), New chat, Updates (who has
  updates), Connect, Calls (log), Settings, profile, person + safety number. iOS push/pop + edge swipe + predictive back.
- Engine additions: history sharing for a new device (tested: website taps Share, native reads the earlier messages), photos both
  ways (tested with the website), edits, pin/archive/mute, older pages (olderMessages), server time skew from Date headers.
- Screen tests (Robolectric NATIVE graphics + Roborazzi, real engine on :3100): `./gradlew testDebugUnitTest`; shots in native/shots.

- 2026-12-14 02:10 — Voice notes (record AAC, play with a moving wave), video playback (Media3), toasts for what isn't native yet,
  alerts code (FCM seal key per install; needs google-services.json for this app id). Status updates: engine opens them (envelope
  key -> secret::open_with) and posts them as sealStatus does (statusAudienceDevices "rule", addStatus); viewer with progress,
  tap/hold, clips; text (13 colours) and photo composers. Tested: two native devices (status opens), screen tests 14-18.
- 2026-12-14 02:40 — Large files: format 2 parts (media::Parted), POST /media/<id>/parts then PUT parts/<n> (?finish=1), sealed
  from a plain copy as read, resumable (only missing parts). save_media streams a download to a file part by part. Video send:
  Media3 Transformer to 720p H.264 ~2.5 Mbit/s when larger, still frame as poster, "Preparing video" row. Tested: 13.5 MB file
  between two native devices, same bytes back.

- 2026-12-14 03:10 — Groups made natively (sealNewGroup: name/description under a new key, key to groupDevices(null, members) with
  claims scoped {chatId:null}, newGroup); documents (pick, send in parts, open via FileProvider); system lines centred.
- 2026-12-14 03:40 — One-to-one calls: engine place_call / answer_call / send_signal / hang_up / ice_servers; "call" SSE events
  (ring with early signals, signal opened as the other person's, accepted, declined, ended, live) as EngineEvent::Call JSON.
  Signals sealed like lib/call-signal.ts (every device of the other person). Android: org.webrtc (stream-webrtc-android 1.3.10),
  the caller offers audio then video transceivers (as the website), the answerer sends on the offer's transceivers, answer
  goes with answerCall (`of` = offer's o= line), candidates trickle, ICE restart on failure; foreground service while in a call;
  call screen (incoming, live, video tiles). Tested: tests/call.mjs connects website->native and native->website (a plain
  WebRTC page stands in for org.webrtc), ~2.3-2.8 s to connected.

- 2026-12-14 10:30 — Website's /api/app route deployed (his yes at 10:25).
- 2026-12-14 11:00 — Sealed profiles (vault account key, profile key grants, about/photo sealed and opened), settings pages
  (account, privacy, visibility, notifications, chats, devices, username, delete account), forwarding (forwarded / many
  times), polls (seal ballots, vote, results), groups admin (info, edit, add, remove, admin, exit), stickers (animated
  16-frame sprites, panel in the keyboard's place), locations and contacts drawn. 0.4.0. Tested native<->native in live.rs.
- 2026-12-14 11:35 — Ring from push (CallStyle full-screen ring, decline action, accept opens the call). Firebase: Android app
  app.parley.messenger.beta added to parley-359ac (Parley account); native/android/app/google-services.json carries both
  clients. 0.5.0 built and sent.

- 2026-12-14 12:20 — Search (chat list and in a chat), starred messages, disappearing timer (per chat and default), view once
  photos and videos, message info, chat lock (server PIN), push ring fixes (level 2, name, video). 0.6.0.
- 2026-12-14 13:00 — Video updates (clip + still, 16 MB), GIFs (Parley's GIPHY proxy, silent loops), location and live
  location (foreground service, positions sealed with the share's key), channels (Updates tab, feed, reactions, polls,
  comments, posting), events (sealed answers), group calls: the app joins as a participant that doesn't frame-encrypt,
  so the server runs the call as mesh for everyone (the website's own mode); tests/groupcall.mjs connects website <->
  native in 1.3 s with audio. 0.7.0.
- 2026-12-14 13:25 — Block, report (the website's reasons; sendReportReason reachable from /api/app once deployed), clear,
  delete and exit, with a Blocked list in Privacy. Sync fix: a delta list with ids is exactly those ids (removed chats and
  gone updates no longer come back). 0.8.0 built and sent.
- 2026-12-14 14:00 — Link cards (linkPreviewFor for the link alone, warmed while typing, sealed in the message; Link
  previews switch), tappable links, media/links/docs/audio gallery, mentions in groups (sealed; @ marker in the chat
  list), albums (multi-pick, website form, grid + swipe viewer; website captions in meta now show), pinned messages
  (sealed pin messages, card under the header). live.rs: 24 tests.

- 2026-12-14 18:20 — Ported screen by screen from the website's own code, each compared against a capture of the website:
  Settings (Account, Safety, Linked devices, Help, Appearance with chat themes and the wallpapers), Contact and Group info,
  Updates (Recent/Viewed/Muted cards, rings in pieces, thumbs, hold menu with the update lifted), the status composer
  (the five faces as the website's own fonts, colour panel, emoji and name-tag stickers placed by hand, who it goes to:
  privacy/close friends/a group/a channel, booked for later), the viewer's fitted words, Connect (For you, Requests, the
  four-step setup), New chat and the QR code sheet (scan from camera or photo with zxing), the search fold (title folds,
  Cancel), Select messages, the chat's … menu, and the website's clear/delete/exit/block sheets everywhere. Engine:
  post_status takes "$audience"/"$scope"/"$at"; StatusView carries meta and audience; meet op; 62 callable functions.
  0.9.0 built (native/Parley-0.9.0.apk).
- 2026-12-14 21:00 — Remind me on a message (sealed with the account vault key in the engine; the push carries the sealed
  alert, which the app opens and lands on the message). Settings lists Family and Business tools, and Plus only for an account
  that has it. Family (intro, the parent's code with QR, joining, the teen's page, the parent's rules, asks, quiet hours,
  ending). Business tools (switch, profile fields, hours on the shop's clock, greeting and away notes, quick replies, labels,
  catalogue with photos, preview) and a business as customers see it: the pill and profile on contact info, its greeting at
  the top of a new chat, the away note over the box, items sent from the catalogue and asked about, quick replies on "/".
  Bump to share (the knock from the accelerometer, the match card). App lock with its PIN, face unlock and lock-after.
  Reaction scrub, the alerts-off notice over the tab bar, the day label only for hand scrolls. Storage: power saving,
  network usage, what this device keeps. Engine: reminders/set_reminder/open_own, route (Plus), business_of, saved_counts,
  send_kind product/text, the bump event, any synced single tells the screens. 0.10.0 built.

- 2026-12-14 23:30 — Broadcast lists, Add account (up to five, one store each), New group as the website's. The status
  viewer as the website's (pause, menus, replies, reactions, seen-by); question and poll stickers (votes sealed as the
  website seals them, poll.rs); New plan and plan cards (the engine now sends an Origin header, as the plans routes need).
  The photo editor (crop and zoom, turns, pen/marker/highlighter/ruler/eraser, words in six faces and three looks, emoji,
  HD, view once, send original with metadata stripped) for chats and photo updates. Status collages (2 to 6 photos, the
  website's twelve layouts). The video update editor (filmstrip trim, mute, HD where it fits, crop shapes, turn, mirror,
  words/emoji/name tags; made with Media3 at Share) and words on videos in the viewer. The chat video sender (loop, length
  and size, HD, Send as GIF). The Plus page's deck of cards and the benefits' own pictures. 0.11.0 built.
- 2026-12-15 00:30 — Motion rebuilt to the website's. Screen push as screen-push.tsx (340 in, 290 out, iOS's curve; a move
  cut short turns round; the edge pull's thresholds and release curve; predictive back follows the finger; the top two
  screens composed in one place so nothing is rebuilt as a move ends). The send flight (send-flight.ts): words lift out of
  the box into the bubble with the chat carried on the same springs; stickers from their tile, voice notes from the bar,
  photos from the editor. Arrivals rise from the tail's corner; outgoing rise and sit faded. The tab bar's lens as iOS 26's
  (lifts into glass, drags, ink through it). Chats drop in once and reorder on the spring. Notices as the website's. Springs
  of 0-to-1 amounts run all the way in (no end judder). Smoothness: engine reads on every chat change moved off the main
  thread, no state writes or recompositions per scroll frame, a baseline profile for the app's code (wildcards; no device
  run needed). Film of it: ScreenShots.motion (native/shots/m*.png). 0.12.0 built.

## Not done yet (next sessions)
- Website parts still to port natively: chat backup (the website's sealed backup format, lib/e2e/cloud-backup*); chat imports
  (the export parsers and the vault sync, lib/import/*; Import chats opens the website for now); music and voice-note
  stickers on updates; Plus's perk drawers (stickers, colours, ringtones, looks: the rows open the nearest native page);
  labels on the chat list; mention picking in captions.
- Group calls through the media server (mediasoup + frame encryption) for calls bigger than mesh allows; Plus (Play Billing for
  the Play build), backup restore.
- Key directory (key transparency) checks and safety-number change notices; SQLCipher for the database.
- iOS app (SwiftUI over the same engine via UniFFI Swift).
- A generated baseline profile from a device run (the hand-written one covers the app's own code), Play release under
  app.parley.messenger with the upload key.

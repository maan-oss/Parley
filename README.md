# Parley

Parley is a messenger: direct chats, groups, communities, statuses, photos and albums, video messages, voice and video calls, scheduled messages and calls, and an encrypted backup of your chats. It runs in any modern browser at parleymessenger.com, and as a native Android app (Kotlin and Compose over a Rust engine), which is in closed testing on Google Play. An iOS shell around the web app is in the repository but hasn't been compiled yet.

Chats are end-to-end encrypted between devices. The server stores ciphertext for them, but it still sees some things; [Limits](#limits) lists them.

This repository holds the code for the web app, the servers, the Android app and its engine. Start with [HANDOFF.md](HANDOFF.md): the owner's checklist, the hosting setup and the open engineering work.

## What is built

As of 30 December 2026. Read this before suggesting what to add. Web is `app/`, `components/parley/` and `lib/`; the Android app is `native/android/` over `native/core/`.

| Area | State | Where |
| --- | --- | --- |
| One-to-one encryption | Built, web and Android: Olm (vodozemac), sealed again under ML-KEM-1024 | `lib/e2e/client.ts`, `lib/e2e/pq.ts`, `native/core/src/e2e.rs`, `pq.rs` |
| Group encryption | Built, web and Android: Megolm sender keys, handed out inside the post-quantum sessions. Parley does not use MLS, and there is no mock | `lib/e2e/sender-keys.ts`, `native/core/src/sender_keys.rs` |
| Calls | Built: one-to-one, group, call links with a waiting room, call screening | `lib/server/calls.ts`, `lib/server/sfu.ts`, `native/android/.../calls/` |
| Event pages (plans) | Built: a public link anyone opens and answers in a browser with no account; sealed with a key that is only in the link; maps, costs, questions, a shared album | `app/plan/[id]/`, `lib/plans.ts`, `lib/server/plans.ts` |
| Animated invites | Built, web and Android: a design studio with a live preview (thirteen effects, seven openings such as a wax-sealed envelope, any colour, twelve typefaces, a countdown), seven tunes or a song of the host's own (cut on the device, sealed like the event's photos), up to 500 guests, and an event read from one described line by rules on the device | `lib/invite-scenes.ts`, `lib/invite-words.ts`, `components/parley/invite-studio.tsx`, `components/parley/invite-scene.tsx`, `native/android/.../ui/chats/Invite*.kt` |
| Event link previews | Built: the picture and words other apps show are the host's to design. An event's name, time, own line and own picture are public only if the host puts them there; everything else stays sealed | `lib/og-plan.tsx`, `app/api/plans/card`, `app/api/plans/[id]/card` |
| Split a bill | Built: shares, and a UPI app, PayID or payment link opened with the amount. Parley moves no money | `components/parley/bill-card.tsx`, `native/android/.../BillCard.kt` |
| On-device AI | Built: catch-ups, unread summaries and questions about your chats, with an optional model kept on the device (llama.cpp). Nothing goes to a server | `lib/assistant/`, `native/android/.../ai/` |
| Scam and link warnings | Built, on the device, by rules | `lib/scam.ts`, `lib/link-check.ts` |
| Paid tier (Parley Plus) | Built: Stripe on the website; the Android app never sells it | `lib/server/billing.ts` |
| Business profiles | Built: profile, hours, catalogue, greeting and away messages. No GSTIN and no invoices | `lib/server/business.ts` |
| Channels, communities, statuses, boards | Built. Channels are public and are not end-to-end encrypted | `lib/server/channels.ts`, `boards.ts` |
| Files | Built: up to 4 GB each, sent in sealed parts | `lib/e2e/chunks.ts`, `app/media/` |
| Storage on the device | Partly: a screen to see and clear it. No automatic limit yet | `components/parley/storage-manager.tsx` |
| iOS | Not running: a shell that has not been compiled | `ios/` |
| Not built | Face sorting of album photos, GST invoices, work channels with remote wipe, voice dubbing, any server-side AI | |

## Stack

- Next.js 16 (App Router, server actions, server-sent events), React 19 and TypeScript.
- Postgres for all account data, through the `postgres` driver. Every write is a serializable transaction, and is retried when it conflicts.
- Redis, optional, carries live events between web servers.
- Files live on the local disk or in a Cloudflare R2 bucket.
- Calls use a mediasoup media server (SFU) on the live node, with TURN for networks that block direct media. Call media is encrypted per frame in the browser before it leaves.
- The Android app is Kotlin and Jetpack Compose (`native/android`, Android 8 and later). Its encryption, sync, storage and networking are a Rust library (`native/core`), reached through UniFFI, with SQLite on the phone. Calls use WebRTC.
- The older Android and iOS shells (`android/`, `ios/`) use Capacitor 8. Push goes through Web Push, FCM (Android) and APNs (iOS).
- Optional services: Cloudflare Turnstile (bot check), GIPHY (GIFs), a LibreTranslate-compatible service (translation), Nominatim (place lookup) and Google Maps (map view).

## Run it locally

You need Node.js 22.13 or newer and a Postgres database.

```bash
npm install
export DATABASE_URL=postgres://postgres@localhost:5432/parley
npm run dev                  # http://localhost:3000
```

The tables are created on first start. To start again from nothing, drop and recreate the `public` schema, then restart. Browsers allow the microphone, camera, notifications and home-screen install only over HTTPS, except on localhost.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server. |
| `npm run build` | Writes the translation tables, then runs `next build`. |
| `npm start` | Serves the production build. |
| `npm run typecheck` | TypeScript, without emitting files. |
| `npm run lint` | ESLint. |
| `npm run test:unit` | Checks that need no server: 39,108 checks at the last count. |
| `npm run test:zip` | The ZIP export format. Needs python3 and unzip. |
| `npm run test:e2e` | The browser suites, one after another, against a running server. See [Tests](#tests). |
| `npm run test:e2e:paging` | Message history paging. The server needs `PARLEY_HISTORY_PAGE=5`. |
| `npm run test:e2e:push` | The push path. Reads the server's log, named by `SERVER_LOG`. |

## Configuration

Set these in the server's environment or its secret store. Only `DATABASE_URL` is needed to start. Everything else turns on a feature or changes a limit. Variables marked *build* are read when `npm run build` runs, so set them before the build.

### Server settings

| Variable | Needed? | What it does |
| --- | --- | --- |
| `DATABASE_URL` | Required | The Postgres connection string. Supabase's string from the project's Connect panel. |
| `PARLEY_DB_POOL` | Optional | Database connections per server process. Defaults to 10. |
| `PARLEY_DB_IDLE` | Optional | Seconds an unused database connection is kept before it closes. Defaults to 20. |
| `PARLEY_SECURE_COOKIES` | Only if the proxy doesn't send `X-Forwarded-Proto` | Set to `1` to always mark session cookies `Secure`. |
| `PARLEY_PUBLIC_URL` | Recommended in production | The address people reach Parley at, such as `https://chat.example.com`. Invitation and call links are built from it, so a request header can't change them. Without it, the address comes from the request's host header. |
| `PARLEY_ANDROID_CERT_SHA256` | For the Android app | The SHA-256 fingerprints of the app's signing key (Play App Signing's, and the upload key's), comma-separated. With it the server serves `/.well-known/assetlinks.json`, so Parley's links (group invites, contact codes, call links, channels, communities) open in the app instead of the browser. The app is built for the host of `PARLEY_APP_URL`. |
| `PARLEY_IOS_APP_ID` | For the iPhone app | The team id and bundle id, `TEAMID.app.parley.messenger`. With it the server serves `/.well-known/apple-app-site-association`, for the same links. Set `PARLEY_APP_HOST` in `ios/debug.xcconfig` to the server's host, and in Xcode add the Associated Domains capability and point Code Signing Entitlements at `App/App.entitlements`. |
| `PARLEY_TURN_URLS` | Optional, recommended for calls | Comma-separated TURN server URLs, for example `turn:turn.example.com:3478,turns:turn.example.com:5349?transport=tcp`. |
| `PARLEY_TURN_SECRET` | Preferred with TURN | The shared secret of a TURN server that issues time-limited credentials (coturn's `use-auth-secret`). Each signed-in person gets a credential that expires within the hour, so a leaked one stops working. Takes precedence over the static pair below. |
| `PARLEY_TURN_USERNAME` | With TURN, if no secret | A static TURN username. Every signed-in person is sent it, so use a secret instead when you can. |
| `PARLEY_TURN_CREDENTIAL` | With TURN, if no secret | The static TURN password (see above). |
| `PARLEY_ANDROID_TELECOM` | Optional | `0` keeps the Android app's calls out of the phone's own call system, for everyone at once, should phones misbehave with it. On by default. |
| `PARLEY_CALL_MAX` | Optional | The most people in one group call or call link, from 1 to 128. Defaults to 64. A join past it is refused. |
| `PARLEY_SFU_WORKERS` | Optional | How many media workers carry group calls, one process each. Defaults to 2, or 1 on a single-CPU host. Each new call goes to the next worker in turn. |
| `PARLEY_SFU_ANNOUNCED_IP` | Needed when browsers reach the server by another address | The address browsers use to reach the media server: the public IP, or a hostname that points to it. Defaults to `127.0.0.1`, which only works on the same machine. |
| `PARLEY_SFU_MIN_PORT` / `PARLEY_SFU_MAX_PORT` | Optional | The UDP and TCP port range the media server uses, 40000 to 40999 by default. Open it to browsers, as well as 443. |
| `PARLEY_LIVE_NODE` | On the live node only | `true` makes this server run calls, call links, live streams and bump pairing itself, and accept the requests the web servers forward to it. |
| `PARLEY_LIVE_URL` | On the web servers, with a live node | The live node's address, for example `https://live.example.com`. Calls and bump requests go there. Unset, a server runs them itself. |
| `PARLEY_LIVE_SECRET` | With `PARLEY_LIVE_URL` or `PARLEY_LIVE_NODE` | A long random string, the same on every web server and on the live node. The live node refuses forwarded requests without it. |
| `REDIS_URL` | With more than one server | The event bus between servers, so a message reaches an open tab on any of them. Use a `rediss://` address with a password. Unset, a single server works alone. |
| `PARLEY_NODE_ID` | Optional | This server's name on the bus. Defaults to a random name each time the server starts. |
| `PARLEY_BLOB_STORE` | Optional | `disk` (the default, files under `PARLEY_BLOB_DIR`) or `r2` (a Cloudflare R2 bucket). |
| `PARLEY_BLOB_DIR` | Optional | The folder for uploaded files when `PARLEY_BLOB_STORE=disk`. Defaults to `./data/blobs`. |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | With `PARLEY_BLOB_STORE=r2` | The R2 bucket, its account endpoint (`https://<account-id>.r2.cloudflarestorage.com`), and an API token with read and write on that bucket. |
| `PARLEY_VAPID_PUBLIC` / `PARLEY_VAPID_PRIVATE` | Optional | Web Push keys. If unset, Parley generates them once and keeps them in the database. Keep the pair in the server settings so alerts keep working if the database moves or is rebuilt. Make a pair with `npx web-push generate-vapid-keys`. |
| `PARLEY_VAPID_SUBJECT` | Recommended with push | A contact for the push services, such as `mailto:you@example.com`. Defaults to a placeholder address. |
| `PARLEY_FCM_SERVICE_ACCOUNT_FILE` or `PARLEY_FCM_SERVICE_ACCOUNT` | For Android push | The Firebase service account JSON, as a file or inline. `PARLEY_FCM_PROJECT_ID` overrides the project in it. Without it, Android push is off. |
| `PARLEY_APNS_KEY_FILE`, `PARLEY_APNS_KEY_ID`, `PARLEY_APNS_TEAM_ID` | For iPhone push | The Apple push key (.p8) and its identifiers. `PARLEY_APNS_PRODUCTION=1` uses production APNs (the default is the sandbox). `PARLEY_APNS_TOPIC` overrides the app's bundle identifier. Without them, iPhone push is off. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Recommended in production | Cloudflare Turnstile, the bot check on sign-up, sign-in and account recovery. It is off until both are set. Turnstile's free plan has no request cap. |
| `PARLEY_LIMIT_SIGNUP_PER_ADDRESS_HOUR` | Optional | Accounts one address may open an hour. Defaults to 20. |
| `PARLEY_LIMIT_SIGNUP_PER_NETWORK_HOUR` | Optional | Accounts one network (an IPv4 /24) may open an hour. Defaults to 80. |
| `PARLEY_LIMIT_SIGNIN_PER_NETWORK_15MIN` | Optional | Sign-in attempts one network may make in 15 minutes, across all usernames. Defaults to 300. Per-username sign-in limits are fixed at 10 tries per 15 minutes. |
| `PARLEY_BACKUP_MAX_MB` | Optional | The largest encrypted chat backup, in MB. Defaults to 512. |
| `PARLEY_BACKUP_STARTS_PER_HOUR` / `PARLEY_BACKUP_READS_PER_HOUR` | Optional | How many chat backups an account may start in an hour (12 by default), and how many parts of a backup it may download in an hour (4,000 by default). |
| `PARLEY_STALE_BACKUP_MS` | Optional | How long a chat backup whose parts stop arriving is kept before it is cleared. Defaults to one day. |
| `PARLEY_STALE_UPLOAD_MS` | Optional | How long an upload in parts may go without a new part before the server clears it, with its parts. Defaults to one day. Until then a send that stopped can carry on from its next missing part. |
| `PARLEY_UPLOAD_PENDING_GB` | Optional | How many GB of files in parts one account may have on their way at once. Defaults to 12. |
| `PARLEY_UPLOAD_DAILY_GB` | Optional | How many GB of files in parts one account may start in a day. Defaults to 64. |
| `PARLEY_OPERATORS` | Optional | Comma-separated usernames who may open `/admin/reports`, where reported chats are reviewed and their reports dismissed. Everyone else gets the not-found page. Nobody is an operator by default. |
| `PARLEY_KT_SIGNING_KEY` | Recommended in production | The key directory's signing key: base64 of an Ed25519 private key in PKCS8 form. If unset, Parley makes one once and keeps it in the database. Browsers pin its public key the first time they see it, so keep it the same for good: a new key makes every browser that used the old one warn. Make one with `node -e "console.log(require('crypto').generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'der'}).toString('base64'))"`. |
| `PARLEY_SENDER_KEYS` | Optional | `0` makes browsers seal group messages for each device again, as before sender keys. On by default. The server accepts both kinds either way. |
| `PARLEY_HISTORY_PAGE` | Optional | How many messages of a chat the first load sends, and how many each later page brings. Defaults to 200. The history test sets 5. |
| `PARLEY_ENVELOPE_KEEP_DAYS` | Optional | The longest the server keeps a device's entry in a message's envelope (the per-device ciphertext). An entry normally goes as soon as its device has opened the message (`lib/e2e/opened.ts`, `lib/server/envelopes.ts`); this is for a device that never does. After it the envelope is cleared and the rest of the row stays: devices that opened it keep the text, and one that was away longer shows Ask again. Defaults to 30. `off` keeps every envelope that no device has opened. |
| `PARLEY_ARCHIVE_DAYS` | Optional | Messages older than this many days, beyond each chat's newest `PARLEY_ARCHIVE_KEEP` (30), leave the messages table for compressed, encrypted bundles in the blob store (the cold bucket when there is one). History still reads all the way back, and a change to an old message brings it back first (`lib/server/archive.ts`). Defaults to 7. `off` keeps every row in the table. |
| `PARLEY_ARCHIVE_KEY` | Optional | The key the bundles of old messages are sealed with: 32 bytes as 64 hex digits or base64. Without it the database makes one once and keeps it. Set it on every web server alike, and keep it with the backup passphrase: bundles can't be read without it. |
| `PARLEY_ARCHIVE_CACHE_MB` | Optional | Memory each server gives to opened bundles of old messages. Defaults to 64. |
| `PARLEY_MEDIA_KEEP_DAYS` | Optional | A message's photo, video, voice note or file that nobody has opened for this many days leaves the server. When someone asks for it again, a device in the chat that kept it sends it back, and the server checks every part against the hash it kept when the file was first sent (`lib/server/file-supply.ts`). Profile, group, status and channel pictures are never touched. Defaults to 30. `off` keeps every file. |
| `PARLEY_MEDIA_HOT_DAYS` | Optional | Files whose upload and last read are both older than this many days move to the cold bucket, when one is set. Defaults to 30 (`lib/server/cold-media.ts`). |
| `COLD_BUCKET`, `COLD_ENDPOINT`, `COLD_REGION`, `COLD_ACCESS_KEY_ID`, `COLD_SECRET_ACCESS_KEY` | Optional | A second S3-compatible bucket (Backblaze B2, say) for files nobody has opened lately. Set all of them or none. Reads look in R2 first and then here; deletes clear both. |
| `PARLEY_S3_PATH_STYLE` | Optional | `1` puts the bucket name in the path for both buckets, for an S3 stand-in on a plain address (tests). |
| `PARLEY_DOC_CACHE_COPIES` | Optional | How many people's saved copies stay in memory, least recently used out first. Defaults to 500. |
| `PARLEY_DOC_CACHE_MESSAGES` | Optional | The most messages, over all copies in memory, that may stay there. Defaults to 500,000. The newest copy is always kept. |
| `PARLEY_STREAM_STALE_MS` | Optional | How long, in ms, a tab may go without checking in before the server closes its stream. Defaults to 120000. |
| `PARLEY_PREVIEW_ALLOW_PRIVATE` | Tests only, never in production | `1` lets link previews fetch pages from `http://localhost`. Numeric private addresses stay refused. Off by default. |
| `PARLEY_GEOCODER_URL` | Optional | The place lookup for Meet people, and for a live share's destination when there is no Maps key. Defaults to OpenStreetMap's Nominatim, whose usage policy asks for light use, so run your own for a busy site. Parley looks up at most 12 places a minute per person. |
| `PARLEY_TRANSLATE_URL` | Optional | A LibreTranslate-compatible translation service (`POST /translate`). Unset, only on-device translation is offered. When set, a message goes to it only when the reader's device can't translate it, and only after the reader has said yes for that chat. 60 requests a minute per person. |
| `PARLEY_TRANSLATE_KEY` | With a service that needs one | The service's API key. It goes to the translation service only, never to browsers. |
| `PARLEY_GIPHY_KEY` (or `GIPHY_API_KEY`) | Optional | Turns on GIF search through GIPHY. Parley's server makes every request to GIPHY, so GIPHY never sees a person's address or account. Without it the GIF tab has Your GIFs and Make a GIF only. |
| `PARLEY_GIPHY_URL` | Tests only | Another address for GIPHY's API, for the tests' stand-in. |
| `PARLEY_APP_URL` | Native builds | The server the Android and iOS apps open, read by `capacitor.config.ts` when you run `cap sync`. Defaults to `http://10.0.2.2:3100`, an Android emulator's address for a local server. Use https for a release build. |
| `PARLEY_DIST_DIR` | Optional | Where the Next.js build is written. Defaults to `.next`. Lets a second build sit beside a running one. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | *Build*, optional | Google Maps for the location feature. Without the key, Google's map does not load and Parley's own map is used. |

Calls work without TURN between most networks. Behind strict firewalls or some mobile networks they need a TURN server, set in the TURN settings above (coturn is the usual choice).

## Production

Parley is a long-lived Node process. Live connections, calls, timers and scheduled messages all run inside it, so a serverless platform won't do. Each server needs:

1. The built app: `npm ci && npm run build`, then `npm start`. The process has to be kept running under systemd, a container restart policy or similar.
2. A reverse proxy that terminates HTTPS and sends `X-Forwarded-Proto`, which Parley uses to mark cookies `Secure`. The live event stream must not be buffered.
3. `DATABASE_URL` and the server settings above.
4. For calls: the media ports open to browsers (UDP and TCP, `PARLEY_SFU_MIN_PORT` to `PARLEY_SFU_MAX_PORT`), and `PARLEY_SFU_ANNOUNCED_IP` set to the address browsers use.

An nginx example for step 2:

```nginx
client_max_body_size 110m;
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
}
location /api/events {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_buffering off;
  proxy_read_timeout 1h;
}
```

The body size lets imported chats and their files upload to the account's vault. Without it, nginx refuses the upload.

`deploy/vm/` is the setup kit for an Ubuntu VM: `bootstrap.sh` (once; `PARLEY_TURN=1` adds a TURN relay), `deploy.sh` (each release) and `verify.sh`, with the environment in `parley.env.example`. `deploy/db/postgres.sh` sets up the database on its own Ubuntu server, with TLS, a firewall, continuous backups to R2 and an optional standby; any Postgres reachable over TLS works too. `deploy/cost-model.py` is the cost model. HANDOFF.md section 3 describes the hosting it is written for.

Several web servers can run side by side. Each is stateless: accounts, messages and metadata are in Postgres, live events go over Redis (`REDIS_URL`), and files are in R2 (`PARLEY_BLOB_STORE=r2`). Calls, call links, live streams and bump pairing run on one live node, which the web servers forward to (`PARLEY_LIVE_URL`, `PARLEY_LIVE_SECRET`). See [Limits](#limits) for what one live node means.

## The Android app

The app on Google Play is `native/android`: every screen is Compose, and nothing in it is a web page of ours. It talks to the same server as the website.

- `native/core/` is the engine, in Rust: encryption (`e2e.rs`, `pq.rs`, `sender_keys.rs`), sync (`sync.rs`), the phone's database (`store.rs`), files (`media.rs`), backups (`cloud_backup.rs`) and the calls the app makes on it (`engine.rs`). It uses the same vodozemac and ML-KEM versions as the website's library in `crypto/`.
- `native/android/app/src/main/java/app/parley/android/` is the app: `ui/` the screens, `calls/` calls and ringtones, `push/` alerts, `data/` what the screens read from the engine, `ai/` the on-device assistant.
- Its words come from the website's language files. Run `node scripts/i18n-json.mjs` before building.

```bash
cd native/android && ./dev-build.sh                              # engine, its Kotlin binding and a debug app
cd native/core && cargo test --test live -- --test-threads=1     # the engine against a running server
cd native/android && ./gradlew testDebugUnitTest                 # screen tests, also against a running server
```

## The Capacitor shells

`android/` and `ios/` are Capacitor shells, from before the native app. Each is the web app in a native window, so it is the same code and the same server. The shell opens the server at `PARLEY_APP_URL`:

```bash
PARLEY_APP_URL=https://<our server> npx cap sync android
cd android && ./gradlew assembleRelease     # or assembleDebug for a development build
```

Release signing reads its settings from the environment: `PARLEY_KEYSTORE` (the path to the upload keystore), `PARLEY_KEYSTORE_PASSWORD`, `PARLEY_KEY_ALIAS` and `PARLEY_KEY_PASSWORD`. The version comes from `PARLEY_VERSION_CODE` and `PARLEY_VERSION_NAME`. Without `PARLEY_KEYSTORE`, the release build is not signed. The keystore is not in the repository.

For iOS, run `PARLEY_APP_URL=https://<our server> npx cap sync ios` and open `ios/App` in Xcode. This needs a Mac with Xcode. The iOS code has not been compiled yet, and no signing team is set in the project.

The shells add: sharing a WhatsApp or Telegram export, or a contacts file, into Parley from another app's share sheet; the app lock with face or fingerprint; the phone's contacts for finding people by number; and, on Android, calls that keep going in the background through a foreground service (`ParleyCallService.java`). Their plugins are `ParleyFiles`, `ParleyAudio` and `ParleyCall`, loaded through `lib/native/plugin.ts`.

## Tests

The end-to-end suites drive two or more people in browsers against a running server, one suite after another:

```bash
PARLEY_URL=http://localhost:3100 CHROME_PATH=/path/to/chromium npm run test:e2e
```

- `CHROME_PATH` should be a Chromium that grants notifications. Playwright's own build denies them, and the onboarding, run and alert suites need them granted.
- Set `DATABASE_URL` to a throwaway database. Several suites read and change the database directly.
- The server running the chain also needs `PARLEY_OPERATORS=opsreview`, `PARLEY_STREAM_STALE_MS=60000` and `PARLEY_PREVIEW_ALLOW_PRIVATE=1`.
- Meet people, translation and GIF search use stand-ins. Run `node e2e/mock-services.mjs` (port 3199) and point `PARLEY_GEOCODER_URL`, `PARLEY_TRANSLATE_URL` and `PARLEY_GIPHY_URL` at it, with `PARLEY_GIPHY_KEY` set to anything. `native-push` starts its own stand-ins on port 3298.

The suites cover: sign-in, setup and devices; chats and messages; groups, communities and events; calls (one-to-one, group, call links, the media server past six people, call extras); statuses, privacy and encryption; languages; meet people, translation and bump; media and data; large files; and speed, including the first-load budget and power saving. `npm run test:unit` runs the rules that need no server: scam warnings, forwarding limits, the encrypted backup file, status colours and themes, collage layouts, sync hashes and merging, and the key directory's Merkle tree (`scripts/kt-merkle-check.mjs`). The exact list is in `package.json`.

Some test files are not in any npm script. [HANDOFF.md](HANDOFF.md) lists them.

## How it is put together

- `proxy.ts` runs before a page renders. It answers the operators' review screen and the sign-in check of signed-in pages, so their status codes are right.
- `app/` holds the pages. Commands are server actions in `app/actions.ts`. `app/api/events/route.ts` is the live stream each open tab keeps. `app/media/[id]/` serves uploaded files to signed-in people only. It takes uploads in one request (up to 12 MB) and in parts (up to 4 GB each, `app/media/[id]/parts/`).
- `lib/server/` is the server: accounts and sessions, the database (`pg.ts`), the realtime bus (`bus.ts`), the chat engine (`engine.ts`), statuses, calls (`calls.ts`; call links in `call-links.ts`), the media server for group calls (`sfu.ts`), forwarding to the live node (`live.ts`), linking a new browser (`device-link.ts`), contact links (`contact-links.ts`), earlier messages for a new device (`history.ts`), scheduled items (`scheduled.ts`, `scheduler.ts`), the key directory (`key-directory.ts`), push (`push.ts`, `native-push.ts`), file storage (`blobs.ts`) and the bot check (`turnstile.ts`).
- `lib/server/docs.ts` keeps each person's saved copy. Settings, chats, statuses and calls are one JSON row, and each message is its own row, so a send writes only what changed. The copies used most recently stay in memory, within the cache limits above. Only recent messages are rows: older ones are put away in compressed, encrypted bundles (`lib/server/archive.ts`), so a copy loads in the same time after years as after a week, and history still reads all the way back.
- What the server keeps shrinks on its own. A device tells the server which messages it has opened, and its entry in each envelope goes at once (`lib/e2e/opened.ts`, `lib/server/envelopes.ts`). A message's file nobody has opened for a month leaves the server, and comes back from a device in the chat that kept it when someone asks (`lib/server/file-supply.ts`, `lib/file-supply.ts`, `app/media/[id]/back/`).
- `lib/ops.ts` holds the rules for changing chats. The browser and the server both apply them, so each person's copy matches the server's. `lib/groups.ts`, `lib/status.ts` and `lib/collage.ts` do the same for groups, statuses and collages.
- `components/parley/` holds the screens. `lib/i18n/` holds the 68 languages: `languages.ts`, one module of strings per area in `ns/`, the typed keys in `index.ts`, and locale-aware dates and sizes in `format.ts`. `lib/server/language.ts` picks a request's language.
- `lib/e2e/` is the encryption: the browser client (`client.ts`), the post-quantum layer (`pq.ts`), group sender keys (`sender-keys.ts`), the cloud backup (`cloud-backup-crypto.ts`) and the key directory client. `crypto/` is the Rust source of the library they run on (vodozemac and ML-KEM-1024); `npm run build:crypto` rebuilds `lib/e2e/wasm/` and `public/e2e/parley-crypto.wasm` from it. Calls are encrypted per frame by `public/call-frames.mjs`, with keys from `lib/call-keys.ts`.
- `public/sw-core.js` is the service worker, served as `/sw.js` by `app/sw.js/route.ts`. It keeps the app on the device for opening without a network, shows alerts, and serves the encrypted media in messages.
- `design/` holds the full-size wallpaper masters. `public/wallpapers/` holds the web copies that the app ships, from `lib/look.ts`.

## Limits

These are the things the code does not do, or does only partly, and what they mean. The owner's checklist in [HANDOFF.md](HANDOFF.md) says what to decide about them.

- **Translations need a native-speaker review.** All screens are translated into 68 languages with machine help, and nobody has checked them yet. A translation is made only when someone asks for one. Some older data keeps the English text it was saved with.
- **The encryption has not been reviewed by an outside party.** One-to-one and group encryption are Olm and Megolm from vodozemac 0.11 (the maintained Rust library that replaced libolm), through Parley's own WebAssembly binding in `crypto/`. Every pairwise ciphertext is sealed a second time under a key agreed with ML-KEM-1024, with a new key agreement every 50 messages or 7 days (`lib/e2e/pq.ts`), so reading a message takes breaking both Curve25519 and ML-KEM. The binding, the post-quantum layer and the `ml-kem` crate it uses are tested (`e2e/crypto-binding.mjs`, `e2e/pq-layer.mjs`) but unaudited. Who a device is still rests on its Ed25519 key, which a quantum computer could forge: the layer protects what is sent, not the proof of who sent it.
- **Encryption is per device, and the server controls who has which key.** A new device gets the keys the server hands out for it. The key directory checks keys against a signing key, but it holds no proof of who made a device. Each browser pins the directory's public key.
- **One live node.** Calls, call links, live streams and bump pairing run in one process's memory. Restarting it ends live calls. Browsers reconnect, and the database keeps what was saved. Serving very large numbers of accounts needs a shared bus for calls and a media server fleet. HANDOFF.md has the measurements and the plan.
- **Media bytes are in the blob store, not the database.** The database keeps each file's record and key. Each file is limited to 4 GB (12 MB for a view-once photo or video). An upload whose parts stop arriving for a day is cleared with its parts. The blob store keeps everything an account sends, so size its disk or bucket for it.
- **Calls hold up to `PARLEY_CALL_MAX` people, and their media goes through the server.** The media server forwards each frame it can't read, because it is encrypted in the browser. A browser that can't encrypt frames falls back to a mesh, where everyone connects directly. The default port range holds about 250 people in calls at once across all calls. Widen `PARLEY_SFU_MAX_PORT` for more.
- **One picture at a time in a call.** Screen sharing takes the camera's place. There is no picture-in-picture for both.
- **Measured numbers are from one process, not a load test on Postgres.** Saving one message took 0.2 ms in a chat of 1,000 messages, and 10 ms in one of 50,000, on an earlier SQLite build. The first read of a 50,000-message copy after a restart took about 0.4 s on the same build. These have not been measured on Postgres. Measured stream counts are in HANDOFF.md.
- **Older messages load in the background, a page at a time.** Until they have all arrived, search and the starred list can miss older messages.
- **Rate limits for everyday actions reset on restart.** They are kept in memory. The limits on sign-in, recovery and link codes are in the database, so a restart does not clear them.
- **Scheduled messages go from the server, so it has to be running at their time.** A message whose time passes while the server is down is sent as soon as it starts again. Each is checked against the chat's rules when it goes.
- **Push depends on the browser or OS vendor's service** and on the device being online.
- **Outside services see some data.** A place lookup sends the typed place name to `PARLEY_GEOCODER_URL`. A destination search for Until I arrive, without a Maps key, sends the words typed, rounded to about 10 km. A translation sends the message's text to `PARLEY_TRANSLATE_URL`. GIF searches go to GIPHY through the server, so GIPHY does not see the person.
- **Drafts follow you to your other browsers, sealed the same way as messages.** A browser that signs in after a draft was typed does not see it.
- **Sign-out clears this browser's keys**, not the keys on other browsers, which stay signed in until they sign out.
- **Operators can only dismiss reports.** Blocks and reports are in the `reports` table. Operators see the chat's name, its members, who reported it and when, and never its messages, because the server can't read them.
- **Chat lock hides, it doesn't add encryption.** Locked chats are end-to-end encrypted like every other chat. The PIN only guards what the screens show on that device.
- **Chat backups are sealed on the device.** The server holds ciphertext and the size and timing of backups. A backup can be restored with the recovery key, or a passkey that is still on a device. A passkey that lived only on the lost phone can't open a backup on a new one.
- **Download my data leaves out media sent end to end.** The archive has no size limit. A file sent end to end is kept as ciphertext, which the export can't open, so it is left out, and its message says so.
- **Voice transcripts and live captions depend on the browser.** Where the browser recognises speech on the device, the audio stays there. Otherwise its speech service receives the audio. Live captions are on-device only, and hear the whole call mixed, so two people talking over each other can be attributed to the wrong person.
- **A passkey signs in without the password or the two-step code.** Whoever can unlock the device that holds a passkey can sign in with it. Parley keeps no copy of any passkey's secret.
- **Accessibility was checked by machine.** axe-core found no serious or critical problems on the main screens. A screen reader and a keyboard on real devices still need a pass.
- **Calling someone you found by search makes them a contact.** The call is the consent. Both of you are contacts from then on, so each sees the other's contacts-only details. Someone who has blocked you can't be called.
- **Bump to share is not radio.** It plays and hears a quiet tone through the speaker and microphone, and pairs phones that hear each other. The range is short, and the tones are untested on real phones.
- **Advanced chat privacy is a guard in Parley's screens, not a lock.** Forwarding, Export chat and saving media are hidden by the app. Nothing stops a modified browser, developer tools or a screenshot from copying what a member can see.
- **Hiding a photo can't recall copies.** Privacy stops Parley showing it from then on. Anyone who saw it before may have saved it.

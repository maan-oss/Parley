# Parley

A messenger in the Rhenko glass-and-metal look: direct chats, groups, communities, statuses, photos and albums, video messages, voice and video calls with screen sharing, scheduled calls and scheduled messages. It runs in any modern browser on phone and desktop, and can be added to a home screen.

Parley is hosted only on the servers we run. This repository is the code for those servers, and for developing it.

Built with Next.js 16 (App Router), React 19 and Postgres (Supabase in production). The server process holds live connections, calls and timers; every account's data is in one Postgres database.

## Development

- Node.js 22.13 or newer.
- A Postgres database. Locally, run one and point `DATABASE_URL` at it, for example `postgres://postgres@localhost:5433/parley`.
- Browsers allow microphone, camera, notifications and home-screen install only over HTTPS, except on localhost.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # the production build, served as it is on our servers
```

On first start Parley creates its tables in the database `DATABASE_URL` points at. To start again from nothing, drop and recreate the `public` schema, then restart.

`npm run typecheck` and `npm run lint` both pass on the current code.

## Production

Parley runs on our servers. Each one needs:

1. The project copied to it, with `npm install` and `npm run build` run there.
2. A reverse proxy in front of port 3000 that terminates HTTPS. Parley marks cookies `Secure` when the proxy sends `X-Forwarded-Proto: https`.
3. The process kept running under systemd, pm2 or a container restart policy. It has to be a long-lived process: live connections, calls, the reminder timer and the scheduled-message timer all run inside it, so a serverless platform won't do.
4. `DATABASE_URL` pointing at the Postgres database. Accounts, messages and the metadata of media live there. The bytes of uploaded files (photos, voice notes, documents, video) are files under `PARLEY_BLOB_DIR` (default `./data/blobs`), so the server needs a folder that survives restarts. Or set `PARLEY_BLOB_STORE=r2` and they go to a Cloudflare R2 bucket instead, which any number of servers can share.
5. The server settings below.
6. Group calls and call links send their media to the server itself, so the media ports (`PARLEY_SFU_MIN_PORT` to `PARLEY_SFU_MAX_PORT`, UDP and TCP, 40000 to 40100 by default) are open to browsers, and `PARLEY_SFU_ANNOUNCED_IP` is the address they use to reach the server. A reverse proxy doesn't carry these ports.

nginx needs two extra lines: send the header, and turn off buffering for the live event stream. It also needs `client_max_body_size 110m;` (as above) so that imported chats and their files can be uploaded to the account's vault; without it nginx refuses the upload with 413.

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

Several web servers can run side by side. Each one is stateless: accounts, messages and metadata are in Postgres, the event bus between servers is Redis (`REDIS_URL`), and uploaded files are in Cloudflare R2 (`PARLEY_BLOB_STORE=r2`). The live state of calls, live streams and bump pairing lives in one process's memory, so it runs on one call node (`PARLEY_LIVE_NODE=true`), and the web servers forward those requests to it (`PARLEY_LIVE_URL`, `PARLEY_LIVE_SECRET`). Without `PARLEY_LIVE_URL` a single server does all of it itself, which is the simplest setup for one machine.

## Going live

The repository holds what a hosted setup needs: a `Dockerfile` for the server and a `fly.toml` for Fly.io, set to Singapore. The full Singapore setup, with the call node, Redis and R2, is in [`docs/SINGAPORE.md`](docs/SINGAPORE.md).

1. **Database.** Create a Supabase project in Singapore (`ap-southeast-1`), next to the Fly region `sin`. Copy its pooler connection string. Parley creates its tables on first start.
2. **Server.** Set the secrets, then deploy from the repository root. Uploaded files go to the R2 bucket, so no volume is needed.

```bash
fly secrets set --app parley-teckro DATABASE_URL='postgres://…' REDIS_URL='rediss://…' PARLEY_OPERATORS=… \
  PARLEY_LIVE_URL='https://live.example.com' PARLEY_LIVE_SECRET='…' \
  R2_BUCKET=… R2_ENDPOINT=… R2_ACCESS_KEY_ID=… R2_SECRET_ACCESS_KEY=…
fly deploy --app parley-teckro
```

The volume holds uploaded files (`PARLEY_BLOB_DIR`, set in `fly.toml`). Create it before the first deploy: without it the machine can't start, so files are never written to a disk a redeploy would wipe.

3. **Android app.** The app is Parley's web app in a native shell, pointed at the live server. Build it against the server's address (`https`):

```bash
PARLEY_APP_URL=https://parley-teckro.fly.dev npx cap sync android
cd android && ./gradlew assembleDebug
```

The debug APK is `android/app/build/outputs/apk/debug/app-debug.apk`. iOS needs a Mac with Xcode.

4. **Calls.** Group calls and call links need UDP to the server (see step 6 under Production). Fly's shared IPv4 doesn't carry UDP, so calls need a dedicated IPv4 address and the media port range mapped in `fly.toml`, with `PARLEY_SFU_ANNOUNCED_IP` set to that address. Until that's done, chats, bump and the rest work, and calls don't.

## Server settings

| Variable | Needed? | What it does |
| --- | --- | --- |
| `DATABASE_URL` | Required | The Postgres connection string. Supabase's string from the project's Connect panel. |
| `PARLEY_DB_POOL` | Optional | Database connections per server process. Defaults to 10. |
| `PARLEY_SECURE_COOKIES` | Only if the proxy doesn't send `X-Forwarded-Proto` | Set to `1` to always mark session cookies `Secure`. |
| `PARLEY_PUBLIC_URL` | Recommended in production | The address people reach Parley at, such as `https://chat.example.com`. Invitation and call links are built from it, so a request header can't change them. Without it, the address comes from the request's host header. |
| `PARLEY_TURN_URLS` | Optional, recommended for calls | Comma-separated TURN server URLs, for example `turn:turn.example.com:3478,turns:turn.example.com:5349?transport=tcp`. |
| `PARLEY_TURN_SECRET` | Preferred with TURN | The shared secret of a TURN server that issues time-limited credentials (coturn's `use-auth-secret`). Each signed-in person gets a credential that expires within the hour, so a leaked one stops working. Takes precedence over the static pair below. |
| `PARLEY_TURN_USERNAME` | With TURN, if no secret | A static TURN username. Every signed-in person is sent it, so use a secret instead when you can. |
| `PARLEY_TURN_CREDENTIAL` | With TURN, if no secret | The static TURN password (see above). |
| `PARLEY_CALL_MAX` | Optional | The most people in one group call or call link's room, from 1 to 32. Defaults to 16. Everyone's screen shows this number, and a join past it is refused. |
| `PARLEY_SFU_WORKERS` | Optional | How many media workers carry group calls, one process each. Defaults to 2, or 1 on a single-CPU host. Each new call goes to the next worker in turn. |
| `PARLEY_SFU_ANNOUNCED_IP` | Needed when browsers reach the server by another address | The address browsers use to reach the media server: the public IP, or a hostname that points to it. Defaults to `127.0.0.1`, which only works on the same machine. |
| `PARLEY_SFU_MIN_PORT` / `PARLEY_SFU_MAX_PORT` | Optional | The UDP and TCP port range the media server uses, from 40000 to 40100 by default. Open it to browsers, as well as 443. |
| `GIPHY_API_KEY` | Optional | Turns on GIF search in the composer. Free key from developers.giphy.com. Without it the GIF tab says so. |
| `PARLEY_VAPID_PUBLIC` / `PARLEY_VAPID_PRIVATE` | Optional | Web Push keys. If unset, Parley generates them once and keeps them in the database. Keep the pair in the server settings so alerts keep working if the database moves or is rebuilt. Make a pair with `npx web-push generate-vapid-keys`. |
| `PARLEY_VAPID_SUBJECT` | Recommended with push | A contact for the push services, such as `mailto:you@example.com`. Defaults to a placeholder address. |
| `PARLEY_PREVIEW_ALLOW_PRIVATE` | Tests only, never in production | `1` lets link previews fetch pages from `http://localhost` (any port), so the end-to-end tests can serve their own page. Read once when the server starts; off by default. Even when on, numeric addresses such as `127.0.0.1`, `::1` and private ranges stay refused. |
| `PARLEY_STREAM_STALE_MS` | Optional | How long (ms) a tab may go without checking in before the server closes its stream. Default `120000`. The end-to-end run sets `60000` so `e2e/silent-drop.mjs` stays short. |
| `PARLEY_OPERATORS` | Optional | Comma-separated usernames who may open `/admin/reports`, where reported chats are reviewed and their reports dismissed. Everyone else gets the not-found page. Nobody is an operator by default. |
| `PARLEY_STALE_UPLOAD_MS` | Optional | How long (ms) an upload in parts may go without a new part before the server clears it, with its parts. Default `86400000` (a day). |
| `PARLEY_HISTORY_PAGE` | Optional | How many messages of a chat the first load sends, and how many each later page brings. Default `200`. The history test sets `5` so a short chat has several pages. |
| `PARLEY_DOC_CACHE_COPIES` | Optional | How many people's saved copies stay in memory, least recently used first out. Default `500`. A copy that is not in memory is read from the database the next time it is needed. |
| `PARLEY_DOC_CACHE_MESSAGES` | Optional | The most messages, counted over all the copies in memory, that may stay there. Default `500000`. The newest copy is always kept. |
| `PARLEY_GEOCODER_URL` | Optional | The place lookup for Meet people, which turns a typed area into a neighbourhood. Defaults to OpenStreetMap's Nominatim, whose usage policy asks for light use, so run your own for a busy site. Parley looks up at most 12 places a minute per person and keeps each answer for a day. Point it at any service with the same `/search` and `/reverse` API. |
| `PARLEY_TRANSLATE_URL` | Optional | A LibreTranslate-compatible translation service (`POST /translate`). Unset, translation is off. When set, a message's text goes to this service only when someone asks to translate it, or has Translate new messages on in that chat. 60 requests a minute per person, and each call gives up after 8 seconds. |
| `PARLEY_TRANSLATE_KEY` | With a service that needs one | The service's API key. It is sent to the translation service with each request and never to browsers. |
| `REDIS_URL` | With more than one server | The event bus between servers, so a message reaches an open tab on any of them. Use a `rediss://` address with a password. Unset, a single server works alone. |
| `PARLEY_NODE_ID` | Optional | This server's name on the bus. Defaults to a random name each time the server starts. |
| `PARLEY_BLOB_STORE` | Optional | `disk` (the default, files under `PARLEY_BLOB_DIR`) or `r2` (a Cloudflare R2 bucket). |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | With `PARLEY_BLOB_STORE=r2` | The R2 bucket, its account endpoint (`https://<account-id>.r2.cloudflarestorage.com`) and an API token with read and write on that bucket. |
| `PARLEY_LIVE_NODE` | On the call node only | `true` makes this server run calls, call links, live streams and bump pairing itself, and accept the requests the web servers forward to it. |
| `PARLEY_LIVE_URL` | On the web servers, with a call node | The call node's address, for example `https://live.example.com`. Calls and bump requests go there. Unset, a server runs them itself. |
| `PARLEY_LIVE_SECRET` | With `PARLEY_LIVE_URL` or `PARLEY_LIVE_NODE` | A long random string, the same on every web server and on the call node. The call node refuses forwarded requests without it. |

Calls work without TURN between most networks. Behind strict firewalls or some mobile networks they need a TURN server, set in the TURN settings above (coturn is the usual choice).

## Accounts and sign-in

- Sign-up asks for a name, a username of 3 to 24 characters (lowercase letters, digits, `_` and `.`), a password of 8 or more characters, and an optional phone number. The phone number is used only to find people; search never shows it.
- A one-time recovery code appears when an account is made. Save it. Using it resets the password and signs out every other device. If the password and the code are both lost, the account can't be recovered.
- Two-step verification uses any authenticator app. Turn it on in Settings → Account. Signing in with the password on another device then asks for the six-digit code.
- **Passkeys** sign you in with your fingerprint, face, PIN or screen lock, and no password is typed. Add one in Settings → Account → Passkeys, or pick Sign in with a passkey on the sign-in screen. The list shows when each was added and last used, and Remove stops it signing anyone in here. The server keeps only the passkey's public key and a counter, never a secret. Every check asks for the person's own verification, so a passkey signs in without the two-step code. Up to 10 per account. A passkey lives on the device or password manager that made it, so removing it here doesn't delete it there. It works only on the address of the server it was made on, so set `PARLEY_PUBLIC_URL` in production.
- Passwords are hashed with scrypt. Session cookies hold random tokens; the server keeps only their SHA-256 hashes. Sessions last 90 days.
- Sign-in and recovery attempts are limited to 10 per username every 15 minutes.
- Settings → Account → Username changes your username, with the sign-up rules, once every 14 days. A username someone else has is refused. Your old one is free for anyone at once, and people who have you on screen see the new one straight away.
- Settings → Linked devices lists every signed-in browser. Signing one out also removes its alerts.
- **Linking a new browser** without typing the password on it: Settings → Linked devices → Link a new device shows a QR code and a six-digit code, good for two minutes and for one use. On the new browser, the sign-in screen's Link with a code scans the QR code with the camera (the browser's own BarcodeDetector where it has one, otherwise jsQR) or takes the six digits typed in; a phone's own camera app can also scan the code, which opens the sign-in page with it filled in. The new browser then waits, and the signed-in browser asks "Allow this device to sign in as …?" with the new browser's name and the time. Allowing it gives the new browser a session of its own, listed under Linked devices. Don't allow, an expired code, a used code or a wrong one leaves it signed out, with a message saying which. The approval stands in for the password and the two-step code, which are never asked for or sent. The code, the QR token and the new browser's waiting secret are stored only as hashes. Wrong codes are limited to 10 per address and 200 across the server every 15 minutes. Closing the sheet cancels its code.
- **Find people in your contacts**: where the browser offers the Contact Picker (Chrome on Android, at present), New chat has From your phone’s contacts. Pick the contacts to check, and only the numbers you picked go to the server, which finds the accounts with those exact numbers in one request and keeps none of them. People found show as search shows them. Blocked people on either side are left out, and nothing is read without your choice. A number saved without its country code doesn’t match an account signed up with one. Browsers without the picker don't show the row.

## First-run setup

- After the recovery code, a new account opens on a short setup instead of Chats: Welcome, Profile (photo, name and about), Privacy (last seen, photo, about and read receipts), Alerts, and Look (text size). The bar at the top shows which step you're on.
- Any step can be skipped. Next saves what you changed on that step, Skip leaves it as it was, and Back keeps your edits on screen without saving them. A photo is saved when you press Save photo in the cropper.
- Turn on alerts asks the browser for permission and, once it's given, switches on message, group and call alerts. If the browser refuses or can't show alerts, the step says so and the setup carries on.
- Finish, or Skip setup on the first step, lands on Chats, or back on an invite link opened before signing up. The account is then marked as set up, so the setup doesn't come back on a reload or another device. Closing the tab partway brings it back on the next visit.
- Accounts made before the setup existed don't see it.
- Settings → Help and about → Set up Parley again runs the same steps, starting from your current choices. Only what you change is saved.

## Profile and group photos

- Set a profile photo in Settings → Account with the camera button. On a phone, take one with the camera or choose one from the gallery; on a computer, upload one. Drag it into place in the circle and zoom with a pinch, the scroll wheel, the slider, or the + and − keys, then save.
- The browser crops the photo to a square JPEG of at most 512 pixels before uploading it. Files over 20 MB are refused before cropping, and the server takes at most 512 KB.
- Your photo shows wherever you appear: chat lists, chat headers, group member lists, info screens, calls and the call log, updates, starred messages, pickers and search. With no photo, or for someone not allowed to see it, your initials show on your colour.
- Removing a photo, or replacing it, deletes the old file from the server.
- A group's admins set or remove its photo from the group's info screen, and so can everyone in it when Group permissions → Edit group info is Everyone. Everyone in the group sees the change at once, with a line in the chat saying who made it. Anyone else can open the photo but not change it, and the server refuses them if they try. Someone who leaves a group stops getting its photo.

- Settings → Account shows your profile the way other people see it: the banner, the photo, your name, username and about line. Tap your name, your about line or the banner to change it. Enter, or leaving the field, saves it; Escape puts back what was there.
- The banner is a wide picture, cropped to three to one and saved 1200 pixels across. It follows your photo's privacy rule: people see it only when they may see your photo. A banner can be replaced or removed at any time.

## Privacy
- **App lock** (Settings → Privacy) asks for its own PIN, of 4 to 6 digits, to open Parley on this device after it has been away for right away, one minute or five minutes. It is not your phone's lock, and it doesn't read it. The PIN is kept only on this device, as a salted PBKDF2 hash, and wrong PINs wait as the chat-lock PIN does. It locks the screen; it doesn't encrypt the chats, which stay where they are on this device.

- Settings → Privacy sets who can see your last seen and online, your profile photo and your about line: Everyone, My contacts or Nobody.
- Settings → Privacy → Status sets who sees your status updates: My contacts (the default), My contacts except… (pick who doesn't), or Only share with… (pick who does, from your contacts). It applies to updates you've already shared as well as new ones.
- The server applies these before anything leaves it. Someone who may not see your photo gets your initials, and the photo file is refused to them. Someone who may not see your about line gets none.
- My contacts are the people you share a one-to-one chat or a group with, and people you've called from the Calls screen. Community announcement channels don't count. It is your own list: someone adding you doesn't make them your contact. The rule is written once, in `lib/server/contacts.ts`.
- Someone you've blocked sees none of these, and blocking hides status updates both ways. If you hide your own last seen, you can't see anyone else's.
- A change reaches other people's screens at once.
- Settings → Privacy → Groups sets who can add you to a group: Everyone (the default), My contacts or Nobody. The server checks it when a group is made and when people are added. Anyone it refuses is named ("Ben Groups can’t be added because of their privacy settings."), everyone else is added, and the person adding can send the refused people the group's invite link in their one-to-one chat instead. Joining through an invite link yourself isn't affected.
- Settings → Privacy → Messages → Who can message you sets who can open a new one-to-one chat with you: Everyone (the default), My contacts or Nobody. The server checks it when someone opens a chat from New chat, when a broadcast list goes out, when a call is scheduled with someone new, and when a group invite is sent in a chat. Someone refused is named. A chat you already share stays open whatever the choice.

## End-to-end encryption

Chats are end to end encrypted with Olm (libolm, through `@matrix-org/olm`), the ratchet Matrix uses. Each browser is a device with its own keys, made the first time it signs in. The code is in `lib/e2e/` (the browser) and `lib/server/e2e.ts` (the server's part: device records and one-time keys, never private keys).

- **Sending**: the browser encrypts a message once for each device of the people in the chat, its own other devices included. The server keeps one sealed copy per person, holding only the envelopes for that person's devices. The words of a text or caption, a photo's bytes and its key never reach the server.
- **Files**: a photo, video, voice note or document is encrypted in the browser with a random AES-256-GCM key, and the server keeps only the ciphertext. A file is cut into parts of 4 MiB of plaintext, and each part is sealed on its own under that key (the nonce is a random 8-byte prefix for the file followed by the part's index; the part's index, the part count and the file's size are its associated data), so a 100 MB file never sits in memory on either side. The server stores each sealed part as its own row. The key, the file's size and its part count travel inside the message to its recipients. `public/sw.js` decrypts files for the page, one part at a time for a large file. On the server a file takes its size plus 16 bytes of tag for each 4 MiB part: S + 16 × ⌈S / 4 MiB⌉ bytes. A view once file is one piece, as before: S + 28 bytes.
- **Read text is kept on the device**: keys and the text a browser has read are in its IndexedDB (`parley-e2e`). Signing out clears them. Signing in again on the same browser makes a new device. Messages from before it come from a device you already use, once that device approves (see Earlier messages on a new device). Anything no device can share still shows "Waiting for this message".
- **Ask again**: a message this browser can't read shows Ask again. The sender's device seals the text again for this browser alone, with a fresh session, and the server only relays it. A request lasts 15 minutes and is answered only by the device it was sent to. Two people's first messages sent at the same moment each keep the session they opened (up to four per device), so neither side loses a reply.
- **Earlier messages on a new device**: when a browser signs in and registers its keys, the account's other devices that have keys are asked whether to share the messages from before it. Nothing is sent until one of them approves. That device shows "Share earlier messages with this device?" with Share and Not now. The request ends after 15 minutes if nobody answers, within about 20 seconds of the asking device closing its tab or signing out, and within about two minutes of its network dropping without the tab closing (a tab checks in about every 20 seconds, and the server lets go of a tab that has been silent for two minutes; the device asks again when it is back). The approving device seals what it can read to the new device alone, in batches of up to 200 messages (512 KB of text each), and the server only relays the sealed batches. The new device opens each batch, keeps the text on the device, and then deletes the batch from the server. Edited messages arrive with their current text, and deleted ones are not sent. Only share with a device you recognise. The new device gets the account's full readable history, as linked devices do on other messengers.
- **Safety numbers**: in a one-to-one chat, Chat info → Encryption shows a 60-digit safety number. Both phones show the same digits when both people see the same devices. Compare them in person. A change means a device was added or removed.
- **Link previews** are fetched for the link alone (the browser asks the server for the page's card, and the card goes inside the message). **Translation** sends the text being translated to the translation service when someone asks for it, as before.
- **Live location**: a pin's place and a live share's position are sealed in the message, under a key the message carries to the people it is sent to. Each new position of a share is sealed with that key too (`lib/e2e/secret.ts`), so the server keeps the share's start and end times and that it is live, never where the person is. A place name is looked up for a spot rounded to 0.01 degrees, which the browser does before it sends anything. A share started before this change keeps its plain positions.
- **Polls**: a poll's question and options are sealed in the message, under a key the message carries to the people it is sent to. Each vote is the voter's whole selection, sealed under that key too, so the server keeps who voted and the sealed choice, never which option. Each device works out the tally from the votes it can open (`lib/e2e/poll.ts`). A poll made before this change keeps its plain options.
- **Status updates**: an update's words, caption, background and font are sealed in the browser under a random key of the update's own (K_S, `lib/e2e/flow.ts`). That key goes to each person who may see the update, in an envelope for each of their devices, so the server keeps one sealed copy per person, as for messages. A photo or video's bytes are encrypted under their own key (K_M), which the update carries to each viewer. The browser keeps it in IndexedDB (`parley-e2e`), where `public/sw.js` reads it to decrypt the media route's files. The server refuses an update that isn't sealed. The media route refuses a file to anyone who may no longer see its update, and the browser asks it again before it reuses a decrypted copy. An update a browser can't open shows "Waiting for this message". Views and reactions stay plain: the server keeps who viewed an update and which emoji each person reacted with, so the viewers list works. A reply to an update is sealed in the chat like any message, and its quote of the update is inside that sealed message, so the server no longer checks a reply's visibility. Export marks encrypted updates `"encrypted": true`, without their words or files.
- **Groups**: a group's name and description are sealed under one key for the group, K_G, made when the group is made (`lib/e2e/group.ts`). K_G reaches each member in an envelope to that member's devices, and the server keeps one copy per person, as for messages. A member whose browser has no copy yet (someone who joined a community's group by themselves, or was added with no key) gets it from a member whose browser holds the key; the server keeps the first copy it gets for each person. The server never sees the name, the description or K_G. Notices, push and call alerts, the admin report and the export name no encrypted group: they say "Group" (the export says "(encrypted)"). Outside the group, its name shows as "Group" too, including in a community's list of groups. Photos, members, admins and rules are not encrypted. A removed member keeps the key they had, since K_G is not changed when someone leaves. **Legacy groups**: a group made before this change keeps its plain name and description, and its notices name it as before.
- **Invite links**: each link has its own key, K_I, which is in the link's fragment: `/join/<token>#K_I`. Browsers never send the fragment, so the server never has K_I. The server keeps K_G sealed under K_I (so the join page can show the name before anyone joins) and K_I sealed under K_G (so members can show the link again). A joiner whose browser has K_I gets K_G at once and sends it to their own devices. The message that carries a link is sealed like any other, and no link preview is fetched for an invite link, since the server would fetch its fragment. **Legacy links** (made before this change) have no key and keep the plain name.
- **Not encrypted yet**: group photos; profile fields; community and announcement names; events; reactions; pins and stars; call logs (kept for the call history period you choose, Settings → Chats) and scheduled-call notes; the two-step sign-in secret, which the server stores in plain text. Push alerts for encrypted chats say "Message", so a mention alert doesn't name the person.
- **What the server still sees, even for encrypted chats**: who is in each chat and who talks to whom, when messages are sent and how big they are, the phone numbers and usernames used to find people, and the account details each person has chosen to show. Encryption hides what is said and shared, not these routing facts. Reports and feedback are read by moderators and the developer, so they are stored readable by design.

## Native apps

`android/` and `ios/` are Capacitor shells. The app is Parley's own web app in a native window, so it is the same code and the same server. The shell opens the server at `PARLEY_APP_URL` (see `capacitor.config.ts`), which is our server's address:

```bash
PARLEY_APP_URL=https://<our server> npx cap sync android
cd android && ./gradlew assembleRelease    # or assembleDebug for a development build
```

The debug build may also use plain http, for a development server on the local network; the release build allows only https. Without `PARLEY_APP_URL`, the app opens `http://10.0.2.2:3100`, which is an Android emulator's address for the computer running a development server. For iOS, run `PARLEY_APP_URL=https://<our server> npx cap sync ios` and open `ios/App` in Xcode (it needs a Mac with Xcode).

**What the shells add on top of the web app** (`android/app/src/main/java/app/parley/messenger/ParleyFilesPlugin.java`, `ios/App/App/ParleyFilesPlugin.swift`, and the `lib/native/` modules that call them):

- **Share to Parley.** A WhatsApp or Telegram export, or a contacts file (.vcf), shared from another app's share sheet, or opened with Parley from a file manager or the iPhone's Files app, opens the import screen with the file already read. The file is copied into the app's cache and kept there until it is imported or the screen is left, so it survives a sign-in that happens later. Android: intent filters in `AndroidManifest.xml`. iPhone: document types in `Info.plist`, with a file-open URL handled by Capacitor's App plugin.
- **Imported chats on all your devices.** A chat you import (a WhatsApp or Telegram export, from the setup or the import screen, or shared into Parley) is encrypted on the device with its pictures, videos and files, and kept in the account's vault on the server as sealed data. Only your own devices can open it: the vault key is sealed to each device with the same per-device encryption as messages, so a device that signs in gets the chats as soon as one of your other devices has sent it the key. A chat removed or with its media cleared on one device leaves the others as they sync, live while they are open. A chat imported while the device is offline waits on it and is sent when the connection comes back. Limits: a chat's text up to 64 MB, and a file up to 100 MB; a larger file stays on the device that imported it. The server can see how large each upload is and when it happens, not what it holds. If every device that holds the vault key loses its browser data, the vault can no longer be opened, so keep at least two devices signed in.
- **Face or fingerprint for the app lock.** Turned on in Settings → Privacy → App lock, and only shown on a device that has one. The PIN always works.
- **The phone's contacts.** On the New chat screen, the contacts plugin lists the people with a number, the person ticks who to check, and only those numbers are sent to the server for matching.

Nothing in these three is sent anywhere except the numbers checked on the server. iPhone code has not been compiled yet: it needs a Mac with Xcode, and it is unverified until a build there passes.

**Alerts while the app is closed.** A signed-in app asks for notification permission and registers its install with the platform's push service. The server sends the same alerts it sends to browsers (`pushToUser` in `lib/server/push.ts` calls `lib/server/native-push.ts`): the sender's first name as the title and "Message" for an encrypted text, never its words. Tapping an alert opens its chat or page. An install's token goes when its sign-in ends. Each provider is off until its settings are in the environment; while it is off, its alerts are skipped and the server logs that once.

| Variable | Needed? | What it does |
| --- | --- | --- |
| `PARLEY_FCM_SERVICE_ACCOUNT_FILE` | For Android alerts | Path to the Firebase service account JSON (a key from the Firebase console's service accounts page). `PARLEY_FCM_SERVICE_ACCOUNT` takes the same JSON inline instead. |
| `PARLEY_FCM_PROJECT_ID` | Optional | The Firebase project ID. Defaults to the one in the service account. |
| `PARLEY_APNS_KEY_FILE` | For iPhone alerts | Path to the APNs authentication key, a `.p8` file from the Apple Developer account (Certificates, Identifiers & Profiles → Keys, with Apple Push Notifications service enabled). |
| `PARLEY_APNS_KEY_ID` / `PARLEY_APNS_TEAM_ID` | With the APNs key | The key's ID and your Apple Developer team ID. |
| `PARLEY_APNS_PRODUCTION` | Optional | `1` sends to Apple's production service. Otherwise the sandbox is used, which is right for a development build. |
| `PARLEY_APNS_TOPIC` | Optional | The app's bundle ID. Defaults to `app.parley.messenger`. |
| `PARLEY_FCM_BASE_URL` / `PARLEY_APNS_BASE_URL` | Tests only | Point the two providers at a stand-in server (`e2e/native-push.mjs` uses port 3298). Never set these in production. |

**Release builds.** Signing comes from the environment, so no keys are kept in the repository:

| Variable | What it does |
| --- | --- |
| `PARLEY_KEYSTORE` | Path to the upload keystore. Without it, the release build is not signed. |
| `PARLEY_KEYSTORE_PASSWORD` / `PARLEY_KEY_ALIAS` / `PARLEY_KEY_PASSWORD` | The keystore's password, the key's alias and the key's password. |
| `PARLEY_VERSION_CODE` | The Play version number. It must go up with every upload. Defaults to `1`. |
| `PARLEY_VERSION_NAME` | The version the store shows, such as `1.0.1`. Defaults to `1.0.0`. |

```bash
PARLEY_KEYSTORE=/secure/parley-upload.jks PARLEY_KEYSTORE_PASSWORD=... PARLEY_KEY_ALIAS=parley-upload PARLEY_KEY_PASSWORD=... \
PARLEY_VERSION_CODE=2 PARLEY_VERSION_NAME=1.0.1 PARLEY_APP_URL=https://<our server> \
  sh -c 'npx cap sync android && cd android && ./gradlew :app:bundleRelease'
# The signed bundle is android/app/build/outputs/bundle/release/app-release.aab
```

**Before the store listings.** These are yours to create. Parley can't make them:

- **Firebase.** Create a project, add an Android app with the package name `app.parley.messenger`, and save its `google-services.json` as `android/app/google-services.json`. Without the file, the Android app builds and runs, with no alerts while closed. Then create a service account key for Firebase Cloud Messaging and give the server its path (above).
- **APNs key.** In the Apple Developer account, create a key with Apple Push Notifications service, download the `.p8` once, and note its key ID and your team ID. Give the server the three values above.
- **iPhone capability.** In Xcode, open `ios/App`, select the app target, Signing & Capabilities, and add Push Notifications. This links `ios/App/App/App.entitlements`, which sets `aps-environment` to `development`. App Store builds are signed for production by their provisioning profile.
- **Upload keystore.** Make one with `keytool -genkeypair -keystore parley-upload.jks -alias parley-upload -keyalg RSA -keysize 2048 -validity 10000`, and keep it and its passwords somewhere safe. Losing it stops updates to the app, so turn on Google Play App Signing, which keeps the app's own signing key with Google.
- **Store accounts.** A Google Play Console developer account and an Apple Developer Program membership, each with its own sign-up fee and verification.
- **Privacy policy.** A public https address that both stores ask for. It must cover messages, calls, photos, files, location, the account, and the push token that the app registers for alerts.
- **Data safety (Google Play) and privacy labels (App Store).** Declare what the app collects and why: messages and calls (end-to-end encrypted, but the server stores them for delivery), photos, videos and files, location (only when someone shares it), the account (name, username, optional phone number and profile photo), and the device push token used for alerts. Say nothing is sold, and that data is not used for advertising.
- **Permissions.** The app asks for the camera, microphone, location and notifications, each for a feature in the app. Store reviewers ask why location is needed: it is for live location and location messages only.

Encrypted photos and files use the service worker, so check them on a device before relying on the Android build.

## Meet people

Settings → Meet people sets how people find you. Each part can be changed or cleared at any time.

- **Languages** are the ones you speak, a plain list of up to 8. They find people you can understand, and they are the language messages are translated into. Accounts that stored a level for each language (Native, Fluent or Learning) keep the languages and lose the levels when the server starts on the new schema (version 2).
- **Interests** are up to 12 from a fixed list. People who share one see it on your card.
- **Area** is a neighbourhood name and a point rounded to about 1 km. A typed or mapped address is never stored. Pick how far you reach, 2, 10 or 50 km. Two people are suggested to each other only when each is within the other's range.
- **Who can find you** is Everyone, Friends in common (only people who have a friend in common with you, a friend being someone you both chat with), or Nobody (you aren't suggested to anyone).
- **For you** lists people you might want to talk with, best matches first, up to 30. Each card gives its reasons: a shared language, a shared interest, how far away, and friends in common. Equal matches go to whoever was active most recently.
- **Say hi** sends a request with a note of up to 140 characters. The other person can accept, which opens the chat with the note as its first line, or decline, or block. A decline is quiet, and neither of you is suggested to the other for 30 days.
- You can have 20 requests waiting and send 15 a day.
- **Not now** hides someone from For you for 30 days.
- Download my data includes your Meet people settings and requests.

## Bump to share

- Settings → Account → Bump to share starts listening for a minute, with Parley open. Hold two phones close, or touching, the way you would clink glasses. Each phone then shows the other person's card, and Save contact makes you contacts both ways. Nothing is saved until you press it; Not now lets the card go.
- While listening, each phone plays a quiet tone near the top of the audible range (one of twelve tones from 17 to 18.65 kHz) and listens for the tones of the phones near it. The server hands each listening phone a tone that no other listening phone is using, and pairs two phones that each report hearing the other's tone within a couple of seconds. A phone that hears nothing for a few seconds moves to another tone, since two phones on the same tone can't hear each other. People who have blocked each other never pair.
- It needs a microphone and a speaker, and Parley open on both phones. The page asks for microphone access the first time, and stops listening when it goes to the background. Phones on different networks pair just as well: the server compares nothing but the tones.
- iPhone and Android work the same way in the browser. The tones have not been measured on real phones, and an iPhone may play them more quietly than an Android. The range is short and set by the speakers and microphones.
## Groups

- Whoever makes a group is its admin. Admins have an Admin label in Group info. Tapping someone there gives Message, and for admins Make group admin or Dismiss as admin, and Remove, each with a confirmation.
- A group always has an admin. The server refuses dismissing the last one, and when the last admin leaves, whoever has been in the group longest becomes its admin (the exit confirmation says who).
- Group info → Group permissions, for admins: Edit group info, Send messages and Add members, each Everyone or Only admins. A new group lets only admins edit its info, and everyone send and add people. The server enforces each one. When only admins can send, everyone else sees "Only admins can send messages" where the message box was. Add members also covers the invite link.
- The name has a pencil next to it in Group info, and the description has its own card (Add group description when there's none), for whoever may edit the group's info.
- A new name, description or permission puts a line in the group for everyone ("Ada changed the group name to “Book Club”"; whoever made the change reads "You changed …"). Being made or dismissed as an admin shows a line only to that person.
- Group info → Approve new members (admins): while it's on, someone who opens the invite link sees Request to join instead of joining, and waits. Pending requests in Group info lists them for admins, who approve or decline each one. Approval is refused when someone in the group has blocked that person, and Decline removes the request without a word to them.

- **Group events**: in a group, Attach → Event sets a name, a date and time (the device's own clock sets the time), and an optional place. Members answer Going, Maybe or Can't go, see the counts and who is going, and tap the answer they gave to take it back. The server checks the name, the time (not long past, nor more than two years away) and the place, and keeps the answers. Events are not encrypted yet, the same as polls.

## Broadcast lists

- New chat → New broadcast list (also in the chat list's menu): pick up to 256 of your contacts, then name the list.
- A message to a list goes to each recipient as a normal message in their one-to-one chat with you, started if there isn't one. Nobody sees the list or who else is on it, and replies come back to that chat.
- Lists show under Broadcast lists in Chats. A list's thread shows what you've sent, with ticks that turn blue once everyone has read it; Message info shows who has read it, who has it and who doesn't yet.
- Lists send text, photos (one or an album) and voice messages. The server refuses anything else with a message saying so, and the photo editor offers no view once there.
- Edit recipients, rename or delete a list from its info screen or its menu. Deleting a list leaves what it sent in each chat.
- Your lists are yours alone, kept with your account.

## Alerts

- **Desktop alerts** appear while Parley is open in another tab. Allow them in Settings → Notifications.
- **Alerts when Parley is closed** are set per browser in Settings → Notifications. They cover new messages, calls, missed calls, reactions to your messages (their own switch, off by default), and scheduled-call reminders, following the same switches as the in-app alerts. An alert shows the sender's name and no words of the message unless Show previews is on, which is off by default. Any browser with Web Push support can use them: Chrome, Edge and Firefox on desktop, and Android browsers.
- **iPhone and iPad** only allow these alerts for an app added to the Home Screen, from iOS 16.4 on. Open Parley in Safari, use Share → Add to Home Screen, open it from there, and turn the alerts on.
- Delivery goes through the browser vendor's push service, so it is best-effort: a device that is offline or has blocked notifications may miss an alert. The server accepts a push subscription only from the known push services of the browser vendors (Google, Mozilla, Apple and Microsoft), so it can't be made to call any other address.
- **Message tone**: Settings → Notifications has four short tones made in the browser with the Web Audio API (Glass, Pop, Chime, Drop), each with a play button. With Sounds on, the tone plays when a message arrives while Parley is open, unless that chat is on screen or muted. Browsers only allow sound after you've tapped or typed on the page once.

## Scheduled calls

Book a voice or video call from the Calls screen or a chat's info screen. Pick a person, a day and a free time. Parley reminds you up to five minutes before a scheduled call starts, and the reminder stays up for ten minutes after. Reminders depend on the server running at the time.

## Photos, albums and video
- **Full quality**: Settings → Chats → Send photos in full quality sets whether a photo is reduced to 1280 pixels before it goes up (off, the default) or sent as it was taken (on). The photo editor's Send original switch does the same for one photo, and starts from that setting. Videos and files always go up as they are.

- Choosing one photo opens the photo editor: crop (free or square), rotate a quarter turn, a caption, view once, and Send original. Enter or the send button sends it, Escape or the close button drops it. The edited photo is drawn in the browser and sent as a JPEG of at most 1280 pixels on its longest side; the original file never leaves the device unless Send original is on, which sends the file exactly as it is (edits set aside, up to 100 MB).
- In the editor's crop, drag the box or its corners, or use the arrow keys (with Shift to resize) and Enter when done.
- Several photos at once become one album of up to 100, sent straight away. The album shows the first four with a count on the fourth, and opening any photo fills the screen. The photo the viewer opened on flies back into its tile when you close it.
- The viewer steps through an album with arrow keys, swipes and the on-screen arrows, and closes on Escape or the close button.
- A video is up to 100 MB (MP4, WebM or QuickTime). A bigger one is refused with a message before anything is sent, and the server refuses a single upload over 12 MB itself. Its still frame is made in the browser (a clip the browser can't read still goes, without one), and it plays in place when tapped. Playback needs a browser that plays the file's codec.
- A view once photo or video is up to 12 MB, sent in one piece and served once. A bigger one is refused with a message before anything is sent.
- Files go up as binary, never as text. A file is sent in parts of 4 MiB (`PUT /media/<id>/parts/<n>`), each read from the file, sealed and sent in turn, so a 100 MB file is never held whole in the browser or on the server. A photo, album, video, voice message or document shows in the chat at once, with the upload's progress as a ring on the bubble (the parts sent out of the parts in all); tapping the ring stops it. An upload that stops, or a message that can't be sent (offline, or refused), stays on screen marked Not sent, with the reason, Retry and Delete. Retry sends only the parts the server doesn't have yet.
- Voice messages: on a phone, hold the microphone to record and let go to send; slide towards the start of the line to cancel, or up to lock, which frees the finger and leaves Delete, Stop and Send. On a computer, one click starts recording and Send ends and sends it. Stop on a locked recording lets you listen before sending or deleting. A recording stops by itself just under the 100 MB limit. While someone records, the others in the chat see "recording audio…" in the header and the chat list, which goes when they stop, send or cancel (or within six seconds if their browser goes away). If the browser won't give the microphone, the composer says why: blocked, missing, or a page not on HTTPS.
- Video messages (WhatsApp's round "video notes"): on a phone, a tap on the microphone turns it into the camera button and another tap turns it back; the choice stays for next time on that device. Hold the camera button to record and let go to send; slide towards the start of the line to cancel, or up to lock, which leaves Delete, View once and Send. On a computer, the quiet switch beside the record button picks voice or video, one click starts a locked recording, Enter or Send sends it and Escape deletes it. While it records, the front camera shows large and round over the chat (the chat only, not the list beside it), with a ring that fills over the minute a video message may last and turns red in the last ten seconds; at the minute it is sent by itself. Phones with a back camera get a switch under the circle, and the recording carries on through it. The camera is drawn into a 480 × 480 square and that is what is recorded (WebM VP8/VP9 with Opus where the browser has it, MP4 on Safari), so a note is at most about 0.8 MB for ten seconds and shows the same everywhere. It goes as a clip marked `videoNote`, through the same sealed upload as any video, with a still from its first moments (none for view once). In the chat it is a round clip with no bubble (about 240px on a phone) that loops without sound while it's on screen, with its length and the time inside the circle; a tap makes it larger and plays it from the start with sound, with a ring that fills as it plays, another tap pauses it, and a tap anywhere else (or on another note) stops it. Under reduced motion it shows its still until tapped. The chat list, quotes, alerts, search and Saved files call it "Video message", and the others in the chat see "recording video…" while it records. Opening a chat with `?record=video` starts a locked video message at once, as `?record=voice` does for a voice message.
- Media is served with byte ranges, so video seeks properly on Safari and iPhone.

## Status updates

- An update is text on a background in one of five faces (it shrinks as it gets longer), a photo (cropped and turned in the photo editor), or a video of up to 30 seconds and 12 MB (MP4, WebM or QuickTime), with an optional caption. Share one from My status: the + badge or the pencil for text, the camera for a photo or video. A longer clip says so beside it, with a way to choose another. The audience chip at the foot of each composer opens the status privacy choice without losing what's written. Photos and videos go up after the composer closes: My status shows the progress in its ring, and a Retry if the upload stops.
- Updates last 24 hours from when they were shared. The server then deletes them with their files, and open screens stop showing them within a minute.
- Who may see an update is decided on the server, in `lib/server/statuses.ts`. Someone your choice leaves out never receives it, not even its existence, and the media route refuses them its files. A privacy change, a block or a deletion reaches open screens at once.
- Updates lists My status, then Recent updates, Viewed updates and, folded away, Muted updates. Each person shows their newest update in a ring with a segment per update: the theme's metal for ones you haven't seen, grey once seen (the ring turns as you watch, and the person moves to Viewed after the viewer closes). A dot on the Updates tab means someone you haven't muted has an update you haven't seen. Opening one grows the viewer out of the ring and plays that person's updates from the first you haven't seen, then the people after them; closing shrinks it back into the ring of whoever is on screen. Tap the right side or press → for the next, the left side or ← for the previous; hold, or press Space, to pause (the controls step aside); swipe down or press Escape to close. On a computer the viewer is a card over a dark backdrop with arrows beside it. The ⋮ menu mutes the person or opens a chat with them.
- A video shows its still frame and plays when tapped, with sound. Mute and pause sit at the top; M mutes and Space pauses.
- Under someone's update, type a reply: it goes to your one-to-one chat with them (started if there isn't one), with a small quote of the update that stays after the update has gone. The smile button gives six quick reactions and a full emoji list. One reaction per person per update; a new one replaces the old.
- On your own update, the eye button lists who viewed it and when, with their reactions, and the bin deletes it for everyone after you confirm.
- The ⋯ on a person's card, or a right-click, mutes their updates: the card moves to Muted updates at the bottom of the list, and Unmute brings it back. Only your own list changes.

## Messages
- **Times**: a message is stamped with the server's clock, not the device's, so a phone whose clock is off still shows the right time for what it sends. When the device clock is more than two minutes off, Parley says so once a session, and asks you to turn on automatic date and time.

- Select: from a message's menu, or the Select item, then tap others to add them. The bar at the bottom can star, forward (to one chat or several), or delete the selection, for you or for everyone.
- Message info shows when a message was sent, delivered and read, for your own messages.
- Pinned messages: Pin from a message's menu, then choose how long it stays: 24 hours, 7 days or 30 days. The newest pin shows as a banner at the top of the chat, with a count when there are more. A chat keeps at most 3 pins at once; unpin one to add another. Everyone in the chat sees the same pins, and a pin ends by itself when its time is up.
- Starred messages: the chat list's menu opens every starred message across your chats. Tapping one opens its chat at that message.
- Invite links: a group's info page has Invite via link, for whoever may add members. Resetting it makes the old link stop working. Someone who isn't signed in is asked to sign up and then lands back on the invite.
- **View once**: Attach → View once sends a photo (through the editor, with view once on) or a video. The editor's "1" button turns it on for any photo. Nothing of it shows in the chat: the other person sees "Photo · View once", opens it full screen with one tap, and once it closes it reads "Opened" on every device they have. The sender sees "Not opened yet" or "Opened" (in a group, "Opened by" and a count). The server keeps the file but serves it to each recipient only once, in the minute after they open it; any later request is refused by the media route, after a reload or from another device too. View once messages carry no caption or still frame, can't be forwarded or starred, and other people's are left out of Download my data.
- **Text marks** (as in WhatsApp): `*bold*`, `_italic_`, `~strikethrough~` and ` ```monospace``` `. Put a mark before a word and after it, with no space just inside the marks. The keys are Ctrl+B, Ctrl+I, Ctrl+Shift+X and Ctrl+Shift+M (⌘ on a Mac), which wrap the selected words. Links are never read for marks. A code block is three backticks on their own line before and after the code (or “Monospace” in the attach menu, which inserts them). It shows the code in a monospace box with its language label and a Copy button, scrolls sideways on a phone instead of wrapping, and keeps the spaces and line breaks as typed. Only the message body is read this way: captions show the fences as typed.
- **Edit and delete windows**: you can edit a text message for 15 minutes after sending it, and delete it for everyone for 60 hours. The server keeps to both windows, not only the browser. A group or channel admin can delete anyone's message for everyone at any time.
- **Mentions**: in a group, typing @ lists its members; keep typing to filter, use ↑ ↓ and Enter (or Tab) to pick, Escape to close. Group admins also get @everyone. A mention shows as the person's name in their colour; tapping it opens your chat with them. The server keeps only mentions of people in the group. Someone mentioned sees "@you" in the chat list, an @ by the unread count, and an alert that names them ("Ada mentioned you in …"), even when the group is muted.
- **Link previews**: when you send a message with a web link, the server fetches the page once (5 seconds, 512 KB, HTML only), reads its title, description, site name and picture (Open Graph or Twitter tags, or the page title), and copies the picture onto Parley's own storage. The card goes inside the encrypted message, so only the people it's sent to see it; your browser sends the server the link alone. A link's card is kept for 24 hours and reused. The fetch only uses http and https on ports 80 and 443, refuses private, loopback, link-local, multicast and reserved addresses (IPv4 and IPv6, checked on the address actually connected to), checks every redirect again, and never fetches anything but a link a signed-in browser asks for. The server needs outbound internet access for previews.
- **Live location**: Attach → Location shows your position and offers Send your current location or Share live location for 15 minutes, 1 hour or 8 hours. While Parley is open on the device that started it, the position updates about every 15 seconds (only when it has moved, or once a minute). The card shows "Live until …", the last update and the coordinates, and ends by itself at that time. Stop sharing on the sender's card ends it for everyone ("Live location ended"). If the browser blocks location, the sheet says so.
- **Scheduled messages**: Attach → Schedule message picks a day and a time, or one of three quick picks, at least a minute ahead and up to a year away. The text is sealed on this device when it's booked, so the server keeps only the sealed copy until its time, then sends it as an ordinary message, within about five seconds of that time. The bar above the box lists the chat's scheduled messages, with Send now and Cancel. A message that can't go (the chat is gone, you may no longer send there, or someone has blocked you) stays in the bar with the reason, and isn't sent again on its own. Each person can have 50 waiting. Text only, for now. The bar shows the words on the device that booked them; another device shows "Scheduled message".
- **Voice transcripts** (Settings → Chats → Voice message transcripts, on by default): while you record, the browser writes down what you say, and the words go with the voice note, under it for the people it's sent to. The words travel inside the encrypted message. Where the browser offers speech recognition (Chrome and Edge do, through their speech services, which receive the audio), that service does the writing. Where there is none, no transcript is made. The language follows the account's language. Turn the setting off and the next notes go without words.
- **Outbox**: a text that hasn't reached the server stays on this device, even across a reload, and goes again when the connection comes back. A send the server refuses is marked failed and waits for Retry or Discard rather than going again by itself.
- **Message yourself**: New chat → Message yourself opens a chat with yourself, for notes and reminders. Its messages are encrypted to your own devices, so each signed-in browser of yours can read them. It has no calls and no block.
- **Scam warning**: a one-to-one chat with someone you share no chat or group with, where you haven’t replied, shows a warning band when their messages look like a scam: asking for a one-time code, a PIN or a password, sending an app to install, pressing for money or payment, a prize, a bank, courier, police or KYC claim, or asking for secrecy. The band offers Block, Report and Trust this chat. The rules (`lib/scam.ts`) run in the browser on messages already on your screen, in English and Hindi, and nothing is sent to the server. Trust this chat is saved on this device only.

## Chat controls

- **Mute** a chat for 8 hours, a week or always, from the chat list's menu, the chat's menu or its info screen. The chat list shows a bell with the time left on a timed mute, and the mute ends by itself. A muted chat plays no tone and raises no alert, and its unread count shows in grey and stays out of the Chats badge. Chats muted before timed mute existed stay muted always.
- **Chat lock**: turn on Chat lock in a chat's info screen. The first lock asks you to choose a PIN of 4 to 6 digits; the same PIN opens every locked chat. Locked chats leave the chat list, search, starred messages and the forward list, and sit behind Locked chats at the top of Chats, which asks for the PIN. They close again on a reload, with the lock button, or after a minute away from the tab. A link straight to a locked chat asks for the PIN too. After five wrong PINs each try waits 30 seconds, doubling up to five minutes. Alerts from a locked chat say only "New message in a locked chat". The server keeps a salted scrypt hash of the PIN, never the PIN.
- Settings → Chats → Locked chats opens them, shows or hides their row in Chats, changes the PIN, or turns chat lock off (every chat is unlocked and the PIN forgotten).
- **Default disappearing messages** (off, 24 hours, 7 days or 90 days) in Settings → Chats applies to chats new to your list. Each chat can still change its own timer from its info screen.
- **Keep chats archived** is on by default. Turned off, a new message brings an archived chat back to Chats.
- **Media auto-download**: Wi-Fi and cellular (the default), Wi-Fi only, or Never. Photos and videos it holds back show a placeholder until tapped; your own always show, and a tapped one is remembered in that browser. Only some phone browsers say which network they're on, so elsewhere Wi-Fi only loads everything.
- **Link previews** in Settings → Chats: off, nothing is fetched for links you send and no cards show in your chats.

## Advanced chat privacy

- Chat info → Advanced chat privacy turns off export, forwarding and saving media for that chat, for everyone in it. In a one-to-one chat either person can switch it on or off. In a group only admins can, and the server refuses a member.
- While it's on, a message's menu and the Select bar have no Forward, the chat menu has no Export chat, and the photo viewer and document cards have no save or download. Download my data leaves that chat's messages and files out, for both of you; the chat is still listed there.
- The screens enforce the first three, and the server enforces the switch and Download my data. The server still keeps the messages and files and serves them to the members, so nothing stops a modified browser, its developer tools or a screenshot from copying what a member can see. It's a guard for people who use Parley as shipped, not a protection against a determined member.

## Languages

- Menus and labels come in English, हिन्दी (Hindi), ગુજરાતી (Gujarati), Español, Français, Português (Brasil) and العربية (Arabic). Arabic runs right to left, with the layout mirrored.
- Before signing in, pick a language from the row of languages under the sign-in form. The choice is kept in a cookie (`parley_lang`), so the next visit opens in it straight away. A new account starts in the language on screen when it signs up.
- Signed in, change it in Settings → Appearance → Language. It is saved with the account and applies at once, on every device that's signed in. Signing in on another browser uses the account's language; picking one on the sign-in screen first makes that the account's language.
- Hindi and Arabic are drawn with Noto Sans Devanagari and Noto Sans Arabic (from Google Fonts at build time), loaded only when a page has those letters.
- Messages stay in the language they were written in. You can translate a message someone else sent from its menu (Translate), and get the original back with Show original. Chat info has Translate new messages: switch it on for a chat and what arrives is translated as it comes in. Translations go into the first language in Meet people (the screen language when none is set), and show under the message. They're kept only while the page is open, so a reload clears them.
- The translations are machine-assisted. They should be reviewed by native speakers before relying on them.
- Every screen and every notice the server writes into a chat is translated. Refusals come from the server as codes and are translated in the browser. How to add or fix a translation is in `lib/i18n/CONVENTIONS.md`.

## Keyboard shortcuts

Listed in a sheet from the chat list's menu and from Settings → Help and about. On a Mac, ⌘ replaces Ctrl.

- Ctrl+K searches chats and messages; ↑ and ↓ move through the results and Enter opens one.
- Ctrl+Alt+N starts a new chat. (Ctrl+Shift+N isn't used: browsers keep it for a private window.)
- Ctrl+Shift+A opens Archived.
- Escape closes sheets, menus, the search, and the photo and status viewers.
- Enter sends and Shift+Enter adds a line when "Enter sends" is on; otherwise Enter adds a line. Ctrl+Enter always sends.
- Ctrl+B bold, Ctrl+I italic, Ctrl+Shift+X strikethrough and Ctrl+Shift+M monospace wrap the selected words (⌘ on a Mac).
- ← and → step through photos in the viewer, and through status updates. In a status, Space pauses and M mutes a video.

## Download my data

Settings → Account → Download my data (also in Your data) downloads a ZIP built on the server and streamed as it's written. It holds `parley-data.json` (your profile, settings, every chat with its messages: text, kind, time, sender, edits, deletions, reactions and replies; your broadcast lists with what you sent to them; your calls and scheduled calls; the statuses you posted, with who viewed and reacted; communities and blocked people) and a `media` folder with your uploads and the photos, videos, voice notes and documents in your chats (other people's view once photos and videos are left out). Encrypted messages are listed with their sender, time and `"encrypted": true`, but without their words, since the server can't read them; sealed photos and files are not in the ZIP. Only a signed-in session can download it, and only its own data. A chat with advanced chat privacy on is listed without its messages or files, for both people.

## Calls
- **Call history**: Settings → Chats → Call history deletes call logs after one day, seven days or 90 days, on the timers that disappearing messages use. Off keeps them until they're deleted.

- A call starts as voice. Turning the camera on mid-call starts sending your picture to the other person.
- **A call rings when the callee's Parley is closed.** The call rings their devices for as long as an open-app call would (40 seconds). An urgent alert goes out (Web Push with urgency high, FCM high priority, APNs time-sensitive), and a tab or app that opens during the ring shows it. If nobody answers, the call is logged as missed and the callee hears of it afterwards. A group call does the same for each member whose Parley is closed. The ring names the group when this device can read the group's name, and it says "Group" until then.
- **Picture in picture** (the Picture in picture button during a video call) floats the other person's picture over other apps where the browser allows it: the standard API, or WebKit's on iPhone and iPad Safari.
- **Calls from unknown people** (Settings → Privacy → Calls) for calls from people who aren't your contacts: Ring as usual, Ask why they're calling, or Silence unknown callers. With Ask why they're calling, nothing rings at first: the caller's screen asks them to say who they are and why they're calling, and they speak it (the browser's speech recognition writes it down as they talk, where it can) or type it, and send it. Their words are sealed to your devices (the server can't read them), and then it rings, with the words on the ring ("Screened call") and "Not in your contacts". Answering makes you contacts; a caller who says nothing within a minute is logged as missed. Silence unknown callers rings nothing for them; the caller hears it ring as if no one answered, and the call is logged as missed without an alert. Calling someone from the Calls screen, or sharing a chat with them, makes them a contact.
- Screen sharing uses the same picture slot as the camera, so starting it replaces the camera picture and stopping it brings the camera back. The receiving side letterboxes a shared screen so nothing is cropped.
- Minimise (the arrow at the top left) leaves the call running. On a phone a bar appears at the top of the app; on desktop it floats over the chat list. Tapping it returns to the call; its mute and end buttons work from anywhere.
- With video on, the controls fade after a few seconds and return when you move the pointer or tap.
- Group calls: the video and voice buttons in a group ring everyone in it who is free. Anyone in the group can join a call that is going on, from the banner at the top of the chat or from the call log. Each person sends their microphone and camera to the server once, and the server sends them on to everyone else in the call, so a group call holds up to `PARLEY_CALL_MAX` people (16 by default). Someone leaving does not end the call for the others. It ends once only one person is left in it. A reload rejoins the call. A screen share is shown large, with everyone else along the bottom. From a browser whose calls go through the media server, each camera goes up at 1280 by 720 in three sizes (a quarter, a half and the full picture), and each person gets the size their tile shows it at on their screen, at its pixel density: a small tile gets a small picture, at 15 frames a second for the smallest, and a tile out of view gets none until it's back. A sender's browser only encodes the sizes someone is receiving. The person talking gets first call on each viewer's bandwidth when it runs short. On a phone, a call of nine or more scrolls, keeping the tile size of eight.
- In a call, as in WhatsApp: everyone sees who is muted. The ••• key holds six reactions, which float up over the sender's tile, and Raise hand, which puts a hand on your tile and tells the others. Tapping someone's tile pins them large, mutes them (their browser mutes and tells them who did) or opens your chat with them. The people button lists who's in the call, and rings anyone in the group who isn't, for the usual ring time. A short line above the controls says who joined, who left, or who raised a hand. Reactions, hands and mute asks are sealed to the people in the call (`lib/call-keys.ts`), so the server can't read them. A one-to-one call shows the other person's mute, carries reactions the same way, and in a voice call asks whether to switch to video when the other person turns their camera on. An incoming one-to-one call can be turned down with a message: one of four quick replies, sent to the caller's chat end-to-end encrypted, or your own words in the chat.
- Call links: Calls → New call link makes a voice or video link (`/call-link/…`). Copy it, send it in a chat, or share it with the system share sheet where the browser has one. Anyone signed in who opens it sees whose call it is and who's in it, and joins with Join call; someone signed out joins as a guest (below), or signs in or signs up first and comes back to the link. A link's call is its own room, outside any chat, through the same media server as a group call, so it also holds up to `PARLEY_CALL_MAX` people at a time. It stays open while anyone is in it. A link works for 24 hours, or until the person who made it revokes it (from the link's details, in the call or in Calls), which also ends a call going on through it. After that, opening it or its room is refused with a message saying it was revoked or has expired. The token in a link is a long random string and the server keeps only its hash, so the server can't show a link again: the browser that made it, or opened it, keeps its own copy to share. A link sent in a chat is stored in that chat like any other message. The Calls log shows each link as a "Call link" entry, updated after each call through it.
- **Call links with a waiting room**: Require approval to join (when making the link, in its details, or mid-call at the top of the list of people) puts everyone but the link's maker in a waiting room. Their link page says so and offers Ask to join; they wait with their microphone and camera ready, and Cancel gives up. The maker sees "{name} requested to join" over the call with Deny and Approve, and everyone waiting under Waiting to join in the list of people, with Approve all. Someone turned away can ask again. Turning approval off lets everyone waiting in, and the waiting room empties when the call ends. The maker can also remove someone (tap their tile or their name → Remove, then Remove or Remove & block): they see "You have been removed from the call by {name}" and can't come back into that call. Only the maker has these controls.
- **Guest calls**, as WhatsApp's: someone without a Parley account opens a call link, types a name and asks to join. A guest always waits for the link's maker to let them in, whatever the link's approval setting, and shows as "{name} (Guest)". A guest gets a short-lived account of their own (ids start `gu_`), so sessions, the live connection and the call's end-to-end keys work for them as for anyone, but it has no password, can't be found, and can only use the call: every other page sends it back to the call, and the server refuses it everything else (`lib/server/guests.ts`). The maker can remove a guest, but not block or message one. Leaving deletes the guest's account (Rejoin asks again as a new guest); one left behind is swept within a day. A call link's room with only guests left goes on for an hour, and ends at once if someone is still waiting to be let in.
- **The call screen, as WhatsApp lays it out**: the name and status at the top with minimise, Add people, Send message and switch camera as round chips; the controls below are •••, camera, speaker (in the phone apps), mute and the red key. On a computer the camera and microphone keys have a chevron to pick the camera, microphone and speaker, and the island adds reactions, raise hand and screen sharing. ••• holds the reactions, Raise hand, Noise cancellation (the browser's noise suppression, remembered in this browser), Send message, picture in picture and the connection's quality (good, fair or poor, read every few seconds; poor shows a line over the call). A dropped connection says Reconnecting… and comes back on its own for up to 30 seconds.
- **Speaker in the phone apps**: a voice call plays at the ear and a video call on the loudspeaker; the speaker key switches, and a call that turns to video moves to the loudspeaker. While a voice call plays at the ear, the screen goes dark against it. A headset or Bluetooth earphones take the sound while connected (`ParleyAudioPlugin.java`, `ParleyAudioPlugin.swift`, `lib/native/audio.ts`).
- **Call waiting**: a call that comes in during another call rings as a card over it, with Decline and Answer (which ends the call you're on). A caller whose callee is on another call sees "In another call" while it rings.
- **Add people to a one-to-one call**: the Add people chip rings the people picked into the call. The call moves to a room of its own (a call link that only the people in it hold), and both people are moved there without hanging up.
- **Group call button**: in a group, the call button opens Voice call, Video call, Select people (ring only the people picked, at most one fewer than a call holds), Send call link and Schedule call. While a call is going on, it joins it. A group ring offers Ignore and Join, and shows who is in the call already. Speaker view puts whoever is talking large, with the others in a row; Grid view shows everyone the same size.
- **Voice chats in groups**, as WhatsApp's: the group's call button has Voice chat. It rings nobody (members with Parley closed get a quiet alert), and docks at the foot of the chat over the composer, with who's in it and Join. Joining doesn't leave the chat: the dock shows everyone in it, with a ring round whoever is speaking and a mark on whoever is muted, and Mute and Leave; the messages go on above it, and the expand button opens it full screen. Away from the chat, the call bar says Voice chat and leads back. It goes on while anyone is in it, and ends once everyone has left, or after an hour with one person alone in it. The chat keeps a line saying it ended, how long it went on and how many joined; it's never anyone's missed call, and shows in Calls only for the people who joined.
- **Video effects** of the kind people use in work and family calls (as Google Meet, FaceTime and Teams offer them): with the camera on, the wand chip at the top opens the effects tray. It shows your own picture large, and three tabs. Background: None, Slight blur, Blur, Your photo (pick an image file; it is cropped to the frame, at most 1280 by 720, and kept on this device only, up to eight, newest first, each removable) and ten rooms that read well on a call (Bookshelf, Plants, Plain wall, Studio, Home office, Office, Library, Café, Garden, Loft), with the person's edge fitted to the camera picture (a guided filter on the segmenter's mask) and matched to the room's light. Appearance: Touch up (Off, Subtle, Smooth: skin smoothed, eyes, brows, lips and hair kept sharp), Studio light (evens and lifts the light on you and dims the room a little, which helps with a window behind you), Low light, and Center me (keeps you centred and well sized, zooming in when you sit back, moving slowly). Filters: Warm, Cool, Bright, Soft, Vivid, Matte and Mono, gentle grades that leave skin alone. Remove all effects turns everything off. The look is made on the GPU in the browser (`lib/video-effects`, WebGL2 with MediaPipe's selfie segmenter served from `public/video-effects`), and the call sends the made picture instead of the camera's, encrypted as any other; your photos are never uploaded, and signing out of the browser clears them. The choice is kept in this browser for the next call. Settings → Privacy → Allow camera effects turns them off and hides the chip. Browsers without WebGL2 or a way to read camera frames don't show the chip. A group call and a call link's call also get the switch camera chip on a phone.
- **Call transfer**: someone in a group call or a call link's call on one device (or tab) sees a green Join here for that call on their others: in the group's header and banner, in Calls → Ongoing, and on the link's entry. Joining there moves the call: the others see them leave and come back, and the first device says "You joined this call on another device". One-to-one calls don't move, as in WhatsApp.
- **Muting someone else** is limited as in WhatsApp: three times per person per call, and not within 30 seconds of them unmuting. The sheet says why when it can't.
- **Calls in chats**: each call shows in its chat as WhatsApp's call bubble (Missed voice call, Tap to call back, No answer, or how long it lasted), and tapping it calls back. A call nobody answered offers Record voice message (Record video message after a video call), which opens the chat recording. In a group, calls are a line in the middle. These rows come from the call log, on this device only.
- **Reminders to call back**: a missed call's bubble in the chat has Remind me, and so does its menu in Calls (Remind me to call back): in 30 minutes, in 2 hours, this evening, tomorrow morning, or a day and time picked. The bubble and the Calls row say when it's set. When the time comes, Parley shows "Call Ben back" with Call; with Parley closed, the server's scheduler sends the alert instead (`lib/server/scheduler.ts`). One reminder per call, kept in your own copy only.
- **The Calls tab**: Call, Schedule and Favorites shortcuts at the top, an Ongoing section with Join for group calls going on now, repeated calls grouped with a count, and "Your personal calls are end-to-end encrypted" at the foot.
- **Protect IP address in calls** (Settings → Privacy, shown when the server has TURN set): one-to-one and mesh calls go only through the TURN relay, so the other person never sees your address. Calls through the media server never show it anyway.

## Chat list on desktop

The list can be hidden from its header with the panel button, which gives the conversation the full width. Show it again from the button at the top of the chat. The choice is remembered in this browser.

## Chat folders

- From the chat list's menu, New folder makes one: name it (up to 25 characters), tick the chats that go in it, and Save. Each folder is a tab beside All and shows only its chats. While a folder's tab is open, Edit folder in the same menu renames it, changes its chats, or deletes it.
- A folder holds up to 200 chats, and each person can have up to 20 folders. Locked chats and chats you've left can't be added.
- Folders are kept with your account on the server, so they follow you to other browsers. Nobody else sees them.
- Deleting a folder removes only the folder. Its chats stay in All.

## Backups

- **Encrypted backup** (Settings → Account → Encrypted backup) saves the messages this browser has read to one file, sealed with a passphrase of 8 characters or more: PBKDF2-SHA-256 with 600,000 rounds, then AES-256-GCM. The file is made and opened in the browser. Parley never receives it or the passphrase, so a lost passphrase can’t be recovered. Restore takes the file and the passphrase, puts the messages back in this browser and reloads the page. A file made for another account is refused. It holds only what this browser has read, so messages seen only on another device aren’t in it.

Accounts, chats and the records of media live in the Postgres database that `DATABASE_URL` points at. The bytes of photos, voice notes, documents and video are files under `PARLEY_BLOB_DIR`, so back up that folder too. With `PARLEY_BLOB_STORE=r2` the bytes are in the R2 bucket, so back that bucket up instead.

Backups are the database host's job. On Supabase, check the backup policy of the project's plan, and test a restore before you need one. A plain dump works too, for example `pg_dump "$DATABASE_URL" > parley.sql`.

## Tests

The end-to-end suites drive two or more people in browsers against a running server. Run the chain one suite after another:

```bash
PARLEY_URL=http://localhost:3100 CHROME_PATH=/path/to/chromium npm run test:e2e
```

Set `CHROME_PATH` to a Chromium that grants notifications. Playwright's own build denies them, and `onboarding`, `run` and the alert checks need them granted (without it Playwright uses its own Chromium, from `npx playwright install chromium`). Set `DATABASE_URL` to a throwaway database, since several suites read and edit the database directly. The test server also needs `PARLEY_OPERATORS=opsreview`, `PARLEY_STREAM_STALE_MS=60000` and `PARLEY_PREVIEW_ALLOW_PRIVATE=1`. Meet people and translation need the stand-in services: run `node e2e/mock-services.mjs` (port 3199) and point `PARLEY_GEOCODER_URL` and `PARLEY_TRANSLATE_URL` at it. `native-push` starts its own stand-ins on port 3298 and needs the variables listed at the top of that file.

- Sign-in, setup and devices: `run` (sign-up through account deletion), `auth`, `onboarding`, `sign-in-limit`, `passkeys`, `linking`
- Chats and messages: `messages`, `composer`, `album`, `selection`, `pin`, `parity`, `outbox`, `ask-again`, `first-message-race`, `voice-transcript`, `video-notes` (round video messages: the tap switch, hold, lock, cancel, playing with sound, view once, `?record=video`, the chat list, the one-minute limit; `SKIP_LIMIT=1` leaves out the minute), `chat-list`, `folders`, `self-chat`, `self-chat-devices`, `drafts`
- Groups and events: `groups`, `invite`, `join-approval`, `admin-delete`, `events`, `profile-photo`
- Calls: `calls-screen`, `schedule`, `group-call`, `sfu-calls` (seven people in one call), `sfu-layers` (picture sizes by tile, out-of-view tiles, unused sizes switched off), `call-extras` (Select people, mute shown to others and the mute limits, raised hands, reactions, the More sheet, pinning, Add people, join and leave lines, replying to a call with a message, the ask to switch to video, call waiting, adding people to a one-to-one call, No answer with Record voice message and Record video message; `PHONE=1` runs it at phone size), `call-links`, `call-host` (a call link's waiting room, approving and denying, removing and blocking, moving a call to another tab with Join here), `call-effects` (the tray's three tabs; a filter, Blur, your own photo and Low light reach the other person; Touch up, Studio light and Center me switch on and are kept; Remove all effects; Allow camera effects), `guest-calls` (joining a call link without an account), `call-screening` (Ask why they're calling), `call-reminders` (Remind me on a missed call), `voice-chats` (a group's voice chat), `strangers`, `video`, `scheduled-send`
- Statuses, privacy and encryption: `status`, `privacy`, `message-privacy`, `backup-restore`, `scam-warning`, `settings`, `encrypt`, `encrypt-location`, `reports-review`
- Languages: `language`, `i18n-chats`, `i18n-calls`, `i18n-settings`, `i18n-notices`, `i18n-gujarati`
- Meet people, translation and bump: `meet`, `translate`, `bump`
- Large files, earlier messages and push: `big-file`, `stale-upload`, `history-sync`, `history-reconnect`, `silent-drop`, `native-push`
- No server: `npm run test:unit` (the scam warning rules and the encrypted backup file)
- Scripts outside the chain: `npm run test:e2e:paging` (needs a server with `PARLEY_HISTORY_PAGE=5`), `npm run test:e2e:push` (reads the server's log, set by `SERVER_LOG`), `npm run test:zip` (no server; needs python3 and unzip)

## How it is put together

- `proxy.ts` runs before a page renders. It answers the operators' review screen and the signed-in pages' sign-in check there, so their status codes are right (a page's own redirect or not-found would keep a 200).
- `app/` holds the pages. Commands are server actions in `app/actions.ts`. `app/api/events/route.ts` is the live stream each browser tab keeps open. `app/media/[id]/route.ts` serves uploaded files to signed-in people only (view once files once, see `lib/server/view-once.ts`), and takes single uploads (PUT, binary, at most 12 MB). `app/media/[id]/parts/` takes a file in parts (up to 100 MB) and lists the parts received; `lib/server/uploads.ts` keeps them, and `lib/e2e/chunks.ts` holds the sealing rules that the browser and `public/sw.js` share. `lib/server/link-preview.ts` fetches link previews behind the address guard. `app/api/export/route.ts` streams Download my data, using the ZIP writer in `lib/server/zip.ts`.
- `lib/server/` holds the server: accounts and sessions, the database, the realtime bus, the chat engine, status updates, calls (with call link rooms; the links themselves are in `call-links.ts`), the media server for group calls (`sfu.ts`), linking a new browser (`device-link.ts`), earlier messages for a new device (`history.ts`), scheduled messages (`scheduled.ts`), push, and the scheduler. `instrumentation.ts` starts the scheduler when the server starts; it also clears out day-old status updates.
- `lib/server/docs.ts` keeps each person's saved copy. Their settings, chats, statuses and calls are one JSON row in `docs`, and each message is its own row in `messages`, so a send writes only the messages that changed. The copies used most recently stay in memory, and every save still reaches the database at once. Each copy records its row's `xmin`, so a change to that row made by another connection is noticed on the next read. A repair that edits a person's message rows by hand must also touch their `docs` row (`UPDATE docs SET json = json WHERE user_id = …`), or restart the server, so the copy in memory is read again. `lib/server/db.ts` holds the schema, and `lib/server/pg.ts` is the query layer: a write transaction takes one advisory lock, so write transactions run one at a time.
- `lib/ops.ts` is the one set of rules for changing chats. The browser and the server both apply it, so each person's copy stays the same as the server's.
- `lib/groups.ts` holds the group permission and broadcast list rules the browser and the server share.
- `components/parley/` holds the screens.
- `lib/i18n/` holds the languages (`languages.ts`), one module of strings per area in `ns/`, `t()` and the typed keys (`index.ts`), and locale-aware dates and sizes (`format.ts`). `components/parley/i18n.tsx` gives screens `useT()`, `useFormat()` and `useI18n()`. `lib/server/language.ts` picks the language for a request: the account's setting when signed in, else the cookie.
- `public/sw.js` is the service worker that shows alerts and opens the right chat when one is tapped.

## Limits

- **Translations need a native-speaker review.** Every screen is translated into the six languages, but the translations were written with machine help and have not been checked by native speakers. People's messages are shown as they were written, and a translation is made only when someone asks for one. Some older data keeps the English text it was saved with, such as communities created before the translation work.
- **One picture at a time in a call.** Screen sharing takes the camera's place; there is no picture-in-picture for both.
- **Encryption is per device, and the server stays in charge of who has which key.** A new device gets the keys the server hands out for it, and nothing stops the server from handing out a key of its own, except comparing safety numbers in person. A new device sees earlier messages only when a device that already has the account approves sharing them. Messages no device can still read stay unreadable. A status update's key goes only to the people who could see it when it was posted, so someone left out then never gets it, even if they are added to the audience later. Group photos, profile fields, events, reactions and messages sent before end-to-end encryption are still stored in plain text, which has no migration. Group names and descriptions are sealed for groups made or changed since the group-name change, and legacy groups keep their plain names. Polls, live location and status updates are sealed as described above. The Olm library is older than vodozemac, Matrix's newer one; the code that uses it is all in `lib/e2e/`, so swapping it is contained.
- **Drafts follow you to your other browsers, sealed the same way as messages.** What you have typed but not sent is encrypted to your own signed-in browsers, so the server only holds ciphertext. A browser that signs in after a draft was typed doesn't see it, and one that was away for a long stretch may miss a draft typed in the meantime.
- **Scheduled messages go from the server, so it has to be running at their time.** A message whose time passes while the server is down is sent as soon as it starts again. Each one is checked against the chat's rules when it goes, not only when it was booked.
- **Sign-out clears this browser's keys**, but not the devices of other browsers, which stay signed in until they sign out.
- **Operators can only dismiss reports.** Blocks and reports are recorded in the database (`reports` table). Operators (the usernames in `PARLEY_OPERATORS`) review reported chats at `/admin/reports`: the chat's name, its members, who reported it and when. They don't see the messages, since the server can't read them. Dismissing clears a chat's reports and nothing else; there is no action on a person from that screen.
- **One server process.** There is no clustering, so one instance serves everyone. Restarting the server ends live calls and drops open connections; browsers reconnect and catch up on their own. Serving hundreds of thousands of accounts at once needs more than this build: a message bus between instances for live events, the media server as its own fleet, and object storage for media. The database is already Postgres. The 300,000-account target has not been tested.
- **Durability is the database's.** A save that returned is committed in Postgres. What survives a database failure depends on the host's backups, as above.
- **Measured on the SQLite build, one process on local disk (one benchmark, not a load test; not yet measured on Postgres):** saving one message took 0.2 ms in a chat of 1,000 messages, 0.7 ms at 5,000, 3.5 ms at 20,000 and 10 ms at 50,000, so it grows slowly with the chat's history. A copy already in memory is read in under 0.1 ms. The first read of a copy of 50,000 messages after a restart took about 0.4 s. Latency is low but not zero, and the 300,000-account target is not measured.
- **Memory is bounded, not small.** The copies used most recently stay in memory, up to 500 copies and 500,000 messages by default (`PARLEY_DOC_CACHE_COPIES` and `PARLEY_DOC_CACHE_MESSAGES`). The first load of a copy after a restart reads it from the database, which takes about 0.4 seconds for a long history.
- **Push depends on the browser vendor's service** and on the device being online.
- **Outside services see some data.** A place lookup sends the typed place name to `PARLEY_GEOCODER_URL`, and Nominatim is the default. A translation sends the message's text to `PARLEY_TRANSLATE_URL`, and only when someone asks for it or has Translate new messages on. Leave translation unset to keep message text on the server. Manual translations are kept in the page only.
- **Rate limits for everyday actions reset on restart.** They are kept in memory. The limits on sign-in, recovery and link codes are kept in the database, so a restart doesn't clear them.
- **Calls hold up to `PARLEY_CALL_MAX` people, and media goes through the server.** Group calls and call links send each person's microphone and camera to the Parley server (a mediasoup media server), which passes them on. Each audio and video frame is encrypted in the browser before it goes (`public/call-frames.mjs`), with a key sealed to each person in the call (`lib/call-keys.ts`), so the media server forwards media it can't read. A browser that can't encrypt each frame makes the call mesh: everyone connects directly, encrypted by WebRTC itself, with the setup messages sealed (`lib/call-signal.ts`). A one-to-one call goes directly between the two browsers the same way. Call screens say "End-to-end encrypted" at the top, as WhatsApp's do. Each person uses two connections, and each connection takes one UDP and one TCP port, so the default range of 40000 to 40100 holds about 50 people in calls at once across all calls. Widen `PARLEY_SFU_MAX_PORT` for more.
- **Media lives in the database.** Each file is limited to 100 MB (12 MB for a view once photo or video), and large media makes backups bigger. An upload whose parts stop arriving for a day is cleared with its parts (`PARLEY_STALE_UPLOAD_MS` sets the day).
- **Older messages load in the background.** Opening Parley, or reconnecting after a drop, sends each chat's newest page of messages (200 by default). The older ones follow a page at a time while the app is open. Until they have all arrived, a search or the starred list can miss older messages, and a quote of an older message shows as unavailable.
- **Hiding a photo can't recall copies.** Privacy stops Parley showing your photo from then on. Anyone who saw it before may have saved it.
- **Chat lock hides, it doesn't encrypt.** Locked messages are stored on the server like any others, and the PIN only guards what your screens show.
- **Download my data leaves out media sent end to end.** The archive uses ZIP64 records where a file count or size needs them, so it has no size limit. A file sent end to end is kept as ciphertext, which the export can't open, so it is left out, and its message says it is encrypted.
- **Voice transcripts depend on the browser.** Where a browser recognises speech, its speech service receives the audio (Chrome and Edge send it to their own services). Parley doesn't see that audio, but those services do. Browsers without speech recognition write no transcript, and the accuracy is the browser's.
- **A passkey signs in without the password or the two-step code.** Whoever can unlock the device that holds a passkey can sign in with it. Remove the passkeys you no longer use. Parley keeps no copy of any passkey's secret, and it can't remove one from a password manager.
- **Accessibility was checked by machine.** axe-core ran on the main screens and found no serious or critical problems under the rules it tests. A screen reader and a keyboard on real devices still need a pass.
- **Calling someone you found by search makes them a contact.** The call is the consent: the person's phone rings (or stays quiet, if they silence unknown callers), and both of you are contacts from then on, so each sees the other's contacts-only details. Someone who has blocked you can't be called. `e2e/strangers.mjs` covers this.
- **Bump to share is sound, not radio.** NameDrop pairs phones over the short-range radios in them. A web page can't reach those radios on iPhone, and Web NFC on Android can't talk phone to phone. So Parley plays and hears a quiet tone through the speaker and microphone, and pairs phones that hear each other. The range is short and set by the hardware, the tones are untested on real phones, and iPhones may play them quietly. Radio-grade proximity would need native Bluetooth code in the Capacitor shells, which is not written. `e2e/bump.mjs` replaces the sound with a relay, so it checks the pairing rules and the saving, not the acoustics.
- **My contacts isn't an address book.** There is no contact list to edit: people become contacts by sharing a chat or group, or by being called from the Calls screen.
- **Advanced chat privacy is a guard in Parley's screens, not a lock.** Forwarding, Export chat and saving media are hidden by the app, and Download my data leaves the chat out. Nothing stops a modified browser, developer tools or a screenshot from copying what a member can already see.

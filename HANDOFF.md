# Parley: handoff

Status at 7 November 2026. Branch `polish-pass`, committed locally, not pushed. Parley is not live.

This file has two readers. Section 1 is the owner's list: what must be done, by you, before launch. Section 2 is for the engineer who picks the code up: what was verified, what is open, and how the system is laid out. The README covers setup, configuration and the limits in detail.

## 1. Owner: what you need to do

Nothing here has been done for you. Creating accounts, entering payment details and making legal decisions have to be yours. Do them in this order.

### Accounts and services

- [ ] **Domain.** Buy one. Add it to Cloudflare's free plan and use Cloudflare for DNS only.
- [ ] **Cloudflare.** Free plan. Create a Turnstile widget for the domain (managed mode) and note its site key and secret key. Keep the orange-cloud proxy **off** for now (section 3 says why). Create an R2 bucket called `parley-media` in an Asia-Pacific location, and an API token that can read and write that bucket only.
- [ ] **Akamai (Linode).** Create two Dedicated 4 vCPU / 8 GB Ubuntu 24.04 VMs in **Mumbai**. Check the price in the console first: it was not confirmed for Mumbai (section 3). Name one `live` and one `web`. In the Cloud Firewall, allow TCP 22 from your address only, TCP 80 and 443, UDP 443, and TCP and UDP 40000–40999 on the `live` VM. If coturn runs on it, also allow its ports (section 2.3).
- [ ] **AWS RDS.** Create a PostgreSQL database in `ap-south-1` (Mumbai): Multi-AZ, `db.m7g.large`, about $356 a month. Set automated backups to 14 days or more. Use a security group that allows port 5432 only from the two VMs' public addresses, and require TLS. Keep the connection string with `sslmode=require`. This is the largest cost line. Single-AZ (about $182) is cheaper but has no failover; that is your call.
- [ ] **Upstash.** Create a Redis database in Mumbai, Fixed 1 GB (about $20 a month), TLS on. Decide before public launch whether you want the Prod Pack (about $200 a month more) for an SLA.
- [ ] **Firebase (FCM).** A project for Android push, and a service account JSON. Keep the JSON in your password manager as well as the server.
- [ ] **Apple.** A developer account, an APNs key (`.p8`), its key ID and your team ID. Keep an offline copy of the `.p8`; Apple will not show it again (from general knowledge, not checked).
- [ ] **Google Play Console**, app `app.parley.messenger`. Create the upload keystore and keep it and its two passwords safe. Turn on Play App Signing. Fill in the data-safety form.
- [ ] **Monitoring.** Sentry (free plan first; Team is $26 a month past 5,000 errors). Grafana Cloud (free tier). Better Stack (free tier, for uptime and the status page). Set Sentry to scrub message text: Parley's messages are end-to-end encrypted, and nothing readable should leave a device.
- [ ] **GitHub.** Put the repository on GitHub. Keep production secrets in a GitHub Environment, and the runtime secrets in each VM's environment file.
- [ ] **Optional.** GIPHY key (`PARLEY_GIPHY_KEY`, for GIF search). A Google Maps key (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, set before the build). A translation service (`PARLEY_TRANSLATE_URL`). A place lookup (`PARLEY_GEOCODER_URL`; the default is OpenStreetMap's Nominatim, which asks for light use).
- [ ] **Generated keys.** Make the key-directory signing key (`PARLEY_KT_SIGNING_KEY`, command in the README) and the web push pair (`PARLEY_VAPID_PUBLIC`, `PARLEY_VAPID_PRIVATE`, and `PARLEY_VAPID_SUBJECT`). Store them in your password manager. The key-directory key must never change once browsers have seen it.
- [ ] **Operators.** Set `PARLEY_OPERATORS` to the usernames who review reported chats.

### Legal and policy (before public launch)

- [ ] **Grievance email.** Set `grievanceEmail` in `lib/legal.ts`. It is empty, and the grievance page says so until it is set. The grievance officer's name is set to Mahesh Ghori.
- [ ] **Counsel review.** Have a lawyer read the Terms, the Privacy policy, the Grievance page and the age wording (13 and over, as you specified) against India, Australia and the US, including the WhatsApp and Telegram import feature. Ask specifically whether India's rules require the data to be stored in India: the database and the VMs will be in Mumbai, but R2 cannot be pinned to India (section 3). The compliance notes are in the Project "Better" document `parley-compliance-and-import-2026-11-02.md`. They are notes for counsel, not legal advice.
- [ ] **Translations.** All 68 languages were machine-assisted. Have native speakers check them, or launch with English as the default and label the rest.
- [ ] **Rate limits and wording.** Sign-up, sign-in and recovery have limits (per address and per network, plus the bot check). If your public wording promises no caps, make it say these exist to stop abuse.
- [ ] **SIM binding: counsel.** India's Department of Telecommunications direction of 28 November 2025, as reported in PIB release PRID 2197146, asks messaging apps to stay tied to the SIM in the phone and to sign web and desktop sessions out at least every six hours. Ask counsel three things: whether Parley is a "major" app-based communication provider under it; the real compliance dates (as reported, the 90-day implementation window would have closed around late February 2026, so check whether it applies now); and what the order itself says. The order was not read: its link returned the press release. Notes: `claude/sim-binding-compliance-2026-11-06.md` in the Project "Better".
- [x] **SIM binding: phone number.** Decided 2026-11-07: sign-up from India (the browser's language region is IN) needs a phone number, and an Indian number ties the account to a SIM. Counsel to note: the region is the browser's own, so someone in India can enter a number from another country and skip the rule.
- [x] **SIM binding: web password sign-in.** Decided 2026-11-07: an account with an Indian number signs in to a browser only by a link from the Parley app on its phone (the QR re-link). Password sign-in, passkey sign-in and account recovery are refused in a browser for it (`browserSignInRefused`, `app/actions.ts`). The apps keep their own sign-in.
- [ ] **SIM binding: iPhone.** Decided 7 November 2026: keep the gap, and say so in the Privacy policy (section 2.8). Counsel should read that wording. Checked 2026-11-07: Apple has no public API that tells an ordinary app which SIM is in the phone. The carrier API (`CTSubscriber`) is for entitled carrier apps, and Apple's developer support says no public API detects a SIM swap or binds a SIM to an account. So the iPhone app has no SIM check. The only route is SMS verification to the registered number, which needs an SMS provider chosen and paid for. Decided: accept the gap for iPhone users. SMS verification stays the route if the gap is ever to be closed, and it would need a provider chosen and paid for.
- [x] **SIM binding: existing users.** Decided 2026-11-07: nobody is signed out by the update. The one-time migration in `lib/server/db.ts` starts every existing session's clock at the update. Sessions from a phone keep 90 days, since the old rows cannot tell a phone's browser from the app; sessions from a computer get six hours from the update. Counsel to confirm the phone-browser case. Tell users before release.
- [x] **SIM binding: missing SIM.** Decided 2026-11-07: a tied SIM may be out of the phone for one hour before the app covers itself (`SIM_GRACE_MS`, `components/parley/sim-gate.tsx`).

### Security and history

- [ ] **Test keys in git history.** The initial commit on the local branches (`2c8654a8`) includes test keys for the native-push tests: a Firebase service account JSON and an APNs `.p8`. They are not on `polish-pass` or `origin/main`. Tell the engineer whether they were ever real credentials. If they were, rotate them now.
- [ ] **Local `main` and the other branches still contain that commit.** Do not push them until you decide: rewrite history to remove it, or keep it and rotate the keys.
- [ ] **Old branches.** 45 other local branches (`main`, `next-security-upgrade`, `work/*`, and 37 `worktree-agent-*`) are not merged into `polish-pass`. Decide which to keep. Nothing has been deleted.

### Launch

- [ ] The engineer runs the checks in section 2.3 on one staging VM first.
- [ ] **Link sheet on phones.** A tap on an outside link asks "Are you sure you want to open this?" in a small popup first (components/parley/link-sheet.tsx). The popup shows the site's own icon. The server fetches it through `/site-icon` (app/site-icon and `siteIconFor` in lib/server/link-preview.ts): guarded like link previews, cached for a day, and off when the sender's Link previews setting is off. A look-alike link shows its warning and no icon. The Android plugin has no new method, so the native side is unchanged, but the web code changed, so the Android app needs the usual rebuild. No Android SDK was available when this was written, so that build has not been run. On an Android phone check: a chat link shows the popup; Open opens the browser sheet over Parley; Cancel closes it; a look-alike link shows the warning with Open anyway; a map link opens the maps app. On an iPhone check Open and Cancel, that a site with an icon shows it, and that a site without one shows the globe. The new question is machine-translated in every language; a native speaker should review it.
- [ ] **iPhone and iPad browser pane and layout (built on a Mac, never compiled here).** A link opened on the iPhone or iPad now shows in an in-app browser pane instead of Safari. The code is ios/App/App/ParleyBrowserPlugin.swift (a WKWebView placed over the pane's open space), registered in MainViewController.swift and added to ios/App/App.xcodeproj. The web side is components/parley/browser-pane.tsx and components/parley/chats-frame.tsx. No Mac or Xcode was available, so the Swift file has not been built. On a Mac: open ios/App in Xcode, build for an iPhone and an iPad simulator, and fix any compile error in ParleyBrowserPlugin.swift first. Then check on an iPad in landscape and portrait, and on an iPhone Duo (folded, open, and half-folded): a chat link shows the popup; Open slides the chat to the left over the list and brings the page in from the right, in 0.4 seconds on the same curve as the web side (the native slide is UIViewPropertyAnimator with UICubicTimingParameters, new in this change and not compiled); the close tile on the pane's start edge slides the page back (its panel glyph shows the chevron on hover or keyboard focus, and always on a touch screen, which has no hover; the chevron points right while the page is open, the way it folds on a click, and turns left as it closes, the way the page leaves, with a clear gap between the chevron and the line, and the line moves with the chevron, on the pane's 0.4-second curve; the owner should check on the iPad that the chevron reads as a control and turns as the page slides away; on a keyboard Esc does the same) and the chat slides back to the list, which keeps its width underneath, so its avatars never disappear; check that the chat's edge and the page's edge meet while they move, and that tapping the same link again while the page slides away brings it back; turning the device or folding and unfolding moves the page to fit. On an iPhone in portrait the page covers the chat. Check that a link to a phone number or an app store page leaves for the system, and that a page that opens a new window stays in the pane. The layout change: a window 744px wide and up that is 600px tall and up now shows the list beside the chat (it was 900px wide before). A desktop window in that size range changes too. Android is unchanged. The web cannot see an iPhone Duo's hinge: the pane works from the width and height of the window, so if the hinge crosses the page, the native side would need to read the fold (UIHingeInteraction or the reserved region), which is not done.
- [ ] **Android SIM check: build it.** The plugin (`android/app/src/main/java/app/parley/messenger/ParleySimPlugin.java`) has not been compiled: no Android SDK was available, and javac reported only the missing SDK symbols. Build the app, fix any error, and check whether Play asks for a declaration for `READ_PHONE_STATE`. If it does, make it.
- [ ] **Android SIM check: test on phones.** Use a dual-SIM phone with the account's number on SIM 2, an eSIM-only phone, and a phone with no SIM. Check: the SIM choice appears on sign-up with an Indian number; the cover appears when the tied SIM is removed, within a minute or on return to the app; an account with a non-Indian number is never covered; refusing phone access shows the allow screen, and allowing it clears the screen. None of this runs in the e2e suite (section 2.7).
- [ ] Merge `polish-pass` into `main` after you have reviewed it. Nothing is pushed yet.
- [ ] Deploy to production. Then run `npm run test:e2e` against the live address using a throwaway database. Make a group call and a call link across two networks.

## 2. Engineer: state of the code

### 2.1 What changed in this cleanup

- Removed the UPI payment feature (commit `fc196ebb`). Payments are not in this build.
- Fixed four end-to-end suites whose test code was failing (commit `7b18f37e`): `sfu-calls`, `sfu-layers`, `status` and `gifs-stickers`. Section 2.2 says whether they have run since.
- Removed `components/marketing/phone.tsx`, which nothing imported.
- Removed `fly.toml`, `Dockerfile` and `.dockerignore`. The app runs on VMs (section 3), not on Fly or in a container.
- Removed the four planning docs under `docs/`. The facts still needed are in this file.
- Renamed `deploy/oracle/` to `deploy/vm/`, and made the VM bootstrap use a managed database. It no longer installs PostgreSQL or the local backup scripts (`parley-backup`, `parley-restore`, `postgres-parley.conf`, `backup.env.example`). Database backups now belong to the managed service. **The deploy kit has not been run on a real VM.** Test it on staging first.
- Rewrote the README for engineers. The product feature prose was cut; the e2e suites are the behaviour spec.
- Removed dead code found by static analysis (commit `c606611c`): the `export` keyword from 139 names nothing imports, and 15 unused declarations. Six pieces were unwired. The second pass below resolved five; the sixth, `hasFreshUpdates`, was deleted on 2026-11-06 because nothing called it.
- Second pass (2026-11-06), on the same six:
  - `cleanPinChange` is now wired. It checks a pin change that arrives from another person's browser (`lib/pin-change.ts`), and `lib/pins.ts` calls it. Before, a malformed pin was accepted as it was.
  - `THUMB_PATTERN` became `trustedPictures` (`lib/picture-trust.ts`). A sealed message or update can name any address for its thumbnail or poster. The rule keeps only inline images (JPEG, PNG or WebP) as thumbnails, and inline images or this app's own media files as posters. Anything else is dropped, so a recipient's browser never fetches an address a contact chose. It applies wherever a message, an edit, a kept copy or a status is opened (`lib/e2e/flow.ts`). Its unit checks are `e2e/picture-trust.mjs`, run by `test:unit`.
  - `onRollback` and its rollback loop (`lib/server/pg.ts`) are removed. No listener was ever registered.
  - `CUSTOM_HUES` and `customWallpaperId` (`lib/look.ts`) are removed. The reader for legacy `custom:` wallpaper ids stays, so saved wallpapers still show.
  - `tesseract.js-core` is now a direct dependency, pinned to 7.0.0 in `package.json`, since the OCR code imports it.
  - The desktop alerts line and the other toasts rise above the chat's whole bottom dock, not only its message box. A message request's Accept sat under the alerts line's Allow button when browser alerts were undecided (`components/parley/ui.tsx`). The lift is re-measured when the dock changes.
  - Two e2e suites (`haptics-motion-offline`, `motion-photo`) grant notifications, as `run.mjs` does, so the alerts line stays out of their way. `haptics-motion-offline` also scrolls to a photo before waiting for it: photos load lazily, so one off screen never fetches.

### 2.2 Verification

| Check | Result |
| --- | --- |
| Static checks (7 November 2026, after the phone-label change) | `tsc --noEmit` exit 0; `npm run lint` (whole repository) exit 0; `e2e/i18n-coverage.mjs` all pass; `e2e/sim-binding-unit.mjs` 41 checks pass. |
| Production build (7 November 2026) | `npm run build` exit 0, run after the welcome-screen and phone-label changes (an incremental build over the existing `.next`, not a clean one). |
| Affected suites on that build (7 November 2026, server on port 3100, throwaway database) | `auth` (22 checks), `sim-session` (4), `linking` (13), `onboarding` (29), `passkeys` (7), `sign-in-limit` (8), `accounts` (28): all exit 0 with no FAIL lines. `welcome-launch`, new, 16 checks: all pass (section 2.8). `language`: 50 checks, all pass after its tagline checks were updated (section 2.8). Full `test:e2e` chain on this build (7 November 2026, server on port 3100, throwaway database): all 124 suites exit 0. The first run passed the 18 suites before `mesh-four` and stopped at `mesh-four`, at a 60-second wait in the four-person group call (`e2e/mesh-four.mjs`). That suite passed every check when rerun alone and again later in the run, so the timeout is recorded as unexplained, not fixed. Later, Postgres and the server stopped (around 14:33; the cause was not found). Seven suites that ran during the outage failed; they passed when rerun on a restarted server. |
| `tsc --noEmit` (typecheck) | Passes (exit 0), on the final code of 2026-11-06. |
| `npm run test:unit` | 39,108 checks pass, 0 fail, on the final code of 2026-11-06. Includes `e2e/picture-trust.mjs`. |
| `npm run lint` | 0 errors, 0 warnings (2026-11-06, after `hasFreshUpdates` was deleted). |
| e2e, 24 suites, one fresh build and throwaway database (2026-11-06) | All 24 exit 0 with no FAIL lines: `pin`, `message-requests`, `gifs-stickers`, `status-music`, `motion-photo`, `events`, `call-effects`, `history-sync`, `encrypt-location`, `photo-editor`, `composer`, `status`, `messages`, `group-tools`, `communities`, `chat-list`, `strict-mode`, `haptics-motion-offline`, `encrypt`, `encrypt-status`, `album`, `media-data`, `video`, `status-plus`. `message-requests` pushes to a stand-in FCM server, so the server needs `PARLEY_FCM_BASE_URL` and `PARLEY_FCM_SERVICE_ACCOUNT_FILE` (see its header). |
| `EXPLAIN ANALYZE` on the hot queries (messages, chat members, chats) | The plans use the indexes they should: `messages_rev` (partial), `messages_time` and `messages_id` for messages; the primary key and `chat_members_user` for chat members; the primary key for chats. No index was added. The local test database has too few rows to show production plans (section 2.3, item 9). |
| Production build (`npm run build`) | Passes (exit 0) on the final code of 2026-11-06. Earlier: from a clean `.next` after commit `30cb1589`. Before that commit it failed in Turbopack on the Sora font (declared with a weight array; Sora is a variable font, so it now uses `weight: "variable"`). Turbopack compiled in about 80 seconds here; the whole build took a few minutes. It also prints one warning about dynamic filesystem access in `lib/server/build-id.ts`. |
| e2e `sfu-calls`, `sfu-layers`, `status`, `gifs-stickers` against a fresh build and a throwaway database | Passed. `sfu-calls` and `status` passed on the first fresh run (`status` 41 of 41). `gifs-stickers` failed there on its GIPHY key check and `sfu-layers` on its window checks; both now pass on clean reruns after commits `4aa794f0` and `f6449455` (`sfu-layers` twice, 15 of 15). |
| Full `npm run test:e2e` chain (122 suites), 2026-11-06 | Passes, but not in one uninterrupted run. The chain stopped at each failure, so it ran in segments. Each failing suite was fixed and re-run alone, then the rest of the chain ran in order to ALL PASS (1,039 checks in the last segment, 0 failures). The fixes were in the tests, not the app: `i18n-chats` looked for Search as a header button, which moved into the More menu in `b15ade3a`; `i18n-notices` reloaded the group before the leave reached the server; `selection`, `parity` and `group-sender-keys` did not grant notifications, so the desktop alerts line covered their menus (section 6). The server needs the FCM variables (section 2.3, item 7) and these APNs variables: `PARLEY_APNS_BASE_URL=http://127.0.0.1:3298`, `PARLEY_APNS_KEY_FILE=e2e/fixtures/native-push/apns-test.p8`, `PARLEY_APNS_KEY_ID=TESTKEY123`, `PARLEY_APNS_TEAM_ID=TEAM123456`. `native-push` times out without them. Run the whole chain once, uninterrupted, on staging before launch. |
| iPad and iPhone browser pane (`/tmp` harness, not in the repo) | A production build and a browser at 1180×820 and 820×1180 (iPad) and 390×844 (iPhone), with the iPhone bridge faked in the page: the chat slides over the list (which keeps its width), the chat takes the left half, the page's place matches the pane's, a resize moves the page, close sends it back and the list returns. 46 checks pass. A re-tap of the same link during the slide away was checked separately (not in the 46). The Swift file is not compiled, and the iPhone Duo is not tested. |
| e2e `chat-list`, `self-chat`, `linking`, `messages` and `scam-warning` against the same build | Pass. The split breakpoint change touches only windows 744px wide and up that are 600px tall and up. `sfu-layers` (800×560) stays on the phone layout. |
| Send when online, Translate for drafts, Sounds in the app (7 November 2026, committed in `242eabe2`, then the photo-label fix below) | Build with `node scripts/i18n-json.mjs` then `npx next build`, or `npm run build` (which does both). `next build` alone leaves the language files stale, so new strings show as raw keys. `tsc --noEmit` exit 0. New suites: `e2e/send-when-online.mjs` 7 of 7, `e2e/translate-draft.mjs` 6 of 6, `e2e/app-sounds.mjs` 5 of 5. `e2e/forward-limits.mjs` rerun alone: all pass (its earlier chain failure was load, not the rule). Regression batch on that build: `scheduled-send`, `schedule`, `translate`, `settings`, `messages`, `composer`, `outbox`, `offline`, `haptics-motion-offline`, `meet`, `language`, `i18n-settings`, `i18n-chats`: all exit 0, no FAIL lines. `npm run test:e2e:a11y` (axe, WCAG 2.x A and AA): 6 of 6 screens pass after the profile-photo button's label was changed to start with its initials, since axe flagged `label-content-name-mismatch` on three screens. Hiding the initials did not clear it. `e2e/profile-photo.mjs` passes after its selectors moved to the new label. The axe script itself had a bug (a browser function used a Node constant), fixed. |
| `deploy/vm` scripts | Syntax-checked with `bash -n` only. Not run on a VM. |

### 2.3 Engineering work before launch

Ordered by risk.

1. **Test the deploy kit on one staging VM.** Run `deploy/vm/bootstrap.sh` (through `deploy.sh`) on an Akamai VM. Check the x86_64 Node install, Caddy and its certificate, the firewall rules, the `systemd` unit and `verify.sh`.
2. **Set up the two-VM split.** The `live` VM sets `PARLEY_LIVE_NODE=true`. The `web` VM sets `PARLEY_LIVE_URL` and the same `PARLEY_LIVE_SECRET`. Both set `REDIS_URL`, `DATABASE_URL` and `PARLEY_BLOB_STORE=r2`. The kit writes one environment file and one domain per VM. Decide how the `web` VM reaches the `live` VM: a second hostname through Caddy, or a private address. `lib/server/live.ts` uses `PARLEY_LIVE_URL` as a plain base address, so a private address should work; check it.
3. **TURN is not in the kit.** Install coturn on the `live` VM, with `use-auth-secret` set to `PARLEY_TURN_SECRET`. Open its port (3478) and a relay range in the firewall, and set `PARLEY_TURN_URLS`. Without it, calls fail on networks that block direct media.
4. **Connect to RDS over TLS.** Check that the `postgres` client connects with `sslmode=require` from the VM, and that the pool size (`PARLEY_DB_POOL`, 20 in the example) fits the instance's connection limit. Restore once from a point-in-time copy into a new instance, so you know the restore works before you need it.
5. **Run a 50-person mediasoup call on a `live` VM** before launch. The Akamai machine's media performance is untested.
6. **Run the full e2e chain** on staging, and fix what fails.
7. **All 12 test files that no npm script ran are now wired** (2026-11-06). Nine run in `test:e2e`: `ahead-chats`, `business`, `channels`, `doc-scanner`, `encrypt-reactions`, `safety-number`, `motion-photo`, `status-music` and `bump`. `cross-node` and `cross-node-signout` run in `test:e2e:two-servers`, and `group-scale` in `test:e2e:scale`. The two-server suites need two servers on ports 3000 and 3001 that share one database and one Redis (`REDIS_URL` set on both), with `PARLEY_URL_A` and `PARLEY_URL_B` pointing at them. `bump` failed at its listen step, because two phones close enough to hear each other pair at once: the second phone goes straight to its match card and never shows "Touch the phones together". The listen helper now accepts either state, and the checks after it confirm the pairing. It passed 15 of 15 on 2026-11-06.
8. **Replace libolm.** `@matrix-org/olm` 3.2.15 has three published weaknesses (CVE-2024-45191, CVE-2024-45192 and CVE-2024-45193), and its authors no longer maintain it. The plan is in the README's Limits section and in `lib/e2e/client.ts` and `lib/e2e/sender-keys.ts`: a small wasm binding of our own to vodozemac (version 0.11 or later, pinned). It reads libolm's pickles, so each browser converts what it holds once, with no lost messages. One-to-one chats move in the same change.
9. **Measure on Postgres.** The message-save timings in the README came from an earlier SQLite build. Measure on Postgres with realistic data: `EXPLAIN ANALYZE` on the chat list, history pages and sign-in.
10. **Run `knip` again before launch.** The dead-code pass (`c606611c`) ran it and acted on its findings (section 2.1). The code has changed since. The reachability check found no unused source files, apart from the files listed in 2.5, which are loaded by path.
11. **Set `PARLEY_KT_SIGNING_KEY`** in each `live` and `web` environment file, once, and keep it.
12. **Accessibility pass** with a screen reader and a keyboard on real phones. axe-core found no serious problems, which is the only check so far.
13. **Test a call across two networks**, and a call on a phone that switches from Wi-Fi to mobile data.
14. **Bump to share** is untested on real phones.
15. **iOS.** The iOS project has no signing team set, and its code has not been compiled. Build on a Mac. The browser pane (ParleyBrowserPlugin.swift, see section 1) is new and uncompiled too, and the Xcode project lists it by hand: a file added to the project must also appear in its target's Sources list. The Capacitor shell also needs the iOS scene-based lifecycle before Apple's next SDK requires it (reported by the research, not checked).
16. **SIM binding on a device.** Compile `ParleySimPlugin.java` and run the gate on a dual-SIM phone and an eSIM-only phone (section 1, Launch). The gate's logic is not run by any e2e suite. If the device checks find a problem, stub the native globals that `lib/native/plugin.ts` reads and cover the gate in a suite.
17. **New strings need native review.** The Send when online, Translate and Sounds in the app strings (in `thread`, `meet` and `settings`) were machine-written for all 67 non-English languages. A native speaker should check them before launch.

### 2.4 Architecture in brief

- **Web servers** are stateless. They serve pages and server actions, and each keeps the live stream for its own open tabs.
- **Postgres** holds accounts, chats, messages, statuses, call records and file records. Every write is a serializable transaction, retried on conflict (`lib/server/pg.ts`).
- **Redis** carries live events between servers (`lib/server/bus.ts`), so an event reaches a tab on any server.
- **The live node** runs calls, call links, live streams and bump pairing, in one process's memory. Web servers forward those requests to it (`lib/server/live.ts`). Calls do not fail over: if the live node stops, calls drop until it is back. Messages and chats keep working.
- **Files** are one object each in a blob store: the disk or R2 (`lib/server/blobs.ts`).
- **Call media** goes through the mediasoup server on the live node. It is encrypted per frame in the browser.
- **Scheduled messages and reminders** run on the server. A machine claims each one before sending, so it is sent once even with several machines.

### 2.5 Files kept on purpose

- `design/`: the full-size wallpaper masters, about 30 MB. They are the source for `public/wallpapers/`, which the app ships.
- `deploy/vm/`: the VM setup kit (section 3).
- `scripts/`: `i18n-json.mjs` (used by the build), `kt-merkle-check.mjs` (used by the unit tests), and `stickers.mjs` (the one-time sticker builder).
- `AGENTS.md`: written by `next dev`. Keep it.
- `lib/e2e/empty.ts`, `lib/media/video-worker.ts`, `public/call-frames.mjs`, `public/sw-core.js`, and `public/video-effects/wasm/vision_wasm_internal.js` look unused to a static import check. They are loaded by path: a build alias, a Worker, a service worker, or the vision library. They stay.
- `app/global-error.tsx`: a Next.js convention file.
- `lib/i18n/lang-check.ts`: a type-level check that every language has every key. `tsc` runs it, so it is live, not dead.

### 2.6 Local artifacts (not in git)

`data/` (about 2.8 GB of blobs and test media), `.next/` (the build) and `tsconfig.tsbuildinfo` are safe to delete. The app recreates them. `node_modules/` can stay.

### 2.7 SIM binding and session lifetimes

What the rule asks, as reported in PIB release PRID 2197146. The order itself was not read. A web or desktop session must sign out no later than six hours after it starts, and come back through a QR re-link from the app. The account stays linked to the SIM in the phone it was registered on. The reported timings are 90 days to implement and 120 days to report, and the rule covers "major" app-based communication providers. The options, the research and the open questions are in the Project "Better" note `claude/sim-binding-compliance-2026-11-06.md`.

How it is built:

- **Session lifetime.** `lib/session-policy.ts` holds the policy. A browser session lasts six hours; an app session keeps its 90 days. The kind is set when the session is made, from the user agent. The Android and iOS shells append ` ParleyApp` (`capacitor.config.ts`).
- **Enforced on each request.** `lookupSession` (`lib/server/accounts.ts`) removes an expired session. `proxy.ts` sends an expired browser to `/welcome?ended=1`, and the sign-in screen says why. A session removed another way, such as a sign-out elsewhere, goes to `/welcome` with no note, as before. The e2e suites wait for that address, so the two are kept apart.
- **Tie to a SIM.** `sessions.sim` and `sessions.kind` are added in `lib/server/db.ts`. Legacy rows get kind `web`, so existing sessions take the six-hour limit. Sign-up can carry the SIM the number is on. `simBinding()` and `bindSim()` (`app/actions.ts`) read and set it. The tie is made once; `bindSimToSession` does nothing if a SIM is already set.
- **Android check.** `ParleySimPlugin.java` asks for READ_PHONE_STATE, lists the active subscriptions with `SubscriptionManager`, uses the subscription id as the identity, and flags an eSIM from Android 9. It is registered in `MainActivity.java`, and the permission is in the manifest.
- **The gate.** `components/parley/sim-gate.tsx`, mounted in `app/(app)/layout.tsx` outside the app lock. It checks when the app opens, every 60 seconds, and when the app comes back to the front. If the tied SIM is not reported, the app works for one hour (`SIM_GRACE_MS`, `simGraceOver`) from the first look that found it missing; after that an inert dialog covers the app, so nothing under it takes a click. The first look is kept in `localStorage` under `parley.simMissingSince`, so restarting the app does not start the hour again, and if storage is refused the app keeps it in memory for as long as it runs. A SIM that is reported again clears it. A browser, an iPhone, and an app whose plugin cannot list SIMs have nothing to check, so nothing is drawn over them. A failed check leaves the cover as it was.
- **Sign-up.** For a browser whose language region is IN (`browserRegion`), the phone number is required (`problemOf` in `components/parley/auth-screen.tsx`, message `auth.phoneRequired`). Its label and hint read `auth.field.phoneIndia` and `auth.field.phoneHintIndia`, without "optional". The two are read after the first paint (`useSyncExternalStore` with a server value of no), so the server and the page agree. For an Indian number in the Android app, the form also shows the phone's SIMs as a choice (`SimOptions`).
- **Browser sign-in for Indian accounts.** `needsAppLink` (`lib/session-policy.ts`) refuses password sign-in, passkey sign-in and account recovery in a browser when the stored number is Indian (`browserSignInRefused`, `app/actions.ts`). The message is `auth.linkFromApp`: link from the Parley app on the phone. The Parley app keeps its password sign-in, since its SIM is checked where it is in the phone.
- **Existing sessions.** The one-time migration in `lib/server/db.ts` (recorded in `once_marks` as `session-lifetimes`) gives sessions from a phone (device ending in " on Android", " on iPhone" or " on iPad") the kind `app`, which keeps 90 days, and resets every session's `created_at` to the update, so nobody is signed out by it. The old rows cannot tell a phone's browser from the app, so a phone's browser session also keeps 90 days. Counsel should see that case (section 1).
- **Policy helpers.** `isIndianMobile` (a stored number of 91 and ten digits from 6 to 9), `simReported`, and `validSimId` are in `lib/session-policy.ts`.

Verification (7 November 2026):

- `e2e/sim-binding-unit.mjs`: 41 checks, all passing, run directly (`node e2e/sim-binding-unit.mjs`). It is also part of `test:unit`. It uses the real `storedFromTyped`, so the typed forms are checked against what the server stores. It covers the grace period, the browser sign-in rule and the phone rule.
- `e2e/sim-session.mjs`: 4 checks, all passing. It ages sessions in the database. A browser at seven hours is signed out, with the reason shown. A browser at five hours stays in. The app at seven hours stays in.
- `npm run test:e2e` (the full chain) and the lint run are in the table in 2.2.
- `tsc --noEmit`, `npm run lint` (the whole repository) and the production build pass on 7 November. `npm run test:unit` (39,108 checks) last passed on 6 November and was not re-run after these changes.
- The new strings are in `lib/i18n/ns/auth.ts` and in every language file. `e2e/i18n-coverage.mjs` passes. The translations are machine-assisted and need a native reviewer.

Not verified, and known gaps:

- The Android plugin is not compiled and has not run on a phone (item 16 in 2.3).
- The gate's logic has no e2e test. Only the policy is unit-tested.
- The iPhone has no SIM check, because Apple has no public API for it.
- Incoming-call screens are rendered outside the gate, so a call can still ring while the cover is up. Check this on a device.
- An Indian account cannot sign in to a browser with its password or a passkey, so a person with no Parley app and no way to reach one cannot sign in from a browser (section 1).
- Whether changing the phone number later in settings re-applies the phone and SIM rules has not been checked.
- The phone-number rule uses the browser's language region, which the person can change, so it is a guard, not proof of residence (section 1).
- An existing install gets the six-hour limit until it updates to the build that adds the `ParleyApp` mark.

### 2.8 Welcome screen, first-run setup and launch animation

`components/parley/auth-screen.tsx` is the first screen of the app: the sign-in and create-account choice. It is not shown while an account is being added or a password recovered.

- **Launch.** A cover holds the Parley mark alone in the middle of the screen for 480 ms (`LAUNCH_MS`). The cover is `fixed inset-0 z-50` and sits outside `main`, so nothing under it can be clicked. The mark then glides to its place above the name (a shared `layoutId`, `parley-launch-mark`). The form rises as the cover lifts, and the name follows `TEXT_DELAY` (0.3 s) after the settle, once the mark has landed, so no text sits under the moving mark. The first screen is the mark and the name, and nothing else: the tagline and the three lines were removed on 7 November, and the sign-in screen's brand block has no tagline either. The screen sets `MotionConfig reducedMotion="user"`, so a person who has asked for less motion gets no glide.
- **Native splash.** Android: `android/app/src/main/res/drawable/splash.xml` (background `@color/splash_background`, #F5F1E8, and #141311 in `values-night`) with the mark in `splash_mark.xml`, set through `AppTheme.NoActionBarLaunch`. The Capacitor default splash images were removed. iOS: `ios/App/App/Assets.xcassets/Splash.imageset` has light and dark images at 2732 px. The boot screen (`components/parley/boot-shell.tsx`) draws the mark at 96 px in the same place as the native splash, so the hand-off does not jump.
- **Layout.** At every width the mark and the name sit at the top, centred, with the form below them in one 400 px column (7 November evening, on the owner's request: no side-by-side split on a computer).
- **Copy.** The phone label and hint and the Indian sign-in lines are in every language file (`auth.field.phoneIndia`, `auth.field.phoneHintIndia`, `auth.phoneRequired`, `auth.linkFromApp`). `auth.intro.*` and the setup's subtitles, stepper labels and `setup.done.text` were removed from all 67 language files and the English. `auth.welcome.tagline` stays: the page description reads it. The phone label and hint were derived from the existing translations by removing the "(optional)" note and the "Optional." sentence. Thai and Urdu were fixed by hand. All of it is machine-written and needs a native reviewer.
- **All set.** The first-run setup (`components/parley/setup.tsx`) ends on a short beat instead of a jump: the last screen's button (Finish, or Open chats on a first run) shows the Parley mark with a check on it and "You’re all set, {name}.". The beat goes on to Chats by itself after 1.8 s (`DONE_MS`), and the footer's Open chats goes at once. Its heading takes focus, and it has no Back or Skip. A Settings replay still ends on Help, as before. The string is `setup.done.title`, in all 67 languages (machine-written).
- **Setup layout (7 November, redesign).** Each screen asks one thing, and its title is all the text it has: no subtitles. The header has a Back arrow from the second screen, a progress indicator (`Progress` in `setup.tsx`: a `progressbar` whose value text reads "Step n of 3"; on a phone, three dots with the current screen as a pill, and on a computer, three bars), and one text button on the right: "Skip setup" on the name screen, "Skip" on chats, and "Not now" while the browser is asked for alerts. The header's side slots are the same width, 80 px, so the bar is centred. The footer is one full-width 52 px button. On a computer the card is 480 px wide, and its height fits its content up to 720 px. The chats screen leaves out the import panel's explanatory line (`ImportPanel` takes `explain`; Settings keeps it). On the alerts screen the three switches stay. The on-state reads "Alerts are on", and adds a line only when the app is closed and alerts can't reach it, with a try-again button where that helps.
- **Desktop photograph (removed, 7 November evening, on the owner's request).** The welcome has no photograph on a wide screen now: the mark and the name sit at the left, beside the form. `public/marketing/people/hero-laughing-phone.jpg` is no longer used by the welcome.
- **Privacy page.** `app/privacy/page.tsx` has a "Phone numbers and SIM" section. It states the one-hour grace on Android, the browser sign-in rule with its six-hour session, and that iPhone has no SIM check. Counsel should read that wording.

Verification (7 November 2026):

- `e2e/welcome-launch.mjs`: 16 checks, all passing. It covers the cover and its exit, the first screen (the mark and the name, with no copy under them), a phone with no sideways scroll and no photograph, the wide-screen split with the photograph in the left column and loaded, the Indian sign-up rule and the Indian browser sign-in rule. It writes screenshots to `OUT`. The phone and desktop screenshots were looked at. The first desktop shot was taken during the cover, so the suite now waits for the cover to clear before it measures or captures.
- `e2e/onboarding.mjs`: 29 checks, all passing. Three are new: the all-set beat shows with the name, it has no Back or Skip, and it goes on to Chats. The beat's screenshots are taken after it has settled (the first run captured it mid-entrance, so the suite now waits a second before each one). The beat was looked at on desktop and phone, and is centred in the screen body.
- `e2e/import-chats.mjs`: 23 checks, all passing. The Settings import page keeps its explanatory line; the setup leaves it out.
- `e2e/auth.mjs`: 22 checks, all passing.
- `e2e/sim-session.mjs`: 5 checks, all passing (6 of 6 runs after the session fix, section 2.8). Its seven-hour browser check had been failing about half the time, depending on what the signing-up tab sent once its session had run out. It now keeps that tab open, ages the session, checks the row survives a request from the tab, then opens a new page.
- `e2e/onboarding.mjs` 29, `e2e/auth.mjs` 22, `e2e/linking.mjs` 13, `e2e/accounts.mjs` 28, `e2e/import-chats.mjs` 23, `e2e/passkeys.mjs` 7, `e2e/sign-in-limit.mjs` 8, `e2e/i18n-all.mjs` 68 languages: all pass on this build. `e2e/i18n-coverage.mjs` passes for 67 languages.
- `e2e/language.mjs`: 50 checks, all passing. Three checks were broken by the 7 November redesign and were not caught by its verification list: they waited for the intro tagline, which was removed, in Hindi and Arabic on the first screen, and again after the Arabic reload. They now wait for the sign-in tab in that language, which is on the first screen in both states.
- All four on the final build, after the redesign (the header's side slots and the no-wrap Skip label were the last changes). `tsc --noEmit`, `eslint` on the changed files, `e2e/i18n-coverage.mjs` (all 67 languages), and the production build pass.

Not verified:

- The Android build has not been run, and the native splash has not been seen on a phone. The iOS splash has not been seen on a device.
- The glide was checked from a screen recording on 7 November (frames at 10 per second): the mark moves up over about 0.3 s, and the text no longer overlaps it. No person has watched it on a device. The 480 ms hold is a design choice, not a measured cold start. The all-set beat's entrance has not been watched on a device either. On a computer the welcome is one centred column: the mark, the name, then the form (7 November evening).
- Session note, fixed (7 November 2026, decided by the engineer on the owner's "your choice"). A browser whose six hours run out while a tab is open keeps the sign-in note. Three changes: `lookupSession(token, { remove })` removes a run-out session only for a document request (the proxy passes `remove: document`), so a tab's own requests leave the row; `settleActive` keeps the cookie of a run-out session when no other account is here, because the open page's stream check calls it (`activeAccount`) and it used to clear the cookie (`POST /setup` was the trace); and the device list and the sign-in alert ignore run-out sessions, which `createSession` also clears on the next sign-in. `e2e/sim-session.mjs` now keeps the signing-up tab open, checks that a request from it leaves the row, then checks the note. It passed 6 of 6 runs; before the fix it failed about half of them. The sign-out itself still happens.

## 3. Hosting

Recommendation for launch, decided on 4 November 2026. Prices are list prices in USD, excluding tax, as seen on the vendors' pages that day. Where a price could not be confirmed, the table says so.

| Piece | Choice | Launch, per month | Why | Not verified |
| --- | --- | --- | --- | --- |
| Web and live VMs | Akamai (Linode) Dedicated 4 vCPU / 8 GB, two VMs, Mumbai | about $172 | Dedicated CPU. Mumbai and Sydney regions. The lowest overage among the priced providers with an India region ($5 per TB, against $10 for Vultr and DigitalOcean). Better support evidence than the others priced. | Mumbai price and capacity. Media performance under calls. |
| Postgres | AWS RDS for PostgreSQL, Mumbai, Multi-AZ `db.m7g.large` | about $356 | Managed backups and point-in-time restore. The only managed option priced with a Mumbai region and a restore history. Supabase is about $180 plus fees and had 10 incidents in April and May 2026. Neon and Aiven have no Mumbai region. | Single-AZ is about $182, with no failover. |
| Redis | Upstash Fixed 1 GB, Mumbai, TLS | about $20 | Needed as soon as two web servers run. | Pub/Sub billing is not documented. Prod Pack is about $200 more. Load test first. |
| Files | Cloudflare R2 | about $15 at 1 TB | No egress charge. Files are encrypted before upload, so R2 only stores ciphertext. | R2 cannot pin data to India or Australia. |
| DNS and bot check | Cloudflare Free and Turnstile | $0 | Turnstile has no request cap. | The proxy stays off (below). |
| Calls relay (TURN) | coturn on the `live` VM | $0 extra | Works with the existing `PARLEY_TURN_SECRET` setting, with no code change. Its traffic counts against the VM's transfer pool. | Cloudflare Realtime TURN is cheaper at scale, but needs code to issue its credentials. |
| Email | None | $0 | The app sends no email. Sign-in alerts go by push, and recovery uses recovery and authenticator codes. | |
| Push | FCM (Android), APNs (iPhone), web push with VAPID | $0 | Free. | Background pushes on iPhone are not guaranteed. Send visible alerts only. |
| Errors, logs, uptime | Sentry (free, then Team $26), Grafana Cloud free tier, Better Stack free tier | $0 to $26 | Covers launch. | |
| Repository and CI | GitHub, Actions free tier | $0 | 2,000 minutes a month. | GitHub had three Actions incidents in August 2026 (reported). |

**Launch total: about $563 a month, or about $589 with Sentry Team.** The domain is extra.

**Why the proxy is off.** Cloudflare's proxy would sit in front of every request, including media uploads and the live stream. The research agent read Cloudflare's service terms as barring video and large-file delivery through the proxy on non-Enterprise plans. Calls need direct UDP to the `live` VM anyway. Check the current terms before turning the proxy on. It would also need a fallback origin, given Cloudflare's 2025 and 2026 outages.

**Why these providers.** Hetzner has no India or Australia region. Fly.io charges $120 per TB to India. AWS, Azure and GCP for the VMs cost roughly seven to nine times Akamai at 100 TB, mostly in egress. Oracle's free tier has capacity errors and reclaims, and its limits were cut in June 2026 (sources disagree on the new figures). Vultr is a valid fallback at about $48 a month for the same VM, with weaker support evidence. Railway and Render have no UDP for calls.

**Scale, roughly (20 times launch, about one million accounts).** Ten VMs for about $1,100 a month at 100 TB out. Postgres near $880. R2 near $450. Upstash $400 to $4,000 depending on command volume, which is why it needs measuring. TURN near $950 on Cloudflare Realtime, or the coturn VMs. Monitoring $100 to $250. Egress is the cost driver to watch. Do not commit to these numbers until the load tests in section 2.3 have run.

**Known limits of this setup.**
- The `live` VM is a single point for calls. There is no failover.
- The `web` VM is a single point for pages until a second one is added.
- The database connection crosses from Akamai to AWS over the public internet, protected by TLS and the security group. Both are in Mumbai, so latency should be low; measure it.
- Akamai's Mumbai price and capacity were not confirmed. Check them in the console before you commit.

## 4. Scale notes

From the earlier scaling doc, kept because the numbers and the order of work are still the plan.

**Done:** media bytes are in a blob store, not Postgres (`lib/server/blobs.ts`). R2 works as the blob store, with create-only writes. Realtime and sign-out work across processes through Redis. A cross-process sign-out reached an open tab on the other process in 3.5 s (measured on two local processes, 17 October 2026).

**Measured on one process (2 vCPU, 8 GB, client on the same machine):**

| Open streams | Opened | Errors | Hello p50 / p95 | Alive p50 / p95 / p99 |
| --- | --- | --- | --- | --- |
| 500 | 500 | 0 | 387 / 459 ms | 1,169 / 1,270 / 1,277 ms |
| 1,000 | 1,000 | 0 | 346 / 506 ms | 1,033 / 1,750 / 1,774 ms |
| 1,999 | 1,999 | 0 | 288 / 426 ms | 1,817 / 2,377 / 2,520 ms |

Every alive check returned 204. A connected phone costs about 45 KB of server memory. These are relative figures from a shared test box, not the capacity of a production machine.

**Next, in order:**

1. R2 for files. Done in code. Still open: copy existing files to R2 (there is no copy tool; the startup move only moves old database rows), and confirm the create-only write against the live bucket.
2. A managed Postgres with a connection pooler, so many processes share a few connections. RDS (section 3) is the choice; add a pooler if connection counts need it.
3. Measure before going further. Staging measurements are missing for sign-in rate, delivery latency, media reads, calls at scale and multi-machine load.
4. Realtime across machines. Done for events, presence and sign-out. A WebSocket gateway is an option if connection counts need it. Keep server-sent events as the fallback.
5. Push for idle phones. A phone that isn't open doesn't need a live connection. Send a push and let the app fetch what it missed.
6. Calls on a media service. Move calls to a managed SFU (LiveKit Cloud, or Cloudflare Realtime at $0.05 per GB after 1 TB free) or to a separate mediasoup fleet. Keep the end-to-end encryption: the server never holds the keys.
7. Batch writes (read receipts, presence) and, when one database is no longer enough, shard users by user id.

**Stages** (move when you measure the trigger, not on a date):

| Stage | Trigger | What changes |
| --- | --- | --- |
| 0 | Now | Two VMs, managed Postgres, Redis, R2 (section 3). |
| 1 | CPU above about 70% at peak for a week, or memory above 80%, or connections near the limit | A third web VM; Redis and Postgres sized up. |
| 2 | Concurrent calls outgrow the live VM | Calls on a managed SFU, or dedicated call servers. |
| 3 | About a million registered accounts | Several web VMs behind a load balancer; sharded Postgres; push for closed phones; the proxy reconsidered with the terms checked. |

Calls are the expensive part at scale: managed SFUs charge by participant-minute or by bandwidth. For example, 100,000 daily users on 10 minutes of calls each is about 30 million participant-minutes a month. Price it from measurements before choosing.

## 5. Environment reference

The README's Configuration section lists every variable, its default and what it does. The build-time variables are marked *Build*.

## 6. Open decisions

- Keep or delete the 45 other local branches.
- Rewrite history to remove the test-key commit, or rotate the keys and keep it.
- Single-AZ or Multi-AZ for RDS at launch.
- Whether to buy Upstash's Prod Pack.
- coturn on the `live` VM, or Cloudflare Realtime TURN (needs code).
- Whether the Cloudflare proxy is worth its terms and fallback costs, or stays off.
- Whether data must stay in India (counsel), given R2 cannot be pinned there.
- Keep the sign-up and sign-in limits as they are, or relax them.
- Whether `design/` (30 MB of masters) stays in the repository.
- SIM binding: is Parley a "major" app-based communication provider under the rule, and what are the real dates (counsel, section 1).
- SIM binding: the iPhone gap is decided (kept, and stated in the Privacy policy; section 1). The phone-number rule and the browser sign-in rule are decided too (section 1). Still open for counsel: whether the direction applies, and the 90-day clock.
- Decided 2026-11-06: `hasFreshUpdates` (`lib/status.ts`, the Updates-tab dot that was never shown) is deleted. Nothing called it.
- Lazy-load the photo viewer and the sticker panel: not done. The photo editor's lazy load saved about 17 KB of the chat thread's 1,056 KB. Both of these open on tap, so a lazy load needs a preload on press, or they stay static.
- Check Postgres query plans on production-sized data. The hot queries use the right indexes on the local database (section 2.2), but it has too few rows to show what production will do.
- The desktop alerts line (`components/parley/alerts-notice.tsx`) sits above the composer and covers the bottom right while browser alerts are undecided. It covers context menus there. The e2e suites grant notifications to avoid it. Decided 2026-11-06: keep it where it is. The overlap that covered a request panel's Accept button is fixed by lifting it above the bottom bars (`components/parley/ui.tsx`, `LIFTED_BARS`), so it needs no move. Its overlap with the message menu is not fixed: on a desktop with alerts undecided, the menu's lower items (Edit, Message info) sit under the line until it is dismissed. Three suites did not grant notifications and failed on it (`selection`, `parity`, `group-sender-keys`); they do now. A product owner should decide whether menus should rise above the line.
- Send when online waits for the recipient to come online, not for the sender's own connection. If the product meant the sender's, change `releaseWhenOnline` and `releaseIfSomeoneOnline` in `lib/server/scheduled.ts`, and the copy in `components/parley/schedule.tsx`.
- Translate for drafts runs only on the device (the browser's Translator, or ML Kit on Android). There is no server fallback, on purpose, so the words never leave the device. A device with no translator is told so.
- The `close` interface sound is defined in `components/parley/tones.ts` but never played. Delete it, or play it when a sheet closes.

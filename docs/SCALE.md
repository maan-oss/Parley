# Scaling Parley

What it takes to serve about 1 million accounts without slow screens, dropped messages or blocked sign-ins. Each step
says what it fixes, what it costs, and whether it is done, so the list doubles as the order of work.

## Where things stand

Parley runs as one or more Node processes. Without `REDIS_URL` each process is on its own: realtime events, presence and
sign-out reach only the tabs on that process. With `REDIS_URL` set, they reach tabs on every process, through a Redis
channel per process (`lib/server/bus.ts`). Each process still holds its own open streams, so an event is delivered by the
process the tab is connected to.

Two things are still held by one process whatever the setting: calls (mediasoup, `lib/server/calls.ts`) and the bump
pairing (`lib/server/bump.ts`). Everything else is in Postgres. Media files go to a disk or to Cloudflare R2, chosen by
`PARLEY_BLOB_STORE`.

The Fly deployment is still one machine with a volume. Redis and R2 are not switched on there yet.

## Done

**Media bytes out of Postgres (`lib/server/blobs.ts`).** Photos, voice notes, documents and video used to be rows of
`bytea` in the database. The database now keeps the metadata, and each file is one object in the blob store. This keeps
the tables that every message, read and sign-in depends on small, so backups, vacuums and index scans stay fast as media
grows. Writes are atomic.

**R2 as a blob store (`lib/server/blobs.ts`).** `PARLEY_BLOB_STORE=r2` keeps each file as one object in a bucket, so any
number of machines can share it without a volume. A new file is written with a create-only request (`IfNoneMatch: "*"`),
so a second write to the same key can't overwrite the first. The two local production-mode servers run on R2.

**Realtime and sign-out across processes (`lib/server/bus.ts`, `lib/server/accounts.ts`).** Each process subscribes to
its own Redis channel, and an event for a person goes to the channels of the processes that hold their tabs. Signing out
other devices closes their streams on every process. Session checks are cached for 60 seconds, so if the sign-out signal
is lost, the stream's heartbeat closes the stream within about a minute.

Checked on 17 October 2026, with the results below:

| Check | Result |
| --- | --- |
| Cross-node sign-out: two servers, one Postgres, one Redis, Ada signs out her other devices on server A | Passed in three runs. Her open tab on server B left the app without a reload, 3.5 s after the sign-out was confirmed (two timed runs: 3,520 ms and 3,507 ms). |
| Realtime suites on one server (messages, groups, events, self-chat devices, privacy, calls screen, group call, SFU calls, history reconnect, silent drop, admin delete, join approval, strangers, status) | 14 suites, 242 checks, all passed. |
| Media suites on one server (big file, stale upload, video, audio, album, profile photo, encryption, drafts, status, zip export) | Nine of ten passed in the run. The 99-photo album failed in that run, and passed when re-run on its own. |

## Measured

Load test on one server, opening live streams from separate people (`load-test-multi.mjs`, one session per stream):

| Open streams | Opened | Errors | Hello p50 / p95 | Alive checks, all fired at once: total | Alive p50 / p95 / p99 |
| --- | --- | --- | --- | --- | --- |
| 500 | 500 | 0 | 387 / 459 ms | 1.3 s | 1,169 / 1,270 / 1,277 ms |
| 1,000 | 1,000 | 0 | 346 / 506 ms | 2.0 s | 1,033 / 1,750 / 1,774 ms |
| 1,999 | 1,999 | 0 | 288 / 426 ms | 2.9 s | 1,817 / 2,377 / 2,520 ms |

Every alive check returned 204.

What these numbers mean:

- The machine is a 2-vCPU, 8 GB sandbox, and the load client ran on the same machine as the server, so they competed for
  CPU. Read these as relative figures, not as the capacity of one production machine.
- The alive round is a burst: 1,999 requests fired at once. Steady-state latency on a phone network will be lower.
- Memory: about 45 KB per open stream at the largest run. The smaller runs read higher (115 to 129 KB), because heap
  growth during warm-up sits in their baseline. At 45 KB, 100,000 open streams need about 4.5 GB for the streams alone.
- Not measured yet: sign-in rate, message delivery latency under load, media read throughput, calls at scale, and load
  across more than one machine.

## Next, in order

**1. R2 for files.** Done in code, and running on the two local servers. Still open:
- Copy the existing files from the volume to R2. There is no copy tool yet. The startup move (`moveLegacyMedia`) only
  moves old database rows into the blob store.
- Set `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` on Fly, then switch `fly.toml` to
  `PARLEY_BLOB_STORE=r2`. This needs your permission.
- Confirm the create-only write against the live bucket before relying on it. The `r2-probe` script in the scratchpad
  was written for that check, and it was not re-run in this pass.
- Price, as researched: $0.015 per GB-month beyond 10 GB, $4.50 per million writes, $0.36 per million reads, and no
  charge for downloads. Check before buying.

**2. A managed Postgres with a connection pooler.** Not started. Keep the database off the app machine, behind PgBouncer
or the Supabase pooler, so many app processes share a few connections. Size the compute for the working set. Check the
query plans of the hot paths (the chat list, history pages, sign-in) with `EXPLAIN ANALYZE` on a copy of real-sized data.

**3. Measure before going further.** Started. Streams and alive checks are measured on one process (above). Still to
measure on a staging machine, with the load client on separate hardware: sign-in rate, message delivery latency through
the stream, media reads, and realtime across two or more machines under load.

**4. Realtime across machines.** Largely done for events, presence and sign-out, over Redis pub/sub, and tested across two
processes. Still open:
- The transport is server-sent events. A WebSocket gateway built on uWebSockets.js is the option if connection counts
  need it. Published figures put it at about 5 KB per idle connection, against about 52 KB for Socket.io. Those are not
  measured here. Keep server-sent events as the fallback.
- Calls and the bump pairing still need shared state before they can run on more than one machine.

**5. Push first for idle phones.** A phone that isn't open doesn't need a live connection. Send a push notification and let
the app fetch what it missed. The measurement above makes the case: a connected phone costs about 45 KB of server memory,
and step 5 removes most of those connections.

**6. Calls on a media service.** mediasoup runs in the same process, so calls share the machine with everything else and
can't spread across machines. Move calls to a managed SFU (LiveKit Cloud, or Cloudflare Realtime at $0.05 per GB after
1 TB free) or to a separate mediasoup fleet. Keep the end-to-end encryption as it is: the server never holds the keys.

**7. Batching and partitioning.** Batch writes (for example read receipts and presence) into periodic flushes. When one
database is no longer enough, split users across shards by user id, with a lookup that says which shard holds each account.

## What this does to users

- Step 1: copy the files to R2 first, then switch the setting. Users see no difference once the copy is complete.
- Step 2: moving the database needs a short planned cutover. Plan it for a quiet hour.
- Step 4: signing out a device now reaches the other devices within seconds, across processes (3.5 s measured on two local
  processes). The app must still reconnect cleanly when the network changes. Test on a phone switching between Wi-Fi and
  mobile data.
- Step 6: calls move to a different host. Test a call across two networks before switching.

## How to re-run the checks

- Cross-node sign-out: `e2e/cross-node-signout.mjs`. Start two servers on the same database and the same `REDIS_URL`,
  then set `PARLEY_URL_A` and `PARLEY_URL_B`. Each run creates one new test account.
- Load: `load-test-multi.mjs` takes a base URL, a file with one session token per line (one account each), the server's
  process id, a stream count and a label. It prints one line of JSON.

## Not in this document

Costs for a full million-user setup and a hosting choice depend on step 3. They stay out until the staging measurements
exist.

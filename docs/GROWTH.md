# Growing Parley: what it needs, and when to spend

Parley can be built to hold a million people, but not on free hosting. This doc sets out what each step costs and what
should trigger it. The trigger is a load you measure, not a date. The free VM in `docs/FREE-HOSTING.md` is the first
stage, not a dead end.

## Bot protection (free, in place)

| Check | Where | Limit |
| --- | --- | --- |
| Opening accounts | `signUp` in `app/actions.ts` | 20 per address per hour, and 80 per network per hour (an IPv4 /24) |
| Sign-in, per username | `signIn` | 10 tries per 15 minutes (as before) |
| Sign-in, per network | `signIn` | 300 tries per 15 minutes, across all usernames |
| Account recovery | `recoverAccount` | Per username (as before), and the per-network limit |
| Bot check (Cloudflare Turnstile) | `lib/server/turnstile.ts` | Off until two keys are set |

- Limits are kept in the database, so every server counts together. Sign-up used to count in memory, per server, which
  does not hold across several servers.
- With the bot check on, sign-up is refused if the check fails or Cloudflare can't be reached. Sign-in and recovery are
  refused only when the check fails. If Cloudflare can't be reached, those still get their limits.
- A request from this machine (a loopback address, or no address at all, as local tests send) is not counted against
  the network limits. In production every request goes through Caddy, which sets `X-Forwarded-For` to the visitor's
  address. If the proxy stopped sending it, every visitor would look like this machine and none of the limits would
  apply. Check this after any change to the proxy.
- The numbers are set with `PARLEY_LIMIT_SIGNUP_PER_ADDRESS_HOUR`, `PARLEY_LIMIT_SIGNUP_PER_NETWORK_HOUR` and
  `PARLEY_LIMIT_SIGNIN_PER_NETWORK_15MIN` (see `deploy/oracle/parley.env.example`).
- The limits are per address and per network, so people on a shared connection, such as a phone network, can all sit
  behind one address. The defaults are set above a household's need. The bot check does most of the work.
- Behind Cloudflare's proxy, the visitor's address comes from `CF-Connecting-IP`, and Caddy reads it only from Cloudflare's
  published ranges (`deploy/oracle/Caddyfile.template`). Without that, every visitor would share Cloudflare's addresses and
  the sign-up limits would lock everyone out. Bot Fight Mode is off at first, because it can challenge the app's own
  traffic (`docs/FREE-HOSTING.md`, "Cloudflare in front").

Not in place yet:

- **Message limits per account.** A bot with an account can send messages as fast as the server accepts them.
- **Detecting datacenter and proxy addresses.** Residential proxies get past address limits. The bot check raises their cost.
- **Phone verification.** It costs money for each text, so it is left out of the free plan.
- **Play Integrity for the Android app.**

Turnstile's free plan has no request cap ("Unlimited challenges" on [Cloudflare's plans page](https://developers.cloudflare.com/turnstile/plans/)).
The free plan allows 20 widgets, with 10 hostnames per widget.

## Stages

| Stage | When to move | What changes | Cost a month |
| --- | --- | --- | --- |
| 0 | Now | One VM, with Postgres on the VM | $0 |
| 1 | The VM's CPU stays above about 70% at peak for a week, or memory above about 80%, or live connections near the limit you measure | Postgres on a managed service, or a second VM. Redis (`REDIS_URL`) so two web servers can run | Supabase Pro is $25, with a Micro compute add-on at $10 ([pricing](https://supabase.com/pricing)). A second VM: the existing doc estimates about €35 for a Hetzner CPX32, which I did not recheck |
| 2 | Concurrent calls outgrow the call server | Calls on LiveKit Cloud, on Cloudflare Realtime (SFU and TURN, one rate), or on dedicated call servers | LiveKit Ship is $50 a month, then $0.0005 per participant-minute after 150,000 minutes, and $0.12 per GB after 250 GB ([pricing](https://livekit.com/pricing)). Cloudflare Realtime charges $0.05 per GB after 1,000 GB, with no monthly fee or per-minute charge listed ([pricing](https://developers.cloudflare.com/realtime/sfu/pricing/)) |
| 3 | About a million registered accounts | Several web servers behind a load balancer. Sharded Postgres. Push notifications for phones that are closed (`docs/SCALE.md`, step 5). Media in R2. Cloudflare in front | Thousands a month. It depends on message and call volume |

Stage 3 costs are not estimated here. They depend on message volume, which has not been measured.

### Why calls are the expensive part

On hosted call services the bill follows participant-minutes. For example, 100,000 daily users, each on calls for 10
minutes a day, is about 1 million participant-minutes a day, or about 30 million a month. At LiveKit's $0.0005 overage rate
that is about $15,000 a month, before any included minutes. This is an illustration with those assumptions, not a forecast.
Running calls on servers you control costs less per minute, but needs more engineering.

For the bandwidth, compare the two managed options at 1 TB of call traffic a month:

- LiveKit Ship: $50, plus 750 GB over the included 250 GB at $0.12, which is $90. About $140 a month.
- Cloudflare Realtime: 1,000 GB is free, so $0 at this level. Its page doesn't say whether the free amount resets each
  month, so check the billing page before relying on it.

Cloudflare's rate is the cheaper one, but its SFU is a different API from Parley's mediasoup server, so moving calls to it
is real work. Its TURN relay has the same rate and free tier. It could carry calls for people on networks that block UDP,
without changing the call server. Parley already has TURN: `iceServers()` in `app/actions.ts` gives each signed-in person a
login that expires within the hour, when `PARLEY_TURN_SECRET` is set. That is the shared-secret scheme that coturn uses.
Cloudflare issues its own logins through its API instead, so using it would mean one more server call in `iceServers()`
and a Cloudflare API token on the server. I haven't checked that API in detail.

### Storage

Storage grows with every message, and the database is the first thing to strain. Measure messages a day and the average
row size before choosing a database plan. Media is already in R2 at $0.015 per GB-month above 10 GB, with no charge for
downloads ([pricing](https://developers.cloudflare.com/r2/pricing/)).

## Measure before choosing a stage

1. Live connections at peak, before CPU or memory reach the limits. `docs/SCALE.md` measured 2,000 streams on a shared
   2-vCPU test box, with the load client on the same machine. That is not a capacity figure.
2. Messages a second, and how long a message takes to arrive.
3. Concurrent participants one call server holds.
4. Sign-ins a second.

Run the load test on the VM, not on a laptop.

## Turn on the bot check (you, free)

1. Create a free Cloudflare account, and open Turnstile.
2. Add a widget for your Parley domain, in managed mode. Copy its site key and secret key.
3. In `/etc/parley/parley.env`, set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Then run `sudo systemctl restart parley`.
4. Open the sign-up screen, check the check appears, and open an account.

The browser has to load `challenges.cloudflare.com`, and the server has to reach it.

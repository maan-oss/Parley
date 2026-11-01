# Running Parley in Singapore

Parley is served from Singapore for now, so the closest regional choice for every piece is Singapore too. This guide is the
setup. Nothing here is created or deployed until someone runs the commands; the accounts and the payments are yours to make.

## The pieces

| Piece | Where | Why |
| --- | --- | --- |
| Web servers (pages, server actions, the event stream) | Fly.io app `parley-teckro`, region `sin`, 2 machines | Stateless: any machine answers any request. Config: `fly.toml`. |
| Database | Supabase Postgres, Singapore (`ap-southeast-1`) | Accounts, messages, metadata. Shared by every machine. |
| Event bus between machines | Redis, with a password and TLS (`rediss://`) | Lets a message sent through one machine reach a person's open tab on another. |
| Uploaded files | Cloudflare R2 bucket | Photos, voice notes, documents, video. No volume, no disk to lose. |
| Calls and live state | One call node: Hetzner Cloud, Singapore, CPX32 (4 vCPU, 8 GB), public IPv4 | Group calls, call links, live streams and the bump pairing live in one process's memory. See below for why not Fly. |

## Why the call node is not on Fly

Calls send their media over UDP on ports 40000 to 40999 (mediasoup). Fly's public UDP port ranges aren't confirmed to
work for that: the community thread about a WebRTC port range never shows it working. A plain VM with a public IPv4 and
those ports open has no such uncertainty, so the call node runs there. The web servers reach it over HTTPS with a shared
secret (`PARLEY_LIVE_URL`, `PARLEY_LIVE_SECRET`).

## What is decided in the code

- Every write is a serializable transaction that is retried when it collides, so machines don't need a global lock.
- A scheduled message is claimed by one machine at a time (a lease), so it is sent once, even with several machines.
- Each scheduled-call reminder is recorded once, so it is shown once.
- Group calls and call links run on the call node. A web machine forwards the call to it (`lib/server/live.ts`).

## 1. Database (Supabase, Singapore)

Create a project in `ap-southeast-1`. Use the pooler connection string (port 6543). Parley turns off prepared statements,
which the pooler needs. Parley creates its tables on first start.

## 2. Files (Cloudflare R2)

Create a bucket, for example `parley-blobs`. Create an API token with object read and write on that bucket only. Note the
account endpoint, `https://<account-id>.r2.cloudflarestorage.com`.

## 3. Redis

Any Redis 7 with a password and TLS. A managed Redis in Singapore is the simplest. If you run it on the call node, put a
TLS proxy in front of it and keep the port closed to everyone except the web machines.

## 4. Call node (Hetzner, Singapore)

Create a CPX32 in Singapore with Docker and Caddy installed. Note its public IPv4 address. Point a hostname at it, for
example `live.example.com`. Caddy will get the certificate.

Write `/etc/parley.env` with the same values the web servers use, plus the call-node settings:

```bash
DATABASE_URL=postgres://…            # the same database as the web servers
REDIS_URL=rediss://…                 # the same Redis
PARLEY_LIVE_NODE=true                # this process runs the calls and live state
PARLEY_LIVE_SECRET=…                 # long random string, the same on every web machine
PARLEY_SFU_ANNOUNCED_IP=<public IPv4>
PARLEY_NODE_ID=call-1
PARLEY_PUBLIC_URL=https://parley.example.com
PARLEY_OPERATORS=…
PARLEY_BLOB_STORE=r2
R2_BUCKET=parley-blobs
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=…
R2_SECRET_ACCESS_KEY=…
```

Build and run the image from the repository root:

```bash
docker build -t parley .
docker run -d --name parley --restart unless-stopped --env-file /etc/parley.env \
  -p 127.0.0.1:8080:8080 \
  -p 40000-40999:40000-40999/udp -p 40000-40999:40000-40999/tcp \
  parley
```

Caddy in front of port 8080 for `live.example.com`:

```
live.example.com {
  reverse_proxy 127.0.0.1:8080
}
```

Open on the host firewall: TCP 443 (HTTPS to the web servers and to browsers), TCP and UDP 40000 to 40999 (media).

## 5. Web servers (Fly, Singapore)

```bash
fly apps create parley-teckro
fly secrets set --app parley-teckro \
  DATABASE_URL='postgres://…' REDIS_URL='rediss://…' \
  PARLEY_LIVE_URL='https://live.example.com' PARLEY_LIVE_SECRET='…' \
  PARLEY_OPERATORS='…' \
  R2_BUCKET='parley-blobs' R2_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
  R2_ACCESS_KEY_ID='…' R2_SECRET_ACCESS_KEY='…'
fly deploy --app parley-teckro
```

`fly.toml` sets `primary_region = "sin"`, two machines and `PARLEY_BLOB_STORE = "r2"`. Set `PARLEY_PUBLIC_URL` in
`fly.toml` to the address people use, once there is one.

## 6. Check it

- `curl -s https://live.example.com/api/live/calls.connectionBack -X POST` returns 403 without the secret.
- Run the end-to-end suite against the web address: `npm run test:e2e`.
- Two web machines: `PARLEY_URL_A` and `PARLEY_URL_B` set to two of them, then `node e2e/cross-node.mjs`.
- A group call and a call link through the web address, to check the call node end to end: `node e2e/sfu-calls.mjs`.

## Known limits, stated plainly

- Calls live on one call node. It is the capacity limit for calls, and if it stops, calls drop until it is back. It does
  not fail over. Messages, chats and the event stream keep working.
- Two people editing the same chat at the same instant take turns through retries, so a single busy chat is limited by
  how fast one chat can be written, not by the number of machines.
- A scheduled message can be sent twice if a machine dies between sending it and clearing it. Most sends are once.

## Cost, roughly, per month

Fly, two `shared-cpu-2x` machines with 2 GB, around $27 in total. Hetzner CPX32 about €35. Supabase Pro $25 plus a
compute add-on when the load needs it. Cloudflare R2 free up to 10 GB, then $0.015 per GB-month. Redis depends on the
provider you pick. Check current prices before you buy, since these change.

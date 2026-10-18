# Hosting Parley for free

Parley runs on one Oracle Cloud Always Free VM in Singapore. That VM runs the app, PostgreSQL, Caddy for HTTPS, and the
mediasoup server for calls. Files (photos, voice notes, documents, video) live in a Cloudflare R2 bucket, not on the VM.
Nightly database backups are encrypted and copied to a second R2 bucket. Cloudflare also runs the bot check and,
optionally, DNS and the proxy in front of the site. Nothing here costs money until R2 holds more than 10 GB. A domain is
the one thing that may cost money, and a free subdomain avoids that until you launch.

The deployment kit is in `deploy/oracle/`.

## Where each piece lives

| Piece | Where | Cost |
| --- | --- | --- |
| App, database, Caddy, call server | Oracle A1 VM, Singapore (2 OCPU, 12 GB) | $0 within Always Free |
| Files: photos, voice, documents, video | Cloudflare R2, bucket `parley-media` | $0 for the first 10 GB, then $0.015 per GB a month. Downloads are free |
| Nightly backups, encrypted | Cloudflare R2, bucket `parley-backups` (its own token), plus 14 days on the VM | Shares the same 10 GB free R2 allowance |
| Bot check on sign-up and sign-in | Cloudflare Turnstile | $0, no request cap |
| DNS, and the proxy in front (optional) | Cloudflare, once the domain is on Cloudflare | Free plan. The domain itself costs a yearly fee (not checked here) |
| Call relay for networks that block UDP (not used yet) | Cloudflare Realtime TURN | Free to 1,000 GB, then $0.05 per GB |

Encrypted messages and files are encrypted on the device before they leave it (`lib/e2e`). Cloudflare stores only
ciphertext for files. With the proxy on, Cloudflare would also see who connects to whom and when, though not what is said.

## Why files go to R2, not the VM's disk

The VM's 200 GB of free block storage holds the boot disk too. Files kept on the VM are the only copy, so losing the disk
loses every file. R2 is a separate service with its own durability, so the files survive losing the VM. The R2 cost stays
small: $1.35 a month at 100 GB, $7.35 at 500 GB. Files are small and already encrypted, so a bucket with no public access is enough. The backend already
supports R2 (`PARLEY_BLOB_STORE=r2` in `lib/server/blobs.ts`), so this is a setting, not new code.

The alternatives I compared, against R2's free tier (10 GB storage, 1 million writes, 10 million reads, free egress when
read through the S3 API):

| Option | Free | Paid | Verdict |
| --- | --- | --- | --- |
| **Cloudflare R2 (chosen)** | As above | $0.015 per GB-month, $4.50 per million writes, $0.36 per million reads | Account already set up. Free egress matters because the VM reads the files |
| Oracle Object Storage | 20 GB and 50,000 requests a month (Always Free) | Not checked | The request cap is too low for serving media |
| Backblaze B2 | 10 GB, and free download up to 3 times the stored amount each month | $6.95 per TB a month (cheaper storage), $0.01 per GB download beyond that. Download to Cloudflare is free under the Bandwidth Alliance | Cheaper to store, but every read by the VM is charged. Good for cold backups later |
| Oracle block storage (the VM's disk) | Up to about 150 GB free beyond a 50 GB boot disk | $0 | The only copy. Use it only with an off-site backup |

## Backups

`parley-backup` runs at 03:17 UTC every night (`/etc/cron.d/parley-backup`):

1. It dumps the database and encrypts the dump with `/etc/parley/backup.key` (AES-256, PBKDF2). A plain dump is never
   written to disk.
2. It decrypts the copy again and reads the archive's table of contents. A backup that doesn't open is an error, not a
   quiet success.
3. It keeps 14 days on the VM, and copies each dump to the `parley-backups` bucket when `/etc/parley/backup.env` is set.
   It deletes off-site copies older than 14 days, and only in that bucket. Another S3 service works through the same copy
   when `PARLEY_BACKUP_S3_PROVIDER` and `PARLEY_BACKUP_S3_REGION` are set. For Backblaze B2, rclone has no Backblaze
   provider name: set the endpoint to `https://s3.<region>.backblazeb2.com`, the provider to `Other`, and the region to
   the one in that endpoint (for example `us-west-004`). That path is not tested against B2, because it needs a B2
   account. R2 stays the default because the account is already set up for it.

**The key matters most.** It is generated on the VM, which means a backup key kept only on the VM is lost with the VM.
Copy `/etc/parley/backup.key` into your password manager when you first set up. Without it, no backup can be opened.

To restore into a new database (the live one is never overwritten):

```bash
sudo parley-restore /var/backups/parley/parley-20261018-031700.dump.enc parley_restored
```

Check the new database, then set `DATABASE_URL` in `/etc/parley/parley.env` to it and restart. `parley-restore` refuses
the name `parley`.

What is tested: the encrypt, decrypt, archive check and restore were run here against the development database. The
restored copy matched the original (same user and message counts), a wrong key failed, and the restore refused the live
name. Not tested: the copy to R2 (needs rclone and a bucket), and the other S3 services.

## Cloudflare in front (recommended once you have a domain)

The domain has to be on Cloudflare, and its web records proxied (orange cloud). What changes, and what to watch:

- **Client addresses.** Behind the proxy, every request arrives from Cloudflare. Parley limits sign-ups per address, so
  without a fix every visitor would share Cloudflare's addresses and the limits would lock everyone out. The Caddy
  template fixes this: Caddy reads the visitor's address from `CF-Connecting-IP`, but only when the request comes from
  Cloudflare's published ranges, so a visitor connecting directly can't fake it. The ranges are in the template, from
  `cloudflare.com/ips-v4` and `ips-v6`. Refresh them when Cloudflare changes them.
- **The certificate.** Use Cloudflare's free origin certificate with SSL mode **Full (strict)**. Put the certificate and
  key at `/etc/parley/origin.pem` and `/etc/parley/origin.key`, then run `bootstrap.sh` again. Caddy uses that
  certificate instead of getting its own. Don't use it without the proxy on: browsers that reach the VM directly don't
  trust it.
- **Calls are not proxied.** They connect to the VM's IP on UDP and TCP 40000–40100. Cloudflare doesn't carry that
  traffic, and it doesn't need to.
- **Timeouts and uploads.** Cloudflare drops a proxied connection that sends nothing for about 2 minutes. The event
  stream sends a keep-alive every 25 seconds, so it stays open. Cloudflare lists 100 MB as the Free plan's upload limit.
  Uploads go in 4 MB parts, and the largest single request is 12 MB, so they stay under it.
- **Bot Fight Mode: leave it off at first.** It is free, but it can challenge API and mobile-app traffic, and Cloudflare
  doesn't let you exempt Parley's own clients on the Free plan. Turn it on only after testing the Android app through it.

## Oracle limits to know

- **Allowance.** Oracle's Always Free page (updated 2026-06-12) gives Ampere A1 the first 1,500 OCPU-hours and 9,000 GB-hours
  a month, which is 2 OCPU and 12 GB running all month. Some Oracle material has shown 3,000 OCPU-hours and 18,000 GB-hours
  (4 OCPU and 24 GB), which is not the figure on that page. A June 2026 report says the allowance was cut to the smaller
  figure. Before you choose a shape, check Governance & Administration → Tenancy Management → Limits, Quotas and Usage in
  the console, and keep to one instance within what it shows.
- **Storage.** 200 GB of block storage in total, boot disk included. The boot disk needs at least 50 GB.
- **Egress.** 10 TB outbound a month.
- **Pay as you go.** On a free-only account, resources above the allowance may be disabled or reclaimed. On a
  pay-as-you-go account, usage above it may be charged. Don't upgrade just to avoid reclaim unless you need to.
- **Idle reclaim.** Oracle may reclaim an instance that is idle for 7 days: 95th-percentile CPU, network and memory all
  below 20%. A live chat app should stay above that, but a quiet first week could trip it.
- **Capacity.** "Out of host capacity" means a temporary shortage. Retry later.
- **Home region** is fixed at sign-up. Singapore was chosen in `docs/SINGAPORE.md`.

Sources: [Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm),
[resource limits and reclaim](https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm), and a report on the
June 2026 change ([linuxiac](https://linuxiac.com/oracle-quietly-cuts-free-tier-ampere-a1-resources-in-half/)).

## Domain

Cloudflare's proxy and its certificate need a domain on Cloudflare. Two routes:

- **Free subdomain (DuckDNS).** No cost, DNS-only, works with Caddy's own certificate and with Turnstile. Let's Encrypt
  allows 50 certificates per registered domain every 7 days. If DuckDNS counts as a shared suffix, that limit is shared
  by everyone on it, and a first certificate could be refused. I couldn't confirm that from Let's Encrypt's docs.
- **Your own domain.** A yearly fee (not checked here). Lets you use the proxy, the origin certificate and a stable address.
  Recommended before a public launch.

## What you do (I can't create accounts, enter card details, or make tokens for you)

1. **Oracle account and VM.** Create an Oracle Cloud account, with the home region **Singapore**. Create the VM
   (Compute → Instances → Create): Ubuntu 24.04, shape `VM.Standard.A1.Flex` with 2 OCPU and 12 GB, boot volume 100 GB
   (the database, the app and 14 days of backups fit in that; the other 100 GB of free block storage stays unused),
   and your SSH key. Note the public IPv4 address. Open TCP 80, TCP 443, UDP 443, and TCP and UDP 40000–40100 in the
   subnet's security list. Limit SSH (TCP 22) to your own address.
2. **R2 token for the files.** In the Cloudflare dashboard go to R2 → Manage API tokens → Create API token. Choose
   *Object Read & Write*, limited to the bucket `parley-media`. Copy the Access Key ID and the Secret Access Key, and your
   account ID. Put them in `/etc/parley/parley.env` as `R2_ENDPOINT` (`https://<account-id>.r2.cloudflarestorage.com`),
   `R2_BUCKET=parley-media`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`. Your existing `parley-media` bucket holds about
   50 MB of test uploads. Empty it before launch. Its location is Oceania, and a bucket's location can only be set when
   it is created. For lower latency from Singapore, create a new bucket with an Asia-Pacific location.
3. **Backup bucket and token.** Create a bucket called `parley-backups`, and a token limited to it in the same way. Put
   the values in `/etc/parley/backup.env`: `PARLEY_BACKUP_BUCKET`, `RCLONE_S3_ENDPOINT`, `RCLONE_S3_ACCESS_KEY_ID` and
   `RCLONE_S3_SECRET_ACCESS_KEY`.
4. **Domain.** Pick the free route or buy one (see above). Point an A record at the VM's IP, or add the domain to
   Cloudflare if you're using the proxy.
5. **Turnstile widget.** In the Cloudflare dashboard, add a widget for the domain, in managed mode. Put its two keys in
   `/etc/parley/parley.env` as `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
6. **Deploy.** From the repository root:

```bash
deploy/oracle/deploy.sh --host ubuntu@203.0.113.10 --domain parley.example.com --ip 203.0.113.10
deploy/oracle/verify.sh parley.example.com
```

   The first run creates `/etc/parley/backup.key`. Copy it into your password manager, as above.

7. **Check the three off-VM pieces.** Run the R2 check on the VM:

```bash
sudo -u parley bash -c 'set -a; . /etc/parley/parley.env; set +a; node /opt/parley/deploy/oracle/r2-check.mjs'
```

   Then run `sudo parley-backup` once, and confirm the file appears in `parley-backups`.

## After it is live

- Add an uptime check on `https://your-domain/api/health` (a free service such as UptimeRobot is enough). It returns 503
  when the database can't be reached.
- Set `PARLEY_OPERATORS` in `/etc/parley/parley.env` if you want to review reports, then `sudo systemctl restart parley`.
- Test a group call and a call link on two networks. Calls are the part most likely to need a change, because they depend
  on the UDP ports and the public IP.

## Not tested yet

The kit was written against the documented behaviour of Oracle, Caddy, Ubuntu, Node and Cloudflare. The sandbox it was
built in is x86, has no Oracle VM, and can't download Caddy. So these have not run on the target: the arm64 build of
mediasoup, the Caddy config (including the Cloudflare trust lines and the origin-certificate option, which `caddy validate`
checks during bootstrap), the firewall rules, the Postgres and sysctl settings, the R2 path (needs the token), the copy to
the backup bucket (needs rclone and the bucket), and the R2 check script. The first deploy is the test for all of these.

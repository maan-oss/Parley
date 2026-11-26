# Parley ops kit

Monitoring, alerts, scheduled checks and reports for the Parley server. Run as root on the server, after deploy/vm:

    bash 10-install.sh && bash 20-configure.sh

- Prometheus + node, Postgres and site probes, Alertmanager, Grafana: all on 127.0.0.1. Grafana is reached only at
  https://ops.parleymessenger.com through a Cloudflare Tunnel guarded by Cloudflare Access (support.parley@gmail.com).
- Alerts (parley-alerts.yml) go through relay.py to the ntfy topic in /etc/parley-ops/ntfy.topic (the phone app).
- collect.sh (every minute) writes counts only, never names, messages or addresses.
- daily.sh (07:00 Brisbane): report, R2 usage, phone summary. weekly.sh (Monday 06:00 Brisbane): Lynis, rkhunter,
  debsums, npm audit, pgBackRest verify, and an encrypted database copy (the backup passphrase opens it:
  `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass file:backup-passphrase.txt -in X.enc | zstd -d > parley.sql`).
- publish.sh lists the files for the PC (https://parleymessenger.com/_ops-sync/index.json, token in X-Ops-Token) and
  copies them to R2 (parley-db, ops/).
- A Cloudflare Worker (parley-watchdog) checks /api/health from outside every 5 minutes and pushes to the same topic.

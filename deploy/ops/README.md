# Parley ops kit

Monitoring, alerts, scheduled checks and reports for the Parley server (deploy/vm). Everything listens on the server only.

- **10-install.sh**: Prometheus, node/Postgres/blackbox exporters, Alertmanager, Grafana, cloudflared, Lynis, rkhunter.
- **20-configure.sh**: configuration, timers, Grafana (signed in through Cloudflare Access), the tunnel's Access check
  (team in `/etc/parley-ops/access.team`, the Parley Ops application's audience tag in `/etc/parley-ops/access.aud`),
  and the PC download point (`/_ops-sync/`, token in `/etc/parley-ops/sync.token`, route in
  `/etc/caddy/parley.d/ops-sync.caddy`, which survives a redeploy). Safe to run again.
- **30-harden.sh**: SSH, kernel, mail and login hardening, auditd rules, and rkhunter's list of known-good findings.
  Safe to run again.
- **collect.sh** (every minute): counts from the database and the system for the dashboards (no personal data).
- **daily.sh** (07:00 Brisbane): report, R2 usage, phone summary. **weekly.sh** (Monday 06:00 Brisbane): Lynis, rkhunter,
  debsums, npm audit, pgBackRest verify, an encrypted `pg_dump` (opened with the backup passphrase), report.
- **relay.py**: Alertmanager to ntfy (phone). The topic is in `/etc/parley-ops/ntfy.topic`.
- **parley-alerts.yml**: the alert rules. **parley-hq.json**: the Grafana home dashboard.

Dashboards: https://ops.parleymessenger.com (Cloudflare Access, one-time code to support.parley@gmail.com).
Outside check: the `parley-watchdog` Worker on Cloudflare pings `/api/health` every 5 minutes and alerts through ntfy.

Open a weekly database copy: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass file:backup.pass -in X.sql.zst.enc | zstd -d > X.sql`

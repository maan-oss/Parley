#!/usr/bin/env bash
# Parley ops, every morning (07:00 Brisbane): the day's numbers and health in a report, storage used in R2, a summary to the
# phone, a copy to R2, and the list of files the PC downloads.
set -uo pipefail
OUT=/var/lib/parley-ops/out
day="$(TZ=Australia/Brisbane date +%F)"; month="${day:0:7}"
mkdir -p "$OUT/reports/daily/$month"
m() { awk -v k="$1" '$1==k {print $2; exit}' /var/lib/prometheus/node-exporter/parley.prom; }
# R2 storage used, per bucket.
bash -c 'set -a; . /etc/parley/parley.env; set +a; /usr/local/bin/node /usr/local/lib/parley-ops/r2-usage.mjs' > /var/lib/prometheus/node-exporter/.r2.tmp 2>/dev/null \
  && mv /var/lib/prometheus/node-exporter/.r2.tmp /var/lib/prometheus/node-exporter/r2.prom
r2mb=$(awk '/^parley_r2_bytes/ {s+=$2} END {printf "%.1f", s/1048576}' /var/lib/prometheus/node-exporter/r2.prom 2>/dev/null)
site=$(curl -fsS -o /dev/null -w '%{http_code}' https://parleymessenger.com/welcome || echo down)
cert=$(echo | openssl s_client -servername parleymessenger.com -connect parleymessenger.com:443 2>/dev/null | openssl x509 -noout -enddate | cut -d= -f2)
backup=$(date -u -d "@$(m parley_backup_last_any_timestamp)" '+%F %H:%M UTC' 2>/dev/null)
disk=$(df -h / | awk 'NR==2 {print $3" of "$2" ("$5")"}')
mem=$(free -m | awk '/Mem:/ {printf "%d of %d MB used", $3, $2}')
report="$OUT/reports/daily/$month/$day.txt"
cat > "$report" <<R
Parley daily report, $day (Brisbane)

PEOPLE
  Accounts: $(m parley_users_total)   New in 24 h: $(m parley_users_new_24h)   New in 7 days: $(m parley_users_new_7d)
  Active in 24 h: $(m parley_users_active_24h)   7 days: $(m parley_users_active_7d)   30 days: $(m parley_users_active_30d)
  Two-step on: $(m parley_users_two_step)   Passkeys: $(m parley_passkeys_total)

ACTIVITY
  Messages in 24 h: $(m parley_messages_24h)   All messages: $(m parley_messages_total)
  Chats: $(m parley_chats_direct) direct, $(m parley_chats_group) groups, $(m parley_chats_announcement) announcement
  Updates in 24 h: $(m parley_statuses_24h)   Channels: $(m parley_channels_total)   Call links: $(m parley_call_links_total)
  Reports from users: $(m parley_reports_total)   Feedback: $(m parley_feedback_total)

HEALTH
  Site: $site   HTTPS certificate until: $cert
  Last backup: $backup   Backups OK: $(m parley_backup_ok)
  Disk: $disk   Memory: $mem
  Database: $(( $(m parley_db_bytes) / 1048576 )) MB   R2 storage: ${r2mb:-0} MB of the free 10 GB
  Parley errors in 15 min: $(m parley_app_errors_15m)   Restarts: $(m parley_app_restarts_total)

SECURITY
  Refused SSH logins in the last hour: $(m parley_ssh_failed_1h)
  Banned now: $(awk '/^parley_banned/ {s+=$2} END {print s+0}' /var/lib/prometheus/node-exporter/parley.prom)
  Security updates waiting: $(m parley_security_updates_pending)   Reboot needed: $(m parley_reboot_required)
  Unexpected open ports: $(m parley_listening_unexpected)
R
bash /usr/local/lib/parley-ops/publish.sh
topic="$(cat /etc/parley-ops/ntfy.topic)"
curl -fsS -o /dev/null -H "Title: Parley today" -H "Priority: 2" -H "Tags: bar_chart" -H "Click: https://ops.parleymessenger.com" \
  -d "$(m parley_users_total) accounts (+$(m parley_users_new_24h)), $(m parley_users_active_24h) active, $(m parley_messages_24h) messages. Site $site, backup $backup." \
  "https://ntfy.sh/$topic" || true
[ -s /etc/parley-ops/heartbeat.daily ] && curl -fsS -o /dev/null "$(cat /etc/parley-ops/heartbeat.daily)" || true

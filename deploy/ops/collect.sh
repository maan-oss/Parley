#!/usr/bin/env bash
# Parley ops: every minute, counts from the database and the system, written for Prometheus (node exporter's textfile
# folder). Only counts: no names, messages or addresses leave the database here.
set -uo pipefail
DIR=/var/lib/prometheus/node-exporter
tmp="$(mktemp "$DIR/.parley.XXXXXX")"
sql() { sudo -u postgres psql -d parley -tA -F ' ' -c "$1" 2>/dev/null; }
{
  sql "
  WITH n AS (SELECT (extract(epoch FROM now()) * 1000)::bigint AS ms), u AS (SELECT * FROM users WHERE id NOT LIKE 'gu\_%')
  SELECT 'parley_users_total', count(*) FROM u
  UNION ALL SELECT 'parley_users_new_24h', count(*) FROM u, n WHERE created_at > n.ms - 86400000
  UNION ALL SELECT 'parley_users_new_7d', count(*) FROM u, n WHERE created_at > n.ms - 604800000
  UNION ALL SELECT 'parley_users_online', count(*) FROM u, n WHERE last_seen > n.ms - 300000
  UNION ALL SELECT 'parley_users_active_24h', count(*) FROM u, n WHERE last_seen > n.ms - 86400000
  UNION ALL SELECT 'parley_users_active_7d', count(*) FROM u, n WHERE last_seen > n.ms - 604800000
  UNION ALL SELECT 'parley_users_active_30d', count(*) FROM u, n WHERE last_seen > n.ms - 2592000000
  UNION ALL SELECT 'parley_users_two_step', count(*) FROM u WHERE totp_enabled = 1
  UNION ALL SELECT 'parley_guests_total', count(*) FROM users WHERE id LIKE 'gu\_%'
  UNION ALL SELECT 'parley_messages_total', count(*) FROM messages
  UNION ALL SELECT 'parley_messages_24h', count(*) FROM messages, n WHERE created_at > n.ms - 86400000
  UNION ALL SELECT 'parley_chats_direct', count(*) FROM chats WHERE kind = 'direct'
  UNION ALL SELECT 'parley_chats_group', count(*) FROM chats WHERE kind = 'group'
  UNION ALL SELECT 'parley_chats_announcement', count(*) FROM chats WHERE kind = 'announcement'
  UNION ALL SELECT 'parley_statuses_24h', count(*) FROM statuses, n WHERE created_at > n.ms - 86400000
  UNION ALL SELECT 'parley_sessions_total', count(*) FROM sessions
  UNION ALL SELECT 'parley_passkeys_total', count(*) FROM passkeys
  UNION ALL SELECT 'parley_push_subscriptions', count(*) FROM push_subscriptions
  UNION ALL SELECT 'parley_reports_total', count(*) FROM reports
  UNION ALL SELECT 'parley_feedback_total', count(*) FROM feedback
  UNION ALL SELECT 'parley_channels_total', count(*) FROM channels
  UNION ALL SELECT 'parley_call_links_total', count(*) FROM call_links
  UNION ALL SELECT 'parley_db_bytes', pg_database_size('parley')
  UNION ALL SELECT 'parley_wal_archived_total', archived_count FROM pg_stat_archiver
  UNION ALL SELECT 'parley_wal_archive_failed_total', failed_count FROM pg_stat_archiver
  UNION ALL SELECT 'parley_wal_last_archived_timestamp', coalesce(extract(epoch FROM last_archived_time), 0)::bigint FROM pg_stat_archiver
  "
  # Backups (pgBackRest, in R2): when the newest backup of any kind, and the newest full one, finished.
  info="$(sudo -u postgres pgbackrest --stanza=parley info --output=json 2>/dev/null)"
  if [ -n "$info" ]; then
    echo "parley_backup_last_any_timestamp $(jq '[.[0].backup[]?.timestamp.stop] | max // 0' <<<"$info")"
    echo "parley_backup_last_full_timestamp $(jq '[.[0].backup[]? | select(.type=="full") | .timestamp.stop] | max // 0' <<<"$info")"
    echo "parley_backup_ok $(jq '.[0].status.code == 0 | if . then 1 else 0 end' <<<"$info")"
  fi
  # Security: SSH logins refused in the last hour, addresses banned now, packets the firewall turned away.
  echo "parley_ssh_failed_1h $(journalctl -u ssh --since '-1 hour' --no-pager -q 2>/dev/null | grep -cE 'Failed|Invalid user|authentication failure|Connection closed by authenticating')"
  for jail in sshd recidive; do
    echo "parley_banned{jail=\"$jail\"} $(fail2ban-client status "$jail" 2>/dev/null | awk -F: '/Currently banned/ {gsub(/ /,"",$2); print $2+0}')"
  done
  echo "parley_firewall_rejected_packets_total $(iptables -L INPUT -v -x -n | awk '$3 == "REJECT" { s += $1 } END { print s+0 }')"
  # Parley's own errors in the last 15 minutes, and how many times its service restarted.
  echo "parley_app_errors_15m $(journalctl -u parley --since '-15 min' --no-pager -q -p err 2>/dev/null | wc -l)"
  echo "parley_app_restarts_total $(systemctl show parley -p NRestarts --value 2>/dev/null || echo 0)"
  # Updates: security updates waiting, and whether a reboot is needed.
  sec="$(/usr/lib/update-notifier/apt-check 2>&1 | cut -d';' -f2)"
  echo "parley_security_updates_pending ${sec:-0}"
  echo "parley_reboot_required $([ -f /var/run/reboot-required ] && echo 1 || echo 0)"
  # Ports open to the internet that aren't expected (web, calls, relay, SSH).
  echo "parley_listening_unexpected $(ss -Htulnp | grep -v cloudflared | awk '{print $5}' | grep -vE '^(127\.|\[::1\]|\[::ffff:127\.|127\.0\.0\.53|127\.0\.0\.54)' | grep -vE ':(22|80|443|3478|4[0-9]{4}|68)$' | grep -vE '%lo:' | wc -l)"
  echo "parley_collect_last_timestamp $(date +%s)"
} > "$tmp" 2>/dev/null
# Lines from the database come as "name value"; everything is one metric per line.
chmod 0644 "$tmp"
mv "$tmp" "$DIR/parley.prom"

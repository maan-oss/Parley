#!/usr/bin/env bash
# Parley ops, every Monday 06:00 Brisbane: the deep security scan, a checked encrypted copy of the database, and a report.
set -uo pipefail
OUT=/var/lib/parley-ops/out
day="$(TZ=Australia/Brisbane date +%F)"
mkdir -p "$OUT/reports/weekly" "$OUT/backups"
log="$(mktemp -d)"
# 1. System hardening audit (Lynis): a score out of 100 and its warnings.
lynis audit system --quick --no-colors > "$log/lynis.txt" 2>&1
score=$(grep -oE 'Hardening index : [0-9]+' "$log/lynis.txt" | grep -oE '[0-9]+$')
lynis_warn=$(grep -cE '^\s*! ' "$log/lynis.txt")
# 2. Rootkits and changed system files.
rkhunter --update --nocolors >/dev/null 2>&1
rkhunter --check --sk --rwo --nocolors > "$log/rkhunter.txt" 2>&1
rk=$(grep -c 'Warning:' "$log/rkhunter.txt")
changed=$(debsums -s 2>&1 | wc -l)
# 3. Known vulnerabilities in Parley's packages.
( cd /opt/parley && sudo -u parley npm audit --omit=dev --json > "$log/npm.json" 2>/dev/null )
for s in critical high moderate low; do eval "npm_$s=$(jq -r ".metadata.vulnerabilities.$s // 0" "$log/npm.json" 2>/dev/null || echo 0)"; done
# 4. Backups: pgBackRest checks every file in R2 against its checksum.
sudo -u postgres pgbackrest --stanza=parley verify > "$log/verify.txt" 2>&1 && verify=1 || verify=0
# 5. An encrypted copy of the whole database for the PC (the backup passphrase opens it), the last 4 kept.
dump="$OUT/backups/parley-db-$day.sql.zst.enc"
sudo -u postgres pg_dump -d parley | zstd -q -10 | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass file:/etc/parley-db/backup.pass -out "$dump" && dump_ok=1 || dump_ok=0
ls -1t "$OUT"/backups/parley-db-*.enc 2>/dev/null | tail -n +5 | xargs -r rm -f
# Metrics for the dashboards and alerts.
cat > /var/lib/prometheus/node-exporter/.security.tmp <<M
parley_lynis_hardening_index ${score:-0}
parley_lynis_warnings ${lynis_warn:-0}
parley_rkhunter_warnings ${rk:-0}
parley_changed_system_files ${changed:-0}
parley_npm_vulnerabilities{severity="critical"} ${npm_critical:-0}
parley_npm_vulnerabilities{severity="high"} ${npm_high:-0}
parley_npm_vulnerabilities{severity="moderate"} ${npm_moderate:-0}
parley_npm_vulnerabilities{severity="low"} ${npm_low:-0}
parley_backup_verify_ok $verify
parley_weekly_dump_ok $dump_ok
parley_scan_last_timestamp $(date +%s)
M
mv /var/lib/prometheus/node-exporter/.security.tmp /var/lib/prometheus/node-exporter/security.prom
chmod 0644 /var/lib/prometheus/node-exporter/security.prom
report="$OUT/reports/weekly/$day-security.txt"
{
  echo "Parley weekly security report, $day (Brisbane)"
  echo
  echo "Hardening score (Lynis): ${score:-?} / 100, $lynis_warn warnings"
  echo "Rootkit scan (rkhunter): $rk warnings"
  echo "Changed system files (debsums): $changed"
  echo "Package vulnerabilities: ${npm_critical:-0} critical, ${npm_high:-0} high, ${npm_moderate:-0} moderate, ${npm_low:-0} low"
  echo "Backups in R2 verified: $([ "$verify" = 1 ] && echo yes || echo NO)"
  echo "Encrypted database copy: $([ "$dump_ok" = 1 ] && echo "$(basename "$dump") ($(du -h "$dump" | cut -f1))" || echo FAILED)"
  echo
  echo "== Lynis warnings and suggestions"; grep -E '^\s*(!|\*) ' "$log/lynis.txt" | head -60
  echo; echo "== rkhunter warnings"; grep -A2 'Warning:' "$log/rkhunter.txt" | head -40
  echo; echo "== Package advisories"; jq -r '.vulnerabilities // {} | to_entries[] | "\(.value.severity): \(.key) \(.value.range)"' "$log/npm.json" 2>/dev/null | head -40
} > "$report"
rm -rf "$log"
bash /usr/local/lib/parley-ops/publish.sh
topic="$(cat /etc/parley-ops/ntfy.topic)"
curl -fsS -o /dev/null -H "Title: Parley weekly security scan" -H "Priority: 2" -H "Tags: shield" \
  -d "Score ${score:-?}/100. Rootkit warnings $rk. Vulnerabilities: ${npm_critical:-0} critical, ${npm_high:-0} high. Backups verified: $([ "$verify" = 1 ] && echo yes || echo NO)." \
  "https://ntfy.sh/$topic" || true
[ -s /etc/parley-ops/heartbeat.weekly ] && curl -fsS -o /dev/null "$(cat /etc/parley-ops/heartbeat.weekly)" || true

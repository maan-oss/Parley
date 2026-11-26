#!/usr/bin/env bash
# Parley ops, part 1: the monitoring programs, all listening on this machine only.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get install -y -q prometheus prometheus-node-exporter prometheus-postgres-exporter prometheus-blackbox-exporter prometheus-alertmanager jq >/dev/null
if ! command -v grafana-server >/dev/null && [ ! -x /usr/share/grafana/bin/grafana ]; then
  install -d -m 0755 /etc/apt/keyrings
  curl -fsSL https://apt.grafana.com/gpg.key | gpg --dearmor -o /etc/apt/keyrings/grafana.gpg
  echo "deb [signed-by=/etc/apt/keyrings/grafana.gpg] https://apt.grafana.com stable main" > /etc/apt/sources.list.d/grafana.list
  apt-get update -q >/dev/null
  apt-get install -y -q grafana >/dev/null
fi
if ! command -v cloudflared >/dev/null; then
  curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg -o /usr/share/keyrings/cloudflare-main.gpg
  echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main" > /etc/apt/sources.list.d/cloudflared.list
  apt-get update -q >/dev/null
  apt-get install -y -q cloudflared >/dev/null
fi
apt-get install -y -q lynis rkhunter debsums >/dev/null 2>&1 || true

# Each listens on 127.0.0.1 only.
cat > /etc/default/prometheus-node-exporter <<'C'
ARGS="--web.listen-address=127.0.0.1:9100 --collector.textfile.directory=/var/lib/prometheus/node-exporter --collector.systemd --collector.systemd.unit-include=(parley|caddy|postgresql@17-main|coturn|fail2ban|cloudflared|grafana-server|prometheus|prometheus-alertmanager|parley-alerts|ssh|unattended-upgrades)\\.service"
C
install -d -o prometheus -g prometheus -m 0775 /var/lib/prometheus/node-exporter
cat > /etc/default/prometheus-blackbox-exporter <<'C'
ARGS="--config.file /etc/prometheus/blackbox.yml --web.listen-address=127.0.0.1:9115"
C
cat > /etc/default/prometheus-alertmanager <<'C'
ARGS="--web.listen-address=127.0.0.1:9093 --cluster.listen-address= --storage.path=/var/lib/prometheus/alertmanager"
C
cat > /etc/default/prometheus <<'C'
ARGS="--web.listen-address=127.0.0.1:9090 --storage.tsdb.retention.time=60d --storage.tsdb.retention.size=4GB"
C
# The database's monitoring login: peer login as the prometheus user, read-only statistics.
sudo -u postgres psql -q -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'prometheus') THEN CREATE ROLE prometheus LOGIN; END IF; END $$;
GRANT pg_monitor TO prometheus;
SQL
cat > /etc/default/prometheus-postgres-exporter <<'C'
DATA_SOURCE_NAME="user=prometheus host=/var/run/postgresql dbname=parley sslmode=disable"
ARGS="--web.listen-address=127.0.0.1:9187"
C
echo "installed"

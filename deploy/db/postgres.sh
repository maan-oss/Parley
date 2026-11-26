#!/usr/bin/env bash
# Parley's own PostgreSQL on a fresh Ubuntu 24.04 server: the database the web servers connect to (HANDOFF.md, section 3).
# It sets up PostgreSQL, opens it only to the Parley servers' addresses, turns on TLS, tunes it to the machine, and backs
# it up continuously to an S3-compatible bucket (Cloudflare R2) with pgBackRest: every change is shipped within a minute,
# a full backup is taken each week and a differential one each night, and the last two weeks can be restored to any moment.
#
# The primary, once:
#   sudo APP_IPS="203.0.113.10 203.0.113.11" BACKUP_ENDPOINT=ACCOUNT.r2.cloudflarestorage.com BACKUP_BUCKET=parley-db \
#     BACKUP_KEY=... BACKUP_SECRET=... bash deploy/db/postgres.sh
# With no bucket yet (one server, the database beside the app), BACKUP_LOCAL=1 keeps the same encrypted backups in
# /var/lib/pgbackrest on this server instead; run it again later with the bucket's settings to move them off it:
#   sudo APP_IPS=127.0.0.1 BACKUP_LOCAL=1 bash deploy/db/postgres.sh
# A standby on a second server, which follows the primary and can take over:
#   sudo ROLE=replica PRIMARY_IP=198.51.100.20 REPLICATION_PASSWORD=... bash deploy/db/postgres.sh
#   (the primary needs the standby's address in REPLICA_IPS, given on its own run)
# Running it again is safe: each step checks what is already there. It prints the DATABASE_URL for the web servers.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "run as root (sudo)"; exit 1; fi
ROLE="${ROLE:-primary}"
PG="${PG_VERSION:-17}"
DB="${DB_NAME:-parley}"
DB_USER="${DB_USER:-parley}"
step() { printf '\n== %s\n' "$*"; }
export DEBIAN_FRONTEND=noninteractive
if [ "$ROLE" = primary ]; then
  : "${APP_IPS:?set APP_IPS to the public addresses of the Parley servers, separated by spaces}"
  if [ "${BACKUP_LOCAL:-0}" != 1 ]; then
    : "${BACKUP_ENDPOINT:?set BACKUP_ENDPOINT to the bucket host, e.g. ACCOUNT_ID.r2.cloudflarestorage.com (or BACKUP_LOCAL=1)}"
    : "${BACKUP_BUCKET:?set BACKUP_BUCKET to an empty bucket kept only for database backups}"
    : "${BACKUP_KEY:?set BACKUP_KEY to an access key with read and write on that bucket}"
    : "${BACKUP_SECRET:?set BACKUP_SECRET to the secret for that key}"
  fi
else
  : "${PRIMARY_IP:?set PRIMARY_IP to the IP address of the primary server}"
  : "${REPLICATION_PASSWORD:?set REPLICATION_PASSWORD to the standby password the primary printed}"
fi

step "PostgreSQL $PG from the PostgreSQL project's own packages, and pgBackRest"
if [ ! -f /etc/apt/sources.list.d/pgdg.list ]; then
  apt-get update -y
  apt-get install -y --no-install-recommends ca-certificates curl gnupg iptables-persistent ssl-cert
  install -d /usr/share/postgresql-common/pgdg
  curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc
  echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt noble-pgdg main" > /etc/apt/sources.list.d/pgdg.list
fi
apt-get update -y
apt-get install -y "postgresql-$PG" pgbackrest
CONF="/etc/postgresql/$PG/main"
DATA="/var/lib/postgresql/$PG/main"

step "Settings for this machine: memory, disk, connections, and the change log for backups and the standby"
ram_mb=$(awk '/MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
cpus=$(nproc)
cat > "$CONF/conf.d/10-parley.conf" <<CONF
# Written by deploy/db/postgres.sh for a ${ram_mb} MB, ${cpus}-CPU machine. Edit here, then: systemctl restart postgresql
listen_addresses = '*'
max_connections = 200
shared_buffers = $((ram_mb / 4))MB
effective_cache_size = $((ram_mb * 7 / 10))MB
maintenance_work_mem = $((ram_mb / 16 > 2048 ? 2048 : ram_mb / 16))MB
work_mem = 16MB
# NVMe: random reads cost little more than sequential ones, and many can be in flight.
random_page_cost = 1.1
effective_io_concurrency = 200
max_worker_processes = $((cpus > 8 ? cpus : 8))
max_parallel_workers = $cpus
max_parallel_workers_per_gather = $((cpus / 4 > 0 ? cpus / 4 : 1))
# Parley writes in short serializable transactions; spread checkpoints out so bursts of messages don't stall.
checkpoint_timeout = 15min
max_wal_size = 8GB
min_wal_size = 1GB
wal_compression = zstd
wal_level = replica
max_wal_senders = 10
max_replication_slots = 10
hot_standby = on
archive_mode = on
# Ship the change log at least once a minute, so a lost server costs at most a minute of messages.
archive_timeout = 60
archive_command = 'pgbackrest --stanza=parley archive-push %p'
ssl = on
ssl_cert_file = '/etc/ssl/certs/ssl-cert-snakeoil.pem'
ssl_key_file = '/etc/ssl/private/ssl-cert-snakeoil.key'
password_encryption = scram-sha-256
log_min_duration_statement = 500ms
log_checkpoints = on
log_lock_waits = on
CONF

if [ "$ROLE" = primary ]; then
  step "Backups: pgBackRest to the bucket, encrypted before they leave this machine"
  if [ ! -f /etc/parley-db/backup.pass ]; then
    install -d -m 0700 /etc/parley-db
    openssl rand -base64 48 | tr -d '\n' > /etc/parley-db/backup.pass
    chmod 0600 /etc/parley-db/backup.pass
  fi
  # pgBackRest reads /etc/pgbackrest/pgbackrest.conf first, so the settings go there.
  install -d -m 0750 -o postgres -g postgres /etc/pgbackrest
  if [ "${BACKUP_LOCAL:-0}" = 1 ]; then
    install -d -m 0750 -o postgres -g postgres /var/lib/pgbackrest
    repo="repo1-type=posix
repo1-path=/var/lib/pgbackrest"
  else
    repo="repo1-type=s3
repo1-s3-endpoint=$BACKUP_ENDPOINT
repo1-s3-bucket=$BACKUP_BUCKET
repo1-s3-region=auto
repo1-s3-key=$BACKUP_KEY
repo1-s3-key-secret=$BACKUP_SECRET
repo1-s3-uri-style=path
repo1-path=/pgbackrest"
  fi
  cat > /etc/pgbackrest/pgbackrest.conf <<CONF
[global]
$repo
repo1-retention-full=2
repo1-cipher-type=aes-256-cbc
repo1-cipher-pass=$(cat /etc/parley-db/backup.pass)
compress-type=zst
start-fast=y
archive-async=y
spool-path=/var/spool/pgbackrest
process-max=$((cpus > 4 ? 4 : cpus))
log-level-console=info

[parley]
pg1-path=$DATA
CONF
  chown postgres:postgres /etc/pgbackrest/pgbackrest.conf
  chmod 0640 /etc/pgbackrest/pgbackrest.conf
  install -d -o postgres -g postgres /var/spool/pgbackrest /var/log/pgbackrest

  step "The database, its owner, and the standby's login"
  systemctl restart postgresql
  if [ ! -f /etc/parley-db/db.pass ]; then openssl rand -hex 24 > /etc/parley-db/db.pass; chmod 0600 /etc/parley-db/db.pass; fi
  if [ ! -f /etc/parley-db/replication.pass ]; then openssl rand -hex 24 > /etc/parley-db/replication.pass; chmod 0600 /etc/parley-db/replication.pass; fi
  db_pass="$(cat /etc/parley-db/db.pass)"
  rep_pass="$(cat /etc/parley-db/replication.pass)"
  sudo -u postgres psql -v ON_ERROR_STOP=1 -q <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$DB_USER') THEN CREATE ROLE $DB_USER LOGIN; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'replicator') THEN CREATE ROLE replicator LOGIN REPLICATION; END IF;
END \$\$;
ALTER ROLE $DB_USER PASSWORD '$db_pass';
ALTER ROLE replicator PASSWORD '$rep_pass';
SQL
  sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = '$DB'" | grep -q 1 || sudo -u postgres createdb -O "$DB_USER" "$DB"

  step "Who may connect: the Parley servers to the database, the standby to the change stream, all over TLS"
  hba="$CONF/pg_hba.conf"
  sed -i '/# parley-managed/d' "$hba"
  for ip in $APP_IPS; do echo "hostssl $DB $DB_USER $ip/32 scram-sha-256 # parley-managed" >> "$hba"; done
  for ip in ${REPLICA_IPS:-}; do echo "hostssl replication replicator $ip/32 scram-sha-256 # parley-managed" >> "$hba"; done
  systemctl restart postgresql

  step "First backup (a full one), then the schedule: full on Sundays, differential every other night"
  sudo -u postgres pgbackrest --stanza=parley stanza-create
  sudo -u postgres pgbackrest --stanza=parley check
  if ! sudo -u postgres pgbackrest --stanza=parley info --output=json | grep -q '"label"'; then
    sudo -u postgres pgbackrest --stanza=parley --type=full backup
  fi
  cat > /etc/cron.d/parley-db-backup <<'CRON'
# pgBackRest (deploy/db/postgres.sh). Logs: /var/log/pgbackrest
30 2 * * 0 postgres pgbackrest --stanza=parley --type=full backup
30 2 * * 1-6 postgres pgbackrest --stanza=parley --type=diff backup
CRON
  allow_from="$APP_IPS ${REPLICA_IPS:-}"
else
  step "Standby: a copy of the primary that follows it, ready to take over"
  systemctl stop postgresql
  if [ ! -f "$DATA/standby.signal" ]; then
    rm -rf "${DATA:?}"/*
    sudo -u postgres env PGPASSWORD="$REPLICATION_PASSWORD" pg_basebackup -h "$PRIMARY_IP" -U replicator -D "$DATA" \
      -X stream -R -C -S "standby_$(hostname | tr -c 'a-z0-9_\n' '_')" --checkpoint=fast -P
  fi
  # A standby doesn't ship the change log itself; the primary does.
  sed -i "s|^archive_command = .*|archive_command = '/bin/true'|" "$CONF/conf.d/10-parley.conf"
  systemctl start postgresql
  allow_from="$PRIMARY_IP"
fi

step "Firewall: PostgreSQL (5432) only from the addresses above; SSH stays open"
iptables -D INPUT -p tcp --dport 5432 -j DROP 2>/dev/null || true
for ip in $allow_from; do
  iptables -C INPUT -p tcp -s "$ip" --dport 5432 -j ACCEPT 2>/dev/null || iptables -I INPUT -p tcp -s "$ip" --dport 5432 -j ACCEPT
done
iptables -A INPUT -p tcp --dport 5432 -j DROP
netfilter-persistent save

step "Done"
if [ "$ROLE" = primary ]; then
  ip="$(curl -fsS4 https://ifconfig.me || hostname -I | awk '{ print $1 }')"
  echo "DATABASE_URL for the web servers (keep it secret):"
  echo "  postgres://$DB_USER:$(cat /etc/parley-db/db.pass)@$ip:5432/$DB?sslmode=require"
  echo "Standby password (for ROLE=replica on the second server): $(cat /etc/parley-db/replication.pass)"
  echo "Backup encryption passphrase: /etc/parley-db/backup.pass. Copy it somewhere safe off this server:"
  echo "without it the backups in the bucket can't be read."
fi

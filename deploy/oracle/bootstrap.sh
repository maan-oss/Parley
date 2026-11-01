#!/usr/bin/env bash
# One-time setup of a Parley server on a fresh Ubuntu 24.04 VM (Oracle Cloud Always Free, Ampere A1, arm64).
# deploy.sh runs it as root from the unpacked repository:
#   sudo PARLEY_DOMAIN=parley.example.com PARLEY_PUBLIC_IP=203.0.113.10 bash deploy/oracle/bootstrap.sh
# Running it again is safe: each step checks what is already there before it changes anything.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "run as root (sudo)"; exit 1; fi
: "${PARLEY_DOMAIN:?set PARLEY_DOMAIN to the hostname people will use}"
: "${PARLEY_PUBLIC_IP:?set PARLEY_PUBLIC_IP to the public IPv4 address of the VM}"

HERE="$(cd "$(dirname "$0")" && pwd)"
NODE_VERSION=22.22.0
export DEBIAN_FRONTEND=noninteractive
step() { printf '\n== %s\n' "$*"; }

step "Packages"
apt-get update -y
apt-get upgrade -y
apt-get install -y --no-install-recommends \
  ca-certificates curl gnupg xz-utils openssl rsync cron \
  build-essential python3 python3-pip ninja-build \
  postgresql-16 iptables-persistent unattended-upgrades rclone

step "Swap, a safety net for memory spikes"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

step "Kernel settings for many open connections and media packets"
cat > /etc/sysctl.d/99-parley.conf <<'EOF'
net.core.somaxconn = 4096
net.core.netdev_max_backlog = 5000
net.ipv4.tcp_max_syn_backlog = 4096
net.core.rmem_max = 4194304
net.core.wmem_max = 4194304
net.ipv4.ip_local_port_range = 10240 65535
net.ipv4.tcp_fin_timeout = 15
fs.file-max = 1000000
vm.swappiness = 10
EOF
sysctl --system >/dev/null

step "Node.js $NODE_VERSION (pinned, checked against the published SHA-256 sums)"
case "$(uname -m)" in
  aarch64) NODE_ARCH=arm64 ;;
  x86_64) NODE_ARCH=x64 ;;
  *) echo "unsupported CPU: $(uname -m)"; exit 1 ;;
esac
if [ "$(/usr/local/bin/node -v 2>/dev/null || true)" != "v$NODE_VERSION" ]; then
  tmp="$(mktemp -d)"
  base="https://nodejs.org/dist/v$NODE_VERSION"
  (
    cd "$tmp"
    curl -fsSLO "$base/node-v$NODE_VERSION-linux-$NODE_ARCH.tar.xz"
    curl -fsSLO "$base/SHASUMS256.txt"
    grep " node-v$NODE_VERSION-linux-$NODE_ARCH.tar.xz\$" SHASUMS256.txt | sha256sum -c -
    tar -xJf "node-v$NODE_VERSION-linux-$NODE_ARCH.tar.xz" -C /usr/local --strip-components=1
  )
  rm -rf "$tmp"
fi
node -v

step "meson, the build tool mediasoup uses for its call media worker"
command -v meson >/dev/null || python3 -m pip install --break-system-packages --quiet meson

step "Caddy: HTTPS for the domain, compression, and the reverse proxy"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

step "PostgreSQL 16, local to this VM and tuned for it"
install -d -m 0755 /etc/postgresql/16/main/conf.d
install -m 0644 "$HERE/postgres-parley.conf" /etc/postgresql/16/main/conf.d/90-parley.conf
systemctl restart postgresql

step "The parley user, folders, and the server settings"
id parley >/dev/null 2>&1 || useradd --system --create-home --home-dir /var/lib/parley --shell /usr/sbin/nologin parley
install -d -o parley -g parley -m 0750 /var/lib/parley /var/lib/parley/blobs
install -d -o root -g parley -m 0750 /etc/parley
install -d -o parley -g parley -m 0755 /opt/parley

if [ ! -f /etc/parley/parley.env ]; then
  role_exists="$(runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'parley'")"
  if [ -n "$role_exists" ]; then
    echo "The database role parley already exists, but /etc/parley/parley.env is missing. Restore the env file or drop the role."
    exit 1
  fi
  dbpass="$(openssl rand -hex 24)"
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 -q -c "CREATE ROLE parley LOGIN PASSWORD '$dbpass'"
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 -q -c "CREATE DATABASE parley OWNER parley"
  sed -e "s|@DATABASE_URL@|postgres://parley:$dbpass@127.0.0.1:5432/parley|" "$HERE/parley.env.example" > /etc/parley/parley.env
  chown root:parley /etc/parley/parley.env
  chmod 0640 /etc/parley/parley.env
fi
# The address and domain can change; keep these two lines in step with them on every run.
sed -i \
  -e "s|^PARLEY_PUBLIC_URL=.*|PARLEY_PUBLIC_URL=https://$PARLEY_DOMAIN|" \
  -e "s|^PARLEY_SFU_ANNOUNCED_IP=.*|PARLEY_SFU_ANNOUNCED_IP=$PARLEY_PUBLIC_IP|" \
  /etc/parley/parley.env

step "Services: Parley (systemd) and Caddy"
install -m 0644 "$HERE/parley.service" /etc/systemd/system/parley.service
systemctl daemon-reload
systemctl enable parley.service
# Behind Cloudflare's proxy, a free origin certificate from Cloudflare can take the place of Caddy's own. Use it only with
# the proxy on: browsers that reach the VM directly don't trust Cloudflare's origin certificates.
tls_line=""
if [ -s /etc/parley/origin.pem ] && [ -s /etc/parley/origin.key ]; then
  install -m 0644 /etc/parley/origin.pem /etc/caddy/origin.pem
  install -m 0640 -o root -g caddy /etc/parley/origin.key /etc/caddy/origin.key
  tls_line="tls /etc/caddy/origin.pem /etc/caddy/origin.key"
  echo "Using the Cloudflare origin certificate in /etc/parley/origin.pem."
fi
sed -e "s|@DOMAIN@|$PARLEY_DOMAIN|g" -e "s|@TLS@|$tls_line|" "$HERE/Caddyfile.template" > /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile
systemctl enable --now caddy
systemctl reload caddy

step "Nightly database backup: encrypted, 14 days here, and copied to R2 once backup.env is filled in"
install -m 0755 "$HERE/parley-backup" /usr/local/sbin/parley-backup
install -m 0755 "$HERE/parley-restore" /usr/local/sbin/parley-restore
install -d -o postgres -g postgres -m 0750 /var/backups/parley
if [ ! -s /etc/parley/backup.key ]; then
  (umask 077 && openssl rand -base64 48 > /etc/parley/backup.key)
  echo "Made /etc/parley/backup.key. Copy it into your password manager now. Without it, no backup can be opened."
fi
chmod 0600 /etc/parley/backup.key
if [ ! -f /etc/parley/backup.env ]; then
  install -m 0600 "$HERE/backup.env.example" /etc/parley/backup.env
  echo "Made /etc/parley/backup.env. Fill in the R2 backup values, or backups stay on this VM only."
fi
chmod 0600 /etc/parley/backup.env
cat > /etc/cron.d/parley-backup <<'EOF'
# Nightly dump of the Parley database, in UTC.
17 3 * * * root /usr/local/sbin/parley-backup
EOF
chmod 0644 /etc/cron.d/parley-backup

step "Firewall: web (TCP 80 and 443), HTTP/3 (UDP 443), and call media (TCP and UDP 40000-40999)"
# Ubuntu's image ends the INPUT chain with a REJECT rule, so each port is inserted above it.
open_port() {
  local proto="$1" port="$2"
  if iptables -C INPUT -p "$proto" --dport "$port" -m state --state NEW -j ACCEPT 2>/dev/null; then return 0; fi
  local line
  line="$(iptables -L INPUT --line-numbers -n | awk '$2 == "REJECT" { print $1; exit }')"
  if [ -n "$line" ]; then
    iptables -I INPUT "$line" -p "$proto" --dport "$port" -m state --state NEW -j ACCEPT
  else
    iptables -A INPUT -p "$proto" --dport "$port" -m state --state NEW -j ACCEPT
  fi
}
open_port tcp 80
open_port tcp 443
open_port udp 443
open_port tcp 40000:40999
open_port udp 40000:40999
netfilter-persistent save

step "Done"
echo "Next: deploy.sh uploads the code, builds it on this VM and starts Parley."

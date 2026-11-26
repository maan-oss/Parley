#!/usr/bin/env bash
# One-time setup of a Parley server on a fresh Ubuntu 24.04 VM with a public IPv4 address (Contabo in Mumbai, see
# HANDOFF.md section 3; any provider works). The database is on its own server (deploy/db/postgres.sh) or a managed
# service, not this VM, so the first run needs its connection string. deploy.sh runs it as root from the unpacked repository:
#   sudo PARLEY_DOMAIN=chat.example.com PARLEY_PUBLIC_IP=203.0.113.10 DATABASE_URL='postgres://...?sslmode=require' \
#     bash deploy/vm/bootstrap.sh
# With PARLEY_TURN=1 it also runs a TURN relay (coturn) on this VM, for the calls that can't connect directly (about one in
# five, behind strict mobile or office networks), and points Parley at it. Bandwidth on this VM is not metered, so relayed
# calls cost nothing extra here; a metered TURN service would bill each relayed GB.
# Running it again is safe: each step checks what is already there before it changes anything.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "run as root (sudo)"; exit 1; fi
: "${PARLEY_DOMAIN:?set PARLEY_DOMAIN to the hostname people will use}"
: "${PARLEY_PUBLIC_IP:?set PARLEY_PUBLIC_IP to the public IPv4 address of the VM}"
if [ ! -f /etc/parley/parley.env ]; then
  : "${DATABASE_URL:?set DATABASE_URL (deploy.sh --db) to the database connection string, with sslmode=require}"
fi

HERE="$(cd "$(dirname "$0")" && pwd)"
NODE_VERSION=22.22.0
export DEBIAN_FRONTEND=noninteractive
step() { printf '\n== %s\n' "$*"; }

step "Packages"
apt-get update -y
apt-get upgrade -y
apt-get install -y --no-install-recommends \
  ca-certificates curl gnupg xz-utils rsync \
  build-essential python3 python3-pip ninja-build \
  iptables-persistent unattended-upgrades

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

step "The parley user, folders, and the server settings"
id parley >/dev/null 2>&1 || useradd --system --create-home --home-dir /var/lib/parley --shell /usr/sbin/nologin parley
install -d -o parley -g parley -m 0750 /var/lib/parley /var/lib/parley/blobs
install -d -o root -g parley -m 0750 /etc/parley
install -d -o parley -g parley -m 0755 /opt/parley

if [ ! -f /etc/parley/parley.env ]; then
  # The connection string may hold characters sed treats specially, so they are escaped before it goes in.
  db_escaped="$(printf '%s' "$DATABASE_URL" | sed -e 's/[\/&|]/\\&/g')"
  sed -e "s|@DATABASE_URL@|$db_escaped|" "$HERE/parley.env.example" > /etc/parley/parley.env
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
# If Cloudflare's proxy is ever turned on, a free origin certificate from Cloudflare can take the place of Caddy's own.
# Use it only with the proxy on: browsers that reach the VM directly don't trust Cloudflare's origin certificates.
tls_line=""
if [ -s /etc/parley/origin.pem ] && [ -s /etc/parley/origin.key ]; then
  install -m 0644 /etc/parley/origin.pem /etc/caddy/origin.pem
  install -m 0640 -o root -g caddy /etc/parley/origin.key /etc/caddy/origin.key
  tls_line="tls /etc/caddy/origin.pem /etc/caddy/origin.key"
  echo "Using the Cloudflare origin certificate in /etc/parley/origin.pem."
fi
sed -e "s|@DOMAIN@|$PARLEY_DOMAIN|g" -e "s|@TLS@|$tls_line|" "$HERE/Caddyfile.template" > /etc/caddy/Caddyfile
install -d -m 0750 -o root -g caddy /etc/caddy/parley.d
# www.<domain> only sends visitors on to the main address, path kept. It is added when the www name points at this same
# server, so Caddy can get its certificate; without that, Caddy would keep trying and failing to get one.
www_ip="$(getent ahostsv4 "www.$PARLEY_DOMAIN" | awk 'NR==1{print $1}')"
if [ -n "$www_ip" ] && [ "$www_ip" = "$(getent ahostsv4 "$PARLEY_DOMAIN" | awk 'NR==1{print $1}')" ]; then
  printf '\nwww.%s {\n\theader Strict-Transport-Security "max-age=31536000"\n\theader -Server\n\tredir https://%s{uri} permanent\n}\n' \
    "$PARLEY_DOMAIN" "$PARLEY_DOMAIN" >> /etc/caddy/Caddyfile
fi
caddy validate --config /etc/caddy/Caddyfile
systemctl enable --now caddy
systemctl reload caddy

if [ "${PARLEY_TURN:-0}" = 1 ]; then
  step "TURN relay (coturn) for calls that can't connect directly"
  apt-get install -y --no-install-recommends coturn
  if [ ! -s /etc/parley/turn.secret ]; then
    openssl rand -hex 32 > /etc/parley/turn.secret
    chown root:parley /etc/parley/turn.secret
    chmod 0640 /etc/parley/turn.secret
  fi
  turn_secret="$(cat /etc/parley/turn.secret)"
  # Parley signs a credential for each person that runs out within the hour (app/actions.ts, iceServers); coturn checks
  # it with the same secret. The relay never reaches private or local addresses, so it can't be used to probe this network.
  cat > /etc/turnserver.conf <<CONF
listening-port=3478
listening-ip=0.0.0.0
external-ip=$PARLEY_PUBLIC_IP
relay-ip=$PARLEY_PUBLIC_IP
min-port=49152
max-port=49999
realm=$PARLEY_DOMAIN
use-auth-secret
static-auth-secret=$turn_secret
fingerprint
no-cli
no-tls
no-dtls
no-multicast-peers
stale-nonce=600
user-quota=12
total-quota=1200
max-bps=1500000
denied-peer-ip=0.0.0.0-0.255.255.255
denied-peer-ip=10.0.0.0-10.255.255.255
denied-peer-ip=100.64.0.0-100.127.255.255
denied-peer-ip=127.0.0.0-127.255.255.255
denied-peer-ip=169.254.0.0-169.254.255.255
denied-peer-ip=172.16.0.0-172.31.255.255
denied-peer-ip=192.168.0.0-192.168.255.255
denied-peer-ip=::1
denied-peer-ip=fc00::-fdff:ffff:ffff:ffff:ffff:ffff:ffff:ffff
denied-peer-ip=fe80::-febf:ffff:ffff:ffff:ffff:ffff:ffff:ffff
simple-log
log-file=/var/log/turnserver.log
CONF
  sed -i 's/^#\?TURNSERVER_ENABLED=.*/TURNSERVER_ENABLED=1/' /etc/default/coturn 2>/dev/null || true
  systemctl enable coturn
  systemctl restart coturn
  turn_urls="turn:$PARLEY_DOMAIN:3478?transport=udp,turn:$PARLEY_DOMAIN:3478?transport=tcp"
  for kv in "PARLEY_TURN_URLS=$turn_urls" "PARLEY_TURN_SECRET=$turn_secret"; do
    key="${kv%%=*}"
    sed -i "/^#\? *$key=/d" /etc/parley/parley.env
    echo "$kv" >> /etc/parley/parley.env
  done
fi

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
if [ "${PARLEY_TURN:-0}" = 1 ]; then
  open_port udp 3478
  open_port tcp 3478
  open_port udp 49152:49999
fi
netfilter-persistent save

step "Done"
echo "Next: deploy.sh uploads the code, builds it on this VM and starts Parley."
echo "Backups: the database server ships its own to the bucket (deploy/db/postgres.sh), or the managed service keeps them."
echo "Files are in R2. See HANDOFF.md, section 3."

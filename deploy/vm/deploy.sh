#!/usr/bin/env bash
# Ships Parley to the VM and starts it. Run from the repository root, on a machine that can SSH to the VM:
#   deploy/vm/deploy.sh --host root@203.0.113.10 --domain parley.example.com --ip 203.0.113.10 --turn
# The first run also sets the VM up (bootstrap.sh), and needs the database's address once:
#   --db 'postgres://parley:...@198.51.100.20:5432/parley?sslmode=require'
# --turn runs the call relay (coturn) on this VM. Later runs build the new version beside the running one and swap it in,
# so the restart is the only pause.
set -euo pipefail

host=""; domain=""; ip=""; db=""; turn=0
while [ $# -gt 0 ]; do
  case "$1" in
    --host) host="$2"; shift 2 ;;
    --domain) domain="$2"; shift 2 ;;
    --ip) ip="$2"; shift 2 ;;
    --db) db="$2"; shift 2 ;;
    --turn) turn=1; shift ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
done
if [ -z "$host" ] || [ -z "$domain" ] || [ -z "$ip" ]; then
  echo "usage: deploy/vm/deploy.sh --host user@ip --domain name --ip ip [--db postgres://...] [--turn]"; exit 1
fi
if [ ! -f package.json ] || [ ! -d deploy/vm ]; then echo "run from the repository root"; exit 1; fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
tar -czf "$tmp/parley.tgz" \
  --exclude=./node_modules --exclude=./.next --exclude='./.next-*' --exclude=./data \
  --exclude=./android --exclude=./ios --exclude=./native-www --exclude=./scratchpad \
  --exclude=./e2e --exclude=./.git --exclude='./.env*' --exclude='./*.apk' --exclude='./*.zip' \
  --exclude='*.tsbuildinfo' .
echo "uploading $(du -h "$tmp/parley.tgz" | cut -f1)"
scp -q "$tmp/parley.tgz" "$host:/tmp/parley.tgz"

ssh "$host" bash -s <<REMOTE
set -euo pipefail
sudo rm -rf /opt/parley-src
sudo mkdir -p /opt/parley-src
sudo tar -xzf /tmp/parley.tgz -C /opt/parley-src
rm -f /tmp/parley.tgz

sudo PARLEY_DOMAIN='$domain' PARLEY_PUBLIC_IP='$ip' DATABASE_URL='$db' PARLEY_TURN='$turn' bash /opt/parley-src/deploy/vm/bootstrap.sh

echo "== Build (in its own folder: the running server keeps its files, node_modules included, until the swap)"
sudo rm -rf /opt/parley-next
sudo rsync -a --exclude node_modules --exclude '.next*' /opt/parley-src/ /opt/parley-next/
sudo chown -R parley:parley /opt/parley-next
# Settings marked Build in the README (NEXT_PUBLIC_*, the Google Maps key) are read from the server's settings file here,
# since they are written into the build, and so is the server-call key (keys.sh), which keeps the calls' names from build to build.
sudo -u parley bash -c 'set -a; . <(grep -E "^(NEXT_PUBLIC_[A-Z0-9_]+|NEXT_SERVER_ACTIONS_ENCRYPTION_KEY)=" /etc/parley/parley.env || true); set +a; cd /opt/parley-next && PIP_BREAK_SYSTEM_PACKAGES=1 npm ci --include=dev && NODE_OPTIONS=--max-old-space-size=3072 NODE_ENV=production npm run build && npm prune --omit=dev'

echo "== Keep the last builds' scripts, styles and language files for pages still open on them"
# A tab open across the deploy still runs the last build and loads its files as it goes; without them it fails to draw
# (the page then loads again by itself, lib/new-build.ts). Their names are hashes of their contents, so no file of the new
# build is replaced (-n). They keep their own dates (-a), and any older than 14 days that the new build doesn't use goes.
# The service worker keeps only the new build's own files (scripts/build-files.mjs lists them before these are added).
for dir in .next/static public/i18n; do
  if [ -d "/opt/parley/\$dir" ] && [ -d "/opt/parley-next/\$dir" ]; then
    sudo -u parley cp -a -n "/opt/parley/\$dir/." "/opt/parley-next/\$dir/"
    sudo -u parley find "/opt/parley-next/\$dir" -type f -mtime +14 -delete
  fi
done

echo "== Let Caddy send the build's scripts and styles itself"
# Caddy serves /_next/static from disk (Caddyfile.template). It may pass through .next (not list it) and read static/, which is
# what every browser downloads anyway; the rest of the build stays Parley's alone.
sudo chmod o+x /opt/parley-next/.next
sudo chmod -R o+rX /opt/parley-next/.next/static

echo "== Swap in the new build and restart"
sudo rm -rf /opt/parley-old
if [ -d /opt/parley ]; then sudo mv /opt/parley /opt/parley-old; fi
sudo mv /opt/parley-next /opt/parley
# The sandbox (parley.service) lets Parley write only here and in its data and build cache.
sudo install -d -o parley -g parley -m 0750 /opt/parley/.parley-cache
sudo systemctl restart parley
sudo rm -rf /opt/parley-old
sudo systemctl reload caddy
sleep 6
curl -fsS -o /dev/null http://127.0.0.1:3000/welcome && echo "local check: the server answers"
REMOTE

echo "Deployed. Check it from outside with: deploy/vm/verify.sh $domain"

#!/usr/bin/env bash
# Ships Parley to the VM and starts it. Run from the repository root, on a machine that can SSH to the VM:
#   deploy/vm/deploy.sh --host ubuntu@203.0.113.10 --domain parley.example.com --ip 203.0.113.10
# The first run also sets the VM up (bootstrap.sh). Later runs build the new version beside the running one and swap
# it in, so the restart is the only pause.
set -euo pipefail

host=""; domain=""; ip=""
while [ $# -gt 0 ]; do
  case "$1" in
    --host) host="$2"; shift 2 ;;
    --domain) domain="$2"; shift 2 ;;
    --ip) ip="$2"; shift 2 ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
done
if [ -z "$host" ] || [ -z "$domain" ] || [ -z "$ip" ]; then
  echo "usage: deploy/vm/deploy.sh --host user@ip --domain name --ip ip"; exit 1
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

sudo PARLEY_DOMAIN='$domain' PARLEY_PUBLIC_IP='$ip' bash /opt/parley-src/deploy/vm/bootstrap.sh

echo "== Build (in its own folder: the running server keeps its files, node_modules included, until the swap)"
sudo rm -rf /opt/parley-next
sudo rsync -a --exclude node_modules --exclude '.next*' /opt/parley-src/ /opt/parley-next/
sudo chown -R parley:parley /opt/parley-next
sudo -u parley bash -c 'cd /opt/parley-next && PIP_BREAK_SYSTEM_PACKAGES=1 npm ci --include=dev && NODE_ENV=production npm run build && npm prune --omit=dev'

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

echo "== Swap in the new build and restart"
sudo rm -rf /opt/parley-old
if [ -d /opt/parley ]; then sudo mv /opt/parley /opt/parley-old; fi
sudo mv /opt/parley-next /opt/parley
sudo systemctl restart parley
sudo rm -rf /opt/parley-old
sudo systemctl reload caddy
sleep 6
curl -fsS -o /dev/null http://127.0.0.1:3000/welcome && echo "local check: the server answers"
REMOTE

echo "Deployed. Check it from outside with: deploy/vm/verify.sh $domain"

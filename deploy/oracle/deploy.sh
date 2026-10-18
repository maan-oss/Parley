#!/usr/bin/env bash
# Ships Parley to the VM and starts it. Run from the repository root, on a machine that can SSH to the VM:
#   deploy/oracle/deploy.sh --host ubuntu@203.0.113.10 --domain parley.example.com --ip 203.0.113.10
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
  echo "usage: deploy/oracle/deploy.sh --host user@ip --domain name --ip ip"; exit 1
fi
if [ ! -f package.json ] || [ ! -d deploy/oracle ]; then echo "run from the repository root"; exit 1; fi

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

sudo PARLEY_DOMAIN='$domain' PARLEY_PUBLIC_IP='$ip' bash /opt/parley-src/deploy/oracle/bootstrap.sh

sudo rsync -a --delete --exclude node_modules --exclude '.next*' /opt/parley-src/ /opt/parley/
sudo chown -R parley:parley /opt/parley

echo "== Build (a new folder beside the running one)"
sudo -u parley bash -c 'cd /opt/parley && PIP_BREAK_SYSTEM_PACKAGES=1 npm ci --include=dev && PARLEY_DIST_DIR=.next-next NODE_ENV=production npm run build && npm prune --omit=dev'

echo "== Swap in the new build and restart"
sudo -u parley bash -c 'cd /opt/parley && rm -rf .next-old && { [ ! -d .next ] || mv .next .next-old; } && mv .next-next .next && rm -rf .next-old'
sudo systemctl restart parley
sudo systemctl reload caddy
sleep 6
curl -fsS -o /dev/null http://127.0.0.1:3000/welcome && echo "local check: the server answers"
REMOTE

echo "Deployed. Check it from outside with: deploy/oracle/verify.sh $domain"

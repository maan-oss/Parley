#!/usr/bin/env bash
# Makes, on the server, the keys Parley keeps for good, once each: the data key (it seals phone numbers, two-step secrets
# and sign-in addresses), the archive key (it seals old messages), the server-call key (keeps the app's server calls'
# names from build to build), the key-directory key (browsers remember it), and the web push pair. Each is written into /etc/parley/parley.env only if
# it isn't there yet, and none is printed: copy /etc/parley/parley.env to your password manager. Run as root:
#   sudo bash deploy/vm/keys.sh
set -euo pipefail
ENV=/etc/parley/parley.env
[ -f "$ENV" ] || { echo "no $ENV yet: run deploy.sh first"; exit 1; }
has() { grep -qE "^$1=.+" "$ENV"; }
put() { sed -i "/^#\? *$1=/d" "$ENV"; printf '%s=%s\n' "$1" "$2" >> "$ENV"; }
cd /opt/parley
# Without PARLEY_DATA_KEY the server keeps its own in /opt/parley/data, which the next deploy replaces: adopt that one if
# it was made already, so nothing it sealed is lost.
if ! has PARLEY_DATA_KEY; then
  if [ -s /opt/parley/data/data.key ]; then put PARLEY_DATA_KEY "$(tr -d '\n' < /opt/parley/data/data.key)"; echo "kept the data key the server made"
  else put PARLEY_DATA_KEY "$(openssl rand -hex 32)"; echo "made the data key"; fi
fi
if ! has PARLEY_ARCHIVE_KEY; then put PARLEY_ARCHIVE_KEY "$(openssl rand -hex 32)"; echo "made the archive key"; fi
# Names the app's server calls the same in every build (Next.js takes it as their salt), so a page still open on the last
# build keeps working across a deploy instead of finding its calls gone. Read at build time too (deploy.sh).
if ! has NEXT_SERVER_ACTIONS_ENCRYPTION_KEY; then put NEXT_SERVER_ACTIONS_ENCRYPTION_KEY "$(openssl rand -base64 32)"; echo "made the server-call key"; fi
if ! has PARLEY_KT_SIGNING_KEY; then
  put PARLEY_KT_SIGNING_KEY "$(node -e "console.log(require('crypto').generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'der'}).toString('base64'))")"
  echo "made the key-directory key"
fi
if ! has PARLEY_VAPID_PRIVATE; then
  pair="$(node -e "const w=require('web-push');const k=w.generateVAPIDKeys();console.log(k.publicKey+' '+k.privateKey)")"
  put PARLEY_VAPID_PUBLIC "${pair%% *}"
  put PARLEY_VAPID_PRIVATE "${pair##* }"
  echo "made the web push pair"
fi
chown root:parley "$ENV"
chmod 0640 "$ENV"

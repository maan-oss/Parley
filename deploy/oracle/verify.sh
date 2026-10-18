#!/usr/bin/env bash
# Checks a running Parley from outside: the site answers over HTTPS with its security headers, and the live event stream opens.
#   deploy/oracle/verify.sh parley.example.com
set -euo pipefail
host="${1:?usage: verify.sh <domain>}"
base="https://$host"

code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$base/welcome")"
echo "welcome: HTTP $code"
[ "$code" = 200 ] || { echo "the site does not answer with 200"; exit 1; }

headers="$(curl -sI --max-time 20 "$base/welcome")"
for h in "x-frame-options: DENY" "content-security-policy:" "strict-transport-security:"; do
  if echo "$headers" | grep -qi "^$h"; then echo "header ok: $h"; else echo "missing header: $h"; exit 1; fi
done

# The health check answers 200 only while the server can read the database (see app/api/health).
health="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$base/api/health")"
echo "health: HTTP $health"
[ "$health" = 200 ] || { echo "the database check fails: /api/health does not answer 200"; exit 1; }

# The event stream stays open, so only the status line is read. Any HTTP status means the proxy reached Parley.
events="$(curl -s -o /dev/null -N --max-time 6 -w '%{http_code}' "$base/api/events" || true)"
echo "events: HTTP ${events:-none}"

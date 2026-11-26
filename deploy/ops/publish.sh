#!/usr/bin/env bash
# Lists the files the PC downloads (index.json), copies new reports and copies to R2, and keeps a year of reports.
set -uo pipefail
OUT=/var/lib/parley-ops/out
find "$OUT/reports" -type f -mtime +400 -delete 2>/dev/null
cd "$OUT"
find . -type f ! -name index.json -printf '%P\t%s\n' | sort | jq -R -s '{files: [split("\n")[] | select(length > 0) | split("\t") | {path: .[0], size: (.[1] | tonumber)}]}' > index.json.tmp && mv index.json.tmp index.json
chgrp -R caddy "$OUT" && chmod -R g+rX "$OUT"
bash -c 'set -a; . /etc/parley/parley.env; set +a; /usr/local/bin/node /usr/local/lib/parley-ops/r2-copy.mjs' >/dev/null 2>&1 || true

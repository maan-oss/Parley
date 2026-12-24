#!/usr/bin/env bash
# Publishes Parley from GitHub with no computer of Maan's needed. A timer runs this once a minute on the server. It asks GitHub for
# two branches, with a key that can only read this one repository:
#   live   the website: a new commit there is built and swapped in, and the last build comes back by itself if the new one won't answer
#   play   the app: parley.aab in parts, with play.json (track, name, notes), sent to Google Play (play-upload.mjs)
# Nothing from the repository runs as root: the build runs as `parley`, and this file is the copy install.sh put in
# /usr/local/lib/parley-publish. Changes to the server itself (deploy/vm, deploy/pull) are not taken from here: they need SSH.
set -uo pipefail
HOME_DIR=/var/lib/parley-publish; GIT=$HOME_DIR/repo.git; LIB=/usr/local/lib/parley-publish
export GIT_SSH_COMMAND="ssh -i /etc/parley-publish/github -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$LIB/known_hosts"
export GIT_TERMINAL_PROMPT=0
exec 9>/run/parley-publish.lock; flock -n 9 || exit 0
say() { # part, commit, state, step
  node -e 'const fs=require("fs"),f=process.argv[1];let s={};try{s=JSON.parse(fs.readFileSync(f,"utf8"))}catch{};const [,,part,of,state,step]=process.argv;s[part]={of,state,step,at:new Date().toISOString()};fs.writeFileSync(f+".new",JSON.stringify(s));fs.renameSync(f+".new",f)' "$HOME_DIR/status.json" "$1" "$2" "$3" "$4"
  chmod 0644 "$HOME_DIR/status.json"; echo "$(date -u +%FT%TZ) $*"
}
refs=$(timeout 40 git ls-remote "$(cat /etc/parley-publish/repo)" refs/heads/live refs/heads/play) || exit 0
want() { awk -v r="refs/heads/$1" '$2==r{print $1}' <<<"$refs"; }
take() { timeout 900 git --git-dir="$GIT" fetch --depth 1 --force "$(cat /etc/parley-publish/repo)" "$1:refs/heads/$1"; }

web() {
  local c=$1 next=/opt/parley-next app=/opt/parley old=/opt/parley-old
  say web "$c" working "fetching"; take live || { say web "$c" failed "fetching"; return 1; }
  c=$(git --git-dir="$GIT" rev-parse refs/heads/live)
  rm -rf "$next"; install -d "$next"
  git --git-dir="$GIT" archive "$c" -- . ':(exclude)native' ':(exclude)android' ':(exclude)ios' ':(exclude)e2e' ':(exclude)design' | tar -x -C "$next" || { say web "$c" failed "unpacking"; return 1; }
  chown -R parley:parley "$next"
  say web "$c" working "building"
  if ! sudo -u parley bash -c 'set -a; . <(grep -E "^(NEXT_PUBLIC_[A-Z0-9_]+|NEXT_SERVER_ACTIONS_ENCRYPTION_KEY)=" /etc/parley/parley.env || true); set +a; cd /opt/parley-next && PIP_BREAK_SYSTEM_PACKAGES=1 npm ci --include=dev --no-audit --no-fund && NODE_OPTIONS=--max-old-space-size=3072 NODE_ENV=production npm run build && npm prune --omit=dev' > "$HOME_DIR/build.log" 2>&1; then
    say web "$c" failed "building"; rm -rf "$next"; return 1
  fi
  # The last build's files stay for pages still open on them.
  for dir in .next/static public/i18n; do
    if [ -d "$app/$dir" ] && [ -d "$next/$dir" ]; then
      sudo -u parley cp -a -n "$app/$dir/." "$next/$dir/"; sudo -u parley find "$next/$dir" -type f -mtime +14 -delete
    fi
  done
  chmod o+x "$next/.next"; chmod -R o+rX "$next/.next/static"
  sudo -u parley install -d -m 0750 "$next/.parley-cache"
  say web "$c" working "swapping in"
  rm -rf "$old"; mv "$app" "$old" && mv "$next" "$app" || { [ -d "$app" ] || mv "$old" "$app"; say web "$c" failed "swapping in"; return 1; }
  systemctl restart parley
  for _ in $(seq 30); do
    sleep 2
    if curl -fsS -m 5 -o /dev/null http://127.0.0.1:3000/welcome; then rm -rf "$old"; say web "$c" live "done"; return 0; fi
  done
  rm -rf "$HOME_DIR/refused"; mv "$app" "$HOME_DIR/refused"; mv "$old" "$app"; systemctl restart parley
  say web "$c" failed "it did not answer. The last build is back"; return 1
}

play() {
  local c=$1 dir=$HOME_DIR/play
  [ -s /etc/parley-publish/play.json ] || { say app "$c" failed "no Google Play key on the server yet"; return 1; }
  say app "$c" working "fetching"; take play || { say app "$c" failed "fetching"; return 1; }
  rm -rf "$dir"; install -d "$dir"; git --git-dir="$GIT" archive refs/heads/play | tar -x -C "$dir" || return 1
  cat "$dir"/parley.aab.[0-9]* > "$dir/parley.aab" && (cd "$dir" && sha256sum -c parley.aab.sha256 >/dev/null) || { say app "$c" failed "the parts do not add up"; return 1; }
  say app "$c" working "sending to Google Play"
  if node "$LIB/play-upload.mjs" /etc/parley-publish/play.json "$dir" > "$HOME_DIR/play.log" 2>&1; then say app "$c" sent "with Google for review"; else say app "$c" failed "$(tail -1 "$HOME_DIR/play.log" | tr -cd 'A-Za-z0-9 ._:-' | cut -c1-60)"; fi
  rm -rf "$dir"
}

# Each commit is tried once: one that failed waits for a newer one, not for the next minute.
for part in live play; do
  now=$(want "$part"); [ -n "$now" ] || continue
  [ "$now" = "$(cat "$HOME_DIR/$part.seen" 2>/dev/null)" ] && continue
  echo "$now" > "$HOME_DIR/$part.seen"
  if [ "$part" = live ]; then web "$now"; else play "$now"; fi
done

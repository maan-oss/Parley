#!/usr/bin/env bash
# Puts the publisher on the server (as root, once, and again after a change to deploy/pull). Safe to run again. It prints the public half
# of a new key: add that in GitHub, the repository's Settings, Deploy keys, WITHOUT write access. Nothing is published until then.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); LIB=/usr/local/lib/parley-publish
install -d -m 0755 "$LIB" /var/lib/parley-publish; install -d -m 0700 /etc/parley-publish
install -m 0755 "$HERE/parley-publish.sh" "$LIB/"; install -m 0644 "$HERE/play-upload.mjs" "$LIB/"
echo "git@github.com:maan-oss/parley.git" > /etc/parley-publish/repo
# GitHub's own host key, as GitHub publishes it (docs.github.com, "GitHub's SSH key fingerprints").
echo "github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl" > "$LIB/known_hosts"
[ -f /etc/parley-publish/github ] || ssh-keygen -q -t ed25519 -N "" -C parley-server-read-only -f /etc/parley-publish/github
[ -d /var/lib/parley-publish/repo.git ] || git init -q --bare /var/lib/parley-publish/repo.git
cat > /etc/systemd/system/parley-publish.service <<U
[Unit]
Description=Parley: publish what is new on GitHub
After=network-online.target
[Service]
Type=oneshot
ExecStart=$LIB/parley-publish.sh
TimeoutStartSec=45min
Nice=5
U
cat > /etc/systemd/system/parley-publish.timer <<U
[Unit]
Description=Parley: look for something new to publish, every minute
[Timer]
OnBootSec=2min
OnUnitInactiveSec=1min
[Install]
WantedBy=timers.target
U
systemctl daemon-reload; systemctl enable --now parley-publish.timer
cat /etc/parley-publish/github.pub

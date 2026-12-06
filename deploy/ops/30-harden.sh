#!/usr/bin/env bash
# Parley ops, part 3: hardening the server beyond the deploy kit, and quieting the scanners' known false alarms.
# Safe to run again. Run as root after 10-install.sh and 20-configure.sh.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

echo "== SSH: key only, few tries, no forwarding, detailed logs"
sed -i -E 's/^#?\s*PermitRootLogin\s+.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
cat > /etc/ssh/sshd_config.d/00-parley-hardening.conf <<'C'
# Parley: only key logins, short and few tries, no forwarding. Read before 50-cloud-init.conf, so these win.
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitEmptyPasswords no
PubkeyAuthentication yes
AuthenticationMethods publickey
PermitRootLogin prohibit-password
MaxAuthTries 3
MaxSessions 4
LoginGraceTime 20
MaxStartups 10:30:60
X11Forwarding no
AllowAgentForwarding no
AllowTcpForwarding no
PermitTunnel no
Compression no
TCPKeepAlive no
ClientAliveInterval 300
ClientAliveCountMax 2
LogLevel VERBOSE
Banner /etc/issue.net
C
printf 'Authorised access only. This is a private system: activity is logged and monitored, and misuse is reported to law enforcement.\n' | tee /etc/issue /etc/issue.net >/dev/null
sshd -t && systemctl reload ssh

echo "== Mail: this machine only, no software name, no address probing"
if command -v postconf >/dev/null; then
  postconf -e 'inet_interfaces = loopback-only' 'inet_protocols = ipv4' 'smtpd_banner = $myhostname ESMTP' 'disable_vrfy_command = yes'
  systemctl restart postfix
fi

echo "== Kernel: no core dumps, unused network protocols and USB storage off"
cat > /etc/security/limits.d/90-parley-nocore.conf <<'C'
* hard core 0
C
install -d /etc/systemd/coredump.conf.d
printf '[Coredump]\nStorage=none\nProcessSizeMax=0\n' > /etc/systemd/coredump.conf.d/parley.conf
# Not used by Parley (WebRTC's SCTP runs inside the app, not the kernel's). Each is both blacklisted and stopped from
# loading at all.
{
  echo "# Not used by Parley. Written by deploy/ops/30-harden.sh."
  for m in dccp sctp rds tipc usb-storage cramfs freevxfs hfs hfsplus udf; do
    echo "blacklist $m"
    echo "install $m /bin/false"
  done
} > /etc/modprobe.d/parley-hardening.conf
cat > /etc/sysctl.d/99-parley-hardening-extra.conf <<'C'
dev.tty.ldisc_autoload = 0
net.ipv4.conf.default.log_martians = 1
kernel.core_uses_pid = 1
fs.protected_fifos = 2
C
sysctl --system >/dev/null

echo "== DNS: only name servers this machine can reach"
# The server has no IPv6 address, so the provider's IPv6 name servers in a fixed resolv.conf only time out.
if [ -f /etc/resolv.conf ] && [ ! -L /etc/resolv.conf ] && ! ip -6 addr show scope global | grep -q inet6; then
  sed -i '/^nameserver .*:/d' /etc/resolv.conf
fi

echo "== Logins: stricter defaults (passwords aren't used to sign in here, but if one ever is)"
sed -i -E 's/^UMASK\s+.*/UMASK\t\t027/; s/^PASS_MAX_DAYS\s+.*/PASS_MAX_DAYS\t365/; s/^PASS_MIN_DAYS\s+.*/PASS_MIN_DAYS\t1/' /etc/login.defs
grep -q '^SHA_CRYPT_MIN_ROUNDS' /etc/login.defs || printf 'SHA_CRYPT_MIN_ROUNDS 65536\nSHA_CRYPT_MAX_ROUNDS 131072\n' >> /etc/login.defs
chmod 0750 /etc/sudoers.d
# The provider's default user isn't used (root signs in with the deploy key). It keeps its files but can't sign in,
# has no shell, and is in no admin group (sudo, adm, lxd: lxd membership alone is a way to become root).
if id linuxuser >/dev/null 2>&1; then
  usermod -L -e 1 -s /usr/sbin/nologin linuxuser
  for g in sudo adm lxd; do gpasswd -d linuxuser "$g" >/dev/null 2>&1 || true; done
fi

echo "== Accounting and audit: who changed what"
apt-get install -y -q auditd libpam-tmpdir apt-show-versions acct sysstat >/dev/null
sed -i 's/^ENABLED=.*/ENABLED="true"/' /etc/default/sysstat 2>/dev/null || true
systemctl enable --now sysstat acct >/dev/null 2>&1 || true
cat > /etc/audit/rules.d/parley.rules <<'C'
# Parley: record changes to accounts, sudo, SSH, the firewall's saved rules and Parley's settings.
-w /etc/passwd -p wa -k accounts
-w /etc/group -p wa -k accounts
-w /etc/shadow -p wa -k accounts
-w /etc/sudoers -p wa -k sudo
-w /etc/sudoers.d/ -p wa -k sudo
-w /etc/ssh/sshd_config -p wa -k ssh
-w /etc/ssh/sshd_config.d/ -p wa -k ssh
-w /root/.ssh/authorized_keys -p wa -k ssh_keys
-w /etc/iptables/ -p wa -k firewall
-w /etc/parley/ -p wa -k parley_settings
-w /etc/parley-db/ -p wa -k parley_settings
-w /etc/cloudflared/ -p wa -k tunnel
C
augenrules --load >/dev/null 2>&1 || true
systemctl enable --now auditd >/dev/null 2>&1 || true

echo "== Services that face the internet: each in a sandbox"
# What every one of them gets: no new privileges, a read-only system, no kernel or device access, only the kinds of
# network socket it uses, and only the system calls an ordinary service makes. Each then gets the few places it writes.
sandbox_common='NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectKernelLogs=true
ProtectControlGroups=true
ProtectClock=true
ProtectHostname=true
ProtectProc=invisible
RestrictNamespaces=true
RestrictRealtime=true
RestrictSUIDSGID=true
LockPersonality=true
MemoryDenyWriteExecute=true
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallErrorNumber=EPERM
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX AF_NETLINK'
sandbox() {
  local unit="$1" extra="$2"
  install -d "/etc/systemd/system/$unit.service.d"
  printf '# Written by deploy/ops/30-harden.sh.\n[Service]\n%s\n%s\n' "$sandbox_common" "$extra" \
    > "/etc/systemd/system/$unit.service.d/20-parley-sandbox.conf"
}
# Caddy: the web server everyone reaches. It keeps its certificates in /var/lib/caddy, binds ports 80 and 443, and sizes
# its QUIC buffers (CAP_NET_ADMIN).
sandbox caddy 'ReadWritePaths=/var/lib/caddy
CapabilityBoundingSet=CAP_NET_BIND_SERVICE CAP_NET_ADMIN'
# coturn: the call relay on port 3478. Its user database is in /var/lib/turn.
if systemctl list-unit-files coturn.service >/dev/null 2>&1; then
  sandbox coturn 'ReadWritePaths=/var/lib/turn
CapabilityBoundingSet='
fi
# cloudflared: the tunnel to the dashboards. It runs as root only to read its credentials, with no root powers left.
if systemctl list-unit-files cloudflared.service >/dev/null 2>&1; then
  sandbox cloudflared 'CapabilityBoundingSet='
fi
# The alert relay talks to ntfy and listens on 127.0.0.1 only.
sandbox parley-alerts 'CapabilityBoundingSet='
systemctl daemon-reload
# A service that won't run in its sandbox goes back to running without it, and says so, rather than staying down.
for unit in caddy coturn cloudflared parley-alerts; do
  systemctl is-enabled --quiet "$unit" 2>/dev/null || continue
  systemctl restart "$unit"; sleep 3
  if ! systemctl is-active --quiet "$unit"; then
    echo "  $unit didn't start in its sandbox: running it without"
    rm -f "/etc/systemd/system/$unit.service.d/20-parley-sandbox.conf"
    systemctl daemon-reload; systemctl restart "$unit"
  fi
done

echo "== Packages: no leftover settings from removed ones"
dpkg -l | awk '/^rc/{print $2}' | xargs -r dpkg --purge >/dev/null 2>&1 || true

echo "== rkhunter: the known-good differences on this server"
cat > /etc/rkhunter.conf.local <<'C'
ALLOW_SSH_ROOT_USER=prohibit-password
ALLOW_SSH_PROT_V1=2
ALLOWDEVFILE=/dev/shm/PostgreSQL.*
ALLOWHIDDENFILE=/etc/.resolv.conf.systemd-resolved.bak
ALLOWHIDDENFILE=/etc/.updated
PKGMGR=DPKG
WEB_CMD=""
C
# Security updates replace system files (util-linux, rsyslog...) and rkhunter would call each one changed at the next
# weekly scan (11 such warnings on 7 Dec, every file matching its package). APT_AUTOGEN has apt refresh rkhunter's
# record after every install or update, so only changes that didn't come from a package are reported.
sed -i -E 's/^APT_AUTOGEN=.*/APT_AUTOGEN="true"/' /etc/default/rkhunter
grep -q '^APT_AUTOGEN=' /etc/default/rkhunter || echo 'APT_AUTOGEN="true"' >> /etc/default/rkhunter
rkhunter --propupd --nocolors >/dev/null 2>&1 || true
echo "hardened"

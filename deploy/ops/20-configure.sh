#!/usr/bin/env bash
# Parley ops, part 2: configuration, scripts, timers, Grafana, and the PC download point. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")"
install -d -m 0750 /etc/parley-ops
# The phone alerts topic (ntfy): a long random name, the only thing needed to subscribe, so it is made here, never kept in git.
[ -s /etc/parley-ops/ntfy.topic ] || echo "parley-$(openssl rand -hex 9)" > /etc/parley-ops/ntfy.topic
chmod 0644 /etc/parley-ops/ntfy.topic; chmod 0755 /etc/parley-ops
[ -s /etc/parley-ops/sync.token ] || { openssl rand -hex 32 > /etc/parley-ops/sync.token; chmod 0600 /etc/parley-ops/sync.token; }
install -d -m 0755 /usr/local/lib/parley-ops
for f in collect.sh daily.sh weekly.sh publish.sh relay.py r2-usage.mjs r2-copy.mjs; do install -m 0755 "$f" /usr/local/lib/parley-ops/; done
ln -sfn /opt/parley/node_modules /usr/local/lib/parley-ops/node_modules
install -d -o root -g caddy -m 0750 /var/lib/parley-ops
install -d -o root -g caddy -m 0750 /var/lib/parley-ops/out
# Prometheus, its alert rules, the site probes, Alertmanager.
install -m 0644 prometheus.yml /etc/prometheus/prometheus.yml
install -m 0644 parley-alerts.yml /etc/prometheus/parley-alerts.yml
install -m 0644 blackbox.yml /etc/prometheus/blackbox.yml
install -m 0644 alertmanager.yml /etc/prometheus/alertmanager.yml
promtool check config /etc/prometheus/prometheus.yml >/dev/null
install -m 0644 parley-alerts.service /etc/systemd/system/parley-alerts.service
# Timers: counts every minute, the morning report, the Monday scan.
mk_timer() {
  cat > "/etc/systemd/system/parley-ops-$1.service" <<U
[Unit]
Description=Parley ops: $1
[Service]
Type=oneshot
ExecStart=/bin/bash /usr/local/lib/parley-ops/$2
Nice=10
U
  cat > "/etc/systemd/system/parley-ops-$1.timer" <<U
[Unit]
Description=Parley ops: $1
[Timer]
OnCalendar=$3
Persistent=true
RandomizedDelaySec=$4
[Install]
WantedBy=timers.target
U
}
mk_timer collect collect.sh "*-*-* *:*:00" 0
mk_timer daily daily.sh "*-*-* 21:00:00 UTC" 60
mk_timer weekly weekly.sh "Sun *-*-* 20:00:00 UTC" 300
# Grafana: this machine only, signed in through Cloudflare Access, no sign-up, no calls home.
install -d -m 0755 /var/lib/grafana/dashboards
install -m 0644 parley-hq.json /var/lib/grafana/dashboards/parley-hq.json
for id in 1860 9628; do
  [ -s "/var/lib/grafana/dashboards/gnet-$id.json" ] && continue
  curl -fsSL "https://grafana.com/api/dashboards/$id/revisions/latest/download" | sed -e 's/\${DS_PROMETHEUS}/prometheus/g' -e 's/\${DS_PROMETHEUS_DEMO}/prometheus/g' > "/var/lib/grafana/dashboards/gnet-$id.json" || true
done
chown -R grafana:grafana /var/lib/grafana/dashboards
cat > /etc/grafana/provisioning/datasources/parley.yaml <<'Y'
apiVersion: 1
datasources:
  - name: Prometheus
    uid: prometheus
    type: prometheus
    url: http://127.0.0.1:9090
    isDefault: true
    access: proxy
  - name: Alertmanager
    uid: alertmanager
    type: alertmanager
    url: http://127.0.0.1:9093
    access: proxy
    jsonData: { implementation: prometheus }
Y
cat > /etc/grafana/provisioning/dashboards/parley.yaml <<'Y'
apiVersion: 1
providers:
  - name: parley
    folder: Parley
    type: file
    disableDeletion: true
    allowUiUpdates: false
    options: { path: /var/lib/grafana/dashboards }
Y
[ -s /etc/parley-ops/grafana.admin ] || { openssl rand -base64 30 | tr -d '\n/+=' > /etc/parley-ops/grafana.admin; chmod 0600 /etc/parley-ops/grafana.admin; }
team="$(cat /etc/parley-ops/access.team 2>/dev/null || true)"
aud="$(cat /etc/parley-ops/access.aud 2>/dev/null || true)"
{
  echo "GF_SERVER_HTTP_ADDR=127.0.0.1"
  echo "GF_SERVER_HTTP_PORT=3001"
  echo "GF_SERVER_DOMAIN=ops.parleymessenger.com"
  echo "GF_SERVER_ROOT_URL=https://ops.parleymessenger.com/"
  echo "GF_SERVER_ENFORCE_DOMAIN=true"
  echo "GF_ANALYTICS_REPORTING_ENABLED=false"
  echo "GF_ANALYTICS_CHECK_FOR_UPDATES=false"
  echo "GF_ANALYTICS_CHECK_FOR_PLUGIN_UPDATES=false"
  echo "GF_SECURITY_DISABLE_GRAVATAR=true"
  echo "GF_SECURITY_COOKIE_SECURE=true"
  echo "GF_SECURITY_COOKIE_SAMESITE=strict"
  echo "GF_SECURITY_CONTENT_SECURITY_POLICY=true"
  echo "GF_SECURITY_ADMIN_PASSWORD=$(cat /etc/parley-ops/grafana.admin)"
  echo "GF_USERS_ALLOW_SIGN_UP=false"
  echo "GF_USERS_DEFAULT_THEME=dark"
  echo "GF_DASHBOARDS_DEFAULT_HOME_DASHBOARD_PATH=/var/lib/grafana/dashboards/parley-hq.json"
  echo "GF_DATE_FORMATS_DEFAULT_TIMEZONE=Australia/Brisbane"
  if [ -n "$team" ]; then
    echo "GF_AUTH_DISABLE_LOGIN_FORM=true"
    echo "GF_AUTH_JWT_ENABLED=true"
    echo "GF_AUTH_JWT_HEADER_NAME=Cf-Access-Jwt-Assertion"
    echo "GF_AUTH_JWT_EMAIL_CLAIM=email"
    echo "GF_AUTH_JWT_USERNAME_CLAIM=email"
    echo "GF_AUTH_JWT_JWK_SET_URL=https://$team.cloudflareaccess.com/cdn-cgi/access/certs"
    echo "GF_AUTH_JWT_CACHE_TTL=60m"
    echo "GF_AUTH_JWT_AUTO_SIGN_UP=true"
    # systemd takes one layer of quotes off each value in this file. The role is a JMESPath literal, so it keeps its
    # single quotes inside double ones; the expected claims are JSON, so they sit inside single quotes whole.
    echo "GF_AUTH_JWT_ROLE_ATTRIBUTE_PATH=\"'Admin'\""
    echo "GF_AUTH_JWT_ROLE_ATTRIBUTE_STRICT=true"
    [ -n "$aud" ] && echo "GF_AUTH_JWT_EXPECT_CLAIMS='{\"aud\":[\"$aud\"],\"iss\":\"https://$team.cloudflareaccess.com\"}'"
  fi
} > /etc/default/grafana-server.parley
chmod 0640 /etc/default/grafana-server.parley; chgrp grafana /etc/default/grafana-server.parley
install -d /etc/systemd/system/grafana-server.service.d
printf '[Service]\nEnvironmentFile=/etc/default/grafana-server.parley\n' > /etc/systemd/system/grafana-server.service.d/parley.conf
# The tunnel to ops.parleymessenger.com. cloudflared lets a request through only with a Cloudflare Access token made for
# the Parley Ops application: its team, and its audience tag (Zero Trust > Access > Applications > Parley Ops).
if [ -n "$team" ] && [ -n "$aud" ] && [ -f /etc/cloudflared/config.yml ]; then
  python3 - "$team" "$aud" <<'PY'
import re, sys
team, aud = sys.argv[1], sys.argv[2]
p = '/etc/cloudflared/config.yml'
keep = [l for l in open(p).read().splitlines() if re.match(r'^(tunnel|credentials-file):', l)]
open(p, 'w').write('\n'.join(keep) + f"""
no-autoupdate: true
ingress:
  - hostname: ops.parleymessenger.com
    service: http://127.0.0.1:3001
    originRequest:
      access:
        required: true
        teamName: {team}
        audTag:
          - {aud}
  - service: http_status:404
""")
PY
  cloudflared tunnel ingress validate --config /etc/cloudflared/config.yml >/dev/null && systemctl restart cloudflared
fi
# The PC's download point: https://parleymessenger.com/_ops-sync/... with the token in a header, files from
# /var/lib/parley-ops/out. It is its own file, which the site's Caddyfile imports, so a redeploy of Parley keeps it. Only
# root and Caddy can read it, as it holds the token.
install -d -m 0750 -o root -g caddy /etc/caddy/parley.d
token="$(cat /etc/parley-ops/sync.token)"
(
  umask 027
  cat > /etc/caddy/parley.d/ops-sync.caddy <<EOF
# Parley ops sync: the PC downloads reports and encrypted backups here, with its token.
@opsync {
	path /_ops-sync/*
	header X-Ops-Token "$token"
}
handle @opsync {
	uri strip_prefix /_ops-sync
	root * /var/lib/parley-ops/out
	file_server
}
EOF
)
chown root:caddy /etc/caddy/parley.d/ops-sync.caddy
# A Caddyfile from before the import: the old inline block comes out, and the import goes in, once.
python3 - <<'PY'
p = '/etc/caddy/Caddyfile'
s = open(p).read()
a = s.find('\t# Parley ops sync')
if a != -1:
    b = s.find('\t# end Parley ops sync\n', a)
    s = s[:a] + s[b + len('\t# end Parley ops sync\n'):].lstrip('\n')
if 'import /etc/caddy/parley.d/' not in s:
    i = s.find('\t# The live event stream')
    s = s[:i] + '\timport /etc/caddy/parley.d/*.caddy\n\n' + s[i:]
open(p, 'w').write(s)
PY
caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1
systemctl daemon-reload
systemctl restart prometheus-node-exporter prometheus-postgres-exporter prometheus-blackbox-exporter prometheus prometheus-alertmanager
systemctl enable --now parley-alerts >/dev/null 2>&1; systemctl restart parley-alerts
systemctl enable --now parley-ops-collect.timer parley-ops-daily.timer parley-ops-weekly.timer >/dev/null 2>&1
systemctl enable grafana-server >/dev/null 2>&1; systemctl restart grafana-server
systemctl reload caddy
bash /usr/local/lib/parley-ops/collect.sh
bash /usr/local/lib/parley-ops/publish.sh
echo configured

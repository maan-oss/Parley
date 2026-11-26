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
    echo "GF_AUTH_JWT_ROLE_ATTRIBUTE_PATH='Admin'"
    echo "GF_AUTH_JWT_ROLE_ATTRIBUTE_STRICT=true"
    [ -n "$aud" ] && echo "GF_AUTH_JWT_EXPECT_CLAIMS={\"aud\":[\"$aud\"],\"iss\":\"https://$team.cloudflareaccess.com\"}"
  fi
} > /etc/default/grafana-server.parley
chmod 0640 /etc/default/grafana-server.parley; chgrp grafana /etc/default/grafana-server.parley
install -d /etc/systemd/system/grafana-server.service.d
printf '[Service]\nEnvironmentFile=/etc/default/grafana-server.parley\n' > /etc/systemd/system/grafana-server.service.d/parley.conf
# The PC's download point: https://parleymessenger.com/_ops-sync/... with the token in a header, files from /var/lib/parley-ops/out.
token="$(cat /etc/parley-ops/sync.token)"
python3 - "$token" <<'PY'
import sys
p='/etc/caddy/Caddyfile'; s=open(p).read(); t=sys.argv[1]
start=s.find('\t# Parley ops sync'); 
if start!=-1:
    end=s.find('\t# end Parley ops sync\n',start); s=s[:start]+s[end+len('\t# end Parley ops sync\n'):]
block=f'''\t# Parley ops sync: the PC downloads reports and encrypted backups here, with its token.
\t@opsync {{
\t\tpath /_ops-sync/*
\t\theader X-Ops-Token "{t}"
\t}}
\thandle @opsync {{
\t\turi strip_prefix /_ops-sync
\t\troot * /var/lib/parley-ops/out
\t\tfile_server
\t}}
\t# end Parley ops sync
'''
i=s.find('\t# The live event stream')
s=s[:i]+block+'\n'+s[i:]
open(p,'w').write(s)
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

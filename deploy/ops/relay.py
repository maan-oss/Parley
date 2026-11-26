#!/usr/bin/env python3
# Parley ops: turns Alertmanager's alerts into phone notifications through ntfy. Listens on this machine only.
import json, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

TOPIC = open("/etc/parley-ops/ntfy.topic").read().strip()
PRIORITY = {"critical": "5", "warning": "4", "info": "3"}
TAGS = {"critical": "rotating_light", "warning": "warning", "info": "information_source"}

def send(title, body, priority, tags):
    req = urllib.request.Request(f"https://ntfy.sh/{TOPIC}", data=body.encode(), method="POST",
        headers={"Title": title.encode("ascii", "ignore").decode(), "Priority": priority, "Tags": tags,
                 "Click": "https://ops.parleymessenger.com"})
    urllib.request.urlopen(req, timeout=15).read()

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            for a in data.get("alerts", []):
                sev = a.get("labels", {}).get("severity", "warning")
                ann = a.get("annotations", {})
                summary = ann.get("summary", a.get("labels", {}).get("alertname", "Alert"))
                if a.get("status") == "resolved":
                    send(f"Fixed: {summary}", "This is back to normal.", "3", "white_check_mark")
                else:
                    send(f"Parley: {summary}", ann.get("description", summary), PRIORITY.get(sev, "4"), TAGS.get(sev, "warning"))
            self.send_response(200)
        except Exception as e:  # noqa: BLE001
            print("relay error:", e, flush=True)
            self.send_response(500)
        self.end_headers()
    def log_message(self, *args):
        pass

HTTPServer(("127.0.0.1", 9095), Handler).serve_forever()

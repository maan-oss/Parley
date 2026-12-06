# Parley alerts: the daily check Claude runs

A scheduled task has Claude look at the server's alerts every evening (Brisbane), fix what it can, put fixes live,
and send the owner one short line. This is the procedure. Never print secrets: the server env, DATABASE_URL, the R2
secret, the SSH key, the ntfy topic, Grafana's password, the backup passphrase, NEXT_SERVER_ACTIONS_ENCRYPTION_KEY.

## Reaching the server

Only through the owner's PC (the linked computer's shell). If its tools are missing or it doesn't answer (retry once),
do the repo part below and say the server part waits for the PC.

```
cp $HOME/mnt/parley/deploy-key/parley_deploy $HOME/k_deploy; chmod 600 $HOME/k_deploy
SSH="ssh -i $HOME/k_deploy -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=$HOME/known_hosts -o ConnectTimeout=20 root@64.176.145.151"
$SSH 'curl -s 127.0.0.1:9093/api/v2/alerts | jq -r ".[] | [.labels.alertname,.labels.severity,.startsAt,.annotations.description] | @tsv"'
$SSH 'journalctl -u parley --since "24 hours ago" -p warning --no-pager | tail -50'
```
Remove `$HOME/k_deploy` when done.

## What each alert usually is

- **VulnerablePackages** (weekly scan, Mon 06:00 Brisbane, `npm audit --omit=dev`): run `npm audit` in the repo; fix
  with `npm audit fix`, a pinned bump, or an `overrides` entry. Check the new version's changelog and that its code
  still works with what we call (e.g. tar 8 changed its stream API; mediasoup 3.34 is the first on tar 8). Build, run
  the tests that touch it, commit, push, deploy. After the deploy, refresh the count:
  `cd /opt/parley && sudo -u parley npm audit --omit=dev --json | jq .metadata.vulnerabilities` and update the
  `parley_npm_vulnerabilities` lines in `/var/lib/prometheus/node-exporter/security.prom`.
- **RootkitWarning**: read `grep -A3 Warning: /var/log/rkhunter.log`. "File properties have changed" for system
  files: check each with `dpkg -S <file>` and `dpkg -V <package>` (no output = matches the package) and the date in
  `/var/log/dpkg.log`. Only when every file matches its package: `rkhunter --propupd`, recheck, set
  `parley_rkhunter_warnings` in security.prom to the new count. Anything else (a file that doesn't match, hidden
  files, unknown processes or ports) is not fixed automatically: tell the owner at once with what was found.
  APT_AUTOGEN is on since 7 Dec, so updates shouldn't cause these any more.
- **SecurityUpdatesWaiting / RebootPending**: `unattended-upgrade -d` to see why it's stuck; reboot is automatic at
  21:30 UTC.
- **DiskFilling**: `du -xh / --max-depth=2 | sort -h | tail`; old `.next` builds, journal (`journalctl --vacuum-size`),
  `/var/lib/parley-ops/out` copies are the usual suspects. Never delete database or backup data.
- **AppErrors / AppRestarting**: the journal above; fix the cause in the code.
- **Backup / Archive / Database / Service / Site alerts**: these page the owner directly; investigate and fix, and
  never restore or drop data without asking him.

## Deploying

The live commit is in `$HOME/live-commit.txt` on the PC. Pack the changed files
(`git diff --name-only --diff-filter=d <live commit> HEAD`, without android/ and ios/; deletions listed separately)
as `delta-<commit>.tgz` with an md5 manifest, send both with SendUserFile and write them with device_commit_files to
`C:\Users\mahes\parley\deploy-src\`, unpack into `$HOME/src` on the PC (it mirrors the live code), check the md5s
(`md5sum -c --quiet`), then `tar czf $HOME/parley.tgz -C $HOME/src --exclude=./node_modules --exclude='./.next*' .`, scp it to
`/root/parley.tgz`, run `nohup bash /root/deploy-run.sh > /root/deploy.log 2>&1 < /dev/null &` and wait for
`== DONE`. Check: `systemctl is-active parley`, NRestarts 0, 200 from `/`, `/welcome`, `/chats`, `/api/health`, a
clean journal. Write the new commit to `$HOME/live-commit.txt`. Remove `/root/parley.tgz`, `$HOME/parley.tgz`,
`$HOME/k_deploy`.

## Reporting

One plain line to the owner (push notification): what fired, what was fixed, what is live. Nothing firing and nothing
to fix: send nothing.

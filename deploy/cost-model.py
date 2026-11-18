# Parley hosting cost model, 10 to 1,000,000,000 daily users (HANDOFF.md, section 3). Run: python3 deploy/cost-model.py
#
# Two designs are priced at every size, each as the bill after one year at that size:
#   before  the code as it stood on 15 Nov 2026: every copy of a message stays in the database (its envelope cleared after 30
#           days, the other 0.75 KB for good), and every file stays for good, 30 days in R2 and then in the cold bucket.
#   now     the code as built on 16 Nov 2026: a device's entry leaves an envelope as soon as that device has opened it
#           (lib/server/envelopes.ts, stripOpened); messages older than 7 days, beyond each chat's newest 30, leave the
#           database for compressed, encrypted bundles in the cold bucket (lib/server/archive.ts); and a message's file
#           nobody has opened for 30 days leaves the server, and comes back from a device in the chat that kept it when
#           someone asks for it (lib/server/file-supply.ts).
# Excluded: salaries, 18% GST (claimable as input credit), app-store commission (none: nothing is sold in the app).
import math

# ---- Prices (list, excluding tax, read 15-16 Nov 2026) ----
EUR = 1.118                     # USD per EUR (Wise mid-market, 18 Nov 2026)
INR = 94.46                     # INR per USD (close, 5 Nov 2026)
# Contabo Cloud VPS, Navi Mumbai (contabo.com/en/locations/india): EUR/month, cores, GB RAM, GB NVMe, GB SSD option, Mbit/s; traffic unlimited
# Read 18 Nov 2026 (monthly term). On 15 Nov the same page showed about 14% less (VPS 30 at 17.90).
VPS = {"VPS 10": (6.65, 4, 8, 75, 150, 200), "VPS 20": (10.35, 6, 12, 100, 200, 300), "VPS 30": (20.70, 8, 24, 200, 400, 600),
       "VPS 40": (36.90, 12, 48, 250, 500, 800), "VPS 50": (54.65, 16, 64, 300, 600, 1000), "VPS 60": (72.35, 18, 96, 350, 700, 1000)}
vps = lambda name: VPS[name][0] * EUR
# Dedicated servers in Mumbai, INR/month excluding GST (bigdomainhost.com/dedicated-server-mumbai.html; OVHcloud via
# bigdomainhost.com/guide-best-dedicated-server-india.html, both read 16 Nov 2026)
DS_COMPUTE = 40_699 / INR       # 64 cores, 128 GB, 4 x 1.92 TB NVMe, "unmetered"
DS_STORAGE = 51_999 / INR       # 16 cores, 64 GB, 12 x 16 TB HDD, "unmetered"
OVH_ADV1 = 12_600 / INR         # OVHcloud Mumbai ADVANCE-1: 6 cores, 32 GB DDR5, 2 x 960 GB NVMe, 1-5 Gbit/s
# Cloudflare R2 (developers.cloudflare.com/r2/pricing): $/GB-month, $/million class A (writes), class B (reads); egress free
R2_GB, R2_A, R2_B = 0.015, 4.50, 0.36
R2_FREE_GB, R2_FREE_A, R2_FREE_B = 10, 1, 10
B2_TB = 6.95                    # Backblaze B2 (backblaze.com/pricing): $/TB-month, egress free up to 3x stored; no Asia region
TRANSIT_MBPS = 0.97             # Mumbai IP transit, 100 GigE weighted median, 2026, $/Mbps-month (TeleGeography)
FIXED = 12 / 12 + 99 / 12       # domain + Apple developer account, $/month (Google Play is $25 once)

# ---- Usage per daily user per day (measure in beta and run again) ----
MSGS = 40            # messages sent (WhatsApp 2014: 40 billion sent a day by 465 million monthly users)
COPIES = 2.5         # server copies per message (sender + recipients; groups raise it)
ROW_KB = 4.0         # one encrypted copy with its indexes (measured: 3.3 KB of JSON)
META_KB = 0.75       # what stays of a copy once its envelope is cleared
ENVELOPE_KEEP_DAYS = 30
HELD_DAYS = 0.5      # now: average days an envelope waits for the last of the person's devices to open it (most: seconds)
ARCHIVE_DAYS = 7     # now: PARLEY_ARCHIVE_DAYS
KEEP_PER_CHAT = 30   # now: PARLEY_ARCHIVE_KEEP, messages each chat keeps in the table however old
CHATS = 15           # chats per account with messages in them
KEEP_OVERLAP = 0.5   # share of those kept messages not already inside the 7 days
BUNDLE_B = 120       # bytes per message copy in a bundle, compressed and sealed (measured 6 B on repetitive test rows; real text compresses less)
ACCOUNTS_PER_DAU = 2 # registered accounts per daily user
ACCOUNT_KB = 60      # keys, devices, settings, chat list per account (measured 29 KB on the test database's fresh accounts)
MEDIA_N, MEDIA_MB, MEDIA_READS = 4, 0.4, 2     # files sent, average encrypted MB, downloads each
HOT_DAYS = 30        # files in the main store (R2 or our own); built: then the cold bucket
CALL_MIN, RELAYED, CALL_MB_MIN = 2, 0.30, 3.0  # call minutes, share relayed (TURN/SFU), MB a relayed minute
PEAK_CONC = 0.10     # share of daily users holding a live connection at peak (the rest get push)
CONN_KB = 45         # server memory per live connection (measured)
PEAK = 3             # peak writes over the day's average
PEAK_NET, PEAK_CALLS = 2, 2.5   # 95th-percentile traffic over the average (calls bunch up in the evening)
WAL_FACTOR = 1.5 * 0.75         # change log written per stored byte, after compression
BACKUP_DAYS = 21                # pgBackRest keeps two weekly fulls, so about three weeks of change log
PEERED = {10_000_000: 0.0}      # share of traffic over direct links with Jio, Airtel and Vi (free); 0.5 from 100M up

# ---- What one machine carries (planning figures, to be load-tested) ----
# Database machines: $/month, usable GB (70% of the disk, mirrored), message copies written a second at peak
DB_KINDS = {
    "VPS 30": (vps("VPS 30"), 0.7 * 200, 3_000),
    "VPS 30 SSD": (vps("VPS 30"), 0.7 * 400, 1_500),
    "VPS 50": (vps("VPS 50"), 0.7 * 300, 6_000),
    "VPS 60 SSD": (vps("VPS 60"), 0.7 * 700, 3_000),
    "OVH ADVANCE-1": (OVH_ADV1, 0.7 * 960, 8_000),
    "DS-Compute": (DS_COMPUTE, 0.7 * 3840, 20_000),
    "DS-Storage": (DS_STORAGE, 0.7 * 96_000, 2_000),   # 12 HDDs mirrored: old rows, slow writes
}
WEB_CONNS, WEB_MSGS = 500_000, 20_000   # per DS-Compute web server: live connections, messages sent a second
CALL_GBPS = 8                           # per call server (10 Gbit/s port)
STORE_TB = 192 / 1.375 * 0.8            # usable TB per DS-Storage file server (erasure coding 8+3, 80% full)
CACHE_GBPS = 8                          # per file-cache server in front of them
HEADROOM = 1.3

def tb_month(gb_per_day, days): return gb_per_day * days / 1000

def load(dau):
    copies_day = dau * MSGS * COPIES
    return {
        "copies_day": copies_day,
        "writes_peak": copies_day / 86400 * PEAK,
        "msgs_peak": dau * MSGS / 86400 * PEAK,
        "conns_peak": dau * PEAK_CONC,
        "accounts_GB": dau * ACCOUNTS_PER_DAU * ACCOUNT_KB / 1e6,
        "media_GB_day": dau * MEDIA_N * MEDIA_MB / 1000,
        "media_reads_GB_day": dau * MEDIA_N * MEDIA_MB * MEDIA_READS / 1000,
        "media_puts_M": dau * MEDIA_N * 30 / 1e6,
        "media_gets_M": dau * MEDIA_N * MEDIA_READS * 30 / 1e6,
        "msg_out_Gbps": copies_day * ROW_KB * 8 / 1e6 / 86400 * PEAK_NET,
        "call_Gbps": dau * CALL_MIN * RELAYED * CALL_MB_MIN * 8 / 1000 / 86400 * PEAK_CALLS,
        "media_Gbps": dau * MEDIA_N * MEDIA_MB * MEDIA_READS * 8 / 1000 / 86400 * PEAK_NET,
    }

def db_gb(dau, design):
    L = load(dau)
    if design == "before":
        rows = L["copies_day"] * ((ROW_KB - META_KB) * ENVELOPE_KEEP_DAYS + META_KB * 365) / 1e6
    else:
        rows = L["copies_day"] * ((ROW_KB - META_KB) * HELD_DAYS + META_KB * ARCHIVE_DAYS) / 1e6
        rows += dau * ACCOUNTS_PER_DAU * CHATS * KEEP_PER_CHAT * META_KB * KEEP_OVERLAP / 1e6
    return rows + L["accounts_GB"]

# The bundles of old messages after a year (now): GB, in the cold bucket.
def bundles_gb(dau):
    return load(dau)["copies_day"] * BUNDLE_B * 365 / 1e9

SPLIT_NEEDED = set()   # sizes and designs whose database must be split across machines (the code uses one database today)

def size_db(dau, design, standby, kinds):
    # now: each copy is written, then its envelope cut when the devices open it (an update), so twice the writes.
    gb, writes = db_gb(dau, design), load(dau)["writes_peak"] * (2 if design == "now" else 1)
    m = 2 if standby else 1
    fits = []
    for k in kinds:
        price, usable, cap = DB_KINDS[k]
        n = max(1, math.ceil(gb / usable), math.ceil(writes / cap))
        if k.startswith("VPS") and n > 1:
            continue   # never split a database across shared VPSes
        fits.append((n * price * m, n, k))
    single = [f for f in fits if f[1] == 1]
    cost, n, k = min(single or fits)
    if n > 1:
        SPLIT_NEEDED.add((dau, design))
    label = f"{n * m} x {k}" + (f" ({n} parts, each with a standby)" if n > 1 and standby else " (one is the standby)" if standby else "")
    return cost, label, n * m

def backups(dau, design):
    gb = db_gb(dau, design)
    log = load(dau)["copies_day"] * ROW_KB * WAL_FACTOR * BACKUP_DAYS / 1e6
    return log + 2 * gb   # GB, in B2 (R2 for the small sizes: same order, and the free 10 GB)

def r2(gb, puts_m, gets_m):
    return max(0, gb - R2_FREE_GB) * R2_GB + max(0, puts_m - R2_FREE_A) * R2_A + max(0, gets_m - R2_FREE_B) * R2_B

def media_options(dau, design, own_network_price):
    L = load(dau)
    hot_gb = L["media_GB_day"] * HOT_DAYS
    cold_gb = L["media_GB_day"] * (365 - HOT_DAYS) if design == "before" else 0
    opts = {}
    opts["R2" + (" + B2 cold" if cold_gb else "")] = (r2(hot_gb, L["media_puts_M"], L["media_gets_M"]) + cold_gb / 1000 * B2_TB, 0)
    if design == "before":
        opts["all in R2"] = (r2(hot_gb + cold_gb, L["media_puts_M"], L["media_gets_M"]), 0)
    if own_network_price is not None:
        n_store = math.ceil(hot_gb / 1000 / STORE_TB)
        n_cache = math.ceil(L["media_Gbps"] / CACHE_GBPS * HEADROOM)
        own = n_store * DS_STORAGE + n_cache * DS_COMPUTE + L["media_Gbps"] * 1000 * own_network_price + cold_gb / 1000 * B2_TB
        opts[f"own: {n_store} file + {n_cache} cache servers" + (" + B2 cold" if cold_gb else "")] = (own, n_store + n_cache)
    name = min(opts, key=lambda k: opts[k][0])
    return name, opts[name][0], opts[name][1]

def plan(dau, design):
    """Returns (lines: list of (label, $), servers count)."""
    L = load(dau)
    lines, servers = [], 0
    if dau <= 1_000:
        # One VPS 10 runs everything: web, Postgres, TURN. The database fits its disk at this size either way.
        assert db_gb(dau, design) < 0.7 * 75
        lines.append(("1 x VPS 10 (web, database, calls)", vps("VPS 10"))); servers = 1
        name, cost, _ = media_options(dau, design, None)
        lines.append((f"files ({name})", cost))
        lines.append(("database backups (R2)", backups(dau, design) * R2_GB))
    elif dau <= 1_000_000:
        fixed = {10_000: [("app VPS 30 (web, calls, TURN)", vps("VPS 30"))],
                 100_000: [("web VPS 30", vps("VPS 30")), ("calls VPS 50", vps("VPS 50"))],
                 1_000_000: [("web 3 x VPS 30", 3 * vps("VPS 30")), ("calls 2 x VPS 50", 2 * vps("VPS 50")), ("ops VPS 10", vps("VPS 10"))]}[dau]
        lines += fixed; servers = {10_000: 1, 100_000: 2, 1_000_000: 6}[dau]
        kinds = ["VPS 30", "VPS 30 SSD", "VPS 50", "VPS 60 SSD", "OVH ADVANCE-1", "DS-Compute", "DS-Storage"]
        cost, label, n = size_db(dau, design, standby=dau >= 100_000, kinds=kinds)
        lines.append((f"database {label}", cost)); servers += n
        lines.append(("database backups (B2)", backups(dau, design) / 1000 * B2_TB))
        name, cost, _ = media_options(dau, design, None)
        lines.append((f"files ({name})", cost))
    else:
        peered = PEERED.get(dau, 0.5)
        net = TRANSIT_MBPS * (1 - peered)
        web = math.ceil(max(L["conns_peak"] / WEB_CONNS, L["msgs_peak"] / WEB_MSGS) * HEADROOM); web = max(web, 3)
        calls = max(2, math.ceil(L["call_Gbps"] / CALL_GBPS * HEADROOM))
        cost, label, n_db = size_db(dau, design, standby=True, kinds=["OVH ADVANCE-1", "DS-Compute", "DS-Storage"])
        mname, mcost, n_media = media_options(dau, design, net)
        ops = max(2, math.ceil(0.05 * (web + calls + n_db + n_media)))
        lines.append((f"web {web} x DS-Compute", web * DS_COMPUTE))
        lines.append((f"calls {calls} x DS-Compute", calls * DS_COMPUTE))
        lines.append((f"database {label}", cost))
        lines.append((f"ops {ops} x DS-Compute (monitoring, queues, push)", ops * DS_COMPUTE))
        lines.append(("database backups (B2)", backups(dau, design) / 1000 * B2_TB))
        lines.append((f"files ({mname})", mcost))
        gbps = L["msg_out_Gbps"] + L["call_Gbps"]
        lines.append((f"bandwidth {gbps:,.0f} Gbit/s at peak for messages and calls ({peered:.0%} peered)", gbps * 1000 * net))
        servers = web + calls + n_db + ops + n_media
    if design == "now":
        lines.append(("old messages in bundles, a year's worth (B2)", bundles_gb(dau) / 1000 * B2_TB))
    lines.append(("domain + Apple developer account", FIXED))
    return lines, servers

SIZES = [10, 100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000]

if __name__ == "__main__":
    import sys
    detail = "-v" in sys.argv
    print(f"USD per EUR {EUR}, INR per USD {INR}\n")
    print(f"{'daily users':>15} | {'before, after a year':>22} | {'now, after a year':>22} | servers (now) | database: before / now")
    rows = []
    for dau in SIZES:
        out = {}
        for design in ("before", "now"):
            lines, servers = plan(dau, design)
            total = sum(c for _, c in lines)
            out[design] = (total, servers, lines)
        b, l = out["before"], out["now"]
        print(f"{dau:>15,} | ${b[0]:>12,.0f} ${b[0]*12/dau:>7.3f}/yr | ${l[0]:>12,.0f} ${l[0]*12/dau:>7.3f}/yr | {l[1]:>14,} | "
              f"{db_gb(dau,'before')/1000:,.1f} TB / {db_gb(dau,'now')/1000:,.2f} TB")
        rows.append((dau, out))
    if detail:
        for dau, out in rows:
            for design in ("before", "now"):
                total, servers, lines = out[design]
                print(f"\n== {dau:,} daily users, {design}: ${total:,.2f}/month, {servers} servers")
                for label, c in lines:
                    print(f"   {label}: ${c:,.2f}")
    print("\nSignal 2023: $14M/yr infrastructure, $6M of it SMS; 40-50M monthly users (press figure) = $0.28-0.35 per user a year")

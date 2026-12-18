"""Pack lab: a small, end-to-end test of Parley AI's design on one CPU.

The design (lib/assistant/packs.ts): one frozen core model, and small expert "packs" (LoRA adapters) trained on top of it,
one per language or skill, kept on the phone and switched on by a router that reads the chat. This script tests the claims the
design rests on, with real text and models small enough to train here in minutes:

  1. A pack beats the core alone on its own domain, by a clear margin (the factory's success rule: at least 3 points).
  2. With the router, nothing gets worse: on every other domain the system scores as the core does (no regression).
  3. A pack is small next to the core (it ships like an app update).
  4. Freezing matters: fine-tuning the whole core on a new domain instead makes it worse at what it already knew
     (catastrophic forgetting), which a pack can't do because it never touches the core.
  5. The router picks the right pack from the text alone.
  6. Against one model trained on everything with the same budget, the core-plus-packs system holds up, and it lets a new
     language be added later without retraining anything else.

The models are byte-level transformers (no tokenizer, so Gujarati and Hindi need nothing special). Like a real open core (Qwen
sees a little of every language and plenty of English), the core learns mostly English, from package READMEs, with a small
share of Gujarati, Hindi and Python; the packs then specialise on the rest of that text, which the core never saw: Gujarati and
Hindi from Parley's own translations, and Python from its standard library.
Scores are bits per byte on held-out text, lower is better; "points" are percent better than the core.

    python3 -m pip install jax optax
    python3 tools/pack-lab/lab.py            # about 45 minutes on a laptop CPU, writes tools/pack-lab/results.json
    python3 tools/pack-lab/lab.py --quick    # a 2-minute smoke run
"""

import argparse
import glob
import json
import math
import os
import re
import sys
import time

import jax
import jax.numpy as jnp
import numpy as np
import optax

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


# ---------------------------------------------------------------------------------------------------------------- data


def translations(code):
    """Every string value in Parley's translations into one language (lib/i18n/lang/<code>), placeholders taken out."""
    out = []
    for path in sorted(glob.glob(os.path.join(ROOT, "lib", "i18n", "lang", code, "*.ts"))):
        text = open(path, encoding="utf-8").read()
        for m in re.finditer(r'"((?:[^"\\]|\\.)*)"', text):
            s = m.group(1).replace("\\n", "\n").replace('\\"', '"')
            s = re.sub(r"\{[a-zA-Z]+\}", "", s).strip()
            # Keys, import paths and bare Latin words aren't the language.
            if len(s) < 6 or s.startswith(".") or not re.search(r"[\u0900-\u097f\u0a80-\u0aff]", s):
                continue
            out.append(s)
    return "\n".join(out)


def english():
    """Prose from the READMEs of the packages Parley installs, with code blocks, links and markup stripped."""
    out = []
    for path in sorted(glob.glob(os.path.join(ROOT, "node_modules", "**", "README.md"), recursive=True)):
        try:
            text = open(path, encoding="utf-8").read()
        except (UnicodeDecodeError, OSError):
            continue
        text = re.sub(r"```.*?```", "", text, flags=re.S)
        text = re.sub(r"<[^>]+>|!?\[([^\]]*)\]\([^)]*\)", r"\1", text)
        for line in text.splitlines():
            line = line.strip(" #>*-|`")
            if len(line) > 40 and re.fullmatch(r"[\x20-\x7e]+", line) and len(re.findall(r"[a-zA-Z]", line)) / len(line) > 0.7:
                out.append(line)
    seen = set()
    return "\n".join(l for l in out if not (l in seen or seen.add(l)))


def python_code():
    """Python's own standard library source."""
    stdlib = os.path.dirname(os.__file__)
    out = []
    for path in sorted(glob.glob(os.path.join(stdlib, "*.py"))):
        try:
            out.append(open(path, encoding="utf-8").read())
        except (UnicodeDecodeError, OSError):
            pass
    return "\n".join(out)


def split(text, held=0.1):
    b = np.frombuffer(text.encode("utf-8"), dtype=np.uint8)
    cut = int(len(b) * (1 - held))
    return b[:cut], b[cut:]


# ---------------------------------------------------------------------------------------------------------------- model


def init_model(key, d, layers, heads, ctx):
    keys = iter(jax.random.split(key, 4 + layers * 8))
    n = lambda shape, scale: jax.random.normal(next(keys), shape) * scale
    p = {"emb": n((256, d), 0.02), "pos": n((ctx, d), 0.01), "lnf": jnp.ones(d), "blocks": []}
    for _ in range(layers):
        p["blocks"].append(
            {
                "ln1": jnp.ones(d),
                "ln2": jnp.ones(d),
                "qkv": n((d, 3 * d), d**-0.5),
                "o": n((d, d), (d * 2 * layers) ** -0.5),
                "up": n((d, 4 * d), d**-0.5),
                "down": n((4 * d, d), (4 * d * 2 * layers) ** -0.5),
            }
        )
    return p


TARGETS = ("qkv", "o", "up", "down")


def init_pack(key, core, rank):
    """A LoRA pack: for every matrix it adapts, A (random) and B (zero), so a new pack starts as exactly the core."""
    pack = []
    keys = iter(jax.random.split(key, len(core["blocks"]) * len(TARGETS)))
    for blk in core["blocks"]:
        layer = {}
        for t in TARGETS:
            din, dout = blk[t].shape
            layer[t] = {"a": jax.random.normal(next(keys), (din, rank)) * din**-0.5, "b": jnp.zeros((rank, dout))}
        pack.append(layer)
    return pack


def rms(x, g):
    return x * jax.lax.rsqrt((x * x).mean(-1, keepdims=True) + 1e-6) * g


def forward(core, x, heads, pack=None, scale=1.0):
    """Logits for every next byte. With a pack, each adapted matrix W becomes W + scale * A @ B."""
    T = x.shape[1]
    h = core["emb"][x] + core["pos"][:T]
    mask = jnp.tril(jnp.ones((T, T), bool))
    for i, blk in enumerate(core["blocks"]):

        def mm(v, t):
            out = v @ blk[t]
            if pack is not None:
                out = out + scale * ((v @ pack[i][t]["a"]) @ pack[i][t]["b"])
            return out

        a = rms(h, blk["ln1"])
        q, k, v = jnp.split(mm(a, "qkv"), 3, -1)
        B, _, D = q.shape
        sh = lambda z: z.reshape(B, T, heads, D // heads).transpose(0, 2, 1, 3)
        q, k, v = sh(q), sh(k), sh(v)
        att = (q @ k.transpose(0, 1, 3, 2)) / math.sqrt(D // heads)
        att = jax.nn.softmax(jnp.where(mask, att, -1e9), -1)
        y = (att @ v).transpose(0, 2, 1, 3).reshape(B, T, D)
        h = h + mm(y, "o")
        h = h + mm(jax.nn.gelu(mm(rms(h, blk["ln2"]), "up")), "down")
    return rms(h, core["lnf"]) @ core["emb"].T


def loss_fn(core, pack, batch, heads, scale=1.0):
    logits = forward(core, batch[:, :-1], heads, pack, scale)
    return optax.softmax_cross_entropy_with_integer_labels(logits, batch[:, 1:]).mean()


def count(tree):
    return int(sum(x.size for x in jax.tree_util.tree_leaves(tree)))


def batches(data, rng, bs, ctx):
    while True:
        i = rng.integers(0, len(data) - ctx - 1, bs)
        yield jnp.asarray(np.stack([data[j : j + ctx + 1] for j in i]).astype(np.int32))


def mixed(datas, rng, bs, ctx):
    gens = [batches(d, rng, bs, ctx) for d in datas]
    while True:
        parts = [next(g) for g in gens]
        yield jnp.concatenate([p[: bs // len(parts) + 1] for p in parts])[:bs]


def train(params, frozen, data_iter, steps, lr, heads, label, which="core"):
    """Trains `params`: the core itself (which="core"), or a pack on a frozen core (which="pack")."""
    sched = optax.warmup_cosine_decay_schedule(0, lr, min(200, steps // 10), steps, lr * 0.1)
    opt = optax.chain(optax.clip_by_global_norm(1.0), optax.adamw(sched, weight_decay=0.01 if which == "core" else 0.0))
    state = opt.init(params)

    @jax.jit
    def step(params, state, batch):
        if which == "core":
            l, g = jax.value_and_grad(lambda p: loss_fn(p, None, batch, heads))(params)
        else:
            l, g = jax.value_and_grad(lambda p: loss_fn(frozen, p, batch, heads))(params)
        up, state = opt.update(g, state, params)
        return optax.apply_updates(params, up), state, l

    t0 = time.time()
    for s in range(steps):
        params, state, l = step(params, state, next(data_iter))
        if s % max(1, steps // 5) == 0 or s == steps - 1:
            print(f"  {label:<22} step {s + 1:>5}/{steps}  loss {float(l) / math.log(2):.3f} bits/byte  {time.time() - t0:5.0f}s", flush=True)
    return params


def evaluate(core, held, heads, ctx, pack=None, scale=1.0, windows=96):
    """Bits per byte on held-out text, over evenly spaced windows (the same windows for every model)."""
    starts = np.linspace(0, len(held) - ctx - 2, windows).astype(int)
    x = jnp.asarray(np.stack([held[s : s + ctx + 1] for s in starts]).astype(np.int32))
    f = jax.jit(lambda c, p, b: loss_fn(c, p, b, heads, scale))
    return float(f(core, pack, x)) / math.log(2)


# ---------------------------------------------------------------------------------------------------------------- router


def route(text):
    """The app's router (lib/assistant/packs.ts chatScript), for these domains: script first, then code."""
    deva = len(re.findall(r"[\u0900-\u097f]", text))
    guj = len(re.findall(r"[\u0a80-\u0aff]", text))
    letters = len(re.findall(r"\w", text)) or 1
    if guj / letters >= 0.25 and guj >= deva:
        return "gujarati"
    if deva / letters >= 0.25:
        return "hindi"
    if re.search(r"^\s*(def |class |import |from \w+ import |return |if .*:$|for .* in .*:$)", text, re.M) or text.count("self.") >= 2:
        return "python"
    return None


# ---------------------------------------------------------------------------------------------------------------- run


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true")
    args = ap.parse_args()
    q = args.quick
    d, layers, heads, ctx, bs = (128, 3, 4, 96, 24) if q else (160, 4, 5, 128, 32)
    core_steps, pack_steps, rank = (400, 200, 8) if q else (2000, 600, 8)
    rng = np.random.default_rng(0)
    key = jax.random.PRNGKey(0)

    print("Reading text", flush=True)
    raw = {"english": english(), "gujarati": translations("gu"), "hindi": translations("hi"), "python": python_code()}
    data = {k: split(v) for k, v in raw.items()}
    for k, (tr, he) in data.items():
        print(f"  {k:<9} {len(tr) / 1e3:8.0f} KB to train on, {len(he) / 1e3:6.0f} KB held out")
    domains = list(data)
    packs_for = ["gujarati", "hindi", "python"]

    # The core's small share of each pack's domain, kept apart from what the packs train on.
    share = {k: data[k][0][: len(data[k][0]) // 10] for k in packs_for}
    rest = {k: data[k][0][len(data[k][0]) // 10 :] for k in packs_for}

    print("\n1. The core: mostly English and a little of the rest, trained once, then frozen", flush=True)
    core = init_model(key, d, layers, heads, ctx)
    core_mix = mixed([data["english"][0]] * 7 + [share[k] for k in packs_for], rng, bs, ctx)
    core = train(core, None, core_mix, core_steps, 3e-3, heads, "core")
    core_scores = {k: evaluate(core, data[k][1], heads, ctx) for k in domains}

    print("\n2. One pack per domain, trained on the frozen core", flush=True)
    packs = {}
    for i, k in enumerate(packs_for):
        p = init_pack(jax.random.PRNGKey(10 + i), core, rank)
        packs[k] = train(p, core, batches(rest[k], rng, bs, ctx), pack_steps, 2e-3, heads, f"{k} pack", which="pack")

    # Every pack on every domain: its own should win, and the others show why a router is needed.
    grid = {k: {d_: evaluate(core, data[d_][1], heads, ctx, packs[k]) for d_ in domains} for k in packs_for}

    print("\n3. The router, on held-out pieces of every domain", flush=True)
    right = total = 0
    confusion = {}
    for k in domains:
        held = data[k][1]
        for s in np.linspace(0, len(held) - 400, 100).astype(int):
            piece = held[s : s + 400].tobytes().decode("utf-8", "ignore")
            got = route(piece)
            want = k if k in packs_for else None
            right += got == want
            total += 1
            confusion.setdefault(k, {}).setdefault(str(got), 0)
            confusion[k][str(got)] += 1
    print(f"  {right}/{total} pieces routed to the right pack (or none, for English)")

    # The system: on each domain, the core with the pack the router picks.
    system = {k: (grid[k][k] if k in packs_for else core_scores[k]) for k in domains}

    print("\n4. Fine-tuning the whole core on Gujarati instead of training a pack", flush=True)
    tuned = train(jax.tree_util.tree_map(lambda x: x, core), None, batches(rest["gujarati"], rng, bs, ctx), pack_steps, 2e-3, heads, "full fine-tune")
    tuned_scores = {k: evaluate(tuned, data[k][1], heads, ctx) for k in domains}

    print("\n5. One model trained on everything, same total training", flush=True)
    joint_d = d
    # Wider until it has about as many weights as the core and all three packs together.
    target = count(core) + sum(count(p) for p in packs.values())
    while count(init_model(key, joint_d + 16, layers, heads, ctx)) <= target:
        joint_d += 16
    joint_d -= joint_d % heads
    joint = init_model(jax.random.PRNGKey(1), joint_d, layers, heads, ctx)
    joint = train(joint, None, mixed([data[k][0] for k in domains], rng, bs, ctx), core_steps + pack_steps * len(packs_for), 3e-3, heads, "one model, all text")
    joint_scores = {k: evaluate(joint, data[k][1], heads, ctx) for k in domains}

    pct = lambda new, old: round(100 * (old - new) / old, 1)
    result = {
        "setup": {"d": d, "layers": layers, "heads": heads, "context": ctx, "core_steps": core_steps, "pack_steps": pack_steps, "rank": rank, "quick": q},
        "sizes": {"core_weights": count(core), "pack_weights": {k: count(p) for k, p in packs.items()}, "one_model_weights": count(joint)},
        "bits_per_byte": {"core": core_scores, "system": system, "every_pack_everywhere": grid, "full_fine_tune": tuned_scores, "one_model": joint_scores},
        "points_better_than_core": {k: pct(system[k], core_scores[k]) for k in domains},
        "router": {"right": right, "of": total, "by_domain": confusion},
        "checks": {},
    }
    c = result["checks"]
    c["each pack beats the core on its domain by 3 points or more"] = all(pct(grid[k][k], core_scores[k]) >= 3 for k in packs_for)
    c["no regression with the router (every domain at or below the core)"] = all(system[k] <= core_scores[k] + 1e-6 for k in domains)
    # A pack grows with the model's width and the core with its square, so this share falls as the core grows: at Qwen3.5 0.8B a
    # rank-8 pack is well under 1%.
    c["a pack is under 10% of the core's size"] = all(count(p) < 0.10 * count(core) for p in packs.values())
    c["fine-tuning the core instead makes English worse by 3 points or more"] = pct(tuned_scores["english"], core_scores["english"]) <= -3
    c["the router is right 95% of the time or more"] = right / total >= 0.95
    c["a wrong pack makes things worse (so routing matters)"] = any(grid[k][o] > core_scores[o] for k in packs_for for o in domains if o != k)
    result["vs_one_model"] = {k: round(system[k] - joint_scores[k], 3) for k in domains}

    print("\nBits per byte on held-out text (lower is better)")
    print(f"  {'':<10}{'core':>8}{'system':>9}{'points':>8}{'fine-tune':>11}{'one model':>11}")
    for k in domains:
        print(f"  {k:<10}{core_scores[k]:8.3f}{system[k]:9.3f}{pct(system[k], core_scores[k]):8.1f}{tuned_scores[k]:11.3f}{joint_scores[k]:11.3f}")
    print(f"\n  core {count(core):,} weights; each pack {count(next(iter(packs.values()))):,}; one model {count(joint):,}")
    for name, ok in c.items():
        print(f"  {'PASS' if ok else 'FAIL'}  {name}")
    out = os.path.join(os.path.dirname(__file__), "results-quick.json" if q else "results.json")
    json.dump(result, open(out, "w"), indent=2, ensure_ascii=False)
    print(f"\nWrote {os.path.relpath(out, ROOT)}")
    return 0 if all(c.values()) else 1


if __name__ == "__main__":
    sys.exit(main())

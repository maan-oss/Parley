"""Parley AI core test: which small model should be the fixed core that every skill pack sits on?

Scores each candidate, as it comes, on the public tests that match Parley's AI features, then measures speed and
memory the way a phone runs it. Run on a Colab GPU (L4 or better):
    python core_bakeoff.py --quick     # 15-minute smoke test with small samples
    python core_bakeoff.py             # the full test (about 3 to 5 hours on an L4)
Writes bakeoff/results.json after every model, so a stopped run keeps what it finished.

Feature -> public test
    chat recap, voice note summary  -> XL-Sum (en, hi, gu), ROUGE-L
    Ask Parley AI, reading a chat   -> Belebele (en, hi, gu), accuracy
    following what the user asked   -> IFEval, prompt-level strict accuracy (scored with lm_eval's own IFEval checker)
    translate                       -> FLORES-200 passages (taken from Belebele, which is built on them), chrF++
    dates, reminders, actions       -> BFCL simple function calling, exact-argument match
    runs on a phone                 -> llama.cpp, 4 CPU threads, Q4_K_M: file size, peak RAM, prompt and reply tokens/s
Every model and dataset is public and needs no sign-in or licence click; gated repos are skipped for an open mirror.
"""
import argparse, gc, glob, json, math, os, random, re, subprocess, sys, time

ap = argparse.ArgumentParser()
ap.add_argument("--quick", action="store_true")
ap.add_argument("--only", default="", help="comma-separated labels to run")
args = ap.parse_args()
QUICK = args.quick

def sh(cmd, check=True):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if check and r.returncode: raise RuntimeError(f"{cmd}\n{r.stdout[-2000:]}\n{r.stderr[-4000:]}")
    return r.stdout

# No -U and no llama.cpp requirements file: both can swap Colab's GPU build of PyTorch for a CPU one.
print(sh("pip -q install rouge_score sacrebleu langdetect immutabledict nltk 'lm_eval[ifeval]' sentencepiece protobuf 2>&1 | tail -2", check=False))
# Qwen3.5 and Gemma 4 need transformers 5, which also works with the newer huggingface-hub Colab now ships.
# Upgrade only these three, never torch.
print(sh("pip -q install -U 'transformers>=5' tokenizers accelerate 2>&1 | tail -2", check=False))
import torch
assert torch.cuda.is_available(), f"PyTorch {torch.__version__} sees no GPU: reinstall the CUDA build of torch first"
from datasets import load_dataset
from huggingface_hub import HfApi, hf_hub_download, snapshot_download, list_repo_files
from transformers import AutoTokenizer, AutoModelForCausalLM
try:
    from transformers import AutoModelForImageTextToText
except ImportError:
    AutoModelForImageTextToText = None
random.seed(0); torch.manual_seed(0)
dev = "cuda"
api = HfApi()
OUT = "bakeoff"; os.makedirs(OUT, exist_ok=True)

# The candidates. Each list is tried in order; the first public, ungated repo wins.
CANDIDATES = {
    "Qwen3.5 0.8B": ["Qwen/Qwen3.5-0.8B"],
    "Qwen3.5 2B": ["Qwen/Qwen3.5-2B"],
    "Gemma 4 E2B": ["unsloth/gemma-4-E2B-it", "google/gemma-4-E2B-it", "search:unsloth:gemma-4-E2B-it", "search:google:gemma-4-E2B-it"],
    "LFM2.5 1.2B": ["LiquidAI/LFM2.5-1.2B-Instruct", "search:LiquidAI:LFM2.5-1.2B-Instruct", "search:LiquidAI:LFM2.5-1.2B"],
}
if args.only: CANDIDATES = {k: v for k, v in CANDIDATES.items() if k in args.only.split(",")}

def resolve(options):
    for o in options:
        names = [o]
        if o.startswith("search:"):
            _, author, q = o.split(":")
            names = [m.id for m in api.list_models(author=author, search=q, limit=20) if "gguf" not in m.id.lower()]
            names.sort(key=lambda n: (len(n), n))
        for n in names:
            try:
                info = api.model_info(n)
                if info.gated: print("  gated, skipped:", n); continue
                return n
            except Exception as e:
                print("  not found:", n, type(e).__name__)
    return None

MODELS = {}
for label, opts in CANDIDATES.items():
    MODELS[label] = resolve(opts); print(label, "->", MODELS[label])

N_SUM = 30 if QUICK else 300      # XL-Sum articles per language
N_READ = 60 if QUICK else 900     # Belebele questions per language
N_IFE = 40 if QUICK else None     # IFEval prompts (None = all 541)
N_TR = 20 if QUICK else 200       # FLORES passages per direction
N_FC = 40 if QUICK else None      # BFCL simple cases (None = all)
LANGS = {"english": ("english", "eng_Latn"), "hindi": ("hindi", "hin_Deva"), "gujarati": ("gujarati", "guj_Gujr")}

# ---------- data ----------
def xlsum_split(lang_name, split):
    return load_dataset("csebuetnlp/xlsum", data_dir=lang_name, split=split, revision="refs/convert/parquet")
sum_test = {k: xlsum_split(v[0], "test").shuffle(seed=1).select(range(N_SUM)) for k, v in LANGS.items()}
bele = {k: load_dataset("facebook/belebele", v[1], split="test") for k, v in LANGS.items()}
read_test = {k: d.select(range(N_READ)) for k, d in bele.items()}

# FLORES passages, the same passage in each language, matched by their source link.
by_link = {k: {} for k in LANGS}
for k, d in bele.items():
    for r in d: by_link[k].setdefault(r["link"], r["flores_passage"])
links = sorted(set(by_link["english"]) & set(by_link["hindi"]) & set(by_link["gujarati"]))
random.Random(2).shuffle(links); links = links[:N_TR]
TR_DIRS = [("english", "hindi"), ("english", "gujarati"), ("hindi", "english"), ("gujarati", "english")]

ife = load_dataset("google/IFEval", split="train")
if N_IFE: ife = ife.select(range(N_IFE))
from lm_eval.tasks.ifeval import utils as ife_utils

def bfcl_files():
    files = list_repo_files("gorilla-llm/Berkeley-Function-Calling-Leaderboard", repo_type="dataset")
    qs = [f for f in files if re.search(r"BFCL_v\d+_simple(_python)?\.json$", f) and "possible_answer" not in f and "live" not in f]
    qs.sort(key=lambda f: (-int(re.search(r"v(\d+)", f).group(1)), len(f)))
    q = qs[0]; base = q.split("/")[-1]
    a = next(f for f in files if "possible_answer" in f and f.endswith(base))
    get = lambda f: [json.loads(l) for l in open(hf_hub_download("gorilla-llm/Berkeley-Function-Calling-Leaderboard", f, repo_type="dataset")) if l.strip()]
    return q, get(q), {r["id"]: r for r in get(a)}
BFCL_FILE, fc_q, fc_a = bfcl_files()
fc_q = [r for r in fc_q if r["id"] in fc_a]
if N_FC: fc_q = fc_q[:N_FC]
print("data ready:", {"xlsum": N_SUM, "belebele": N_READ, "ifeval": len(ife), "flores_passages": len(links), "bfcl": (BFCL_FILE, len(fc_q))})

# ---------- model helpers ----------
def load(name):
    t = AutoTokenizer.from_pretrained(name); t.padding_side = "left"
    if t.pad_token is None: t.pad_token = t.eos_token
    err = None
    for cls in [AutoModelForCausalLM, AutoModelForImageTextToText]:
        if cls is None: continue
        try:
            m = cls.from_pretrained(name, torch_dtype=torch.bfloat16).to(dev).eval(); return m, t
        except Exception as e:
            err = e
    raise err

def prompt_of(t, text, system=None):
    msgs = ([{"role": "system", "content": system}] if system else []) + [{"role": "user", "content": text}]
    try:  # enable_thinking=False turns thinking off where a template has it (Qwen3.5); other templates ignore it
        return t.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    except Exception:
        msgs = [{"role": m["role"], "content": [{"type": "text", "text": m["content"]}]} for m in msgs]
        return t.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)

THINK = re.compile(r"<think>.*?</think>", re.S)
@torch.no_grad()
def generate(m, t, prompts, max_new, bs=24, system=None, max_len=2048):
    outs = []
    order = sorted(range(len(prompts)), key=lambda i: -len(prompts[i]))  # similar lengths per batch: less padding
    res = [None] * len(prompts)
    for s in range(0, len(order), bs):
        idx = order[s:s + bs]
        enc = t([prompt_of(t, prompts[i], system) for i in idx], return_tensors="pt", padding=True, truncation=True, max_length=max_len, add_special_tokens=False).to(dev)
        gen = m.generate(**enc, max_new_tokens=max_new, do_sample=False, pad_token_id=t.pad_token_id)
        for i, g in zip(idx, gen):
            res[i] = THINK.sub("", t.decode(g[enc["input_ids"].shape[1]:], skip_special_tokens=True)).strip()
    SAMPLES.setdefault(CUR, [{"ask": prompts[i][-300:], "reply": res[i][:500]} for i in range(min(3, len(prompts)))])
    return res
SAMPLES, CUR = {}, ""

# ---------- tests ----------
from rouge_score import rouge_scorer
class Spaces:
    def tokenize(self, text): return re.findall(r"[\w\u0900-\u0aff]+", text.lower())
rouge = rouge_scorer.RougeScorer(["rougeL"], tokenizer=Spaces())
SUM_ASK = "Summarise this in one or two sentences, in the language it is written in.\n\n"

def xlsum(m, t, lang):
    ds = sum_test[lang]
    preds = generate(m, t, [SUM_ASK + a[:3000] for a in ds["text"]], 96)
    return round(100 * sum(rouge.score(ref, p)["rougeL"].fmeasure for ref, p in zip(ds["summary"], preds)) / len(preds), 2)

@torch.no_grad()
def belebele(m, t, lang):
    right = 0; ids = None
    for r in read_test[lang]:
        q = f"{r['flores_passage']}\n\nQuestion: {r['question']}\nAnswer with the number of the right choice.\n" + "".join(f"{i}. {r[f'mc_answer{i}']}\n" for i in range(1, 5))
        # "Answer: " starts the reply for the model, so the very next token is the choice for every model alike
        enc = t(prompt_of(t, q) + "Answer: ", return_tensors="pt", add_special_tokens=False).to(dev)
        logits = m(**enc).logits[0, -1]
        ids = ids or [t(str(i), add_special_tokens=False)["input_ids"][-1] for i in range(1, 5)]
        right += int(torch.stack([logits[x] for x in ids]).argmax().item() + 1 == int(r["correct_answer_num"]))
    return round(100 * right / len(read_test[lang]), 2)

def ifeval(m, t):
    preds = generate(m, t, list(ife["prompt"]), 1024, bs=32)
    strict = [ife_utils.process_results(doc, [p])["prompt_level_strict_acc"] for doc, p in zip(ife, preds)]
    return round(100 * sum(strict) / len(strict), 2)

import sacrebleu
chrf = sacrebleu.metrics.CHRF(word_order=2)
NAMES = {"english": "English", "hindi": "Hindi", "gujarati": "Gujarati"}
def translate(m, t, src, tgt):
    srcs = [by_link[src][l] for l in links]; refs = [by_link[tgt][l] for l in links]
    preds = generate(m, t, [f"Translate this from {NAMES[src]} to {NAMES[tgt]}. Reply with only the translation.\n\n{s}" for s in srcs], 512, bs=16)
    return round(chrf.corpus_score(preds, [refs]).score, 2)

FC_SYS = ("You can call these functions. Pick the one that answers the request and reply with only a JSON object, "
          'like {"name": "function_name", "arguments": {"param": value}}. No other text.')
def first_json(text):
    text = re.sub(r"```(?:json)?", "", text)
    start = text.find("{")
    while start != -1:
        depth = 0
        for i in range(start, len(text)):
            depth += text[i] == "{"; depth -= text[i] == "}"
            if depth == 0:
                try: return json.loads(text[start:i + 1])
                except Exception: break
        start = text.find("{", start + 1)
    return None
def norm(v):
    if isinstance(v, str): return re.sub(r"[\s'\"]", "", v.lower())
    if isinstance(v, bool): return v
    if isinstance(v, (int, float)): return float(v)
    if isinstance(v, list): return [norm(x) for x in v]
    if isinstance(v, dict): return {k: norm(x) for k, x in v.items()}
    return v
def fc_right(case, ans, out):
    call = first_json(out)
    if not isinstance(call, dict): return False
    if "name" not in call and len(call) == 1:  # {"fn": {...}} form
        (n, a), = call.items(); call = {"name": n, "arguments": a}
    args_ = call.get("arguments", call.get("parameters", {}))
    if isinstance(args_, str):
        try: args_ = json.loads(args_)
        except Exception: return False
    gt = ans["ground_truth"][0]; (fname, allowed), = gt.items()
    if str(call.get("name", "")).replace("_", ".") != fname.replace("_", "."): return False
    if not isinstance(args_, dict) or set(args_) - set(allowed): return False
    for p, ok in allowed.items():
        if p not in args_:
            if "" not in ok: return False
            continue
        if norm(args_[p]) not in [norm(x) for x in ok if x != ""]: return False
    return True
def bfcl(m, t):
    prompts = []
    for r in fc_q:
        turns = r["question"][0] if isinstance(r["question"][0], list) else r["question"]
        ask = "\n".join(x["content"] for x in turns if x["role"] == "user")
        prompts.append(f"Functions:\n{json.dumps(r['function'], ensure_ascii=False)}\n\nRequest: {ask}")
    preds = generate(m, t, prompts, 256, bs=24, system=FC_SYS)
    return round(100 * sum(fc_right(r, fc_a[r["id"]], p) for r, p in zip(fc_q, preds)) / len(fc_q), 2)

# ---------- run ----------
path = f"{OUT}/results{'-quick' if QUICK else ''}.json"
results = json.load(open(path)) if os.path.exists(path) else {}
results = results.get("scores", results)  # a finished run saves the scores inside its summary
for label, name in MODELS.items():
    if not name: results[label] = {"error": "no public ungated repo found"}; continue
    done = {k: v for k, v in results.get(label, {}).items() if k != "error"}  # an old load failure must not stick
    need = [k for k in ["xlsum_english", "xlsum_hindi", "xlsum_gujarati", "belebele_english", "belebele_hindi", "belebele_gujarati",
                        "ifeval", "tr_english_hindi", "tr_english_gujarati", "tr_hindi_english", "tr_gujarati_english", "bfcl_simple"] if k not in done]
    if not need: print(label, "already scored"); continue
    t0 = time.time()
    try:
        m, t = load(name)
    except Exception as e:
        results[label] = {"repo": name, "error": f"load failed: {e}"[:500]}; json.dump(results, open(path, "w"), indent=1); print(label, "LOAD FAILED", e); continue
    res = {"repo": name, **done}
    def keep(k, fn):
        global CUR
        if k in res: return
        CUR = f"{label} {k}"
        try: res[k] = fn()
        except Exception as e: res[k] = None; res.setdefault("errors", {})[k] = repr(e)[:300]
        print(f"{label} {k} = {res[k]}  ({time.time() - t0:.0f}s)", flush=True)
        results[label] = res; json.dump(results, open(path, "w"), indent=1)
        json.dump(SAMPLES, open(path.replace("results", "samples"), "w"), indent=1, ensure_ascii=False)  # replies to read by eye
    for lang in LANGS:
        keep(f"xlsum_{lang}", lambda: xlsum(m, t, lang)); keep(f"belebele_{lang}", lambda: belebele(m, t, lang))
    keep("ifeval", lambda: ifeval(m, t))
    for s, g in TR_DIRS: keep(f"tr_{s}_{g}", lambda: translate(m, t, s, g))
    keep("bfcl_simple", lambda: bfcl(m, t))
    del m; gc.collect(); torch.cuda.empty_cache()

# ---------- speed and memory, as on a phone ----------
if not os.path.exists("llama.cpp"):
    sh("git clone -q --depth 1 https://github.com/ggml-org/llama.cpp")
else:
    sh("cd llama.cpp && git pull -q", check=False)
if not os.path.exists("/usr/bin/time"):  # peak memory comes from GNU time, which Colab does not ship
    sh("apt-get -qq install -y time > /dev/null 2>&1", check=False)
sh("cd llama.cpp && cmake -B build -DGGML_NATIVE=OFF > /dev/null && cmake --build build -j --target llama-bench llama-quantize > /dev/null")
def gguf(name):
    stem = name.split("/")[-1]; q4 = f"{OUT}/{stem}-Q4_K_M.gguf"
    if os.path.exists(q4): return q4, "converted"
    try:
        p = snapshot_download(name)
        sh(f"python llama.cpp/convert_hf_to_gguf.py {p} --outtype f16 --outfile {OUT}/{stem}-f16.gguf")
        sh(f"llama.cpp/build/bin/llama-quantize {OUT}/{stem}-f16.gguf {q4} Q4_K_M")
        os.remove(f"{OUT}/{stem}-f16.gguf")
        return q4, "converted"
    except Exception as e:
        print(name, "conversion failed, looking for a published GGUF:", str(e)[-300:])
        author = name.split("/")[0]
        for repo in [m.id for a in [author, "unsloth"] for m in api.list_models(author=a, search=f"{stem}-GGUF", limit=10)]:
            files = [f for f in list_repo_files(repo) if f.endswith(".gguf") and "Q4_K_M" in f and "mmproj" not in f.lower()]
            if files: return hf_hub_download(repo, files[0]), f"published {repo}"
        raise
BENCH = "llama.cpp/build/bin/llama-bench -t 4 -p 256 -n 64"
def native_memory(f):
    """Peak private (RssAnon) and file-backed (RssFile) memory of a native llama.cpp run that maps the model file
    without copying it (no repacking). Private memory is what a phone app must really hold; the file-backed part
    is the operating system's page cache, which Android can drop and re-read. wllama copies the whole file into
    its WASM heap instead, so there the whole file counts as private memory."""
    proc = subprocess.Popen(f"exec {BENCH} -m {f} --repack 0 -lm mmap -o csv", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    anon = filed = 0
    while proc.poll() is None:
        try:
            st = open(f"/proc/{proc.pid}/status").read()
            anon = max(anon, int(re.search(r"RssAnon:\s+(\d+)", st).group(1)))
            filed = max(filed, int(re.search(r"RssFile:\s+(\d+)", st).group(1)))
        except (OSError, AttributeError):
            pass
        time.sleep(0.2)
    return {"native_private_mb": round(anon / 1024), "native_file_cache_mb": round(filed / 1024)}
def bench(f):
    out = subprocess.run(f"/usr/bin/time -v {BENCH} -m {f} -o json", shell=True, capture_output=True, text=True)
    if out.returncode: raise RuntimeError(out.stderr[-600:])
    rows = json.loads(out.stdout)
    rss = int(re.search(r"Maximum resident set size \(kbytes\): (\d+)", out.stderr).group(1))
    return {"file_mb": round(os.path.getsize(f) / 1e6), "peak_ram_mb": round(rss / 1024),
            "prompt_tok_s": round(rows[0]["avg_ts"], 1), "reply_tok_s": round(rows[1]["avg_ts"], 1), **native_memory(f)}
for label, name in MODELS.items():
    if not name or "error" in results.get(label, {}) or "native_private_mb" in results.get(label, {}).get("speed", {}): continue
    try:
        f, how = gguf(name)
        results[label]["speed"] = {"gguf": how, **bench(f)}
    except Exception as e:
        results[label]["speed"] = {"error": repr(e)[-400:]}
    print(label, results[label]["speed"], flush=True)
    json.dump(results, open(path, "w"), indent=1)

# Google's own quantization-trained Gemma 4 E2B files (June 2026), as Unsloth publishes them: same model, smaller file.
# Their quality is Unsloth's published KL numbers against bf16; here only size, memory and speed are measured.
EXTRA = {"Gemma 4 E2B QAT 4-bit": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q4_K_XL"),
         "Gemma 4 E2B QAT mobile 2-bit": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q2_K_XL")}
for label, (repo, tag) in EXTRA.items():
    if "native_private_mb" in results.get(label, {}).get("speed", {}): continue
    try:
        files = [f for f in list_repo_files(repo) if f.endswith(".gguf") and tag in f and "mmproj" not in f.lower()]
        f = hf_hub_download(repo, files[0])
        results[label] = {"repo": f"{repo}/{files[0]}", "speed_only": True, "speed": {"gguf": "published", **bench(f)}}
    except Exception as e:
        results[label] = {"repo": repo, "speed_only": True, "speed": {"error": repr(e)[-400:]}}
    print(label, results[label]["speed"], flush=True)
    json.dump(results, open(path, "w"), indent=1)

# ---------- verdict ----------
TESTS = ["xlsum_english", "xlsum_hindi", "xlsum_gujarati", "belebele_english", "belebele_hindi", "belebele_gujarati", "ifeval",
         "tr_english_hindi", "tr_english_gujarati", "tr_hindi_english", "tr_gujarati_english", "bfcl_simple"]
ok = {l: r for l, r in results.items() if "error" not in r}  # speed-only rows show in the table but win no quality test
wins = {l: 0 for l in ok}
for k in TESTS:
    vals = {l: r.get(k) for l, r in ok.items() if r.get(k) is not None}
    if vals:
        best = max(vals.values())
        for l, v in vals.items(): wins[l] += v >= best - 1  # within a point of the best counts as a win
summary = {"quick": QUICK, "repos": MODELS, "bfcl_file": BFCL_FILE, "wins_within_1_point": wins, "scores": results}
json.dump(summary, open(path, "w"), indent=1)
print("\n" + "test".ljust(22) + "".join(l[:14].rjust(15) for l in ok))
for k in TESTS + ["file_mb", "peak_ram_mb", "native_private_mb", "native_file_cache_mb", "prompt_tok_s", "reply_tok_s"]:
    row = [ok[l].get(k, ok[l].get("speed", {}).get(k)) for l in ok]
    print(k.ljust(22) + "".join(str(v).rjust(15) for v in row))
print("wins (within 1 point of best):", wins)
print("saved", path)

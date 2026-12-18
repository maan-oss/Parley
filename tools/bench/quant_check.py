"""Parley AI phone-file test: the exact GGUF files a phone downloads, scored on public tests.

core_bakeoff.py scores each core at full precision in transformers. The phone runs a 4-bit GGUF in llama.cpp, so this
scores those files themselves, in llama.cpp at the app's pinned commit (on the GPU here only to be quick), with the same
data, prompts and scoring as core_bakeoff.py:
    XL-Sum ROUGE-L (300 per language), Belebele (900 per language, answer given as text), IFEval (all 541, strict),
    FLORES chrF++ (200 passages, 4 directions), BFCL v3 simple (all 400).
Gemma 4 E2B Q8_0 is the near-lossless reference for how much the 4-bit and 2-bit files lose. Run on a Colab GPU after core_bakeoff.py has installed its packages:
    python quant_check.py            # writes filecheck/results.json after every file
Two copies can share one GPU: PORT=8092 REVERSE=1 python quant_check.py in another folder. Each takes a file only if
no other copy has claimed it (a lock in FC_LOCKS), and they finish from opposite ends of the list.
"""
import json, os, random, re, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

LLAMA_COMMIT = "0c93da0d76cbbb62489684e048407cfeff73bd31"  # the commit the app's native engine is pinned to
OUT = "filecheck"; os.makedirs(OUT, exist_ok=True)
N_SUM, N_READ, N_TR = 300, 900, 200

def sh(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(f"{cmd}\n{r.stdout[-1500:]}\n{r.stderr[-3000:]}")
    return r.stdout

# ---------- llama.cpp with CUDA, at the app's commit ----------
SRC = "llama-cuda"
if not os.path.exists(f"{SRC}/build/bin/llama-server"):
    if not os.path.exists(SRC):
        sh(f"git init -q {SRC} && cd {SRC} && git remote add origin https://github.com/ggml-org/llama.cpp && "
           f"git fetch -q --depth 1 origin {LLAMA_COMMIT} && git checkout -q FETCH_HEAD")
    sh(f"cd {SRC} && cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=native -DLLAMA_CURL=OFF -DLLAMA_OPENSSL=OFF "
       f"-DLLAMA_BUILD_TESTS=OFF > /dev/null && cmake --build build -j --target llama-server > /dev/null")
print("llama-server ready", flush=True)

# ---------- files ----------
from huggingface_hub import hf_hub_download, list_repo_files
def pick(repo, tag):
    try: listing = list_repo_files(repo)
    except Exception:  # LiquidAI may publish under another name: take the first matching GGUF repo
        from huggingface_hub import HfApi
        alts = [m.id for a in ["LiquidAI", "unsloth"] for m in HfApi().list_models(author=a, search="LFM2.5-1.2B-Instruct-GGUF", limit=5)]
        if not alts: return None
        repo = alts[0]; listing = list_repo_files(repo)
    fs = [f for f in listing if f.endswith(".gguf") and "mmproj" not in f.lower() and tag in f]
    fs.sort(key=len)
    return (repo, fs[0]) if fs else None
FILES = {
    "Gemma 4 E2B Q4_K_M": ("unsloth/gemma-4-E2B-it-GGUF", "Q4_K_M"),
    "Gemma 4 E2B QAT UD-Q4_K_XL": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q4_K_XL"),
    "Qwen3.5 0.8B Q4_K_M": ("unsloth/Qwen3.5-0.8B-GGUF", "Q4_K_M"),
    "Qwen3.5 2B Q4_K_M": ("unsloth/Qwen3.5-2B-GGUF", "Q4_K_M"),
    "LFM2.5 1.2B Q4_K_M": ("LiquidAI/LFM2.5-1.2B-Instruct-GGUF", "Q4_K_M"),
    "Gemma 4 E2B QAT UD-Q2_K_XL": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q2_K_XL"),
    "Gemma 4 E2B Q8_0 (reference)": ("unsloth/gemma-4-E2B-it-GGUF", "Q8_0"),
}
if len(sys.argv) > 1: FILES = {k: v for k, v in FILES.items() if any(a in k for a in sys.argv[1:])}

# ---------- data (the same selections as core_bakeoff.py) ----------
from datasets import load_dataset
LANGS = {"english": "eng_Latn", "hindi": "hin_Deva", "gujarati": "guj_Gujr"}
bele = {k: load_dataset("facebook/belebele", v, split="test") for k, v in LANGS.items()}
by_link = {k: {} for k in LANGS}
for k, d in bele.items():
    for r in d: by_link[k].setdefault(r["link"], r["flores_passage"])
links = sorted(set(by_link["english"]) & set(by_link["hindi"]) & set(by_link["gujarati"]))
random.Random(2).shuffle(links); links = links[:N_TR]
TR_DIRS = [("english", "hindi"), ("english", "gujarati"), ("hindi", "english"), ("gujarati", "english")]
NAMES = {"english": "English", "hindi": "Hindi", "gujarati": "Gujarati"}
def xlsum_split(name):
    return load_dataset("csebuetnlp/xlsum", data_dir=name, split="test", revision="refs/convert/parquet")
sum_test = {k: xlsum_split(k).shuffle(seed=1).select(range(N_SUM)) for k in LANGS}
ife = load_dataset("google/IFEval", split="train")
from lm_eval.tasks.ifeval import utils as ife_utils
import sacrebleu
chrf = sacrebleu.metrics.CHRF(word_order=2)
from rouge_score import rouge_scorer
class Spaces:
    def tokenize(self, text): return re.findall(r"[\w\u0900-\u0aff]+", text.lower())
rouge = rouge_scorer.RougeScorer(["rougeL"], tokenizer=Spaces())
SUM_ASK = "Summarise this in one or two sentences, in the language it is written in.\n\n"
from huggingface_hub import list_repo_files as _l
def bfcl_files():
    files = _l("gorilla-llm/Berkeley-Function-Calling-Leaderboard", repo_type="dataset")
    qs = [f for f in files if re.search(r"BFCL_v\d+_simple(_python)?\.json$", f) and "possible_answer" not in f and "live" not in f]
    qs.sort(key=lambda f: (-int(re.search(r"v(\d+)", f).group(1)), len(f)))
    q = qs[0]; base = q.split("/")[-1]
    a = next(f for f in files if "possible_answer" in f and f.endswith(base))
    get = lambda f: [json.loads(l) for l in open(hf_hub_download("gorilla-llm/Berkeley-Function-Calling-Leaderboard", f, repo_type="dataset")) if l.strip()]
    return q, get(q), {r["id"]: r for r in get(a)}
BFCL_FILE, fc_q, fc_a = bfcl_files()
fc_q = [r for r in fc_q if r["id"] in fc_a]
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
def fc_right(ans, out):
    call = first_json(out)
    if not isinstance(call, dict): return False
    if "name" not in call and len(call) == 1:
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
print("data ready:", {"xlsum": N_SUM, "belebele": N_READ, "ifeval": len(ife), "flores": len(links), "bfcl": (BFCL_FILE, len(fc_q))}, flush=True)

# ---------- server ----------
PORT = int(os.environ.get("PORT", 8091))
LOCKS = os.environ.get("FC_LOCKS", "/content/fc_locks"); os.makedirs(LOCKS, exist_ok=True)
OVERFLOW = [0]
def chat(text, max_tokens, system=None):
    msgs = ([{"role": "system", "content": system}] if system else []) + [{"role": "user", "content": text}]
    body = {"messages": msgs, "max_tokens": max_tokens, "temperature": 0,
            "chat_template_kwargs": {"enable_thinking": False}}
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/v1/chat/completions", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                out = json.loads(r.read())["choices"][0]["message"]["content"] or ""
                return re.sub(r"<think>.*?</think>", "", out, flags=re.S).strip()
        except urllib.error.HTTPError as e:
            # 400 means the prompt does not fit this file's per-slot context (its tokenizer splits the script into many
            # tokens): count it as a wrong answer and say how many there were.
            if e.code == 400: OVERFLOW[0] += 1; return ""
            if attempt == 2: raise
            time.sleep(2)
        except Exception:
            if attempt == 2: raise
            time.sleep(2)
def many(prompts, max_tokens, system=None):
    with ThreadPoolExecutor(8) as ex: return list(ex.map(lambda p: chat(p, max_tokens, system), prompts))
def xlsum(lang):
    ds = sum_test[lang]
    preds = many([SUM_ASK + a[:3000] for a in ds["text"]], 96)
    return round(100 * sum(rouge.score(ref, p)["rougeL"].fmeasure for ref, p in zip(ds["summary"], preds)) / len(preds), 2)
def bfcl():
    prompts = []
    for r in fc_q:
        turns = r["question"][0] if isinstance(r["question"][0], list) else r["question"]
        ask = "\n".join(x["content"] for x in turns if x["role"] == "user")
        prompts.append(f"Functions:\n{json.dumps(r['function'], ensure_ascii=False)}\n\nRequest: {ask}")
    preds = many(prompts, 256, FC_SYS)
    return round(100 * sum(fc_right(fc_a[r["id"]], p) for r, p in zip(fc_q, preds)) / len(fc_q), 2)

def belebele(lang):
    rows = bele[lang].select(range(N_READ))
    asks = [f"{r['flores_passage']}\n\nQuestion: {r['question']}\nAnswer with only the number of the right choice.\n"
            + "".join(f"{i}. {r[f'mc_answer{i}']}\n" for i in range(1, 5)) for r in rows]
    outs = many(asks, 8)
    right = sum((m := re.search(r"[1-4]", o)) is not None and int(m.group()) == int(r["correct_answer_num"]) for o, r in zip(outs, rows))
    return round(100 * right / len(rows), 2)
def translate(src, tgt):
    srcs = [by_link[src][l] for l in links]; refs = [by_link[tgt][l] for l in links]
    preds = many([f"Translate this from {NAMES[src]} to {NAMES[tgt]}. Reply with only the translation.\n\n{s}" for s in srcs], 512)
    return round(chrf.corpus_score(preds, [refs]).score, 2)
def ifeval():
    preds = many(list(ife["prompt"]), 1024)
    strict = [ife_utils.process_results(doc, [p])["prompt_level_strict_acc"] for doc, p in zip(ife, preds)]
    return round(100 * sum(strict) / len(strict), 2)

path = f"{OUT}/results.json"
results = json.load(open(path)) if os.path.exists(path) else {}
order = list(FILES.items())[::-1] if os.environ.get("REVERSE") else list(FILES.items())
for label, (repo, tag) in order:
    if results.get(label, {}).get("bfcl_simple") is not None: print(label, "already checked"); continue
    try: os.close(os.open(f"{LOCKS}/{re.sub(r'[^A-Za-z0-9]+', '_', label)}", os.O_CREAT | os.O_EXCL))
    except FileExistsError: print(label, "taken by the other copy"); continue
    got = pick(repo, tag)
    if not got: results[label] = {"error": f"no {tag} file in {repo}"}; print(label, "no file"); continue
    repo, name = got
    f = hf_hub_download(repo, name)
    res = {k: v for k, v in results.get(label, {}).items() if k != "error"}
    res.update({"repo": f"{repo}/{name}", "file_mb": round(os.path.getsize(f) / 1e6), "ctx_per_slot": int(os.environ.get("CTX", 32768)) // 8})
    srv = subprocess.Popen(f"exec {SRC}/build/bin/llama-server -m {f} -ngl 99 -c {os.environ.get('CTX', 32768)} --parallel 8 --jinja --port {PORT} --no-webui",
                           shell=True, stdout=open(f"{OUT}/server.log", "w"), stderr=subprocess.STDOUT)
    try:
        for _ in range(300):
            try:
                if json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=2).read()).get("status") == "ok": break
            except Exception: pass
            if srv.poll() is not None: raise RuntimeError("server stopped: " + open(f"{OUT}/server.log").read()[-800:])
            time.sleep(1)
        t0 = time.time()
        jobs = [(f"xlsum_{l}", lambda l=l: xlsum(l)) for l in LANGS] + [(f"belebele_{l}", lambda l=l: belebele(l)) for l in LANGS] \
             + [("ifeval", ifeval)] + [(f"tr_{a}_{b}", lambda a=a, b=b: translate(a, b)) for a, b in TR_DIRS] + [("bfcl_simple", bfcl)]
        for k, fn in jobs:
            if k in res: continue
            OVERFLOW[0] = 0
            try: res[k] = fn()
            except Exception as e: res[f"{k}_error"] = repr(e)[-300:]; print(label, k, "ERROR", res[f"{k}_error"], flush=True); continue
            if OVERFLOW[0]: res[f"{k}_overflow"] = OVERFLOW[0]
            print(label, k, "=", res[k], f"overflow {OVERFLOW[0]}" if OVERFLOW[0] else "", f"({time.time() - t0:.0f}s)", flush=True)
            results[label] = res; json.dump(results, open(path, "w"), indent=1, ensure_ascii=False)
    except Exception as e:
        res["error"] = repr(e)[-500:]; print(label, "ERROR", res["error"], flush=True)
    finally:
        srv.kill(); srv.wait()
    results[label] = res
    json.dump(results, open(path, "w"), indent=1, ensure_ascii=False)

keys = [f"xlsum_{l}" for l in LANGS] + [f"belebele_{l}" for l in LANGS] + ["ifeval"] + [f"tr_{a}_{b}" for a, b in TR_DIRS] + ["bfcl_simple", "file_mb"]
print("\n" + "test".ljust(22) + "".join(l[:16].rjust(18) for l in results))
for k in keys: print(k.ljust(22) + "".join(str(r.get(k)).rjust(18) for r in results.values()))
print("saved", path)

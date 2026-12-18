"""Parley AI file check: does the exact file a phone downloads keep the core's quality?

core_bakeoff.py scores each core at full precision. The phone runs a smaller GGUF file, so this scores the files
themselves with llama.cpp (the same engine the app uses, on the GPU here only to be quick) on the same public tests:
    Belebele reading (English, Hindi, Gujarati), FLORES translation (4 directions, chrF++), IFEval (all 541, strict).
Q8_0 is the near-lossless reference. Run on a Colab GPU after core_bakeoff.py has installed its packages:
    python quant_check.py            # writes filecheck/results.json after every file
"""
import json, os, random, re, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

LLAMA_COMMIT = "0c93da0d76cbbb62489684e048407cfeff73bd31"  # the commit the app's native engine is pinned to
OUT = "filecheck"; os.makedirs(OUT, exist_ok=True)
N_READ, N_TR = 300, 200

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
    fs = [f for f in list_repo_files(repo) if f.endswith(".gguf") and "mmproj" not in f.lower() and tag in f]
    fs.sort(key=len)
    return fs[0] if fs else None
FILES = {
    "Gemma 4 E2B Q8_0 (reference)": ("unsloth/gemma-4-E2B-it-GGUF", "Q8_0"),
    "Gemma 4 E2B Q4_K_M": ("unsloth/gemma-4-E2B-it-GGUF", "Q4_K_M"),
    "Gemma 4 E2B QAT UD-Q4_K_XL": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q4_K_XL"),
    "Gemma 4 E2B QAT UD-Q2_K_XL": ("unsloth/gemma-4-e2b-it-qat-GGUF", "UD-Q2_K_XL"),
    "Qwen3.5 0.8B Q4_K_M": ("unsloth/Qwen3.5-0.8B-GGUF", "Q4_K_M"),
    "Qwen3.5 2B Q4_K_M": ("unsloth/Qwen3.5-2B-GGUF", "Q4_K_M"),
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
ife = load_dataset("google/IFEval", split="train")
from lm_eval.tasks.ifeval import utils as ife_utils
import sacrebleu
chrf = sacrebleu.metrics.CHRF(word_order=2)

# ---------- server ----------
PORT = 8091
def chat(text, max_tokens):
    body = {"messages": [{"role": "user", "content": text}], "max_tokens": max_tokens, "temperature": 0,
            "chat_template_kwargs": {"enable_thinking": False}}
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/v1/chat/completions", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                out = json.loads(r.read())["choices"][0]["message"]["content"] or ""
                return re.sub(r"<think>.*?</think>", "", out, flags=re.S).strip()
        except Exception:
            if attempt == 2: raise
            time.sleep(2)
def many(prompts, max_tokens):
    with ThreadPoolExecutor(8) as ex: return list(ex.map(lambda p: chat(p, max_tokens), prompts))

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
for label, (repo, tag) in FILES.items():
    if results.get(label, {}).get("ifeval") is not None: print(label, "already checked"); continue
    name = pick(repo, tag)
    if not name: results[label] = {"error": f"no {tag} file in {repo}"}; print(label, "no file"); continue
    f = hf_hub_download(repo, name)
    res = {"repo": f"{repo}/{name}", "file_mb": round(os.path.getsize(f) / 1e6)}
    srv = subprocess.Popen(f"exec {SRC}/build/bin/llama-server -m {f} -ngl 99 -c 16384 --parallel 8 --jinja --port {PORT} --no-webui",
                           shell=True, stdout=open(f"{OUT}/server.log", "w"), stderr=subprocess.STDOUT)
    try:
        for _ in range(300):
            try:
                if json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=2).read()).get("status") == "ok": break
            except Exception: pass
            if srv.poll() is not None: raise RuntimeError("server stopped: " + open(f"{OUT}/server.log").read()[-800:])
            time.sleep(1)
        t0 = time.time()
        for lang in LANGS: res[f"belebele_{lang}"] = belebele(lang); print(label, f"belebele_{lang}", res[f"belebele_{lang}"], flush=True)
        for s, g in TR_DIRS: res[f"tr_{s}_{g}"] = translate(s, g); print(label, f"tr_{s}_{g}", res[f"tr_{s}_{g}"], flush=True)
        res["ifeval"] = ifeval(); print(label, "ifeval", res["ifeval"], f"({time.time() - t0:.0f}s)", flush=True)
    except Exception as e:
        res["error"] = repr(e)[-500:]; print(label, "ERROR", res["error"], flush=True)
    finally:
        srv.kill(); srv.wait()
    results[label] = res
    json.dump(results, open(path, "w"), indent=1, ensure_ascii=False)

keys = [f"belebele_{l}" for l in LANGS] + [f"tr_{s}_{g}" for s, g in TR_DIRS] + ["ifeval", "file_mb"]
print("\n" + "test".ljust(22) + "".join(l[:16].rjust(18) for l in results))
for k in keys: print(k.ljust(22) + "".join(str(r.get(k)).rjust(18) for r in results.values()))
print("saved", path)

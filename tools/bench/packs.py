"""Parley AI language packs: train a Hindi and a Gujarati LoRA pack on a frozen core, then prove each one on public tests
the way the phone runs it: the core's 4-bit GGUF in llama.cpp (the app's pinned commit) with the pack as a GGUF LoRA.

Parley's rule: a pack ships only if it beats the core alone on its language's XL-Sum by 3% or more and costs nothing
on Belebele (more than 1 point down is a fail). Training data: Aya and the XL-Sum *train* split; tests use *test* splits.
Run on a Colab GPU next to quant_check.py (it reuses that script's llama.cpp build):
    python packs.py                       # light core, Qwen3.5 0.8B
writes packs/results.json and packs/parley-pack-<lang>.gguf with their SHA-256.
"""
import gc, hashlib, json, math, os, random, re, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import torch

CORE = sys.argv[1] if len(sys.argv) > 1 else "Qwen/Qwen3.5-0.8B"
CORE_GGUF = {"Qwen/Qwen3.5-0.8B": ("unsloth/Qwen3.5-0.8B-GGUF", "Qwen3.5-0.8B-Q4_K_M.gguf")}[CORE]  # the file the app downloads
LLAMA = os.environ.get("LLAMA", "/content/run3/llama-cuda")
OUT = "packs"; os.makedirs(OUT, exist_ok=True)
N_TRAIN, N_SUM, N_READ, N_TR = 6000, 300, 900, 200
PORT = int(os.environ.get("PORT", 8093))
SCALE = float(os.environ.get("PACK_SCALE", 1))  # how strongly the pack is applied, as the catalogue's scale field sets it on the phone
random.seed(0); torch.manual_seed(0)
if torch.cuda.is_available(): torch.cuda.set_per_process_memory_fraction(0.45)  # leave room for the phone-file test's llama servers on the same GPU
dev = "cuda"

def sh(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(f"{cmd}\n{r.stdout[-1500:]}\n{r.stderr[-3000:]}")
    return r.stdout

from datasets import load_dataset
from huggingface_hub import hf_hub_download, snapshot_download
from safetensors.torch import load_file  # transformers and peft are imported only when a pack has to be trained

LANGS = {"english": "eng_Latn", "hindi": "hin_Deva", "gujarati": "guj_Gujr"}
SUM_ASK = "Summarise this in one or two sentences, in the language it is written in.\n\n"
def xlsum_split(name, split):
    return load_dataset("csebuetnlp/xlsum", data_dir=name, split=split, revision="refs/convert/parquet")

# ---------- 1. training data ----------
aya = load_dataset("CohereForAI/aya_dataset", split="train")
def chat_rows(lang, n):
    rows = [[{"role": "user", "content": r["inputs"]}, {"role": "assistant", "content": r["targets"]}]
            for r in aya.filter(lambda r: r["language"] == lang.capitalize())]
    sums = xlsum_split(lang, "train").shuffle(seed=0).select(range(n))
    rows += [[{"role": "user", "content": SUM_ASK + r["text"][:3000]}, {"role": "assistant", "content": r["summary"]}] for r in sums]
    random.shuffle(rows)
    return rows[:n]
PACK_LANGS = ["hindi", "gujarati"]

# ---------- 2. train ----------
tok = None
def encode(msgs, max_len=1024):
    text = tok.apply_chat_template(msgs, tokenize=False, enable_thinking=False)
    prompt = tok.apply_chat_template(msgs[:-1], tokenize=False, add_generation_prompt=True, enable_thinking=False)
    p = tok(prompt)["input_ids"]; a = tok(text)["input_ids"][len(p):]
    a = a[:max_len // 2]; room = max_len - len(a)
    if len(p) > room: p = p[:room - 24] + p[-24:]  # keep the answer, cut the middle of a long article
    return p + a, [-100] * len(p) + a

def train_pack(rows, out, rank=16, lr=2e-4, bs=8, micro=2):
    global tok
    from transformers import AutoTokenizer, AutoModelForCausalLM
    from peft import LoraConfig, get_peft_model
    tok = AutoTokenizer.from_pretrained(CORE)
    base = AutoModelForCausalLM.from_pretrained(CORE, dtype=torch.bfloat16).to(dev)
    base.gradient_checkpointing_enable(); base.enable_input_require_grads(); base.config.use_cache = False
    cfg = LoraConfig(r=rank, lora_alpha=2 * rank, lora_dropout=0.05, task_type="CAUSAL_LM",
                     target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"])
    model = get_peft_model(base, cfg)
    data = [d for d in (encode(r) for r in rows) if any(t != -100 for t in d[1])]
    opt = torch.optim.AdamW([p for p in model.parameters() if p.requires_grad], lr=lr)
    steps = math.ceil(len(data) / bs); sched = torch.optim.lr_scheduler.OneCycleLR(opt, lr, total_steps=steps, pct_start=0.05)
    model.train(); t0 = time.time(); s = 0
    random.shuffle(data)
    for i in range(0, len(data), bs):
        batch = data[i:i + bs]; total = 0.0
        for j in range(0, len(batch), micro):
            part = batch[j:j + micro]; L = max(len(x) for x, _ in part)
            ids = torch.tensor([x + [tok.pad_token_id] * (L - len(x)) for x, _ in part], device=dev)
            lab = torch.tensor([y + [-100] * (L - len(y)) for _, y in part], device=dev)
            if (lab[:, 1:] != -100).sum() == 0: continue
            loss = model(input_ids=ids, attention_mask=(ids != tok.pad_token_id), labels=lab).loss * len(part) / len(batch)
            loss.backward(); total += loss.item()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0); opt.step(); sched.step(); opt.zero_grad(); s += 1
        if s % 50 == 0 or s == steps: print(f"{out}: step {s}/{steps} loss {total:.3f} {time.time() - t0:.0f}s", flush=True)
    model.save_pretrained(out); del model, base; gc.collect(); torch.cuda.empty_cache()

def pack_ok(path):  # one NaN weight would wreck every answer
    try: return all(torch.isfinite(t).all().item() for t in load_file(f"{path}/adapter_model.safetensors").values())
    except FileNotFoundError: return False
for k in PACK_LANGS:
    d = f"{OUT}/pack-{k}"
    if not pack_ok(d):
        rows = chat_rows(k, N_TRAIN); print(k, "training rows:", len(rows), flush=True)
        train_pack(rows, d)
    assert pack_ok(d), f"{d} has broken weights"
    print(d, "weights checked", flush=True)
torch.cuda.empty_cache()

# ---------- 3. packs as GGUF LoRA, as the app downloads them ----------
packs_out = {}
for k in PACK_LANGS:
    f = f"{OUT}/parley-pack-{k}.gguf"
    if not os.path.exists(f):  # the converter's requirements swap torch for a CPU build, so this runs after training
        sh(f"pip -q install -r {LLAMA}/requirements/requirements-convert_lora_to_gguf.txt 2>/dev/null || pip -q install gguf")
        sh(f"python {LLAMA}/convert_lora_to_gguf.py {OUT}/pack-{k} --base {snapshot_download(CORE)} --outfile {f}")
    data = open(f, "rb").read()
    packs_out[k] = {"file": os.path.basename(f), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
print(packs_out, flush=True)

# ---------- 4. score core alone vs core + pack, in llama.cpp on the phone's 4-bit core ----------
bele = {k: load_dataset("facebook/belebele", v, split="test") for k, v in LANGS.items()}
by_link = {k: {} for k in LANGS}
for k, d in bele.items():
    for r in d: by_link[k].setdefault(r["link"], r["flores_passage"])
links = sorted(set(by_link["english"]) & set(by_link["hindi"]) & set(by_link["gujarati"]))
random.Random(2).shuffle(links); links = links[:N_TR]
sum_test = {k: xlsum_split(k, "test").shuffle(seed=1).select(range(N_SUM)) for k in ["hindi", "gujarati"]}
import sacrebleu
from rouge_score import rouge_scorer
chrf = sacrebleu.metrics.CHRF(word_order=2)
class Spaces:
    def tokenize(self, text): return re.findall(r"[\w\u0900-\u0aff]+", text.lower())
rouge = rouge_scorer.RougeScorer(["rougeL"], tokenizer=Spaces())

def chat(text, max_tokens):
    body = {"messages": [{"role": "user", "content": text}], "max_tokens": max_tokens, "temperature": 0,
            "chat_template_kwargs": {"enable_thinking": False}}
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/v1/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return re.sub(r"<think>.*?</think>", "", json.loads(r.read())["choices"][0]["message"]["content"] or "", flags=re.S).strip()
        except Exception:
            if attempt == 2: raise
            time.sleep(2)
def many(prompts, n):
    with ThreadPoolExecutor(8) as ex: return list(ex.map(lambda p: chat(p, n), prompts))
def xlsum(lang):
    ds = sum_test[lang]; preds = many([SUM_ASK + a[:3000] for a in ds["text"]], 96)
    return round(100 * sum(rouge.score(ref, p)["rougeL"].fmeasure for ref, p in zip(ds["summary"], preds)) / len(preds), 2)
def belebele(lang):
    rows = bele[lang].select(range(N_READ))
    outs = many([f"{r['flores_passage']}\n\nQuestion: {r['question']}\nAnswer with only the number of the right choice.\n"
                 + "".join(f"{i}. {r[f'mc_answer{i}']}\n" for i in range(1, 5)) for r in rows], 8)
    return round(100 * sum((m := re.search(r"[1-4]", o)) is not None and int(m.group()) == int(r["correct_answer_num"]) for o, r in zip(outs, rows)) / len(rows), 2)
NAMES = {"english": "English", "hindi": "Hindi", "gujarati": "Gujarati"}
def translate(src, tgt):
    preds = many([f"Translate this from {NAMES[src]} to {NAMES[tgt]}. Reply with only the translation.\n\n{by_link[src][l]}" for l in links], 512)
    return round(chrf.corpus_score(preds, [[by_link[tgt][l] for l in links]]).score, 2)

core_file = hf_hub_download(*CORE_GGUF)
def serve(lora=None):
    cmd = f"exec {LLAMA}/build/bin/llama-server -m {core_file} -ngl 99 -c 32768 --parallel 8 --jinja --port {PORT} --no-webui"
    if lora: cmd += f" --lora-scaled {lora}:{SCALE}"
    srv = subprocess.Popen(cmd, shell=True, stdout=open(f"{OUT}/server.log", "w"), stderr=subprocess.STDOUT)
    for _ in range(300):
        try:
            if json.loads(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=2).read()).get("status") == "ok": return srv
        except Exception: pass
        if srv.poll() is not None: raise RuntimeError(open(f"{OUT}/server.log").read()[-800:])
        time.sleep(1)
    raise RuntimeError("server did not start")

path = f"{OUT}/results.json"
saved = json.load(open(path)) if os.path.exists(path) else {}
results, old = saved.get("scores", saved), saved.get("checks", {})  # a finished run saves its scores under "scores"
AT = "" if SCALE == 1 else f" at {SCALE:g}"
for setup, lang, lora in [("core alone", "hindi", None), ("core alone", "gujarati", None),
                          ("core + Hindi pack" + AT, "hindi", f"{OUT}/parley-pack-hindi.gguf"),
                          ("core + Gujarati pack" + AT, "gujarati", f"{OUT}/parley-pack-gujarati.gguf")]:
    res = results.setdefault(setup, {})
    if f"belebele_{lang}" in res: continue
    srv = serve(lora)
    try:
        res[f"xlsum_{lang}"] = xlsum(lang)
        res[f"tr_english_{lang}"] = translate("english", lang)
        res[f"tr_{lang}_english"] = translate(lang, "english")
        res[f"belebele_{lang}"] = belebele(lang)
        print(setup, lang, res, flush=True)
    finally:
        srv.kill(); srv.wait()
    json.dump(results, open(path, "w"), indent=1)

core = results["core alone"]
checks = {}
for lang, setup in [("hindi", "core + Hindi pack" + AT), ("gujarati", "core + Gujarati pack" + AT)]:
    p = results[setup]
    checks[f"{lang} pack beats the core on XL-Sum by 3% or more"] = p[f"xlsum_{lang}"] >= core[f"xlsum_{lang}"] * 1.03
    checks[f"{lang} pack costs no more than 1 point on Belebele"] = p[f"belebele_{lang}"] >= core[f"belebele_{lang}"] - 1
    for d in [f"tr_english_{lang}", f"tr_{lang}_english"]:  # a pack must not break translation, which also runs with it on
        checks[f"{lang} pack costs no more than 2 points on {d}"] = p[d] >= core[d] - 2
checks = {k + AT: v for k, v in checks.items()}
json.dump({"core": CORE, "core_gguf": "/".join(CORE_GGUF), "scores": results, "packs": packs_out, "checks": {**old, **checks}}, open(path, "w"), indent=1)
print(json.dumps(checks, indent=1)); print(json.dumps(results, indent=1)); print("saved", path)

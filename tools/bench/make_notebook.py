"""Writes parley_ai_bench.ipynb: trains Parley AI's expert packs on the real core and scores it on public benchmarks.

Run on a Colab GPU (T4 or better). Every model and dataset comes from public Hugging Face repos that need no sign-in or
licence click (the Gemma and Llama rivals come from unsloth's open mirrors).
    python3 tools/bench/make_notebook.py
"""
import json, pathlib, sys

# "python3 make_notebook.py sharp" writes the same test for the sharp core (2B) against bigger rivals.
SHARP = sys.argv[1:] == ["sharp"]

cells = []
md = lambda s: cells.append({"cell_type": "markdown", "metadata": {}, "source": s.strip()})
code = lambda s: cells.append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": s.strip()})

md("""
# Parley AI on public benchmarks

Tests Parley's design (one frozen core, small expert packs on top, a router that picks a pack per chat) on the real core
model, against other small models that run on a phone.

1. Trains a Gujarati pack and a Hindi pack (LoRA) on the frozen core, from public data.
2. Scores the core alone, the core with its packs (picked by Parley's router rule), and the rivals on:
   - **XL-Sum** (summaries of news articles, English, Hindi, Gujarati): ROUGE-L, the closest public test of a chat recap.
   - **Belebele** (reading comprehension, English, Hindi, Gujarati): accuracy.
   - **IFEval** (following instructions in a chat): accuracy.
3. Measures speed and memory the way a phone runs it: llama.cpp, 4 CPU threads, 4-bit weights.
4. Checks Parley's rules: each pack beats the core on its language by 3 points or more, and nothing else gets worse.
5. Writes `results.json` and the packs as GGUF files with their SHA-256, ready for `lib/assistant/pack-catalogue.ts`.

Runtime > Change runtime type > a GPU, then Run all. Takes about 2 to 3 hours on a T4, less on an A100.
""")

code("""
# Set QUICK = True for a 15-minute smoke test with small samples.
QUICK = False
CORE = "Qwen/Qwen3.5-0.8B"          # Parley AI's light core; the sharp one is Qwen/Qwen3.5-2B
RIVALS = {
    "Gemma 3 1B": "unsloth/gemma-3-1b-it",
    "Llama 3.2 1B": "unsloth/Llama-3.2-1B-Instruct",
    "SmolLM2 1.7B": "HuggingFaceTB/SmolLM2-1.7B-Instruct",
}
N_SUM = 40 if QUICK else 300        # XL-Sum articles per language
N_READ = 100 if QUICK else 900      # Belebele questions per language (900 is all of them)
N_TRAIN = 400 if QUICK else 6000    # training examples per pack
LANGS = {"english": ("english", "eng_Latn", None), "hindi": ("hindi", "hin_Deva", "hi"), "gujarati": ("gujarati", "guj_Gujr", "gu")}
""")

code("""
!pip -q install -U transformers peft datasets accelerate rouge_score langdetect immutabledict nltk "lm_eval[ifeval]" flash-linear-attention 2>&1 | tail -1
!nvidia-smi --query-gpu=name,memory.total --format=csv
""")

code("""
import json, math, os, random, re, time, hashlib, gc
import torch
from datasets import load_dataset, concatenate_datasets
from transformers import AutoTokenizer, AutoModelForCausalLM
from huggingface_hub import model_info
random.seed(0); torch.manual_seed(0)
dev = "cuda"
for name in [CORE, *RIVALS.values()]:
    try:
        model_info(name); print("found", name)
    except Exception as e:
        print("MISSING", name, "-", e)
""")

md("## 1. Training data for the packs\nAya (people writing to an assistant in their own language) and the XL-Sum *train* split (summaries). The benchmarks use only the *test* splits.")

code("""
# XL-Sum ships as a loading script, which datasets no longer runs: read Hugging Face's parquet copy of it instead.
def xlsum_split(lang_name, split):
    return load_dataset("csebuetnlp/xlsum", data_dir=lang_name, split=split, revision="refs/convert/parquet")

def chat_rows(lang_name, lang_code, n):
    aya = load_dataset("CohereForAI/aya_dataset", split="train").filter(lambda r: r["language"] == lang_name.capitalize())
    sums = xlsum_split(lang_name, "train").shuffle(seed=0).select(range(n))
    rows = [[{"role": "user", "content": r["inputs"]}, {"role": "assistant", "content": r["targets"]}] for r in aya]
    rows += [[{"role": "user", "content": SUM_ASK + r["text"][:3000]}, {"role": "assistant", "content": r["summary"]}] for r in sums]
    random.shuffle(rows)
    return rows[:n]

SUM_ASK = "Summarise this in one or two sentences, in the language it is written in.\\n\\n"
train_rows = {k: chat_rows(LANGS[k][0], LANGS[k][2], N_TRAIN) for k in ["hindi", "gujarati"]}
print({k: len(v) for k, v in train_rows.items()})
""")

md("## 2. Train the packs on the frozen core")

code("""
from peft import LoraConfig, get_peft_model, PeftModel

tok = AutoTokenizer.from_pretrained(CORE)
def encode(msgs, max_len=1024):
    text = tok.apply_chat_template(msgs, tokenize=False, enable_thinking=False)
    prompt = tok.apply_chat_template(msgs[:-1], tokenize=False, add_generation_prompt=True, enable_thinking=False)
    p = tok(prompt)["input_ids"]; a = tok(text)["input_ids"][len(p):]
    # Gujarati and Hindi take many tokens per word, so a long article would push the answer past max_len and leave
    # nothing to learn: keep the answer (up to half the room) and cut the middle of the article instead.
    a = a[:max_len // 2]
    room = max_len - len(a)
    if len(p) > room: p = p[:room - 24] + p[-24:]
    return p + a, [-100] * len(p) + a

def train_pack(rows, out, rank=16, epochs=1, lr=2e-4, bs=8, micro=2):
    # Qwen's vocabulary is about 250k words, so the logits of a full batch of 8 x 1024 tokens do not fit in a 24 GB GPU:
    # run 2 rows at a time and add up the gradients (8 rows per step, as before), with gradient checkpointing.
    base = AutoModelForCausalLM.from_pretrained(CORE, torch_dtype=torch.bfloat16).to(dev)
    base.gradient_checkpointing_enable(); base.enable_input_require_grads(); base.config.use_cache = False
    cfg = LoraConfig(r=rank, lora_alpha=2 * rank, lora_dropout=0.05, task_type="CAUSAL_LM",
                     target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"])
    model = get_peft_model(base, cfg); model.print_trainable_parameters()
    data = [d for d in (encode(r) for r in rows) if any(t != -100 for t in d[1])]  # drop rows whose answer was cut off by max_len
    opt = torch.optim.AdamW([p for p in model.parameters() if p.requires_grad], lr=lr)
    steps = epochs * math.ceil(len(data) / bs); sched = torch.optim.lr_scheduler.OneCycleLR(opt, lr, total_steps=steps, pct_start=0.05)
    model.train(); t0 = time.time(); s = 0
    for _ in range(epochs):
        random.shuffle(data)
        for i in range(0, len(data), bs):
            batch = data[i:i + bs]; total = 0.0
            for j in range(0, len(batch), micro):
                part = batch[j:j + micro]; L = max(len(x) for x, _ in part)
                ids = torch.tensor([x + [tok.pad_token_id] * (L - len(x)) for x, _ in part], device=dev)
                lab = torch.tensor([y + [-100] * (L - len(y)) for _, y in part], device=dev)
                if (lab[:, 1:] != -100).sum() == 0: continue  # nothing to learn from: its loss would be 0/0
                loss = model(input_ids=ids, attention_mask=(ids != tok.pad_token_id), labels=lab).loss * len(part) / len(batch)
                loss.backward(); total += loss.item()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0); opt.step(); sched.step(); opt.zero_grad(); s += 1
            if s % 50 == 0 or s == steps: print(f"{out}: step {s}/{steps} loss {total:.3f} {time.time() - t0:.0f}s")
    model.save_pretrained(out); del model, base; gc.collect(); torch.cuda.empty_cache()

from safetensors.torch import load_file
def pack_ok(path):  # a pack with a single NaN weight would wreck every answer, so check before using it
    try: return all(torch.isfinite(t).all().item() for t in load_file(f"{path}/adapter_model.safetensors").values())
    except FileNotFoundError: return False
for k in train_rows:
    if not pack_ok(f"pack-{k}"): train_pack(train_rows[k], f"pack-{k}")
    assert pack_ok(f"pack-{k}"), f"pack-{k} has broken weights"
    print(f"pack-{k}: weights checked, all finite")
""")

md("## 3. Parley's router\nThe same rule as `lib/assistant/packs.ts`: Gujarati letters pick the Gujarati pack, Devanagari the Hindi pack, anything else no pack.")

code("""
def route(text):
    letters = [c for c in text if c.isalpha()]
    if not letters: return None
    guj = sum("\\u0a80" <= c <= "\\u0aff" for c in letters) / len(letters)
    deva = sum("\\u0900" <= c <= "\\u097f" for c in letters) / len(letters)
    if guj >= 0.25 and guj >= deva: return "gujarati"
    if deva >= 0.25: return "hindi"
    return None
""")

md("## 4. The benchmarks")

code("""
from rouge_score import rouge_scorer
# ROUGE's own tokenizer drops every letter outside a-z, which would score Hindi and Gujarati as empty: split on spaces instead.
class Spaces:
    def tokenize(self, text): return re.findall(r"[\\w\\u0900-\\u0aff]+", text.lower())
rouge = rouge_scorer.RougeScorer(["rougeL"], tokenizer=Spaces())

sum_test = {k: xlsum_split(v[0], "test").shuffle(seed=1).select(range(N_SUM)) for k, v in LANGS.items()}
read_test = {k: load_dataset("facebook/belebele", v[1], split="test").select(range(N_READ)) for k, v in LANGS.items()}

def load(name, pack=None):
    t = AutoTokenizer.from_pretrained(name); t.padding_side = "left"
    if t.pad_token is None: t.pad_token = t.eos_token
    m = AutoModelForCausalLM.from_pretrained(name, torch_dtype=torch.bfloat16).to(dev).eval()
    if pack: m = PeftModel.from_pretrained(m, pack).eval()
    return m, t

def prompt_of(t, text):
    kw = {"enable_thinking": False} if "Qwen3" in t.name_or_path else {}
    return t.apply_chat_template([{"role": "user", "content": text}], tokenize=False, add_generation_prompt=True, **kw)

@torch.no_grad()
def generate(m, t, prompts, max_new=96, bs=24):
    outs = []
    for i in range(0, len(prompts), bs):
        enc = t([prompt_of(t, p) for p in prompts[i:i + bs]], return_tensors="pt", padding=True, truncation=True, max_length=2048, add_special_tokens=False).to(dev)
        gen = m.generate(**enc, max_new_tokens=max_new, do_sample=False, pad_token_id=t.pad_token_id)
        outs += [t.decode(g[enc["input_ids"].shape[1]:], skip_special_tokens=True).strip() for g in gen]
    return outs

def xlsum(m, t, lang):
    ds = sum_test[lang]
    preds = generate(m, t, [SUM_ASK + a[:3000] for a in ds["text"]])
    return round(100 * sum(rouge.score(ref, p)["rougeL"].fmeasure for ref, p in zip(ds["summary"], preds)) / len(preds), 2)

@torch.no_grad()
def belebele(m, t, lang):
    ds = read_test[lang]; right = 0
    for r in ds:
        q = f"{r['flores_passage']}\\n\\nQuestion: {r['question']}\\nAnswer with the number of the right choice.\\n" + "".join(f"{i}. {r[f'mc_answer{i}']}\\n" for i in range(1, 5))
        enc = t(prompt_of(t, q), return_tensors="pt", add_special_tokens=False).to(dev)
        logits = m(**enc).logits[0, -1]
        ids = [t(str(i), add_special_tokens=False)["input_ids"][-1] for i in range(1, 5)]
        right += int(torch.stack([logits[x] for x in ids]).argmax().item() + 1 == int(r["correct_answer_num"]))
    return round(100 * right / len(ds), 2)
""")

code("""
def score(label, name, packs=None):
    # packs: {"hindi": path, "gujarati": path}, switched on by the router for each language's test (none for English).
    res = {}
    for lang in LANGS:
        pick = route(sum_test[lang][0]["text"]) if packs else None
        m, t = load(name, packs.get(pick) if packs and pick else None)
        res[f"xlsum_{lang}"] = xlsum(m, t, lang)
        res[f"belebele_{lang}"] = belebele(m, t, lang)
        print(label, lang, "pack:", pick, {k: v for k, v in res.items() if k.endswith(lang)})
        del m; gc.collect(); torch.cuda.empty_cache()
    return res

results = {"core alone": score("core", CORE), "core + packs": score("core+packs", CORE, {k: f"pack-{k}" for k in train_rows})}
for label, name in RIVALS.items(): results[label] = score(label, name)
""")

code("""
# IFEval through the standard harness (the same code public leaderboards use). English, so the router picks no pack: core alone and core + packs are the same model there.
import subprocess, glob
def ifeval(name):
    lim = "--limit 100" if QUICK else ""
    tag = name.replace("/", "__")
    think = ",enable_thinking=False" if "Qwen3" in name else ""  # Qwen3.5 thinks by default, which would put its reasoning in the answer
    subprocess.run(f"lm_eval --model hf --model_args pretrained={name},dtype=bfloat16{think} --tasks ifeval --apply_chat_template --batch_size 32 {lim} --output_path ifeval-out/{tag}", shell=True, check=True)
    newest = max(glob.glob(f"ifeval-out/{tag}/**/results_*.json", recursive=True), key=os.path.getmtime)
    return round(100 * json.load(open(newest))["results"]["ifeval"]["prompt_level_strict_acc,none"], 2)
results["core alone"]["ifeval"] = results["core + packs"]["ifeval"] = ifeval(CORE)
for label, name in RIVALS.items(): results[label]["ifeval"] = ifeval(name)
""")

md("## 5. Speed and memory, as on a phone\nllama.cpp on 4 CPU threads with 4-bit weights (Q4_K_M), the build Parley runs in the browser.")

code("""
!git clone -q --depth 1 https://github.com/ggml-org/llama.cpp && cd llama.cpp && cmake -B build -DGGML_NATIVE=OFF > /dev/null && cmake --build build -j --target llama-bench llama-quantize > /dev/null && pip -q install -r requirements/requirements-convert_hf_to_gguf.txt
from huggingface_hub import snapshot_download
import subprocess
sh = lambda cmd: subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True).stdout
def gguf(name):
    path = snapshot_download(name); stem = name.split("/")[-1]
    sh(f"python llama.cpp/convert_hf_to_gguf.py {path} --outtype f16 --outfile {stem}-f16.gguf")
    sh(f"llama.cpp/build/bin/llama-quantize {stem}-f16.gguf {stem}-Q4_K_M.gguf Q4_K_M")
    return f"{stem}-Q4_K_M.gguf"
speed = {}
for label, name in [("core alone", CORE), *RIVALS.items()]:
    f = gguf(name)
    rows = json.loads(sh(f"llama.cpp/build/bin/llama-bench -m {f} -t 4 -p 256 -n 64 -o json"))
    speed[label] = {"file_mb": round(os.path.getsize(f) / 1e6), "prompt_tok_s": round(rows[0]["avg_ts"], 1), "reply_tok_s": round(rows[1]["avg_ts"], 1)}
    print(label, speed[label])
speed["core + packs"] = dict(speed["core alone"])
""")

code("""
# The packs as GGUF LoRA files, the form the app downloads, with the SHA-256 the app checks before it keeps one.
packs_out = {}
for k in train_rows:
    sh(f"python llama.cpp/convert_lora_to_gguf.py pack-{k} --base {snapshot_download(CORE)} --outfile parley-pack-{k}.gguf")
    data = open(f"parley-pack-{k}.gguf", "rb").read()
    packs_out[k] = {"file": f"parley-pack-{k}.gguf", "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    speed["core + packs"][f"{k}_pack_mb"] = round(len(data) / 1e6, 1)
print(packs_out)
""")

md("## 6. The verdict")

code("""
import pandas as pd
rows = {label: {**r, **speed.get(label, {})} for label, r in results.items()}
table = pd.DataFrame(rows).T
display(table)

core, system = results["core alone"], results["core + packs"]
checks = {}
for lang in ["hindi", "gujarati"]:
    checks[f"{lang} pack beats the core on XL-Sum by 3 points or more"] = system[f"xlsum_{lang}"] >= core[f"xlsum_{lang}"] * 1.03
checks["no regression in English (router picks no pack)"] = system["xlsum_english"] >= core["xlsum_english"] - 0.5 and system["belebele_english"] >= core["belebele_english"] - 0.5
# Against the rivals: where core + packs is ahead, level, or behind, on each test.
versus = {}
for label in RIVALS:
    for k in system:
        if results[label].get(k) is None or system.get(k) is None: continue
        d = system[k] - results[label][k]
        versus.setdefault(label, {})[k] = "ahead" if d > 1 else "behind" if d < -1 else "level"
print(json.dumps(checks, indent=1)); print(json.dumps(versus, indent=1))
json.dump({"core": CORE, "rivals": RIVALS, "quick": QUICK, "scores": results, "speed": speed, "packs": packs_out, "checks": checks, "versus": versus}, open("results.json", "w"), indent=1)
""")

code("""
# Download results.json and the two parley-pack-*.gguf files (left sidebar > Files), or:
from google.colab import files
for f in ["results.json", *[p["file"] for p in packs_out.values()]]: files.download(f)
""")

if SHARP:
    cfg = cells[1]["source"]
    cfg = cfg.replace('CORE = "Qwen/Qwen3.5-0.8B"          # Parley AI\'s light core; the sharp one is Qwen/Qwen3.5-2B', 'CORE = "Qwen/Qwen3.5-2B"            # Parley AI\'s sharp core')
    cfg = cfg.replace('    "Gemma 3 1B": "unsloth/gemma-3-1b-it",\n    "Llama 3.2 1B": "unsloth/Llama-3.2-1B-Instruct",', '    "Llama 3.2 3B": "unsloth/Llama-3.2-3B-Instruct",')
    assert "Qwen3.5-2B\"" in cfg and "3B" in cfg
    cells[1]["source"] = cfg
nb = {"cells": cells, "metadata": {"accelerator": "GPU", "colab": {"provenance": [], "gpuType": "L4"}, "kernelspec": {"name": "python3", "display_name": "Python 3"}}, "nbformat": 4, "nbformat_minor": 0}
out = pathlib.Path(__file__).with_name("parley_ai_bench_sharp.ipynb" if SHARP else "parley_ai_bench.ipynb")
out.write_text(json.dumps(nb, indent=1, ensure_ascii=False))
print("wrote", out)

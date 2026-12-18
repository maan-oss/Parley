"""Prints the phone-file results as a Markdown table: python table.py filecheck/results.json [more results.json ...]"""
import json, sys

rows = {}
for p in sys.argv[1:]:
    for label, r in json.load(open(p)).items():
        if isinstance(r, dict) and ("bfcl_simple" in r or label not in rows): rows[label] = r
TESTS = [("xlsum_english", "XL-Sum English (ROUGE-L)"), ("xlsum_hindi", "XL-Sum Hindi"), ("xlsum_gujarati", "XL-Sum Gujarati"),
         ("belebele_english", "Belebele English (%)"), ("belebele_hindi", "Belebele Hindi"), ("belebele_gujarati", "Belebele Gujarati"),
         ("ifeval", "IFEval strict (%)"), ("tr_english_hindi", "English to Hindi (chrF++)"), ("tr_english_gujarati", "English to Gujarati"),
         ("tr_hindi_english", "Hindi to English"), ("tr_gujarati_english", "Gujarati to English"), ("bfcl_simple", "BFCL simple (%)"),
         ("file_mb", "File MB")]
labels = list(rows)
print("| Test | " + " | ".join(labels) + " |")
print("|---|" + "---|" * len(labels))
for k, name in TESTS:
    vals = [rows[l].get(k) for l in labels]
    nums = [v for v in vals if isinstance(v, (int, float))]
    best = max(nums) if nums and k != "file_mb" else None
    cells = ["" if v is None else (f"**{v}**" if best is not None and v >= best - 1 else str(v)) for v in vals]
    print(f"| {name} | " + " | ".join(cells) + " |")
wins = {l: 0 for l in labels}
for k, _ in TESTS[:-1]:
    vals = {l: rows[l].get(k) for l in labels if isinstance(rows[l].get(k), (int, float))}
    if vals:
        b = max(vals.values())
        for l, v in vals.items(): wins[l] += v >= b - 1
print("\nWithin a point of the best, of 12 tests: " + ", ".join(f"{l} {w}" for l, w in wins.items()))

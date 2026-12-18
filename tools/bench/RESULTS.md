# Parley AI test results

All numbers come from public test sets, run on a Colab L4 with llama.cpp at the app's pinned commit (0c93da0), on the exact
GGUF files the phone downloads. Temperature 0, thinking off. Scripts: `quant_check.py` (phone files), `packs.py` (packs),
`table.py` (this table). Raw numbers: `results/`.

## Phone files, Dec 18 2026 (full test sets)

Tests: XL-Sum summaries (ROUGE-L, 300 BBC articles per language), Belebele reading (900 questions per language, answered
as text), IFEval instruction following (strict, all 541), FLORES translation (chrF++, 200 passages each way), BFCL simple
function calls (400). Bold is the best or within a point of it.

| Test | Gemma 4 E2B Q4_K_M | Gemma 4 E2B QAT UD-Q4_K_XL | Gemma 4 E2B Q8_0 (reference) | Gemma 4 E2B QAT UD-Q2_K_XL | Qwen3.5 2B Q4_K_M | Qwen3.5 0.8B Q4_K_M | LFM2.5 1.2B Q4_K_M |
|---|---|---|---|---|---|---|---|
| XL-Sum English (ROUGE-L) | **14.26** | **14.35** | **14.68** | 13.41 | 13.32 | **13.73** | **13.92** |
| XL-Sum Hindi | 10.5 | 12.77 | 8.43 | 2.02 | **17.33** | **17.22** | 9.95 |
| XL-Sum Gujarati | 6.61 | 7.81 | 5.59 |  | **11.77** | 10.59 | 3.87 |
| Belebele English (%) | **86.78** | **85.89** | 85.67 |  | 71.44 | 63.33 | 55.33 |
| Belebele Hindi | 65.33 | **68.0** | 66.44 |  | 53.78 | 41.11 | 31.22 |
| Belebele Gujarati | 61.11 | **63.89** | 62.0 |  | 40.0 | 34.33 | 26.11 |
| IFEval strict (%) | 76.34 | 76.89 | 77.45 |  | 65.25 | 52.87 | **82.44** |
| English to Hindi (chrF++) | **56.74** | **56.82** | **56.92** |  | 37.22 | 19.53 | 29.85 |
| English to Gujarati | **49.82** | 49.65 | **50.67** |  | 22.56 | 3.2 | 8.76 |
| Hindi to English | **64.77** | **64.56** | **65.04** |  | 55.21 | 47.67 | 46.09 |
| Gujarati to English | **62.22** | **62.16** | **62.49** |  | 50.07 | 38.47 | 16.12 |
| BFCL simple (%) | **92.75** | **92.5** | **93.25** |  | 68.25 | 80.5 | 87.5 |
| File MB | 3107 | 2620 | 5048 | 2186 | 1281 | 533 | 731 |

Within a point of the best, of 12 tests: Gemma 4 E2B Q4_K_M 7, Gemma 4 E2B QAT UD-Q4_K_XL 8, Gemma 4 E2B Q8_0 (reference) 6, Gemma 4 E2B QAT UD-Q2_K_XL 0, Qwen3.5 2B Q4_K_M 2, Qwen3.5 0.8B Q4_K_M 2, LFM2.5 1.2B Q4_K_M 2

**The pick for the main model (sharp): Gemma 4 E2B QAT UD-Q4_K_XL.** Google's quantization-aware 4-bit build is within a point
of the plain Q4_K_M file on every test and 1 to 3 points better on Hindi and Gujarati reading and summaries, at 490 MB less.
It is also within about a point of the 8-bit file, which is twice its size, or better than it. `engine.ts` now downloads it, with its
SHA-256 checked against the file.

Against the rivals on the same footing, Gemma QAT wins or ties 8 of 12 tests and is far ahead on reading (Hindi 68 vs 54,
Gujarati 64 vs 40 for Qwen3.5 2B), translation (English to Gujarati 50 vs 23) and tool calls (92.5 vs 68).

Where it doesn't win, honestly:
- **XL-Sum Hindi and Gujarati:** the Qwen models score higher. Gemma writes longer summaries that copy whole sentences, and
  ROUGE-L against the BBC's one-line summaries punishes that. Read it as a style gap more than a quality gap, but it's a gap.
- **IFEval:** LFM2.5 1.2B scores 82.4 against Gemma's 76.9, but it is weak at everything Indian (Gujarati reading 26,
  Gujarati to English 16).
- **Q2 (2.2 GB):** dropped. Hindi summaries fell to 2.0, so the test was stopped there.

LFM2.5's Gujarati summaries first failed because the article didn't fit 4096 tokens per slot; it was rerun with 16384 per
slot, and `quant_check.py` now counts a prompt that doesn't fit as a wrong answer instead of stopping.

## Language packs on the light core (Qwen3.5 0.8B Q4_K_M)

LoRA rank 16, 6,000 rows each (Aya chat plus the XL-Sum train split), scored on the test splits in llama.cpp with the pack
loaded as a GGUF LoRA, exactly as the phone runs it. Each pack file is 25.6 MB.

| Test | Core alone | + Hindi pack | Core alone | + Gujarati pack |
|---|---|---|---|---|
| XL-Sum (ROUGE-L) | 17.06 | **22.99** (+35%) | 10.49 | **13.69** (+30%) |
| Belebele | 40.67 | 37.11 | 35.22 | 31.78 |
| English to the language (chrF++) | 18.81 | 11.27 | 3.42 | 1.57 |
| The language to English | 47.59 | 0.57 | 38.36 | 1.14 |

The packs make summaries much better and pull every answer into their own language, which breaks translation into English
and costs about 3.5 points of reading. Two changes follow:
- The router (`packs.ts`) now keeps the language pack off when the question asks for a translation or names another
  language. Checked in `e2e/assistant-gym.mjs`.
- `packs.py` checks translation both ways as well as reading, and takes `PACK_SCALE` to test a lighter pack.

The same pack files, switched on more lightly (llama.cpp `--lora-scaled`, which is the catalogue's `scale` on the phone):

| Test | Hindi core | Hindi 1.0 | Hindi 0.5 | Hindi 0.25 | Gujarati core | Gujarati 1.0 | Gujarati 0.5 | Gujarati 0.25 |
|---|---|---|---|---|---|---|---|---|
| XL-Sum | 17.06 | 22.99 | 22.31 | **20.43** (+20%) | 10.49 | 13.69 | 11.94 | **11.47** (+9%) |
| Belebele | 40.67 | 37.11 | 41.11 | **42.0** | 35.22 | 31.78 | 33.44 | **34.22** |
| English to the language | 18.81 | 11.27 | 17.4 | **18.64** | 3.42 | 1.57 | 1.93 | **2.14** |
| The language to English | 47.59 | 0.57 | 10.02 | **47.32** | 38.36 | 1.14 | 10.79 | **33.56** |

**The pick: both packs at scale 0.25.**
- Hindi at 0.25 passes every check: summaries up 20%, reading up 1.3 points, translation unchanged both ways.
- Gujarati at 0.25 lifts summaries 9% and holds reading within a point, but Gujarati to English drops 4.8 chrF++. The router
  keeps the pack off for translations and asks for English, so that drop doesn't reach people; without that it would fail.

Ready to publish once there is a public download address (catalogue entries need `url`):
- `parley-pack-hindi.gguf`, 25,572,736 bytes, SHA-256 `8445c3e0c23ee3845e6231022f37cef2a2628339e8db868fbc58fd6e080009f3`, scale 0.25
- `parley-pack-gujarati.gguf`, 25,572,736 bytes, SHA-256 `e0231f63d8e2a8d4c8f6d162e795e776aef9fec4edbd9d9e711113027e78d326`, scale 0.25

Both are for core `light`, file `Qwen3.5-0.8B-Q4_K_M.gguf`. The next pack round should mix in translation and
reading-question rows, so a pack can run stronger without pulling everything into its own language.

## Native engine (Colab x86, mmap, lazy, no repack)

Gemma 4 E2B Q4_K_M, 8K context: 263 MB private after load, 355 MB after a 3662-token chat, prompt about 103 tok/s, reply
6.9 tok/s under load (14.7 tok/s idle). Qwen3.5 0.8B with Hindi and Gujarati packs: about 36 tok/s. Android arm64 build
with NDK r27c: builds, 18 MB of libraries. These are x86 numbers; the phone's own speed still has to be measured on the S22.

## Earlier quick test (Dec 17, small samples, superseded by the table above)

| Test | Qwen 0.8B | Qwen 2B | Gemma 4 E2B | LFM2.5 1.2B |
|---|---|---|---|---|
| Peak RAM MB | 860 | 1943 | 4299 | 1244 |
| Reply tok/s | 38.9 | 19.2 | 15.1 | 34.4 |

# Parley AI core test results (Dec 17 2026, Colab L4, llama.cpp 0c93da0, Q4_K_M)

## Quick test (small samples)
Order: Qwen3.5 0.8B / Qwen3.5 2B / Gemma 4 E2B / LFM2.5 1.2B

| Test | Qwen 0.8B | Qwen 2B | Gemma 4 E2B | LFM2.5 1.2B |
|---|---|---|---|---|
| Belebele English | 75 | 91.67 | 93.33 | 66.67 |
| Belebele Gujarati | 31.67 | 56.67 | 65 | 36.67 |
| IFEval | 57.5 | 70 | 75 | 80 |
| English to Gujarati (chrF) | 1.09 | 23.33 | 50.05 | 8.55 |
| BFCL simple | 67.5 | 52.5 | 90 | 90 |
| Peak RAM MB | 860 | 1943 | 4299 | 1244 |
| Reply tok/s | 38.9 | 19.2 | 15.1 | 34.4 |

Gemma 4 E2B won 9 of 16.

## Full test (stopped partway when the PC was shut down)
Qwen3.5 0.8B: xlsum_english 13.75, belebele_english 73.89, xlsum_hindi 17.28,
belebele_hindi 44.44, xlsum_gujarati 9.56, belebele_gujarati 38.56.
Rerun with tools/bench/core_bakeoff.py.

## Native engine (Colab x86, mmap, lazy, no repack)
Gemma 4 E2B, 8K context: 263 MB private after load, 355 MB after a 3662-token chat,
prompt about 103 tok/s, reply 6.9 tok/s under load (14.7 tok/s idle). Smoke test passes.
Qwen3.5 0.8B with Hindi and Gujarati packs: passes, about 36 tok/s.
Android arm64 build with NDK r27c: builds, 18 MB of libraries.

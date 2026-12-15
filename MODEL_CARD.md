# Local detector — development evidence, release blocked

## V2 runtime

The offline app, Guard and Node workers use a 24-hidden-unit sparse context
MLP with int8 weights and BIO labels for PERSON, ORG and LOCATION. The 450
generated training phrases are separate from the supplied benchmark. The 0.78
signal threshold is uncalibrated. Inspect models/neural-manifest.json for
seed, counts and SHA-256. Build and worker loading verify the local bytes.
The manifest shares the source trust boundary and is unsigned. Regeneration
with `node tools/model_train.cjs` rewrites both files. For validation run
`node tools/model_smoke.cjs`. No comparative score has been measured.

The optional CPU model is [Davlan multilingual DistilBERT](https://huggingface.co/Davlan/distilbert-base-multilingual-cased-ner-hrl)
at revision d421f57d5b1d36b375408588669e9340f9b11a89. The model card lists
AFL-3.0. Check the upstream terms and training-data obligations before any
redistribution. No pretrained weights are shipped. Provision while online.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install --only-binary=:all: numpy==2.5.5
py tools/model_provision.py
$env:SATR_NER_PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
py tools/local_api.py test
```

On this workstation with existing NumPy and verified model files use these commands.

```powershell
$env:SATR_NER_PYTHON = py -c "import sys;print(sys.executable)"
py tools/local_api.py test
```

Provisioning checks model.safetensors (538,976,358 bytes, SHA-256) and the
vocabulary and config (Git blob IDs and sizes). NumPy uses memory-mapped tensors,
WordPiece and overlapping windows. It accepts at most 2,048 pieces. Tokenization,
approximate GELU and window merging need parity evaluation. It launches once per
API analysis with a 20-second budget. A configured failure stops that analysis.
Remove the variable to start a lightweight-only process. The residual pass uses
the lightweight engine. The pretrained model is absent from browser and Guard.

## Historical C4 baseline

The original browser rules and logistic regression remain unchanged. It trains
on 168 built-in generated phrases for 32 passes, with threshold 0.49. There are
no external weights, remote inference, NER service or training on supplied splits.
`evaluation/benchmark.json` pins the actual source SHA-256 and byte size.

The legacy 18-case benchmark still has balanced TP 28 / FP 1 / FN 2 and 36/36
operation/amount utility. The broader supplied benchmark is substantially worse:

| Split | Mode | TP | FP | FN | Exact recall | Structured utility |
|---|---|---:|---:|---:|---:|---:|
| Test, 160 docs | Rules | 106 | 118 | 523 | 16.85% | 480/480 |
| Test, 160 docs | Balanced | 203 | 118 | 426 | 32.27% | 480/480 |
| Test, 160 docs | Strict | 203 | 894 | 426 | 32.27% | 160/480 |
| Challenge, 80 docs | Balanced | 95 | 48 | 217 | 30.45% | 240/240 |

Exact type and span are required. Gold RIP is distinct from RIB, while the old
detector merges them; sentinel formats and unsupported categories are not remapped
to make scores look better. See JSON/CSV for precision, F1, macro-F1 over the 22
gold labels, per-language/per-type counts, false-positive/negative offsets,
local p50/p95 latency and heap samples (not peak RAM). Shared templates prevent
meaningful real-world confidence intervals.

Utility runs the same deterministic labelled operation/amount/duration extractor
on original and protected text. Retention is protected/original with null for a
zero denominator. It does not measure reply factuality, summary coverage,
hallucination, relations or re-identification. These evaluations remain pending.

Presidio/custom NER, ONNX/WASM and Arabic/French model comparisons are **not run**.
No model was downloaded without reviewed licensing, artifacts and provenance.
Critical identifier misses block banking-release claims. Neither residual checks
nor human review guarantee absence of personal data. The new task-fields export
is a separate deterministic minimization feature, not a measured detector upgrade.

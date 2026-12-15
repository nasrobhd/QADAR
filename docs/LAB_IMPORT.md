# Local evaluation import

Open **Lab → Import evaluation JSON** and select `evaluation/benchmark.json`.
The existing schema-1 report is supported directly. Import a second report for a
side-by-side aggregate view. Compare only equivalent dataset/method/split/mode
definitions; matching identifiers alone do not establish independent evaluation.

Limits: 2 MB per file, two reports retained in memory, 32 runs per report, 64
entity/language groups. Clear imported evidence, Workspace Clear or idle reset
erases the imported view. No document records, per-record errors, filenames or
free-text notes are rendered or persisted. The original report remains the source
for study limitations. Failed parsing never displays the input or exception text.

Future report contract (`schema_version: 2`):

- `model_version`, `dataset_version`, `methodology`: nonempty identifiers using
  letters/digits plus `_.:/-`, up to 128 characters.
- `runs`: nonempty list. Each run has `split`, `mode`, `documents`, and `metrics`.
- `metrics`: nonnegative integer `tp`, `fp`, `fn`. Optional `precision`, `recall`,
  `f1` must agree with these counts within 0.00001. Zero denominators display as
  unavailable. A report cannot replace the displayed count-derived calculation.
- Optional `per_type` uses existing engine entity types; `per_language` uses
  `ar`, `fr`, `en`, `mixed`, `darija`, `unknown`, each with the same metric object.
- Optional `latency_ms`: finite ordered `p50`, `p95`, `max` values in milliseconds.
- Optional `utility`: integer `original`, `protected`, `total` field counts.
  Retention is protected/original; this is not generative-response quality.

The importer accepts additional properties for compatibility but discards them.
False positives are shown as reported false positives, not relabelled as a measured
privacy risk. Unmeasured over-masking, financial integrity and strategy comparisons
stay unavailable; actual Nexus results remain in their separate live panel.

## Final group contract

Optional `per_type_language` maps each allowed language to a `per_type`-shaped
object. `groups_complete` must be boolean. When true, type, language and
intersection totals must equal overall TP/FP/FN, and each cross-group marginal
must equal its respective type/language count. Leave false/omitted for partial
reports; this does not assert complete coverage. The UI shows each language’s
entity table. `tools/final_browser.cjs` and `tools/final_security.cjs` exercise this
using synthetic schema examples, not model measurements. See
[model readiness](MODEL_INTEGRATION_READINESS.md).

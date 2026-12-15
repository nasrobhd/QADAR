# Member B model integration readiness — 14 December 2026

Product integration is prepared; the final Member A model and independently
reviewed metrics have **not** been supplied or executed in this increment.
No training, weight, architecture, recognizer or AI dataset changes were made.

- Shared `satr-provider/2` contract and existing bundle remain compatible across
  Workspace, Guard and API. Contracts require versioned, sorted, nonoverlapping
  spans, bounded source text and half-open UTF-16 offsets. Code-point conversion,
  astral characters, combining marks and invalid offsets are covered by existing
  contract/product/completion tests in `evaluation/final-verification.json`.
- ONNX/Python host adapters remain local, explicit and hash-checked. Missing,
  failed, mismatched or stale providers fail closed. Runtime preparation is not
  installation of a final model; current adapter timeouts do not terminate an
  arbitrary native runtime. Member A/host must supply bounded local execution.
- Lab schema 2 now supports `runs[].per_type_language`, keyed by supported
  language then entity type. `groups_complete: true` validates totals and both
  marginal partitions. False/missing permits explicitly partial reports; it does
  not assert complete coverage. Invalid completeness flags/counts are rejected.
- Lab recalculates precision/recall/F1 from TP/FP/FN and rejects conflicting
  supplied ratios. Only known aggregate fields survive import; documents,
  mappings, filenames and free-text notes are discarded. Clear removes imported
  evidence. The schema checks are tested with labelled **contract fixtures**,
  not invented final-model scores.

Required from Member A: exact artifact versions/hashes/licenses; tokenizer and
label mapping; source-offset convention; declared supported types/languages;
runtime requirements and failure/cancellation behavior; frozen evaluation split
provenance; per-type/per-language and cross-group TP/FP/FN plus sample sizes and
latency. Import and review these in Lab before enabling a provider. Keep the
existing model available and rerun policy/export/Guard compatibility checks.

Observed product scenario to investigate: `financing-ar` in
`tools/utility_fixtures.cjs` leaves a labelled PERSON mention partially or fully
visible with the existing Advanced detector. This is a reproducible development
finding, not a request to tune on a hidden test set. The broader existing
`benchmark.json` remains separate and reports substantial misses. The new
84-field utility result is deterministic task retention, not model accuracy.

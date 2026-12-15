# SATR evaluation data

## V2 family fixtures

`py tools/generate_families.py` writes 13 train and 13 dev records under
`data/families-v2`. Five source and template families per split include
fictional identities, code switching, repeat mentions, a long memo, noisily
formatted numbers and negatives. The generator rejects shared groups and
annotated values and checks normalized template SequenceMatcher similarity at
0.80 across the two new splits. This heuristic cannot guarantee semantic
independence. No claim of independence from other corpora. No fitting or
benchmarking uses these new fixtures. Offsets are half-open UTF-16 units.
`tools/offsets.py` converts in both directions and rejects split surrogate pairs.
Supplied SATR Bench files and frozen candidate remain separate.

The supplied [dataset card](data/satr-bench-v1/DATASET_CARD.md) remains authoritative
for provenance. Its 640 JSONL documents were copied byte-for-byte, not regenerated.
Run `py tools/validate_dataset.py` to verify all four hashes, counts, split IDs,
22 labels, nonoverlap, values and code-point/UTF-16 offsets.

Validation found no exact body duplicates. After replacing annotated spans with
their type and digits with `#`, 100% of dev and test templates occur in training.
The challenge's added instruction changes every normalized template; its zero
exact-template overlap does not establish independence. Full methodology and
counts are in `evaluation/dataset-validation.json`.

No tuning or training used these files. The existing classifier still learns only
from its original built-in synthetic phrases. Test/challenge were scored by a
frozen detector hash, with no changes to `src/engine.js`.

`data/blind-candidate-v1` contains twelve separately written fictional examples:
compound names, accents, case variants, unlabelled context, negative examples,
mixed scripts, emoji, RTL control and inert instruction text. It is frozen by
SHA-256, but authored and annotated by the same assistant. It is **not independent
or human-reviewed**, is not used for scores and cannot satisfy the blind-data gate.
A bilingual reviewer must independently annotate a new concealed holdout and
adjudicate disagreements before any generalization claim.

All contact addresses use example.invalid; non-issued identifiers use TEST
sentinels. Names may coincidentally match people; none are paired with real IDs.
Gold labels are evaluation-only, never given to the detector or exported by UI.
Do not interpret sentinels or a passing checksum as official Algerian coverage.

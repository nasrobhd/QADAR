# Read-only provenance review — 14 December 2026

No datasets were generated, relabelled or modified. The existing cards and
manifests were inspected; six file SHA-256 comparisons passed in
`evaluation/provenance-final.json`. The 24 files recorded before implementation
under data/models/recognizers plus shared AI sources are byte-identical afterward.

| Material | Origin / version / conditions | Preprocessing and synthetic scope | Limit |
|---|---|---|---|
| SATR-Bench DZ v1 | Existing supplied generator/card, 2026-12-14, seed 20261214; 640 records; card permits user reuse of generated material, no external corpus | Existing UTF-8 JSONL, code-point/UTF-16 spans; all customer fields fictional, sentinel identifiers | Existing validation reports 100% normalized dev/test template overlap with train. Not independent, no legal license certification. |
| blind-candidate-v1 | Existing 12 examples, frozen 2026-12-14, SHA-256 matches | Author-generated fictional examples, no preprocessing in this work | Explicitly ineligible for release metrics, not independently reviewed; standalone reuse/license declaration should be added by owner. |
| families-v2 | Existing generator and top-level DATASET_CARD; 13 train + 13 dev examples | Fictional template families; no reading for fitting or changes in this work | No independent per-folder license/date manifest; owner documentation remains incomplete. |
| c4-final-v1 | Existing 108 documents / 36 families, manifest 2026-12-14; project-created evaluation-use fixtures, no copied external corpus | Existing AI-authored slots, all synthetic; file hash matches | Three related variants per family; no independent human validation. Not used to train or calculate new product scores. |
| Member B utility fixtures | `tools/utility_fixtures.cjs`, 2026-12-14; project-authored synthetic verification examples, user may reuse | 10 AR/FR/mixed documents, labels/gold only for scoring. No preprocessing before detector; utility extractor normalizes NFC and Arabic digits | Handwritten development checks, not independent holdout; numeric identifiers not asserted to be valid/issued. No AI-owned dataset additions. |
| Parser fixtures | `tools/final_fixtures.py`, disposable `.tools/final-fixtures`; synthetic XML/ZIP/PDF, generated locally | Invented text, malicious-format checks, no personal records | Not a fuzz campaign. Pypdf is a test fixture tool only, not an application dependency. |
| PDF.js | `vendor/pdfjs/provenance.json`, pdfjs-dist 6.5.438, Apache-2.0 LICENSE retained | npm tarball SHA-512 verified; per-file SHA-256 checked by build. Wrapper strips ESM exports, fixes unused resource base, suppresses worker auto-bootstrap, then embeds into a disposable worker | No runtime downloads; direct OSV query only, no independent dependency audit. |
| Official participant guide | User-supplied seven-page final English PDF, SHA-256 in C4 matrix | Read only; no customer records used | Publisher ownership remains with organizer; source package does not redistribute the guide. |

No aggregate Algerian statistics were converted into transaction labels. No new
claims about Darija, Arabizi, real Algerian population representativeness or
official identifier validity are supported by these product checks.

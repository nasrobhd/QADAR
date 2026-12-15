# Release gates and next work

> Final 14 December update: the supplied official guide is now reconciled in
> [C4_REQUIREMENTS.md](C4_REQUIREMENTS.md). PDF/text extraction, expanded DOCX,
> fresh protected exports and updated security evidence are in
> [SECURITY_VERIFICATION.md](SECURITY_VERIFICATION.md). Older status rows below
> are retained as history and are superseded by those current reports.

## V2 release blocked

See the [validation checklist](V2.md#next-validation-pass). Working local NER,
temporary restoration, Guard editor integration and an authenticated API with
[OpenAPI](../gateway/openapi.yaml) are present. Browser mocks and model smoke
checks are distinct from installed-client validation and accuracy evaluation.
The table below is the previous baseline record.

## Historical C4 gates

Status: local C4 development build; bank pilot and wider Guard distribution BLOCKED.

| Gate | Status | Evidence / smallest next action |
|---|---|---|
| Preserve legacy demo and pitch | Passed local regression | Legacy 28/1/2 and 36/36; pitch unchanged |
| P0 consent regressions | Fixed in source, mocks pass | `guard/consent_test.cjs`, `tools/browser_test.cjs` |
| Native Windows / MV3 / real sites | Unverified | Isolated target-device tests with fictional data and authorization |
| Dataset integrity | Passed 640 rows | `evaluation/dataset-validation.json` |
| Blind independent benchmark | Blocked | Candidate frozen; independent bilingual annotations needed |
| Critical identifier recall | Failed | Test 426 misses; improve only from train/dev then freeze a new blind holdout |
| Hybrid local NER comparison | Not run | Review model license/version/hash, memory and offline runtime first |
| Structured purpose export | Implemented and tested | Closed field grammar, deny defaults, review binding; cooperative local profile |
| Generative utility and contextual re-identification | Not run | Fixed local model plus blinded rubric and fictional candidate sets |
| Parser/security release hardening | Incomplete | See SECURITY.md for bounded-parser and supply-chain gaps |
| Signed release / independent review | Blocked | No publish, push, deployment or signing performed |
| P2 restoration / API mock | Deferred | Optional, no OpenAPI artifact because no HTTP API implemented |
| P3 enterprise auth/persistence/forwarding | Not authorized or implemented | Earlier gates must pass; separate deployment authorization |

The supplied pack contains no participant guide. Neither the cloned repository
nor the pack supplies it, so its challenge-specific requirements were not verified.

Demo: open the existing transfer dispute → local detections → inspect the two old
misses → paste `Opération: virement; montant: 104000 DZD; durée: 36 mois.` → review
Task fields only → export → show actual broad benchmark and low recall → show Guard
mock evidence → explain constraints → optional enterprise architecture. Use the
existing pitch for the original demo and disclose that it does not contain the new
640-document results; do not present its old figures as new generalization evidence.

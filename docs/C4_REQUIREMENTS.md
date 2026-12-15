# Official C4 requirements and implementation evidence

Reconciled 14 December 2026 against the user-supplied
`participant-guide_ENG_FINAL.pdf`, **BankTech AI & Deep Tech Hackathon Participant
Guide**, 13–15 December 2026, seven pages. SHA-256:
`1a3be2b6b5cd21f7f7177a20d493f4b02c132a4e720e1dfc387a46fc0c9124aa`.
The guide remains unchanged. Page references below are PDF page numbers.
“Verified” means the named local synthetic checks, not general accuracy,
anonymity, certification, organizer acceptance or production readiness.

| Official requirement | Implementation / evidence | Status and limits |
|---|---|---|
| p1: working web application using AI; select one challenge | Offline `public/Satr.html`, existing embedded local NER; C4 only. `final-browser.json`, existing neural/product checks in `final-verification.json` | Implemented. Team registration, two-student eligibility and in-person attendance are administrative, not verified by code. |
| p5 C4 mission: detect/pseudonymize and measure useful content | Existing shared detector plus `protection.js`, `utility.js`, Workspace and Nexus | Implemented; measurable misses remain. |
| p5 required: accept pasted text | `app.js`; browser input/edit/XSS checks | Verified, 12,000 UTF-16 units. |
| p5 required: PDF or DOCX if reliable; OCR optional | `import.js`, `pdf-worker.js`, pinned offline PDF.js; `final_browser.cjs` | Verified for bounded synthetic text PDFs and standard DOCX. PDF ≤40 pages/5 MB/8 seconds; DOCX auxiliary text included. Scans, encrypted PDFs, tracked revisions and embedded Word objects fail closed. Complex reading order and images require review; no OCR. |
| p5 required: detect claimed personal/financial types | Existing `advanced.js`, `recognizers/`, `provider.js`; `IDENTIFIER_REGISTRY.md`, `evaluation/benchmark.json` | Existing support consumed unchanged. PERSON, ADDRESS, PHONE, EMAIL, DOB, ACCOUNT, CARD, RIB/RIP, CCP, NIF and NIN are considered. Neither perfect recall nor official validity of every Algerian format is claimed. Final independent metrics belong to Member A. |
| p5 required: repeated entities receive consistent pseudonyms within a document | Existing token assignment; final browser repeated-email check and `contracts_test.cjs` normalization/collision cases | Verified within tested normalization rules. No cross-document identity-linking guarantee. |
| p5 required: before/after and reports by type | `app.js`, `review.js`; highlighted panels, counts, distinct entities, methods, mapping-free report | Verified. Manual mask/keep/classification/undo/reset plus reversible bulk re-mask. Counts are not per-document accuracy. |
| p5 required: separate protected mapping; no unnecessary original logs/persistence | `restoration.js`, vault/session controls; report, DOCX/JSON/TXT, Passport canary checks; `gateway/test.cjs` | Verified for checked canaries/surfaces. Mappings stay in memory, restoration is separately gated/expiring. Downloads and original file remain on disk; JS cannot guarantee memory erasure. |
| p5 suggested: patterns/checksums plus entity recognition | Existing shared recognizers and local NER, reused without changes | Implemented before this increment. Identifier checksum coverage is limited; see registry. |
| p5 suggested: small labelled test set, precision/recall by type, recall/over-masking trade-off | Existing `benchmark.json` and `DATASET_CARD.md`; Lab import supports type, language and their intersection. `utility-final.json` measures character over-masking | Existing NER metrics displayed with caveats. New 10-document product fixtures are not independent NER accuracy. No retraining. |
| p5 testing: synthetic only; never send real/unmasked personal data externally | Handwritten fixtures under `tools/`, no remote processing; no-egress CSP, PDF worker network disabled | Synthetic browser checks observed zero HTTP(S) requests; API is explicitly authenticated loopback. No external AI forwarding. |
| p5 testing: identical task before/after, state scoring | `tools/utility_final.cjs`, `utility_fixtures.cjs`, `evaluation/utility-final.json` | Executed: transfer complaints, financing extraction, document understanding; 20 task applications, 84 scored fields, four modes. Exact field equality against synthetic gold; no LLM response-quality claim. |
| p5 testing: Arabic, French, formatted identifiers, repeated entities, utility harmed by over-masking | Ten AR/FR/mixed scenarios, spaces/punctuation in RIB/phone/NIF, repeated names and emails, ambiguous product names, astral Unicode | Executed. Strict preserves 54/84 fields; Advanced 84/84 but misses one labelled PERSON mention. Do not infer privacy from utility preservation. |
| p5 testing: mapping absent from output and ordinary logs | `final_browser.cjs`, `product_test.cjs`, `gateway/test.cjs`; zero canary matches in checked exports/logs/storage | Scoped verification only; detector misses can remain in protected prose. No universal “no original values” claim. |
| p6 C4 data: synthetic Algerian banking vocabulary/identifiers, no actual customer records; statistics not labels | Existing data cards/manifests; new product fixture provenance inside `utility-final.json` | Synthetic only; numeric examples are not asserted to be issued or valid identifiers. |
| p6 sources: origin, version/date, license/usage, preprocessing, synthetic fields | `PROVENANCE_REVIEW.md`, `provenance-final.json`, dataset/model cards, PDF.js license and integrity manifest | Six existing dataset-file hashes match. Families/blind-candidate usage documentation needs owner clarification; no claim of independent data or population representativeness. |
| p6–7 technical freedom: working web app, permitted compute; check external service terms before sending | Standalone offline app and local source; local tools only | No external document/model service used. Hardware permission is supplied by this task. No service privacy/cost claim. |
| p7 secrets: no credentials in code/history | `tools/scan_secrets.py`, `evaluation/secret-scan.json` | No signature findings in scanned working files and all reachable local Git blobs. Limited signature scan, not proof against arbitrary secrets; remote/unreachable history unverified. |
| p7 data: relevant Algerian context and synthetic data where suitable records unavailable; no real personal data | Above provenance and synthetic tests | Verified for this work; no real-data ingestion or public-corpus copying. |

The advice to prefer a small reliable demo over breadth is reflected in deliberate
limits: no OCR, regenerated PDF, remote forwarding or fabricated final model scores.
Sections for challenges C1–C3 are not C4 requirements. Glossary definitions do not
establish certification or additional implemented features.

User-requested product additions beyond the official minimum: revised approval
binding and expiry, protected DOCX/JSON regeneration, bulk correction, AR/FR/EN
controls and error messages, Lab cross-group validation, separate provenance and
security receipts. Nexus, Trust, Privacy Passport, Adaptive Privacy, Financial
Integrity, Progressive Disclosure, Mosaic Shield and deterministic inspection
reuse their existing implementation. Institutional roles/recipients are simulations;
Mosaic tracks local Nexus disclosures only. Installed MV3, native clipboard,
independent accuracy/security review and full bilingual accessibility review remain
open. No Member A dataset, recognizer, training, architecture or weight changed.

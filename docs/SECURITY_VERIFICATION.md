# Final Member B security verification

14 December 2026. Actual command outputs and environment are in
`evaluation/final-verification.json`: Windows, existing Node v24.22.3 host and
Chrome 159.0.8154.58. Synthetic inputs only. No push, publication, host clipboard
access or live AI-site tests. Earlier product receipts remain historical.

| Boundary | Verification and evidence | Scope / limit |
|---|---|---|
| PDF isolation | Actual offline AR/FR extraction; encrypted/blank/41-page rejection; malformed input/cancel; `final-browser.json` | Deadline termination uses a real worker running a deliberately infinite **test stub**, accelerated timer. Not evidence that every malicious PDF is bounded in memory. |
| DOCX intake | Auxiliary text, emoji/combining marks; corrupted ZIP/XML, DTD, traversal, macro, expansion, altChunk and revisions rejected | Synthetic fixtures, not fuzzing; DOM parsing is synchronous and size-bounded. |
| Protected exports | TXT exact approved string; JSON only `text`; DOCX reimport equality; checked ZIP has exactly three known parts and no extra/comment fields | No original metadata/attachments copied. No binary redaction of original PDF/DOCX. |
| Approval binding | Format mutation, document/correction/context mutation, expiry and single-use; `final_browser.cjs`, `final_security.cjs`, existing product browser checks | Clock advancement and download sink are test doubles. Roles/recipient/institution remain simulated. |
| Unicode and model failure | Contract checks, invalid/surrogate-splitting/stale predictions fail closed; malformed Unicode import/export rejected | Final external model artifacts not integrated; existing detector unchanged. |
| Mapping isolation | Repeated-email canary absent from TXT/JSON/DOCX, report and logs; Passport/restoration session checks | Protected text can contain **undetected** values. Advanced misses one PERSON mention in new utility scenarios. No universal no-leak claim. |
| Network/storage | Offline file browser observed zero HTTP(S) requests and empty local/session storage; CSP/hash package checks | Explicit local API receives text over authenticated loopback; no external forwarding. OS/browser/extension memory and disk artifacts remain. |
| API | Existing real loopback gateway tests: auth, restore key, role/origin/schema/body limits and metadata-only audit | Local cooperative API, not institutional auth. No remote deployment tested. |
| Guard | Real source exercised against fake Electron/clipboard and isolated injected-page attachment harness: consent, stale IDs, cancellation, replacement | These are **simulations/harnesses**, not installed MV3 or native Windows/Edge/live-site verification. PDF remains unsupported in Guard. |
| Financial/Nexus controls | Existing product checks for minor-unit arithmetic, fact integrity, policy restrictions, progressive review, Passport and cumulative disclosure | User-reconciled worksheet; no lending decisions, semantic document reasoning or global privacy optimum. |
| Lab | Per-type/language/intersection counts; conflicting partition totals and invalid flags rejected; aggregates only | Imported metrics are not independently validated experiments. |
| Data/ownership | Six existing data-file hashes match; 24 protected AI/data files match pre-work hashes | No training, architecture, weights, recognizer or dataset changes. See provenance review. |
| Secrets | `secret-scan.json`: signature scan of current textual files and all reachable local Git blobs, zero findings | Limited known-token/private-key patterns; no entropy scan or inaccessible/unreachable history guarantee. Values never printed. |
| Dependencies/CSP | Pinned PDF.js tarball/file integrity, Apache license; direct OSV queries returned zero advisories for pdfjs-dist 6.5.438, Electron 45.7.0, Playwright core 1.58.2 | No full transitive/runtime audit. Worker permission is `worker-src blob:`; main script remains hash-pinned, `connect-src 'none'`, no unsafe script eval/inline. |

The first new fixture-generation attempt lost non-ASCII characters through the
shell encoding. This was caught on source review; UTF-8 was restored, fixture
encoding assertions added and affected utility/browser checks rerun. Those earlier
scores are superseded. Initial evaluator harness failures (missing VM return
separator / `atob`) were corrected without changing detector code. Final recorded
scores use actual Arabic/French source and explicit Unicode assertions.

Limits: no independent security audit, parser fuzzing, contextual re-identification
study, real-data benchmark, signed runtime/release or production readiness claim.
Original files and user downloads are retained on disk; JavaScript collection is
not secure erasure. UI controls cannot stop users copying the visible original,
using other apps or running a modified client. PDF visual layers, image content,
forms, font mappings and reading order may differ from extracted text. Full
screen-reader/bilingual review and native Guard validation remain next actions.

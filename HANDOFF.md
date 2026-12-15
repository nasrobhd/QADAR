# Satr | Handoff for the next teammate and AI assistant

## Final C4 handoff · 14 December 2026

Continue with `docs/C4_REQUIREMENTS.md` and `docs/MODEL_INTEGRATION_READINESS.md`.
The user-supplied seven-page participant guide has now been read and reconciled,
including C4 p5–6 and common requirements p1/p6–7. Its hash is pinned in the matrix.

Implemented this pass: terminable offline PDF.js extraction; DOCX auxiliary parts
and parser rejection cases; protected TXT/JSON/DOCX regeneration; reversible bulk
re-mask; three deterministic utility comparisons; local import/export translations;
Lab type-by-language partitions; revision/expiry checks on export approvals;
Guard parser cancellation. Existing Nexus/Trust/Passport/Adaptive/Integrity/
Progressive/Mosaic logic was reused, without new model or dataset work.

Verification: `evaluation/final-verification.json`, `final-browser.json`,
`final-security.json`, `utility-final.json`, `provenance-final.json` and
`secret-scan.json`. See the security report for simulations versus actual browser
execution. Initial generated test fixtures suffered shell Unicode conversion;
UTF-8 sources and assertions were corrected and affected results rerun, superseding
those early values. No final scores are based on corrupted fixtures.

Rebuild: `py build.py`, `py guard/build.py`. Full synthetic checks:
`py tools/verify_final.py` (existing Node/Chrome/Playwright core, test-only pypdf).
Local packaging after passing checks: `py tools/package_final.py`.
Use `../SATR-C4-Final-MemberB.zip`; prior source ZIPs are preserved. PDF.js source,
license and hashes are vendored; no app runtime dependency downloads are needed.

Next: Member A investigates observed Arabic PERSON miss, supplies independently
reviewed model metrics and frozen artifact contracts; Member B validates native
Guard/MV3 in a separate authorized environment, expands complex PDF/Word fixtures,
and completes bilingual/screen-reader review. No retraining, push or publishing.

The implementation notes below are historical; this section supersedes their
missing-guide/body-only/no-PDF status and older packaging commands.

## Earlier: Member B product mission · 14 December 2026 — latest local completion

Continue from `docs/MEMBER_B_PROGRESS.md`, not the older AI-research priorities
below. Member A owns datasets, recognizers, model research, weights, training,
inference optimization and AI performance evaluation. Member B adds product
controls around the unchanged existing engine. Keep the local uncommitted work.
Branch and base commit remain `feature/satr-v2-consent-evidence` / `2431b3a`.

Added `provider.js`, `nexus.js`, `trust.js`, `disclosure.js`, `lab.js`,
`inspection.js`, `model-runtime.js`, `product-ui.js`, multilingual copy,
product markup/styles, product tests and local packaging. Existing C4 and Guard
remain intact. A Workspace detection exception now clears protected results and
blocks exports; a navigation/sealing regression was caught and repaired.

Progressive Nexus field review and Mosaic Shield are now implemented locally:
required output fields are revealed one at a time, export approval remains bound
to the reconciled document revision, repeated Nexus exports require fresh
cumulative-disclosure acknowledgement, and the Trust ledger retains only
field names, counts, purposes and recipients. Clear and idle/session reset remove
the ledger; document changes preserve it while revoking approval.

Latest local verification passes the product and existing regression suites,
10 focused completion-core checks, the completion browser scenarios, and final
source packaging. The browser completion runner was executed in the installed
Chrome test environment. This does not establish native Windows, MV3/live-site
coverage or independent model quality.

The Nexus flow is a reconciled synthetic worksheet, five deterministic protection
candidates, mandatory task schemas, exact integrity checks, explicit single-use
approval and optional metadata Passport. Do not describe it as a financial prose
extractor, loan approval system, global privacy optimum or certified gateway.
The institution/recipient roles are simulated; no network forwarding exists.

Run `py tools/verify_product.py`. The receipt records Windows/Node/browser results
and confirms Member A file hashes were unchanged during verification. Run
`py tools/finalize_product.py` for the updated local HTML/PDF deck and a separate
`../SATR-MemberB.zip` plus checksum. It preserves the earlier `SATR-V2.zip`.
No new binary was installed. The backup WebM is explicitly a walkthrough of actual
test screenshots, generated with Chrome’s built-in recorder.

Read the functional audit, C4 matrix, security report, AI integration guide,
business/market/legal reports and brand/demo materials in `docs/`. The official
C4 guide was not available for current verification; ANPDP portal procedures also
remain unverified. Native Guard and live sites were not tested. Some legacy
explanatory/diagnostic copy still needs localization review. Progressive disclosure
and Mosaic Shield are closed only for the local Nexus/tab implementation, not as
claims about external AI providers, cross-device tracking or institutional systems.

Next concrete work: obtain the official C4 guide and reconcile the matrix; finish
legacy localization with bilingual review; arrange authorized native Guard tests;
agree with Member A on the provider contract and independent evaluation delivery.
No publishing, deployment, push or production changes were made.

## SATR V2 · 14 December 2026

Use [the V2 runbook](docs/V2.md) for current behavior. Start with
`public/Satr.html` and `py tools/local_api.py demo`. The web app, desktop
renderer and extension share the embedded neural detector. The API can also
run pinned DistilBERT locally. Weights live separately in `.tools/davlan`.
The working branch is feature/satr-v2-consent-evidence. No publishing.

| Changed files | Purpose |
|---|---|
| src/recognizers, advanced.js, neural*.js, models | Unicode views, banking rules, NER and evidence fusion |
| src/protection.js, risk.js, restoration.js, policy*.js | Task fields, mandatory rules, residual review, scoped tokens |
| src/ui, app.js, intelligence-ui.js, import.js, vault.js | Workspace, policy review, bounded input and controlled sealing |
| guard/desktop, extension, shared | Approval checks, edit scanning, pending-job invalidation and local reveal |
| gateway, tools/local_api.py, tools/model_*.py | Authenticated HTTP, OpenAPI, sample client and optional model |
| bundle.py, build.py, guard/build.py, tools, data/families-v2 | Shared build, integrity checks, split generator and integration checks |

Use `evaluation/v2-integration.json` for current local checks. Earlier test
evidence and benchmarks remain historical. The guide was consulted separately
from the engineering pack. Python Playwright tests, real clipboard operations
and live sites are outside the current evidence.

## Earlier C4 handoff, superseded where V2 differs

## Local engineering work · 2026-12-14

Base commit: `2431b3aab1330c15aeaeb863b51bdd72a6f670dc`.
Branch: `feature/satr-v2-consent-evidence`. Changes are local working-tree changes;
no push, deployment, release or production setting change was made.

Environment: Windows NT 10.0.26200, Python 3.15.2, existing Microsoft-signed VS Code
runtime in Node mode v24.22.3, installed Chrome 159.0.8154.58, Playwright core 1.58.2
JS/resources with pinned SHA-512. No unsigned runtime was installed. No host
clipboard was automated. The participant guide is absent from pack/repository.

Confirmed P0 defects and regressions before fixes:

- Main process accepted a proposal without a preceding review.
- Awaiting a synchronous clipboard read allowed an intervening microtask to replace
  the clipboard, then old approval overwrote that newer content.
- Malformed/omitted approval IDs could select the manual-copy path.
- Cancelling during asynchronous attachment reading could reopen review afterward.

Main-process review binding and strict ID checks fix the first three; clipboard
comparison/write no longer yield. The OS race remains. A cancellable scanning
dialog fixes the fourth; newer selections discard older results. Seven fake
clipboard regressions and browser DOM mock cases pass. The DOM mock injects the
real extension scripts into an isolated test page; it is not installed MV3 proof.

`node verify.js` passed before/after: balanced 28/1/2, utility 36/36. `py build.py`
and `py guard/build.py` pass. Original `py smoke.py` and `py security_test.py` were
attempted and failed to import Python Playwright; they were NOT claimed as passed.
Equivalent JS browser smoke/security checks, six built-in quality checks, policy
review/rejection, offsets, local storage and CSP checks pass. Exact rerunnable
commands and final outputs: `py tools/verify_all.py` and
`evaluation/test-evidence.json`.

P1 additions: byte-identical 640-document import/validation, unchanged-detector
rules/balanced/strict evaluation JSON/CSV, frozen unreviewed 12-document candidate,
versioned structured-field policy, mandatory deny and closed-schema residual check,
explicit review-bound task export. Full test balanced recall is only 32.27%:
203 TP, 118 FP, 426 FN. Dev/test exact normalized-template overlap with train is
100%. No tuning on supplied test/challenge. Hybrid NER and independent annotations
are pending; production claims are blocked. See MODEL_CARD and release checklist.

Added source-scope CycloneDX SBOM, direct-package OSV query results, pinned CI
checkout commit, architecture/ADRs/threat register/control matrix. The runtime
transitive dependency inventory, comprehensive SAST/fuzzing and independent review
are incomplete. No optional restoration, public API, enterprise DB or forwarding.

Next smallest useful step: independent bilingual annotations and train/dev-only
detector improvement, while preserving the old regression. Validate installed
Guard on an authorized disposable Windows environment separately. Do not copy
the old pitch's 18-case accuracy into claims about the supplied benchmark.

**Start here.** Satr is a working BankTech C4 prototype for protecting fictional Algerian banking documents before AI use. The next priority is to validate the two Guard clients on the target machines and close gaps in consent handling. Keep the working web demo available.

[Repository](https://github.com/ffmly/satr-c4) · [Project guide](https://github.com/ffmly/satr-c4#readme) · [Live app](https://satr-c4-ffmly.vercel.app/) · [Guard downloads](https://satr-c4-ffmly.vercel.app/guard.html) · [Guard release](https://github.com/ffmly/satr-c4/releases/tag/guard-v1.0.0) · [Pitch](https://satr-c4-ffmly.vercel.app/pitch.html)

## Copy this into your AI coding assistant

> Open the ffmly/satr-c4 repository. Read HANDOFF.md, README.md and guard/README.md, then inspect git status and the current implementation. Work on a new branch. Preserve the approval rules in this handoff. Use only synthetic data. Run the baseline tests you can, then tackle the first unfinished P0 item that your environment supports. Start with a failing regression test for any confirmed defect. Make the smallest working fix and rerun relevant checks. If you cannot run a Windows or real-browser check, mark it unverified and continue with independent tasks. Never use a real clipboard for automation. Give me the changed files, test evidence, unresolved risks and a suggested pull request. Ask before publishing a release, sending data to a chat or changing production settings.

Give the AI access to a clone or source archive. A Markdown file alone cannot run the code. If you lack push permission, fork the public repo and open a pull request. Never paste access tokens into an AI prompt.

## First 15 minutes

Run the following from a terminal with Git, Python 3 and Node.js 20+.

```sh
git clone https://github.com/ffmly/satr-c4.git
cd satr-c4
git status -sb
git log -4 --oneline
git switch -c guard-validation
node verify.js
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Use a fresh branch name if needed. For an existing checkout, inspect and preserve local work before syncing. Open http://localhost:3000/ and test the transfer example. Under **Benchmark**, inspect the two missed names. Under **Security**, run the six local checks. The app has no required backend, database or secret. Use a second terminal for other commands.

## What the owner decided

- Keep detection local. The app, extension and desktop client must still work when the hosted website is unavailable. Use synthetic examples only.
- **Desktop monitoring stays on while the app runs, including when minimized. Consent is mandatory for replacement.** Detecting a match may show an alert. Review shows a proposed mask. Approve writes the reviewed text. Dismiss leaves the original untouched and monitoring active. Closing quits. Never silently replace text, keep clipboard history or enable hidden startup.
- **Attachment consent has two steps.** On a supported file event, pause the original immediately. Ask before reading the contents. After approval, scan locally, show the editable result, then ask before attaching a new TXT copy. Cancel at either step must forward nothing through the intercepted event. Do not change the original or click Send. Attachment itself may start an upload.
- Detected sensitive pastes require review before insertion. Current unmatched pastes may proceed. Preserve French and Arabic text, consistent placeholders, plain-text exports, and the separate aggregate report.
- Describe the chain as blockchain-inspired local SHA-256 linking. Describe quality checks as guided by selected ISO/IEC 25010:2023 characteristics. Avoid claims of certification, public consensus, complete prevention, full anonymity or production banking readiness.

## Current implementation

| Area | Edit here | Behavior and evidence |
| --- | --- | --- |
| Web workspace | `src/ui`, `src/app.js`, `src/review.js` | Original and protected text, reversible corrections, utility check, TXT and JSON export |
| Detection | `src/engine.js`, `src/data.js`, `src/checks.js` | Local logistic regression over adjacent words, label and digit patterns, Luhn signal, normalized tokens and synthetic evaluation |
| Intake | `src/import.js` | Local UTF-8 TXT and DOCX body parsing. No OCR or PDF input. 12,000 UTF-16 units, 48 KB TXT, 5 MB DOCX, 2 MB main XML |
| Secure exchange | `src/vault.js`, `src/vault.html`, `src/vault.css` | AES-256-GCM and PBKDF2, a local chain, optional trusted hash comparison, idle reset and quality checks |
| Shared Guard | `guard/shared/`, `guard/build.py` | Shared review UI. Build copies the web engine and extracts the DOCX reader before the literal marker `let importId=`. Retest both clients if that marker or parser changes. |
| Desktop | `guard/desktop/main.cjs`, `preload.cjs`, `package.json` | Electron 45.7.0, isolated renderer, narrow IPC, about 600 ms polling, change fingerprint and pending approval ID |
| Browser | `guard/extension/manifest.json`, `protect.js` | Manifest V3 content script in top-level pages on six domains. Event capture, closed shadow dialog and reviewed TXT dispatch. No global clipboard read permission. |
| Release | `.github/workflows/guard.yml`, `guard/package_windows.py` | The published tag is `guard-v1.0.0`. Workflow checks the official Electron archive digest, packages an unsigned Windows x64 ZIP and extension, and publishes checksums. |
| Pitch | `public/pitch.html`, `tools/render_pitch.py` | 17 slides, presenter notes, autoplay, reduced-motion opt-in, QR code, static PDF and silent MP4. Slides 8–9 cover Guard. |

**Known baseline.** On 18 synthetic cases with 30 labels, rules alone find 23, Balanced finds 28 with one extra and two misses, Strict finds 28 with 23 extras. Balanced preserves 36/36 operation and amount fields. Strict preserves 18/36. These are development results with some shared vocabulary. The benchmark excludes reviewer corrections.

## Prioritized unfinished work

### P0 · Validate the delivery and consent paths

- [ ] **Native Windows x64.** Download the published ZIP and SHA256SUMS.txt. Check the hash with PowerShell `Get-FileHash .\\Satr-Guard-Windows-x64.zip -Algorithm SHA256`. Follow device policy for unsigned software. On an isolated test machine, extract the entire folder. Verify alerts while minimized, Review, Dismiss, Approve, changed clipboard, app quit and relaunch. Save OS and app versions and observed results. Linux testing does not establish Windows behavior.
- [ ] **Browser coverage.** Start with the local mock. Then, with authorization and fictional inputs, check current Chrome and Edge for Claude, ChatGPT, Gemini, Copilot, DeepSeek and Perplexity. Record browser, site, editor, picker type, paste, drop, cancel, approval and observed attachment. Mark untested combinations explicitly. Never test with customer data. A custom picker or detached input can evade interception. Use the desktop tool to prepare a TXT before visiting a chat if separation matters.
- [ ] **Regression cases.** Test rapid successive clipboard changes, closing a prompt, cancellation after scanning, multi-file selection, dropped files, paste into rich editors, and selection of a second file while the first scan is pending. A stale approval must not replace a newer clip or upload the wrong file. Exercise the clipboard read/write race with a fake clipboard before relying on timing.
- [ ] **Demo rehearsal.** Have the offline ZIP, extracted extension, reviewed fictional example and MP4 ready. Show a real approval flow only on a tested platform. If a live chat cannot safely be used, demonstrate the local mock instead.

### P1 · Improve detection after the baseline is stable

- [ ] Build an independent labelled French/Arabic set with unfamiliar compound names, dialect mixing, split identifiers and legitimate long references. Keep training and evaluation examples separate. Compare per-type precision, recall and utility against the current baseline. Never change assertions just to hide a regression.
- [ ] Improve accessibility and bilingual review messages. Test keyboard focus, RTL text, small screens and high-contrast mode. Add native Windows signing and an independent security review before wider distribution.
- [ ] Consider local PDF extraction only after document limits, error states and tests are defined. Keep unsupported formats explicit. Do not introduce remote OCR or an external model that receives raw text.

## Rebuild and verify

Follow README.md for Playwright setup. From the repository root use these commands as applicable.

```sh
python3 build.py
node verify.js
python3 smoke.py
python3 security_test.py
python3 guard/build.py
CHROMIUM=/path/to/chrome-for-testing python3 guard/extension_test.py
```

The last line uses POSIX syntax. Replace the path with an extension-capable Chrome for Testing executable. The extension test intercepts the mock chat locally and uses a clipboard. Run it on an isolated test desktop. Use the same isolation for the Electron test, which overwrites clipboard contents. With Electron installed, set `SATR_ISOLATED_TEST=yes` only inside that disposable environment and run Electron against `guard/desktop_test.cjs`. Do not disable security controls on a teammate's computer.

- **Web build.** Edit sources, then run `python3 build.py`. It generates public/index.html, public/Satr.html, verify.js, the offline ZIP, embedded downloader and CSP hashes in vercel.json. Rebuild after changing README.md or HANDOFF.md too. If evaluation data changes, regenerate fixtures with `node verify.js --fixtures` and rebuild. Check the generated diffs.
- **Guard build.** Outputs under guard/dist are ignored. Load guard/dist/extension through Developer mode, then reload test tabs. For desktop development run `npm install` and `npm start` inside guard/dist/desktop on a test machine. Rebuild Guard whenever shared detection or intake changes. A main-branch push does not replace an existing release.
- **Pitch edits.** Keep slide count, durations and animation indices aligned. Use Python Playwright, Chromium and FFmpeg. Run `python3 build.py`, then `python3 tools/render_pitch.py`, then `python3 build.py` again to refresh the bundle. Check the PDF, video duration, notes, QR link and playback. The renderer assumes 17 slides. Changing the app does not refresh the embedded screenshot automatically.
- **Review and release.** Inspect `git diff --stat` and `git status`. Exclude private inputs, downloaded runtimes, local browser profiles and credentials. Push a feature branch or fork and share a PR. Merging to main deploys public/ to Vercel. After approval a new versioned tag triggers Guard packaging. Update version numbers and download links together and verify published checksums. Do not overwrite the existing tag.

## Evidence and limits to preserve

The web regression, smoke and security suites have passed in Chromium. Guard 1.0 passed a Linux Electron clipboard test and a Chrome for Testing mock-page test for sensitive paste, TXT and DOCX handling, cancellation and unsupported PDF interception. Both published archives were downloaded, checked against their checksums and compared with the tested application sources. Native Windows, Edge and real chat coverage are still open.

This is a cooperative review aid. A clipboard poll cannot prevent an immediate paste in another app. An extension cannot guarantee that a page has never seen file data. The desktop and browser may both prompt for the same content. Masking may leave identifying details. Files, clipboard history, compromised devices and screenshots are outside Satr's control.

When you finish a task, update this file with the commit, machine, checks actually run, remaining risks and the next useful action. Keep personal scheduling information and secrets out of the repository.
# Continuation — progressive review and session disclosure

The latest local increment adds `src/disclosure.js`, required-field reveal in
Nexus, and the Mosaic Shield metadata ledger in Trust. Repeated Nexus exports
require a fresh cumulative-disclosure acknowledgement. Workspace Clear/idle reset
clears the ledger; document changes keep it and revoke approval. See
`docs/COMPLETION_REPORT_AR.md` and `evaluation/product-integration.json`.
This supersedes earlier statements that both features are entirely deferred.

# Latest engineering mission — local product integration

Read `docs/COMPLETION_REPORT_AR.md` and `docs/INNOVATION_MATRIX.md` before
continuing. Lab import and deterministic inspection are implemented, not deferred.
`provider.js` and `model-runtime.js` are appended by `bundle.py` without changing
the AI-owned engine list or model artifacts. Guard uses the same provider bundle.
Native monitoring is opt-in through main-process IPC. Desktop packaging still
requires the pinned approved Electron archive; no runtime was downloaded.
Use existing product verification plus the two focused completion test scripts.
Do not claim future ONNX model inference from the runtime contract fixtures.


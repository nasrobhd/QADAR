# QADR | قَدْر — BankTech C4

## QADR Chat + Gemini ? 15 December 2026

Start the local Privacy-First AI Workspace from this directory:

```powershell
py -m pip install -r gateway/requirements.txt
py tools/chat.py
```

Requires Python and Node 20.12+ (or the installed VS Code Node runtime on Windows).
Set `GEMINI_API_KEY` in a local `.env`, using `.env.example` as the template.
Never distribute that file. Open **http://127.0.0.1:8790**. `GEMINI_MODEL` selects
a discovered model; an unavailable model blocks sending without fallback.
The offline `public/Satr.html` keeps Documents available without Gemini.

Chat is a **synthetic-only, incomplete rules-based demonstration**. Confirm synthetic
inputs, protect and inspect the entire payload, then explicitly approve its send.
The original text and mapping stay in the local runtime; recognized sensitive
values are replaced. Missed entities can remain: manual review is essential.
Member A's final model is not connected to Chat or represented as ready.

Chat now includes a purpose-aware skill selector for financial analysis, document
intelligence, complaint drafting, compliance review, document comparison, and
secure translation/reporting. The trusted local runtime provides deterministic
LOCAL, HYBRID, PROTECTED_AI and BLOCKED routing. Skills and routes are bound into
the exact approval digest; changing either invalidates the pending approval.

[Demo and architecture](docs/QADR_CHAT.md) ? [Current checkpoint](docs/QADR_CHAT_CHECKPOINT.md).
The local source distribution is `../QADR-Chat-Local.zip`; it requires a separately
configured key and SDK installation. No hosting or publishing is included.
Earlier completion and release notes below describe previous increments.


The current frontend follows the supplied QADR identity: Carbon Black, Electric
Amber and Warm Ivory, locally embedded Arabic/Latin fonts, and the supplied
provisional Q mark. Open [the QADR introduction](public/welcome.html) or
[the application](public/index.html). Workspace, Nexus, Trust, Lab, Settings and
Guard share the identity, with AR/FR/EN and responsive layouts.
See [the current brand guide](docs/QADR_BRAND.md). Existing `Satr*` schema
identifiers and artifact filenames are retained for compatibility; the earlier
release notes and pitch deliverables below remain historical.

## Final C4 Member B increment · 14 December 2026

Open [the updated offline application](public/Satr.html). Import synthetic TXT,
JSON, PDF or DOCX; review both panels, correct detections, choose TXT/JSON/DOCX,
and explicitly approve each export. PDF processing is entirely local. No push,
deployment, publication or changes to Member A datasets/models were made.

## Latest resumed state

The latest recovery pass verified the existing implementation without restarting
it or changing Member A files. `py tools/verify_final.py --resume` completed with
exit code 0, including local builds, browser and security checks, utility
evaluation, secret scanning and package checks. It also confirmed that 24 protected
Member A dataset/model/recognizer files remained unchanged.

See [the resume checkpoint](docs/RESUME_CHECKPOINT.md) for exact completed scope,
remaining external validation and the next action. Native Windows Guard, MV3
installation, live-site coverage, independent model/security review and full
bilingual/screen-reader review remain open; they are not reported as passed.

[Official C4 matrix](docs/C4_REQUIREMENTS.md) · [Arabic completion report](docs/COMPLETION_REPORT_AR.md)
· [Security evidence](docs/SECURITY_VERIFICATION.md) · [Model integration readiness](docs/MODEL_INTEGRATION_READINESS.md)
· [Utility results](evaluation/utility-final.json) · [Provenance review](docs/PROVENANCE_REVIEW.md).

- PDF: pinned PDF.js, disposable worker, 5 MB / 40 text pages / 8 seconds.
  Encrypted or textless pages fail clearly; no OCR or remote processing.
- DOCX: validated ZIP/XML, body + headers/footers/notes/comments, bounded expansion;
  tracked changes, active parts, embedded objects and malformed input rejected.
- Protected DOCX is rebuilt with three XML/package parts and no original metadata,
  attachments or revision history. TXT/JSON include approved text only. No PDF export.
- Reversible bulk re-mask, localized input/export controls, three task comparisons,
  five-minute review expiry and export-format revision binding.
- Lab imports aggregate metrics by entity type, language and their intersection;
  complete-group reports must reconcile totals. Final Member A metrics remain pending.

Measured on ten handwritten synthetic scenarios: Advanced retains **84/84**
task fields; Strict **54/84**. Advanced still leaves **one of 17 labelled sensitive
mentions** partially or fully visible. This is deterministic task evaluation, not
LLM quality, independent NER accuracy or evidence of anonymity.

Use [public/Satr-C4.zip](public/Satr-C4.zip) for the standalone package. The separate
[final Member B source package](../SATR-C4-Final-MemberB.zip) has a
[SHA-256 receipt](../SATR-C4-Final-MemberB.sha256); earlier source packages remain.
Run `py build.py` and `py guard/build.py` to rebuild without downloads.
`py tools/verify_final.py --resume` runs the recorded synthetic checks with existing
Playwright core/Chrome and Node (or VS Code's Node host). Parser fixture generation
uses test-only `pypdf`; application users need none of these tools.

Current evidence: [final-verification.json](evaluation/final-verification.json),
[final-browser.json](evaluation/final-browser.json), [final-security.json](evaluation/final-security.json).
Installed MV3/native clipboard, independent model/security evaluation, complex
PDF reading order, full legacy localization and screen-reader review remain open.

The earlier development notes below are retained as history. The current matrix,
limits and evidence above supersede older “PDF unsupported” and “guide missing” statements.

## Engineering completion · local build · 14 December 2026

Nexus now includes policy simulation, exact repayment-duration validation and
structured local field requests. Trust shows readable Passport metadata, grouped
Mosaic history and provider status. Lab imports two aggregate evaluation JSON
reports, including `evaluation/benchmark.json`, without retaining document records.
Workspace copy/export requires explicit review; classification annotations are
reversible. Guard clipboard monitoring starts only after explicit opt-in.

[Arabic completion report](docs/COMPLETION_REPORT_AR.md) ·
[Innovation matrix](docs/INNOVATION_MATRIX.md) · [Lab import](docs/LAB_IMPORT.md) ·
[Model runtime contract](docs/MODEL_RUNTIME.md) · [Editable data flow](docs/DATA_FLOW.mmd).
New focused checks: `tools/completion_test.cjs`, `tools/completion_browser.cjs`.
Nexus also has one-at-a-time required-field review, repeated-export cumulative
disclosure acknowledgement and a metadata-only Mosaic Shield ledger in Trust.
The ledger contains field names, counts, purposes and recipients; it does not
retain values or original text. Workspace Clear/session idle reset clears it.

Latest verification passed: product and existing regression suites,
10 completion-core checks, completion browser scenarios and source packaging.
Future model weights/tokenizer/runtime, native Windows/MV3/live-site verification
and independent privacy/AI evaluation remain pending. No publishing was performed.
The locally packaged source archive is
[SATR-MemberB.zip](../SATR-MemberB.zip); its checksum is
[SATR-MemberB.sha256](../SATR-MemberB.sha256).

## Member B product increment · 14 December 2026

**SATR | ستر — Maximum Intelligence. Minimum Disclosure.**
Open [public/Satr.html](public/Satr.html), then **Nexus → Load financing demo**.
Confirm the fictional worksheet, compute, inspect the five candidates, reveal
each required output field and approve one export. Subsequent Nexus exports
require reviewing the cumulative disclosure shown in **Trust**. The session
ledger retains field names and counts, never values; Workspace Clear resets it.
**Trust** also provides a metadata-only Privacy Passport. Switch interface
language with العربية / FR / EN. No external AI forwarding or loan decision.

Nexus calculates debt/expense ratios and remaining income with exact minor units.
It blocks invalid facts and unauthorized contexts, checks required financial
integrity and invalidates approval after changes. Source facts are reconciled by
the user; this is not an automatic financial-document extractor. The shared
detector, recognizers, model weights and datasets remain Member A's responsibility.

```powershell
py tools/verify_product.py     # product + existing regressions, synthetic data only
py tools/finalize_product.py   # verified local demo, PDF and SATR-MemberB.zip
```

[Progress tracker](docs/MEMBER_B_PROGRESS.md) · [Functional audit](docs/FUNCTIONAL_AUDIT.md)
· [C4 matrix](docs/C4_REQUIREMENTS.md) · [AI integration](docs/AI_INTEGRATION.md)
· [Security evidence](docs/SECURITY_VERIFICATION.md) · [Business model and SWOT](docs/BUSINESS_MODEL.md)
· [Market research](docs/MARKET_RESEARCH.md) · [Legal report](docs/LEGAL_COMPLIANCE.md)
· [Brand guide](docs/BRAND_GUIDELINES.md) · [Demo and jury Q&A](docs/DEMO.md).

Current local presentation: [Nexus pitch](public/nexus-pitch.html),
[PDF](public/Satr-Nexus-Pitch.pdf), [backup screenshot walkthrough](public/demo-nexus.webm).
The old pitch remains historical. Current execution evidence is
[product-integration.json](evaluation/product-integration.json); measured product
task results are [product-measurements.json](evaluation/product-measurements.json),
not AI accuracy. The official guide is now reconciled in the matrix; native Guard checks, complete legacy
localization and institutional/legal acceptance remain open. No deployment made.

## SATR V2 · local preview

Open **[public/Satr.html](public/Satr.html)** or **Satr.html** in the smaller
C4 ZIP. Use fictional data only. [Start here](docs/V2.md) for the workflow,
policies, Guard setup and validation checklist. [Local API](gateway/README.md)
· [model setup](MODEL_CARD.md). Run `py tools/local_api.py demo` from source.

Advanced is now the default. The scores below are historical C4 baseline
results. No general accuracy estimate has been measured for V2. The remaining
sections preserve earlier project history and may describe older behavior.

**Protecting banking documents before AI use**

## Local engineering increment · 14 December 2026

This working branch adds review-bound Guard approvals, cancellation during file
scanning, a separate **Task fields only** export, dataset validation and reproducible
evaluation. The broader test results expose substantial misses: balanced TP 203,
FP 118, FN 426 on 629 labelled mentions. The older demo metrics below remain valid
only for their original 18 cases. **Banking release is blocked.**

Read [MODEL_CARD.md](MODEL_CARD.md), [DATASET_CARD.md](DATASET_CARD.md),
[SECURITY.md](SECURITY.md) and the [release gates](docs/RELEASE_CHECKLIST.md).
The new structured export permits only known fields for a selected purpose and
requires separate review. It is a local cooperative feature, not authenticated DLP.
Example: `Opération: virement; montant: 104000 DZD; durée: 36 mois.`

On Windows, from this repository:

```powershell
py tools/bootstrap_browser.py  # pinned JavaScript test library only; no runtime install
py tools/verify_all.py         # builds and checks using existing Node or signed VS Code
py -m http.server 3000 --bind 127.0.0.1 --directory public
```

Open http://localhost:3000. The browser suite uses the installed Chrome by default;
set `CHROMIUM` for another existing compatible executable, and `SATR_NODE` for Node.
No test in `verify_all.py` reads or changes the host clipboard. The original Python
Playwright smoke/security tests remain available but need their Python dependency.
`tools/browser_test.cjs` exercises corresponding local browser flows without that
dependency. For a benchmark rerun use Node on `tools/evaluate.cjs`; do not tune from
test/challenge scores. Full command outputs are in `evaluation/test-evidence.json`.

[Open Satr](https://satr-c4-ffmly.vercel.app/) · [Animated presentation](https://satr-c4-ffmly.vercel.app/pitch.html) · [Watch the MP4](https://satr-c4-ffmly.vercel.app/Satr.mp4) · [PDF slides](https://satr-c4-ffmly.vercel.app/Satr-Pitch.pdf) · [Offline ZIP](https://satr-c4-ffmly.vercel.app/Satr-C4.zip)

**Continuing the project?** Read [HANDOFF.md](HANDOFF.md) for a ready-to-use AI prompt, tested behavior, open issues and release instructions. Start from the [full source](https://github.com/ffmly/satr-c4/archive/refs/heads/main.zip) for development. The offline ZIP is for demonstrations.

A customer reports a delayed transfer. A support agent wants help drafting a reply. The amount and date help describe the delay, but the customer's name, email and bank details can travel with them in a single paste.

Satr is a browser-based prototype for **BankTech AI & Deep Tech Hackathon 2026, Challenge 4**. It finds sensitive information in French and Arabic banking text, replaces it with consistent tokens, and shows what the masking changed. A reviewer chooses what to export. Satr does not send the text to an AI service.

> **Use fictional documents only.** Pseudonymization can leave identifying context. The detector misses some names, and the security features have not undergone an independent audit.

![Satr comparing a fictional French transfer request with its protected version](docs/workspace.png)

[Quick start](#quick-start) · [Satr Guard](#satr-guard) · [Detection](#how-detection-works) · [Results](#evaluation) · [Security](#secure-handoff) · [Quality](#quality-checks) · [Development](#development) · [Demo](#presenting-satr)

## Quick start

Open the [live workspace](https://satr-c4-ffmly.vercel.app/) in a current browser. No account, API key or installation is needed. For an offline demo, extract the [ZIP](https://satr-c4-ffmly.vercel.app/Satr-C4.zip) and open `Satr.html`. If the browser restricts local files, use the local server described under [Development](#development).

1. Start with **Transfer dispute · FR**. Compare the highlighted original with the protected text. Two mentions of the same customer receive the same token.
2. Choose **Paste or upload** to try the [fictional Word sample](https://satr-c4-ffmly.vercel.app/sample.docx). Review the extracted text before selecting **Protect document**.
3. Switch between **Balanced**, **Strict** and **Rules only**. Check whether the operation and first DZD amount survive. The local comparison does not evaluate a generated AI response.
4. Click a highlight to inspect the reason. **Keep visible** restores one occurrence. To hide a missed value, select it on the left and click **Mask selection**. This also masks matching, non-overlapping occurrences. Check both panels after each correction.
5. Use **Undo** or **Reset corrections** as needed. Changing modes clears visibility exceptions and undo history. Editing or replacing the document clears corrections.
6. Choose an output below. Use **Clear** to reset the workspace and session chain when finished.

| Output | Contents | Handling |
| --- | --- | --- |
| Copy or Export | Current protected text, including anything left visible | Plain text. Check it before sharing. |
| Review report | JSON with method, counts and operation/amount outcomes | Omits document text, filenames, values and token mappings. |
| Security → Encrypt & download | Protected text and session chain in a `.satr` file | Requires a passphrase to open. |
| Save hash | Latest displayed block hash | Keep a trusted copy separately from the package. |

### Input limits

- **Pasted text** supports up to 12,000 JavaScript UTF-16 code units. Original characters and offsets are preserved. The structured export rejects selected invisible formatting controls; cooperative text review may miss obfuscated identifiers.
- **TXT** accepts UTF-8 files up to 48 KB, subject to the same text limit.
- **DOCX** accepts up to 5 MB, 2 MB per selected XML part and 4 MB across parsed parts. Body, headers, footers, notes and comments are extracted; ZIP bounds/CRC, DTD/entity/active-part checks apply. Tracked changes and embedded objects are rejected. Images and original layout are not reproduced.
- **PDF** text extraction accepts up to 5 MB and 40 pages in an offline worker with an 8-second deadline. Textless pages and encrypted files are rejected. Complex layout, font mappings and reading order require review. No OCR. Exports: approved TXT, JSON or freshly regenerated DOCX; no PDF export.

## Satr Guard

[Install both clients](https://satr-c4-ffmly.vercel.app/guard.html) · [Release and checksums](https://github.com/ffmly/satr-c4/releases/tag/guard-v1.0.0) · [Installation guide in English and Arabic](https://github.com/ffmly/satr-c4/blob/main/guard/README.md)

After installation, both clients use the shared detector locally even when the website is unavailable.

| Where | What happens | What needs approval |
| --- | --- | --- |
| Windows desktop | Checks clipboard text about every 600 ms while open or minimized | Review the masked text, then approve replacement. Dismiss keeps the original. Monitoring continues either way. Close to quit. |
| Chrome or Edge, detected paste | Pauses the paste and shows an editable preview | Paste the reviewed version, save TXT or cancel. |
| Supported chat file input | Pauses one TXT or DOCX selection | First allow local scanning. Then review and approve attaching a separate TXT file. Cancel at either stage. |

The extension targets Claude, ChatGPT, Gemini, Copilot, DeepSeek and Perplexity. The desktop app cannot block uploads in other apps. Custom controls may bypass browser interception. For stronger separation, use the desktop editor to prepare a TXT before opening the chat. Use fictional examples only.

**Validation status.** Clipboard approval and dismissal were tested on Linux with Electron. The unsigned Windows x64 package still needs a native test. Chrome for Testing passed simulated chat checks. Live chat sites and Edge need separate verification.

## How detection works

For a fictional input such as `Mme Inès Mansouri signale un virement de 48 500 DZD.`, Balanced mode produces `Mme [PERSON_1] signale un virement de 48 500 DZD.` The amount is still visible. Whether that is appropriate depends on the task.

```mermaid
flowchart LR
  A[Paste or import] --> B[Normalize digits]
  B --> C[Patterns and checksum checks]
  B --> D[Local name classifier]
  C --> E[Resolve spans and assign tokens]
  D --> E
  E --> F[Human review]
  F --> G[Protected text]
  F --> H[Aggregate report]
  F --> I[Encrypted package]
```

### Algorithms

- **Structured data.** Regular expressions use labels, separators, prefixes and digit lengths for Algerian mobile numbers, email, RIB/RIP, CCP, NIF, NIN, accounts, cards, labelled addresses and birth dates. Arabic and Persian digits are normalized for matching. Long unmatched numbers can be masked as a precaution.
- **Card checks.** The Luhn algorithm supplies a checksum signal. Invalid-looking numbers may still be masked. A passing checksum cannot establish that a card is genuine.
- **Names.** A small logistic regression classifier trains locally on 168 generated phrases over 32 passes. It scores adjacent word pairs using titles, nearby verbs, script, capitalization and synthetic name lists. The decision threshold is 0.49. Unfamiliar names, longer names and ambiguous phrases remain difficult.
- **Token assignment.** The engine resolves overlapping spans, normalizes values by type and numbers each distinct value within a scan. For example, `+213 555 01 02 03` and `0555.01.02.03` can share `[PHONE_1]`. Existing token strings are skipped to avoid collisions. The temporary lookup table stays out of exported text and reports.

| Mode | What it does | Main trade-off |
| --- | --- | --- |
| Rules only | Uses structured patterns and heuristics | Skips the name model. |
| Balanced | Adds the name classifier and repeated-name matching | Can miss names and leave contextual clues. |
| Strict | Adds broad numeric masking | Can remove amounts, dates and other useful details. |

## Evaluation

Open **Benchmark** to rerun the comparison, inspect results by entity type and load individual errors into the workspace. Measurements use the automatic predictions before manual correction.

| Method | Correct | Extra | Missed | Precision | Recall | Utility |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | — | — | — | — | — | 36/36 |
| Rules only | 23 | 1 | 7 | 95.8% | 76.7% | 36/36 |
| Balanced | 28 | 1 | 2 | 96.6% | 93.3% | 36/36 |
| Strict | 28 | 23 | 2 | 54.9% | 93.3% | 18/36 |

**Detection.** The 18 synthetic cases contain 30 labelled mentions. Both span boundaries and type must match. Micro-precision divides correct predictions by all predictions. Micro-recall divides correct predictions by all labels. Balanced mode missed two names and unnecessarily masked one internal reference.

**Utility.** The same keyword and currency extractor runs on each original and protected document. It earns one point for the correct operation (transfer, deposit or withdrawal) and one for the correct amount. Strict mode removed all 18 amounts. A perfect score on these two fields says nothing about the accuracy of a full AI-generated reply.

**Data provenance.** Version 1, 13 December 2026. All people, identifiers, transactions and labels are AI-assisted fictional examples created for this project. The synthetic fixtures are available under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The participant guide provided the challenge scope. No bank records, external training corpus or pretrained weights were used. Training phrases and evaluation cases share some vocabulary. This small development set cannot establish real-world accuracy. See [fixtures.json](fixtures.json) for source text, gold spans, intent and amount. Offsets are zero-based with an exclusive end.

## Secure handoff

### Send and verify a fictional document

1. Open **Security** after reviewing the protected document. Check the confirmation box and enter a unique, high-entropy passphrase of at least 14 characters twice.
2. Select **Encrypt & download**. Save the block hash separately. Share the passphrase through a secure channel and provide the hash through an independently trusted channel.
3. Under **Verify & open**, choose the `.satr` file, enter the passphrase and paste the trusted hash. Select **Check integrity & decrypt**.
4. To demonstrate substitution detection, change one digit of the trusted hash and re-enter the passphrase. Verification should fail with the decrypted text hidden.

There is no password recovery service. Someone holding the file can attempt offline password guesses. Plain TXT exports and clipboard contents remain unencrypted.

### Cryptography and blockchain-inspired verification

| Mechanism | Implementation | Purpose |
| --- | --- | --- |
| Key derivation | PBKDF2-HMAC-SHA-256, 600,000 iterations, fresh 16-byte salt | Derives an encryption key from the passphrase. |
| Authenticated encryption | AES-256-GCM, fresh 12-byte IV, 128-bit tag, `SATR2` additional data | Protects the payload and detects incorrect keys or changed ciphertext. |
| Local hash chain | SHA-256, previous hash, block index, random salt, salted text commitment and nonce | Links successive seals in one session. |
| Lightweight proof of work | Two leading zero hexadecimal digits on each block hash | Demonstrates verifiable work at deliberately low cost. |
| Trusted reference | Optional comparison of the final hash against a separate copy | Helps detect substitution or rollback to an older valid package. |

The outer format is `SATR2.salt.iv.ciphertextWithTag` with hexadecimal binary fields. The encrypted JSON contains the current protected text and up to 128 linked blocks. Verification recomputes each link and checks the latest text commitment. Earlier blocks retain salted commitments, which can allow guesses about low-entropy text after decryption.

**Trust boundary.** Satr uses a single browser session. There is no public blockchain, distributed consensus, verified sender identity or independent timestamp. A passphrase holder can rebuild the chain. Without an independently trusted last hash, a different valid package can pass verification.

### Browser protections

- The application processes documents in memory. It has no document upload service, database, analytics or application logging of original values. Loading a hosted page still involves normal web requests.
- The hosted Content Security Policy pins scripts by hash, blocks outbound script connections and denies framing. Vercel also sends no-store, no-referrer, MIME-sniffing and permissions restrictions.
- A ten-minute idle timer resets the workspace and local chain on a best-effort basis. Hiding the tab clears passphrase fields and the decrypted preview. Browser timers can be delayed.
- Clear does not erase downloads, clipboard history, screenshots or device memory securely. Malicious extensions, compromised devices and a compromised hosting account remain outside the protection model.

## Quality checks

**Security → Run six checks** runs local tests organized using four characteristics of the [ISO/IEC 25010:2023 product quality model](https://www.iso.org/standard/78176.html).

| Quality characteristic | Project-defined checks |
| --- | --- |
| Functional suitability | Repeated values share a token. Balanced mode preserves 36 utility points. |
| Reliability | A malformed Word upload is rejected. |
| Interaction capability | A masking correction can be reversed. |
| Security | Modified ciphertext and a broken chain are each rejected. |

These checks are project-defined. Satr has no ISO certification, formal compliance assessment or regulatory approval.

## Development

### Run locally

The repository includes the generated static site. Python 3 is enough to serve it.

```sh
git clone https://github.com/ffmly/satr-c4.git
cd satr-c4
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

Open [localhost:3000](http://localhost:3000/). Use HTTPS or localhost for Web Crypto. DOCX decompression requires a browser with raw DEFLATE support.

### Repository map

| Path | Responsibility |
| --- | --- |
| [src/ui](src/ui), [src/app.js](src/app.js) | Workspace layout, navigation, input, review actions and benchmark display |
| [src/import.js](src/import.js) | Local TXT decoding and DOCX extraction |
| [src/engine.js](src/engine.js) | Features, logistic regression, structured rules, Luhn and tokenization |
| [src/data.js](src/data.js), [src/checks.js](src/checks.js) | Synthetic examples, evaluation logic and assertions |
| [src/review.js](src/review.js) | Undo history, field comparison and JSON export |
| [src/vault.html](src/vault.html), [src/vault.css](src/vault.css), [src/vault.js](src/vault.js) | Encryption, chain verification, idle reset and quality checks |
| [build.py](build.py), [vercel.json](vercel.json) | Static packaging, script hashes, deployment directory and security headers |
| [guard/](https://github.com/ffmly/satr-c4/tree/main/guard) | Shared client UI, desktop, extension, tests and packaging |
| [tools/render_pitch.py](https://github.com/ffmly/satr-c4/blob/main/tools/render_pitch.py) | Renders the browser pitch as PDF and MP4 |
| [public/](public/) | Deployable app, demo document, download page, ZIP and presentation assets |
| [verify.js](verify.js), [smoke.py](smoke.py), [security_test.py](security_test.py) | Node regression checks and Chromium workflows |

### Rebuild and test

Edit the files in `src/` for the app. Direct edits to `public/index.html`, `public/Satr.html` and `verify.js` are overwritten. Use Python 3 and Node.js 20 or later from the repository root.

```sh
python3 build.py
node verify.js
```

After changing evaluation examples, run `node verify.js --fixtures` and rebuild so the JSON and ZIP match. Review any changed scores before updating the assertions and presentation.

For browser tests on Linux or macOS, install Playwright in an isolated environment. If Chromium already exists at `/usr/bin/chromium`, the scripts use it by default. Otherwise use the Playwright browser as shown.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
export CHROMIUM="$(python3 -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')"
python3 smoke.py
python3 security_test.py
```

The smoke suite covers sample exports, corrections, mobile width, malformed and bilingual Word files, and report contents. The security suite checks a two-block round trip, bad passphrase, modified ciphertext, wrong trusted hash, broken chain and workspace reset.

### GitHub and Vercel

Vercel serves `public/` from the connected GitHub repository. Pushes to `main` trigger production deployment. Run the build locally and commit generated changes with the sources. The build refreshes the ZIP, embedded download and CSP hashes. README changes affect all three because the ZIP includes this guide. Check the live workspace, pitch and downloaded ZIP after deployment.

Run `python3 guard/build.py` to rebuild the extension ZIP and local desktop files after detector changes. The Windows ZIP is produced separately by a versioned Guard release. See HANDOFF.md for client testing and publication steps.

The interactive presentation lives in `public/pitch.html`. The PDF and MP4 are separate exports. After editing slides, run `python3 build.py`, `python3 tools/render_pitch.py`, then `python3 build.py` again. Rendering requires Chromium, Python Playwright and FFmpeg. The ZIP includes the animated HTML and PDF. The MP4 is available separately to keep the offline bundle small.

## Presenting Satr

**Speaker 1, slides 1–9.** Open the fictional transfer dispute. Explain why a support agent needs the amount but can omit the name. Compare Balanced and Strict. In Benchmark, open the missed French name and manually mask it. Show the difference between a clipboard alert and a two-stage attachment review.

**Speaker 2, slides 10–17.** Explain the two missed names and the 36-point utility test. Open Security, run the six checks, and demonstrate an incorrect trusted hash. Finish with the limits of the local chain and the need for an independent bilingual evaluation.

The [interactive pitch](https://satr-c4-ffmly.vercel.app/pitch.html) advances automatically unless reduced motion is enabled. Select **Play animations** to opt in. Use **Pause**, **Replay slide**, arrows or swipes to control the pace. Press **F** for full screen and **N** for notes. Notes appear on the projected screen. The [silent 3:07 video](https://satr-c4-ffmly.vercel.app/Satr.mp4) shows the animation independently of browser settings. The PDF is static.

## Before a bank pilot

Evaluate unseen names and layouts with independently labelled bilingual data. Measure re-identification risk from remaining context, audit the code and deployment, and agree on key management, identity verification, data retention and incident response with the bank. Until then, keep demonstrations synthetic.

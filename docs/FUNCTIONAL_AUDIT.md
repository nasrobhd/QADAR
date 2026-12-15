# Functional audit, Member B

> Final 14 December update: the supplied official guide is now reconciled in
> [C4_REQUIREMENTS.md](C4_REQUIREMENTS.md). PDF/text extraction, expanded DOCX,
> fresh protected exports and updated security evidence are in
> [SECURITY_VERIFICATION.md](SECURITY_VERIFICATION.md). Older status rows below
> are retained as history and are superseded by those current reports.

Audit date: 14 December 2026. Working tree started on
`feature/satr-v2-consent-evidence`, base commit
`2431b3aab1330c15aeaeb863b51bdd72a6f670dc`, with substantial uncommitted V2 work.
Existing changes were preserved. No push, deploy, release or external forwarding.

## Observed baseline

`py tools/verify_all.py` completed before the updated Member B mission. Its
14 command results are in `evaluation/v2-integration.json`. The app then launched
on loopback and in isolated Chrome automation using synthetic data. Browser-host
CUA access was unavailable; the existing repository Playwright tooling supplied
actual browser execution and screenshots instead. No host clipboard access.

| Area | Before increment | Current implementation / verification | Remaining limitation |
|---|---|---|---|
| Paste, TXT, JSON, DOCX body | Implemented | Existing import and browser tests pass | No PDF/OCR; Word headers, footers and images omitted |
| Existing shared detection | Implemented with known accuracy gaps | Reused without edits; legacy regression retained | Independent model assessment belongs to Member A |
| Side-by-side review, manual masks, undo | Implemented | Existing browser checks preserved | Reviewer can still miss contextual identifiers |
| Policy packs and task export | Implemented | Existing policy/protection regression suites preserved | Roles in web UI are simulated |
| Vault and restoration | Implemented | Roundtrip, tamper, scope and clear tests preserved | Endpoint compromise, downloads and clipboard history remain outside scope |
| Guard desktop / extension / API | Implemented locally | Fake clipboard, DOM mocks and authenticated API checks pass | Installed MV3, live sites and native Windows clipboard remain unverified |
| Local financial computation | Missing | `src/nexus.js`; exact minor units, period and currency tests | Manually reconciled worksheet; no lending decision |
| Optimizer / integrity | Missing | Five candidates, mandatory schema, equality and arithmetic gates | Restricted tasks and heuristic disclosure ordering |
| Adaptive product policy | Partial existing packs | Purpose/type/role/recipient/destination checks in Nexus | No institution identity or policy administration |
| Privacy Passport | Missing | Metadata, review state and protected-output fingerprint tests | Unsigned local evidence, not a full institutional register |
| Multilingual product flow | English with some bilingual labels | Nexus/Trust AR/FR/EN; main C4 actions translated; RTL/mobile test | Legacy narrative/diagnostic localization and linguistic review remain |
| Lab product measurements | Legacy detector benchmark only | Actual current-run candidate utility and latency | Broader task study and Member A results importer pending |
| Business / legal / brand materials | Historical C4 narrative | Research-backed documents and local product presentation | No customer discovery, formal legal assessment or certification |

## Confirmed product bugs repaired

The added navigation initially called vault reset after the legacy Security handler,
which re-enabled the seal button for blocked content. Existing browser regression
failed at the exact blocked-secret assertion. Restricting that reset to navigation
away from the vault restored the invariant; the unchanged regression then passed.

The workspace lacked a product-level exception boundary around detection. The
new boundary clears protected outputs and disables export controls when detection
throws, and clears restoration/Nexus state. A browser regression injects a synthetic
runtime failure and checks copy, export, policy preview and sealing stay blocked.

Financially ambiguous values are rejected rather than guessed: grouped numbers,
extra decimal places, mixed currencies, unsupported periods, invalid dates and
identifier-like complaint amounts. The review explicitly states that expenses
exclude debt to avoid double counting.

## C4 guide status

The official participant guide was not present in the current project or supplied
attachment. Targeted public search did not establish an authoritative accessible
copy. The [C4 matrix](C4_REQUIREMENTS.md) maps the requirements supplied in the
mission to observed evidence, and leaves guide-specific acceptance **unverified**.
Earlier handoff text asserting a separate consultation is historical, not a new
verification by this increment.

## Reproduce and inspect

Run `py tools/verify_product.py`. The current receipt is
`evaluation/product-integration.json`. New product tests are independent of Member
A’s accuracy evaluation; no training or dataset modification occurs. Screenshots
in `docs/product-evidence/` are genuine checked application output. The runner
hashes Member A’s data/model/recognizer files and verifies they remain unchanged
during the check. See [Security Verification](SECURITY_VERIFICATION.md) for scope.

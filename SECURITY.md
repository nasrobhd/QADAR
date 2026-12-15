# Security status

## Final C4 local verification · 14 December 2026

Current evidence is `evaluation/final-verification.json` and
`docs/SECURITY_VERIFICATION.md`. No anonymity, certification or production claim.
The guide is reconciled; known detection misses and independent-review gates remain.

PDF uses vendored PDF.js 6.5.438 in a disposable worker with no network, eval,
rendering, action execution or attachment processing. Limits: 5 MB, 40 text pages,
20,000 text items, 12,000 UTF-16 units, hard worker termination after 8 seconds.
Encrypted/textless PDFs fail closed. Reading order, hidden/visible text layers,
forms, image content and font encoding may differ from the visual document; the
extracted preview is authoritative for protection. No OCR or regenerated PDF.
Browser worker memory has no configurable hard heap cap; file/time limits reduce,
but do not eliminate, resource exhaustion risk.

DOCX validates directory/local headers, supported compression, ZIP names, expansion,
CRC and XML. It rejects macros/active or embedded parts, DTD/entities, altChunk,
tracked revisions and malformed selected XML. Body, headers/footers, notes and
comments are included. Limits: 2 MB per parsed XML, 4 MB parsed total, 30 MB declared
archive expansion, 2,000 entries and compression-ratio checks. Synchronous DOMParser
is still bounded by input size rather than preemptible; no fuzz-audit claim.

TXT/JSON/DOCX exports are rebuilt from approved text with fixed filenames. DOCX
has only content types, internal package relationship and body XML: no source
properties, thumbnails, revisions or attachments. Original files are never edited.
Workspace format changes invalidate consent; Workspace, policy and task approvals
expire after five minutes and revoke on relevant revision/visibility changes.
Mandatory policy restrictions remain in force. Exported prose may still contain
undetected personal data: the new Advanced utility fixtures include one missed
PERSON mention. Passing residual checks is not absence-of-identification evidence.

Guard supports TXT/JSON/DOCX, with abortable reads and stale-result rejection;
PDF remains blocked in Guard and supported in offline Workspace only. Native
clipboard and installed MV3 behavior remain unverified. API auth, role/origin/
body limits and metadata-only audit logging were checked on loopback. The browser
makes no document network requests; the explicit local API necessarily receives
original text over authenticated loopback, never forwards it.

No credential-signature findings in the final local worktree/reachable Git scan.
This is a limited signature scan, not exhaustive secret discovery. Direct OSV
queries returned zero advisories for the three declared npm packages; transitive
runtime audit remains incomplete. JS memory, OS clipboard history, downloads,
third-party extensions and compromised endpoints remain outside erasure guarantees.

## V2 boundaries

Use fictional inputs only. Review [the API boundary](gateway/README.md).
There is no database or forwarding. Browser roles are demonstrative. In-process
five-minute token maps are separate from SATR2 files. JavaScript garbage
collection cannot guarantee erasure. OS history and screenshots may retain
data. The native IPC check rechecks edited text and compares pending clipboard
fingerprints immediately before replacement. OS writes are not atomic.

TXT and JSON are limited to 48,000 bytes. See the current parser limits above.
The SBOM contains source, PDF.js, the optional model and declared tools; transitive
runtime inventory and an independent cryptographic audit remain incomplete.

## Latest Member B local controls

The local product build adds progressive required-field review for Nexus,
repeated-export cumulative disclosure acknowledgement and a metadata-only
Mosaic Shield ledger. The ledger records export counts, field names, purpose
and recipient only. It must not be interpreted as evidence of no residual
identification risk, cross-tab tracking or protection of clipboard/device data.
Document changes preserve the ledger and revoke an affected approval; Workspace
Clear and session reset clear it.

The structured field runtime remains local and cooperative: it blocks missing
fields and unauthorized contexts, but has no institutional identity, enterprise
authorization, provider-side negotiation or external forwarding. Aggregate Lab
imports are size-bounded and retain no document-level records.

Latest local evidence passed product/integration, protection, policy, contracts,
consent, gateway, browser and package checks. Ten completion-core checks and
completion browser scenarios also passed in the installed Chrome test environment.
Native Windows, MV3 in Chrome/Edge, live sites and independent model/adversarial
evaluation remain unverified.

## Earlier review notes

Fictional-data development prototype; **not a banking release candidate**.
Do not submit customer data, real identifiers, credentials or secrets to issue
reports. Give a minimal synthetic reproduction, affected revision and expected
behavior. Use a private maintainer channel for exploitable issues; this repository
does not establish a staffed disclosure SLA or a certification.

Current implemented boundaries: offline processing, no inference service, bounded
text/body intake, narrow Electron IPC, review-bound approvals, two-stage supported
attachment consent, CSP script hashes, and a separate structured task-field export.
The existing SATR2 AES-GCM/PBKDF2 format is preserved and browser round-trip/tamper
tests pass. The legacy proof-of-work and SHA-256 chain remain only in the optional
demo encryption path; they do not authenticate a sender or implement enterprise
audit. Ordinary protection and structured export do not use proof-of-work.

Known release blockers:

- Broad detector misses (test balanced FN 426/629); independent multilingual labels
  and official Algerian identifier specifications not yet verified.
- Native Electron 45.7.0, installed MV3 extension, Edge and real sites unverified.
  Mock tests never use the host clipboard.
- Parser fuzzing, independent review and hard heap isolation remain open. The current
  macro/active-part, MIME, expansion, CRC and cancellation checks are described above.
- Existing UI constant-template HTML sinks and inline styles need additional audit;
  no `unsafe-inline`/`unsafe-eval` script permission is introduced. Style CSP still
  permits inline CSS. HSTS remains a deployment review item; no production change.
- Electron transitive lock/SBOM and full dependency audit, Semgrep/CodeQL, independent
  security review, signed Windows release and SLSA provenance remain pending.
  Direct OSV queries for declared Electron 45.7.0 and test-only Playwright core
  1.58.2 returned no advisories; this is not a transitive audit or a safety guarantee.
- No institutional authentication, enterprise authorization, database, forwarding,
  restoration or centrally anchored audit. The local role is not verified identity.

See [threat register](docs/THREAT_MODEL.md), [privacy flow](docs/ARCHITECTURE.md),
[control matrix](docs/CONTROL_MATRIX.md) and [release checklist](docs/RELEASE_CHECKLIST.md).
No real bank pilot before independent security and applicable legal review.

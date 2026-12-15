# ADR 002 — fail-closed structured export and honest evaluation

Status: accepted, 2026-12-14, before implementation.

Detection is not an authorization decision. Keep the cooperative text review mode
for the C4 demo. Add an explicit structured-export profile: fixed analyst role,
known purpose, local TXT destination, versioned policy, deny precedence, exact
field allowlist and no free-text passthrough. Export only locally extracted task
fields. Unknown roles/purposes/destinations and ambiguous extraction block export.
This deliberately loses prose; do not market it as an enterprise DLP gateway.
Never send anything upstream. The UI profile and local role are cooperative, not
authenticated enforcement. Presidio, a server, restoration and database remain
deferred until detection and independent review gates pass.

Actions have a shared deterministic contract: ALLOW a known task field, TOKENIZE
a detector span, REDACT a denied span, GENERALIZE a numeric field, BLOCK a request,
LOCAL_ONLY deny export. Mandatory denies override allows. Post-correction export
recomputes policy and residual checks; reviewer exceptions cannot override denies.
Free-text policy transformation remains a library experiment, not an export path.

Import the supplied datasets byte-for-byte, validate hashes/counts/IDs/labels,
code-point and UTF-16 spans, nonoverlap and duplicate/template overlap. Do not
regenerate supplied fixtures or train/tune using test/challenge. Benchmark the
unchanged rules, classifier+rules and strict modes; exact label/span, per type and
language, latency and operation/amount/duration utility. Unavailable NER models
get 'not run', not fabricated scores. Record detector source hash.

A separately written fictional review set can be frozen now, but the same agent
is not an independent annotator. Call it an unreviewed candidate, not a validated
blind benchmark. Human review and identifier-format source verification remain
release blockers. No external corpus is imported.

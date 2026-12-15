# STRIDE / LINDDUN register

> Final 14 December update: the supplied official guide is now reconciled in
> [C4_REQUIREMENTS.md](C4_REQUIREMENTS.md). PDF/text extraction, expanded DOCX,
> fresh protected exports and updated security evidence are in
> [SECURITY_VERIFICATION.md](SECURITY_VERIFICATION.md). Older status rows below
> are retained as history and are superseded by those current reports.

Development threat assessment, 2026-12-14. Owners are responsible roles, not
assigned people. Impact/likelihood are qualitative hypotheses, not measured rates.
S/T/R/I/D/E = spoofing/tampering/repudiation/information disclosure/denial/elevation.
LINDDUN categories are written out to avoid ambiguous abbreviations.

| Asset / adversary / scenario | STRIDE; LINDDUN | Impact / likelihood | Control and evidence | Residual risk / owner |
|---|---|---|---|---|
| Raw document; compromised host or extension reads memory | I/E; disclosure, identifiability | Critical / plausible | No persistence or remote inference; local memory scope | Endpoint compromise excluded, JS zeroization impossible / platform security |
| New clipboard; delayed old approval overwrites it | T; unawareness | High / demonstrated | Main-process reviewed ID, synchronous compare/write; 7 fake-clipboard tests | OS race remains; no atomic CAS / desktop owner |
| Raw attachment; second selection or scan cancellation attaches old result | T/I; unawareness, non-compliance | High / demonstrated cancellation defect | Serial invalidation, cancellable scan dialog; browser mock regressions | Custom/detached pickers and page event capture can bypass / extension owner |
| Raw document; insider uses cooperative text export to bypass policy | E/I; non-compliance | High / plausible | Structured export has separate explicit scope; no authenticated enforcement claim | Insider can use other apps; enterprise gate blocked / product security |
| Identity mapping; attacker steals reversible mapping | I; linkability, identifiability | High / plausible | Per-scan memory only, no export or restoration API | Memory compromise and repeated values in same document / privacy owner |
| Protected data; recipient links amount/context to a person | I; linkability, identifiability, detectability | High / plausible | Structured field minimization, amount bands for analytics | Protected output can still be personal; no re-identification study / privacy owner |
| Policy; document contains instructions to reveal original | T/E; disclosure | High / plausible | Deterministic extraction and closed schema; policy injection regression | Semantic numeric deception remains possible / policy owner |
| Source/runtime; malicious dependency or hosted update | T/E; disclosure | Critical / plausible | Pinned JS test tool integrity; CSP; source SBOM | Electron lock, signed release and provenance incomplete / release owner |
| Process; malformed XML/ZIP bomb or huge text | D/I; disclosure | High / plausible | Existing size, entry, decompressed body and CRC limits; malformed DOCX smoke | Complete macro/package allowlist, fuzzing, parser timeout still pending / intake owner |
| HTML view; attacker supplies script markup | T/E; disclosure | High / plausible | User text via textContent; browser XSS check | Existing constant-template innerHTML still needs full sink review / web owner |
| Local audit chain; passphrase holder rewrites or rolls back package | T/R; non-repudiation | High / plausible | SATR2 GCM, trusted hash comparison, chain/ciphertext tests | No sender identity or independently anchored enterprise audit / crypto owner |
| Gateway; attacker uses URL to reach metadata/private IP | I/E; disclosure | Critical / not present | No gateway or forwarding API implemented | Future exact-host allowlist, redirects/IP/DNS validation required / gateway owner |
| Tenant records; reused pooled connection crosses tenants | E/I; linkability | Critical / not present | No database or tenants in MVP | Future FORCE RLS and pool reset tests required / enterprise owner |
| Session; attacker replays expired approval or restored token | T/E; disclosure | High / plausible | Single-use current proposal ID; replay regression; restoration absent | No enterprise session binding yet / identity owner |
| Release claims; misleading synthetic scores hide misses | R; unawareness, non-compliance | High / demonstrated | Frozen detector hash, counts, exact-span metrics, template overlap disclosure | Independent annotation and blind holdout missing / ML owner |

Release is blocked for banking use. A passing mock test is not evidence for native
Windows Electron, an MV3 isolated world or live Chrome/Edge chat integrations.

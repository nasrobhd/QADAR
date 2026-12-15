# Scoped control-to-test mapping

Sources consulted 2026-12-14. This is an implementation cross-reference, not
certification, an exhaustive ASVS L2 assessment or a banking L3 claim.

| Version and requirement | Local evidence | Gap / status |
|---|---|---|
| ASVS v5.0.0-1.1.1 | Length-preserving digit normalization; code-point/UTF-16 validation and `contracts_test.cjs` | Full canonicalization/ambiguity strategy per identifier pending |
| ASVS v5.0.0-1.2.1 | textContent for document and policy output; browser markup test | Full legacy rendering-sink audit pending |
| ASVS v5.0.0-1.3.2 | No production eval; local classifier and deterministic policy | Test VM evaluates repository source only |
| AISVS v1.0-C1.1.2 | DATASET_CARD, MODEL_CARD, manifests, candidate provenance | Independent annotator and complete license review pending |
| AISVS v1.0-C1.1.3 / C1.1.4 / C1.2.2 | Hash checks over exact dataset bytes and frozen candidate | Local manifests are not independently signed trust anchors |
| AISVS v1.0-C2.1.2 | Reject unsupported controls in Guard/structured profile; strict context schema | Cooperative free text remains broader and can miss obfuscation |
| AISVS v1.0-C2.1.4 | 12,000 UTF-16 limit, rejection instead of truncation | No LLM context window; byte/body limits are a partial analogue |
| OWASP LLM02:2025 | No upstream inference; minimization and measured detection misses | Risk category, not a certification control; residual linkage remains |
| NIST SSDF v1.1 PW.8.2 | Failing consent regressions first; executable tests and evidence JSON | Independent security testing and full SDLC scans pending |
| NIST AI RMF 1.0 MEASURE 2.1 | Source hash, per-label/language metrics, reproducible evaluator | Synthetic-only conditions |
| NIST AI RMF 1.0 MEASURE 2.5 | Explicit low-recall and template-overlap report | Reliability/generalization gate FAILED |
| NIST AI RMF 1.0 MEASURE 2.10 | Data-flow inventory and LINDDUN register | Contextual re-identification experiment pending |

Official sources:

- [ASVS pinned v5.0.0 chapter](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x10-V1-Encoding-and-Sanitization.md).
- [AISVS 1.0 release information](https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/), [data integrity chapter](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C01-Training-Data-Integrity-and-Traceability.md), [input chapter](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C02-Input-Validation.md). The documentation's C-prefixed citation convention is used here; source tables omit the prefix. Branch links may change; pin a commit in a formal assessment.
- [OWASP LLM02:2025](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/).
- [NIST SSDF 1.1 publication](https://csrc.nist.gov/pubs/sp/800/218/final), [official requirements PDF](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf).
- [NIST AI RMF 1.0 core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/).

L3 gaps include authenticated identities, independently anchored audit, hardened
managed endpoints, signed releases, independent penetration testing, model and
dataset governance, and evidence for real deployment conditions. TLS/OIDC/RLS
controls are not claimed for an unimplemented enterprise gateway.

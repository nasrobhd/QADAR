# ADR 003 — dependency and model adoption register

## V2 review

[Presidio](https://github.com/data-privacy-stack/presidio) and
[Arabic PII Pack](https://github.com/Bayanat-Labs/arabic-pii-pack) informed
the separate recognizer and offset contracts. [RedactKit](https://github.com/pras-ops/redactkit),
[Preserve](https://github.com/thirtysix/Preserve) and [LSDF](https://github.com/brntech/lsdf)
document local redaction, reversibility or policy gateways. SATR uses local
review without provider forwarding.

[Portcullis](https://ojs.aaai.org/index.php/AAAI/article/download/32088/34243)
and [Hide and Seek](https://arxiv.org/abs/2309.03057) are gateway and prompt
protection comparisons. [PII-Bench](https://aclanthology.org/2026.acl-long.227/)
motivates task-sensitive disclosure. The [writing utility study](https://aclanthology.org/2025.privatenlp-main.3/)
and [LLM-Redactor](https://arxiv.org/abs/2604.12064) motivate evaluating utility
and privacy separately. Neither study establishes SATR performance.

[Wojood](https://github.com/SinaLab/ArabicNER) covers Arabic nested NER and
[Sitr](https://huggingface.co/datasets/mabahboh/sitr-arabic-pii) is an Arabic
PII dataset listing. None of these projects supplied code, weights or records to
the application. No rights to redistribute their materials are assumed. The
separately provisioned Davlan model and its license are recorded in the
[model card](../../MODEL_CARD.md). The browser uses a project-trained MLP to
avoid shipping a large runtime or downloadable executable model code.

## Historical C4 decisions

Status: test-tool adoption accepted; model adoptions deferred. 2026-12-14.

| Reference | Decision | Evidence / prerequisites |
|---|---|---|
| Existing browser rules/logistic regression | Retain | No new dependency; frozen source benchmark documents weaknesses |
| Playwright core 1.58.2 | Accept for local tests only | Apache-2.0 in registry/package; SHA-512 tarball pinned in browser-tools.lock.json; only JS/resources extracted, install scripts and executable binaries omitted; existing signed Chrome used |
| Electron 45.7.0 | Retain upstream declaration | No installation or native testing; transitive lock, full SBOM, signature and native validation still required |
| Presidio/custom recognizers | Defer adoption | Official project transition indicates Data Privacy Stack ownership and MIT; pin reviewed release, model artifacts and dependencies before isolated local worker |
| Arabic PII Pack | Defer | Pack's Apache-2.0/CC BY 4.0 statements remain leads, not an audit; verify exact commit and Algerian scope |
| CAMeLBERT / Wojood | Defer | Model/dataset/code licenses are separate; provenance and local artifact hashes not reviewed |
| French/multilingual NER; ONNX Runtime/WASM | Defer | No candidate artifacts imported; measure runtime, memory and coverage after a licensed model is selected |
| Sitr / Algerian Darja Corpus / Lahja | Defer | Public corpora may contain personal data; no import without privacy/license review |
| Portcullis / Hide and Seek / privacy-utility paper / PII-Bench / LLM-Redactor / WIDM review | Research only | No code imported or results adopted; bibliographic/version verification pending |
| RedactKit / Preserve / LSDF | Defer | No blind dependency installation or incompatible copying; audit before comparison |
| Rust / Axum / Tokio / rustls / Tauri | Defer | No native rewrite or enterprise gateway; team/runtime tests are prerequisites |
| PostgreSQL / vector DB | Defer | Offline MVP needs no persistence; authorization and tenant isolation gates first |
| Standards and legal references | Scoped review only | CONTROL_MATRIX contains consulted requirement IDs; no legal interpretation, certification or regulatory approval |

Sources inspected for the accepted test tool: [Playwright library documentation](https://playwright.dev/docs/library), pinned registry metadata and downloaded LICENSE.
Presidio ownership/license lead: [official project transition](https://github.com/data-privacy-stack/presidio/blob/main/docs/project_transition.md).
No raw inputs, mappings or fixtures were sent to these services. Package auditing
submits only public package names and versions. npm metadata signatures/provenance
are recorded, not claimed as independently verified signatures.

# Identifier support registry — no official format certification

## Advanced additions

`src/recognizers/banking.js` separates RIP and RIB, captures a labelled CCP
key and adds labelled NIS, RC, passport, CNAS, CASNOS, customer and contract IDs,
IBAN and multilingual identity fields. These signals infer sensitivity from
context and syntax. They do not validate issuance. See the [ARPCE numbering
plan](https://www.arpce.dz/fr/service/num) for telecom context. No complete
number-plan or bank-specific conformance claim is made.

## Historical C4 registry

Current format status is based on inspected local source, not a verified official
Algerian specification. No official checksums/lengths are newly claimed. Invalid
checksum does not imply safe, and sentinels are not valid-format evidence.

| Type | Current implementation | Validation / ambiguity |
|---|---|---|
| RIB / RIP | Shared RIB label, labelled numeric and length heuristics | Official specification unverified; gold labels kept separate for scoring |
| CCP | Labelled numbers | Postal key not fully captured/validated; leading zero and spacing ambiguity |
| NIN / NIF | Labels and length heuristics | Official format/checksum unverified; overlaps with long references |
| NIS / RC | No dedicated recognizer | Unsupported; generic numeric detections are not format support |
| DZ phone | Existing 0[567] and +213 mobile pattern | Number-plan source unverified; sentinels intentionally need not match |
| Card | Numeric length and Luhn signal | Generic checksum only; invalid values may still be sensitive |
| Account | Labelled numeric patterns | Bank-specific formats unverified |
| CNAS / CASNOS / passport | No dedicated recognizer | Unsupported; require source/version and fictional conformance tests |
| IBAN | No dedicated recognizer | Separate international format; no assumption that Algeria uses IBAN |
| Customer / contract ID | No dedicated recognizer | May collide with public reference IDs; policy/context required |
| Secrets / PIN / CVV | Structured-export keyword block | Optional conservative gate, not comprehensive secret detection |
| Name / address / DOB / email / organization | Existing mixed coverage | Names limited to adjacent pairs; ORG policy-dependent; inspect evaluation |

Source version: base commit 2431b3a, unchanged `src/engine.js`, source hash in
`evaluation/benchmark.json`. Examples and provenance: `data/satr-bench-v1`.
Before adding support, record an official source URL/document revision, exact
syntax/checksum, ambiguity, test-only examples and licensing. Do not derive
country rules from synthetic generator values or quietly tune to test/challenge.

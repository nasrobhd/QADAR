# Market and competitor research

Verified research snapshot: 14 December 2026. Facts below are separated from
commercial hypotheses. Vendor statements describe advertised capabilities,
not independently benchmarked results. No competitor was tested with bank data.

## Verified market context

Algeria publishes an official list of licensed banks and financial institutions.
Decision 26-01 dated 4 January 2026 is a concrete starting point for a prospective
account list. It does not establish their AI budgets or willingness to buy SATR.
[JORADP, issue 09/2026, decision and annex](https://www.joradp.dz/FTP/jo-francais/2026/F2026009.pdf).

Bank of Algeria Regulation 24-04 addresses authorization and operation of digital
banks. Its infrastructure and information-security expectations support examining
institutional deployment requirements, but do not approve SATR or establish a
market-size estimate. [Official regulation](https://www.bank-of-algeria.dz/stoodroa/2024/11/REG.24-04.FR_.pdf).

The personal-data and banking-secrecy framework is relevant to the product’s
initial workflows. The specific technical implications and unresolved legal
questions appear in the [Legal and Compliance Report](LEGAL_COMPLIANCE.md).

## Competitor and alternative comparison

| Alternative | Verified capability | Implication for SATR | Unknowns to verify |
|---|---|---|---|
| Microsoft Presidio | Its anonymizer supports transformation operators including replace, mask, redact and encrypt, with reversible operations where appropriate | Detection and masking alone are not sufficient differentiation; Presidio is also a potential component/integration comparator | Accuracy on the institution’s Arabic/French documents, integration effort and deployed performance |
| Skyflow LLM Privacy Vault | Its documented pattern protects sensitive inputs and outputs using a privacy vault | Compare storage and mapping lifecycle with SATR’s ephemeral local demo; do not claim all deployments share the same architecture | Contractual hosting, retention, local deployment options, pricing and integration scope |
| Privacera PAIG | Vendor documentation describes policy-based permissions, prompt/output protection and governance dashboards | SATR should demonstrate task-specific computation and integrity, while acknowledging missing enterprise governance capabilities | Current packaging, contract terms, languages, deployment cost and observed performance |
| Institution’s approved manual preparation | An internal baseline to measure, not an externally verified product claim | SATR must justify training and integration effort with actual workflow results | Current handling time, errors, disclosure rules and approved tools |

Sources: [Presidio anonymizer](https://microsoft.github.io/presidio/anonymizer/),
[Skyflow LLM privacy pattern](https://docs.skyflow.tech/docs/fundamentals/patterns/llm-privacy),
[Privacera PAIG data sheet](https://privacera.com/wp-content/uploads/2024/04/Privacera_PAIG-DataSheet.pdf).
These are capability descriptions. Absence of a feature in these pages is not
evidence that the vendor lacks it. No superiority, cost or accuracy ranking is made.

## Segmentation and entry hypothesis

Start with one bank’s support workflow because operation/amount/currency/date
form a small, reviewable schema. Financing indicators are a second scenario for
demonstrating local computation. Internal reporting requires a separate reviewer
and local processing in the current demo. Later financial-institution segments
must be assessed individually rather than inheriting a bank policy automatically.

Hypotheses requiring interviews: employees use AI or want to use it; preparation
is costly enough to fund a product; local execution is preferred; procurement can
accept a new vendor; integrators can maintain deployment. None has been validated.

## Research and evaluation protocol

1. Obtain permission to interview staff and use approved fictional workflows.
2. Ask support, financing, IT/security and legal/DPO representatives separately
   about the task, prohibited fields and approval process.
3. Time the approved baseline and SATR on the same synthetic task set. Measure
   task correctness, review effort, false blocks and unauthorized field exposure.
4. Ask the buyer to identify budget authority, deployment constraints, signing,
   identity provider, integration standards and commercial acceptance conditions.
5. Estimate costs from measured work and actual quotes. Report assumptions and
   ranges instead of invented market share or guaranteed savings.

No customer interviews, commercial pilots, signed partnerships or sales are
claimed. Discovery and financial projections remain future work.

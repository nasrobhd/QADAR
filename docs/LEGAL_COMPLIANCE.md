# SATR legal and compliance research

Research date: **14 December 2026**, Algeria. This is an engineering research
snapshot, not a legal opinion, certification or authorization for processing.
Official texts were consulted. A definitive consolidated-status review, current
implementing rules and the institution’s specific use remain legal-review gates.

## Algerian sources and applicability

Law 18-07 addresses personal-data processing. Articles 7 and 9 concern lawful
processing and data principles; articles 12 onward cover prior formalities;
32–36 address information and individual rights; 38–39 concern security and
processor arrangements; 44–45 govern overseas transfers and exceptions. For
SATR, offline operation does not remove these questions, and an employee’s
export approval is not automatically the data subject’s consent or another lawful
basis. [Official Gazette 34/2018, pp. 10–19](https://www.joradp.dz/FTP/JO-FRANCAIS/2018/F2018034.pdf).

Law 25-11 of 24 July 2025 amends 18-07. It introduces provisions on the data
protection officer (41 bis / 41 bis 1), processing registers and operational logs
(41 bis 2 / 41 bis 3), and a distinct law-enforcement processing title. The latter
must not be treated as a general bank exemption. SATR’s optional Passport does
not replace an institution’s register or automated operations log.
[Official Gazette 48/2025, pp. 14–18](https://www.joradp.dz/FTP/JO-FRANCAIS/2025/F2025048.pdf).

Law 23-09 of 21 June 2023 is the monetary and banking law. Article 133 establishes
professional secrecy for covered banking personnel and control participants,
subject to stated exceptions. A protected output or calculated ratio can still
carry confidential financial information. Institutional authorization and legal
basis remain necessary. [Bank of Algeria’s law publication](https://www.bank-of-algeria.dz/stoodroa/2023/08/Loi-monetaire-et-bancaire.pdf).

Regulation 25-03 of 14 April 2025 concerns protection of banking customers and
includes confidentiality/integrity expectations for customer financial data.
The indexed official text supports that direction; complete article-level
mapping remains open because direct PDF retrieval was unreliable during research.
[Official regulation](https://www.bank-of-algeria.dz/stoodroa/2025/05/REG.N%C2%B025-03-FR.pdf).

ANPDP’s official site was attempted at `anpdp.dz` and `www.anpdp.dz` but was not
retrievable through the research tool. Current portal workflows, forms, exemptions,
processing deadlines and any new guidance therefore remain **unverified**. Use
the Gazette’s statutory provisions as the current research basis, then confirm
institution-specific declaration/authorization and transfer requirements directly
with ANPDP and counsel. Do not substitute a third-party blog for official guidance.

## Requirement → control → evidence → gap

| Legal/control topic | Current technical control | Implementation / evidence | Remaining institutional gap |
|---|---|---|---|
| Purpose and data minimization | Closed task schemas; unknown contexts blocked; disallowed fields cannot win optimizer | `src/nexus.js`, product unit tests | Validate purpose, lawful basis and approved fields with bank/DPO |
| Accuracy of disclosed financial facts | Exact decimal calculations; exact equality to manually reconciled facts | `compute`, `integrity`, complaint and period tests | Correct source facts, debt/expense definitions and independent reviewer |
| Confidentiality and security | Offline CSP, local state, protected exports, optional existing encryption | `build.py`, package checks, browser/vault tests | Managed endpoint, signed packages, independent audit and operational controls |
| Processor governance | No external AI forwarding in this prototype | CSP and network assertions | Contracts, vendor roles, subcontractors and institutional deployment design |
| International disclosure | Destination decisions and explicit single-use export approval | `product-ui.js`; context-change tests | The actual transfer basis/authorization; download alone does not create compliance |
| DPO and processing documentation | Metadata-only Passport with purpose, policy and review | `src/trust.js`; no-value canary test | DPO appointment, full records/logs, retention, rights and incident processes |
| Banking secrecy | No automatic release of original identity or worksheet amounts for financing | Derived-indicator schema and export tests | Institution-approved access and secrecy analysis; simulated UI roles insufficient |

## International frameworks

| Framework checked | Intended use for SATR | Current boundary |
|---|---|---|
| ISO/IEC 27001:2022 | Institutional information-security management | A product feature does not establish an ISMS or certification |
| ISO/IEC 27701:2025 | Privacy information management | Use the 2025 edition in further review; no audited PIMS |
| ISO/IEC 42001:2023 | AI management responsibilities and governance | Member A owns model research; product and institution own use controls |
| NIST AI RMF 1.0 | Govern, Map, Measure and Manage risks | Use a risk register and documented evaluation; no NIST certification claim |
| OWASP ASVS 5.0.0 | Application verification checklist | No complete ASVS assessment or level claim; product regression tests are narrower |
| PCI DSS 4.0.1 | Assess applicability if real account/cardholder data enters the system | Redaction does not itself remove PCI scope; demo uses fictional data |

Sources: [ISO published standards](https://www.iso.org/popular-standards.html),
[ISO 27701:2025](https://www.iso.org/standard/27701?browse=ics),
[NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework),
[OWASP ASVS stable release](https://asvs.owasp.org/),
[PCI SSC 4.0.1 publication](https://blog.pcisecuritystandards.org/just-published-pci-dss-v4-0-1).
Detailed ISO control text was not obtained or audited; no clause-level conformity
is inferred from public abstracts.

## Questions before any real deployment

The institution must establish controller/processor roles, lawful purposes,
individual-rights handling, declarations/authorizations, banking secrecy,
cross-border transfer analysis, retention, recipients, incident handling and
approval authority. It must also define procurement, identity/access management,
signing, monitoring and independent security acceptance. Re-check legal changes
at deployment. No actual customer processing is authorized by this report.

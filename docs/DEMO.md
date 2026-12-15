# SATR competition demonstration

Use `public/nexus-pitch.html` for the current product story. The original
`public/pitch.html`, PDF and MP4 remain historical C4 materials. The new deck has
ten slides, keyboard arrows, speaker notes (`N`) and a printable PDF. All demo
documents and financial inputs are fictional.

## Five-minute live route

| Time | Action | What the audience should observe |
|---|---|---|
| 0:00–0:40 | Open `public/Satr.html`; select a French or Arabic example | Local original/protected comparison and consistent tokens |
| 0:40–1:10 | Inspect a highlighted entity; demonstrate a reversible correction | Human review, entity counts and mapping isolation |
| 1:10–2:20 | Open Nexus; load financing demo; reconcile facts and compute | 120000 income, 30000 debt, 40000 expenses and 10000 proposed payment stay local; debt ratio is 25.00% |
| 2:20–3:00 | Inspect the candidate table | Five candidates, only task-permitted facts qualify; financing preserves four required ratios |
| 3:00–3:30 | Change debt currency to EUR, reconcile and run | Currency mismatch blocks disclosure; no automatic conversion |
| 3:30–4:00 | Reload demo; run, reveal all four required fields, review and export once | Export is selected JSON, excludes identity and raw worksheet amounts; approval is consumed |
| 4:00–4:30 | Open Trust to review cumulative field names; acknowledge them in Nexus, re-approve, inspect Passport | A second export needs cumulative review; Passport contains policy, detector, counts and fingerprint, without source text or token map |
| 4:30–5:00 | Switch Arabic/French; open Lab; state next evaluation | RTL works; deterministic task fidelity is distinct from AI accuracy |

Alternative: load complaint demo. It preserves operation, amount, currency and
date exactly because those facts are required by that task. Internal report requires
a reviewer and local destination, and produces a ratio band. No loan approval.

## Offline backup

- Open `public/Satr.html` directly with an existing Chrome/Edge browser.
- Open `public/nexus-pitch.html` or `public/Satr-Nexus-Pitch.pdf` if interaction is
  unavailable. The HTML embeds real screenshots and has no remote assets.
- `public/demo-nexus.webm` is a silent walkthrough assembled from **actual automated
  test screenshots**. It is not a live screen recording or a customer pilot.
- The original C4 offline bundle remains available, with updated product files
  included after the final build. No live chat service is required.

Rebuild sequence: `py tools/verify_product.py`, `py tools/build_product_pitch.py`,
run `tools/render_product_pitch.cjs` with the existing Node host, then `py build.py`.
The product packaging helper repeats packaging checks and writes a separate
Member B archive. No publishing command is included.

## Jury questions and grounded answers

**What is new beyond masking?** Nexus calculates task indicators locally, compares
five deterministic candidates under mandatory schemas, and checks financial facts
before an explicit export. Demonstrate the actual worksheet rather than an abstract
architecture claim.

**Is the result anonymous?** No. Ratios and transaction facts can remain linkable.
Selection minimizes the declared disclosure cost among eligible candidates, not
all possible disclosures or re-identification risks.

**How accurate is the AI?** Member A owns model evaluation. The existing engine
is unchanged. Legacy C4 numbers concern only 18 synthetic development cases. The
new four-of-four result measures deterministic task fields for one fictional
financing worksheet, not precision, recall or general accuracy.

**Can SATR approve a loan?** No. It computes arithmetic and does not implement an
eligibility score, institutional lending threshold or approval decision.

**What if the user changes information after review?** The product invalidates
approval on document, worksheet, role, destination and purpose changes. Approval
also expires and is consumed by export. Workspace detector failures block exports.

**Does offline mean legally compliant?** No. Processing still needs an institutional
lawful basis and governance. The report maps laws 18-07/25-11 and banking secrecy
to controls and remaining gaps. The Passport is not certification.

**How will you sell it?** Proposed synthetic evaluation, then institutional license
and integration/support. Pricing, demand and willingness to pay are hypotheses;
no customer or revenue claim is made.

**Can the institution replace the model?** The product adapter has a documented
UTF-16 contract. Member A supplies the model, artifacts, runtime behavior and
evaluation; the product fails closed on invalid responses.

**Does Guard block every leak?** No. Existing consent protections passed local
mocks. Installed extension, live-site and native Windows clipboard behavior need
separate validation. No real clipboard or live AI service was exercised here.

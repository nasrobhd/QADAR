# Bind Guard consent to current review and expose broader evaluation limits

Guard previously allowed approval without a completed review and could overwrite
a newer clipboard value after yielding during a synchronous API call. Attachment
review could also reopen after cancellation while parsing. This change validates
approval IDs, binds them to current review, removes the scheduling gap and keeps
file scanning cancellable. The unavoidable OS clipboard race remains documented.

Adds a separate reviewed task-field export, deterministic policy/residual schema,
synthetic dataset integrity checks and exact-span benchmarks. The original demo
is preserved; broader results expose low recall rather than changing assertions
or tuning from test/challenge. Includes provenance, source-scope SBOM, threat
model, ADRs and release gates.

Validation: legacy benchmark, fake clipboard regressions, Chrome local smoke/
SATR2 security/policy/Guard mocks, Unicode/token contracts, dataset hashes and
offline/CSP consistency. Full evidence in `evaluation/test-evidence.json`.
Original Python Playwright tests could not import their dependency; native Electron,
installed MV3, real sites, independent annotations and enterprise features remain
unverified or deferred. Bank pilot/wider distribution is blocked.

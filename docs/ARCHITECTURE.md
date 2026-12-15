# Trust boundaries and data flow

Current editable diagram: [DATA_FLOW.mmd](DATA_FLOW.mmd). The product continuation
adds verified provider/runtime interfaces, aggregate Lab import, structured local
field requests, deterministic output inspection and grouped Nexus disclosure
history. No external forwarding or institutional authentication was added.

Chat skill routing is a trusted-runtime decision layer. `src/skills.js` declares
purpose, inputs, local tools, output and allowed routes. `gateway/chat-core.cjs`
evaluates purpose confirmation and route compatibility, performs closed local
financial/compliance work, and binds skill, route, purpose, policy and payload
into the pending approval. LOCAL preparation creates no Gemini payload or external
request. HYBRID and PROTECTED_AI remain subject to exact approval and Response Guard.

## V2 execution flow

`src/engine-bundle.json` orders shared JS modules. Python builds and Node workers
check the local model manifest. Inputs enter through bounded browser file readers,
the Guard editor, isolated desktop IPC or authenticated loopback JSON. The
normalization view maps spans back to original half-open UTF-16 offsets.

The legacy detector, banking fields, BIO network and optional API transformer
produce candidates. Exact local repeats add evidence. Overlap groups cover the
union and use a priority winner. Context classifiers and risk indicators inform
review. Explicit task profiles and role and destination constraints drive policy.
Residual checks combine a fresh scan and separate pattern checks. Controlled
exports recheck consent. Per-document random mappings expire in memory after
five minutes. No worker forwards data or persists documents. See [runbook](V2.md)
and [OpenAPI](../gateway/openapi.yaml). A future institutional adapter must bind
the authenticated principal to an approved role and pack list before analysis.
Persistent storage and cross-tenant service operation are out of scope.

## Historical C4 flow

```mermaid
flowchart LR
  subgraph U[Untrusted local inputs]
    T[TXT / DOCX body / pasted text]
    C[OS clipboard]
  end
  subgraph B[Local browser memory]
    I[Bounded intake] --> N[Length-preserving digit normalization]
    N --> R[Rules and local classifier]
    R --> F[Deterministic span fusion]
    F --> V[Cooperative token review]
    I --> P[Versioned structured-field policy]
    P --> Q[Closed-schema residual check]
    Q --> A[Explicit field review]
  end
  T --> I
  V --> E[User-controlled TXT or SATR2 download]
  A --> E
  subgraph D[Local Electron boundary]
    M[Polling main process] --> IPC[Validated narrow IPC]
    IPC --> UI[Isolated sandboxed renderer]
    UI --> REV[Review then approve current proposal]
  end
  C --> M
  REV --> C
  subgraph X[Supported page / extension boundary]
    EV[Pause event] --> SC[Scan consent]
    SC --> RV[Local review and cancel]
    RV --> AT[Explicit attach consent]
  end
  AT --> DEST[Destination page may upload reviewed TXT]
```

The extension boundary is cooperative: the host page can observe other events,
custom pickers or detached inputs. The diagram is not a claim of browser isolation
against a malicious destination. Desktop polling cannot block an immediate paste.
Hosted HTML/scripts are a supply-chain trust boundary even with CSP hashes.

| Data | Location | Lifetime / exit |
|---|---|---|
| Raw input, offsets, undo state | Browser or isolated renderer RAM | Clear, inactivity, close; JS zeroization not guaranteed |
| Token lookup | Per scan RAM | No persistent mapping, no cross-document linking |
| Structured policy preview | Browser RAM | Replaced on document/purpose change; explicit export only |
| Desktop fingerprint, proposal/review IDs | Main-process RAM | Latest only; no history/logging; clears on close |
| Pending file and scan result | Extension closure RAM | Close/new selection/timeout invalidates; in-flight read may finish then be discarded |
| Protected TXT / SATR2 | User-selected download | Outside application retention control |
| Aggregate review report | Explicit download | Counts/outcomes only, no source text, filename, mapping or identifiers |
| Benchmark fixtures/results | Repository | Verified synthetic data; error records contain case IDs/type/offsets only |

No application DB, service worker, document cache, telemetry, crash uploader,
restoration endpoint or egress broker is added. Browser downloads, history,
clipboard sync, OS swap, screen capture and a compromised endpoint are excluded.

Optional enterprise design (not implemented): institutional IdP → authenticated
on-prem gateway → isolated local worker → explicit policy/review → allowlisted
egress broker. Separate metadata audit store and disabled-by-default encrypted
vault. No MITM, transparent interception, arbitrary URLs or unauthenticated worker.
TLS, OIDC, tenant authorization, RLS, replay controls, key lifecycle and restore
tests must be implemented and independently reviewed before this profile exists.

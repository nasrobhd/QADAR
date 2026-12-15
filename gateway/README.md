# SATR local integration gateway

Run from the repository root with Node 20 or newer. The gateway starts the shared JavaScript recognizers and policy engine in a bounded worker for each analysis. The caller receives only offsets and categories from detection. Protection returns the local preview and its policy decision. A consuming application must show a `REQUIRE_REVIEW` preview to its user before export. The service performs no forwarding.

From PowerShell run `py tools/local_api.py demo` for a temporary server and
synthetic client. For an interactive session use the following commands.

```powershell
$env:SATR_API_KEY = py -c "import secrets;print(secrets.token_hex(32))"
$env:SATR_RESTORE_KEY = py -c "import secrets;print(secrets.token_hex(32))"
$env:SATR_ALLOWED_POLICIES = 'BANKING_DEFAULT,CUSTOMER_SUPPORT'
py tools/local_api.py serve
```

Use Ctrl+C to stop. Clients need the same processing credential. Start a
second shell with inherited environment before serving if using the separate
`py tools/local_api.py example` client. Clear the keys in both shells after use.
For direct Node calls use `node gateway/server.cjs` and `node gateway/example.cjs`.

The optional pack list limits discovery and protection, and unknown packs
prevent startup. Omit the list to enable the full demo inventory. Set
`SATR_AUDIT=1` for stdout events limited to UTC time, request ID, known operation,
HTTP status and policy decision. No body, credential, text length or mapping
is included. Set `SATR_NER_PYTHON` before starting to enable local DistilBERT
as described in [MODEL_CARD.md](../MODEL_CARD.md). Capabilities report
configuration. Use `py tools/local_api.py test` to exercise actual inference.

The default URL is `http://127.0.0.1:8787`. Set `SATR_PORT` to select another port. Authentication requires `Authorization: Bearer <SATR_API_KEY>` on every request. Generate random keys for each session. Keep them in the process environment. Do not share one process or credential across tenants. The local role defaults to analyst. Set `SATR_API_ROLE=reviewer` when launching an authorized reviewer process. A request cannot grant itself this role.

| Operation | Result |
|---|---|
| GET /health | Process liveness |
| GET /v1/capabilities | Offset unit, text limit, restoration availability |
| GET /v1/entity-types and /v1/policies | Current shared type and pack inventories |
| POST /v1/detect | UTF-16 half-open spans and detector evidence |
| POST /v1/assess-risk | Document/task classification and qualitative risk |
| POST /v1/protect | Policy decision and local review preview when available |
| POST /v1/restore | Sensitive response for an explicitly approved local review |
| POST /v1/clear | Invalidate a single mapping session |

For restoration, configure a separate random `SATR_RESTORE_KEY`. Send it as `X-SATR-Restore-Key` in addition to the processing credential. During protect, request `restoreSession:true` with destination `local_review`. Only wholly pseudonymized results are eligible. The returned session handle and document-specific tokens expire after five minutes. Keep the handle in the client process. Only protected text belongs in a model request. After a human approves restoration, submit the session handle, response text and `approved:true` to restore, display the sensitive result locally, then clear the session. Unknown or ambiguous tokens fail. No mappings, documents or request bodies are logged or persisted.

The native local client interface rejects browser Origin/Fetch-Metadata headers and requires a literal loopback Host with port. Requests have schema and size checks, socket and processing deadlines, a two-worker cap, 32 live restoration sessions and 120 authenticated requests per minute per process. Restarting invalidates every mapping. Shared-host access control, enterprise authentication, multi-tenant auditing, TLS termination, signed deployment and comprehensive operational validation remain deployment work. Runtime keys in environment variables are accessible to sufficiently privileged local processes.

See [the OpenAPI contract](openapi.yaml).

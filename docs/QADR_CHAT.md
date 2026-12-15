# QADR Chat: local demonstration

Run `py tools/chat.py` from the project root after installing
`gateway/requirements.txt` and configuring your local `.env`. Open
http://127.0.0.1:8790. The server binds only to loopback. Stop it with Ctrl+C.
Use `py build.py` after source edits. The packaged application is already built.

```mermaid
flowchart LR
  A[Question + synthetic PDF/DOCX/TXT] --> B[Local extraction and corrections]
  B --> C[Loopback server: existing rules and policy engine]
  C --> D[Stable pseudonyms + residual checks]
  D --> E[Exact protected history and request review]
  E --> F[One-use approval bound to payload/model/policy/revision]
  F --> G[Official Google Gen AI SDK]
  G --> H[Gemini]
  H --> I[Local Response Guard]
  I --> J[Protected display / copy / export]
  I --> K[Explicit local restoration]
```

Originals and mapping remain in local memory. Restored answers never become outgoing
history. The browser talks to its same-origin local gateway; only the gateway
contacts Gemini. Session cookies, origin checks, bounded requests and approval
checks apply. This is not enterprise authentication or protection from malicious
software on the same machine.

## Five-minute synthetic demo

1. Open Chat, choose **Load synthetic example**, and confirm synthetic-only input.
2. Choose **Protect & review**. Inspect the complete JSON, including history,
   grouped detections and remaining text. Confirm the example email is replaced.
3. Approve this exact payload. Show the real protected Gemini answer and warnings.
4. Explicitly restore locally. Ask a follow-up and inspect that its history still
   contains pseudonyms, then cancel. Copy/export always uses the protected answer.
5. Start a new conversation. Attach a synthetic text PDF, DOCX or TXT and review
   again. Scanned PDFs and OCR are unsupported.
6. Optional: enter confirmed monthly DZD values 120000 income, 30000 debt,
   40000 expenses and 10000 proposed payment in the financial panel. Enable
   ratios-only and review the four derived ratios (debt ratio 25.00%). Use a new
   conversation for this demonstration: earlier protected history is otherwise kept.
7. Open Documents to demonstrate the existing offline review/export workflow.
   Privacy Center, Lab, Settings and optional Guard integrations remain available.

Provider failure requires a new review. Editing or cancelling invalidates approval;
approvals expire after five minutes. Cancellation cannot retract already sent data.
Sessions expire after 15 idle minutes; conversation reset clears their local mapping.

## Verification commands

`py tools/chat.py test` runs mocked core and HTTP tests.
`py tools/chat.py browser` runs Chrome UI tests (Playwright core and parser fixtures
must already be available). `py tools/chat_regression.py` runs the recorded eleven
suites. `py tools/chat.py smoke` makes a real, potentially billable synthetic call
and inspects the serialized HTTP request body without recording headers.
`py tools/package_chat.py` builds an allowlisted source archive and scans it and
existing distribution archives for the configured key without printing its value.

SDK transport inspection proves only the inspected synthetic request; it is not
a general guarantee of detection or a statement about provider retention.

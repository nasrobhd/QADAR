# Local model loading and runtime contract

`SatrProvider` is assembled into the app, Guard builds and API bundle. Existing
banking recognizers remain in use. `embedded` supplies the existing neural
predictions; `rules` disables that neural contribution but retains the historical
detector and banking rules. Neither selector changes training or algorithms.

The Trust settings panel lists registered providers. Selecting `satr-ner-dz`
before registration visibly blocks protection. There is no fallback that treats a
failed model as an empty detection. Preparation is async, limited to 20 seconds,
and invalidated by provider/document changes. Temporary cached predictions are
bound to the exact current text. Clear removes the cached text and predictions.

Register a **trusted application runtime adapter**, not uploaded JavaScript:

```js
await SatrProvider.register(manifest, {model: modelBytes, tokenizer: tokenizerBytes}, runtime)
SatrProvider.select(manifest.id)
await SatrProvider.prepare(currentText)
const validated = SatrProvider.detect(currentText)
```

Manifest requirements: `id`, `version`, `runtime` (`onnx` or `python-local`),
`offsetUnit` (`utf16` or `codepoint`), `labels` (O or known entity/BIO labels),
`artifacts.model` and `artifacts.tokenizer` (SHA-256 hex). Both byte arrays are
bounded to 64 MiB and hashed before runtime loading. No artifact download occurs.
Optional `outputName` defaults to `logits` for ONNX. Labels and runtime output
version/offset units must agree. Codepoint spans are converted to original UTF-16.
Unknown types, out-of-bounds/surrogate-splitting/overlapping spans and failed
responses are rejected. Hashes detect mismatches; they do not establish provenance.

`SatrModelRuntime.onnx(ort, tokenizerFactory)` accepts an already installed,
trusted ONNX Runtime and tokenizer factory. The factory consumes verified
tokenizer bytes and returns `encode(text)` with:

- `inputs`: arrays of nonnegative token IDs/masks, keyed by model input names;
- `offsets`: matching half-open spans in the manifest's offset unit;
- `truncated: false`: mandatory; silently truncated input is rejected.

The adapter supports batch-one int64 token-classification inputs, at most 512
tokens, BIO labels and `[1, tokens, labels]` logits. It converts logits to finite
scores and BIO spans; all responses then pass the shared contract. A model with
different tensor/label semantics requires an explicitly reviewed runtime adapter.

`SatrModelRuntime.python(localTransport)` uses a trusted host IPC/stdin transport
with `load` and `infer` actions. The browser does not accept a server URL or fetch
documents. The existing optional Python inference path in the local API remains
available; it is distinct from this future generic transport registration.

No new ONNX runtime, tokenizer or model was downloaded. Contract fixtures test
loading/hashes/Unicode/failure; real specialized model inference, licensing,
tokenizer parity, execution limits and native runtime compatibility await the AI
team's artifacts. This is not a claim of trained-model completion or accuracy.

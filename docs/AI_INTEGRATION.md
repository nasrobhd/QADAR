# Member A → Member B integration guide

Member A owns datasets, annotations, recognizers, models, weights, training,
performance evaluation and optimization. This increment does not change them.
The product uses the existing `SatrAdvanced` engine through `src/provider.js`.

## Product contract, version satr-provider/2

```json
{
  "status": "ready",
  "offsetUnit": "utf16",
  "engineVersion": "agreed-model-version",
  "entities": [
    {"type":"PERSON","start":3,"end":7,"score":0.7,"source":"local-model"}
  ]
}
```

This example is a synthetic contract fixture for `😀 سليم`, not a model prediction
or accuracy claim. Offsets are half-open UTF-16 units into the **unchanged source**.
The score is a finite number in [0,1], not necessarily calibrated probability.
Entities must be sorted, non-overlapping, in bounds and must not split a surrogate
pair. The product adapter rejects unavailable/invalid status, unknown offset units
and invalid spans. No silent “empty findings” fallback on errors.

Python code-point indices must be mapped using cumulative UTF-16 widths before
crossing this contract. `SatrProvider.utf16Offset` provides an independently tested
product-side conversion helper. Do not normalize text after calculating offsets.
Combining marks and bidi characters do not change the offset convention.

## Integration workflow

1. Member A supplies engine ID/version, artifact digests and licenses, declared
   type inventory, offset convention, runtime requirements and failure modes.
2. Agree on the adapter contract before changing existing shared bundles. The new
   provider must report startup/loading/failure explicitly, with bounded execution.
3. Integrate the approved local artifact through the existing build/worker boundary.
   This prototype deliberately has no arbitrary model upload or remote script loader.
4. Run `tools/product_test.cjs` and `tools/contracts_test.cjs`, including astral,
   Arabic, combining-mark, span overlap and contract-failure cases.
5. Member A supplies independent evaluation results and their population, splits,
   exact metrics and limitations. Member B displays them without training/tuning
   or synthesizing accuracy numbers.
6. Revalidate policy/export behavior, Guard and API before activating the provider.

The current adapter now supports async preparation, artifact integrity validation,
registered ONNX/Python runtime adapters, explicit switching and exact-document
prediction caching. See [runtime contract](MODEL_RUNTIME.md). Unavailable, failed
or stale detection blocks disclosure. Runtime deadlines reject late results;
they do not terminate synchronous native computation. A separately managed worker
is still required for production resource isolation. The existing optional API
Python worker remains separate from the generic host transport contract.

## Product handoff to Member A

Accuracy gaps remain documented in the existing model/evaluation material. The
new UI does not convert the old 18-case benchmark into V2 accuracy. Finances are
user-entered and reconciled, not a competing financial extractor or classifier.
Additional support requested: independently reviewed Arabic/French/mixed examples,
calibrated runtime limits and residual inference evaluation. No AI-based red-team
scores are invented. The [Lab importer](LAB_IMPORT.md) now accepts existing and
future aggregate reports; it does not run model evaluation or retain documents.

Final handoff: [Model integration readiness](MODEL_INTEGRATION_READINESS.md) records the new type-by-language aggregate contract, executed checks and the outstanding Member A deliverables. No model retraining was performed.

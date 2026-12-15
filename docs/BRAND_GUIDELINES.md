# Historical SATR brand and interface guide

The application identity below is superseded by [the QADR implementation](QADR_BRAND.md)
using the user's supplied QADR PDF and Stitch designs. This page is retained as
historical context for the earlier pitch artifacts.

Positioning: **Maximum Intelligence. Minimum Disclosure.**

SATR is an intelligent privacy layer for institutional AI workflows, starting
with Algerian banking. Use the Arabic wordmark alongside SATR. Preserve the
existing shield symbol: it is a continuity mark, not a security certification seal.
The current UI uses the existing vector geometry and adds the Arabic wordmark.

| Role | Color | Use |
|---|---|---|
| Primary ink | `#15383E` | Text, navigation and slide background |
| Action teal | `#087761` | Primary actions and verified state emphasis |
| Pale mint | `#BAF0D1` | Supporting surfaces on dark backgrounds |
| Workspace | `#F4F6F7` | Neutral document background |
| Caution amber | `#9A560B` | Review messages with explicit text |

Use Arial/Segoe UI with system Arabic fallback. Keep files offline: no external
font requests. Use strong type hierarchy, generous space and visible focus rings.
Colors supplement labels rather than carrying meaning alone. On small screens,
stack sections. Arabic uses RTL layout while JSON, tokens and numerical formulae
retain a stable LTR presentation. Never translate or rewrite source documents
when changing the interface language.

Product names: Core (shared engine), Workspace (document review), Nexus (minimum
disclosure computation), Trust (policy evidence), Guard (existing protection
channels), Lab (measurements). Do not call the engine an infallible anonymizer.

The new Nexus/Trust copy lives in `src/i18n.js`. Legacy C4 action translations live
in `src/legacy-i18n.js`. Developer identifiers and exported JSON schema keys stay
stable. Some legacy explanatory and diagnostic prose still uses English; linguistic
review and complete legacy localization remain tracked rather than hidden.

Use “review required”, “protected preparation” and “heuristic” where applicable.
Avoid “bank certified”, “guaranteed anonymous”, “fully compliant”, “universal DLP”
or a loan approval badge. UI language availability is not a model-language score.

The competition presentation retains the existing dark-teal/mint design language
from `public/pitch.html`; the updated local product deck uses the same restrained
typography, with real application captures and explicit synthetic examples.

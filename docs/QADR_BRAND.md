# QADR | قَدْر — visual identity

The user-supplied `QADR_Brand_Guidelines.pdf` and
`stitch_qadr_enterprise_frontend_redesign.zip` supersede the earlier teal SATR
application identity. The documents are visual references; their prototype
data, scores, controls and claims are not substituted for working product logic.

**لكل حاجة قدرٌ من المعرفة.** / **Knowledge in the right measure.** /
**La juste mesure de l’information.**

| Token | Exact value | Application |
|---|---|---|
| Carbon Black | `#141414` | Shell, navigation and redaction blocks |
| Electric Amber | `#FFD23F` | Primary actions, active navigation and disclosure emphasis |
| Warm Ivory | `#F3F1EB` | Source document, light sections and text on black |
| Neutral Gray | `#A6A6A6` | Secondary text on dark surfaces |

Use dark text on amber and ivory. Secondary text on ivory uses `#595750` or
`#474646` for readability. Status text, borders and icons accompany color.
The user's later request for a calmer, clearer interface takes precedence over
the reference's dark surface ratio and tight corners. Warm Ivory now dominates,
with warm white reading surfaces, 6–8 px corners, larger body text and restrained
amber actions. Spacing follows 4/8 px increments. Flat borders replace gradients,
glow, blur and shadows. Honor reduced motion.

Workspace, Nexus and Trust are the main navigation choices; More exposes the
other pages. Detection corrections and advanced controls start folded. Export
findings, consent and blocking status remain visible. Clicking a source highlight
opens its corrections. Nexus shows a brief empty state until a result exists.
The introduction shows three core modules and folds supplementary tools.

Arabic headings use Alexandria 600/800; body and controls use IBM Plex Sans
Arabic 400/600. English/French headings use Space Grotesk 600/700; body uses
Manrope 400/600. Technical text uses IBM Plex Mono 400/600. Font files and OFL
licenses live in `src/brand/fonts`; its manifest records download URLs and SHA-256
digests. Builds embed fonts as data URLs so standalone HTML works offline.

The Q mark in `src/brand/qadr.svg` is copied from the supplied Stitch design.
The PDF labels the logo and typography as proposals; this implementation does
not represent final trademark or logo approval. Do not stretch or shadow the mark.

## Implementation

- `src/qadr.css`: layout, palette, document contrast, RTL and breakpoints.
- `src/qadr-calm.css`: reading comfort and progressive disclosure presentation.
- `src/qadr-welcome-calm.css`: simplified introduction.
- `src/qadr-ui.js`: translated presentation, navigation and review placement.
- `src/welcome.html`: AR/FR/EN introduction linked to working application sections.
- `src/qadr-guard.css`: desktop/extension Guard presentation.
- `brand.py`: offline font and mark bundling, reused by both builds.
- `public/welcome.html`: introduction; `public/index.html` and `public/Satr.html`: application.

Run `py build.py` and `py guard/build.py` from the repository root. Rebuilding
uses local inputs and does not download fonts or execute reference prototypes.

Compatibility identifiers (`Satr*` JavaScript objects, `.satr` encrypted files,
dataset names, download filenames and schema keys) remain stable. Existing pitch
PDFs/videos are historical and are not rebranded by this frontend change. New
navigation leads to the QADR introduction. Native clipboard and installed
extension behavior still require their existing separate validation.

Changing interface language never translates source documents. Review,
encryption, consent, expiry and detector behavior remain with their existing
modules. Never imply guaranteed anonymity or institutional approval.

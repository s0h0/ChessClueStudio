# ChessClue paperback cover designs

Coordinated German cover drafts for the two presets already specified in [KDP_EXPORT.md](../../docs/KDP_EXPORT.md). This artwork package is separate from Studio’s book-export module and does not supply an interior. The current Studio exporter uses its own vector cover and does not load these raster cover assets automatically.

[Online cover gallery](https://s0h0.github.io/ChessClueStudio/kdp/) · [Files](../../public/kdp/) · [Review](../../docs/reviews/kdp-covers.md)

## Schach einfach lernen

The [gallery entry](https://s0h0.github.io/ChessClueStudio/kdp/#schach-einfach-lernen) uses two AI reproductions of the supplied cover references from the preview ZIP. [Front](../../public/kdp/spielheft/cover-front.png) and [back](../../public/kdp/spielheft/cover-back.png) are 1103 × 1426 px each. These standalone screen previews are independent of the Q1/A1 generator, its manifest and print specifications.

## Q1 and A1

| Edition | Title / subtitle | Trim | Assumed pages | Spine | Wrap including bleed |
| --- | --- | --- | ---: | ---: | --- |
| Q1 | Schach entdecken / Das Rätselbuch | 152.4 × 228.6 mm | 100 | 5.72008 mm | 316.87008 × 234.95 mm |
| A1 | Schach trainieren / Das Arbeitsheft | 215.9 × 279.4 mm | 120 | 6.864096 mm | 445.014096 × 285.75 mm |

Both presets assume a left-to-right paperback with a black-ink interior on white paper. Dimensions use authoritative inch inputs without intermediate rounding: spine = pages × 0.002252 inch; wrap = (2 × trim width + spine + 0.25) × (trim height + 0.25) inches. Outer bleed is 3.175 mm. Front/back text safety is 6.35 mm inside trim. The 50.8 × 30.48 mm barcode reservation sits 6.35 mm from the bottom and spine-side back trim. It intentionally contains no fake barcode or ISBN. Spine text is 7pt for Q1 and 8pt for A1, with measured font extent inside the 1.5875 mm side clearances.

## Files and editing

Each `public/kdp/q1` / `a1` folder contains:

- `cover-front.png`, `cover-back.png`: flat trim-area artwork at 300 DPI, respectively 1800 × 2700 and 2550 × 3300 pixels.
- `cover-wrap-draft.pdf`: one landscape page, back / spine / front, including outer bleed. A flattened 300 DPI RGB design draft, with no crop or template marks.
- `cover-wrap-source.pdf`: vector type/shapes and the embedded high-resolution mascot. Retains transparency and live text as a design source; do not use it as the upload file.
- `cover-wrap-preview.png`: a 110 DPI screen proof, not a print master.

`cover-design.json` is the editable copy, colour and profile source. `build-covers.py` is the scoped cover compositor, using the existing repository DejaVu Sans fonts. Typography, original decorative rook silhouettes and exact geometry are composed independently of the image model. No precise chess position is generated or reproduced. The shared mascot in `public/kdp/art/mascot-print.png` is 1071 × 1469 px, placed at 100 mm tall for Q1 and 120 mm for A1 (373.1 / 310.9 effective DPI). The new illustration is a faithful print-scale interpretation, not a new brand identity.

Rebuild from the repository root with Python 3, `reportlab`, `pypdf` and Poppler (`pdftoppm`) installed:

```sh
python -m pip install -r design/kdp/requirements.txt
python design/kdp/build-covers.py
```

This also checks page dimensions, text safety, barcode collisions, spine fit, effective artwork resolution and flattened final PDF image objects. It writes `print-spec.json`, `preflight.json` and a SHA-256 manifest. The manifest excludes itself and covers generated payload files; gallery/README edits do not change the art. No Node/application build or unrelated game tests are needed for cover iteration. Generated output uses invariant PDF timestamps; the installed font, Poppler and PDF library versions can still affect exact bytes.

## Readiness and provenance

Status: **design draft, not approved for KDP upload**. Titles and back-cover wording are proposed editorial copy. Author and ISBN are unassigned and omitted rather than invented. There are no age, price, quantity, educational-certification or copying-rights claims. Match the back-cover promises to the final interior before publication. Confirm final pagination and regenerate the spine with the official template. Colour output is DeviceRGB, not verified CMYK/PDF-X. Validate colour conversion and physical appearance separately. KDP Previewer and a physical proof remain required.

The high-resolution mascot was generated on 2026-12-29 using the repository’s existing `src/assets/unicorn.png` as the supplied reference. Source prompt: faithful high-resolution enlargement preserving the left-facing pale-mint knight, long violet horn, friendly eye/toothy smile, pink/violet mane and chess pedestal; transparent background, no text or board. Existing source asset provenance remains in [CORPORATE_DESIGN.md](../../docs/CORPORATE_DESIGN.md). No external artwork, people or private card data was fetched. The illustration and proposed cover-copy wording are AI-generated. Confirm the applicable image and text declarations in KDP, rights and final editorial approval before commercial submission.

Official requirements checked 2026-12-29: [Paperback cover](https://kdp.amazon.com/en_US/help/topic/G201953020), [barcode](https://kdp.amazon.com/en_US/help/topic/G5HDYGP4BXLX4RUW), [final cover calculator/template](https://kdp.amazon.com/en_US/cover-calculator). Current rules and the final provider template govern production.

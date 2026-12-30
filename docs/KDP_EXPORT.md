# Dedicated KDP book export

Status · Implemented in Print Studio for local edition preparation. [Technical verification and limitations](reviews/kdp-publication.md). [Implementation prompt](prompts/IMPLEMENT_KDP_BOOK_EXPORT.md) · [Existing KDP product/cost model](KDP.md).

## Pocket colour quiz · 2026-12-30

New books default to **Q1, 5 × 8 inches (127 × 203.2 mm), premium colour on white paper**, with **turn-the-page** answer placement. Each question starts on an odd right-hand page; its solution occupies the following even page, the reverse of the same physical leaf. A deliberate blank after the three introduction pages puts the first question/solution on pages 5/6. Do not impose spreads or mirror the content manually. Normal duplex printing uses long-edge flipping.

345 selected cards therefore occupy **690 question/solution pages and 704 total pages**: four front-matter pages, nine index pages (up to 40 entries each), and one final blank to make the count even. The last question/solution is 693/694. This is a smaller trim, not a 345-page book. Count, margins, spine and wrap are computed from the actual selection and profile, never from a hard-coded exercise claim. No source card is reordered or rewritten.

Quiz trim and answer placement are separate controls. 5.5 × 8.5 and 6 × 9 remain available; old encrypted v1 settings without these optional fields retain 6 × 9 and facing question/answer pages. Black-and-white and A1 workbooks remain supported. Changing print choices invalidates previews and release review. Save settings explicitly as before.

Colour retains the project's semantic annotation palette, board squares and piece style in both preview and exported PDF. Annotation outlines and badges retain their meaning without translucent fills. The PDF uses RGB, with no claimed ICC/CMYK/PDF-X conversion. Black ink retains the previous monochrome treatment. Smaller quiz pages use one writing line; two-board comparisons stack when side-by-side boards would fall below the existing minimum diagram size. Overflow and insufficient diagram space block export; text is never silently shrunk or dropped.

KDP rules checked 2026-12-30: standard colour is 72–600 pages; premium colour is 24–828 for the supported quiz trims (24–590 for 8.5 × 11). Standard/black-white spines use 0.002252 inch per page, premium uses 0.002347. The 345-card book requires premium colour. Its 704-page premium spine is **41.9681152 mm**, and no-bleed interior pages are **360 × 576 pt**. Colour and compact formats do not inherit an old monochrome price estimate. Verify the final price in KDP.

Only synthetic fixtures are used for technical verification. The owner's actual 345 cards still require local selection, content/layout review, Previewer and physical proof. Existing illustration/action capability limits below remain explicit. No Amazon submission or private-data publication is performed.

## Using Book Publishing

1. Open Management & Admin → Print Studio → Book Publishing. Choose one language, plan, quiz trim/answer placement, interior ink, finish and bleed setting. Check one or more top-level Lernziele (M01–M10 in the standard collection). Checking a module appends all its supported exercises in source order. Unchecking it removes them together. Use the arrows to adjust reading order. Rules and story inserts are excluded. Expand the unavailable list for details. For older books, use **Remove unavailable cards** before previewing. A mixed checkbox marks a partial saved module. Check it to complete the module or clear the selection to start over. The selection is independent of the card proof filter.
2. Enter metadata and cover text. The title, subtitle, author and series are shared with the interior. Use one keyword or category path per line. Leave undecided fields pending for drafts. The listing uses plain text. The back reserves white space for KDP placement.
3. Validate and preview. Check each physical page, including the answer key, the wrap and the reported dimensions. Incorrect IDs, unsupported content, visible answers and overflow require correction before download. Short drafts include ruled notes to reach the selected ink type’s minimum: 24 pages for black/premium colour, 72 for standard colour. The A1 register includes its first index on page 8. Complex answers get separate solution pages.
4. Save settings explicitly to an encrypted `.book` file before closing, locking or replacing a project. Reopen with the passphrase and the matching source. Inspect changed IDs before rebinding. Remove or restore missing IDs deliberately. Review references expire on edits and must be entered again.
5. The release candidate requires current Studio approvals, a valid selected sequence, completed required fields and independent review evidence. Record a reference only after review. Studio cannot authenticate a human sign-off. The ZIP is private plaintext. Follow the enclosed checklist and keep both PDFs local until ready for manual submission.

V1 accepts text, text choices, knowledge questions and vector board scenes. Image choices, illustrations, translucent legacy pieces and actions fail visibly. The cover uses a vector knight and ChessClue name. No raster print assets are accepted, so print DPI checks do not apply to the preview PNGs. Confirm categories, prices, ISBN, rights and current marketplace rules manually. The provider may revise limits.

The two preset cover designs now have a separate [editable cover package](../design/kdp/README.md) and [preview gallery](https://s0h0.github.io/ChessClueStudio/kdp/). They are separate design drafts based on assumed page counts, not KDP upload approval. The current Studio vector-cover exporter does not load these raster-art cover files automatically.

## Metadata suggestions

New editions use editable text for both presets. German titles and cover copy follow the [design drafts](../design/kdp/cover-design.json). The exporter still uses its own vector cover. Amazon.de prices come from the [cost model](kdp.json) and require review. Changing the market, currency or tax basis discards an automatic estimate. Check any manually entered prices separately.

In **Metadata and cover**, use **Prefill empty fields** for existing settings. Edited fields stay fixed. Untouched suggestions follow language and plan changes and require renewed acceptance. A draft ZIP lists outstanding suggestions under `unconfirmedSuggestions`. The suggested copy is AI-generated. Evaluate the text, image and translation declarations for the material actually used. Optional or pending field hints are excluded from artwork and listing values. Confirm the author, ISBN mode, rights and territories yourself.

## Outcome and boundaries

Generate a complete paperback publication package locally from an explicitly selected Studio collection. Preserve existing card exports, v2 projects, stable exercise IDs, learning history, scoring and invitation URLs.

V1 supports left-to-right paperbacks, German/English as separate editions, black, standard-colour or premium-colour ink on white paper, 5 × 8 / 5.5 × 8.5 / 6 × 9 inch quiz trims and the 8.5 × 11 inch workbook preset, optional interior bleed and matte/glossy cover finish. The cover can be in colour. Other paper types, hardcover, Kindle/EPUB, accounts, payments and automatic Amazon submission are later profiles; reject unsupported combinations visibly.

Current capabilities: `src/pdf.tsx` produces card proofs using shared SVG geometry; `scripts/kdp.ts` generates the cost comparison in `docs/KDP.md`. The independent `src/publishing/` model and compositor now produce local paperback packages. `Project.layout` remains a card profile capped at 200 mm width; the workbook uses its separate 215.9 mm-wide book profile.

## Required export package

| File | Contract |
|---|---|
| `interior.pdf` | Individual pages in reading order: front matter, instructions, exercises, solutions and back matter. No imposed printer spreads or card trim marks. |
| `cover-wrap.pdf` | One landscape PDF page: back cover on the left, spine in the middle, front cover on the right, with outer bleed. |
| `cover-front.png`, `cover-back.png` | Flat trim-area previews; not substitutes for the wrap PDF and not tabletop mockups. |
| `metadata.json`, `metadata.html` | Validated structured fields and an escaped, readable/copyable KDP setup sheet. |
| `print-spec.json` | Exact requested/derived dimensions, page count, paper/ink/binding, margins, bleed, spine rule, colour handling and barcode reservation. |
| `preflight.json`, `preflight-report.html` | Blocking errors, warnings, affected pages/fields, review evidence and explicit readiness status. |
| `manifest.json` | Schema/exporter version, source fingerprint, selected stable IDs/order, exercise-to-page map, asset provenance and per-file SHA-256. |
| `upload-checklist.md` | Files/settings for KDP setup, unresolved decisions, Previewer and physical-proof steps. |

The ZIP is a handoff, not an Amazon metadata-import format. The owner enters listing data and uploads the PDFs through KDP. Keep credentials, banking/tax information, source vaults and unrelated collection data out of it. Plaintext export is a deliberate local download, never an automatic public upload. Use safe portable filenames without user-controlled directory components. Keep archive assembly separate from PDF generation.

## Publication model and persistence

Use a separately versioned/validated `BookPublication` sidecar, independently of the unchanged strict v2 `Project`. Include publication ID, language, source fingerprint, selected card IDs/order, metadata, print profile, content plan, cover composition and asset references. Do not duplicate source exercises into a second editable canonical model.

Keep drafts in memory and provide explicit settings save/load. Reopening checks the source fingerprint and reports missing/changed IDs; never silently drop selections or bind to different material. Do not introduce plaintext autosave of private metadata/artwork. Any persistent private workspace must use the existing approved encrypted facilities; preserve their envelope/security behavior. Identify what a deliberate settings download contains. Ordinary v2 project save/load stays unchanged.

### Metadata fields

| Group | Fields and validation |
|---|---|
| Identity | Title, optional subtitle, language, primary author; optional contributors/roles, series/volume and edition. Required/optional fields follow the selected current KDP workflow. |
| Identification | ISBN mode (`kdp-free` or `own`), assigned ISBN when available, publisher/imprint and relevant publication/release information. Validate an own ISBN; never invent one. |
| Listing | Description and optional supported-HTML representation, up to seven keyword fields, up to three current marketplace category paths, reading age where applicable, primary marketplace and applicable audience declarations. |
| Rights/distribution | Rights declaration, chosen territories and distribution options. Do not silently assume worldwide rights. |
| Pricing | Marketplace, currency, list price and explicit price basis. Existing cost-model prices are planning assumptions, not approved defaults. |
| Disclosures | Separate AI-generated text, image and translation declarations with per-asset provenance; explicit low-content classification informed by KDP's definition. |
| Production | Binding, reading direction, trim, ink, paper, interior bleed, cover finish and derived final page count. |

Match visible title, subtitle, author/series and any printed ISBN to metadata. Distinguish missing required input from optional blanks. A free KDP ISBN can remain `assign-in-kdp`; omit it from artwork instead of printing a placeholder, reserve the barcode area and record the platform assignment step. Export readiness, account setup, submission and acceptance are distinct states.

Keep listing metadata in sidecars, and remove unnecessary private authoring data/comments from PDFs. Escape generated HTML/Markdown and filenames. Verify current field limits during implementation; do not invent category identifiers or choices.

## Content plans and pagination

The existing commercial plans are useful presets, not fixed output totals:

| Preset | Trim | Planned structure | Target pages |
|---|---|---|---:|
| Q1 quiz book | 6 × 9 inches | Three front-matter pages, 48 question/solution spreads, one closing page | 100 |
| A1 workbook | 8.5 × 11 inches | Eight front-matter/register pages, 84 exercise pages, 28 solution pages if readable | 120 |

Legacy Q1 facing-page mode puts the question on an even left page and its solution on the facing odd right page: the first pair occupies physical pages 4/5. Explain the solution-covering method. A1 sectioned mode puts solutions after exercises; reflow complex solutions instead of forcing three onto every solution page. Never clip or shrink below the approved readable size to hit a target total.

Selection/order must be explicit and deterministic. Calculate physical/displayed page numbers, chapter boundaries, intentional blanks and an exercise-to-solution index. Detect missing/duplicated IDs and references. Finalize to an allowed even page count before deriving the cover. Changes to content, order, assets or pagination invalidate dependent cover/preflight revisions.

Reuse original FENs, board orientation, accepted answers, authored visible hints and independent solution scenes. Never introduce reveal-only answer text/arrows on question pages. Provide writing space and a print legend. Unsupported response/output types fail visibly instead of disappearing. Release-ready output uses material with applicable review approval. A separately labelled draft mode can preview/export unresolved material without claiming print readiness. Teaching-order/content changes invoke existing deterministic and independent didactic review.

## Exact production geometry

Use inches as authoritative KDP rule inputs and retain full precision when converting to mm/PDF points. One inch is exactly 25.4 mm and 72 points. Do not derive dimensions from rounded labels.

Let `w`/`h` be finished trim dimensions in inches and `n` the final interior page count, including front/back matter and intentional blanks, excluding the cover.

| Quantity | V1 rule |
|---|---|
| Interior without bleed | `w × h` |
| Interior with bleed | `(w + 0.125) × (h + 0.25)`; top, bottom and outside bleed, not extra gutter bleed |
| Cover outer bleed | `0.125 inch = 3.175 mm` on each external edge |
| Spine, black ink/white paper | `n × 0.002252 inch` |
| Full cover width | `2w + spine + 0.25 inch` |
| Full cover height | `h + 0.25 inch` |

Mirror binding margins on odd/even pages. Inside minima: 0.375 inch for 24–150 pages; 0.5 for 151–300; 0.625 for 301–500; 0.75 for 501–700; 0.875 for 701–828, subject to the selected profile's lower maximum page count. Outside/top/bottom minima are 0.25 inch without bleed or 0.375 with bleed. Workbook writing/copying may need more space. Validate all permitted trim/ink/paper/page-count combinations, including the selected profile's maximum.

For bleed interiors, measure outside/top/bottom margins from the expanded PDF page edge: the 0.375 inch margin includes 0.125 inch bleed and leaves 0.25 inch inside the finished trim. The inside gutter is measured from the binding-side trim edge. Apply outside bleed to the right on recto pages and to the left on verso pages; preview and PDF must use the same coordinates.

### Calculated examples

All examples assume black ink on white paper and the stated final count. Displayed values may be rounded; calculations are not.

| Preset | Trim/no-bleed interior, mm | Bleed interior, mm | Spine, mm | Full wrap including bleed, mm |
|---|---|---|---:|---|
| Q1, 100 pages | 152.400 × 228.600 | 155.575 × 234.950 | 5.72008 | 316.87008 × 234.950 |
| A1, 120 pages | 215.900 × 279.400 | 219.075 × 285.750 | 6.864096 | 445.014096 × 285.750 |

Version provider rules with source URLs and checked dates. Compare the final configuration with the official KDP calculator/template before approval. A guide is a nonprinting reference layer. Hardcover needs different rules.

## Cover composition, artwork and colour

Front: brand/logo, title, optional subtitle, byline and accurate content/audience claims. Back: description, learning outcomes/contents and barcode reservation. Spine: matching title/byline only when eligible and readable. Preview and export share the same composition.

V1 conservatively enables spine text from 80 pages, after checking measured fit. This is a product rule: current official guidance distinguishes a 79-page custom-cover threshold from 80 pages in Cover Creator/Studio. Keep at least 0.0625 inch clearance on each side of spine text. Conservative front/back text safety is 0.25 inch inside trim; the selected current template governs final placement.

Reserve a 2 × 1.2 inch (50.8 × 30.48 mm) barcode rectangle in the template-approved back-cover position, clear of important artwork/text and separated from trim/spine. Prefer KDP placement for V1; supplied barcodes require independent validation. A URL/QR is not an ISBN barcode. Exclude template guides and trim/crop marks from production output.

The shop photographs are concept references, not printable cover masters. Compose flat artwork from rights-cleared original assets. Keep typography/chess geometry vector where practical; raster assets require at least 300 effective DPI at printed size. Low resolution needs a specific finding. Do not generate or retouch precise chess diagrams with an image model.

Use an explicit grayscale interior treatment, retaining meaning through labels, shapes, patterns and a legend. Record actual output colour spaces. Validate CMYK conversion before claiming it; never advertise PDF/X or a named ICC profile without verification. Physically proof colour output. Disclose AI-generated cover/interior art under KDP's rules; AI-assisted editing alone is different.

## Preflight and readiness

Bind preflight to the immutable snapshot used for preview/export. Record field/page/card IDs, severity, explanation and suggested action; changed inputs make results stale.

Blockers include missing required fields, invalid own ISBN, unsupported profile, source/selection mismatch, broken question/solution mapping, answer leakage, page overflow, wrong geometry/gutter/count, unreadable spine text, barcode collisions, unembedded required fonts, insufficient raster resolution and failed PDF/archive operations. Unresolved applicable content/review blockers prevent release-ready status.

Manual steps/warnings include pending platform ISBN, marketplace category confirmation, colour/proof limitations, KDP Previewer and physical proof. Explain the actual remaining step. A technically valid export is not a submitted, accepted or physically approved book.

PDFs require consistent page dimensions, embedded fonts/assets, no password protection, no crop/trim marks or editing comments, and appropriately flattened transparency. Detect unexpected missing pages and excessive unintended blanks. Inspect representative PDFs rather than assuming SVG opacity, fonts or colour are correct. Separate technical findings from human content, rights and print approval.

Record deterministic source/order/geometry and file hashes. Normalize timestamps where safe, or document why PDF bytes may vary. A timestamp change is not a learning-content change. Abort cleanly on failures; never present a partial package as complete.

The manifest hashes package payload files, excluding the manifest itself and the enclosing ZIP to avoid circular hashes. If an archive digest is offered, provide it outside that archive.

## Verification proportional to change

For this documentation change: check diff, relative links and numerical examples only. No builds, unit, browser, room or didactic suites are needed because implementation/content are unchanged.

For the implementation:

1. Focused geometry cases: both examples, bleed/no-bleed, 150/151 gutter boundary, even-page finalization, invalid profiles and spine eligibility/fit.
2. Focused contracts: metadata consistency, missing/pending ISBN, ID/order/page mapping, stale preflight, safe filenames/HTML and archive manifest contents.
3. Representative real PDF/package export per supported profile: counts/sizes, fonts, clipping, facing pages, solution references, grayscale legibility and wrap geometry. Inspect/rasterize with available PDF tools; state unavailable checks.
4. One targeted Studio flow: configure, preview, validate, download and reopen settings; include appropriate narrow-screen/keyboard assertions.
5. Chess/didactic checks and independent review when exercises, answers, hints, order, prerequisites or learning metadata change. Do not auto-accept learning baselines. Do not run game/room/account regressions for isolated export changes unless shared behavior changes or a concrete failure justifies them.

The substantive module requires four independent product/chess, architecture, UX and QA/security reviews after initial verification, with blocking fixes independently rechecked. This does not require unrelated suite reruns. Follow current focused CI; do not add another exhaustive pipeline or refresh unrelated snapshots.

## Definition of done and open decisions

- Studio configures, previews and locally downloads the complete supported package with honest draft/readiness states.
- Files are internally consistent; current projects/card exports and learning/game state remain intact.
- Relevant checks/reviews have evidence; existing unrelated findings stay distinct.
- Title/byline, material, print choices, ISBN, rights, listing and price remain explicit/editable. No invented owner decisions.
- KDP Previewer and a physical proof remain separate production gates. No automatic Amazon publishing.

Presets allow local draft work before all owner decisions exist. They do not decide those matters on the owner's behalf.

## Official sources

Checked 2026-12-29; recheck at implementation/release if changed. Current provider rules and the selected template take precedence over examples.

- [Format Your Paperback](https://kdp.amazon.com/en_US/help/topic/G201834190)
- [Paperback Submission Guidelines](https://kdp.amazon.com/en_US/help/topic/G201857950)
- [Create a Paperback Cover](https://kdp.amazon.com/en_US/help/topic/G201953020)
- [Cover calculator/templates](https://kdp.amazon.com/en_US/cover-calculator)
- [Trim, bleed and margins](https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6)
- [Metadata guidelines](https://kdp.amazon.com/en_US/help/topic/G201097560)
- [Keywords](https://kdp.amazon.com/en_US/help/topic/G201298500)
- [Barcodes](https://kdp.amazon.com/en_US/help/topic/G5HDYGP4BXLX4RUW)
- [Content/AI disclosure](https://kdp.amazon.com/en_US/help/topic/G200672390)
- [Low-content classification](https://kdp.amazon.com/en_US/help/topic/GGE5T76TWKA85DJM)

Internal contracts: [Development/review](DEVELOPMENT_WORKFLOW.md), [output formats](OUTPUT_FORMATS.md), [chess](CHESS_CONCEPT.md), [exercise types](EXERCISE_TYPES.md), [colour/hints](COLOR_AND_HINT_CONCEPT.md), [brand](CORPORATE_DESIGN.md), [security](SECURITY.md), [learning quality](LEARNING_QUALITY_AND_MISSIONS.md).

## Documentation verification

Documentation-only change against main `e4a7682`, 2026-12-29. Relative links and both numerical examples were checked; the existing cost assumptions remain unchanged. A proportional independent architecture review found no blockers; its margin-origin clarification was applied and independently rechecked. Manifest hash exclusions and the focused KDP maintenance command were also reviewed. No application tests, builds or runtime/content reviews were run for this planning change. The future module's four-role review remains required when implemented.


# Pocket colour quiz · 2026-12-30

## Scope and acceptance

Source baseline: remote main `126f22f1790eb0badfe249fc8523e576fbd1b809`. The local checkout was materialized through the authorized GitHub connector because direct Git HTTPS failed certificate verification. Local baseline-only commits are not release commits.

The owner selected **5 × 8 inches**, colour, **one question on each right-hand page and its solution on the reverse of the same leaf**. 345 selected cards therefore require 690 exercise/solution pages, not 345 pages. Preserve canonical card data, stable IDs, sequence, projects, existing saved book settings and review/privacy gates. Preview, PDF and metadata must agree. No private source content or Amazon account operations in this change.

Implementation: optional quiz trim/layout fields preserve v1 compatibility; new books use pocket/premium/turn. Colour-specific limits and spine rules, smaller registers, compact writing line, readable stacked board comparisons, shared colour/grayscale composition and truthful package/checklist. No silent font shrinking, dropped content or changing source answers. Old monochrome price estimates are excluded from new colour formats.

Acceptance: every question odd, answer exactly one page later; 345 synthetic cards produce 704 pages with final pair 693/694, 360 × 576 pt interior, premium spine 41.9681152 mm; standard colour over 600 pages rejected. Reopening old v1 settings retains black 6 × 9 facing pages. Revisions invalidate after changes. Colour survives actual PDF conversion. Physical proof and the actual private 345-card selection remain separate.

## Shared verification record

- `git diff --check`: passed after implementation.
- `npx vitest run tests/publication.test.ts`: initially 16, after review remediation 17 tests passed; geometry, colour limits, parity, 345-card map, legacy compatibility, metadata and source/review contracts.
- `npx tsc --noEmit`: passed.
- Targeted Chromium: `npx playwright test e2e/publication.spec.ts --config .print-playwright.config.ts --project=chromium -g "compact colour"` passed (25.3 s). Full 345-card draft ZIP, mobile 390 px, question/answer previews, final pair, all manifest hashes and standard-colour rejection verified. System Chromium wrapper lacked its binary and the Playwright CDN was unavailable; separate temporary Chromium 158 used without project dependency changes.
- PyMuPDF/pdffonts: actual 704-page PDF at 360 × 576 pt throughout, all 345 questions hide their answer and map to the next page, 46,230 non-neutral vector colour operations, no raster images/annotations, exact single-page wrap 856.964736 × 594 pt, both Studio fonts embedded. Representative question/answer pages rasterized for visual inspection.
- `npm run qa:didactics`: PASS; no baseline changes. Canonical content/order unchanged; human trainer review remains pending.

- Targeted comparison Chromium case `-g "stacks comparison"`: passed (16.5 s), 345-card high-gutter preview, both orientations, stacked board width ≥175 pt, no overlap, colour/black transition.
- Actual sample question/answer PNGs visually inspected: readable type, clear board coordinates/pieces, one writing line, mirrored binding margins.

- Review remediation: targeted labelled comparison, genuine legacy encrypted-file reopen and pale palette Chromium cases passed (21.1/4.3/3.1 s). TypeScript passed again for changed code. Exported 24-page pale-palette PDF independently inspected: essential title/exercise/solution text #222222.

## Independent reviews

Four separate read-only agents reviewed actual changes and shared evidence, each without the other reviewers' conclusions. AI reviews do not imply human trainer, rights or physical-print approval.

| Role / finding | Severity | Result |
|---|---|---|
| Domain/product PRODUCT-01 | High | Existing publishing omission affected newly stacked A/B comparisons. Added visible labels, reserved caption space, the card renderer’s restricted German action captions, and a selected-board outline on solutions only. Labeled comparison Chromium regression passed (21.1 s); independent product re-review verified labels, solution-only cue, German action captions and suppression of internal rule text at 704 pages. Resolved. |
| Domain/product PRODUCT-02 | Low | Updated short-draft documentation to name the selected ink minimum (24/72), rather than always 24. |
| Architecture ARCH-01 | Low | Corrected the standard-colour advisory boundary to include 295 cards; hard preflight already rejected the 602-page edition correctly. |
| UX/accessibility UX-01 | Medium | Added contrast-safe essential text on white while preserving authored diagram colours. White/light-palette unit/browser/PDF regression passed; independent UX re-review verified title and headers are #222222 in the exported PDF. Native keyboard controls at 390 px passed the independent reviewer’s check. Existing preview-heading order finding remains outside this change. |
| QA/security PCQ-QA-001 | High | Opening an old `.book` merged absent optional fields into pocket defaults. Loading now replaces the whole publication; genuinely omitted trim/layout/automatic fields are covered by an encrypted-load browser regression. Encrypted legacy-load Chromium regression passed (4.3 s); independent QA re-review restored 6 × 9/facing/black, 432 × 648 pt, question4/solution5, legacy metadata and edit invalidation. Resolved. |


## Remaining production steps

The actual 345 cards were not supplied in plaintext or unlocked locally. Verify that selection in the owner's authorized Studio session, resolve capability/layout findings, confirm book metadata and final KDP template, inspect Previewer and obtain a physical proof. Existing illustration/action capability limits remain explicit. No claim of Amazon acceptance or completed publication.

All four independent roles completed; both High findings independently re-verified resolved. No remaining Critical/High finding in this app change. App release recommended after CI; no production-book approval inferred.

# Paperback publication review · 2026-12-29

Baseline `6c4e7ac`, clean diff check. No baseline failures observed in scope. Four independent Codex reviewers inspected the initial working tree against [KDP export](../KDP_EXPORT.md) and [workflow](../DEVELOPMENT_WORKFLOW.md) after initial focused checks. Fixes and regressions are included in `414684e`. Incorporated concurrent bilingual main `35d4628` via `b2752fd` and reused its question labels. No source learning changes or baseline approvals in this feature.

The implementation reuses Studio Diagram, Piece, annotation stages, audit, jsPDF, SVG conversion, DejaVu, downloads and the authenticated vault envelope. The already locked fflate package is now a direct dependency for local ZIPs. Provider trim, metadata, keyword, barcode and cover help were consulted on 2026-12-29. No specific title template or account was verified.

## Independent findings

| Role and ID | Severity | Observation and verification |
|---|---|---|
| Product and QA/security D1, QA1 | High | Original deck audit missed reordered and absent prerequisites. Temporary selected deck now gates release independently of source fingerprints. Both reviewers rechecked the fix and missing/reversed regressions. |
| Product D2 | High | Literal answers in visible hints or question text could pass. Selected-language checks and visible/hidden regressions independently rechecked. |
| Product D3 | Medium | Repeated accepted squares and missing one/all distinction. Localized instructions and duplicate suppression rechecked by inspection. |
| Architecture ARCH-01 | Medium | Multiline answers could overflow grouped slots. Full pages for multiline or annotated answers and a regression verified. |
| Architecture ARCH-02 | Medium | Repeated hashing and retaining full DOM trees risked memory pressure. Memoization and serialized sheets rechecked. Pagination tested through 828 pages. Publishing QA retains near-limit memory measurement as follow-up because actual export evidence covers representative sizes only. |
| Architecture ARCH-03 | Low | Revision now includes review reference and rule version. Invalidation regression and code rechecked. |
| UX UX-01 | Medium | Enter twice moved different exercises. Stable keys, focus assertion and position announcements rechecked. |
| UX UX-02 | Medium | Image labels lacked context. Accessible descriptions include printed text, orientation, placement and visible marks only. Rechecked by inspection. |
| UX UX-03 | Low | Ambiguous settings locator corrected and verified in Chromium. |
| QA/security QA2 | Medium | Added excluded sentinel, manifest and sidecar checks, synthetic release-candidate flow and invalidation on edit. Extracted PDF text excluded sentinel. |
| QA/security QA3 | Medium | Generic font check tightened to Studio font names and matching descriptor/file counts. Independently rechecked. Both PDFs per profile inspected with pdffonts. |

## Evidence

- `git diff --check`, `npx vitest run tests/publication.test.ts tests/core.test.ts tests/quick-checks.test.js` initially passed 27 tests. Expanded publication file passed eight tests. After concurrent integration, `npx vitest run tests/publication.test.ts tests/bilingual.test.ts tests/quick-checks.test.js` passed 19 tests. `npm run qa:didactics` passed without baseline changes. `npm run build` passed with bundle size and dependency directive warnings.
- `CHROMIUM_PATH=/usr/bin/chromium npx playwright test publication.spec.ts --project=chromium` covers keyboard ordering, 390 px, changed settings, encryption, reopening, draft downloads, release gates, eleven files and ten hashes. Earlier iteration fixed a locator, an erroneous expected archive count and a JSX closing tag.
- Synthetic 48-board editions inspected via pdfinfo, pdffonts, pdftotext, pdftoppm and PyMuPDF. Q1 EN no bleed 100 pages at 432 × 648 pt, first pair 4/5, wrap 898.2144 × 666 pt. A1 DE bleed 104 pages at 621 × 810 pt, first reference 9/57, wrap 1258.862976 × 810 pt. One landscape wrap each. Both fonts embedded, unencrypted, interior text within margins, neutral vector fills and strokes, no raster images or annotations in interiors. Sample raster checks covered writing space, legibility, board position, reveal and reserved barcode area. No guarantee for arbitrary text, glyphs or assets.

No remaining Critical or High findings in reviewed application scope. Recommend app release after CI. Human teaching-order, translation, rights, metadata, artwork, calculator/template, print conversion, Previewer, acceptance and physical proof remain separate. No KDP submission. No unrelated game or account suites run.

# Codex implementation prompt · Dedicated KDP book export

Copy the prompt below into Codex with the current `s0h0/ChessClueStudio` checkout. Invoking it authorizes the bounded module implementation. This document itself does not implement or publish the module.

---

Implement the dedicated KDP paperback book-export module specified in `docs/KDP_EXPORT.md`. Deliver integrated Studio functionality, not only a proposal or a rescaled card-proof PDF. Complete authorized implementation, focused verification, independent reviews and documentation. Ask only for a genuinely blocking decision; absent metadata must remain explicit in a usable draft workflow.

## Baseline and governing contracts

Read `AGENTS.md`, `docs/DEVELOPMENT_WORKFLOW.md`, `docs/CONCEPT.md`, `TODO.md`, `RELEASE_NOTES.md`, `docs/KDP_EXPORT.md`, `docs/KDP.md`, `docs/OUTPUT_FORMATS.md`, `docs/CHESS_CONCEPT.md`, `docs/EXERCISE_TYPES.md`, `docs/COLOR_AND_HINT_CONCEPT.md`, `docs/CORPORATE_DESIGN.md`, `docs/SECURITY.md` and relevant learning-quality rules. Follow any later owner instructions.

Inspect current `src/model.ts`, `src/pdf.tsx`, `src/layout.tsx`, `src/board.tsx`, `src/preflight.ts`, `src/PrintCheck.tsx`, `src/main.tsx`, persistence/export utilities, `scripts/kdp.ts`, relevant tests and focused CI selection. Record the baseline revision, actual reuse opportunities and pre-existing failures. Use a feature branch and preserve unrelated local/concurrent changes.

## Scope and compatibility

- V1: left-to-right paperback; German/English separate editions; black ink/white paper; 6 × 9 and 8.5 × 11 inch presets; optional interior bleed; matte/glossy cover setting. Cover artwork can use colour.
- Exclude colour interiors, other paper types, hardcover, Kindle/EPUB, accounts, payments and automatic Amazon submission. Reject unsupported profiles explicitly.
- Preserve IDs, v2 project compatibility, current card exports, invitations, learning history, mastery, unlocks and the distinction between learning evidence and game points.
- Do not alter source exercises to make them fit. Use authorized material only. Public tests use synthetic/cleared fixtures; never commit private content, vaults, credentials or per-card private reports. A public-demo exception does not clear unrelated local files.

## Architecture and data

Introduce a separately versioned/validated `BookPublication` sidecar instead of widening card dimensions or silently changing strict v2 `Project`. Bind it to a source fingerprint and selected stable IDs/order. Provide explicit settings save/load and safe source reconciliation. Do not add plaintext autosave. Reuse approved encrypted facilities for private persistence without changing existing envelope behavior.

Separate provider geometry/rules, metadata validation, selection/plan, book-page composition, cover composition, PDF generation, preflight, ZIP packaging and controls. Reuse established TypeScript/React/Zod/SVG/PDF facilities. Add a small dependency only when justified, for example ZIP assembly. Preview and export share geometry.

Suggested organization, adapting names to current conventions:

- `src/publishing/model.ts`: versioned profile, metadata, plan and readiness.
- `src/publishing/kdp.ts`: supported versioned provider rules and precise geometry.
- `src/publishing/paginate.ts`: stable page plan and question/solution index.
- `src/publishing/pages.tsx`, `cover.tsx`: reusable vector compositions.
- `src/publishing/preflight.ts`: revision-bound technical findings and review dependencies.
- `src/publishing/export.ts`: PDFs, previews, manifest and ZIP.
- `src/publishing/BookPublishing.tsx`: integrated Studio workflow.

Do not duplicate a suitable existing abstraction just to match these suggested filenames.

## Metadata

Implement all field groups in the specification: identity, contributors/series/edition, language, ISBN mode/value and imprint, description, keywords/categories, audience/marketplace, rights/territories, prices/currencies, production choices and AI text/image/translation declarations. Preserve optionality/pending decisions. Validate matching identifiers across metadata, interior and cover.

Never invent an ISBN, author, price, category or worldwide-rights declaration. Support a pending free KDP ISBN without printing a placeholder; explain its remaining platform assignment. Escape HTML/Markdown/filenames, keep listing metadata in sidecars, and exclude account/banking/tax information.

## Content and pagination

Implement Q1 paired question/solution pages and A1 exercises followed by a solution section. The 100/120-page figures are targets, not permission to truncate. Derive final pagination and an allowed even total before computing the cover. Mirror inside/outside margins and distinguish physical/displayed page numbers. Q1's first planned question/solution spread uses physical pages 4/5. Reflow complex workbook solutions rather than forcing three per page.

Reuse FENs, orientation, current piece paths, semantic annotations, authored visible hints and independent solution scenes. Never put reveal-only answers/arrows on question pages. Include writing space and a grayscale-safe print legend. Unsupported output types fail visibly. Maintain one reliable ID-to-question/solution-page map for the index, export and manifest.

## Cover and production geometry

Use full-precision inch-derived rules from `docs/KDP_EXPORT.md`, converting to mm/PDF points only at the appropriate boundary. Check both reference examples, bleed/no-bleed and mirrored page-count-dependent gutters. Generate one back–spine–front PDF including outer bleed, from the final page count. Changed content/plan invalidates dependent cover/preflight output.

Use the specification's explicit margin origins: expanded PDF edges for bleed outside/top/bottom margins and the binding-side trim edge for the gutter. Mirror the outside bleed on recto/verso pages.

Provide front/back/spine content editing and a complete wrap preview. Keep safe text areas, conservative spine-text eligibility/measured fit and the template-approved 2 × 1.2 inch barcode reservation. Exclude guide layers and crop/trim marks. Flat front/back PNGs are previews, not KDP's cover upload files.

Use cleared source artwork rather than perspective shop photographs as print masters. Keep precise chess diagrams deterministic/vector. Check effective raster DPI at printed size. Embed fonts and handle transparency/colour honestly: inspect actual PDFs. Never claim CMYK, PDF/X, a named ICC profile, manufacturer readiness or KDP acceptance without proof. If a desired conversion cannot be verified in the runtime, record a specific limitation/manual step instead of a false pass.

## Workflow and complete package

Integrate Book Publishing into Studio's management/print area without changing learner/shop entry routes. Provide source selection/order, metadata, page settings, book/cover previews, findings and package download. Support keyboard and narrow screens; show derived dimensions/count with units.

Keep a separately labelled draft workflow for unresolved metadata/content. Release-ready export requires applicable metadata, content/review and technical checks; PDF creation alone is not approval. Never auto-approve learning content. Avoid extra confirmation dialogs for reversible edits; identify private plaintext at the deliberate download action.

Produce every deliverable in section “Required export package” of `docs/KDP_EXPORT.md`. Archive only selected publication material and its own supporting files. Include checksums, source/version provenance, selected IDs/order and complete page references. Report actual reproducibility guarantees; timestamps are not content changes. Abort cleanly on rendering/archive failure; never advertise a partial package as complete.

Exclude the manifest itself and enclosing ZIP from its payload hash list; deliver any archive digest separately.

Export stays local. Do not log into KDP, upload/submit a title, purchase a proof or enable payments. Generate the manual upload checklist instead.

## Tests only when needed

Start with `git diff --check` and new/changed focused tests. Do not run full suites or builds repeatedly during iteration. Do not modify global CI policy, raise visual tolerances or auto-refresh unrelated baselines.

Required risk-based evidence:

1. Geometry/pagination: both reference profiles, bleed/no-bleed, 150/151 gutter boundary, even-page finalization, spine eligibility/fit and invalid combinations.
2. Contracts: metadata/printed-field consistency, pending versus invalid ISBN, source mismatch, missing/duplicated IDs, page references, stale preflight, escaping and safe package contents.
3. One representative actual PDF/package export per supported profile: counts/sizes, fonts, clipping, ordering, grayscale legibility and wrap geometry. Inspect/rasterize with available PDF tools; state blocked checks.
4. One targeted browser flow covering configure → preview → validate → download → reopen settings, including appropriate keyboard/mobile assertions.
5. Existing chess/didactic checks and independent review when exercises, accepted answers, hints, ordering, prerequisites or learning metadata change. Preserve baseline approval rules. Do not run room/game/account regressions unless shared behavior changes or a concrete failure justifies them.

Integrate relevant tests with current focused CI selection if necessary; do not create a second exhaustive release workflow. Pure documentation follow-ups need diff/link checks only. Reviewers should rerun checks only for a distinct concern, not merely duplicate established evidence.

## Independent review and delivery

After implementation and initial focused verification, launch four independent read/test-only reviewers under `docs/DEVELOPMENT_WORKFLOW.md`: product/chess/didactics, architecture, UX/accessibility and QA/security. Each first inspects actual changes without the others' conclusions. Resolve Critical/High findings, add meaningful regressions, rerun affected checks and obtain independent re-review. Record justified Medium/Low deferrals and unavailable checks honestly.

Update `TODO.md`, relevant concepts, user-visible release notes and Journey status. Keep private evidence out of public reports. Deliver reviewable commits and a PR with scope, exact checks, findings and limitations. Apply current owner release preferences without re-requesting existing approval, while keeping KDP submission, rights/content decisions and physical print approval separate. Verify affected Studio behavior after any authorized app deployment.

Done means an integrated downloadable module, both supported profiles, a complete consistent package, preserved existing behavior, focused verification and independent review evidence. Do not mark the book accepted by KDP or physically print-approved until those steps actually occur.

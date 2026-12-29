# First-topic worksheets · Implementation and review

Baseline: `3298c7468eac2868c07bd13b5de9ea381abb50be`. Scope: five original public A4 worksheets for printed learning objective `mini-01` / module M01, five matching solution pages, eight moderation slides, consistent authoring guidelines and the `#arbeitsblaetter` preview/download route. No changes to existing card content, objectives, Academy attempts, invitations, points, vaults or mastery policy.

## Acceptance and implementation

- Exactly five A4 learner pages, also individually downloadable; separate answers and adult presentation.
- All first-topic substantive subskills introduced before mixed application; multiple-answer transfer rubrics, assistance-sensitive observation and no automatic mastery claim.
- Lively, uncluttered monochrome layout, exact empty-board geometry and source/preview/PDF consistency. Existing full-colour card products remain separate.
- All ten topic identities use the same catalogue structure, with unavailable packs clearly labelled.
- Persistent progress, older invitations and game scores unaffected; no analytics or new storage writes.

Architecture: original worksheet JSON → constrained empty-board PDF adapter → PDFs, PNG previews and generated public registry → lazy web catalogue. No private source data is accessed. Source/compositor fingerprints in every PDF detect stale generated assets. The repository's shared didactic gate and worksheet-specific checks have distinct scopes.

## Initial verification

- `python design/worksheets/validate.py`: square shades, in-bounds route endpoints, line/row/diagonal semantics, coordinate answers, five open rubrics, page counts, dimensions, grayscale-only colour operators, text bounds and source/registry checks passed.
- `npx vitest run tests/worksheets.test.ts tests/navigation.test.ts`: five tests passed.
- `npm run build`: passed; existing dependency/chunk-size warnings remain.
- Focused Chromium: five learner previews/downloads and all three pack PDFs checked at 320 px on the standalone page and 1280 px in Studio, planned topics, accessibility scan, no progress/scoring writes; existing 320 px main-menu navigation passed. Three tests passed.
- Visual inspection: all five learner pages, matching route solution page and a representative teaching slide; final complete contact-sheet review recorded below when complete.
- `npm run qa:didactics`: all existing exercise/scope fingerprints unchanged; `baseline/logic` differs because `src/product.tsx` adds only a lazy worksheet route, CSS and navigation. The logic snapshot is deliberately **not** accepted until independent reviewers inspect this integration. No trainer approval is asserted.

## Independent reviews

Four separate read-only review agents inspected the actual implementation independently before seeing each other's conclusions. Initial implementation: `4a21dd0`; content/integrity remediation: `445f618`; print-margin correction: `0c1b16d`.

| Reviewer / provenance | Scope and evidence | Outcome |
| --- | --- | --- |
| `worksheet_domain_review` | Recomputed all ten closed answers; inspected all learner previews, all answer/presentation text and selected PDF pages; ran validator and four Python regressions. Re-reviewed `445f618`. | No Critical/High findings. WS-DID-01–04 verified resolved. Only first-topic teaching-preview scope recommended. |
| `worksheet_architecture_review` | Actual adapter/source/registry, URL handling, capability boundaries and CI; validator and focused tests. Re-reviewed `445f618`. | No Critical/High findings. WS-ARCH-01–02 verified resolved. |
| `worksheet_ux_review` | All five learner previews, desktop/mobile screenshots, slides 1/5/8, solution page 3, UI/CSS and guidance; independently ran validator. | No Critical/High findings. Labelled draft recommended; actual copier, projection and learner observation remain open. Final margin-only recheck recorded below. |
| `worksheet_qa_review` | Actual source/PDF integrity, CI, no active PDF content or new persistence/network sinks; independently ran validator, four Python regressions, eleven focused Vitest tests and shared audit at `445f618`. | No blocking findings. Confirmed five learner pages, five solution pages, eight slides and no private source data. |

Resolved findings:

- **WS-DID-01 · Medium:** neighbouring squares were ambiguous. Prompt and explanation now explicitly use horizontal/vertical neighbours; diagonal neighbours are not incorrectly classified.
- **WS-DID-02 · Medium:** open three-step route omitted allowed directions. Prompt now explicitly permits right/left/up/down, matching its rubric.
- **WS-DID-03 · Low:** internal English answer keys on solution page 5 are now localized as Feld/Farbe.
- **WS-DID-04 · Low:** distant diagonal task is now titled “Schräger Weg”.
- **WS-ARCH-01 · Medium:** stale generated registry/preview detection now compares all source-derived text, the source/compositor fingerprint and hashes for every published PDF/PNG.
- **WS-ARCH-02 · Medium:** answer descriptions and diagonal origins now derive from task data rather than fixed coordinates or labels. Regression cases vary symbols, origins and line order.

All four reviewers independently confirmed that accepting only `baseline.logic = 3402fa71bd915b9ca87bed9bcf7249ac201978b689b98617adde028151a35467` is justified for the inspected additive route/CSS/navigation integration. The implementation agent updated exactly that field after review, preserving every existing exercise/scope fingerprint and pending trainer approval. This is technical snapshot acceptance, not educational approval.

The final margin correction moves A4 header/footer metadata inside the 12 mm text-safe region. Geometry/source/artifact checks pass with stricter text bounds. Learner tasks, board geometry and existing learning/game code remain unchanged.

Final UX re-review of `0c1b16d` found no new clipping/overlap in learner previews 1/2 or the rendered solution footer. Independent measurements across all ten A4 pages confirmed 13.25 mm top and 12.41 mm bottom text clearance. Final worksheet validator, four Python regressions and eleven focused unit tests pass; the shared audit passes with no changed fingerprints and human approval still pending. All learner pages and contact sheets covering all answer pages and eight slides have been visually inspected; corrected text/footers were rechecked after regeneration.

## Concurrent main integration

PR #96 advanced main to `d1f33d2` during this work. Its Deck 01 editorial update, card renderer/model changes, public master, existing proofs and documentation are preserved. Analysis was refreshed to the current 24 diagram/eight choice-card inventory, nine-page series PDF and sixteen-page card proof. Documentation conflicts retain both sets of changes. The worksheet source is separately authored and unchanged by this integration. The current-baseline technical logic fingerprint requires the same scoped independent QA check before acceptance; no content fingerprints are reset.

## Approval boundaries

This is an explicitly labelled public teaching draft. Qualified human trainer review, representative learner observation, retention checks and an actual-size black-and-white copier/print proof remain pending. Only first-topic PDFs are present; no claim that all ten topics are authored or approved. Print PDF tagging/accessibility is limited; the web offers instruction text, and spatial activities may require a real board and an assisting adult.

Final independent QA integration check against `d1f33d2` approved changing only `baseline.logic` to `cd0453db9587edc679c82b244733d0aa340cc0f7539cb8ed593e1c73a00ef53c`. The unchanged worksheet route is the only modified shared-logic input relative to that base. Existing exercise/scope fingerprints and pending human approval are preserved.

CI caught a packaging-only failure after its content/PDF/browser checks passed: placing `.gitattributes` inside `public/worksheets` caused Vite to copy a hidden Git metadata file into the site. The unchanged artifact security guard correctly rejected it. Removed the redundant public metadata file, added a scoped worksheet PDF rule alongside the existing root attributes, and added a worksheet validation check rejecting hidden/symlinked public entries. No publication guard was relaxed; generated PDF/PNG bytes and exercise fingerprints are unchanged.

Independent QA rechecked the packaging fix: the worksheet validator and unchanged artifact-digest guard passed; no PDF/PNG/source/manifest/runtime bytes changed. The scoped root Git attribute is outside the site output and preserves the existing KDP rule. No further publication blocker was identified.

PR #98 advanced main to `21a3d03` before the worksheet PR could run again. All existing Deck 01 guidance/renderer/master changes were preserved; no worksheet artifacts or runtime behavior changed. Independent QA again verified that only the additive worksheet integration differs from shared logic inputs and approved only `baseline.logic = 353390db6031378bee39b6a327a0225cdc9cbb8cf4c71bcc4a200b93e772ef4a`. All other fingerprints and pending human approvals remain intact.

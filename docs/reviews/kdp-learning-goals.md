# KDP learning goal selection

Reviewed the picker and shared format check against cc3282a. No curriculum, renderer or saved format changes.

- `git diff --check` passed.
- `vitest run tests/publication.test.ts` passed all 12 cases.
- Chromium with Vite dev server passed `e2e/publication.spec.ts -g "combines Lernziele"` using a synthetic reverse JPEG. The test covers partial selection, two goals, removal, source order, preview and clearing.

Four independent AI reviews found no blockers. Product confirmed consistency with Card Admin. Architecture checked ordering, fingerprints and invalidation. UX checked native controls and mixed states. QA/security checked preflight enforcement and identified a remaining test gap for reopening unsupported selections. A live announcement for bulk selection totals is deferred because the visible counts and native states already update.

No human sign-off, full release checks, physical proof or deployment assessed.

## Whole modules and pocket previews

Against fccd8dd, only modules are selectable. The first public module has 32 supported exercises. Rules and story inserts are excluded. Existing books offer explicit removal. Selection totals now use a live region.

Diff and static proof checks passed. All 17 publication tests passed. Chromium covered both book plans and settings, parent selection and removal, a synthetic pawn and paired boards, and the German M01 preview. A combined M01 and M02 preview rendered 64 exercises and both boards on page 13.

Four independent AI reviews reported no blockers. Product confirmed the module mapping and insert scope. Architecture checked saved bindings and shared SVG output. UX recommended explaining older mixed selections inline, currently documented in the guide. QA noted missing automated coverage for older unsupported selections and the widest gutter. Verify paired boards and opaque pawn highlights in a physical proof. No content approvals changed.

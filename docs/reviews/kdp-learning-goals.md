# KDP learning goal selection

Reviewed the picker and shared format check against cc3282a. No curriculum, renderer or saved format changes.

- `git diff --check` passed.
- `vitest run tests/publication.test.ts` passed all 12 cases.
- Chromium with Vite dev server passed `e2e/publication.spec.ts -g "combines Lernziele"` using a synthetic reverse JPEG. The test covers partial selection, two goals, removal, source order, preview and clearing.

Four independent AI reviews found no blockers. Product confirmed consistency with Card Admin. Architecture checked ordering, fingerprints and invalidation. UX checked native controls and mixed states. QA/security checked preflight enforcement and identified a remaining test gap for reopening unsupported selections. A live announcement for bulk selection totals is deferred because the visible counts and native states already update.

No human sign-off, full release checks, physical proof or deployment assessed.

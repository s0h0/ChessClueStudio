# Paperback metadata prefill

Initial working tree against `60a2381`, integrated with new cover text on `ed62036`, implementation `d0e44c1`. Scope is draft metadata, edition changes and preflight. Existing v1 settings remain readable. No learning or project data changes.

Four independent read-only Codex reviews found no Critical or High defects.

- Product P1 and UX-P1 (Medium) found that accepted copy could survive a plan change. Automatic suggestions now refresh and require renewed acceptance. Both reviewers rechecked this and the retained manual edits.
- Product P2 (Low) requested disclosure of AI-generated copy. Added and rechecked with German cover references.
- UX-P2 (Low) requested programmatic field status. Added aria-describedby and rechecked.
- QA-P1 (Medium) found a pricing risk after a market or currency change. Automatic price now clears on incompatible market, currency or price basis. QA rechecked the implementation and regression.
- Architecture PREF-ARCH-01 (Low) identified a hard dependency on offer IDs. Missing offers now leave pricing empty. Focused CI watches pricing and cover inputs.

Checks passed with git diff --check, npx vitest run tests/publication.test.ts tests/quick-checks.test.js (17), npx tsc --noEmit and both publication.spec.ts Chromium cases against a local Vite development server. An initial JSON import error in Playwright was resolved with an explicit JSON import attribute. Coverage includes legacy settings, template switches, unconfirmed suggestions, retained edits, encrypted reopening and the release gate. Human review of commercial decisions and disclosures remains open. See [book workflow](../KDP_EXPORT.md).

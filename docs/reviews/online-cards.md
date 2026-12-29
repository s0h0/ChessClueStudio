# Online cards and room flow

Based on 5e10503. The previous play cards provided little visual separation between question, choice and solution. The goal was to read the round and question at 360 px and desktop widths, separate context from correctness and keep the solution hidden until reveal. Shared DE/EN components render plain text and styled spans. Printed cards, exercise data, objectives, sequence, scoring, progress and network messages are unchanged.

## Independent AI review and corrections

Four separate reviewers inspected the implementation after the initial build, 105 tests, 35 browser checks and a Team match. No critical or high findings. All four checked their fixes again.

- R1 chess and didactics verified reveal timing and diagram semantics. R1 and R3 found the mobile action obscured a fork target. Moving it below results keeps the board unobstructed.
- R2 architecture verified presentation boundaries and the new audit coverage for CardText and Online. R1, R2 and R4 found sets in the final history could be read as moves. History lacks format information, so it uses neutral commas. Round solutions retain arrows for sequences.
- R3 UX checked phone and desktop screenshots and keyboard focus. Restored a visible focus outline.
- R4 QA and security found no new data transfers. Added tests for incorrect, missing and team responses and for waiting on another player.

## Verification

Only the logic fingerprint changed after review of rendering and audit coverage. No lesson or policy changes. This review covers public presentation only. Human playtesting remains open. See GitHub Actions for cross-browser, publication and deployment status.

- Passed `npm run typecheck:rooms`, `npm run build`, `npm run qa:didactics` and `npm test` (106 tests, after a recall simulation timed out under concurrent load and passed on rerun).
- Passed `npx playwright test -c playwright.local.ts e2e/{room,pool,academy,local,studio,suite}.spec.ts` (35 Chromium tests using the installed browser).
- Passed `MODE=Team node scripts/cards.local.mjs` and `MODE=Turnier node scripts/cards.local.mjs` with the room script configured for system Chromium. Checked local two-player screenshots at 360 and 1350 px.

# Online room review

Scope covers the public quiz only, from a0fcf07 through c1dd8bf, with remediation reviewed at 42973cd. Acceptance criteria are in [the concept](../CONCEPT.md). Four separate AI reviewers inspected the implementation independently. They rechecked their own findings. These assessments cover a quiz preview. Human approval and deployment are pending.

| Role | Evidence and findings | Disposition |
| --- | --- | --- |
| R1 Product and chess | Reviewed all modes, 36 generated sessions across levels and lengths and bishop defence for 32 seeds with chess.js. R1-01 Medium leaving resets the match, R1-02 Low timeouts read as wrong, R1-03 Low repeated templates unclear. | Resolved by exit confirmation, lobby disclosures and separate timeout wording. Source rechecked. |
| R2 Architecture | Reproduced overlapping disconnects. R2-01 High unbounded retry, R2-02 Medium shared eviction time, R2-03 Medium duplicate-tab loop. | Verified retry deadline, per-seat expiry and explicit displacement. Reran 15 online tests. |
| R3 Mobile and accessibility | Two 320 × 640 Chromium profiles. UX-01 High 64 keyboard stops and ambiguous pieces, UX-02 Medium readiness below QR, UX-03 Medium missing phase feedback. | Verified one tab stop, arrows, Enter and Tab confirmation, German labels, focused question and solution and controls at 478 px. |
| R4 QA and security | Reviewed server, TURN configuration and both transports. R4-01 High retry and R4-02 Medium tab displacement overlap R2. R4-03 Medium malformed peer state. | Rechecked fixes including schema validation and independently reran all 34 tests. |

## Didactic impact

The five public exercises, their answer keys, board semantics and hints are unchanged. Coordinates require reading from Black's perspective. Pawn capture and rook obstruction require movement rules. Blocking check assumes line attacks and king safety. The knight fork requires a geometric double attack. These are isolated skills. The basics filter repeats the first three and tactics repeats the last two. Mixed retains their sequence. Longer games alternate reflections, giving little evidence of transfer. No prerequisites are taught or assessed for mastery. Training offers an optional clue before the common explanation. Blitz and survival can penalize reading or motor speed. Their rewards measure game performance only. CC-FINDING-001 remains open. Human calibration and learner observation remain necessary. No private data was evaluated.

## Implementation checks

- npm run build, npm run typecheck:rooms and npm test passed with 34 tests.
- npm run e2e -- --project chromium passed 16 existing scenarios. node scripts/check-proofs.mjs verified the two generated proof files.
- scripts/check-rooms.mjs exercised all six modes with isolated Chromium contexts at 360 × 800. The three-player test included a code, an invitation link, a reload, a forced WebSocket interruption, synchronized rounds and a rematch. PeerServer also passed guest reload and rematch.
- A separate relay-only Chromium run passed five rounds and rematch with local coturn, temporary credentials and both browsers reporting relay candidates. Verified rejection of the ICE request without a permitted origin. This does not cover real network separation or production certificates.
- Physical devices, real screen readers, independent mobile networks, production limits, hosting, public rollout and human review remain open.

## Nickname and leaderboard follow-up

A targeted independent QA review covered nickname input, network validation and final standings because the follow-up retains the existing scoring and room lifecycle. The reviewer independently passed 36 tests and found no blockers. The compatibility finding for previously stored numeric profiles led to a recovery guard and browser regression coverage. New cases cover generated defaults, invalid and duplicate names, ranking ties and survival priority. Names are chosen by participants and visible in the private room. Character validation does not moderate meaning.

## Academy beta integration

Merged the Academy release at 1419cd9 with the reviewed online branch at 5a539c3. The online board now uses the Academy shared accessible interface for keyboard focus and labels. The deterministic check reported only the aggregate logic fingerprint. The two changed inputs are arena.tsx (room route and button) and product.tsx (instructions). The scope and individual fixtures matched, all three audited groups reported zero findings, and no exercise, ordering, prerequisite, mastery or policy change was made. Independent product review confirmed the technical snapshot update. This is a technical beta comparison, with no change to trainer approval.

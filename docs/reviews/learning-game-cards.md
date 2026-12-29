# Learning game cards · 2026-12-29

Requested change: simplify the online question/answer layout with a professional 3D-game appearance. Baseline: `50a66022e537f445a9759c55348e8e15f867e46c`, successful Pages run `52480507557`; verified remote rollback tag `pages/50a6602` points to that commit.

## Scope and acceptance

Presentation-only changes in `src/learning/academy.css`, plus focused browser coverage. Both embedded `/#learn` and standalone `/spiel/#learn` receive the same existing stylesheet. No question data, answer handlers, curriculum order, persistence keys, points, invitations, board geometry or print renderer changed.

- One clear question and compact progress indicator; a raised, front-facing board with undistorted square hit targets.
- Board beside question/feedback on wide screens; question, board and feedback stacked below 840px of available Academy width.
- No horizontal overflow at 320, 390, 768 and 1280px; at least 44px hint/action targets. Long explanations remain available through vertical scrolling.
- Immediate square submission, keyboard navigation, optional hints, correct/incorrect feedback and saved progress remain functional.
- Comparison, knowledge and detective repair cards remain readable. Preserve semantic marks, answer tokens and orientation labels.
- No new dependency, animation, external request or storage migration.

Implementation plan: use scoped CSS around existing semantic DOM, verify real lesson/practice behavior and screenshots, obtain four independent reviews, then publish through the existing quick-check workflow and inspect the deployed learning flow.

## Independent reviews

Four separate read/test-only AI agents inspected actual implementation and evidence independently before receiving other conclusions. These reviews assess this presentation change; they do not replace the existing human trainer/content approvals.

| Reviewer | Evidence and scope | Result |
| --- | --- | --- |
| `/root/learning_product_review` | Actual CSS/Academy/Player DOM, desktop/mobile question and feedback screenshots; independent Chromium detective repair flow at 390px | LGP-001 found, fixed and independently verified; no remaining blocking product/didactic presentation findings |
| `/root/learning_architecture_review` | Actual diff, scoped stylesheet delivery through ShadowRoot and standalone entries, square geometry, screenshots; diff check | No blocking architecture findings; LC-ARCH-01 maintenance follow-up |
| `/root/learning_ux_review` | Actual CSS/DOM/test assertions and desktop/mobile question, result, comparison and knowledge screenshots | No Critical/High findings; UX-LC-01 narrow-screen scrolling follow-up |
| `/root/learning_qa_review` | Actual diff/tests; independent Chromium compare/fact at 390px and detective repair at 320px, overflow and axe checks | No blocking QA/security findings; zero serious/critical axe violations in those probes |

Reviewed scope: baseline above plus the game-stage CSS and focused test. Product and QA verified the shared-card fix at CSS SHA-256 `364b4b0a59bfef96bf44b1fb0269cbbfabac8a74c59376a777a0c7c6a9eda56d`. Architecture re-reviewed final CSS SHA-256 `73fb0603d936172354cb96872472dd9349fb3e4e61f0a44b7dc84f614996b29f`, including explicit grid placement and the tablet stacking threshold correction from 740px to 840px. The focused 768px interaction check passed after that correction.

| Finding | Severity | Evidence, fix or follow-up | Status |
| --- | --- | --- | --- |
| LGP-001 | High | Detective repair instructions inherited dark text on the new dark board area. Set `.pool-boards` copy to `#f3eff9`, keeping captions dark on the light frame. Independent product and QA probes confirmed readable text and preserved board coordinates. | Resolved; independently verified |
| UX-LC-01 | Low | At 320×640, hint/instruction controls and long answer explanations require scrolling. No clipping or overflow; retain square size and 44px actions. Evaluate hint placement with learners in a later mobile refinement. Owner: product/UX backlog. | Deferred, non-blocking |
| LC-ARCH-01 | Low | Existing lesson rules remain beneath the scoped new override section. Explicit `display:grid` now removes shared-card mobile flex ambiguity. Consolidating the remaining legacy rules would broaden this visual change. Owner: stylesheet maintenance backlog. | Partially remediated; consolidation deferred |

## Verification and release

Initial rendered checks confirmed the new board frame, desktop composition and narrow-screen layout. The existing mobile Academy regression passed. The first new test run used an incorrect expectation that reloading restores an already revealed wrong answer; existing resume behavior intentionally opens a new retry. The test now checks preserved evidence and the resumed interactive exercise instead. No resume logic was changed.

The public deterministic didactic audit passed without changed content or logic fingerprints. Its pre-existing pending human trainer approval and coverage limitations remain unchanged. TypeScript validation and diff checks passed.

Six focused Chromium cases passed after fixes: the existing mobile Academy regression; the new interaction checks at 320, 390, 768 and 1280px; and shared mobile comparison, knowledge and detective repair cards. They exercise keyboard submission, hints, wrong and correct feedback, reload/persisted evidence, square geometry, responsive placement and overflow. New interaction checks reported no serious/critical axe violations.

Twelve affected Chromium reference cases passed while regenerating the intentionally changed task/hint/result screenshots at four sizes. Only those twelve baselines changed. Desktop and mobile output was visually inspected; overview, menu, Studio, shop and multiplayer baselines remain untouched. Local browser execution used the available headless Chromium runtime; pinned CI and comprehensive cross-browser regression remain separate evidence.

The feature PR and its Pages/check runs record publication status. The previous verified live commit is preserved by `pages/50a6602`. Physical touch use, screen-reader use with a human and new learner usability testing were not performed. Existing human trainer/content approvals remain separate.

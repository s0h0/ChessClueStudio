# Card Game page review

The shop previously showed two physical decks without a dedicated route. Acceptance covers direct navigation, both catalogue items and images, a playable example for each, rules with scoring and a final map of the eight modules plus knowledge. Reuse public examples, shop data and rules. Keep online play, checkout, progress and private data separate.

## Independent AI review

Four separate reviewers inspected the change. None reported a critical or high issue.

- Product and chess. The sole mating move is protected by the bishop. Clarified when to sort the starter deck for balanced play.
- Architecture. Selected both supported products by ID to preserve example order. The pinned public puzzle must remain available. The browser test exercises this dependency.
- Accessibility. Restored keyboard focus after solving and resetting. Named the two deck buttons individually. Screen reader testing remains open.
- QA and security. No new external data flow. Check decoded image width in the browser test.

## Didactic scope and verification

Basics rehearses coordinates before identifying movement and uses the existing feedback and point sequence. Advanced assumes legal moves and check. It uses public Lichess CC0 exercise 004iZ. The explanation identifies why capture and escape fail. A single position cannot establish transfer. The map describes the curriculum concept, not verified coverage of printed decks. No changes to prerequisites, pool, mastery or downstream progression.

Navigation unit tests and the focused Chromium test passed against Vite, including rejected and accepted moves, keyboard focus, rules and widths from 320 to 1280 pixels. Desktop and mobile screenshots inspected. No full regression or print check. The didactic audit includes the new component and reports a changed logic fingerprint. Baseline unchanged. Trainer approval, human playtest, product validation and deployment remain pending.

## Technical snapshot review for Pages

The sole changed key was logic. Reviewed the added route, the inclusion of CardGame in the audit and its use of the existing practice flow and chess.js legal moves for the fixed, single-solution position. Verified the protected mating square, explanation, keyboard retry and catalogue bindings. Accepted only that technical fingerprint for the public demo. No trainer approval is asserted. The separate mini-deck concepts on main remain outside the shop catalogue.

## Basics catalogue navigation

This small read-only navigation change reuses the ten public mini-decks without changes to questions, objectives, sequence or answer logic. Compared metadata and task counts to the default master, and prerequisites to the mini-deck concept. The separate 164-card shop draft is labelled separately. The sole technical snapshot change covers links in CardGame and route selection in product. Accepted after diff inspection and independent QA review with no blockers. No change to trainer approval. Focused Chromium checks verified all three tile links, back navigation, topic disclosure and mobile reload. The existing image filename test requires production assets and is checked in Pages CI.

## Individual packs and collection

Compared the ten pack motifs, titles and colours with the public deck list. The total counts exercises only. The five existing action types are shown without promising quantities or prices. All artwork is a web concept using the existing mascot and Lucide icons. No print or sales approval.

Independent domain, architecture, UX and QA reviews found no high or critical issues. Clarified the two separate shop concepts and the relationship between the curriculum and the decks. Placed the collection first, moved the action cards off the tenth spine, keyed artwork by deck ID and tested each title. Inspected desktop and mobile layouts. All three targeted Chromium cases passed. Reviewed and accepted only the technical logic fingerprint for the gallery, links and passing existing action descriptions into the catalogue. No changes to exercise content, progression, scoring or trainer approval.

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

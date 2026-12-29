# Bilingual Studio master

## Editing rules

Edit the active translation pairs in `public/ChessClueMaster.json`. Keep the same learning objective, position, side to move, legal continuation, rationale, hint strength, points and correct option ID. Translate options by ID. Keep rank, file, diagonal, check, checkmate and stalemate distinct. Use German and English piece initials in their respective move notation. Keep references in the same order. Check idiom and meaning manually on both sides. A passing structural test cannot establish equivalence of arbitrary prose.

Use `[role|text]` for the same concept in both languages. Text and boards share the project palette. Use focus for the subject, candidate for a clue, legal for possible moves, threat for danger and defense for protection. Reserve solution, correct and incorrect for the reverse. Avoid hinting at answers through a warning on one alternative. Keep unmarked text when no emphasis is needed. Use coordinates or names so the exercise works without color.

Every colored coordinate on a side with a board must match a visible square or, absent a square, an arrow destination. The public master also requires a span for each marked target named in questions or answers. Conceptual solutions such as yes/no do not need a square. Group labels require a visible matching role. Captions are plain text. Retained import records and words embedded in existing images are outside the parser. English clues explain German picture labels where needed. Independent checks of artwork and conceptual labels remain necessary.

## Verification and release scope

- 300 public Studio cards across four decks. 289 changed card fingerprints relative to 6c4e7ac. Retained IDs, choice keys and image assignments. Reviewed questions, replies, hints, options, explanations and marked squares. Aligned board targets, removed obsolete formatting and corrected notation. 199 cards use 431 semantic spans in each language.
- Run `npx vitest run tests/bilingual.test.ts tests/master-cards.test.ts` before publication. Source checks precede import cleanup. The shared editor and audit check translation pairs. Print Studio → Validate batch checks both languages at the selected geometry. For drafts uncheck Approved only. CI also runs `e2e/bilingual.spec.ts` against built Studio on master or layout changes.
- Chromium checked 1,200 sides with release fonts, including a separate negative test for English overflow when German is selected. All 40 mate sequences were replayed and checked in both languages. Four independent AI reviews covered chess, architecture, accessibility and QA. Resolved the browser selector failure and verified the fix independently. Addressed ambiguous initials, duplicate choice labels, misleading danger marks, terminology, missing group checks and variation order. Arbitrary color words and text baked into images still require human review.
- The stricter validator found 250 additional issues on the old master. All resolved, along with six terminology warnings classified as blockers. The separate Studio audit retains 535 blockers (518 missing explanation fields, 10 sources, five rating or points issues and two prerequisites) and 456 warnings. No new audit findings. No approvals granted. Human trainer review and paper proof remain open.
- The Academy, quiz and sample audit returned zero findings and unchanged content fingerprints. Reviewed and updated only the technical logic digest to include the new shared validator. Academy learning policy, progress and content are unchanged.

## Navigation follow-up

Catalogue titles, deck order and preview selectors show readable question labels without editing syntax. The adjacent SVG retains the original palette and emphasis. This display-only follow-up shares one text helper and a Chromium regression check. It changes no stored text or rendering geometry and needs only a focused UI check.

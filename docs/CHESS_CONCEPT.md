# Chess curriculum and content concept
Status: proposed specification; not implemented or approved.
## Progression
1. Board orientation, coordinates, colors, pieces and setup.
2. Piece movement, captures, obstacles, legal destinations and material.
3. Check, escape, mate, stalemate, castling, promotion, en passant and draws.
4. Safe captures, attackers/defenders, hanging pieces and opponent threats.
5. Mate in one, forks, pins, skewers, discovered attacks, double checks, defensive tactics; then multi-move combinations.
6. Opening principles, development, center, king safety.
7. Basic mating techniques, pawn endings, opposition and promotion races.
8. Planning, piece coordination, positional evaluation and mixed transfer exercises.
Each module has stable IDs, prerequisites, measurable objectives, difficulty bands, examples, practice, review and mastery criteria. Sequence is provisional pending trainer review; difficulty is independent of age.
## Pedagogy
One clear objective per beginner task; short child-friendly language, progressive hints, explanations of why and common misconceptions, accessible non-color-only cues, localized terminology and independent chess/didactic/language review. Progress from recognize to apply to explain and transfer. Support repetition and optional untimed practice.
## References
ChessKid official lessons https://www.chesskid.com/learn/lessons and vision/training https://www.chesskid.com/learn/articles/how-chesskid-helps-you-improve-over-the-board inform progression and coordinates. Lichess https://lichess.org/learn and Fritz & Fertig are further benchmark candidates. Create original content; do not copy proprietary puzzles or assets. Inventory existing private dataset before finalizing coverage. No individual production puzzles in this public repository.

## Module and difficulty model
Proposed stable module IDs and sequence (not final):
- M01 Board and pieces: recognize squares, coordinates, pieces and starting setup.
- M02 Movement and capture: apply piece movement, obstacles and material values.
- M03 Rules and king safety: check, legal replies, mate, stalemate and special moves.
- M04 Tactical foundations: threats, safe captures, attackers and defenders.
- M05 Tactical patterns: forks, pins, skewers, discovered attacks and combinations.
- M06 Opening principles: center, development and king safety.
- M07 Endgames: basic mates, pawn promotion, opposition.
- M08 Strategy and mixed practice: coordination, planning and transfer.
Each module contains ordered lessons and objective IDs, prerequisite objectives, recommended progression, review exercises and mastery criteria. Modules may overlap; prerequisites are objective-based, not a rigid global lock.
Independent difficulty scale D1–D5: recognize with clear cues; apply one rule; combine concepts with reduced hints; calculate alternatives or sequences; transfer to unfamiliar positions. Calibrate per objective using cognitive load, distractors, branching and calculation depth; do not equate module number, age or hint availability with difficulty. Track supported vs unaided success separately.
Canonical exercise metadata: primary objective, optional secondary objectives, module IDs, difficulty, prerequisite IDs, recommended order and hint policy. Stable IDs independent of translated labels. Support module-specific and mixed decks, difficulty filtering, progressive workbook chapters and later mastery-based digital recommendations. Review coverage matrix (module × objective × difficulty × exercise type) for gaps and duplicates. Map legacy classifications before changing them; preserve source values. First release implements classification and selection for printable cards, not adaptive learning. Curriculum and difficulty calibration require trainer review.

## Five-stage instructional progression
Use as a default authoring scaffold per learning objective, not a mandatory five-exercise sequence or a replacement for D1–D5 difficulty.
- P1 Discover: introduce and recognize the concept using a worked example, visual cues and simple language.
- P2 Guided application: practice on an isolated or simplified board with relevant pieces and optional hints.
- P3 Generalize: recognize the underlying rule across varied orientations, symbols, diagrams or verbal examples; fade guidance. Abstract notation is optional, not a prerequisite to full-board practice.
- P4 Contextual application: apply the concept in realistic full-board positions with relevant distractors and independently select a solution.
- P5 Transfer and consolidation: apply in unfamiliar or mixed situations, explain reasoning where appropriate, revisit later and correct misconceptions.
Example knight fork: recognize a demonstrated fork; find one on a sparse board; identify the pattern in varied configurations; find a fork in a realistic position; distinguish a sound fork from a tempting but unsound one. For coordinate recognition or piece names, use only meaningful stages; do not manufacture advanced tasks. For openings and endgames, contextual application can precede abstraction; endgames need not contain many pieces. Allow loops, skipped stages and differentiated support.
Metadata: instructionalStage (P1–P5), objectiveId, difficulty (independent), contextComplexity, scaffolding/hint policy, prerequisite objectives and mastery evidence. Assess unaided performance separately from supported practice. For each objective document applicable stages and rationale for omissions; review progression, answer leakage and transfer. Card Studio supports stage filtering and ordered decks; adaptive sequencing remains future scope. Proposed model requires trainer validation and legacy mapping.

## Chess Knowledge & Fun (approved concept)
Add an independent knowledge module and optional standalone/mixed deck, spanning deck-relative levels 1–5: board facts, conventional material values, terminology including Chess English, history, notable games and players, curious facts and playful reasoning or estimation. Example: which piece type remains on its starting square color throughout its moves? Bishop. Use single/multiple-choice or other supported formats; clearly specify assumptions (material values are conventional, not absolute). Each factual item needs a verifiable source, concise explanation and independent review; avoid ambiguous trivia and unstable records without an as-of date. Knowledge difficulty is independent of playing strength; instructional stages apply only where meaningful. Preserve existing general-knowledge legacy cards and map them before migration.

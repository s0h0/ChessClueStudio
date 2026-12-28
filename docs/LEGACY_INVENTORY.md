# Legacy inventory — 2026-12-28
Read-only audit of private MASTER CSV; aggregate metadata only, no production exercises. 169 records, 33 columns, all records correct width, unique IDs.
## Existing classifications
Modules: General 9; Board basics 8; Piece movement 59; Tactics 41; Rules 48; Checkmate patterns 4.
Difficulty 1–5: 50, 51, 40, 18, 10.
Question/answer type counts: multiple choice 64, diagram 96, image 8, multigram 1. Legacy spelling must be mapped explicitly.
Topics include pawn movement 25, thinking habit 40, checkmate 20, check 14, castling 9, en passant 4, promotion 3. Existing modules are not equivalent to proposed curriculum; map at objective level, not by label alone. Opening/endgame/strategy coverage not explicitly identifiable from topic labels; inspect individual content before declaring gaps.
## Structural and quality findings
All 169 have both language question/answer fields populated; sample German answers contain mixed English/German and grammatical defects. Full bilingual editorial review required. 64 multiple-choice records have matching option counts and in-range zero-based answer indexes; index distribution 40/7/10/7 indicates position bias. Correctness not established. 96 question and 82 answer FEN fields; basic board shape and six-field checks pass, but 75 FEN occurrences lack one or both kings (training positions or defects; distinguish explicitly). No chess legality verification yet.
Question/answer square coloring 46/76; arrows 26/64; image fields 10/20. Text contains numbered and generic color spans and tip markers; legacy color strings and arrow geometry need semantic mapping. Two unused columns; sparse style and tag fields; preserve raw source until mapping reviewed. Validate asset references and rights, markup balance, answer leakage, FEN legality or explicit partial-board rules, translation, objective and instructional-stage classification.
## Next gate
Private per-record inventory with stable IDs, legacy metadata, proposed objective/module/stage, confidence, issue codes and review status. No production content or per-record solution data in public repository. Compare other CSV variants and resolve source precedence; derive JSON Schema and lossless migration tests. No migration performed. This is structural and aggregate assessment, not completed per-card review.

## Studio import audit
Seven CSV variants and one workbook were inspected privately. All CSV IDs occur in MASTER. The workbook has 169 matching IDs. The runtime CSV differs from MASTER in one row by ordered field comparison. MASTER, runtime, original and BEST each passed field-preserving encrypted CSV round trips with 169 records and 394 points. The AI variant passed with 121 records. The 40-row variant contains 37 distinct IDs and the German completion variant contains one unknown type. Quarantine these until source precedence and mappings are reviewed. No evidence here establishes 320 unique exercises.

The importer retains every source field including unused columns. It projects text, difficulty, zero-based options, FEN and classification into drafts. Raw colors, arrows, markup, asset references and teaching rules require private visual reconciliation. No production mappings or content are approved.

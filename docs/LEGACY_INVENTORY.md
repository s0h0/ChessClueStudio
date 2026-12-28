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

## Private editorial edition
A separate encrypted v2 draft uses the MASTER file, the only variant selected for this edition. The four repeated numeric Order values retain input order. Decrypting and comparing all 5,577 original fields succeeded. Raw records remain in each card's legacy property. Never export these records to public hosting. Use Workspace → Local passphrase → Import project and select the private .vault file. Keep a separate encrypted backup.

The edited set contains 64 choice, 96 diagram, 8 image and 1 multi-diagram exercise. Edited wording, replacement of an unsupported win-rate statistic with a scoring exercise, corrected positions, image assignments, varied choice order, selected highlights and moves belong to this edition only. The importer independently recognises numeric order, square colours, border references and arrow endpoints. Raw reimport does not recreate private edits, selected assets or approvals. Generic legacy colours remain provisional. These drafts have no owner approvals. Image rights and print review remain open. German writing embedded in some original illustrations remains visible in English, with instructions and answers localized separately.

## Localized edition
The separate DE/EN vault supersedes the first private proof for new print runs. All eight image exercises have vector artwork in the Studio model. The word search has separate letters and answer cells by language. The remaining image choices are diagrams without embedded German prose. The earlier vault is unchanged. The edited edition keeps all original source columns, reference names and card IDs. Original asset rights, owner review and print approval remain separate.

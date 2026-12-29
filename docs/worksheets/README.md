# Worksheet analysis and first-topic design

Reviewed 2026-12-29. Scope: repository materials and selected public publisher/institution descriptions, not an exhaustive market review or an efficacy study. Third-party pages inform format choices only; no third-party exercises, artwork or solutions are reproduced.

## Existing material

| Source | Observed structure / exercise types | Implication for ChessClue |
| --- | --- | --- |
| Current `public/ChessClueMaster.json`, `mini-01` | 32 learning questions (24 diagrams and eight choices), plus the separate rule and creative cards added by the concurrent Deck 01 release. Eight groups cover colours, orientation, paths, lines/rows, diagonals, notation, fun and completion. Actions include looking, showing, counting, laying out, error checking, partner work and explanation. | Preserve the goal and subject order; author new worksheet situations with writing space and explicit response contracts. Do not treat card point values or P1 labels as a worksheet progression. |
| `public/Mini-Decks.pdf` and [series concept](../mini-decks/README.md) | Nine-page series overview with a learner pass, not five learner worksheets. Premium card concepts are colour-led and intentionally do not support grayscale. The card-print discussion uses four cards per A4 proof. | A card imposition is not a child-oriented worksheet. Use a separate worksheet profile; revision 2 now uses colour as requested, with named and shape-coded instructions. |
| `public/Deck-01.pdf` (concurrent #96 update) | Sixteen-page card proof; question/answer cards are imposed four per page. The first page was inspected alongside the updated 32-card metadata. | A useful physical card proof, but not a replacement for five large learner pages with room to respond. Existing card proof remains available separately. |
| [M01 board examples](../M01-Brett.md) | Staged progression, delayed coordinates and independent front/reverse scenes; count the route without the start. | Introduce square addresses late, keep hints distinct from answers and never number route steps inside squares. The old Foundations document and current mini-deck are different editions. |
| [Stappenmethode, Arbeitsbuch Stufe 1](https://www.stappenmethode.nl/de/lehrmaterial/stufe1/werkboek-stap-1) | Publisher describes concise reminders, topic-based practice and a dense twelve-exercise page format with companion teacher material. | Adopt a short reminder plus focused practice and adult support. For this absolute-beginner pack use fewer, larger activities; this is a design choice, not a claim that one method is superior. |
| [Schulschach Sachsen worksheet collection](https://schulschach-sachsen.de/service/materialien/schulschacharbeitsblaetter.html) | Public catalogue separates thematic worksheet links and solution links, including tactical and endgame topics. Individual worksheets were not fully audited. | Keep solutions in a separate download. The listed tactical scope is beyond the first board-orientation objective. |
| [Deutsche Schulschachstiftung teaching material overview](https://schulschachstiftung.de/unterrichtsmaterial/) | Combines boards, books, mini-games, digital and creative activities, and teacher resources. | Include real-board demonstrations, partner explanation and a practical parent/teacher presentation. |

Rule reference: [FIDE Laws, article 2](https://handbook.fide.com/chapter/E012023): 8 × 8 alternating squares, light corner at the near right, lines/rows and diagonals. The present pack contains empty training diagrams, not positions requiring kings or move-legality analysis.

## Five-sheet coverage

Main printed objective: `mini-01`, **“Ich richte das Brett aus und finde Felder nach ihrem Namen.”** Curriculum module: `M01`; this does not change the online mission `M01.directions` or any mastery policy.

| Sheet | Introduced / practised subtopics | Response formats | Transfer / adult observation |
| --- | --- | --- | --- |
| 1 | Hell/dunkel, correct board orientation | Identify three square shades; select one correctly oriented board; mark its corner | Orient a real board and explain adjacent square colours. |
| 2 | Left/right/up/down, counting after the start | Two ordered routes; mark destinations | Invent and dictate an in-bounds three-step route. |
| 3 | Lines, rows, diagonals and same-colour property | Colour a complete file and rank | Colour any full diagonal of at least three squares and explain it. |
| 4 | Letters, numbers, square names | Read one address; place two different symbols | Dictate two new addresses and exchange roles. |
| 5 | Mixed application, fun/treasure theme and closing review | Follow a longer route; colour the full a1–h8 diagonal | Orient a real board, find a row and a diagonal, explain choices. |

Each page repeats the same three regions: discover/remind, two focused practice activities, show/explain. The answer PDF includes accepted answers, explanations, open-task rubrics and next hints. Revision 2 replaces the eight-slide aid with one colourful A4 topic guide: main goal, six subtopics, demonstration prompts, original rhyme and folding craft. This is a practical adult handout, not a claim of a completed classroom trial.

All six substantive first-deck subtopics appear before mixed application. Fun/knowledge is integrated through concrete board rules and the treasure activity rather than unrelated historical trivia. No piece moves, Black-side coordinate inversion, competition, special moves or certified mastery are introduced. Reading aloud and pointing are allowed; conceptual help must be observed separately.

## Reusable package and review boundary

Use the [worksheet concept and authoring guidelines](../WORKSHEET_GUIDELINES.md) for all ten printed learning topics. The menu lists future topics with their existing goals and marks their packs as planned. Only the first pack is downloadable in this release. Future content requires its own prerequisite mapping, typed validation, solutions, presentation and review; five-page consistency does not authorize publishing unreviewed content.

Source: `design/worksheets/mini-01.json`. Rebuild with `python design/worksheets/build.py`. Public files: `public/worksheets/mini-01/`. The scoped [review record](../reviews/worksheets.md) records independent reviews and remaining human/paper-proof decisions.

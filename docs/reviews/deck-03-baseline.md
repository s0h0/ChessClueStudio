# Deck 03 · So ziehen die Figuren — exercise review

Reviewed revision: `8d5a07c582d6f69ae7658ea01470a7f9704cbf85`, 2026-12-29. Scope: all 48 exercises in the distribution-cleared [public master](../../public/ChessClueMaster.json), plus the rules/fantasy placement and catalogue prerequisites. Review provenance: one AI-assisted content/code/visual review; no independent specialist or human trainer approval is claimed. This change records findings only; it does not revise or release the cards.

Before opening the review PR, the branch was rebased onto `207a2104499fe0ef28720cc57bf72e9903f62b83`. All 50 Deck 03 records were compared and are unchanged from the reviewed revision; intervening content work concerns Deck 02.

**Conclusion:** no incorrect destination, capture or blocked-path answer was found in the 40 teaching-diagram exercises. The movement exercises form a useful base for guided practice. Beginner self-study still needs clearer instruction, feedback and prerequisites. The four final cards are a sample, not evidence that all six piece movements have been mastered. Seven Medium findings and one Low finding remain open; no Critical or High finding was identified within this review's scope.

## Baseline and acceptance criteria

- 50 records: 40 diagram exercises, six text-only knowledge exercises, two choice exercises, one rules card and one fantasy card.
- All 48 exercises have `stage: P2`, empty prerequisite metadata and no hints. Catalogue prerequisite: “Figuren erkennen”. All 80 front/back board scenes use White's orientation and explicitly declare `kind: teaching`.
- Rules first; fantasy after exercise 024; final exercises 045–048 last. Practice/fantasy total: 131 points; four final-test points are separate from that total. These printed rewards are not digital mastery evidence.
- Criteria: matching prompt/position/solution; movement versus capture; unobstructed paths; reasonable beginner prerequisites and guidance; usable solution diagrams; compliance with the [mini-deck editorial rules](../CONCEPT.md#redaktion-der-mini-decks) and [annotation rules](../COLOR_AND_HINT_CONCEPT.md); proportionate final-test claims.
- Partial boards deliberately omit kings. They are not illegal-position defects by themselves. Check, pinned pieces, castling, promotion and en passant are outside this deck's explicit movement drills; they must not be inferred to have been taught or validated here.

## Findings

All findings below are **open**, originate at the reviewed revision, and have no assigned implementation owner, fixed revision or re-review evidence yet.

### D03-01 · Medium · Prerequisites and initial teaching are underspecified

**Evidence:** `src/cardSets.json` and the [deck guide](../mini-decks/README.md) require only figure recognition. Exercises 004, 005, 008, 015, 017 and many later cards name coordinates or directions; 037–039 add material units, ordering and subtraction. Every exercise has empty prerequisite metadata and no hint. The common rules instruct players to shuffle, with first-use ordered play reserved for Deck 01. The opening rook card asks for a move before explaining the rule on its back; later families follow the same question-first pattern.

**Impact:** a child who only knows piece names cannot reliably learn these families from a shuffled first session. Failure may reflect notation or untaught vocabulary rather than movement understanding. Uniform P2 metadata does not distinguish an introduction from independent assessment.

**Remediation:** declare board directions/coordinate familiarity, or make all initial tasks solvable by pointing with visible start/target cues. Recommend ordered first use for Deck 03. Introduce each movement family with a short visible rule/example, then fade guidance. Explain “Leichtfigur” and the value table before asking recall/arithmetic questions. Keep later assessment unaided. Treat stage changes as reviewed metadata changes, separate from reward points.

**Verification:** a beginner with the stated prerequisites can interpret each first family card without consulting its answer; first-use instructions preserve the teaching order; assessment cards do not expose hints or answers.

### D03-02 · Medium · Exercise 042 omits a condition needed by its answer

**Evidence:** “Was macht ein Bauer vor einem besetzten Feld?” → “Er wartet”. Only the explanation adds “falls kein Schlagzug möglich ist”. No position is supplied. Card 029 in the same deck is a concrete counterexample: the white e4 pawn is blocked by the black rook on e5 but can capture the black knight on d5.

**Impact:** the front implies that forward obstruction alone leaves a pawn unable to act. The correct answer depends on information absent from the question.

**Remediation:** explicitly state that no capture is available, or show a board and ask whether the pawn can advance straight ahead. Retain the playful tone while making the chess condition determinate.

**Verification:** every allowed position satisfying the revised prompt agrees with the accepted answer; include a blocked-forward/available-capture counterexample in the focused check.

### D03-03 · Medium · Exercise 032 does not visually distinguish moving from capturing

**Evidence:** “Zeige ein Zugfeld und ein Schlagfeld für Weiß.” The solution marks b4 and c4 with identical green squares/checks. It contains neither an arrow from b3 nor a diagram label identifying which operation belongs to which target. The text correctly distinguishes them.

**Impact:** the core distinction in the deck target is expressed only in the answer sentence; the diagram gives the two actions the same visual treatment. Beginners cannot use the picture alone to check their reasoning.

**Remediation:** use two explicitly labelled alternatives, “Ziehen” and “Schlagen”, or a short visual sequence for each, while keeping correct-answer green and solution-path violet. Do not rely on two colours alone. For capture, show the target piece being replaced in the result.

**Verification:** each visual alternative identifies its operation without reading coordinates; no capture of empty a4 is implied, and the black knight is absent after b3xc4.

### D03-04 · Medium · Several backs repeat the question scene without explaining the spatial answer

**Evidence:** 007, 011, 031 and 035 have no back annotations at all. On 023 and 026, the back retains the question's target ring without indicating the forbidden move or the obstruction. Capture exercises 029, 030, 034 and 047 retain their original FEN: the capturing piece has not moved and the target remains present. The arrows/checks indicate a solution, but do not show the resulting position. On 048 only c2 and e4 are focused; the diagonal and blocked target g6 are not connected visually.

**Impact:** explanations of colour invariance, eight directions, blockage and capture depend on text or adult demonstration even though the task is spatial. Repeated original capture positions are not false chess solutions, but provide weaker feedback than an explicit before/after example.

**Remediation:** add diagonal rays on 007, eight distinct directions on 011, clear blocked-path feedback on 023/026/031/035, and labelled before/after capture scenes where appropriate. On 048 show the queen's diagonal ending at the own pawn. Show one example per mutually exclusive capture alternative on 030 rather than removing both white pieces in one move.

**Verification:** each back illustrates the reason stated in its explanation; captured pieces disappear only in the corresponding result scene; impossible moves never look like successful solution arrows. Check actual-size readability before adding more detail.

### D03-05 · Medium · Six text-only questions have no response choices

**Evidence:** 037–040 and 043–044 are `knowledge` cards with empty `front`, `back` and `options`. They ask for a finite ordering, piece names, a number, a translation or yes/no. The series editorial rules require choices for closed questions without diagrams. Exercise 037 also requires the child to know values before seeing the value table on its reverse.

**Remediation:** add meaningful single-answer choices to closed recall questions, or convert the ordering task into a pictured piece/value arrangement with an explicit checking criterion. Introduce the conventional values before testing them. Preserve the caveat that these are approximate values, not rules determining every exchange.

**Verification:** each closed text-only card has exactly one accepted choice; distractors target real confusions; any open sorting alternative includes a complete accepted ordering and visual feedback.

### D03-06 · Medium · The final test samples too little for a complete movement claim

**Evidence:** 045 tests a rook's straight path, 046 follows a specified knight displacement, 047 tests a black pawn capture, and 048 identifies an obstruction on a queen's diagonal. Bishop movement, king movement, pawn advances and the initial double step receive no direct final assessment. All four test cards retain P2 metadata. The rules award a pass at three correct and a “Meisterstern” at four.

**Impact:** the pass can be obtained without demonstrating several major taught subtopics. Following a supplied knight path tests less than independently identifying a knight destination. The result is a short check, not a complete movement examination or the site's general basic-exam certificate.

**Remediation:** explicitly label this as a sampled deck check, and add an optional topic checklist for missing skills; alternatively redesign/version the assessment to cover the required movement objectives. Record help separately from unaided performance. Keep game points, mastery and examiner-issued certificates separate.

**Verification:** a coverage matrix maps each claimed assessed objective to an independent task; the wording of pass/star/certificate claims matches that coverage. Existing learning records and invitation links remain valid if content is later revised.

### D03-07 · Low · Legacy rings and full-sentence emphasis differ from the series convention

**Evidence:** fronts 002, 003, 006, 010, 012, 013, 016, 018, 023, 026, 036 and 045 use circular field marks. Corresponding prompts often say “Ring”. Answers wrap the whole answer in `[solution|…]`, including full explanatory phrases on 009 and 028. The renderer correctly maps these mini-deck answer spans to green and does not underline them; this is not a violet-text bug.

**Remediation:** during the next editorial revision, replace field circles with the approved square frames, update “Ring” wording, and emphasise only the shortest necessary solution phrase. Keep piece-jump paths L-shaped, preserve field colour and check arrow/figure overlap. Explicit legacy shapes should not be globally migrated as a side effect of this review.

**Verification:** all revised question references match the actual frame shape; visible fields remain recognisable; paths and targets stay aligned in preview and PDF.

### D03-08 · Medium · Material-value references need a teaching source

**Evidence:** 037–039 cite only the FIDE Laws of Chess (`E012023`) for the 1/3/5/9 material convention and arithmetic based on it. The reviewed indexed rule text describes legal movement and game scoring; it does not substantiate those teaching values. FIDE's separate [Infinite Chess methodological guide](https://infinitechess.fide.com/wp-content/uploads/2022/09/Program_19.11.2021.pdf), indexed under “Value of chess pieces”, does explicitly present 1/3/3/5/9 and the pawn as measurement unit. Direct full-document retrieval was unavailable in this review, so a page-level citation remains to be verified before changing the source metadata. Card 043's English-name reference is a separate issue and is not classified as invalid here.

**Remediation:** verify and cite a directly relevant teaching passage, retain “about/roughly”, and distinguish material units from ChessClue game rewards and mastery. This is a provenance correction, not a change to the numeric answers.

**Verification:** the cited passage visibly supports the taught convention and is recorded precisely enough for another editor to verify it.

## Coverage of all 48 exercises

| Cards | Review result | Editorial follow-up |
|---|---|---|
| 001–004 · Rook | d3–d8, c4–g4, the two-part corner route and four directions agree with the boards. | Introduce the rule and support coordinate-free pointing; replace target rings. |
| 005–008 · Bishop | c1–h6, d4–b6, a1 colour invariance and endpoints a8/h7/b1/h1 are correct. | Visualise colour invariance; call these four directions along two intersecting diagonals for precision. |
| 009–012 · Queen | Orthogonal/diagonal examples, invalid f5, eight directions and a1–h8 comparison are correct. | Draw the eight directions; make alternative starting positions explicit in comparisons. |
| 013–016 · King | e5 from d4, three corner neighbours, four diagonal neighbours and comparison with the queen are correct. | Retain the safety caveat on 013; explain that these partial boards teach distance, not full king-move legality. |
| 017–020 · Knight | b1–c3, d4–f5, g1–f3 over pawns and a1 targets b3/c2 are correct. | Keep “no intermediate stop”; demonstrate an own-piece-occupied landing square as a contrasting case. |
| 021–024 · Pawn direction | White e3–e4, Black c6–c5, no b4–b3 and separate g4–g5–g6 steps are correct. | Keep the explicit two-white-move teaching-path qualification; do not imply two consecutive turns in a real game. |
| 025–028 · Double step | d3/d4 alternatives, blocked e3, occupied f4 and Black h7–h5 are correct. | Show the intermediate-square obstruction and state that both crossed and destination squares must be empty. |
| 029–032 · Pawn captures | d5 capture, Black c4/e4 captures, no straight capture and b4 move/c4 capture are correct. | Distinguish move/capture visually and show capture results. Empty diagonals are controlled squares, not available ordinary captures. |
| 033–036 · Obstacles | a4 before own a5 pawn, capture ending on a5, own-knight obstruction and d2–d5 blockers are correct. | Show captured-piece replacement and blocked paths. One chosen blocker is enough on 036. |
| 037–040 · Material | Approximate 1/3/5/9 convention, equal minor-piece values, 9−5=4 and no king exchange are correct. | Teach the units first, add response support and verify references. |
| 041–044 · Fun/knowledge | Knight jump, “Bishop” and queen obstruction are correct. 042 needs its missing no-capture condition. | Keep humour, but make the pawn rule determinate; add choices on 043/044. |
| 045–048 · Final check | b7, c5, capture on g3 and own e4 pawn blocking c2–g6 are correct. | Narrow assessment claims or expand objective coverage; improve the obstruction feedback. |

## Verification and limitations

1. `node docs/reviews/deck-03-check.mjs` — passed: explicit movement/capture constraints covering all 40 diagram exercises, including forbidden alternatives, exact target sets where relevant, both pawn colours, separate teaching-path steps and own/opponent blockers. The script uses chess.js with `skipValidation` only because the boards explicitly omit kings. It normalises the task actor and does **not** establish full-position legality, king safety, educational approval, or automatically parse the German answer prose.
2. `npx vitest run tests/master-cards.test.ts -t 'loads ten complete German mini-decks with equivalent XML'` — one passed, nine skipped: master schema/model checks, deck counts and exact JSON/XML equivalence. Passing this structural test does not resolve the semantic findings.
3. Chromium/Vite card viewer at `#admin`, selected `mini-03`: traversed all 50 records and both sides, with no renderer overflow warnings and no underlined answer text. Visually inspected an eight-pair contact sheet: 001, 007, 017, 025, 031, 033, 036 and 048. The first screenshot attempt timed out after an asset-serving restriction; a repeat with the worktree dependency path allowed completed through Chromium's screenshot API. No application configuration was changed.
4. `git diff --check` and local documentation link checks. No full build or full test suite; no production code, card content, learning storage, scoring, room links or deployment changed.

Physical print readability, child observation, human trainer review and independent specialist approval remain pending. A dedicated Deck 03 duplex PDF is not present at the reviewed baseline; this review does not certify print/export parity. Future content implementation must follow the repository's didactic audit and independent review workflow, preserve stable IDs and historical progress, and regenerate/inspect the relevant print output.

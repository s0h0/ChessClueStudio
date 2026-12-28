# CC-FINDING-001 — Web game: pedagogical progression and learning-goal coverage

- **Status:** Open — reviewed; remediation not approved or implemented
- **Severity:** High for a beginner-learning product; not a blocker for a clearly labelled quiz preview
- **Reviewed:** 2026-12-28
- **Scope:** Public German product page, three practice samples, five-round solo/live/async comparison game, and proposed curriculum
- **Product area:** Learning Academy / Arena; Card Studio print workflow is unaffected

## Summary

The current web game is a promising short, motivating chess quiz. It is not yet a systematic course for an absolute beginner. The existing curriculum and five-stage instructional concept are substantially more complete than the tasks and progression implemented in the public game.

The main issue is not chess correctness but the absence of an objective-based learning sequence, prerequisite instruction, mastery evidence and targeted repetition. A rising round score is not equivalent to a rising, calibrated difficulty or instructional progression.

## Evidence and scope boundaries

- [Public game](https://s0h0.github.io/ChessClueStudio/spiel/)
- [Five-round task generator and scoring](../src/match.ts)
- [Solo, comparison and live game flow](../src/arena.tsx)
- [Three practice samples and rules](../src/product.tsx)
- [Proposed curriculum and five-stage model](CHESS_CONCEPT.md)
- [Concept and phase boundaries](CONCEPT.md)

The public invitation and game rules were inspected in the browser, and all five generated task templates and three practice templates were inspected in source. The active live room was not joined; its exact seed and actual peer session were not observed. Source shows a fixed sequence of five templates, with horizontal reflection selected per round (up to 32 combinations), not a broad adaptive question bank. This is a qualitative review, not a human trainer sign-off or a learner-outcome study. The 169 private production cards were deliberately excluded; no claim is made about their individual learning-goal coverage. Do not copy private cards into the public repository or deployment.

## Findings

| ID | Priority | Finding | Impact |
|---|---|---|---|
| F01 | P0 | A five-round quiz is presented without an explicit learning path for newcomers. | Learners may encounter concepts that have not yet been taught. |
| F02 | P0 | Round order mixes coordinates, pawn capture, rook capture, check defence and knight fork. | Difficulty jumps and prerequisite gaps; later mistakes cannot be attributed reliably to a specific missing skill. |
| F03 | P0 | Public tasks cover only a small fraction of the proposed curriculum. | Completing the game cannot establish foundational chess competence. |
| F04 | P1 | The duel uses the first confirmed answer, and solo allows a textual hint, but neither tracks learning mastery or schedules missed objectives for repetition. | Score measures quiz performance, not retention or unaided competence. |
| F05 | P1 | Feedback has correct-target markings and explanations, but no structured progression from worked example to independent transfer. | Learners may memorize one answer instead of understanding a rule. |
| F06 | P1 | Points are assigned by round index, independently of demonstrated task difficulty. Only reflected versions of the same templates are available. | Replays can overestimate learning; difficulty and reward cannot be calibrated independently in the current game. |
| F07 | P2 | Knowledge, action cards, cooperative game and deck selection are documented for physical play but not represented in the existing five-round web game. | The online experience does not yet expose the full documented game concept. |

### Existing strengths

- Interactive chess diagrams and visual solution markings.
- Concise questions, explanations and optional hints in solo mode.
- Shared task sequence for fair direct competition; low-friction five-round session.
- The three practice samples allow retry and reveal, unlike a scored competitive round.
- Synthetic public examples remain separate from the private production dataset.

## Review of task sequence

| Round | Current learning target | Prerequisite / concern | Recommendation |
|---|---|---|---|
| 1 | Find a named coordinate on a board viewed from Black's perspective | Requires basic file/rank convention and understanding of rotation | First introduce the standard White view, then reverse orientation; make the viewpoint explicit. |
| 2 | White pawn capture | Requires piece recognition, direction of travel, diagonal capture versus straight movement | Precede with a worked example and guided practice; explicitly contrast movement and capture. |
| 3 | Rook capture with an own-piece obstruction | Requires rook movement and the concept of blocked paths | Teach unrestricted moves, then obstructions and captures of opposing pieces. |
| 4 | Interpose a bishop against a rook check | Requires bishop movement, attack lines, check recognition and legal defences | Teach check and its basic remedies (move king, capture attacker, interpose where possible) before this application. Clarify that the question specifically asks for a bishop move, not the only possible legal reply. |
| 5 | Move a knight to fork two opposing pieces | Requires knight movement, attacks, double attacks and calculation of a one-move destination | Introduce and recognize a demonstrated fork, then find one on a simplified board, then transfer to unfamiliar positions. |

The intended targets are plausible in their specified diagrams. Some diagrams are deliberately simplified and must not be presented as complete legal game positions. For the fifth round, finding a geometric double attack is not proof of winning material in a real position.

## Observed learning-goal coverage

Coverage refers to the current **five-round online game**, not the production dataset. Three practice samples reinforce perspective, knight attacks and bishop interposition but do not close the curriculum gaps.

| Learning goal | Coverage |
|---|---|
| Board structure and square colours | Missing |
| Coordinates, files/ranks and orientation | Partial |
| Piece recognition and starting position | Missing |
| Movement and captures of all six piece types | Partial |
| Obstructions and legal destinations | Partial |
| Material values | Missing |
| Attacks, defence and safe captures | Partial |
| Check and check evasion | Partial |
| Checkmate, stalemate and draws | Missing |
| Castling, promotion and en passant | Missing |
| Tactical patterns | Partial (knight fork) |
| Opening principles, endgames, strategy | Missing |
| Knowledge and fun / chess vocabulary | Missing as a dedicated module |

## Proposed remediation

Retain the stable M01–M08 taxonomy defined in CHESS_CONCEPT.md. Do not renumber existing modules or adopt a second competing curriculum. Instead, subdivide modules into prerequisite-linked objectives. For beginners, start with board and orientation, then pieces and setup, then movement and captures, then attack/defence foundations and king safety, before tactical patterns. Specific prerequisite relationships may cross module boundaries. Opening, endgame and mixed strategy follow when the necessary objectives are understood. The final ordering requires trainer validation.

Use the existing P1–P5 instructional model per objective: discover with a worked example, guided application, generalization, contextual application, and transfer/consolidation. Stages are a teaching scaffold, not a requirement for exactly five questions, and are separate from D1–D5 difficulty and deck-relative reward points. For example, introduce the knight, practise its unobstructed moves, vary orientation and obstacles, apply it in a real position, and later transfer to a fork after introducing double attacks.

Separate the product modes:

- **Learn:** prerequisite-aware lessons, worked examples, guided and unaided attempts, corrective feedback, and objective-level progress.
- **Train:** targeted repetition of missed or hint-assisted objectives, mixed exercises after foundational mastery, and varied positions that check transfer.
- **Play:** short solo or competitive challenges, optional cooperative play and later action/knowledge cards, with fair scoring and no claim that game points prove mastery.

Keep the existing quiz as a playable preview. Do not require learning-mode progression for a player who intentionally chooses a challenge. Keep hints and answer confirmation appropriate to the selected mode. A future mastery policy must distinguish first-attempt, hint-assisted, repeated and unaided success; select thresholds with trainers and playtests, not an arbitrary number of completed rounds.

## Acceptance criteria for a future approved remediation

- [ ] Every public instructional exercise has stable objective and exercise IDs, applicable prerequisites, instructional stage, difficulty, hint/scaffolding policy, explicit answer semantics, explanation and review status. Reuse the canonical model where applicable.
- [ ] A coverage report maps all in-scope objectives to exercises, applicable stages, difficulty and evidence of mastery; gaps are visible, with explicit rationale for deliberately excluded objectives/stages.
- [ ] The beginner path introduces each required concept before assessing it; prerequisite graph and sequence checks reject unresolved references, cycles and unintroduced concepts.
- [ ] Each required foundational objective has a worked example, guided practice, independent application and meaningful transfer evidence where applicable; non-applicable stages are justified.
- [ ] Hints are progressive. Incorrect answers receive actionable explanations and a later varied retry; supported and independent performance are recorded separately.
- [ ] Question variants test the rule rather than a memorized position. Correctness, target uniqueness (or explicitly accepted alternatives), legal playable positions, teaching-board semantics, mirrored orientation and answer correctness are covered by regression tests.
- [ ] Round reward, difficulty and mastery remain independent. Competitive mode preserves fair comparable scoring, and quiz scores alone cannot mark a learner objective mastered.
- [ ] A beginner usability and instructional review with a qualified chess trainer and representative children validates language, progression, comprehension and retention before a learning-product release.
- [ ] Any public content is original/synthetic or explicitly cleared for distribution. Private data, keys and private puzzle solutions never enter public repository history, CI logs or hosting.

## Release / triage decision

Track this as an open product finding. No game code, private content, UI or release implementation is changed by recording it. The current public preview can remain a quiz; a claim of comprehensive beginner instruction is not supported. Learning Academy implementation remains a separately approved roadmap item.

## Remediation evidence · feature/academy-didactics
The initial M01 Academy path addresses F01, F04 and F05 for the declared objectives. F02 and F06 remain characteristics of the separately chosen competitive quiz. No Academy credit derives from it. F03 remains open beyond the first five objectives. F07 remains outside this authorization. See [ADR 001](ARCHITECTURE.md) and [reviews](reviews/). Human teaching approval, retention studies and a complete beginner course remain outstanding.

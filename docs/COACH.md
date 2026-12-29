# Training mit Clue

The German [coach](https://s0h0.github.io/ChessClueStudio/#coach) is a local practice preview. The six modes start with guided play selected. New sessions offer Easy. Resuming retains the chosen opponent. White, mixed skills, occasional opportunities and on-demand hints are the initial settings. More options include colour, exercise stage, coach pause, reply delay, move limit, elapsed time, voice and motion. The timer never forfeits a game.

## Coverage by learning area

Each topic below has four source positions in [course.json](../coach/course.json). The order is example, practice, second practice and transfer without hints. Colour variants do not count as additional positions. Some activities appear in two modes. A success is evidence for this attempt only. No Academy writes, points, certificates or mastery decisions occur.

| Area | Topic keys | What is verified | Limits |
| --- | --- | --- | --- |
| Tactics | loose, fork, pin, skewer, discovery | Short material sequences against every immediate reply, or immobilisation on an absolute pin | No promise of a winning game, deep exchange analysis or relative pins |
| Recognition and defence | recognise, defend | Identify a fork or pin, escape immediate mate | No full defence curriculum for each motif |
| Openings | centre, open, queenPawn, castle, queen, threat | Centre occupation, development, castling and responding to a queen attack, with alternative moves and free continuation | Principle checkpoints, no repertoire recall or claim of optimal play |
| Pawn endings | opposition, support, draw, race | Direct opposition with pawn support, short supported promotions, immediate draws by taking the last pawn, promotion first | No general theoretical KPK classifier or long races |
| Major pieces | queenMate, rook, stale | Finish the conversion and avoid stalemate by mating | Short finishes only, no advanced rook endings |
| Mating lab | status, mate, back, supported, rook, two, defend | Check, mate, stalemate, mating patterns, mate within two, immediate defence | No shortest-mate claim or deeper mates |

## Authoring and verification

Rows contain title, goal, thinking prompt, relationship prompt, explanation, misconception and ordered position keys. The lesson adapter expands the row into a versioned per-side record, objective association, prerequisites, difficulty, P1/P2/P3/P5 stage and policy. P4 contextual practice is informal in games. The third hint locates a candidate square and the fourth reveals a verified move. Change the lesson revision for material teaching changes and test both sides. The worker computes accepted moves and legal replies from the position. Unsuccessful computation gives no credit.

Sources are synthetic piece lists and opening sequences, the original public coach drills, shared pool status and two-move rows and the public Academy mate set after its setup move. The source of a pool row remains its original family and ordinal. Never use partial teaching diagrams as game positions. Tests check all roots separately from the public didactic audit. Trainer review, child observation, difficulty calibration and accessible device trials remain open.

## Operations

The coach stores the current game, a missed exercise and up to 40 recent reviews in localStorage under chessclue.coach.v1. Clear those keys to forget coach data. PGN export is local. No PGN import. Browser dictation is optional with a separate warning. Text questions use a German keyword matcher. No remote analysis service or tablebase is queried.

For local verification use the coach Vitest file, the coach Chromium spec against a built site and the repository didactic audit. The build copies only the pinned single-threaded Lite pair and licence to the static fish directory. See the [source and licence notice](../public/fish/NOTICE.txt). Test a cold load with no cross-origin isolation and check for the Stockfish 19 status. If it fails, local worker selection remains available. Follow the [Pages rollback procedure](ROLLBACK.md) for publication.

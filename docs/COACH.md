# Training mit Clue

## Choosing a session

[Start Coach](https://s0h0.github.io/ChessClueStudio/#coach) uses the selected mode and topic. Profile selection, creation and backup are in the footer outside play. The learning page reads the selected local profile’s saved report count, including earlier revisions. A first-game invitation appears at zero. With saved reports a history link replaces the invitation. The analysis menu remains available throughout. The daily task uses the existing Academy practice selection and device-wide daily preferences. Leaving before answering keeps it due. An answer saved as training or choosing to skip dismisses it for the day. Both preferences sync across tabs. Clearing Academy history resets the completion flag and preserves an explicit skip. Start Coach asks before replacing a stored session.

The collection titles are Brettentdecker (0), Zugfinder (15), Taktikspürnase (40) and Schachforscher (80 Coach XP). These display thresholds have no effect on coaching, mastery, rating or score. Three extra metrics show average learner moves per current game, verified opportunities solved independently and the number of observed topics. No curriculum or objective coverage changes.

## Analysis games and XP

Open [Analysepartie](https://s0h0.github.io/ChessClueStudio/#analysepartie) from the menu after Lernen or the illustrated learning tile. Choose Analysepartie starten. This starts a mixed guided game as White on Easy with Learn assistance. Starting replaces only the dedicated analysis save without a prompt. Resume either session from the coach home. Earlier undifferentiated saves remain in the original slot. The optional schema 2 analysisGame field is validated on backup import. Before ten learner moves you can pause and resume. From move ten, keep playing or choose Abschließen & auswerten. The former ten-move option is now a minimum, including resumed games. A natural game end always qualifies. A voluntary stop has no winner. Zum Partiebericht opens the analysis status and results. [Meine Berichte](https://s0h0.github.io/ChessClueStudio/#coach/berichte) opens the latest report and local history for this profile.

The two sentences below the rank use the highest independent success fraction and the first priority topic. Assisted results are labelled. With no verified decisions the report avoids assigning strengths or weaknesses. The first three practice rows precede the metrics. Further topics expand on request. The dashboard counts completed, current reports, the learner’s moves and moves by both sides. A move means one turn by one player. The first turn follows the starting position. A move may present multiple learning opportunities or none. The stacked bar counts the verified opportunities used by the cumulative profile. The cards follow profile priority. If fewer than three topics have evidence, optional, distinct beginner exercises fill the remaining slots. They carry no diagnostic claim. Stale reports remain in history and do not enter the totals.

The last six current reports have selectable move-count bars. The average and active play time include all current reports. Duration is recorded in whole seconds while the session is visible. The clock setting controls live display. Select a game by date for a board replay, move slider, outcome, settings and individual statistics derived from the legal move list. The chance chart uses the same verified evidence as the profile. Open or uncertain ideas stay separate. Key moments link to the position before the move and to an isolated practice branch. The analysis does not estimate an Elo or an accuracy percentage.

The toolbar combines Academy XP with the displayed coach profile while the coach is open. Other views use the browser’s selected profile. The coach shows its own XP. Learning displays Academy XP plus the selected coach profile’s contribution. Each successful unaided challenge earns 5 XP once per objective and position, ignoring move clocks. Existing attempts with recorded zero help count too. Hints, retries within an attempt, analysis games and repeated successes grant no additional XP. The total is derived from local attempts, including restored backups. It has no competitive value and does not change checkpoint evidence.

The German [coach](https://s0h0.github.io/ChessClueStudio/#coach) is local practice. Start with Spielen & lernen, Leicht, mixed skills and Lernen. White, hints on request and occasional opportunities are the initial options. Time, motion, speech and advance warnings start off. No clock forfeits a game.

## Coaching choices

| Preset | During play | After play |
| --- | --- | --- |
| Lernen | Short immediate explanations, hints, retries, takebacks and optional advance protection | Explanations and practice suggestions |
| Üben | On-demand hints and feedback after the opponent responds | Assisted attempts stay separate |
| Verständnis prüfen | Play unaided with no advance warning, hint, evaluation, takeback or practice branch | Review once the attempt ends |

Change timing, detail, voice, arrows, highlights and suggested moves under Weitere Optionen. Individuell identifies custom help. The assessment restrictions also apply to keyword questions. A prepared transfer task withholds hints. Engine output never grants credit. A coach attempt cannot award game points, Academy mastery or a certificate. An Academy checkpoint remains a separate activity.

During play the board, status and assistance controls are central. Use arrow keys to navigate, then Enter or Space to select a piece and destination. Use the move list for position-specific review. Try an isolated continuation with Diesen Moment üben and return without replacing the game. Dictation is optional and may involve a browser speech service.

## Coverage by learning area

Each key has four source positions in [course.json](../coach/course.json). The order is example, practice, second practice and transfer without hints. Colour variants do not count as additional positions. Some activities appear in two modes. A success is evidence for this attempt only.

| Area | Topic keys | What is verified | Limits |
| --- | --- | --- | --- |
| Tactics | loose, fork, pin, skewer, discovery | Short material sequences against every immediate reply, or immobilisation on an absolute pin | No promise of a winning game, deep exchange analysis or relative pins |
| Recognition | recognise, status | Fork or pin, check, mate or stalemate | Selected positions only |
| Stop the opponent | stopFork, savePiece, unpin, defend, checkReply, draw, hold | Refute a winning check fork, avoid immediate material loss, escape mate in one, answer check or actually draw | Bounded exchanges and selected pawn endings |
| Openings | centre, open, queenPawn, castle, queen, threat | Centre occupation, development, castling and responding to a queen attack | Principle checkpoints and independent repertoire recall. No frequency data from human games |
| Pawn endings | opposition, support, draw, hold, race | Direct opposition with pawn support, safe promotion, immediate or forced short draw, promotion first | No general theoretical KPK classifier or long races |
| Major pieces | queenMate, win, rook, stale | Finish the conversion and avoid stalemate by mating. The win activity plays to an actual result | Selected finishes, no advanced rook endings |
| Mating lab | status, mate, back, supported, rook, two, defend | Check, mate, stalemate, mating patterns, mate within two, immediate defence | No shortest-mate claim or deeper mates |

After a lesson, Im Spiel üben announces whether the next position is prepared or the goal depends on how the game develops. A missing opportunity is unobserved. Jetzt verteidigen pairs selected attacks with a new defensive position. A successful scheduled repeat offers another position for independent practice.

## Openings and protection

Select a principle lesson, repertoire, curated alternatives or free continuation. The two built-in repertoires and alternatives are original short lines. Local PGN import accepts multiple games, starting FEN and variations. Limits are 2 MiB, 500 games, 20,000 parsed moves and twelve variation levels. Only legal move edges and starting positions are retained with the file name. Import only material you may use. A transposition preserves side, castling and legal en passant. The live game retains its clocks and history. After a line ends, ordinary opponent selection continues. An unfamiliar move has separate recall and chess feedback.

Advance protection is optional in Lernen. A copied position is checked for an avoidable immediate mate or an immediate loss of at least three pawn units after the best immediate material reply. A possible checking counterattack suppresses the material warning. The 750 ms budget includes worker startup. Absence of a warning is no guarantee of safety. No long-term compensation or strategic evaluation is proved. The first warning keeps the solution hidden and counts as help, even when the learner plays anyway.

## My training

Each local profile has separate training and analysis resume slots, imported repertoires, attempts, queue and diagnostic reports. Anyone with access to this browser can select profiles. They are separate workspaces without password protection. Keep JSON backups private. Restore a backup up to 25 MiB into a new profile or explicitly merge with the selected learner. Conflicting records require a separate profile. No remote account or automatic game import is used.

A completed game, a voluntary finish after the minimum or the separate fixed twenty-move limit triggers background diagnosis. Stopping an open game before a result creates only a history entry. Select Meine Berichte und Aufgaben to see the latest game, previous reports, recommendations and due items. Delete a report to recalculate the profile. Repetitions with their own recorded attempts survive removal of their source report. A saved position without a reliable exercise is available for analysis only.

Report evidence counts verified decisions, with assistance attached to the relevant decision. Two misses across distinct games in the last five relevant observations indicate a recurring problem. Two later independent successes in distinct positions indicate improvement. Unobserved topics, uncertain judgements, interrupted work and stale validation results do not lower a learner’s profile. The queue reuses the shared recall priority and schedules successful independent repeats after 1, 3, 7, 14 and 30 days. Other attempts remain available without a streak penalty.

## Authoring and operations

Rows contain title, goal, thinking prompt, relationship prompt, explanation, misconception and ordered position keys. The adapter supplies a versioned per-side record, objective association, prerequisites, difficulty, P1/P2/P3/P5 stage and policy. P4 contextual practice is informal in games. Change the lesson revision for material teaching changes and bump the analysis version for validator changes. No partial diagrams are accepted as game positions.

Sources are synthetic piece lists and opening sequences, the original public coach drills, shared pool status and two-move rows and the public Academy mate set after its setup move. The source of a pool row remains its original family and ordinal. Coach tests cover roots and continuations separately from the public audit. Trainer review, child observation, difficulty calibration and accessible device trials remain open.

The static build serves [Stockfish 19 Lite single-thread](../public/fish/NOTICE.txt) and uses [the Apache-licensed PGN parser](../public/pgn-parser-license.txt). No remote tablebase or analysis service is queried. See [review evidence](reviews/studio-coach.md) and [Pages rollback](ROLLBACK.md).

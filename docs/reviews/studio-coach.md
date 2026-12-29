# Studio coach integration

The release target is the existing GitHub Pages Studio. Baseline 2a4a423 had no coach route. Acceptance covers direct navigation, a retained editor draft, six legal exercises, graded hints, move feedback, questions, optional browser voice and a narrow layout. No private exercises, vault or room data are inputs. These standalone practice examples neither award Academy credit nor change objectives, order or review fingerprints.

Independent reviews of the initial port (f7bc20d) found no Critical or High issues.

- R1 verified four unique mates and two unique royal forks, including the follow-up capture against every reply. Learners need basic movement and check knowledge. Two examples per theme provide limited evidence of transfer. Trainer and learner review remain open.
- R2 verified relative asset and worker paths and Studio state isolation. The engine relies on internal chess.js APIs, so the dependency is now pinned. Review before upgrading. Short synchronous fallback calculations on low-end devices remain a performance risk.
- R3 checked the desktop and mobile layouts in Chromium. Added roving focus, arrow keys and selection state. On short screens users may need to scroll to the comment and use “Mein Zug” to recall their previous move.
- R4 checked the public data boundary and legal CPU replies after forks at all levels. Generic move suggestions could bypass hint settings. Requests now follow the same staged hints as the button. Explicit candidate moves can still be analysed.

Local evidence includes the public didactic audit, unit tests, production build and Chromium checks. The Academy audit covers its existing pool. Separate coach tests check the practice positions, CPU replies and question handling. No private content changed. Real microphone and speech services remain device-dependent.

## Local practice upgrade from 57e9acc

Acceptance covered separate settings with Easy default, both perspectives, visible board feedback, cancellation, multi-turn goals, review and continuity without changing Studio, game links, scoring or Academy evidence. The German preview reuses public material with independent legal checks. See [coverage and limitations](../COACH.md). No private data entered the coach. Current Pages verifies the public master under docs/SECURITY.md and retains local encrypted saves. This change touches neither importer nor master.

Initial implementation 79d253a passed the 33 targeted Vitest cases, four Chromium flows and public audit. Four independent read-only AI reviewers inspected actual changes. No Critical finding was reported. Trainer approval, child testing and accessibility testing on physical devices remain open.

| Review | Findings and remediation | Recheck |
| --- | --- | --- |
| R1 chess and didactics | High findings for capturable promotions, trivial defence tasks, inaccurate mate wording and missed-opportunity reporting on mate. Verify promotion safety through every reply, include losing alternatives, distinguish existence from inevitability and prioritise mate. Recognise pins and forks through actual attacks. A further High found a blocked opposition midpoint. | Cleared initial findings at 0072311. At 38e74d9 independently checked all eight opposition starts and every accepted move. |
| R2 architecture | No High issues. Medium findings for lost motif on resume, repeated timeline computation and missing repetition history in UCI. Persist motif, cache explanation by ply and send root plus moves. | Cleared at 38e74d9 by regression test, repetition worker probe and cache inspection. Long games unbenchmarked. |
| R3 usability | High automatic solution and hint disclosure. Medium mobile focus and unavailable hint messaging. Require explicit solution, suppress transfer hints and restore board focus. | Cleared at 0072311 in Chromium at 360 × 740 including history, branch and return. |
| R4 QA and privacy | High uncounted help in first prompt, speech and fork explanations. Medium PGN result, missed retry persistence and early guided input. Withhold explanations until completion and wait for analysis. | Cleared at 0072311 including an independently exported draw PGN and transfer with help off. |

The focused checks now include alternative mate branches, immediate recapture, safe promotion, both colours, worker replacement, shared answer validation, opposition, local recovery and hint suppression. The public didactic audit passed again after content corrections. No Academy, adventure, shared validator or scoring fingerprint changed. The previous trainer-pending scope ede3b60a remains pending. No baseline was rewritten. New coach revision 2 is tested separately through tests/coach.test.js. Its prerequisites are legal movement and recognising king danger. The four stages use different source positions. Contextual transfer and difficulty calibration still need human observation. No Academy objective or downstream certificate policy consumes these results. The separate release workflow remains responsible for package verification, comprehensive release checks and deployment.

### Release integration

Main advanced to c03057d during review. The Deck 03 release added reaches.ts and Matching.tsx to the public audit and changed its logic fingerprint from 6a679e43 to 783d0986. The coach retains that reviewed main baseline byte for byte. Its integrated audit passes with pending trainer scope ce8de4a9. Only release notes and Journey conflicted, and both sets of entries are preserved. The live Deck 03 Journey and successful Pages run 52562629024 identify pages/c03057d as the rollback point.

## Coaching presets, defence and learner records

Four independent read-only AI reviewers examined the combined implementation at a97c431, including the authored positions, validators, engine boundaries, persistence and user interface. The remediation revision is e6409eb.

- R1 (chess and teaching) found an unsound follow-up capture, missed assistance on the second move and credit for defending a nonexistent opening threat. The same continuation test now applies to live attempts and diagnosis. Defence requires an actual threat. R1 cleared the fixes.
- R2 (architecture and compatibility) found that a failed save could allow a later stale write, and that deletion or backup could leave invalid exercise references. Writes now stop for the affected learner until reload. Suspended tasks detach from removed entries. R2 cleared both findings.
- R3 (usability and accessibility) checked the narrow layout and delayed feedback. No blocking findings. Spaced square names now respect suggestion controls and the read button no longer claims a toggle state.
- R4 (QA, privacy and security) confirmed the stale-write risk and found conflicting resume IDs, queue revision collisions and assistance accounting issues. Imports reject active/completed conflicts. Historical items survive validation changes for analysis. R4 cleared the fixes, including history multiplicity and the resume slot notice.

Shared verification record

- At a97c431, git diff --check and npx vitest run tests/coach-extension.test.js tests/coach.test.js passed (54 tests). Chromium against Vite dev passed the Coach profiles case in e2e/coach.spec.ts at 360 × 740 with a synthetic PGN, warning choices, queue, reload and profile isolation.
- For e6409eb the focused extension tests for losing captures, bookmarks, reports, profile backups and queue scheduling passed (five), as did the additional history merge case and the Stale tabs Chromium regression. git diff --check passed.
- npm run qa:didactics passed for the public scope. The pending ce8de4a9 fingerprint remains unchanged. Coach tests separately exercise the [coverage matrix](../COACH.md). No new Academy unlocks or scoring paths are included. These checks do not replace trainer review or observation with children and assistive devices.

## Analysis shortcut and XP

Baseline c6a5f6c hid reports under the training menu and counted only Academy XP on the learning page. The change adds direct access, a guided ten-move session and earned XP derived from existing attempts. The Academy reads only the selected coach record for display. Exercises, objectives, sequence, hints, mastery decisions, certificates and competitive scores have no changes.

Four independent read-only AI reviewers examined 3145b19. No Critical or High findings. R1 confirmed the unaided rule and recommended including coachXp.ts in the audit. R2 checked profile isolation and Academy compatibility. R3 identified initial focus and delayed report ambiguity. R4 identified contradictory XP wording, assisted repeats and stale report presentation. The revision clarifies XP, focuses the shortcut, hides the previous result while work is pending and announces completion above the latest report.

git diff --check passed. Focused Vitest cases for Coach XP and registered routes passed. Chromium at 360 × 740 passed the Coach analysis shortcut case for deep linking, the move target, repeat XP and the learning total. The changed Coach profiles case passed for the post-game link, completion status and profile switch. The initial npm run qa:didactics flagged only logic (783d0986 to 1828753b) from Academy and Welcome display changes. After review, the audited list also covers coachXp.ts. Only the technical logic entry changed to 8d997682. Final audit passed, with trainer approval pending for 3697d5ba. Child usability and motivational effects remain unverified.

## Analysis dashboard and XP toolbar

At d271377 the existing quick start and report link had no independent menu entry or cumulative visual breakdown. Four independent AI reviewers examined 2b40a19. R1 cleared the count semantics and XP rules. R2 checked routing and persistence. R3 checked the visible legend, screenshots and responsive layout and flagged singular labels. R4 identified a multi-tab display risk when another tab changed the globally selected profile. No Critical or High findings. The revised toolbar listens to the mounted same-origin coach frame for its numeric XP contribution, with no learner identifiers in messages. Labels now distinguish singular counts. The concurrent mini-deck update 2eae142 was integrated without changing this scope.

Focused evidence

- git diff --check and two Vitest cases passed for dashboard counts and registered routes, including Black starts and stale records.
- Targeted Chromium cases passed for the Lernseite, analysis entry at 320 and 1280 px, ten-move target and live XP. The affected case also passed with two tabs switching profiles. The Coach profiles case verified one game, two own moves, recommendation, metric containment at 360 and 1040 px and profile reset. Visual inspection led to scoping coordinate labels to the board.
- The initial public audit flagged only logic. The Academy and Welcome diff adds navigation, XP display and refresh notifications. Exercise content, stage order, thresholds, scoring, mastery and validator inputs are unchanged. Following review only the technical logic entry changed from 8d997682 to ff4cbc47. npm run qa:didactics passed. Trainer review for 491e8705 and learner trials remain open.

## Analysis cockpit and ten-move minimum

Baseline 68dc755 stopped a game at the tenth learner move. At cb86c66 the same setting allows pausing before ten and a voluntary finish from ten onwards. Actual game results still qualify earlier. Backup validation uses the same decision. Recorded games can be replayed and compared through their existing profile without new assessment credit.

Four independent read-only AI reviewers examined cb86c66. R1 cleared chess results, counting and evidence scope. R2 checked state and persistence. R3 requested orientation labels and descriptive controls. R4 identified the possibility of overwriting a paused game when starting a recommended exercise and a randomized browser fixture. No Critical or High findings. Added coordinates, move-specific accessible labels, shared replacement confirmation and a deterministic eleven-move repertoire case. Pending move checks now disable finishing until the decision is resolved.

Shared evidence

- git diff --check and six focused Vitest cases passed covering thresholds, earlier game results, backup acceptance and rejection, per-side statistics, verified fork explanations and profile counts.
- Chromium played through eleven learner moves in guided play and checked the cockpit. The revised deterministic case also passed with pause, resume, manual finish and replay. The mobile profile case passed with an earlier mate, cancellation of a replacement, a profile switch and metric containment at 360 and 1040 px. Screenshots reviewed. The initial scripted repertoire case could pause during a pending move and now waits for each committed move.
- The initial audit flagged only the learning entry text in Welcome. The audited technical logic entry changed from 6b940e72 to 846ce5df after review. Content, objectives, sequence, move validators and mastery are unchanged. npm run qa:didactics passed, with trainer approval pending for 5c918c2b. Human usability and long-session device trials remain open.

## Coach home, daily tasks and rank

Baseline 9d43b3e. Review b38159c with targeted fixes in f6ec4a9. Criteria were separate coach and analysis entry, a usable local report with actionable recommendations, access to saved profiles below setup, contextual rules and a learning page reflecting actual progress.

- R1 chess and learning reviewed the existing daily practice policy, observed topics, optional starter cards and XP-only collection rank. No new chess material or changes to mastery. A pending first report may still show the invitation until saved.
- R2 architecture found no blocking incompatibility. The standalone rules link moved to the footer. Embedded Studio retains the Academy destinations and footer links and the registered rules route.
- R3 UX flagged accidental session replacement on Enter. Added confirmation before a new coach start. R3 verified the correction including dismissal and resume.
- R4 QA and privacy found a stale daily task in another tab. Separate day preferences now sync and Academy reset clears answered state. R4 rechecked the fix. Removing the last report intentionally restores the invitation at zero.
- No Critical or High findings in four independent AI reviews. Human trainer review and usability testing with children remain pending.

Focused verification passed. Git diff whitespace check, Vitest navigation registry and collection rank plus distinct suggestions, Chromium coach profiles and queued practice, analysis shortcut and XP, dashboard from learning and toolbar, stale tabs, daily practice with reload, two tabs and reset. Reviewed mobile and desktop screenshots including 320 px learning and 360 and 1040 px report views. Superseded evidence was replaced only for affected cases.

The deterministic public audit flagged only the technical logic entry. Reviewed the Welcome presentation, Academy daily launch and preference handling, selected coach profile read and product rules link. Daily practice still selects from the current mission and saves as training. No changes to content fingerprints, objective prerequisites, checkpoint criteria, move validation or awarded points. Technical logic updated from 846ce5df to b8cf4780 after review. The final audit passed without changing trainer status. Release contingent on CI.

## Analysis start and short profile

Baseline 14dff24 includes the concurrent Deck 03 update. Scope 6d79e48 and d01fdb7. Simplify the analysis entry, show two evidence-based sentences and move practice above detailed metrics. No exercise, scoring, curriculum or mastery changes.

Four independent read-only AI reviews and targeted follow-ups completed. R1 and R4 found an overbroad statement when a clean topic preceded a recovered one. Feedback now uses topic-specific counts. R2 flagged a High risk of overwriting unrelated training and R3 raised the same usability concern. A separate optional analysis save now supports warning-free replacement, pause, branching, coach resume and backup validation. All four cleared the corrections. Earlier saves stay accessible through the original slot.

Focused checks passed. Git diff whitespace, Vitest coach extension cases for rank, suggestions, scoped feedback and backup compatibility, Chromium profile and queue, report shortcut and XP, dashboard and toolbar at mobile and desktop widths. The first persistence recheck caught two wording mismatches. Restored the existing completed-session error and clarified unaided retry copy. Four affected cases passed after correction. The public didactic audit passed with unchanged fingerprints. No human trainer or child validation. CI and live smoke required for release.

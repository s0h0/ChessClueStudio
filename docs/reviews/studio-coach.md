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

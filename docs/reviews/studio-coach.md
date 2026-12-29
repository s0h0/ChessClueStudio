# Studio coach integration

The release target is the existing GitHub Pages Studio. Baseline 2a4a423 had no coach route. Acceptance covers direct navigation, a retained editor draft, six legal exercises, graded hints, move feedback, questions, optional browser voice and a narrow layout. No private exercises, vault or room data are inputs. These standalone practice examples neither award Academy credit nor change objectives, order or review fingerprints.

Independent reviews of the initial port (f7bc20d) found no Critical or High issues.

- R1 verified four unique mates and two unique royal forks, including the follow-up capture against every reply. Learners need basic movement and check knowledge. Two examples per theme provide limited evidence of transfer. Trainer and learner review remain open.
- R2 verified relative asset and worker paths and Studio state isolation. The engine relies on internal chess.js APIs, so the dependency is now pinned. Review before upgrading. Short synchronous fallback calculations on low-end devices remain a performance risk.
- R3 checked the desktop and mobile layouts in Chromium. Added roving focus, arrow keys and selection state. On short screens users may need to scroll to the comment and use “Mein Zug” to recall their previous move.
- R4 checked the public data boundary and legal CPU replies after forks at all levels. Generic move suggestions could bypass hint settings. Requests now follow the same staged hints as the button. Explicit candidate moves can still be analysed.

Local evidence includes the public didactic audit, unit tests, production build and Chromium checks. The Academy audit covers its existing pool. Separate coach tests check the practice positions, CPU replies and question handling. No private content changed. Real microphone and speech services remain device-dependent.

# Card feedback review · unreleased

Four independent AI reviewers assessed 497a163..b10535c read-only after implementation, build, 33 unit and integration passes, public deterministic checks, three Chromium scenarios, a mobile screenshot and a two-browser local duel with an interrupted first join. The integration includes the invitation retry from main. The technical snapshot changed only for the logic digest covering UI and room error handling. Exercise fingerprints and assessment rules are unchanged.

The goal was an optional vote, optional comment or both, tied to one card and locale without modifying learning evidence or sending feedback automatically. The implementation team owns remediation.

| ID | Severity | Component, evidence and impact | Remedy and verification |
|---|---|---|---|
| FB-R1-01 | Medium | Domain review identified trial and quiz loss after progress-only confirmation in Academy.tsx. No scored-task solution was revealed. | Disclose and limit reset to Academy feedback. Verify trial retention. |
| FB-ARCH-01 | Medium | Architecture review traced the same loss to the shared website collection. Independent Node checks confirmed 99 distinct public IDs and all 160 seed/round mappings. | Clear only the relevant IDs and languages. Check unrelated notes remain. |
| R3-FB-01 | Medium | UX reproduced trial comment loss after reset at 320 px in Chromium. Keyboard focus, labels, copy and the original three browser cases passed. | Verify cross-route retention after confirmed reset. |
| R4-FB-01 | Low | QA identified that language switch and page navigation could mask missing Studio cleanup. Same-document Chromium probe cleared the note correctly. Independently passed 33 tests. | Reopen the original language via Studio navigation and assert empty vote and comment after Lock. |

The first three findings describe the same defect. No Critical or High findings were reported. The reset scope, explicit bilingual confirmation and both regression checks are in c09b59b. No human usability or physical-device approval is implied.

All four reviewers independently confirmed resolution at c09b59b through source or supplied regression evidence. The four final Chromium feedback cases, build, 33 unit and integration checks and public QA gate passed. The combined Lock and reload-samples journey verifies the end state. Individual cleanup calls were also inspected in source. No external delivery endpoint, analytics or production deployment.

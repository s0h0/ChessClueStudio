# Direct duel creation

The previous host action opened a link-only waiting page. The new action starts a standard Classic room with a generated profile. A guest with an existing live link can still join the original host. The named setup remains available under Online spielen.

## Independent checks
- R1 reviewed the teaching impact and identified an outdated description of legacy duel rules. Updated GAME_RULES. Only the aggregate logic fingerprint changed. Reviewed the Arena routing and product instructions, including the final reset on returning to #start. No change to content, scoring functions, mastery or progress. The shortcut now uses the existing room rules.
- R2 identified browser Back leaving the menu and the #start edge case. The shortcut pushes one room URL. Back and reentry passed on Studio, the standalone page and #start.
- R3 and R4 requested the transport-specific privacy notice on the menu. Both paths now share it. R4 also corrected the local signaling test instructions.

## Evidence

Two profiles completed Classic through the Studio shortcut and Blitz on the standalone page with signaling loss during join and play. A test host running the previous release completed five rounds with the updated guest using a legacy invitation. The CI Blitz scenario now checks the direct route, generated host roster, room URL and absence of the old invitation page. No physical device testing or human teaching approval is implied.

After integration with the concurrent shared pool release fbd8715, R1 and R2 checked both creation paths, pool version, discovery navigation and the logic-only audit change again. Classic and Blitz passed with the shared tasks. All 73 unit tests passed.

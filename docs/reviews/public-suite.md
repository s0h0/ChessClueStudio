# Public Suite review

Baseline c216b1b. Scope covers the public landing page, Studio navigation, downloadable German guide and practice using synthetic CC-001 and CC-002. Existing progress, pool, vault, game rules and invitations must continue to work.

Four independent AI reviews inspected the integration and local evidence. No critical or high findings were reported.

- Product and chess. CC-001 shows d4 for one point. CC-002 shows the knight jumping from d4 to f5 for two. Passing or missing scores zero. The challenge explanation now states when a second answer is allowed.
- Architecture. Returning via the Suite from card design could preserve the design tab. The explicit Studio route now resets that tab, with browser regression coverage. Keep the two answer choices in sync with future sample edits.
- Accessibility. The sidebar disclosure needed a darker hover background. Hover and focus now use high contrast. The page title identifies the Suite and its German shell.
- QA and privacy. No private content in the checked build. Two existing tests assumed a fresh page after a hash change. Reset the isolated Academy fixture and check disclosure state before clicking. Added Practice to the deterministic logic snapshot. The reviewed diff changed only logic, with no changed questions, missions, dependencies or policy. This demo feeds no learning or mastery history.

Local evidence includes the production build, 99 unit tests, deterministic audit and a Chromium run through the PDF download, incorrect tally, pass, final score and restart. The full cross-browser and release checks are recorded by GitHub Actions. Independent human teaching approval, physical-device evaluation and print proof remain separate and pending.

Integration with d69217e retains the local game and its audit inputs. Only the combined logic digest changed relative to that revision. The additional route test covers design → Suite → Studio.

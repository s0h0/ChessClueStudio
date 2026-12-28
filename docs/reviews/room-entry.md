# Online room review

## Reproduction and scope

Baseline a1f012c on GitHub Pages. A normal three-profile tournament succeeded. Pasting an invitation into the room-code field produced `HTTPS:`. Closing the host signaling socket just before a guest joined produced a terminal room-not-found message. These are reproducible failure paths. The original user's device and network were unavailable for diagnosis.

Inspected the Studio and standalone entry points, the distinction between quick duels and rooms, client transport, server registration, session recovery, lobby, gameplay, results and rematch. The quick duel has its own signaling logic. The fixes apply to room entry in both entry points. No room protocol, scoring, quiz content or learning changes.

## Independent reviews and resolution

- Product and teaching (R1, High) and architecture (R2, High) found that a host could lose the ability to respond to timed tasks while the clock continued during a signaling outage. Existing gameplay remains available to the browser host. Loss of an actual player channel still causes a shared pause. Both reviewers checked the correction and Blitz test.
- UX and accessibility (R3, Medium and Low) identified prompts to use disabled buttons while reconnecting and misleading validation with an invalid nickname. Both were corrected and reviewed again.
- QA and privacy (R4, Medium) independently flagged the timed-play issue and sharing URL query parameters. The invitation builder now includes only origin, pathname and room fragment. R4 confirmed both corrections and ran the unit tests.

## Browser verification

- All six room modes in Chromium with local PeerJS signaling, two or three isolated profiles, progress before reveal, leaderboard and rematch.
- Two forced signaling closures during Blitz, before guest entry and during a timed task. Verified with the local signaling service and separately with public PeerJS signaling and a local app.
- Three-player tournament in Studio with guest reload. Standalone tournament using the central WebSocket service with guest reload and forced socket closure.
- At 320 pixels, a wrong code could be corrected without losing the nickname. A third player retried successfully after a full classic room switched to Team.
- Physical phone suspension, distinct mobile carriers and restrictive networks still need device tests. An open browser host and compatible WebRTC path remain necessary on static hosting. A signaling server cannot relay blocked game traffic by itself.

No release-blocking findings remain from the four reviews. This record covers technical checks, not publication or a classroom trial.

Final checks passed with 67 unit tests, 31 browser tests each in Chromium, Firefox and WebKit, server type checking, production build, didactic audit and four PDF proofs. The separate quick-duel test completed five rounds after a forced signaling loss before joining.

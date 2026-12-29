# WebRTC mobile recovery

Four independent read-only AI reviews after initial implementation and local verification. No Critical or High findings. Changes concern WebRTC transport, with no change to exercises, mastery or scoring.

- ARCH-M1 (Medium) identified an 18-second stalled lookup on foreground return. After five seconds a stalled reconnect can be replaced when no guest is online. Preserve connected guests until the normal timeout.
- ARCH-M2, UX-01 (Medium) and QA-03 (Low) identified stale room-code advice after a later channel failure. Clear lookup errors on open and include silent active channels in network guidance.
- LIVE-P1 (Medium) identified a frozen guest running down the clock. Host watchdog now drops a silent channel after 14 seconds. Time before detection can still count.
- QA-01 (Medium) requested lost-reply coverage. The two-profile diagnostics test now suppresses a reply and fires three wake events. One reconnect restores a two-seat roster.
- UX-02, UX-03, ARCH-L1, LIVE-P2 and QA-02 (Low) requested concise guidance and accurate timing. Updated waiting view and ONLINE.md.

Technical checks include the heartbeat unit test, browser diagnostics, and Blitz with signaling dropped before join and during play. Physical suspension, cross-carrier connectivity and relay performance remain unverified. No new hosting or relay service.
All four reviewers rechecked the fixes. No release blocker was identified.

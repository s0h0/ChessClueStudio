# Room diagnosis review

The reported failure occurred between two phones. Tests here use separate browser profiles with a mobile viewport. They cannot establish the cause on that pair of phones. A successful test does not guarantee traversal between two different mobile networks.

- R1 and R2 flagged stale success guidance and ambiguous roles. The latest relevant event takes precedence. Missing guests and missing hosts now have different messages. Diagnostic attempts are numbered independently of the retry budget.
- R3 asked for a shortcut to the log, focus management and an accessible status announcement. The dedicated debug route provides all three.
- R4 checked privacy and requested content checks for the downloaded file and a failed join test. Export uses the same text as the displayed log. Connection events use fixed labels, enum values and counts, never signaling payloads. Storage is limited to 2,000 events in memory.
- Initial WebRTC and WebSocket joins, log clearing, download contents and 360-pixel layout checked in Chromium. Unit tests, build and didactic audit passed. No changes to learning or scoring.

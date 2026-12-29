# Host recovery review

Baseline 5e65c2f. A registered host could exhaust its 90-second deadline while sharing in another app. Acceptance requires a 105-second simulated background outage, a guest joining the original code, bounded retries and useful guidance when ICE alone does not identify a failed connection.

Independent AI reviews after initial tests and Playwright recovery. No release blockers.

- R1 confirmed only the lobby UI changed among tracked inputs. Verified logic fingerprint b520cfde7fe1335e5eaaa8bb5d8090eaccf7c8d3b9a84e1b80c7dbf15d977a91. Exercise data, grading and teaching order unchanged.
- R2 rechecked stale event suppression and deferred host retries while hidden.
- R3 rechecked neutral guest wording before host acknowledgement and the 20-second notice expiry.
- R4 rechecked the silent pre-open timeout and regression test. No new credential storage or logging.

Integration with #21 supersedes the proposed paused timer with unbounded host recovery and bounded backoff. Its tests and the synthetic channel and background checks cover the combined behavior. Chromium with public signaling connected directly despite 701 events. Neither successful TCP relay nor separate physical mobile networks verified. Human acceptance and independent network tests pending.

R1 independently rechecked the combined logic digest 35306600c74be5e1654c03f3589de520cffb850ef1db97106b1f44530bce6e58 after #19. Only the lobby changed among audited inputs relative to a839615.

After #24, R1 confirmed cbdbfff8e2d02bd627a658bba2d8849e10d55aefdcc387d56f59dd11a43924c4 against 98b8c73. The three-minute setup and five-minute seat recovery limits are preserved.

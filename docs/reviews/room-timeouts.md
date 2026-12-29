# Room timeout review

The previous setup limits (45 or 90 seconds plus attempt caps) could stop retries early. Use three minutes across transient setup failures and five minutes per disconnected seat. Keep per-attempt detection, cancellation, terminal rejections, host directory recovery, legacy links and move clocks unchanged.

Independent AI reviews R1 product, R2 architecture, R3 UX and R4 QA/security passed without blocking findings. A live countdown for a returning guest remains optional and was deferred to avoid showing an inaccurate server deadline. A separately managed WebSocket server must update alongside its clients. Pages uses browser hosts.

Local evidence on f1806f2 plus this fix includes npm run typecheck:rooms, npm run build, npm run qa:didactics and 119 passing tests after rerunning npm test separately due to an unrelated recall simulation timeout. Simulated clocks verified repeated connection failures, cancellation at the deadline, separate seat expiry and the remaining Blitz clock after four minutes away. Two local Chromium profiles confirmed the three- and five-minute messages with a room server. Real mobile network outages of that duration remain unverified.

Rechecked the logic-only audit change after integrating a839615. Its separate shop route was preserved. No exercise, policy or curriculum fingerprints changed. GitHub Actions checks the combined build before release.

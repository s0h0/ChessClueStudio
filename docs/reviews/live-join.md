# Live invitation retry

Scope was limited to pre-game PeerJS connection handling and error guidance. One independent QA reviewer checked the localized fix against 117c550. The game rules, protocol and exercise data are unchanged.

QA-01 (Medium, resolved). Peer-level WebRTC errors from an abandoned offer could still destroy the waiting host. The host now ignores those negotiation errors while the channel timeout handles cleanup. The reviewer rechecked live.ts blob 44ffe07 in memory, including stale channel events and active game isolation.

Implementation checks passed with npm run build, npm test (18), npm run e2e -- --project chromium (16) and two isolated Chromium contexts. DUEL_RETRY=1 node scripts/check-duel.mjs rejected the first offer using the local development PeerServer and completed five rounds after retry with the same link. A normal five-round match also passed with DUEL_URL pointing to the local production build using PeerJS Cloud.

The managed browser with restricted UDP reproduced a connection failure without ICE candidates. The original guest network and independent mobile networks remain unverified. Human approval and deployment are pending.

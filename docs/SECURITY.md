# Security

Public application, confidential quiz payload only as authenticated ciphertext. AES-256-GCM with unique random 96-bit nonce per encryption, random salt and versioned PBKDF2-SHA256 parameters (initial proposal 600000 iterations, benchmark on target devices). Strong passphrase supplied locally; never commit passphrase, key or plaintext source. Browser Web Crypto decrypts in memory; no persistent key by default. Explicit lock clears application state. No analytics or third-party scripts with access to decrypted content. Ciphertext is downloadable; authorized users can extract plaintext. Encryption is not DRM or customer authentication. Verify asset rights and scan git history before publishing. Future commercial deployment needs server-side authorization and privacy review.

## 0.1 operational notes

Read the [engineering review](REVIEW.md) before importing private data. The encrypted local snapshot uses the browser origin's storage quota. A save replaces one snapshot after confirmation. Use encrypted file backups to retain prior versions. Encryption and decryption require HTTPS or localhost. Uploaded artwork must be licensed local PNG or JPEG files. Import is a local file operation. Plaintext exports require a deliberate download and must be kept private. Do not copy exercise data into the Release Journey or bug reports.

## Large image projects
Workspace saves large authenticated envelopes in IndexedDB and stores only an indexeddb-v1 pointer in localStorage. Existing small vaults remain readable. The encryption format is unchanged. Clearing browser data can remove local saves. Download an encrypted vault as a separate backup. Never attach a private vault or its passphrase to public releases.

## Lernwelt analytics reuse assessment
The Lernwelt adapter is specific to its production path, consent version, storage key, event names and Umami site. The parental opt-in pattern, withdrawal, cross-tab synchronisation, DNT/GPC and offline gates can be reused. Do not copy a consent record or reuse a site identifier across projects on the same origin. Keep Studio and all vault, editor, preview and print routes free of analytics. A future opt-in integration for the public game page alone would require a dedicated site ID, isolated consent, operator disclosures and a small explicit event list. Never send answers, scores, project data, free text, referrers or raw URLs. No tracker is installed.

## Optional two-player web game
For older live invitations, joining a match loads PeerJS and contacts its public signaling service. WebRTC uses ICE services and may relay traffic. The services and the opponent may learn network addresses. Anyone with the random room link can try to join. Share it privately. Messages carry the synthetic task seed, round, square and session status. The game has no vault integration. Shared result fragments contain a seed and five correctness bits. They are editable and live clients can inspect answers, so use these modes for friendly play only. There is no account, ranking, or durable game server. Network policies or service outages may prevent a connection.

New duels use [the room transport](ONLINE.md) with a generated nickname and a per-game leaderboard. For local integration testing, run the following in three terminals with Playwright Chromium installed.

```sh
npx --yes --package=peer@1.0.2 peerjs --port 9000 --host 127.0.0.1
VITE_PEER_SERVER=http://127.0.0.1:9000 npm run dev -- --host 127.0.0.1 --port 4176
node scripts/check-duel.mjs
```

## Academy preview
The key chessclue.academy.progress.v1 contains public task references, semantic digests, timestamps and attempt outcomes on the current browser profile. No learner name, credentials, private cards, selected squares or analytics are sent. Local progress is readable by other users of that profile and scripts on the same origin. On shared equipment use separate browser profiles or reset progress between learners. The data is not a trusted certificate. A reset targets this key only. Storage failures are disclosed. The private CLI produces local aggregate checks and must never run with private input on shared CI. Actions uploads only the explicit public didactics reports.

## Card feedback
Votes and notes live only in the mounted application’s memory. Reload, Studio lock and project replacement clear them. Resetting progress in Academy also clears Academy feedback in that tab after confirmation. Quiz and trial feedback are separate. Reload before handing over a shared device. Nothing is appended to local storage, vaults, reports, PDF proofs or WebRTC messages. Copy is an explicit action. It includes the card identifier, locale, optional vote and comment. Clipboard history may survive a lock. Keep private details out of comments. No recipient is configured.

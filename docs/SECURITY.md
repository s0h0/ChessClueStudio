# Security

Owner-approved public exception for the 209-card demo only. The independent demo keys for snapshots fd66f48544ab and 9f1df103a624 are public and the entire demo is readable by anyone. The original passphrase stays private. Never reuse either key or salt for confidential content. The browser matches the full SHA-256 before using this key. Other snapshots still require manual unlock. Rollback cannot retract a published key.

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

## Public Studio master

The owner requested publication of the 420 German mini-deck questions (including the twelve additional public Deck 03 exercises) and solutions plus ten rules cards and ten open imagination cards with generated illustrations as the default public JSON and XML master. The prior 332 public cards remain archived. This file and all its history are readable by anyone. Publish no private material, keys or browser backups. Pages verifies the master against the repository and checks the deployed bytes. Local vault storage remains encrypted.

The following prototype distribution, refresh and key instructions are historical only. They do not control current startup or deployments.

## Prototype distribution

Only a vault explicitly approved for **public encrypted distribution** belongs in the published GitHub release tagged `studio-prototype`. Private backups remain local. The release asset, its filename and the Pages copy are public. Use a neutral unique name, a strong unique passphrase and only licensed content. Anyone who obtains a copy can retain it. Never send the passphrase to GitHub or include it in a link. No passphrase is needed for deployment.

Use Studio's **Download vault** and verify a local unlock before upload. Publish the release with its first approved file, then append subsequent versions as unique .vault assets. Run the Pages workflow on main after adding a snapshot. All main deployments fetch the newest asset by creation time. Draft, empty, tied, oversized (over 90 MiB), incomplete or malformed selections stop publication when visible. No published release means local mode. Other tags, local downloads, browser storage and private working files are never searched by CI.

CI validates the canonical Studio v1 envelope and compares its size and SHA-256 to GitHub's release metadata. The compiled site remains subject to the normal public artifact checks. Only the manifest and the selected encrypted file are added afterward. The final job checks the live manifest and selected bytes. The browser checks the digest and uses authenticated decryption and project validation locally. Only a successful local unlock establishes that the contents are readable. Exercise quality, copyright and print readiness need separate review.

Record the release asset and digest from the workflow summary alongside the Pages tag. For data rollback upload the previously verified encrypted bytes again under a fresh neutral name and rerun Pages. App rollback alone does not roll back this separate snapshot. To end distribution, withdraw the release and deploy local mode. Previously downloaded files cannot be recalled.

## Development refresh

For every prototype release check the latest owner-designated development branch of the private generator. Keep source coordinates and the passphrase in the private workspace. Do not copy private sources into this repository, CI or public issues. In the authenticated local environment run the following command using a protected passphrase file outside the repository. Supply a new output path and a private temporary directory outside the checkout.

```sh
npm run prototype:refresh -- "$SOURCE_REPO" "$SOURCE_BRANCH" "$NEW_VAULT" < "$PRIVATE_KEY_FILE"
```

The command fetches only the requested branch and reads source blobs without executing the private project. It restores image references using the original images folder first, then the asset root. It checks row preservation, points, media, review state and authenticated local unlock before writing an encrypted file. Recheck the digest and import in Studio. Keep the prior snapshot if verification fails. Use the existing approved encrypted asset if the source and importer are unchanged. Only publish approved ciphertext to the designated release. Keep all keys private. A private refresh needs an authorized workstation, while the public build only retrieves the approved envelope.

## Future public Studio collections

Use a dedicated public release copy with a fresh salt, IV and unique key. To authorise automatic opening for a future public dataset, publish its intentionally public AES-256 demo key as an asset named `<full SHA-256 of the .vault>.public-key` in the same release. The contents must be canonical standard base64, exactly 44 bytes without a newline. This makes the complete dataset readable by anyone. Never publish private project keys or passwords. Upload both approved assets before deploying Pages. Only the key named for the newest vault is considered. The current public 9f1df103a624 copy retains its bundled digest-specific key.

Packaging checks size and checksums, authenticates the public copy in memory and checks its basic structure. It writes the public key to the Pages manifest. The browser verifies the vault digest, authenticates it and validates the full Studio schema before opening. If the matching public key is absent, other encrypted projects retain manual unlocking in Studio. No private file or local passphrase is used for automatic opening.

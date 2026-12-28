# Studio 0.1 engineering review

Reviewed the implementation separately from the functional test run. This is a self-review. It does not certify external security, accessibility, chess instruction, artwork clearance or production printing.

## Data and architecture

The runtime checks the same v2 schema distributed to editors. Cross-record validation checks deck and option identifiers and action scoring. A version 1 array is copied into review drafts. Unknown formats fail visibly. The model stores authored alternatives as correct options or answer text. Single-move legality uses chess.js. Automatic checks do not prove historical reachability, factual accuracy, uniqueness of a solution, translation quality, pedagogical fit or deck fairness.

Studio supports choice, diagram, image, multi-diagram, knowledge and action print cards. A card can combine localized text, images and boards. Digital interaction, arbitrary executable markup and engine play remain excluded. Each edition has independent ordering and points. Language, chess, teaching, source and layout reviews are local attestations. Treat imported reviews as trusted only when the file and reviewer are known.

## Security

The app loads bundled code and fonts locally. No analytics, cloud sync, telemetry, puzzle download or account service is configured. Only encrypted workspace snapshots persist. PBKDF2-SHA256 uses 600,000 iterations with a new 16-byte salt. AES-256-GCM uses a fresh 12-byte IV. The reader rejects unknown envelope versions and work factors. Lock drops the undo stack and revokes temporary download URLs. The UI prevents state transitions during vault operations. Image callbacks check the project revision to avoid restoring an old project after lock.

Use trusted input files. Very large artwork, compressed workbooks and complex projects can exceed browser memory or the local storage quota. Use encrypted file backups. The application cannot sanitize a compromised device, guarantee memory erasure, recover passwords or protect plaintext after export. Deployment contains synthetic examples only. Public history was checked for private source extensions and common token or key signatures. The original source repository was accessed read-only.

## Release gates

- The private MASTER and workbook round trips verified field preservation. The workbook test included the original logo and violet unicorn. Test credentials were disposable and temporary source copies were removed. Produce the real encrypted vault only after source precedence, mapping and passphrase provisioning are settled.
- The six bilingual exercise prototypes and five actions are drafts. Review all themes at actual size, especially small board labels, arrows, color contrast, glyph coverage and any user-supplied image. Image rights and effective resolution require human confirmation.
- The layout checks overflow against the safe area. PDF page geometry includes bleed. A4 cut marks and duplex mirroring are proof aids. PDF/X, CMYK, printer tolerances, physical registration and manufacturer acceptance remain open.
- Pages was configured to publish main at the repository root. The custom Actions workflow successfully publishes the compiled site. A branch build can temporarily expose an uncompiled page during updates. Set Pages source to GitHub Actions when repository settings access is available.

## Repeating the private checks
Use Node 24 locally. Run `node scripts/check-private.mjs /private/project.vault /private/passphrase.txt` with both inputs outside the repository. This tests schema, translations, chess vocabulary, annotations, stored moves and original edition order without printing card content. Reordering deliberately for a new edition can cause order findings. Never place either file in CI, repository history or the public site.

The private review used three passes by an independent AI reviewer acting as a chess coach. It found additional legal replies, incorrect positions and ambiguous prompts. The corrected edition passed the final review. The checks included single-move legality, selected alternative replies, checkmate, stalemate, promotion and en passant. No human trainer or production sign-off is implied.

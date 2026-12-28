# Agent instructions

- Read docs/CONCEPT.md, TODO.md and RELEASE_NOTES.md before changes.
- Current scope: Card Studio only. Preserve future roadmap; do not implement later phases without approval.
- Never modify the original ChessClueCards repository or publish plaintext quiz data, secrets or unlicensed assets. Use synthetic fixtures. Encrypt private payloads with authenticated encryption and local passphrase handling.
- Keep data adapters, canonical model, SVG geometry, layouts, review state and PDF export separate. Preview and export must share geometry.
- Test orientation, square centers, arrows (including knight moves), highlights, text overflow, front/back pairing and print dimensions. Do not claim print readiness without manufacturer-specific preflight and proof.
- Update TODO.md after work; update RELEASE_NOTES.md for user-visible changes. Record blockers and assumptions. Never mark unverified work complete.
- Keep changes small, reviewable and documented; do not publish or deploy confidential content.

- Read docs/CHESS_CONCEPT.md, docs/EXERCISE_TYPES.md and docs/OUTPUT_FORMATS.md before content, schema or renderer changes. Preserve stable objective/type IDs, explicit output capabilities and independent review. Treat future types as planned, not implemented.

- Read docs/COLOR_AND_HINT_CONCEPT.md before changing annotations, text styling, hints or layouts; preserve legacy semantics until inventoried and approved.

- Follow docs/DATA_FORMAT_DECISION.md: JSON is canonical; CSV/XLSX are adapters. Inventory and validate legacy mappings before migration.

- Follow docs/SCORING_AND_GAMEPLAY.md; preserve legacy points and separate reward, difficulty and instructional stage.

- Follow docs/CORPORATE_DESIGN.md before changing brand assets, card layouts or visual identity. Preserve existing logo and purple unicorn; obtain owner approval before full rollout.

- Follow the Knowledge & Fun extension in docs/CHESS_CONCEPT.md and the action-card/cooperative rules in docs/GAME_RULES.md. Support distinct printable action cards and sourced knowledge questions in Card Studio; digital gameplay remains out of scope. Treat balancing parameters as provisional pending playtests.

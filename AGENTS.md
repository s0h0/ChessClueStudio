# Agent instructions

## Default for every task: one focused verification pass

- Batch related edits. Choose the smallest checks that cover the risk, then run each once on the finished change. Start with `git diff --check`. For prose only, check the diff and touched links. No application build or browser pass for prose.
- Keep one shared record of scope, command, relevant inputs/revision and outcome in the task or PR. Reuse passing evidence across agents, reviews and handoffs while the covered code, data, dependencies and environment are unchanged. A new commit by itself does not invalidate it. If evidence is missing, stale or uncertain, verify the affected scope.
- After a failure or edit, rerun only the failed or affected cases and their dependents. Do not retry an unchanged failure without diagnosing it. After a successful fix, stop. Expand only for new risk, a concrete diagnostic need, a mandatory gate or an explicit request.
- Use `npx vitest run tests/adventures.test.ts` or narrow with `-t`. Never append a filename to `npm test` to select tests. For changed UI use one targeted Chromium case, e.g. `npx playwright test e2e/release.spec.ts --project=chromium -g "incorrect checkpoint"`. Avoid a second ad hoc walkthrough of the same assertions.
- For card edits, check changed cards and affected neighbours, including paired backs and ordering. Inspect representative cases for shared layouts. Generate the final proof once per relevant input change. For concept or insert PDF edits run `node scripts/check-static-proofs.mjs` first. Use the content rules below for mandatory coverage.
- Leave builds, release checks and full or cross-browser regressions to CI and nightly. Never substitute a local result for a mandatory release, privacy, security or didactic gate. Use the verified PR package when eligible. After deployment, check the affected live path once, including a representative changed example. Do not replay the whole local suite or deck. Report actual checks and gaps.
- Ordinary releases publish automatically on main after the required checks. Do not wait for nightly or request a new manual approval.

- Read docs/CONCEPT.md, TODO.md and RELEASE_NOTES.md before changes.
- Current scope: Card Studio only. Preserve future roadmap; do not implement later phases without approval.
- Never modify the original ChessClueCards repository or publish plaintext quiz data, secrets or unlicensed assets. Use synthetic fixtures. Encrypt private payloads with authenticated encryption and local passphrase handling.
- Keep data adapters, canonical model, SVG geometry, layouts, review state and PDF export separate. Preview and export must share geometry.
- Test orientation, square centers, arrows (including knight moves), highlights, text overflow, front/back pairing and print dimensions. Do not claim print readiness without manufacturer-specific preflight and proof.
- Update TODO.md after work; update RELEASE_NOTES.md for user-visible changes. Record blockers and assumptions. Never mark unverified work complete.
- Keep changes small, reviewable and documented; do not publish or deploy confidential content.

- Read docs/CHESS_CONCEPT.md, docs/EXERCISE_TYPES.md and docs/OUTPUT_FORMATS.md before content, schema or renderer changes. Preserve stable objective/type IDs, explicit output capabilities and independent review. Treat future types as planned, not implemented.

- Read docs/COLOR_AND_HINT_CONCEPT.md before changing annotations, text styling, hints or layouts; preserve legacy semantics until inventoried and approved.

- Treat every mini-deck as a standalone first deck. Reset prerequisite knowledge for each deck. Check first-use actions and terms against that deck’s own visible examples and earlier cards only. For mini-decks, apply the [vocabulary guidelines](docs/COLOR_AND_HINT_CONCEPT.md#schachbegriffe-einführen). Review the first use of new chess terms, symbols and distractors in playing order, including the actual diagrams and feedback. Explain terms before learners need them and show a first-use hint. Keep tests free of new terms.
- For new movement sequences use one new idea per card, a short story and repeated mnemonic per piece. Start with a demonstrated move on a coordinate-free 5×5 teaching cutout, then imitate, contrast, vary and transfer to the full board. Match the sayings before the four unaided tasks. Follow the [twelve exercise formats](docs/CONCEPT.md#zwölf-aufgabenformen-für-die-serie).
- Review first-use actions as well as terms in actual play order. Hide the reverse. Record which earlier card or visible example teaches each required move, blocker, capture and exception, including prerequisites of mixed tasks. Require a contrasting position and an unaided application. A hint count or a legal move alone is insufficient. See [Deck 03](docs/reviews/deck-03.md).
- Follow docs/DATA_FORMAT_DECISION.md: JSON is canonical; CSV/XLSX are adapters. Inventory and validate legacy mappings before migration.

- Follow docs/SCORING_AND_GAMEPLAY.md; preserve legacy points and separate reward, difficulty and instructional stage.

- Follow docs/CORPORATE_DESIGN.md before changing brand assets, card layouts or visual identity. Preserve existing logo and purple unicorn; obtain owner approval before full rollout.

- Follow the Knowledge & Fun extension in docs/CHESS_CONCEPT.md and the action-card/cooperative rules in docs/GAME_RULES.md. Support distinct printable action cards and sourced knowledge questions in Card Studio; digital gameplay remains out of scope. Treat balancing parameters as provisional pending playtests.

## Mandatory recurring didactic review

- Before changing question data, answer logic, curriculum/objective metadata, prerequisite relationships, deck teaching order or missions, read docs/FINDING_CC_001_WEB_GAME_PEDAGOGY.md and docs/LEARNING_QUALITY_AND_MISSIONS.md.
- For each completed batch of such changes, run the required content checks once on the final inputs and assess changed exercises plus impacted objectives and downstream dependencies for correctness, prerequisites, sequence, coverage, difficulty, hint/feedback quality and transfer. On deletion, import or curriculum/validator changes, review the entire affected scope. Record new, existing and resolved findings, review freshness, coverage gaps and verification limitations in the relevant review/backlog. Do not equate passing tests with independent pedagogical approval.
- Use only the authorized local environment for private vault checks. Never commit private per-card review reports, question/answer data or credentials. Public review artifacts may contain only public cleared content and non-sensitive summaries. If a check cannot run, explicitly record pending verification; do not mark it complete.
- Once implemented, execute the shared deterministic QA gate and review workflow in Studio and CI on content changes. Assign one owner per check and share the evidence. Document the manual didactic review; no automatic semantic review service is currently configured. The mission architecture is a planned product expansion; preserve its phase boundary until implementation scope is approved.

## Mandatory implementation and independent review workflow

- Follow docs/DEVELOPMENT_WORKFLOW.md for all authorized work. The workflow is repository-wide and does not change phase or release authorization. Read it before implementation.
- Establish a baseline, measurable acceptance criteria and an implementation plan; deliver integrated functionality and test actual behavior. Do not stop at a proposal when implementation is requested unless there is a concrete blocker.
- For substantive features, content/curriculum releases or meaningful cross-cutting changes, after implementation and initial verification, launch four separate independent reviewers: domain/product (chess/didactics where applicable), software architecture, UX/accessibility and QA/security. Each must review actual changes and evidence independently before seeing other reviewers' conclusions. Reviewers initially read/test only. Run one review round per substantive scope, in parallel where possible. Share factual test evidence, never other reviewers’ conclusions. Give each reviewer a distinct question. Only run additional tests for uncovered risks.
- Consolidate review reports, remediate Critical/High findings, add regression tests, rerun affected checks and obtain independent re-review of blocking fixes from the relevant specialist only. Repeat until blocking findings are verified resolved. Track justified Medium/Low deferrals. Keep public review reports in docs/reviews/ and private content evidence in its authorized local environment only.
- If independent agents cannot run, explicitly mark review as pending; never substitute simulated independent review. For routine low-risk edits such as wording, individual hints or local formatting, use the relevant specialist only if needed. Do not start a four-person review just because a change is published. Document the scope briefly. Mandatory content-change didactic QA still applies regardless of size.
- Update backlog, relevant documentation, release notes for user-visible changes, and Journey/progress status. Distinguish technical implementation, test evidence, independent AI review, human approval and deployment. Use a feature branch and pull request for substantive changes unless the owner explicitly requests another workflow.

## Authorized Academy preview
The owner authorized Learning Academy, Train and shared deterministic QA alongside the existing approved web matches. This supersedes the older phase limit only for these features. Maintain the M01–M08 taxonomy, preserve v2 compatibility and isolate local progress from Studio. Run `npm run qa:didactics` for relevant changes and follow the fast verification guidance above. Inspect changed fingerprints, review order and downstream scope. Never auto-accept baseline updates. Version material learning changes and policy changes separately. See docs/ARCHITECTURE.md ADR 001. Trainer, learner and owner review and production authorization remain distinct gates.

## Pages release preference

For completed, requested changes to ChessClue Studio, the owner authorizes publishing to the existing GitHub Pages site after review and passing checks, without another publication prompt. Honor any later instruction to hold a release. This applies to the app and public documentation only. Keep the existing privacy and learning-content review gates. Follow [the release and rollback guide](docs/ROLLBACK.md). Record the previous verified live commit as a remote tag before merging. Verify the deployment and affected flow on the live site, then report both the live link and rollback point.

## Prototype release preference

For prototype deployments always include the latest approved encrypted .vault from the studio-prototype release and verify the import flow. If the owner supplies a newer approved encrypted prototype snapshot, upload it under a unique neutral filename before deploying. Do not select private local backups, publish plaintext, include passphrases or substitute sample content. Report any missing snapshot. Preserve the previous encrypted release asset for rollback. See docs/SECURITY.md.

During the prototype phase use the owner's designated development collection rather than the older main-branch sample. Run the private refresh procedure in docs/SECURITY.md before prototype releases. Never put source rows or credentials into the repository or public CI. Reuse an existing validated snapshot when the source and importer are unchanged.

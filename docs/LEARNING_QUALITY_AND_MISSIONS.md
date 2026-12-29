# Learning quality gates and mission-based progression

Status: proposed implementation specification; automatic gates and the mission UI are not yet implemented. This specification responds to [CC-FINDING-001](FINDING_CC_001_WEB_GAME_PEDAGOGY.md). Implementation of the Learning Academy remains separately scoped; the current quiz remains available.

## Objectives

- Re-run the pedagogical quality assessment whenever question content, answer logic, teaching metadata, prerequisites, objective order or release coverage changes.
- Detect regressions automatically, retain review evidence, and require explicit sign-off for decisions that cannot be validated mechanically.
- Provide a child-friendly progression of missions that unlock on evidence of competence rather than time spent or competitive points.
- Use the existing canonical model, objective IDs, M01–M08 taxonomy, P1–P5 teaching stages and separate D1–D5 difficulty and reward points. Do not fork the curriculum or private data.

## 1. Content lifecycle and automatic review

| Change event | Proposed automatic response |
|---|---|
| Local Studio edit, import, add/remove, reorder, answer or metadata change | Run affected-card checks after committing/debouncing the change; recompute affected objectives and downstream dependencies. Show findings immediately; allow saving an encrypted draft. |
| Local private vault save / explicit review / export readiness | Run a full local content and curriculum audit before quality approval or production release, with no private data exported to CI. Extend the existing private check script. |
| Public catalogue, curriculum, mission, answer logic or validator change in Git | Run the deterministic audit against the approved public baseline. Carry the successful PR result through main and release verification only when the exact tested package qualifies under the [reuse rules](ROLLBACK.md). Otherwise run the gate on main. |
| Content revision invalidates an existing review | Mark affected technical and semantic review evidence stale, request independent review, and recalculate readiness. |
| Validator or curriculum policy change | Audit all affected content, not only changed cards; retain the policy and reviewed revision in the report. |

For local editing, do not reject saving unfinished work. Block only approval or production release when an in-scope release-blocking finding remains. Every fresh Pages build runs `npm run qa:didactics` before packaging, including for renamed, deleted, generated or indirectly affected data. Verification checks the exact tested bytes before deployment. Existing interactive website code and hard-coded public task generators must be migrated to an explicit public catalogue or included in the audited input until migration is complete.

### Three layers of validation

| Layer | What it checks | Enforcement |
|---|---|---|
| Deterministic | Schema, uniqueness, cross-references, prerequisites/DAG cycles, applicable learning stages, selected release coverage, answer semantics, FEN teaching/playable distinction, chess.js move legality or explicitly enumerated acceptable answers, diagram annotations, mirror variants, point/difficulty separation, regression against baseline | Fail required gate on new/remaining release blockers for the declared scope; report warnings without hiding them |
| Pedagogical/semantic | Correctness and clarity of wording, appropriateness of difficulty, whether a hint unintentionally reveals the answer, suitability of distractors, lesson order, prerequisite omissions, feedback quality, transfer and redundancy | AI-assisted reviewer may draft findings; only mark a review passed on recorded evidence and required approval. Not all of these are mechanically provable. |
| Human and learner validation | Chess trainer and content owner approval, age/language suitability, observations of learner comprehension and retention | Explicit release gate; do not claim content is validated merely because CI passes |

Use objective-level coverage and an explicit release manifest (required objective IDs and applicable stages). Early releases may deliberately exclude advanced goals and report them as outside scope. Do not mark missing required content as passed; current known issues stay open and visible. A new approved baseline is an explicit decision, not a way to suppress failures automatically.

### Change and review evidence

Proposed deterministic fingerprint from normalized content (excluding timestamps, UI/layout-only state and review attestations), e.g. SHA-256 over prompt/answer/options, explanation, hints, relevant boards, answer checking, objective, prerequisites, stage, difficulty and policy/version. Invalidate only affected review categories; layout changes invalidate layout review independently. Changes to ordering or prerequisites also invalidate affected objective/dependency reviews. Preserve history of stale reviews separately from current approval.

A consistent finding record contains:

- Stable finding ID and rule ID; severity (blocker/error/warning/info), status (open/resolved/waived/stale), scope (exercise/objective/module/mission).
- Input and policy revision, evidence, explanation, suggested remediation, review provenance; explicitly documented owner/rationale for any waiver.
- New vs existing vs resolved comparison. No silent auto-approval.

Generate machine-readable JSON and a human-readable report: scope; coverage matrix (module/objective × applicable stage × difficulty × type); prerequisite/order issues; review freshness; changed exercise count; regression list; unresolved findings; and release readiness. The current qualitative review in CC-FINDING-001 is the initial design baseline, not a fabricated machine-generated score. If qualitative review cannot run, report pending review; do not claim a fresh result.

### Security boundary

The public GitHub repository and deployed app may contain only original/synthetic or explicitly distribution-cleared content. Private MASTER/project vaults must be decrypted locally only; never commit them, passphrases, per-card reports or solutions. Public CI uses only public fixtures and curriculum metadata. A private local audit report remains on the authorised device (encrypted if persisted) and only intentionally reviewed, non-sensitive aggregates may be shared. No external model or API receives private quiz content by default. AI-assisted review is optional, requires an authorised review environment and explicit approval for external content transfer; no client-side API keys. Review instructions must not be derived from question text.

## 2. Mission architecture

### Game experience

Add a separate **Learn / Missions** route to the public product page; keep **Train** and **Play / Duel** separate. Present a linear-looking journey map with small themed islands/chapters and visible mission states: locked, available, in progress, completed, review recommended. Accessibility: states use icon + label, not colour alone; keyboard and touch interactions; untimed default. The violet unicorn can guide the child with concise feedback, consistent with the existing brand. No leaderboard, account or telemetry required for the first version.

| Mission pack (illustrative, no new canonical module IDs) | Example objective |
|---|---|
| 1 — Explore the chessboard | Recognise squares, colours, files and ranks; name coordinates from White, then Black |
| 2 — Meet the pieces | Identify six piece types and assemble starting position |
| 3 — Learn to move | Piece-by-piece movement, obstructions and capture |
| 4 — Attack and defend | Recognise attacked and protected pieces, safe captures |
| 5 — Protect the king | Check recognition, legal evasions, mate and stalemate |
| 6 — Special moves | Castling, promotion, en passant; basic draw rules |
| 7 — Tactical adventures | Introduce and practise forks, pins, skewers, mate patterns |
| 8 — Opening and endgame challenges | Development, centre, king safety, elementary endings |
| 9 — Strategy and mixed transfer | Coordinate pieces and choose plans |

These mission packs are presentation groups. Link them to stable objective IDs in the M01–M08 curriculum rather than renumbering modules. Prerequisites can cross groups; for example, introduce attack recognition before check defence. The final scope/order must be reviewed by a chess trainer.

### Mission progression and mastery

A mission contains one or a small number of closely related objectives. Each offers a short worked example (discover), guided exercises (with optional progressive hints), varied application and an independent checkpoint. Apply P1–P5 only where pedagogically meaningful. Avoid a fixed five-question quota or teaching stages determined by point values.

Provisional, configurable MVP checkpoint policy: at least three distinct independent checkpoint variants for each required objective; at least 80% correct on the first attempt across a checkpoint of five distinct items when available; at least two distinct unaided correct items per objective. A checkpoint with fewer than five items must have its own explicit policy reviewed by a trainer; insufficient content must not magically pass. Define distinct variants by authored exercise family/variation metadata, not random mirroring alone. These numbers are design defaults for testing, not validated educational thresholds. Guided practice and hint-assisted answers never count as unaided checkpoint passes. Hints are available without penalty in practice. A failed checkpoint leads to a specific explanation, short targeted repeat and fresh checkpoint items; allow retry, no permanent lock.

Only unlock the next mission when all prerequisite objectives satisfy the versioned mastery policy. A learner may replay completed missions and deliberately choose the existing open quiz without these gates. Reward stars, badges and optional XP for completion and persistence; never use XP, deck points, speed or number of clicks as evidence of mastery. No global age-based difficulty assumption.

Record attempts with exercise ID/revision, objective, variant family, attempt type, correctness, hint use and timestamp. Use a versioned mastery evaluation derived from actual attempts; do not accept a simple client-side completed flag as evidence. MVP persistence is local to the browser using versioned storage separate from the encrypted Studio project. No personal data collection, analytics or cloud sync by default. Provide reset and replay controls. Progress is device-specific and local browser state is not tamper-proof; do not use it as an official certificate. Later accounts, server-side progress and school dashboards require separate privacy/security design.

On content update, preserve progress by stable objective IDs and retain historical evidence. Reassess evidence against the new policy, mark substantially revised objectives for review, and require current evidence for a new unlock. Avoid silently relocking already-accessible missions solely because an author corrected a typo. Define migration rules and invalidate only affected evidence when semantics change.

## 3. Proposed implementation structure (TypeScript/React)

Existing code: `src/model.ts` (Zod canonical project and card validation), `src/order.ts` (deck ordering), `src/match.ts` and `src/arena.tsx` (quiz), `src/product.tsx` (public game), `scripts/check-private.mjs`, `.github/workflows/pages.yml`.

Proposed additions; filenames may be adapted after repository inspection:

| Component | Responsibility |
|---|---|
| `src/curriculum/` | Versioned objective catalogue, prerequisite graph, release manifest and mission-to-objective mapping; compatible migration from current string prerequisites |
| `src/quality/` | Pure deterministic audit, dependency impact calculation, fingerprints, review invalidation, finding report and baseline comparison |
| `scripts/check-didactics.mjs` + `npm run qa:didactics` | CLI using shared audit for public content; extend private CLI for encrypted input and local-only outputs |
| `src/learning/` | Attempt model, versioned mastery policy, mission unlock state machine, exercise selection, repetition and progress migration |
| `src/product.tsx` / learning route | Mission map, worked examples, guided and checkpoint UI using shared diagrams and feedback; no duplication of board geometry |
| `tests/` / `e2e/` | Coverage/prerequisite regression, revision changes, unlock transitions, local persistence, touch/keyboard flow, correct/incorrect/hinted attempt handling, privacy |
| `.github/workflows/pages.yml` | Required deterministic quality verification prior to public Pages deployment |

The catalogue must reference exercise data rather than burying questions in mission UI or maintaining competing copies. Only reviewed and cleared public exercises are bundled. Continue using chess.js for suitable complete playable positions; simplified teaching boards need explicitly defined pedagogical rules and target validations.

## 4. Implementation sequence and acceptance

1. **Quality foundation:** define canonical objective catalogue, release coverage, stable IDs, audit and finding schema; cover existing public tasks and current gaps.
2. **Trigger integration:** editor change events, private local CLI, CI on changes; report current vs previous results and stale review categories. Test each trigger and no-private-output boundary.
3. **Mission MVP:** implement board/coordinate objectives first; mission map, guided lesson, checkpoint, unlock, resume, replay and targeted failure flow. Do not promise full chess coverage until the declared curriculum is covered.
4. **Curriculum expansion:** add and review more foundational missions; introduce reusable exercise types, vary contexts, expand to tactics and strategy. Verify coverage and sequence before raising release claims.
5. **Validation:** independent trainer and representative beginner playtests; calibrate mastery policy and accessibility before learning release. Optional cooperative and action cards remain separate product features.

Definition of Done for this workstream:
- A content change triggers a fresh report and qualified review status; a deleted prerequisite or regression cannot silently pass. An unchanged approved revision reproduces the same deterministic result.
- New release-blocking public findings fail verification before deployment, while private draft save remains usable and no private data leaves the authorized environment.
- Every in-scope required objective has auditable applicable stages, exercise references, prerequisites and mastery policy.
- First mission is available, later missions visibly locked until prerequisites pass. Incorrect or hinted checkpoint attempts cannot unlock the next mission. Passing unlocks it immediately, survives reload and supports replay.
- Data migrations/revisions maintain stable progress and mark materially affected evidence for review; competitive points cannot alter unlocks.
- Browser accessibility/mobile tests and curriculum/assessment review pass. Remaining scope gaps and human sign-offs are visible.

## Open decisions

- Trainer-approved objective scope and mastery thresholds.
- Minimum number and diversity of authored exercise families per checkpoint.
- Which public tasks may be released, versus which remain in the private card vault.
- Whether semantic AI review should later be automated in a separately authorized environment. The initial solution has deterministic automation plus required agent/trainer review, no new external service.

## Implementation record · feature/academy-didactics
The proposal above is the historical requirement. The initial implementation and scope decisions are recorded in [ADR 001](ARCHITECTURE.md). Use spiel/#learn and spiel/#train or Curriculum → Didactic quality in Studio. Provisional checkpoints have five distinct items with at least four correct, no checkpoint hint, and at least one correct recognition per required piece. A subsequent form varies the tasks. Each initial objective uses all five stages. Trainer calibration, children’s usability and retention tests are pending.

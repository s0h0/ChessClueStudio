# Development, Quality and Independent Review Workflow

Status: repository-wide engineering process. Applies to every future authorized implementation, content change and release of ChessClue Studio, Learning Academy, Arena, Publishing Studio and School Edition. This process does not authorize implementation of a deferred product phase by itself.

## 1. Principles

- Deliver working, integrated, tested functionality rather than stopping at a concept or scaffold.
- Preserve existing functionality, data, architecture, public/private boundaries and approved design decisions.
- Use evidence, not confidence, to establish correctness. A successful build, a passing test, an AI review and human approval are distinct gates.
- Make the smallest coherent change that satisfies the acceptance criteria. Record meaningful assumptions and deviations.
- The implementation agent owns the remediation loop; independent reviewers own their findings. A reviewer must not approve unverified work or grade its own implementation as independent.
- Respect explicit user scope and approval boundaries. Do not silently expand scope, expose confidential data or release a product.

## 2. Standard implementation lifecycle

### Verify once per affected scope

Batch related edits before testing. The lead keeps a single short record of each check, its relevant revision or inputs, result and limitations. The task or PR is sufficient for routine changes. Share this record with reviewers. Each reviewer assesses the actual change independently and adds a check only to cover a gap. A handoff, an unrelated edit or a move to the next gate does not require repeating a successful check.

| Change | Default local evidence | Repeat only when |
|---|---|---|
| Documentation | Diff and changed links | The text or link target changed |
| Logic | Smallest relevant Vitest case or file | A failure was addressed or a test input or dependency changed |
| Browser flow | One affected scenario in Chromium | Its behaviour or environment changed |
| Card or PDF | Changed pairs, affected sequence and representative shared layouts. Check the static PDFs before generating other proofs | The relevant content, rendering inputs or export changed |
| Learning content | One mandatory didactic pass on the final batch, plus the required semantic review | An audit input changed, a finding needs verification or required evidence is missing |
| Release | Use the verified CI package under the [release rules](ROLLBACK.md), then smoke-test the affected live path | The deployed version differs or the smoke test failed |

A missing or uncertain result requires a fresh targeted check. Preserve all required checks for imports, curriculum, security and public artifacts. Keep full suites and browser matrices in the nightly workflow unless explicitly requested or needed to diagnose a specific failure. A release smoke test uses a changed example, without replaying every local scenario.

### Gates

| Gate | Required activity | Deliverable / exit condition |
|---|---|---|
| G0 Context and baseline | Read AGENTS.md, project concept, relevant domain specs, backlog, release notes, existing findings, current code and tests. Inspect actual behavior where meaningful. Identify the authorized scope and preserve existing changes. | Baseline, relevant constraints, risks and gaps; distinguish pre-existing failures from regressions. |
| G1 Requirements and design | Translate the request into measurable acceptance criteria. Plan architecture, data compatibility, security, UX, tests and review depth. Resolve blocking ambiguities with the owner. | Concise implementation plan, acceptance criteria, assumptions and affected areas. |
| G2 Implementation | Implement the end-to-end feature. Reuse shared components, canonical data, styles and validators. Keep changes reviewable and protect private assets. Use a feature branch for substantive changes unless the owner explicitly requests another workflow. | Functional implementation, tests and relevant documentation. |
| G3 Initial verification | Follow the fast verification defaults in AGENTS.md. Check the diff and run only new or changed tests during routine work. Use a single targeted browser case for a changed UI flow. Reserve full builds and suites for release CI or explicit requests. Exercise changed flows in the actual app, including desktop/mobile and accessibility as appropriate. Record exact commands, results, and blocked checks. Run content QA for any relevant data changes. | Test evidence and working behavior; implementation is ready for independent review, not yet signed off. |
| G4 Independent specialist reviews | Launch separate reviewers after implementation and initial verification. Review actual code/behavior/content/test evidence against the task and applicable specifications. | Independent, evidence-based review reports with actionable findings. |
| G5 Consolidate and remediate | Merge findings without discarding disagreements. Prioritize, implement fixes, explain explicit deferrals and update test coverage. | All blocking findings fixed or release remains blocked. |
| G6 Re-verification and re-review | Rerun only the affected checks and new or changed regression cases. Have independent relevant reviewer(s) re-review corrected findings against the actual changed revision. Repeat G5–G6 as necessary. | Verified findings and no unresolved release blockers; record residual limitations and approvals separately. |
| G7 Documentation and delivery | Update AGENTS.md if project-wide rules change, TODO.md, relevant concepts/findings, RELEASE_NOTES.md for user-visible changes, and Journey/progress page where applicable. Prepare reviewable commits and a pull request for substantive work. | Traceable changes, evidence, current status, outstanding work and clear delivery instructions. |
| G8 Release verification | Only release when the requested deployment is authorized, CI gates are green, and required human/domain/security/production approvals are present. Verify the actual deployed version and relevant smoke paths. | Release status, version/commit, verification evidence and known limitations. |

Report progress at completed gates. If a necessary tool, environment, approval or dependency is unavailable, state the blocker and meaningful remaining work; do not report the gate as successful. Continue other authorized work if safe and useful.

## 3. Review depth and roles

### Substantive feature or release work

For substantial features, cross-cutting changes, new product areas, content/curriculum releases or meaningful changes with nontrivial regression risk, use **four separate independent review agents** after G3:

| Reviewer | Responsibilities |
|---|---|
| R1 Domain and product reviewer | Fitness for purpose, domain accuracy, requirements and intended user outcome. For ChessClue learning/content: a chess trainer and didactic reviewer; validate prerequisites, learning goals, progression, language, hints, feedback, mastery and transfer. For non-learning work, adapt domain focus. |
| R2 Architecture and maintainability reviewer | Boundaries, integration, APIs, compatibility, data model, design, performance, maintainability, dependencies and technical debt. |
| R3 UX, accessibility and product usability reviewer | Observe the actual user experience, responsive/mobile layout, keyboard/touch, accessibility, branding, navigation, feedback, usability and product value. Where there is no UI, review developer/operator workflow or explicitly justify non-applicability. |
| R4 QA, regression and security reviewer | Independent assessment of test evidence and targeted checks for uncovered risks, edge cases, data integrity, migration, privacy, security, CI/release gates, regressions and operational behavior. |

Launch reviews in parallel when practical, independently from one another. Each reviewer receives the task, acceptance criteria, pertinent repository instructions, baseline, changed revision and access to allowed verification resources. Reviewer prompts must not expose unrelated private data, seeds, credentials or other reviewers' conclusions before the independent assessment has been delivered. Reviewers initially read/test only. Assign distinct risks and use one parallel round for the batch. Reviewers do not implement fixes in the reviewed change.

Every reviewer must inspect relevant actual changes; independent reviews must not merely validate a proposal or repeat the implementation agent's self-assessment. A reviewer's test results must be based on actual execution or clearly identified evidence, not simulated results. If separate agents cannot be spawned, record independent review as pending/unavailable. A self-review or multiple simulated personas cannot substitute for separate agents. Do not create a claim of independent review without independent evidence.

### Small and low-risk changes

For a typo, isolated hint, narrowly scoped documentation update, or low-risk localized fix, use proportionate checks and relevant independent reviewer coverage when needed, rather than automatically consuming four agents. Document the chosen review scope and justification. Escalate to the full protocol if the actual impact becomes substantive. This exception must not be used to circumvent required security, data, content, didactic, architecture or release review.

### Content-specific and other release gates

For changes to question data, answer logic, curriculum/order, mission or instructional metadata, follow the mandatory recurring didactic review in AGENTS.md and [Learning quality gates and mission-based progression](LEARNING_QUALITY_AND_MISSIONS.md), regardless of change size. Private content remains in its authorized local environment.

Independent AI specialist review does not replace required human chess trainer, language/content owner, asset-rights, privacy/security, supplier or physical-print approval. Record these distinctly, with actual evidence and status.

## 4. Finding and review records

Store public-safe review summaries in `docs/reviews/`; use an authorized private, encrypted location for any review containing private exercise data. Keep evidence close to the finding and link open items in TODO.md. Do not copy private question/answer data, private per-card reports or credentials into public repository history, CI, issues, or review logs.

Each review report identifies:

- Work item / affected scope and exact reviewed revision
- Independent reviewer role and provenance
- Acceptance criteria and relevant specifications
- Coverage and checks performed, with actual results and limitations
- Findings (or an explicit statement that no findings were identified within the assessed scope)
- Release recommendation and remaining approval requirements

Each finding contains: stable ID, category, severity, affected component/entity, evidence/location, reproduction steps where applicable, impact, recommended remediation, verification criteria, status, owner (if assigned), originating review revision, fixed revision and re-review evidence.

Severity:

- **Critical:** exploitable security/privacy exposure, data loss/corruption, unsafe behavior or fundamental release failure. Blocks release.
- **High:** major correctness, domain, accessibility, regression or user-goal failure in the release scope. Blocks release.
- **Medium:** material but non-blocking problem; remediate where possible or record a specific justified deferral.
- **Low:** limited improvement; track when relevant.

Severity is independent of backlog scheduling priority. A deferred Medium/Low finding needs clear scope, rationale and accountable follow-up. Do not silently downgrade severity to pass a gate. Critical/High findings remain blocking until fixed and verified; explicitly excluding affected functionality from a release must be an owner-approved scope decision and verified to prevent exposure. Unrelated pre-existing problems still require disclosure and backlog tracking.

## 5. Remediation loop

1. Preserve all independent reports and IDs.
2. Consolidate overlapping findings; retain references to each original observation.
3. Prioritize blocking and then other relevant findings.
4. Implement fixes, add regression tests, and record fixed revision.
5. Recheck only failed or invalidated cases and their affected dependencies. Keep passing evidence for the rest.
6. Return blocking fixes to the specialist responsible for the finding. Reopen other reviews only for newly affected risks.
7. Repeat until release-blocking findings in the authorized scope are resolved and verified.
8. Record remaining Medium/Low findings, pending checks, and human sign-offs explicitly.

A finding is not resolved solely because a patch was written. It is resolved when the stated acceptance criteria and applicable re-review are satisfied.

## 6. Definition of Done

A work item may be reported as technically implemented when its authorized functionality is integrated and its acceptance criteria are demonstrated. Report these distinct states where applicable:

- Implemented and integrated
- Automated verification passed (or explicitly incomplete)
- Independent review completed (or pending)
- Blocking findings resolved and independently verified
- Domain/human approvals obtained (or pending)
- Release authorized, deployed and live-verified (or not released)

For substantive feature work, completion additionally requires the appropriate four-agent review cycle, no unresolved Critical/High findings in release scope, and documentation/backlog/Journey synchronization. Never conflate technical completion with production or educational sign-off.

## 7. Standard execution instruction for future implementation agents

Read the governing specifications, establish the baseline, plan the authorized work, implement it end to end, verify each affected scope once, launch the relevant independent reviews, resolve findings, recheck only invalidated evidence, update project records, and deliver a clear verified result. Do not stop after planning unless the requester specifically asked for a plan or progress is blocked by a decision, missing access or approval. No unauthorized publication or expansion of product scope.

## Related project specifications

- [Agent instructions](../AGENTS.md)
- [Product concept](CONCEPT.md)
- [Open backlog](../TODO.md)
- [Release notes](../RELEASE_NOTES.md)
- [Prior engineering review](REVIEW.md)
- [Learning quality and missions](LEARNING_QUALITY_AND_MISSIONS.md)

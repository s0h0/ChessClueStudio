# Academy · technical preview review and disposition

The implementation owner consolidated four independent, initially read-only AI reports. All reviewers inspected the initial code at 6ad2cfe against 117c550 after the first verification pass. They worked independently before receiving any other conclusions. The fourth review ran as a slot became available. No review included private content.

## Initial evidence
- Node 24, production build, npm test (29), npm run qa:didactics, Chromium (19), Poppler proof and duplex checks passed. The two-browser WebRTC test played all five rounds using a loopback signaling service. The [first CI run](https://github.com/s0h0/ChessClueStudio/actions/runs/52380023290) passed.
- A live Studio smoke check timed out initially. A later mobile smoke check passed against the existing public menu, rules, designs, single-player and shared result. No Academy deployment was requested or performed.
- Baseline is a proposed technical snapshot only. Editing assessment, order or objective inputs changed the gate to BLOCKED during remediation. Changed inputs were inspected and the new candidate snapshot is proposed with the fixes. No prior approved quantitative snapshot exists. CC-001 remains the qualitative baseline.

## Remediation and independent verification
All 18 initially open observations were remediated at 2a52f3c. The implementation team owns the changes. Independent reviewers returned the following dispositions.

- [R1 domain](academy-domain.md) verified R1-01 through R1-05 resolved. Neutral positions before confirmation, zero of five cross-set answers correct on both forms, varied viewpoints, recovery after two distinct unaided successes, corrected German and English, balanced directions and mixed P4 distractors. Node probes and supplied Chromium evidence. Follow-up Low risk of an SVG title disclosing a tentative selection addressed in a21867e and independently checked in source and regression code.
- [R2 architecture](academy-architecture.md) verified ARCH-01 through ARCH-04 resolved for the reported scenarios. Node confirmed stale checks block reapproval and all ten valid forms are passable. The reordered form failed. Reviewed two-tab Chromium evidence and the lazy-loaded Academy bundle. No browser timing measurement.
- [R3 UX](academy-ux.md) independently confirmed R3-01 through R3-06 resolved on Chromium at 320×640 and 1280×800. Verified accessibility tree, missing-pawn explanation at 4/5, direct practice, recommendation recovery, result focus, corrupt storage messaging and eight English direction combinations.
- [R4 QA](academy-qa.md) verified R4-01 through R4-03 resolved with Node and Chromium, including zero previous findings after lock, mission order rejection and cross-tab reset. Independently repeated 33 unit and integration tests.
- ARCH-02 and R4-02 concern the same validation gap. R1-03 and R3-02 concern the same recovery loop. ARCH-03 rated the stale-tab problem Medium. R4-03 demonstrated reset reversal and rated it High. The higher severity governed remediation. No open Critical or High observations remain in the technical preview.

## Verification notes and limits
- A test caught property-order differences during stale-tab detection. Canonical hashing fixed this. Rebuilding the served output during another run temporarily removed the PDF chunk. Separate reruns against a stable build passed all 16 Studio and seven Academy Chromium scenarios, plus both Poppler proofs. Unit and integration tests passed 33/33. Use the pull request checks for the exact final commit.
- Local storage is device-specific and not tamper-proof. Exactly simultaneous writers lack transactional arbitration. Use one active learner tab per profile. Engineering should revisit this before shared school profiles. Physical Android, assistive technology with users and real learner retention still require product validation. No private material enters public reports.
- Human chess trainer, language and content owner approval, technical snapshot acceptance, production approval and migration from legacy branch Pages remain pending. Do not merge into the published branch until gates are addressed.

## Subsequent beta release decision
The owner authorized automatic publication of the explicitly labelled beta after the required automated checks. This supersedes the earlier SHA and pre-merge hosting conditions for beta. Trainer approval is still pending. The narrow release change affects workflow conditions and UI labels only. The logic snapshot changed because it includes the full Academy component. Exercise fingerprints, objectives and assessment rules are unchanged. The prior substantive reviews remain applicable. Targeted coverage checks the label at 320 pixels on the map, in a lesson and during training.

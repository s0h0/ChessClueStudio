# Colourful worksheet workshop · Review record

Baseline: `fd8bf88e4c21d4feec84a4f98f621de21a1ee26e`. Owner requested a cheerful, graphic and interactive worksheet page; colour PDFs; line/rank/diagonal colouring; a craft or rhyme; a single A4 presentation aid per topic; original ChessClue logo and icon.

Acceptance: five A4 learner pages and separate solutions; three exact whole-line colouring tasks; one A4 topic guide covering the main goal and all six substantive subtopics plus rhyme/craft; real logo and existing icon; interactive touch/keyboard painting, reset and clearly labelled examples; no progress/score/storage writes; view/download links and future topics remain honest. Stable sheet/task IDs are preserved and worksheet source revision is 2. Existing public cards, Academy, invitations and game rules are unchanged.

Implementation: canonical worksheet JSON generates PDFs, previews and registry. The original logo/icon bytes contribute to PDF provenance fingerprints. A new small pure painting helper validates exact unordered sets; the guided sandbox uses authored registry targets. Colour is the requested profile; text and shapes remain meaningful without hue alone. The interactive page uses an original decorative illustration, separate from exact board geometry.

Initial verification: source/PDF validator and six Python regression tests pass, as do seven focused unit tests. Shared didactic gate contains no changed existing exercise/logic/scope fingerprints. Build, browser interaction and independent reviews are recorded after completion.

Initial build passed. Both focused Chromium cases passed at 320 px standalone and 1280 px embedded: all three painting patterns, keyboard focus/Space, example/reset, preview selection, five individual downloads, three pack PDF links, axe scan, future-topic state and no progress-storage writes. Public artifact-digest guard passed. All generated learner previews, the A4 topic guide and both page screenshots were inspected; further independent review follows.

Four independent reviews completed; findings and rechecks are recorded below. Human learner observations, qualified trainer approval, colour/physical print proof and full PDF tagging remain separate open decisions. Only topic 01 is authored; the format applies to future topics without claiming their content exists.

Concurrent main integration: main advanced to `506b8a9` with rule/fantasy cards while this redesign was in progress. Existing changes were merged without editing their source. Only release-note text overlapped; both entries were retained. No shared technical snapshot was changed by the worksheet redesign.

Additional owner request: add a downloadable certificate for a passed ChessClue basic exam, using minimal pre-publication tests. Added one landscape A4 blank examiner-issued template with name, place/date and signature fields. It is independent of the selected worksheet topic and does not issue automatic passes or alter evidence. Focused PDF integrity/dimensions/text inspection and the existing download smoke case cover this addition; no examination engine or broad new test suite is introduced.


## Independent reviews and remediation

Reviewers inspected actual files independently before seeing each other’s conclusions. Initial reviewed implementation: `77e2bac`; remediation: `697fe22`; certificate/current-main integration: `8a3dae8`.

| Reviewer | Evidence / conclusion |
| --- | --- |
| `colour_ws_domain` | Recomputed ten closed answers/three interactive sets; inspected all learner previews, solutions and A4 guide; validator and six Python regressions passed. CWS-DID-01–03 verified resolved on re-review. No Critical/High findings. |
| `colour_ws_arch` | Inspected actual source/renderer/registry/state/asset boundaries; focused validation/tests passed. CWS-ARCH-01–02 verified resolved. No remaining architecture blocker. |
| `colour_ws_ux` | Inspected desktop/mobile screenshots, all learner previews, guide, solutions, controls and original brand fidelity. Verified grid contrast and requested paint colours after fixes; certificate visual/text/dimension check found no clipping. No remaining publication blocker. |
| `colour_ws_qa` | Validator, six Python regressions, seven focused units and shared audit passed. Confirmed no new persistence, score/mastery, unsafe HTML or PDF active content. Minimal final certificate/security/CI-selection recheck passed. No remaining publication blocker. |

Resolved findings:

- **CWS-DID-01 / WS-UX-01:** solution fills now derive from authored blue/green/violet tokens and match the requested colouring activity.
- **CWS-DID-02:** both detailed craft steps and the source-owned A4 summary require three parallel, same-direction folds before the quarter-turn.
- **CWS-DID-03:** colouring pencils are included in materials and printed on the guide.
- **CWS-ARCH-01:** six guide cards/diagrams, title, routine and craft summary are canonical `topicGuide` data, with renderer/registry validation.
- **CWS-ARCH-02:** every A4 document now uses the same 11.9 mm text-safe checks; no old slide-margin exception remains.
- **WS-UX-02:** interactive cell borders darkened to `#50665a`; reviewer measured contrast 4.29:1 / 5.96:1 / 3.60:1 against dark/light/painted cells.
- **CWS-QA-01:** worksheet-focused CI always selects the painting unit tests, including helper-only edits.

Final focused browser evidence: two Chromium cases passed, covering painting, exact-set feedback, keyboard focus/Space, examples/reset, worksheet/download navigation, certificate download, unavailable topics and axe at 320 px standalone / 1280 px embedded. Source/PDF dimensions, exact answers, content hashes, safe text bounds and inactive PDF template checks passed. User requested minimal verification for the certificate; no new exam engine, broad suite or automatic learning evidence was added. Physical print/colour proof, qualified trainer/learner observations and full PDF tagging remain separate open approvals.

Worksheet preview/PDF URLs include the source fingerprint as a version query, so the colour revision and replacement A4 guide do not reuse cached monochrome/slide assets.

# Public exercise pool · independent AI reviews

Four separate reviewers inspected implementation 17b90eb against main a1f012c, the public exercise data, documentation and test evidence. This is a consolidated record of their findings and follow-up checks on the working tree incorporated into 5cae4d3. No human approval is implied.

| ID · severity | Evidence and impact | Remediation and verification |
|---|---|---|
| DID-01 High | Third click prematurely submitted mate in two. | Wait through the final destination of each defence. Trainer agent verified the guard. Restored a two-defence case after regeneration and added a ten-puzzle browser test. |
| DID-02 High | 80 partial diagrams put pawns on back ranks, including a recognition task. | Reject back-rank pawns during generation and verification. Trainer rechecked all 500 boards with zero violations. |
| DID-03 High | Unsafe destinations had no explanation of discovered rays. | Reveal the attackers on demand after removing the king and resolving captures. Trainer checked opened lines and captures. Four regression fixtures retain earlier examples. |
| DID-04 Medium | Detective diagrams assumed king movement knowledge. | Explicit bilingual deliberate-error label and adjacency rule verified. |
| ARCH-01 / QA-01 High | A set of 33 squares or padded count could leave a room waiting forever. | Support 64 squares, normalize numbers and validate before locking. Both reviewers checked wire acceptance and QA exercised review. |
| ARCH-02 High | No gate separated beta fixtures from production approval. | Pin the exact public synthetic set by digest, filter playable entries and check it in CI. Architecture recheck accepted for beta only. Human sign-off remains outstanding. |
| ARCH-03 High / QA-03 Medium | Joint points could count once per participant in Team discovery. | Restrict role splitting to Team with mixed theme and count the joint result once. Both reviewers verified exclusion. Severity disagreement retained. |
| ARCH-04 Medium | Ordinal IDs could rebind feedback. | Explicit IDs and preflight verified. Architecture reviewer flagged drift on re-generation. The first release registry now refuses overwrites if any existing record changes. Draft positions were regenerated before freezing this first beta. Future editorial revisions require explicit ID and revision review. |
| UX-01 High | Static memory, comparison and status boards exposed no pieces in the accessibility tree. | Describe occupied squares, orientation and annotations. Reviewer checked German and English before and after hiding a piece. |
| UX-02 High | Focus outline obscured the board in SVG units. | Scope focus to a thin stroke. Reviewer verified Chromium screenshots at mobile and desktop widths. |
| UX-03 Medium | First selection shifted the board by 44 px. | Move selection controls below the board. Reviewer verified less than 1.2 px document drift across seven selections and reset. |
| QA-02 High | Fixed test taps could win accidentally, Team needed two defence taps. | Derive a wrong answer from each fixture, exercise both roles. QA rechecked Team and three-player tournament including guest reload and reconnect. |

## Evidence and limits

Local build, 60 automated tests and independent chess.js recomputation of the public board answers passed. Public audit changed only the 550 new item hashes and the reviewed logic fingerprint. Existing Academy objective fingerprints, assessment policy, checkpoint and quiz records were unchanged. Technical review covers generation rules and representative language, not an item-by-item human endorsement. New practice is open exploration with no mastery or downstream unlock effect. Human trainer, editorial review, playtesting with families, real assistive technology and independent mobile networks remain pending. The 550 records use repeated task patterns and generated positions. Count them separately from the interaction formats. No private content was inspected.

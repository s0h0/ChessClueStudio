# Implementation backlog

## Next product priority · [Shared question pool and variety](docs/CONCEPT.md#gemeinsamer-fragenpool-und-aufgabenvielfalt)
- [x] Share reviewed DE/EN public tasks across Academy practice, solo and multiplayer. Preserve independent checkpoints, legacy invitations and feedback IDs.
- [x] Deliver 10 distinct families per selectable topic, including tactics. Test five and ten rounds, pool exhaustion, rematches and reconnects in all six modes.
- [x] Expand response formats in stages using the [acceptance criteria](docs/EXERCISE_TYPES.md#shared-public-pool--planned-acceptance-criteria). Track the proposed 550-family distribution separately from variants.

- [ ] Calibrate the [beta pool](docs/reviews/shared-pool.md) with human trainers and families. Verify mobile networks and physical assistive technology.

## Phase 1 — Card Studio
- [x] Establish product concept and phased roadmap.
- [ ] Inspect source schema and existing renderer conventions; identify authoritative dataset and asset rights.
- [x] Define canonical quiz model and synthetic fixtures.
- [x] Implement SVG board geometry and regression tests.
- [x] Design six representative front/back prototypes.
- [x] Implement gallery, filters, zoom, editing and review states.
- [x] Implement encrypted payload import and local encryption utility.
- [x] Implement batch PDF export, trim/bleed/safe area and preflight.
- [ ] Verify manufacturer specifications and physical proof.
- [x] Deploy and verify GitHub Pages.

## Deferred
Publishing Studio (KDP), expanded Quiz Arena, School Edition, accounts, payments and licensing. See docs/CONCEPT.md.

## Open decisions
Card dimensions, manufacturer, artwork rights, authoritative dataset, print color profile and passphrase provisioning.

## Curriculum and format specification
- [x] Document proposed curriculum, exercise taxonomy and output adapters.
- [ ] Inventory original private dataset and map legacy types to canonical schema.
- [ ] Review curriculum and capability matrix with chess trainer; create synthetic fixtures per supported type.
- [x] Implement and verify Phase 1 printable types only; defer later interactions.

- [x] Verify encrypted MASTER field round trip privately.
- [ ] Resolve duplicate and unknown-type variants before publication.

## Studio integration
- [x] Connect catalogue, bilingual editor, decks, review, encrypted storage, semantic diagrams, previews and proof export.
- [ ] Obtain independent bilingual, trainer, visual and production sign-off.
- [ ] Switch the repository Pages source to Actions only. Deployment succeeded with the existing setting, but the settings API denied changes.

## Mobile design review
- [x] Replace the compressed top navigation with an expandable menu and show curriculum coverage by objective on phones.
- [x] Compare both sides of the same card across three provisional styles without editing the saved theme.
- [ ] Evaluate on physical Android devices and actual-size proofs before choosing a final design.

## Modern card design
- [x] Enlarge diagrams within the safe area after measuring the question, solution and hints.
- [x] Show deck-relative points with golden bulbs and a numeral. Keep actions unscored.
- [x] Compare large front and reverse views with a translucent chess background.
- [ ] Confirm public distribution rights for the original unicorn before bundling it.

## Compact Modern
- [x] Slim the header, remove the mascot disc and use bulbs alone for points.
- [x] Distinguish the two sides with shape and color. Measure optional front hints and leave the remaining space to the diagram.
- [ ] Check the small symbols and mascot on the physical proof.

## Board and trim review
- [x] Compare twelve pieces per set, five square palettes and custom colours in Card design.
- [x] Show trimmed artwork and dimensions. Centre Modern titles, compact the deck line and enlarge the diagram on the hint card.
- [x] Check the default sizing against the MeinSpiel 63 × 88 mm guide and inspect synthetic single and duplex exports.
- [ ] Confirm preferred pieces, square colours, small strokes and duplex registration on paper before approving a supplier.

## Bilingual edition and product preview
- [x] Reconcile numeric MASTER order, raw fields and all four legacy formats in a private encrypted edition.
- [x] Review terminology and chess solutions in three AI coaching passes. Test board coordinates, arrows, bilingual text, and private layout fit.
- [x] Provide a public German game overview, rules and three interactive synthetic tasks.
- [ ] Obtain human trainer and owner sign-off, localize embedded illustration copy and verify artwork permissions, supplier proof and sales destination.
- [x] Add the approved solo and two-player modes to the separate product page. Studio remains an editor.

## Numbered Foundations and visual clues
- [x] Number both sides in full deck order. Begin with 001 before shuffling for replay.
- [x] Separate the unicorn hint strip from the footer and illustrate the second demo solution.
- [x] Replace all eight legacy image exercises with bilingual or language-neutral vector graphics in a separate encrypted edition.
- [x] Assess Lernwelt analytics reuse. No tracking enabled.
- [ ] Verify artwork and fine text at physical size before production.

## Web game and shared design
- [x] Align all three card headers, use a refreshed unicorn illustration and provide five piece styles.
- [x] Link play and rules from the Studio menu. Test solo, link comparison and a local live match with two browsers.
- [x] Preserve the waiting room across failed joins and verify a same-link retry. See [QA evidence](docs/reviews/live-join.md).
- [ ] Field-test live connections on independent mobile networks. PeerJS Cloud availability and NAT traversal vary by network.

## Open product findings — pedagogical quality
- [ ] **CC-FINDING-001 (P0 for Learning Academy)** — [Web game: pedagogical progression and learning-goal coverage](docs/FINDING_CC_001_WEB_GAME_PEDAGOGY.md). Review and approve scope, remediate objective sequencing and coverage, distinguish learn/train/play, validate mastery and repetition with a chess trainer. The existing quiz preview is not a comprehensive beginner course. The initial path is implemented. Trainer and learner validation remain open.

## Learning Academy — change-triggered didactic QA and missions (feature branch)
- [x] Define the proposed architecture and require recurring content-change review in AGENTS.md. See [Learning quality gates and mission-based progression](docs/LEARNING_QUALITY_AND_MISSIONS.md).
- [x] P0: Canonical objective catalogue, release scope, coverage matrix, dependency graph, versioned review fingerprints, regression findings and shared deterministic QA core.
- [x] P0: Trigger QA after meaningful Studio edits/imports/reordering and before private approval/export; integrate local private checks and public CI quality gate. Keep private data local.
- [x] P0: Mission MVP for foundational objectives, prerequisite-driven unlocks, distinct worked/guided/checkpoint activity, targeted repeat and local progress persistence. Keep existing quiz modes available.
- [ ] P1: Extend mission content with independently reviewed foundations and further modules; demonstrate transfer with varied tasks and calibrate mastery policy with trainer/learner tests.
- [ ] P1: Verify content revision migration, accessibility, mobile use, and coverage/retention. AI-assisted semantic review remains an explicit authorization and architecture decision.

## Engineering workflow
- [x] Establish [repository-wide implementation and independent review workflow](docs/DEVELOPMENT_WORKFLOW.md) and make it mandatory in AGENTS.md. Apply the documented gates and independent remediation/re-review cycle to future substantive changes; track actual verification and approvals for each work item.

## Online 2.0
- [x] Add private rooms, six quiz modes, reconnect, shared review, results and rematch. Verify mobile Chromium profiles, central server and local relay. See [review](docs/reviews/online-rooms.md).
- [ ] Verify on separate mobile networks, physical phones and assistive technology. Confirm operational hosting, privacy, DNS, TLS and relay limits before enabling managed services.
- [ ] Obtain human playtest and trainer feedback. CC-FINDING-001 remains open.
- [x] Support editable generated nicknames and a room-only leaderboard with shared ranks after every game.

## Academy verification and release
- [x] Four independent AI reviews and verification of remediation. See [disposition](docs/reviews/academy.md).
- [ ] Product owner and trainer to assess both languages, calibrate checkpoints and observe first-time learners and screen-reader users on physical devices.
- [ ] Repository owner to approve the initial technical baseline and enforce review of changes.
- [ ] Engineering to assess atomic multi-tab storage before shared school use.

## Card feedback
- [x] Add per-card ratings and comments with explicit copy and no automatic data transfer.
- [ ] A shared inbox would require an approved destination, retention policy and child privacy review. It is outside this change.

## Academy beta
- [x] Restore automatic verified deployment from main and label Learn and Train as beta in both languages.
- [ ] Keep the beta label until a human chess trainer has reviewed and approved the course.

## Studio play integration
- [x] Open Lernen, Spielen and Üben inside Studio, preserve the project and support existing public links. Show only the current activity once play starts.
- [x] Submit on selection, show live counts and protect unrevealed answers. [Independent review and verification](docs/reviews/studio-play.md).
- [ ] Observe accidental taps, mobile keyboard use and practice feedback on physical devices with families.

## Quick duel
- [x] Recover a waiting invitation and retry guest joins after temporary signaling loss. Regression checks cover cancellation, timeout and active game isolation.
- [ ] Check long background suspension on physical Android and iOS devices.

## Online room entry
- [x] Repair temporary lookup failure and pasted invitations. Check lobby, reconnection, results and rematch. [Review](docs/reviews/room-entry.md)
- [ ] Repeat tests on physical phones on different networks, including background suspension and restrictive Wi-Fi.

- [x] Open the shared lobby directly for a new online duel. Retain the guest path for existing live links.

## Mobile room diagnosis
- [x] Add tab-local WebRTC and WebSocket diagnostics, export and failed-join checks.
- [ ] Compare host and guest logs from the affected phones. A successful test on one network cannot verify other network policies.

## Studio coach
- [x] Integrate the German practice board at #coach without passing editor data to the coach.
- [ ] Check microphone, speech playback and comment pacing with learners on physical phones. Get trainer feedback on the six examples and transfer to new positions.

## Group size
- [x] Twelve public seats across six modes with reconnect, large result and capacity tests.
- [ ] Before enabling 30 seats, run a managed WebSocket classroom pilot with physical devices, simultaneous answers and school-network reconnect tests.

- [x] Check WebRTC reachability before readiness and recover silent channels on mobile return.
- [ ] Verify carrier-to-carrier traversal and OS suspension on physical phones. No managed relay is configured by this change.

## Local card recall
- [x] Add adaptive practice, a no-points retry queue, solo variants and a bilingual training overview.
- [ ] Validate spacing and transfer with learners. Revisit concurrent writes if supporting simultaneous training tabs or multiple learner profiles.

## Betrieb der Online-Räume
- [x] Synthetische Partie, Wiederholungsversuch, gemeinsamer Vorfall, freiwilliger Fehlerzähler und separate Reparaturaufgabe implementiert.
- [ ] Cloudflare-Zugang, Datenschutzprüfung, Empfänger und Test auf zwei echten Mobilfunknetzen. Ersten echten Störungsfall bis zum Reparatur-PR nachverfolgen.

## Public Suite
- [x] Add a Suite landing page, collapsed management navigation, illustrated two-card walkthrough and German PDF.
- [ ] Check the two sample cards with families and physical assistive devices. Revisit the walkthrough choices if the public sample positions change.

## Pass and play
- [x] One-device groups, individual topics, concealed turns, scoring, shared target, rematch and public rules.
- [ ] Observe real family handoffs and compare topic balance with different skill levels. Test screen readers and Android system back navigation on devices.

## CI
- [x] Remove duplicate feature push runs, parallelize all engines and rooms, cache dependencies and browser binaries, and verify exact PR artifacts for Pages.
- [ ] Track cold starts, GitHub runner queues and cache retention across subsequent releases.

## Shop
- [x] Add a catalogue preview with filters and an offer-by-offer business case.
- [ ] Validate assumed costs, customer interest, content rights and fulfilment before considering any sales.

## Online cards
- [x] Make references and solutions legible in context, preserve reveal timing and keep mobile boards clear. See [review](docs/reviews/online-cards.md).
- [ ] Observe first-time players using the new mobile round and result screens.

## First sale
- [x] Local editable checklist for the physical game under Management & Admin.
- [ ] Owner to validate demand, price, rights, print proof, sales terms, payment and fulfilment. No shop destination confirmed.

## Browser host recovery
- [x] Keep an open host alive through invitation service interruptions. See [recovery review](docs/reviews/host-signaling.md).
- [ ] Check resuming a suspended host tab on physical phones.

## Wiederverbindung nach App-Wechsel
- [x] Zeit im Hintergrund bei der Wiederanmeldung der Spielleitung ausnehmen. Abbruch nach 105 simulierten Sekunden und anschließenden Beitritt prüfen. Fehlgeschlagene Kanäle in der Lobby erklären.
- [ ] Relay-Verbindung zwischen getrennten Mobilfunknetzen nachweisen. Eigenen TURN- oder Raumdienst mit Betreiberzugang testen.

## Room timeouts
- [x] Align setup retries and disconnected seats with the three-minute setup and five-minute recovery windows. [Review](docs/reviews/room-timeouts.md)

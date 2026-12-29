# Worksheet concept and authoring guidelines

## Product and scope

One learning topic receives one coherent pack: **five A4 learner sheets, a separate answer/support PDF and a teacher/parent A4 topic-guide PDF**. Individual sheets and the complete learner pack can be viewed and downloaded under **Arbeitsblätter**. The first implementation covers `mini-01` / curriculum module `M01`, “Entdecke das Schachbrett”. The ten printed mini-decks are topic editions, not a renumbering of the M01–M08 curriculum. Preserve their existing IDs and mapping. Additional topics use the same structure; do not advertise unavailable downloads.

Worksheets are a separate colourful, illustrated output profile (owner revision 2). They do not change the full-colour specification of the premium card decks. New exercises are original public teaching material, not extracts from a private vault. Completing a PDF never writes digital mastery, learning progress, rewards or game points.

## Introducing chess terms

Apply the [shared vocabulary guidelines](COLOR_AND_HINT_CONCEPT.md#schachbegriffe-einführen). Explain each new term through a familiar action or board example before learners need it. Provide a visible cue on first use. Check choices, captions and notation as well as questions. Introduce no new terminology in a final assessment.

## Shared structure for every topic

| Deliverable | Required content |
| --- | --- |
| Sheet 1 | Introduce the main concept and the first necessary subskills. |
| Sheets 2–4 | Introduce the remaining subskills in prerequisite order; vary examples and gradually reduce support. |
| Sheet 5 | Apply and explain across the taught subskills in new situations; identify what needs further practice. |
| Each learner sheet | Stable ID/revision; goal in child-friendly language; worked example or clearly labelled review reminder; two focused practice tasks; an open “Zeigen & erzählen” transfer task; support-aware self-observation; name/date space. |
| Answer/support PDF | Matching sheet/task IDs, complete accepted answers, reasons, a rubric for open tasks, typical errors and a next hint. Keep this PDF separate from learner downloads. |
| Topic-guide PDF | Exactly one A4 page per learning topic: main goal, six subtopic prompts/diagrams, a short facilitation routine, original memory rhyme and practical craft idea. Keep complete task solutions in the separate answer PDF. |

Five pages is a packaging convention, not a mastery policy or a P1–P5 assignment. A complex topic may need several five-page packs with explicit prerequisites. Do not squeeze a whole tactics curriculum into five crowded pages. Required subtopics and consciously excluded skills must be visible in the topic manifest/review.

## Exercise authoring

- Start with showing, matching, identifying or sorting. Add marking, drawing routes, naming squares, correcting errors, explaining and inventing examples only after their prerequisites are introduced.
- Give one clear response contract: one answer, every matching answer, ordered path, or open response with a rubric. State whether a path counts squares or moves and whether the start counts. Specify orientation and distinguish empty teaching boards from playable chess positions.
- Introduce notation before requiring it. M01 sheets 1–3 deliberately omit coordinates; sheet 4 teaches letter then number. Use the White-side perspective initially. Letter markers inside a diagram are explicitly task markers, not field names.
- Separate worked examples from independent tasks. Prompt diagrams must not show solution destinations or answer arrows. Open tasks need all acceptable conditions rather than one arbitrary sample marked as the only solution.
- Keep language short and concrete. Permit reading aloud, pointing and dictation without treating literacy or handwriting as chess ability. Record conceptual help separately from reading assistance. Provide a hands-on alternative and an optional extension, without time pressure.
- Use short, varied sessions. Timing suggestions are adaptable, not promises. Neither a ticked worksheet nor a correct total establishes durable mastery; revisit different examples later.

## Visual and print system

- A4 portrait, 210 × 297 mm; at least 12 mm content margins; no bleed requirement for home printing. Default 100% / actual-size printing. The topic guide also uses A4 portrait; it replaces the previous slide deck.
- Cheerful colour illustrations, the unchanged ChessClue logo, the existing unicorn icon, rounded panels, clear activity headings and generous white space. Keep the teaching board geometrically exact, front-facing and unobstructed. Decoration never carries instructions or rewards.
- Use warm cream, purple, teal and peach panels with dark readable type. Colour is requested for this edition; shapes and words must still explain the task without relying on hue alone: ring = start/focus; triangle/square = candidates; solid/dashed/dotted = distinct paths; X = authored or learner response. Explain unfamiliar cues locally. Do not replace existing card annotation semantics globally.
- Body copy around 10 pt or larger; captions may be smaller. Learner marking boards normally use at least 6.5 mm squares; enlarged copies or the real board are alternatives. Never shrink instructions to repair overflow. Large writing/drawing regions are part of the task, not wasted space.
- Arrows run between square centres with visible heads; short steps remain visible. Shape outlines remain visible on both board shades. Use colour/pattern fills in the answer key for colouring tasks, with named square lists and explanations. Do not pre-colour the learner solution. Avoid low-contrast labels, dense backgrounds or numbered steps inside the board.
- PDF and web previews come from the same generated document. Solutions are separate; preview pages show learner pages only. Supply a clearly named PDF link even when a browser cannot embed PDFs.

## Source, generation and future topics

`design/worksheets/mini-01.json` is the canonical worksheet source. It references the existing deck ID and declares revision, provenance, scope, teaching-board semantics, task type, prompt, answer, explanation and open-task rubric. `design/worksheets/build.py` produces the PDFs, preview images and web catalogue together. JSON is the source; PDF, PNG and catalogue are derived artifacts. Existing Studio, book and card renderers remain separate adapters; this profile deliberately renders empty coordinate teaching boards only.

For a new topic: inspect the current curriculum/deck metadata → map prerequisites and subtopics → author a new versioned source → add suitable typed validators/rendering capabilities → generate matching documents → audit, review and observe real learners → publish only the declared scope. Add a new pack to the registry after its files exist. Never display fabricated placeholder worksheets or mark a future topic complete.

## Required verification and review

1. Validate source schema, unique IDs, all five sheets, answer contracts, references and page counts. Recompute square colours, valid coordinates, direction steps and bounds, line/row/diagonal relationships and diagram markers. An empty teaching board must not be labelled an illegal chess position. Later playable tasks require legal moves and king-safety checks with the established rules engine; forced mates require every defence.
2. Verify A4 dimensions, embedded fonts, text bounds, separate learner/solution content, colour graphics, unchanged logo/icon assets, previews and downloads. Visually inspect every learner page, answer pages, the topic guide and certificate. Inspect at actual size and request a physical copier/printer proof before claiming print approval.
3. Run focused navigation/download/accessibility regression checks and the repository didactic gate. Worksheet-specific validation supplements the existing gate; a passing gate does not imply semantic approval of these PDFs. Preserve the existing curriculum baseline.
4. Apply the repository's four independent reviews: chess/didactics, architecture, UX/accessibility and QA/security. Fix Critical/High findings and obtain re-review. Record coverage, revisions, unresolved limitations and human trainer/child/paper-proof status separately. Do not simulate independent review or label unobserved learning outcomes as verified.

See [analysis and first-pack coverage](worksheets/README.md), [exercise contracts](EXERCISE_TYPES.md), [output profiles](OUTPUT_FORMATS.md) and [development workflow](DEVELOPMENT_WORKFLOW.md).

## Colouring and hands-on activity contract · Revision 2

Colouring may require a whole file, rank or one specified diagonal. Define the seed, axis/direction and complete accepted square set; validate all members, not merely the count or seed. Open diagonal drawing accepts every full valid edge-to-edge diagonal satisfying the stated minimum. In the interactive sandbox, tap toggles paint, arrow keys move focus, Space paints, reset clears and explicitly labelled examples never become assessment evidence. No timer, score, persistence or mastery writes. Use the same authored targets in the public registry and validation.

Pair each topic with an original, accurate mnemonic and a feasible craft activity. The first topic folds a square three times per axis to produce an 8 × 8 grid, then colours alternating squares with the near-right corner light. Adult help may be used. Craft checkboxes are temporary convenience controls, never progress evidence. The unchanged original logo and the existing unicorn icon are distinct from the newly generated decorative hero illustration. The hero contains no instructional chess geometry.

## Certificate template

Provide a separate landscape A4 ChessClue certificate for a passed basic chess examination, with blank learner name, place/date and examiner/signature fields. It is an examiner-issued printable template; downloading it or completing the first-topic worksheets does not establish an examination pass. No automatic certification or new examination engine is introduced. Keep it available in the Worksheets area independently of the selected topic. Preserve the actual exam process and future approval decisions separately from worksheet practice and game rewards.

# Output format concept
Status: proposed.

### Teaching cutouts and picture targets

An optional board field `cutout: 5` shows a1–e5 of a standard FEN in either orientation, without coordinates. It is valid only on teaching boards. All pieces and annotations must lie inside the visible area. An optional square annotation `token` of `candy` or `star` belongs on an empty teaching square. It is a visual target, never a FEN occupant. Studio and the card PDF share SVG geometry. An omitted cutout retains the full board. Three-pair rules panels allow three lines for the longer mnemonics.

## Print Studio card batches

Under Proof settings choose Multiple decks or Select all decks. Clear decks disables export until at least one match remains. Approved only and catalogue selections filter each edition before the shared inserts are chosen. Clear catalogue selection removes the card filter. Per-deck counts include shared inserts. The export count reflects the final stack.

The print list follows project deck order and the existing sequence within each deck, including the creative midpoint and final tests. Each entry retains its own score, practice stars and deck label. In the ten mini-decks only practice stars produce bulbs. The four final cards show TEST on both sides and count separately as hits. The German A6 inserts use the existing unscored rules type. Each full deck starts with the rules and then the story. Combined batches keep one copy per artwork in that order. Only selected matching originals are included. Custom text stays with its edition.

Alternating places both sides of each A6 insert before the playing cards. Separate starts each file with the corresponding sides. A4 duplex uses a dedicated sheet per insert before the long-edge mirrored playing sheets. Print at actual size. Check mixed paper sizes with the supplier. KDP book settings are independent.

## Authorized worksheet preview · 2026-12-29

The requested first-topic pack implements five A4 learner sheets, separate answers, a one-page A4 topic guide and a public preview/download menu at `#arbeitsblaetter`. It is independent of the future school-management product. Its explicit capabilities cover empty-board orientation, square shades, route tracing, lines/rows/diagonals, coordinate reading/marking, whole-line colouring and open explanation. It does not adapt piece-move or forced-mate exercises. [Shared concept and authoring guidelines](WORKSHEET_GUIDELINES.md) · [Coverage and analysis](worksheets/README.md).

## Shared output contracts
Shared canonical exercise and SVG board geometry; independent format adapters and capability matrix. No silent omission or truncation. 
- Cards (phase 1): question front, answer/explanation back; configurable dimensions, bleed, safe area, duplex order, vector PDF where feasible, individual preview and QA, manufacturer preflight and proof. Text/image choices, board selection, counts and single moves map naturally to cards. Sequences/setup/matching may require explicit print adaptation; reject if unreadable.
- [Paperback books](KDP_EXPORT.md) in Print Studio support Q1 pocket colour quizzes with reverse-page answers (or legacy facing pages) and A1 workbooks with KDP-specific trim, margins/gutter, pagination, chapter progression, answer key, space to write/draw, colour/grayscale proof and separate export profiles.
- Learning Academy (phase 3): interactive board, selections, feedback, hints, branching sequences, progress and accessible input.
- School Edition (phase 4): A4 worksheets, separate answer sheets, lesson plans, smartboard and QR links with privacy controls.
- Arena (later): timed challenges and scoring; not all tasks suitable.
Digital-only engine play and path challenges require an explicitly authored printable equivalent or are excluded. Every adapter declares supported response types and transformation rules. Test representative samples and require human approval before production. Do not claim PDF/X or CMYK compliance without validation.

## 0.1 Studio adapter

| Stable kind | Front | Reverse |
|---|---|---|
| choice | Localized text and two or more choices, optionally illustrated | Authored answer, accepted choices and explanation |
| diagram | At least one board with optional visible hint stages | Independent solution scene, explanation, hints |
| image | Local PNG or JPEG with prompt | Answer and optional reverse image |
| multi | Two or more independent scenes in a two-column grid | Authored solution with optional diagrams |
| knowledge | Sourced factual question, optionally with choices | Answer and explanation. Source remains in the project for review |
| action | Localized title and action label | Localized effect and optional rule text, no reward |

Supported card combinations must fit the active profile. Review the printed effect text against trigger, target, duration and mode metadata. Multiple correct choices print together. Move legality is checked against the first playable question scene. The solution text must explain accepted answers. No digital response engine runs in the Studio.

## Trim preview and print reference
Design previews show the trimmed card. Print Studio guides and PDF include bleed. The default 63 × 88 mm trim, 3 mm bleed on every side (69 × 94 mm page) and 4 mm internal safety margin (55 × 80 mm content) match the [MeinSpiel 63 × 88 mm design guide](https://www.meinspiel.de/gestaltungsleitfaden-spielkarten-format-63x88-mm/). The screen zoom is independent of physical size. For an A4 duplex proof, print at 100% on the long edge and measure between the trim marks. Confirm colour profile, fine strokes, typography, artwork resolution, alignment and the supplier's current delivery specifications before ordering a production run.

## Localized illustrations
Optional v2 visual and solutionVisual fields describe vector piece charts with localized captions, letter grids with localized answer cells, and move patterns. They are alternatives to picture and reverse respectively. Preview and PDF share these renderers. Image choices still support PNG and JPEG. Load the updated Studio before opening the new edition.


# ChessClue corporate design

Für Mini-Decks gelten die [Regeln für Feldrahmen, Bildwahl und Lösungstext](COLOR_AND_HINT_CONCEPT.md#verbindliche-regeln-für-mini-decks).

Für die [Premium-Mini-Decks](mini-decks/README.md) gilt ausschließlich Vollfarbe. Monochrome Varianten und Graustufendruck sind für dieses Produkt ausgeschlossen.

Status: proposed design baseline; final visual approval pending.

## Mini-deck rules insert

Use the [approved two-sided A6 artwork](../public/ChessClue-Regelkarte-A6.pdf) for all ten decks. Keep the violet checkerboard header, ChessClue unicorn, six steps and five illustrated modes. The gold bulbs in mini-decks show practice stars. Every correct answer earns one game point. The numbered PNGs reproduce the two PDF pages for Studio. The fixed artwork is bound to the text in src/a6Rules.json. Custom text uses the editable typeset layout. The earlier blue layout remains available for legacy projects. The mode and reward icons are from [Font Awesome Free by Fonticons](https://fontawesome.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recoloured for this design.

## Illustrated story insert

The second A6 insert is [Wo ist die Krone?](../public/ChessClue-Geschichtenkarte-A6.pdf). It uses the project unicorn, six illustrations adapted from the approved design with ImageGen, Open Sans and the six sayings from Deck 03. The two 300 dpi JPEGs reproduce the PDF pages. Keep the text in src/a6Story.json and both master formats aligned with the printed artwork. The story is read aloud in picture order.

## Brand identity
- Preserve the existing ChessClue logo and purple unicorn mascot as the starting identity. Inventory original assets, exact colors, typography, provenance and usage rights before adopting or modifying them. Do not invent a replacement logo or claim exact brand colors before inspection.
- Brand character: friendly, intelligent, modern, premium and accessible to children and adults.
- Define approved primary logo, wordmark, icon, monochrome and small-size variants; clear space, minimum sizes, backgrounds and prohibited distortions. Maintain master SVG assets and export variants.
- Establish semantic brand tokens for primary purple, neutrals, typography, spacing, icons and illustration style. Keep brand colors separate from deck identification and pedagogical annotations; never rely on color alone.

## Card design
- Consistent front/back grid: deck identity, question, diagram or answer options, optional hints and 1–5 reward points; reverse shows solution and explanation. Support all exercise types without forcing a board onto every card.
- Evaluate a replacement SVG chess piece set: recognizable silhouettes, consistent proportions, contrast at actual print size, and verified commercial redistribution rights. Preserve board geometry and annotation semantics.
- Compare three visual directions on the same six representative exercises: friendly modern, restrained club style, and subtle fantasy. Preserve the existing logo and mascot across all directions.
- Validate actual-size print, typography, accessibility, bleed, safe area and front/back registration against the selected manufacturer's specifications.

## Cross-product consistency
Apply the approved identity to packaging, rules, website, studio, workbooks, worksheets and marketing. Maintain versioned design tokens and reusable assets; future agents must not introduce arbitrary branding.

## Approval gates
1. Inventory existing logo, mascot, colors and asset licenses.
2. Present three directions and representative cards for owner approval.
3. Finalize brand guide, exact tokens and licensed assets; verify print and accessibility.
4. Only then roll out to the complete deck. No final logo, palette, fonts or card dimensions are approved by this document.

## Modern direction selected for iteration

Use the Modern composition as the primary review view. The optional original violet unicorn sits beside the orange and white ChessClue lettering. The small shadows, bulbs and translucent chess motifs are vector layers shared by preview and PDF. Header sizing accounts for a five-point card across the deck. Theme comparison remains available. Local artwork can be supplied under Print Studio → Brand & teaching palette → Purple unicorn. Use an empty Original logo slot for the two-color lettering. A full supplied logo replaces that lettering. This iteration is subject to visual review and physical proof.

## Compact Modern proof
The violet header and question mark identify the prompt. The deep teal header and check mark identify the reverse, including in grayscale through the shape. The original transparent mascot sits directly beside the wordmark. Keep original artwork local pending redistribution approval. A visible front hint occupies a measured amber row below the diagram. Only additional hints appear on the reverse in Modern. Inspect all languages at final size.

## Board comparison
Card design → Pieces & board shows the twelve pieces of each set. Classic and Facet use original vector paths. Silhouette uses the existing Font Awesome Free chess icons. Choose a preset or edit the two square colours individually. Compare changes on the cards before applying them. Leaving Card design discards unapplied changes. Applying a change reopens Layout review and approval on diagram cards. Save the project to keep the selection.

The optional v2 layout.boardStyle stores pieces (classic, solid or facet), light and dark (#RRGGBB). Older projects use solid, #f1efe3 and #92ada3. These colours are independent of deck colours and semantic annotations. Inspect annotation contrast on both square colours, especially with custom palettes. The brightness warning is a visual aid only.

## Numbered Foundations
Use three-digit minimum deck numbers on both sides and keep stable source IDs separate. Short hints have a unicorn pictogram, an accessible localized label and 1.35 mm space below the panel. Modern uses the same small pictogram beside the lettering when neither a full logo nor a local mascot is supplied. Custom brand assets take priority.

## Shared headers and mascot — 2026-12-28
The owner requested an improved rendering of the original purple unicorn. The bundled transparent illustration was generated using the original as a reference. It replaces the generic header pictogram across Modern, Club and Fantasy. The original source asset stays private. Local artwork still takes precedence. All three designs align the mark, lettering and bulbs on a common horizontal axis and share the numbered footer, side indicator and hint spacing. Brettfreunde adds faces and Zauberhof adds decorative gold accents. Both use local SVG geometry.

## Lernkarten box and product scene — 2026-12-29

The requested Grundspiel packaging concept uses a deep violet box, orange/white ChessClue lettering, the existing unicorn as its visual reference, restrained gold corner/orbit details and a teal base. This is a product visualization, not a production dieline or manufacturing approval. No quantity, age, certification or availability is asserted on the box.

Visible card faces come directly from the existing Modern renderer with the public synthetic CC-001 sample, preserving its sage board, d4 knight, numbering, bulbs and violet/teal front/reverse distinction. Image generation supplies the box and tabletop scene only. Keep the product caption identifying the concept and decorative props. See [provenance and review](reviews/lernkarten-product-scene.md).

## Coordinated shop scenes — 2026-12-29

The owner requested publication of matching concepts for all six existing offers. Advanced uses a burgundy version of the Basics box and exact Modern synthetic mate-in-one faces. The Book uses a cream/violet cover concept. Online, School and Club use branded device scenes with visible KONZEPT badges and explicit example-interface captions. Keep complete 3:2 compositions, distinct German alt text and responsive exports. These marketing illustrations do not approve manufacture or promise implemented service screens. [Provenance and checks](reviews/shop-product-scenes.md).

## Online learning game cards — 2026-12-29

The requested learning redesign uses a dark violet/slate stage, a light question/feedback panel and a raised board frame. Create depth with frame bevels and layered shadows; keep the SVG board front-facing and its square geometry unchanged. On wide screens place the board beside the question; stack question, board and feedback when Academy has at most 840px of available width. Keep progress compact, hints optional and feedback explicit. Preserve the existing semantic board colors, logo, vector pieces and print layouts. This presentation adds no motion or rendering dependency. [Implementation and review](reviews/learning-game-cards.md).

## Paperback cover family — 2026-12-29

The requested Q1/A1 cover drafts extend the cream, violet, teal, orange and gold Book concept. Q1 uses violet as its main colour; A1 uses teal. Both share original vector typography, restrained rook silhouettes, an orbital gold accent and a print-scale illustration based on the existing purple unicorn. Flat artwork and exact-size wraps replace the shop photograph as the cover source. The gallery and package retain explicit draft status; final pagination, metadata, colour handling, content matching and physical proof remain separate. [Design inputs and files](../design/kdp/README.md) · [Review](reviews/kdp-covers.md).

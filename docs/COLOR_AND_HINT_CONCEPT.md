# Semantic coloring and progressive hints
Status: proposed; legacy semantics not yet fully inventoried.
Legacy evidence: ChessClueCards/ChessQuizCardGenerator/ClientApp/src/js/chessCustom.js implements highlightSquare(square,colorbg,colorBorder) and draw_arrow(squareStart,squareEnd,color,sizeArrow,sizeLine). This confirms configurable backgrounds, borders and arrows, not their pedagogical meanings.
## Inventory gate
Read original master CSV, text markup, templates, styles and rendering code privately. Map actual color values, text spans, squares, arrows, question/answer rows, hint stages and exceptions to semantic roles. Preserve original behavior until reviewed; flag ambiguous mappings. Do not publish confidential examples or data.
## Shared visual language
Use semantic tokens rather than hard-coded colors: focus, candidate, legal, threat, defense, correct, incorrect, solution, neutral, plus separate difficulty tokens. Exact palette and legacy mapping require approval. Illustrative candidates only: blue focus, amber hint, green correct, red danger/error, violet defense. Distinguish threat from incorrect and hint from solution by labels, icons, borders or patterns; never rely on color alone. Same role across text, board, arrows, answer rows and explanation. Allow explicit overrides with documented rationale.
## Progressive disclosure
Question scene: only intended clues; optional first hint directs attention without revealing answer. Further hints narrow the search, then explain the concept; solution scene reveals correct answer and reasoning. Printed front has only approved visible hint; optional extra hints and solution on back or separate sheet. Digital mode reveals hints on demand. Store annotations with semantic role, target (text span/square/arrow/answer ID), stage, visibility, layer and optional legacy style. Separate answer correctness from visual style. Ensure translation preserves semantic spans.
## Quality gates
Review representative legacy cases and synthetic fixtures for all roles, stages, overlap, both board orientations, text contrast, color-vision accessibility, grayscale and print proof. Check no answer leakage on front, matching text/board references, and preview/export parity. Central token registry shared across renderers; palette configurable but semantic meaning stable. Phase 1 implements approved printable behavior only.

## M2 · Zeichenschlüssel

Unter Lernen → Matt & Diagramme zeigt das fünfte Beispiel dieselbe Stellung aus beiden Blickrichtungen. Ein grünes Häkchen bedeutet richtig, ein rotes Kreuz falsch. Der innere blaue Rahmen zeigt die Auswahl, die äußere Kontur den Tastaturfokus. Der Hinweis ist gelb gestrichelt mit dunkler Kontur. Orange gestrichelte Pfeile mit Ausrufezeichen zeigen Gefahr, violette Punktlinien mit Schild zeigen Verteidigung. Grüne nummerierte Pfeile zeigen die Zugfolge. Die Figuren liegen über den Pfeilen, kleine Symbole in den Feldecken. Eigene Studio-Paletten bleiben erhalten.

Das Labor zeigt eine Textfassung mit Feldnamen und Pfeilrichtung. Bei Mattaufgaben nennt der erste Tipp die Figurenart, der zweite das Motiv. Erst die Auflösung enthält den Weg. Die fünf Beispiele sind Lernbilder für die Zeichenerklärung. Die Vorderseite benennt das Thema, die Rückseite zeigt die Zeichen.

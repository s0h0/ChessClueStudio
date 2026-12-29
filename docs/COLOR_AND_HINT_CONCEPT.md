# Semantic coloring and progressive hints
Technical inventory and migration checks are available. Editorial review of historical answers is separate.
Legacy evidence: ChessClueCards/ChessQuizCardGenerator/ClientApp/src/js/chessCustom.js implements highlightSquare(square,colorbg,colorBorder) and draw_arrow(squareStart,squareEnd,color,sizeArrow,sizeLine). This confirms configurable backgrounds, borders and arrows, not their pedagogical meanings.
## Inventory gate
Read original master CSV, text markup, templates, styles and rendering code privately. Map actual color values, text spans, squares, arrows, question/answer rows, hint stages and exceptions to semantic roles. Preserve original behavior until reviewed; flag ambiguous mappings. Do not publish confidential examples or data.
## Shared visual language
Use semantic tokens rather than hard-coded colors: focus, candidate, legal, threat, defense, correct, incorrect, solution, neutral, plus separate difficulty tokens. Exact palette and legacy mapping require approval. The default palette is listed below. Distinguish threat from incorrect and hint from solution by labels, icons, borders or patterns; never rely on color alone. Same role across text, board, arrows, answer rows and explanation. Allow explicit overrides with documented rationale.
## Progressive disclosure
Question scene: only intended clues; optional first hint directs attention without revealing answer. Further hints narrow the search, then explain the concept; solution scene reveals correct answer and reasoning. Printed front has only approved visible hint; optional extra hints and solution on back or separate sheet. Digital mode reveals hints on demand. Store annotations with semantic role, target (text span/square/arrow/answer ID), stage, visibility, layer and optional legacy style. Separate answer correctness from visual style. Ensure translation preserves semantic spans.
## Quality gates
Review representative legacy cases and synthetic fixtures for all roles, stages, overlap, both board orientations, text contrast, color-vision accessibility, grayscale and print proof. Check no answer leakage on front, matching text/board references, and preview/export parity. Central token registry shared across renderers; palette configurable but semantic meaning stable. Phase 1 implements approved printable behavior only.

## M2 · Zeichenschlüssel

Unter Lernen → Matt & Diagramme zeigt das fünfte Beispiel dieselbe Stellung aus beiden Blickrichtungen. Ein grünes Häkchen bedeutet richtig, ein rotes Kreuz falsch. Der innere blaue Rahmen zeigt die Auswahl, die äußere Kontur den Tastaturfokus. Der Hinweis ist orange gestrichelt mit weißer Kontur. Rote gestrichelte Pfeile mit Ausrufezeichen zeigen Gefahr, violette Punktlinien mit Schild zeigen Verteidigung. Violette nummerierte Pfeile zeigen die Zugfolge. Die Figuren liegen über den Pfeilen, kleine Symbole in den Feldecken. Eigene Studio-Paletten bleiben erhalten.

Das Labor zeigt eine Textfassung mit Feldnamen und Pfeilrichtung. Bei Mattaufgaben nennt der erste Tipp die Figurenart, der zweite das Motiv. Erst die Auflösung enthält den Weg. Die fünf Beispiele sind Lernbilder für die Zeichenerklärung. Die Vorderseite benennt das Thema, die Rückseite zeigt die Zeichen.

## #38 · Zeichenschlüssel und Migration

Rolle | Bedeutung | Standardfarbe | Merkmal | Übernahme
---|---|---|---|---
focus | Fokus | #1266ab | Innenrahmen | Blau → Fokus
candidate | Hinweis | #a45b00 | gestrichelter Ring | Orange → Hinweis
legal | Erlaubtes Feld | #00685b | Punkt | Grün → erlaubtes Feld
threat | Gefahr | #ba2042 | Striche und ! | Rot oder Pink → Gefahr
defense | Verteidigung | #7232ad | Punktlinie und Schild | Rolle beibehalten
correct | Richtig | #197337 | Häkchen | Nur in der Auflösung
incorrect | Falsch | #af301b | Kreuz | Nur in der Auflösung
solution | Lösung | #5732a0 | Nummerierte Pfeile oder Häkchen | Zugreihenfolge beibehalten
neutral | Neutral | #384553 | durchgehende Kontur | Wheat, Cornsilk und Coral neutral erhalten

Studio, Labor, Academy und Spiel nutzen dieselbe Standardpalette. Bereits gespeicherte Studio-Paletten bleiben erhalten. Der gestrichelte Hinweisring hat eine weiße Kontur. Prüfe eigene helle Farben auf beiden Feldfarben. Pfeile und Felder liegen unter Figuren, Symbole in den Ecken darüber. Der Tastaturfokus bleibt separat. Im Labor unter Lernen → Matt & Diagramme sind die Beispiele in beiden Blickrichtungen verfügbar.

Beim Laden bleiben IDs, FEN, Orientierung, Pfeilrichtung und die Rohfelder erhalten. Bereits kodierte Rollen haben Vorrang. Bei CSV-Import hat ein expliziter Rahmen Vorrang vor der Hintergrundfarbe am selben Feld. Transparenz wird auf dem besetzten Feld angewandt. Unbekannte Farben müssen vor der Freigabe geklärt werden. Die Übernahme geänderter Texte setzt die Freigabe zurück. Fehlende Übersetzungen bleiben offen.

**Lokal prüfen.** Mit Node 24 führt `node scripts/check-annotations.ts` den öffentlichen Scan aus. Optional eine Vault-Datei als erstes Argument und die Passphrase über die Standardeingabe übergeben. Die Ausgabe enthält nur Summen und Fehlerkategorien. Die private Prüfung ist in CI deaktiviert.

## #38 · Abnahme in drei Phasen

| Phase | Darstellung | Kontrolle |
| --- | --- | --- |
| Frage | Die Frage bleibt neutral. Beim Beispielbrett ist d5 mit einem Innenrahmen markiert. | Die Lösung e2–e4 fehlt im Bild und in der vorgelesenen Beschreibung. |
| Tipp | Im Übungspool öffnet jeder Klick einen weiteren Hinweis. Gleiche eingebettete und hinterlegte Texte erscheinen einmal. | Nach dem letzten Tipp lassen sich die Hinweise ausblenden. Die Brettstufe bleibt bis zur Auflösung höchstens 3. |
| Auflösung | Ein violetter Pfeil führt von e2 nach e4. Die Erklärung hebt die richtige Antwort auch nach einer falschen Wahl hervor. | Bei Wahrheitsfragen wird aus dem Wortlaut keine richtige Antwort abgeleitet. Ganze Wortgruppen haben Vorrang. |

Für Druckkarten legt die Zahl sichtbarer Hinweise fest, welche Tipps vorn stehen. Weitere Tipps gehören auf die Rückseite. Der physische Probedruck bleibt für eigene Paletten sinnvoll. Der automatisierte Test vergleicht den gerasterten PDF-Export mit der Vorschau in beiden Brettorientierungen.

Im Studio zeigt **Proof settings → Editorial warnings** die Karten-ID, den Befund und bei fehlendem Text die Sprache für die jeweilige Druckauswahl. Der lokale Vault-Scan gibt ausschließlich Summen und Fehlerkategorien aus. Die inhaltliche Korrektur erfolgt am Original. Der Scan verändert den Vault nicht.

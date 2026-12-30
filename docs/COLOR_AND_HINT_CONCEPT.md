# Semantic coloring and progressive hints
Status: proposed; legacy semantics not yet fully inventoried.
Legacy evidence: ChessClueCards/ChessQuizCardGenerator/ClientApp/src/js/chessCustom.js implements highlightSquare(square,colorbg,colorBorder) and draw_arrow(squareStart,squareEnd,color,sizeArrow,sizeLine). This confirms configurable backgrounds, borders and arrows, not their pedagogical meanings.
## Wertung der Mini-Decks

**Ein Punkt pro richtiger Antwort.** In allen zehn Mini-Decks zählt jede vollständig richtige Antwort im Wettkampf genau 1 Punkt. Falsch oder gepasst gibt 0 Punkte. Auch bei mehreren Zielen oder Paaren zählt die ganze Karte einmal. Eine erzählte oder gezeichnete Fantasieidee bringt einmalig 1 Punkt. Bei gleich vielen vollständigen Runden entscheidet die Zahl der richtigen Antworten einschließlich der Fantasiepunkte. Bei Gleichstand teilen sich die Spielenden den Sieg.

**Getrennt üben.** Jede goldene Glühbirne steht für einen Übungsstern. Wer die Übung selbstständig löst, trägt ihre Sterne einmal ein. Sie verändern weder die Spielpunkte noch den Gleichstand. Die Glühbirnen zeigen auch keine Schwierigkeit. Die Regel- und Geschichtenkarte zählen nie. Die letzten vier Karten ergeben ausschließlich Testtreffer. Legt sie vor der Partie beiseite. Spielt den Wettkampf ohne punktverändernde Aktionen. Nur das Komplettset bietet zusätzlich eine freiwillige Aktionsvariante.

Zeigt auf den Spielkarten die gleiche Zahl Glühbirnen vorn und hinten. Alle vier Abschlusskarten tragen auf beiden Seiten das Zeichen TEST. Nennt sie auch im Vorlesetext Übungssterne. Prüft mit Karten verschiedener Sternzahlen, dass eine richtige Antwort stets genau einen Spielpunkt ergibt. In der freien Wiederholung bleiben Merkspruch und Bildhinweise verdeckt. [Beispiel aus Deck 05](reviews/deck-05.md)

## Inventory gate
Read original master CSV, text markup, templates, styles and rendering code privately. Map actual color values, text spans, squares, arrows, question/answer rows, hint stages and exceptions to semantic roles. Preserve original behavior until reviewed; flag ambiguous mappings. Do not publish confidential examples or data.
## Verbindliche Regeln für Mini-Decks

Wenn ein Inhalt zum ersten Mal abgefragt wird, bekommt die Frage einen sichtbaren Tipp. Das gilt auch innerhalb einer schon bekannten Aufgabengruppe. Bei aufeinanderfolgenden Aufbauschritten bleiben die bisherigen Figuren sichtbar. Die neuen Figuren stehen auf der Lösungsseite auf ihren tatsächlichen Feldern.

Die [Redaktionsregeln](CONCEPT.md#redaktion-der-mini-decks) und die [Farblegende](mini-decks/README.md) gelten für Entwurf, Vorschau und Druck. Für Felder die Form `square` wählen. `focus` zeichnet einen blau gestrichelten Rahmen, `candidate` eine durchgehend gelbe Kontur mit dunklem Rand. Für Brettvergleiche gilt A blau, B orange. Auf der Rückseite das richtige Brett ganz grün einrahmen. Im Antwortsatz nur den Lösungskern grün und fett setzen, bei der Brettwahl den farbigen Buchstaben. Keine Unterstreichung. Ältere Diagramme behalten ihre explizit gespeicherten Formen bis zur jeweiligen redaktionellen Überarbeitung.

### Schachbegriffe einführen

1. **Jedes Deck muss einzeln spielbar sein.** Legt alle anderen Decks weg und startet die Prüfung für jedes Deck neu. Beginnt mit Regelkarte und Geschichte. Geht alle Aufgaben in Spielreihenfolge durch. Lest auch Überschriften, Auswahlwörter, Bildtexte, Hinweise und Rückseiten. Kein anderes Deck, Glossar oder Set mit Aktionskarten darf eine Lücke schließen.
2. Zeigt zuerst eine Handlung oder Stellung. Nennt dann den Begriff und erklärt ihn mit vertrauten Wörtern. Beispiel für Deck 03 · „Kannst du eine gegnerische Figur schlagen, greifst du sie an.“ Beim bloßen Angriff bleiben beide Figuren auf dem Brett. Erst der ausgeführte Schlag verändert die Stellung.
3. Gebt beim ersten Abfragen einen sichtbaren Tipp, der den Blick auf das Merkmal lenkt. Die Erklärung darf nicht erst nach der benötigten Entscheidung auftauchen. Wird ein Wort erst auf der Rückseite benannt, muss die Aufgabe vollständig ohne dieses Wort lösbar sein. Vermeidet unbekannte Fachbegriffe auch in falschen Antworten.
4. Greift den Begriff in einer anderen Stellung wieder auf. Trennt ähnliche Wörter wie Angriff und Schlag oder Schach und Matt. Erklärt auch Zeichen und Abkürzungen vor der ersten Anwendung. Führt im Test keine neuen Wörter ein.
5. Haltet die erste Begegnung und die spätere Anwendung im Review fest. Nach einer Umstellung auch die betroffenen Folgekarten prüfen. Ein Glossar oder ein späterer Treffer in der Suche ersetzt die Erklärung auf der Karte nicht.

### Jedes Deck für sich prüfen

Haltet pro Deck fest, welche Karte eine Handlung vormacht, wann ein Gegenbeispiel folgt und wo das Kind sie selbst anwendet. Prüft auch, ob es Feldnamen ablesen, die Zugrichtung erkennen und Zeichen entschlüsseln kann. Eine Erklärung auf der Rückseite zählt frühestens für die nächste Aufgabe. Fehlt die Grundlage, vereinfacht zuerst den Auftrag oder zeigt den Schritt im sichtbaren Tipp. Lasst die letzten vier Aufgaben frei von Tipps und neuen Begriffen.

Beispiel aus Deck 04 · Folgt dem Turm bis zum König und fragt nach der Gefahr. Der Tipp erklärt den Angriff. Erst danach bekommt die Gefahr ihren Namen „Schach“. Auf der nächsten Karte versperrt der Läufer den Weg. Die Erklärung in Deck 03 zählt bei diesem Durchgang nicht. Siehe [Prüfung der zehn Einzeldecks](reviews/einzelstart.md).

### Zusammenhängende Stellungen

Übernehmt die Stellung nach einem Zug als Ausgangsbild für die nächste Aufgabe. Benennt einen dazwischen gespielten Zug ausdrücklich. Sagt bei einer zweiten Variante, wann ihr zurückstellt. Zeigt bei der ersten Gegenprobe möglichst nur eine Veränderung. Eine kurze Geschichte oder ein Merksatz soll das Zeigen am Brett unterstützen. Vermeidet zusätzliche Begriffe, die nur für die Geschichte gebraucht werden. Beispiele stehen im [Review zu den Decks 08 bis 10](reviews/decks-08-10.md).

### Mit einer Bildergeschichte beginnen

Legt die doppelseitige [Geschichtenkarte](../public/ChessClue-Geschichtenkarte-A6.pdf) in jedem Deck direkt hinter die Regelkarte. Drei Szenen pro Seite verbinden Figur, Handlung und wörtlichen Merkspruch. Nutzt die Karte zum Vorlesen und Zeigen, ohne Abfrage oder Punkte. Erklärt neue Wörter wie „schlagen“ auch hier. Die erste Übung jeder Figur muss ohne die Geschichte verständlich sein. Legt die Karte vor dem Zuordnen der Sprüche und vor dem Abschlusstest weg.

### Zugregeln vor der ersten Anwendung

1. Spielt aus Sicht eines Kindes ohne Vorwissen aus anderen Decks. Lasst die Lösung verdeckt. Schreibt für jede Aufgabe auf, was das Kind entscheiden muss. Welche frühere Erklärung oder welche Stelle auf der Vorderseite hilft dabei? Ein Tipp zum Ablesen der Koordinaten erklärt keine Zugregel.
2. Beginnt jede Figur mit einer kurzen Regel und einer einfachen Frage zu einem Ziel. Das leere Zielfeld erhält als einziges Feld den blau gestrichelten Rahmen. Die Figur ist am Bild zu erkennen. Wechselt zwischen erlaubten und verbotenen Zielen. Bei mehreren Alternativen bekommen die Wahlfelder gelbe Rahmen.
3. Zeigt bei einem Nein das Hindernis oder den Fehler und mindestens einen erlaubten Weg, sofern es einen gibt. Zeichnet keinen Lösungspfeil durch ein Hindernis. Stellt bei einem Schlag die schlagende Figur auf das Ziel und entfernt die geschlagene. Beim bloßen Angriff bleiben beide stehen.
4. Ändert danach eine Bedingung, etwa die Richtung oder die Farbe der Figur auf dem Ziel. Fragt nach dem Grund. Prüft vor jeder gemischten Aufgabe auch die Regeln der anderen Figuren. Haltet im Review den Einstieg, das Gegenbeispiel und eine Aufgabe ohne Hilfe fest. Trennt dabei die Prüfung der Karten vom beobachteten Lernerfolg.

### Eine Karte, eine neue Erkenntnis

- Vor dem Schreiben die eine neue Handlung der Karte benennen. Neue Entfernung, neue Richtung und neues Hindernis auf verschiedene Aufgaben verteilen. Wiederholungen dürfen Bekanntes verbinden. Prüft anhand der Spielreihenfolge, ob die Aufgabe ohne Lesen von Buchstaben, Zahlen oder Koordinaten lösbar ist, solange es um erste Zugwege geht.
- Jede Figur bekommt eine kurze Geschichte, ihr eigenes Figurenbild und einen wiederkehrenden Merkspruch. Erst einen Zug zeigen, dann nachmachen lassen, einen Gegenfall unterscheiden, selbst ausprobieren und schließlich ohne Hilfe anwenden. Zu jeder Figur die erste Frage mit einem Beispielpfeil auf 5 × 5 Feldern ohne Koordinaten zeigen. Danach den Pfeil weglassen. Das volle Brett schrittweise einführen.
- Der Ausschnitt zeigt einen Teil des normalen Bretts. Keine Figur, Markierung oder Pfeilspitze abschneiden. Keine Aussagen über die Reichweite auf dem Gesamtbrett aus den Kanten des Ausschnitts ableiten. Vorlesetexte beschreiben die Lage. Ein Bonbon oder Stern steht auf einem leeren Zielfeld. Bei mehreren Bonbons beginnt jeder Versuch wieder auf dem Startfeld.
- Alle [zwölf Aufgabenformen](CONCEPT.md#zwölf-aufgabenformen-für-die-serie) stehen zur Auswahl. Wählt pro Karte eine klare Handlung. Wiederholt jeden Spruch im Lernweg. Ordnet zum Schluss die bekannten Sprüche den passenden Figuren zu, drei Paare pro Karte. Die Zuordnung ersetzt keine selbst ausgeführten Züge. Danach folgen vier Aufgaben ohne Hilfen.

### Geschichten am Brett

Fragt direkt nach einer Figur, einem Feld oder einer Handlung. Die Geschichte kann die Figuren begleiten. Auch ohne sie muss die Frage verständlich sein. Beispiel aus Deck 06 · „Welche beiden Figuren kann der weiße Bauer schlagen?“ Bei einer Rettung zuerst die Gefahr und den Ausweg zeigen. Erst danach die Möglichkeiten zuordnen. In [Deck 07](reviews/deck-07.md) prüfen die Kinder auch eine falsche Mattbehauptung.

### Kurze Kombinationen

Zeigt erst den Angriff, dann die Antwort der anderen Seite und zuletzt die Fortsetzung. Die Stellung nach jedem Zug entspricht dem nächsten Startbild. Ein Angriff allein verspricht noch keinen Gewinn. Zeigt auch eine Stellung, in der die angegriffene Figur selbst schlagen kann. Bei der freien Anwendung alle passenden Züge anerkennen und die Wertung der Teilaufgaben nennen. Beispiel aus [Deck 06](reviews/deck-06.md) mit einem Vergleich auf 35 und 36 und der Zugfolge auf 37 bis 39.

### Zuordnungen und gemischte Wiederholungen

Plant für jedes Deck zum Lernziel passende Bildzuordnungen und Übungen ein, die mehrere bekannte Themen verbinden. Linke Bilder oder kleine Bretter tragen Zahlen, die Auswahl trägt Buchstaben. Jedes Paar muss ohne Farberkennung eindeutig sein. Auf der Rückseite bleiben Zahlen und Buchstaben erhalten. Die Paare stehen zusammen und die Lösung ist grün. Bei gleichem Wert werden Läufer und Springer zusammen gezeigt. Der Wert gilt für jede Figur einzeln. Der König ist unbezahlbar.

Ein Fußabdruck steht für ein mögliches Zielfeld im Ausschnitt. Alle Wege beginnen auf demselben blau gestrichelt umrandeten Feld. Pfeile zur Auswahl unterscheiden sich durch Buchstaben, Farbe und Strichart. Das Lösungsmuster zeigt die richtige Figur am Start oder den ausgeführten Zug am Ziel. Die persönliche Fantasiekarte bleibt frei von Zuordnungen.

## Shared visual language
Use semantic tokens rather than hard-coded colors: focus, candidate, legal, threat, defense, correct, incorrect, solution, neutral, plus separate difficulty tokens. Exact palette and legacy mapping require approval. Illustrative candidates only: blue focus, amber hint, green correct, red danger/error, violet defense. Distinguish threat from incorrect and hint from solution by labels, icons, borders or patterns; never rely on color alone. Same role across text, board, arrows, answer rows and explanation. Allow explicit overrides with documented rationale.
## Progressive disclosure
Question scene: only intended clues; optional first hint directs attention without revealing answer. Further hints narrow the search, then explain the concept; solution scene reveals correct answer and reasoning. Printed front has only approved visible hint; optional extra hints and solution on back or separate sheet. Digital mode reveals hints on demand. Store annotations with semantic role, target (text span/square/arrow/answer ID), stage, visibility, layer and optional legacy style. Separate answer correctness from visual style. Ensure translation preserves semantic spans.
## Quality gates
Review representative legacy cases and synthetic fixtures for all roles, stages, overlap, both board orientations, text contrast, color-vision accessibility, grayscale and print proof. Check no answer leakage on front, matching text/board references, and preview/export parity. Central token registry shared across renderers; palette configurable but semantic meaning stable. Phase 1 implements approved printable behavior only.

## M2 · Zeichenschlüssel

Unter Lernen → Matt & Diagramme zeigt das fünfte Beispiel dieselbe Stellung aus beiden Blickrichtungen. Ein grünes Häkchen bedeutet richtig, ein rotes Kreuz falsch. Der innere blaue Rahmen zeigt die Auswahl, die äußere Kontur den Tastaturfokus. Der Hinweis ist gelb gestrichelt mit dunkler Kontur. Orange gestrichelte Pfeile mit Ausrufezeichen zeigen Gefahr, violette Punktlinien mit Schild zeigen Verteidigung. Grüne nummerierte Pfeile zeigen die Zugfolge. Die Figuren liegen über den Pfeilen, kleine Symbole in den Feldecken. Eigene Studio-Paletten bleiben erhalten.

Das Labor zeigt eine Textfassung mit Feldnamen und Pfeilrichtung. Bei Mattaufgaben nennt der erste Tipp die Figurenart, der zweite das Motiv. Erst die Auflösung enthält den Weg. Die fünf Beispiele sind Lernbilder für die Zeichenerklärung. Die Vorderseite benennt das Thema, die Rückseite zeigt die Zeichen.

## #38 · Zeichenschlüssel und Migration

Rolle | Bedeutung | Standardfarbe | Merkmal | Übernahme
---|---|---|---|---
focus | Fokus | #1266ab | Blau gestrichelter Feldrahmen | Blau → Fokus
candidate | Hinweis | #a45b00 | Gelber Feldrahmen oder orangefarbener Pfeil | Orange → Hinweis
legal | Erlaubtes Feld | #00685b | Punkt | Grün → erlaubtes Feld
threat | Gefahr | #ba2042 | Striche und ! | Rot oder Pink → Gefahr
defense | Verteidigung | #7232ad | Punktlinie und Schild | Rolle beibehalten
correct | Richtig | #197337 | Häkchen | Nur in der Auflösung
incorrect | Falsch | #af301b | Kreuz | Nur in der Auflösung
solution | Lösung | #5732a0 | Nummerierte Pfeile oder Häkchen | Zugreihenfolge beibehalten
neutral | Neutral | #384553 | durchgehende Kontur | Wheat, Cornsilk und Coral neutral erhalten

Die Farben gelten für die Studio-Standardpalette. Individuelle Paletten und die M2-Farben im Labor bleiben erhalten. Hinweise auf Feldern haben zusätzlich eine gelbe gestrichelte Kontur auf dunklem Grund. Pfeile und Felder liegen unter Figuren, Symbole in den Ecken darüber. Der Tastaturfokus bleibt separat. Im Labor unter Lernen → Matt & Diagramme sind die Beispiele in beiden Blickrichtungen verfügbar.

Beim Laden bleiben IDs, FEN, Orientierung, Pfeilrichtung und die Rohfelder erhalten. Bereits kodierte Rollen haben Vorrang. Bei CSV-Import hat ein expliziter Rahmen Vorrang vor der Hintergrundfarbe am selben Feld. Transparenz wird auf dem besetzten Feld angewandt. Unbekannte Farben müssen vor der Freigabe geklärt werden. Die Übernahme geänderter Texte setzt die Freigabe zurück. Fehlende Übersetzungen bleiben offen.

**Lokal prüfen.** Mit Node 24 führt `node scripts/check-annotations.ts` den öffentlichen Scan aus. Optional eine Vault-Datei als erstes Argument und die Passphrase über die Standardeingabe übergeben. Die Ausgabe enthält nur Summen und Fehlerkategorien. Die private Prüfung ist in CI deaktiviert.

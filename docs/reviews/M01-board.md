# M01 · Brett und Orientierung

## Umfang

32 neue zweisprachige Entwürfe im öffentlichen Studio-Master. Reihenfolge 1–32 vor dem bisherigen Minimum 104. Die bisherigen 169 Grundkarten tragen damit die Nummern 033–201. Die restlichen Decks behalten ihre Reihenfolge. Alte IDs, Felder und Prüffingerabdrücke bleiben erhalten. Die bisherigen Einstiegsfragen dienen der Wiederholung. Private Tresore, Academy, Spielfragen und die eigenen Muster der Spielanleitung bleiben separat.

Die acht Lernziele verwenden P1, P2, P3 und P5. Auf dem leeren Brett sind keine realen Figurenstellungen für eine separate P4 vorgesehen. P5 bezeichnet hier eine Transferaufgabe im Grunddeck. Daraus folgt kein Nachweis der Beherrschung im Spiel. Die Aufgaben steigen von Zählen über Perspektive und Wege bis zur Orientierung aus Sicht von Schwarz. Jede Gruppe setzt die vorherige voraus. Schwierigkeit und Punkte steigen innerhalb einer Gruppe von 1 auf 2. Die Rückseite erklärt den Lösungsweg. Es gibt keine zusätzlichen freischaltbaren Hinweise. Siehe [Zeichenschlüssel je Karte](../M01-Brett.md).

## Prüfung

Studio-Vergleich mit 8c8460e ergibt 991 bestehende Befunde, davon 535 blockierend, keine behobenen Altbefunde, acht neue P4-Hinweise und keine neuen Blocker. Die 32 neuen Karten sind ungeprüfte Entwürfe im Sinne der menschlichen Freigabe. Die übrigen 300 Karten und Projekteinstellungen sind im Datenvergleich identisch. Keine Freigabe oder Baseline automatisch übernommen.

Vier unabhängige KI-Prüfungen ohne kritische oder hohe Befunde. Die Schachprüfung bestätigte die Wege und die Perspektive. Die Formulierungen 006, 015 und 020 wurden präzisiert. Die UX-Prüfung führte zur Entfernung der missverständlichen Startmarke auf 008 und zur Formbeschreibung auf 015. Die Auswahlringe haben im Diagramm eine gelbe Kontur auf dunklem Grund. Architektur und QA bestätigten den Erhalt der Sammlung und empfahlen die stabile ID für den Auswahllayouttest. Diese Änderung ist umgesetzt.

Die gezielten Tests prüfen die Reihenfolge, die Trennung von Frage und Auflösung, die Sprachpaare und die bisherigen Schachstellungen. Die zusätzliche Druckprüfung umfasste 3.984 Ansichten und den deutschen A4-Duplexexport der 32 Aufgaben. Die separate didaktische Prüfung für Academy, Quiz und Muster bleibt unverändert. Trainerprüfung, Lerntest und Papierprobe stehen aus.

## Zählfelder und Schrittwege

Die optionalen Werte `counting: fields` und `counting: steps` kennzeichnen Zählaufgaben auf Lehrbrettern. Bei 001 und 002 sind alle acht Felder auf beiden Seiten gepunktet. Die Lösung färbt nur das Zahlwort grün. Bei 004 sind die vier dunklen Felder der ersten Reihe markiert. 009–012, 028 und 032 zählen besuchte Felder ohne Start. 012 zeigt auf der Rückseite den Hinweg von e5 über c5 nach c4. Einzelne Lösungspfeile mit Zielhäkchen auf Lehrbrettern wie 015 und 019 brauchen keine zusätzliche Zugnummer.

Vier unabhängige KI-Prüfungen ohne kritische oder hohe Befunde. Nach Rückmeldung wurden die Zielziffern von den Pfeilspitzen weggerückt, die Farbzählung präzisiert, die Ausnahme für grüne Summen an tatsächlich vorhandene Zählfelder gebunden und die Zugnummerierung für andere Mehrfachpfeile und nicht orthogonale Wege erhalten. Die sechs Schrittreihen und die Sicht von Schwarz sind durch Regressionstests abgedeckt.

34 gezielte Tests, 384 M01-Ansichten, deutsche PDF-Sichtprüfung und Vergleich mit 91f0db6. Neun Aufgaben geändert. Wegen der Abhängigkeiten ändern sich alle 32 M01-Prüffingerabdrücke. Keine neuen Studio-Befunde, keine Änderung der bisherigen Freigaben. Der separate Prüfstand für Academy, Muster und Quiz änderte sich nur im technischen Fingerabdruck für Modell, Sprachprüfung und SVG. Nach Sichtung wurde nur dieser Wert aktualisiert. Trainerfreigabe und Papierprobe bleiben offen.

## Nachtrag zu 013 und den Zählfeldern

Die Ziffern entfallen auf beiden Seiten der Lehrdiagramme. Brettkoordinaten und Zugfolgen in spielbaren Stellungen bleiben erhalten. Auf 013 bleibt der senkrechte Pfeil durchgehend blau und der waagerechte gestrichelt orange. Beide Sprachfassungen verwenden die zugehörigen Textfarben. Acht gezielte Tests prüfen unter anderem alle 32 Lehrdiagramme auf unerwünschte Beschriftungen. Beim Abgleich der technischen Referenz änderte sich nur die geprüfte SVG-Logik.

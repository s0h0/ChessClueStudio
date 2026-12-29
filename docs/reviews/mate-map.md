# M2 und M3 · Prüfung für #23

Die Suite zeigte bisher die Ziele ohne persönlichen Einstieg. Die Academy hatte bereits lokale Versuche, Prüfungen und Abzeichen. Der Einstieg nutzt jetzt dieselben Versuche. Eine offene Wiederholung hat Vorrang. Angezeigte Lösungen zählen beim direkten Nachspielen als Hilfe. Nur ein späterer selbstständiger Erfolg schließt die Wiederholung. Eine Tagesaufgabe ist freiwilliges Training. Die Punktanzeige für das letzte klassische Solospiel hat keinen Einfluss auf Freischaltungen. Das Lernprofil bleibt im Browser.

## Prüfung der Aufgaben

Die [Lichess-Datenbank](https://database.lichess.org/#puzzles) stellt die Aufgaben unter CC0 bereit. Der Import liest die Tags mateIn1 und mateIn2 und übernimmt je zehn Aufgaben pro Zugfarbe und Länge ab Beliebtheit 85. Die erste Halbzugangabe erzeugt die Ausgangsstellung. Danach prüft chess.js jeden Zug, die einzige erzwungene Antwort bei Matt in zwei, den Ausschluss eines sofortigen Matts und das Endergebnis. Beide Sprachen verwenden dieselbe Stellung und Zugfolge. Die Aufgaben sind nach Wertungszahl sortiert. Die Stufen 2 und 3 sind vorläufig. Alle Karten bleiben Entwürfe. Der ursprüngliche Aufgabenlink steht je Karte im Feld source.

Für Matt sind legale Züge und Schachabwehr vorausgesetzt. Das Zusatztraining vertieft das Erkennen von Schachgeboten und erzwungenen Antworten. Die Auswahl beschränkt sich auf direkte Schachgebote und deckt stille Schlüsselzüge nicht ab. Der Pool verändert weder die Reihenfolge der bestehenden Missionen noch ihre Voraussetzungen oder Prüfungsfragen. Der öffentliche Prüfbericht zeigte ausschließlich den geänderten Logik-Fingerabdruck für Anzeige und Feedback. Alle bisherigen Aufgaben-Fingerabdrücke blieben gleich. Neue Aufgaben sind über separate Tests abgedeckt. Trainerprüfung, Lerntransfer und Schwierigkeitskalibrierung stehen aus.

## Nachweise

- VIS-01 bis VIS-06. Fünf Referenzfälle mit beiden Orientierungen, Feldfokus, Pfeilrollen und nummerierten Zügen. Die A4-Ausgaben wurden auf Seitengröße und Inhalt geprüft. Graustufen-Probe und tatsächliche Papierausrichtung sind getrennte Prüfungen.
- GAME-01 bis GAME-09. Browserprüfungen für den direkten Einstieg, Lösungsversuche, Wiederholung, Einstellungszustand, lokale Speicherung, Sprachwechsel und Prüfungspfad. Unit-Tests kontrollieren eindeutige XP, Hilfe und alte Revisionen.
- Vier unabhängige Prüfungen für Fachlichkeit, Architektur, Bedienbarkeit und QA. Die zunächst unvollständige Textalternative des Diagramms wurde ergänzt und erneut geprüft. Kollisionen beim Import stoppen vor dem Einfügen. Die Fachprüfung fand bei den ausgewählten Zweizügern keine zweite erzwungene Anfangslösung. Mehrere gültige Mattzüge im letzten Schritt werden akzeptiert.
- Noch offen sind moderierte Tests, reale Screenreader, menschliche Freigabe und Druck auf Papier. M1 ist keine abgenommene Voraussetzung. Keine automatische Produktabnahme oder Veröffentlichung.

Im WebKit-Test öffnete der Sofortstart gelegentlich nur die Übersicht. Das eigene Ziel `#learn/start` erhält den Startwunsch bis zum Laden des lokalen Verlaufs. Drei Wiederholungen aller fünf neuen Browserfälle bestanden anschließend in WebKit. Die unabhängige Nachprüfung des Übergangs ergab keine Blocker.

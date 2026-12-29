# Neue Schachwörter in Deck 01 bis 10

> Frühere Fassung. Der [aktuelle Review aller zehn Einzeldecks](einzelstart.md) ersetzt die damaligen Angaben zu Vorwissen, Einstiegen und Tipps.

Im Vergleich zu c6a5f6c wurden 420 Aufgaben in Spielreihenfolge durchgesehen und 112 überarbeitet. Hinzu kommt der gemeinsame Hinweis auf den zehn Regelkarten. Spielt jedes neue Deck zunächst in der gedruckten Reihenfolge. Mischt erst zum Wiederholen. Alle vier Testkarten bleiben bis zum Schluss beiseite.

Für Deck 04 gilt inzwischen die [Durchsicht am Burgtor](deck-04.md). Die folgende Tabelle zählt die damaligen Änderungen.

## Was zuerst erklärt wird

Die Nummern in der Tabelle sind Aufgaben ohne Regel- und Fantasiekarte. Die [Redaktionsregel](../CONCEPT.md#redaktion-der-mini-decks) und der [Leitfaden](../COLOR_AND_HINT_CONCEPT.md#schachbegriffe-einführen) gelten auch für neue Karten, Antwortmöglichkeiten und Zugzeichen.

| Deck | Geändert | Einführung und Anwendung |
|---|---:|---|
| [01](../../public/Deck-01.pdf) | 10 | Feld und Startfeld am Bild erkennen. Erst nebeneinander zählen, dann die Reihe benennen. Auf 17 erklärt der Tipp die Diagonale, auf 18 suchen die Kinder ein Nachbarfeld. Auf 21–24 lesen sie Buchstaben und Zahlen zusammen. |
| [02](../../public/Deck-02.pdf) | 7 | Weiß und Schwarz als Seiten, Partie, Reihe und Grundreihe am Aufbau erläutern. Nach der letzten Figur auf 24 hat die Startstellung einen Namen. Auf 28 zählen die Kinder alle Figuren vor dem ersten Zug. |
| [03](../../public/Deck-03.pdf#page=35) | 9 | Im aktuellen Deck schlägt der Bauer auf 55 den Springer. Auf 60 greift der Turm den Läufer an. Die eigene Figur im Weg ist schon auf 6 zu sehen. Figurenwert und Tausch werden vor dem Rechnen eingeführt. Die Königskarte setzt Matt und Endspiel nicht mehr voraus. |
| [04](../../public/Deck-04.pdf#page=5) | 24 | Auf 1 wird der Angriff auf den König zum Schach. Auf 2 stoppt der Läufer den Angriff. Es folgen Fluchtfeld, Deckung und Blockieren, dann Matt, Patt und Remis. Die Kinder führen Rochade, Umwandlung und den Schlag im Vorbeigehen am Brett aus. |
| [05](../../public/Deck-05.pdf) | 11 | Beim ersten Angriff steht die bedrohte Figur noch da. Auf 5 erklärt der Rückschlag die Deckung. Ab 7 geht es um fehlenden Schutz, später um Material, Verteidiger und die Redewendung „Die Dame hängt“. |
| [06](../../public/Deck-06.pdf) | 14 | Doppelangriff und Gabel zuerst am Bauern zeigen. Auf 13–18 lernen die Kinder die Fesselung an König oder Dame kennen, bevor sie auf 24 den Spieß davon unterscheiden. Abzug, Zwischenzug und Opfer mit einer Handlung verbinden. |
| [07](../../public/Deck-07.pdf) | 10 | Zuerst Schach abwehren und Matt von Patt unterscheiden. Ab 9 erläutert die Zugschrift Figur, Ziel und Zeichen. Ab 25 spielen die Kinder bei Matt in zwei auch die Antwort der Gegenseite. |
| [08](../../public/Deck-08.pdf) | 10 | Eröffnung, Zentrum und Entwicklung an den ersten Zügen zeigen. Auf 21 erklärt die Drohung auf f7 das Matt, auf 23 führen die Kinder den Schlag selbst aus. |
| [09](../../public/Deck-09.pdf) | 9 | Den König im Endspiel bewegen, Freibauern finden und das Bauernquadrat legen. Vor dem Wechsel des Zugrechts auf 14 zeigt die Stellung auf 13 die direkte Opposition. |
| [10](../../public/Deck-10.pdf) | 8 | Drohung und Plan, aktive Figur, Bauernkette und Basis, Vorposten und Gabel mit konkreten Zielen verbinden. Beim Nachspielen auf 30 erklärt der Tipp die kurze Zugschrift. |

### Der Unterschied zwischen Angriff und Schlag

Auf [Aufgabe 60 in Deck 03](../../public/Deck-03.pdf#page=35) steht der weiße Turm auf a1. Sein Weg zum schwarzen Läufer auf a5 ist frei. Die Dame auf a7 steht dahinter. Solange der Turm nur angreift, bleiben alle drei Figuren stehen. Erst bei einem Schlag verschwindet der Läufer. Diese Karte hat die beständige ID M03-mini-034 und ist mit beiden Beilagen Karte 62 von 82 im Studio. Auf [Aufgabe 1 in Deck 04](../../public/Deck-04.pdf#page=5) greift der Turm den König an. Der König darf nie geschlagen werden.

## Prüfung und Grenzen

- Der Abgleich erfasste Fragen, sichtbare Hinweise, Auswahltexte, Zuordnungen, Lösungen, Erklärungen und Folgeaufgaben. Geändert wurden weder Kennungen noch Reihenfolge, Punkte oder Testumfang. Es gibt jetzt 237 sichtbare Tipps. Die 40 Abschlussaufgaben bleiben ohne Hilfe. Vorkenntnisse der einzelnen Decks gelten weiterhin.
- Zehn gezielte Vitest-Fälle in tests/master-cards.test.ts einschließlich XML, Testgrenzen, Paaren und Mattfolgen. Der neue Test verwendet die Studio-Reihenfolge und beobachtet 13 exemplarische Begriffe. Er prüft für den Turm das erreichbare Läuferfeld und die unveränderte Stellung. Das Skript deck-03-check.mjs prüft 45 Lehrdiagramme. Bei Teilstellungen ist keine vollständige Prüfung der Königssicherheit möglich. Der getrennte Didaktiklauf für Academy, Quiz und Beispiele bestand.
- Die zehn Druckmuster im Chromium-Export umfassen 250 A4-Seiten. Abgleich aller Aufgabenpaare einschließlich Tipps und Erklärungen, Sichtproben von Einstiegskarten, Konzept und A6-Anleitung. Die Regelvorderseite entspricht in allen zehn PDFs der Studio-Grafik. Der statische Textabgleich erfasst Konzept, Regelkarte und Sammelbogen.
- Vier unabhängige KI-Reviews des Arbeitsstands gegen c6a5f6c. Schach und Didaktik führten zu präziseren Hinweisen zu Rochaderecht, fehlender Deckung und Matt. Architektur und QA empfahlen die tatsächliche Spielreihenfolge im Test. Die A6-Anleitung lud zu früh zum Mischen ein. Nun gilt für alle Decks die gedruckte Reihenfolge beim Einstieg. Die unabhängige Nachsicht bestätigte die Korrekturen zur Spielreihenfolge. Die Sichtprüfung fand keine Layoutblocker. Der fehlende Link zum Review ist ergänzt.
- Die Beispiele im Test ersetzen keine Sprachprüfung. Die Erprobung mit Kindern, eine menschliche Trainerprüfung und ein physischer Druckproof stehen aus. Keine Änderungen an privaten Daten oder am Academy-Lernstand.

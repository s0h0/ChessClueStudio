# Decks 04 bis 10 · Vom Erkennen zum eigenen Plan

> Frühere Fassung. Der [aktuelle Review aller zehn Einzeldecks](einzelstart.md) ersetzt die damaligen Angaben zu Vorwissen, Einstiegen und Tipps.

Den aktuellen Lernweg für [Deck 04](deck-04.md) zeigt der Einzelreview. Die früheren Befunde weiter unten beziehen sich auf die damalige Ausgabe.

Gegenüber 3a8c62a ändern sich die 296 öffentlichen Aufgaben der sieben Decks. IDs, Lernziele, Reihenfolge, Voraussetzungen, Punkte und die übrigen Decks bleiben erhalten. Die Regelkarte liegt obenauf, die freie Fantasiekarte mit einem Punkt in der Mitte. Zuletzt folgen jeweils vier Testaufgaben ohne Tipp. Für eine vollständige Lösung müssen alle gefragten Teile stimmen. Eigene Züge zählen, wenn sie die Bedingungen auf der Karte erfüllen.

## Was die Kinder üben

| Druckmuster | Aufgaben | mit Tipp | mit Brett | Zuordnung | Auswahl | Einstieg und Transfer |
|---|---:|---:|---:|---:|---:|---|
| [04](../../public/Deck-04.pdf) | 48 | 37 | 39 | 1 | 8 | Vom Zugweg zum Schach. Mit einem zweiten Brett die Deckung prüfen, Matt von Patt unterscheiden und Sonderzüge mit der anderen Farbe ausführen. |
| [05](../../public/Deck-05.pdf) | 40 | 19 | 32 | 1 | 7 | Vom Angriff zum Rückschlag. Fluchtwege vergleichen, abschirmen und nach dem Schlag nach einem zweiten Angreifer suchen. |
| [06](../../public/Deck-06.pdf) | 48 | 25 | 36 | 1 | 11 | Vom Doppelangriff zur Kombination. Gabeln bauen, Fesselung und Spieß vergleichen, dann eine Gabel aus Sicht der Verteidigung widerlegen. |
| [07](../../public/Deck-07.pdf) | 48 | 26 | 43 | 1 | 4 | Rettungen ausschließen, Mattbilder ergänzen, Schutzfiguren erkennen. Bei Matt in zwei die erzwungene Antwort mitspielen. |
| [08](../../public/Deck-08.pdf) | 32 | 18 | 25 | 1 | 6 | Die Mitte abstecken. Beim Entwickeln zugleich angreifen, decken oder die Rochade vorbereiten. Zwei Antworten auf die frühe Dame vergleichen. |
| [09](../../public/Deck-09.pdf) | 40 | 20 | 33 | 1 | 6 | Das Bauernquadrat legen und das Zugrecht wechseln. Opposition nachstellen, ein Matt spiegeln und eine Rettung durch Patt erkennen. |
| [10](../../public/Deck-10.pdf) | 40 | 24 | 32 | 1 | 7 | Eine Drohung erkennen, zwei Pläne vergleichen, nach einem Fehler zurückgehen und den eigenen Plan an die Antwort der Gegenseite anpassen. |

## Didaktische Durchsicht

Zuvor fehlten sichtbare Einstiegshilfen und Bildzuordnungen. Viele Rückseiten wiederholten die Stellung vor dem Zug. Die ersten Begegnungen mit neuen Regeln erhalten jetzt einen konkreten Suchauftrag oder ein Merkmal. Wiederholungen und die 28 Testkarten lassen Raum für den eigenen Lösungsweg. Jede Aufgabe ohne Brett bietet drei Möglichkeiten mit genau einer Lösung oder drei eindeutige Bildpaare. Neun Brettvergleiche und drei Pfeilaufgaben ergänzen Nachspielen, Fehlersuche, Erklären und Aufgaben zu zweit.

Die Regeln aus Deck 03 werden vorausgesetzt. Für Matt und Endspiel brauchen die Kinder Schach, Patt und die passenden Sonderzüge aus Deck 04. Wer bei den Kombinationen hängen bleibt, wiederholt Angriff und Deckung aus Deck 05. Die Karten eines neuen Themas zunächst in der gedruckten Folge bearbeiten. Beim ersten Durchgang kann eine Person die Zugschrift vorlesen. Die 36 Mattfolgen verwenden die vorhandenen CC0-Stellungen mit Einzelquellen. Die Brettansicht dieser Aufgaben folgt der Zugfarbe. Teilbilder üben nur die gezeigten Wege. Bei den Stellübungen zur Opposition geht es um die Anordnung der Könige. Mit zwei Königen allein wäre eine Partie bereits remis.

Der Abschlusstest prüft Beispiele aus dem Lernziel. Vier Treffer belegen keine vollständige Beherrschung aller Unterthemen. Die bestehenden Schwierigkeitsstufen und die Punkteverteilung bleiben bis zum Spieltest vorläufig. Der öffentliche Academy-Pool, Lernverlauf und private Daten sind nicht betroffen.

## Befunde und Nachweise

- D04–10-01 · Fehlende Einführung, Ringmarkierungen und unvollständige Lösungen behoben. Auf 06/32 zeigt die Lösung das nach dem Turmzug ungedeckte Feld. Auf 07/09 präzisiert die Frage die Linie, weil zwei Turmzüge mattsetzen.
- R1 · Schach und Didaktik. Die neue Erklärung auf 07/38 trennt die erzwungene Blockade von der Deckung der Dame beim Matt. 07/34 nennt beide geschlagenen Bauern. 09/15–16 sind als Stellübungen gekennzeichnet. 10/26 bezieht beide Läufer ein. Unabhängige Nachsicht abgeschlossen.
- R2 und R4 · Architektur sowie QA und Datenschutz. Keine Blocker im geprüften Umfang. Die beim Review noch ausstehenden Druckmuster sind im Paket enthalten.
- R3 · Bedienbarkeit. Auf 10/26 überdeckten sich zwei Pfeile. Auf 05/17 lag ein Buchstabe am Brettrand. Beide Aufgaben verwenden jetzt getrennte Richtungen mit Platz für die Buchstaben. Beide Druckbilder wurden unabhängig nachgesehen.
- Vier unabhängige KI-Reviews des Arbeitsstands gegen 3a8c62a. Keine offenen hohen oder kritischen Befunde. Die menschliche Trainerprüfung, die Erprobung mit Kindern, eine akustische Screenreader-Probe und der Druckereiproof stehen aus.
- Vier gezielte Fälle in tests/master-cards.test.ts prüfen JSON und XML, Zuordnungen, Kartenfolge, Auswahl, Tipps, Pfeile, Mattzüge und erzwungene Antworten. Ein lokaler Vergleich mit chess.js erfasste zusätzlich 65 Züge mit beiden Königen und 35 Züge auf Teilbrettern. Bei Teilbrettern ist keine umfassende Prüfung der Königssicherheit möglich. Der separate Lauf npm run qa:didactics bestand für Academy, Quiz und Beispiele.
- Chromium-Export mit Überlaufprüfung und Abgleich der 296 Fragen, Tipps, Antworten und Erklärungen auf 176 A4-Seiten. Stichproben der gedruckten Brettwahl, Zuordnung, Pfeile und Mattstellung. Beidseitig in Originalgröße an der langen Kante wenden.

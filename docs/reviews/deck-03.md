# Deck 03 · So ziehen die Figuren

> Frühere Fassung. Der [aktuelle Review aller zehn Einzeldecks](einzelstart.md) ersetzt die damaligen Angaben zu Vorwissen, Einstiegen und Tipps.

## Wo ist die Krone? · Lernfolge gegenüber 066cd32

Die [Geschichte](../../public/ChessClue-Geschichtenkarte-A6.pdf) stellt die sechs Figuren in derselben Reihenfolge wie die sechs Übungsblöcke vor. Zum Vorlesen genügen die Bilder. Das Kind muss weder alle Sprüche behalten noch die Züge aus den Bildern erschließen. Die Episoden am Tor, beim Falter, in der Küche, am Bach, auf dem Reitplatz und beim Rennen sind eigenständige Übungen. Im Studio folgen auf Regelkarte und Geschichte 80 Aufgaben und eine Fantasiekarte. Die Fantasiekarte steht nach Aufgabe 40 an Position 43 von 83.

### Was lässt sich ohne Rückseite erkennen?

- **1–17.** Die ersten drei Schritte des Turms variieren erst Entfernung, dann Richtung. Auf 6 blockiert eine eigene Figur. Auf 7 steht jetzt nur ein schwarzer Läufer vor dem Turm. Die zusätzliche Dame entfällt. Das Wort „schlagen“ wird auf der Beilage und beim ersten Einsatz erklärt. Auf 14 prüft das Kind den diagonalen Weg an den Feldecken. Die gleiche Farbe allein reicht für einen Läuferzug nicht aus.
- **18–35.** Auf 24 bekommen die beiden Bilder den Namen „Stellung“. Auf 32 kann das Kind der Linie des Turms folgen. [33 und 34](../../public/Deck-03.pdf#page=21) beginnen beide mit dem König auf d5 neben dem Bauern auf e5. Auf d4 hätte der Bauer den König bereits bedroht, obwohl das schräge Schlagen erst auf 55 eingeführt wird. Nur der Turm auf e8 verschwindet. Der sichere Ausweichschritt auf 33 führt nach c5.
- **36–59.** Vor der Pause springt der Springer über die Bauern. Danach hilft das vertraute L bei der Frage, wo er landen darf. Eigene und fremde Figur wechseln auf demselben Ziel. Bei den Bauern kommt erst der einzelne Schritt, dann der Doppelschritt ab Reihe 2 für Weiß oder Reihe 7 für Schwarz. Erst nach den Beispielen für beide Farben vergleicht Aufgabe 58 das freie Feld b4 mit dem Schlag auf c4.
- **60–80.** Auf 60 bleiben beide Figuren beim Angriff stehen. Das bereitet Deck 04 vor. Bei den Werten bleiben Spielpunkte und Tauschwerte getrennt. Auf 72 erscheint in der Lösung dieselbe Figurengruppe wie in der Auswahl. Vor 75 die Geschichte weglegen. Das Zuordnen der Sprüche auf 75 und 76 bereitet die Anwendung ohne Hilfe auf 77–80 vor.

### Prüfung und Grenzen

- Kartenreihenfolge und beide Seiten der 80 Aufgaben gegen den 46-seitigen A4-Druck abgeglichen. Der [Zugtest](deck-03-check.mjs) prüft 66 Lehrdiagramme, die beiden sicheren Startfelder, die Beilagen und 207 Übungssterne. Die Stellungen sind Ausschnitte zum Üben. Es geht um die angegebenen Züge.
- Git-Diff, Vitest für Master, XML, Filter, Doppeldruck und Prüfpfade, Chromium für alle zehn Einstiege, Deck 03 und getrennte sowie beidseitige Ausgabe. Statische PDF-Prüfung und npm run qa:didactics bestanden. Die betroffenen Fälle nach Änderungen gezielt nachgeprüft.
- Vier unabhängige KI-Reviews. Die Schachprüfung fand veraltete Felder im Prüfskript. Auf d5 angepasst und erneut fachlich geprüft. Die Architekturprüfung führte zu eigenen Überschriften für selbst bearbeitete Geschichten. Aus dem UX-Review folgte die Textschicht im Studio-PDF, aus dem QA-Review die PDF-Prüfung bei Änderungen nur an der Beilage. Keine offenen hohen oder kritischen Befunde. Erprobung mit Kindern, Trainerprüfung, Screenreader und Papierprobe stehen aus.

## Vorheriger Stand · 80 Aufgaben mit sechs Lerngeschichten

Der Vergleich mit 5d1b8e3 umfasst die gesamte Spielreihenfolge aus [Deck 03](../../public/Deck-03.pdf#page=5), Vorder- und Rückseiten sowie den Übergang von Deck 02 zu Deck 04. Die Nummern in diesem Abschnitt zählen nur Aufgaben. Alle bisherigen IDs bleiben erhalten. Die IDs 061–080 sind neue Aufgaben, die zwischen die bisherigen Karten einsortiert wurden. Im Studio liegt vorne die Regelkarte. Die Fantasiekarte nach Aufgabe 40 ist dort Karte 42 von 82. 58 Aufgaben geben einen sichtbaren Tipp. Einschließlich einer eigenen Idee sind 207 Übungssterne möglich.

### Lernweg

Bisher begann der Turm gleich mit einem Hindernis. Ein Kind musste gleichzeitig einen geraden Weg erkennen, die Reichweite einschätzen und einen Bauern berücksichtigen. Jetzt sieht es zuerst einen einzigen Schritt. Es folgt dem Pfeil vom Turm zum Tor. Die nächsten Karten ändern erst die Entfernung, dann die Richtung. Der erste Fehler ist eine schräge Bewegung. Erst nach diesem Vergleich kommen der eigene Bauer und der gegnerische Läufer hinzu.

Jede Geschichte beginnt mit drei koordinatenfreien Aufgaben auf 5 × 5 Feldern. Ein Kind kann auf das Ziel zeigen, einen Weg nachfahren oder mit einer Figur nachspielen. Die volle Reichweite wird am vollständigen Brett gezeigt. Die [zwölf Aufgabenformen und Merksprüche](../CONCEPT.md#zwölf-aufgabenformen-für-die-serie) stehen auch auf [Seite 10 des Konzepts](../../public/Mini-Decks.pdf#page=10).

| Aufgaben | Eine neue Entscheidung pro Schritt | Spätere Anwendung |
|---|---|---|
| 1–8 · Turm | Schritt, Entfernung, Seite, Fehler, Pfeile, Hindernis, erster Schlag, alle Richtungen | 60 unterscheidet Angriff und Schlag. 73 führt zum Stern. 77 vergleicht mit dem Läufer. |
| 10–17 · Läufer | Schräger Schritt, freie Diagonale, gerade als Gegenbeispiel, Feldfarbe, Brettvergleich, Hindernis, Schlag, X nachzeichnen | 62 öffnet die Diagonale. 74 errät die Figur. 77 prüft den Weg. |
| 18–25 · Dame | Turmweg und Läuferweg nacheinander. Bonbons einzeln prüfen, Abbiegen korrigieren, Wege vergleichen und öffnen, Bewegung erkennen, Richtungen zeigen | 64 erklärt, welche Figur die Dame zuerst schlagen kann. 80 prüft den blockierten Schlag. |
| 27–34 · König | Schritt, schräge Richtung, zu großes Ziel, Ecke, Vergleich mit der Dame, Gefahr und danach dieselbe Schlagfrage mit und ohne Turm | 35 erkennt Nachbarfelder. 78 grenzt den König vom Springer ab. Deck 04 führt Schach ein. |
| 36–45 · Springer | Vorgezeichnetes L, Drehung, falsches Ziel, Pfeilwahl, Sprung über Bauern. Nach der Fantasiekarte folgen eigenes und gegnerisches Landefeld, Ecke, zwei Sprünge und ein Stern | 46 ordnet Spuren zu. 59 und 66 vergleichen Figuren. 78 prüft das gedrehte L. |
| 47–58 · Bauern | Laufrichtung beider Farben, Rückweg, zwei Züge, Doppelschritt, Hindernisse, schwarzer Start, beide Schlagrichtungen, Unterschied zwischen Ziehen und Schlagen | 63 prüft einen blockierten Bauern. 79 kombiniert Schlag und Doppelschritt. |

Die sechs Figurenblöcke enthalten 54 Aufgaben. Sechs Vergleiche (9, 26, 35, 46, 59, 66) und die beiden Merkspruchkarten (75–76) ergeben acht Zuordnungs- und Vergleichsaufgaben. Dazu kommen sechs Hindernisaufgaben (60–65), vier Wertaufgaben (67–69, 71), vier Rätsel und Wissensfragen (70, 72–74) und vier unabhängige Abschlussaufgaben (77–80). Frühere Vergleiche greifen nur eingeführte Zugweisen auf. Bei der Namensaufgabe 9 genügt Deck 02. Die Merksprüche werden vorher jeweils mindestens zweimal verwendet. Eine richtige Zuordnung zählt einmal. Sie ersetzt die vier Aufgaben ohne Hilfe nicht.

### Befunde und Prüfungen

- Das Schachreview prüfte alle 80 Aufgaben. Der erste Damenschlag hat nun einen eigenen Hinweis, das Brett ohne Koordinaten auf 31 eine Antwort ohne Feldnamen. Auf 44 gilt der Pfeil für den ersten Sprung des gewählten Springers. Auf 58 wurde eine missverständliche Aussage zum Erreichen der Grundreihe entfernt.
- Der Architekturreview führte zu einem gemeinsamen Kriterium für dreizeilige Sprüche. Das Layout der älteren Zuordnungen in den anderen Decks bleibt erhalten. Der UX-Review führte zu Lagebeschreibungen für kleine Felder und Spuren. Der QA-Review führte zum Zurücksetzen des Symbolwerkzeugs beim Moduswechsel und einem Test beider Blickrichtungen. Vier unabhängige KI-Reviews, keine offenen hohen oder kritischen Befunde.
- [Zugprüfung](deck-03-check.mjs) für alle 66 Aufgaben mit Ausgangsbrett. Lehrstellungen prüfen ausgewählte Bewegungen und Hindernisse. Vollständige Spielstellungen sind nicht erforderlich. Sechs Bildzuordnungen und acht Auswahlaufgaben ergänzen die Diagramme.
- Zehn gezielte Vitest-Fälle für Schema, XML, Zuordnung, Bildziele, Reihenfolge, Koordinaten und Katalog. Nach dem Review wurden die betroffenen Fälle und die neue Prüfung der schwarzen Perspektive ausgeführt. Chromium hat den Stapel bis zum Test durchlaufen. Alle Texte, sichtbaren Tipps und Antworten wurden im 44-seitigen A4-Druckmuster mit der jeweiligen Kartenposition abgeglichen. Die Seiten mit den Einstiegen, Bildzielen, Gegenbeispielen und Merksprüchen wurden zusätzlich visuell beurteilt.
- Der allgemeine Didaktiklauf meldete ausschließlich eine geänderte technische Referenz. Geprüft wurden model.ts (optionale Lehrfelder und Gültigkeit), board.tsx (Ausschnitt und Symbole) und Matching.tsx (Sprüche und Beschreibungen). Kein Missions-, Regel- oder Poolwechsel. Nach dem Review wurde nur der Eintrag logic in der technischen Referenz aktualisiert. Der Lauf ist grün.

Trainerprüfung, tatsächliche Screenreader-Nutzung, Papierprobe und Erprobung mit Kindern stehen aus. Nach einer Pause je Figur eine unbekannte Stellung anbieten. Das Kind soll einen erlaubten Zug zeigen, ein falsches Ziel erklären und nach Entfernen eines Hindernisses erneut entscheiden. Getrennt erfassen, was ohne Hilfe gelang.

## Historischer Stand · Erst verstehen, dann ziehen

Stand vor der Überarbeitung war e02a153. Die Nummern in diesem Abschnitt zählen die 60 Aufgaben ohne Regel- und Fantasiekarte. [Deck 03 zum Durchblättern](../../public/Deck-03.pdf#page=5) · [Leitfaden](../COLOR_AND_HINT_CONCEPT.md#zugregeln-vor-der-ersten-anwendung).

### Warum der erste Tipp nicht gereicht hat

Der vorige Review prüfte Wortschatz, sichtbare Tipps und richtige Züge. Das Kind konnte auf der ersten Karte einfach dem Auftrag „gerade nach oben bis zum Rand“ folgen und d8 nennen. Dazu musste es nur Koordinaten lesen. Es konnte richtig antworten, ohne zu wissen, ob ein Turm auch schräg ziehen oder über einen Bauern springen darf. Auch der alte Test für die Zugregeln akzeptierte einen beliebigen nicht leeren Tipp. Beim König blieb offen, woran man ein unsicheres Feld erkennt. Vor dem Vergleich mit dem Springer fehlte die Sprungregel des Läufers.

Für diesen Durchgang gelten Figuren und Felder aus Deck 01 und 02 als bekannt. Die Rückseite bleibt beim Prüfen der Voraussetzungen verdeckt. Für jede Figur gibt es zuerst eine Regel, eine einfache Entscheidung über ein einziges blau umrandetes Zielfeld und einen sichtbaren Tipp. Die Lösung zeigt den Weg. Bei einem Nein sieht man einen erlaubten Zug oder mehrere mögliche Wege. Die Punktzahl bleibt unabhängig von der Lernstufe.

### Lernweg in tatsächlicher Reihenfolge

| Figur | Erstes Ziel | Was sich danach ändert | Ohne Hilfe |
|---|---|---|---|
| Turm | 1 · d3 nach d8? Nein. Der eigene Bauer auf d6 stoppt den Turm vor ihm auf d5. | 2–4 · freier Weg, Abbiegen und alle Richtungen. 41–42 · eigener Bauer oder gegnerischer Läufer vor der Dame. | 57 · gerades Ziel vom schrägen unterscheiden |
| Läufer | 6 · c1 nach h6? Ja, die Diagonale ist frei. | 7–9 · gerade oder schräg, Feldfarbe, Brettkante. 43 · eigener Springer vor gegnerischem Turm. | 57 · vom selben Start wie der Turm ein anderes Ziel finden |
| Dame | 10 · d4 nach f5? Nein, das Ziel liegt neben der Diagonale. | 11–14 · acht Richtungen und Vergleich mit Turm und Läufer. 44 und 55 · selbst blockieren und Hindernisse erklären. | 60 · den versperrten Schlag begründen |
| König | 15 · d4 nach e5? Ja, ein sicherer Schritt. | 16–19 · Ecke, Gefahr auf der c-Linie und Unterschied zur Dame. 36 · Figur an Nachbarfeldern erkennen. 54 · wann ein Schlag sicher ist. | 58 · einen Schritt vom Springersprung unterscheiden |
| Springer | 20 · b1 nach c3? Ja, zwei Felder hoch und eins zur Seite. | 21–26 · L drehen, Pfeile vergleichen, über Bauern springen, Rand und Fußspuren, zwei Sprünge. 33, 45 und 52 · Hindernisse, Figurenvergleich und Schlagen am Ziel. | 58 · ein anders gedrehtes L finden |
| Bauer | 27 · e3 nach e5? Nein, nur ein Schritt bis e4. | 28–30 · Schwarz, Rückweg und zwei einzelne Züge. 31–35 · Start, Weg und Zielfeld. 37–40 und 53 · ziehen, schlagen oder stehen bleiben. | 59 · schwarzer Bauernschlag und Doppelschritt |

5 wiederholt nur die Figurennamen aus Deck 02. Die Fantasiekarte nach 30 hat keine vorgegebene Lösung. Auf 37 wird Schlagen als Wegnehmen und Ersetzen gezeigt. Auf 42 bleiben beim Angriff beide Figuren stehen. Das bereitet den Angriff auf den König in Deck 04 vor. 46–51 trennen die ungefähren Tauschwerte von den Spielpunkten. 52–55 greifen in den Quiz- und Wissensfragen konkrete Züge auf. 56 verbindet die drei bekannten Regeln für Bauer, Springer und Dame. Die Aufgaben 57–60 verlangen alle Teilantworten ohne Tipps. Sonderzüge, Schachabwehr und vollständige Partien gehören in spätere Lernschritte.

### Nachweise und Grenzen

47 Aufgaben wurden an Text, Stellung oder Lernstufe überarbeitet. Sechs Einstiege sind als Entdecken (P1) gekennzeichnet. Es folgen angeleitete Aufgaben, wechselnde Beispiele (P3), gemischte Aufgaben und vier Testkarten (P5). Insgesamt sind 40 Tipps sichtbar. IDs, Reihenfolge, 167 Übungssterne und beide Beilagen bleiben erhalten. Die übrigen neun Decks sind unverändert.

- Sechs gezielte Fälle in tests/master-cards.test.ts bestanden. Der neue Test liest die tatsächliche Spielreihenfolge, prüft die Regel auf der Vorderseite, das einzelne Ziel, die Antwort und die erlaubten Wege mit chess.js. Zusätzliche Abhängigkeiten sichern die Reihenfolge von gemischten Aufgaben. Wortmuster ersetzen keine fachliche Prüfung.
- Der [Zugtest](deck-03-check.mjs) prüfte die Bewegungsbedingungen auf 45 Ausgangsdiagrammen und ergänzend die beschriebenen Schlagbeispiele. Unterrichtsbretter sind Ausschnitte mit vereinfachten Stellungen. Die Prüfung umfasst keine vollständige Partierekonstruktion.
- JSON und XML, öffentlicher Didaktiklauf und statische PDF-Prüfung bestanden. Im 34-seitigen A4-Druckmuster stimmen die Fragen, sichtbaren Tipps und Antworten mit den zugehörigen Rückseiten überein. Alle sechs Einstiegspaare wurden visuell durchgesehen. Der allgemeine Didaktiklauf allein belegt keine Zugkompetenz.
- Vier unabhängige KI-Reviews zu Schach und Didaktik, Architektur, Bedienbarkeit und Qualität fanden keine kritischen oder hohen Risiken. Die Befunde zur Diagonale auf 10, zum ersten Pfeil auf 26, zu den Zwischenfeldern auf 44 und zur Reihenfolge gemischter Aufgaben wurden behoben. Die betroffenen Daten-, Reihenfolge- und Druckprüfungen liefen auf der Endfassung.

**Mit Kindern noch zu erproben.** Nach einer Pause je Figur eine neue Stellung aufbauen. Das Kind zeigt einen erlaubten Zug, begründet ein verbotenes Ziel und probiert es nach dem Entfernen oder Versetzen einer Figur noch einmal. Für den Turm etwa den Bauern von d6 wegnehmen und erneut nach d8 fragen. Getrennt festhalten, was allein und was erst nach einem Tipp gelang. Der Vier-Karten-Test überprüft eine Auswahl. Trainerprüfung, Erprobung mit Kindern und Papierprobe stehen aus.

## Frühere Fassung mit 60 Aufgaben

Ausgangspunkt ist 57e9acc. Die 48 bisherigen Aufgaben behalten ihre IDs. Die neuen IDs 049–060 sind über das Deck verteilt. Die Nummern in der folgenden Tabelle zählen nur Aufgaben. Den 60 Aufgaben sind eine Regelkarte und die Fantasiekarte „Raketenstiefel“ beigefügt. Sie folgt nach 30 Aufgaben an Spielposition 31 und ist Karte 32 von 62 in der Studio-Ansicht. 39 Aufgaben haben einen sichtbaren Tipp. Mit der eigenen Idee sind 167 Übungssterne möglich.

| Aufgabe | ID | Lernschritt |
|---|---|---|
| 05 | 053 | Vier Figurenbilder und ihre Namen aus Deck 02 wiedererkennen |
| 14 | 050 | Alle Zugrichtungen von Läufer, Dame und Turm vergleichen |
| 19 | 052 | Beschreibungen zu König, Turm und Läufer finden |
| 22 | 058 | Aus drei Pfeilen einen erlaubten Springersprung auswählen |
| 25 | 049 | Alle Fußabdrücke im Ausschnitt einer Figur zuordnen |
| 26 | 051 | Drei Springerwege beginnen und den zweiten Sprung zum Ziel finden |
| 33 | 059 | Die Bauernreihe mit einer passenden Figur überwinden |
| 36 | 056 | Eine Figur anhand ihrer acht Nachbarfelder erkennen |
| 45 | 057 | Zwischen drei Figuren mit demselben Ziel entscheiden |
| 50 | 054 | Figurenwerten Bilder zuordnen, beide Leichtfiguren zusammenfassen |
| 51 | 055 | Drei bebilderte Gruppen mit dem Richtwert der Dame vergleichen |
| 56 | 060 | Bereits bekannte Zugregeln gemischt abrufen |

Die vier letzten Karten sind eigenständige Aufgaben ohne Hilfe. 57 vergleicht Turm und Läufer, 58 Springer und König. 59 verbindet Bauernschlag und Doppelschritt. 60 fragt nach der blockierten Diagonale der Dame. Eine Karte zählt einmal, wenn alle Teile stimmen. Die Testkarten decken alle sechs Figurenarten ab. Sie prüfen keine Sonderzüge und ersetzen keine umfassende Spielprüfung. Der Übergang zu Deck 04 bleibt erhalten. Die übrigen neun Decks und die Lernhistorie bleiben unverändert.

### Nachweise und Grenzen

- 58 gezielte Tests in master-cards, core, counting, bilingual und publication bestanden. JSON und XML, Zuordnungsschlüssel, Figurenwerte und die 5 × 5 Ausschnitte wurden abgeglichen. Der Zugtest `node docs/reviews/deck-03-check.mjs` erfasst 45 Übungen mit Ausgangsbrett. Die sechs Bildzuordnungen und neun Auswahlfragen ergänzen diese Übungen.
- Vier Chromium-Fälle prüften die Decknavigation, den Katalog, die Beschreibungen und die Zuordnungen. Alle Karten durchliefen die Vorschau. Die 34 Seiten des [Druckmusters](../../public/Deck-03.pdf) wurden auf Vorder- und Rückseitenpaarung, Position der Tipps und Lösungsangaben geprüft.
- Der automatische Didaktiklauf bestand nach Sichtung der Änderungen an Datenmodell, Bildzuordnungen und Pfeilbeschriftungen. Der technische Vergleich erfasst nun auch die gemeinsame Zuggeometrie der Ausschnitte und die Darstellung der Paare. Academy-Aufgaben und Lernziele wurden nicht geändert.
- Vier unabhängige KI-Reviews zu Schach und Didaktik, Architektur, Bedienbarkeit und Qualität mit Sicherheit fanden keine Blocker. Die Hinweise zur Unterscheidung von König und Bauer, zum technischen Prüfumfang und zu den Mengenangaben im Konzept wurden übernommen. Menschliche Trainerprüfung, Erprobung mit Kindern, akustische Sprachausgabe und Papierprobe stehen aus.

## Vorherige Fassung mit 48 Aufgaben

Ausgangspunkt ist 207a210. Die [parallele Erstprüfung](deck-03-baseline.md) in 98ef632 betraf denselben Kartenstand. Nur die 48 Aufgaben dieses Decks ändern sich. Lernziele, Reihenfolge, Punkte, Schwierigkeit und die gespeicherten Voraussetzungen bleiben erhalten. Im Katalog sind die Vorkenntnisse und die empfohlene Reihenfolge jetzt erläutert. Die Regelkarte liegt obenauf. Nach Aufgabe 24 folgt die Fantasiekarte „Raketenstiefel“ mit einem Punkt für die eigene Idee. Die Rückseite zeigt ein Beispiel.

## Befunde und Umsetzung

Bisher gab es keine sichtbaren Tipps. Sechs geschlossene Fragen ohne Brett boten keine Auswahl. Texte verwiesen auf Ringe und einigen Lösungen fehlte der Zugweg. Jetzt gibt es 31 sichtbare Tipps, 43 Aufgaben mit Lösungsbrett und fünf mit Figurenbildern. Startfelder sind blau gestrichelt, Wahlfelder gelb umrandet. Im Antwortsatz ist nur die Lösung fett und grün. Bei der Brettwahl behalten A und B ihre Farben.

- 01–12 knüpfen an das Erkennen der Figuren aus Deck 02 an. Der erste Tipp hilft beim Ablesen der Koordinaten. Zunächst folgen die Kinder den Wegen von Turm und Läufer. Die Dame verbindet beide Zugarten. Auf 12 vergleichen sie Turm und Dame auf zwei Brettern.
- 13–20 unterscheiden den einzelnen Königsschritt von einem langen Damenzug und führen den Springersprung in beiden Ausrichtungen ein. Die Bauern auf 19 bleiben beim Sprung stehen.
- 21–32 wechseln die Blickrichtung der Bauern, während das Brett gleich ausgerichtet bleibt. Zwei einzelne Züge auf 24 und der Doppelschritt auf 25 sind getrennt. Beim Schlagen ersetzt der Bauer die gegnerische Figur. Auf 30 und 32 stehen die beiden möglichen Ergebnisse nebeneinander. Jede geschlagene Figur verschwindet nur auf dem zugehörigen Brett.
- 33–36 zeigen Blockaden und den Unterschied zwischen eigenen und gegnerischen Figuren. 37–44 geben jeweils drei Antworten zur Wahl. Figurenwerte sind Faustregeln in Bauern und getrennt von den Spielpunkten.
- 45–48 prüfen Turmzug, Springersprung, Bauernschlag und eine blockierte Diagonale in neuen Stellungen ohne Hilfe. Deck 04 kann weiterhin auf den Zugregeln aufbauen. Die reduzierten Lehrdiagramme dienen dem Erlernen der Zugarten.

## Abgleich mit den Befunden D03-01 bis D03-08

| Befund | Umsetzung |
|---|---|
| 01 · Vorwissen | Der Katalog empfiehlt die erste Runde in Reihenfolge. Die [Anleitung](../mini-decks/README.md#03--so-ziehen-die-figuren) erlaubt Zeigen und erklärt eine Rechenhilfe. Neue Zugarten erhalten einen sichtbaren Tipp. |
| 02 · Blockierter Bauer | Auf 42 sind beide schrägen Felder frei. Auf 29 kann der Bauer trotz der Blockade einen Springer schlagen. |
| 03 · Zug oder Schlag | 32 zeigt zwei beschriftete Ergebnisse. Nur beim Schlag auf c4 verschwindet der Springer. |
| 04 · Rückseiten | 07 und 11 zeigen die Wege. 23, 26, 31, 35 und 48 kennzeichnen die Blockade oder das verbotene Ziel. 29, 30, 34 und 47 zeigen das Ergebnis des Schlagens. |
| 05 · Auswahl | 37–44 haben je drei Möglichkeiten und genau eine Lösung. Der Wert eines Bauern wird auf 37 eingeführt. |
| 06 · Testumfang | 45 prüft die Turmlinie, 46 ein liegendes Springer-L, 47 den schwarzen Bauernschlag und 48 die Blockade einer Diagonale. Der Katalog bezeichnet diese Auswahl als vier Beispiele. Die Anleitung nennt weitere Aufgaben für Läufer, König und Bauern. |
| 07 · Gestaltung | Eckige Rahmen und kurze Hervorhebungen ersetzen die alten Ringe und vollständig hervorgehobenen Antwortsätze. |
| 08 · Quelle | Die Tabelle in [Chess Piece Value](https://www.chess.com/terms/chess-piece-value), Abschnitt „Chess Piece Values“, belegt die auf 37–39 verwendeten Richtwerte 1, 3, 3, 5 und 9. |

## Überprüfung

Die Vorschau und das [Druckmuster](../../public/Deck-03.pdf) verwenden dieselbe Pfeilgeometrie. Bei markiertem Start und besetztem Ziel endet der Pfeil vor der Figur. Im öffentlichen Master betrifft das ausschließlich Deck 03. Der technische Vergleichswert für die Logik wurde nach Prüfung dieser SVG-Änderung aktualisiert. Der Lernbestand der Academy und die Prüfregeln bleiben unverändert.

- `node docs/reviews/deck-03-check.mjs` prüft die Zugbedingungen aller 40 Aufgaben mit Ausgangsdiagramm, beide alternativen Ergebnisse auf 30 und 32 sowie die Blockade auf 42. Der Lauf bestand. Die Teilstellungen erlauben keine umfassende Prüfung der Königssicherheit.
- `npx vitest run tests/master-cards.test.ts tests/core.test.ts tests/counting.test.tsx` bestand mit 38 Tests einschließlich XML-Abgleich, Markierungen, besetzten Zielfeldern und Brettausrichtung.
- `npm run qa:didactics` bestand. Der automatische Lauf für die Lerninhalte ergänzt die gesonderte Prüfung des öffentlichen Kartenmasters.
- In Chromium wurden alle 48 Kartenpaare auf Überlauf, Auswahl, Lösungsdarstellung und sichtbare Tipps geprüft. Im PDF stimmen auf allen 28 A4-Seiten die Positionen von Frage, Tipp, Antwort und Erklärung für beidseitigen Druck an der langen Kante überein.

## Unabhängige Durchsicht

Vier unabhängige KI-Reviews prüften Schachdidaktik, Architektur, Bedienbarkeit sowie Qualität und Sicherheit. Es blieben keine blockierenden Befunde. Die Antwort auf 09 passt nach der Kürzung in eine Zeile. Auf 42 sind beide freien Schlagfelder ausdrücklich genannt. Die Beschreibung der Diagramme in Deck 03 nennt jetzt die Figuren mit Farbe und Position sowie die blau und gelb markierten Felder. Bei Aufgabe 45 sind dadurch beide Wahlfelder zugänglich. Die Korrekturen einschließlich der Ergebnispaare auf 30 und 32 und des Tipps auf 37 wurden erneut fachlich und auf Bedienbarkeit durchgesehen. Der gezielte Chromium-Test in `e2e/card-admin.spec.ts` prüft die zugänglichen Beschreibungen beider Seiten. Die akustische Ausgabe mit einem Screenreader wurde nicht erprobt.

Die menschliche Trainerprüfung, die Erprobung mit Kindern und die Papierprobe für kleine Vergleichsbretter und kurze Pfeile stehen aus.

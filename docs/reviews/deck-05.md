# Deck 05 · Die Wache am Burgtor

Stand vor der Überarbeitung war [37e464b](https://github.com/s0h0/ChessClueStudio/tree/37e464b). Das Ziel bleibt „Ich finde bedrohte Figuren und zeige, wie ich sie retten kann.“ Die 48 Aufgaben zählen ab [Seite 5](../../public/Deck-05.pdf#page=5). Davor liegen die Regelkarte und die gemeinsame Geschichte „Wo ist die Krone?“. Die Burgtorgeschichte spielt innerhalb der Aufgaben. Die [Fantasiekarte](../../public/Deck-05.pdf#page=17) liegt nach Aufgabe 24. Jede eigene Idee gibt einen Punkt. Das ergibt 51 Karten im Studio und bis zu 131 Übungssterne vor dem Test.

## Was muss das Kind schon wissen?

Für die Durchsicht zählt nur, was beim ersten Spielen vor dem Umdrehen sichtbar ist. Die Ausschnitte zeigen einzelne Wege und Hindernisse. Sie sind vereinfachte Lehrbilder. Zeigen oder Nachspielen genügt, auch wenn auf der Rückseite ein Feldname steht.

| Aufgaben | Einführung und nächster Schritt |
| --- | --- |
| 1–4 | Auf 5 × 5 Feldern den Turmweg nachfahren. Der Turm könnte schlagen, beide Figuren stehen noch da. Ein Bauer sperrt den Weg, dann verschwindet er wieder. Erst jetzt zwei Bilder vergleichen und den tatsächlichen Schlag zeigen. |
| 5–8 | Der Läufer folgt dem schrägen Pfeil. In 6 stoppt er am Springer d4. Der Turm steht nun wirklich dahinter auf c3. Den L-Sprung über eine Figur nachfahren und dann zwei erreichbare Figuren finden. |
| 9–12 | Weiß schlägt schräg nach oben. Direkt vor dem Bauern ist der Springer ungeschützt. Bei unveränderter Brettansicht schlägt Schwarz schräg nach unten. In 12 steht nach dem ersten Schlag der schwarze Turm auf e4. Weiß schlägt von d3 zurück. |
| 13–16 | Von der geschützten Figur aus zurückdenken, beide möglichen Bauernplätze zeigen. Die Türme helfen einander in derselben Reihe. „Ungedeckt“ bedeutet ohne Schutz. Zwei Bretter mit und ohne Sperre vergleichen. |
| 17–20 | Die Springer aus 7–8 helfen einander. Ein ungedeckter Turm kann trotzdem sicher sein. Auf zwei Brettern prüfen, ob der Gegner nach einem Schlag zurückschlagen kann. Danach den Rückschlag selbst zeigen. |
| 21–24 | Die Dame zieht gerade oder schräg. Über dem d liegt die d-Linie. Erst drei Pfeile prüfen, dann zurückweichen und mehrere Auswege suchen. Am Graben flieht der Turm nach d2. Auf b2 könnte ihn der Läufer schlagen. |
| 25–28 | Einen Angreifer schlagen, dann zwei Angreifer erkennen. Auf der Brücke rettet der Bauer die Dame, indem er den Springer auf d4 schlägt. In 28 kommt nur der Turm auf e8 hinzu. Der gleiche Schlag reicht jetzt nicht mehr. |
| 29–32 | Erst das Zwischenfeld zeigen. Am Tor zieht der Läufer vor die Dame. Die Sperre aufbauen, wieder entfernen und alle Plätze für ein Plättchen finden. |
| 33–36 | Die Sperre scheitert am Sprung aus 7. Einen geschützten und einen ungeschützten Läufer vergleichen. Auf demselben Brett erst die weißen Angreifer, dann die schwarzen Helfer des Bauern d5 zeigen. |
| 37–40 | Dame und neun Bauern als Wertvergleich. Beim Tausch einen Bauern abziehen. Vor dem Schlag überlegen, welche Figur verloren gehen könnte. Zwei Angreifer garantieren keinen Gewinn. Die ungeschützte Dame im Bildvergleich erkennen. |
| 41–44 | Figuren ihren Wegen zuordnen. Wie in 1 den Angriff sehen, diesmal auf den König. Den Namen „Schach“ erst auf der Lösung einführen. Die Wachen vom Graben, von der Brücke und vom Tor ihren Taten zuordnen. Anschließend eine eigene Rettung zeigen. |

**Wegziehen, schlagen oder etwas dazwischenstellen. Welche Rettung hilft mir hier?**

In Aufgabe 44 zählt jeder sichere Weg. Der Läufer kann von f2 nach d4 ziehen, der Turm von a8 den Angreifer auf d8 schlagen oder die Dame nach c2 fliehen. Das Lösungsbild zeigt ein Beispiel.

## [Vier Aufgaben ohne Tipp](../../public/Deck-05.pdf#page=27)

| Nr. | Beobachtbare Leistung | Vorbereitung |
| --- | --- | --- |
| 45 | Den Turm e3 als Ziel des Läufers b6 zeigen. Der Springer d5 steht neben der Diagonale. | 5–6, 18 |
| 46 | Der Springer bleibt auf e4. Der Bauer d3 schlägt den Turm auf c4. | 9–12, 25–28 |
| 47 | Die Dame bleibt auf b6. Den Läufer von b3 nach e6 zwischen Turm und Dame ziehen. | 29–32 |
| 48 | Den Turm von b2 nach b6 retten und zeigen, warum c2 gefährlich ist. Der Läufer f5 erreicht c2 über e4 und d3. | 5–6, 21–24 |

## Prüfung und Grenzen

- Der Kartensatz behält die vorhandenen Kennungen. Acht Aufgaben kommen hinzu. Nur M05 ändert sich im Master. Die XML-Fassung folgt dem JSON.
- 23 Prüfungen für Karten und Navigation, drei gezielte Chromium-Fälle, die deterministische Didaktikprüfung und der Abgleich der statischen Druckdateien waren erfolgreich. Die neuen Brettprüfungen kontrollieren unter anderem die Sperre, den Rückschlag, den zweiten Angreifer und die Stellungen nach den Testzügen.
- Auf 30 A4-Seiten wurden alle 48 Aufgaben mit den zugehörigen gespiegelt angeordneten Lösungen abgeglichen. Die geänderten Karten 21, 23, 41 und 43 wurden im finalen Druckbild angesehen.
- Die unabhängigen KI-Reviews für Schach und Didaktik, Architektur, Bedienbarkeit und Qualitätssicherung meldeten keine blockierenden Befunde. Die Redaktion hat die d-Linie in 21 eingeführt, die Ortsangabe in 23 präzisiert, die Turmrichtungen in 41 und den Rückblick in 43 geklärt und die Bestandsangaben ergänzt.
- Eine Schachlehrkraft und Kinder haben die neue Folge noch nicht erprobt. Bei der Erprobung nach einer Pause beobachten, ob Kinder in 44 selbst eine Rettung wählen und in 48 die Falle erklären. Ein beidseitiger Papierausdruck steht aus.
